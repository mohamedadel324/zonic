package com.zonic.caraudio;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class LoganAudioService extends Service {
    public static final String CHANNEL_ID = "logan_playback_channel";
    public static final int NOTIF_ID = 1001;

    public static final String ACTION_UPDATE = "com.zonic.caraudio.UPDATE";
    public static final String ACTION_PLAY_PAUSE = "com.zonic.caraudio.PLAY_PAUSE";
    public static final String ACTION_NEXT = "com.zonic.caraudio.NEXT";
    public static final String ACTION_PREV = "com.zonic.caraudio.PREV";
    public static final String ACTION_STOP = "com.zonic.caraudio.STOP";
    public static final String ACTION_NATIVE_PLAY = "com.zonic.caraudio.NATIVE_PLAY";
    public static final String ACTION_NATIVE_PAUSE = "com.zonic.caraudio.NATIVE_PAUSE";
    public static final String ACTION_NATIVE_RESUME = "com.zonic.caraudio.NATIVE_RESUME";
    public static final String ACTION_NATIVE_SEEK = "com.zonic.caraudio.NATIVE_SEEK";
    public static final String ACTION_NATIVE_STOP = "com.zonic.caraudio.NATIVE_STOP";

    private PowerManager.WakeLock wakeLock;
    private WifiManager.WifiLock wifiLock;
    private AudioManager audioManager;
    private MediaSession mediaSession;
    private MediaPlayer nativePlayer;
    private boolean nativePrepared = false;
    private final Handler uiHandler = new Handler(Looper.getMainLooper());
    private final Runnable progressTick = new Runnable() {
        @Override
        public void run() {
            if (nativePlayer != null && nativePrepared && nativePlayer.isPlaying()) {
                positionMs = nativePlayer.getCurrentPosition();
                durationMs = nativePlayer.getDuration();
                MainActivity.dispatchNativeEvent("progress", positionMs, durationMs);
                uiHandler.postDelayed(this, 150);
            }
        }
    };

    private String currentTitle = "ZONIC";
    private String currentArtist = "Carrozzeria & Pioneer DSP";
    private String currentThumbUrl = "";
    private Bitmap currentBitmap = null;
    private boolean isPlaying = false;
    private long positionMs = 0;
    private long durationMs = 0;

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();

        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "LoganDSP::AudioWakeLock");
            wakeLock.setReferenceCounted(false);
            wakeLock.acquire();
        }

        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (wm != null) {
            wifiLock = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "LoganDSP::WifiLock");
            wifiLock.setReferenceCounted(false);
            wifiLock.acquire();
        }

        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (audioManager != null) {
            audioManager.requestAudioFocus(focusChange -> {}, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
        }

        if (Build.VERSION.SDK_INT >= 21) {
            mediaSession = new MediaSession(this, "MohamedLoganSession");
            mediaSession.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
            mediaSession.setCallback(new MediaSession.Callback() {
                @Override
                public void onPlay() { MainActivity.dispatchMediaAction("playpause"); }
                @Override
                public void onPause() { MainActivity.dispatchMediaAction("playpause"); }
                @Override
                public void onSkipToNext() { MainActivity.dispatchMediaAction("next"); }
                @Override
                public void onSkipToPrevious() { MainActivity.dispatchMediaAction("prev"); }
                @Override
                public void onSeekTo(long pos) { MainActivity.dispatchMediaAction("seek:" + pos); }
                @Override
                public void onStop() { MainActivity.dispatchMediaAction("pause"); }
            });
            mediaSession.setActive(true);
        }

        startWithNotification();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && intent.getAction() != null) {
            String action = intent.getAction();
            if (ACTION_UPDATE.equals(action)) {
                String t = intent.getStringExtra("title");
                String a = intent.getStringExtra("artist");
                String th = intent.getStringExtra("thumb");
                boolean oldPlaying = isPlaying;
                String oldTitle = currentTitle;
                String oldArtist = currentArtist;
                if (t != null && !t.isEmpty()) currentTitle = t;
                if (a != null && !a.isEmpty()) currentArtist = a;
                isPlaying = intent.getBooleanExtra("playing", false);
                long p = intent.getLongExtra("posMs", -1L);
                long d = intent.getLongExtra("durMs", -1L);
                if (p >= 0) positionMs = p;
                if (d > 0) durationMs = d;

                boolean thumbChanged = (th != null && !th.isEmpty() && !th.equals(currentThumbUrl));
                boolean infoChanged = !currentTitle.equals(oldTitle) || !currentArtist.equals(oldArtist) || (isPlaying != oldPlaying);
                if (thumbChanged) {
                    currentThumbUrl = th;
                    fetchArtworkAsync(th);
                }
                updateMediaSessionState();
                if (infoChanged || thumbChanged) {
                    startWithNotification();
                }
            } else if (ACTION_PLAY_PAUSE.equals(action)) {
                MainActivity.dispatchMediaAction("playpause");
            } else if (ACTION_NEXT.equals(action)) {
                MainActivity.dispatchMediaAction("next");
            } else if (ACTION_PREV.equals(action)) {
                MainActivity.dispatchMediaAction("prev");
            } else if (ACTION_STOP.equals(action)) {
                MainActivity.dispatchMediaAction("pause");
                stopNativePlayer();
                stopForeground(true);
                stopSelf();
            } else if (ACTION_NATIVE_PLAY.equals(action)) {
                String url = intent.getStringExtra("url");
                long startMs = intent.getLongExtra("startMs", 0L);
                if (url != null && !url.isEmpty()) startNativePlayer(url, startMs);
            } else if (ACTION_NATIVE_PAUSE.equals(action)) {
                if (nativePlayer != null && nativePrepared && nativePlayer.isPlaying()) {
                    nativePlayer.pause();
                    isPlaying = false;
                    positionMs = nativePlayer.getCurrentPosition();
                    uiHandler.removeCallbacks(progressTick);
                    updateMediaSessionState();
                    startWithNotification();
                    MainActivity.dispatchNativeEvent("paused", positionMs, durationMs);
                }
            } else if (ACTION_NATIVE_RESUME.equals(action)) {
                if (nativePlayer != null && nativePrepared && !nativePlayer.isPlaying()) {
                    nativePlayer.start();
                    isPlaying = true;
                    updateMediaSessionState();
                    startWithNotification();
                    uiHandler.removeCallbacks(progressTick);
                    uiHandler.post(progressTick);
                    MainActivity.dispatchNativeEvent("playing", nativePlayer.getCurrentPosition(), durationMs);
                }
            } else if (ACTION_NATIVE_SEEK.equals(action)) {
                long posMs = intent.getLongExtra("posMs", 0L);
                if (nativePlayer != null && nativePrepared) {
                    nativePlayer.seekTo((int) posMs);
                    positionMs = posMs;
                    updateMediaSessionState();
                }
            } else if (ACTION_NATIVE_STOP.equals(action)) {
                stopNativePlayer();
            }
        }
        return START_STICKY;
    }

    private void startNativePlayer(final String url, final long startMs) {
        stopNativePlayer();
        try {
            nativePlayer = new MediaPlayer();
            nativePlayer.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
            if (Build.VERSION.SDK_INT >= 21) {
                nativePlayer.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build());
            } else {
                nativePlayer.setAudioStreamType(AudioManager.STREAM_MUSIC);
            }
            nativePlayer.setDataSource(url);
            nativePlayer.setOnPreparedListener(mp -> {
                nativePrepared = true;
                if (startMs > 0) mp.seekTo((int) startMs);
                mp.start();
                isPlaying = true;
                positionMs = mp.getCurrentPosition();
                durationMs = mp.getDuration();
                updateMediaSessionState();
                startWithNotification();
                uiHandler.removeCallbacks(progressTick);
                uiHandler.post(progressTick);
                MainActivity.dispatchNativeEvent("playing", positionMs, durationMs);
            });
            nativePlayer.setOnCompletionListener(mp -> {
                isPlaying = false;
                uiHandler.removeCallbacks(progressTick);
                MainActivity.dispatchNativeEvent("ended", 0, durationMs);
            });
            nativePlayer.setOnErrorListener((mp, what, extra) -> {
                nativePrepared = false;
                uiHandler.removeCallbacks(progressTick);
                MainActivity.dispatchNativeEvent("error", 0, 0);
                return true;
            });
            nativePlayer.prepareAsync();
        } catch (Exception e) {
            MainActivity.dispatchNativeEvent("error", 0, 0);
        }
    }

    private void stopNativePlayer() {
        uiHandler.removeCallbacks(progressTick);
        nativePrepared = false;
        if (nativePlayer != null) {
            try { if (nativePlayer.isPlaying()) nativePlayer.stop(); } catch (Exception ignored) {}
            try { nativePlayer.reset(); } catch (Exception ignored) {}
            try { nativePlayer.release(); } catch (Exception ignored) {}
            nativePlayer = null;
        }
    }

    private void fetchArtworkAsync(final String urlStr) {
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) new URL(urlStr).openConnection();
                conn.setConnectTimeout(5000);
                conn.setReadTimeout(6000);
                conn.setRequestProperty("User-Agent", "Mozilla/5.0");
                try (InputStream is = conn.getInputStream()) {
                    Bitmap bmp = BitmapFactory.decodeStream(is);
                    if (bmp != null && urlStr.equals(currentThumbUrl)) {
                        currentBitmap = bmp;
                        updateMediaSessionState();
                        startWithNotification();
                    }
                }
            } catch (Exception ignored) {
            } finally {
                if (conn != null) conn.disconnect();
            }
        }).start();
    }

    private void updateMediaSessionState() {
        if (Build.VERSION.SDK_INT >= 21 && mediaSession != null) {
            try {
                MediaMetadata.Builder mb = new MediaMetadata.Builder()
                    .putString(MediaMetadata.METADATA_KEY_TITLE, currentTitle)
                    .putString(MediaMetadata.METADATA_KEY_ARTIST, currentArtist)
                    .putString(MediaMetadata.METADATA_KEY_ALBUM, "ZONIC DSP");
                if (durationMs > 0) {
                    mb.putLong(MediaMetadata.METADATA_KEY_DURATION, durationMs);
                }
                if (currentBitmap != null) {
                    mb.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, currentBitmap);
                    mb.putBitmap(MediaMetadata.METADATA_KEY_ART, currentBitmap);
                }
                mediaSession.setMetadata(mb.build());

                long actions = PlaybackState.ACTION_PLAY_PAUSE
                    | PlaybackState.ACTION_PLAY
                    | PlaybackState.ACTION_PAUSE
                    | PlaybackState.ACTION_SKIP_TO_NEXT
                    | PlaybackState.ACTION_SKIP_TO_PREVIOUS
                    | PlaybackState.ACTION_SEEK_TO;
                PlaybackState state = new PlaybackState.Builder()
                    .setActions(actions)
                    .setState(isPlaying ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED,
                        positionMs, isPlaying ? 1.0f : 0.0f)
                    .build();
                mediaSession.setPlaybackState(state);
            } catch (Exception ignored) {}
        }
    }

    private void startWithNotification() {
        Notification notif = buildNotification();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, notif);
        }
    }

    private Notification buildNotification() {
        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int piFlags = Build.VERSION.SDK_INT >= 23
            ? PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            : PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent contentIntent = PendingIntent.getActivity(this, 0, openIntent, piFlags);

        PendingIntent prevPi = serviceActionPi(ACTION_PREV, 1, piFlags);
        PendingIntent playPausePi = serviceActionPi(ACTION_PLAY_PAUSE, 2, piFlags);
        PendingIntent nextPi = serviceActionPi(ACTION_NEXT, 3, piFlags);

        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(this, CHANNEL_ID)
            : new Notification.Builder(this);

        builder.setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(currentTitle)
            .setContentText(currentArtist)
            .setSubText("ZONIC")
            .setContentIntent(contentIntent)
            .setOngoing(isPlaying)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .addAction(android.R.drawable.ic_media_previous, "Previous", prevPi)
            .addAction(isPlaying ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                       isPlaying ? "Pause" : "Play", playPausePi)
            .addAction(android.R.drawable.ic_media_next, "Next", nextPi);

        if (currentBitmap != null) {
            builder.setLargeIcon(currentBitmap);
        }

        if (Build.VERSION.SDK_INT >= 21) {
            builder.setColor(0xFFEF3338);
            builder.setVisibility(Notification.VISIBILITY_PUBLIC);
            Notification.MediaStyle style = new Notification.MediaStyle();
            if (mediaSession != null) {
                style.setMediaSession(mediaSession.getSessionToken());
            }
            style.setShowActionsInCompactView(0, 1, 2);
            builder.setStyle(style);
        }

        return builder.build();
    }

    private PendingIntent serviceActionPi(String action, int reqCode, int flags) {
        Intent i = new Intent(this, LoganAudioService.class);
        i.setAction(action);
        return PendingIntent.getService(this, reqCode, i, flags);
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID, "ZONIC Playback", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("Background car audio playback controls");
            ch.setShowBadge(false);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    @Override
    public void onDestroy() {
        stopNativePlayer();
        if (Build.VERSION.SDK_INT >= 21 && mediaSession != null) {
            try { mediaSession.setActive(false); mediaSession.release(); } catch (Exception ignored) {}
        }
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        if (wifiLock != null && wifiLock.isHeld()) wifiLock.release();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
