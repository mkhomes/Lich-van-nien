package com.example

import com.example.core.BatTrachEngine
import com.example.core.CungPhi
import com.example.core.HoroscopeEngine
import com.example.core.VietnameseLunarEngine
import com.example.data.Gender
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Test

class AlmanacMathTest {

    @Test
    fun testTetDates2026And2027() {
        // Mùng 1 Tết Bính Ngọ 2026 = 17/02/2026 (Dương lịch UTC+7)
        val tet2026 = VietnameseLunarEngine.solarToLunar(17, 2, 2026)
        assertEquals(1, tet2026.day)
        assertEquals(1, tet2026.month)
        assertEquals(2026, tet2026.year)
        assertEquals("Bính Ngọ", VietnameseLunarEngine.getCanChiYear(tet2026.year))

        // Reverse check: 1/1/2026 Âm -> 17/2/2026 Dương
        val solarBack2026 = VietnameseLunarEngine.lunarToSolar(1, 1, 2026, false)
        assertNotNull(solarBack2026)
        assertEquals(17, solarBack2026!!.day)
        assertEquals(2, solarBack2026.month)
        assertEquals(2026, solarBack2026.year)

        // Mùng 1 Tết Đinh Mùi 2027 = 06/02/2027 (Dương lịch UTC+7)
        val tet2027 = VietnameseLunarEngine.solarToLunar(6, 2, 2027)
        assertEquals(1, tet2027.day)
        assertEquals(1, tet2027.month)
        assertEquals(2027, tet2027.year)
        assertEquals("Đinh Mùi", VietnameseLunarEngine.getCanChiYear(tet2027.year))
    }

    @Test
    fun testBatTrachCungPhiAccuracy() {
        assertEquals(CungPhi.KHON, BatTrachEngine.calculateCungPhi(1980, Gender.NAM))
        assertEquals(CungPhi.TON, BatTrachEngine.calculateCungPhi(1980, Gender.NU))
        assertEquals(CungPhi.KHAM, BatTrachEngine.calculateCungPhi(1990, Gender.NAM))
        assertEquals(CungPhi.CAN_MNT, BatTrachEngine.calculateCungPhi(1990, Gender.NU))
        assertEquals(CungPhi.LY, BatTrachEngine.calculateCungPhi(2000, Gender.NAM))
        assertEquals(CungPhi.CAN, BatTrachEngine.calculateCungPhi(2000, Gender.NU))
    }

    @Test
    fun testHoroscope1980In2027() {
        val h = HoroscopeEngine.analyze(1980, Gender.NAM, 2027)
        assertEquals("Canh Thân", h.birthCanChi)
        assertEquals("Đinh Mùi", h.targetYearCanChi)
        assertEquals(48, h.lunarAge)
        assertEquals("Thạch Lựu Mộc", h.napAm)
    }
}
