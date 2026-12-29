package com.example.ui.components

import android.graphics.BlurMaskFilter
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.ui.theme.LocalSeasonalPalette
import com.example.ui.theme.SeasonalNeumorphicPalette

/**
 * True Apple-grade Soft UI / Neumorphism raised dual-shadow modifier.
 */
fun Modifier.neumorphicRaised(
    palette: SeasonalNeumorphicPalette,
    cornerRadius: Dp = 28.dp,
    offset: Dp = 5.dp,
    blurRadius: Dp = 12.dp,
    backgroundColor: Color = palette.surface
): Modifier = this
    .drawBehind {
        val radiusPx = cornerRadius.toPx()
        val offsetPx = offset.toPx()
        val blurPx = blurRadius.toPx().coerceAtLeast(1f)

        drawIntoCanvas { canvas ->
            // Top-left bright highlight shadow
            val lightPaint = Paint()
            lightPaint.asFrameworkPaint().apply {
                isAntiAlias = true
                color = android.graphics.Color.TRANSPARENT
                maskFilter = BlurMaskFilter(blurPx, BlurMaskFilter.Blur.NORMAL)
                this.color = palette.lightShadow.copy(alpha = 0.92f).toArgb()
            }
            canvas.drawRoundRect(
                left = -offsetPx,
                top = -offsetPx,
                right = size.width - offsetPx * 0.4f,
                bottom = size.height - offsetPx * 0.4f,
                radiusX = radiusPx,
                radiusY = radiusPx,
                paint = lightPaint
            )

            // Bottom-right soft ambient shadow
            val darkPaint = Paint()
            darkPaint.asFrameworkPaint().apply {
                isAntiAlias = true
                isDither = true
                color = palette.darkShadow.copy(alpha = 0.58f).toArgb()
                maskFilter = BlurMaskFilter(blurPx * 1.15f, BlurMaskFilter.Blur.NORMAL)
            }
            canvas.drawRoundRect(
                left = offsetPx * 0.35f,
                top = offsetPx * 0.35f,
                right = size.width + offsetPx,
                bottom = size.height + offsetPx,
                radiusX = radiusPx,
                radiusY = radiusPx,
                paint = darkPaint
            )
        }
    }
    .clip(RoundedCornerShape(cornerRadius))
    .background(
        brush = Brush.linearGradient(
            colors = listOf(palette.surfaceHighlight, backgroundColor)
        )
    )
    .border(
        width = 1.dp,
        brush = Brush.linearGradient(
            colors = listOf(palette.borderBevel, Color.Transparent, palette.darkShadow.copy(alpha = 0.14f))
        ),
        shape = RoundedCornerShape(cornerRadius)
    )

/**
 * True recessed / engraved Neumorphic inner tray modifier using clipped edge gradients.
 */
fun Modifier.neumorphicInset(
    palette: SeasonalNeumorphicPalette,
    cornerRadius: Dp = 22.dp,
    depth: Dp = 4.dp
): Modifier = this
    .clip(RoundedCornerShape(cornerRadius))
    .background(palette.surfaceSubtle.copy(alpha = 0.85f))
    .drawWithContent {
        drawContent()
        val rPx = cornerRadius.toPx()
        val dPx = depth.toPx()
        val path = Path().apply {
            addRoundRect(
                RoundRect(
                    left = 0f,
                    top = 0f,
                    right = size.width,
                    bottom = size.height,
                    cornerRadius = CornerRadius(rPx, rPx)
                )
            )
        }
        clipPath(path) {
            // Top inner shadow
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(palette.darkShadow.copy(alpha = 0.42f), Color.Transparent),
                    startY = 0f,
                    endY = dPx * 2.2f
                ),
                size = Size(size.width, dPx * 2.2f)
            )
            // Left inner shadow
            drawRect(
                brush = Brush.horizontalGradient(
                    colors = listOf(palette.darkShadow.copy(alpha = 0.34f), Color.Transparent),
                    startX = 0f,
                    endX = dPx * 2.0f
                ),
                size = Size(dPx * 2.0f, size.height)
            )
            // Bottom inner light rim
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.Transparent, palette.lightShadow.copy(alpha = 0.78f)),
                    startY = size.height - dPx * 1.8f,
                    endY = size.height
                ),
                topLeft = Offset(0f, size.height - dPx * 1.8f),
                size = Size(size.width, dPx * 1.8f)
            )
            // Right inner light rim
            drawRect(
                brush = Brush.horizontalGradient(
                    colors = listOf(Color.Transparent, palette.lightShadow.copy(alpha = 0.62f)),
                    startX = size.width - dPx * 1.8f,
                    endX = size.width
                ),
                topLeft = Offset(size.width - dPx * 1.8f, 0f),
                size = Size(dPx * 1.8f, size.height)
            )
        }
    }

@Composable
fun NeumorphicCard(
    modifier: Modifier = Modifier,
    cornerRadius: Dp = 30.dp,
    offset: Dp = 5.dp,
    blurRadius: Dp = 12.dp,
    contentPadding: Dp = 20.dp,
    content: @Composable ColumnScope.() -> Unit
) {
    val palette = LocalSeasonalPalette.current
    Column(
        modifier = modifier
            .neumorphicRaised(palette, cornerRadius = cornerRadius, offset = offset, blurRadius = blurRadius)
            .padding(contentPadding),
        content = content
    )
}

@Composable
fun NeumorphicPillToggle(
    options: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    testTagPrefix: String = "toggle"
) {
    val palette = LocalSeasonalPalette.current
    val count = options.size.coerceAtLeast(1)

    BoxWithConstraints(
        modifier = modifier
            .height(48.dp)
            .neumorphicInset(palette, cornerRadius = 24.dp, depth = 3.dp)
            .padding(4.dp)
    ) {
        val segmentWidth = maxWidth / count
        val thumbOffset by animateDpAsState(
            targetValue = segmentWidth * selectedIndex,
            animationSpec = spring(dampingRatio = 0.78f, stiffness = 420f),
            label = "pillThumbOffset"
        )

        // Sliding extruded pill thumb
        Box(
            modifier = Modifier
                .offset(x = thumbOffset)
                .width(segmentWidth)
                .fillMaxHeight()
                .neumorphicRaised(
                    palette = palette,
                    cornerRadius = 20.dp,
                    offset = 2.dp,
                    blurRadius = 6.dp,
                    backgroundColor = palette.surfaceHighlight
                )
        )

        Row(modifier = Modifier.fillMaxSize()) {
            options.forEachIndexed { idx, label ->
                val isSelected = idx == selectedIndex
                val textColor by animateColorAsState(
                    targetValue = if (isSelected) palette.primaryAccent else palette.textSecondary,
                    label = "toggleText"
                )
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        .clip(RoundedCornerShape(20.dp))
                        .clickable { onSelect(idx) }
                        .testTag("${testTagPrefix}_$idx"),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = label,
                        style = MaterialTheme.typography.labelLarge.copy(
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium
                        ),
                        color = textColor,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}

@Composable
fun NeumorphicBadge(
    text: String,
    accentColor: Color,
    modifier: Modifier = Modifier
) {
    val palette = LocalSeasonalPalette.current
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(50))
            .background(accentColor.copy(alpha = 0.13f))
            .border(0.8.dp, accentColor.copy(alpha = 0.35f), RoundedCornerShape(50))
            .padding(horizontal = 12.dp, vertical = 5.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
            color = accentColor.copy(alpha = 0.95f),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun NeumorphicActionButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    accentFill: Boolean = true,
    testTag: String = "action_button"
) {
    val palette = LocalSeasonalPalette.current
    val shape = RoundedCornerShape(24.dp)
    Box(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 52.dp)
            .then(
                if (accentFill) {
                    Modifier
                        .neumorphicRaised(
                            palette = palette,
                            cornerRadius = 24.dp,
                            offset = 4.dp,
                            blurRadius = 10.dp,
                            backgroundColor = palette.primaryAccent
                        )
                        .background(
                            brush = Brush.horizontalGradient(
                                colors = listOf(palette.primaryAccent, palette.primaryAccent.copy(alpha = 0.86f))
                            ),
                            shape = shape
                        )
                } else {
                    Modifier.neumorphicRaised(palette, cornerRadius = 24.dp, offset = 3.dp, blurRadius = 8.dp)
                }
            )
            .clip(shape)
            .clickable { onClick() }
            .padding(horizontal = 20.dp, vertical = 14.dp)
            .testTag(testTag),
        contentAlignment = Alignment.Center
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            Text(
                text = text,
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                color = if (accentFill) Color.White else palette.primaryAccent,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}
