// ===================================================
// ZONIC Supabase Auth & Zero-Lag Background Sync
// ===================================================
(function () {
    const SUPABASE_URL = 'https://bfauqejchierczahlbqp.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_sVIUX3EJqPVMwCV6YwREqw_OTydrweG';
    const SESSION_KEY = 'zonic_sb_session_v1';
    const MINUTES_KEY = 'zonic_artist_minutes_v1';

    let session = null;
    try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) {}

    let artistMinutesMap = {};
    try { artistMinutesMap = JSON.parse(localStorage.getItem(MINUTES_KEY) || '{}') || {}; } catch (e) {}

    let syncTimer = null;
    let activeTrack = null;
    let unsavedSec = 0;
    let entitlements = { authenticated: false, version_ok: false, tuning_allowed: false, is_pro: false, message: 'Audio Tuning is disabled for this version.' };

    function getNativeVersionCode() {
        if (window.AndroidMedia && typeof window.AndroidMedia.getAppVersionCode === 'function') {
            try { return Number(window.AndroidMedia.getAppVersionCode()) || 4; } catch (e) {}
        }
        return 4;
    }

    async function fetchEntitlements() {
        if (!session || !session.access_token) {
            entitlements = { authenticated: false, version_ok: false, tuning_allowed: false, is_pro: false, message: 'Sign in required.' };
            if (typeof window.applyZonicTuningLock === 'function') window.applyZonicTuningLock();
            const updModal = document.getElementById('updateRequiredModal');
            if (updModal) updModal.classList.remove('open');
            return entitlements;
        }
        await refreshIfNeeded();
        try {
            const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_zonic_entitlements`, {
                method: 'POST',
                headers: authHeaders(),
                body: JSON.stringify({ client_version: getNativeVersionCode() })
            });
            if (r.ok) {
                const data = await r.json();
                if (data && typeof data === 'object') {
                    entitlements = data;
                }
            }
        } catch (e) {}
        if (typeof window.applyZonicTuningLock === 'function') window.applyZonicTuningLock();
        const updModal = document.getElementById('updateRequiredModal');
        const updMsg = document.getElementById('updateRequiredMsg');
        if (updModal) {
            const blocked = !!(entitlements.authenticated && entitlements.version_ok === false);
            updModal.classList.toggle('open', blocked);
            if (blocked && updMsg) {
                const ver = getNativeVersionCode();
                const reqVer = entitlements.min_version || (ver + 1);
                updMsg.textContent = `${entitlements.message || 'This version of ZONIC has expired.'} (Installed: v${ver}, Required: v${reqVer}+)`;
            }
        }
        return entitlements;
    }

    function getRedirectUri() {
        if (window.AndroidMedia && typeof window.AndroidMedia.openExternalAuth === 'function') {
            return 'com.zonic.caraudio://login-callback';
        }
        return window.location.origin + '/';
    }

    function saveSession(newSess) {
        session = newSess;
        try {
            if (newSess) localStorage.setItem(SESSION_KEY, JSON.stringify(newSess));
            else localStorage.removeItem(SESSION_KEY);
        } catch (e) {}
        updateAccountUi();
    }

    function authHeaders(extra = {}) {
        const h = {
            'apikey': SUPABASE_KEY,
            'Content-Type': 'application/json',
            ...extra
        };
        if (session && session.access_token) {
            h['Authorization'] = `Bearer ${session.access_token}`;
        }
        return h;
    }

    async function refreshIfNeeded() {
        if (!session || !session.refresh_token) return false;
        const exp = session.expires_at ? session.expires_at * 1000 : 0;
        if (exp && Date.now() < exp - 60000) return true;
        try {
            const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
                method: 'POST',
                headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: session.refresh_token })
            });
            if (!r.ok) return false;
            const d = await r.json();
            if (d && d.access_token) {
                d.expires_at = Math.floor(Date.now() / 1000) + (d.expires_in || 3600);
                saveSession(d);
                return true;
            }
        } catch (e) {}
        return false;
    }

    async function signInWithEmail(email, password) {
        const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
            method: 'POST',
            headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const d = await r.json();
        if (!r.ok || !d.access_token) throw new Error(d.error_description || d.msg || 'Sign in failed');
        d.expires_at = Math.floor(Date.now() / 1000) + (d.expires_in || 3600);
        saveSession(d);
        await onSignedIn();
        return d;
    }

    async function signUpWithEmail(email, password, displayName) {
        const r = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
            method: 'POST',
            headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, data: { full_name: displayName || email.split('@')[0] } })
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error_description || d.msg || 'Sign up failed');
        if (d.access_token) {
            d.expires_at = Math.floor(Date.now() / 1000) + (d.expires_in || 3600);
            saveSession(d);
            await onSignedIn();
        }
        return d;
    }

    function signInWithGoogle() {
        const redirectTo = encodeURIComponent(getRedirectUri());
        const url = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
        if (window.AndroidMedia && typeof window.AndroidMedia.openExternalAuth === 'function') {
            window.AndroidMedia.openExternalAuth(url);
        } else {
            window.location.href = url;
        }
    }

    async function handleAuthCallbackUrl(urlStr) {
        if (!urlStr) return;
        const hashIdx = urlStr.indexOf('#');
        const qIdx = urlStr.indexOf('?');
        const raw = hashIdx >= 0 ? urlStr.slice(hashIdx + 1) : (qIdx >= 0 ? urlStr.slice(qIdx + 1) : '');
        if (!raw) return;
        const params = new URLSearchParams(raw);
        const access_token = params.get('access_token');
        const refresh_token = params.get('refresh_token');
        const expires_in = parseInt(params.get('expires_in') || '3600', 10);
        if (access_token) {
            let user = null;
            try {
                const ur = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
                    headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${access_token}` }
                });
                if (ur.ok) user = await ur.json();
            } catch (e) {}
            saveSession({
                access_token,
                refresh_token,
                expires_in,
                expires_at: Math.floor(Date.now() / 1000) + expires_in,
                user
            });
            if (hashIdx >= 0 && window.location.hash.includes('access_token')) {
                history.replaceState(null, '', window.location.pathname);
            }
            await onSignedIn();
            const authModal = document.getElementById('authModal');
            if (authModal) authModal.classList.remove('open');
        }
    }

    async function signOut() {
        if (session && session.access_token) {
            fetch(`${SUPABASE_URL}/auth/v1/logout`, {
                method: 'POST',
                headers: authHeaders()
            }).catch(() => {});
        }
        saveSession(null);
    }

    async function onSignedIn() {
        if (!session || !session.user || !session.user.id) return;
        const u = session.user;
        const meta = u.user_metadata || {};
        // Upsert profile asynchronously
        fetch(`${SUPABASE_URL}/rest/v1/user_profiles?on_conflict=id`, {
            method: 'POST',
            headers: authHeaders({ 'Prefer': 'resolution=merge-duplicates' }),
            body: JSON.stringify({
                id: u.id,
                email: u.email || '',
                display_name: meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : 'ZONIC User'),
                avatar_url: meta.avatar_url || ''
            })
        }).catch(() => {});

        // Pull server-authoritative version & tuning entitlements
        await fetchEntitlements();

        // Pull cloud library state & merge without blocking UI
        try {
            const r = await fetch(`${SUPABASE_URL}/rest/v1/user_library_state?user_id=eq.${u.id}&select=*`, {
                headers: authHeaders()
            });
            if (r.ok) {
                const rows = await r.json();
                if (Array.isArray(rows) && rows.length > 0) {
                    const cloud = rows[0];
                    const mergeArr = (localKey, cloudArr, idKey = 'id') => {
                        let local = [];
                        try { local = JSON.parse(localStorage.getItem(localKey) || '[]') || []; } catch (e) {}
                        const seen = new Set(local.map(x => x[idKey] || x.name));
                        const merged = [...local];
                        (cloudArr || []).forEach(c => {
                            const k = c[idKey] || c.name;
                            if (k && !seen.has(k)) { seen.add(k); merged.push(c); }
                        });
                        localStorage.setItem(localKey, JSON.stringify(merged));
                    };
                    mergeArr('logan_liked_songs_v2', cloud.liked_songs, 'id');
                    mergeArr('logan_user_playlists_v2', cloud.playlists, 'id');
                    mergeArr('zonic_fav_artists_v1', cloud.fav_artists, 'name');
                    mergeArr('zonic_fav_albums_v1', cloud.fav_albums, 'name');
                    mergeArr('zonic_listen_history_v1', cloud.listen_history, 'id');
                    if (typeof window.reloadZonicFromStorage === 'function') {
                        window.reloadZonicFromStorage();
                    }
                }
            }
            // Pull artist listening minutes
            const sr = await fetch(`${SUPABASE_URL}/rest/v1/artist_listening_stats?user_id=eq.${u.id}&order=minutes_listened.desc&limit=15`, {
                headers: authHeaders()
            });
            if (sr.ok) {
                const stats = await sr.json();
                if (Array.isArray(stats)) {
                    stats.forEach(s => {
                        const prev = artistMinutesMap[s.artist_name] || 0;
                        artistMinutesMap[s.artist_name] = Math.max(prev, Number(s.minutes_listened) || 0);
                    });
                    localStorage.setItem(MINUTES_KEY, JSON.stringify(artistMinutesMap));
                    renderArtistStats();
                }
            }
        } catch (e) {}
        scheduleLibrarySync();
    }

    function scheduleLibrarySync() {
        if (!session || !session.user || !session.user.id) return;
        clearTimeout(syncTimer);
        syncTimer = setTimeout(flushLibrarySync, 2500);
    }

    async function flushLibrarySync() {
        if (!session || !session.user || !session.user.id) return;
        await refreshIfNeeded();
        const readJson = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };
        const payload = {
            user_id: session.user.id,
            liked_songs: readJson('logan_liked_songs_v2', []),
            playlists: readJson('logan_user_playlists_v2', []),
            fav_artists: readJson('zonic_fav_artists_v1', []),
            fav_albums: readJson('zonic_fav_albums_v1', []),
            listen_history: readJson('zonic_listen_history_v1', []),
            last_played: readJson('zonic_last_played_v1', null),
            updated_at: new Date().toISOString()
        };
        fetch(`${SUPABASE_URL}/rest/v1/user_library_state?on_conflict=user_id`, {
            method: 'POST',
            keepalive: true,
            headers: authHeaders({ 'Prefer': 'resolution=merge-duplicates' }),
            body: JSON.stringify(payload)
        }).catch(() => {});
    }

    function recordListeningSeconds(track, deltaSec) {
        if (!track || !track.artist || deltaSec <= 0) return;
        const mainArtist = track.artist.split(/[,&•]|feat\.?|ft\.?/i)[0].trim() || track.artist;
        const addMin = deltaSec / 60;
        artistMinutesMap[mainArtist] = Number(((artistMinutesMap[mainArtist] || 0) + addMin).toFixed(4));
        try { localStorage.setItem(MINUTES_KEY, JSON.stringify(artistMinutesMap)); } catch (e) {}

        if (activeTrack && activeTrack.id !== track.id) {
            flushListeningBatch();
        }
        activeTrack = track;
        unsavedSec += deltaSec;
        if (unsavedSec >= 10) {
            flushListeningBatch();
        }
    }

    async function flushListeningBatch() {
        if (!activeTrack || unsavedSec < 2) return;
        const track = activeTrack;
        const sec = Math.max(1, Math.round(unsavedSec));
        unsavedSec = 0;
        if (!session || !session.user || !session.user.id) return;
        await refreshIfNeeded();
        const mainArtist = track.artist.split(/[,&•]|feat\.?|ft\.?/i)[0].trim() || track.artist;
        const totalMin = Number((artistMinutesMap[mainArtist] || (sec / 60)).toFixed(2));

        fetch(`${SUPABASE_URL}/rest/v1/artist_listening_stats?on_conflict=user_id,artist_name`, {
            method: 'POST',
            keepalive: true,
            headers: authHeaders({ 'Prefer': 'resolution=merge-duplicates' }),
            body: JSON.stringify({
                user_id: session.user.id,
                artist_name: mainArtist,
                minutes_listened: totalMin,
                play_count: 1,
                last_listened_at: new Date().toISOString()
            })
        }).catch(() => {});

        fetch(`${SUPABASE_URL}/rest/v1/listening_logs`, {
            method: 'POST',
            keepalive: true,
            headers: authHeaders(),
            body: JSON.stringify({
                user_id: session.user.id,
                track_id: track.id,
                title: track.title || '',
                artist: mainArtist,
                album: track.album || '',
                thumbnail: track.thumbnail || '',
                seconds_listened: sec
            })
        }).catch(() => {});
    }

    function renderArtistStats() {
        const box = document.getElementById('authArtistStatsList');
        if (!box) return;
        const entries = Object.entries(artistMinutesMap).sort((a, b) => b[1] - a[1]).slice(0, 6);
        if (entries.length === 0) {
            box.innerHTML = `<div style="font-size:12px; color:var(--text-muted);">Play any track to start tracking minutes per artist.</div>`;
            return;
        }
        box.innerHTML = entries.map(([name, mins]) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 10px; border-radius:10px; background:rgba(255,255,255,0.05); font-size:12.5px;">
                <span style="font-weight:700; color:var(--text-base); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${name}</span>
                <span style="font-weight:800; color:var(--spotify-green); flex-shrink:0; margin-left:8px;">${mins.toFixed(1)} min</span>
            </div>
        `).join('');
    }

    function updateAccountUi() {
        const btn = document.getElementById('openAuthBtn');
        const loggedOut = document.getElementById('authSignedOutView');
        const loggedIn = document.getElementById('authSignedInView');
        const emailEl = document.getElementById('authUserEmail');
        const nameEl = document.getElementById('authUserName');
        const authModal = document.getElementById('authModal');
        const closeAuthBtn = document.getElementById('closeAuthModalBtn');

        if (session && session.user) {
            const meta = session.user.user_metadata || {};
            const label = meta.full_name || meta.name || (session.user.email ? session.user.email.split('@')[0] : 'Account');
            if (btn) btn.textContent = label.slice(0, 12);
            if (loggedOut) loggedOut.style.display = 'none';
            if (loggedIn) loggedIn.style.display = 'flex';
            if (nameEl) nameEl.textContent = label;
            if (emailEl) emailEl.textContent = session.user.email || '';
            if (closeAuthBtn) closeAuthBtn.style.display = '';
            renderArtistStats();
        } else {
            if (btn) btn.textContent = 'Sign In';
            if (loggedOut) loggedOut.style.display = 'flex';
            if (loggedIn) loggedIn.style.display = 'none';
            if (closeAuthBtn) closeAuthBtn.style.display = 'none';
            if (authModal) authModal.classList.add('open');
            entitlements = { authenticated: false, version_ok: false, tuning_allowed: false, is_pro: false, message: 'Sign in required.' };
            if (typeof window.applyZonicTuningLock === 'function') window.applyZonicTuningLock();
            const updModal = document.getElementById('updateRequiredModal');
            if (updModal) updModal.classList.remove('open');
        }
    }

    window.onZonicAuthCallback = handleAuthCallbackUrl;
    window.ZonicEntitlements = {
        isAuthenticated: () => !!(session && session.access_token),
        isTuningAllowed: () => !!(session && session.access_token && entitlements.version_ok && entitlements.tuning_allowed),
        getMessage: () => entitlements.message || 'Audio Tuning is disabled for this version.',
        refresh: fetchEntitlements
    };
    window.ZonicSync = {
        scheduleLibrarySync,
        flushLibrarySync,
        recordListeningSeconds,
        flushListeningBatch
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (window.location.hash && window.location.hash.includes('access_token')) {
            handleAuthCallbackUrl(window.location.href);
        }
        updateAccountUi();
        if (session && session.access_token) {
            refreshIfNeeded().then(ok => { if (ok) onSignedIn(); });
        }

        const authModal = document.getElementById('authModal');
        const openAuthBtn = document.getElementById('openAuthBtn');
        const closeAuthBtn = document.getElementById('closeAuthModalBtn');
        const emailInput = document.getElementById('authEmailInput');
        const passInput = document.getElementById('authPasswordInput');
        const statusEl = document.getElementById('authErrorText');
        const signInBtn = document.getElementById('authSignInBtn');
        const signUpBtn = document.getElementById('authSignUpBtn');
        const googleBtn = document.getElementById('authGoogleBtn');
        const signOutBtn = document.getElementById('authSignOutBtn');
        const syncNowBtn = document.getElementById('authSyncNowBtn');

        if (openAuthBtn && authModal) {
            openAuthBtn.addEventListener('click', () => {
                renderArtistStats();
                if (statusEl) statusEl.textContent = '';
                authModal.classList.add('open');
            });
        }
        if (closeAuthBtn && authModal) {
            closeAuthBtn.addEventListener('click', () => {
                if (session && session.access_token) authModal.classList.remove('open');
            });
        }
        if (authModal) {
            authModal.addEventListener('click', (e) => {
                if (e.target === authModal && session && session.access_token) authModal.classList.remove('open');
            });
        }
        if (signInBtn) {
            signInBtn.addEventListener('click', async () => {
                if (statusEl) statusEl.textContent = 'Signing in...';
                try {
                    await signInWithEmail(emailInput.value.trim(), passInput.value);
                    authModal.classList.remove('open');
                } catch (err) {
                    if (statusEl) statusEl.textContent = err.message || 'Sign in failed';
                }
            });
        }
        if (signUpBtn) {
            signUpBtn.addEventListener('click', async () => {
                if (statusEl) statusEl.textContent = 'Creating account...';
                try {
                    const res = await signUpWithEmail(emailInput.value.trim(), passInput.value);
                    if (res.access_token) authModal.classList.remove('open');
                    else if (statusEl) statusEl.textContent = 'Check your email to confirm your account!';
                } catch (err) {
                    if (statusEl) statusEl.textContent = err.message || 'Sign up failed';
                }
            });
        }
        if (googleBtn) googleBtn.addEventListener('click', signInWithGoogle);
        if (signOutBtn) {
            signOutBtn.addEventListener('click', async () => {
                await signOut();
                authModal.classList.remove('open');
            });
        }
        if (syncNowBtn) {
            syncNowBtn.addEventListener('click', async () => {
                syncNowBtn.disabled = true;
                syncNowBtn.textContent = 'Syncing...';
                try {
                    await flushListeningBatch();
                    await flushLibrarySync();
                    await fetchEntitlements();
                    syncNowBtn.textContent = 'Synced ✓';
                    setTimeout(() => {
                        syncNowBtn.textContent = 'Sync Now';
                        syncNowBtn.disabled = false;
                        if (authModal) authModal.classList.remove('open');
                        if (typeof window.showZonicToast === 'function') {
                            window.showZonicToast('Library & stats synced ✓', 1800);
                        }
                    }, 450);
                } catch (e) {
                    syncNowBtn.textContent = 'Sync Now';
                    syncNowBtn.disabled = false;
                }
            });
        }
    });
})();
