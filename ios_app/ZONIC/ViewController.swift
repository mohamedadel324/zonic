import UIKit
import WebKit
import AVFoundation
import MediaPlayer

final class ViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private var webView: WKWebView!
    private let localServer = ZonicLocalServer()
    private var player: AVPlayer?
    private var timeObserver: Any?
    private var currentTitle = "ZONIC"
    private var currentArtist = "Audio DSP"
    private var currentArtUrl = ""

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.07, green: 0.07, blue: 0.09, alpha: 1.0)
        localServer.start()

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let ucc = WKUserContentController()
        ucc.add(self, name: "zonicBridge")
        ucc.addUserScript(WKUserScript(source: Self.bridgeScript, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController = ucc

        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.backgroundColor = view.backgroundColor
        webView.isOpaque = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.navigationDelegate = self
        view.addSubview(webView)

        setupRemoteCommands()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
            self.webView.load(URLRequest(url: URL(string: "http://127.0.0.1:5000/")!))
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let cmd = body["cmd"] as? String else { return }
        switch cmd {
        case "nativePlay":
            let urlStr = body["url"] as? String ?? ""
            let seekMs = body["seekMs"] as? Double ?? 0
            playUrl(urlStr, seekMs: seekMs)
        case "nativePause":
            player?.pause()
            dispatchNativeEvent("paused", posMs: currentMs(), durMs: durationMs())
        case "nativeResume":
            player?.play()
            dispatchNativeEvent("playing", posMs: currentMs(), durMs: durationMs())
        case "nativeStop":
            stopPlayer()
        case "nativeSeek":
            let ms = body["ms"] as? Double ?? 0
            player?.seek(to: CMTime(seconds: ms / 1000.0, preferredTimescale: 1000))
        case "updateState":
            currentTitle = body["title"] as? String ?? "ZONIC"
            currentArtist = body["artist"] as? String ?? "Audio DSP"
            currentArtUrl = body["artUrl"] as? String ?? ""
            updateNowPlayingInfo(playing: body["playing"] as? Bool ?? false)
        case "downloadOfflineTrack":
            downloadOffline(trackId: body["trackId"] as? String ?? "", urlStr: body["urlStr"] as? String ?? "")
        case "openExternalAuth":
            if let u = URL(string: body["url"] as? String ?? "") {
                DispatchQueue.main.async { UIApplication.shared.open(u) }
            }
        default:
            break
        }
    }

    func handleAuthCallback(_ urlStr: String) {
        let safe = urlStr.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "'", with: "\\'")
        DispatchQueue.main.async {
            self.webView?.evaluateJavaScript("window.onZonicAuthCallback && window.onZonicAuthCallback('\(safe)');", completionHandler: nil)
        }
    }

    private func playUrl(_ urlStr: String, seekMs: Double) {
        guard let url = URL(string: urlStr) else { return }
        stopPlayer()
        let item = AVPlayerItem(url: url)
        player = AVPlayer(playerItem: item)
        NotificationCenter.default.addObserver(self, selector: #selector(trackDidEnd), name: .AVPlayerItemDidPlayToEndTime, object: item)

        if seekMs > 0 {
            player?.seek(to: CMTime(seconds: seekMs / 1000.0, preferredTimescale: 1000))
        }
        player?.play()
        dispatchNativeEvent("playing", posMs: seekMs, durMs: durationMs())

        timeObserver = player?.addPeriodicTimeObserver(forInterval: CMTime(seconds: 0.2, preferredTimescale: 1000), queue: .main) { [weak self] _ in
            guard let self = self else { return }
            self.dispatchNativeEvent("progress", posMs: self.currentMs(), durMs: self.durationMs())
        }
    }

    @objc private func trackDidEnd() {
        dispatchNativeEvent("ended", posMs: currentMs(), durMs: durationMs())
    }

    private func stopPlayer() {
        if let obs = timeObserver { player?.removeTimeObserver(obs); timeObserver = nil }
        NotificationCenter.default.removeObserver(self, name: .AVPlayerItemDidPlayToEndTime, object: nil)
        player?.pause()
        player = nil
    }

    private func currentMs() -> Double {
        guard let p = player else { return 0 }
        let s = CMTimeGetSeconds(p.currentTime())
        return s.isFinite ? max(0, s * 1000.0) : 0
    }

    private func durationMs() -> Double {
        guard let item = player?.currentItem else { return 0 }
        let s = CMTimeGetSeconds(item.duration)
        return s.isFinite ? max(0, s * 1000.0) : 0
    }

    private func dispatchNativeEvent(_ type: String, posMs: Double, durMs: Double) {
        let js = "window.onZonicNativeEvent && window.onZonicNativeEvent('\(type)', \(Int(posMs)), \(Int(durMs)));"
        webView?.evaluateJavaScript(js, completionHandler: nil)
    }

    private func setupRemoteCommands() {
        let rc = MPRemoteCommandCenter.shared()
        rc.playCommand.addTarget { _ in self.player?.play(); self.dispatchNativeEvent("playing", posMs: self.currentMs(), durMs: self.durationMs()); return .success }
        rc.pauseCommand.addTarget { _ in self.player?.pause(); self.dispatchNativeEvent("paused", posMs: self.currentMs(), durMs: self.durationMs()); return .success }
        rc.nextTrackCommand.addTarget { _ in self.webView?.evaluateJavaScript("window.loganMediaAction && window.loganMediaAction('next');"); return .success }
        rc.previousTrackCommand.addTarget { _ in self.webView?.evaluateJavaScript("window.loganMediaAction && window.loganMediaAction('prev');"); return .success }
    }

    private func updateNowPlayingInfo(playing: Bool) {
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: currentTitle,
            MPMediaItemPropertyArtist: currentArtist,
            MPNowPlayingInfoPropertyPlaybackRate: playing ? 1.0 : 0.0,
            MPNowPlayingInfoPropertyElapsedPlaybackTime: currentMs() / 1000.0
        ]
        if durationMs() > 0 {
            info[MPMediaItemPropertyPlaybackDuration] = durationMs() / 1000.0
        }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }

    private func downloadOffline(trackId: String, urlStr: String) {
        guard let url = URL(string: urlStr),
              let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first else { return }
        let dir = docs.appendingPathComponent("offline_tracks")
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let safeId = trackId.replacingOccurrences(of: "[^a-zA-Z0-9_-]", with: "", options: .regularExpression)
        let dest = dir.appendingPathComponent("\(safeId).m4a")
        URLSession.shared.downloadTask(with: url) { tmp, _, _ in
            var ok = false
            if let tmp = tmp {
                try? FileManager.default.removeItem(at: dest)
                ok = (try? FileManager.default.moveItem(at: tmp, to: dest)) != nil
            }
            DispatchQueue.main.async {
                self.webView?.evaluateJavaScript("window.onZonicOfflineDownloaded && window.onZonicOfflineDownloaded('\(safeId)', \(ok ? "true" : "false"));", completionHandler: nil)
            }
        }.resume()
    }

    private static let bridgeScript = """
    window.AndroidMedia = {
        nativePlay: function(url, seekMs) { window.webkit.messageHandlers.zonicBridge.postMessage({ cmd: 'nativePlay', url: url, seekMs: seekMs || 0 }); },
        nativePause: function() { window.webkit.messageHandlers.zonicBridge.postMessage({ cmd: 'nativePause' }); },
        nativeResume: function() { window.webkit.messageHandlers.zonicBridge.postMessage({ cmd: 'nativeResume' }); },
        nativeStop: function() { window.webkit.messageHandlers.zonicBridge.postMessage({ cmd: 'nativeStop' }); },
        nativeSeek: function(ms) { window.webkit.messageHandlers.zonicBridge.postMessage({ cmd: 'nativeSeek', ms: ms }); },
        updateState: function(title, artist, playing, artUrl, pos, dur) {
            window.webkit.messageHandlers.zonicBridge.postMessage({ cmd: 'updateState', title: title, artist: artist, playing: !!playing, artUrl: artUrl || '' });
        },
        downloadOfflineTrack: function(trackId, urlStr, fileName) {
            window.webkit.messageHandlers.zonicBridge.postMessage({ cmd: 'downloadOfflineTrack', trackId: trackId, urlStr: urlStr });
        },
        showDownloadAdIfReady: function() {},
        getAdStatus: function() { return 'ios_ready'; },
        getAppVersionCode: function() { return 4; },
        openExternalAuth: function(url) { window.webkit.messageHandlers.zonicBridge.postMessage({ cmd: 'openExternalAuth', url: url }); }
    };
    """
}
