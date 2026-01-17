package com.example.flow.data.repository

import com.example.flow.data.local.dao.SmsDao
import com.example.flow.data.local.dao.TransactionDao
import com.example.flow.data.local.entity.SmsTransactionEntity
import com.example.flow.data.local.entity.TransactionEntity
import com.example.flow.domain.model.ParsedExpense
import com.example.flow.sms.parser.SmsParser
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

class SmsRepository(
    private val smsDao: SmsDao,
    private val transactionDao: TransactionDao,
    private val smsParser: SmsParser
) {

    suspend fun processIncomingSms(message: String): Boolean {
        if (!smsParser.isBankSms(message)) {
            return false
        }

        val parsedExpense = smsParser.parseBankSms(message) ?: return false

        val smsTransaction = SmsTransactionEntity(
            originalMessage = message,
            parsedAmount = parsedExpense.amount,
            parsedCategory = parsedExpense.category,
            parsedNote = parsedExpense.note,
            parsedDate = parsedExpense.date,
            isReviewed = false,
            isImported = false,
            createdAt = System.currentTimeMillis()
        )

        smsDao.insert(smsTransaction)
        return true
    }

    fun getAllSmsTransactions(): Flow<List<SmsTransactionEntity>> {
        return smsDao.getAllSmsTransactions()
    }

    fun getPendingSmsTransactions(): Flow<List<SmsTransactionEntity>> {
        return smsDao.getPendingSmsTransactions()
    }

    suspend fun getSmsTransactionById(id: Long): SmsTransactionEntity? {
        return smsDao.getSmsTransactionById(id)
    }

    suspend fun updateSmsTransaction(smsTransaction: SmsTransactionEntity) {
        smsDao.update(smsTransaction)
    }

    suspend fun approveSmsTransaction(smsTransactionId: Long): Long? {
        val smsTransaction = smsDao.getSmsTransactionById(smsTransactionId) ?: return null

        val transaction = TransactionEntity(
            amount = smsTransaction.parsedAmount ?: 0L,
            type = "EXPENSE",
            category = smsTransaction.parsedCategory,
            note = smsTransaction.parsedNote,
            timestamp = smsTransaction.parsedDate ?: System.currentTimeMillis(),
            source = "SMS"
        )

        val transactionId = transactionDao.insert(transaction)

        smsTransaction.copy(
            isReviewed = true,
            isImported = true
        ).let { smsDao.update(it) }

        return transactionId
    }

    suspend fun rejectSmsTransaction(smsTransactionId: Long) {
        val smsTransaction = smsDao.getSmsTransactionById(smsTransactionId) ?: return

        smsDao.update(
            smsTransaction.copy(
                isReviewed = true,
                isImported = false
            )
        )
    }

    suspend fun deleteSmsTransaction(smsTransactionId: Long) {
        val smsTransaction = smsDao.getSmsTransactionById(smsTransactionId) ?: return
        smsDao.delete(smsTransaction)
    }

    suspend fun bulkApproveSmsTransactions(smsTransactionIds: List<Long>) {
        smsTransactionIds.forEach { approveSmsTransaction(it) }
    }

    suspend fun bulkRejectSmsTransactions(smsTransactionIds: List<Long>) {
        smsTransactionIds.forEach { rejectSmsTransaction(it) }
    }

    suspend fun testSmsParsing(message: String): ParsedExpense? {
        return if (smsParser.isBankSms(message)) {
            smsParser.parseBankSms(message)
        } else {
            null
        }
    }
}
