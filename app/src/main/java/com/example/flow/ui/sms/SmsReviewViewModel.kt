package com.example.flow.ui.sms

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.local.entity.SmsTransactionEntity
import com.example.flow.data.repository.SmsRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class SmsReviewViewModel(
    private val smsRepository: SmsRepository
) : ViewModel() {

    private val _pendingSmsTransactions = MutableStateFlow<List<SmsTransactionEntity>>(emptyList())
    val pendingSmsTransactions: StateFlow<List<SmsTransactionEntity>> = _pendingSmsTransactions.asStateFlow()

    private val _allSmsTransactions = MutableStateFlow<List<SmsTransactionEntity>>(emptyList())
    val allSmsTransactions: StateFlow<List<SmsTransactionEntity>> = _allSmsTransactions.asStateFlow()

    init {
        loadPendingSmsTransactions()
        loadAllSmsTransactions()
    }

    private fun loadPendingSmsTransactions() {
        viewModelScope.launch {
            smsRepository.getPendingSmsTransactions().collect { transactions ->
                _pendingSmsTransactions.value = transactions
            }
        }
    }

    private fun loadAllSmsTransactions() {
        viewModelScope.launch {
            smsRepository.getAllSmsTransactions().collect { transactions ->
                _allSmsTransactions.value = transactions
            }
        }
    }

    fun approveTransaction(smsTransactionId: Long) {
        viewModelScope.launch {
            smsRepository.approveSmsTransaction(smsTransactionId)
        }
    }

    fun rejectTransaction(smsTransactionId: Long) {
        viewModelScope.launch {
            smsRepository.rejectSmsTransaction(smsTransactionId)
        }
    }

    fun deleteTransaction(smsTransactionId: Long) {
        viewModelScope.launch {
            smsRepository.deleteSmsTransaction(smsTransactionId)
        }
    }

    fun bulkApproveAll() {
        viewModelScope.launch {
            val pendingIds = _pendingSmsTransactions.value.map { it.id }
            smsRepository.bulkApproveSmsTransactions(pendingIds)
        }
    }

    fun bulkRejectAll() {
        viewModelScope.launch {
            val pendingIds = _pendingSmsTransactions.value.map { it.id }
            smsRepository.bulkRejectSmsTransactions(pendingIds)
        }
    }

    fun refresh() {
        loadPendingSmsTransactions()
        loadAllSmsTransactions()
    }
}
