package com.example.flow.data.local

import android.content.Context
import androidx.room.Room
import com.example.flow.data.local.migration.MIGRATION_1_2
import com.example.flow.data.local.migration.MIGRATION_2_3
import com.example.flow.data.local.migration.MIGRATION_3_4

object DatabaseProvider {
    @Volatile
    private var INSTANCE: AppDatabase? = null

    fun getDatabase(context: Context): AppDatabase {
        return INSTANCE ?: synchronized(this) {
            val instance = Room.databaseBuilder(
                context.applicationContext,
                AppDatabase::class.java,
                "flow_database"
            )
                .addMigrations(MIGRATION_1_2, MIGRATION_2_3, MIGRATION_3_4)
                .fallbackToDestructiveMigration()
                .build()
            INSTANCE = instance
            instance
        }
    }
}
