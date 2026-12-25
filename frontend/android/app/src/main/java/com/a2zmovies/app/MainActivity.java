package com.a2zmovies.app;

import android.content.pm.ActivityInfo;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private boolean movie;
    private MovieTaps movieTaps;

    // Activity sees physical touches even when a cross-origin frame owns the DOM.
    // Observe the gesture without intercepting the provider's touch stream.
    @Override public boolean dispatchTouchEvent(android.view.MotionEvent event) {
        if (movie && movieTaps != null) {
            long time = event.getEventTime();
            float x = event.getX(), y = event.getY();
            switch (event.getActionMasked()) {
                case android.view.MotionEvent.ACTION_DOWN:
                    movieTaps.down(time, x, y);
                    break;
                case android.view.MotionEvent.ACTION_MOVE:
                    movieTaps.move(x, y);
                    break;
                case android.view.MotionEvent.ACTION_UP:
                    if (movieTaps.up(time, x, y)) {
                        bridge.getWebView().evaluateJavascript(
                            "window.dispatchEvent(new Event('movieDoubleTap'))", null);
                    }
                    break;
                default:
                    movieTaps.reset();
            }
        }
        return super.dispatchTouchEvent(event);
    }
    private boolean landscape;
    AppUpdates updates;
    private final OnBackPressedCallback movieBack = new OnBackPressedCallback(false) {
        @Override public void handleOnBackPressed() {
            bridge.getWebView().evaluateJavascript(
                "window.dispatchEvent(new Event('movieBack'))", null);
        }
    };

    @Override public void onCreate(Bundle state) {
        registerPlugin(MovieAppPlugin.class);
        updates = new AppUpdates(this);
        super.onCreate(state);
        getOnBackPressedDispatcher().addCallback(this, movieBack);
        if (bridge == null || bridge.getWebView() == null) return;
        android.view.ViewConfiguration config = android.view.ViewConfiguration.get(this);
        movieTaps = new MovieTaps(config.getScaledTouchSlop(), config.getScaledDoubleTapSlop(),
                android.view.ViewConfiguration.getDoubleTapTimeout());
        android.webkit.WebView web = bridge.getWebView();
        // Keep Capacitor's local resource server, but never forward frame links to external apps.
        bridge.setWebViewClient(new com.getcapacitor.BridgeWebViewClient(bridge) {
            @Override public boolean shouldOverrideUrlLoading(android.webkit.WebView view,
                    android.webkit.WebResourceRequest request) {
                return !NavigationPolicy.allows(request.getUrl().toString(), request.isForMainFrame());
            }
            @Override public android.webkit.WebResourceResponse shouldInterceptRequest(
                    android.webkit.WebView view, android.webkit.WebResourceRequest request) {
                if (request.isForMainFrame() && !NavigationPolicy.allows(request.getUrl().toString(), true)) {
                    return new android.webkit.WebResourceResponse("text/plain", "UTF-8", 403,
                        "Blocked", java.util.Collections.emptyMap(), new java.io.ByteArrayInputStream(new byte[0]));
                }
                return super.shouldInterceptRequest(view, request);
            }
        });
        android.webkit.WebSettings settings = web.getSettings();
        settings.setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        // Reject new-window requests instead of navigating the current WebView.
        settings.setSupportMultipleWindows(true);
        web.setWebChromeClient(new com.getcapacitor.BridgeWebChromeClient(bridge) {
            @Override public boolean onCreateWindow(android.webkit.WebView view, boolean dialog,
                    boolean gesture, android.os.Message result) { return false; }
            @Override public boolean onShowFileChooser(android.webkit.WebView view,
                    android.webkit.ValueCallback<android.net.Uri[]> result, FileChooserParams params) {
                result.onReceiveValue(null);
                return true;
            }
        });
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        if (android.os.Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(true);
        web.setDownloadListener((url, agent, disposition, mime, length) -> {
            android.widget.Toast.makeText(this, "Downloads from embedded pages are blocked", android.widget.Toast.LENGTH_SHORT).show();
        });
    }
    void playerMode(boolean rotate, boolean isMovie) {
        if (movieTaps != null) movieTaps.reset();
        movie = rotate && isMovie;
        movieBack.setEnabled(movie);
        landscape = rotate;
        setRequestedOrientation(rotate ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                                      : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        if (rotate) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        applyBars();
    }
    private void applyBars() {
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(),getWindow().getDecorView());
        if (landscape) {
            bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            bars.hide(WindowInsetsCompat.Type.systemBars());
        } else bars.show(WindowInsetsCompat.Type.systemBars());
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (!focused && movieTaps != null) movieTaps.reset();
        if (focused && landscape) applyBars();
    }
    boolean watching() {return landscape;}
    @Override public void onResume() {
        super.onResume();
        updates.resume();
    }
    @Override public void onDestroy(){
        updates.close();
        super.onDestroy();
    }
}
