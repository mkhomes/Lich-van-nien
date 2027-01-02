package com.mkxd.lichvannien;

import android.app.Activity;
import android.app.UiModeManager;
import android.app.WallpaperManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

public class MainActivity extends Activity {

    private static final int BG_COLOR = Color.parseColor("#E8EEF5");
    private FrameLayout rootLayout;
    private WebView webView;
    private long lastBackPressMs = 0L;
    private boolean isFullscreenMode = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BG_COLOR);
        root.setFitsSystemWindows(true);
        this.rootLayout = root;

        try {
            webView = new WebView(this);
            webView.setBackgroundColor(BG_COLOR);
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            webView.setVerticalScrollBarEnabled(false);
            webView.setHorizontalScrollBarEnabled(false);

            WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setAllowFileAccess(true);
            settings.setAllowContentAccess(true);
            settings.setUseWideViewPort(true);
            settings.setLoadWithOverviewMode(true);
            settings.setSupportZoom(false);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);
            settings.setTextZoom(100);
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);

            webView.addJavascriptInterface(new AndroidBridge(this), "AndroidBridge");
            webView.setWebChromeClient(new WebChromeClient());
            webView.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri uri = request != null ? request.getUrl() : null;
                    if (uri != null) {
                        String scheme = uri.getScheme();
                        if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) {
                            try {
                                Intent intent = new Intent(Intent.ACTION_VIEW, uri);
                                startActivity(intent);
                            } catch (Exception ignored) {
                            }
                            return true;
                        }
                    }
                    return false;
                }
            });

            root.addView(
                webView,
                new FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
                )
            );
        } catch (Throwable t) {
            TextView err = new TextView(this);
            err.setTextColor(Color.parseColor("#1C2430"));
            err.setPadding(48, 96, 48, 48);
            err.setText("Không thể khởi tạo WebView trên thiết bị này:\n" + t.getMessage());
            root.addView(err);
        }

        setContentView(root);

        // Configure system bars safely AFTER setContentView
        try {
            configureSystemBars(root);
        } catch (Throwable ignored) {
        }

        if (webView != null) {
            if (isTelevisionDevice()) {
                webView.setFocusable(true);
                webView.setFocusableInTouchMode(true);
                webView.requestFocus();
            }
            if (savedInstanceState != null) {
                webView.restoreState(savedInstanceState);
            } else {
                webView.loadUrl("file:///android_asset/index.html");
            }
        }

        if (Build.VERSION.SDK_INT >= 33) {
            try {
                Api33Helper.registerBack(this, new Runnable() {
                    @Override
                    public void run() {
                        handleBackNavigation();
                    }
                });
            } catch (Throwable ignored) {
            }
        }
    }

    @SuppressWarnings("deprecation")
    private void configureSystemBars(View root) {
        Window window = getWindow();
        if (window == null) return;
        window.setStatusBarColor(BG_COLOR);
        window.setNavigationBarColor(BG_COLOR);
        if (Build.VERSION.SDK_INT >= 30) {
            Api30Helper.setupLightBarsAndInsets(window, root, this);
        } else {
            int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) {
                flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            }
            View decor = window.getDecorView();
            if (decor != null) {
                decor.setSystemUiVisibility(flags);
            }
        }
    }

    @SuppressWarnings("deprecation")
    void applyFullscreenMode(final boolean enabled, final boolean keepScreenOn) {
        runOnUiThread(() -> {
            try {
                this.isFullscreenMode = enabled;
                Window window = getWindow();
                if (window == null) return;

                if (enabled && keepScreenOn) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }

                // Draw seamlessly into camera punch-hole / notch area (zero black bar!)
                if (Build.VERSION.SDK_INT >= 28) {
                    Api28Helper.setDisplayCutoutMode(window, enabled);
                }

                window.setStatusBarColor(enabled ? Color.parseColor("#B5171F") : BG_COLOR);
                window.setNavigationBarColor(enabled ? Color.parseColor("#FDF5E8") : BG_COLOR);

                if (rootLayout != null) {
                    rootLayout.setFitsSystemWindows(!enabled);
                    if (enabled) {
                        rootLayout.setPadding(0, 0, 0, 0);
                    } else {
                        rootLayout.requestApplyInsets();
                    }
                }

                // Sync top cutout height to CSS variable so Khánh red fills notch while text sits cleanly below camera
                int topCutoutDp = 0;
                if (enabled && Build.VERSION.SDK_INT >= 28) {
                    topCutoutDp = Api28Helper.getTopCutoutDp(window, getResources().getDisplayMetrics().density);
                }
                if (webView != null) {
                    webView.evaluateJavascript(
                        "document.documentElement.style.setProperty('--android-cutout-top','" + topCutoutDp + "px');",
                        null
                    );
                }

                if (Build.VERSION.SDK_INT >= 30) {
                    Api30Helper.setImmersive(window, enabled);
                } else {
                    View decor = window.getDecorView();
                    if (decor != null) {
                        if (enabled) {
                            decor.setSystemUiVisibility(
                                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                                    | View.SYSTEM_UI_FLAG_FULLSCREEN
                                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            );
                        } else {
                            int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                            if (Build.VERSION.SDK_INT >= 26) {
                                flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                            }
                            decor.setSystemUiVisibility(flags);
                        }
                    }
                }
            } catch (Throwable ignored) {
            }
        });
    }

    private void handleBackNavigation() {
        if (webView == null) {
            finish();
            return;
        }
        webView.evaluateJavascript(
            "(function(){ return window.__handleAndroidBack ? window.__handleAndroidBack() : false; })()",
            value -> {
                if ("true".equals(value)) {
                    return;
                }
                long now = System.currentTimeMillis();
                if (now - lastBackPressMs < 2000L) {
                    finish();
                } else {
                    lastBackPressMs = now;
                    Toast.makeText(
                        MainActivity.this,
                        "Nhấn quay lại lần nữa để thoát",
                        Toast.LENGTH_SHORT
                    ).show();
                }
            }
        );
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBackNavigation();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private static final class Api28Helper {
        static void setDisplayCutoutMode(Window window, boolean fullscreen) {
            WindowManager.LayoutParams lp = window.getAttributes();
            if (lp != null) {
                lp.layoutInDisplayCutoutMode = fullscreen
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
                window.setAttributes(lp);
            }
        }

        static int getTopCutoutDp(Window window, float density) {
            try {
                View decor = window.getDecorView();
                if (decor == null) return 0;
                WindowInsets wi = decor.getRootWindowInsets();
                if (wi == null || wi.getDisplayCutout() == null) return 0;
                int topPx = wi.getDisplayCutout().getSafeInsetTop();
                if (topPx <= 0 || density <= 0f) return 0;
                return Math.min(48, Math.round(topPx / density));
            } catch (Throwable ignored) {
                return 0;
            }
        }
    }

    private static final class Api30Helper {
        static void setupLightBarsAndInsets(Window window, View root, final MainActivity activity) {
            WindowInsetsController ctrl = window.getInsetsController();
            if (ctrl != null) {
                ctrl.setSystemBarsAppearance(
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
                );
            }
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                if (activity.isFullscreenMode) {
                    v.setPadding(0, 0, 0, 0);
                    return insets;
                }
                Insets sys = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                );
                v.setPadding(sys.left, sys.top, sys.right, sys.bottom);
                return insets;
            });
        }

        static void setImmersive(Window window, boolean enabled) {
            window.setDecorFitsSystemWindows(!enabled);
            WindowInsetsController ctrl = window.getInsetsController();
            if (ctrl == null) return;
            if (enabled) {
                ctrl.setSystemBarsBehavior(
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                );
                ctrl.hide(WindowInsets.Type.systemBars());
            } else {
                ctrl.show(WindowInsets.Type.systemBars());
                ctrl.setSystemBarsAppearance(
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
                );
            }
        }
    }

    private static final class Api33Helper {
        static void registerBack(Activity activity, final Runnable onBack) {
            activity.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                new OnBackInvokedCallback() {
                    @Override
                    public void onBackInvoked() {
                        onBack.run();
                    }
                }
            );
        }
    }

    boolean isTelevisionDevice() {
        try {
            UiModeManager uiModeManager = (UiModeManager) getSystemService(Context.UI_MODE_SERVICE);
            if (uiModeManager != null && uiModeManager.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION) {
                return true;
            }
            return getPackageManager().hasSystemFeature("android.software.leanback");
        } catch (Throwable ignored) {
            return false;
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        if (event != null && event.getAction() == KeyEvent.ACTION_DOWN && webView != null) {
            String jsKey = null;
            switch (event.getKeyCode()) {
                case KeyEvent.KEYCODE_CHANNEL_UP:
                    jsKey = "ChannelUp";
                    break;
                case KeyEvent.KEYCODE_CHANNEL_DOWN:
                    jsKey = "ChannelDown";
                    break;
                case KeyEvent.KEYCODE_MEDIA_NEXT:
                    jsKey = "MediaTrackNext";
                    break;
                case KeyEvent.KEYCODE_MEDIA_PREVIOUS:
                    jsKey = "MediaTrackPrevious";
                    break;
                case KeyEvent.KEYCODE_MENU:
                    jsKey = "ContextMenu";
                    break;
                default:
                    break;
            }
            if (jsKey != null) {
                final String dispatchJs = "document.dispatchEvent(new KeyboardEvent('keydown',{key:'" + jsKey + "',bubbles:true,cancelable:true}));";
                webView.evaluateJavascript(dispatchJs, null);
                return true;
            }
        }
        return super.dispatchKeyEvent(event);
    }

    void openLiveWallpaperPicker() {
        runOnUiThread(() -> {
            try {
                Intent intent = new Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER);
                intent.putExtra(
                    WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT,
                    new ComponentName(this, LichBlocWallpaperService.class)
                );
                startActivity(intent);
            } catch (Throwable first) {
                try {
                    Intent fallback = new Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER);
                    startActivity(fallback);
                } catch (Throwable second) {
                    Toast.makeText(
                        this,
                        "Vào Cài đặt → Hình nền → Hình nền động → chọn Lịch Bloc Tinh Hoa",
                        Toast.LENGTH_LONG
                    ).show();
                }
            }
        });
    }

    void openTvScreensaverSettings() {
        runOnUiThread(() -> {
            try {
                Intent intent = new Intent(Settings.ACTION_DREAM_SETTINGS);
                startActivity(intent);
            } catch (Throwable t) {
                Toast.makeText(
                    this,
                    "Vào Cài đặt TV → Thiết bị → Trình bảo vệ màn hình → chọn Lịch Vạn Niên 4K",
                    Toast.LENGTH_LONG
                ).show();
            }
        });
    }

    private static final class AndroidBridge {
        private final MainActivity activity;
        private final Context ctx;

        AndroidBridge(MainActivity activity) {
            this.activity = activity;
            this.ctx = activity.getApplicationContext();
        }

        @JavascriptInterface
        public boolean isAndroidTv() {
            return activity != null && activity.isTelevisionDevice();
        }

        @JavascriptInterface
        public void setFullscreenMode(boolean enabled, boolean keepScreenOn) {
            if (activity != null) {
                boolean keepAwake = keepScreenOn || (enabled && activity.isTelevisionDevice());
                activity.applyFullscreenMode(enabled, keepAwake);
            }
        }

        @JavascriptInterface
        public void openLiveWallpaperPicker() {
            if (activity != null) {
                activity.openLiveWallpaperPicker();
            }
        }

        @JavascriptInterface
        public void openTvScreensaverSettings() {
            if (activity != null) {
                activity.openTvScreensaverSettings();
            }
        }

        @JavascriptInterface
        public void copyText(String text) {
            ClipboardManager cm = (ClipboardManager) ctx.getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null && text != null) {
                cm.setPrimaryClip(ClipData.newPlainText("LichVanNien", text));
            }
        }

        @JavascriptInterface
        public void showToast(String message) {
            if (message != null && !message.isEmpty()) {
                Toast.makeText(ctx, message, Toast.LENGTH_SHORT).show();
            }
        }

        @JavascriptInterface
        public void syncProfileToWidget(String name, int birthYear, String gender) {
            try {
                int validYear = (birthYear >= 1900 && birthYear <= 2100) ? birthYear : 1980;
                ctx.getSharedPreferences(LichMiniWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
                    .edit()
                    .putInt(LichMiniWidgetProvider.KEY_BIRTH_YEAR, validYear)
                    .putString("profile_name", name != null ? name : "")
                    .putString("gender", gender != null ? gender : "male")
                    .apply();
                LichMiniWidgetProvider.refreshAll(ctx);
                LichBlocWidgetProvider.refreshAll(ctx);
                LichDarkWidgetProvider.refreshAll(ctx);
                LichVietTearWidgetProvider.refreshAll(ctx);
                LichBlocWallpaperService.notifyProfileChanged(ctx);
            } catch (Throwable ignored) {
            }
        }
    }
}
