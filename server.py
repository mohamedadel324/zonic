import os
import re
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from flask import Flask, request, Response, jsonify, send_from_directory
import httpx

app = Flask(__name__, static_folder='static', static_url_path='')
executor = ThreadPoolExecutor(max_workers=4)

# Fast in-memory caches
SEARCH_CACHE = {}
STREAM_CACHE = {}
SC_CLIENT_ID = "Hpp4j7peQTPimFlKMjTX3y3mK2946b7y"
SC_CLIENT_UPDATED = 0

HTTP_CLIENT = httpx.Client(timeout=10.0, follow_redirects=True, headers={
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
})

def refresh_sc_client_id():
    global SC_CLIENT_ID, SC_CLIENT_UPDATED
    if time.time() - SC_CLIENT_UPDATED < 3600 and SC_CLIENT_ID:
        return SC_CLIENT_ID
    try:
        r = HTTP_CLIENT.get('https://soundcloud.com')
        js_urls = re.findall(r'https://a-v2\.sndcdn\.com/assets/[^"]+\.js', r.text)
        for ju in reversed(js_urls[-4:]):
            js = HTTP_CLIENT.get(ju).text
            m = re.search(r'client_id:"([a-zA-Z0-9]+)"', js)
            if m:
                SC_CLIENT_ID = m.group(1)
                SC_CLIENT_UPDATED = time.time()
                return SC_CLIENT_ID
    except Exception as e:
        print("SC client_id refresh error:", e)
    return SC_CLIENT_ID

def google_suggest(query):
    try:
        r = HTTP_CLIENT.get(
            f"https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q={urllib.parse.quote(query)}"
        )
        data = r.json()
        if isinstance(data, list) and len(data) > 1 and isinstance(data[1], list):
            return [s for s in data[1] if isinstance(s, str)][:8]
    except Exception:
        pass
    return []

def sc_search(query, limit=40, allow_autocorrect=True):
    cid = SC_CLIENT_ID or refresh_sc_client_id()
    url = f"https://api-v2.soundcloud.com/search/tracks?q={urllib.parse.quote(query)}&client_id={cid}&limit={limit}"
    r = HTTP_CLIENT.get(url)
    if r.status_code in (401, 403):
        cid = refresh_sc_client_id()
        url = f"https://api-v2.soundcloud.com/search/tracks?q={urllib.parse.quote(query)}&client_id={cid}&limit={limit}"
        r = HTTP_CLIENT.get(url)
    data = r.json()
    results = []
    for tr in data.get('collection', []):
        # STRICTLY FILTER OUT 30-second Go+ previews (policy == 'SNIP' or duration < 45s)
        if tr.get('policy') == 'SNIP' or tr.get('snipped'):
            continue
        dur_ms = tr.get('duration') or 0
        if dur_ms < 45000:
            continue

        trans = tr.get('media', {}).get('transcodings', [])
        if not trans:
            continue
        tid = str(tr.get('id'))
        duration = int(dur_ms / 1000)
        mins, secs = divmod(duration, 60)
        artwork = tr.get('artwork_url') or (tr.get('user', {}) or {}).get('avatar_url') or ''
        if artwork:
            artwork = artwork.replace('-large', '-t500x500')

        # Cache transcodings + track_authorization immediately so playback is instant!
        STREAM_CACHE[tid] = {
            'transcodings': trans,
            'track_authorization': tr.get('track_authorization', ''),
            'expires': time.time() + 1800,
            'resolved': None
        }

        results.append({
            'id': tid,
            'title': tr.get('title') or 'Unknown Title',
            'artist': (tr.get('user') or {}).get('username') or 'Unknown Artist',
            'duration': duration,
            'duration_str': f"{mins}:{secs:02d}",
            'thumbnail': artwork
        })
        if len(results) >= 16:
            break

    # Smart Google-style fallback: if partial query had few full-length tracks, try top Google suggestion
    if allow_autocorrect and len(results) < 4:
        suggs = google_suggest(query)
        if suggs and suggs[0].lower() != query.lower():
            extra = sc_search(suggs[0], limit=40, allow_autocorrect=False)
            seen = {x['id'] for x in results}
            for item in extra:
                if item['id'] not in seen:
                    results.append(item)
                    seen.add(item['id'])
                if len(results) >= 16:
                    break
    return results

def ytm_search(query, limit=16, allow_autocorrect=True):
    url = "https://music.youtube.com/youtubei/v1/search?prettyPrint=false"
    payload = {
        "context": {
            "client": {
                "clientName": "WEB_REMIX",
                "clientVersion": "1.20241101.01.00",
                "hl": "en",
                "gl": "US"
            }
        },
        "query": query,
        "params": "EgWKAQIIAWoKEAMQBBAJEAoQBQ%3D%3D"
    }
    results = []
    seen = set()
    try:
        r = HTTP_CLIENT.post(url, json=payload, headers={"Content-Type": "application/json"})
        data = r.json()

        def walk(obj):
            if len(results) >= limit:
                return
            if isinstance(obj, dict):
                if "musicResponsiveListItemRenderer" in obj:
                    item = obj["musicResponsiveListItemRenderer"]
                    vid = (item.get("playlistItemData") or {}).get("videoId")
                    if not vid:
                        try:
                            vid = item["overlay"]["musicItemThumbnailOverlayRenderer"]["content"]["musicPlayButtonRenderer"]["playNavigationEndpoint"]["watchEndpoint"]["videoId"]
                        except Exception:
                            vid = None
                    if not vid or vid in seen:
                        return
                    cols = item.get("flexColumns", [])
                    title = ""
                    artist = "Official Artist"
                    artist_id = ""
                    album = ""
                    album_id = ""
                    dur_sec = 0
                    if len(cols) >= 1:
                        runs = cols[0].get("musicResponsiveListItemFlexColumnRenderer", {}).get("text", {}).get("runs", [])
                        if runs:
                            title = runs[0].get("text", "")
                    if len(cols) >= 2:
                        runs = cols[1].get("musicResponsiveListItemFlexColumnRenderer", {}).get("text", {}).get("runs", [])
                        parts = []
                        for x in runs:
                            t = x.get("text", "")
                            if t == " • " or not t:
                                continue
                            bid = x.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId", "")
                            parts.append((t, bid))
                        if parts:
                            artist = parts[0][0]
                            artist_id = parts[0][1] if parts[0][1].startswith("UC") else ""
                        if len(parts) >= 2 and ":" not in parts[1][0] and "plays" not in parts[1][0].lower() and "views" not in parts[1][0].lower():
                            if parts[1][1].startswith("MPREb_") or len(parts) >= 3:
                                album = parts[1][0]
                                album_id = parts[1][1] if parts[1][1].startswith("MPREb_") else ""
                        for t, _ in reversed(parts):
                            if ":" in t and len(t) <= 7:
                                try:
                                    sp = t.split(":")
                                    dur_sec = int(sp[-2]) * 60 + int(sp[-1])
                                    break
                                except Exception:
                                    pass
                    thumbs = item.get("thumbnail", {}).get("musicThumbnailRenderer", {}).get("thumbnail", {}).get("thumbnails", [])
                    thumb = thumbs[-1].get("url", "") if thumbs else f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"
                    if thumb and "googleusercontent.com" in thumb:
                        thumb = re.sub(r'=w\d+-h\d+', '=w544-h544', thumb)
                    if title:
                        seen.add(vid)
                        mins, secs = divmod(dur_sec, 60)
                        results.append({
                            "id": f"yt_{vid}",
                            "title": title,
                            "artist": artist,
                            "artistId": artist_id,
                            "album": album,
                            "albumId": album_id,
                            "duration": dur_sec,
                            "duration_str": f"{mins}:{secs:02d}" if dur_sec > 0 else "3:00",
                            "thumbnail": thumb
                        })
                else:
                    for v in obj.values():
                        walk(v)
            elif isinstance(obj, list):
                for v in obj:
                    walk(v)

        walk(data)
    except Exception as e:
        print("YTM search error:", e)

    if allow_autocorrect and len(results) < 4:
        suggs = google_suggest(query)
        if suggs and suggs[0].lower() != query.lower():
            extra = ytm_search(suggs[0], limit=limit, allow_autocorrect=False)
            for it in extra:
                if it["id"] not in {x["id"] for x in results}:
                    results.append(it)
                if len(results) >= limit:
                    break

    if len(results) < 4:
        try:
            sc_res = sc_search(query, limit=limit, allow_autocorrect=allow_autocorrect)
            for it in sc_res:
                results.append(it)
                if len(results) >= limit:
                    break
        except Exception:
            pass
    return results

@app.route('/api/suggest')
def suggest():
    q = request.args.get('q', '').strip()
    if not q:
        return jsonify({'suggestions': []})
    return jsonify({'suggestions': google_suggest(q)})

@app.route('/api/artist')
def api_artist():
    artist_id = request.args.get('id', '').strip()
    name = request.args.get('name', '').strip()
    ctx = {"client": {"clientName": "WEB_REMIX", "clientVersion": "1.20241101.01.00", "hl": "en", "gl": "US"}}
    try:
        if not artist_id and name:
            sr = HTTP_CLIENT.post("https://music.youtube.com/youtubei/v1/search?prettyPrint=false",
                                  json={"context": ctx, "query": name, "params": "EgWKAQIgAWoKEAMQBBAJEAoQBQ%3D%3D"},
                                  headers={"Content-Type": "application/json"}).json()
            m = re.search(r'"browseId":\s*"(UC[a-zA-Z0-9_-]+)"', str(sr).replace("'", '"'))
            if m:
                artist_id = m.group(1)
        songs = ytm_search(name or artist_id, limit=16, allow_autocorrect=False) if (name or artist_id) else []
        albums, singles = [], []
        thumb = songs[0]['thumbnail'] if songs else ''
        if artist_id:
            br = HTTP_CLIENT.post("https://music.youtube.com/youtubei/v1/browse?prettyPrint=false",
                                  json={"context": ctx, "browseId": artist_id},
                                  headers={"Content-Type": "application/json"}).json()
            def walk_br(o):
                if isinstance(o, dict):
                    if "musicCarouselShelfRenderer" in o:
                        s = o["musicCarouselShelfRenderer"]
                        st = "".join(r.get("text", "") for r in s.get("header", {}).get("musicCarouselShelfBasicHeaderRenderer", {}).get("title", {}).get("runs", []))
                        st_l = st.lower()
                        target_list = albums if "album" in st_l else (singles if "single" in st_l else None)
                        if target_list is not None:
                            for c in s.get("contents", []):
                                it = c.get("musicTwoRowItemRenderer")
                                if not it: continue
                                nm = "".join(r.get("text", "") for r in it.get("title", {}).get("runs", []))
                                bid = it.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId", "")
                                sub = "".join(r.get("text", "") for r in it.get("subtitle", {}).get("runs", []))
                                ths = it.get("thumbnailRenderer", {}).get("musicThumbnailRenderer", {}).get("thumbnail", {}).get("thumbnails", [])
                                th = ths[-1].get("url", "") if ths else ""
                                if th and "googleusercontent.com" in th:
                                    th = re.sub(r'=w\d+-h\d+', '=w544-h544', th)
                                if nm and bid:
                                    target_list.append({"title": nm, "id": bid, "subtitle": sub, "thumbnail": th})
                    for v in o.values(): walk_br(v)
                elif isinstance(o, list):
                    for v in o: walk_br(v)
            walk_br(br)
        return jsonify({"name": name, "id": artist_id, "thumbnail": thumb, "songs": songs, "albums": albums, "singles": singles})
    except Exception as e:
        return jsonify({"name": name, "songs": [], "albums": [], "singles": [], "error": str(e)})

@app.route('/api/album')
def api_album():
    album_id = request.args.get('id', '').strip()
    name = request.args.get('name', '').strip()
    artist = request.args.get('artist', '').strip()
    ctx = {"client": {"clientName": "WEB_REMIX", "clientVersion": "1.20241101.01.00", "hl": "en", "gl": "US"}}
    try:
        tracks = []
        thumb = ""
        if not album_id and name:
            sq = f"{name} {artist}".strip() if artist and artist.lower() != "album" else name
            sr = HTTP_CLIENT.post("https://music.youtube.com/youtubei/v1/search?prettyPrint=false",
                                  json={"context": ctx, "query": sq},
                                  headers={"Content-Type": "application/json"}).text
            m = re.search(r'(MPREb_[A-Za-z0-9_-]+)', sr)
            if m:
                album_id = m.group(1)
        if album_id:
            br = HTTP_CLIENT.post("https://music.youtube.com/youtubei/v1/browse?prettyPrint=false",
                                  json={"context": ctx, "browseId": album_id},
                                  headers={"Content-Type": "application/json"}).json()
            def walk_alb(o):
                nonlocal thumb
                if isinstance(o, dict):
                    if "musicResponsiveHeaderRenderer" in o:
                        ths = o["musicResponsiveHeaderRenderer"].get("thumbnail", {}).get("musicThumbnailRenderer", {}).get("thumbnail", {}).get("thumbnails", [])
                        if ths:
                            thumb = re.sub(r'=w\d+-h\d+', '=w544-h544', ths[-1].get("url", ""))
                    if "musicDetailHeaderRenderer" in o and not thumb:
                        ths = o["musicDetailHeaderRenderer"].get("thumbnail", {}).get("croppedSquareThumbnailRenderer", {}).get("thumbnail", {}).get("thumbnails", [])
                        if ths:
                            thumb = re.sub(r'=w\d+-h\d+', '=w544-h544', ths[-1].get("url", ""))
                    if "musicResponsiveListItemRenderer" in o:
                        it = o["musicResponsiveListItemRenderer"]
                        vid = (it.get("playlistItemData") or {}).get("videoId")
                        if not vid:
                            try: vid = it["overlay"]["musicItemThumbnailOverlayRenderer"]["content"]["musicPlayButtonRenderer"]["playNavigationEndpoint"]["watchEndpoint"]["videoId"]
                            except Exception: vid = None
                        cols = it.get("flexColumns", [])
                        t_title = ""
                        if cols:
                            runs = cols[0].get("musicResponsiveListItemFlexColumnRenderer", {}).get("text", {}).get("runs", [])
                            if runs: t_title = runs[0].get("text", "")
                        if vid and t_title:
                            tracks.append({"id": f"yt_{vid}", "title": t_title, "artist": artist or "Official Artist", "album": name, "albumId": album_id, "duration": 0, "duration_str": "Track", "thumbnail": thumb})
                    for v in o.values(): walk_alb(v)
                elif isinstance(o, list):
                    for v in o: walk_alb(v)
            walk_alb(br)
        if thumb:
            for tr in tracks:
                if not tr.get("thumbnail"):
                    tr["thumbnail"] = thumb
        if not tracks and (name or artist):
            tracks = ytm_search(f"{name} {artist}".strip(), limit=12, allow_autocorrect=False)
            if tracks and not thumb: thumb = tracks[0]["thumbnail"]
        return jsonify({"title": name, "artist": artist, "id": album_id, "thumbnail": thumb, "tracks": tracks})
    except Exception as e:
        return jsonify({"title": name, "artist": artist, "tracks": [], "error": str(e)})

@app.route('/api/search')
def search():
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({'results': []})
    if query in SEARCH_CACHE and (time.time() - SEARCH_CACHE[query]['time'] < 600):
        return jsonify({'results': SEARCH_CACHE[query]['results']})
    try:
        results = ytm_search(query, limit=16)
        SEARCH_CACHE[query] = {'results': results, 'time': time.time()}
        return jsonify({'results': results})
    except Exception as e:
        return jsonify({'error': str(e), 'results': []}), 500

@app.route('/api/trending')
def trending():
    cat = request.args.get('cat', 'mahraganat').strip()
    queries = {
        'mahraganat': 'mahraganat 2025 egypt',
        'bass': 'car bass boosted extreme',
        'phonk': 'drift phonk aggressive',
        'arabic': 'amr diab wegz arabic hits',
        'carrozzeria': 'carrozzeria pioneer sound test'
    }
    q = queries.get(cat, cat)
    cache_key = f"trend:{q}"
    if cache_key in SEARCH_CACHE and (time.time() - SEARCH_CACHE[cache_key]['time'] < 900):
        return jsonify({'results': SEARCH_CACHE[cache_key]['results']})
    try:
        results = sc_search(q, limit=12)
        SEARCH_CACHE[cache_key] = {'results': results, 'time': time.time()}
        return jsonify({'results': results})
    except Exception as e:
        return jsonify({'results': [], 'error': str(e)})

def resolve_sc_track(track_id):
    cid = SC_CLIENT_ID or refresh_sc_client_id()
    entry = STREAM_CACHE.get(track_id)
    if entry and entry.get('resolved') and time.time() < entry['expires']:
        return entry['resolved']

    trans = entry['transcodings'] if entry else None
    track_auth = entry.get('track_authorization', '') if entry else ''
    if not trans:
        r = HTTP_CLIENT.get(f"https://api-v2.soundcloud.com/tracks/{track_id}?client_id={cid}")
        if r.status_code in (401, 403):
            cid = refresh_sc_client_id()
            r = HTTP_CLIENT.get(f"https://api-v2.soundcloud.com/tracks/{track_id}?client_id={cid}")
        tr_json = r.json()
        trans = tr_json.get('media', {}).get('transcodings', [])
        track_auth = tr_json.get('track_authorization', '')

    # Order candidates: progressive MP3 first, then HLS mp4a/mpeg, then others
    ordered = []
    for t in trans:
        if t.get('format', {}).get('protocol') == 'progressive':
            ordered.append((t, False))
    for t in trans:
        if t.get('format', {}).get('protocol') != 'progressive':
            mt = t.get('format', {}).get('mime_type') or ''
            if 'mp4a' in mt or 'mpeg' in mt:
                ordered.append((t, t.get('format', {}).get('protocol') == 'hls'))
    for t in trans:
        if not any(t is x[0] for x in ordered):
            ordered.append((t, t.get('format', {}).get('protocol') == 'hls'))

    final_url = None
    is_hls = False
    for cand, cand_hls in ordered:
        try:
            auth_q = f"&track_authorization={urllib.parse.quote(track_auth, safe='')}" if track_auth else ""
            res_json = HTTP_CLIENT.get(f"{cand['url']}?client_id={cid}{auth_q}").json()
            u = res_json.get('url')
            if u:
                final_url = u
                is_hls = cand_hls
                break
        except Exception:
            continue

    if not final_url:
        raise Exception("No stream found")

    resolved = {'url': final_url, 'is_hls': is_hls}
    STREAM_CACHE[track_id] = {'transcodings': trans, 'track_authorization': track_auth, 'resolved': resolved, 'expires': time.time() + 1800}
    return resolved

YT_VISITOR_DATA = ""
YT_VISITOR_UPDATED = 0

def get_yt_visitor_data():
    global YT_VISITOR_DATA, YT_VISITOR_UPDATED
    if YT_VISITOR_DATA and (time.time() - YT_VISITOR_UPDATED < 3600):
        return YT_VISITOR_DATA
    try:
        r = HTTP_CLIENT.get("https://www.youtube.com/")
        m = re.search(r'"visitorData"\s*:\s*"([^"]+)"', r.text)
        if m:
            YT_VISITOR_DATA = m.group(1)
            YT_VISITOR_UPDATED = time.time()
    except Exception:
        pass
    return YT_VISITOR_DATA

def resolve_yt_track(vid):
    cache_key = f"yt_{vid}"
    entry = STREAM_CACHE.get(cache_key)
    if entry and entry.get('resolved') and time.time() < entry['expires']:
        return entry['resolved']

    vd = get_yt_visitor_data()
    ua = "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"
    url = "https://www.youtube.com/youtubei/v1/player?prettyPrint=false"
    payload = {
        "context": {
            "client": {
                "clientName": "VISIONOS",
                "clientVersion": "1.02",
                "deviceMake": "Apple",
                "deviceModel": "RealityDevice17,1",
                "userAgent": ua,
                "osName": "visionOS",
                "osVersion": "26.5.23O471",
                "hl": "en",
                "visitorData": vd
            }
        },
        "videoId": vid,
        "contentCheckOk": True,
        "racyCheckOk": True
    }
    headers = {
        "Content-Type": "application/json",
        "User-Agent": ua,
        "X-YouTube-Client-Name": "101",
        "X-YouTube-Client-Version": "1.02",
        "X-Goog-Visitor-Id": vd
    }
    r = HTTP_CLIENT.post(url, json=payload, headers=headers)
    data = r.json()
    fmts = [f for f in data.get("streamingData", {}).get("adaptiveFormats", []) if f.get("mimeType", "").startswith("audio/") and "url" in f]
    mp4a = [f for f in fmts if "mp4a" in f.get("mimeType", "")]
    best = mp4a[-1] if mp4a else (fmts[-1] if fmts else None)
    if not best:
        raise Exception("No YouTube audio stream found")
    resolved = {'url': best['url'], 'is_hls': False}
    STREAM_CACHE[cache_key] = {'resolved': resolved, 'expires': time.time() + 1800}
    return resolved

@app.route('/api/resolve/<track_id>')
def resolve_endpoint(track_id):
    try:
        if track_id.startswith('yt_'):
            info = resolve_yt_track(track_id[3:])
            return jsonify({'url': f"/api/proxy?url={urllib.parse.quote(info['url'], safe='')}", 'is_hls': False})
        info = resolve_sc_track(track_id)
        if info['is_hls']:
            return jsonify({'url': f"/api/hls?url={urllib.parse.quote(info['url'], safe='')}", 'is_hls': True})
        else:
            return jsonify({'url': f"/api/proxy?url={urllib.parse.quote(info['url'], safe='')}", 'is_hls': False})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/hls')
def hls_playlist():
    target = request.args.get('url', '')
    if not target:
        return "Missing url", 400
    r = HTTP_CLIENT.get(target)
    lines = []
    for line in r.text.splitlines():
        s = line.strip()
        if s and not s.startswith('#'):
            abs_u = urllib.parse.urljoin(target, s)
            lines.append(f"/api/proxy?url={urllib.parse.quote(abs_u, safe='')}")
        elif s.startswith('#EXT-X-MAP:URI="'):
            m = re.search(r'URI="([^"]+)"', s)
            if m:
                abs_u = urllib.parse.urljoin(target, m.group(1))
                s = s.replace(m.group(1), f"/api/proxy?url={urllib.parse.quote(abs_u, safe='')}")
            lines.append(s)
        else:
            lines.append(line)
    return Response("\n".join(lines), status=200, headers={
        'Content-Type': 'application/vnd.apple.mpegurl',
        'Access-Control-Allow-Origin': '*'
    })

@app.route('/api/proxy')
def proxy_media():
    target = request.args.get('url', '')
    if not target:
        return "Missing url", 400
    is_dl = request.args.get('download', '') == '1'
    dl_name = request.args.get('name', 'zonic-track.m4a')
    req_range = None if is_dl else request.headers.get('Range')
    is_gv = 'googlevideo.com' in target

    headers = {}
    if is_gv:
        headers['User-Agent'] = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'
    if req_range:
        headers['Range'] = req_range
    elif is_gv:
        headers['Range'] = 'bytes=0-'

    upstream = HTTP_CLIENT.stream("GET", target, headers=headers)
    resp = upstream.__enter__()
    def generate():
        try:
            for chunk in resp.iter_bytes(chunk_size=65536):
                if chunk:
                    yield chunk
        finally:
            upstream.__exit__(None, None, None)

    out_headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Range, Content-Type, Accept',
        'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges',
        'Accept-Ranges': 'bytes',
        'Content-Type': resp.headers.get('Content-Type', 'audio/mp4')
    }
    if is_dl:
        safe_fn = re.sub(r'[^a-zA-Z0-9._ -]+', '', dl_name).strip() or 'track.m4a'
        out_headers['Content-Disposition'] = f'attachment; filename="{safe_fn}"'
    if 'Content-Length' in resp.headers:
        out_headers['Content-Length'] = resp.headers['Content-Length']
    if req_range and 'Content-Range' in resp.headers:
        out_headers['Content-Range'] = resp.headers['Content-Range']
    status = resp.status_code if req_range else (200 if resp.status_code in (200, 206) else resp.status_code)
    return Response(generate(), status=status, headers=out_headers)

@app.route('/api/lyrics')
def lyrics():
    title = request.args.get('title', '').strip()
    artist = request.args.get('artist', '').strip()
    if not title:
        return jsonify({'error': 'Title required'}), 400
    try:
        with httpx.Client(timeout=3.5) as client:
            resp2 = client.get('https://lrclib.net/api/search', params={'q': f"{title} {artist}"})
            if resp2.status_code == 200:
                results = resp2.json()
                if results:
                    first = results[0]
                    return jsonify({'syncedLyrics': first.get('syncedLyrics'), 'plainLyrics': first.get('plainLyrics')})
        return jsonify({'syncedLyrics': None, 'plainLyrics': None})
    except Exception as e:
        return jsonify({'error': str(e), 'syncedLyrics': None, 'plainLyrics': None})

@app.route('/')
def index():
    return send_from_directory('static', 'index.html')

@app.route('/<path:path>')
def static_proxy(path):
    return send_from_directory('static', path)

if __name__ == '__main__':
    executor.submit(get_yt_visitor_data)
    port = int(os.environ.get('PORT', 5000))
    print(f"MOHAMED LOGAN Car Audio Server running on http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=False, threaded=True)
