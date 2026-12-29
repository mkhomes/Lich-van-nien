package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.material.icons.rounded.Architecture
import androidx.compose.material.icons.rounded.CompassCalibration
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.core.BatTrachEngine
import com.example.core.BatTrachProfile
import com.example.core.CompassDirection
import com.example.core.DirectionEvaluation
import com.example.core.HoroscopeEngine
import com.example.core.VietnameseLunarEngine
import com.example.data.ProfileEntity
import com.example.ui.components.BaguaCompass
import com.example.ui.components.NeumorphicBadge
import com.example.ui.components.NeumorphicCard
import com.example.ui.components.neumorphicInset
import com.example.ui.components.neumorphicRaised
import com.example.ui.theme.LocalSeasonalPalette
import kotlin.math.roundToInt

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FengShuiScreen(
    profile: ProfileEntity?,
    batTrach: BatTrachProfile,
    compassDegrees: Float,
    onDegreesChange: (Float) -> Unit,
    onSnapDirection: (CompassDirection) -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = LocalSeasonalPalette.current
    val birthLunarYear = remember(profile) { profile?.resolveBirthLunarYear() ?: 1980 }
    val birthCanChi = remember(birthLunarYear) { VietnameseLunarEngine.getCanChiYear(birthLunarYear) }
    val napAm = remember(birthLunarYear) { HoroscopeEngine.getNapAm(birthLunarYear).first }
    val activeDir = CompassDirection.fromDegrees(compassDegrees)
    val activeDuNien = batTrach.getDuNien(activeDir)
    val (houseAssessment, recommendations) = remember(batTrach, activeDir) {
        BatTrachEngine.buildArchitecturalAdvice(batTrach, activeDir)
    }
    val remedy = remember(batTrach, activeDir) {
        BatTrachEngine.getRemedyForHouse(batTrach, activeDir)
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 18.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Header + Quái Mệnh Summary Card
        item {
            NeumorphicCard(cornerRadius = 30.dp, contentPadding = 18.dp) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = "Phong Thủy Bát Trạch",
                            style = MaterialTheme.typography.headlineLarge,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "${profile?.name ?: "Gia chủ"} · $birthCanChi ($birthLunarYear) · ${profile?.genderEnum()?.label ?: "Nam"}",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    NeumorphicBadge(
                        text = batTrach.groupName,
                        accentColor = if (batTrach.cungPhi.isEastGroup) palette.goodColor else palette.goldAccent
                    )
                }

                Spacer(Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    InfoPillBox(
                        label = "Cung Phi (Quái)",
                        value = "${batTrach.cungPhi.label} (Số ${batTrach.cungPhi.number})",
                        modifier = Modifier.weight(1f)
                    )
                    InfoPillBox(
                        label = "Ngũ hành nạp âm",
                        value = napAm,
                        modifier = Modifier.weight(1f)
                    )
                }
                Spacer(Modifier.height(8.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    InfoPillBox(
                        label = "Hành cung phi",
                        value = batTrach.cungPhi.element,
                        modifier = Modifier.weight(1f)
                    )
                    InfoPillBox(
                        label = "Con số may mắn",
                        value = batTrach.cungPhi.luckyNumbers,
                        modifier = Modifier.weight(1f)
                    )
                }
                Spacer(Modifier.height(8.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .neumorphicInset(palette, cornerRadius = 14.dp, depth = 2.dp)
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Text(
                        text = "Màu sắc hợp mệnh: ${batTrach.cungPhi.luckyColors}",
                        style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium),
                        color = palette.textSecondary
                    )
                }
            }
        }

        // Interactive Rotatable Bat Trach Compass Card
        item {
            NeumorphicCard(cornerRadius = 32.dp, contentPadding = 18.dp) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(
                            imageVector = Icons.Rounded.CompassCalibration,
                            contentDescription = null,
                            tint = palette.primaryAccent,
                            modifier = Modifier.size(20.dp)
                        )
                        Text(
                            text = "La bàn Bát Trạch tương tác",
                            style = MaterialTheme.typography.titleMedium,
                            color = palette.textPrimary
                        )
                    }
                    NeumorphicBadge(
                        text = "${activeDir.label} · ${compassDegrees.roundToInt()}°",
                        accentColor = if (activeDuNien.isGood) palette.goodColor else palette.badColor
                    )
                }

                Text(
                    text = "Xoay la bàn bằng tay hoặc chọn hướng bên dưới để đối chiếu mặt bằng nhà.",
                    style = MaterialTheme.typography.bodySmall,
                    color = palette.textMuted,
                    modifier = Modifier.padding(top = 4.dp)
                )

                Spacer(Modifier.height(10.dp))

                Box(
                    modifier = Modifier.fillMaxWidth(),
                    contentAlignment = Alignment.Center
                ) {
                    BaguaCompass(
                        profile = batTrach,
                        degrees = compassDegrees,
                        onDegreesChange = onDegreesChange
                    )
                }

                // Fine degree slider
                Slider(
                    value = compassDegrees,
                    onValueChange = onDegreesChange,
                    valueRange = 0f..359f,
                    colors = SliderDefaults.colors(
                        thumbColor = palette.primaryAccent,
                        activeTrackColor = palette.primaryAccent,
                        inactiveTrackColor = palette.darkShadow.copy(alpha = 0.25f)
                    ),
                    modifier = Modifier.fillMaxWidth().testTag("compass_degree_slider")
                )

                // Quick 8-direction snap chips
                FlowRow(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    CompassDirection.entries.forEach { dir ->
                        val eval = batTrach.getDuNien(dir)
                        val isSelected = dir == activeDir
                        val chipAccent = if (eval.isGood) palette.goodColor else palette.badColor
                        Box(
                            modifier = Modifier
                                .minimumInteractiveComponentSize()
                                .then(
                                    if (isSelected) {
                                        Modifier
                                            .neumorphicRaised(
                                                palette,
                                                cornerRadius = 14.dp,
                                                offset = 2.dp,
                                                blurRadius = 6.dp,
                                                backgroundColor = palette.surfaceHighlight
                                            )
                                            .border(1.2.dp, chipAccent, RoundedCornerShape(14.dp))
                                    } else {
                                        Modifier.neumorphicInset(palette, cornerRadius = 14.dp, depth = 2.dp)
                                    }
                                )
                                .clip(RoundedCornerShape(14.dp))
                                .clickable { onSnapDirection(dir) }
                                .padding(horizontal = 12.dp, vertical = 10.dp)
                                .testTag("dir_chip_${dir.name.lowercase()}"),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = dir.shortLabel,
                                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                                color = if (isSelected) chipAccent else palette.textSecondary
                            )
                        }
                    }
                }
            }
        }

        // Architectural Advisory: "Tư vấn Bố trí Công năng Kiến trúc & Xây dựng"
        item {
            NeumorphicCard(cornerRadius = 30.dp, contentPadding = 18.dp) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Architecture,
                        contentDescription = null,
                        tint = palette.goldAccent,
                        modifier = Modifier.size(20.dp)
                    )
                    Text(
                        text = "Tư vấn Bố trí Công năng Kiến trúc",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = palette.textPrimary
                    )
                }

                Spacer(Modifier.height(10.dp))

                // House facing compatibility status
                val assessColor = if (activeDuNien.isGood) palette.goodColor else palette.badColor
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(assessColor.copy(alpha = 0.12f))
                        .border(1.dp, assessColor.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                        .padding(12.dp),
                    verticalAlignment = Alignment.Top,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Icon(
                        imageVector = if (activeDuNien.isGood) Icons.Rounded.Verified else Icons.Rounded.Shield,
                        contentDescription = null,
                        tint = assessColor,
                        modifier = Modifier.size(20.dp).padding(top = 2.dp)
                    )
                    Text(
                        text = houseAssessment,
                        style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold),
                        color = palette.textPrimary
                    )
                }

                Spacer(Modifier.height(12.dp))

                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    recommendations.forEach { rec ->
                        val accent = if (rec.isPriorityGood) palette.goodColor else palette.goldAccent
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
                                .padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(3.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Home,
                                    contentDescription = null,
                                    tint = accent,
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = rec.roomName,
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                    color = palette.textPrimary
                                )
                            }
                            Text(
                                text = rec.suggestedPlacement,
                                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                                color = accent
                            )
                            Text(
                                text = rec.detail,
                                style = MaterialTheme.typography.bodySmall,
                                color = palette.textSecondary
                            )
                        }
                    }
                }

                Spacer(Modifier.height(12.dp))

                // Remedy / enhancement advice
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(palette.goldAccent.copy(alpha = 0.12f))
                        .border(0.8.dp, palette.goldAccent.copy(alpha = 0.4f), RoundedCornerShape(16.dp))
                        .padding(12.dp)
                ) {
                    Text(
                        text = remedy,
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textPrimary
                    )
                }
            }
        }

        // 8-Direction Du Nien Table (4 Good + 4 Bad)
        item {
            NeumorphicCard(cornerRadius = 30.dp, contentPadding = 18.dp) {
                Text(
                    text = "Bảng phân tích 8 hướng Du Niên",
                    style = MaterialTheme.typography.headlineMedium,
                    color = palette.textPrimary
                )
                Spacer(Modifier.height(12.dp))

                Text(
                    text = "4 Hướng Tốt (Cát)",
                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                    color = palette.goodColor
                )
                Spacer(Modifier.height(6.dp))
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    batTrach.goodDirections().forEach { eval ->
                        DirectionRow(eval, isCurrent = eval.direction == activeDir) {
                            onSnapDirection(eval.direction)
                        }
                    }
                }

                Spacer(Modifier.height(14.dp))

                Text(
                    text = "4 Hướng Xấu (Hung)",
                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                    color = palette.badColor
                )
                Spacer(Modifier.height(6.dp))
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    batTrach.badDirections().forEach { eval ->
                        DirectionRow(eval, isCurrent = eval.direction == activeDir) {
                            onSnapDirection(eval.direction)
                        }
                    }
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun InfoPillBox(label: String, value: String, modifier: Modifier = Modifier) {
    val palette = LocalSeasonalPalette.current
    Column(
        modifier = modifier
            .neumorphicInset(palette, cornerRadius = 14.dp, depth = 2.dp)
            .padding(horizontal = 12.dp, vertical = 9.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        Text(text = label, style = MaterialTheme.typography.labelSmall, color = palette.textMuted)
        Text(
            text = value,
            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
            color = palette.textPrimary,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
private fun DirectionRow(
    eval: DirectionEvaluation,
    isCurrent: Boolean,
    onClick: () -> Unit
) {
    val palette = LocalSeasonalPalette.current
    val accent = if (eval.duNien.isGood) palette.goodColor else palette.badColor

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .then(
                if (isCurrent) {
                    Modifier
                        .neumorphicRaised(palette, cornerRadius = 14.dp, offset = 2.dp, blurRadius = 5.dp, backgroundColor = palette.surfaceHighlight)
                        .border(1.dp, accent.copy(alpha = 0.6f), RoundedCornerShape(14.dp))
                } else {
                    Modifier.neumorphicInset(palette, cornerRadius = 14.dp, depth = 2.dp)
                }
            )
            .clip(RoundedCornerShape(14.dp))
            .clickable { onClick() }
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(36.dp)
                .clip(CircleShape)
                .background(accent.copy(alpha = 0.16f)),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = eval.direction.shortLabel,
                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                color = accent
            )
        }
        Spacer(Modifier.width(10.dp))
        Column(modifier = Modifier.weight(1f)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "${eval.direction.label} (${eval.direction.centerDegree.toInt()}°)",
                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                    color = palette.textPrimary
                )
                NeumorphicBadge(text = eval.duNien.label, accentColor = accent)
            }
            Spacer(Modifier.height(2.dp))
            Text(
                text = eval.duNien.shortMeaning,
                style = MaterialTheme.typography.bodySmall,
                color = palette.textSecondary
            )
        }
    }
}
