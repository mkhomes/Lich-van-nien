package com.example.ui.components

import android.graphics.Paint
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.example.core.BatTrachProfile
import com.example.core.CompassDirection
import com.example.ui.theme.LocalSeasonalPalette
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * Interactive rotatable Bat Trach Feng Shui Compass (0° - 360°).
 * Users can drag directly on the dial to align the house facing direction with the 8 Du Nien sectors.
 */
@Composable
fun BaguaCompass(
    profile: BatTrachProfile,
    degrees: Float,
    onDegreesChange: (Float) -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = LocalSeasonalPalette.current
    var dragStartAngle by remember { mutableFloatStateOf(0f) }
    var startDegrees by remember { mutableFloatStateOf(degrees) }
    val activeDir = CompassDirection.fromDegrees(degrees)
    val activeDuNien = profile.getDuNien(activeDir)

    val goodColorBest = palette.goodColor
    val goodColorSoft = Color(0xFF4CA58F)
    val badColorSoft = Color(0xFFD98778)
    val badColorStrong = palette.badColor

    Box(
        modifier = modifier
            .fillMaxWidth()
            .widthIn(max = 320.dp)
            .aspectRatio(1f)
            .padding(8.dp)
            .semantics {
                contentDescription = "La bàn Bát Trạch hướng ${activeDir.label}, cung ${activeDuNien.label}, ${degrees.roundToInt()} độ"
            },
        contentAlignment = Alignment.Center
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .pointerInput(degrees) {
                    detectDragGestures(
                        onDragStart = { offset ->
                            val cx = size.width / 2f
                            val cy = size.height / 2f
                            dragStartAngle = atan2(offset.y - cy, offset.x - cx) * (180f / PI.toFloat())
                            startDegrees = degrees
                        },
                        onDrag = { change, _ ->
                            change.consume()
                            val cx = size.width / 2f
                            val cy = size.height / 2f
                            val currentAngle = atan2(change.position.y - cy, change.position.x - cx) * (180f / PI.toFloat())
                            val delta = currentAngle - dragStartAngle
                            val updated = ((startDegrees - delta) % 360f + 360f) % 360f
                            onDegreesChange(updated)
                        }
                    )
                }
        ) {
            val center = Offset(size.width / 2f, size.height / 2f)
            val outerR = size.minDimension / 2f - 4f
            val sectorOuterR = outerR * 0.86f
            val sectorInnerR = outerR * 0.36f

            // Outer recessed metallic bezel ring
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(palette.surfaceHighlight, palette.surfaceSubtle),
                    center = center,
                    radius = outerR
                ),
                radius = outerR,
                center = center
            )
            drawCircle(
                color = palette.goldAccent.copy(alpha = 0.55f),
                radius = outerR - 2f,
                center = center,
                style = Stroke(width = 3f)
            )

            // Rotate the compass rose inversely so selected `degrees` points straight UP (12 o'clock)
            rotate(-degrees, pivot = center) {
                // 8 Du Nien color-coded wedges
                profile.evaluations.forEach { eval ->
                    val startAngle = eval.direction.centerDegree - 90f - 22.5f
                    val isSelectedSector = eval.direction == activeDir
                    val baseColor = when {
                        eval.duNien.isGood && eval.duNien.rank <= 2 -> goodColorBest
                        eval.duNien.isGood -> goodColorSoft
                        eval.duNien.rank >= -2 -> badColorSoft
                        else -> badColorStrong
                    }
                    val fillAlpha = if (isSelectedSector) 0.42f else 0.18f

                    drawArc(
                        color = baseColor.copy(alpha = fillAlpha),
                        startAngle = startAngle,
                        sweepAngle = 45f,
                        useCenter = true,
                        topLeft = Offset(center.x - sectorOuterR, center.y - sectorOuterR),
                        size = Size(sectorOuterR * 2f, sectorOuterR * 2f)
                    )
                    drawArc(
                        color = if (isSelectedSector) baseColor else palette.darkShadow.copy(alpha = 0.32f),
                        startAngle = startAngle,
                        sweepAngle = 45f,
                        useCenter = true,
                        topLeft = Offset(center.x - sectorOuterR, center.y - sectorOuterR),
                        size = Size(sectorOuterR * 2f, sectorOuterR * 2f),
                        style = Stroke(width = if (isSelectedSector) 2.6f else 1.1f)
                    )
                }

                // Degree tick marks around bezel
                for (degTick in 0 until 360 step 15) {
                    val rad = (degTick - 90f) * (PI / 180.0)
                    val isMajor = degTick % 45 == 0
                    val innerTick = if (isMajor) sectorOuterR else sectorOuterR + (outerR - sectorOuterR) * 0.38f
                    val outerTick = outerR - 8f
                    drawLine(
                        color = if (isMajor) palette.goldAccent else palette.textMuted.copy(alpha = 0.55f),
                        start = Offset(center.x + (cos(rad) * innerTick).toFloat(), center.y + (sin(rad) * innerTick).toFloat()),
                        end = Offset(center.x + (cos(rad) * outerTick).toFloat(), center.y + (sin(rad) * outerTick).toFloat()),
                        strokeWidth = if (isMajor) 2.4f else 1.2f,
                        cap = StrokeCap.Round
                    )
                }

                // Direction & Du Nien labels inside each sector
                val textPaintDir = Paint().apply {
                    isAntiAlias = true
                    textAlign = Paint.Align.CENTER
                    textSize = outerR * 0.115f
                    isFakeBoldText = true
                }
                val textPaintDuNien = Paint().apply {
                    isAntiAlias = true
                    textAlign = Paint.Align.CENTER
                    textSize = outerR * 0.082f
                    isFakeBoldText = false
                }
                val textPaintDeg = Paint().apply {
                    isAntiAlias = true
                    textAlign = Paint.Align.CENTER
                    textSize = outerR * 0.072f
                    color = palette.textMuted.toArgb()
                }

                profile.evaluations.forEach { eval ->
                    val rad = (eval.direction.centerDegree - 90f) * (PI / 180.0)
                    val labelR = sectorOuterR * 0.72f
                    val lx = center.x + (cos(rad) * labelR).toFloat()
                    val ly = center.y + (sin(rad) * labelR).toFloat()

                    val degR = sectorOuterR * 1.07f
                    val dx = center.x + (cos(rad) * degR).toFloat()
                    val dy = center.y + (sin(rad) * degR).toFloat()

                    drawContext.canvas.nativeCanvas.save()
                    drawContext.canvas.nativeCanvas.translate(lx, ly)
                    drawContext.canvas.nativeCanvas.rotate(eval.direction.centerDegree)
                    textPaintDir.color = if (eval.duNien.isGood) goodColorBest.toArgb() else badColorStrong.toArgb()
                    drawContext.canvas.nativeCanvas.drawText(eval.direction.shortLabel, 0f, -4f, textPaintDir)
                    textPaintDuNien.color = palette.textPrimary.toArgb()
                    drawContext.canvas.nativeCanvas.drawText(eval.duNien.label, 0f, textPaintDuNien.textSize + 2f, textPaintDuNien)
                    drawContext.canvas.nativeCanvas.restore()

                    drawContext.canvas.nativeCanvas.drawText(
                        "${eval.direction.centerDegree.toInt()}°",
                        dx,
                        dy + textPaintDeg.textSize * 0.35f,
                        textPaintDeg
                    )
                }
            }

            // Inner raised gold medallion showing current degree & Cung Phi
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0xFFFFFDF8), palette.surface),
                    center = center,
                    radius = sectorInnerR
                ),
                radius = sectorInnerR,
                center = center
            )
            drawCircle(
                color = palette.goldAccent,
                radius = sectorInnerR,
                center = center,
                style = Stroke(width = 2.6f)
            )

            // Fixed top pointer triangle (House Facing Indicator at 12 o'clock)
            val pointerPath = Path().apply {
                moveTo(center.x, center.y - outerR - 4f)
                lineTo(center.x - 12f, center.y - outerR + 18f)
                lineTo(center.x + 12f, center.y - outerR + 18f)
                close()
            }
            drawPath(
                path = pointerPath,
                color = if (activeDuNien.isGood) goodColorBest else badColorStrong
            )

            // Center readout text
            val degPaint = Paint().apply {
                isAntiAlias = true
                textAlign = Paint.Align.CENTER
                textSize = sectorInnerR * 0.50f
                isFakeBoldText = true
                color = palette.textPrimary.toArgb()
            }
            val subPaint = Paint().apply {
                isAntiAlias = true
                textAlign = Paint.Align.CENTER
                textSize = sectorInnerR * 0.25f
                isFakeBoldText = true
                color = palette.goldAccent.toArgb()
            }
            val labelPaint = Paint().apply {
                isAntiAlias = true
                textAlign = Paint.Align.CENTER
                textSize = sectorInnerR * 0.23f
                color = (if (activeDuNien.isGood) goodColorBest else badColorStrong).toArgb()
            }
            drawContext.canvas.nativeCanvas.drawText("${degrees.roundToInt()}°", center.x, center.y + 4f, degPaint)
            drawContext.canvas.nativeCanvas.drawText("Cung ${profile.cungPhi.label}", center.x, center.y - sectorInnerR * 0.42f, subPaint)
            drawContext.canvas.nativeCanvas.drawText(activeDuNien.label, center.x, center.y + sectorInnerR * 0.44f, labelPaint)
        }
    }
}
