package com.mkxd.lichvannien;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.os.Build;
import android.os.Bundle;
import android.widget.RemoteViews;

import java.util.Calendar;
import java.util.Locale;

/**
 * Widget 4: Lịch Tờ Việt Full Trang (4×5 / 4×6 adaptive Vietnamese tear-off bloc calendar).
 * - Adapts bitmap aspect ratio dynamically to Launcher resize (3×4, 4×5, 4×6 full page) while staying < 805 KB
 * - Tap bottom-right curled paper corner to tear forward (+1 day)
 * - Tap bottom-left corner to flip back (-1 day)
 * - Tap top crimson khánh header to reset to Today (offset = 0)
 * - Tap center sheet to launch MainActivity
 * - Automatically self-tears to Today at 00:00 midnight via DATE_CHANGED + AlarmManager.
 */
public class LichVietTearWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_PEEL_NEXT    = "com.mkxd.lichvannien.ACTION_TEAR_NEXT";
    public static final String ACTION_PEEL_PREV    = "com.mkxd.lichvannien.ACTION_TEAR_PREV";
    public static final String ACTION_RESET_TODAY  = "com.mkxd.lichvannien.ACTION_TEAR_TODAY";
    public static final String ACTION_MIDNIGHT_TEAR = "com.mkxd.lichvannien.ACTION_TEAR_MIDNIGHT";

    private static final String KEY_TEAR_OFFSET = "tear_widget_day_offset";
    private static final String KEY_LAST_SYS_DAY = "tear_widget_last_sys_day";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        scheduleMidnightTear(context);
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager appWidgetManager, int appWidgetId, Bundle newOptions) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions);
        updateWidget(context, appWidgetManager, appWidgetId);
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        scheduleMidnightTear(context);
    }

    @Override
    public void onDisabled(Context context) {
        super.onDisabled(context);
        cancelMidnightTear(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null) return;
        String action = intent.getAction();
        if (action == null) return;

        SharedPreferences prefs = context.getSharedPreferences(
            LichMiniWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE
        );

        if (ACTION_PEEL_NEXT.equals(action)) {
            int cur = prefs.getInt(KEY_TEAR_OFFSET, 0);
            int next = Math.min(365, cur + 1);
            prefs.edit()
                .putInt(KEY_TEAR_OFFSET, next)
                .putString(KEY_LAST_SYS_DAY, getTodayKey())
                .apply();
            refreshAll(context);
        } else if (ACTION_PEEL_PREV.equals(action)) {
            int cur = prefs.getInt(KEY_TEAR_OFFSET, 0);
            int prev = Math.max(-365, cur - 1);
            prefs.edit()
                .putInt(KEY_TEAR_OFFSET, prev)
                .putString(KEY_LAST_SYS_DAY, getTodayKey())
                .apply();
            refreshAll(context);
        } else if (ACTION_RESET_TODAY.equals(action)
                || ACTION_MIDNIGHT_TEAR.equals(action)
                || Intent.ACTION_DATE_CHANGED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            prefs.edit()
                .putInt(KEY_TEAR_OFFSET, 0)
                .putString(KEY_LAST_SYS_DAY, getTodayKey())
                .apply();
            scheduleMidnightTear(context);
            refreshAll(context);
        }
    }

    public static void refreshAll(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, LichVietTearWidgetProvider.class));
        if (ids != null && ids.length > 0) {
            for (int id : ids) {
                updateWidget(context, mgr, id);
            }
        }
    }

    private static String getTodayKey() {
        Calendar now = Calendar.getInstance();
        return String.format(
            Locale.US, "%04d-%02d-%02d",
            now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1, now.get(Calendar.DAY_OF_MONTH)
        );
    }

    static int[] computeAdaptiveBitmapSize(float widthDp, float heightDp) {
        float aspect = (widthDp >= 80f && heightDp >= 100f)
            ? (heightDp / widthDp)
            : 1.72f; // default full-page portrait ratio
        aspect = Math.max(1.05f, Math.min(2.35f, aspect));
        // Keep ARGB_8888 strictly under 805 KB (200,000 pixels * 4 bytes = 800,000 bytes)
        int w = (int) Math.round(Math.sqrt(200000.0 / aspect));
        int h = (int) Math.round(w * aspect);
        // Ensure even dimensions
        w = Math.max(280, (w / 2) * 2);
        h = Math.max(360, (h / 2) * 2);
        return new int[]{w, h};
    }

    private static final class Api31SizeHelper {
        @SuppressWarnings("deprecation")
        static float[] extractPortraitSizeDp(Bundle opts) {
            if (opts == null) return null;
            try {
                java.util.ArrayList<android.util.SizeF> sizes =
                    opts.getParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES);
                if (sizes != null && !sizes.isEmpty()) {
                    android.util.SizeF best = sizes.get(0);
                    for (android.util.SizeF sz : sizes) {
                        if (sz != null && sz.getHeight() > best.getHeight()) {
                            best = sz;
                        }
                    }
                    if (best != null && best.getWidth() > 40f && best.getHeight() > 60f) {
                        return new float[]{best.getWidth(), best.getHeight()};
                    }
                }
            } catch (Throwable ignored) {
            }
            return null;
        }
    }

    static void updateWidget(Context context, AppWidgetManager mgr, int widgetId) {
        SharedPreferences prefs = context.getSharedPreferences(
            LichMiniWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE
        );
        int birthYear = prefs.getInt(LichMiniWidgetProvider.KEY_BIRTH_YEAR, 1980);

        String todayKey = getTodayKey();
        String lastSysDay = prefs.getString(KEY_LAST_SYS_DAY, "");
        int dayOffset = prefs.getInt(KEY_TEAR_OFFSET, 0);

        // Automatic self-tear to Today whenever the calendar date has rolled past midnight
        if (!todayKey.equals(lastSysDay)) {
            dayOffset = 0;
            prefs.edit()
                .putInt(KEY_TEAR_OFFSET, 0)
                .putString(KEY_LAST_SYS_DAY, todayKey)
                .apply();
        }

        Calendar cal = Calendar.getInstance();
        if (dayOffset != 0) {
            cal.add(Calendar.DAY_OF_MONTH, dayOffset);
        }
        int dd = cal.get(Calendar.DAY_OF_MONTH);
        int mm = cal.get(Calendar.MONTH) + 1;
        int yy = cal.get(Calendar.YEAR);
        int dow = cal.get(Calendar.DAY_OF_WEEK) - 1;

        float widthDp = 0f;
        float heightDp = 0f;
        try {
            Bundle opts = mgr.getAppWidgetOptions(widgetId);
            if (opts != null) {
                if (Build.VERSION.SDK_INT >= 31) {
                    float[] exact = Api31SizeHelper.extractPortraitSizeDp(opts);
                    if (exact != null) {
                        widthDp = exact[0];
                        heightDp = exact[1];
                    }
                }
                if (widthDp <= 0f || heightDp <= 0f) {
                    widthDp = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
                    heightDp = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
                }
            }
        } catch (Throwable ignored) {
        }
        int[] dims = computeAdaptiveBitmapSize(widthDp, heightDp);

        LunarCalc.DaySummary s = LunarCalc.computeDay(dd, mm, yy, dow, birthYear);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_lich_viet_tear);

        try {
            Bitmap bmp = WidgetRenderer.renderLichVietTearBitmap(context, s, dayOffset, dims[0], dims[1], true);
            views.setImageViewBitmap(R.id.wvt_image, bmp);
        } catch (Throwable ignored) {
        }

        // 1. Center sheet click -> open app
        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPi = PendingIntent.getActivity(
            context, 401, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(android.R.id.background, openPi);

        // 2. Top khánh click -> reset to Today & refresh
        Intent todayIntent = new Intent(context, LichVietTearWidgetProvider.class);
        todayIntent.setAction(ACTION_RESET_TODAY);
        PendingIntent todayPi = PendingIntent.getBroadcast(
            context, 402, todayIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.wvt_today_zone, todayPi);

        // 3. Bottom-left click -> flip previous day (-1)
        Intent prevIntent = new Intent(context, LichVietTearWidgetProvider.class);
        prevIntent.setAction(ACTION_PEEL_PREV);
        PendingIntent prevPi = PendingIntent.getBroadcast(
            context, 403, prevIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.wvt_prev_zone, prevPi);

        // 4. Bottom-right curled paper corner click -> tear forward (+1 day)
        Intent nextIntent = new Intent(context, LichVietTearWidgetProvider.class);
        nextIntent.setAction(ACTION_PEEL_NEXT);
        PendingIntent nextPi = PendingIntent.getBroadcast(
            context, 404, nextIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.wvt_peel_next_zone, nextPi);

        mgr.updateAppWidget(widgetId, views);
    }

    private static void scheduleMidnightTear(Context context) {
        try {
            AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;

            Calendar nextMidnight = Calendar.getInstance();
            nextMidnight.add(Calendar.DAY_OF_MONTH, 1);
            nextMidnight.set(Calendar.HOUR_OF_DAY, 0);
            nextMidnight.set(Calendar.MINUTE, 0);
            nextMidnight.set(Calendar.SECOND, 5);
            nextMidnight.set(Calendar.MILLISECOND, 0);

            Intent i = new Intent(context, LichVietTearWidgetProvider.class);
            i.setAction(ACTION_MIDNIGHT_TEAR);
            PendingIntent pi = PendingIntent.getBroadcast(
                context, 405, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            if (Build.VERSION.SDK_INT >= 23) {
                am.setAndAllowWhileIdle(AlarmManager.RTC, nextMidnight.getTimeInMillis(), pi);
            } else {
                am.set(AlarmManager.RTC, nextMidnight.getTimeInMillis(), pi);
            }
        } catch (Throwable ignored) {
        }
    }

    private static void cancelMidnightTear(Context context) {
        try {
            AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent i = new Intent(context, LichVietTearWidgetProvider.class);
            i.setAction(ACTION_MIDNIGHT_TEAR);
            PendingIntent pi = PendingIntent.getBroadcast(
                context, 405, i, PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE
            );
            if (pi != null) am.cancel(pi);
        } catch (Throwable ignored) {
        }
    }
}
