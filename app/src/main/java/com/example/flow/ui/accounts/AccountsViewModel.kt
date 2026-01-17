package com.example.flow.ui.accounts

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.local.entity.AccountEntity
import com.example.flow.data.repository.AccountRepository
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class AccountsViewModel(
    private val accountRepository: AccountRepository
) : ViewModel() {

    val accounts = accountRepository.getAllAccounts()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun onAddAccount(
        name: String,
        type: String,
        initialBalance: Long,
        color: Long,
        icon: String?
    ) {
        viewModelScope.launch {
            accountRepository.createAccount(name, type, initialBalance, color, icon)
        }
    }

    fun onUpdateAccount(account: AccountEntity) {
        viewModelScope.launch {
            accountRepository.updateAccount(account)
        }
    }

    fun onDeleteAccount(id: Long) {
        viewModelScope.launch {
            accountRepository.deleteAccount(id)
        }
    }
}
