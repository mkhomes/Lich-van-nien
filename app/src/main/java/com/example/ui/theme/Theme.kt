package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

val AppShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(28.dp),
    extraLarge = RoundedCornerShape(32.dp)
)

@Composable
fun LichVanNienTheme(
    palette: SeasonalNeumorphicPalette = SeasonResolver.paletteFor(SeasonMode.WINTER, SpringRegion.NORTH),
    content: @Composable () -> Unit
) {
    val colorScheme = lightColorScheme(
        primary = palette.primaryAccent,
        onPrimary = Color.White,
        primaryContainer = palette.surfaceHighlight,
        onPrimaryContainer = palette.textPrimary,
        secondary = palette.secondaryAccent,
        onSecondary = Color.White,
        secondaryContainer = palette.surfaceSubtle,
        onSecondaryContainer = palette.textPrimary,
        tertiary = palette.goldAccent,
        background = palette.bgTop,
        onBackground = palette.textPrimary,
        surface = palette.surface,
        onSurface = palette.textPrimary,
        surfaceVariant = palette.surfaceSubtle,
        onSurfaceVariant = palette.textSecondary,
        outline = palette.darkShadow,
        error = palette.badColor
    )

    CompositionLocalProvider(LocalSeasonalPalette provides palette) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = AppTypography,
            shapes = AppShapes,
            content = content
        )
    }
}
