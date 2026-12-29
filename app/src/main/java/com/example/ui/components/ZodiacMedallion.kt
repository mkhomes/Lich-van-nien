package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalInspectionMode
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.example.R
import com.example.core.ZodiacInfo
import com.example.ui.theme.LocalSeasonalPalette

/**
 * Circular golden lattice medallion displaying a crisp custom East Asian emblem for each of the 12 Zodiacs.
 */
@Composable
fun ZodiacMedallion(
    zodiac: ZodiacInfo,
    modifier: Modifier = Modifier,
    size: Dp = 112.dp
) {
    val palette = LocalSeasonalPalette.current
    val previewPainter = if (LocalInspectionMode.current) {
        painterResource(R.drawable.img_bagua_ornament)
    } else null

    val hanChar = when (zodiac.chiIndex) {
        0 -> "鼠"
        1 -> "牛"
        2 -> "虎"
        3 -> "貓"
        4 -> "龍"
        5 -> "蛇"
        6 -> "馬"
        7 -> "羊"
        8 -> "猴"
        9 -> "雞"
        10 -> "狗"
        else -> "豬"
    }

    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(Color(0xFFFAF6EE))
            .border(1.5.dp, palette.goldAccent.copy(alpha = 0.55f), CircleShape),
        contentAlignment = Alignment.Center
    ) {
        // Generated antique gold lattice halo
        AsyncImage(
            model = R.drawable.img_bagua_ornament,
            contentDescription = "Khung họa tiết con giáp ${zodiac.name}",
            placeholder = previewPainter,
            error = previewPainter,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )

        // Inner circular emblem badge with custom gold emblem stroke & calligraphy character
        Box(
            modifier = Modifier
                .size(size * 0.56f)
                .clip(CircleShape)
                .background(
                    Brush.radialGradient(
                        colors = listOf(Color(0xFFFFFDF8), Color(0xFFF3E7CE))
                    )
                )
                .border(1.dp, palette.goldAccent.copy(alpha = 0.65f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Canvas(modifier = Modifier.fillMaxSize().padding(6.dp)) {
                drawZodiacSilhouetteMotif(zodiac.chiIndex, palette.goldAccent.copy(alpha = 0.22f))
            }
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = hanChar,
                    fontSize = (size.value * 0.21f).sp,
                    fontWeight = FontWeight.SemiBold,
                    color = palette.primaryAccent,
                    lineHeight = (size.value * 0.23f).sp
                )
                Text(
                    text = zodiac.name.uppercase(),
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 0.8.sp
                    ),
                    color = palette.goldAccent
                )
            }
        }
    }
}

private fun DrawScope.drawZodiacSilhouetteMotif(chiIndex: Int, tint: Color) {
    val cx = size.width / 2f
    val cy = size.height / 2f
    val r = size.minDimension * 0.42f
    val stroke = Stroke(width = 2.4f, cap = StrokeCap.Round, join = StrokeJoin.Round)

    // Subtle geometric halo tailored per element group
    when (chiIndex % 4) {
        0 -> { // Thủy: gentle concentric arcs
            drawCircle(tint, radius = r, center = Offset(cx, cy), style = stroke)
            drawCircle(tint, radius = r * 0.78f, center = Offset(cx, cy), style = Stroke(width = 1.4f))
        }
        1 -> { // Thổ: grounded octagon diamond
            val path = Path().apply {
                moveTo(cx, cy - r)
                lineTo(cx + r * 0.72f, cy - r * 0.72f)
                lineTo(cx + r, cy)
                lineTo(cx + r * 0.72f, cy + r * 0.72f)
                lineTo(cx, cy + r)
                lineTo(cx - r * 0.72f, cy + r * 0.72f)
                lineTo(cx - r, cy)
                lineTo(cx - r * 0.72f, cy - r * 0.72f)
                close()
            }
            drawPath(path, tint, style = stroke)
        }
        2 -> { // Mộc: botanical crown dots around circle
            drawCircle(tint, radius = r * 0.92f, center = Offset(cx, cy), style = stroke)
            for (i in 0..7) {
                val ang = i * 45.0 * Math.PI / 180.0
                drawCircle(
                    tint,
                    radius = 2.8f,
                    center = Offset(cx + (kotlin.math.cos(ang) * r).toFloat(), cy + (kotlin.math.sin(ang) * r).toFloat())
                )
            }
        }
        else -> { // Hỏa / Kim: faceted double ring
            drawCircle(tint, radius = r, center = Offset(cx, cy), style = stroke)
            val d = r * 0.85f
            val path = Path().apply {
                moveTo(cx, cy - d)
                lineTo(cx + d, cy)
                lineTo(cx, cy + d)
                lineTo(cx - d, cy)
                close()
            }
            drawPath(path, tint, style = Stroke(width = 1.5f))
        }
    }
}
