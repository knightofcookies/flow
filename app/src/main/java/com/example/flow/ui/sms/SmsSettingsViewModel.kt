package com.example.flow.ui.sms

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.repository.SmsRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class SmsSettingsViewModel(
    private val smsRepository: SmsRepository
) : ViewModel() {

    private val _isSmsParsingEnabled = MutableStateFlow(true)
    val isSmsParsingEnabled: StateFlow<Boolean> = _isSmsParsingEnabled.asStateFlow()

    private val _testParseResult = MutableStateFlow<TestParseResult?>(null)
    val testParseResult: StateFlow<TestParseResult?> = _testParseResult.asStateFlow()

    data class TestParseResult(
        val isSuccess: Boolean,
        val parsedAmount: String?,
        val parsedCategory: String?,
        val parsedNote: String?
    )

    fun onSmsParsingToggled(enabled: Boolean) {
        _isSmsParsingEnabled.value = enabled
    }

    fun testSmsParsing(message: String) {
        viewModelScope.launch {
            val parsed = smsRepository.testSmsParsing(message)
            _testParseResult.value = if (parsed != null) {
                TestParseResult(
                    isSuccess = true,
                    parsedAmount = "${parsed.amount?.div(100)}",
                    parsedCategory = parsed.category,
                    parsedNote = parsed.note
                )
            } else {
                TestParseResult(
                    isSuccess = false,
                    parsedAmount = null,
                    parsedCategory = null,
                    parsedNote = null
                )
            }
        }
    }

    fun clearTestResult() {
        _testParseResult.value = null
    }
}
