package com.mkxd.lichvannien;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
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
    private WebView webView;
    private long lastBackPressMs = 0L;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BG_COLOR);
        root.setFitsSystemWindows(true);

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
            Api30Helper.setupLightBarsAndInsets(window, root);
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

    private static final class Api30Helper {
        static void setupLightBarsAndInsets(Window window, View root) {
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
                Insets sys = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                );
                v.setPadding(sys.left, sys.top, sys.right, sys.bottom);
                return insets;
            });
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

    private static final class AndroidBridge {
        private final Context ctx;

        AndroidBridge(Context ctx) {
            this.ctx = ctx.getApplicationContext();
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
            } catch (Throwable ignored) {
            }
        }
    }
}
