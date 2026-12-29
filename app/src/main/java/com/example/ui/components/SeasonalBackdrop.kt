package com.example.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import com.example.ui.theme.LocalSeasonalPalette
import com.example.ui.theme.SeasonMode
import com.example.ui.theme.SpringRegion
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

private data class AmbientParticle(
    val xFrac: Float,
    val startY: Float,
    val speed: Float,
    val size: Float,
    val driftAmp: Float,
    val driftPhase: Float,
    val rotSpeed: Float,
    val alpha: Float
)

/**
 * Automatic seasonal backdrop with fine botanical corner line art & silky 60fps ambient particles.
 * Keeps contrast high and never obscures calendar numerals.
 */
@Composable
fun SeasonalBackdrop(
    springRegion: SpringRegion,
    isChristmas: Boolean,
    modifier: Modifier = Modifier
) {
    val palette = LocalSeasonalPalette.current
    val particles = remember {
        val rng = Random(2026)
        List(18) {
            AmbientParticle(
                xFrac = rng.nextFloat(),
                startY = rng.nextFloat(),
                speed = 0.045f + rng.nextFloat() * 0.065f,
                size = 5f + rng.nextFloat() * 6f,
                driftAmp = 14f + rng.nextFloat() * 22f,
                driftPhase = rng.nextFloat() * (2f * PI.toFloat()),
                rotSpeed = (if (rng.nextBoolean()) 1f else -1f) * (25f + rng.nextFloat() * 45f),
                alpha = 0.25f + rng.nextFloat() * 0.35f
            )
        }
    }

    val infiniteTransition = rememberInfiniteTransition(label = "seasonalAmbient")
    val phase by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 14000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "ambientPhase"
    )

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(
                brush = Brush.verticalGradient(
                    colors = listOf(palette.bgTop, palette.bgBottom)
                )
            )
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            when (palette.season) {
                SeasonMode.SPRING -> {
                    drawSpringBranchCorner(palette.motifColor, springRegion)
                    drawSpringPetals(particles, phase, springRegion, palette.secondaryAccent)
                }
                SeasonMode.SUMMER -> {
                    drawSummerCorner(palette.motifColor, palette.goldAccent, phase)
                }
                SeasonMode.AUTUMN -> {
                    drawAutumnCorner(palette.motifColor, palette.goldAccent)
                    drawAutumnLeaves(particles, phase, palette.secondaryAccent)
                }
                SeasonMode.WINTER -> {
                    drawWinterPineCorner(palette.motifColor, isChristmas, palette.goldAccent, phase)
                    drawSnowflakes(particles, phase)
                }
            }
        }
    }
}

private fun DrawScope.drawSpringBranchCorner(blossomColor: Color, region: SpringRegion) {
    val branchColor = Color(0xFF6E4E42).copy(alpha = 0.20f)
    val mainBranch = Path().apply {
        moveTo(size.width * 1.02f, size.height * 0.04f)
        cubicTo(
            size.width * 0.85f, size.height * 0.06f,
            size.width * 0.72f, size.height * 0.09f,
            size.width * 0.58f, size.height * 0.03f
        )
    }
    val subBranch = Path().apply {
        moveTo(size.width * 0.83f, size.height * 0.062f)
        quadraticTo(size.width * 0.77f, size.height * 0.13f, size.width * 0.70f, size.height * 0.145f)
    }
    drawPath(mainBranch, branchColor, style = Stroke(width = 3.2f, cap = StrokeCap.Round))
    drawPath(subBranch, branchColor, style = Stroke(width = 2.0f, cap = StrokeCap.Round))

    val petalTone = if (region == SpringRegion.NORTH) blossomColor.copy(alpha = 0.36f) else Color(0xFFE5AE2D).copy(alpha = 0.38f)
    val blossoms = listOf(
        Offset(size.width * 0.88f, size.height * 0.055f) to 13f,
        Offset(size.width * 0.74f, size.height * 0.075f) to 11f,
        Offset(size.width * 0.63f, size.height * 0.045f) to 9f,
        Offset(size.width * 0.79f, size.height * 0.115f) to 10f,
        Offset(size.width * 0.70f, size.height * 0.145f) to 8f
    )
    blossoms.forEach { (center, r) ->
        drawFivePetalFlower(center, r, petalTone, Color(0xFFD4A024).copy(alpha = 0.45f))
    }
}

private fun DrawScope.drawFivePetalFlower(center: Offset, radius: Float, petalColor: Color, coreColor: Color) {
    for (i in 0 until 5) {
        val angle = (i * 72f) * (PI.toFloat() / 180f)
        val px = center.x + cos(angle) * (radius * 0.68f)
        val py = center.y + sin(angle) * (radius * 0.68f)
        drawCircle(color = petalColor, radius = radius * 0.50f, center = Offset(px, py))
    }
    drawCircle(color = coreColor, radius = radius * 0.24f, center = center)
}

private fun DrawScope.drawSpringPetals(
    particles: List<AmbientParticle>,
    phase: Float,
    region: SpringRegion,
    accent: Color
) {
    val color = if (region == SpringRegion.NORTH) accent else Color(0xFFE5AE2D)
    particles.take(12).forEachIndexed { idx, p ->
        val progress = (p.startY + phase * (1f + idx % 2)) % 1f
        val x = p.xFrac * size.width + sin(progress * 2f * PI.toFloat() + p.driftPhase) * p.driftAmp
        val y = progress * (size.height + 60f) - 30f
        val rotation = phase * 360f * (if (idx % 2 == 0) 1f else -1f) + idx * 35f
        val scaleX = (0.45f + 0.55f * kotlin.math.abs(cos(progress * 4f * PI.toFloat() + p.driftPhase)))
        withTransform({
            translate(x, y)
            rotate(rotation, Offset.Zero)
            scale(scaleX, 1f, Offset.Zero)
        }) {
            val petalPath = Path().apply {
                moveTo(0f, -p.size)
                cubicTo(p.size * 0.9f, -p.size * 0.3f, p.size * 0.7f, p.size * 0.9f, 0f, p.size)
                cubicTo(-p.size * 0.7f, p.size * 0.9f, -p.size * 0.9f, -p.size * 0.3f, 0f, -p.size)
            }
            drawPath(petalPath, color.copy(alpha = p.alpha * 0.75f))
        }
    }
}

private fun DrawScope.drawSummerCorner(leafColor: Color, sunColor: Color, phase: Float) {
    // Soft morning sun glow at top-right corner
    drawCircle(
        brush = Brush.radialGradient(
            colors = listOf(sunColor.copy(alpha = 0.22f + 0.04f * sin(phase * 2 * PI.toFloat())), Color.Transparent),
            center = Offset(size.width * 0.95f, size.height * 0.02f),
            radius = size.width * 0.48f
        ),
        radius = size.width * 0.48f,
        center = Offset(size.width * 0.95f, size.height * 0.02f)
    )
    // Minimalist tropical leaf silhouette strokes
    val stroke = Stroke(width = 2.0f, cap = StrokeCap.Round)
    val leaf = Path().apply {
        moveTo(size.width * 1.02f, size.height * 0.06f)
        quadraticTo(size.width * 0.80f, size.height * 0.03f, size.width * 0.72f, size.height * 0.14f)
        quadraticTo(size.width * 0.88f, size.height * 0.14f, size.width * 1.02f, size.height * 0.06f)
    }
    drawPath(leaf, leafColor.copy(alpha = 0.11f))
    drawPath(leaf, leafColor.copy(alpha = 0.22f), style = stroke)
    drawLine(
        color = leafColor.copy(alpha = 0.20f),
        start = Offset(size.width * 1.01f, size.height * 0.06f),
        end = Offset(size.width * 0.74f, size.height * 0.132f),
        strokeWidth = 1.6f
    )
}

private fun DrawScope.drawAutumnCorner(color: Color, gold: Color) {
    // Minimalist swirling autumn cloud line in top right
    val stroke = Stroke(width = 1.8f, cap = StrokeCap.Round)
    val cloud = Path().apply {
        moveTo(size.width * 0.68f, size.height * 0.055f)
        cubicTo(size.width * 0.76f, size.height * 0.02f, size.width * 0.85f, size.height * 0.08f, size.width * 0.95f, size.height * 0.045f)
        cubicTo(size.width * 0.99f, size.height * 0.03f, size.width * 1.02f, size.height * 0.06f, size.width * 1.04f, size.height * 0.06f)
    }
    drawPath(cloud, gold.copy(alpha = 0.28f), style = stroke)
    drawCircle(color = color.copy(alpha = 0.10f), radius = 44f, center = Offset(size.width * 0.90f, size.height * 0.05f))
}

private fun DrawScope.drawAutumnLeaves(particles: List<AmbientParticle>, phase: Float, accent: Color) {
    particles.take(10).forEachIndexed { idx, p ->
        val progress = (p.startY + phase * (1f + idx % 2)) % 1f
        val x = p.xFrac * size.width + sin(progress * 2f * PI.toFloat() + p.driftPhase) * p.driftAmp * 1.2f
        val y = progress * (size.height + 60f) - 30f
        rotate(phase * 280f + idx * 40f, Offset(x, y)) {
            drawOval(
                color = accent.copy(alpha = p.alpha * 0.65f),
                topLeft = Offset(x - p.size, y - p.size * 0.45f),
                size = Size(p.size * 2f, p.size * 0.9f)
            )
        }
    }
}

private fun DrawScope.drawWinterPineCorner(color: Color, isChristmas: Boolean, gold: Color, phase: Float) {
    val branch = Path().apply {
        moveTo(size.width * 1.02f, size.height * 0.02f)
        quadraticTo(size.width * 0.82f, size.height * 0.07f, size.width * 0.67f, size.height * 0.04f)
    }
    drawPath(branch, color.copy(alpha = 0.24f), style = Stroke(width = 2.6f, cap = StrokeCap.Round))
    for (i in 0..10) {
        val t = i / 10f
        val bx = size.width * (1.0f - 0.30f * t)
        val by = size.height * (0.025f + 0.028f * sin(t * PI.toFloat()))
        drawLine(
            color = color.copy(alpha = 0.20f),
            start = Offset(bx, by),
            end = Offset(bx - 16f, by + 18f),
            strokeWidth = 1.6f,
            cap = StrokeCap.Round
        )
        drawLine(
            color = color.copy(alpha = 0.16f),
            start = Offset(bx, by),
            end = Offset(bx - 10f, by - 14f),
            strokeWidth = 1.4f,
            cap = StrokeCap.Round
        )
    }
    // Delicate starlight glint (extra warm during Christmas)
    val twinkle = 0.28f + 0.25f * kotlin.math.abs(sin(phase * 4f * PI.toFloat()))
    val starColor = if (isChristmas) gold.copy(alpha = twinkle + 0.2f) else color.copy(alpha = twinkle)
    drawTinyStar(Offset(size.width * 0.78f, size.height * 0.095f), 8f, starColor)
    if (isChristmas) {
        drawTinyStar(Offset(size.width * 0.90f, size.height * 0.11f), 6f, gold.copy(alpha = twinkle))
    }
}

private fun DrawScope.drawTinyStar(center: Offset, r: Float, color: Color) {
    drawLine(color, Offset(center.x - r, center.y), Offset(center.x + r, center.y), strokeWidth = 1.6f, cap = StrokeCap.Round)
    drawLine(color, Offset(center.x, center.y - r), Offset(center.x, center.y + r), strokeWidth = 1.6f, cap = StrokeCap.Round)
    drawCircle(color, radius = r * 0.22f, center = center)
}

private fun DrawScope.drawSnowflakes(particles: List<AmbientParticle>, phase: Float) {
    particles.forEachIndexed { idx, p ->
        val progress = (p.startY + phase * (1f + idx % 2)) % 1f
        val x = p.xFrac * size.width + sin(progress * 2f * PI.toFloat() + p.driftPhase) * (p.driftAmp * 0.75f)
        val y = progress * (size.height + 50f) - 25f
        val r = p.size * 0.42f
        drawCircle(color = Color.White.copy(alpha = p.alpha + 0.25f), radius = r, center = Offset(x, y))
        drawCircle(color = Color(0xFFB6CCE2).copy(alpha = p.alpha * 0.35f), radius = r * 1.45f, center = Offset(x, y))
    }
}
