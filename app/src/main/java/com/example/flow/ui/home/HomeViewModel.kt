package com.example.flow.ui.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.local.entity.TransactionEntity
import com.example.flow.data.repository.TransactionRepository
import com.example.flow.data.repository.BudgetRepository
import com.example.flow.data.repository.AccountRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import java.util.Calendar

class HomeViewModel(
    private val repository: TransactionRepository,
    private val budgetRepository: BudgetRepository,
    private val accountRepository: AccountRepository
) : ViewModel() {

    val transactions = repository.getAllTransactions()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val monthlyTotal: Flow<Long> = transactions.map { txs ->
        val calendar = Calendar.getInstance()
        val currentMonth = calendar.get(Calendar.MONTH)
        val currentYear = calendar.get(Calendar.YEAR)

        txs
            .filter { it.type == "EXPENSE" }
            .filter { tx ->
                val txCalendar = Calendar.getInstance().apply { timeInMillis = tx.timestamp }
                txCalendar.get(Calendar.MONTH) == currentMonth &&
                txCalendar.get(Calendar.YEAR) == currentYear
            }
            .sumOf { it.amount }
    }

    val todayTotal: Flow<Long> = transactions.map { txs ->
        val calendar = Calendar.getInstance()
        val todayStart = calendar.apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis

        txs
            .filter { it.type == "EXPENSE" }
            .filter { it.timestamp >= todayStart }
            .sumOf { it.amount }
    }

    val transactionCount: Flow<Int> = transactions.map { txs ->
        txs.size
    }

    val recentTransactions: Flow<List<TransactionEntity>> = transactions.map { txs ->
        txs.sortedByDescending { it.timestamp }.take(5)
    }

    val categoryBreakdown: Flow<Map<String, Long>> = transactions.map { txs ->
        txs
            .filter { it.type == "EXPENSE" }
            .filter { it.category != null }
            .groupBy { it.category!! }
            .mapValues { (_, transactions) ->
                transactions.sumOf { it.amount }
            }
            .toList()
            .sortedByDescending { it.second }
            .take(5)
            .associate { it.first to it.second }
    }

    val budgetAlerts: Flow<List<com.example.flow.data.repository.BudgetAlert>> = budgetRepository.checkOverBudget(
        Calendar.getInstance().get(Calendar.MONTH) + 1,
        Calendar.getInstance().get(Calendar.YEAR)
    )

    val accounts = accountRepository.getAllAccounts()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val totalBalance: Flow<Long> = accounts.map { accountList ->
        accountList.sumOf { it.currentBalance }
    }

    fun refreshData() {

    }
}
