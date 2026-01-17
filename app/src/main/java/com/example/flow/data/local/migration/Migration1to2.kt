package com.example.flow.data.local.migration

import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

val MIGRATION_1_2 = object : Migration(1, 2) {
    override fun migrate(database: SupportSQLiteDatabase) {
        database.execSQL("""
            CREATE TABLE IF NOT EXISTS categories (
                id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
                name TEXT NOT NULL,
                color INTEGER NOT NULL,
                icon TEXT,
                isDefault INTEGER NOT NULL,
                createdAt INTEGER NOT NULL
            )
        """)

        val defaultCategories = listOf(
            "Food" to 0xFFFF6B6B,
            "Transport" to 0xFF4ECDC4,
            "Shopping" to 0xFF45B7D1,
            "Entertainment" to 0xFF96CEB4,
            "Bills" to 0xFFFFEAA7,
            "Health" to 0xFFDDA0DD,
            "Others" to 0xFF98D8C8
        )

        val currentTime = System.currentTimeMillis()
        defaultCategories.forEachIndexed { index, (name, color) ->
            database.execSQL("""
                INSERT INTO categories (name, color, icon, isDefault, createdAt)
                VALUES ('$name', $color, NULL, 1, $currentTime)
            """)
        }
    }
}
