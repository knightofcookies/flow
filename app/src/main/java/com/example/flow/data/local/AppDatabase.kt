package com.example.flow.data.local

import androidx.room.Database
import androidx.room.RoomDatabase
import com.example.flow.data.local.dao.TransactionDao
import com.example.flow.data.local.dao.CategoryDao
import com.example.flow.data.local.dao.BudgetDao
import com.example.flow.data.local.dao.SmsDao
import com.example.flow.data.local.dao.AccountDao
import com.example.flow.data.local.entity.TransactionEntity
import com.example.flow.data.local.entity.CategoryEntity
import com.example.flow.data.local.entity.BudgetEntity
import com.example.flow.data.local.entity.SmsTransactionEntity
import com.example.flow.data.local.entity.AccountEntity
import com.example.flow.data.local.migration.MIGRATION_1_2
import com.example.flow.data.local.migration.MIGRATION_2_3
import com.example.flow.data.local.migration.MIGRATION_3_4
import com.example.flow.data.local.migration.MIGRATION_4_5

@Database(
    entities = [TransactionEntity::class, CategoryEntity::class, BudgetEntity::class, SmsTransactionEntity::class, AccountEntity::class],
    version = 5
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun transactionDao(): TransactionDao
    abstract fun categoryDao(): CategoryDao
    abstract fun budgetDao(): BudgetDao
    abstract fun smsDao(): SmsDao
    abstract fun accountDao(): AccountDao
}
