package com.mkxd.lichvannien;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.widget.RemoteViews;

import java.util.Calendar;

public class LichMiniWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "lvn_widget_prefs";
    public static final String KEY_BIRTH_YEAR = "birth_year";
    public static final String ACTION_REFRESH = "com.mkxd.lichvannien.ACTION_REFRESH_MINI";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null) return;
        String action = intent.getAction();
        if (ACTION_REFRESH.equals(action)
                || Intent.ACTION_DATE_CHANGED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            refreshAll(context);
        }
    }

    public static void refreshAll(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, LichMiniWidgetProvider.class));
        if (ids != null && ids.length > 0) {
            for (int id : ids) {
                updateWidget(context, mgr, id);
            }
        }
    }

    static void updateWidget(Context context, AppWidgetManager mgr, int widgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        int birthYear = prefs.getInt(KEY_BIRTH_YEAR, 1980);

        Calendar cal = Calendar.getInstance();
        int dd = cal.get(Calendar.DAY_OF_MONTH);
        int mm = cal.get(Calendar.MONTH) + 1;
        int yy = cal.get(Calendar.YEAR);
        int dow = cal.get(Calendar.DAY_OF_WEEK) - 1;

        LunarCalc.DaySummary s = LunarCalc.computeDay(dd, mm, yy, dow, birthYear);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_lich_mini);

        try {
            Bitmap bmp = WidgetRenderer.renderMiniBitmap(s);
            views.setImageViewBitmap(R.id.widget_mini_image, bmp);
        } catch (Throwable ignored) {
        }

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(
            context, 101, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_mini_root, pi);

        mgr.updateAppWidget(widgetId, views);
    }
}
