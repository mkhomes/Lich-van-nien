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
    // 4. WIDGET LỊCH TỜ VIỆT TỰ BÓC (3x4 / 4x4) — 400x500 ARGB_8888 (800 KB)
    //    "Tinh Hoa Việt Nam" 4-Season Scenic Bloc + Classic 3-Column Footer + 3D Curl
    // =========================================================================
    public static Bitmap renderLichVietTearBitmap(Context ctx, LunarCalc.DaySummary s, int dayOffset) {
        final int W = 400;
        final int H = 500;
        Bitmap bmp = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        // 1. Stacked Paper Block Layers at Bottom (physical sheets depth)
        Paint stackPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        Paint stackStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        stackStroke.setStyle(Paint.Style.STROKE);
        stackStroke.setStrokeWidth(1.2f);
        stackStroke.setColor(Color.parseColor("#CBBBA3"));

        RectF sheet3 = new RectF(16, 62, W - 16, H - 5);
        stackPaint.setColor(Color.parseColor("#E5DAC7"));
        c.drawRoundRect(sheet3, 18, 18, stackPaint);
        c.drawRoundRect(sheet3, 18, 18, stackStroke);

        RectF sheet2 = new RectF(12, 58, W - 12, H - 10);
        stackPaint.setColor(Color.parseColor("#F1E8D8"));
        c.drawRoundRect(sheet2, 18, 18, stackPaint);
        c.drawRoundRect(sheet2, 18, 18, stackStroke);

        // 2. Top Paper Sheet Path (with Bottom-Right Cutout for 3D Page Curl)
        final float pLeft = 8f;
        final float pTop = 52f;
        final float pRight = W - 8f;
        final float pBot = H - 14f;
        final float curlSize = 48f;

        // Exposed golden-crimson corner underneath the curled page
        Path underCorner = new Path();
        underCorner.moveTo(pRight - curlSize, pBot);
        underCorner.lineTo(pRight, pBot - curlSize);
        underCorner.lineTo(pRight, pBot - 14f);
        underCorner.quadTo(pRight, pBot, pRight - 14f, pBot);
        underCorner.close();
        Paint underPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        underPaint.setShader(new LinearGradient(pRight - curlSize, pBot - curlSize, pRight, pBot,
            Color.parseColor("#C92A2A"), Color.parseColor("#8E1519"), Shader.TileMode.CLAMP));
        c.drawPath(underCorner, underPaint);

        Path paperPath = new Path();
        paperPath.moveTo(pLeft, pTop);
        paperPath.lineTo(pRight, pTop);
        paperPath.lineTo(pRight, pBot - curlSize);
        paperPath.lineTo(pRight - curlSize, pBot);
        paperPath.lineTo(pLeft + 16f, pBot);
        paperPath.quadTo(pLeft, pBot, pLeft, pBot - 16f);
        paperPath.close();

        // Base seasonal cream fill + Tinh Hoa Viet Nam scenic drawable clipped inside paper
        boolean isSolarNY = (s.solarMonth == 1 && s.solarDay == 1);
        boolean isLunarTet = (s.lunarLeap == 0 && s.lunarMonth == 1 && s.lunarDay >= 1 && s.lunarDay <= 5);
        String artSeason = (isSolarNY || isLunarTet) ? "spring" : s.seasonId;

        int fallbackBg = Color.parseColor("#FDF2E0");
        if ("summer".equals(artSeason)) fallbackBg = Color.parseColor("#EEF9F6");
        else if ("winter".equals(artSeason)) fallbackBg = Color.parseColor("#EFF5FA");

        Paint paperPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paperPaint.setColor(fallbackBg);
        c.drawPath(paperPath, paperPaint);

        c.save();
        c.clipPath(paperPath);
        if (ctx != null) {
            try {
                int resId = R.drawable.bg_tinhhoa_spring;
                if ("summer".equals(artSeason)) resId = R.drawable.bg_tinhhoa_summer;
                else if ("autumn".equals(artSeason)) resId = R.drawable.bg_tinhhoa_autumn;
                else if ("winter".equals(artSeason)) resId = R.drawable.bg_tinhhoa_winter;
                Bitmap bgBmp = BitmapFactory.decodeResource(ctx.getResources(), resId);
                if (bgBmp != null) {
                    Paint imgPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
                    Rect srcR = new Rect(0, 0, bgBmp.getWidth(), bgBmp.getHeight());
                    RectF dstR = new RectF(pLeft, pTop, pRight, pBot);
                    c.drawBitmap(bgBmp, srcR, dstR, imgPaint);
                    bgBmp.recycle();
                }
            } catch (Throwable ignored) {
            }
        }

        // Translucent ivory wash on bottom footer band (y = 338..pBot) for razor-sharp 3-column text
        Paint footWash = new Paint(Paint.ANTI_ALIAS_FLAG);
        int footRgb = "summer".equals(artSeason) ? Color.rgb(243, 251, 249)
            : ("winter".equals(artSeason) ? Color.rgb(244, 248, 252) : Color.rgb(253, 246, 234));
        footWash.setShader(new LinearGradient(0, 336f, 0, pBot,
            Color.argb(215, Color.red(footRgb), Color.green(footRgb), Color.blue(footRgb)),
            Color.argb(252, Color.red(footRgb), Color.green(footRgb), Color.blue(footRgb)),
            Shader.TileMode.CLAMP));
        c.drawRect(pLeft, 336f, pRight, pBot, footWash);

        Paint footLine = new Paint(Paint.ANTI_ALIAS_FLAG);
        footLine.setColor(Color.argb(85, 198, 146, 68));
        footLine.setStrokeWidth(1.2f);
        c.drawLine(pLeft, 336f, pRight, 336f, footLine);
        c.restore();

        Paint paperBorder = new Paint(Paint.ANTI_ALIAS_FLAG);
        paperBorder.setStyle(Paint.Style.STROKE);
        paperBorder.setStrokeWidth(1.5f);
        paperBorder.setColor(Color.parseColor("#D9C5A3"));
        c.drawPath(paperPath, paperBorder);

        // 3. Top Crimson Khánh Bar ("AN KHANG ❀ THỊNH VƯỢNG", y = 6..54)
        RectF khanh = new RectF(8, 6, W - 8, 54);
        Paint khanhPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        khanhPaint.setShader(new LinearGradient(0, 6, 0, 54,
            Color.parseColor("#D2232A"), Color.parseColor("#921016"), Shader.TileMode.CLAMP));
        Path khanhPath = new Path();
        khanhPath.addRoundRect(khanh, new float[]{18, 18, 18, 18, 0, 0, 0, 0}, Path.Direction.CW);
        c.drawPath(khanhPath, khanhPaint);

        Paint goldBar = new Paint(Paint.ANTI_ALIAS_FLAG);
        goldBar.setColor(Color.parseColor("#EAB95C"));
        c.drawRect(8, 52, W - 8, 55, goldBar);

        // Center dark-crimson gold-rimmed motto pill
        RectF pillR = new RectF(56, 14, W - 56, 44);
        Paint pillBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pillBg.setShader(new LinearGradient(0, 14, 0, 44,
            Color.parseColor("#7E0E14"), Color.parseColor("#58080C"), Shader.TileMode.CLAMP));
        c.drawRoundRect(pillR, 15, 15, pillBg);

        Paint pillStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        pillStroke.setStyle(Paint.Style.STROKE);
        pillStroke.setStrokeWidth(1.6f);
        pillStroke.setColor(Color.parseColor("#F5CF72"));
        c.drawRoundRect(pillR, 15, 15, pillStroke);

        drawGoldenRivet(c, 26f, 29f, 5.2f);
        drawGoldenRivet(c, W - 26f, 29f, 5.2f);

        String mottoStr = "AN KHANG  ❀  THỊNH VƯỢNG";
        if (!isSolarNY && !isLunarTet) {
            if ("summer".equals(s.seasonId)) mottoStr = "VẠN SỰ  ❀  NHƯ Ý";
            else if ("autumn".equals(s.seasonId)) mottoStr = "PHÚC LỘC  ❀  THỌ TOÀN";
            else if ("winter".equals(s.seasonId)) mottoStr = "BÌNH AN  ❀  CÁT TƯỜNG";
        }
        Paint mottoPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        mottoPaint.setTextAlign(Paint.Align.CENTER);
        mottoPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        mottoPaint.setTextSize(13.5f);
        mottoPaint.setLetterSpacing(0.08f);
        mottoPaint.setColor(Color.parseColor("#FFE496"));
        c.drawText(mottoStr, W / 2f, 34f, mottoPaint);

        if (dayOffset != 0) {
            Paint backPill = new Paint(Paint.ANTI_ALIAS_FLAG);
            backPill.setColor(Color.argb(210, 124, 15, 22));
            c.drawRoundRect(new RectF(W / 2f - 52f, 56f, W / 2f + 52f, 72f), 8, 8, backPill);
            Paint backTxt = new Paint(Paint.ANTI_ALIAS_FLAG);
            backTxt.setTextAlign(Paint.Align.CENTER);
            backTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
            backTxt.setTextSize(9.8f);
            backTxt.setColor(Color.parseColor("#FFE9A8"));
            String offStr = (dayOffset > 0 ? "+" + dayOffset : String.valueOf(dayOffset)) + "d • ↺ Hôm nay";
            c.drawText(offStr, W / 2f, 67.5f, backTxt);
        }

        // 4. Calligraphic Greeting & Top-Right "Tinh Hoa VIỆT NAM" Seal
        String greetStr = (isSolarNY || isLunarTet) ? "Chúc Mừng Năm Mới"
            : (s.holidayName != null ? s.holidayName
            : ("spring".equals(s.seasonId) ? "Xuân An Khang Thịnh Vượng"
            : ("summer".equals(s.seasonId) ? "Hạ Sang Bình An"
            : ("autumn".equals(s.seasonId) ? "Thu Về Phú Quý" : "Đông Ấm Cát Tường"))));

        Paint grPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        grPaint.setTextAlign(Paint.Align.CENTER);
        grPaint.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD_ITALIC));
        grPaint.setTextSize(17f);
        grPaint.setColor(Color.parseColor("#B51F29"));
        float grY = (dayOffset != 0) ? 90f : 82f;
        c.drawText(ellipsize(greetStr, grPaint, 225f), W / 2f - 6f, grY, grPaint);

        // Mini Brand Seal top-right
        RectF sealR = new RectF(W - 88f, 60f, W - 16f, 94f);
        Paint sealBg = new Paint(Paint.ANTI_ALIAS_FLAG);
        sealBg.setColor(Color.argb(215, 255, 251, 242));
        c.drawRoundRect(sealR, 8, 8, sealBg);
        Paint sealSt = new Paint(Paint.ANTI_ALIAS_FLAG);
        sealSt.setStyle(Paint.Style.STROKE);
        sealSt.setStrokeWidth(1.0f);
        sealSt.setColor(Color.argb(120, 204, 144, 54));
        c.drawRoundRect(sealR, 8, 8, sealSt);

        Paint sealT = new Paint(Paint.ANTI_ALIAS_FLAG);
        sealT.setTextAlign(Paint.Align.CENTER);
        sealT.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        sealT.setTextSize(7.5f);
        sealT.setColor(Color.parseColor("#0E7A82"));
        c.drawText("Tinh Hoa", sealR.centerX(), sealR.top + 11f, sealT);
        sealT.setTextSize(9.2f);
        sealT.setColor(Color.parseColor("#C81D25"));
        c.drawText("VIỆT NAM", sealR.centerX(), sealR.top + 21.5f, sealT);
        sealT.setTextSize(6.6f);
        sealT.setColor(Color.parseColor("#8B6534"));
        c.drawText("mk-xd.com", sealR.centerX(), sealR.top + 30f, sealT);

        // 5. Giant Bold Solar Day Number over Scenic River Landmarks
        String dayStr = String.valueOf(s.solarDay);
        Paint numHalo = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        numHalo.setTextAlign(Paint.Align.CENTER);
        numHalo.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        numHalo.setTextSize(142f);
        numHalo.setStyle(Paint.Style.STROKE);
        numHalo.setStrokeWidth(8f);
        numHalo.setColor(Color.argb(235, 255, 251, 243));
        c.drawText(dayStr, W / 2f, 224f, numHalo);

        Paint numPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        numPaint.setTextAlign(Paint.Align.CENTER);
        numPaint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        numPaint.setTextSize(142f);
        numPaint.setColor(s.isFestive ? Color.parseColor("#DC2028") : Color.parseColor("#0F6F78"));
        c.drawText(dayStr, W / 2f, 224f, numPaint);

        // Holiday tag left of big numeral when festive
        if (s.holidayName != null && !s.holidayName.isEmpty()) {
            Paint holP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
            holP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
            holP.setTextSize(9.5f);
            String holTxt = ellipsize(s.holidayName.toUpperCase(VN), holP, 118f);
            float hw = holP.measureText(holTxt) + 14f;
            RectF hRect = new RectF(16f, 232f, 16f + hw, 250f);
            Paint hBg = new Paint(Paint.ANTI_ALIAS_FLAG);
            hBg.setColor(Color.argb(220, 255, 245, 240));
            c.drawRoundRect(hRect, 9, 9, hBg);
            Paint hSt = new Paint(Paint.ANTI_ALIAS_FLAG);
            hSt.setStyle(Paint.Style.STROKE);
            hSt.setStrokeWidth(1.0f);
            hSt.setColor(Color.argb(120, 204, 30, 39));
            c.drawRoundRect(hRect, 9, 9, hSt);
            holP.setColor(Color.parseColor("#B51F29"));
            c.drawText(holTxt, hRect.left + 7f, hRect.top + 12.5f, holP);
        }

        // 6. CLASSIC 3-COLUMN VIETNAMESE BLOC FOOTER (y = 342 .. pBot - 16)
        Paint divDash = new Paint(Paint.ANTI_ALIAS_FLAG);
        divDash.setColor(Color.argb(75, 182, 134, 72));
        divDash.setStrokeWidth(1f);
        divDash.setPathEffect(new DashPathEffect(new float[]{4, 3}, 0));
        c.drawLine(132f, 344f, 132f, pBot - 22f, divDash);
        c.drawLine(242f, 344f, 242f, pBot - 22f, divDash);

        // --- Column 1 (Left: x = 16..128) ---
        Paint yrP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        yrP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        yrP.setTextSize(22f);
        yrP.setShader(new LinearGradient(0, 344, 0, 368,
            Color.parseColor("#DF3B2C"), Color.parseColor("#C6841C"), Shader.TileMode.CLAMP));
        c.drawText(String.valueOf(s.solarYear), 16f, 363f, yrP);

        Paint smP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        smP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        smP.setTextSize(10.8f);
        smP.setColor(Color.parseColor("#C81E27"));
        c.drawText(s.solarMonthUpper != null ? s.solarMonthUpper : ("THÁNG " + s.solarMonth), 16f, 377f, smP);

        Paint enP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        enP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        enP.setTextSize(9.5f);
        enP.setColor(Color.parseColor("#D07855"));
        c.drawText(s.englishMonth != null ? s.englishMonth : "", 16f, 389f, enP);

        Paint lmP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        lmP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        lmP.setTextSize(8.8f);
        lmP.setColor(Color.parseColor("#0E7A82"));
        c.drawText(ellipsize(s.lunarMonthUpper != null ? s.lunarMonthUpper : s.lunarMonthName, lmP, 114f), 16f, 403f, lmP);

        Paint ccP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        ccP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        ccP.setTextSize(8.6f);
        ccP.setColor(Color.parseColor("#4B392B"));
        c.drawText("▪ Tháng " + s.monthCanChi, 16f, 416f, ccP);
        c.drawText("▪ Ngày " + s.dayCanChi, 16f, 428f, ccP);
        c.drawText("▪ Giờ " + (s.firstHourCanChi != null ? s.firstHourCanChi : "Tý"), 16f, 440f, ccP);
        c.drawText("▪ Năm " + s.yearCanChi, 16f, 452f, ccP);

        // --- Column 2 (Center: x = 134..240, center = 187) ---
        float col2Cx = 187f;
        Paint wdVn = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wdVn.setTextAlign(Paint.Align.CENTER);
        wdVn.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wdVn.setTextSize(13.5f);
        wdVn.setColor(Color.parseColor("#CF1F27"));
        c.drawText(s.weekdayUpper != null ? s.weekdayUpper : s.weekdayName.toUpperCase(VN), col2Cx, 361f, wdVn);

        Paint wdEn = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wdEn.setTextAlign(Paint.Align.CENTER);
        wdEn.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wdEn.setTextSize(8.8f);
        wdEn.setColor(Color.parseColor("#D67E6A"));
        c.drawText(s.englishWeekday != null ? s.englishWeekday : "", col2Cx, 374f, wdEn);

        // 3D Extruded Jade-Turquoise Lunar Day Number (crimson on Mùng 1 & Rằm)
        String ldStr = String.valueOf(s.lunarDay);
        boolean isLunarFest = (s.lunarDay == 1 || s.lunarDay == 15);
        Paint l3d = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        l3d.setTextAlign(Paint.Align.CENTER);
        l3d.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        l3d.setTextSize(62f);
        int depthColor = isLunarFest ? Color.parseColor("#7D0E14") : Color.parseColor("#0D5A66");
        int midColor = isLunarFest ? Color.parseColor("#B51A22") : Color.parseColor("#188595");
        int faceColor = isLunarFest ? Color.parseColor("#F04E4E") : Color.parseColor("#4DC5D4");
        l3d.setColor(depthColor);
        c.drawText(ldStr, col2Cx + 3.5f, 438.5f, l3d);
        l3d.setColor(midColor);
        c.drawText(ldStr, col2Cx + 1.8f, 436.8f, l3d);
        l3d.setColor(faceColor);
        c.drawText(ldStr, col2Cx, 435f, l3d);

        // Status tag under lunar number
        Paint stMini = new Paint(Paint.ANTI_ALIAS_FLAG);
        stMini.setTextAlign(Paint.Align.CENTER);
        stMini.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        stMini.setTextSize(8.5f);
        stMini.setColor("bad".equals(s.status) ? Color.parseColor("#B71F27") : Color.parseColor("#0E7A82"));
        c.drawText("ÂL • " + s.statusLabel, col2Cx, 452f, stMini);

        // --- Column 3 (Right: x = 248..388) ---
        Paint wkPill = new Paint(Paint.ANTI_ALIAS_FLAG);
        wkPill.setStyle(Paint.Style.STROKE);
        wkPill.setStrokeWidth(1.0f);
        wkPill.setColor(Color.parseColor("#0E7A82"));
        RectF wkRect = new RectF(248f, 345f, 308f, 361f);
        c.drawRoundRect(wkRect, 8, 8, wkPill);

        Paint wkTxt = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        wkTxt.setTextAlign(Paint.Align.CENTER);
        wkTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wkTxt.setTextSize(8.8f);
        wkTxt.setColor(Color.parseColor("#0E7A82"));
        c.drawText(String.format(Locale.US, "TUẦN %02d", s.blocWeekNum), wkRect.centerX(), 356.5f, wkTxt);

        Paint doyTxt = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        doyTxt.setTextAlign(Paint.Align.RIGHT);
        doyTxt.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        doyTxt.setTextSize(10f);
        doyTxt.setColor(Color.parseColor("#C81E27"));
        c.drawText(String.format(Locale.US, "%03d", s.dayOfYear), 386f, 357f, doyTxt);

        // 7-day mini week strip (Mon..Sun)
        String[] wkLbls = {"T2", "T3", "T4", "T5", "T6", "T7", "CN"};
        float stripX = 248f;
        float cellW = 138f / 7f;
        Paint wsLblP = new Paint(Paint.ANTI_ALIAS_FLAG);
        wsLblP.setTextAlign(Paint.Align.CENTER);
        wsLblP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wsLblP.setTextSize(7f);
        Paint wsNumP = new Paint(Paint.ANTI_ALIAS_FLAG);
        wsNumP.setTextAlign(Paint.Align.CENTER);
        wsNumP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        wsNumP.setTextSize(8.5f);

        for (int i = 0; i < 7 && s.weekStripDays != null; i++) {
            float cx = stripX + i * cellW + cellW * 0.5f;
            boolean isCur = (i == s.todayWeekMonIdx);
            if (isCur) {
                Paint curBg = new Paint(Paint.ANTI_ALIAS_FLAG);
                curBg.setColor(Color.parseColor("#CF1F27"));
                c.drawRoundRect(new RectF(cx - 9f, 366f, cx + 9f, 391f), 4, 4, curBg);
                wsLblP.setColor(Color.WHITE);
                wsNumP.setColor(Color.WHITE);
            } else {
                wsLblP.setColor(i == 6 ? Color.parseColor("#CF1F27") : Color.parseColor("#8B735D"));
                wsNumP.setColor(i == 6 ? Color.parseColor("#CF1F27") : Color.parseColor("#3D2F24"));
            }
            c.drawText(wkLbls[i], cx, 375f, wsLblP);
            c.drawText(String.valueOf(s.weekStripDays[i]), cx, 387f, wsNumP);
        }

        // Hành • Trực • 28 Tú
        Paint metaP = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        metaP.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        metaP.setTextSize(8.5f);
        metaP.setColor(Color.parseColor("#0E7A82"));
        String elStr = (s.napAmElement != null ? "Hành " + s.napAmElement : "")
            + " • Trực " + s.trucName;
        c.drawText(ellipsize(elStr, metaP, 138f), 248f, 405f, metaP);

        metaP.setColor(Color.parseColor("#4B392B"));
        String tuStr = (s.tu28Name != null ? s.tu28Name : "") + " • ↗ " + s.departureDir;
        c.drawText(ellipsize(tuStr, metaP, 138f), 248f, 418f, metaP);

        // Giờ Hoàng Đạo (2 compact lines, clearing peel corner)
        Paint hdLbl = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        hdLbl.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        hdLbl.setTextSize(8.2f);
        hdLbl.setColor(Color.parseColor("#B51F29"));
        c.drawText("✦ Giờ Hoàng Đạo:", 248f, 431f, hdLbl);

        Paint hdVal = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        hdVal.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        hdVal.setTextSize(8.2f);
        hdVal.setColor(Color.parseColor("#2F241C"));
        List<String> hdLines = wrapText(s.hoangDaoHoursCompact, hdVal, 110f, 2);
        for (int i = 0; i < hdLines.size(); i++) {
            c.drawText(hdLines.get(i), 248f, 443f + i * 11.5f, hdVal);
        }

        // 7. Bottom Strip & 3D Curled Paper Corner
        Paint navHint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        navHint.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        navHint.setTextSize(10f);
        navHint.setColor(Color.parseColor("#7C6853"));
        c.drawText("‹ Trước", 16f, pBot - 9f, navHint);

        Paint peelLbl = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        peelLbl.setTextAlign(Paint.Align.RIGHT);
        peelLbl.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        peelLbl.setTextSize(9.5f);
        peelLbl.setColor(Color.parseColor("#B91C1C"));
        c.drawText("Bóc tờ ›", pRight - curlSize - 5f, pBot - 9f, peelLbl);

        // 3D Page-Curl Shadow + Folded Back-Face Flap
        Path curlShadow = new Path();
        curlShadow.moveTo(pRight - curlSize - 4f, pBot);
        curlShadow.lineTo(pRight - curlSize + 8f, pBot - curlSize + 8f);
        curlShadow.lineTo(pRight, pBot - curlSize - 4f);
        curlShadow.close();
        Paint csPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        csPaint.setColor(Color.argb(45, 70, 48, 22));
        c.drawPath(curlShadow, csPaint);

        Path curlFlap = new Path();
        curlFlap.moveTo(pRight - curlSize, pBot);
        curlFlap.quadTo(pRight - curlSize + 5f, pBot - curlSize + 5f, pRight - curlSize + 11f, pBot - curlSize + 11f);
        curlFlap.lineTo(pRight, pBot - curlSize);
        curlFlap.close();

        Paint flapPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        flapPaint.setShader(new LinearGradient(pRight - curlSize, pBot - curlSize, pRight - 10f, pBot - 10f,
            Color.parseColor("#FFFFFF"), Color.parseColor("#DFD2BC"), Shader.TileMode.CLAMP));
        c.drawPath(curlFlap, flapPaint);

        Paint flapStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        flapStroke.setStyle(Paint.Style.STROKE);
        flapStroke.setStrokeWidth(1.3f);
        flapStroke.setColor(Color.parseColor("#C7B497"));
        c.drawPath(curlFlap, flapStroke);

        return bmp;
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
