package com.example.flow.ui.analytics

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.local.entity.TransactionEntity
import com.example.flow.data.repository.TransactionRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn

class CategoryDetailViewModel(
    private val repository: TransactionRepository,
    private val category: String
) : ViewModel() {

    val transactions = repository.getAllTransactions()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val categoryTransactions: Flow<List<TransactionEntity>> = transactions.map { txs ->
        txs
            .filter { it.category == category }
            .sortedByDescending { it.timestamp }
    }

    val totalSpending: Flow<Long> = transactions.map { txs ->
        txs
            .filter { it.category == category && it.type == "EXPENSE" }
            .sumOf { it.amount }
    }

    val transactionCount: Flow<Int> = transactions.map { txs ->
        txs.count { it.category == category }
    }
}
