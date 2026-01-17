package com.example.flow.data.repository

import com.example.flow.data.local.dao.CategoryDao
import com.example.flow.data.local.entity.CategoryEntity
import kotlinx.coroutines.flow.Flow

class CategoryRepository(private val categoryDao: CategoryDao) {

    fun getAllCategories(): Flow<List<CategoryEntity>> {
        return categoryDao.getAll()
    }

    suspend fun getCategoryById(id: Long): CategoryEntity? {
        return categoryDao.getById(id)
    }

    suspend fun createCategory(name: String, color: Long, icon: String?) {
        val category = CategoryEntity(
            name = name,
            color = color,
            icon = icon,
            isDefault = false,
            createdAt = System.currentTimeMillis()
        )
        categoryDao.insert(category)
    }

    suspend fun updateCategory(category: CategoryEntity) {
        categoryDao.update(category)
    }

    suspend fun deleteCategory(id: Long) {
        categoryDao.delete(id)
    }

    suspend fun initializeDefaultCategories() {
        val existing = categoryDao.getDefaultCategories()
        if (existing.isEmpty()) {
            
        }
    }
}
