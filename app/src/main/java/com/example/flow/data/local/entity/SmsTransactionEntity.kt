package com.example.flow.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "sms_transactions")
data class SmsTransactionEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val originalMessage: String,
    val parsedAmount: Long?,
    val parsedCategory: String?,
    val parsedNote: String?,
    val parsedDate: Long?,
    val isReviewed: Boolean,
    val isImported: Boolean,
    val createdAt: Long
)
