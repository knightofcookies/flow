package com.example.flow.data.repository

import com.example.flow.data.local.dao.TransactionDao
import com.example.flow.data.local.entity.TransactionEntity
import com.example.flow.domain.model.ParsedExpense
import kotlinx.coroutines.flow.Flow

class TransactionRepository(private val transactionDao: TransactionDao) {

    suspend fun isDuplicate(parsed: ParsedExpense): Boolean {
        val transactions = transactionDao.getAllTransactionsSync()
        val windowMinutes = 5
        val windowMs = windowMinutes * 60 * 1000L

        return transactions.any { transaction ->
            val isSameAmount = transaction.amount == parsed.amount
            val isSameCategory = transaction.category == parsed.category
            val isWithinWindow = kotlin.math.abs(transaction.timestamp - (parsed.date ?: System.currentTimeMillis())) < windowMs
            isSameAmount && isSameCategory && isWithinWindow
        }
    }

    suspend fun addTransaction(parsed: ParsedExpense, accountId: Long? = null): Long {
        val entity = TransactionEntity(
            amount = parsed.amount ?: 0L,
            type = "EXPENSE",
            category = parsed.category,
            note = parsed.note,
            timestamp = parsed.date ?: System.currentTimeMillis(),
            source = "MANUAL",
            accountId = accountId
        )
        return transactionDao.insert(entity)
    }

    fun getAllTransactions(): Flow<List<TransactionEntity>> {
        return transactionDao.getAllTransactions()
    }

    suspend fun deleteAll() {
        transactionDao.deleteAll()
    }

    suspend fun deleteTransaction(id: Long) {
        transactionDao.deleteTransaction(id)
    }

    suspend fun updateTransaction(transaction: TransactionEntity) {
        transactionDao.updateTransaction(transaction)
    }

    suspend fun getTransactionById(id: Long): TransactionEntity? {
        return transactionDao.getTransactionById(id)
    }
}
