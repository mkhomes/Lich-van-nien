package com.mkxd.lichvannien;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.os.Handler;
import android.os.Looper;
import android.service.dreams.DreamService;
import android.view.View;

import java.util.Calendar;
import java.util.Locale;

/**
 * Native 4K Android TV / Google TV Screensaver (Daydream).
 * Renders the 16:9 "Tinh Hoa Việt Nam" Wall Calendar directly via Canvas at native 4K resolution.
 * Zero 60fps loop (redraws once per minute for clock + midnight flip + gentle OLED pixel shift).
 */
public class LichTvDreamService extends DreamService {

    private static final int[][] OLED_OFFSETS = {
        { 0, 0 }, { 8, 0 }, { 8, 6 }, { 0, 8 },
        { -8, 6 }, { -8, 0 }, { -8, -6 }, { 0, -8 }
    };

    private DreamCalendarView dreamView;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private int minuteTick = 0;

    private final Runnable tickRunnable = new Runnable() {
        @Override
        public void run() {
            minuteTick++;
            if (dreamView != null) {
                dreamView.invalidate();
            }
            scheduleNextMinute();
        }
    };

    @Override
    public void onAttachedToWindow() {
        super.onAttachedToWindow();
        setInteractive(false);
        setFullscreen(true);
        setScreenBright(true);
        dreamView = new DreamCalendarView(this);
        setContentView(dreamView);
    }

    @Override
    public void onDreamingStarted() {
        super.onDreamingStarted();
        if (dreamView != null) {
            dreamView.invalidate();
        }
        scheduleNextMinute();
    }

    @Override
    public void onDreamingStopped() {
        handler.removeCallbacks(tickRunnable);
        super.onDreamingStopped();
    }

    @Override
    public void onDetachedFromWindow() {
        handler.removeCallbacks(tickRunnable);
        dreamView = null;
        super.onDetachedFromWindow();
    }

    private void scheduleNextMinute() {
        handler.removeCallbacks(tickRunnable);
        long now = System.currentTimeMillis();
        long delayMs = 60000L - (now % 60000L) + 150L;
        handler.postDelayed(tickRunnable, delayMs);
    }

    private int getSavedBirthYear() {
        try {
            SharedPreferences sp = getSharedPreferences(LichMiniWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE);
            int y = sp.getInt(LichMiniWidgetProvider.KEY_BIRTH_YEAR, 1980);
            return (y >= 1900 && y <= 2100) ? y : 1980;
        } catch (Throwable ignored) {
            return 1980;
        }
    }

    private final class DreamCalendarView extends View {
        DreamCalendarView(Context context) {
            super(context);
        }

        @Override
        protected void onDraw(Canvas canvas) {
            super.onDraw(canvas);
            int w = getWidth();
            int h = getHeight();
            if (w <= 0 || h <= 0) return;

            Calendar cal = Calendar.getInstance();
            String clockStr = String.format(
                Locale.US,
                "%02d:%02d",
                cal.get(Calendar.HOUR_OF_DAY),
                cal.get(Calendar.MINUTE)
            );
            int dd = cal.get(Calendar.DAY_OF_MONTH);
            int mm = cal.get(Calendar.MONTH) + 1;
            int yy = cal.get(Calendar.YEAR);
            int dow0 = cal.get(Calendar.DAY_OF_WEEK) - 1; // Calendar.SUNDAY=1 -> 0
            LunarCalc.DaySummary summary = LunarCalc.computeDay(dd, mm, yy, dow0, getSavedBirthYear());
            int[] shift = OLED_OFFSETS[(minuteTick / 3) % OLED_OFFSETS.length];
            WidgetRenderer.drawTv4kLandscape(canvas, getContext(), summary, w, h, clockStr, shift[0], shift[1]);
        }
    }
}
