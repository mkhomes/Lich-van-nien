package com.example.data

import kotlinx.coroutines.flow.Flow

class AlmanacRepository(
    private val profileDao: ProfileDao,
    private val noteDao: DailyNoteDao
) {
    val allProfiles: Flow<List<ProfileEntity>> = profileDao.getAllProfiles()
    val noteDateKeys: Flow<List<String>> = noteDao.getAllNoteDateKeys()

    fun notesForDate(dateKey: String): Flow<List<DailyNoteEntity>> =
        noteDao.getNotesForDate(dateKey)

    suspend fun ensureSeedProfiles() {
        if (profileDao.countProfiles() == 0) {
            profileDao.insert(
                ProfileEntity(
                    name = "Gia chủ",
                    birthDay = 15,
                    birthMonth = 6,
                    birthYear = 1980,
                    isLunarBirth = false,
                    gender = Gender.NAM.name,
                    isSelected = true
                )
            )
            profileDao.insert(
                ProfileEntity(
                    name = "Minh Anh",
                    birthDay = 20,
                    birthMonth = 10,
                    birthYear = 1990,
                    isLunarBirth = false,
                    gender = Gender.NU.name,
                    isSelected = false
                )
            )
        }
    }

    suspend fun addProfile(profile: ProfileEntity) {
        profileDao.clearSelection()
        profileDao.insert(profile.copy(isSelected = true))
    }

    suspend fun updateProfile(profile: ProfileEntity) {
        profileDao.update(profile)
    }

    suspend fun deleteProfile(profile: ProfileEntity, remainingFallbackId: Long?) {
        profileDao.delete(profile)
        if (profile.isSelected && remainingFallbackId != null) {
            profileDao.clearSelection()
            profileDao.markSelected(remainingFallbackId)
        }
    }

    suspend fun selectProfile(id: Long) {
        profileDao.clearSelection()
        profileDao.markSelected(id)
    }

    suspend fun addNote(dateKey: String, title: String, content: String, category: String) {
        noteDao.insert(
            DailyNoteEntity(
                dateKey = dateKey,
                title = title.trim(),
                content = content.trim(),
                category = category
            )
        )
    }

    suspend fun deleteNote(id: Long) {
        noteDao.deleteById(id)
    }
}
