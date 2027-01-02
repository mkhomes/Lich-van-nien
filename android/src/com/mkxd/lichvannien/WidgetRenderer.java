package com.mkxd.lichvannien;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * High-craft Native Android Canvas Renderer for Home Screen Widgets.
 * Produces crisp, anti-aliased, Binder-safe Bitmaps (< 820 KB) with:
 * - Seasonal East Asian corner vector art (Spring blossoms, Winter snow, Summer jade, Autumn leaves)
 * - Sculpted Serif day numerals (crimson on Sundays & Holidays/Tet)
 * - Real Lunar Moon Phase & Circular Day-Score Arc Gauge
 * - Both Light Porcelain Neumorphism and Dark Frosted Glass themes
 */
public final class WidgetRenderer {

    private static final Locale VN = new Locale("vi", "VN");

    private WidgetRenderer() {}

    // =========================================================================
    // 1. WIDGET MINI (2x2) — 420x420 ARGB_8888 (~705 KB)
    // =========================================================================
    public static Bitmap renderMiniBitmap(LunarCalc.DaySummary s) {
        final int W = 420;
        final int H = 420;
        Bitmap bmp = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        // Seasonal Palette
        int bgTop = Color.parseColor("#F9FCFF");
        int bgBot = Color.parseColor("#E5EEF8");
        int borderCol = Color.parseColor("#C5D6E8");
        int accentCol = Color.parseColor("#2A5885");
        int dayTop = Color.parseColor("#2B405B");
        int dayBot = Color.parseColor("#131E2E");

        if ("spring".equals(s.seasonId)) {
            bgTop = Color.parseColor("#FFFBF8");
            bgBot = Color.parseColor("#F5E5DC");
            borderCol = Color.parseColor("#E4C1AD");
            accentCol = Color.parseColor("#A52C2C");
            dayTop = Color.parseColor("#4E2921");
            dayBot = Color.parseColor("#281410");
        } else if ("summer".equals(s.seasonId)) {
            bgTop = Color.parseColor("#F8FDFC");
            bgBot = Color.parseColor("#E2F2EE");
            borderCol = Color.parseColor("#B6DAD1");
            accentCol = Color.parseColor("#0E746B");
            dayTop = Color.parseColor("#1A4A47");
            dayBot = Color.parseColor("#0C2625");
        } else if ("autumn".equals(s.seasonId)) {
            bgTop = Color.parseColor("#FFFDF8");
            bgBot = Color.parseColor("#F2E6D3");
            borderCol = Color.parseColor("#DEC59F");
            accentCol = Color.parseColor("#9A4C0E");
            dayTop = Color.parseColor("#4F351C");
            dayBot = Color.parseColor("#291A0C");
        }

        // Outer soft rounded card
        RectF card = new RectF(10, 10, W - 10, H - 10);
        Paint cardPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        cardPaint.setShader(new LinearGradient(0, 10, W, H - 10, bgTop, bgBot, Shader.TileMode.CLAMP));
        c.drawRoundRect(card, 56, 56, cardPaint);

        // Luminous inner top highlight + subtle border
        Paint strokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        strokePaint.setStyle(Paint.Style.STROKE);
        strokePaint.setStrokeWidth(2.6f);
        strokePaint.setColor(borderCol);
        c.drawRoundRect(card, 56, 56, strokePaint);

        // Subtle seasonal corner ornament
        c.save();
        Path clipPath = new Path();
        clipPath.addRoundRect(card, 56, 56, Path.Direction.CW);
        c.clipPath(clipPath);
        drawSeasonalCornerArt(c, s.seasonId, W, H, false, 0.85f);
        c.restore();

        // Subtle top golden rivets
        drawGoldenRivet(c, 48, 44, 5.5f);
        drawGoldenRivet(c, W - 48, 44, 5.5f);

        // Top Weekday • Month/Year
        Paint topPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        topPaint.setTextAlign(Paint.Align.CENTER);
        topPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        topPaint.setTextSize(22f);
        topPaint.setLetterSpacing(0.05f);
        topPaint.setColor(s.isFestive ? Color.parseColor("#B92A2A") : accentCol);
        String topStr = s.weekdayName.toUpperCase(VN) + " • T" + s.solarMonth + "/" + s.solarYear;
        c.drawText(topStr, W / 2f, 66f, topPaint);

        // Subtle dashed binding line
        Paint dashPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        dashPaint.setStyle(Paint.Style.STROKE);
        dashPaint.setStrokeWidth(1.5f);
        dashPaint.setColor(Color.argb(55, 130, 145, 165));
        dashPaint.setPathEffect(new DashPathEffect(new float[]{6, 6}, 0));
        c.drawLine(36, 84, W - 36, 84, dashPaint);

        // Sculpted Soft Medallion behind Day Number
        RectF med = new RectF(94, 102, W - 94, 266);
        Paint medShadow = new Paint(Paint.ANTI_ALIAS_FLAG);
        medShadow.setColor(Color.argb(32, 90, 110, 140));
        c.drawRoundRect(new RectF(med.left + 4, med.top + 6, med.right + 4, med.bottom + 6), 38, 38, medShadow);

        Paint medPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        medPaint.setShader(new LinearGradient(med.left, med.top, med.right, med.bottom,
            Color.argb(235, 255, 255, 255), Color.argb(185, 240, 245, 252), Shader.TileMode.CLAMP));
        c.drawRoundRect(med, 38, 38, medPaint);

        Paint medBorder = new Paint(Paint.ANTI_ALIAS_FLAG);
        medBorder.setStyle(Paint.Style.STROKE);
        medBorder.setStrokeWidth(1.8f);
        medBorder.setColor(s.isFestive ? Color.argb(110, 212, 149, 42) : Color.argb(190, 255, 255, 255));
        c.drawRoundRect(med, 38, 38, medBorder);

        // Moon phase tucked in top-right of medallion
        drawMoonPhase(c, med.right - 24, med.top + 24, 10.5f, s.lunarDay, false);

        // Monumental Serif Solar Day Numeral
        Paint numPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        numPaint.setTextAlign(Paint.Align.CENTER);
        numPaint.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        numPaint.setTextSize(124f);
        if (s.isFestive) {
            numPaint.setShader(new LinearGradient(0, 120, 0, 250,
                Color.parseColor("#DC3838"), Color.parseColor("#991B1B"), Shader.TileMode.CLAMP));
        } else {
            numPaint.setShader(new LinearGradient(0, 120, 0, 250, dayTop, dayBot, Shader.TileMode.CLAMP));
        }
        String dayStr = String.format(Locale.US, "%02d", s.solarDay);
        c.drawText(dayStr, W / 2f, 227f, numPaint);

        // Lunar Gold Pill + Day Can Chi centered row
        String lunarLabel = s.lunarDay + "/" + s.lunarMonth + (s.lunarLeap == 1 ? "N" : "") + " Âm";
        Paint pillText = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        pillText.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        pillText.setTextSize(21f);
        float lw = pillText.measureText(lunarLabel);
        float ccw = pillText.measureText(s.dayCanChi);
        float pillW = lw + 28f;
        float gap = 12f;
        float totalW = pillW + gap + ccw;
        float startX = (W - totalW) / 2f;

        RectF goldRect = new RectF(startX, 286, startX + pillW, 324);
        Paint goldPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        goldPaint.setShader(new LinearGradient(goldRect.left, goldRect.top, goldRect.right, goldRect.bottom,
            Color.parseColor("#E3B04B"), Color.parseColor("#B57616"), Shader.TileMode.CLAMP));
        c.drawRoundRect(goldRect, 18, 18, goldPaint);

        pillText.setColor(Color.WHITE);
        pillText.setTextAlign(Paint.Align.CENTER);
        c.drawText(lunarLabel, goldRect.centerX(), 312.5f, pillText);

        pillText.setColor(Color.parseColor("#2B394A"));
        pillText.setTextAlign(Paint.Align.LEFT);
        c.drawText(s.dayCanChi, goldRect.right + gap, 312.5f, pillText);

        // Bottom Status / Holiday Pill
        drawStatusPill(c, W / 2f, 364f, s, false, 20f);

        return bmp;
    }

    // =========================================================================
    // 2. WIDGET BLOC SỨ TRẮNG (4x2) — 640x320 ARGB_8888 (~819 KB)
    // =========================================================================
    public static Bitmap renderBlocBitmap(LunarCalc.DaySummary s) {
        return renderWideBloc(s, false);
    }

    // =========================================================================
    // 3. WIDGET KÍNH MỜ TỐI DARK GLASS (4x2) — 640x320 ARGB_8888 (~819 KB)
    // =========================================================================
    public static Bitmap renderDarkGlassBitmap(LunarCalc.DaySummary s) {
        return renderWideBloc(s, true);
    }

    private static Bitmap renderWideBloc(LunarCalc.DaySummary s, boolean dark) {
        final int W = 640;
        final int H = 320;
        Bitmap bmp = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        // Theme Colors
        int bgTop, bgBot, borderCol, accentCol, textPrimary, textSecondary, textMuted;
        int dayTop, dayBot, quoteFill, quoteStroke, dividerCol;

        if (dark) {
            bgTop = Color.argb(236, 23, 32, 48);
            bgBot = Color.argb(244, 13, 19, 31);
            borderCol = Color.argb(115, 224, 182, 100);
            accentCol = Color.parseColor("#F0C56B");
            textPrimary = Color.parseColor("#F4F7FB");
            textSecondary = Color.parseColor("#C7D2E2");
            textMuted = Color.parseColor("#93A4BC");
            dayTop = Color.parseColor("#FFF8E7");
            dayBot = Color.parseColor("#E6C073");
            quoteFill = Color.argb(24, 255, 255, 255);
            quoteStroke = Color.argb(46, 240, 197, 107);
            dividerCol = Color.argb(55, 224, 182, 100);
            if ("spring".equals(s.seasonId)) {
                bgTop = Color.argb(238, 42, 23, 26);
                bgBot = Color.argb(245, 24, 13, 16);
            } else if ("summer".equals(s.seasonId)) {
                bgTop = Color.argb(238, 16, 39, 38);
                bgBot = Color.argb(245, 10, 24, 25);
            } else if ("autumn".equals(s.seasonId)) {
                bgTop = Color.argb(238, 40, 31, 20);
                bgBot = Color.argb(245, 24, 18, 12);
            }
        } else {
            bgTop = Color.parseColor("#F9FCFF");
            bgBot = Color.parseColor("#E6EFF9");
            borderCol = Color.parseColor("#C5D6E8");
            accentCol = Color.parseColor("#2A5885");
            textPrimary = Color.parseColor("#1B2635");
            textSecondary = Color.parseColor("#47586E");
            textMuted = Color.parseColor("#71839B");
            dayTop = Color.parseColor("#2B405B");
            dayBot = Color.parseColor("#131E2E");
            quoteFill = Color.argb(145, 255, 255, 255);
            quoteStroke = Color.argb(55, 148, 163, 184);
            dividerCol = Color.argb(65, 148, 163, 184);
            if ("spring".equals(s.seasonId)) {
                bgTop = Color.parseColor("#FFFBF8");
                bgBot = Color.parseColor("#F5E6DD");
                borderCol = Color.parseColor("#E4C1AD");
                accentCol = Color.parseColor("#A52C2C");
                dayTop = Color.parseColor("#4E2921");
                dayBot = Color.parseColor("#281410");
            } else if ("summer".equals(s.seasonId)) {
                bgTop = Color.parseColor("#F8FDFC");
                bgBot = Color.parseColor("#E2F2EE");
                borderCol = Color.parseColor("#B6DAD1");
                accentCol = Color.parseColor("#0E746B");
                dayTop = Color.parseColor("#1A4A47");
                dayBot = Color.parseColor("#0C2625");
            } else if ("autumn".equals(s.seasonId)) {
                bgTop = Color.parseColor("#FFFDF8");
                bgBot = Color.parseColor("#F2E6D3");
                borderCol = Color.parseColor("#DEC59F");
                accentCol = Color.parseColor("#9A4C0E");
                dayTop = Color.parseColor("#4F351C");
                dayBot = Color.parseColor("#291A0C");
            }
        }

        // Main card
        RectF card = new RectF(8, 8, W - 8, H - 8);
        Paint cardPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        cardPaint.setShader(new LinearGradient(0, 8, W, H - 8, bgTop, bgBot, Shader.TileMode.CLAMP));
        c.drawRoundRect(card, 42, 42, cardPaint);

        // Clip & draw seasonal vector art subtly in corners
        c.save();
        Path clipPath = new Path();
        clipPath.addRoundRect(card, 42, 42, Path.Direction.CW);
        c.clipPath(clipPath);
        drawSeasonalCornerArt(c, s.seasonId, W, H, dark, 0.9f);
        // Subtle top gloss band
        Paint gloss = new Paint(Paint.ANTI_ALIAS_FLAG);
        gloss.setShader(new LinearGradient(0, 8, 0, 76,
            Color.argb(dark ? 22 : 115, 255, 255, 255), Color.argb(0, 255, 255, 255), Shader.TileMode.CLAMP));
        c.drawRect(8, 8, W - 8, 76, gloss);
        c.restore();

        // Card border
        Paint borderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        borderPaint.setStyle(Paint.Style.STROKE);
        borderPaint.setStrokeWidth(dark ? 2.2f : 2.4f);
        borderPaint.setColor(borderCol);
        c.drawRoundRect(card, 42, 42, borderPaint);

        // Top Binding Strip (2 golden rivets + THÁNG MM • NĂM YYYY + subtle ↻ glyph)
        drawGoldenRivet(c, 36, 36, 5.5f);
        drawGoldenRivet(c, W - 36, 36, 5.5f);

        Paint headerPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        headerPaint.setTextAlign(Paint.Align.CENTER);
        headerPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        headerPaint.setTextSize(18f);
        headerPaint.setLetterSpacing(0.11f);
        headerPaint.setColor(accentCol);
        c.drawText("THÁNG " + s.solarMonth + " • NĂM " + s.solarYear, W / 2f, 43f, headerPaint);

        // Refresh glyph near right rivet
        Paint refPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        refPaint.setTextAlign(Paint.Align.CENTER);
        refPaint.setTextSize(20f);
        refPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        refPaint.setColor(textMuted);
        c.drawText("↻", W - 64f, 43f, refPaint);

        // Perforated Tear-Off Dashed Line
        Paint dashPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        dashPaint.setStyle(Paint.Style.STROKE);
        dashPaint.setStrokeWidth(1.4f);
        dashPaint.setColor(dividerCol);
        dashPaint.setPathEffect(new DashPathEffect(new float[]{6, 5}, 0));
        c.drawLine(28, 60, W - 28, 60, dashPaint);

        // Vertical Divider separating Left (0..226) and Right (226..640)
        Paint vLine = new Paint(Paint.ANTI_ALIAS_FLAG);
        vLine.setStrokeWidth(1.4f);
        vLine.setShader(new LinearGradient(226, 76, 226, H - 24,
            Color.argb(0, 150, 165, 185), dividerCol, Shader.TileMode.MIRROR));
        c.drawLine(226, 76, 226, H - 24, vLine);

        // --- LEFT COLUMN (Center X = 118) ---
        float leftCx = 118f;
        Paint wkPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wkPaint.setTextAlign(Paint.Align.CENTER);
        wkPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wkPaint.setTextSize(19f);
        wkPaint.setLetterSpacing(0.06f);
        wkPaint.setColor(s.isFestive ? Color.parseColor(dark ? "#FF6B6B" : "#C22D2D") : textSecondary);
        c.drawText(s.weekdayName.toUpperCase(VN), leftCx, 95f, wkPaint);

        // Medallion behind Day Number
        RectF med = new RectF(36, 108, 200, 238);
        Paint medPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        if (dark) {
            medPaint.setShader(new LinearGradient(med.left, med.top, med.right, med.bottom,
                Color.argb(40, 255, 255, 255), Color.argb(14, 255, 255, 255), Shader.TileMode.CLAMP));
        } else {
            Paint sh = new Paint(Paint.ANTI_ALIAS_FLAG);
            sh.setColor(Color.argb(26, 90, 110, 140));
            c.drawRoundRect(new RectF(med.left + 3, med.top + 5, med.right + 3, med.bottom + 5), 28, 28, sh);
            medPaint.setShader(new LinearGradient(med.left, med.top, med.right, med.bottom,
                Color.argb(242, 255, 255, 255), Color.argb(190, 240, 245, 252), Shader.TileMode.CLAMP));
        }
        c.drawRoundRect(med, 28, 28, medPaint);

        Paint medStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        medStroke.setStyle(Paint.Style.STROKE);
        medStroke.setStrokeWidth(1.5f);
        medStroke.setColor(dark ? Color.argb(80, 240, 197, 107) : Color.argb(190, 255, 255, 255));
        c.drawRoundRect(med, 28, 28, medStroke);

        // Moon phase in top-right of medallion
        drawMoonPhase(c, med.right - 19, med.top + 19, 8.5f, s.lunarDay, dark);

        // Monumental Serif Solar Day
        Paint numPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        numPaint.setTextAlign(Paint.Align.CENTER);
        numPaint.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        numPaint.setTextSize(98f);
        if (s.isFestive) {
            numPaint.setShader(new LinearGradient(0, 120, 0, 224,
                Color.parseColor(dark ? "#FF7676" : "#DC3838"),
                Color.parseColor(dark ? "#DC3838" : "#991B1B"), Shader.TileMode.CLAMP));
        } else {
            numPaint.setShader(new LinearGradient(0, 120, 0, 224, dayTop, dayBot, Shader.TileMode.CLAMP));
        }
        c.drawText(String.format(Locale.US, "%02d", s.solarDay), leftCx, 208f, numPaint);

        // Bottom Left Pill (Holiday or Status)
        drawStatusPill(c, leftCx, 272f, s, dark, 16.5f);

        // --- RIGHT COLUMN (X = 248 .. 614) ---
        float rx = 248f;
        float rMaxW = W - rx - 24f;

        // Top-right Mini Circular Arc Gauge (%) at (570, 114)
        drawMiniArcGauge(c, 574f, 114f, 32f, s.scorePct, s.status, dark);

        // Lunar Gold Pill + Lunar Month & Year
        String lunarTag = String.format(Locale.US, "%02d/%02d", s.lunarDay, s.lunarMonth)
            + (s.lunarLeap == 1 ? "N" : "");
        Paint lpPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        lpPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        lpPaint.setTextSize(17.5f);
        float lpW = lpPaint.measureText(lunarTag) + 22f;
        RectF lpRect = new RectF(rx, 80, rx + lpW, 112);
        Paint goldFill = new Paint(Paint.ANTI_ALIAS_FLAG);
        goldFill.setShader(new LinearGradient(lpRect.left, lpRect.top, lpRect.right, lpRect.bottom,
            Color.parseColor("#E3B04B"), Color.parseColor("#B57616"), Shader.TileMode.CLAMP));
        c.drawRoundRect(lpRect, 14, 14, goldFill);

        lpPaint.setColor(Color.WHITE);
        lpPaint.setTextAlign(Paint.Align.CENTER);
        c.drawText(lunarTag, lpRect.centerX(), 102.5f, lpPaint);

        Paint lmPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        lmPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        lmPaint.setTextSize(18.5f);
        lmPaint.setColor(textPrimary);
        String lmStr = ellipsize(s.lunarMonthName + " • " + s.yearCanChi, lmPaint, 532f - (lpRect.right + 10f));
        c.drawText(lmStr, lpRect.right + 10f, 102.5f, lmPaint);

        // Can Chi + Truc + Departure Direction
        Paint ccPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        ccPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        ccPaint.setTextSize(16.2f);
        ccPaint.setColor(textSecondary);
        String ccLine = "Ngày " + s.dayCanChi + " • Trực " + s.trucName + " • ↗ " + s.departureDir;
        c.drawText(ellipsize(ccLine, ccPaint, 532f - rx), rx, 138f, ccPaint);

        // Quote Glass Box (Y = 156 .. 244)
        RectF qBox = new RectF(rx, 156, W - 26, 242);
        Paint qBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        qBg.setColor(quoteFill);
        c.drawRoundRect(qBox, 18, 18, qBg);
        Paint qStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        qStroke.setStyle(Paint.Style.STROKE);
        qStroke.setStrokeWidth(1.2f);
        qStroke.setColor(quoteStroke);
        c.drawRoundRect(qBox, 18, 18, qStroke);

        Paint qPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        qPaint.setTypeface(Typeface.create(Typeface.SERIF, Typeface.ITALIC));
        qPaint.setTextSize(17.5f);
        qPaint.setColor(textPrimary);
        List<String> qLines = wrapText("“" + s.quote + "”", qPaint, qBox.width() - 28f, 2);
        float qStartY = (qLines.size() == 1) ? (qBox.centerY() + 6f) : (qBox.top + 34f);
        for (int i = 0; i < qLines.size(); i++) {
            c.drawText(qLines.get(i), qBox.left + 14f, qStartY + i * 25f, qPaint);
        }

        // Bottom Row: 6 Gio Hoang Dao
        Paint hrPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        hrPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        hrPaint.setTextSize(15.5f);
        hrPaint.setColor(dark ? Color.parseColor("#F0C56B") : Color.parseColor("#9A6108"));
        String hrStr = ellipsize("Giờ tốt: " + s.hoangDaoHoursCompact, hrPaint, rMaxW);
        c.drawText(hrStr, rx, 276f, hrPaint);

        return bmp;
    }

    // =========================================================================
    // 4. WIDGET LỊCH TỜ VIỆT FULL TRANG (5x6 / 4x6) & HÌNH NỀN ĐỘNG FULL 100%
    //    "Tinh Hoa Việt Nam" 4-Season Scenic Bloc + Classic 3-Column Footer + 3D Curl
    // =========================================================================
    public static Bitmap renderLichVietTearBitmap(Context ctx, LunarCalc.DaySummary s, int dayOffset) {
        return renderLichVietTearBitmap(ctx, s, dayOffset, 340, 584, true);
    }

    public static Bitmap renderLichVietTearBitmap(Context ctx, LunarCalc.DaySummary s, int dayOffset, int targetW, int targetH) {
        return renderLichVietTearBitmap(ctx, s, dayOffset, targetW, targetH, true);
    }

    public static Bitmap renderLichVietTearBitmap(Context ctx, LunarCalc.DaySummary s, int dayOffset, int targetW, int targetH, boolean fullBleed) {
        final int W = Math.max(280, Math.min(440, targetW));
        final int H = Math.max(360, Math.min(720, targetH));
        Bitmap bmp = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);
        drawTinhHoaPosterOnCanvas(c, ctx, s, dayOffset, W, H, fullBleed, 0f, 0f, true);
        return bmp;
    }

    public static void drawFullScreenWallpaper(Canvas c, Context ctx, LunarCalc.DaySummary s, int W, int H, float topInsetPx, float botInsetPx) {
        drawTinhHoaPosterOnCanvas(c, ctx, s, 0, W, H, true, topInsetPx, botInsetPx, false);
    }

    private static void drawTinhHoaPosterOnCanvas(
        Canvas c, Context ctx, LunarCalc.DaySummary s, int dayOffset,
        int W, int H, boolean fullBleed, float topInsetPx, float botInsetPx, boolean showInteractiveCorners
    ) {
        final float sc = W / 400f;
        final float khanhBarBody = 46f * sc;
        final float khanhBottom = topInsetPx + khanhBarBody;

        final float pLeft = fullBleed ? 0f : (6f * sc);
        final float pTop = khanhBottom;
        final float pRight = fullBleed ? (float) W : (W - 6f * sc);
        final float pBot = fullBleed ? (float) H : (H - 12f * sc);
        final float curlSize = showInteractiveCorners ? (38f * sc) : 0f;

        if (!fullBleed) {
            Paint stackPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            Paint stackStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
            stackStroke.setStyle(Paint.Style.STROKE);
            stackStroke.setStrokeWidth(1.1f * sc);
            stackStroke.setColor(Color.parseColor("#CBBBA3"));

            RectF sheet3 = new RectF(14f * sc, khanhBottom + 6f * sc, W - 14f * sc, H - 4f * sc);
            stackPaint.setColor(Color.parseColor("#E5DAC7"));
            c.drawRoundRect(sheet3, 16f * sc, 16f * sc, stackPaint);
            c.drawRoundRect(sheet3, 16f * sc, 16f * sc, stackStroke);

            RectF sheet2 = new RectF(10f * sc, khanhBottom + 3f * sc, W - 10f * sc, H - 8f * sc);
            stackPaint.setColor(Color.parseColor("#F1E8D8"));
            c.drawRoundRect(sheet2, 16f * sc, 16f * sc, stackPaint);
            c.drawRoundRect(sheet2, 16f * sc, 16f * sc, stackStroke);
        }

        // Exposed crimson triangle underneath the 3D curled corner (widget only)
        if (showInteractiveCorners && curlSize > 0f) {
            Path underCorner = new Path();
            underCorner.moveTo(pRight - curlSize, pBot);
            underCorner.lineTo(pRight, pBot - curlSize);
            underCorner.lineTo(pRight, pBot);
            underCorner.close();
            Paint underPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            underPaint.setShader(new LinearGradient(pRight - curlSize, pBot - curlSize, pRight, pBot,
                Color.parseColor("#C92A2A"), Color.parseColor("#8E1519"), Shader.TileMode.CLAMP));
            c.drawPath(underCorner, underPaint);
        }

        Path paperPath = new Path();
        paperPath.moveTo(pLeft, pTop);
        paperPath.lineTo(pRight, pTop);
        if (showInteractiveCorners && curlSize > 0f) {
            paperPath.lineTo(pRight, pBot - curlSize);
            paperPath.lineTo(pRight - curlSize, pBot);
        } else {
            paperPath.lineTo(pRight, pBot);
        }
        paperPath.lineTo(pLeft, pBot);
        paperPath.close();

        boolean isSolarNY = (s.solarMonth == 1 && s.solarDay == 1);
        boolean isLunarTet = (s.lunarLeap == 0 && s.lunarMonth == 1 && s.lunarDay >= 1 && s.lunarDay <= 5);
        String artSeason = (isSolarNY || isLunarTet) ? "spring" : s.seasonId;

        int fallbackBg = Color.parseColor("#FDF2E0");
        if ("summer".equals(artSeason)) fallbackBg = Color.parseColor("#EEF9F6");
        else if ("winter".equals(artSeason)) fallbackBg = Color.parseColor("#EFF5FA");

        Paint paperPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paperPaint.setColor(fallbackBg);
        c.drawPath(paperPath, paperPaint);

        final float footerContentH = (showInteractiveCorners ? 142f : 132f) * sc;
        final float footTop = pBot - botInsetPx - footerContentH;

        c.save();
        c.clipPath(paperPath);
        if (ctx != null) {
            try {
                int resId = R.drawable.bg_tinhhoa_spring;
                if ("summer".equals(artSeason)) resId = R.drawable.bg_tinhhoa_summer;
                else if ("autumn".equals(artSeason)) resId = R.drawable.bg_tinhhoa_autumn;
                else if ("winter".equals(artSeason)) resId = R.drawable.bg_tinhhoa_winter;
                BitmapFactory.Options opts = new BitmapFactory.Options();
                opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
                Bitmap bgBmp = BitmapFactory.decodeResource(ctx.getResources(), resId, opts);
                if (bgBmp != null) {
                    Paint imgPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
                    Rect srcR = new Rect(0, 0, bgBmp.getWidth(), bgBmp.getHeight());
                    RectF dstR = new RectF(pLeft, pTop, pRight, pBot - botInsetPx);
                    c.drawBitmap(bgBmp, srcR, dstR, imgPaint);
                    bgBmp.recycle();
                }
            } catch (Throwable ignored) {
            }
        }

        // Translucent ivory wash on bottom footer band (extends seamlessly through botInsetPx)
        Paint footWash = new Paint(Paint.ANTI_ALIAS_FLAG);
        int footRgb = "summer".equals(artSeason) ? Color.rgb(243, 251, 249)
            : ("winter".equals(artSeason) ? Color.rgb(244, 248, 252) : Color.rgb(253, 246, 234));
        footWash.setShader(new LinearGradient(0, footTop, 0, pBot,
            Color.argb(226, Color.red(footRgb), Color.green(footRgb), Color.blue(footRgb)),
            Color.argb(254, Color.red(footRgb), Color.green(footRgb), Color.blue(footRgb)),
            Shader.TileMode.CLAMP));
        c.drawRect(pLeft, footTop, pRight, pBot, footWash);

        Paint footLine = new Paint(Paint.ANTI_ALIAS_FLAG);
        footLine.setColor(Color.argb(85, 198, 146, 68));
        footLine.setStrokeWidth(1.1f * sc);
        c.drawLine(pLeft, footTop, pRight, footTop, footLine);
        c.restore();

        // 3. Top Crimson Khánh Bar ("AN KHANG ❀ THỊNH VƯỢNG", fills seamlessly into topInsetPx)
        RectF khanh = new RectF(pLeft, 0f, pRight, khanhBottom);
        Paint khanhPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        khanhPaint.setShader(new LinearGradient(0, 0, 0, khanhBottom,
            Color.parseColor("#D2232A"), Color.parseColor("#921016"), Shader.TileMode.CLAMP));
        c.drawRect(khanh, khanhPaint);

        Paint goldBar = new Paint(Paint.ANTI_ALIAS_FLAG);
        goldBar.setColor(Color.parseColor("#EAB95C"));
        c.drawRect(pLeft, khanhBottom - 2.2f * sc, pRight, khanhBottom + 0.5f * sc, goldBar);

        float pillTop = topInsetPx + 8f * sc;
        float pillBot = topInsetPx + 37f * sc;
        RectF pillR = new RectF(50f * sc, pillTop, W - 50f * sc, pillBot);
        Paint pillBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pillBg.setShader(new LinearGradient(0, pillTop, 0, pillBot,
            Color.parseColor("#7E0E14"), Color.parseColor("#58080C"), Shader.TileMode.CLAMP));
        c.drawRoundRect(pillR, 15f * sc, 15f * sc, pillBg);

        Paint pillStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        pillStroke.setStyle(Paint.Style.STROKE);
        pillStroke.setStrokeWidth(1.5f * sc);
        pillStroke.setColor(Color.parseColor("#F5CF72"));
        c.drawRoundRect(pillR, 15f * sc, 15f * sc, pillStroke);

        float rivetY = (pillTop + pillBot) * 0.5f;
        drawGoldenRivet(c, 22f * sc, rivetY, 4.6f * sc);
        drawGoldenRivet(c, W - 22f * sc, rivetY, 4.6f * sc);

        String mottoStr = "AN KHANG  ❀  THỊNH VƯỢNG";
        if (!isSolarNY && !isLunarTet) {
            if ("summer".equals(s.seasonId)) mottoStr = "VẠN SỰ  ❀  NHƯ Ý";
            else if ("autumn".equals(s.seasonId)) mottoStr = "PHÚC LỘC  ❀  THỌ TOÀN";
            else if ("winter".equals(s.seasonId)) mottoStr = "BÌNH AN  ❀  CÁT TƯỜNG";
        }
        Paint mottoPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        mottoPaint.setTextAlign(Paint.Align.CENTER);
        mottoPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        mottoPaint.setTextSize(12.8f * sc);
        mottoPaint.setLetterSpacing(0.08f);
        mottoPaint.setColor(Color.parseColor("#FFE496"));
        c.drawText(mottoStr, W / 2f, rivetY + 4.5f * sc, mottoPaint);

        if (dayOffset != 0) {
            Paint backPill = new Paint(Paint.ANTI_ALIAS_FLAG);
            backPill.setColor(Color.argb(215, 124, 15, 22));
            c.drawRoundRect(new RectF(W / 2f - 52f * sc, pTop + 4f * sc, W / 2f + 52f * sc, pTop + 20f * sc), 8f * sc, 8f * sc, backPill);
            Paint backTxt = new Paint(Paint.ANTI_ALIAS_FLAG);
            backTxt.setTextAlign(Paint.Align.CENTER);
            backTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
            backTxt.setTextSize(9.5f * sc);
            backTxt.setColor(Color.parseColor("#FFE9A8"));
            String offStr = (dayOffset > 0 ? "+" + dayOffset : String.valueOf(dayOffset)) + "d • ↺ Hôm nay";
            c.drawText(offStr, W / 2f, pTop + 15.2f * sc, backTxt);
        }

        // 4. Concise 1-line Greeting & Top-Right "Tinh Hoa VIỆT NAM" Seal
        String greetStr = (isSolarNY || isLunarTet) ? "Chúc Mừng Năm Mới"
            : (s.holidayName != null ? s.holidayName
            : ("spring".equals(s.seasonId) ? "Xuân An Khang"
            : ("summer".equals(s.seasonId) ? "Hạ Sang Bình An"
            : ("autumn".equals(s.seasonId) ? "Thu Về Phú Quý" : "Đông Ấm An Yên"))));

        Paint grPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        grPaint.setTextAlign(Paint.Align.CENTER);
        grPaint.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD_ITALIC));
        grPaint.setTextSize(17f * sc);
        grPaint.setColor(Color.parseColor("#B51F29"));
        float grY = pTop + ((dayOffset != 0) ? 39f : 31f) * sc;
        c.drawText(ellipsize(greetStr, grPaint, 210f * sc), W / 2f - 4f * sc, grY, grPaint);

        RectF sealR = new RectF(W - 84f * sc, pTop + 8f * sc, W - 10f * sc, pTop + 42f * sc);
        Paint sealBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        sealBg.setColor(Color.argb(225, 255, 251, 242));
        c.drawRoundRect(sealR, 8f * sc, 8f * sc, sealBg);
        Paint sealSt = new Paint(Paint.ANTI_ALIAS_FLAG);
        sealSt.setStyle(Paint.Style.STROKE);
        sealSt.setStrokeWidth(1.0f * sc);
        sealSt.setColor(Color.argb(120, 204, 144, 54));
        c.drawRoundRect(sealR, 8f * sc, 8f * sc, sealSt);

        Paint sealT = new Paint(Paint.ANTI_ALIAS_FLAG);
        sealT.setTextAlign(Paint.Align.CENTER);
        sealT.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        sealT.setTextSize(7.4f * sc);
        sealT.setColor(Color.parseColor("#0E7A82"));
        c.drawText("Tinh Hoa", sealR.centerX(), sealR.top + 10.8f * sc, sealT);
        sealT.setTextSize(9.0f * sc);
        sealT.setColor(Color.parseColor("#C81D25"));
        c.drawText("VIỆT NAM", sealR.centerX(), sealR.top + 21.0f * sc, sealT);
        sealT.setTextSize(6.5f * sc);
        sealT.setColor(Color.parseColor("#8B6534"));
        c.drawText("mk-xd.com", sealR.centerX(), sealR.top + 29.5f * sc, sealT);

        // 5. Prominent Weekday Pill on Sheet + Giant Bold Solar Day Number in Open Upper Sky
        String heroWdStr = s.weekdayUpper + " • " + s.englishWeekday;
        Paint wdPillTxt = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wdPillTxt.setTextAlign(Paint.Align.CENTER);
        wdPillTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wdPillTxt.setTextSize(10.8f * sc);
        wdPillTxt.setLetterSpacing(0.06f);
        float wdW = Math.min(W - 60f * sc, wdPillTxt.measureText(heroWdStr) + 22f * sc);
        float wdTop = grY + 8f * sc;
        float wdBot = wdTop + 20f * sc;
        RectF wdRect = new RectF(W / 2f - wdW / 2f, wdTop, W / 2f + wdW / 2f, wdBot);
        Paint wdBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        wdBg.setColor(s.isFestive ? Color.argb(232, 184, 24, 32) : Color.argb(226, 255, 250, 240));
        c.drawRoundRect(wdRect, 10f * sc, 10f * sc, wdBg);
        Paint wdSt = new Paint(Paint.ANTI_ALIAS_FLAG);
        wdSt.setStyle(Paint.Style.STROKE);
        wdSt.setStrokeWidth(1.1f * sc);
        wdSt.setColor(s.isFestive ? Color.parseColor("#F3C868") : Color.argb(145, 196, 134, 42));
        c.drawRoundRect(wdRect, 10f * sc, 10f * sc, wdSt);
        wdPillTxt.setColor(s.isFestive ? Color.parseColor("#FFEBAE") : Color.parseColor("#0E6B78"));
        c.drawText(heroWdStr, W / 2f, wdRect.centerY() + 3.8f * sc, wdPillTxt);

        float heroSpan = footTop - (wdBot + 6f * sc);
        float numSize = Math.min(138f * sc, heroSpan * 0.44f);
        float numBaseline = wdBot + 6f * sc + numSize * 0.92f;
        String dayStr = String.valueOf(s.solarDay);

        Paint numHalo = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        numHalo.setTextAlign(Paint.Align.CENTER);
        numHalo.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        numHalo.setTextSize(numSize);
        numHalo.setStyle(Paint.Style.STROKE);
        numHalo.setStrokeWidth(7.5f * sc);
        numHalo.setColor(Color.argb(235, 255, 251, 243));
        c.drawText(dayStr, W / 2f, numBaseline, numHalo);

        Paint numPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        numPaint.setTextAlign(Paint.Align.CENTER);
        numPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        numPaint.setTextSize(numSize);
        numPaint.setColor(s.isFestive ? Color.parseColor("#DC2028") : Color.parseColor("#0F6F78"));
        c.drawText(dayStr, W / 2f, numBaseline, numPaint);

        float subY = numBaseline + 12f * sc;
        if (s.holidayName != null && !s.holidayName.isEmpty()) {
            Paint holP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
            holP.setTextAlign(Paint.Align.CENTER);
            holP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
            holP.setTextSize(10.5f * sc);
            String holTxt = "✦ " + ellipsize(s.holidayName.toUpperCase(VN), holP, W - 64f * sc) + " ✦";
            float hw = holP.measureText(holTxt) + 22f * sc;
            RectF hRect = new RectF(W / 2f - hw / 2f, subY, W / 2f + hw / 2f, subY + 22f * sc);
            Paint hBg = new Paint(Paint.ANTI_ALIAS_FLAG);
            hBg.setColor(Color.argb(232, 255, 246, 240));
            c.drawRoundRect(hRect, 11f * sc, 11f * sc, hBg);
            Paint hSt = new Paint(Paint.ANTI_ALIAS_FLAG);
            hSt.setStyle(Paint.Style.STROKE);
            hSt.setStrokeWidth(1.1f * sc);
            hSt.setColor(Color.argb(130, 204, 30, 39));
            c.drawRoundRect(hRect, 11f * sc, 11f * sc, hSt);
            holP.setColor(Color.parseColor("#B51F29"));
            c.drawText(holTxt, W / 2f, hRect.top + 14.8f * sc, holP);
        } else if (s.quote != null && !s.quote.isEmpty()) {
            Paint qP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
            qP.setTextAlign(Paint.Align.CENTER);
            qP.setTypeface(Typeface.create(Typeface.SERIF, Typeface.ITALIC));
            qP.setTextSize(11.4f * sc);
            qP.setColor(Color.parseColor("#4F3B2A"));
            String qTxt = ellipsize("“" + s.quote + "”", qP, W - 56f * sc);
            float qw = qP.measureText(qTxt) + 22f * sc;
            RectF qRect = new RectF(W / 2f - qw / 2f, subY, W / 2f + qw / 2f, subY + 22f * sc);
            Paint qBg = new Paint(Paint.ANTI_ALIAS_FLAG);
            qBg.setColor(Color.argb(218, 255, 252, 246));
            c.drawRoundRect(qRect, 11f * sc, 11f * sc, qBg);
            Paint qSt = new Paint(Paint.ANTI_ALIAS_FLAG);
            qSt.setStyle(Paint.Style.STROKE);
            qSt.setStrokeWidth(1.0f * sc);
            qSt.setColor(Color.argb(95, 212, 150, 56));
            c.drawRoundRect(qRect, 11f * sc, 11f * sc, qSt);
            c.drawText(qTxt, W / 2f, qRect.top + 14.8f * sc, qP);
        }

        // 6. CLASSIC 3-COLUMN VIETNAMESE BLOC FOOTER
        final float fy = footTop;
        final float footEnd = pBot - botInsetPx;
        final float col1End = 132f * sc;
        final float col2End = 242f * sc;

        Paint divDash = new Paint(Paint.ANTI_ALIAS_FLAG);
        divDash.setColor(Color.argb(75, 182, 134, 72));
        divDash.setStrokeWidth(1f * sc);
        divDash.setPathEffect(new DashPathEffect(new float[]{4f * sc, 3f * sc}, 0));
        c.drawLine(col1End, fy + 8f * sc, col1End, footEnd - 16f * sc, divDash);
        c.drawLine(col2End, fy + 8f * sc, col2End, footEnd - 16f * sc, divDash);

        // --- Column 1 (Left) ---
        float c1x = 12f * sc;
        Paint yrP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        yrP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        yrP.setTextSize(22f * sc);
        yrP.setShader(new LinearGradient(0, fy + 6f * sc, 0, fy + 30f * sc,
            Color.parseColor("#DF3B2C"), Color.parseColor("#C6841C"), Shader.TileMode.CLAMP));
        c.drawText(String.valueOf(s.solarYear), c1x, fy + 25f * sc, yrP);

        Paint smP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        smP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        smP.setTextSize(10.6f * sc);
        smP.setColor(Color.parseColor("#C81E27"));
        c.drawText(s.solarMonthUpper != null ? s.solarMonthUpper : ("THÁNG " + s.solarMonth), c1x, fy + 39f * sc, smP);

        Paint enP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        enP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        enP.setTextSize(9.4f * sc);
        enP.setColor(Color.parseColor("#D07855"));
        c.drawText(s.englishMonth != null ? s.englishMonth : "", c1x, fy + 51f * sc, enP);

        Paint lmP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        lmP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        lmP.setTextSize(8.7f * sc);
        lmP.setColor(Color.parseColor("#0E7A82"));
        c.drawText(ellipsize(s.lunarMonthUpper != null ? s.lunarMonthUpper : s.lunarMonthName, lmP, 116f * sc), c1x, fy + 65f * sc, lmP);

        Paint ccP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        ccP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        ccP.setTextSize(8.5f * sc);
        ccP.setColor(Color.parseColor("#4B392B"));
        c.drawText("▪ Tháng " + s.monthCanChi, c1x, fy + 78f * sc, ccP);
        c.drawText("▪ Ngày " + s.dayCanChi, c1x, fy + 90f * sc, ccP);
        c.drawText("▪ Giờ " + (s.firstHourCanChi != null ? s.firstHourCanChi : "Tý"), c1x, fy + 102f * sc, ccP);
        c.drawText("▪ Năm " + s.yearCanChi, c1x, fy + 114f * sc, ccP);

        // --- Column 2 (Center) ---
        float col2Cx = (col1End + col2End) * 0.5f;
        Paint wdVn = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wdVn.setTextAlign(Paint.Align.CENTER);
        wdVn.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wdVn.setTextSize(13.2f * sc);
        wdVn.setColor(Color.parseColor("#CF1F27"));
        c.drawText(s.weekdayUpper != null ? s.weekdayUpper : s.weekdayName.toUpperCase(VN), col2Cx, fy + 24f * sc, wdVn);

        Paint wdEn = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wdEn.setTextAlign(Paint.Align.CENTER);
        wdEn.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wdEn.setTextSize(8.6f * sc);
        wdEn.setColor(Color.parseColor("#D67E6A"));
        c.drawText(s.englishWeekday != null ? s.englishWeekday : "", col2Cx, fy + 37f * sc, wdEn);

        String ldStr = String.valueOf(s.lunarDay);
        boolean isLunarFest = (s.lunarDay == 1 || s.lunarDay == 15);
        Paint l3d = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        l3d.setTextAlign(Paint.Align.CENTER);
        l3d.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        l3d.setTextSize(62f * sc);
        int depthColor = isLunarFest ? Color.parseColor("#7D0E14") : Color.parseColor("#0D5A66");
        int midColor = isLunarFest ? Color.parseColor("#B51A22") : Color.parseColor("#188595");
        int faceColor = isLunarFest ? Color.parseColor("#F04E4E") : Color.parseColor("#4DC5D4");
        l3d.setColor(depthColor);
        c.drawText(ldStr, col2Cx + 3.2f * sc, fy + 100.2f * sc, l3d);
        l3d.setColor(midColor);
        c.drawText(ldStr, col2Cx + 1.6f * sc, fy + 98.6f * sc, l3d);
        l3d.setColor(faceColor);
        c.drawText(ldStr, col2Cx, fy + 97f * sc, l3d);

        Paint stMini = new Paint(Paint.ANTI_ALIAS_FLAG);
        stMini.setTextAlign(Paint.Align.CENTER);
        stMini.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        stMini.setTextSize(8.5f * sc);
        stMini.setColor("bad".equals(s.status) ? Color.parseColor("#B71F27") : Color.parseColor("#0E7A82"));
        c.drawText("ÂL • " + s.statusLabel, col2Cx, fy + 114f * sc, stMini);

        // --- Column 3 (Right) ---
        float c3x = col2End + 6f * sc;
        float c3Right = pRight - 10f * sc;
        float c3W = c3Right - c3x;

        Paint wkPill = new Paint(Paint.ANTI_ALIAS_FLAG);
        wkPill.setStyle(Paint.Style.STROKE);
        wkPill.setStrokeWidth(1.0f * sc);
        wkPill.setColor(Color.parseColor("#0E7A82"));
        RectF wkRect = new RectF(c3x, fy + 8f * sc, c3x + 60f * sc, fy + 24f * sc);
        c.drawRoundRect(wkRect, 8f * sc, 8f * sc, wkPill);

        Paint wkTxt = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wkTxt.setTextAlign(Paint.Align.CENTER);
        wkTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wkTxt.setTextSize(8.6f * sc);
        wkTxt.setColor(Color.parseColor("#0E7A82"));
        c.drawText(String.format(Locale.US, "TUẦN %02d", s.blocWeekNum), wkRect.centerX(), fy + 19.5f * sc, wkTxt);

        Paint doyTxt = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        doyTxt.setTextAlign(Paint.Align.RIGHT);
        doyTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        doyTxt.setTextSize(9.8f * sc);
        doyTxt.setColor(Color.parseColor("#C81E27"));
        c.drawText(String.format(Locale.US, "%03d", s.dayOfYear), c3Right, fy + 20f * sc, doyTxt);

        String[] wkLbls = {"T2", "T3", "T4", "T5", "T6", "T7", "CN"};
        float cellW = c3W / 7f;
        Paint wsLblP = new Paint(Paint.ANTI_ALIAS_FLAG);
        wsLblP.setTextAlign(Paint.Align.CENTER);
        wsLblP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wsLblP.setTextSize(6.8f * sc);
        Paint wsNumP = new Paint(Paint.ANTI_ALIAS_FLAG);
        wsNumP.setTextAlign(Paint.Align.CENTER);
        wsNumP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wsNumP.setTextSize(8.3f * sc);

        for (int i = 0; i < 7 && s.weekStripDays != null; i++) {
            float cx = c3x + i * cellW + cellW * 0.5f;
            boolean isCur = (i == s.todayWeekMonIdx);
            if (isCur) {
                Paint curBg = new Paint(Paint.ANTI_ALIAS_FLAG);
                curBg.setColor(Color.parseColor("#CF1F27"));
                c.drawRoundRect(new RectF(cx - 8.5f * sc, fy + 29f * sc, cx + 8.5f * sc, fy + 53f * sc), 4f * sc, 4f * sc, curBg);
                wsLblP.setColor(Color.WHITE);
                wsNumP.setColor(Color.WHITE);
            } else {
                wsLblP.setColor(i == 6 ? Color.parseColor("#CF1F27") : Color.parseColor("#8B735D"));
                wsNumP.setColor(i == 6 ? Color.parseColor("#CF1F27") : Color.parseColor("#3D2F24"));
            }
            c.drawText(wkLbls[i], cx, fy + 38f * sc, wsLblP);
            c.drawText(String.valueOf(s.weekStripDays[i]), cx, fy + 49.5f * sc, wsNumP);
        }

        Paint metaP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        metaP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        metaP.setTextSize(8.4f * sc);
        metaP.setColor(Color.parseColor("#0E7A82"));
        String elStr = (s.napAmElement != null ? "Hành " + s.napAmElement : "") + " • Trực " + s.trucName;
        c.drawText(ellipsize(elStr, metaP, c3W), c3x, fy + 67f * sc, metaP);

        metaP.setColor(Color.parseColor("#4B392B"));
        String tuStr = (s.tu28Name != null ? s.tu28Name : "") + " • ↗ " + s.departureDir;
        c.drawText(ellipsize(tuStr, metaP, c3W), c3x, fy + 80f * sc, metaP);

        Paint hdLbl = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        hdLbl.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        hdLbl.setTextSize(8.0f * sc);
        hdLbl.setColor(Color.parseColor("#B51F29"));
        c.drawText("✦ Giờ Hoàng Đạo:", c3x, fy + 93f * sc, hdLbl);

        Paint hdVal = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        hdVal.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        hdVal.setTextSize(8.0f * sc);
        hdVal.setColor(Color.parseColor("#2F241C"));
        List<String> hdLines = wrapText(s.hoangDaoHoursCompact, hdVal, c3W - (showInteractiveCorners ? 36f : 4f) * sc, 2);
        for (int i = 0; i < hdLines.size(); i++) {
            c.drawText(hdLines.get(i), c3x, fy + (104.5f + i * 11f) * sc, hdVal);
        }

        // 7. Interactive Widget Bottom Strip & 3D Curled Paper Corner
        if (showInteractiveCorners) {
            Paint navHint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
            navHint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
            navHint.setTextSize(9.5f * sc);
            navHint.setColor(Color.parseColor("#7C6853"));
            c.drawText("‹ Trước", c1x, pBot - 7f * sc, navHint);

            Paint peelLbl = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
            peelLbl.setTextAlign(Paint.Align.RIGHT);
            peelLbl.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
            peelLbl.setTextSize(9.2f * sc);
            peelLbl.setColor(Color.parseColor("#B91C1C"));
            c.drawText("Bóc tờ ›", pRight - curlSize - 5f * sc, pBot - 7f * sc, peelLbl);

            Path curlShadow = new Path();
            curlShadow.moveTo(pRight - curlSize - 4f * sc, pBot);
            curlShadow.lineTo(pRight - curlSize + 7f * sc, pBot - curlSize + 7f * sc);
            curlShadow.lineTo(pRight, pBot - curlSize - 4f * sc);
            curlShadow.close();
            Paint csPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            csPaint.setColor(Color.argb(45, 70, 48, 22));
            c.drawPath(curlShadow, csPaint);

            Path curlFlap = new Path();
            curlFlap.moveTo(pRight - curlSize, pBot);
            curlFlap.quadTo(pRight - curlSize + 5f * sc, pBot - curlSize + 5f * sc, pRight - curlSize + 10f * sc, pBot - curlSize + 10f * sc);
            curlFlap.lineTo(pRight, pBot - curlSize);
            curlFlap.close();

            Paint flapPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            flapPaint.setShader(new LinearGradient(pRight - curlSize, pBot - curlSize, pRight - 9f * sc, pBot - 9f * sc,
                Color.parseColor("#FFFFFF"), Color.parseColor("#DFD2BC"), Shader.TileMode.CLAMP));
            c.drawPath(curlFlap, flapPaint);

            Paint flapStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
            flapStroke.setStyle(Paint.Style.STROKE);
            flapStroke.setStrokeWidth(1.2f * sc);
            flapStroke.setColor(Color.parseColor("#C7B497"));
            c.drawPath(curlFlap, flapStroke);
        }
    }

    // =========================================================================
    // DRAWING HELPERS (RIVETS, MOON PHASE, ARC GAUGE, STATUS PILL, SEASONAL ART)
    // =========================================================================
    private static void drawGoldenRivet(Canvas c, float cx, float cy, float r) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setShader(new RadialGradient(cx - r * 0.3f, cy - r * 0.3f, r * 1.4f,
            Color.parseColor("#FBE8B0"), Color.parseColor("#B57512"), Shader.TileMode.CLAMP));
        c.drawCircle(cx, cy, r, p);
    }

    private static void drawMoonPhase(Canvas c, float cx, float cy, float r, int lunarDay, boolean dark) {
        Paint bg = new Paint(Paint.ANTI_ALIAS_FLAG);
        bg.setColor(dark ? Color.argb(55, 148, 163, 184) : Color.argb(65, 148, 163, 184));
        c.drawCircle(cx, cy, r, bg);

        Paint lit = new Paint(Paint.ANTI_ALIAS_FLAG);
        lit.setColor(Color.parseColor("#EBB954"));
        int d = Math.max(1, Math.min(30, lunarDay));
        if (d >= 14 && d <= 16) {
            c.drawCircle(cx, cy, r, lit);
        } else if (d > 1 && d < 30) {
            c.save();
            Path circleClip = new Path();
            circleClip.addCircle(cx, cy, r, Path.Direction.CW);
            c.clipPath(circleClip);
            // Approximate illuminated crescent/gibbous using shifted shadow disc
            c.drawCircle(cx, cy, r, lit);
            Paint shadow = new Paint(Paint.ANTI_ALIAS_FLAG);
            shadow.setColor(dark ? Color.rgb(28, 38, 56) : Color.rgb(218, 226, 236));
            float offset;
            if (d < 15) {
                // Waxing: shadow shifts left
                offset = -r * 2f * ((d - 1) / 14f);
            } else {
                // Waning: shadow shifts right
                offset = r * 2f * (1f - (d - 15) / 15f);
            }
            c.drawCircle(cx + offset, cy, r * 1.02f, shadow);
            c.restore();
        }
    }

    private static void drawMiniArcGauge(Canvas c, float cx, float cy, float r, int pct, String status, boolean dark) {
        int clamped = Math.max(0, Math.min(100, pct));
        RectF oval = new RectF(cx - r, cy - r, cx + r, cy + r);

        Paint track = new Paint(Paint.ANTI_ALIAS_FLAG);
        track.setStyle(Paint.Style.STROKE);
        track.setStrokeWidth(6.5f);
        track.setStrokeCap(Paint.Cap.ROUND);
        track.setColor(dark ? Color.argb(45, 255, 255, 255) : Color.argb(55, 148, 163, 184));
        c.drawArc(oval, 135f, 270f, false, track);

        int cStart = Color.parseColor("#22B088");
        int cEnd = Color.parseColor("#E6A92A");
        int txtCol = dark ? Color.parseColor("#4CE0B3") : Color.parseColor("#0F8E6B");
        if ("bad".equals(status) || clamped < 45) {
            cStart = Color.parseColor("#F08A4B");
            cEnd = Color.parseColor("#DC4444");
            txtCol = dark ? Color.parseColor("#FF7A7A") : Color.parseColor("#C23636");
        } else if ("neutral".equals(status) || clamped < 68) {
            cStart = Color.parseColor("#4F95D8");
            cEnd = Color.parseColor("#E5A629");
            txtCol = dark ? Color.parseColor("#7CC0FF") : Color.parseColor("#28649B");
        }

        float sweep = 270f * clamped / 100f;
        Paint prog = new Paint(Paint.ANTI_ALIAS_FLAG);
        prog.setStyle(Paint.Style.STROKE);
        prog.setStrokeWidth(6.5f);
        prog.setStrokeCap(Paint.Cap.ROUND);
        prog.setShader(new LinearGradient(oval.left, oval.bottom, oval.right, oval.top, cStart, cEnd, Shader.TileMode.CLAMP));
        c.drawArc(oval, 135f, sweep, false, prog);

        // Glowing endpoint dot
        double rad = Math.toRadians(135f + sweep);
        float dx = cx + (float) (r * Math.cos(rad));
        float dy = cy + (float) (r * Math.sin(rad));
        Paint dotFill = new Paint(Paint.ANTI_ALIAS_FLAG);
        dotFill.setColor(Color.WHITE);
        c.drawCircle(dx, dy, 4.5f, dotFill);
        Paint dotRing = new Paint(Paint.ANTI_ALIAS_FLAG);
        dotRing.setStyle(Paint.Style.STROKE);
        dotRing.setStrokeWidth(2.2f);
        dotRing.setColor(cEnd);
        c.drawCircle(dx, dy, 4.5f, dotRing);

        Paint tPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        tPaint.setTextAlign(Paint.Align.CENTER);
        tPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        tPaint.setTextSize(18f);
        tPaint.setColor(txtCol);
        c.drawText(clamped + "%", cx, cy + 6f, tPaint);
    }

    private static void drawStatusPill(Canvas c, float cx, float cy, LunarCalc.DaySummary s, boolean dark, float textSize) {
        String text;
        int bgCol, fgCol;
        if (s.holidayName != null) {
            text = "✦ " + s.holidayName;
            bgCol = dark ? Color.argb(60, 235, 87, 87) : Color.argb(35, 194, 45, 45);
            fgCol = dark ? Color.parseColor("#FF8E8E") : Color.parseColor("#B42828");
        } else if ("great".equals(s.status) || "good".equals(s.status)) {
            text = "• " + s.statusLabel + " " + s.scorePct + "%";
            bgCol = dark ? Color.argb(55, 16, 185, 129) : Color.argb(35, 15, 157, 118);
            fgCol = dark ? Color.parseColor("#4CE0B3") : Color.parseColor("#0D8A67");
        } else if ("bad".equals(s.status)) {
            text = "• " + s.statusLabel + " " + s.scorePct + "%";
            bgCol = dark ? Color.argb(55, 239, 68, 68) : Color.argb(35, 220, 84, 84);
            fgCol = dark ? Color.parseColor("#FF8A8A") : Color.parseColor("#C23636");
        } else {
            text = "• " + s.statusLabel + " " + s.scorePct + "%";
            bgCol = dark ? Color.argb(45, 148, 163, 184) : Color.argb(32, 100, 116, 139);
            fgCol = dark ? Color.parseColor("#CBD5E1") : Color.parseColor("#475569");
        }

        Paint tp = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        tp.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        tp.setTextSize(textSize);
        text = ellipsize(text, tp, 176f);
        float tw = tp.measureText(text);
        float pw = tw + 26f;
        float ph = textSize + 14f;
        RectF r = new RectF(cx - pw / 2f, cy - ph / 2f, cx + pw / 2f, cy + ph / 2f);

        Paint bp = new Paint(Paint.ANTI_ALIAS_FLAG);
        bp.setColor(bgCol);
        c.drawRoundRect(r, ph / 2f, ph / 2f, bp);

        tp.setColor(fgCol);
        tp.setTextAlign(Paint.Align.CENTER);
        c.drawText(text, cx, cy + textSize * 0.34f, tp);
    }

    private static void drawSeasonalCornerArt(Canvas c, String seasonId, int w, int h, boolean dark, float alphaScale) {
        if ("spring".equals(seasonId)) {
            // Delicate East Asian branch + 5-petal peach blossoms top-right & bottom-left
            Paint branch = new Paint(Paint.ANTI_ALIAS_FLAG);
            branch.setStyle(Paint.Style.STROKE);
            branch.setStrokeWidth(2.2f);
            branch.setColor(Color.argb((int) (75 * alphaScale), 150, 88, 72));
            Path bPath = new Path();
            bPath.moveTo(w - 110, 8);
            bPath.quadTo(w - 60, 42, w - 12, 82);
            c.drawPath(bPath, branch);
            drawBlossom(c, w - 70, 38, 12f, dark);
            drawBlossom(c, w - 36, 62, 10f, dark);
            drawBlossom(c, 36, h - 32, 9f, dark);
        } else if ("winter".equals(seasonId)) {
            // Crisp minimal snowflakes in corners
            int snowCol = dark ? Color.argb(65, 226, 240, 255) : Color.argb(85, 110, 148, 190);
            drawSnowflake(c, w - 48, 54, 15f, snowCol);
            drawSnowflake(c, w - 82, 30, 8f, snowCol);
            drawSnowflake(c, 38, h - 36, 11f, snowCol);
        } else if ("summer".equals(seasonId)) {
            // Soft jade sun-halo rays top-right
            Paint halo = new Paint(Paint.ANTI_ALIAS_FLAG);
            halo.setShader(new RadialGradient(w - 28, 28, 120f,
                Color.argb(dark ? 45 : 65, 45, 180, 155), Color.argb(0, 45, 180, 155), Shader.TileMode.CLAMP));
            c.drawCircle(w - 28, 28, 120f, halo);
        } else {
            // Autumn golden ginkgo/maple accent
            Paint leaf = new Paint(Paint.ANTI_ALIAS_FLAG);
            leaf.setColor(Color.argb(dark ? 65 : 75, 212, 149, 42));
            c.drawOval(new RectF(w - 64, 24, w - 42, 40), leaf);
            c.drawOval(new RectF(w - 40, 46, w - 22, 58), leaf);
            c.drawOval(new RectF(26, h - 42, 46, h - 28), leaf);
        }
    }

    private static void drawBlossom(Canvas c, float cx, float cy, float r, boolean dark) {
        Paint petal = new Paint(Paint.ANTI_ALIAS_FLAG);
        petal.setColor(dark ? Color.argb(95, 244, 160, 175) : Color.argb(120, 238, 130, 148));
        for (int i = 0; i < 5; i++) {
            double ang = Math.toRadians(i * 72 - 18);
            float px = cx + (float) (Math.cos(ang) * r * 0.58f);
            float py = cy + (float) (Math.sin(ang) * r * 0.58f);
            c.drawCircle(px, py, r * 0.45f, petal);
        }
        Paint core = new Paint(Paint.ANTI_ALIAS_FLAG);
        core.setColor(Color.argb(160, 235, 185, 75));
        c.drawCircle(cx, cy, r * 0.24f, core);
    }

    private static void drawSnowflake(Canvas c, float cx, float cy, float r, int color) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(color);
        p.setStrokeWidth(1.6f);
        p.setStrokeCap(Paint.Cap.ROUND);
        for (int i = 0; i < 6; i++) {
            double a = Math.toRadians(i * 60);
            float x2 = cx + (float) (Math.cos(a) * r);
            float y2 = cy + (float) (Math.sin(a) * r);
            c.drawLine(cx, cy, x2, y2, p);
        }
    }

    /**
     * Native 4K 16:9 Wall Calendar renderer for Android TV DreamService (Screensaver).
     * 54% Left Wing: HD 4-Season Tinh Hoa artwork + Prominent Thứ + Giant Solar Numeral + Quote.
     * 46% Right Wing: Crimson-Gold Clock + Lunar Day 3D + 4 Can-Chi + Hành/Trực/28 Tú + Giờ Hoàng Đạo.
     */
    public static void drawTv4kLandscape(
        Canvas c, Context ctx, LunarCalc.DaySummary s, int W, int H, String clockStr, int shiftX, int shiftY
    ) {
        if (W <= 0 || H <= 0 || s == null) return;
        final float sc = H / 1080f;

        boolean isSolarNY = (s.solarMonth == 1 && s.solarDay == 1);
        boolean isLunarTet = (s.lunarLeap == 0 && s.lunarMonth == 1 && s.lunarDay >= 1 && s.lunarDay <= 5);
        String artSeason = (isSolarNY || isLunarTet) ? "spring" : s.seasonId;

        int leftBgColor = Color.parseColor("#FDF2E0");
        if ("summer".equals(artSeason)) leftBgColor = Color.parseColor("#EEF9F6");
        else if ("winter".equals(artSeason)) leftBgColor = Color.parseColor("#EFF5FA");

        Paint bgP = new Paint(Paint.ANTI_ALIAS_FLAG);
        bgP.setColor(leftBgColor);
        c.drawRect(0, 0, W, H, bgP);

        c.save();
        c.translate(shiftX * sc, shiftY * sc);

        // Top Crimson Khánh Bar spanning full 16:9 width
        final float khanhH = 74f * sc;
        Paint khanhP = new Paint(Paint.ANTI_ALIAS_FLAG);
        khanhP.setShader(new LinearGradient(0, 0, 0, khanhH,
            Color.parseColor("#D2232A"), Color.parseColor("#8F0F15"), Shader.TileMode.CLAMP));
        c.drawRect(-30f * sc, -30f * sc, W + 30f * sc, khanhH, khanhP);

        Paint goldLine = new Paint(Paint.ANTI_ALIAS_FLAG);
        goldLine.setColor(Color.parseColor("#EAB95C"));
        c.drawRect(-30f * sc, khanhH - 3f * sc, W + 30f * sc, khanhH + 1f * sc, goldLine);

        RectF kPill = new RectF(W * 0.5f - 280f * sc, 12f * sc, W * 0.5f + 280f * sc, khanhH - 12f * sc);
        Paint kPillBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        kPillBg.setShader(new LinearGradient(0, kPill.top, 0, kPill.bottom,
            Color.parseColor("#7E0E14"), Color.parseColor("#58080C"), Shader.TileMode.CLAMP));
        c.drawRoundRect(kPill, 26f * sc, 26f * sc, kPillBg);
        Paint kPillSt = new Paint(Paint.ANTI_ALIAS_FLAG);
        kPillSt.setStyle(Paint.Style.STROKE);
        kPillSt.setStrokeWidth(2f * sc);
        kPillSt.setColor(Color.parseColor("#F5CF72"));
        c.drawRoundRect(kPill, 26f * sc, 26f * sc, kPillSt);

        String mottoStr = "AN KHANG  ❀  THỊNH VƯỢNG";
        if (!isSolarNY && !isLunarTet) {
            if ("summer".equals(s.seasonId)) mottoStr = "VẠN SỰ  ❀  NHƯ Ý";
            else if ("autumn".equals(s.seasonId)) mottoStr = "PHÚC LỘC  ❀  THỌ TOÀN";
            else if ("winter".equals(s.seasonId)) mottoStr = "BÌNH AN  ❀  CÁT TƯỜNG";
        }
        Paint mottoP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        mottoP.setTextAlign(Paint.Align.CENTER);
        mottoP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        mottoP.setTextSize(24f * sc);
        mottoP.setLetterSpacing(0.10f);
        mottoP.setColor(Color.parseColor("#FFE496"));
        c.drawText(mottoStr, W * 0.5f, kPill.centerY() + 8.5f * sc, mottoP);

        final float splitX = W * 0.54f;
        final float bodyTop = khanhH;
        final float bodyH = H - khanhH;

        // LEFT WING (54%): HD Artwork + Greeting + Prominent Thứ Pill + Giant Solar Day + Quote
        c.save();
        c.clipRect(0, bodyTop, splitX, H);
        if (ctx != null) {
            try {
                int resId = R.drawable.bg_tinhhoa_tv_spring;
                if ("summer".equals(artSeason)) resId = R.drawable.bg_tinhhoa_tv_summer;
                else if ("autumn".equals(artSeason)) resId = R.drawable.bg_tinhhoa_tv_autumn;
                else if ("winter".equals(artSeason)) resId = R.drawable.bg_tinhhoa_tv_winter;
                BitmapFactory.Options opts = new BitmapFactory.Options();
                opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
                Bitmap bgBmp = BitmapFactory.decodeResource(ctx.getResources(), resId, opts);
                if (bgBmp != null) {
                    // Cover-crop anchored at bottom so landmarks sit gracefully
                    float bw = bgBmp.getWidth();
                    float bh = bgBmp.getHeight();
                    float scale = Math.max(splitX / bw, bodyH / bh);
                    float dw = bw * scale;
                    float dh = bh * scale;
                    float dx = (splitX - dw) * 0.5f;
                    float dy = H - dh;
                    Paint imgP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
                    c.drawBitmap(bgBmp, new Rect(0, 0, bgBmp.getWidth(), bgBmp.getHeight()),
                        new RectF(dx, dy, dx + dw, dy + dh), imgP);
                    bgBmp.recycle();
                }
            } catch (Throwable ignored) {
            }
        }

        final float leftCx = splitX * 0.5f;
        String greetStr = (isSolarNY || isLunarTet) ? "Chúc Mừng Năm Mới"
            : (s.holidayName != null ? s.holidayName
            : ("spring".equals(s.seasonId) ? "Xuân An Khang"
            : ("summer".equals(s.seasonId) ? "Hạ Sang Bình An"
            : ("autumn".equals(s.seasonId) ? "Thu Về Phú Quý" : "Đông Ấm An Yên"))));
        Paint grP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        grP.setTextAlign(Paint.Align.CENTER);
        grP.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD_ITALIC));
        grP.setTextSize(38f * sc);
        grP.setColor(Color.parseColor("#B51F29"));
        c.drawText(ellipsize(greetStr, grP, splitX - 160f * sc), leftCx, bodyTop + 66f * sc, grP);

        // Prominent Thứ Pill right on the Left Calendar Wing
        String wdStr = s.weekdayUpper + " • " + s.englishWeekday;
        Paint wdTxt = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wdTxt.setTextAlign(Paint.Align.CENTER);
        wdTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wdTxt.setTextSize(26f * sc);
        wdTxt.setLetterSpacing(0.10f);
        float wdW = Math.min(splitX - 120f * sc, wdTxt.measureText(wdStr) + 56f * sc);
        RectF wdR = new RectF(leftCx - wdW * 0.5f, bodyTop + 92f * sc, leftCx + wdW * 0.5f, bodyTop + 144f * sc);
        Paint wdBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        wdBg.setColor(s.isFestive ? Color.argb(236, 184, 24, 32) : Color.argb(232, 255, 250, 240));
        c.drawRoundRect(wdR, 26f * sc, 26f * sc, wdBg);
        Paint wdSt = new Paint(Paint.ANTI_ALIAS_FLAG);
        wdSt.setStyle(Paint.Style.STROKE);
        wdSt.setStrokeWidth(2.4f * sc);
        wdSt.setColor(s.isFestive ? Color.parseColor("#F3C868") : Color.argb(160, 196, 134, 42));
        c.drawRoundRect(wdR, 26f * sc, 26f * sc, wdSt);
        wdTxt.setColor(s.isFestive ? Color.parseColor("#FFEBAE") : Color.parseColor("#0E6B78"));
        c.drawText(wdStr, leftCx, wdR.centerY() + 9.5f * sc, wdTxt);

        // Giant Crisp 4K Solar Day Number
        float numSize = 310f * sc;
        float numY = wdR.bottom + numSize * 0.90f;
        String dayStr = String.valueOf(s.solarDay);
        Paint haloP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        haloP.setTextAlign(Paint.Align.CENTER);
        haloP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        haloP.setTextSize(numSize);
        haloP.setStyle(Paint.Style.STROKE);
        haloP.setStrokeWidth(14f * sc);
        haloP.setStrokeJoin(Paint.Join.ROUND);
        haloP.setColor(Color.argb(235, 255, 252, 245));
        c.drawText(dayStr, leftCx, numY, haloP);

        Paint numP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        numP.setTextAlign(Paint.Align.CENTER);
        numP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        numP.setTextSize(numSize);
        if (s.isFestive) {
            numP.setShader(new LinearGradient(0, numY - numSize, 0, numY,
                Color.parseColor("#E3242B"), Color.parseColor("#A51018"), Shader.TileMode.CLAMP));
        } else {
            numP.setShader(new LinearGradient(0, numY - numSize, 0, numY,
                Color.parseColor("#0F7A84"), Color.parseColor("#084F5A"), Shader.TileMode.CLAMP));
        }
        c.drawText(dayStr, leftCx, numY, numP);

        // Below-Numeral Quote / Holiday Pill
        String qText = (s.holidayName != null && !s.holidayName.isEmpty())
            ? ("✦ " + s.holidayName + " ✦")
            : ("“" + s.quote + "”");
        Paint qP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        qP.setTextAlign(Paint.Align.CENTER);
        qP.setTypeface(Typeface.create(Typeface.SERIF, Typeface.ITALIC));
        qP.setTextSize(25f * sc);
        String qEllip = ellipsize(qText, qP, splitX - 140f * sc);
        float qW = qP.measureText(qEllip) + 52f * sc;
        RectF qR = new RectF(leftCx - qW * 0.5f, numY + 26f * sc, leftCx + qW * 0.5f, numY + 80f * sc);
        Paint qBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        qBg.setColor(Color.argb(228, 255, 250, 240));
        c.drawRoundRect(qR, 27f * sc, 27f * sc, qBg);
        qP.setColor(s.holidayName != null ? Color.parseColor("#B51F29") : Color.parseColor("#4D3828"));
        c.drawText(qEllip, leftCx, qR.centerY() + 8.5f * sc, qP);
        c.restore();

        // RIGHT WING (46%): Warm Silk Parchment Panel with Clock + Lunar 3D + Can Chi + Giờ Hoàng Đạo
        Paint rightBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        rightBg.setShader(new LinearGradient(splitX, bodyTop, splitX, H,
            Color.parseColor("#FFFBF2"), Color.parseColor("#F8ECD5"), Shader.TileMode.CLAMP));
        c.drawRect(splitX, bodyTop, W + 30f * sc, H + 30f * sc, rightBg);

        Paint divP = new Paint(Paint.ANTI_ALIAS_FLAG);
        divP.setColor(Color.argb(150, 208, 158, 66));
        divP.setStrokeWidth(3f * sc);
        c.drawLine(splitX, bodyTop, splitX, H, divP);

        final float rx1 = splitX + 44f * sc;
        final float rx2 = W - 44f * sc;
        final float rw = rx2 - rx1;

        // 1. Crimson-Gold Live Clock Card
        RectF clkR = new RectF(rx1, bodyTop + 36f * sc, rx2, bodyTop + 206f * sc);
        Paint clkBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        clkBg.setShader(new LinearGradient(clkR.left, clkR.top, clkR.right, clkR.bottom,
            Color.parseColor("#A8141C"), Color.parseColor("#7A0B11"), Shader.TileMode.CLAMP));
        c.drawRoundRect(clkR, 24f * sc, 24f * sc, clkBg);
        Paint clkSt = new Paint(Paint.ANTI_ALIAS_FLAG);
        clkSt.setStyle(Paint.Style.STROKE);
        clkSt.setStrokeWidth(2.4f * sc);
        clkSt.setColor(Color.parseColor("#ECC066"));
        c.drawRoundRect(clkR, 24f * sc, 24f * sc, clkSt);

        Paint clkTxt = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        clkTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        clkTxt.setTextSize(86f * sc);
        clkTxt.setColor(Color.parseColor("#FFE7A3"));
        c.drawText(clockStr != null ? clockStr : "00:00", clkR.left + 32f * sc, clkR.top + 108f * sc, clkTxt);

        Paint clkSub = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        clkSub.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        clkSub.setTextSize(22f * sc);
        clkSub.setColor(Color.argb(235, 255, 244, 222));
        c.drawText("Năm " + s.yearCanChi + " • " + s.statusLabel + " (" + s.scorePct + "%)",
            clkR.left + 32f * sc, clkR.bottom - 24f * sc, clkSub);

        // 2. Central Lunar + Solar Month Card
        RectF midR = new RectF(rx1, clkR.bottom + 28f * sc, rx2, H - 236f * sc);
        Paint midBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        midBg.setColor(Color.argb(225, 255, 252, 244));
        c.drawRoundRect(midR, 24f * sc, 24f * sc, midBg);
        Paint midSt = new Paint(Paint.ANTI_ALIAS_FLAG);
        midSt.setStyle(Paint.Style.STROKE);
        midSt.setStrokeWidth(2f * sc);
        midSt.setColor(Color.argb(120, 212, 162, 66));
        c.drawRoundRect(midR, 24f * sc, 24f * sc, midSt);

        float colSplit = midR.left + midR.width() * 0.56f;
        Paint pYr = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        pYr.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        pYr.setTextSize(52f * sc);
        pYr.setColor(Color.parseColor("#C84B1C"));
        c.drawText(String.valueOf(s.solarYear), midR.left + 28f * sc, midR.top + 68f * sc, pYr);

        Paint pSm = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        pSm.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        pSm.setTextSize(28f * sc);
        pSm.setColor(Color.parseColor("#9A1B20"));
        c.drawText(s.solarMonthUpper + " • " + s.englishMonth, midR.left + 28f * sc, midR.top + 112f * sc, pSm);

        Paint pLm = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        pLm.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        pLm.setTextSize(23f * sc);
        pLm.setColor(Color.parseColor("#0D6A74"));
        c.drawText(s.lunarMonthUpper, midR.left + 28f * sc, midR.top + 150f * sc, pLm);

        Paint pCc = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        pCc.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        pCc.setTextSize(22f * sc);
        pCc.setColor(Color.parseColor("#3A2B20"));
        String[] ccLines = {
            "• Tháng " + s.monthCanChi,
            "• Ngày " + s.dayCanChi,
            "• Giờ đầu " + s.firstHourCanChi,
            "• Hành " + s.napAmElement + " • Trực " + s.trucName,
            "• " + s.tu28Name + " • Tuần " + String.format(Locale.US, "%02d", s.blocWeekNum)
        };
        float ccY = midR.top + 198f * sc;
        for (String line : ccLines) {
            c.drawText(ellipsize(line, pCc, colSplit - midR.left - 34f * sc), midR.left + 28f * sc, ccY, pCc);
            ccY += 36f * sc;
        }

        // Right half of Mid Card: Giant 3D Turquoise Lunar Day
        float lunarCx = (colSplit + midR.right) * 0.5f;
        Paint alLbl = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        alLbl.setTextAlign(Paint.Align.CENTER);
        alLbl.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        alLbl.setTextSize(24f * sc);
        alLbl.setColor(Color.parseColor("#8C6239"));
        c.drawText("NGÀY ÂM LỊCH", lunarCx, midR.top + 78f * sc, alLbl);

        Paint lunP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        lunP.setTextAlign(Paint.Align.CENTER);
        lunP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        lunP.setTextSize(156f * sc);
        lunP.setColor(Color.parseColor("#0A586B"));
        c.drawText(String.valueOf(s.lunarDay), lunarCx + 5f * sc, midR.centerY() + 72f * sc, lunP);
        lunP.setColor((s.lunarDay == 1 || s.lunarDay == 15) ? Color.parseColor("#D62828") : Color.parseColor("#2AB7CA"));
        c.drawText(String.valueOf(s.lunarDay), lunarCx, midR.centerY() + 66f * sc, lunP);

        Paint dirP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        dirP.setTextAlign(Paint.Align.CENTER);
        dirP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        dirP.setTextSize(22f * sc);
        dirP.setColor(Color.parseColor("#9A5B10"));
        c.drawText("↗ Xuất hành: " + s.departureDir, lunarCx, midR.bottom - 34f * sc, dirP);

        // 3. Bottom Giờ Hoàng Đạo & Brand Strip
        RectF hdR = new RectF(rx1, midR.bottom + 24f * sc, rx2, H - 72f * sc);
        Paint hdBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        hdBg.setColor(Color.argb(225, 255, 251, 240));
        c.drawRoundRect(hdR, 20f * sc, 20f * sc, hdBg);
        c.drawRoundRect(hdR, 20f * sc, 20f * sc, midSt);

        Paint hdLbl = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        hdLbl.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        hdLbl.setTextSize(22f * sc);
        hdLbl.setColor(Color.parseColor("#A51C22"));
        c.drawText("✦ GIỜ HOÀNG ĐẠO TRONG NGÀY", hdR.left + 26f * sc, hdR.top + 42f * sc, hdLbl);

        Paint hdVal = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        hdVal.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        hdVal.setTextSize(25f * sc);
        hdVal.setColor(Color.parseColor("#2B1D14"));
        c.drawText(ellipsize(s.hoangDaoHoursCompact, hdVal, rw - 52f * sc), hdR.left + 26f * sc, hdR.top + 90f * sc, hdVal);

        Paint brandP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        brandP.setTextAlign(Paint.Align.CENTER);
        brandP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        brandP.setTextSize(19f * sc);
        brandP.setColor(Color.parseColor("#8B6534"));
        c.drawText("Tinh Hoa Việt Nam • Phát triển miễn phí bởi MK-XDNHA (mk-xd.com)", (rx1 + rx2) * 0.5f, H - 28f * sc, brandP);

        c.restore();
    }

    private static String ellipsize(String text, Paint paint, float maxWidth) {
        if (text == null) return "";
        if (paint.measureText(text) <= maxWidth) return text;
        int len = text.length();
        while (len > 1 && paint.measureText(text.substring(0, len) + "…") > maxWidth) {
            len--;
        }
        return text.substring(0, len) + "…";
    }

    private static List<String> wrapText(String text, Paint paint, float maxWidth, int maxLines) {
        List<String> lines = new ArrayList<>();
        if (text == null || text.isEmpty()) return lines;
        String[] words = text.split("\\s+");
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < words.length; i++) {
            String w = words[i];
            String cand = cur.length() == 0 ? w : cur + " " + w;
            if (paint.measureText(cand) <= maxWidth) {
                cur.setLength(0);
                cur.append(cand);
            } else {
                if (lines.size() == maxLines - 1) {
                    // Last allowed line: ellipsize remainder
                    StringBuilder rem = new StringBuilder(cur.length() > 0 ? cur.toString() : "");
                    for (int j = i; j < words.length; j++) {
                        if (rem.length() > 0) rem.append(" ");
                        rem.append(words[j]);
                    }
                    lines.add(ellipsize(rem.toString(), paint, maxWidth));
                    return lines;
                }
                if (cur.length() > 0) {
                    lines.add(cur.toString());
                    cur.setLength(0);
                    cur.append(w);
                } else {
                    lines.add(ellipsize(w, paint, maxWidth));
                }
            }
        }
        if (cur.length() > 0 && lines.size() < maxLines) {
            lines.add(cur.toString());
        }
        return lines;
    }
}
