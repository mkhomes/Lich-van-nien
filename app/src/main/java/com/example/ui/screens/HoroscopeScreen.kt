package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.TrendingDown
import androidx.compose.material.icons.automirrored.rounded.TrendingFlat
import androidx.compose.material.icons.automirrored.rounded.TrendingUp
import androidx.compose.material.icons.rounded.AccountBalanceWallet
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.DirectionsCar
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.HealthAndSafety
import androidx.compose.material.icons.rounded.HomeWork
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.StarOutline
import androidx.compose.material.icons.rounded.WorkOutline
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalInspectionMode
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.example.R
import com.example.core.HoroscopeResult
import com.example.core.MonthlyHighlight
import com.example.core.StarNature
import com.example.data.ProfileEntity
import com.example.ui.components.NeumorphicActionButton
import com.example.ui.components.NeumorphicBadge
import com.example.ui.components.NeumorphicCard
import com.example.ui.components.NeumorphicPillToggle
import com.example.ui.components.ZodiacMedallion
import com.example.ui.components.neumorphicInset
import com.example.ui.components.neumorphicRaised
import com.example.ui.theme.LocalSeasonalPalette

private val TARGET_YEARS = listOf(2026, 2027, 2028)

@Composable
fun HoroscopeScreen(
    result: HoroscopeResult,
    profile: ProfileEntity?,
    targetYear: Int,
    showDetail: Boolean,
    onTargetYearChange: (Int) -> Unit,
    onToggleDetail: (Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    // Handle Android back button when viewing detail screen
    BackHandler(enabled = showDetail) {
        onToggleDetail(false)
    }

    AnimatedContent(
        targetState = showDetail,
        transitionSpec = {
            if (targetState) {
                (slideInHorizontally { it / 3 } + fadeIn()) togetherWith (slideOutHorizontally { -it / 4 } + fadeOut())
            } else {
                (slideInHorizontally { -it / 3 } + fadeIn()) togetherWith (slideOutHorizontally { it / 4 } + fadeOut())
            }
        },
        label = "horoscopeScreenSwitch",
        modifier = modifier.fillMaxSize()
    ) { detail ->
        if (!detail) {
            HoroscopeOverviewScreen(
                result = result,
                profile = profile,
                targetYear = targetYear,
                onTargetYearChange = onTargetYearChange,
                onOpenDetail = { onToggleDetail(true) }
            )
        } else {
            HoroscopeDetailScreen(
                result = result,
                profile = profile,
                targetYear = targetYear,
                onTargetYearChange = onTargetYearChange,
                onBack = { onToggleDetail(false) }
            )
        }
    }
}

@Composable
private fun HoroscopeOverviewScreen(
    result: HoroscopeResult,
    profile: ProfileEntity?,
    targetYear: Int,
    onTargetYearChange: (Int) -> Unit,
    onOpenDetail: () -> Unit
) {
    val palette = LocalSeasonalPalette.current
    val yearOptions = listOf("2026 B.Ngọ", "2027 Đ.Mùi", "2028 M.Thân")
    val selectedYearIdx = TARGET_YEARS.indexOf(targetYear).coerceAtLeast(1)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 18.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Top title badge
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    NeumorphicBadge(
                        text = "TỬ VI VẬN HẠN THEO TUỔI",
                        accentColor = palette.goldAccent
                    )
                    if (profile != null) {
                        Text(
                            text = "${profile.name} · ${profile.genderEnum().label}",
                            style = MaterialTheme.typography.labelMedium,
                            color = palette.textSecondary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }

                NeumorphicPillToggle(
                    options = yearOptions,
                    selectedIndex = selectedYearIdx,
                    onSelect = { onTargetYearChange(TARGET_YEARS[it]) },
                    modifier = Modifier.fillMaxWidth(),
                    testTagPrefix = "horoscope_year"
                )
            }
        }

        // Hero Quick Summary Card with Zodiac Medallion
        item {
            NeumorphicCard(cornerRadius = 32.dp, offset = 6.dp, blurRadius = 14.dp, contentPadding = 20.dp) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = "${result.targetYear} - NĂM ${result.targetYearCanChi.uppercase()}",
                            style = MaterialTheme.typography.labelLarge.copy(
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.6.sp
                            ),
                            color = palette.goldAccent
                        )
                        Text(
                            text = "Tuổi ${result.birthCanChi}",
                            style = MaterialTheme.typography.displayMedium,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "${result.birthLunarYear} • ${result.lunarAge} tuổi âm lịch",
                            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium),
                            color = palette.textSecondary
                        )
                        Spacer(Modifier.height(2.dp))
                        NeumorphicBadge(
                            text = "Mệnh ${result.napAm}",
                            accentColor = palette.primaryAccent
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    ZodiacMedallion(
                        zodiac = result.zodiac,
                        size = 114.dp
                    )
                }

                Spacer(Modifier.height(14.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
                        .padding(12.dp)
                ) {
                    Text(
                        text = result.zodiac.traits,
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )
                }
            }
        }

        // Central Highlight Card: "Năm mới, tuổi của bạn có gì nổi bật?"
        item {
            NeumorphicCard(cornerRadius = 30.dp, contentPadding = 20.dp) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.AutoAwesome,
                        contentDescription = null,
                        tint = palette.goldAccent,
                        modifier = Modifier.size(20.dp)
                    )
                    Text(
                        text = "Năm mới, tuổi của bạn có gì nổi bật?",
                        style = MaterialTheme.typography.headlineMedium,
                        color = palette.textPrimary
                    )
                }

                Spacer(Modifier.height(14.dp))

                HighlightAspectRow(
                    icon = Icons.Rounded.Favorite,
                    title = "Tình cảm",
                    description = result.highlightLove,
                    iconTint = palette.goldAccent
                )
                Spacer(Modifier.height(12.dp))
                HighlightAspectRow(
                    icon = Icons.Rounded.WorkOutline,
                    title = "Công việc",
                    description = result.highlightCareer,
                    iconTint = palette.goldAccent
                )
                Spacer(Modifier.height(12.dp))
                HighlightAspectRow(
                    icon = Icons.Rounded.HomeWork,
                    title = "Nhà cửa và tài sản",
                    description = result.highlightHomeWealth,
                    iconTint = palette.goldAccent
                )
            }
        }

        // Prominent CTA Button to open Screen 2
        item {
            NeumorphicActionButton(
                text = "Khám phá vận hạn của bạn  ›",
                onClick = onOpenDetail,
                accentFill = true,
                testTag = "explore_horoscope_button"
            )
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun HighlightAspectRow(
    icon: ImageVector,
    title: String,
    description: String,
    iconTint: Color
) {
    val palette = LocalSeasonalPalette.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .neumorphicInset(palette, cornerRadius = 18.dp, depth = 2.dp)
            .padding(14.dp),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(iconTint.copy(alpha = 0.16f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = title,
                tint = iconTint,
                modifier = Modifier.size(20.dp)
            )
        }
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                color = palette.textPrimary
            )
            Text(
                text = description,
                style = MaterialTheme.typography.bodySmall,
                color = palette.textSecondary
            )
        }
    }
}

@Composable
private fun HoroscopeDetailScreen(
    result: HoroscopeResult,
    profile: ProfileEntity?,
    targetYear: Int,
    onTargetYearChange: (Int) -> Unit,
    onBack: () -> Unit
) {
    val palette = LocalSeasonalPalette.current
    val yearOptions = listOf("2026 B.Ngọ", "2027 Đ.Mùi", "2028 M.Thân")
    val selectedYearIdx = TARGET_YEARS.indexOf(targetYear).coerceAtLeast(1)
    val previewPainter = if (LocalInspectionMode.current) {
        painterResource(R.drawable.img_cloud_backdrop)
    } else null

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 18.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Header with Back + Year Switcher
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier.testTag("horoscope_back_button")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Quay lại",
                            tint = palette.textPrimary
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Luận giải Tử Vi ${result.targetYear}",
                            style = MaterialTheme.typography.headlineMedium,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "Tuổi ${result.birthCanChi} (${result.birthLunarYear}) · ${profile?.genderEnum()?.label ?: "Nam"}",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary
                        )
                    }
                    ZodiacMedallion(zodiac = result.zodiac, size = 48.dp)
                }

                NeumorphicPillToggle(
                    options = yearOptions,
                    selectedIndex = selectedYearIdx,
                    onSelect = { onTargetYearChange(TARGET_YEARS[it]) },
                    modifier = Modifier.fillMaxWidth(),
                    testTagPrefix = "horoscope_detail_year"
                )
            }
        }

        // Card 1: "Tổng quan năm [Năm] của bạn" on imperial cloud parchment backdrop
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .neumorphicRaised(palette, cornerRadius = 30.dp, offset = 5.dp, blurRadius = 12.dp)
                    .clip(RoundedCornerShape(30.dp))
            ) {
                AsyncImage(
                    model = R.drawable.img_cloud_backdrop,
                    contentDescription = "Nền hoa văn mây cổ điển",
                    placeholder = previewPainter,
                    error = previewPainter,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.matchParentSize()
                )
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "Tổng quan năm ${result.targetYear} của bạn",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = Color(0xFF4A3621)
                    )

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        val ratingColor = when {
                            result.stars >= 4 -> palette.goodColor
                            result.stars == 3 -> palette.goldAccent
                            else -> palette.badColor
                        }
                        NeumorphicBadge(text = result.ratingLabel, accentColor = ratingColor)

                        Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                            for (i in 1..5) {
                                Icon(
                                    imageVector = if (i <= result.stars) Icons.Rounded.Star else Icons.Rounded.StarOutline,
                                    contentDescription = null,
                                    tint = if (i <= result.stars) Color(0xFFD99A1E) else Color(0xFFCCB88C),
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                        }
                    }

                    Text(
                        text = result.overviewAdvice,
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color(0xFF3A2D1F)
                    )
                }
            }
        }

        // Card 2: Luận giải chi tiết & So sánh + Đại vận + Cửu Diệu + Tam Tai / Kim Lâu / Hoang Ốc
        item {
            NeumorphicCard(cornerRadius = 30.dp, contentPadding = 18.dp) {
                Text(
                    text = "Luận giải chi tiết & So sánh",
                    style = MaterialTheme.typography.headlineMedium,
                    color = palette.textPrimary
                )
                Spacer(Modifier.height(10.dp))

                // Comparison badge vs previous year
                val compColor = when {
                    result.comparisonDelta >= 3 -> palette.goodColor
                    result.comparisonDelta <= -3 -> palette.badColor
                    else -> palette.goldAccent
                }
                val compIcon = when {
                    result.comparisonDelta >= 3 -> Icons.AutoMirrored.Rounded.TrendingUp
                    result.comparisonDelta <= -3 -> Icons.AutoMirrored.Rounded.TrendingDown
                    else -> Icons.AutoMirrored.Rounded.TrendingFlat
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(compColor.copy(alpha = 0.12f))
                        .border(0.8.dp, compColor.copy(alpha = 0.35f), RoundedCornerShape(14.dp))
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(imageVector = compIcon, contentDescription = null, tint = compColor, modifier = Modifier.size(18.dp))
                    Text(
                        text = result.comparisonBadge,
                        style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                        color = compColor
                    )
                }

                Spacer(Modifier.height(14.dp))

                // Đại vận 10 năm progress
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
                        .padding(12.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "Đại vận ${result.decadeRange}",
                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                color = palette.textPrimary
                            )
                            Text(
                                text = "Năm thứ ${result.yearInDecade}/10",
                                style = MaterialTheme.typography.labelLarge,
                                color = palette.primaryAccent
                            )
                        }
                        LinearProgressIndicator(
                            progress = { result.yearInDecade / 10f },
                            color = palette.goldAccent,
                            trackColor = palette.darkShadow.copy(alpha = 0.25f),
                            modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp))
                        )
                        Text(
                            text = result.decadeAdvice,
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary
                        )
                    }
                }

                Spacer(Modifier.height(12.dp))

                // Cửu Diệu Star + Hạn tuổi grid (Tam Tai / Kim Lâu / Hoang Ốc)
                val starColor = when (result.cuuDieuStar.nature) {
                    StarNature.CAT -> palette.goodColor
                    StarNature.BINH -> palette.goldAccent
                    StarNature.HUNG -> palette.badColor
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Sao chiếu mệnh (Cửu Diệu)",
                            style = MaterialTheme.typography.labelSmall,
                            color = palette.textMuted
                        )
                        Text(
                            text = "Sao ${result.cuuDieuStar.name}",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = palette.textPrimary
                        )
                        Text(
                            text = result.cuuDieuStar.description,
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary
                        )
                    }
                    Spacer(Modifier.width(8.dp))
                    NeumorphicBadge(text = result.cuuDieuStar.nature.label, accentColor = starColor)
                }

                Spacer(Modifier.height(10.dp))

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    HanBadgeRow(
                        label = "Tam Tai",
                        value = result.tamTaiStatus,
                        isGood = !result.isTamTai
                    )
                    HanBadgeRow(
                        label = "Kim Lâu",
                        value = result.kimLauStatus,
                        isGood = !result.isKimLau
                    )
                    HanBadgeRow(
                        label = "Hoang Ốc",
                        value = result.hoangOcStatus,
                        isGood = result.isHoangOcGood
                    )
                }

                Spacer(Modifier.height(14.dp))

                // Detailed 4 aspects
                DetailAspectBlock(Icons.Rounded.HealthAndSafety, "Sức khỏe", result.detailHealth, palette.goodColor)
                Spacer(Modifier.height(8.dp))
                DetailAspectBlock(Icons.Rounded.AccountBalanceWallet, "Công danh & Tài lộc", result.detailCareerFinance, palette.goldAccent)
                Spacer(Modifier.height(8.dp))
                DetailAspectBlock(Icons.Rounded.Favorite, "Tình cảm & Gia đạo", result.detailLove, palette.primaryAccent)
                Spacer(Modifier.height(8.dp))
                DetailAspectBlock(Icons.Rounded.DirectionsCar, "Đi lại & Xuất hành", result.detailTravel, palette.secondaryAccent)
            }
        }

        // Card 3: Notable Lunar Months
        item {
            NeumorphicCard(cornerRadius = 30.dp, contentPadding = 18.dp) {
                Text(
                    text = "Tháng âm lịch đáng chú ý",
                    style = MaterialTheme.typography.headlineMedium,
                    color = palette.textPrimary
                )
                Spacer(Modifier.height(12.dp))

                Text(
                    text = "Tháng vượng cát (tốt cho khởi sự)",
                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                    color = palette.goodColor
                )
                Spacer(Modifier.height(6.dp))
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    result.goodMonths.forEach { m -> MonthHighlightRow(m) }
                }

                Spacer(Modifier.height(14.dp))

                Text(
                    text = "Tháng cần lưu ý đề phòng",
                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                    color = palette.badColor
                )
                Spacer(Modifier.height(6.dp))
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    result.cautionMonths.forEach { m -> MonthHighlightRow(m) }
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun HanBadgeRow(label: String, value: String, isGood: Boolean) {
    val palette = LocalSeasonalPalette.current
    val tint = if (isGood) palette.goodColor else palette.badColor
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(tint.copy(alpha = 0.09f))
            .padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.Top
    ) {
        Text(
            text = "$label: ",
            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
            color = tint
        )
        Text(
            text = value,
            style = MaterialTheme.typography.bodySmall,
            color = palette.textPrimary,
            modifier = Modifier.weight(1f)
        )
    }
}

@Composable
private fun DetailAspectBlock(icon: ImageVector, title: String, content: String, tint: Color) {
    val palette = LocalSeasonalPalette.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
            .padding(12.dp),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Icon(imageVector = icon, contentDescription = title, tint = tint, modifier = Modifier.size(18.dp).padding(top = 2.dp))
        Column(verticalArrangement = Arrangement.spacedBy(2.dp), modifier = Modifier.weight(1f)) {
            Text(text = title, style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold), color = palette.textPrimary)
            Text(text = content, style = MaterialTheme.typography.bodySmall, color = palette.textSecondary)
        }
    }
}

@Composable
private fun MonthHighlightRow(item: MonthlyHighlight) {
    val palette = LocalSeasonalPalette.current
    val color = if (item.isGood) palette.goodColor else palette.badColor
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .neumorphicInset(palette, cornerRadius = 14.dp, depth = 2.dp)
            .padding(horizontal = 12.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(CircleShape)
                .background(color.copy(alpha = 0.16f)),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "T${item.lunarMonth}",
                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold, fontSize = 12.sp),
                color = color
            )
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = "Tháng ${item.lunarMonth} Âm (${item.canChiMonth})",
                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                color = palette.textPrimary
            )
            Text(
                text = item.note,
                style = MaterialTheme.typography.bodySmall,
                color = palette.textSecondary
            )
        }
    }
}
