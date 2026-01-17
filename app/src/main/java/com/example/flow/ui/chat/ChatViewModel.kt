package com.example.flow.ui.chat

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.repository.TransactionRepository
import com.example.flow.data.repository.AccountRepository
import com.example.flow.domain.model.ParsedExpense
import com.example.flow.domain.parser.TransactionParser
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

class ChatViewModel(
    private val repository: TransactionRepository,
    private val accountRepository: AccountRepository
) : ViewModel() {

    private val _inputText = MutableStateFlow("")
    val inputText: StateFlow<String> = _inputText.asStateFlow()

    private val _chatMessages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val chatMessages: StateFlow<List<ChatMessage>> = _chatMessages.asStateFlow()

    fun onInputTextChanged(text: String) {
        _inputText.value = text
    }

    fun onSendMessage() {
        val text = _inputText.value.trim()
        if (text.isEmpty()) return

        viewModelScope.launch {
            _chatMessages.value = _chatMessages.value + ChatMessage(text, isUser = true)

            val parsed = TransactionParser.parse(text)

            if (parsed.amount != null && parsed.amount > 0) {
                val accounts = accountRepository.getAllAccounts().first()
                val firstAccountId = accounts.firstOrNull()?.id
                repository.addTransaction(parsed, firstAccountId)

                val categoryDisplay = parsed.category ?: "uncategorized"
                val amountDisplay = "$${parsed.amount / 100.0}"
                _chatMessages.value = _chatMessages.value + ChatMessage(
                    "Saved: $amountDisplay for $categoryDisplay",
                    isUser = false
                )
            } else {
                _chatMessages.value = _chatMessages.value + ChatMessage(
                    "Could not detect amount. Try something like \"today 500 lunch\"",
                    isUser = false
                )
            }

            _inputText.value = ""
        }
    }
}

data class ChatMessage(
    val text: String,
    val isUser: Boolean
)
