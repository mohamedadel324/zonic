import Foundation
import Network

final class ZonicLocalServer {
    static let port: UInt16 = 5000
    private var listener: NWListener?
    private let queue = DispatchQueue(label: "com.zonic.localserver", qos: .userInitiated)
    private var resolveCache: [String: (ts: Date, json: String)] = [:]

    func start() {
        do {
            let params = NWParameters.tcp
            params.allowLocalEndpointReuse = true
            listener = try NWListener(using: params, on: NWEndpoint.Port(rawValue: Self.port)!)
            listener?.newConnectionHandler = { [weak self] conn in
                self?.handleConnection(conn)
            }
            listener?.start(queue: queue)
        } catch {
            print("Local server start failed:", error)
        }
    }

    func stop() {
        listener?.cancel()
        listener = nil
    }

    private func handleConnection(_ conn: NWConnection) {
        conn.start(queue: queue)
        conn.receive(minimumIncompleteLength: 1, maximumLength: 65536) { [weak self] data, _, _, err in
            guard let self = self, let data = data, err == nil,
                  let reqStr = String(data: data, encoding: .utf8),
                  let firstLine = reqStr.components(separatedBy: "\r\n").first else {
                conn.cancel()
                return
            }
            let parts = firstLine.split(separator: " ")
            guard parts.count >= 2 else { conn.cancel(); return }
            let fullPath = String(parts[1])
            let comps = fullPath.split(separator: "?", maxSplits: 1, omittingEmptySubsequences: false)
            let path = String(comps[0])
            let queryStr = comps.count > 1 ? String(comps[1]) : ""
            let params = self.parseQuery(queryStr)

            if path == "/api/search" {
                let q = params["q"] ?? ""
                let json = self.ytmSearchJson(query: q, limit: 16)
                self.sendResponse(conn, status: "200 OK", contentType: "application/json", body: Data(json.utf8))
            } else if path == "/api/suggest" {
                let q = params["q"] ?? ""
                let json = self.ytmSuggestJson(query: q)
                self.sendResponse(conn, status: "200 OK", contentType: "application/json", body: Data(json.utf8))
            } else if path == "/api/trending" {
                let cat = params["cat"] ?? "Top Global 2025"
                let json = self.ytmSearchJson(query: cat, limit: 16)
                self.sendResponse(conn, status: "200 OK", contentType: "application/json", body: Data(json.utf8))
            } else if path == "/api/artist" {
                let json = self.handleArtist(id: params["id"] ?? "", name: params["name"] ?? "")
                self.sendResponse(conn, status: "200 OK", contentType: "application/json", body: Data(json.utf8))
            } else if path == "/api/album" {
                let json = self.handleAlbum(id: params["id"] ?? "", name: params["name"] ?? "", artist: params["artist"] ?? "")
                self.sendResponse(conn, status: "200 OK", contentType: "application/json", body: Data(json.utf8))
            } else if path.hasPrefix("/api/resolve/") {
                let vid = String(path.dropFirst("/api/resolve/".count))
                let json = self.resolveStream(trackId: vid)
                self.sendResponse(conn, status: "200 OK", contentType: "application/json", body: Data(json.utf8))
            } else if path == "/api/lyrics" {
                let json = self.fetchLyrics(title: params["title"] ?? "", artist: params["artist"] ?? "")
                self.sendResponse(conn, status: "200 OK", contentType: "application/json", body: Data(json.utf8))
            } else if path.hasPrefix("/api/offline/") {
                let safeId = String(path.dropFirst("/api/offline/".count)).replacingOccurrences(of: "[^a-zA-Z0-9_-]", with: "", options: .regularExpression)
                if let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first {
                    let fileUrl = dir.appendingPathComponent("offline_tracks/\(safeId).m4a")
                    if let d = try? Data(contentsOf: fileUrl) {
                        self.sendResponse(conn, status: "200 OK", contentType: "audio/mp4", body: d)
                        return
                    }
                }
                self.sendResponse(conn, status: "404 Not Found", contentType: "text/plain", body: Data())
            } else {
                let assetName = path == "/" ? "index.html" : String(path.dropFirst())
                if let assetData = self.loadWebAsset(named: assetName) {
                    self.sendResponse(conn, status: "200 OK", contentType: self.mimeType(for: assetName), body: assetData)
                } else {
                    self.sendResponse(conn, status: "404 Not Found", contentType: "text/plain", body: Data("Not Found".utf8))
                }
            }
        }
    }

    private func sendResponse(_ conn: NWConnection, status: String, contentType: String, body: Data) {
        let header = "HTTP/1.1 \(status)\r\nContent-Type: \(contentType)\r\nContent-Length: \(body.count)\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n"
        var payload = Data(header.utf8)
        payload.append(body)
        conn.send(content: payload, completion: .contentProcessed { _ in
            conn.cancel()
        })
    }

    private func loadWebAsset(named name: String) -> Data? {
        let clean = name.components(separatedBy: "/").last ?? name
        if let url = Bundle.main.url(forResource: clean, withExtension: nil, subdirectory: "WebAssets") {
            return try? Data(contentsOf: url)
        }
        if let url = Bundle.main.url(forResource: clean, withExtension: nil) {
            return try? Data(contentsOf: url)
        }
        return nil
    }

    private func mimeType(for name: String) -> String {
        if name.hasSuffix(".html") { return "text/html; charset=utf-8" }
        if name.hasSuffix(".css") { return "text/css; charset=utf-8" }
        if name.hasSuffix(".js") { return "application/javascript; charset=utf-8" }
        if name.hasSuffix(".png") { return "image/png" }
        if name.hasSuffix(".json") { return "application/json" }
        return "application/octet-stream"
    }

    private func parseQuery(_ q: String) -> [String: String] {
        var out: [String: String] = [:]
        for pair in q.split(separator: "&") {
            let kv = pair.split(separator: "=", maxSplits: 1, omittingEmptySubsequences: false)
            if kv.count == 2 {
                let k = String(kv[0]).replacingOccurrences(of: "+", with: " ").removingPercentEncoding ?? String(kv[0])
                let v = String(kv[1]).replacingOccurrences(of: "+", with: " ").removingPercentEncoding ?? String(kv[1])
                out[k] = v
            }
        }
        return out
    }

    private func httpRequest(url: String, method: String = "GET", body: Data? = nil, headers: [String: String] = [:]) -> Data? {
        guard let u = URL(string: url) else { return nil }
        var req = URLRequest(url: u, timeoutInterval: 10)
        req.httpMethod = method
        req.httpBody = body
        req.setValue("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", forHTTPHeaderField: "User-Agent")
        for (k, v) in headers { req.setValue(v, forHTTPHeaderField: k) }
        let sem = DispatchSemaphore(value: 0)
        var result: Data?
        URLSession.shared.dataTask(with: req) { data, _, _ in
            result = data
            sem.signal()
        }.resume()
        _ = sem.wait(timeout: .now() + 11)
        return result
    }

    private var ytmContext: [String: Any] {
        ["client": ["clientName": "WEB_REMIX", "clientVersion": "1.20241101.01.00", "hl": "en", "gl": "US"]]
    }

    private func ytmSearchJson(query: String, limit: Int) -> String {
        guard !query.isEmpty,
              let body = try? JSONSerialization.data(withJSONObject: ["context": ytmContext, "query": query, "params": "EgWKAQIIAWoMEAMQBBAJEAoQBRAV"]),
              let data = httpRequest(url: "https://music.youtube.com/youtubei/v1/search?prettyPrint=false", method: "POST", body: body, headers: ["Content-Type": "application/json"]),
              let root = try? JSONSerialization.jsonObject(with: data) else {
            return "{\"results\":[]}"
        }
        var results: [[String: Any]] = []
        walkSearchSongs(root, results: &results, limit: limit)
        let out = ["results": results]
        if let d = try? JSONSerialization.data(withJSONObject: out), let s = String(data: d, encoding: .utf8) {
            return s
        }
        return "{\"results\":[]}"
    }

    private func walkSearchSongs(_ node: Any, results: inout [[String: Any]], limit: Int) {
        if results.count >= limit { return }
        if let dict = node as? [String: Any] {
            if let it = dict["musicResponsiveListItemRenderer"] as? [String: Any],
               let pid = it["playlistItemData"] as? [String: Any],
               let vid = pid["videoId"] as? String {
                let cols = it["flexColumns"] as? [[String: Any]] ?? []
                var title = ""
                var artist = "Official Artist"
                var artistId = ""
                var album = ""
                var albumId = ""
                var durStr = "Audio"

                if let c0 = cols.first?["musicResponsiveListItemFlexColumnRenderer"] as? [String: Any],
                   let t = c0["text"] as? [String: Any],
                   let runs = t["runs"] as? [[String: Any]] {
                    title = runs.first?["text"] as? String ?? ""
                }
                if cols.count > 1,
                   let c1 = cols[1]["musicResponsiveListItemFlexColumnRenderer"] as? [String: Any],
                   let t = c1["text"] as? [String: Any],
                   let runs = t["runs"] as? [[String: Any]] {
                    for r in runs {
                        let txt = (r["text"] as? String ?? "").trimmingCharacters(in: .whitespaces)
                        if let nav = r["navigationEndpoint"] as? [String: Any],
                           let br = nav["browseEndpoint"] as? [String: Any],
                           let bid = br["browseId"] as? String {
                            if bid.hasPrefix("UC") && artistId.isEmpty { artist = txt; artistId = bid }
                            else if bid.hasPrefix("MPREb_") && albumId.isEmpty { album = txt; albumId = bid }
                        }
                        if txt.contains(":") && txt.count <= 8 { durStr = txt }
                    }
                    if artist == "Official Artist" {
                        for r in runs {
                            let txt = (r["text"] as? String ?? "").trimmingCharacters(in: .whitespaces)
                            if !txt.isEmpty && txt != "•" && txt != "Song" && !txt.contains(":") {
                                artist = txt; break
                            }
                        }
                    }
                }
                var thumb = ""
                if let th = it["thumbnail"] as? [String: Any],
                   let mtr = th["musicThumbnailRenderer"] as? [String: Any],
                   let t2 = mtr["thumbnail"] as? [String: Any],
                   let ths = t2["thumbnails"] as? [[String: Any]],
                   let raw = ths.last?["url"] as? String {
                    thumb = raw.replacingOccurrences(of: "=w\\d+-h\\d+", with: "=w544-h544", options: .regularExpression)
                }
                if !title.isEmpty {
                    results.append([
                        "id": "yt_\(vid)",
                        "title": title,
                        "artist": artist,
                        "artistId": artistId,
                        "album": album,
                        "albumId": albumId,
                        "duration": 0,
                        "duration_str": durStr,
                        "thumbnail": thumb
                    ])
                }
            }
            for v in dict.values { walkSearchSongs(v, results: &results, limit: limit) }
        } else if let arr = node as? [Any] {
            for v in arr { walkSearchSongs(v, results: &results, limit: limit) }
        }
    }

    private func ytmSuggestJson(query: String) -> String {
        guard !query.isEmpty,
              let q = query.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed),
              let data = httpRequest(url: "https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=\(q)"),
              let arr = (try? JSONSerialization.jsonObject(with: data)) as? [Any],
              arr.count > 1,
              let list = arr[1] as? [String],
              let out = try? JSONSerialization.data(withJSONObject: ["suggestions": Array(list.prefix(8))]),
              let s = String(data: out, encoding: .utf8) else {
            return "{\"suggestions\":[]}"
        }
        return s
    }

    private func handleArtist(id: String, name: String) -> String {
        var artistId = id
        if artistId.isEmpty && !name.isEmpty,
           let body = try? JSONSerialization.data(withJSONObject: ["context": ytmContext, "query": name]),
           let data = httpRequest(url: "https://music.youtube.com/youtubei/v1/search?prettyPrint=false", method: "POST", body: body, headers: ["Content-Type": "application/json"]),
           let text = String(data: data, encoding: .utf8),
           let range = text.range(of: "UC[A-Za-z0-9_-]{22}", options: .regularExpression) {
            artistId = String(text[range])
        }
        var songs: [[String: Any]] = []
        var albums: [[String: Any]] = []
        var singles: [[String: Any]] = []
        var thumb = ""

        if !artistId.isEmpty,
           let body = try? JSONSerialization.data(withJSONObject: ["context": ytmContext, "browseId": artistId]),
           let data = httpRequest(url: "https://music.youtube.com/youtubei/v1/browse?prettyPrint=false", method: "POST", body: body, headers: ["Content-Type": "application/json"]),
           let root = try? JSONSerialization.jsonObject(with: data) {
            walkArtistBrowse(root, artistName: name, songs: &songs, albums: &albums, singles: &singles, thumb: &thumb)
        }
        if songs.isEmpty && !name.isEmpty {
            let sData = Data(ytmSearchJson(query: name, limit: 16).utf8)
            if let obj = (try? JSONSerialization.jsonObject(with: sData)) as? [String: Any],
               let res = obj["results"] as? [[String: Any]] {
                songs = res
                if thumb.isEmpty { thumb = res.first?["thumbnail"] as? String ?? "" }
            }
        }
        let resp: [String: Any] = ["name": name, "id": artistId, "thumbnail": thumb, "songs": songs, "albums": albums, "singles": singles]
        if let d = try? JSONSerialization.data(withJSONObject: resp), let s = String(data: d, encoding: .utf8) { return s }
        return "{\"songs\":[],\"albums\":[],\"singles\":[]}"
    }

    private func walkArtistBrowse(_ node: Any, artistName: String, songs: inout [[String: Any]], albums: inout [[String: Any]], singles: inout [[String: Any]], thumb: inout String) {
        if let dict = node as? [String: Any] {
            if let hdr = dict["musicImmersiveHeaderRenderer"] as? [String: Any] ?? dict["musicVisualHeaderRenderer"] as? [String: Any],
               let th = hdr["thumbnail"] as? [String: Any],
               let mtr = th["musicThumbnailRenderer"] as? [String: Any],
               let t2 = mtr["thumbnail"] as? [String: Any],
               let ths = t2["thumbnails"] as? [[String: Any]],
               let raw = ths.last?["url"] as? String {
                thumb = raw.replacingOccurrences(of: "=w\\d+-h\\d+", with: "=w544-h544", options: .regularExpression)
            }
            if let sh = dict["musicCarouselShelfRenderer"] as? [String: Any],
               let h = sh["header"] as? [String: Any],
               let bh = h["musicCarouselShelfBasicHeaderRenderer"] as? [String: Any],
               let t = bh["title"] as? [String: Any],
               let runs = t["runs"] as? [[String: Any]],
               let sTitle = runs.first?["text"] as? String {
                let lower = sTitle.lowercased()
                let isAlbumShelf = lower.contains("album") || lower.contains("single") || lower.contains("ep")
                if isAlbumShelf, let contents = sh["contents"] as? [[String: Any]] {
                    for item in contents {
                        if let two = item["musicTwoRowItemRenderer"] as? [String: Any],
                           let nav = two["navigationEndpoint"] as? [String: Any],
                           let br = nav["browseEndpoint"] as? [String: Any],
                           let bid = br["browseId"] as? String,
                           bid.hasPrefix("MPREb_") {
                            let truns = (two["title"] as? [String: Any])?["runs"] as? [[String: Any]] ?? []
                            let alTitle = truns.first?["text"] as? String ?? ""
                            var alThumb = ""
                            if let tr = two["thumbnailRenderer"] as? [String: Any],
                               let mtr = tr["musicThumbnailRenderer"] as? [String: Any],
                               let t2 = mtr["thumbnail"] as? [String: Any],
                               let ths = t2["thumbnails"] as? [[String: Any]],
                               let raw = ths.last?["url"] as? String {
                                alThumb = raw.replacingOccurrences(of: "=w\\d+-h\\d+", with: "=w544-h544", options: .regularExpression)
                            }
                            let entry: [String: Any] = ["title": alTitle, "id": bid, "thumbnail": alThumb, "subtitle": lower.contains("single") ? "Single / EP" : "Album"]
                            if lower.contains("single") { if singles.count < 10 { singles.append(entry) } }
                            else { if albums.count < 10 { albums.append(entry) } }
                        }
                    }
                }
            }
            if dict["musicResponsiveListItemRenderer"] != nil {
                walkSearchSongs(dict, results: &songs, limit: 16)
            }
            for v in dict.values { walkArtistBrowse(v, artistName: artistName, songs: &songs, albums: &albums, singles: &singles, thumb: &thumb) }
        } else if let arr = node as? [Any] {
            for v in arr { walkArtistBrowse(v, artistName: artistName, songs: &songs, albums: &albums, singles: &singles, thumb: &thumb) }
        }
    }

    private func handleAlbum(id: String, name: String, artist: String) -> String {
        var albumId = id
        if albumId.isEmpty && !name.isEmpty {
            let sq = (!artist.isEmpty && artist.lowercased() != "album") ? "\(name) \(artist)" : name
            if let body = try? JSONSerialization.data(withJSONObject: ["context": ytmContext, "query": sq]),
               let data = httpRequest(url: "https://music.youtube.com/youtubei/v1/search?prettyPrint=false", method: "POST", body: body, headers: ["Content-Type": "application/json"]),
               let text = String(data: data, encoding: .utf8),
               let range = text.range(of: "MPREb_[A-Za-z0-9_-]+", options: .regularExpression) {
                albumId = String(text[range])
            }
        }
        var tracks: [[String: Any]] = []
        var thumb = ""
        if !albumId.isEmpty,
           let body = try? JSONSerialization.data(withJSONObject: ["context": ytmContext, "browseId": albumId]),
           let data = httpRequest(url: "https://music.youtube.com/youtubei/v1/browse?prettyPrint=false", method: "POST", body: body, headers: ["Content-Type": "application/json"]),
           let root = try? JSONSerialization.jsonObject(with: data) {
            walkAlbumBrowse(root, tracks: &tracks, thumb: &thumb, artist: artist, albumName: name, albumId: albumId)
        }
        if !thumb.isEmpty {
            for i in 0..<tracks.count {
                if (tracks[i]["thumbnail"] as? String ?? "").isEmpty {
                    tracks[i]["thumbnail"] = thumb
                }
            }
        }
        let resp: [String: Any] = ["title": name, "artist": artist, "id": albumId, "thumbnail": thumb, "tracks": tracks]
        if let d = try? JSONSerialization.data(withJSONObject: resp), let s = String(data: d, encoding: .utf8) { return s }
        return "{\"tracks\":[]}"
    }

    private func walkAlbumBrowse(_ node: Any, tracks: inout [[String: Any]], thumb: inout String, artist: String, albumName: String, albumId: String) {
        if let dict = node as? [String: Any] {
            if let hdr = dict["musicResponsiveHeaderRenderer"] as? [String: Any],
               let th = hdr["thumbnail"] as? [String: Any],
               let mtr = th["musicThumbnailRenderer"] as? [String: Any],
               let t2 = mtr["thumbnail"] as? [String: Any],
               let ths = t2["thumbnails"] as? [[String: Any]],
               let raw = ths.last?["url"] as? String {
                thumb = raw.replacingOccurrences(of: "=w\\d+-h\\d+", with: "=w544-h544", options: .regularExpression)
            }
            if let it = dict["musicResponsiveListItemRenderer"] as? [String: Any] {
                let vid = (it["playlistItemData"] as? [String: Any])?["videoId"] as? String ?? ""
                let cols = it["flexColumns"] as? [[String: Any]] ?? []
                var tTitle = ""
                if let c0 = cols.first?["musicResponsiveListItemFlexColumnRenderer"] as? [String: Any],
                   let t = c0["text"] as? [String: Any],
                   let runs = t["runs"] as? [[String: Any]] {
                    tTitle = runs.first?["text"] as? String ?? ""
                }
                if !vid.isEmpty && !tTitle.isEmpty {
                    tracks.append([
                        "id": "yt_\(vid)", "title": tTitle, "artist": artist.isEmpty ? "Official Artist" : artist,
                        "album": albumName, "albumId": albumId, "duration": 0, "duration_str": "Track", "thumbnail": thumb
                    ])
                }
            }
            for v in dict.values { walkAlbumBrowse(v, tracks: &tracks, thumb: &thumb, artist: artist, albumName: albumName, albumId: albumId) }
        } else if let arr = node as? [Any] {
            for v in arr { walkAlbumBrowse(v, tracks: &tracks, thumb: &thumb, artist: artist, albumName: albumName, albumId: albumId) }
        }
    }

    private func resolveStream(trackId: String) -> String {
        if let c = resolveCache[trackId], Date().timeIntervalSince(c.ts) < 1500 { return c.json }
        let cleanVid = trackId.hasPrefix("yt_") ? String(trackId.dropFirst(3)) : trackId
        let payload: [String: Any] = [
            "videoId": cleanVid,
            "context": ["client": ["clientName": "IOS", "clientVersion": "19.29.1", "deviceMake": "Apple", "deviceModel": "iPhone16,2", "hl": "en", "gl": "US"]]
        ]
        if let body = try? JSONSerialization.data(withJSONObject: payload),
           let data = httpRequest(url: "https://www.youtube.com/youtubei/v1/player?prettyPrint=false", method: "POST", body: body, headers: ["Content-Type": "application/json"]),
           let root = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
           let streaming = root["streamingData"] as? [String: Any] {
            var streamUrl = ""
            var isHls = false
            if let formats = streaming["adaptiveFormats"] as? [[String: Any]] {
                for f in formats {
                    let mime = f["mimeType"] as? String ?? ""
                    if mime.contains("audio/mp4"), let u = f["url"] as? String {
                        streamUrl = u; break
                    }
                }
                if streamUrl.isEmpty {
                    for f in formats {
                        let mime = f["mimeType"] as? String ?? ""
                        if mime.contains("audio/"), let u = f["url"] as? String { streamUrl = u; break }
                    }
                }
            }
            if streamUrl.isEmpty, let hls = streaming["hlsManifestUrl"] as? String {
                streamUrl = hls; isHls = true
            }
            if !streamUrl.isEmpty,
               let d = try? JSONSerialization.data(withJSONObject: ["url": streamUrl, "is_hls": isHls]),
               let json = String(data: d, encoding: .utf8) {
                resolveCache[trackId] = (Date(), json)
                return json
            }
        }
        return "{\"error\":\"not_found\"}"
    }

    private func fetchLyrics(title: String, artist: String) -> String {
        guard let t = title.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed),
              let a = artist.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed),
              let data = httpRequest(url: "https://lrclib.net/api/get?track_name=\(t)&artist_name=\(a)"),
              let s = String(data: data, encoding: .utf8) else {
            return "{}"
        }
        return s
    }
}
