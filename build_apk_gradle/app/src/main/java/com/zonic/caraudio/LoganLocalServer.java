package com.zonic.caraudio;

import android.content.res.AssetManager;
import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class LoganLocalServer {
    public static int PORT = 18888;
    private final AssetManager assets;
    private final java.io.File offlineDir;
    private volatile boolean running = false;
    private ServerSocket serverSocket;
    private final ExecutorService pool = Executors.newCachedThreadPool();

    private volatile String scClientId = "Hpp4j7peQTPimFlKMjTX3y3mK2946b7y";
    private volatile long scClientUpdated = 0;

    private final Map<String, JSONArray> transcodingCache = new ConcurrentHashMap<>();
    private final Map<String, String> trackAuthCache = new ConcurrentHashMap<>();
    private final Map<String, String> searchCache = new ConcurrentHashMap<>();

    public LoganLocalServer(AssetManager assets, java.io.File filesDir) {
        this.assets = assets;
        this.offlineDir = new java.io.File(filesDir, "offline_tracks");
        if (!this.offlineDir.exists()) this.offlineDir.mkdirs();
    }

    public void start() {
        if (running) return;
        running = true;
        final java.util.concurrent.CountDownLatch latch = new java.util.concurrent.CountDownLatch(1);
        Thread t = new Thread(() -> {
            try {
                ServerSocket ss = null;
                for (int p = 18888; p <= 18898; p++) {
                    try {
                        ServerSocket cand = new ServerSocket();
                        cand.setReuseAddress(true);
                        cand.bind(new java.net.InetSocketAddress(InetAddress.getByName("127.0.0.1"), p), 50);
                        ss = cand;
                        PORT = p;
                        break;
                    } catch (Exception ignored) {}
                }
                serverSocket = ss;
                latch.countDown();
                while (running && serverSocket != null) {
                    final Socket client = serverSocket.accept();
                    pool.execute(() -> handleClient(client));
                }
            } catch (Exception e) {
                latch.countDown();
                e.printStackTrace();
            }
        });
        t.setDaemon(true);
        t.start();
        try {
            latch.await(1500, java.util.concurrent.TimeUnit.MILLISECONDS);
        } catch (InterruptedException ignored) {}
        pool.execute(this::getYtVisitorData);
    }

    public void stop() {
        running = false;
        try {
            if (serverSocket != null) serverSocket.close();
        } catch (Exception ignored) {}
    }

    private void handleClient(Socket socket) {
        try (Socket s = socket) {
            try {
                s.setTcpNoDelay(true);
                s.setSendBufferSize(262144);
            } catch (Exception ignored) {}
            BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
            OutputStream out = s.getOutputStream();

            String requestLine = in.readLine();
            if (requestLine == null || requestLine.isEmpty()) return;

            String rangeHeader = null;
            String line;
            while ((line = in.readLine()) != null && !line.isEmpty()) {
                if (line.toLowerCase().startsWith("range:")) {
                    rangeHeader = line.substring(6).trim();
                }
            }

            String[] parts = requestLine.split(" ");
            if (parts.length < 2) return;
            String method = parts[0];
            String fullPath = parts[1];

            if ("OPTIONS".equalsIgnoreCase(method)) {
                sendHeaders(out, "204 No Content", "text/plain", 0, null);
                return;
            }

            String path = fullPath;
            String queryStr = "";
            int qIdx = fullPath.indexOf('?');
            if (qIdx >= 0) {
                path = fullPath.substring(0, qIdx);
                queryStr = fullPath.substring(qIdx + 1);
            }

            if (path.equals("/api/search")) {
                String q = getQueryParam(queryStr, "q");
                handleSearch(out, q);
            } else if (path.equals("/api/artist")) {
                handleArtist(out, getQueryParam(queryStr, "id"), getQueryParam(queryStr, "name"));
            } else if (path.equals("/api/album")) {
                handleAlbum(out, getQueryParam(queryStr, "id"), getQueryParam(queryStr, "name"), getQueryParam(queryStr, "artist"));
            } else if (path.equals("/api/suggest")) {
                String q = getQueryParam(queryStr, "q");
                handleSuggest(out, q);
            } else if (path.equals("/api/trending")) {
                String cat = getQueryParam(queryStr, "cat");
                handleTrending(out, cat);
            } else if (path.startsWith("/api/resolve/")) {
                String trackId = path.substring("/api/resolve/".length());
                handleResolve(out, trackId);
            } else if (path.startsWith("/api/offline/")) {
                Thread.currentThread().setPriority(Thread.MAX_PRIORITY);
                String trackId = path.substring("/api/offline/".length());
                handleOffline(out, trackId, rangeHeader);
            } else if (path.equals("/api/hls")) {
                String target = getQueryParam(queryStr, "url");
                handleHls(out, target);
            } else if (path.equals("/api/proxy")) {
                Thread.currentThread().setPriority(Thread.MAX_PRIORITY);
                String target = getQueryParam(queryStr, "url");
                handleProxy(out, target, rangeHeader);
            } else if (path.equals("/api/lyrics")) {
                String title = getQueryParam(queryStr, "title");
                String artist = getQueryParam(queryStr, "artist");
                handleLyrics(out, title, artist);
            } else {
                if (path.equals("/") || path.isEmpty()) path = "/index.html";
                serveAsset(out, path.substring(1));
            }
        } catch (Exception e) {
            // Ignore normal client disconnects
        }
    }

    private void serveAsset(OutputStream out, String assetName) throws IOException {
        try (InputStream is = assets.open(assetName)) {
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            byte[] tmp = new byte[16384];
            int n;
            while ((n = is.read(tmp)) != -1) buf.write(tmp, 0, n);
            byte[] data = buf.toByteArray();
            String mime = "application/octet-stream";
            if (assetName.endsWith(".html")) mime = "text/html; charset=utf-8";
            else if (assetName.endsWith(".js")) mime = "application/javascript; charset=utf-8";
            else if (assetName.endsWith(".css")) mime = "text/css; charset=utf-8";
            else if (assetName.endsWith(".png")) mime = "image/png";
            else if (assetName.endsWith(".json")) mime = "application/json";
            sendBytes(out, "200 OK", mime, data);
        } catch (IOException e) {
            sendJson(out, "404 Not Found", "{\"error\":\"Not found\"}");
        }
    }

    private synchronized String refreshClientId() {
        long now = System.currentTimeMillis();
        if (now - scClientUpdated < 3600_000L && scClientId != null) return scClientId;
        try {
            String html = httpGetString("https://soundcloud.com");
            Pattern p = Pattern.compile("https://a-v2\\.sndcdn\\.com/assets/[^\"]+\\.js");
            Matcher m = p.matcher(html);
            java.util.List<String> urls = new java.util.ArrayList<>();
            while (m.find()) urls.add(m.group());
            for (int i = urls.size() - 1; i >= Math.max(0, urls.size() - 4); i--) {
                String js = httpGetString(urls.get(i));
                Matcher cm = Pattern.compile("client_id:\"([a-zA-Z0-9]+)\"").matcher(js);
                if (cm.find()) {
                    scClientId = cm.group(1);
                    scClientUpdated = now;
                    return scClientId;
                }
            }
        } catch (Exception ignored) {}
        return scClientId;
    }

    private JSONArray googleSuggest(String query) {
        JSONArray out = new JSONArray();
        try {
            String url = "https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q="
                + URLEncoder.encode(query, "UTF-8");
            HttpResult res = httpGet(url);
            JSONArray root = new JSONArray(res.body);
            if (root.length() > 1) {
                JSONArray arr = root.getJSONArray(1);
                for (int i = 0; i < Math.min(arr.length(), 8); i++) {
                    out.put(arr.getString(i));
                }
            }
        } catch (Exception ignored) {}
        return out;
    }

    private void handleSuggest(OutputStream out, String q) throws IOException {
        JSONObject resp = new JSONObject();
        try {
            resp.put("suggestions", (q == null || q.trim().isEmpty()) ? new JSONArray() : googleSuggest(q.trim()));
        } catch (Exception e) {
            try { resp.put("suggestions", new JSONArray()); } catch (Exception ignored) {}
        }
        sendJson(out, "200 OK", resp.toString());
    }

    private String scSearchJson(String query, int limit) throws Exception {
        return scSearchJson(query, limit, true);
    }

    private String scSearchJson(String query, int limit, boolean allowAutocorrect) throws Exception {
        String cacheKey = query + ":" + limit;
        if (searchCache.containsKey(cacheKey)) return searchCache.get(cacheKey);

        String url = "https://api-v2.soundcloud.com/search/tracks?q="
            + URLEncoder.encode(query, "UTF-8") + "&client_id=" + scClientId + "&limit=40";
        HttpResult res = httpGet(url);
        if (res.code == 401 || res.code == 403) {
            refreshClientId();
            url = "https://api-v2.soundcloud.com/search/tracks?q="
                + URLEncoder.encode(query, "UTF-8") + "&client_id=" + scClientId + "&limit=40";
            res = httpGet(url);
        }

        JSONObject raw = new JSONObject(res.body);
        JSONArray col = raw.optJSONArray("collection");
        JSONArray outArr = new JSONArray();
        java.util.Set<String> seen = new java.util.HashSet<>();
        if (col != null) {
            for (int i = 0; i < col.length(); i++) {
                JSONObject tr = col.getJSONObject(i);
                // Strictly skip 30-second Go+ previews!
                if ("SNIP".equals(tr.optString("policy", "")) || tr.optBoolean("snipped", false)) continue;
                long durMs = tr.optLong("duration", 0);
                if (durMs < 45000) continue;

                JSONObject media = tr.optJSONObject("media");
                JSONArray trans = media != null ? media.optJSONArray("transcodings") : null;
                if (trans == null || trans.length() == 0) continue;

                String tid = String.valueOf(tr.get("id"));
                transcodingCache.put(tid, trans);
                String tAuth = tr.optString("track_authorization", "");
                if (!tAuth.isEmpty()) trackAuthCache.put(tid, tAuth);

                long durSec = durMs / 1000;
                long mins = durSec / 60;
                long secs = durSec % 60;

                String art = tr.optString("artwork_url", "");
                if (art.isEmpty() || "null".equals(art)) {
                    JSONObject u = tr.optJSONObject("user");
                    if (u != null) art = u.optString("avatar_url", "");
                }
                if (!art.isEmpty()) art = art.replace("-large", "-t500x500");

                JSONObject user = tr.optJSONObject("user");
                String artist = user != null ? user.optString("username", "Unknown Artist") : "Unknown Artist";

                JSONObject item = new JSONObject();
                item.put("id", tid);
                item.put("title", tr.optString("title", "Unknown Title"));
                item.put("artist", artist);
                item.put("duration", durSec);
                item.put("duration_str", String.format("%d:%02d", mins, secs));
                item.put("thumbnail", art);
                outArr.put(item);
                seen.add(tid);
                if (outArr.length() >= 16) break;
            }
        }

        // Smart Google-style fallback if partial query returned few full-length tracks
        if (allowAutocorrect && outArr.length() < 4) {
            JSONArray suggs = googleSuggest(query);
            if (suggs.length() > 0) {
                String topSugg = suggs.getString(0);
                if (!topSugg.equalsIgnoreCase(query)) {
                    JSONObject extraObj = new JSONObject(scSearchJson(topSugg, 40, false));
                    JSONArray extraArr = extraObj.optJSONArray("results");
                    if (extraArr != null) {
                        for (int i = 0; i < extraArr.length(); i++) {
                            JSONObject it = extraArr.getJSONObject(i);
                            if (!seen.contains(it.getString("id"))) {
                                outArr.put(it);
                                seen.add(it.getString("id"));
                            }
                            if (outArr.length() >= 16) break;
                        }
                    }
                }
            }
        }

        JSONObject resp = new JSONObject();
        resp.put("results", outArr);
        String jsonStr = resp.toString();
        searchCache.put(cacheKey, jsonStr);
        return jsonStr;
    }

    private String ytmSearchJson(String query, int limit, boolean allowAutocorrect) throws Exception {
        String cacheKey = "ytm:" + query + ":" + limit;
        if (searchCache.containsKey(cacheKey)) return searchCache.get(cacheKey);

        JSONArray outArr = new JSONArray();
        java.util.Set<String> seen = new java.util.HashSet<>();
        try {
            JSONObject client = new JSONObject();
            client.put("clientName", "WEB_REMIX");
            client.put("clientVersion", "1.20241101.01.00");
            client.put("hl", "en");
            client.put("gl", "US");
            JSONObject ctx = new JSONObject();
            ctx.put("client", client);
            JSONObject payload = new JSONObject();
            payload.put("context", ctx);
            payload.put("query", query);
            payload.put("params", "EgWKAQIIAWoKEAMQBBAJEAoQBQ%3D%3D");

            HttpResult res = httpPost(
                "https://music.youtube.com/youtubei/v1/search?prettyPrint=false",
                payload.toString(),
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                null, null
            );
            JSONObject root = new JSONObject(res.body);
            walkYtmJson(root, outArr, seen, limit);
        } catch (Exception ignored) {}

        if (allowAutocorrect && outArr.length() < 4) {
            JSONArray suggs = googleSuggest(query);
            if (suggs.length() > 0) {
                String topSugg = suggs.getString(0);
                if (!topSugg.equalsIgnoreCase(query)) {
                    JSONObject extraObj = new JSONObject(ytmSearchJson(topSugg, limit, false));
                    JSONArray extraArr = extraObj.optJSONArray("results");
                    if (extraArr != null) {
                        for (int i = 0; i < extraArr.length(); i++) {
                            JSONObject it = extraArr.getJSONObject(i);
                            if (!seen.contains(it.getString("id"))) {
                                outArr.put(it);
                                seen.add(it.getString("id"));
                            }
                            if (outArr.length() >= limit) break;
                        }
                    }
                }
            }
        }

        if (outArr.length() < 4) {
            try {
                JSONObject scObj = new JSONObject(scSearchJson(query, limit, allowAutocorrect));
                JSONArray scArr = scObj.optJSONArray("results");
                if (scArr != null) {
                    for (int i = 0; i < scArr.length(); i++) {
                        outArr.put(scArr.getJSONObject(i));
                        if (outArr.length() >= limit) break;
                    }
                }
            } catch (Exception ignored) {}
        }

        JSONObject resp = new JSONObject();
        resp.put("results", outArr);
        String jsonStr = resp.toString();
        searchCache.put(cacheKey, jsonStr);
        return jsonStr;
    }

    private void walkYtmJson(Object node, JSONArray outArr, java.util.Set<String> seen, int limit) {
        if (outArr.length() >= limit || node == null) return;
        if (node instanceof JSONObject) {
            JSONObject obj = (JSONObject) node;
            if (obj.has("musicResponsiveListItemRenderer")) {
                try {
                    JSONObject item = obj.getJSONObject("musicResponsiveListItemRenderer");
                    String vid = "";
                    JSONObject pData = item.optJSONObject("playlistItemData");
                    if (pData != null) vid = pData.optString("videoId", "");
                    if (vid.isEmpty()) {
                        try {
                            vid = item.getJSONObject("overlay")
                                .getJSONObject("musicItemThumbnailOverlayRenderer")
                                .getJSONObject("content")
                                .getJSONObject("musicPlayButtonRenderer")
                                .getJSONObject("playNavigationEndpoint")
                                .getJSONObject("watchEndpoint")
                                .getString("videoId");
                        } catch (Exception ignored) {}
                    }
                    if (vid.isEmpty() || seen.contains("yt_" + vid)) return;

                    JSONArray cols = item.optJSONArray("flexColumns");
                    String title = "";
                    String artist = "Official Artist";
                    String artistId = "";
                    String album = "";
                    String albumId = "";
                    long durSec = 0;
                    if (cols != null && cols.length() >= 1) {
                        JSONArray runs = cols.getJSONObject(0)
                            .getJSONObject("musicResponsiveListItemFlexColumnRenderer")
                            .getJSONObject("text").optJSONArray("runs");
                        if (runs != null && runs.length() > 0) title = runs.getJSONObject(0).optString("text", "");
                    }
                    if (cols != null && cols.length() >= 2) {
                        JSONArray runs = cols.getJSONObject(1)
                            .getJSONObject("musicResponsiveListItemFlexColumnRenderer")
                            .getJSONObject("text").optJSONArray("runs");
                        if (runs != null) {
                            int partIdx = 0;
                            for (int i = 0; i < runs.length(); i++) {
                                JSONObject ro = runs.getJSONObject(i);
                                String txt = ro.optString("text", "");
                                if (" • ".equals(txt) || txt.isEmpty()) continue;
                                String bid = "";
                                try { bid = ro.getJSONObject("navigationEndpoint").getJSONObject("browseEndpoint").optString("browseId", ""); } catch (Exception ignored) {}
                                if (partIdx == 0) {
                                    artist = txt;
                                    if (bid.startsWith("UC")) artistId = bid;
                                } else if (partIdx == 1 && !txt.contains(":") && !txt.toLowerCase().contains("plays") && !txt.toLowerCase().contains("views")) {
                                    if (bid.startsWith("MPREb_")) {
                                        album = txt;
                                        albumId = bid;
                                    }
                                }
                                partIdx++;
                                if (txt.contains(":") && txt.length() <= 7) {
                                    String[] sp = txt.split(":");
                                    if (sp.length == 2) {
                                        try { durSec = Long.parseLong(sp[0]) * 60 + Long.parseLong(sp[1]); } catch (Exception ignored) {}
                                    }
                                }
                            }
                        }
                    }
                    String thumb = "https://i.ytimg.com/vi/" + vid + "/hqdefault.jpg";
                    try {
                        JSONArray thumbs = item.getJSONObject("thumbnail")
                            .getJSONObject("musicThumbnailRenderer")
                            .getJSONObject("thumbnail").getJSONArray("thumbnails");
                        if (thumbs.length() > 0) thumb = thumbs.getJSONObject(thumbs.length() - 1).optString("url", thumb);
                        if (thumb.contains("googleusercontent.com")) {
                            thumb = thumb.replaceAll("=w\\d+-h\\d+", "=w544-h544");
                        }
                    } catch (Exception ignored) {}

                    if (!title.isEmpty()) {
                        seen.add("yt_" + vid);
                        long mins = durSec / 60;
                        long secs = durSec % 60;
                        JSONObject row = new JSONObject();
                        row.put("id", "yt_" + vid);
                        row.put("title", title);
                        row.put("artist", artist);
                        row.put("artistId", artistId);
                        row.put("album", album);
                        row.put("albumId", albumId);
                        row.put("duration", durSec);
                        row.put("duration_str", durSec > 0 ? String.format("%d:%02d", mins, secs) : "3:00");
                        row.put("thumbnail", thumb);
                        outArr.put(row);
                    }
                } catch (Exception ignored) {}
                return;
            }
            java.util.Iterator<String> keys = obj.keys();
            while (keys.hasNext()) {
                walkYtmJson(obj.opt(keys.next()), outArr, seen, limit);
            }
        } else if (node instanceof JSONArray) {
            JSONArray arr = (JSONArray) node;
            for (int i = 0; i < arr.length(); i++) {
                walkYtmJson(arr.opt(i), outArr, seen, limit);
            }
        }
    }

    private void handleArtist(OutputStream out, String artistId, String name) throws IOException {
        try {
            JSONObject client = new JSONObject();
            client.put("clientName", "WEB_REMIX");
            client.put("clientVersion", "1.20241101.01.00");
            client.put("hl", "en");
            client.put("gl", "US");
            JSONObject ctx = new JSONObject();
            ctx.put("client", client);
            String ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

            if ((artistId == null || artistId.isEmpty()) && name != null && !name.isEmpty()) {
                JSONObject sp = new JSONObject();
                sp.put("context", ctx);
                sp.put("query", name);
                sp.put("params", "EgWKAQIgAWoKEAMQBBAJEAoQBQ%3D%3D");
                HttpResult sr = httpPost("https://music.youtube.com/youtubei/v1/search?prettyPrint=false", sp.toString(), ua, null, null);
                Matcher m = Pattern.compile("\"browseId\"\\s*:\\s*\"(UC[a-zA-Z0-9_-]+)\"").matcher(sr.body);
                if (m.find()) artistId = m.group(1);
            }

            JSONArray songs = new JSONArray();
            if (name != null && !name.isEmpty()) {
                songs = new JSONObject(ytmSearchJson(name, 16, false)).optJSONArray("results");
                if (songs == null) songs = new JSONArray();
            }
            JSONArray albums = new JSONArray();
            JSONArray singles = new JSONArray();
            if (artistId != null && !artistId.isEmpty()) {
                JSONObject bp = new JSONObject();
                bp.put("context", ctx);
                bp.put("browseId", artistId);
                HttpResult br = httpPost("https://music.youtube.com/youtubei/v1/browse?prettyPrint=false", bp.toString(), ua, null, null);
                walkArtistBrowse(new JSONObject(br.body), albums, singles);
            }
            JSONObject resp = new JSONObject();
            resp.put("name", name != null ? name : "");
            resp.put("id", artistId != null ? artistId : "");
            resp.put("songs", songs);
            resp.put("albums", albums);
            resp.put("singles", singles);
            sendJson(out, "200 OK", resp.toString());
        } catch (Exception e) {
            sendJson(out, "200 OK", "{\"songs\":[],\"albums\":[],\"singles\":[]}");
        }
    }

    private void walkArtistBrowse(Object node, JSONArray albums, JSONArray singles) {
        if (node == null) return;
        if (node instanceof JSONObject) {
            JSONObject obj = (JSONObject) node;
            if (obj.has("musicCarouselShelfRenderer")) {
                try {
                    JSONObject s = obj.getJSONObject("musicCarouselShelfRenderer");
                    String st = "";
                    JSONArray runs = s.getJSONObject("header").getJSONObject("musicCarouselShelfBasicHeaderRenderer").getJSONObject("title").getJSONArray("runs");
                    for (int i = 0; i < runs.length(); i++) st += runs.getJSONObject(i).optString("text", "");
                    String stl = st.toLowerCase();
                    JSONArray target = stl.contains("album") ? albums : (stl.contains("single") ? singles : null);
                    if (target != null) {
                        JSONArray contents = s.optJSONArray("contents");
                        if (contents != null) {
                            for (int i = 0; i < contents.length(); i++) {
                                JSONObject it = contents.getJSONObject(i).optJSONObject("musicTwoRowItemRenderer");
                                if (it == null) continue;
                                String nm = it.getJSONObject("title").getJSONArray("runs").getJSONObject(0).optString("text", "");
                                String bid = it.getJSONObject("navigationEndpoint").getJSONObject("browseEndpoint").optString("browseId", "");
                                String sub = "";
                                JSONArray sruns = it.optJSONObject("subtitle") != null ? it.getJSONObject("subtitle").optJSONArray("runs") : null;
                                if (sruns != null) for (int j = 0; j < sruns.length(); j++) sub += sruns.getJSONObject(j).optString("text", "");
                                String th = "";
                                try {
                                    JSONArray ths = it.getJSONObject("thumbnailRenderer").getJSONObject("musicThumbnailRenderer").getJSONObject("thumbnail").getJSONArray("thumbnails");
                                    if (ths.length() > 0) th = ths.getJSONObject(ths.length() - 1).optString("url", "").replaceAll("=w\\d+-h\\d+", "=w544-h544");
                                } catch (Exception ignored) {}
                                if (!nm.isEmpty() && !bid.isEmpty()) {
                                    JSONObject row = new JSONObject();
                                    row.put("title", nm); row.put("id", bid); row.put("subtitle", sub); row.put("thumbnail", th);
                                    target.put(row);
                                }
                            }
                        }
                    }
                } catch (Exception ignored) {}
            }
            java.util.Iterator<String> keys = obj.keys();
            while (keys.hasNext()) walkArtistBrowse(obj.opt(keys.next()), albums, singles);
        } else if (node instanceof JSONArray) {
            JSONArray arr = (JSONArray) node;
            for (int i = 0; i < arr.length(); i++) walkArtistBrowse(arr.opt(i), albums, singles);
        }
    }

    private void handleAlbum(OutputStream out, String albumId, String name, String artist) throws IOException {
        try {
            JSONObject client = new JSONObject();
            client.put("clientName", "WEB_REMIX");
            client.put("clientVersion", "1.20241101.01.00");
            client.put("hl", "en");
            client.put("gl", "US");
            JSONObject ctx = new JSONObject();
            ctx.put("client", client);
            JSONArray tracks = new JSONArray();
            String[] thumbHolder = new String[]{""};
            if ((albumId == null || albumId.isEmpty()) && name != null && !name.isEmpty()) {
                String sq = (artist != null && !artist.isEmpty() && !artist.equalsIgnoreCase("Album"))
                        ? (name + " " + artist).trim() : name;
                JSONObject sp = new JSONObject();
                sp.put("context", ctx);
                sp.put("query", sq);
                HttpResult sr = httpPost("https://music.youtube.com/youtubei/v1/search?prettyPrint=false", sp.toString(), "Mozilla/5.0", null, null);
                java.util.regex.Matcher m = java.util.regex.Pattern.compile("(MPREb_[A-Za-z0-9_-]+)").matcher(sr.body != null ? sr.body : "");
                if (m.find()) albumId = m.group(1);
            }
            if (albumId != null && !albumId.isEmpty()) {
                JSONObject bp = new JSONObject();
                bp.put("context", ctx);
                bp.put("browseId", albumId);
                HttpResult br = httpPost("https://music.youtube.com/youtubei/v1/browse?prettyPrint=false", bp.toString(), "Mozilla/5.0", null, null);
                walkAlbumBrowse(new JSONObject(br.body), tracks, thumbHolder, artist, name, albumId);
            }
            if (tracks.length() == 0 && (name != null || artist != null)) {
                String q = ((name != null ? name : "") + " " + (artist != null ? artist : "")).trim();
                tracks = new JSONObject(ytmSearchJson(q, 12, false)).optJSONArray("results");
                if (tracks == null) tracks = new JSONArray();
                if (tracks.length() > 0 && thumbHolder[0].isEmpty()) thumbHolder[0] = tracks.getJSONObject(0).optString("thumbnail", "");
            }
            if (!thumbHolder[0].isEmpty()) {
                for (int i = 0; i < tracks.length(); i++) {
                    JSONObject tr = tracks.optJSONObject(i);
                    if (tr != null && tr.optString("thumbnail", "").isEmpty()) {
                        tr.put("thumbnail", thumbHolder[0]);
                    }
                }
            }
            JSONObject resp = new JSONObject();
            resp.put("title", name != null ? name : "");
            resp.put("artist", artist != null ? artist : "");
            resp.put("thumbnail", thumbHolder[0]);
            resp.put("tracks", tracks);
            sendJson(out, "200 OK", resp.toString());
        } catch (Exception e) {
            sendJson(out, "200 OK", "{\"tracks\":[]}");
        }
    }

    private void walkAlbumBrowse(Object node, JSONArray tracks, String[] thumbHolder, String artist, String albumName, String albumId) {
        if (node == null) return;
        if (node instanceof JSONObject) {
            JSONObject obj = (JSONObject) node;
            if (obj.has("musicResponsiveHeaderRenderer")) {
                try {
                    JSONArray ths = obj.getJSONObject("musicResponsiveHeaderRenderer").getJSONObject("thumbnail").getJSONObject("musicThumbnailRenderer").getJSONObject("thumbnail").getJSONArray("thumbnails");
                    if (ths.length() > 0) thumbHolder[0] = ths.getJSONObject(ths.length() - 1).optString("url", "").replaceAll("=w\\d+-h\\d+", "=w544-h544");
                } catch (Exception ignored) {}
            }
            if (obj.has("musicResponsiveListItemRenderer")) {
                try {
                    JSONObject it = obj.getJSONObject("musicResponsiveListItemRenderer");
                    String vid = it.optJSONObject("playlistItemData") != null ? it.getJSONObject("playlistItemData").optString("videoId", "") : "";
                    if (vid.isEmpty()) {
                        try { vid = it.getJSONObject("overlay").getJSONObject("musicItemThumbnailOverlayRenderer").getJSONObject("content").getJSONObject("musicPlayButtonRenderer").getJSONObject("playNavigationEndpoint").getJSONObject("watchEndpoint").getString("videoId"); } catch (Exception ignored) {}
                    }
                    String tTitle = it.getJSONArray("flexColumns").getJSONObject(0).getJSONObject("musicResponsiveListItemFlexColumnRenderer").getJSONObject("text").getJSONArray("runs").getJSONObject(0).optString("text", "");
                    if (!vid.isEmpty() && !tTitle.isEmpty()) {
                        JSONObject row = new JSONObject();
                        row.put("id", "yt_" + vid);
                        row.put("title", tTitle);
                        row.put("artist", artist != null ? artist : "Official Artist");
                        row.put("album", albumName != null ? albumName : "");
                        row.put("albumId", albumId != null ? albumId : "");
                        row.put("duration", 0);
                        row.put("duration_str", "Track");
                        row.put("thumbnail", thumbHolder[0]);
                        tracks.put(row);
                    }
                } catch (Exception ignored) {}
            }
            java.util.Iterator<String> keys = obj.keys();
            while (keys.hasNext()) walkAlbumBrowse(obj.opt(keys.next()), tracks, thumbHolder, artist, albumName, albumId);
        } else if (node instanceof JSONArray) {
            JSONArray arr = (JSONArray) node;
            for (int i = 0; i < arr.length(); i++) walkAlbumBrowse(arr.opt(i), tracks, thumbHolder, artist, albumName, albumId);
        }
    }

    private void handleSearch(OutputStream out, String q) throws IOException {
        if (q == null || q.trim().isEmpty()) {
            sendJson(out, "200 OK", "{\"results\":[]}");
            return;
        }
        try {
            sendJson(out, "200 OK", ytmSearchJson(q.trim(), 16, true));
        } catch (Exception e) {
            sendJson(out, "500 Internal Server Error", "{\"results\":[],\"error\":\"search_failed\"}");
        }
    }

    private void handleTrending(OutputStream out, String cat) throws IOException {
        String q = "mahraganat 2025 egypt";
        if ("bass".equals(cat)) q = "car bass boosted extreme";
        else if ("phonk".equals(cat)) q = "drift phonk aggressive";
        else if ("arabic".equals(cat)) q = "amr diab wegz arabic hits";
        else if ("carrozzeria".equals(cat)) q = "carrozzeria pioneer sound test";
        try {
            sendJson(out, "200 OK", scSearchJson(q, 12));
        } catch (Exception e) {
            sendJson(out, "200 OK", "{\"results\":[]}");
        }
    }

    private volatile String ytVisitorData = "";
    private volatile long ytVisitorUpdated = 0;

    private synchronized String getYtVisitorData() {
        long now = System.currentTimeMillis();
        if (!ytVisitorData.isEmpty() && (now - ytVisitorUpdated < 3600000L)) return ytVisitorData;
        try {
            String html = httpGetString("https://www.youtube.com/");
            Matcher m = Pattern.compile("\"visitorData\"\\s*:\\s*\"([^\"]+)\"").matcher(html);
            if (m.find()) {
                ytVisitorData = m.group(1);
                ytVisitorUpdated = now;
            }
        } catch (Exception ignored) {}
        return ytVisitorData;
    }

    private void handleResolveYt(OutputStream out, String vid) throws IOException {
        try {
            String vd = getYtVisitorData();
            String ua = "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15";
            JSONObject client = new JSONObject();
            client.put("clientName", "VISIONOS");
            client.put("clientVersion", "1.02");
            client.put("deviceMake", "Apple");
            client.put("deviceModel", "RealityDevice17,1");
            client.put("userAgent", ua);
            client.put("osName", "visionOS");
            client.put("osVersion", "26.5.23O471");
            client.put("hl", "en");
            client.put("visitorData", vd);
            JSONObject ctx = new JSONObject();
            ctx.put("client", client);
            JSONObject payload = new JSONObject();
            payload.put("context", ctx);
            payload.put("videoId", vid);
            payload.put("contentCheckOk", true);
            payload.put("racyCheckOk", true);

            HttpResult res = httpPostWithVisitor(
                "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
                payload.toString(), ua, "101", "1.02", vd
            );
            JSONObject root = new JSONObject(res.body);
            JSONArray fmts = root.getJSONObject("streamingData").getJSONArray("adaptiveFormats");
            String bestMp4a = null;
            String bestAny = null;
            for (int i = 0; i < fmts.length(); i++) {
                JSONObject f = fmts.getJSONObject(i);
                String mime = f.optString("mimeType", "");
                String u = f.optString("url", "");
                if (mime.startsWith("audio/") && !u.isEmpty()) {
                    bestAny = u;
                    if (mime.contains("mp4a")) bestMp4a = u;
                }
            }
            String chosen = bestMp4a != null ? bestMp4a : bestAny;
            if (chosen == null) {
                sendJson(out, "404 Not Found", "{\"error\":\"no_yt_stream\"}");
                return;
            }
            JSONObject resp = new JSONObject();
            resp.put("url", "/api/proxy?url=" + URLEncoder.encode(chosen, "UTF-8"));
            resp.put("is_hls", false);
            sendJson(out, "200 OK", resp.toString());
        } catch (Exception e) {
            sendJson(out, "500 Internal Server Error", "{\"error\":\"yt_resolve_failed\"}");
        }
    }

    private java.io.File getOfflineFile(String trackId) {
        String safe = (trackId != null ? trackId : "").replaceAll("[^a-zA-Z0-9_-]", "");
        return new java.io.File(offlineDir, safe + ".m4a");
    }

    private void handleOffline(OutputStream out, String trackId, String rangeHeader) throws IOException {
        java.io.File f = getOfflineFile(trackId);
        if (!f.exists() || f.length() == 0) {
            sendJson(out, "404 Not Found", "{\"error\":\"offline_not_found\"}");
            return;
        }
        long total = f.length();
        long start = 0;
        long end = total - 1;
        boolean hasRange = false;
        if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
            hasRange = true;
            String[] parts = rangeHeader.substring(6).split(",")[0].split("-");
            try {
                if (parts.length >= 1 && !parts[0].isEmpty()) start = Long.parseLong(parts[0].trim());
                if (parts.length >= 2 && !parts[1].isEmpty()) end = Long.parseLong(parts[1].trim());
            } catch (Exception ignored) {}
        }
        if (start < 0) start = 0;
        if (end >= total) end = total - 1;
        long len = Math.max(0, end - start + 1);
        String status = hasRange ? "206 Partial Content" : "200 OK";
        String cr = hasRange ? ("bytes " + start + "-" + end + "/" + total) : null;
        sendHeaders(out, status, "audio/mp4", len, cr);
        try (java.io.RandomAccessFile raf = new java.io.RandomAccessFile(f, "r")) {
            raf.seek(start);
            byte[] buf = new byte[65536];
            long rem = len;
            while (rem > 0) {
                int n = raf.read(buf, 0, (int) Math.min(buf.length, rem));
                if (n == -1) break;
                out.write(buf, 0, n);
                rem -= n;
            }
            out.flush();
        } catch (Exception ignored) {}
    }

    private void handleResolve(OutputStream out, String trackId) throws IOException {
        java.io.File localFile = getOfflineFile(trackId);
        if (localFile.exists() && localFile.length() > 1024) {
            try {
                JSONObject resp = new JSONObject();
                resp.put("url", "/api/offline/" + trackId.replaceAll("[^a-zA-Z0-9_-]", ""));
                resp.put("is_hls", false);
                resp.put("offline", true);
                sendJson(out, "200 OK", resp.toString());
                return;
            } catch (Exception ignored) {}
        }
        if (trackId != null && trackId.startsWith("yt_")) {
            handleResolveYt(out, trackId.substring(3));
            return;
        }
        try {
            JSONArray trans = transcodingCache.get(trackId);
            String trackAuth = trackAuthCache.get(trackId);
            if (trans == null) {
                String url = "https://api-v2.soundcloud.com/tracks/" + trackId + "?client_id=" + scClientId;
                HttpResult res = httpGet(url);
                if (res.code == 401 || res.code == 403) {
                    refreshClientId();
                    res = httpGet("https://api-v2.soundcloud.com/tracks/" + trackId + "?client_id=" + scClientId);
                }
                JSONObject tr = new JSONObject(res.body);
                trans = tr.getJSONObject("media").getJSONArray("transcodings");
                trackAuth = tr.optString("track_authorization", "");
                transcodingCache.put(trackId, trans);
                if (!trackAuth.isEmpty()) trackAuthCache.put(trackId, trackAuth);
            }

            java.util.List<JSONObject> ordered = new java.util.ArrayList<>();
            for (int i = 0; i < trans.length(); i++) {
                JSONObject t = trans.getJSONObject(i);
                if ("progressive".equals(t.getJSONObject("format").optString("protocol"))) ordered.add(t);
            }
            for (int i = 0; i < trans.length(); i++) {
                JSONObject t = trans.getJSONObject(i);
                if (!"progressive".equals(t.getJSONObject("format").optString("protocol"))) {
                    String mt = t.getJSONObject("format").optString("mime_type", "");
                    if (mt.contains("mp4a") || mt.contains("mpeg")) ordered.add(t);
                }
            }
            for (int i = 0; i < trans.length(); i++) {
                JSONObject t = trans.getJSONObject(i);
                if (!ordered.contains(t)) ordered.add(t);
            }

            String finalUrl = null;
            boolean isHls = false;
            String authQ = (trackAuth != null && !trackAuth.isEmpty())
                ? "&track_authorization=" + URLEncoder.encode(trackAuth, "UTF-8") : "";

            for (JSONObject cand : ordered) {
                try {
                    String streamApi = cand.getString("url") + "?client_id=" + scClientId + authQ;
                    HttpResult sr = httpGet(streamApi);
                    String u = new JSONObject(sr.body).optString("url", "");
                    if (!u.isEmpty() && !"null".equals(u)) {
                        finalUrl = u;
                        isHls = "hls".equals(cand.getJSONObject("format").optString("protocol"));
                        break;
                    }
                } catch (Exception ignored) {}
            }

            if (finalUrl == null) {
                sendJson(out, "404 Not Found", "{\"error\":\"no_stream\"}");
                return;
            }

            JSONObject resp = new JSONObject();
            if (isHls) {
                resp.put("url", "/api/hls?url=" + URLEncoder.encode(finalUrl, "UTF-8"));
            } else {
                resp.put("url", "/api/proxy?url=" + URLEncoder.encode(finalUrl, "UTF-8"));
            }
            resp.put("is_hls", isHls);
            sendJson(out, "200 OK", resp.toString());
        } catch (Exception e) {
            sendJson(out, "500 Internal Server Error", "{\"error\":\"resolve_failed\"}");
        }
    }

    private void handleHls(OutputStream out, String target) throws IOException {
        try {
            String playlist = httpGetString(target);
            URL base = new URL(target);
            StringBuilder sb = new StringBuilder();
            for (String rawLine : playlist.split("\\r?\\n")) {
                String s = rawLine.trim();
                if (!s.isEmpty() && !s.startsWith("#")) {
                    String abs = new URL(base, s).toString();
                    sb.append("/api/proxy?url=").append(URLEncoder.encode(abs, "UTF-8")).append("\n");
                } else if (s.startsWith("#EXT-X-MAP:URI=\"")) {
                    Matcher m = Pattern.compile("URI=\"([^\"]+)\"").matcher(s);
                    if (m.find()) {
                        String abs = new URL(base, m.group(1)).toString();
                        s = s.replace(m.group(1), "/api/proxy?url=" + URLEncoder.encode(abs, "UTF-8"));
                    }
                    sb.append(s).append("\n");
                } else {
                    sb.append(rawLine).append("\n");
                }
            }
            sendBytes(out, "200 OK", "application/vnd.apple.mpegurl", sb.toString().getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            sendJson(out, "500 Internal Server Error", "{\"error\":\"hls_failed\"}");
        }
    }

    private void handleProxy(OutputStream out, String target, String rangeHeader) throws IOException {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(target).openConnection();
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(20000);
            boolean isGv = target != null && target.contains("googlevideo.com");
            String ua = isGv
                ? "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"
                : "Mozilla/5.0";
            conn.setRequestProperty("User-Agent", ua);
            if (rangeHeader != null) {
                conn.setRequestProperty("Range", rangeHeader);
            } else if (isGv) {
                // Force bytes=0- so googlevideo serves at full unthrottled CDN speed (0.8s instead of 75s)
                conn.setRequestProperty("Range", "bytes=0-");
            }

            int code = conn.getResponseCode();
            String status = (rangeHeader != null && code == 206) ? "206 Partial Content" : (code == 206 || code == 200 ? "200 OK" : code + " OK");
            String ctype = conn.getContentType();
            if (ctype == null) ctype = "audio/mp4";
            long clen = conn.getContentLengthLong();
            String crange = (rangeHeader != null) ? conn.getHeaderField("Content-Range") : null;

            sendHeaders(out, status, ctype, clen, crange);
            try (InputStream is = new BufferedInputStream(conn.getInputStream(), 65536)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = is.read(buf)) != -1) {
                    out.write(buf, 0, n);
                }
                out.flush();
            }
        } catch (Exception ignored) {
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private void handleLyrics(OutputStream out, String title, String artist) throws IOException {
        try {
            String q = URLEncoder.encode((title + " " + (artist != null ? artist : "")).trim(), "UTF-8");
            HttpResult res = httpGet("https://lrclib.net/api/search?q=" + q);
            JSONArray arr = new JSONArray(res.body);
            if (arr.length() > 0) {
                JSONObject first = arr.getJSONObject(0);
                JSONObject resp = new JSONObject();
                resp.put("syncedLyrics", first.opt("syncedLyrics"));
                resp.put("plainLyrics", first.opt("plainLyrics"));
                sendJson(out, "200 OK", resp.toString());
                return;
            }
        } catch (Exception ignored) {}
        sendJson(out, "200 OK", "{\"syncedLyrics\":null,\"plainLyrics\":null}");
    }

    private static class HttpResult {
        int code;
        String body;
    }

    private HttpResult httpPost(String urlStr, String jsonBody, String ua, String clientNameId, String clientVer) throws IOException {
        return httpPostWithVisitor(urlStr, jsonBody, ua, clientNameId, clientVer, null);
    }

    private HttpResult httpPostWithVisitor(String urlStr, String jsonBody, String ua, String clientNameId, String clientVer, String visitorId) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setRequestMethod("POST");
        conn.setDoOutput(true);
        conn.setConnectTimeout(8000);
        conn.setReadTimeout(10000);
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("User-Agent", ua);
        if (clientNameId != null) conn.setRequestProperty("X-YouTube-Client-Name", clientNameId);
        if (clientVer != null) conn.setRequestProperty("X-YouTube-Client-Version", clientVer);
        if (visitorId != null && !visitorId.isEmpty()) conn.setRequestProperty("X-Goog-Visitor-Id", visitorId);
        try (OutputStream os = conn.getOutputStream()) {
            os.write(jsonBody.getBytes(StandardCharsets.UTF_8));
        }
        HttpResult res = new HttpResult();
        res.code = conn.getResponseCode();
        InputStream is = res.code >= 400 ? conn.getErrorStream() : conn.getInputStream();
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        if (is != null) {
            byte[] tmp = new byte[8192];
            int n;
            while ((n = is.read(tmp)) != -1) buf.write(tmp, 0, n);
            is.close();
        }
        res.body = buf.toString("UTF-8");
        conn.disconnect();
        return res;
    }

    private HttpResult httpGet(String urlStr) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setConnectTimeout(8000);
        conn.setReadTimeout(10000);
        conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36");
        HttpResult res = new HttpResult();
        res.code = conn.getResponseCode();
        InputStream is = res.code >= 400 ? conn.getErrorStream() : conn.getInputStream();
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        if (is != null) {
            byte[] tmp = new byte[8192];
            int n;
            while ((n = is.read(tmp)) != -1) buf.write(tmp, 0, n);
            is.close();
        }
        res.body = buf.toString("UTF-8");
        conn.disconnect();
        return res;
    }

    private String httpGetString(String urlStr) throws IOException {
        return httpGet(urlStr).body;
    }

    private String getQueryParam(String queryStr, String key) {
        if (queryStr == null || queryStr.isEmpty()) return "";
        for (String pair : queryStr.split("&")) {
            int idx = pair.indexOf('=');
            if (idx > 0 && pair.substring(0, idx).equals(key)) {
                try {
                    return URLDecoder.decode(pair.substring(idx + 1), "UTF-8");
                } catch (Exception e) {
                    return pair.substring(idx + 1);
                }
            }
        }
        return "";
    }

    private void sendHeaders(OutputStream out, String status, String mime, long length, String contentRange) throws IOException {
        StringBuilder sb = new StringBuilder();
        sb.append("HTTP/1.1 ").append(status).append("\r\n");
        sb.append("Content-Type: ").append(mime).append("\r\n");
        sb.append("Access-Control-Allow-Origin: *\r\n");
        sb.append("Access-Control-Allow-Methods: GET, HEAD, OPTIONS\r\n");
        sb.append("Access-Control-Allow-Headers: Range, Content-Type, Accept\r\n");
        sb.append("Access-Control-Expose-Headers: Content-Range, Content-Length, Accept-Ranges\r\n");
        sb.append("Accept-Ranges: bytes\r\n");
        if (length >= 0) sb.append("Content-Length: ").append(length).append("\r\n");
        if (contentRange != null) sb.append("Content-Range: ").append(contentRange).append("\r\n");
        sb.append("Connection: close\r\n\r\n");
        out.write(sb.toString().getBytes(StandardCharsets.UTF_8));
    }

    private void sendBytes(OutputStream out, String status, String mime, byte[] data) throws IOException {
        sendHeaders(out, status, mime, data.length, null);
        out.write(data);
        out.flush();
    }

    private void sendJson(OutputStream out, String status, String json) throws IOException {
        sendBytes(out, status, "application/json; charset=utf-8", json.getBytes(StandardCharsets.UTF_8));
    }
}
