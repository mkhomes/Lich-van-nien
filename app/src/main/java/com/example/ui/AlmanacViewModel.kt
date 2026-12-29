package com.example.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.example.core.BatTrachEngine
import com.example.core.BatTrachProfile
import com.example.core.CompassDirection
import com.example.core.DayDetails
import com.example.core.HoroscopeEngine
import com.example.core.HoroscopeResult
import com.example.core.SolarDate
import com.example.core.VietnameseLunarEngine
import com.example.data.AlmanacRepository
import com.example.data.DailyNoteEntity
import com.example.data.Gender
import com.example.data.ProfileEntity
import com.example.ui.theme.SeasonMode
import com.example.ui.theme.SeasonResolver
import com.example.ui.theme.SpringRegion
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.Calendar

enum class AppTab(val label: String) {
    CALENDAR("Lịch"),
    HOROSCOPE("Tử Vi"),
    FENG_SHUI("Phong Thủy")
}

enum class CalendarViewMode(val label: String) {
    WEEK("Tuần"),
    MONTH("Tháng")
}

data class LunarConvertResult(
    val solar: SolarDate? = null,
    val error: String? = null
)

@OptIn(ExperimentalCoroutinesApi::class)
class AlmanacViewModel(
    private val repository: AlmanacRepository
) : ViewModel() {

    private val todaySolar: SolarDate = run {
        val cal = Calendar.getInstance()
        SolarDate(
            day = cal.get(Calendar.DAY_OF_MONTH),
            month = cal.get(Calendar.MONTH) + 1,
            year = cal.get(Calendar.YEAR)
        )
    }

    private val _activeTab = MutableStateFlow(AppTab.CALENDAR)
    val activeTab: StateFlow<AppTab> = _activeTab.asStateFlow()

    private val _calendarMode = MutableStateFlow(CalendarViewMode.MONTH)
    val calendarMode: StateFlow<CalendarViewMode> = _calendarMode.asStateFlow()

    private val _selectedDate = MutableStateFlow(todaySolar)
    val selectedDate: StateFlow<SolarDate> = _selectedDate.asStateFlow()

    private val _displayMonth = MutableStateFlow(Pair(todaySolar.year, todaySolar.month))
    val displayMonth: StateFlow<Pair<Int, Int>> = _displayMonth.asStateFlow()

    private val _springRegion = MutableStateFlow(SpringRegion.NORTH)
    val springRegion: StateFlow<SpringRegion> = _springRegion.asStateFlow()

    private val _horoscopeTargetYear = MutableStateFlow(2027)
    val horoscopeTargetYear: StateFlow<Int> = _horoscopeTargetYear.asStateFlow()

    private val _horoscopeShowDetail = MutableStateFlow(false)
    val horoscopeShowDetail: StateFlow<Boolean> = _horoscopeShowDetail.asStateFlow()

    private val _compassDegrees = MutableStateFlow(180f) // Nam default
    val compassDegrees: StateFlow<Float> = _compassDegrees.asStateFlow()

    private val _convertResult = MutableStateFlow<LunarConvertResult?>(null)
    val convertResult: StateFlow<LunarConvertResult?> = _convertResult.asStateFlow()

    val profiles: StateFlow<List<ProfileEntity>> = repository.allProfiles
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val noteDateKeys: StateFlow<Set<String>> = repository.noteDateKeys
        .combine(MutableStateFlow(Unit)) { list, _ -> list.toSet() }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptySet())

    val selectedProfile: StateFlow<ProfileEntity?> = profiles
        .combine(MutableStateFlow(Unit)) { list, _ ->
            list.firstOrNull { it.isSelected } ?: list.firstOrNull()
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    val notesForSelectedDate: StateFlow<List<DailyNoteEntity>> = _selectedDate
        .flatMapLatest { date -> repository.notesForDate(date.toDateKey()) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val activeSeason: StateFlow<SeasonMode> = _selectedDate
        .combine(MutableStateFlow(Unit)) { date, _ ->
            val lunar = VietnameseLunarEngine.solarToLunar(date.day, date.month, date.year)
            SeasonResolver.resolveSeason(date, lunar)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), SeasonMode.WINTER)

    val isChristmas: StateFlow<Boolean> = _selectedDate
        .combine(MutableStateFlow(Unit)) { date, _ -> SeasonResolver.isChristmasPeriod(date) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), false)

    val selectedDayDetails: StateFlow<DayDetails> = combine(
        _selectedDate,
        selectedProfile
    ) { date, profile ->
        val birthLunarYear = profile?.resolveBirthLunarYear() ?: 1980
        VietnameseLunarEngine.evaluateDayDetails(date, birthLunarYear)
    }.stateIn(
        viewModelScope,
        SharingStarted.WhileSubscribed(5000),
        VietnameseLunarEngine.evaluateDayDetails(todaySolar, 1980)
    )

    val horoscopeResult: StateFlow<HoroscopeResult> = combine(
        selectedProfile,
        _horoscopeTargetYear
    ) { profile, targetYear ->
        val birthLunar = profile?.resolveBirthLunarYear() ?: 1980
        val gender = profile?.genderEnum() ?: Gender.NAM
        HoroscopeEngine.analyze(birthLunar, gender, targetYear)
    }.stateIn(
        viewModelScope,
        SharingStarted.WhileSubscribed(5000),
        HoroscopeEngine.analyze(1980, Gender.NAM, 2027)
    )

    val batTrachProfile: StateFlow<BatTrachProfile> = selectedProfile
        .combine(MutableStateFlow(Unit)) { profile, _ ->
            val birthLunar = profile?.resolveBirthLunarYear() ?: 1980
            val gender = profile?.genderEnum() ?: Gender.NAM
            BatTrachEngine.buildProfile(birthLunar, gender)
        }.stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            BatTrachEngine.buildProfile(1980, Gender.NAM)
        )

    init {
        viewModelScope.launch {
            repository.ensureSeedProfiles()
        }
    }

    fun getToday(): SolarDate = todaySolar

    fun setTab(tab: AppTab) {
        _activeTab.value = tab
    }

    fun setCalendarMode(mode: CalendarViewMode) {
        _calendarMode.value = mode
    }

    fun selectDate(date: SolarDate) {
        _selectedDate.value = date
        _displayMonth.value = date.year to date.month
    }

    fun jumpToToday() {
        selectDate(todaySolar)
    }

    fun shiftMonth(delta: Int) {
        val (y, m) = _displayMonth.value
        val total = y * 12 + (m - 1) + delta
        val newY = (total / 12).coerceIn(1901, 2099)
        val newM = ((total % 12) + 12) % 12 + 1
        _displayMonth.value = newY to newM
        val clampedDay = _selectedDate.value.day.coerceAtMost(VietnameseLunarEngine.daysInSolarMonth(newY, newM))
        _selectedDate.value = SolarDate(clampedDay, newM, newY)
    }

    fun shiftWeek(deltaWeeks: Int) {
        val moved = VietnameseLunarEngine.addDays(_selectedDate.value, deltaWeeks * 7)
        selectDate(moved)
    }

    fun setSpringRegion(region: SpringRegion) {
        _springRegion.value = region
    }

    fun setHoroscopeTargetYear(year: Int) {
        _horoscopeTargetYear.value = year
    }

    fun setHoroscopeShowDetail(show: Boolean) {
        _horoscopeShowDetail.value = show
    }

    fun setCompassDegrees(deg: Float) {
        _compassDegrees.value = ((deg % 360f) + 360f) % 360f
    }

    fun snapCompassToDirection(dir: CompassDirection) {
        _compassDegrees.value = dir.centerDegree
    }

    fun convertLunarToSolar(day: Int, month: Int, year: Int, isLeap: Boolean) {
        val res = VietnameseLunarEngine.lunarToSolar(day, month, year, isLeap)
        _convertResult.value = if (res != null) {
            LunarConvertResult(solar = res, error = null)
        } else {
            val leapHint = VietnameseLunarEngine.getLeapMonthOfYear(year)
            val msg = when {
                isLeap && leapHint == null -> "Năm $year Âm lịch không có tháng nhuận."
                isLeap && leapHint != month -> "Năm $year chỉ nhuận tháng $leapHint Âm lịch."
                else -> "Ngày Âm lịch không hợp lệ (tháng này có thể chỉ có 29 ngày)."
            }
            LunarConvertResult(solar = null, error = msg)
        }
    }

    fun clearConvertResult() {
        _convertResult.value = null
    }

    fun addProfile(
        name: String,
        day: Int,
        month: Int,
        year: Int,
        isLunar: Boolean,
        isLeap: Boolean,
        gender: Gender
    ) {
        viewModelScope.launch {
            repository.addProfile(
                ProfileEntity(
                    name = name.trim().ifBlank { "Hồ sơ mới" },
                    birthDay = day.coerceIn(1, 31),
                    birthMonth = month.coerceIn(1, 12),
                    birthYear = year.coerceIn(1920, 2026),
                    isLunarBirth = isLunar,
                    isLeapMonth = isLeap,
                    gender = gender.name
                )
            )
        }
    }

    fun updateProfile(profile: ProfileEntity) {
        viewModelScope.launch {
            repository.updateProfile(profile)
        }
    }

    fun selectProfile(id: Long) {
        viewModelScope.launch {
            repository.selectProfile(id)
        }
    }

    fun deleteProfile(profile: ProfileEntity) {
        viewModelScope.launch {
            val fallback = profiles.value.firstOrNull { it.id != profile.id }?.id
            if (profiles.value.size > 1) {
                repository.deleteProfile(profile, fallback)
            }
        }
    }

    fun addNote(title: String, content: String, category: String) {
        val dateKey = _selectedDate.value.toDateKey()
        viewModelScope.launch {
            repository.addNote(dateKey, title, content, category)
        }
    }

    fun deleteNote(id: Long) {
        viewModelScope.launch {
            repository.deleteNote(id)
        }
    }

    class Factory(private val repository: AlmanacRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return AlmanacViewModel(repository) as T
        }
    }
}
