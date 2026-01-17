package com.example.flow.ui.transactions

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.local.entity.TransactionEntity
import com.example.flow.data.repository.TransactionRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class TransactionEditViewModel(
    private val repository: TransactionRepository,
    savedStateHandle: SavedStateHandle
) : ViewModel() {

    private val transactionId = savedStateHandle.get<Long>("transactionId") ?: 0L

    private val _transaction = MutableStateFlow<TransactionEntity?>(null)
    val transaction = _transaction.asStateFlow()

    init {
        loadTransaction()
    }

    private fun loadTransaction() {
        viewModelScope.launch {
            val tx = repository.getTransactionById(transactionId)
            _transaction.value = tx
        }
    }

    fun updateTransaction(
        id: Long,
        amount: Long,
        category: String?,
        note: String?,
        timestamp: Long,
        accountId: Long?
    ) {
        viewModelScope.launch {
            val existingTransaction = repository.getTransactionById(id)
            existingTransaction?.let { tx ->
                val updatedTransaction = tx.copy(
                    amount = amount,
                    category = category,
                    note = note,
                    timestamp = timestamp,
                    accountId = accountId
                )
                repository.updateTransaction(updatedTransaction)
            }
        }
    }
}
