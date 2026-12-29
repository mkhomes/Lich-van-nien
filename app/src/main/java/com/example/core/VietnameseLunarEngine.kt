package com.example.core

import kotlin.math.PI
import kotlin.math.floor
import kotlin.math.sin

data class SolarDate(val day: Int, val month: Int, val year: Int) {
    fun toDateKey(): String = "%04d-%02d-%02d".format(year, month, day)
}

data class LunarDate(
    val day: Int,
    val month: Int,
    val year: Int,
    val isLeap: Boolean,
    val julianDay: Int
)

data class AuspiciousHour(
    val chiName: String,
    val timeRange: String
)

enum class DayQuality(val label: String) {
    TOT("Tốt"),
    BINH_HOA("Bình hòa"),
    XAU("Lưu ý")
}

data class DayDetails(
    val solar: SolarDate,
    val lunar: LunarDate,
    val dayOfWeekIndex: Int, // 0 = CN, 1 = T2, ..., 6 = T7
    val dayOfWeekName: String,
    val canChiYear: String,
    val canChiMonth: String,
    val canChiDay: String,
    val dayCanIndex: Int,
    val dayChiIndex: Int,
    val tietKhi: String,
    val hoangDaoStar: String,
    val isHoangDaoDay: Boolean,
    val auspiciousHours: List<AuspiciousHour>,
    val personalQuality: DayQuality,
    val qualityReason: String,
    val shouldDo: String,
    val shouldAvoid: String
)

/**
 * High-precision Vietnamese Lunar Calendar (UTC+7) using Ho Ngoc Duc's astronomical algorithm.
 * All Solar-Lunar conversions, Can Chi, 24 Tiet Khi, Hoang Dao stars & hours are computed mathematically.
 */
object VietnameseLunarEngine {
    const val VN_TIMEZONE = 7.0

    val THIEN_CAN = listOf("Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý")
    val DIA_CHI = listOf("Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi")
    val DAY_OF_WEEK_NAMES = listOf("Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy")
    val DAY_OF_WEEK_SHORT = listOf("CN", "T2", "T3", "T4", "T5", "T6", "T7")

    val GIO_RANGES = listOf(
        "23h-01h", "01h-03h", "03h-05h", "05h-07h", "07h-09h", "09h-11h",
        "11h-13h", "13h-15h", "15h-17h", "17h-19h", "19h-21h", "21h-23h"
    )

    // 24 Tiết khí indexed by floor(sunLongitude / 15°) starting at 0° (Xuân phân)
    private val TIET_KHI_24 = listOf(
        "Xuân phân", "Thanh minh", "Cốc vũ", "Lập hạ", "Tiểu mãn", "Mang chủng",
        "Hạ chí", "Tiểu thử", "Đại thử", "Lập thu", "Xử thử", "Bạch lộ",
        "Thu phân", "Hàn lộ", "Sương giáng", "Lập đông", "Tiểu tuyết", "Đại tuyết",
        "Đông chí", "Tiểu hàn", "Đại hàn", "Lập xuân", "Vũ thủy", "Kinh trập"
    )

    // 12 Kiến Trừ / Hoàng Đạo - Hắc Đạo stars
    private val HOANG_DAO_STARS = listOf(
        "Thanh Long" to true,
        "Minh Đường" to true,
        "Thiên Hình" to false,
        "Chu Tước" to false,
        "Kim Quỹ" to true,
        "Thiên Đức" to true,
        "Bạch Hổ" to false,
        "Ngọc Đường" to true,
        "Thiên Lao" to false,
        "Nguyên Vũ" to false,
        "Tư Mệnh" to true,
        "Câu Trận" to false
    )

    // Starting Chi index for Thanh Long by Lunar Month (1..12)
    private val THANH_LONG_START_BY_MONTH = listOf(
        0, // placeholder 0
        0, 2, 4, 6, 8, 10, // Month 1..6: Tý, Dần, Thìn, Ngọ, Thân, Tuất
        0, 2, 4, 6, 8, 10  // Month 7..12
    )

    // Giờ Hoàng Đạo indices by Day Chi (mod 6)
    private val AUSPICIOUS_HOURS_BY_DAY_CHI_MOD6 = listOf(
        listOf(0, 1, 3, 6, 8, 9),   // Tý, Ngọ
        listOf(2, 3, 5, 8, 10, 11), // Sửu, Mùi
        listOf(0, 1, 4, 5, 7, 10),  // Dần, Thân
        listOf(0, 2, 3, 6, 7, 9),   // Mão, Dậu
        listOf(2, 4, 5, 8, 9, 11),  // Thìn, Tuất
        listOf(1, 4, 6, 7, 10, 11)  // Tỵ, Hợi
    )

    // Tam hợp & Lục hợp / Lục xung / Lục hại maps for Earthly Branches
    private val LUC_HOP = mapOf(
        0 to 1, 1 to 0, 2 to 11, 11 to 2, 3 to 10, 10 to 3,
        4 to 9, 9 to 4, 5 to 8, 8 to 5, 6 to 7, 7 to 6
    )

    private val LUC_XUNG = mapOf(
        0 to 6, 6 to 0, 1 to 7, 7 to 1, 2 to 8, 8 to 2,
        3 to 9, 9 to 3, 4 to 10, 10 to 4, 5 to 11, 11 to 5
    )

    private val LUC_HAI = mapOf(
        0 to 7, 7 to 0, 1 to 6, 6 to 1, 2 to 5, 5 to 2,
        3 to 4, 4 to 3, 8 to 11, 11 to 8, 9 to 10, 10 to 9
    )

    fun jdFromDate(dd: Int, mm: Int, yy: Int): Int {
        val a = (14 - mm) / 12
        val y = yy + 4800 - a
        val m = mm + 12 * a - 3
        var jd = dd + (153 * m + 2) / 5 + 365 * y + y / 4 - y / 100 + y / 400 - 32045
        if (jd < 2299161) {
            jd = dd + (153 * m + 2) / 5 + 365 * y + y / 4 - 32083
        }
        return jd
    }

    fun jdToDate(jd: Int): SolarDate {
        val a: Int
        val b: Int
        val c: Int
        if (jd > 2299160) {
            a = jd + 32044
            b = (4 * a + 3) / 146097
            c = a - (b * 146097) / 4
        } else {
            b = 0
            c = jd + 32082
        }
        val d = (4 * c + 3) / 1461
        val e = c - (1461 * d) / 4
        val m = (5 * e + 2) / 153
        val day = e - (153 * m + 2) / 5 + 1
        val month = m + 3 - 12 * (m / 10)
        val year = b * 100 + d - 4800 + m / 10
        return SolarDate(day, month, year)
    }

    private fun newMoon(k: Int): Double {
        val t = k / 1236.85
        val t2 = t * t
        val t3 = t2 * t
        val dr = PI / 180.0
        var jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3
        jd1 += 0.00033 * sin((166.56 + 132.87 * t - 0.009173 * t2) * dr)
        val m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3
        val mpr = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3
        val f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3
        var c1 = (0.1734 - 0.000393 * t) * sin(m * dr) + 0.0021 * sin(2 * dr * m)
        c1 = c1 - 0.4068 * sin(mpr * dr) + 0.0161 * sin(dr * 2 * mpr)
        c1 -= 0.0004 * sin(dr * 3 * mpr)
        c1 = c1 + 0.0104 * sin(dr * 2 * f) - 0.0051 * sin(dr * (m + mpr))
        c1 = c1 - 0.0074 * sin(dr * (m - mpr)) + 0.0004 * sin(dr * (2 * f + m))
        c1 = c1 - 0.0004 * sin(dr * (2 * f - m)) - 0.0006 * sin(dr * (2 * f + mpr))
        c1 = c1 + 0.0010 * sin(dr * (2 * f - mpr)) + 0.0005 * sin(dr * (2 * mpr + m))
        val deltaT = if (t < -11) {
            0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
        } else {
            -0.000278 + 0.000265 * t + 0.000262 * t2
        }
        return jd1 + c1 - deltaT
    }

    private fun getNewMoonDay(k: Int, timeZone: Double = VN_TIMEZONE): Int {
        return floor(newMoon(k) + 0.5 + timeZone / 24.0).toInt()
    }

    private fun sunLongitudeDegrees(jdn: Double): Double {
        val t = (jdn - 2451545.0) / 36525.0
        val t2 = t * t
        val dr = PI / 180.0
        val m = 357.52910 + 35999.05030 * t - 0.0001559 * t2 - 0.00000048 * t * t2
        val l0 = 280.46645 + 36000.76983 * t + 0.0003032 * t2
        var dl = (1.914600 - 0.004817 * t - 0.000014 * t2) * sin(dr * m)
        dl += (0.019993 - 0.000101 * t) * sin(dr * 2 * m) + 0.000290 * sin(dr * 3 * m)
        var l = (l0 + dl) % 360.0
        if (l < 0) l += 360.0
        return l
    }

    private fun getSunLongitudeIndex12(dayNumber: Int, timeZone: Double = VN_TIMEZONE): Int {
        val deg = sunLongitudeDegrees(dayNumber - 0.5 - timeZone / 24.0)
        return floor(deg / 30.0).toInt() % 12
    }

    fun getTietKhi(julianDay: Int, timeZone: Double = VN_TIMEZONE): String {
        val deg = sunLongitudeDegrees(julianDay - 0.5 - timeZone / 24.0)
        val idx = floor(deg / 15.0).toInt() % 24
        return TIET_KHI_24[idx]
    }

    private fun getLunarMonth11(yy: Int, timeZone: Double = VN_TIMEZONE): Int {
        val off = jdFromDate(31, 12, yy) - 2415021
        val k = floor(off / 29.530588853).toInt()
        var nm = getNewMoonDay(k, timeZone)
        val sunLong = getSunLongitudeIndex12(nm, timeZone)
        if (sunLong >= 9) {
            nm = getNewMoonDay(k - 1, timeZone)
        }
        return nm
    }

    private fun getLeapMonthOffset(a11: Int, timeZone: Double = VN_TIMEZONE): Int {
        val k = floor((a11 - 2415021.076998695) / 29.530588853 + 0.5).toInt()
        var last: Int
        var i = 1
        var arc = getSunLongitudeIndex12(getNewMoonDay(k + i, timeZone), timeZone)
        do {
            last = arc
            i++
            arc = getSunLongitudeIndex12(getNewMoonDay(k + i, timeZone), timeZone)
        } while (arc != last && i < 14)
        return i - 1
    }

    fun solarToLunar(dd: Int, mm: Int, yy: Int, timeZone: Double = VN_TIMEZONE): LunarDate {
        val dayNumber = jdFromDate(dd, mm, yy)
        val k = floor((dayNumber - 2415021.076998695) / 29.530588853).toInt()
        var monthStart = getNewMoonDay(k + 1, timeZone)
        if (monthStart > dayNumber) {
            monthStart = getNewMoonDay(k, timeZone)
        }
        var a11 = getLunarMonth11(yy, timeZone)
        var b11 = a11
        var lunarYear: Int
        if (a11 >= monthStart) {
            lunarYear = yy
            a11 = getLunarMonth11(yy - 1, timeZone)
        } else {
            lunarYear = yy + 1
            b11 = getLunarMonth11(yy + 1, timeZone)
        }
        val lunarDay = dayNumber - monthStart + 1
        val diff = floor((monthStart - a11) / 29.0).toInt()
        var lunarLeap = false
        var lunarMonth = diff + 11
        if (b11 - a11 > 365) {
            val leapMonthDiff = getLeapMonthOffset(a11, timeZone)
            if (diff >= leapMonthDiff) {
                lunarMonth = diff + 10
                if (diff == leapMonthDiff) {
                    lunarLeap = true
                }
            }
        }
        if (lunarMonth > 12) {
            lunarMonth -= 12
        }
        if (lunarMonth >= 11 && diff < 4) {
            lunarYear -= 1
        }
        return LunarDate(lunarDay, lunarMonth, lunarYear, lunarLeap, dayNumber)
    }

    /**
     * Converts a Vietnamese Lunar Date to Solar Date. Returns null if the requested leap month
     * or day does not exist in that lunar year.
     */
    fun lunarToSolar(
        lunarDay: Int,
        lunarMonth: Int,
        lunarYear: Int,
        lunarLeap: Boolean,
        timeZone: Double = VN_TIMEZONE
    ): SolarDate? {
        if (lunarMonth !in 1..12 || lunarDay !in 1..30 || lunarYear !in 1900..2100) return null
        val a11: Int
        val b11: Int
        if (lunarMonth < 11) {
            a11 = getLunarMonth11(lunarYear - 1, timeZone)
            b11 = getLunarMonth11(lunarYear, timeZone)
        } else {
            a11 = getLunarMonth11(lunarYear, timeZone)
            b11 = getLunarMonth11(lunarYear + 1, timeZone)
        }
        val k = floor(0.5 + (a11 - 2415021.076998695) / 29.530588853).toInt()
        var off = lunarMonth - 11
        if (off < 0) off += 12
        if (b11 - a11 > 365) {
            val leapOff = getLeapMonthOffset(a11, timeZone)
            var leapMonth = leapOff - 2
            if (leapMonth < 0) leapMonth += 12
            if (lunarLeap && lunarMonth != leapMonth) {
                return null
            } else if (lunarLeap || off >= leapOff) {
                off += 1
            }
        } else if (lunarLeap) {
            return null
        }
        val monthStart = getNewMoonDay(k + off, timeZone)
        val nextMonthStart = getNewMoonDay(k + off + 1, timeZone)
        val daysInMonth = nextMonthStart - monthStart
        if (lunarDay > daysInMonth) return null
        return jdToDate(monthStart + lunarDay - 1)
    }

    fun getLeapMonthOfYear(lunarYear: Int): Int? {
        val a11 = getLunarMonth11(lunarYear - 1, VN_TIMEZONE)
        val b11 = getLunarMonth11(lunarYear, VN_TIMEZONE)
        if (b11 - a11 <= 365) return null
        val leapOff = getLeapMonthOffset(a11, VN_TIMEZONE)
        var leapMonth = leapOff - 2
        if (leapMonth < 0) leapMonth += 12
        return leapMonth
    }

    fun getCanChiYear(lunarYear: Int): String {
        val can = ((lunarYear + 6) % 10 + 10) % 10
        val chi = ((lunarYear + 8) % 12 + 12) % 12
        return "${THIEN_CAN[can]} ${DIA_CHI[chi]}"
    }

    fun getYearCanIndex(lunarYear: Int): Int = ((lunarYear + 6) % 10 + 10) % 10
    fun getYearChiIndex(lunarYear: Int): Int = ((lunarYear + 8) % 12 + 12) % 12

    fun getCanChiMonth(lunarMonth: Int, lunarYear: Int): String {
        val can = ((lunarYear * 12 + lunarMonth + 3) % 10 + 10) % 10
        val chi = ((lunarMonth + 1) % 12 + 12) % 12
        return "${THIEN_CAN[can]} ${DIA_CHI[chi]}"
    }

    fun getDayCanIndex(jd: Int): Int = ((jd + 9) % 10 + 10) % 10
    fun getDayChiIndex(jd: Int): Int = ((jd + 1) % 12 + 12) % 12

    fun getCanChiDay(jd: Int): String {
        return "${THIEN_CAN[getDayCanIndex(jd)]} ${DIA_CHI[getDayChiIndex(jd)]}"
    }

    // 0 = CN, 1 = T2, ..., 6 = T7
    fun getDayOfWeekIndex(jd: Int): Int = (jd + 1) % 7

    fun getAuspiciousHours(dayChiIndex: Int): List<AuspiciousHour> {
        return AUSPICIOUS_HOURS_BY_DAY_CHI_MOD6[dayChiIndex % 6].map { chi ->
            AuspiciousHour(DIA_CHI[chi], GIO_RANGES[chi])
        }
    }

    fun getHoangDaoStar(lunarMonth: Int, dayChiIndex: Int): Pair<String, Boolean> {
        val startChi = THANH_LONG_START_BY_MONTH[lunarMonth.coerceIn(1, 12)]
        val offset = ((dayChiIndex - startChi) % 12 + 12) % 12
        return HOANG_DAO_STARS[offset]
    }

    fun evaluateDayDetails(solar: SolarDate, birthLunarYear: Int): DayDetails {
        val lunar = solarToLunar(solar.day, solar.month, solar.year)
        val jd = lunar.julianDay
        val dow = getDayOfWeekIndex(jd)
        val dayCan = getDayCanIndex(jd)
        val dayChi = getDayChiIndex(jd)
        val userChi = getYearChiIndex(birthLunarYear)
        val userCan = getYearCanIndex(birthLunarYear)
        val (starName, isHoangDao) = getHoangDaoStar(lunar.month, dayChi)

        val isLucHop = LUC_HOP[dayChi] == userChi
        val isTamHop = dayChi != userChi && (dayChi % 4 == userChi % 4)
        val isLucXung = LUC_XUNG[dayChi] == userChi
        val isLucHai = LUC_HAI[dayChi] == userChi
        val isThienKhac = (dayCan == (userCan + 4) % 10) || (dayCan == (userCan + 6) % 10)

        val score = (if (isHoangDao) 2 else -1) +
            (if (isLucHop || isTamHop) 2 else 0) +
            (if (isLucXung) -3 else 0) +
            (if (isLucHai) -2 else 0) +
            (if (isThienKhac) -1 else 0)

        val quality = when {
            score >= 2 -> DayQuality.TOT
            score <= -2 -> DayQuality.XAU
            else -> DayQuality.BINH_HOA
        }

        val reason = when {
            isLucXung -> "Ngày ${DIA_CHI[dayChi]} lục xung với tuổi ${DIA_CHI[userChi]} — nên thận trọng."
            isLucHai -> "Ngày ${DIA_CHI[dayChi]} lục hại với tuổi ${DIA_CHI[userChi]} — tránh việc lớn."
            isLucHop && isHoangDao -> "Đại cát: Lục hợp tuổi ${DIA_CHI[userChi]} & sao $starName Hoàng đạo."
            isTamHop && isHoangDao -> "Cát lành: Tam hợp tuổi ${DIA_CHI[userChi]} & sao $starName."
            isLucHop -> "Lục hợp với tuổi ${DIA_CHI[userChi]}, thuận lợi giao tiếp & hợp tác."
            isTamHop -> "Tam hợp với tuổi ${DIA_CHI[userChi]}, tốt cho khởi sự vừa & nhỏ."
            isHoangDao -> "Ngày Hoàng đạo ($starName) — khí cát lưu thông."
            else -> "Ngày $starName (Hắc đạo) — nên ưu tiên việc thường nhật."
        }

        val shouldDo = when (quality) {
            DayQuality.TOT -> "Ký kết, xuất hành, cầu tài, gặp gỡ đối tác, khai trương."
            DayQuality.BINH_HOA -> "Hoàn thiện việc dở dang, dọn dẹp, thăm hỏi gia đình."
            DayQuality.XAU -> "Nghỉ ngơi, tĩnh tâm, lập kế hoạch, rà soát tài chính."
        }

        val shouldAvoid = when (quality) {
            DayQuality.TOT -> "Nóng vội, tranh cãi không cần thiết."
            DayQuality.BINH_HOA -> "Đầu tư mạo hiểm, thay đổi lớn chưa chuẩn bị."
            DayQuality.XAU -> "Động thổ, cưới hỏi, ký hợp đồng giá trị lớn, đi xa vội."
        }

        return DayDetails(
            solar = solar,
            lunar = lunar,
            dayOfWeekIndex = dow,
            dayOfWeekName = DAY_OF_WEEK_NAMES[dow],
            canChiYear = getCanChiYear(lunar.year),
            canChiMonth = getCanChiMonth(lunar.month, lunar.year),
            canChiDay = getCanChiDay(jd),
            dayCanIndex = dayCan,
            dayChiIndex = dayChi,
            tietKhi = getTietKhi(jd),
            hoangDaoStar = starName,
            isHoangDaoDay = isHoangDao,
            auspiciousHours = getAuspiciousHours(dayChi),
            personalQuality = quality,
            qualityReason = reason,
            shouldDo = shouldDo,
            shouldAvoid = shouldAvoid
        )
    }

    fun isLeapSolarYear(year: Int): Boolean {
        return (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)
    }

    fun daysInSolarMonth(year: Int, month: Int): Int {
        return when (month) {
            1, 3, 5, 7, 8, 10, 12 -> 31
            4, 6, 9, 11 -> 30
            2 -> if (isLeapSolarYear(year)) 29 else 28
            else -> 30
        }
    }

    fun addDays(date: SolarDate, delta: Int): SolarDate {
        return jdToDate(jdFromDate(date.day, date.month, date.year) + delta)
    }
}
