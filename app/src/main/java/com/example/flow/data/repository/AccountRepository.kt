package com.example.flow.data.repository

import com.example.flow.data.local.dao.AccountDao
import com.example.flow.data.local.dao.TransactionDao
import com.example.flow.data.local.entity.AccountEntity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

class AccountRepository(
    private val accountDao: AccountDao,
    private val transactionDao: TransactionDao
) {

    fun getAllAccounts(): Flow<List<AccountEntity>> = accountDao.getAll()

    suspend fun getAccountById(id: Long): AccountEntity? = accountDao.getById(id)

    suspend fun createAccount(
        name: String,
        type: String,
        initialBalance: Long,
        color: Long,
        icon: String?
    ): Long {
        val account = AccountEntity(
            name = name,
            type = type,
            initialBalance = initialBalance,
            currentBalance = initialBalance,
            color = color,
            icon = icon,
            createdAt = System.currentTimeMillis()
        )
        return accountDao.insert(account)
    }

    suspend fun updateAccount(account: AccountEntity) {
        accountDao.update(account)
    }

    suspend fun deleteAccount(id: Long) {
        accountDao.delete(id)
    }

    suspend fun updateAccountBalance(accountId: Long, amount: Long) {
        accountDao.updateBalance(accountId, amount)
    }

    fun getAccountBalanceHistory(accountId: Long): Flow<List<BalanceSnapshot>> {
        return transactionDao.getAllTransactions()
            .map { transactions ->
                transactions
                    .filter { it.accountId == accountId }
                    .groupBy {
                        it.timestamp / (24 * 60 * 60 * 1000)
                    }
                    .map { (dayKey, txs) ->
                        BalanceSnapshot(
                            date = dayKey * (24 * 60 * 60 * 1000),
                            balance = txs.sumOf { if (it.type == "EXPENSE") -it.amount else it.amount }
                        )
                    }
                    .sortedBy { it.date }
            }
    }
}

data class BalanceSnapshot(
    val date: Long,
    val balance: Long
)
