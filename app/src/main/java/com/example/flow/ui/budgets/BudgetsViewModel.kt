package com.example.flow.ui.budgets

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.repository.BudgetRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.Calendar

class BudgetsViewModel(
    private val budgetRepository: BudgetRepository
) : ViewModel() {

    private val calendar = Calendar.getInstance()
    val selectedMonth = MutableStateFlow(calendar.get(Calendar.MONTH) + 1)
    val selectedYear = MutableStateFlow(calendar.get(Calendar.YEAR))

    val budgetsWithSpending = selectedMonth
        .combine(selectedYear) { month, year ->
            Pair(month, year)
        }
        .flatMapLatest { (month, year) ->
            budgetRepository.getBudgetWithSpending(month - 1, year)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun onMonthChanged(month: Int) {
        selectedMonth.value = month
    }

    fun onYearChanged(year: Int) {
        selectedYear.value = year
    }

    fun onSetBudget(categoryId: Long, amount: Long) {
        viewModelScope.launch {
            budgetRepository.setBudget(
                categoryId = categoryId,
                amount = amount,
                month = selectedMonth.value - 1,
                year = selectedYear.value
            )
        }
    }

    fun onDeleteBudget(id: Long) {
        viewModelScope.launch {
            budgetRepository.deleteBudget(id)
        }
    }
}
