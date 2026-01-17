package com.example.flow.data.local.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.example.flow.data.local.entity.SmsTransactionEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface SmsDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(smsTransaction: SmsTransactionEntity): Long

    @Update
    suspend fun update(smsTransaction: SmsTransactionEntity)

    @Delete
    suspend fun delete(smsTransaction: SmsTransactionEntity)

    @Query("SELECT * FROM sms_transactions ORDER BY createdAt DESC")
    fun getAllSmsTransactions(): Flow<List<SmsTransactionEntity>>

    @Query("SELECT * FROM sms_transactions WHERE isReviewed = 0 ORDER BY createdAt DESC")
    fun getPendingSmsTransactions(): Flow<List<SmsTransactionEntity>>

    @Query("SELECT * FROM sms_transactions WHERE id = :id")
    suspend fun getSmsTransactionById(id: Long): SmsTransactionEntity?

    @Query("DELETE FROM sms_transactions WHERE isImported = 1")
    suspend fun deleteImportedSmsTransactions()
}
