package com.example.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.Explore
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.ui.components.SeasonalBackdrop
import com.example.ui.components.neumorphicRaised
import com.example.ui.screens.CalendarScreen
import com.example.ui.screens.FengShuiScreen
import com.example.ui.screens.HoroscopeScreen
import com.example.ui.theme.LichVanNienTheme
import com.example.ui.theme.LocalSeasonalPalette
import com.example.ui.theme.SeasonResolver

@Composable
fun AlmanacApp(viewModel: AlmanacViewModel) {
    val activeTab by viewModel.activeTab.collectAsStateWithLifecycle()
    val calendarMode by viewModel.calendarMode.collectAsStateWithLifecycle()
    val selectedDate by viewModel.selectedDate.collectAsStateWithLifecycle()
    val (displayYear, displayMonth) = viewModel.displayMonth.collectAsStateWithLifecycle().value
    val activeSeason by viewModel.activeSeason.collectAsStateWithLifecycle()
    val springRegion by viewModel.springRegion.collectAsStateWithLifecycle()
    val isChristmas by viewModel.isChristmas.collectAsStateWithLifecycle()
    val dayDetails by viewModel.selectedDayDetails.collectAsStateWithLifecycle()
    val profiles by viewModel.profiles.collectAsStateWithLifecycle()
    val selectedProfile by viewModel.selectedProfile.collectAsStateWithLifecycle()
    val notesForSelectedDate by viewModel.notesForSelectedDate.collectAsStateWithLifecycle()
    val noteDateKeys by viewModel.noteDateKeys.collectAsStateWithLifecycle()
    val convertResult by viewModel.convertResult.collectAsStateWithLifecycle()

    val horoscopeTargetYear by viewModel.horoscopeTargetYear.collectAsStateWithLifecycle()
    val horoscopeShowDetail by viewModel.horoscopeShowDetail.collectAsStateWithLifecycle()
    val horoscopeResult by viewModel.horoscopeResult.collectAsStateWithLifecycle()

    val batTrachProfile by viewModel.batTrachProfile.collectAsStateWithLifecycle()
    val compassDegrees by viewModel.compassDegrees.collectAsStateWithLifecycle()

    val palette = SeasonResolver.paletteFor(activeSeason, springRegion)

    LichVanNienTheme(palette = palette) {
        Box(modifier = Modifier.fillMaxSize()) {
            // Full-bleed automatic seasonal background & ambient 60fps particles
            SeasonalBackdrop(
                springRegion = springRegion,
                isChristmas = isChristmas
            )

            BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                val useRail = maxWidth >= 680.dp

                if (useRail) {
                    Row(
                        modifier = Modifier
                            .fillMaxSize()
                            .statusBarsPadding()
                            .windowInsetsPadding(WindowInsets.navigationBars)
                    ) {
                        NavigationRail(
                            containerColor = palette.surface.copy(alpha = 0.85f),
                            modifier = Modifier.fillMaxHeight()
                        ) {
                            AppTab.entries.forEach { tab ->
                                val selected = tab == activeTab
                                NavigationRailItem(
                                    selected = selected,
                                    onClick = { viewModel.setTab(tab) },
                                    icon = {
                                        Icon(
                                            imageVector = tabIcon(tab, selected),
                                            contentDescription = tab.label
                                        )
                                    },
                                    label = { Text(tab.label, style = MaterialTheme.typography.labelSmall) },
                                    colors = NavigationRailItemDefaults.colors(
                                        selectedIconColor = palette.primaryAccent,
                                        selectedTextColor = palette.primaryAccent,
                                        indicatorColor = palette.primaryAccent.copy(alpha = 0.14f),
                                        unselectedIconColor = palette.textSecondary,
                                        unselectedTextColor = palette.textSecondary
                                    ),
                                    modifier = Modifier.testTag("nav_rail_${tab.name.lowercase()}")
                                )
                            }
                        }

                        Box(
                            modifier = Modifier.weight(1f).fillMaxHeight(),
                            contentAlignment = Alignment.TopCenter
                        ) {
                            Box(modifier = Modifier.fillMaxSize().widthIn(max = 680.dp)) {
                                TabContent(
                                    activeTab = activeTab,
                                    viewModel = viewModel,
                                    selectedDate = selectedDate,
                                    displayYear = displayYear,
                                    displayMonth = displayMonth,
                                    calendarMode = calendarMode,
                                    dayDetails = dayDetails,
                                    activeSeason = activeSeason,
                                    springRegion = springRegion,
                                    profiles = profiles,
                                    selectedProfile = selectedProfile,
                                    notesForSelectedDate = notesForSelectedDate,
                                    noteDateKeys = noteDateKeys,
                                    convertResult = convertResult,
                                    horoscopeResult = horoscopeResult,
                                    horoscopeTargetYear = horoscopeTargetYear,
                                    horoscopeShowDetail = horoscopeShowDetail,
                                    batTrachProfile = batTrachProfile,
                                    compassDegrees = compassDegrees
                                )
                            }
                        }
                    }
                } else {
                    Scaffold(
                        containerColor = Color.Transparent,
                        contentWindowInsets = WindowInsets(0, 0, 0, 0),
                        bottomBar = {
                            NeumorphicBottomNavBar(
                                activeTab = activeTab,
                                onSelectTab = viewModel::setTab
                            )
                        }
                    ) { innerPadding ->
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .statusBarsPadding()
                                .padding(innerPadding)
                        ) {
                            TabContent(
                                activeTab = activeTab,
                                viewModel = viewModel,
                                selectedDate = selectedDate,
                                displayYear = displayYear,
                                displayMonth = displayMonth,
                                calendarMode = calendarMode,
                                dayDetails = dayDetails,
                                activeSeason = activeSeason,
                                springRegion = springRegion,
                                profiles = profiles,
                                selectedProfile = selectedProfile,
                                notesForSelectedDate = notesForSelectedDate,
                                noteDateKeys = noteDateKeys,
                                convertResult = convertResult,
                                horoscopeResult = horoscopeResult,
                                horoscopeTargetYear = horoscopeTargetYear,
                                horoscopeShowDetail = horoscopeShowDetail,
                                batTrachProfile = batTrachProfile,
                                compassDegrees = compassDegrees
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun TabContent(
    activeTab: AppTab,
    viewModel: AlmanacViewModel,
    selectedDate: com.example.core.SolarDate,
    displayYear: Int,
    displayMonth: Int,
    calendarMode: CalendarViewMode,
    dayDetails: com.example.core.DayDetails,
    activeSeason: com.example.ui.theme.SeasonMode,
    springRegion: com.example.ui.theme.SpringRegion,
    profiles: List<com.example.data.ProfileEntity>,
    selectedProfile: com.example.data.ProfileEntity?,
    notesForSelectedDate: List<com.example.data.DailyNoteEntity>,
    noteDateKeys: Set<String>,
    convertResult: LunarConvertResult?,
    horoscopeResult: com.example.core.HoroscopeResult,
    horoscopeTargetYear: Int,
    horoscopeShowDetail: Boolean,
    batTrachProfile: com.example.core.BatTrachProfile,
    compassDegrees: Float
) {
    AnimatedContent(
        targetState = activeTab,
        transitionSpec = { fadeIn() togetherWith fadeOut() },
        label = "mainTabTransition"
    ) { tab ->
        when (tab) {
            AppTab.CALENDAR -> CalendarScreen(
                today = viewModel.getToday(),
                selectedDate = selectedDate,
                displayYear = displayYear,
                displayMonth = displayMonth,
                calendarMode = calendarMode,
                dayDetails = dayDetails,
                activeSeason = activeSeason,
                springRegion = springRegion,
                profiles = profiles,
                selectedProfile = selectedProfile,
                notesForSelectedDate = notesForSelectedDate,
                noteDateKeys = noteDateKeys,
                convertResult = convertResult,
                onModeChange = viewModel::setCalendarMode,
                onSelectDate = viewModel::selectDate,
                onShiftMonth = viewModel::shiftMonth,
                onShiftWeek = viewModel::shiftWeek,
                onJumpToday = viewModel::jumpToToday,
                onSpringRegionChange = viewModel::setSpringRegion,
                onConvertLunar = viewModel::convertLunarToSolar,
                onSelectProfile = viewModel::selectProfile,
                onAddProfile = viewModel::addProfile,
                onUpdateProfile = viewModel::updateProfile,
                onDeleteProfile = viewModel::deleteProfile,
                onAddNote = viewModel::addNote,
                onDeleteNote = viewModel::deleteNote
            )
            AppTab.HOROSCOPE -> HoroscopeScreen(
                result = horoscopeResult,
                profile = selectedProfile,
                targetYear = horoscopeTargetYear,
                showDetail = horoscopeShowDetail,
                onTargetYearChange = viewModel::setHoroscopeTargetYear,
                onToggleDetail = viewModel::setHoroscopeShowDetail
            )
            AppTab.FENG_SHUI -> FengShuiScreen(
                profile = selectedProfile,
                batTrach = batTrachProfile,
                compassDegrees = compassDegrees,
                onDegreesChange = viewModel::setCompassDegrees,
                onSnapDirection = viewModel::snapCompassToDirection
            )
        }
    }
}

@Composable
private fun NeumorphicBottomNavBar(
    activeTab: AppTab,
    onSelectTab: (AppTab) -> Unit
) {
    val palette = LocalSeasonalPalette.current
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .windowInsetsPadding(WindowInsets.navigationBars)
            .padding(horizontal = 20.dp, vertical = 10.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .neumorphicRaised(
                    palette = palette,
                    cornerRadius = 28.dp,
                    offset = 4.dp,
                    blurRadius = 12.dp,
                    backgroundColor = palette.surfaceHighlight
                )
                .padding(horizontal = 8.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            AppTab.entries.forEach { tab ->
                val isSelected = tab == activeTab
                val contentColor = if (isSelected) palette.primaryAccent else palette.textSecondary
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(22.dp))
                        .then(
                            if (isSelected) {
                                Modifier.background(palette.primaryAccent.copy(alpha = 0.12f))
                            } else Modifier
                        )
                        .clickable { onSelectTab(tab) }
                        .padding(vertical = 8.dp)
                        .testTag("nav_tab_${tab.name.lowercase()}"),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(2.dp)
                    ) {
                        Icon(
                            imageVector = tabIcon(tab, isSelected),
                            contentDescription = tab.label,
                            tint = contentColor,
                            modifier = Modifier.size(22.dp)
                        )
                        Text(
                            text = tab.label,
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium
                            ),
                            color = contentColor,
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

private fun tabIcon(tab: AppTab, selected: Boolean) = when (tab) {
    AppTab.CALENDAR -> if (selected) Icons.Rounded.CalendarMonth else Icons.Outlined.CalendarMonth
    AppTab.HOROSCOPE -> if (selected) Icons.Rounded.AutoAwesome else Icons.Outlined.AutoAwesome
    AppTab.FENG_SHUI -> if (selected) Icons.Rounded.Explore else Icons.Outlined.Explore
}
