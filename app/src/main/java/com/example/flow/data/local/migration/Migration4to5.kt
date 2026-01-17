package com.example.flow.data.local.migration

import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

val MIGRATION_4_5 = object : Migration(4, 5) {
    override fun migrate(database: SupportSQLiteDatabase) {
        database.execSQL(
            """
            CREATE TABLE IF NOT EXISTS accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
                name TEXT NOT NULL,
                type TEXT NOT NULL,
                initialBalance INTEGER NOT NULL,
                currentBalance INTEGER NOT NULL,
                color INTEGER NOT NULL,
                icon TEXT,
                createdAt INTEGER NOT NULL
            )
            """.trimIndent()
        )

        database.execSQL("ALTER TABLE transactions ADD COLUMN accountId INTEGER")

        database.execSQL(
            """
            INSERT INTO accounts (name, type, initialBalance, currentBalance, color, icon, createdAt)
            VALUES ('Cash', 'CASH', 0, 0, 4283535363, NULL, ${System.currentTimeMillis()})
            """.trimIndent()
        )

        database.execSQL("UPDATE transactions SET accountId = 1 WHERE accountId IS NULL")
    }
}
