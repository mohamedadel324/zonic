/**
 * MOHAMED LOGAN - Authentic Spotify Mobile Controller & Extreme DSP Suite
 * Pitch Black (#000000/#121212) + Signature Cyan (#23D5D5)
 * Pure Vector SVGs | Real Dynamic Search & Streaming | Extreme Car Audio DSP
 */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // 1. DOM Elements
    // ----------------------------------------------------
    const audio = document.getElementById('audioPlayer');
    const spotifyAppContainer = document.getElementById('spotifyAppContainer');
    const desktopViewToggle = document.getElementById('desktopViewToggle');

    // Toast HUD
    const toastHud = document.getElementById('toastHud');
    const toastMsg = document.getElementById('toastMsg');

    // Navigation & Views
    const navItems = document.querySelectorAll('.spotify-nav-item');
    const screenViews = document.querySelectorAll('.screen-view');

    // Mini Player
    const spotifyMiniPlayer = document.getElementById('spotifyMiniPlayer');
    const miniPlayerOpenArea = document.getElementById('miniPlayerOpenArea');
    const miniThumbImg = document.getElementById('miniThumbImg');
    const miniTitle = document.getElementById('miniTitle');
    const miniArtist = document.getElementById('miniArtist');
    const miniHeartBtn = document.getElementById('miniHeartBtn');
    const miniHeartSvg = document.getElementById('miniHeartSvg');
    const miniPlayPauseBtn = document.getElementById('miniPlayPauseBtn');
    const miniPlayIconSvg = document.getElementById('miniPlayIconSvg');
    const miniProgressFill = document.getElementById('miniProgressFill');

    // Fullscreen Now Playing Player
    const nowPlayingFullscreen = document.getElementById('nowPlayingFullscreen');
    const npMinimizeBtn = document.getElementById('npMinimizeBtn');
    const npMoreOptionsBtn = document.getElementById('npMoreOptionsBtn');
    const npPlayingFromText = document.getElementById('npPlayingFromText');
    const npAlbumImg = document.getElementById('npAlbumImg');
    const npBufferingHud = document.getElementById('npBufferingHud');
    const npBufferingText = document.getElementById('npBufferingText');
    const npSongTitle = document.getElementById('npSongTitle');
    const npArtistName = document.getElementById('npArtistName');
    const npHeartBtn = document.getElementById('npHeartBtn');
    const npHeartSvg = document.getElementById('npHeartSvg');
    const npProgressTrack = document.getElementById('npProgressTrack');
    const npProgressFill = document.getElementById('npProgressFill');
    const npCurrentTime = document.getElementById('npCurrentTime');
    const npTotalDuration = document.getElementById('npTotalDuration');

    // Fullscreen Transport Controls
    const npShuffleBtn = document.getElementById('npShuffleBtn');
    const npPrevBtn = document.getElementById('npPrevBtn');
    const npPlayPauseBtn = document.getElementById('npPlayPauseBtn');
    const npPlayPauseIconSvg = document.getElementById('npPlayPauseIconSvg');
    const npNextBtn = document.getElementById('npNextBtn');
    const npRepeatBtn = document.getElementById('npRepeatBtn');
    const carModeChips = document.querySelectorAll('.car-mode-chip');
    const npOpenDspBtn = document.getElementById('npOpenDspBtn');
    const npOpenLyricsBtn = document.getElementById('npOpenLyricsBtn');
    const npAddToQueueBtn = document.getElementById('npAddToQueueBtn');

    // Search Elements
    const searchInput = document.getElementById('searchInput');
    const searchClearBtn = document.getElementById('searchClearBtn');
    const searchResultsSection = document.getElementById('searchResultsSection');
    const searchResultsList = document.getElementById('searchResultsList');
    const trendingList = document.getElementById('trendingList');

    // Carrozzeria DSP Elements
    const masterBypassToggle = document.getElementById('masterBypassToggle');
    const preampSlider = document.getElementById('preampSlider');
    const preampVal = document.getElementById('preampVal');
    const loudnessBtns = document.querySelectorAll('[data-loudness]');
    const loudnessVal = document.getElementById('loudnessVal');
    const subBoostSlider = document.getElementById('subBoostSlider');
    const subBoostVal = document.getElementById('subBoostVal');
    const bassPunchSlider = document.getElementById('bassPunchSlider');
    const bassPunchVal = document.getElementById('bassPunchVal');
    const midThrowSlider = document.getElementById('midThrowSlider');
    const midThrowVal = document.getElementById('midThrowVal');
    const hornTrebleSlider = document.getElementById('hornTrebleSlider');
    const hornTrebleVal = document.getElementById('hornTrebleVal');
    const echoToggle = document.getElementById('echoToggle');
    const echoTimeSlider = document.getElementById('echoTimeSlider');
    const echoTimeVal = document.getElementById('echoTimeVal');
    const echoFeedbackSlider = document.getElementById('echoFeedbackSlider');
    const echoFeedbackVal = document.getElementById('echoFeedbackVal');
    const echoMixSlider = document.getElementById('echoMixSlider');
    const echoMixVal = document.getElementById('echoMixVal');
    const pitchSlider = document.getElementById('pitchSlider');
    const pitchVal = document.getElementById('pitchVal');
    const speedSlider = document.getElementById('speedSlider');
    const speedVal = document.getElementById('speedVal');
    const resetPitchSpeedBtn = document.getElementById('resetPitchSpeedBtn');
    const eqSlidersContainer = document.getElementById('eqSlidersContainer');
    const resetEqBtn = document.getElementById('resetEqBtn');

    // Library Elements
    const libFilterChips = document.querySelectorAll('.lib-chip-btn');
    const newPlaylistBtn = document.getElementById('newPlaylistBtn');
    const likedSongsBanner = document.getElementById('likedSongsBanner');
    const likedCountText = document.getElementById('likedCountText');
    const likedSongsSection = document.getElementById('likedSongsSection');
    const likedSongsList = document.getElementById('likedSongsList');
    const closeLikedSongsBtn = document.getElementById('closeLikedSongsBtn');
    const playlistsList = document.getElementById('playlistsList');
    const queueSection = document.getElementById('queueSection');
    const queueList = document.getElementById('queueList');
    const clearQueueBtn = document.getElementById('clearQueueBtn');

    // Modals
    const newPlaylistModal = document.getElementById('newPlaylistModal');
    const newPlaylistNameInput = document.getElementById('newPlaylistNameInput');
    const cancelPlaylistBtn = document.getElementById('cancelPlaylistBtn');
    const confirmPlaylistBtn = document.getElementById('confirmPlaylistBtn');
    const addToPlaylistModal = document.getElementById('addToPlaylistModal');
    const playlistSelectList = document.getElementById('playlistSelectList');
    const closeAddToPlaylistBtn = document.getElementById('closeAddToPlaylistBtn');

    // Lyrics Drawer
    const lyricsDrawer = document.getElementById('lyricsDrawer');
    const closeLyricsBtn = document.getElementById('closeLyricsBtn');
    const lyricsContent = document.getElementById('lyricsContent');
    const lyricsTrackTitle = document.getElementById('lyricsTrackTitle');

    // ----------------------------------------------------
    // 2. Audio Engine & Presets
    // ----------------------------------------------------
    const engine = new AudioEngine(audio);
    const presetsManager = new PresetsManager();

    let currentTrack = null;
    let queue = [];
    let currentQueueIndex = -1;
    let isShuffle = false;
    let loopMode = 'none'; // 'none', 'all', 'one'
    let isSeeking = false;
    let syncedLyrics = [];
    let activeLyricIndex = -1;
    let trackPendingPlaylist = null;
    let currentActiveTab = 'search';

    // SVG Icons
    const SVG_PLAY = '<polygon points="6 4 20 12 6 20 6 4"></polygon>';
    const SVG_PAUSE = '<line x1="6" y1="4" x2="6" y2="20" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"></line><line x1="18" y1="4" x2="18" y2="20" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"></line>';
    const SVG_HEART_OUTLINE = '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>';
    const SVG_HEART_FILLED = '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>';

    // Toast HUD Helper
    let toastTimer = null;
    function showToast(text, duration = 1800, isLoading = false) {
        const toastDot = document.getElementById('toastDot');
        const toastSpinner = document.getElementById('toastSpinner');
        if (toastDot && toastSpinner) {
            toastDot.style.display = isLoading ? 'none' : 'inline-block';
            toastSpinner.style.display = isLoading ? 'inline-block' : 'none';
        }
        toastMsg.textContent = text;
        toastHud.classList.add('visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastHud.classList.remove('visible'), duration);
    }
    window.showZonicToast = showToast;

    const resolvedUrlCache = new Map();

    function resolveTrackFast(trackId) {
        const cached = resolvedUrlCache.get(trackId);
        if (cached && (Date.now() - cached.ts) < 1500000) {
            return Promise.resolve(cached.info);
        }
        return fetch(`/api/resolve/${trackId}`)
            .then(r => r.json())
            .then(info => {
                if (info && info.url) {
                    if (resolvedUrlCache.size >= 60) {
                        resolvedUrlCache.delete(resolvedUrlCache.keys().next().value);
                    }
                    resolvedUrlCache.set(trackId, { info, ts: Date.now() });
                }
                return info;
            });
    }

    // Buffering HUD Helper
    function setBuffering(isBuffering, text = "Connecting Stream...") {
        npBufferingText.textContent = text;
        npBufferingHud.classList.toggle('active', isBuffering);
    }

    // Local Storage Helpers
    function getStorage(key, def) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : def;
        } catch (e) {
            return def;
        }
    }

    const SYNC_KEYS = new Set([
        'logan_liked_songs_v2',
        'logan_user_playlists_v2',
        'zonic_fav_artists_v1',
        'zonic_fav_albums_v1',
        'zonic_listen_history_v1',
        'zonic_last_played_v1'
    ]);

    function setStorage(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
            if (SYNC_KEYS.has(key) && window.ZonicSync && typeof window.ZonicSync.scheduleLibrarySync === 'function') {
                window.ZonicSync.scheduleLibrarySync();
            }
        } catch (e) {}
    }

    let likedSongs = getStorage('logan_liked_songs_v2', []);
    let playlists = getStorage('logan_user_playlists_v2', []);

    function isTrackLiked(id) {
        return likedSongs.some(t => t.id === id);
    }

    function updateHeartIcons(isLiked) {
        if (isLiked) {
            npHeartSvg.innerHTML = SVG_HEART_FILLED;
            miniHeartSvg.innerHTML = SVG_HEART_FILLED;
            npHeartBtn.classList.add('liked');
            miniHeartBtn.classList.add('liked');
            npHeartSvg.setAttribute('fill', '#23D5D5');
            miniHeartSvg.setAttribute('fill', '#23D5D5');
        } else {
            npHeartSvg.innerHTML = SVG_HEART_OUTLINE;
            miniHeartSvg.innerHTML = SVG_HEART_OUTLINE;
            npHeartBtn.classList.remove('liked');
            miniHeartBtn.classList.remove('liked');
            npHeartSvg.setAttribute('fill', 'none');
            miniHeartSvg.setAttribute('fill', 'none');
        }
    }

    function toggleLike(track) {
        if (!track) return;
        if (isTrackLiked(track.id)) {
            likedSongs = likedSongs.filter(t => t.id !== track.id);
            updateHeartIcons(false);
            showToast("Removed from Liked Songs");
        } else {
            likedSongs.unshift(track);
            updateHeartIcons(true);
            showToast("Added to Liked Songs");
        }
        setStorage('logan_liked_songs_v2', likedSongs);
        renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };
    }

    npHeartBtn.addEventListener('click', () => toggleLike(currentTrack));
    miniHeartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleLike(currentTrack);
    });

    // ----------------------------------------------------
    // 3. Spotify Fullscreen Player Expand / Minimize Logic
    // ----------------------------------------------------
    function openFullscreenPlayer() {
        nowPlayingFullscreen.classList.remove('minimized');
        navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.target === 'player');
        });
    }

    function minimizeFullscreenPlayer() {
        nowPlayingFullscreen.classList.add('minimized');
        navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.target === currentActiveTab);
        });
    }

    miniPlayerOpenArea.addEventListener('click', openFullscreenPlayer);
    npMinimizeBtn.addEventListener('click', minimizeFullscreenPlayer);

    // Swipe down anywhere on Now Playing page to minimize (ignoring progress scrubber & horizontal car strip)
    if (nowPlayingFullscreen) {
        let npSwipeStartY = 0;
        let npSwipeDy = 0;
        let npSwiping = false;
        nowPlayingFullscreen.addEventListener('touchstart', (e) => {
            if (!e.touches || e.touches.length !== 1) return;
            if (e.target.closest('#npProgressTrack') || e.target.closest('.np-car-modes-strip') || e.target.closest('button')) return;
            npSwipeStartY = e.touches[0].clientY;
            npSwipeDy = 0;
            npSwiping = true;
            nowPlayingFullscreen.style.transition = 'none';
        }, { passive: true });
        nowPlayingFullscreen.addEventListener('touchmove', (e) => {
            if (!npSwiping || !e.touches || e.touches.length !== 1) return;
            const dy = e.touches[0].clientY - npSwipeStartY;
            if (dy > 0) {
                npSwipeDy = dy;
                nowPlayingFullscreen.style.transform = `translateY(${dy}px)`;
            }
        }, { passive: true });
        const finishNpSwipe = () => {
            if (!npSwiping) return;
            npSwiping = false;
            nowPlayingFullscreen.style.transition = '';
            nowPlayingFullscreen.style.transform = '';
            if (npSwipeDy > 95) {
                minimizeFullscreenPlayer();
            }
            npSwipeDy = 0;
        };
        nowPlayingFullscreen.addEventListener('touchend', finishNpSwipe, { passive: true });
        nowPlayingFullscreen.addEventListener('touchcancel', finishNpSwipe, { passive: true });
    }

    // Desktop Wide View Toggle
    if (desktopViewToggle) {
        desktopViewToggle.addEventListener('click', () => {
            spotifyAppContainer.classList.toggle('wide-layout');
        });
    }

    // Bottom Navigation Bar Switching (with Back History Stack)
    const tabHistory = [];
    function switchToTab(target, recordHistory = true) {
        if (target === 'player') {
            openFullscreenPlayer();
            return;
        }
        minimizeFullscreenPlayer();
        if (recordHistory && currentActiveTab && currentActiveTab !== target) {
            tabHistory.push(currentActiveTab);
            if (tabHistory.length > 20) tabHistory.shift();
        }
        currentActiveTab = target;
        navItems.forEach(b => b.classList.toggle('active', b.dataset.target === target));
        screenViews.forEach(screen => {
            screen.classList.toggle('active', screen.id === `screen-${target}`);
        });
        if (target === 'dsp' && typeof fitCanvas === 'function') {
            setTimeout(fitCanvas, 60);
        }
    }

    navItems.forEach(btn => {
        btn.addEventListener('click', () => switchToTab(btn.dataset.target, true));
    });

    // Sub-buttons inside fullscreen player to jump to DSP / Queue
    const npOpenEffectsBtn = document.getElementById('npOpenEffectsBtn');
    if (npOpenEffectsBtn) {
        npOpenEffectsBtn.addEventListener('click', () => {
            minimizeFullscreenPlayer();
            const effNav = document.querySelector('.spotify-nav-item[data-target="effects"]');
            if (effNav) effNav.click();
        });
    }

    npOpenDspBtn.addEventListener('click', () => {
        minimizeFullscreenPlayer();
        const dspNav = document.querySelector('.spotify-nav-item[data-target="dsp"]');
        if (dspNav) dspNav.click();
    });

    npAddToQueueBtn.addEventListener('click', () => {
        if (!currentTrack) {
            showToast("No track currently playing");
            return;
        }
        queue.push(currentTrack);
        showToast("Added to queue");
        renderQueue();
    });

    // ----------------------------------------------------
    // 4. Track Playback & Instant Streaming
    // ----------------------------------------------------
    let relatedQueue = [];
    let playHistoryStack = [];
    let listenHistory = getStorage('zonic_listen_history_v1', []);
    let usingNativePlayer = false;
    let activeStreamUrl = '';
    let activeStreamIsHls = false;
    let nativePosSec = 0;
    let nativeDurSec = 0;
    let nativePaused = true;

    window.onZonicNativeEvent = (type, posMs, durMs) => {
        if (!usingNativePlayer) return;
        if (durMs > 0) nativeDurSec = durMs / 1000;
        if (posMs >= 0) nativePosSec = posMs / 1000;
        if (type === 'playing') {
            nativePaused = false;
            setBuffering(false);
            updatePlayPauseIcons(true);
        } else if (type === 'paused') {
            nativePaused = true;
            updatePlayPauseIcons(false);
            saveLastPlayedState(nativePosSec, nativeDurSec);
            if (window.ZonicSync) window.ZonicSync.flushListeningBatch();
        } else if (type === 'progress') {
            if (!isSeeking && nativeDurSec > 0) {
                const pct = Math.min(100, (nativePosSec / nativeDurSec) * 100);
                npProgressFill.style.width = `${pct}%`;
                const lyrFill = document.getElementById('lyricsProgressFill');
                if (lyrFill) lyrFill.style.width = `${pct}%`;
                miniProgressFill.style.width = `${pct}%`;
                npCurrentTime.textContent = formatTime(nativePosSec);
                npTotalDuration.textContent = formatTime(nativeDurSec);
                syncLyrics(nativePosSec);
                if (window.ZonicSync && currentTrack && !nativePaused) {
                    const nowMs = Date.now();
                    if (!window._lastListenTickMs) window._lastListenTickMs = nowMs;
                    const deltaSec = (nowMs - window._lastListenTickMs) / 1000;
                    if (deltaSec >= 1 && deltaSec <= 5) {
                        window._lastListenTickMs = nowMs;
                        window.ZonicSync.recordListeningSeconds(currentTrack, deltaSec);
                    } else if (deltaSec > 5) {
                        window._lastListenTickMs = nowMs;
                    }
                }
                if (Math.floor(nativePosSec) % 3 === 0) {
                    saveLastPlayedState(nativePosSec, nativeDurSec);
                }
            }
        } else if (type === 'ended') {
            if (window.ZonicSync) window.ZonicSync.flushListeningBatch();
            if (loopMode === 'one') {
                window.AndroidMedia.nativePlay(activeStreamUrl, 0);
            } else {
                playNextTrack();
            }
        } else if (type === 'error') {
            setBuffering(false);
            showToast('Could not load stream. Try another track.', 2500);
        }
    };

    function recordListenHistory(track) {
        if (!track || !track.id) return;
        listenHistory = [
            { ...track },
            ...listenHistory.filter(x => x.id !== track.id)
        ].slice(0, 40);
        setStorage('zonic_listen_history_v1', listenHistory);
        const histCountEl = document.getElementById('historyCountText');
        if (histCountEl) histCountEl.textContent = `${listenHistory.length} track${listenHistory.length === 1 ? '' : 's'}`;
    }

    function applySongArtGradient(imgUrl, targetEl, midPct = 55) {
        if (!targetEl) return;
        const setGrad = (r, g, b) => {
            const dr = Math.round(r * 0.34), dg = Math.round(g * 0.34), db = Math.round(b * 0.34);
            targetEl.style.background = `linear-gradient(180deg, rgb(${r},${g},${b}) 0%, rgb(${dr},${dg},${db}) ${midPct}%, #121316 100%)`;
        };
        setGrad(180, 38, 44);
        if (!imgUrl) return;
        const probe = new Image();
        probe.crossOrigin = 'anonymous';
        probe.onload = () => {
            try {
                const c = document.createElement('canvas');
                c.width = 12; c.height = 12;
                const ctx2 = c.getContext('2d');
                ctx2.drawImage(probe, 0, 0, 12, 12);
                const d = ctx2.getImageData(0, 0, 12, 12).data;
                let r = 0, g = 0, b = 0, cnt = 0;
                for (let i = 0; i < d.length; i += 4) {
                    if (d[i] + d[i+1] + d[i+2] > 60) {
                        r += d[i]; g += d[i+1]; b += d[i+2]; cnt++;
                    }
                }
                if (cnt > 0) {
                    r = Math.min(235, Math.round(r / cnt));
                    g = Math.min(235, Math.round(g / cnt));
                    b = Math.min(235, Math.round(b / cnt));
                    setGrad(r, g, b);
                }
            } catch (e) {}
        };
        probe.src = imgUrl;
    }

    let pendingResumeSec = 0;
    let lastSavePosTs = 0;

    function saveLastPlayedState(posSec = 0, durSec = 0) {
        if (!currentTrack || !currentTrack.id) return;
        const now = Date.now();
        if (now - lastSavePosTs < 2000 && posSec > 0) return;
        lastSavePosTs = now;
        setStorage('zonic_last_played_v1', {
            track: currentTrack,
            positionSec: Math.max(0, Number(posSec) || 0),
            durationSec: Math.max(0, Number(durSec) || 0),
            ts: now
        });
    }

    function playTrack(track, playingFrom = "ZONIC DSP", pushHistory = true, startOffsetSec = 0) {
        if (!track) return;
        pendingResumeSec = 0;
        if (pushHistory && currentTrack && currentTrack.id !== track.id) {
            playHistoryStack.push(currentTrack);
            if (playHistoryStack.length > 30) playHistoryStack.shift();
        }
        currentTrack = track;
        window._lastListenTickMs = Date.now();
        saveLastPlayedState(startOffsetSec, track.duration || 0);
        recordListenHistory(track);
        if (typeof bumpLibraryActivity === 'function') bumpLibraryActivity(track);
        // Only initialize WebAudio DSP if Tune is ON (when Tune is OFF, let native hardware AudioTrack play with zero overhead)
        if (masterBypassToggle && masterBypassToggle.checked) {
            engine.init();
            engine.resume();
        } else if (engine.isInitialized) {
            engine.resume();
        }

        // Update Fullscreen UI
        npSongTitle.textContent = track.title || 'Unknown Title';
        npArtistName.textContent = track.artist || 'Unknown Artist';
        npPlayingFromText.textContent = playingFrom.toUpperCase();
        
        const rawThumb = track.thumbnail || '/logo.png';
        const thumbUrl = rawThumb.replace(/=w\d+-h\d+/g, '=w544-h544');
        npAlbumImg.onerror = () => { npAlbumImg.src = '/logo.png'; };
        npAlbumImg.src = thumbUrl;
        const npBgBlur = document.getElementById('npBgBlur');
        const npBgGradient = document.getElementById('npBgGradient');
        if (npBgBlur) {
            npBgBlur.style.backgroundImage = `url("${thumbUrl}")`;
        }
        if (npBgGradient) {
            applySongArtGradient(thumbUrl, npBgGradient, 56);
        }

        // Update Mini Player UI
        miniTitle.textContent = track.title || 'Unknown Title';
        miniArtist.textContent = track.artist || 'Unknown Artist';
        if (miniThumbImg) {
            miniThumbImg.onerror = () => { miniThumbImg.src = '/logo.png'; };
            miniThumbImg.src = getThumbUrl(rawThumb, 160);
        }

        // Update Like State
        updateHeartIcons(isTrackLiked(track.id));

        // Start Stream
        setBuffering(true, "Playing...");

        // Resolve stream via local server / embedded Android server (< 0.5s, HLS + MP3)
        if (window._activeHls) {
            window._activeHls.destroy();
            window._activeHls = null;
        }
        usingNativePlayer = false;
        activeStreamUrl = '';
        activeStreamIsHls = false;
        if (window.AndroidMedia && typeof window.AndroidMedia.nativeStop === 'function') {
            try { window.AndroidMedia.nativeStop(); } catch (e) {}
        }
        resolveTrackFast(track.id)
            .then(info => {
                if (!info || !info.url) throw new Error('No URL');
                activeStreamUrl = info.url.startsWith('http') ? info.url : (window.location.origin + info.url);
                activeStreamIsHls = !!info.is_hls;
                const tuneOn = masterBypassToggle && masterBypassToggle.checked;

                if (!info.is_hls && !tuneOn && window.AndroidMedia && typeof window.AndroidMedia.nativePlay === 'function') {
                    // Use native Android Service MediaPlayer when Tune is OFF (zero cuts when screen off or switching apps!)
                    audio.pause();
                    audio.removeAttribute('src');
                    usingNativePlayer = true;
                    nativePosSec = startOffsetSec || 0;
                    nativeDurSec = track.duration || 0;
                    nativePaused = false;
                    syncMediaNotification(true);
                    window.AndroidMedia.nativePlay(activeStreamUrl, Math.floor((startOffsetSec || 0) * 1000));
                } else if (info.is_hls && window.Hls && Hls.isSupported()) {
                    const hls = new Hls({ maxBufferLength: 20, enableWorker: false });
                    window._activeHls = hls;
                    hls.loadSource(info.url);
                    hls.attachMedia(audio);
                    hls.on(Hls.Events.MANIFEST_PARSED, () => {
                        if (startOffsetSec > 0) {
                            try { audio.currentTime = startOffsetSec; } catch (e) {}
                        }
                        audio.play().then(() => {
                            setBuffering(false);
                            updatePlayPauseIcons(true);
                        }).catch(() => setBuffering(false));
                    });
                } else {
                    audio.src = info.url;
                    audio.load();
                    if (startOffsetSec > 0) {
                        audio.addEventListener('loadedmetadata', () => {
                            try { audio.currentTime = Math.min(startOffsetSec, audio.duration || startOffsetSec); } catch (e) {}
                        }, { once: true });
                    }
                    audio.play().then(() => {
                        setBuffering(false);
                        updatePlayPauseIcons(true);
                    }).catch(() => setBuffering(false));
                }
            })
            .catch(() => {
                setBuffering(false);
                showToast('Could not load stream. Try another track.', 2500);
            });

        // Pre-cache a random NEXT song from the SAME ARTIST so Next is instant!
        precacheNextFromSameArtist(track);

        // Fetch Lyrics in background
        fetchLyrics(track.title, track.artist);

        // Highlight active track in lists
        document.querySelectorAll('.song-row-item').forEach(el => {
            el.classList.toggle('active', el.dataset.id === track.id);
        });
    }

    function togglePlayPause() {
        if (!usingNativePlayer && !audio.src && currentTrack && currentTrack.id) {
            playTrack(currentTrack, "Resumed", false, pendingResumeSec || 0);
            return;
        }
        if (usingNativePlayer && window.AndroidMedia) {
            if (nativePaused) {
                window.AndroidMedia.nativeResume();
            } else {
                window.AndroidMedia.nativePause();
            }
            return;
        }
        if (masterBypassToggle && masterBypassToggle.checked) {
            engine.init();
            engine.resume();
        } else if (engine.isInitialized) {
            engine.resume();
        }

        if (audio.paused) {
            if (!audio.src && queue.length > 0) {
                playTrack(queue[0]);
                return;
            }
            audio.play().then(() => {
                updatePlayPauseIcons(true);
            }).catch(e => console.warn(e));
        } else {
            audio.pause();
            updatePlayPauseIcons(false);
        }
    }

    function syncMediaNotification(isPlaying) {
        const title = currentTrack ? (currentTrack.title || 'ZONIC') : 'ZONIC';
        const artist = currentTrack ? (currentTrack.artist || 'Carrozzeria DSP') : 'Carrozzeria DSP';
        const thumb = currentTrack ? (currentTrack.thumbnail || '') : '';
        const curSec = usingNativePlayer ? nativePosSec : (audio.currentTime || 0);
        const totSec = usingNativePlayer ? nativeDurSec : ((audio.duration && isFinite(audio.duration)) ? audio.duration : 0);
        const posMs = Math.max(0, Math.floor(curSec * 1000));
        const durMs = Math.floor(totSec * 1000);
        if (window.AndroidMedia && typeof window.AndroidMedia.updateState === 'function') {
            try { window.AndroidMedia.updateState(title, artist, !!isPlaying, thumb, posMs, durMs); } catch (e) {}
        }
        if ('mediaSession' in navigator && currentTrack) {
            try {
                navigator.mediaSession.metadata = new MediaMetadata({
                    title: title,
                    artist: artist,
                    album: 'ZONIC DSP',
                    artwork: currentTrack.thumbnail ? [{ src: currentTrack.thumbnail, sizes: '512x512', type: 'image/jpeg' }] : []
                });
                navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
                if (navigator.mediaSession.setPositionState && durMs > 0) {
                    navigator.mediaSession.setPositionState({
                        duration: durMs / 1000,
                        playbackRate: audio.playbackRate || 1,
                        position: Math.min(durMs / 1000, posMs / 1000)
                    });
                }
            } catch (e) {}
        }
    }

    audio.addEventListener('loadedmetadata', () => syncMediaNotification(!audio.paused));
    audio.addEventListener('seeked', () => syncMediaNotification(!audio.paused));

    function updatePlayPauseIcons(isPlaying) {
        const svgContent = isPlaying ? SVG_PAUSE : SVG_PLAY;
        npPlayPauseIconSvg.innerHTML = svgContent;
        miniPlayIconSvg.innerHTML = svgContent;
        const lyrPlay = document.getElementById('lyricsPlayIcon');
        const lyrPause = document.getElementById('lyricsPauseIcon');
        if (lyrPlay && lyrPause) {
            lyrPlay.style.display = isPlaying ? 'none' : 'block';
            lyrPause.style.display = isPlaying ? 'block' : 'none';
        }
        syncMediaNotification(isPlaying);
    }

    npPlayPauseBtn.addEventListener('click', togglePlayPause);
    miniPlayPauseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePlayPause();
    });

    // ----------------------------------------------------
    // 5. Timeline Scrubber & Progress Handling
    // ----------------------------------------------------
    function formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    audio.addEventListener('timeupdate', () => {
        if (!isSeeking && audio.duration) {
            const pct = (audio.currentTime / audio.duration) * 100;
            npProgressFill.style.width = `${pct}%`;
            miniProgressFill.style.width = `${pct}%`;
            const lyrFill = document.getElementById('lyricsProgressFill');
            if (lyrFill) lyrFill.style.width = `${pct}%`;
            npCurrentTime.textContent = formatTime(audio.currentTime);
            npTotalDuration.textContent = formatTime(audio.duration);

            syncLyrics(audio.currentTime);
            if (window.ZonicSync && currentTrack && !audio.paused) {
                const nowMs = Date.now();
                if (!window._lastListenTickMs) window._lastListenTickMs = nowMs;
                const deltaSec = (nowMs - window._lastListenTickMs) / 1000;
                if (deltaSec >= 1 && deltaSec <= 5) {
                    window._lastListenTickMs = nowMs;
                    window.ZonicSync.recordListeningSeconds(currentTrack, deltaSec);
                } else if (deltaSec > 5) {
                    window._lastListenTickMs = nowMs;
                }
            }
        }
    });

    audio.addEventListener('durationchange', () => {
        if (audio.duration) {
            npTotalDuration.textContent = formatTime(audio.duration);
        }
    });

    audio.addEventListener('waiting', () => setBuffering(true, "Playing..."));
    audio.addEventListener('playing', () => {
        setBuffering(false);
        updatePlayPauseIcons(true);
    });
    audio.addEventListener('pause', () => {
        updatePlayPauseIcons(false);
        if (window.ZonicSync) window.ZonicSync.flushListeningBatch();
    });

    audio.addEventListener('ended', () => {
        if (window.ZonicSync) window.ZonicSync.flushListeningBatch();
        if (loopMode === 'one') {
            audio.currentTime = 0;
            audio.play();
        } else {
            playNextTrack();
        }
    });

    // Scrubber click / drag seeking
    function seekProgress(e) {
        const rect = npProgressTrack.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const ratio = Math.max(0, Math.min(1, clickX / rect.width));
        if (usingNativePlayer && nativeDurSec > 0 && window.AndroidMedia) {
            const targetSec = ratio * nativeDurSec;
            nativePosSec = targetSec;
            window.AndroidMedia.nativeSeek(Math.floor(targetSec * 1000));
            npProgressFill.style.width = `${ratio * 100}%`;
            miniProgressFill.style.width = `${ratio * 100}%`;
            npCurrentTime.textContent = formatTime(targetSec);
        } else if (audio.duration) {
            audio.currentTime = ratio * audio.duration;
            npProgressFill.style.width = `${ratio * 100}%`;
            miniProgressFill.style.width = `${ratio * 100}%`;
        }
    }

    npProgressTrack.addEventListener('click', seekProgress);

    // Shuffle & Next / Prev / Repeat
    npShuffleBtn.addEventListener('click', () => {
        isShuffle = !isShuffle;
        npShuffleBtn.classList.toggle('active', isShuffle);
        showToast(isShuffle ? "Shuffle on" : "Shuffle off");
    });

    npRepeatBtn.addEventListener('click', () => {
        if (loopMode === 'none') {
            loopMode = 'all';
            npRepeatBtn.classList.add('active');
            showToast("Repeat all");
        } else if (loopMode === 'all') {
            loopMode = 'one';
            npRepeatBtn.classList.add('active');
            showToast("Repeat one");
        } else {
            loopMode = 'none';
            npRepeatBtn.classList.remove('active');
            showToast("Repeat off");
        }
    });

    let upNextTrack = null;
    let sameArtistPool = [];
    let precacheTimer = null;
    let playbackMode = 'artist'; // 'album' | 'artist'
    let albumQueue = [];
    let albumQueueIndex = -1;
    let albumQueueName = '';
    const apiDetailCache = new Map();
    const artistSearchCache = new Map();

    function getThumbUrl(url, size = 160) {
        if (!url || url === '/logo.png') return '/logo.png';
        return url.replace(/=w\d+-h\d+/g, `=w${size}-h${size}`);
    }

    function getMainArtistName(artistStr) {
        if (!artistStr) return '';
        return artistStr.split(/[,&•]|feat\.?|ft\.?/i)[0].trim().toLowerCase();
    }

    function filterSameArtistTracks(results, track) {
        const list = (results || []).filter(t => t.id !== track.id);
        const mainArtist = getMainArtistName(track.artist);
        if (!mainArtist) return list;
        const exact = list.filter(t => {
            const a = (t.artist || '').toLowerCase();
            return a.includes(mainArtist) || mainArtist.includes(getMainArtistName(t.artist));
        });
        return exact.length >= 2 ? exact : list;
    }

    function precacheNextFromSameArtist(track) {
        if (!track) return;
        upNextTrack = null;
        clearTimeout(precacheTimer);
        precacheTimer = setTimeout(() => {
            if (playbackMode === 'album' && albumQueue.length > 1 && albumQueueIndex >= 0) {
                const nextIdx = isShuffle
                    ? Math.floor(Math.random() * albumQueue.length)
                    : (albumQueueIndex + 1) % albumQueue.length;
                upNextTrack = albumQueue[nextIdx];
                if (upNextTrack && upNextTrack.id) {
                    resolveTrackFast(upNextTrack.id)
                        .then(info => {
                            if (info && info.url && !info.is_hls) {
                                fetch(info.url, { headers: { Range: 'bytes=0-131071' } }).catch(() => {});
                            }
                        })
                        .catch(() => {});
                }
                return;
            }
            if (!track.artist) return;
            const q = track.artist;
            const handleArtistList = (results) => {
                const list = filterSameArtistTracks(results, track);
                if (list.length === 0) return;
                sameArtistPool = list;
                upNextTrack = list[Math.floor(Math.random() * list.length)];
                if (upNextTrack && upNextTrack.id) {
                    resolveTrackFast(upNextTrack.id)
                        .then(info => {
                            if (info && info.url && !info.is_hls) {
                                fetch(info.url, { headers: { Range: 'bytes=0-131071' } }).catch(() => {});
                            }
                        })
                        .catch(() => {});
                }
            };
            if (artistSearchCache.has(q)) {
                handleArtistList(artistSearchCache.get(q));
                return;
            }
            fetch(`/api/search?q=${encodeURIComponent(q)}`)
                .then(r => r.json())
                .then(data => {
                    const res = data.results || [];
                    if (res.length > 0) artistSearchCache.set(q, res);
                    handleArtistList(res);
                })
                .catch(() => {});
        }, 1200);
    }

    function playNextTrack() {
        if (queue.length > 0 && currentQueueIndex + 1 < queue.length) {
            if (isShuffle) {
                currentQueueIndex = Math.floor(Math.random() * queue.length);
            } else {
                currentQueueIndex++;
            }
            playTrack(queue[currentQueueIndex], "Queue");
            return;
        }
        if (playbackMode === 'album' && albumQueue.length > 0) {
            if (isShuffle) {
                albumQueueIndex = Math.floor(Math.random() * albumQueue.length);
            } else {
                albumQueueIndex = (albumQueueIndex + 1) % albumQueue.length;
            }
            playTrack(albumQueue[albumQueueIndex], albumQueueName || "Album");
            return;
        }
        if (upNextTrack && (!currentTrack || upNextTrack.id !== currentTrack.id)) {
            const pick = upNextTrack;
            upNextTrack = null;
            playTrack(pick, currentTrack ? `More • ${currentTrack.artist}` : "ZONIC");
            return;
        }
        const pool = sameArtistPool.filter(t => !currentTrack || t.id !== currentTrack.id);
        if (pool.length > 0) {
            const pick = pool[Math.floor(Math.random() * pool.length)];
            playTrack(pick, currentTrack ? `More • ${currentTrack.artist}` : "ZONIC");
            return;
        }
        const fallbackOfflineOrLiked = () => {
            if (relatedQueue.length > 0) {
                playTrack(relatedQueue.shift(), "Up Next");
            } else if (likedSongs.length > 0) {
                const idx = Math.floor(Math.random() * likedSongs.length);
                playTrack(likedSongs[idx], "Liked Songs");
            } else if (downloadedSongs.length > 0) {
                const idx = Math.floor(Math.random() * downloadedSongs.length);
                playTrack(downloadedSongs[idx], "Downloaded");
            } else {
                showToast("End of playback");
            }
        };

        if (currentTrack && currentTrack.artist) {
            fetch(`/api/search?q=${encodeURIComponent(currentTrack.artist)}`)
                .then(r => r.json())
                .then(data => {
                    const list = filterSameArtistTracks(data.results || [], currentTrack);
                    if (list.length > 0) {
                        sameArtistPool = list;
                        const pick = list[Math.floor(Math.random() * list.length)];
                        playTrack(pick, `More • ${currentTrack.artist}`);
                    } else {
                        fallbackOfflineOrLiked();
                    }
                })
                .catch(fallbackOfflineOrLiked);
        } else {
            fallbackOfflineOrLiked();
        }
    }

    function playPrevTrack() {
        if (audio.currentTime > 3) {
            audio.currentTime = 0;
            syncMediaNotification(!audio.paused);
            return;
        }
        if (playbackMode === 'album' && albumQueue.length > 0) {
            albumQueueIndex = (albumQueueIndex - 1 + albumQueue.length) % albumQueue.length;
            playTrack(albumQueue[albumQueueIndex], albumQueueName || "Album", false);
            return;
        }
        if (playHistoryStack.length > 0) {
            if (currentTrack) relatedQueue.unshift(currentTrack);
            const prev = playHistoryStack.pop();
            playTrack(prev, "Previous", false);
        } else if (queue.length > 0 && currentQueueIndex > 0) {
            currentQueueIndex--;
            playTrack(queue[currentQueueIndex], "Queue", false);
        } else {
            audio.currentTime = 0;
        }
    }

    npNextBtn.addEventListener('click', playNextTrack);
    npPrevBtn.addEventListener('click', playPrevTrack);

    // ----------------------------------------------------
    // 6. Fast Dynamic Search & Live Car Audio Charts
    // ----------------------------------------------------
    function createSongRow(track, playlistContext = "Search", listRef = null, isAlbumContext = false) {
        const item = document.createElement('div');
        item.className = 'song-row-item';
        item.dataset.id = track.id;
        if (currentTrack && currentTrack.id === track.id) {
            item.classList.add('active');
        }

        const thumb = getThumbUrl(track.thumbnail || '/logo.png', 160);

        item.innerHTML = `
            <div class="song-thumb-box">
                <img class="song-thumb-img" src="${thumb}" loading="lazy" decoding="async" onerror="this.src='/logo.png'" alt="${track.title}">
                <div class="song-row-spin"><div class="np-spinner" style="width:20px;height:20px;border-width:2px;"></div></div>
            </div>
            <div class="song-meta-box">
                <div class="song-name-text">${track.title}</div>
                <div class="song-sub-text">${track.artist} • ${track.duration_str || 'Audio'}</div>
            </div>
            <div class="song-actions-box">
                <button class="song-action-icon action-queue-btn" title="Add to Queue">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>
                <button class="song-action-icon action-more-btn" title="More Options">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
                </button>
            </div>
        `;

        // Click on song row to play
        item.addEventListener('click', (e) => {
            if (e.target.closest('.action-more-btn') || e.target.closest('.action-queue-btn')) return;
            if (isAlbumContext && Array.isArray(listRef) && listRef.length > 0) {
                playbackMode = 'album';
                albumQueue = listRef;
                albumQueueIndex = Math.max(0, listRef.findIndex(t => t.id === track.id));
                albumQueueName = playlistContext;
            } else {
                playbackMode = 'artist';
                albumQueue = [];
                albumQueueIndex = -1;
                if (Array.isArray(listRef) && listRef.length > 1) {
                    const idx = listRef.findIndex(t => t.id === track.id);
                    if (idx >= 0) {
                        relatedQueue = listRef.slice(idx + 1).concat(listRef.slice(0, idx));
                    }
                }
            }
            playTrack(track, playlistContext);
            openFullscreenPlayer();
        });

        // Quick Add to Queue button
        const queueBtn = item.querySelector('.action-queue-btn');
        queueBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            queue.push(track);
            if (typeof renderQueue === 'function') renderQueue();
            showToast(`Added to Queue: ${track.title}`);
        });

        // More options button (Bottom Action Sheet)
        const moreBtn = item.querySelector('.action-more-btn');
        moreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openSongOptionsModal(track);
        });

        return item;
    }

    // Debounced Search Input + Fast Google-like Autocomplete Suggestions
    const searchSuggestions = document.getElementById('searchSuggestions');
    const suggestCache = {};
    const searchCache = {};
    let searchAbortCtrl = null;
    let searchDebounceTimer = null;
    let suggestDebounceTimer = null;

    function hideSuggestions() {
        if (searchSuggestions) {
            searchSuggestions.style.display = 'none';
            searchSuggestions.innerHTML = '';
        }
    }

    function renderSuggestionsList(list) {
        if (!searchSuggestions || list.length === 0 || searchInput.value.trim().length < 1) {
            hideSuggestions();
            return;
        }
        searchSuggestions.innerHTML = '';
        list.slice(0, 6).forEach(text => {
            const row = document.createElement('div');
            row.className = 'search-suggestion-item';
            row.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg><span></span>`;
            row.querySelector('span').textContent = text;
            row.addEventListener('click', () => {
                searchInput.value = text;
                searchClearBtn.style.display = 'block';
                hideSuggestions();
                clearTimeout(searchDebounceTimer);
                performSearch(text);
            });
            searchSuggestions.appendChild(row);
        });
        searchSuggestions.style.display = 'block';
    }

    function fetchSuggestions(query) {
        if (!searchSuggestions) return;
        const key = query.toLowerCase();
        if (suggestCache[key]) {
            renderSuggestionsList(suggestCache[key]);
            return;
        }
        fetch(`/api/suggest?q=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(data => {
                const list = (data.suggestions || []).slice(0, 6);
                suggestCache[key] = list;
                if (searchInput.value.trim().length >= 1 && list.length > 0) {
                    renderSuggestionsList(list);
                }
            })
            .catch(() => {});
    }

    let searchHistory = getStorage('zonic_search_history_v1', []);

    function saveSearchHistory(query) {
        const q = (query || '').trim();
        if (q.length < 2) return;
        searchHistory = [q, ...searchHistory.filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 10);
        setStorage('zonic_search_history_v1', searchHistory);
    }

    function renderSearchHistory() {
        if (!searchSuggestions || searchHistory.length === 0 || searchInput.value.trim().length > 0) {
            hideSuggestions();
            return;
        }
        searchSuggestions.innerHTML = `<div style="padding:8px 14px 4px; font-size:11px; font-weight:800; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.6px;">Recent Searches</div>`;
        searchHistory.forEach(text => {
            const row = document.createElement('div');
            row.className = 'search-suggestion-item';
            row.style.justifyContent = 'space-between';
            row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span></div><button class="hist-del-btn" style="background:transparent;border:none;color:var(--text-muted);font-size:14px;padding:2px 6px;cursor:pointer;">✕</button>`;
            row.querySelector('span').textContent = text;
            row.querySelector('.hist-del-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                searchHistory = searchHistory.filter(x => x !== text);
                setStorage('zonic_search_history_v1', searchHistory);
                renderSearchHistory();
            });
            row.addEventListener('click', () => {
                searchInput.value = text;
                searchClearBtn.style.display = 'block';
                hideSuggestions();
                clearTimeout(searchDebounceTimer);
                performSearch(text);
            });
            searchSuggestions.appendChild(row);
        });
        searchSuggestions.style.display = 'block';
    }

    searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim().length < 1) {
            renderSearchHistory();
        }
    });

    searchInput.addEventListener('input', () => {
        const query = searchInput.value.trim();
        searchClearBtn.style.display = query.length > 0 ? 'block' : 'none';

        if (query.length < 1) {
            searchResultsSection.style.display = 'none';
            searchResultsList.innerHTML = '';
            renderSearchHistory();
            return;
        }

        clearTimeout(suggestDebounceTimer);
        suggestDebounceTimer = setTimeout(() => {
            fetchSuggestions(query);
        }, 70);

        if (query.length >= 2) {
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => {
                performSearch(query);
            }, 260);
        }
    });

    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const query = searchInput.value.trim();
            if (query.length >= 1) {
                hideSuggestions();
                clearTimeout(searchDebounceTimer);
                performSearch(query);
                searchInput.blur();
            }
        }
    });

    document.addEventListener('click', (e) => {
        if (searchSuggestions && !e.target.closest('.search-box-wrap')) {
            hideSuggestions();
        }
    });

    searchClearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchClearBtn.style.display = 'none';
        searchResultsSection.style.display = 'none';
        searchResultsList.innerHTML = '';
        hideSuggestions();
        searchInput.focus();
    });

    function renderSearchResults(results, query) {
        searchResultsList.innerHTML = '';
        if (results.length === 0) {
            searchResultsList.innerHTML = `<div style="padding:16px 8px; color:var(--text-muted); font-size:13px;">No tracks found for "${query}"</div>`;
            return;
        }
        results.forEach((track, idx) => {
            searchResultsList.appendChild(createSongRow(track, `Search "${query}"`, results));
            // Prefetch top 2 tracks (resolve + first 256KB) so clicking starts immediately
            if (idx < 2 && track.id) {
                fetch(`/api/resolve/${track.id}`)
                    .then(r => r.json())
                    .then(info => {
                        if (info && info.url && !info.is_hls && idx === 0) {
                            fetch(info.url, { headers: { Range: 'bytes=0-262143' } }).catch(() => {});
                        }
                    })
                    .catch(() => {});
            }
        });
    }

    function performSearch(query) {
        saveSearchHistory(query);
        const key = query.toLowerCase();
        searchResultsSection.style.display = 'block';
        if (searchCache[key]) {
            renderSearchResults(searchCache[key], query);
            return;
        }
        if (searchAbortCtrl) {
            try { searchAbortCtrl.abort(); } catch (e) {}
        }
        searchAbortCtrl = new AbortController();
        searchResultsList.innerHTML = `
            <div style="display:flex; align-items:center; gap:10px; padding:16px 8px; color:var(--text-subdued);">
                <div class="np-spinner" style="width:20px;height:20px;border-width:2px;"></div>
                <span style="font-size:13px; font-weight:600;">Searching music...</span>
            </div>
        `;

        fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: searchAbortCtrl.signal })
            .then(res => res.json())
            .then(data => {
                const results = data.results || [];
                searchCache[key] = results;
                renderSearchResults(results, query);
            })
            .catch((err) => {
                if (err && err.name === 'AbortError') return;
                searchResultsList.innerHTML = `<div style="padding:16px 8px; color:var(--text-muted); font-size:13px;">Search error. Check your internet connection.</div>`;
            });
    }

    // Load Dynamic Personalized & Trending Hits on Startup & Category Chip Click
    function loadTrendingHits(cat = 'foryou') {
        const trendingHeading = document.getElementById('trendingHeading');
        trendingList.innerHTML = `
            <div style="display:flex; align-items:center; gap:10px; padding:12px 8px; color:var(--text-subdued);">
                <div class="np-spinner" style="width:18px;height:18px;border-width:2px;"></div>
                <span style="font-size:12px;">Loading recommendations...</span>
            </div>
        `;
        let endpoint = `/api/trending?cat=${encodeURIComponent(cat)}`;
        let sectionContext = "Live Car Audio";
        if (cat === 'foryou') {
            if (listenHistory.length > 0) {
                const pick = listenHistory[Math.floor(Math.random() * Math.min(3, listenHistory.length))];
                const seed = (pick.artist && pick.artist !== 'Unknown Artist' && pick.artist !== 'Official Artist')
                    ? pick.artist : pick.title;
                endpoint = `/api/search?q=${encodeURIComponent(seed)}`;
                sectionContext = `Made For You • ${seed}`;
                if (trendingHeading) trendingHeading.textContent = `Because you listened to ${seed}`;
            } else {
                endpoint = `/api/trending?cat=arabic`;
                if (trendingHeading) trendingHeading.textContent = 'Made For You';
            }
        } else {
            if (trendingHeading) trendingHeading.textContent = 'Live Car Audio Charts';
        }

        fetch(endpoint)
            .then(res => res.json())
            .then(data => {
                const results = data.results || [];
                trendingList.innerHTML = '';
                if (results.length > 0) {
                    results.forEach(track => {
                        trendingList.appendChild(createSongRow(track, sectionContext, results));
                    });
                } else {
                    trendingList.innerHTML = '<div style="padding:12px 8px; color:var(--text-muted); font-size:12px;">Search for any song above!</div>';
                }
            })
            .catch(() => {
                trendingList.innerHTML = '<div style="padding:12px 8px; color:var(--text-muted); font-size:12px;">Search for any song above!</div>';
            });
    }

    const trendingCatChips = document.getElementById('trendingCatChips');
    if (trendingCatChips) {
        trendingCatChips.querySelectorAll('[data-tcat]').forEach(btn => {
            btn.addEventListener('click', () => {
                trendingCatChips.querySelectorAll('[data-tcat]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                loadTrendingHits(btn.dataset.tcat);
            });
        });
    }
    loadTrendingHits('foryou');

    // ----------------------------------------------------
    // 7. Car Audio Quick Mood Chips & Presets
    // ----------------------------------------------------
    function isTuningEnabledForVersion() {
        return !!(window.ZonicEntitlements && window.ZonicEntitlements.isTuningAllowed());
    }

    window.applyZonicTuningLock = function() {
        const allowed = isTuningEnabledForVersion();
        const msg = (window.ZonicEntitlements && window.ZonicEntitlements.getMessage()) || 'Audio Tuning is disabled for this version.';
        if (masterBypassToggle) {
            masterBypassToggle.disabled = false;
            if (!allowed) {
                masterBypassToggle.checked = false;
                if (engine.isInitialized) engine.setBypass(true);
            }
        }
        const dspWrap = document.getElementById('dspControlsWrapper');
        if (dspWrap) {
            dspWrap.classList.toggle('disabled-panel', !allowed || !(masterBypassToggle && masterBypassToggle.checked));
        }
        if (carModeChips && carModeChips.length) {
            carModeChips.forEach(c => {
                c.style.opacity = allowed ? '' : '0.45';
            });
        }
        ['dspLockNotice', 'effectsLockNotice'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.style.display = allowed ? 'none' : 'block';
                el.textContent = msg;
            }
        });
    };
    window.applyZonicTuningLock();

    const screenDsp = document.getElementById('screen-dsp');
    if (screenDsp) {
        screenDsp.addEventListener('click', (e) => {
            if (!isTuningEnabledForVersion() && e.target.closest('#dspControlsWrapper')) {
                showToast((window.ZonicEntitlements && window.ZonicEntitlements.getMessage()) || 'Tuning is disabled for this version.', 2400);
            }
        });
    }
    const screenEffects = document.getElementById('screen-effects');
    if (screenEffects) {
        screenEffects.addEventListener('click', (e) => {
            if (!isTuningEnabledForVersion() && (e.target.closest('.effect-preset-card') || e.target.closest('#saveCurrentAsPresetBtn'))) {
                showToast((window.ZonicEntitlements && window.ZonicEntitlements.getMessage()) || 'Tuning is disabled for this version.', 2400);
            }
        });
    }

    function applyPreset(presetId) {
        if (!isTuningEnabledForVersion()) {
            showToast((window.ZonicEntitlements && window.ZonicEntitlements.getMessage()) || 'Tuning is disabled for this version.', 2400);
            return;
        }
        const preset = presetsManager.getPresetById(presetId);
        if (!preset) return;

        engine.init();
        if (masterBypassToggle && !masterBypassToggle.checked) {
            masterBypassToggle.checked = true;
            engine.setBypass(false);
        }
        // Clamp extreme preset values to speaker-safe limits
        const safePreamp = Math.max(0, Math.min(12, preset.preampGain || 0));
        const safeSub = Math.max(-18, Math.min(8, (preset.subBoostGain || 0) * 0.45));
        const safePunch = Math.max(-15, Math.min(6, (preset.bassPunchGain || 0) * 0.45));
        const safeLoudness = (preset.loudnessMode === 'high') ? 'mid' : (preset.loudnessMode || 'off');
        const safeEchoFb = Math.min(0.70, preset.echoFeedback || 0.55);
        const safeEchoMix = Math.min(0.65, preset.echoMix || 0.45);

        engine.setPreampGain(safePreamp);
        engine.setSubBoost(safeSub);
        engine.setBassPunch(safePunch);
        engine.setMidThrow(preset.midThrowGain);
        engine.setHornTreble(preset.trebleBoost);
        engine.setLoudness(safeLoudness);
        engine.setEcho(
            preset.echoEnabled,
            preset.echoTime || 0.30,
            safeEchoFb,
            safeEchoMix
        );
        engine.setPlaybackSpeed(preset.speed || 1.0);
        engine.setPitch(preset.pitchSemitones || 0, 0);

        if (preset.eqGains) {
            preset.eqGains.forEach((g, idx) => {
                // Keep bass EQ bands (32Hz, 64Hz, 125Hz) tight so outdoor sound stays loud & clear
                const adj = idx <= 2 ? Math.min(4, Math.round(g * 0.4)) : g;
                engine.setEqGain(idx, adj);
            });
        }

        // Sync DSP UI Sliders
        preampSlider.value = safePreamp;
        preampVal.textContent = `+${safePreamp.toFixed(1)} dB`;

        subBoostSlider.value = safeSub;
        subBoostVal.textContent = `${safeSub >= 0 ? '+' : ''}${safeSub.toFixed(1)} dB`;

        bassPunchSlider.value = safePunch;
        bassPunchVal.textContent = `${safePunch >= 0 ? '+' : ''}${safePunch.toFixed(1)} dB`;

        const vSubPct = Math.round((engine.params.virtualSubDrive || 0) * 100);
        const virtualSubSliderEl = document.getElementById('virtualSubSlider');
        const virtualSubValEl = document.getElementById('virtualSubVal');
        if (virtualSubSliderEl && virtualSubValEl) {
            virtualSubSliderEl.value = vSubPct;
            virtualSubValEl.textContent = `${vSubPct}%`;
        }

        midThrowSlider.value = preset.midThrowGain;
        midThrowVal.textContent = `+${preset.midThrowGain.toFixed(1)} dB`;

        hornTrebleSlider.value = preset.trebleBoost;
        hornTrebleVal.textContent = `+${preset.trebleBoost.toFixed(1)} dB`;

        loudnessVal.textContent = safeLoudness.toUpperCase();
        loudnessBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.loudness === safeLoudness);
        });

        echoToggle.checked = preset.echoEnabled;
        if (preset.echoTime) {
            echoTimeSlider.value = preset.echoTime;
            echoTimeVal.textContent = `${Math.round(preset.echoTime * 1000)} ms`;
        }
        if (preset.echoFeedback) {
            echoFeedbackSlider.value = safeEchoFb;
            echoFeedbackVal.textContent = `${Math.round(safeEchoFb * 100)}%`;
        }
        if (preset.echoMix) {
            echoMixSlider.value = safeEchoMix;
            echoMixVal.textContent = `${Math.round(safeEchoMix * 100)}%`;
        }

        pitchSlider.value = preset.pitchSemitones || 0;
        pitchVal.textContent = `${preset.pitchSemitones || 0} st`;

        speedSlider.value = preset.speed || 1.0;
        speedVal.textContent = `${(preset.speed || 1.0).toFixed(2)}x`;

        // 3D Spatial Sync
        const spatialMode = preset.spatial3D || 'off';
        engine.set3DSpatial(spatialMode);
        const spatialModeVal = document.getElementById('spatialModeVal');
        if (spatialModeVal) spatialModeVal.textContent = spatialMode.replace('_', ' ').toUpperCase();
        document.querySelectorAll('[data-spatial]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.spatial === spatialMode);
        });

        // Reverb Sync
        const reverbToggle = document.getElementById('reverbToggle');
        const reverbRoomVal = document.getElementById('reverbRoomVal');
        const reverbMixSlider = document.getElementById('reverbMixSlider');
        const reverbMixVal = document.getElementById('reverbMixVal');
        const isReverb = !!preset.reverbEnabled;
        const rRoom = preset.reverbRoom || 'hall';
        const rMix = preset.reverbMix !== undefined ? preset.reverbMix : 0.35;
        if (reverbToggle) reverbToggle.checked = isReverb;
        if (reverbRoomVal) reverbRoomVal.textContent = rRoom.toUpperCase();
        if (reverbMixSlider) reverbMixSlider.value = rMix;
        if (reverbMixVal) reverbMixVal.textContent = `${Math.round(rMix * 100)}%`;
        document.querySelectorAll('[data-room]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.room === rRoom);
        });
        engine.setReverb(isReverb, rRoom, rMix);

        // Vocal Cut Sync
        const vocalCutToggle = document.getElementById('vocalCutToggle');
        if (vocalCutToggle) {
            vocalCutToggle.checked = !!preset.vocalCut;
            engine.setVocalCut(!!preset.vocalCut);
        }

        syncEqSliderValues();
        if (typeof updateParametricUI === 'function') {
            updateParametricUI();
        }

        // Update active chip UI
        carModeChips.forEach(chip => {
            chip.classList.toggle('active', chip.dataset.preset === presetId);
        });

        showToast(`Sound Profile: ${preset.name}`);
    }

    carModeChips.forEach(chip => {
        chip.addEventListener('click', () => {
            applyPreset(chip.dataset.preset);
        });
    });

    // ----------------------------------------------------
    // 8. Carrozzeria DSP Studio Sliders & Controls
    // ----------------------------------------------------
    // Tune Switch (ON = DSP Active, OFF = Native Hardware Audio / Bypass)
    masterBypassToggle.addEventListener('change', (e) => {
        const tuneOn = e.target.checked;
        if (tuneOn && !isTuningEnabledForVersion()) {
            e.target.checked = false;
            if (engine.isInitialized) engine.setBypass(true);
            const dspWrap = document.getElementById('dspControlsWrapper');
            if (dspWrap) dspWrap.classList.add('disabled-panel');
            showToast((window.ZonicEntitlements && window.ZonicEntitlements.getMessage()) || 'Tuning is disabled for this version.', 2400);
            return;
        }
        if (tuneOn) {
            engine.init();
            engine.resume();
            engine.setBypass(false);
            if (usingNativePlayer && activeStreamUrl && window.AndroidMedia) {
                const resumeSec = nativePosSec || 0;
                const wasPlaying = !nativePaused;
                window.AndroidMedia.nativeStop();
                usingNativePlayer = false;
                audio.src = activeStreamUrl;
                audio.load();
                const onLoaded = () => {
                    audio.removeEventListener('loadedmetadata', onLoaded);
                    if (resumeSec > 0) audio.currentTime = resumeSec;
                    if (wasPlaying) audio.play().catch(() => {});
                };
                audio.addEventListener('loadedmetadata', onLoaded);
            }
        } else {
            if (engine.isInitialized) engine.setBypass(true);
            if (!usingNativePlayer && activeStreamUrl && !activeStreamIsHls && window.AndroidMedia && window.AndroidMedia.nativePlay) {
                const posMs = Math.floor((audio.currentTime || 0) * 1000);
                const wasPlaying = !audio.paused;
                audio.pause();
                if (wasPlaying) {
                    usingNativePlayer = true;
                    window.AndroidMedia.nativePlay(activeStreamUrl, posMs);
                }
            }
        }
        showToast(tuneOn ? "Tune Active (ZONIC DSP)" : "Tune Off (Smooth Native Audio)");
    });

    preampSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        preampVal.textContent = `+${val.toFixed(1)} dB`;
        engine.init();
        engine.setPreampGain(val);
    });

    loudnessBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            loudnessBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const mode = btn.dataset.loudness;
            loudnessVal.textContent = mode.toUpperCase();
            engine.init();
            engine.setLoudness(mode);
        });
    });

    subBoostSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        subBoostVal.textContent = `${val >= 0 ? '+' : ''}${val.toFixed(1)} dB`;
        engine.init();
        engine.setSubBoost(val);
        const vSubPct = Math.round((engine.params.virtualSubDrive || 0) * 100);
        const virtualSubSliderEl = document.getElementById('virtualSubSlider');
        const virtualSubValEl = document.getElementById('virtualSubVal');
        if (virtualSubSliderEl && virtualSubValEl) {
            virtualSubSliderEl.value = vSubPct;
            virtualSubValEl.textContent = `${vSubPct}%`;
        }
    });

    bassPunchSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        bassPunchVal.textContent = `${val >= 0 ? '+' : ''}${val.toFixed(1)} dB`;
        engine.init();
        engine.setBassPunch(val);
    });

    const virtualSubSlider = document.getElementById('virtualSubSlider');
    const virtualSubVal = document.getElementById('virtualSubVal');
    if (virtualSubSlider && virtualSubVal) {
        virtualSubSlider.addEventListener('input', (e) => {
            const pct = parseFloat(e.target.value);
            virtualSubVal.textContent = `${pct}%`;
            engine.init();
            engine.setVirtualSub(pct / 100);
        });
    }

    midThrowSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        midThrowVal.textContent = `+${val.toFixed(1)} dB`;
        engine.init();
        engine.setMidThrow(val);
    });

    hornTrebleSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        hornTrebleVal.textContent = `+${val.toFixed(1)} dB`;
        engine.init();
        engine.setHornTreble(val);
    });

    echoToggle.addEventListener('change', (e) => {
        engine.init();
        engine.setEcho(
            e.target.checked,
            parseFloat(echoTimeSlider.value),
            parseFloat(echoFeedbackSlider.value),
            parseFloat(echoMixSlider.value)
        );
        showToast(e.target.checked ? "Stadium Echo On" : "Echo Off");
    });

    echoTimeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        echoTimeVal.textContent = `${Math.round(val * 1000)} ms`;
        engine.init();
        engine.setEcho(echoToggle.checked, val, parseFloat(echoFeedbackSlider.value), parseFloat(echoMixSlider.value));
    });

    echoFeedbackSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        echoFeedbackVal.textContent = `${Math.round(val * 100)}%`;
        engine.init();
        engine.setEcho(echoToggle.checked, parseFloat(echoTimeSlider.value), val, parseFloat(echoMixSlider.value));
    });

    echoMixSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        echoMixVal.textContent = `${Math.round(val * 100)}%`;
        engine.init();
        engine.setEcho(echoToggle.checked, parseFloat(echoTimeSlider.value), parseFloat(echoFeedbackSlider.value), val);
    });

    pitchSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        pitchVal.textContent = `${val > 0 ? '+' : ''}${val} st`;
        engine.init();
        engine.setPitch(val, 0);
    });

    speedSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        speedVal.textContent = `${val.toFixed(2)}x`;
        engine.init();
        engine.setPlaybackSpeed(val);
    });

    resetPitchSpeedBtn.addEventListener('click', () => {
        pitchSlider.value = 0;
        pitchVal.textContent = '0 st';
        speedSlider.value = 1.0;
        speedVal.textContent = '1.00x';
        engine.init();
        engine.setPitch(0, 0);
        engine.setPlaybackSpeed(1.0);
    });

    // ====================================================
    // 8B. Parametric EQ Studio (Capriccio Interactive Curve)
    // ====================================================
    const eqCurveCanvas = document.getElementById('eqCurveCanvas');
    const peqBandsStrip = document.getElementById('peqBandsStrip');
    const peqFreqSlider = document.getElementById('peqFreqSlider');
    const peqFreqVal = document.getElementById('peqFreqVal');
    const peqFreqMinus = document.getElementById('peqFreqMinus');
    const peqFreqPlus = document.getElementById('peqFreqPlus');
    const peqQSlider = document.getElementById('peqQSlider');
    const peqQVal = document.getElementById('peqQVal');
    const peqQMinus = document.getElementById('peqQMinus');
    const peqQPlus = document.getElementById('peqQPlus');
    const peqGainSlider = document.getElementById('peqGainSlider');
    const peqGainVal = document.getElementById('peqGainVal');
    const peqGainMinus = document.getElementById('peqGainMinus');
    const peqGainPlus = document.getElementById('peqGainPlus');

    let selectedBand = 5; // Band 5 (1 kHz) default
    const eqFreqLabels = ['32 Hz', '64 Hz', '125 Hz', '250 Hz', '500 Hz', '1 kHz', '2 kHz', '4 kHz', '8 kHz', '16 kHz'];

    // Initialize 10 Band buttons
    function initPeqBands() {
        if (!peqBandsStrip) return;
        peqBandsStrip.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const btn = document.createElement('button');
            btn.className = `peq-band-btn ${i === selectedBand ? 'active' : ''}`;
            btn.dataset.band = i;
            btn.textContent = i + 1;
            btn.addEventListener('click', () => {
                selectedBand = i;
                document.querySelectorAll('.peq-band-btn').forEach(b => {
                    b.classList.toggle('active', parseInt(b.dataset.band) === selectedBand);
                });
                updateParametricUI();
                drawEqCurve();
            });
            peqBandsStrip.appendChild(btn);
        }
    }
    initPeqBands();

    // 10-Band Quick Sliders in Details
    function initEqSliders() {
        if (!eqSlidersContainer) return;
        eqSlidersContainer.innerHTML = '';
        eqFreqLabels.forEach((label, i) => {
            const row = document.createElement('div');
            row.className = 'dsp-control-unit';
            row.style.marginBottom = '6px';
            row.innerHTML = `
                <div class="dsp-labels">
                    <span>Band ${i + 1} (${label})</span>
                    <span class="dsp-cyan-val" id="eqVal_${i}">+0.0 dB</span>
                </div>
                <input type="range" class="dsp-slider-input eq-slider" data-band="${i}" min="-12" max="12" value="0" step="0.5">
            `;
            const slider = row.querySelector('.eq-slider');
            const valSpan = row.querySelector(`#eqVal_${i}`);
            slider.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value);
                valSpan.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
                engine.init();
                engine.setEqGain(i, val);
                if (selectedBand === i) {
                    peqGainSlider.value = val;
                    peqGainVal.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
                }
                drawEqCurve();
            });
            eqSlidersContainer.appendChild(row);
        });
    }
    initEqSliders();

    function updateParametricUI() {
        engine.init();
        const f = engine.eqFilters[selectedBand];
        const currentGain = engine.params.eqGains[selectedBand] || 0;
        const currentFreq = f ? f.frequency.value : engine.eqFreqs[selectedBand];
        const currentQ = f && f.Q ? f.Q.value : 1.4;

        if (peqFreqSlider) {
            peqFreqSlider.value = currentFreq;
            peqFreqVal.textContent = `${Math.round(currentFreq)} Hz`;
        }
        if (peqQSlider) {
            peqQSlider.value = currentQ;
            peqQVal.textContent = `${currentQ.toFixed(1)} Q`;
        }
        if (peqGainSlider) {
            peqGainSlider.value = currentGain;
            peqGainVal.textContent = `${currentGain > 0 ? '+' : ''}${currentGain.toFixed(1)} dB`;
        }
    }

    // Parametric Sliders Input Listeners
    if (peqFreqSlider) {
        peqFreqSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            peqFreqVal.textContent = `${Math.round(val)} Hz`;
            engine.init();
            if (engine.eqFilters[selectedBand]) {
                engine.eqFilters[selectedBand].frequency.setTargetAtTime(val, engine.ctx.currentTime, 0.05);
            }
            drawEqCurve();
        });
    }

    if (peqFreqMinus) {
        peqFreqMinus.addEventListener('click', () => {
            let val = Math.max(20, parseFloat(peqFreqSlider.value) * 0.88);
            peqFreqSlider.value = val;
            peqFreqSlider.dispatchEvent(new Event('input'));
        });
    }
    if (peqFreqPlus) {
        peqFreqPlus.addEventListener('click', () => {
            let val = Math.min(20000, parseFloat(peqFreqSlider.value) * 1.14);
            peqFreqSlider.value = val;
            peqFreqSlider.dispatchEvent(new Event('input'));
        });
    }

    if (peqQSlider) {
        peqQSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            peqQVal.textContent = `${val.toFixed(1)} Q`;
            engine.init();
            if (engine.eqFilters[selectedBand] && engine.eqFilters[selectedBand].Q) {
                engine.eqFilters[selectedBand].Q.setTargetAtTime(val, engine.ctx.currentTime, 0.05);
            }
            drawEqCurve();
        });
    }
    if (peqQMinus) {
        peqQMinus.addEventListener('click', () => {
            let val = Math.max(0.3, parseFloat(peqQSlider.value) - 0.2);
            peqQSlider.value = val;
            peqQSlider.dispatchEvent(new Event('input'));
        });
    }
    if (peqQPlus) {
        peqQPlus.addEventListener('click', () => {
            let val = Math.min(8.0, parseFloat(peqQSlider.value) + 0.2);
            peqQSlider.value = val;
            peqQSlider.dispatchEvent(new Event('input'));
        });
    }

    if (peqGainSlider) {
        peqGainSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            peqGainVal.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
            engine.init();
            engine.setEqGain(selectedBand, val);
            const subSlider = document.querySelector(`.eq-slider[data-band="${selectedBand}"]`);
            const subVal = document.getElementById(`eqVal_${selectedBand}`);
            if (subSlider) subSlider.value = val;
            if (subVal) subVal.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
            drawEqCurve();
        });
    }
    if (peqGainMinus) {
        peqGainMinus.addEventListener('click', () => {
            let val = Math.max(-12, parseFloat(peqGainSlider.value) - 1.0);
            peqGainSlider.value = val;
            peqGainSlider.dispatchEvent(new Event('input'));
        });
    }
    if (peqGainPlus) {
        peqGainPlus.addEventListener('click', () => {
            let val = Math.min(12, parseFloat(peqGainSlider.value) + 1.0);
            peqGainSlider.value = val;
            peqGainSlider.dispatchEvent(new Event('input'));
        });
    }

    // Draw Parametric Curve on Canvas
    function drawEqCurve() {
        if (!eqCurveCanvas) return;
        const ctx = eqCurveCanvas.getContext('2d');
        const w = eqCurveCanvas.width;
        const h = eqCurveCanvas.height;

        ctx.clearRect(0, 0, w, h);

        // 1. Draw Grid Lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.lineWidth = 1;
        ctx.setLineDash([]);

        // dB horizontal lines (+12, +6, 0, -6, -12)
        const dbLevels = [12, 6, 0, -6, -12];
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.font = '9px Inter, sans-serif';

        dbLevels.forEach(db => {
            const y = h / 2 - (db / 16) * (h / 2);
            ctx.beginPath();
            if (db === 0) {
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
            } else {
                ctx.setLineDash([]);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
            }
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
            ctx.fillText(`${db > 0 ? '+' : ''}${db}`, 6, y - 3);
        });

        // Vertical Frequency Lines
        const gridFreqs = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
        const minLog = Math.log10(20);
        const maxLog = Math.log10(20000);

        gridFreqs.forEach(freq => {
            const x = ((Math.log10(freq) - minLog) / (maxLog - minLog)) * w;
            ctx.beginPath();
            ctx.setLineDash([]);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();

            const label = freq >= 1000 ? `${freq / 1000}k` : `${freq}`;
            ctx.fillText(label, x - 8, h - 5);
        });

        // 2. Calculate Combined Frequency Response
        const nPoints = 140;
        const freqs = new Float32Array(nPoints);
        for (let i = 0; i < nPoints; i++) {
            freqs[i] = 20 * Math.pow(20000 / 20, i / (nPoints - 1));
        }

        const totalMag = new Float32Array(nPoints).fill(1.0);
        const tempMag = new Float32Array(nPoints);
        const tempPhase = new Float32Array(nPoints);

        if (engine && engine.eqFilters && engine.eqFilters.length > 0) {
            engine.eqFilters.forEach(filter => {
                try {
                    filter.getFrequencyResponse(freqs, tempMag, tempPhase);
                    for (let i = 0; i < nPoints; i++) {
                        totalMag[i] *= tempMag[i];
                    }
                } catch (e) {}
            });
        }

        // 3. Draw Response Curve with Gradient Fill
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(0, h / 2);

        const points = [];
        for (let i = 0; i < nPoints; i++) {
            const freq = freqs[i];
            const x = ((Math.log10(freq) - minLog) / (maxLog - minLog)) * w;
            const db = 20 * Math.log10(Math.max(0.001, totalMag[i]));
            const y = Math.max(8, Math.min(h - 8, h / 2 - (db / 16) * (h / 2)));
            points.push({ x, y, db });
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        // Fill under curve
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, 'rgba(35, 213, 213, 0.35)');
        grad.addColorStop(0.6, 'rgba(35, 213, 213, 0.08)');
        grad.addColorStop(1, 'rgba(35, 213, 213, 0.0)');
        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke curve line
        ctx.beginPath();
        points.forEach((pt, i) => {
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = '#23D5D5';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = 'rgba(35, 213, 213, 0.6)';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // 4. Draw Band Control Nodes
        if (engine && engine.eqFilters) {
            engine.eqFilters.forEach((f, i) => {
                const centerFreq = f.frequency.value;
                const gain = engine.params.eqGains[i] || 0;
                const nodeX = ((Math.log10(centerFreq) - minLog) / (maxLog - minLog)) * w;
                const nodeY = Math.max(10, Math.min(h - 10, h / 2 - (gain / 16) * (h / 2)));

                const isSelected = (i === selectedBand);

                // Glow ring for selected band
                if (isSelected) {
                    ctx.beginPath();
                    ctx.arc(nodeX, nodeY, 9, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(35, 213, 213, 0.35)';
                    ctx.fill();
                    ctx.strokeStyle = '#FFFFFF';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }

                // Node center circle
                ctx.beginPath();
                ctx.arc(nodeX, nodeY, isSelected ? 5 : 4, 0, Math.PI * 2);
                ctx.fillStyle = isSelected ? '#FFFFFF' : '#23D5D5';
                ctx.fill();
            });
        }
    }

    // Resize Canvas on Display
    function fitCanvas() {
        if (!eqCurveCanvas) return;
        const rect = eqCurveCanvas.parentElement.getBoundingClientRect();
        if (rect.width > 0) {
            eqCurveCanvas.width = rect.width;
            eqCurveCanvas.height = 150;
            drawEqCurve();
        }
    }
    window.addEventListener('resize', fitCanvas);
    setTimeout(fitCanvas, 200);

    // Canvas Drag to Move Active Band
    if (eqCurveCanvas) {
        let isDraggingCanvas = false;
        function handleCanvasDrag(e) {
            const rect = eqCurveCanvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
            const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

            const minLog = Math.log10(20);
            const maxLog = Math.log10(20000);
            const newFreq = Math.pow(10, minLog + (x / rect.width) * (maxLog - minLog));
            const newGain = -((y - rect.height / 2) / (rect.height / 2)) * 16;
            const clampedGain = Math.max(-12, Math.min(12, Math.round(newGain * 2) / 2));

            engine.init();
            if (engine.eqFilters[selectedBand]) {
                engine.eqFilters[selectedBand].frequency.setTargetAtTime(newFreq, engine.ctx.currentTime, 0.05);
            }
            engine.setEqGain(selectedBand, clampedGain);

            updateParametricUI();
            drawEqCurve();
        }

        eqCurveCanvas.addEventListener('mousedown', (e) => {
            isDraggingCanvas = true;
            handleCanvasDrag(e);
        });
        window.addEventListener('mousemove', (e) => {
            if (isDraggingCanvas) handleCanvasDrag(e);
        });
        window.addEventListener('mouseup', () => { isDraggingCanvas = false; });

        eqCurveCanvas.addEventListener('touchstart', (e) => {
            isDraggingCanvas = true;
            handleCanvasDrag(e);
        }, { passive: true });
        window.addEventListener('touchmove', (e) => {
            if (isDraggingCanvas) handleCanvasDrag(e);
        }, { passive: true });
        window.addEventListener('touchend', () => { isDraggingCanvas = false; });
    }

    function syncEqSliderValues() {
        engine.params.eqGains.forEach((val, i) => {
            const slider = document.querySelector(`.eq-slider[data-band="${i}"]`);
            const valSpan = document.getElementById(`eqVal_${i}`);
            if (slider && valSpan) {
                slider.value = val;
                valSpan.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
            }
        });
        updateParametricUI();
        drawEqCurve();
    }

    resetEqBtn.addEventListener('click', () => {
        engine.init();
        engine.params.eqGains.forEach((_, i) => {
            engine.setEqGain(i, 0);
        });
        syncEqSliderValues();
        showToast("Equalizer set to Flat");
    });

    // ====================================================
    // 8C. 3D Spatial Audio, Reverb & Vocal Cut Handlers
    // ====================================================
    // 3D Spatial Audio Mode Buttons
    const spatialButtons = document.querySelectorAll('[data-spatial]');
    const spatialModeValEl = document.getElementById('spatialModeVal');
    spatialButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            spatialButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const mode = btn.dataset.spatial;
            if (spatialModeValEl) spatialModeValEl.textContent = mode.replace('_', ' ').toUpperCase();
            engine.init();
            engine.set3DSpatial(mode);
            showToast(`Spatial Mode: ${btn.textContent}`);
        });
    });

    // Reverb Controls
    const reverbToggleEl = document.getElementById('reverbToggle');
    const reverbRoomValEl = document.getElementById('reverbRoomVal');
    const reverbMixSliderEl = document.getElementById('reverbMixSlider');
    const reverbMixValEl = document.getElementById('reverbMixVal');
    const reverbRoomButtons = document.querySelectorAll('[data-room]');

    let activeReverbRoom = 'hall';

    if (reverbToggleEl) {
        reverbToggleEl.addEventListener('change', (e) => {
            engine.init();
            const mix = reverbMixSliderEl ? parseFloat(reverbMixSliderEl.value) : 0.35;
            engine.setReverb(e.target.checked, activeReverbRoom, mix);
            showToast(e.target.checked ? `Reverb On (${activeReverbRoom})` : "Reverb Off");
        });
    }

    reverbRoomButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            reverbRoomButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeReverbRoom = btn.dataset.room;
            if (reverbRoomValEl) reverbRoomValEl.textContent = activeReverbRoom.toUpperCase();
            engine.init();
            const isEnabled = reverbToggleEl ? reverbToggleEl.checked : true;
            const mix = reverbMixSliderEl ? parseFloat(reverbMixSliderEl.value) : 0.35;
            engine.setReverb(isEnabled, activeReverbRoom, mix);
            showToast(`Room: ${activeReverbRoom.toUpperCase()}`);
        });
    });

    if (reverbMixSliderEl) {
        reverbMixSliderEl.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (reverbMixValEl) reverbMixValEl.textContent = `${Math.round(val * 100)}%`;
            engine.init();
            const isEnabled = reverbToggleEl ? reverbToggleEl.checked : true;
            engine.setReverb(isEnabled, activeReverbRoom, val);
        });
    }

    // Karaoke Vocal Cut Toggle
    const vocalCutToggleEl = document.getElementById('vocalCutToggle');
    if (vocalCutToggleEl) {
        vocalCutToggleEl.addEventListener('change', (e) => {
            engine.init();
            engine.setVocalCut(e.target.checked);
            showToast(e.target.checked ? "Vocal Remover Active" : "Vocal Remover Off");
        });
    }


    // ----------------------------------------------------
    // 9. Your Library & User Playlists (Zero Dummy Data)
    // ----------------------------------------------------
    const downloadedSongsBanner = document.getElementById('downloadedSongsBanner');
    const downloadedCountText = document.getElementById('downloadedCountText');
    const downloadedSongsSection = document.getElementById('downloadedSongsSection');
    const downloadedSongsList = document.getElementById('downloadedSongsList');
    const closeDownloadedSongsBtn = document.getElementById('closeDownloadedSongsBtn');
    let downloadedSongs = getStorage('zonic_downloaded_songs_v1', []);
    const pendingDownloads = {};

    window.onZonicOfflineDownloaded = (trackId, success) => {
        const track = pendingDownloads[trackId];
        delete pendingDownloads[trackId];
        if (success && track) {
            if (!downloadedSongs.some(t => t.id === track.id)) {
                downloadedSongs.unshift(track);
                setStorage('zonic_downloaded_songs_v1', downloadedSongs);
            }
            renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };
            showToast(`Saved offline: ${track.title}`, 2500);
        } else if (!success) {
            showToast('Offline save failed. Check connection.', 2500);
        }
    };

    function renderDownloadedFolder() {
        if (!downloadedCountText || !downloadedSongsList) return;
        downloadedCountText.textContent = `${downloadedSongs.length} offline song${downloadedSongs.length === 1 ? '' : 's'}`;
        downloadedSongsList.innerHTML = '';
        if (downloadedSongs.length === 0) {
            downloadedSongsList.innerHTML = `<div style="padding:16px 8px; color:var(--text-muted); font-size:13px;">No downloaded songs yet. Tap the Download icon on any song to play it offline without Wi-Fi.</div>`;
        } else {
            downloadedSongs.forEach(track => {
                downloadedSongsList.appendChild(createSongRow(track, "Downloaded"));
            });
        }
    }

    if (downloadedSongsBanner) {
        downloadedSongsBanner.addEventListener('click', () => {
            downloadedSongsSection.style.display = 'block';
            likedSongsSection.style.display = 'none';
            playlistsList.style.display = 'none';
            queueSection.style.display = 'none';
        });
    }
    if (closeDownloadedSongsBtn) {
        closeDownloadedSongsBtn.addEventListener('click', () => {
            downloadedSongsSection.style.display = 'none';
            playlistsList.style.display = 'flex';
        });
    }

    const savedArtistsSection = document.getElementById('savedArtistsSection');
    const savedArtistsList = document.getElementById('savedArtistsList');
    const savedAlbumsSection = document.getElementById('savedAlbumsSection');
    const savedAlbumsList = document.getElementById('savedAlbumsList');
    let favArtists = getStorage('zonic_fav_artists_v1', []);
    let favAlbums = getStorage('zonic_fav_albums_v1', []);

    function renderSavedArtistsAndAlbums() {
        if (savedArtistsList) {
            savedArtistsList.innerHTML = '';
            if (favArtists.length === 0) {
                savedArtistsList.innerHTML = `<div style="padding:10px 8px; color:var(--text-muted); font-size:12px;">Follow any artist from their page to see them here.</div>`;
            } else {
                favArtists.forEach(a => {
                    const row = document.createElement('div');
                    row.className = 'song-row-item';
                    row.innerHTML = `<div class="song-thumb-box"><img class="song-thumb-img" src="${a.thumb || '/logo.png'}" style="border-radius:50%;"></div><div class="song-meta-box"><div class="song-name-text"></div><div class="song-sub-text">Artist</div></div>`;
                    row.querySelector('.song-name-text').textContent = a.name;
                    row.addEventListener('click', () => openArtistPage(a.name, a.thumb, a.id || ''));
                    savedArtistsList.appendChild(row);
                });
            }
        }
        if (savedAlbumsList) {
            savedAlbumsList.innerHTML = '';
            if (favAlbums.length === 0) {
                savedAlbumsList.innerHTML = `<div style="padding:10px 8px; color:var(--text-muted); font-size:12px;">Favorite any album from its page to see it here.</div>`;
            } else {
                favAlbums.forEach(al => {
                    const row = document.createElement('div');
                    row.className = 'song-row-item';
                    row.innerHTML = `<div class="song-thumb-box"><img class="song-thumb-img" src="${al.thumb || '/logo.png'}"></div><div class="song-meta-box"><div class="song-name-text"></div><div class="song-sub-text"></div></div>`;
                    row.querySelector('.song-name-text').textContent = al.name;
                    row.querySelector('.song-sub-text').textContent = `Album • ${al.artist || ''}`;
                    row.addEventListener('click', () => openAlbumPage(al.name, al.artist, al.thumb, al.id || ''));
                    savedAlbumsList.appendChild(row);
                });
            }
        }
    }

    function bumpLibraryActivity(track) {
        if (!track) return;
        const now = Date.now();
        let changed = false;
        const artistLower = (track.artist || '').toLowerCase();
        favArtists.forEach(a => {
            if (artistLower && artistLower.includes((a.name || '').toLowerCase())) {
                a.lastUsed = now;
                changed = true;
            }
        });
        const albumLower = (track.album || '').toLowerCase();
        favAlbums.forEach(al => {
            if (albumLower && (al.name || '').toLowerCase() === albumLower) {
                al.lastUsed = now;
                changed = true;
            }
        });
        playlists.forEach(pl => {
            if (pl.tracks && pl.tracks.some(t => t.id === track.id)) {
                pl.lastUsed = now;
                changed = true;
            }
        });
        if (changed) {
            setStorage('zonic_fav_artists_v1', favArtists);
            setStorage('zonic_fav_albums_v1', favAlbums);
            setStorage('logan_user_playlists_v2', playlists);
            if (typeof renderLibrary === 'function') renderLibrary();
        }
    }

    function openCollectionPage(title, badge, tracksArr, allowDownloadAll = true) {
        if (!detailPageOverlay) return;
        const list = tracksArr || [];
        const cover = list.length > 0 ? getThumbUrl(list[0].thumbnail || '/logo.png', 544) : '/logo.png';
        detailTypeBadge.textContent = badge;
        detailCoverImg.onerror = () => { detailCoverImg.src = '/logo.png'; };
        detailCoverImg.src = cover;
        detailCoverImg.classList.remove('artist-round');
        detailTitleText.textContent = title;
        detailSubText.textContent = `${list.length} track${list.length === 1 ? '' : 's'}`;
        applySongArtGradient(cover, detailHeroHeader, 70);

        detailFavBtn.style.display = 'none';
        const dlAllBtn = document.getElementById('detailDownloadAllBtn');
        if (dlAllBtn) {
            dlAllBtn.style.display = (allowDownloadAll && list.length > 0) ? '' : 'none';
            dlAllBtn.textContent = 'Download All';
            dlAllBtn.onclick = () => downloadTracksBatch(list, title);
        }
        detailTracksCache = list;
        detailTracksList.innerHTML = '';
        if (list.length === 0) {
            detailTracksList.innerHTML = `<div style="padding:18px; color:var(--text-muted); font-size:13px;">No tracks here yet.</div>`;
        } else {
            list.forEach(tr => detailTracksList.appendChild(createSongRow(tr, title, list, true)));
        }
        detailPlayBtn.onclick = () => {
            if (list.length > 0) {
                playbackMode = 'album';
                albumQueue = list;
                albumQueueIndex = 0;
                albumQueueName = title;
                playTrack(list[0], title);
                openFullscreenPlayer();
            }
        };
        detailPageOverlay.classList.add('open');
    }

    function renderLibrary() {
        if (likedCountText) likedCountText.textContent = `${likedSongs.length} song${likedSongs.length === 1 ? '' : 's'}`;
        const histCountEl = document.getElementById('historyCountText');
        if (histCountEl) histCountEl.textContent = `${listenHistory.length} track${listenHistory.length === 1 ? '' : 's'}`;
        if (downloadedCountText) downloadedCountText.textContent = `${downloadedSongs.length} offline song${downloadedSongs.length === 1 ? '' : 's'}`;

        const unifiedList = document.getElementById('unifiedLibraryList');
        if (unifiedList) {
            unifiedList.innerHTML = '';
            const items = [];
            playlists.forEach(pl => items.push({ kind: 'playlist', ts: pl.lastUsed || pl.ts || 0, data: pl }));
            favAlbums.forEach(al => items.push({ kind: 'album', ts: al.lastUsed || al.ts || 0, data: al }));
            favArtists.forEach(a => items.push({ kind: 'artist', ts: a.lastUsed || a.ts || 0, data: a }));
            items.sort((x, y) => (y.ts || 0) - (x.ts || 0));

            if (items.length === 0) {
                unifiedList.innerHTML = `
                    <div style="padding:22px 8px; text-align:center; color:var(--text-subdued);">
                        <div style="font-size:15px; font-weight:700; color:var(--text-base); margin-bottom:6px;">Build Your Library</div>
                        <div style="font-size:13px; margin-bottom:14px;">Create a playlist, follow artists, or save albums—they appear here sorted by what you listen to.</div>
                        <button class="btn-pill-green" id="emptyStateCreateBtn" style="padding:8px 20px; font-size:13px;">Create playlist</button>
                    </div>
                `;
                const emptyBtn = document.getElementById('emptyStateCreateBtn');
                if (emptyBtn) emptyBtn.addEventListener('click', () => newPlaylistModal.classList.add('open'));
            } else {
                items.forEach(entry => {
                    const row = document.createElement('div');
                    row.className = 'song-row-item';
                    if (entry.kind === 'playlist') {
                        const pl = entry.data;
                        const cover = (pl.tracks && pl.tracks.length > 0) ? getThumbUrl(pl.tracks[0].thumbnail || '/logo.png', 160) : '';
                        row.innerHTML = `
                            <div class="song-thumb-box" style="background:linear-gradient(135deg, rgba(64,67,74,0.6), rgba(32,34,39,0.8)); border:1px solid rgba(249,248,246,0.12); display:flex; align-items:center; justify-content:center;">
                                ${cover ? `<img class="song-thumb-img" src="${cover}" onerror="this.src='/logo.png'">` : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--spotify-green)" stroke-width="2"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`}
                            </div>
                            <div class="song-meta-box"><div class="song-name-text"></div><div class="song-sub-text"></div></div>
                            <div class="song-actions-box">
                                <button class="transport-icon-btn pl-play-btn" title="Play Playlist" style="padding:6px; color:var(--spotify-green);"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">${SVG_PLAY}</svg></button>
                                <button class="transport-icon-btn pl-delete-btn" title="Delete Playlist" style="padding:6px; color:var(--text-muted);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                            </div>
                        `;
                        row.querySelector('.song-name-text').textContent = pl.name;
                        row.querySelector('.song-sub-text').textContent = `Playlist • ${pl.tracks ? pl.tracks.length : 0} tracks`;
                        row.addEventListener('click', (e) => {
                            if (e.target.closest('.pl-play-btn') || e.target.closest('.pl-delete-btn')) return;
                            openPlaylistPage(pl);
                        });
                        row.querySelector('.pl-play-btn').addEventListener('click', (e) => {
                            e.stopPropagation();
                            if (!pl.tracks || pl.tracks.length === 0) { showToast(`Playlist "${pl.name}" is empty`); return; }
                            playbackMode = 'album'; albumQueue = pl.tracks; albumQueueIndex = 0; albumQueueName = pl.name;
                            playTrack(pl.tracks[0], pl.name);
                            openFullscreenPlayer();
                        });
                        row.querySelector('.pl-delete-btn').addEventListener('click', (e) => {
                            e.stopPropagation();
                            playlists = playlists.filter(p => p.id !== pl.id);
                            setStorage('logan_user_playlists_v2', playlists);
                            renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };
                            showToast(`Deleted playlist "${pl.name}"`);
                        });
                    } else if (entry.kind === 'album') {
                        const al = entry.data;
                        row.innerHTML = `<div class="song-thumb-box"><img class="song-thumb-img" src="${getThumbUrl(al.thumb || '/logo.png', 160)}" onerror="this.src='/logo.png'"></div><div class="song-meta-box"><div class="song-name-text"></div><div class="song-sub-text"></div></div>`;
                        row.querySelector('.song-name-text').textContent = al.name;
                        row.querySelector('.song-sub-text').textContent = `Album • ${al.artist || ''}`;
                        row.addEventListener('click', () => openAlbumPage(al.name, al.artist, al.thumb, al.id || ''));
                    } else if (entry.kind === 'artist') {
                        const a = entry.data;
                        row.innerHTML = `<div class="song-thumb-box" style="border-radius:50%;"><img class="song-thumb-img" src="${getThumbUrl(a.thumb || '/logo.png', 160)}" onerror="this.src='/logo.png'" style="border-radius:50%;"></div><div class="song-meta-box"><div class="song-name-text"></div><div class="song-sub-text">Artist</div></div>`;
                        row.querySelector('.song-name-text').textContent = a.name;
                        row.addEventListener('click', () => openArtistPage(a.name, a.thumb, a.id || ''));
                    }
                    unifiedList.appendChild(row);
                });
            }
        }

        if (queueSection) {
            queueSection.style.display = queue.length > 0 ? 'block' : 'none';
            if (queue.length > 0 && typeof renderQueue === 'function') renderQueue();
        }
    }
    renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };

    if (likedSongsBanner) {
        likedSongsBanner.addEventListener('click', () => openCollectionPage('Liked Songs', 'FAVORITES', likedSongs, true));
    }
    const historyBanner = document.getElementById('historyBanner');
    if (historyBanner) {
        historyBanner.addEventListener('click', () => openCollectionPage('Recently Played', 'HISTORY', listenHistory, true));
    }
    if (downloadedSongsBanner) {
        downloadedSongsBanner.addEventListener('click', () => openCollectionPage('Downloaded', 'OFFLINE', downloadedSongs, false));
    }

    // Queue Rendering
    function renderQueue() {
        queueList.innerHTML = '';
        if (queue.length === 0) {
            queueList.innerHTML = `<div style="padding:16px 8px; color:var(--text-muted); font-size:13px;">Queue is empty</div>`;
            return;
        }

        queue.forEach((track, idx) => {
            const item = createSongRow(track, "Queue");
            if (idx === currentQueueIndex) {
                item.classList.add('active');
            }
            queueList.appendChild(item);
        });
    }

    clearQueueBtn.addEventListener('click', () => {
        queue = [];
        currentQueueIndex = -1;
        renderQueue();
        showToast("Queue cleared");
    });

    // New Playlist Modal
    newPlaylistBtn.addEventListener('click', () => {
        newPlaylistNameInput.value = '';
        newPlaylistModal.classList.add('open');
        newPlaylistNameInput.focus();
    });

    cancelPlaylistBtn.addEventListener('click', () => newPlaylistModal.classList.remove('open'));

    confirmPlaylistBtn.addEventListener('click', () => {
        const name = newPlaylistNameInput.value.trim();
        if (!name) return;

        const newPl = {
            id: 'pl_' + Date.now(),
            name: name,
            tracks: []
        };
        playlists.push(newPl);
        setStorage('logan_user_playlists_v2', playlists);
        newPlaylistModal.classList.remove('open');
        renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };
        showToast(`Created playlist "${name}"`);
    });

    // Add To Playlist Modal
    function openAddToPlaylistModal(track) {
        trackPendingPlaylist = track;
        playlistSelectList.innerHTML = '';

        if (playlists.length === 0) {
            playlistSelectList.innerHTML = `
                <div style="padding:16px 0; color:var(--text-subdued); font-size:13px;">
                    No custom playlists yet. Create one from Your Library first!
                </div>
            `;
        } else {
            playlists.forEach(pl => {
                const btn = document.createElement('div');
                btn.className = 'song-row-item';
                btn.style.padding = '10px 8px';
                btn.innerHTML = `
                    <div style="font-size:14px; font-weight:700; color:var(--text-base);">${pl.name}</div>
                    <div style="font-size:12px; color:var(--text-subdued);">${pl.tracks ? pl.tracks.length : 0} tracks</div>
                `;
                btn.addEventListener('click', () => {
                    if (!pl.tracks) pl.tracks = [];
                    if (!pl.tracks.some(t => t.id === trackPendingPlaylist.id)) {
                        pl.tracks.push(trackPendingPlaylist);
                        setStorage('logan_user_playlists_v2', playlists);
                        showToast(`Added to "${pl.name}"`);
                    } else {
                        showToast(`Already in "${pl.name}"`);
                    }
                    addToPlaylistModal.classList.remove('open');
                    renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };
                });
                playlistSelectList.appendChild(btn);
            });
        }

        addToPlaylistModal.classList.add('open');
    }

    closeAddToPlaylistBtn.addEventListener('click', () => addToPlaylistModal.classList.remove('open'));

    // ----------------------------------------------------
    // 10. Synced Lyrics Drawer
    // ----------------------------------------------------
    function fetchLyrics(title, artist) {
        lyricsTrackTitle.textContent = `${title} • ${artist}`;
        lyricsContent.innerHTML = `<div style="color:var(--text-muted); font-size:14px;">Searching lyrics...</div>`;
        syncedLyrics = [];
        activeLyricIndex = -1;

        // Standalone lyrics via LRCLIB public API (no server needed)
        fetch(`https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`)
            .then(res => res.json())
            .then(results => {
                if (!results || results.length === 0) throw new Error('no results');
                const best = results[0];
                const data = { syncedLyrics: best.syncedLyrics, plainLyrics: best.plainLyrics };
                if (data.syncedLyrics) {
                    parseSyncedLyrics(data.syncedLyrics);
                } else if (data.plainLyrics) {
                    lyricsContent.innerHTML = data.plainLyrics.split('\n').map(line => `<div class="lyric-line">${line || '...'}</div>`).join('');
                } else {
                    lyricsContent.innerHTML = `<div style="color:var(--text-muted); font-size:14px;">No lyrics found for this song</div>`;
                }
            })
            .catch(() => {
                lyricsContent.innerHTML = `<div style="color:var(--text-muted); font-size:14px;">Could not load lyrics</div>`;
            });
    }

    function parseSyncedLyrics(lrcText) {
        syncedLyrics = [];
        const lines = lrcText.split('\n');
        const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/;

        lines.forEach(line => {
            const match = timeRegex.exec(line);
            if (match) {
                const mins = parseInt(match[1]);
                const secs = parseInt(match[2]);
                const ms = parseInt(match[3].padEnd(3, '0'));
                const time = mins * 60 + secs + (ms / 1000);
                const text = line.replace(timeRegex, '').trim();
                if (text) {
                    syncedLyrics.push({ time, text });
                }
            }
        });

        if (syncedLyrics.length === 0) {
            lyricsContent.innerHTML = `<div style="color:var(--text-muted); font-size:14px;">Instrumental or no synced lyrics</div>`;
            return;
        }

        lyricsContent.innerHTML = syncedLyrics.map((item, idx) => `
            <div class="lyric-line" id="lyric_${idx}" data-time="${item.time}">${item.text}</div>
        `).join('');

        // Tapping lyric line seeks audio (works for both Native Player and WebAudio DSP)
        lyricsContent.querySelectorAll('.lyric-line').forEach(el => {
            el.addEventListener('click', () => {
                const seekTime = parseFloat(el.dataset.time);
                if (!isNaN(seekTime)) {
                    if (usingNativePlayer && window.AndroidMedia) {
                        nativePosSec = seekTime;
                        window.AndroidMedia.nativeSeek(Math.floor(seekTime * 1000));
                    } else {
                        audio.currentTime = seekTime;
                    }
                    syncLyrics(seekTime);
                }
            });
        });
    }

    function syncLyrics(currentTime) {
        if (!syncedLyrics || syncedLyrics.length === 0) return;

        const targetTime = currentTime + 0.18;
        let foundIdx = -1;
        for (let i = 0; i < syncedLyrics.length; i++) {
            if (targetTime >= syncedLyrics[i].time) {
                foundIdx = i;
            } else {
                break;
            }
        }

        if (foundIdx !== activeLyricIndex && foundIdx !== -1) {
            activeLyricIndex = foundIdx;
            lyricsContent.querySelectorAll('.lyric-line').forEach((el, idx) => {
                el.classList.toggle('active', idx === activeLyricIndex);
                el.classList.toggle('past', idx < activeLyricIndex);
            });
            const activeEl = document.getElementById(`lyric_${activeLyricIndex}`);
            if (activeEl) {
                const targetTop = activeEl.offsetTop - (lyricsContent.clientHeight / 2) + (activeEl.offsetHeight / 2);
                lyricsContent.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
            }
        }
    }

    const lyricsPlayPauseBtn = document.getElementById('lyricsPlayPauseBtn');
    if (lyricsPlayPauseBtn) {
        lyricsPlayPauseBtn.addEventListener('click', togglePlayPause);
    }

    npOpenLyricsBtn.addEventListener('click', () => {
        const lyrThumb = document.getElementById('lyricsThumbImg');
        const lyrArtist = document.getElementById('lyricsArtistTitle');
        if (lyrThumb && currentTrack) {
            lyrThumb.src = getThumbUrl(currentTrack.thumbnail || '/logo.png', 160);
            lyrThumb.onerror = () => { lyrThumb.src = '/logo.png'; };
        }
        if (lyrArtist && currentTrack) {
            lyrArtist.textContent = currentTrack.artist || 'ZONIC';
        }
        if (npAlbumImg && npAlbumImg.src) {
            applySongArtGradient(npAlbumImg.src, lyricsDrawer, 82);
        }
        lyricsDrawer.classList.add('open');
        setTimeout(() => {
            const activeEl = document.getElementById(`lyric_${activeLyricIndex}`);
            if (activeEl) {
                const targetTop = activeEl.offsetTop - (lyricsContent.clientHeight / 2) + (activeEl.offsetHeight / 2);
                lyricsContent.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
            }
        }, 160);
    });

    closeLyricsBtn.addEventListener('click', () => {
        lyricsDrawer.classList.remove('open');
    });

    // Close modals on overlay backdrop click
    [newPlaylistModal, addToPlaylistModal, lyricsDrawer].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('open');
            }
        });
    });

    // ----------------------------------------------------
    // 11. Effects Browser (Capriccio-Style)
    // ----------------------------------------------------
    const effectCountBadge = document.getElementById('effectCountBadge');
    const effectsCategoryChips = document.getElementById('effectsCategoryChips');
    const effectsList = document.getElementById('effectsList');
    const customEffectsList = document.getElementById('customEffectsList');
    const effectsTabBtns = document.querySelectorAll('.effects-tab-btn');
    const effectsPresetsPanel = document.getElementById('effectsPresetsPanel');
    const effectsCustomPanel = document.getElementById('effectsCustomPanel');
    const saveCurrentAsPresetBtn = document.getElementById('saveCurrentAsPresetBtn');
    const savePresetModal = document.getElementById('savePresetModal');
    const savePresetNameInput = document.getElementById('savePresetNameInput');
    const savePresetDescInput = document.getElementById('savePresetDescInput');
    const cancelSavePresetBtn = document.getElementById('cancelSavePresetBtn');
    const confirmSavePresetBtn = document.getElementById('confirmSavePresetBtn');

    let activeEffectCategory = 'all';
    let activeEffectId = null;

    // Update effect count badge
    if (effectCountBadge) {
        effectCountBadge.textContent = `${presetsManager.getEffectCount()} Effects`;
    }

    // Effects Tab Switching (Presets / Custom)
    effectsTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            effectsTabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const tab = btn.dataset.etab;
            effectsPresetsPanel.classList.toggle('active', tab === 'presets');
            effectsCustomPanel.classList.toggle('active', tab === 'custom');
            if (tab === 'custom') renderCustomEffects();
        });
    });

    // Build Category Chips
    function renderEffectsCategoryChips() {
        if (!effectsCategoryChips) return;
        effectsCategoryChips.innerHTML = '';

        // "All" chip
        const allChip = document.createElement('button');
        allChip.className = 'effects-cat-chip active';
        allChip.dataset.cat = 'all';
        allChip.textContent = 'All';
        allChip.addEventListener('click', () => {
            activeEffectCategory = 'all';
            renderEffectsList();
            effectsCategoryChips.querySelectorAll('.effects-cat-chip').forEach(c => {
                c.classList.toggle('active', c.dataset.cat === 'all');
            });
        });
        effectsCategoryChips.appendChild(allChip);

        EFFECT_CATEGORIES.forEach(cat => {
            if (cat.id === 'custom') return; // Custom handled separately
            const chip = document.createElement('button');
            chip.className = 'effects-cat-chip';
            chip.dataset.cat = cat.id;
            chip.textContent = cat.name;
            chip.addEventListener('click', () => {
                activeEffectCategory = cat.id;
                renderEffectsList();
                effectsCategoryChips.querySelectorAll('.effects-cat-chip').forEach(c => {
                    c.classList.toggle('active', c.dataset.cat === cat.id);
                });
            });
            effectsCategoryChips.appendChild(chip);
        });
    }
    renderEffectsCategoryChips();

    // Render Effects List
    function renderEffectsList() {
        if (!effectsList) return;
        effectsList.innerHTML = '';

        let effects;
        if (activeEffectCategory === 'all') {
            effects = DEFAULT_PRESETS;
        } else {
            effects = presetsManager.getPresetsByCategory(activeEffectCategory);
        }

        if (effects.length === 0) {
            effectsList.innerHTML = `<div style="padding:24px 8px; text-align:center; color:var(--text-muted); font-size:13px;">No effects in this category</div>`;
            return;
        }

        effects.forEach(preset => {
            const row = document.createElement('div');
            row.className = 'effect-row';
            if (activeEffectId === preset.id) row.classList.add('active');
            row.innerHTML = `
                <div class="effect-row-left">
                    <div class="effect-row-name">${preset.name}</div>
                    <div class="effect-row-desc">${preset.description || ''}</div>
                </div>
                ${preset.badge ? `<span class="effect-row-badge">${preset.badge}</span>` : ''}
                <span class="effect-row-arrow">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </span>
            `;
            row.addEventListener('click', () => {
                activeEffectId = preset.id;
                applyPreset(preset.id);

                // Also update car mode chips in now playing
                carModeChips.forEach(chip => chip.classList.remove('active'));

                // Re-render to show active state
                renderEffectsList();
            });
            effectsList.appendChild(row);
        });
    }
    renderEffectsList();

    // Render Custom Effects
    function renderCustomEffects() {
        if (!customEffectsList) return;
        customEffectsList.innerHTML = '';

        const customs = presetsManager.customPresets || [];
        if (customs.length === 0) {
            customEffectsList.innerHTML = `<div style="padding:24px 8px; text-align:center; color:var(--text-muted); font-size:13px;">No custom effects saved yet. Tune the DSP sliders to your liking, then save your settings here.</div>`;
            return;
        }

        customs.forEach(preset => {
            const row = document.createElement('div');
            row.className = 'effect-row';
            if (activeEffectId === preset.id) row.classList.add('active');
            row.innerHTML = `
                <div class="effect-row-left">
                    <div class="effect-row-name">${preset.name}</div>
                    <div class="effect-row-desc">${preset.description || 'Custom effect'}</div>
                </div>
                <button class="transport-icon-btn" title="Delete" style="color:var(--text-muted); padding:6px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            `;

            row.querySelector('.transport-icon-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                presetsManager.deleteCustomPreset(preset.id);
                renderCustomEffects();
                showToast(`Deleted "${preset.name}"`);
            });

            row.addEventListener('click', () => {
                activeEffectId = preset.id;
                applyPreset(preset.id);
                renderCustomEffects();
            });

            customEffectsList.appendChild(row);
        });
    }

    // Save Current as Preset
    if (saveCurrentAsPresetBtn) {
        saveCurrentAsPresetBtn.addEventListener('click', () => {
            savePresetNameInput.value = '';
            savePresetDescInput.value = '';
            savePresetModal.classList.add('open');
            savePresetNameInput.focus();
        });
    }

    if (cancelSavePresetBtn) {
        cancelSavePresetBtn.addEventListener('click', () => savePresetModal.classList.remove('open'));
    }

    if (confirmSavePresetBtn) {
        confirmSavePresetBtn.addEventListener('click', () => {
            const name = savePresetNameInput.value.trim();
            if (!name) return;

            const currentParams = engine.params;
            const preset = {
                name: name,
                description: savePresetDescInput.value.trim() || `Custom preset by ${name}`,
                badge: 'Custom',
                preampGain: currentParams.preampGain,
                subBoostGain: currentParams.subBoostGain,
                bassPunchGain: currentParams.bassPunchGain,
                midThrowGain: currentParams.midThrowGain,
                trebleBoost: currentParams.trebleBoost,
                loudnessMode: currentParams.loudnessMode,
                echoEnabled: currentParams.echoEnabled,
                echoTime: currentParams.echoTime,
                echoFeedback: currentParams.echoFeedback,
                echoMix: currentParams.echoMix,
                speed: currentParams.speed,
                pitchSemitones: currentParams.pitchSemitones,
                reverbEnabled: currentParams.reverbEnabled,
                reverbRoom: currentParams.reverbRoom,
                reverbMix: currentParams.reverbMix,
                spatial3D: currentParams.spatial8D ? '8d_cinema' : 'off',
                eqGains: [...currentParams.eqGains]
            };

            presetsManager.addCustomPreset(preset);
            savePresetModal.classList.remove('open');
            renderCustomEffects();
            showToast(`Saved effect "${name}"`);

            // Update count badge
            if (effectCountBadge) {
                effectCountBadge.textContent = `${presetsManager.getEffectCount()} Effects`;
            }
        });
    }

    // Modal close on backdrop
    if (savePresetModal) {
        savePresetModal.addEventListener('click', (e) => {
            if (e.target === savePresetModal) savePresetModal.classList.remove('open');
        });
    }

    // ----------------------------------------------------
    // 11. Song Options Bottom Action Sheet (3-Dots Menu)
    // ----------------------------------------------------
    const songOptionsModal = document.getElementById('songOptionsModal');
    const optTrackImg = document.getElementById('optTrackImg');
    const optTrackTitle = document.getElementById('optTrackTitle');
    const optTrackArtist = document.getElementById('optTrackArtist');
    const optAddQueueBtn = document.getElementById('optAddQueueBtn');
    const optAddPlaylistBtn = document.getElementById('optAddPlaylistBtn');
    const optLikeBtn = document.getElementById('optLikeBtn');
    const optLikeText = document.getElementById('optLikeText');
    const optOpenDspBtn = document.getElementById('optOpenDspBtn');
    const optCloseBtn = document.getElementById('optCloseBtn');
    let optionsTargetTrack = null;

    function openSongOptionsModal(track) {
        if (!track || !songOptionsModal) return;
        optionsTargetTrack = track;
        optTrackImg.src = track.thumbnail || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=120&auto=format&fit=crop&q=80';
        optTrackTitle.textContent = track.title || 'Unknown Title';
        optTrackArtist.textContent = track.artist || 'Unknown Artist';
        optLikeText.textContent = isTrackLiked(track.id) ? 'Remove from Liked Songs' : 'Add to Liked Songs';
        const optFollowText = document.getElementById('optFollowArtistText');
        if (optFollowText) {
            const followed = favArtists.some(a => (a.name || '').toLowerCase() === (track.artist || '').toLowerCase());
            optFollowText.textContent = followed ? `Following ${track.artist} ✓` : `Follow ${track.artist || 'Artist'}`;
        }
        if (optGoToAlbumBtn) {
            optGoToAlbumBtn.style.display = (track.album || track.albumId) ? 'flex' : 'none';
        }
        songOptionsModal.classList.add('open');
    }

    const optFollowArtistBtn = document.getElementById('optFollowArtistBtn');
    if (optFollowArtistBtn) {
        optFollowArtistBtn.addEventListener('click', () => {
            if (!optionsTargetTrack || !optionsTargetTrack.artist) return;
            const artistName = optionsTargetTrack.artist;
            const idx = favArtists.findIndex(a => (a.name || '').toLowerCase() === artistName.toLowerCase());
            if (idx >= 0) {
                favArtists.splice(idx, 1);
                showToast(`Unfollowed ${artistName}`);
            } else {
                favArtists.unshift({
                    name: artistName,
                    artist: artistName,
                    thumb: getThumbUrl(optionsTargetTrack.thumbnail || '/logo.png', 544),
                    id: optionsTargetTrack.artistId || '',
                    lastUsed: Date.now()
                });
                showToast(`Followed ${artistName}`);
            }
            setStorage('zonic_fav_artists_v1', favArtists);
            renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };
            songOptionsModal.classList.remove('open');
        });
    }

    if (npMoreOptionsBtn) {
        npMoreOptionsBtn.addEventListener('click', () => {
            if (currentTrack) {
                openSongOptionsModal(currentTrack);
            } else {
                showToast('Select a track first');
            }
        });
    }

    if (optAddQueueBtn) {
        optAddQueueBtn.addEventListener('click', () => {
            if (optionsTargetTrack) {
                queue.push(optionsTargetTrack);
                if (typeof renderQueue === 'function') renderQueue();
                showToast(`Added to Queue: ${optionsTargetTrack.title}`);
            }
            songOptionsModal.classList.remove('open');
        });
    }

    if (optAddPlaylistBtn) {
        optAddPlaylistBtn.addEventListener('click', () => {
            songOptionsModal.classList.remove('open');
            if (optionsTargetTrack) openAddToPlaylistModal(optionsTargetTrack);
        });
    }

    function downloadTrack(track) {
        if (!track || !track.id) {
            showToast('Select a track first');
            return;
        }
        showToast(`Preparing download: ${track.title}`, 2000);
        fetch(`/api/resolve/${track.id}`)
            .then(r => r.json())
            .then(info => {
                if (!info || !info.url) throw new Error('No URL');
                if (info.is_hls) {
                    showToast('HLS track cannot be saved directly as MP4', 2500);
                    return;
                }
                const cleanTitle = (track.title || 'track').replace(/[^a-zA-Z0-9._ -]+/g, '').trim() || 'track';
                const fileName = `${cleanTitle}.m4a`;
                const sep = info.url.includes('?') ? '&' : '?';
                const dlUrl = `${window.location.origin}${info.url}${sep}download=1&name=${encodeURIComponent(fileName)}`;
                if (window.AndroidMedia && typeof window.AndroidMedia.downloadOfflineTrack === 'function') {
                    const safeId = (track.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
                    pendingDownloads[safeId] = track;
                    window.AndroidMedia.downloadOfflineTrack(safeId, dlUrl, fileName);
                    if (typeof window.AndroidMedia.showDownloadAdIfReady === 'function') {
                        window.AndroidMedia.showDownloadAdIfReady();
                    }
                    showToast(`Downloading offline: ${track.title}`, 2500);
                } else {
                    if (!downloadedSongs.some(t => t.id === track.id)) {
                        downloadedSongs.unshift(track);
                        setStorage('zonic_downloaded_songs_v1', downloadedSongs);
                        renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };
                    }
                    const a = document.createElement('a');
                    a.href = dlUrl;
                    a.download = fileName;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    showToast(`Downloading: ${fileName}`, 2500);
                }
            })
            .catch(() => showToast('Download failed. Try again.', 2500));
    }

    const npDownloadBtn = document.getElementById('npDownloadBtn');
    if (npDownloadBtn) {
        npDownloadBtn.addEventListener('click', () => downloadTrack(currentTrack));
    }

    const optDownloadBtn = document.getElementById('optDownloadBtn');
    if (optDownloadBtn) {
        optDownloadBtn.addEventListener('click', () => {
            songOptionsModal.classList.remove('open');
            if (optionsTargetTrack) downloadTrack(optionsTargetTrack);
        });
    }

    if (optLikeBtn) {
        optLikeBtn.addEventListener('click', () => {
            if (optionsTargetTrack) toggleLike(optionsTargetTrack);
            songOptionsModal.classList.remove('open');
        });
    }

    // Spotify-Style Dedicated Artist & Album Pages
    const detailPageOverlay = document.getElementById('detailPageOverlay');
    const detailHeroHeader = document.getElementById('detailHeroHeader');
    const detailBackBtn = document.getElementById('detailBackBtn');
    const detailTypeBadge = document.getElementById('detailTypeBadge');
    const detailCoverImg = document.getElementById('detailCoverImg');
    const detailTitleText = document.getElementById('detailTitleText');
    const detailSubText = document.getElementById('detailSubText');
    const detailFavBtn = document.getElementById('detailFavBtn');
    const detailPlayBtn = document.getElementById('detailPlayBtn');
    const detailTracksList = document.getElementById('detailTracksList');
    let detailTracksCache = [];

    if (detailBackBtn && detailPageOverlay) {
        detailBackBtn.addEventListener('click', () => detailPageOverlay.classList.remove('open'));
    }

    async function downloadTracksBatch(tracksList, label) {
        const targets = (tracksList || []).filter(t => t && t.id && !downloadedSongs.some(d => d.id === t.id));
        if (targets.length === 0) {
            showToast(`${label} is already saved offline!`);
            return;
        }
        if (window.AndroidMedia && typeof window.AndroidMedia.showDownloadAdIfReady === 'function') {
            window.AndroidMedia.showDownloadAdIfReady();
        }
        let doneCount = 0;
        for (let i = 0; i < targets.length; i++) {
            const tr = targets[i];
            showToast(`Downloading ${i + 1}/${targets.length}: ${tr.title}`, 4000, true);
            try {
                const info = await resolveTrackFast(tr.id);
                if (info && info.url && !info.is_hls) {
                    const cleanTitle = (tr.title || 'track').replace(/[^a-zA-Z0-9._ -]+/g, '').trim() || 'track';
                    const fileName = `${cleanTitle}.m4a`;
                    const sep = info.url.includes('?') ? '&' : '?';
                    const dlUrl = `${window.location.origin}${info.url}${sep}download=1&name=${encodeURIComponent(fileName)}`;
                    if (window.AndroidMedia && typeof window.AndroidMedia.downloadOfflineTrack === 'function') {
                        const safeId = (tr.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
                        pendingDownloads[safeId] = tr;
                        window.AndroidMedia.downloadOfflineTrack(safeId, dlUrl, fileName);
                    }
                    doneCount++;
                }
            } catch (e) {}
        }
        showToast(`Queued ${doneCount} track${doneCount === 1 ? '' : 's'} for offline`, 2200);
    }

    function openPlaylistPage(pl) {
        if (!detailPageOverlay || !pl) return;
        const tracks = pl.tracks || [];
        const cover = tracks.length > 0 ? getThumbUrl(tracks[0].thumbnail || '/logo.png', 544) : '/logo.png';
        detailTypeBadge.textContent = 'PLAYLIST';
        detailCoverImg.onerror = () => { detailCoverImg.src = '/logo.png'; };
        detailCoverImg.src = cover;
        detailCoverImg.classList.remove('artist-round');
        detailTitleText.textContent = pl.name;
        detailSubText.textContent = `${tracks.length} track${tracks.length === 1 ? '' : 's'}`;
        applySongArtGradient(cover, detailHeroHeader, 70);

        detailFavBtn.style.display = 'none';
        const dlAllBtn = document.getElementById('detailDownloadAllBtn');
        if (dlAllBtn) {
            dlAllBtn.style.display = tracks.length > 0 ? '' : 'none';
            dlAllBtn.textContent = 'Download All';
            dlAllBtn.onclick = () => downloadTracksBatch(tracks, pl.name);
        }
        detailTracksCache = tracks;
        detailTracksList.innerHTML = '';
        if (tracks.length === 0) {
            detailTracksList.innerHTML = `<div style="padding:18px; color:var(--text-muted); font-size:13px;">This playlist is empty. Tap ••• on any song and choose "Add to Playlist".</div>`;
        } else {
            const hdr = document.createElement('div');
            hdr.className = 'detail-section-title';
            hdr.textContent = 'Tracks';
            detailTracksList.appendChild(hdr);
            tracks.forEach(tr => detailTracksList.appendChild(createSongRow(tr, pl.name, tracks, true)));
        }

        detailPlayBtn.onclick = () => {
            if (tracks.length > 0) {
                playbackMode = 'album';
                albumQueue = tracks;
                albumQueueIndex = 0;
                albumQueueName = pl.name;
                playTrack(tracks[0], pl.name);
                openFullscreenPlayer();
            } else {
                showToast(`Playlist "${pl.name}" is empty`);
            }
        };

        detailPageOverlay.classList.add('open');
    }

    function openDetailView(type, name, sub, thumb, apiUrl, favArr, storageKey, isRound, artistForAlbum, detailId = '') {
        if (!detailPageOverlay) return;
        detailFavBtn.style.display = '';
        const dlAllBtn = document.getElementById('detailDownloadAllBtn');
        if (dlAllBtn) {
            dlAllBtn.style.display = type === 'album' ? '' : 'none';
            dlAllBtn.textContent = 'Download All';
            dlAllBtn.onclick = () => downloadTracksBatch(detailTracksCache, name);
        }
        const hdThumb = (thumb || '/logo.png').replace(/=w\d+-h\d+/g, '=w544-h544');
        detailTypeBadge.textContent = type.toUpperCase();
        detailCoverImg.onerror = () => { detailCoverImg.src = '/logo.png'; };
        detailCoverImg.src = hdThumb;
        detailCoverImg.classList.toggle('artist-round', !!isRound);
        detailTitleText.textContent = name;
        detailSubText.textContent = sub;
        applySongArtGradient(hdThumb, detailHeroHeader, 70);

        const isFav = () => favArr.some(x => x.name.toLowerCase() === name.toLowerCase());
        const syncFavBtn = () => {
            const active = isFav();
            detailFavBtn.classList.toggle('active', active);
            detailFavBtn.textContent = type === 'artist' ? (active ? 'Following' : 'Follow') : (active ? 'Saved Album' : 'Save Album');
        };
        syncFavBtn();

        detailFavBtn.onclick = () => {
            const idx = favArr.findIndex(x => x.name.toLowerCase() === name.toLowerCase());
            if (idx >= 0) {
                favArr.splice(idx, 1);
                showToast(`Removed ${name} from favorites`);
            } else {
                favArr.unshift({ name, artist: artistForAlbum || sub, thumb: hdThumb, id: detailId || '' });
                showToast(`Added ${name} to favorites`);
            }
            setStorage(storageKey, favArr);
            syncFavBtn();
            renderLibrary();

    window.reloadZonicFromStorage = function() {
        likedSongs = getStorage('logan_liked_songs_v2', []);
        playlists = getStorage('logan_user_playlists_v2', []);
        favArtists = getStorage('zonic_fav_artists_v1', []);
        favAlbums = getStorage('zonic_fav_albums_v1', []);
        listenHistory = getStorage('zonic_listen_history_v1', []);
        renderLibrary();
        if (currentTrack) updateHeartIcons(isTrackLiked(currentTrack.id));
    };
        };

        detailTracksCache = [];
        detailTracksList.innerHTML = `<div style="padding:18px; color:var(--text-subdued); font-size:13px;">Loading ${type}...</div>`;
        detailPageOverlay.classList.add('open');

        const renderDetailData = (data) => {
            detailTracksList.innerHTML = '';
            const songs = type === 'artist' ? (data.songs || []) : (data.tracks || []);
            const coverUrl = data.thumbnail ? getThumbUrl(data.thumbnail, 544) : hdThumb;
            if (data.thumbnail) {
                detailCoverImg.src = coverUrl;
                applySongArtGradient(coverUrl, detailHeroHeader, 70);
            }
            if (type === 'album') {
                songs.forEach(tr => {
                    if (!tr.thumbnail) tr.thumbnail = coverUrl;
                });
            }
            detailTracksCache = songs;
            if (songs.length > 0) {
                const hdr = document.createElement('div');
                hdr.className = 'detail-section-title';
                hdr.textContent = type === 'artist' ? 'Popular Songs' : 'Tracklist';
                detailTracksList.appendChild(hdr);
                songs.forEach(tr => detailTracksList.appendChild(createSongRow(tr, name, songs, type === 'album')));
            } else {
                detailTracksList.innerHTML = `<div style="padding:18px; color:var(--text-muted); font-size:13px;">No tracks found.</div>`;
            }

            if (type === 'artist') {
                const renderShelf = (title, items) => {
                    if (!items || items.length === 0) return;
                    const h = document.createElement('div');
                    h.className = 'detail-section-title';
                    h.textContent = title;
                    detailTracksList.appendChild(h);
                    const row = document.createElement('div');
                    row.className = 'detail-carousel-row';
                    items.forEach(al => {
                        const card = document.createElement('div');
                        card.className = 'detail-album-card';
                        const alThumb = getThumbUrl(al.thumbnail || hdThumb, 240);
                        card.innerHTML = `<img src="${alThumb}" loading="lazy" decoding="async" onerror="this.src='/logo.png'" alt=""><div class="detail-album-card-title"></div><div class="detail-album-card-sub"></div>`;
                        card.querySelector('.detail-album-card-title').textContent = al.title;
                        card.querySelector('.detail-album-card-sub').textContent = al.subtitle || '';
                        card.addEventListener('click', () => openAlbumPage(al.title, name, getThumbUrl(al.thumbnail || hdThumb, 544), al.id));
                        row.appendChild(card);
                    });
                    detailTracksList.appendChild(row);
                };
                renderShelf('Albums', data.albums);
                renderShelf('Singles & EPs', data.singles);
            }
        };

        if (apiDetailCache.has(apiUrl)) {
            renderDetailData(apiDetailCache.get(apiUrl));
        } else {
            fetch(apiUrl)
                .then(r => r.json())
                .then(data => {
                    if (apiDetailCache.size >= 40) {
                        const oldestKey = apiDetailCache.keys().next().value;
                        apiDetailCache.delete(oldestKey);
                    }
                    apiDetailCache.set(apiUrl, data);
                    renderDetailData(data);
                })
                .catch(() => {
                    detailTracksList.innerHTML = `<div style="padding:18px; color:var(--text-muted); font-size:13px;">Could not load ${type}.</div>`;
                });
        }

        detailPlayBtn.onclick = () => {
            if (detailTracksCache.length > 0) {
                if (type === 'album') {
                    playbackMode = 'album';
                    albumQueue = detailTracksCache;
                    albumQueueIndex = 0;
                    albumQueueName = name;
                } else {
                    playbackMode = 'artist';
                    albumQueue = [];
                    albumQueueIndex = -1;
                    relatedQueue = detailTracksCache.slice(1);
                }
                playTrack(detailTracksCache[0], name);
                openFullscreenPlayer();
            }
        };
    }

    function openArtistPage(artistName, thumb, artistId = '') {
        if (!artistName) return;
        minimizeFullscreenPlayer();
        const url = `/api/artist?id=${encodeURIComponent(artistId || '')}&name=${encodeURIComponent(artistName)}`;
        openDetailView('artist', artistName, 'Artist', thumb, url, favArtists, 'zonic_fav_artists_v1', true, artistName, artistId);
    }

    function openAlbumPage(albumName, artistName, thumb, albumId = '') {
        if (!albumName) return;
        minimizeFullscreenPlayer();
        const url = `/api/album?id=${encodeURIComponent(albumId || '')}&name=${encodeURIComponent(albumName)}&artist=${encodeURIComponent(artistName || '')}`;
        openDetailView('album', albumName, artistName || 'Album', thumb, url, favAlbums, 'zonic_fav_albums_v1', false, artistName, albumId);
    }

    if (npArtistName) {
        npArtistName.style.cursor = 'pointer';
        npArtistName.addEventListener('click', () => {
            if (currentTrack && currentTrack.artist) {
                openArtistPage(currentTrack.artist, currentTrack.thumbnail, currentTrack.artistId);
            }
        });
    }

    const optGoToArtistBtn = document.getElementById('optGoToArtistBtn');
    if (optGoToArtistBtn) {
        optGoToArtistBtn.addEventListener('click', () => {
            songOptionsModal.classList.remove('open');
            if (optionsTargetTrack && optionsTargetTrack.artist) {
                openArtistPage(optionsTargetTrack.artist, optionsTargetTrack.thumbnail, optionsTargetTrack.artistId);
            }
        });
    }

    const optGoToAlbumBtn = document.getElementById('optGoToAlbumBtn');
    if (optGoToAlbumBtn) {
        optGoToAlbumBtn.addEventListener('click', () => {
            songOptionsModal.classList.remove('open');
            if (optionsTargetTrack) {
                const alb = optionsTargetTrack.album || optionsTargetTrack.title;
                openAlbumPage(alb, optionsTargetTrack.artist, optionsTargetTrack.thumbnail, optionsTargetTrack.albumId);
            }
        });
    }

    if (optOpenDspBtn) {
        optOpenDspBtn.addEventListener('click', () => {
            songOptionsModal.classList.remove('open');
            minimizeFullscreenPlayer();
            const dspNav = document.querySelector('.spotify-nav-item[data-target="dsp"]');
            if (dspNav) dspNav.click();
        });
    }

    if (optCloseBtn) {
        optCloseBtn.addEventListener('click', () => songOptionsModal.classList.remove('open'));
    }

    if (songOptionsModal) {
        songOptionsModal.addEventListener('click', (e) => {
            if (e.target === songOptionsModal) songOptionsModal.classList.remove('open');
        });
    }

    // ----------------------------------------------------
    // 12. Android Hardware Back Button Handler
    // ----------------------------------------------------
    window.handleAndroidBack = function() {
        const authModal = document.getElementById('authModal');
        if (authModal && authModal.classList.contains('open')) {
            if (window.ZonicEntitlements && window.ZonicEntitlements.isAuthenticated()) {
                authModal.classList.remove('open');
                return true;
            }
            return true;
        }
        if (songOptionsModal && songOptionsModal.classList.contains('open')) {
            songOptionsModal.classList.remove('open');
            return true;
        }
        if (addToPlaylistModal && addToPlaylistModal.classList.contains('open')) {
            addToPlaylistModal.classList.remove('open');
            return true;
        }
        if (newPlaylistModal && newPlaylistModal.classList.contains('open')) {
            newPlaylistModal.classList.remove('open');
            return true;
        }
        if (savePresetModal && savePresetModal.classList.contains('open')) {
            savePresetModal.classList.remove('open');
            return true;
        }
        if (lyricsDrawer && lyricsDrawer.classList.contains('open')) {
            lyricsDrawer.classList.remove('open');
            return true;
        }
        if (detailPageOverlay && detailPageOverlay.classList.contains('open')) {
            detailPageOverlay.classList.remove('open');
            return true;
        }
        if (nowPlayingFullscreen && !nowPlayingFullscreen.classList.contains('minimized')) {
            minimizeFullscreenPlayer();
            return true;
        }
        if (currentActiveTab === 'library') {
            if (likedSongsSection && likedSongsSection.style.display === 'block') {
                likedSongsSection.style.display = 'none';
                playlistsList.style.display = 'flex';
                return true;
            }
            if (downloadedSongsSection && downloadedSongsSection.style.display === 'block') {
                downloadedSongsSection.style.display = 'none';
                playlistsList.style.display = 'flex';
                return true;
            }
        }
        if (currentActiveTab === 'search' && searchResultsSection && searchResultsSection.style.display === 'block') {
            searchInput.value = '';
            searchClearBtn.style.display = 'none';
            searchResultsSection.style.display = 'none';
            searchResultsList.innerHTML = '';
            hideSuggestions();
            return true;
        }
        if (tabHistory.length > 0) {
            const prevTab = tabHistory.pop();
            switchToTab(prevTab, false);
            return true;
        }
        if (currentActiveTab !== 'search') {
            switchToTab('search', false);
            return true;
        }
        return false;
    };

    // Sleek In-Feed Sponsored Card (only rendered when Start.io Native Ad loads)
    window.onZonicNativeAd = function(ad) {
        const slot = document.getElementById('inFeedAdSlot');
        if (!slot || !ad || !ad.title) return;
        slot.innerHTML = `
            <div class="song-row-item" style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07); border-radius:10px; padding:8px 10px;">
                <div class="song-thumb-box" style="width:42px; height:42px;">
                    <img class="song-thumb-img" src="${ad.image || '/logo.png'}" alt="" style="border-radius:6px;">
                </div>
                <div class="song-meta-box">
                    <div style="display:flex; align-items:center; gap:6px;">
                        <span style="font-size:9px; font-weight:800; background:var(--spotify-green); color:#fff; padding:1px 5px; border-radius:4px;">AD</span>
                        <span class="song-name-text" style="font-size:13px;"></span>
                    </div>
                    <div class="song-sub-text" style="font-size:11px;"></div>
                </div>
                <button class="btn-pill-green" style="padding:5px 12px; font-size:11px; flex-shrink:0;"></button>
            </div>
        `;
        slot.querySelector('.song-name-text').textContent = ad.title;
        slot.querySelector('.song-sub-text').textContent = ad.desc || 'Sponsored';
        slot.querySelector('button').textContent = ad.cta || 'Open';
        slot.style.display = 'block';
        slot.onclick = () => {
            if (window.AndroidMedia && typeof window.AndroidMedia.clickNativeAd === 'function') {
                window.AndroidMedia.clickNativeAd();
            }
        };
    };
    if (window.AndroidMedia && typeof window.AndroidMedia.getCachedNativeAd === 'function') {
        try {
            const raw = window.AndroidMedia.getCachedNativeAd();
            if (raw) window.onZonicNativeAd(JSON.parse(raw));
        } catch (e) {}
    }

    // ----------------------------------------------------
    // 13. Background Media Notification & Lockscreen Controls
    // ----------------------------------------------------
    window.loganMediaAction = function(action) {
        if (action === 'playpause') {
            togglePlayPause();
        } else if (action === 'pause') {
            if (!audio.paused) togglePlayPause();
        } else if (action === 'next') {
            playNextTrack();
        } else if (action === 'prev') {
            playPrevTrack();
        } else if (typeof action === 'string' && action.startsWith('seek:')) {
            const ms = parseInt(action.slice(5), 10);
            if (!isNaN(ms)) {
                if (usingNativePlayer && window.AndroidMedia) {
                    nativePosSec = ms / 1000;
                    window.AndroidMedia.nativeSeek(ms);
                } else if (audio.duration) {
                    audio.currentTime = Math.max(0, Math.min(audio.duration, ms / 1000));
                    syncMediaNotification(!audio.paused);
                }
            }
        }
    };

    if ('mediaSession' in navigator) {
        try {
            navigator.mediaSession.setActionHandler('play', () => { if (audio.paused) togglePlayPause(); });
            navigator.mediaSession.setActionHandler('pause', () => { if (!audio.paused) togglePlayPause(); });
            navigator.mediaSession.setActionHandler('nexttrack', playNextTrack);
            navigator.mediaSession.setActionHandler('previoustrack', playPrevTrack);
        } catch (e) {}
    }

    // Restore last played track & timestamp on startup
    (function restoreLastPlayed() {
        const saved = getStorage('zonic_last_played_v1', null);
        if (!saved || !saved.track || !saved.track.id) return;
        const tr = saved.track;
        currentTrack = tr;
        pendingResumeSec = Math.max(0, Number(saved.positionSec) || 0);
        const dur = Number(saved.durationSec) || Number(tr.duration) || 0;
        const pct = dur > 0 ? Math.min(100, (pendingResumeSec / dur) * 100) : 0;

        npSongTitle.textContent = tr.title || 'Unknown Title';
        npArtistName.textContent = tr.artist || 'Unknown Artist';
        npPlayingFromText.textContent = 'LAST PLAYED';
        miniTitle.textContent = tr.title || 'Unknown Title';
        miniArtist.textContent = tr.artist || 'Unknown Artist';
        const thumbUrl = getThumbUrl(tr.thumbnail || '/logo.png', 544);
        if (npAlbumImg) {
            npAlbumImg.onerror = () => { npAlbumImg.src = '/logo.png'; };
            npAlbumImg.src = thumbUrl;
        }
        if (miniThumbImg) {
            miniThumbImg.onerror = () => { miniThumbImg.src = '/logo.png'; };
            miniThumbImg.src = getThumbUrl(tr.thumbnail || '/logo.png', 160);
        }
        const npBgBlur = document.getElementById('npBgBlur');
        const npBgGradient = document.getElementById('npBgGradient');
        if (npBgBlur) npBgBlur.style.backgroundImage = `url("${thumbUrl}")`;
        if (npBgGradient) applySongArtGradient(thumbUrl, npBgGradient, 56);
        npProgressFill.style.width = `${pct}%`;
        miniProgressFill.style.width = `${pct}%`;
        npCurrentTime.textContent = formatTime(pendingResumeSec);
        npTotalDuration.textContent = formatTime(dur);
        updateHeartIcons(isTrackLiked(tr.id));
        updatePlayPauseIcons(false);
    })();

});
