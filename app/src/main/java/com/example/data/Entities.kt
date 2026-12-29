package com.example.data

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.example.core.VietnameseLunarEngine

enum class Gender(val label: String) {
    NAM("Nam"),
    NU("Nữ")
}

@Entity(tableName = "profiles")
data class ProfileEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val birthDay: Int,
    val birthMonth: Int,
    val birthYear: Int,
    val isLunarBirth: Boolean = false,
    val isLeapMonth: Boolean = false,
    val gender: String = Gender.NAM.name,
    val isSelected: Boolean = false
) {
    fun genderEnum(): Gender = if (gender == Gender.NU.name) Gender.NU else Gender.NAM

    fun resolveBirthLunarYear(): Int {
        return if (isLunarBirth) {
            birthYear
        } else {
            VietnameseLunarEngine.solarToLunar(
                birthDay.coerceIn(1, 28),
                birthMonth.coerceIn(1, 12),
                birthYear
            ).year
        }
    }
}

@Entity(tableName = "daily_notes")
data class DailyNoteEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val dateKey: String, // YYYY-MM-DD
    val title: String,
    val content: String,
    val category: String = "Cá nhân",
    val createdAt: Long = System.currentTimeMillis()
)
