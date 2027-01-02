package com.mkxd.lichvannien;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.os.Build;
import android.service.wallpaper.WallpaperService;
import android.view.SurfaceHolder;
import android.view.WindowInsets;

import java.util.Calendar;
import java.util.Locale;

/**
 * Zero-battery-drain Native Android Live Wallpaper ("Lịch Bloc Tinh Hoa Việt Nam").
 * Renders edge-to-edge across 100% of the physical display (Home Screen & Lock Screen)
 * at native screen resolution, redrawing ONLY on surface change, midnight rollover,
 * or profile updates (never a 60fps loop).
 */
public class LichBlocWallpaperService extends WallpaperService {

    public static final String ACTION_REFRESH_WALLPAPER = "com.mkxd.lichvannien.ACTION_REFRESH_WALLPAPER";

    public static void notifyProfileChanged(Context ctx) {
        try {
            Intent i = new Intent(ACTION_REFRESH_WALLPAPER);
            i.setPackage(ctx.getPackageName());
            ctx.sendBroadcast(i);
        } catch (Throwable ignored) {
        }
    }

    @Override
    public Engine onCreateEngine() {
        return new BlocWallpaperEngine();
    }

    private final class BlocWallpaperEngine extends Engine {
        private int surfaceW = 0;
        private int surfaceH = 0;
        private float topInsetPx = -1f;
        private float botInsetPx = -1f;
        private String lastDrawnKey = "";
        private boolean receiverRegistered = false;

        private final BroadcastReceiver dateReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                lastDrawnKey = "";
                drawIfReady(true);
            }
        };

        @Override
        public void onCreate(SurfaceHolder surfaceHolder) {
            super.onCreate(surfaceHolder);
            try {
                IntentFilter filter = new IntentFilter();
                filter.addAction(Intent.ACTION_DATE_CHANGED);
                filter.addAction(Intent.ACTION_TIME_CHANGED);
                filter.addAction(Intent.ACTION_TIMEZONE_CHANGED);
                filter.addAction(ACTION_REFRESH_WALLPAPER);
                if (Build.VERSION.SDK_INT >= 33) {
                    Api33ReceiverHelper.register(LichBlocWallpaperService.this, dateReceiver, filter);
                } else {
                    registerReceiver(dateReceiver, filter);
                }
                receiverRegistered = true;
            } catch (Throwable ignored) {
            }
        }

        @Override
        public void onDestroy() {
            if (receiverRegistered) {
                try {
                    unregisterReceiver(dateReceiver);
                } catch (Throwable ignored) {
                }
                receiverRegistered = false;
            }
            super.onDestroy();
        }

        @Override
        public void onApplyWindowInsets(WindowInsets insets) {
            super.onApplyWindowInsets(insets);
            try {
                if (insets != null) {
                    if (Build.VERSION.SDK_INT >= 30) {
                        android.graphics.Insets sys = insets.getInsets(
                            WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                        );
                        topInsetPx = sys.top;
                        botInsetPx = sys.bottom;
                    } else {
                        @SuppressWarnings("deprecation")
                        int top = insets.getSystemWindowInsetTop();
                        @SuppressWarnings("deprecation")
                        int bot = insets.getSystemWindowInsetBottom();
                        topInsetPx = top;
                        botInsetPx = bot;
                    }
                    drawIfReady(true);
                }
            } catch (Throwable ignored) {
            }
        }

        @Override
        public void onSurfaceChanged(SurfaceHolder holder, int format, int width, int height) {
            super.onSurfaceChanged(holder, format, width, height);
            surfaceW = width;
            surfaceH = height;
            drawIfReady(true);
        }

        @Override
        public void onVisibilityChanged(boolean visible) {
            super.onVisibilityChanged(visible);
            if (visible) {
                drawIfReady(false);
            }
        }

        private void drawIfReady(boolean force) {
            if (surfaceW < 100 || surfaceH < 100) return;
            SurfaceHolder holder = getSurfaceHolder();
            if (holder == null) return;

            SharedPreferences prefs = getSharedPreferences(
                LichMiniWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE
            );
            int birthYear = prefs.getInt(LichMiniWidgetProvider.KEY_BIRTH_YEAR, 1980);

            Calendar cal = Calendar.getInstance();
            int dd = cal.get(Calendar.DAY_OF_MONTH);
            int mm = cal.get(Calendar.MONTH) + 1;
            int yy = cal.get(Calendar.YEAR);
            int dow = cal.get(Calendar.DAY_OF_WEEK) - 1;

            String key = String.format(Locale.US, "%04d-%02d-%02d_%d_%dx%d", yy, mm, dd, birthYear, surfaceW, surfaceH);
            if (!force && key.equals(lastDrawnKey)) {
                return;
            }

            float density = getResources().getDisplayMetrics().density;
            float tIn = (topInsetPx >= 0f) ? topInsetPx : (32f * density);
            float bIn = (botInsetPx >= 0f) ? botInsetPx : (42f * density);
            // Keep reasonable cap so lock/home screen dock & notch look balanced
            tIn = Math.max(20f * density, Math.min(64f * density, tIn));
            bIn = Math.max(20f * density, Math.min(72f * density, bIn));

            Canvas canvas = null;
            try {
                canvas = holder.lockCanvas();
                if (canvas != null) {
                    LunarCalc.DaySummary s = LunarCalc.computeDay(dd, mm, yy, dow, birthYear);
                    WidgetRenderer.drawFullScreenWallpaper(
                        canvas, LichBlocWallpaperService.this, s, surfaceW, surfaceH, tIn, bIn
                    );
                    lastDrawnKey = key;
                }
            } catch (Throwable ignored) {
            } finally {
                if (canvas != null) {
                    try {
                        holder.unlockCanvasAndPost(canvas);
                    } catch (Throwable ignored) {
                    }
                }
            }
        }
    }

    private static final class Api33ReceiverHelper {
        static void register(Context ctx, BroadcastReceiver r, IntentFilter f) {
            ctx.registerReceiver(r, f, Context.RECEIVER_NOT_EXPORTED);
        }
    }
}
