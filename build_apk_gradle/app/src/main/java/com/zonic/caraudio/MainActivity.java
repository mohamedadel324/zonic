package com.zonic.caraudio;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdLoader;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.nativead.NativeAd;
import com.google.android.gms.ads.nativead.NativeAdView;

public class MainActivity extends Activity {
    private static final String ADMOB_NATIVE_UNIT_ID = "ca-app-pub-7204694319507709/9400493540";

    private static MainActivity instance;
    private WebView webView;
    private View splashOverlay;
    private LoganLocalServer localServer;
    private FrameLayout bannerContainer;
    private NativeAd activeNativeAd;
    private String lastAdDebugStatus = "init_pending";

    public static void dispatchMediaAction(final String action) {
        final MainActivity act = instance;
        if (act != null && act.webView != null) {
            act.runOnUiThread(() -> {
                String js = "window.loganMediaAction && window.loganMediaAction('" + action + "');";
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    act.webView.evaluateJavascript(js, null);
                } else {
                    act.webView.loadUrl("javascript:" + js);
                }
            });
        }
    }

    public static void dispatchNativeEvent(final String type, final long posMs, final long durMs) {
        final MainActivity act = instance;
        if (act != null && act.webView != null) {
            act.runOnUiThread(() -> {
                String js = "window.onZonicNativeEvent && window.onZonicNativeEvent('" + type + "'," + posMs + "," + durMs + ");";
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    act.webView.evaluateJavascript(js, null);
                } else {
                    act.webView.loadUrl("javascript:" + js);
                }
            });
        }
    }

    public class AndroidMediaBridge {
        @JavascriptInterface
        public void updateState(final String title, final String artist, final boolean playing, final String thumb, final long posMs, final long durMs) {
            Intent i = new Intent(MainActivity.this, LoganAudioService.class);
            i.setAction(LoganAudioService.ACTION_UPDATE);
            i.putExtra("title", title);
            i.putExtra("artist", artist);
            i.putExtra("playing", playing);
            if (thumb != null) i.putExtra("thumb", thumb);
            i.putExtra("posMs", posMs);
            i.putExtra("durMs", durMs);
            startAudioService(i);
        }

        @JavascriptInterface
        public void updateState(final String title, final String artist, final boolean playing, final String thumb) {
            updateState(title, artist, playing, thumb, -1L, -1L);
        }

        @JavascriptInterface
        public void updateState(final String title, final String artist, final boolean playing) {
            updateState(title, artist, playing, "", -1L, -1L);
        }

        @JavascriptInterface
        public void downloadOfflineTrack(final String trackId, final String urlStr, final String fileName) {
            new Thread(() -> {
                java.io.File dir = new java.io.File(getFilesDir(), "offline_tracks");
                if (!dir.exists()) dir.mkdirs();
                String safeId = (trackId != null ? trackId : "").replaceAll("[^a-zA-Z0-9_-]", "");
                java.io.File partFile = new java.io.File(dir, safeId + ".part");
                java.io.File finalFile = new java.io.File(dir, safeId + ".m4a");
                java.net.HttpURLConnection conn = null;
                boolean ok = false;
                try {
                    conn = (java.net.HttpURLConnection) new java.net.URL(urlStr).openConnection();
                    conn.setConnectTimeout(10000);
                    conn.setReadTimeout(30000);
                    int code = conn.getResponseCode();
                    if (code == 200 || code == 206) {
                        try (java.io.InputStream is = new java.io.BufferedInputStream(conn.getInputStream(), 32768);
                             java.io.FileOutputStream fos = new java.io.FileOutputStream(partFile)) {
                            byte[] buf = new byte[32768];
                            int n;
                            while ((n = is.read(buf)) != -1) {
                                fos.write(buf, 0, n);
                            }
                            fos.flush();
                        }
                        if (partFile.exists() && partFile.length() > 1024) {
                            if (finalFile.exists()) finalFile.delete();
                            ok = partFile.renameTo(finalFile);
                        }
                    }
                } catch (Exception ignored) {
                    if (partFile.exists()) partFile.delete();
                } finally {
                    if (conn != null) conn.disconnect();
                }
                final boolean success = ok;
                runOnUiThread(() -> {
                    if (webView != null) {
                        String js = "window.onZonicOfflineDownloaded && window.onZonicOfflineDownloaded('" + safeId + "', " + success + ");";
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                            webView.evaluateJavascript(js, null);
                        } else {
                            webView.loadUrl("javascript:" + js);
                        }
                    }
                });
            }).start();
        }

        @JavascriptInterface
        public void downloadTrack(final String urlStr, final String fileName) {
            downloadOfflineTrack(fileName, urlStr, fileName);
        }

        @JavascriptInterface
        public void nativePlay(final String urlStr, final long startMs) {
            Intent i = new Intent(MainActivity.this, LoganAudioService.class);
            i.setAction(LoganAudioService.ACTION_NATIVE_PLAY);
            i.putExtra("url", urlStr);
            i.putExtra("startMs", startMs);
            startAudioService(i);
        }

        @JavascriptInterface
        public void nativePause() {
            Intent i = new Intent(MainActivity.this, LoganAudioService.class);
            i.setAction(LoganAudioService.ACTION_NATIVE_PAUSE);
            startAudioService(i);
        }

        @JavascriptInterface
        public void nativeResume() {
            Intent i = new Intent(MainActivity.this, LoganAudioService.class);
            i.setAction(LoganAudioService.ACTION_NATIVE_RESUME);
            startAudioService(i);
        }

        @JavascriptInterface
        public void nativeSeek(final long posMs) {
            Intent i = new Intent(MainActivity.this, LoganAudioService.class);
            i.setAction(LoganAudioService.ACTION_NATIVE_SEEK);
            i.putExtra("posMs", posMs);
            startAudioService(i);
        }

        @JavascriptInterface
        public void nativeStop() {
            Intent i = new Intent(MainActivity.this, LoganAudioService.class);
            i.setAction(LoganAudioService.ACTION_NATIVE_STOP);
            startAudioService(i);
        }

        @JavascriptInterface
        public String getCachedNativeAd() {
            return "";
        }

        @JavascriptInterface
        public void clickNativeAd() {
        }

        @JavascriptInterface
        public String getAdStatus() {
            return lastAdDebugStatus != null ? lastAdDebugStatus : "";
        }

        @JavascriptInterface
        public void showDownloadAdIfReady() {
            runOnUiThread(() -> loadAdMobNative());
        }

        @JavascriptInterface
        public void showRewardedAdIfReady() {
            runOnUiThread(() -> loadAdMobNative());
        }

        @JavascriptInterface
        public int getAppVersionCode() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
            } catch (Exception e) {
                return 4;
            }
        }

        @JavascriptInterface
        public void openExternalAuth(final String urlStr) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse(urlStr));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception ignored) {}
            });
        }
    }

    private void startAudioService(Intent i) {
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                startForegroundService(i);
            } else {
                startService(i);
            }
        } catch (Exception ignored) {}
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        instance = this;
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
            getWindow().setStatusBarColor(0xFF000000);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP_MR1) {
                getWindow().setNavigationBarColor(0xFF000000);
            }
        }

        // Request notification permission on Android 13+ (API 33+) for lockscreen controls
        if (Build.VERSION.SDK_INT >= 33) {
            try {
                if (checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 101);
                }
            } catch (Exception ignored) {}
        }

        // Google AdMob SDK initialization
        try {
            MobileAds.initialize(this, initializationStatus -> {
                lastAdDebugStatus = "admob_initialized";
                runOnUiThread(this::loadAdMobNative);
            });
        } catch (Exception e) {
            lastAdDebugStatus = "init_exc:" + e.getMessage();
        }

        // Start embedded standalone server + background media foreground service
        localServer = new LoganLocalServer(getAssets(), getFilesDir());
        localServer.start();
        startAudioService(new Intent(this, LoganAudioService.class));

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(0xFF141519);

        FrameLayout webStage = new FrameLayout(this);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.JELLY_BEAN_MR1) {
            settings.setMediaPlaybackRequiresUserGesture(false);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        }
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                webView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
            } catch (Exception ignored) {}
        }

        webView.addJavascriptInterface(new AndroidMediaBridge(), "AndroidMedia");
        webView.setBackgroundColor(0xFF121212);
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            private int retryCount = 0;

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (request != null && request.getUrl() != null) {
                    view.loadUrl(request.getUrl().toString());
                    return true;
                }
                return false;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                view.loadUrl(url);
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (splashOverlay != null && splashOverlay.getVisibility() == View.VISIBLE) {
                    splashOverlay.animate().alpha(0f).setDuration(260).withEndAction(() -> {
                        if (splashOverlay != null) splashOverlay.setVisibility(View.GONE);
                    }).start();
                }
            }

            @Override
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                if (failingUrl != null && failingUrl.contains("127.0.0.1") && retryCount < 6) {
                    retryCount++;
                    view.postDelayed(() -> view.loadUrl("http://127.0.0.1:" + LoganLocalServer.PORT + "/"), 250);
                }
            }
        });

        webStage.addView(webView, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));

        LinearLayout splash = new LinearLayout(this);
        splash.setOrientation(LinearLayout.VERTICAL);
        splash.setGravity(Gravity.CENTER);
        splash.setBackgroundColor(0xFF141519);
        ImageView splashLogo = new ImageView(this);
        splashLogo.setImageResource(R.mipmap.ic_launcher);
        int logoSz = Math.round(96 * getResources().getDisplayMetrics().density);
        splash.addView(splashLogo, new LinearLayout.LayoutParams(logoSz, logoSz));
        TextView splashTitle = new TextView(this);
        splashTitle.setText("ZONIC");
        splashTitle.setTextColor(0xFFF9F8F6);
        splashTitle.setTextSize(22f);
        splashTitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT
        );
        titleLp.topMargin = Math.round(14 * getResources().getDisplayMetrics().density);
        splash.addView(splashTitle, titleLp);
        splashOverlay = splash;
        webStage.addView(splashOverlay, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));
        splashOverlay.postDelayed(() -> {
            if (splashOverlay != null && splashOverlay.getVisibility() == View.VISIBLE) {
                splashOverlay.setVisibility(View.GONE);
            }
        }, 2500);

        root.addView(webStage, new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            0,
            1.0f
        ));

        bannerContainer = new FrameLayout(this);
        bannerContainer.setBackgroundColor(0xFF121316);
        // Keep 1px height until banner loads so Android still measures it, then expand to 50dp
        root.addView(bannerContainer, new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            1
        ));

        setContentView(root);
        handleAuthIntent(getIntent());
        webView.loadUrl("http://127.0.0.1:" + LoganLocalServer.PORT + "/");
    }

    private void loadAdMobNative() {
        try {
            if (bannerContainer == null) return;
            AdLoader adLoader = new AdLoader.Builder(this, ADMOB_NATIVE_UNIT_ID)
                .forNativeAd(nativeAd -> {
                    if (isDestroyed() || isFinishing()) {
                        nativeAd.destroy();
                        return;
                    }
                    if (activeNativeAd != null) {
                        activeNativeAd.destroy();
                    }
                    activeNativeAd = nativeAd;
                    lastAdDebugStatus = "admob_native_loaded";
                    runOnUiThread(() -> renderAdMobNativeBanner(nativeAd));
                })
                .withAdListener(new AdListener() {
                    @Override
                    public void onAdFailedToLoad(LoadAdError adError) {
                        lastAdDebugStatus = "admob_fail:" + (adError != null ? adError.getCode() + ":" + adError.getMessage() : "unknown");
                        if (webView != null) {
                            webView.postDelayed(() -> loadAdMobNative(), 20000);
                        }
                    }
                })
                .build();
            adLoader.loadAd(new AdRequest.Builder().build());
        } catch (Exception e) {
            lastAdDebugStatus = "admob_exc:" + e.getMessage();
        }
    }

    private void renderAdMobNativeBanner(NativeAd nativeAd) {
        try {
            if (bannerContainer == null) return;
            float d = getResources().getDisplayMetrics().density;
            int padH = Math.round(10 * d);
            int padV = Math.round(6 * d);
            int iconSz = Math.round(42 * d);

            NativeAdView adView = new NativeAdView(this);
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setBackgroundColor(0xFF1A1B1F);
            row.setPadding(padH, padV, padH, padV);

            ImageView iconView = new ImageView(this);
            LinearLayout.LayoutParams iconLp = new LinearLayout.LayoutParams(iconSz, iconSz);
            iconLp.rightMargin = Math.round(10 * d);
            if (nativeAd.getIcon() != null && nativeAd.getIcon().getDrawable() != null) {
                iconView.setImageDrawable(nativeAd.getIcon().getDrawable());
            } else {
                iconView.setVisibility(View.GONE);
            }
            adView.setIconView(iconView);
            row.addView(iconView, iconLp);

            LinearLayout textCol = new LinearLayout(this);
            textCol.setOrientation(LinearLayout.VERTICAL);
            LinearLayout.LayoutParams textLp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1.0f);

            TextView badge = new TextView(this);
            badge.setText("AD");
            badge.setTextSize(9f);
            badge.setTextColor(0xFFE8434A);

            TextView headline = new TextView(this);
            headline.setText(nativeAd.getHeadline() != null ? nativeAd.getHeadline() : "");
            headline.setTextSize(13f);
            headline.setTextColor(0xFFF9F8F6);
            headline.setSingleLine(true);
            adView.setHeadlineView(headline);

            TextView body = new TextView(this);
            body.setText(nativeAd.getBody() != null ? nativeAd.getBody() : "");
            body.setTextSize(11f);
            body.setTextColor(0xFFB4B7C0);
            body.setSingleLine(true);
            adView.setBodyView(body);

            textCol.addView(badge);
            textCol.addView(headline);
            if (nativeAd.getBody() != null) textCol.addView(body);
            row.addView(textCol, textLp);

            Button cta = new Button(this);
            cta.setText(nativeAd.getCallToAction() != null ? nativeAd.getCallToAction() : "Open");
            cta.setTextSize(11f);
            cta.setTextColor(0xFFF9F8F6);
            cta.setBackgroundColor(0xFFE8434A);
            cta.setPadding(Math.round(12 * d), 0, Math.round(12 * d), 0);
            adView.setCallToActionView(cta);
            LinearLayout.LayoutParams ctaLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT, Math.round(34 * d)
            );
            ctaLp.leftMargin = Math.round(8 * d);
            row.addView(cta, ctaLp);

            adView.addView(row, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT
            ));
            adView.setNativeAd(nativeAd);

            bannerContainer.removeAllViews();
            bannerContainer.addView(adView);
            bannerContainer.setLayoutParams(new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ));
            bannerContainer.setVisibility(View.VISIBLE);
        } catch (Exception ignored) {}
    }

    private String pendingAuthCallbackUrl = null;

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleAuthIntent(intent);
    }

    private void handleAuthIntent(Intent intent) {
        if (intent == null || intent.getData() == null) return;
        String url = intent.getData().toString();
        if (!url.startsWith("com.zonic.caraudio://")) return;
        pendingAuthCallbackUrl = url;
        if (webView != null) {
            String safe = url.replace("\\", "\\\\").replace("'", "\\'");
            String js = "window.onZonicAuthCallback && window.onZonicAuthCallback('" + safe + "');";
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    webView.evaluateJavascript(js, null);
                } else {
                    webView.loadUrl("javascript:" + js);
                }
            });
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
            webView.resumeTimers();
            if (pendingAuthCallbackUrl != null) {
                String safe = pendingAuthCallbackUrl.replace("\\", "\\\\").replace("'", "\\'");
                pendingAuthCallbackUrl = null;
                webView.postDelayed(() -> {
                    String js = "window.onZonicAuthCallback && window.onZonicAuthCallback('" + safe + "');";
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                        webView.evaluateJavascript(js, null);
                    }
                }, 300);
            }
        }
    }

    @Override
    protected void onPause() {
        // IMPORTANT: Do NOT pause WebView or timers so music + DSP keep playing in background!
        super.onPause();
        if (webView != null) {
            webView.resumeTimers();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (webView != null) {
            webView.resumeTimers();
        }
    }

    @Override
    protected void onDestroy() {
        if (instance == this) instance = null;
        if (localServer != null) localServer.stop();
        try { stopService(new Intent(this, LoganAudioService.class)); } catch (Exception ignored) {}
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                webView.evaluateJavascript("(function(){ return window.handleAndroidBack ? window.handleAndroidBack() : false; })()", value -> {
                    if (!"true".equals(value)) {
                        if (webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            moveTaskToBack(true);
                        }
                    }
                });
                return;
            }
            if (webView.canGoBack()) {
                webView.goBack();
                return;
            }
        }
        moveTaskToBack(true);
    }
}
