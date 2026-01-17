package com.example.flow.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "accounts")
data class AccountEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String,
    val type: String,
    val initialBalance: Long,
    val currentBalance: Long,
    val color: Long,
    val icon: String?,
    val createdAt: Long
)
