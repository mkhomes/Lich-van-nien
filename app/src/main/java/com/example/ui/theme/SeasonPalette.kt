package com.example.ui.theme

import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import com.example.core.LunarDate
import com.example.core.SolarDate

enum class SeasonMode(val label: String) {
    SPRING("Mùa Xuân · Tết"),
    SUMMER("Mùa Hè"),
    AUTUMN("Mùa Thu"),
    WINTER("Mùa Đông · Noel")
}

enum class SpringRegion(val label: String, val flowerLabel: String) {
    NORTH("Miền Bắc", "Hoa đào"),
    SOUTH("Miền Nam", "Hoa mai")
}

@Immutable
data class SeasonalNeumorphicPalette(
    val season: SeasonMode,
    val bgTop: Color,
    val bgBottom: Color,
    val surface: Color,
    val surfaceHighlight: Color,
    val surfaceSubtle: Color,
    val lightShadow: Color,
    val darkShadow: Color,
    val borderBevel: Color,
    val primaryAccent: Color,
    val secondaryAccent: Color,
    val goldAccent: Color,
    val goodColor: Color,
    val neutralColor: Color,
    val badColor: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val textMuted: Color,
    val motifColor: Color
)

object SeasonResolver {
    fun resolveSeason(solar: SolarDate, lunar: LunarDate): SeasonMode {
        // Spring / Tet takes precedence: Lunar months 12, 1, 2
        if (lunar.month == 12 || lunar.month == 1 || lunar.month == 2) {
            return SeasonMode.SPRING
        }
        return when (solar.month) {
            4, 5, 6 -> SeasonMode.SUMMER
            7, 8, 9 -> SeasonMode.AUTUMN
            10, 11, 12 -> SeasonMode.WINTER
            else -> SeasonMode.SPRING
        }
    }

    fun isChristmasPeriod(solar: SolarDate): Boolean {
        return solar.month == 12 && solar.day in 18..27
    }

    fun paletteFor(season: SeasonMode, region: SpringRegion): SeasonalNeumorphicPalette {
        return when (season) {
            SeasonMode.SPRING -> {
                if (region == SpringRegion.NORTH) {
                    SeasonalNeumorphicPalette(
                        season = SeasonMode.SPRING,
                        bgTop = Color(0xFFFDF3F0),
                        bgBottom = Color(0xFFF4E4DF),
                        surface = Color(0xFFF8ECE8),
                        surfaceHighlight = Color(0xFFFFFAF8),
                        surfaceSubtle = Color(0xFFEEE0DB),
                        lightShadow = Color(0xFFFFFFFF),
                        darkShadow = Color(0xFFD6BCB5),
                        borderBevel = Color(0x88FFFFFF),
                        primaryAccent = Color(0xFFAD2E42),   // Lacquer crimson-peach
                        secondaryAccent = Color(0xFFE3889C), // Đào phai
                        goldAccent = Color(0xFFC89B3C),
                        goodColor = Color(0xFF1F8A70),
                        neutralColor = Color(0xFFC89B3C),
                        badColor = Color(0xFFD1495B),
                        textPrimary = Color(0xFF2E1E1E),
                        textSecondary = Color(0xFF6B5353),
                        textMuted = Color(0xFF9A8383),
                        motifColor = Color(0xFFD87A90)
                    )
                } else {
                    SeasonalNeumorphicPalette(
                        season = SeasonMode.SPRING,
                        bgTop = Color(0xFFFFF8E9),
                        bgBottom = Color(0xFFF4E7CE),
                        surface = Color(0xFFFAF0DC),
                        surfaceHighlight = Color(0xFFFFFCF3),
                        surfaceSubtle = Color(0xFFECE0C8),
                        lightShadow = Color(0xFFFFFFFF),
                        darkShadow = Color(0xFFD6C4A1),
                        borderBevel = Color(0x88FFFFFF),
                        primaryAccent = Color(0xFFA63429),   // Tết vermilion
                        secondaryAccent = Color(0xFFE5AE2D), // Mai vàng
                        goldAccent = Color(0xFFC89328),
                        goodColor = Color(0xFF1F8A70),
                        neutralColor = Color(0xFFCA8A04),
                        badColor = Color(0xFFD1495B),
                        textPrimary = Color(0xFF2E2518),
                        textSecondary = Color(0xFF6D5C43),
                        textMuted = Color(0xFF9E8E75),
                        motifColor = Color(0xFFDFAD32)
                    )
                }
            }
            SeasonMode.SUMMER -> SeasonalNeumorphicPalette(
                season = SeasonMode.SUMMER,
                bgTop = Color(0xFFF0F9F7),
                bgBottom = Color(0xFFDFEFEA),
                surface = Color(0xFFEAF5F2),
                surfaceHighlight = Color(0xFFF7FCFB),
                surfaceSubtle = Color(0xFFDCEBE7),
                lightShadow = Color(0xFFFFFFFF),
                darkShadow = Color(0xFFB8D1CA),
                borderBevel = Color(0x88FFFFFF),
                primaryAccent = Color(0xFF0E7A6D),
                secondaryAccent = Color(0xFF39A395),
                goldAccent = Color(0xFFC99B3B),
                goodColor = Color(0xFF0E8068),
                neutralColor = Color(0xFFBA8F2C),
                badColor = Color(0xFFD0525E),
                textPrimary = Color(0xFF172D2A),
                textSecondary = Color(0xFF476661),
                textMuted = Color(0xFF7B9994),
                motifColor = Color(0xFF4DA594)
            )
            SeasonMode.AUTUMN -> SeasonalNeumorphicPalette(
                season = SeasonMode.AUTUMN,
                bgTop = Color(0xFFFDF6E9),
                bgBottom = Color(0xFFF0E2CB),
                surface = Color(0xFFF7ECDA),
                surfaceHighlight = Color(0xFFFFFBF3),
                surfaceSubtle = Color(0xFFE9DAC1),
                lightShadow = Color(0xFFFFFFFF),
                darkShadow = Color(0xFFD2BE9D),
                borderBevel = Color(0x88FFFFFF),
                primaryAccent = Color(0xFF9E4B20),
                secondaryAccent = Color(0xFFD49238),
                goldAccent = Color(0xFFC48B28),
                goodColor = Color(0xFF1E846C),
                neutralColor = Color(0xFFC48B28),
                badColor = Color(0xFFC8464E),
                textPrimary = Color(0xFF2F2318),
                textSecondary = Color(0xFF6B5642),
                textMuted = Color(0xFF9B8672),
                motifColor = Color(0xFFCFA04A)
            )
            SeasonMode.WINTER -> SeasonalNeumorphicPalette(
                season = SeasonMode.WINTER,
                bgTop = Color(0xFFF2F6FB),
                bgBottom = Color(0xFFE1EAF4),
                surface = Color(0xFFECF2F8),
                surfaceHighlight = Color(0xFFF9FBFE),
                surfaceSubtle = Color(0xFFDCE5F0),
                lightShadow = Color(0xFFFFFFFF),
                darkShadow = Color(0xFFBDCAD9),
                borderBevel = Color(0xAAFFFFFF),
                primaryAccent = Color(0xFF2A5885),
                secondaryAccent = Color(0xFF5D89B3),
                goldAccent = Color(0xFFC6993A),
                goodColor = Color(0xFF1D836D),
                neutralColor = Color(0xFFC6993A),
                badColor = Color(0xFFCC4D5A),
                textPrimary = Color(0xFF182534),
                textSecondary = Color(0xFF4A5D73),
                textMuted = Color(0xFF7D90A6),
                motifColor = Color(0xFF5A7FA3)
            )
        }
    }
}

val LocalSeasonalPalette = staticCompositionLocalOf {
    SeasonResolver.paletteFor(SeasonMode.SPRING, SpringRegion.NORTH)
}
