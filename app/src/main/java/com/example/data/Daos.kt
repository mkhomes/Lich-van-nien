package com.example.data

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import kotlinx.coroutines.flow.Flow

@Dao
interface ProfileDao {
    @Query("SELECT * FROM profiles ORDER BY id ASC")
    fun getAllProfiles(): Flow<List<ProfileEntity>>

    @Query("SELECT COUNT(*) FROM profiles")
    suspend fun countProfiles(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(profile: ProfileEntity): Long

    @Update
    suspend fun update(profile: ProfileEntity)

    @Delete
    suspend fun delete(profile: ProfileEntity)

    @Query("UPDATE profiles SET isSelected = 0")
    suspend fun clearSelection()

    @Query("UPDATE profiles SET isSelected = 1 WHERE id = :id")
    suspend fun markSelected(id: Long)
}

@Dao
interface DailyNoteDao {
    @Query("SELECT * FROM daily_notes WHERE dateKey = :dateKey ORDER BY createdAt DESC")
    fun getNotesForDate(dateKey: String): Flow<List<DailyNoteEntity>>

    @Query("SELECT DISTINCT dateKey FROM daily_notes")
    fun getAllNoteDateKeys(): Flow<List<String>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(note: DailyNoteEntity): Long

    @Query("DELETE FROM daily_notes WHERE id = :id")
    suspend fun deleteById(id: Long)
}
