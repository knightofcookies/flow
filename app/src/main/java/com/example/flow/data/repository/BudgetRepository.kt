package com.example.flow.data.repository

import com.example.flow.data.local.dao.BudgetDao
import com.example.flow.data.local.dao.CategoryDao
import com.example.flow.data.local.dao.TransactionDao
import com.example.flow.data.local.entity.BudgetEntity
import com.example.flow.data.local.entity.CategoryEntity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import java.util.Calendar

data class BudgetWithSpending(
    val budget: BudgetEntity,
    val category: CategoryEntity?,
    val spent: Long,
    val remaining: Long,
    val percentage: Float
)

data class BudgetAlert(
    val categoryName: String,
    val budget: Long,
    val spent: Long,
    val isOverBudget: Boolean
)

class BudgetRepository(
    private val budgetDao: BudgetDao,
    private val categoryDao: CategoryDao,
    private val transactionDao: TransactionDao
) {

    fun getAllBudgets(): Flow<List<BudgetEntity>> {
        return budgetDao.getAll()
    }

    suspend fun setBudget(categoryId: Long, amount: Long, month: Int, year: Int) {
        val existing = budgetDao.getByCategoryAndMonth(categoryId, month, year)
        if (existing != null) {
            budgetDao.update(existing.copy(amount = amount))
        } else {
            val budget = BudgetEntity(
                categoryId = categoryId,
                amount = amount,
                month = month,
                year = year,
                createdAt = System.currentTimeMillis()
            )
            budgetDao.insert(budget)
        }
    }

    fun getBudgetWithSpending(month: Int, year: Int): Flow<List<BudgetWithSpending>> {
        return combine(
            budgetDao.getBudgetsForMonth(month, year),
            transactionDao.getAllTransactions(),
            categoryDao.getAll()
        ) { budgets, transactions, categories ->
            val calendar = Calendar.getInstance()
            calendar.set(year, month, 1, 0, 0, 0)
            calendar.set(Calendar.MILLISECOND, 0)
            val monthStart = calendar.timeInMillis

            calendar.set(year, month, calendar.getActualMaximum(Calendar.DAY_OF_MONTH), 23, 59, 59)
            calendar.set(Calendar.MILLISECOND, 999)
            val monthEnd = calendar.timeInMillis

            val categoryMap = categories.associateBy { it.id }

            budgets.map { budget ->
                val category = categoryMap[budget.categoryId]
                val spent = transactions
                    .filter { it.type == "EXPENSE" && it.category == category?.name }
                    .filter { it.timestamp in monthStart..monthEnd }
                    .sumOf { it.amount }

                val remaining = budget.amount - spent
                val percentage = if (budget.amount > 0) {
                    (spent.toFloat() / budget.amount.toFloat()) * 100f
                } else {
                    0f
                }

                BudgetWithSpending(
                    budget = budget,
                    category = category,
                    spent = spent,
                    remaining = remaining,
                    percentage = percentage
                )
            }
        }
    }

    fun checkOverBudget(month: Int, year: Int): Flow<List<BudgetAlert>> {
        return getBudgetWithSpending(month, year).map { budgetsWithSpending ->
            budgetsWithSpending.filter { it.spent > it.budget.amount }
                .map { BudgetAlert(
                    categoryName = it.category?.name ?: "Unknown",
                    budget = it.budget.amount,
                    spent = it.spent,
                    isOverBudget = true
                ) }
        }
    }

    suspend fun deleteBudget(id: Long) {
        budgetDao.delete(id)
    }

    suspend fun resetBudgetsForNewMonth(previousMonth: Int, previousYear: Int, newMonth: Int, newYear: Int) {
        val previousBudgets = budgetDao.getBudgetsForMonth(previousMonth, previousYear).first()
        previousBudgets.forEach { budget ->
            setBudget(
                categoryId = budget.categoryId,
                amount = budget.amount,
                month = newMonth,
                year = newYear
            )
        }
    }
}
