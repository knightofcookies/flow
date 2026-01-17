package com.example.flow.data.local.migration

import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

val MIGRATION_3_4 = object : Migration(3, 4) {
    override fun migrate(database: SupportSQLiteDatabase) {
        database.execSQL(
            """
            CREATE TABLE IF NOT EXISTS sms_transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
                originalMessage TEXT NOT NULL,
                parsedAmount INTEGER,
                parsedCategory TEXT,
                parsedNote TEXT,
                parsedDate INTEGER,
                isReviewed INTEGER NOT NULL DEFAULT 0,
                isImported INTEGER NOT NULL DEFAULT 0,
                createdAt INTEGER NOT NULL
            )
            """.trimIndent()
        )
    }
}
