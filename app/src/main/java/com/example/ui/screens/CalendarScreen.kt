package com.example.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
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
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Today
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.core.DayDetails
import com.example.core.DayQuality
import com.example.core.SolarDate
import com.example.core.VietnameseLunarEngine
import com.example.data.DailyNoteEntity
import com.example.data.Gender
import com.example.data.ProfileEntity
import com.example.ui.CalendarViewMode
import com.example.ui.LunarConvertResult
import com.example.ui.components.NeumorphicBadge
import com.example.ui.components.NeumorphicCard
import com.example.ui.components.NeumorphicPillToggle
import com.example.ui.components.neumorphicInset
import com.example.ui.components.neumorphicRaised
import com.example.ui.theme.LocalSeasonalPalette
import com.example.ui.theme.SeasonMode
import com.example.ui.theme.SpringRegion

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun CalendarScreen(
    today: SolarDate,
    selectedDate: SolarDate,
    displayYear: Int,
    displayMonth: Int,
    calendarMode: CalendarViewMode,
    dayDetails: DayDetails,
    activeSeason: SeasonMode,
    springRegion: SpringRegion,
    profiles: List<ProfileEntity>,
    selectedProfile: ProfileEntity?,
    notesForSelectedDate: List<DailyNoteEntity>,
    noteDateKeys: Set<String>,
    convertResult: LunarConvertResult?,
    onModeChange: (CalendarViewMode) -> Unit,
    onSelectDate: (SolarDate) -> Unit,
    onShiftMonth: (Int) -> Unit,
    onShiftWeek: (Int) -> Unit,
    onJumpToday: () -> Unit,
    onSpringRegionChange: (SpringRegion) -> Unit,
    onConvertLunar: (Int, Int, Int, Boolean) -> Unit,
    onSelectProfile: (Long) -> Unit,
    onAddProfile: (String, Int, Int, Int, Boolean, Boolean, Gender) -> Unit,
    onUpdateProfile: (ProfileEntity) -> Unit,
    onDeleteProfile: (ProfileEntity) -> Unit,
    onAddNote: (String, String, String) -> Unit,
    onDeleteNote: (Long) -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = LocalSeasonalPalette.current
    val birthLunarYear = remember(selectedProfile) { selectedProfile?.resolveBirthLunarYear() ?: 1980 }

    var showProfileDialog by remember { mutableStateOf(false) }
    var editingProfile by remember { mutableStateOf<ProfileEntity?>(null) }
    var showNoteDialog by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 18.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Top Header Bar: Season pill + Week/Month recessed pill toggle + Today
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = "Lịch Vạn Niên",
                            style = MaterialTheme.typography.headlineLarge,
                            color = palette.textPrimary
                        )
                        Text(
                            text = activeSeason.label + if (activeSeason == SeasonMode.SPRING) " · ${springRegion.flowerLabel}" else "",
                            style = MaterialTheme.typography.labelMedium,
                            color = palette.primaryAccent
                        )
                    }

                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        TextButton(
                            onClick = onJumpToday,
                            modifier = Modifier.heightIn(min = 48.dp).testTag("today_button")
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Today,
                                contentDescription = "Về hôm nay",
                                tint = palette.primaryAccent,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(Modifier.width(4.dp))
                            Text(
                                text = "Hôm nay",
                                style = MaterialTheme.typography.labelLarge,
                                color = palette.primaryAccent
                            )
                        }
                    }
                }

                // Week / Month pill toggle + optional Spring Region switch
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    NeumorphicPillToggle(
                        options = listOf("Tuần", "Tháng"),
                        selectedIndex = if (calendarMode == CalendarViewMode.WEEK) 0 else 1,
                        onSelect = { idx ->
                            onModeChange(if (idx == 0) CalendarViewMode.WEEK else CalendarViewMode.MONTH)
                        },
                        modifier = Modifier.weight(1f),
                        testTagPrefix = "calendar_mode"
                    )
                }

                // Regional blossom toggle exclusively during Spring / Tết
                AnimatedVisibility(visible = activeSeason == SeasonMode.SPRING) {
                    NeumorphicPillToggle(
                        options = listOf("Miền Bắc · Đào phai", "Trung & Nam · Mai vàng"),
                        selectedIndex = if (springRegion == SpringRegion.NORTH) 0 else 1,
                        onSelect = { idx ->
                            onSpringRegionChange(if (idx == 0) SpringRegion.NORTH else SpringRegion.SOUTH)
                        },
                        modifier = Modifier.fillMaxWidth(),
                        testTagPrefix = "spring_region"
                    )
                }
            }
        }

        // MAIN HERO FRAME: Oversized Solar Numeral + Lunar Details + Auspicious Hours + Recessed Grid
        item {
            NeumorphicCard(cornerRadius = 32.dp, offset = 6.dp, blurRadius = 14.dp, contentPadding = 18.dp) {
                // Hero split readout
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Ultra-large thin Solar Day numeral on left
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.width(110.dp)
                    ) {
                        Text(
                            text = "%02d".format(dayDetails.solar.day),
                            fontSize = 70.sp,
                            fontWeight = FontWeight.Light,
                            letterSpacing = (-3).sp,
                            lineHeight = 72.sp,
                            color = palette.primaryAccent
                        )
                        val qualityColor = when (dayDetails.personalQuality) {
                            DayQuality.TOT -> palette.goodColor
                            DayQuality.BINH_HOA -> palette.neutralColor
                            DayQuality.XAU -> palette.badColor
                        }
                        NeumorphicBadge(
                            text = if (dayDetails.isHoangDaoDay) "Hoàng đạo · ${dayDetails.personalQuality.label}" else dayDetails.personalQuality.label,
                            accentColor = qualityColor
                        )
                    }

                    Spacer(Modifier.width(12.dp))

                    // Detailed Solar / Lunar / Can Chi / Tiết khí column on right
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = dayDetails.dayOfWeekName,
                            style = MaterialTheme.typography.headlineMedium,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "Tháng ${dayDetails.solar.month}, ${dayDetails.solar.year} (Dương lịch)",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary
                        )
                        Spacer(Modifier.height(2.dp))
                        val leapLabel = if (dayDetails.lunar.isLeap) " nhuận" else ""
                        Text(
                            text = "Âm lịch: ${dayDetails.lunar.day}/${dayDetails.lunar.month}$leapLabel năm ${dayDetails.canChiYear}",
                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                            color = palette.primaryAccent
                        )
                        Text(
                            text = "Ngày ${dayDetails.canChiDay} · Tháng ${dayDetails.canChiMonth}",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "Tiết khí: ${dayDetails.tietKhi} · Sao ${dayDetails.hoangDaoStar}",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary
                        )
                    }
                }

                Spacer(Modifier.height(14.dp))

                // Personalized daily evaluation strip
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
                        .padding(horizontal = 12.dp, vertical = 10.dp)
                ) {
                    Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(
                            imageVector = Icons.Rounded.AutoAwesome,
                            contentDescription = null,
                            tint = palette.goldAccent,
                            modifier = Modifier.size(16.dp).padding(top = 2.dp)
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = dayDetails.qualityReason,
                                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold),
                                color = palette.textPrimary
                            )
                            Text(
                                text = "Nên: ${dayDetails.shouldDo}",
                                style = MaterialTheme.typography.labelSmall,
                                color = palette.goodColor
                            )
                            Text(
                                text = "Tránh: ${dayDetails.shouldAvoid}",
                                style = MaterialTheme.typography.labelSmall,
                                color = palette.textMuted
                            )
                        }
                    }
                }

                Spacer(Modifier.height(12.dp))

                // Auspicious Hours (Giờ Hoàng Đạo)
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(
                        imageVector = Icons.Rounded.Schedule,
                        contentDescription = null,
                        tint = palette.goldAccent,
                        modifier = Modifier.size(15.dp)
                    )
                    Text(
                        text = "Giờ Hoàng Đạo",
                        style = MaterialTheme.typography.labelLarge,
                        color = palette.textSecondary
                    )
                }
                Spacer(Modifier.height(6.dp))
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    dayDetails.auspiciousHours.forEach { hr ->
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(palette.surfaceHighlight)
                                .border(0.8.dp, palette.goldAccent.copy(alpha = 0.35f), RoundedCornerShape(10.dp))
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = "${hr.chiName} (${hr.timeRange})",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
                                color = palette.textPrimary
                            )
                        }
                    }
                }

                Spacer(Modifier.height(16.dp))
                HorizontalDivider(color = palette.darkShadow.copy(alpha = 0.2f))
                Spacer(Modifier.height(10.dp))

                // Calendar Month/Week Navigator
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(
                        onClick = { if (calendarMode == CalendarViewMode.MONTH) onShiftMonth(-1) else onShiftWeek(-1) },
                        modifier = Modifier.testTag("calendar_prev_button")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.KeyboardArrowLeft,
                            contentDescription = "Lùi lại",
                            tint = palette.textPrimary
                        )
                    }
                    Text(
                        text = "Tháng $displayMonth / $displayYear",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = palette.textPrimary
                    )
                    IconButton(
                        onClick = { if (calendarMode == CalendarViewMode.MONTH) onShiftMonth(1) else onShiftWeek(1) },
                        modifier = Modifier.testTag("calendar_next_button")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.KeyboardArrowRight,
                            contentDescription = "Tiếp theo",
                            tint = palette.textPrimary
                        )
                    }
                }

                Spacer(Modifier.height(4.dp))

                // Recessed Neumorphic Calendar Grid Tray
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .neumorphicInset(palette, cornerRadius = 22.dp, depth = 3.dp)
                        .padding(horizontal = 8.dp, vertical = 12.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        // Weekday headers (T2..CN)
                        val headers = listOf("T2", "T3", "T4", "T5", "T6", "T7", "CN")
                        Row(modifier = Modifier.fillMaxWidth()) {
                            headers.forEachIndexed { idx, h ->
                                Text(
                                    text = h,
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = if (idx == 6) palette.badColor else palette.textMuted,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.weight(1f)
                                )
                            }
                        }

                        AnimatedContent(
                            targetState = Triple(calendarMode, displayYear, displayMonth) to (if (calendarMode == CalendarViewMode.WEEK) selectedDate else null),
                            transitionSpec = { fadeIn() togetherWith fadeOut() },
                            label = "calendarGridTransition"
                        ) { (tuple, _) ->
                            val (mode, yr, mo) = tuple
                            if (mode == CalendarViewMode.WEEK) {
                                val weekDates = remember(selectedDate) { buildWeekDates(selectedDate) }
                                Row(modifier = Modifier.fillMaxWidth()) {
                                    weekDates.forEach { d ->
                                        CalendarDayCell(
                                            date = d,
                                            isCurrentMonth = d.month == mo,
                                            isSelected = d == selectedDate,
                                            isToday = d == today,
                                            hasNote = noteDateKeys.contains(d.toDateKey()),
                                            birthLunarYear = birthLunarYear,
                                            onClick = { onSelectDate(d) },
                                            modifier = Modifier.weight(1f)
                                        )
                                    }
                                }
                            } else {
                                val monthWeeks = remember(yr, mo) { buildMonthWeeks(yr, mo) }
                                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    monthWeeks.forEach { week ->
                                        Row(modifier = Modifier.fillMaxWidth()) {
                                            week.forEach { d ->
                                                CalendarDayCell(
                                                    date = d,
                                                    isCurrentMonth = d.month == mo,
                                                    isSelected = d == selectedDate,
                                                    isToday = d == today,
                                                    hasNote = noteDateKeys.contains(d.toDateKey()),
                                                    birthLunarYear = birthLunarYear,
                                                    onClick = { onSelectDate(d) },
                                                    modifier = Modifier.weight(1f)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Legend row for tiny day-quality dots
                Spacer(Modifier.height(10.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    LegendDot(color = palette.goodColor, label = "Ngày Tốt")
                    Spacer(Modifier.width(14.dp))
                    LegendDot(color = palette.goldAccent, label = "Bình Hòa")
                    Spacer(Modifier.width(14.dp))
                    LegendDot(color = palette.badColor, label = "Xung/Lưu ý")
                }
            }
        }

        // UTILITY SECTION (compactly tucked below the main calendar frame!)
        item {
            Text(
                text = "Tiện ích & Cá nhân hóa",
                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                color = palette.textSecondary,
                modifier = Modifier.padding(start = 6.dp, top = 4.dp)
            )
        }

        item {
            ProfileManagerCard(
                profiles = profiles,
                selectedProfile = selectedProfile,
                onSelect = onSelectProfile,
                onAddClick = {
                    editingProfile = null
                    showProfileDialog = true
                },
                onEditClick = { p ->
                    editingProfile = p
                    showProfileDialog = true
                },
                onDeleteClick = onDeleteProfile
            )
        }

        item {
            LunarToSolarConverterCard(
                result = convertResult,
                onConvert = onConvertLunar,
                onJumpToDate = onSelectDate
            )
        }

        item {
            DailyNotesCard(
                selectedDate = selectedDate,
                notes = notesForSelectedDate,
                onAddClick = { showNoteDialog = true },
                onDeleteNote = onDeleteNote
            )
        }

        item { Spacer(Modifier.height(24.dp)) }
    }

    if (showProfileDialog) {
        ProfileEditorDialog(
            initial = editingProfile,
            onDismiss = { showProfileDialog = false },
            onSave = { name, d, m, y, isLunar, isLeap, gender ->
                val existing = editingProfile
                if (existing != null) {
                    onUpdateProfile(
                        existing.copy(
                            name = name.ifBlank { existing.name },
                            birthDay = d,
                            birthMonth = m,
                            birthYear = y,
                            isLunarBirth = isLunar,
                            isLeapMonth = isLeap,
                            gender = gender.name
                        )
                    )
                } else {
                    onAddProfile(name, d, m, y, isLunar, isLeap, gender)
                }
                showProfileDialog = false
            }
        )
    }

    if (showNoteDialog) {
        NoteEditorDialog(
            selectedDate = selectedDate,
            onDismiss = { showNoteDialog = false },
            onSave = { title, content, cat ->
                onAddNote(title, content, cat)
                showNoteDialog = false
            }
        )
    }
}

@Composable
private fun CalendarDayCell(
    date: SolarDate,
    isCurrentMonth: Boolean,
    isSelected: Boolean,
    isToday: Boolean,
    hasNote: Boolean,
    birthLunarYear: Int,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = LocalSeasonalPalette.current
    val details = remember(date, birthLunarYear) {
        VietnameseLunarEngine.evaluateDayDetails(date, birthLunarYear)
    }
    val lunarLabel = if (details.lunar.day == 1) {
        "${details.lunar.day}/${details.lunar.month}"
    } else {
        "${details.lunar.day}"
    }

    val qualityDotColor = when (details.personalQuality) {
        DayQuality.TOT -> palette.goodColor
        DayQuality.BINH_HOA -> palette.goldAccent.copy(alpha = 0.72f)
        DayQuality.XAU -> palette.badColor
    }

    val alphaMod = if (isCurrentMonth) 1f else 0.36f
    val numColor = when {
        isSelected -> palette.primaryAccent
        details.dayOfWeekIndex == 0 -> palette.badColor.copy(alpha = alphaMod)
        else -> palette.textPrimary.copy(alpha = alphaMod)
    }

    Box(
        modifier = modifier
            .aspectRatio(0.86f)
            .padding(2.dp)
            .then(
                if (isSelected) {
                    Modifier
                        .neumorphicRaised(
                            palette = palette,
                            cornerRadius = 14.dp,
                            offset = 2.dp,
                            blurRadius = 6.dp,
                            backgroundColor = palette.surfaceHighlight
                        )
                        .border(1.dp, palette.primaryAccent.copy(alpha = 0.45f), RoundedCornerShape(14.dp))
                } else if (isToday) {
                    Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .border(1.dp, palette.goldAccent.copy(alpha = 0.55f), RoundedCornerShape(14.dp))
                } else {
                    Modifier.clip(RoundedCornerShape(14.dp))
                }
            )
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = "${date.day}",
                style = MaterialTheme.typography.titleSmall.copy(
                    fontWeight = if (isSelected || isToday) FontWeight.Bold else FontWeight.Medium,
                    fontSize = 14.sp
                ),
                color = numColor,
                maxLines = 1
            )
            Text(
                text = lunarLabel,
                style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp),
                color = if (details.lunar.day == 1) palette.primaryAccent.copy(alpha = alphaMod) else palette.textMuted.copy(alpha = alphaMod),
                maxLines = 1,
                overflow = TextOverflow.Clip
            )
            Spacer(Modifier.height(2.dp))
            // Subtle 4.5dp quality dot + optional tiny note indicator
            Row(horizontalArrangement = Arrangement.spacedBy(2.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(4.5.dp)
                        .clip(CircleShape)
                        .background(qualityDotColor.copy(alpha = alphaMod))
                )
                if (hasNote) {
                    Box(
                        modifier = Modifier
                            .size(4.dp)
                            .clip(CircleShape)
                            .background(palette.primaryAccent)
                    )
                }
            }
        }
    }
}

@Composable
private fun LegendDot(color: Color, label: String) {
    val palette = LocalSeasonalPalette.current
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Box(modifier = Modifier.size(5.dp).clip(CircleShape).background(color))
        Text(text = label, style = MaterialTheme.typography.labelSmall, color = palette.textMuted)
    }
}

private fun buildWeekDates(anchor: SolarDate): List<SolarDate> {
    val jd = VietnameseLunarEngine.jdFromDate(anchor.day, anchor.month, anchor.year)
    val dow = VietnameseLunarEngine.getDayOfWeekIndex(jd) // 0=CN, 1=T2..6=T7
    val offsetFromMonday = if (dow == 0) 6 else dow - 1
    return (0..6).map { i -> VietnameseLunarEngine.jdToDate(jd - offsetFromMonday + i) }
}

private fun buildMonthWeeks(year: Int, month: Int): List<List<SolarDate>> {
    val firstJd = VietnameseLunarEngine.jdFromDate(1, month, year)
    val dow = VietnameseLunarEngine.getDayOfWeekIndex(firstJd)
    val offsetFromMonday = if (dow == 0) 6 else dow - 1
    val startJd = firstJd - offsetFromMonday
    val totalDays = VietnameseLunarEngine.daysInSolarMonth(year, month)
    val neededCells = offsetFromMonday + totalDays
    val rowCount = if (neededCells > 35) 6 else 5
    return (0 until rowCount).map { row ->
        (0..6).map { col ->
            VietnameseLunarEngine.jdToDate(startJd + row * 7 + col)
        }
    }
}
