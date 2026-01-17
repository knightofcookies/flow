package com.example.flow.ui.transactions

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.local.entity.TransactionEntity
import com.example.flow.data.repository.TransactionRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class TransactionListViewModel(
    private val repository: TransactionRepository
) : ViewModel() {

    private val _searchQuery = MutableStateFlow("")
    val searchQuery = _searchQuery.asStateFlow()

    private val _selectedCategory = MutableStateFlow<String?>(null)
    val selectedCategory = _selectedCategory.asStateFlow()

    private val _dateRange = MutableStateFlow<Pair<Long, Long>?>(null)
    val dateRange = _dateRange.asStateFlow()

    val transactions = repository.getAllTransactions()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun onSearchQueryChanged(query: String) {
        _searchQuery.value = query
    }

    fun onCategoryFilterChanged(category: String?) {
        _selectedCategory.value = category
    }

    fun onDateRangeChanged(range: Pair<Long, Long>?) {
        _dateRange.value = range
    }

    fun deleteTransaction(id: Long) {
        viewModelScope.launch {
            repository.deleteTransaction(id)
        }
    }

    fun getFilteredTransactions() = combine(
        transactions,
        searchQuery,
        selectedCategory,
        dateRange
    ) { txs, query, category, range ->
        var filtered = txs

        if (query.isNotBlank()) {
            filtered = filtered.filter { tx ->
                tx.note?.contains(query, ignoreCase = true) == true ||
                tx.category?.contains(query, ignoreCase = true) == true
            }
        }

        if (category != null) {
            filtered = filtered.filter { it.category == category }
        }

        if (range != null) {
            filtered = filtered.filter { it.timestamp in range.first..range.second }
        }

        filtered.sortedByDescending { it.timestamp }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
}
