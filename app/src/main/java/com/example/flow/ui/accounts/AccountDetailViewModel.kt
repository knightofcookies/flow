package com.example.flow.ui.accounts

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.repository.AccountRepository
import com.example.flow.data.repository.TransactionRepository
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn

class AccountDetailViewModel(
    private val accountRepository: AccountRepository,
    private val transactionRepository: TransactionRepository,
    savedStateHandle: SavedStateHandle
) : ViewModel() {

    private val accountId: Long = checkNotNull(savedStateHandle["accountId"])

    val account = accountRepository.getAllAccounts()
        .map { accounts -> accounts.find { it.id == accountId } }
        .filterNotNull()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    val transactions = transactionRepository.getAllTransactions()
        .map { transactions -> transactions.filter { it.accountId == accountId } }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
}
