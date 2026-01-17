package com.example.flow.ui.analytics

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.flow.data.repository.TransactionRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import java.util.Calendar

class AnalyticsViewModel(
    private val repository: TransactionRepository
) : ViewModel() {

    private val _selectedPeriod = MutableStateFlow(Period.Month)
    val selectedPeriod = _selectedPeriod.asStateFlow()

    private val _customDateRange = MutableStateFlow<Pair<Long, Long>?>(null)
    val customDateRange = _customDateRange.asStateFlow()

    val transactions = repository.getAllTransactions()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val categorySpending: Flow<Map<String, Long>> = transactions.map { txs ->
        getFilteredTransactions(txs)
            .filter { it.type == "EXPENSE" }
            .filter { it.category != null }
            .groupBy { it.category!! }
            .mapValues { (_, transactions) ->
                transactions.sumOf { it.amount }
            }
            .toList()
            .sortedByDescending { it.second }
            .associate { it.first to it.second }
    }

    val dailySpending: Flow<List<Pair<Long, Long>>> = transactions.map { txs ->
        val filtered = getFilteredTransactions(txs).filter { it.type == "EXPENSE" }

        if (filtered.isEmpty()) return@map emptyList()

        val (startDate, endDate) = getDateRange()

        val dailyMap = mutableMapOf<Long, Long>()

        var currentDay = startDate
        val calendar = Calendar.getInstance()

        while (currentDay <= endDate) {
            dailyMap[currentDay] = 0L
            calendar.timeInMillis = currentDay
            calendar.add(Calendar.DAY_OF_MONTH, 1)
            currentDay = calendar.timeInMillis
        }

        filtered.forEach { tx ->
            val dayKey = getDayKey(tx.timestamp)
            dailyMap[dayKey] = (dailyMap[dayKey] ?: 0L) + tx.amount
        }

        dailyMap.toList().sortedBy { it.first }
    }

    val monthlySpending: Flow<List<Pair<Long, Long>>> = transactions.map { txs ->
        val filtered = getFilteredTransactions(txs).filter { it.type == "EXPENSE" }

        if (filtered.isEmpty()) return@map emptyList()

        val monthlyMap = mutableMapOf<Long, Long>()

        val calendar = Calendar.getInstance()
        val currentMonth = calendar.get(Calendar.MONTH)
        val currentYear = calendar.get(Calendar.YEAR)

        for (month in 0..11) {
            calendar.set(currentYear, month, 1)
            calendar.set(Calendar.HOUR_OF_DAY, 0)
            calendar.set(Calendar.MINUTE, 0)
            calendar.set(Calendar.SECOND, 0)
            calendar.set(Calendar.MILLISECOND, 0)
            val monthStart = calendar.timeInMillis

            calendar.set(currentYear, month, calendar.getActualMaximum(Calendar.DAY_OF_MONTH))
            calendar.set(Calendar.HOUR_OF_DAY, 23)
            calendar.set(Calendar.MINUTE, 59)
            calendar.set(Calendar.SECOND, 59)
            calendar.set(Calendar.MILLISECOND, 999)
            val monthEnd = calendar.timeInMillis

            monthlyMap[monthStart] = 0L
        }

        filtered.forEach { tx ->
            val monthKey = getMonthKey(tx.timestamp)
            monthlyMap[monthKey] = (monthlyMap[monthKey] ?: 0L) + tx.amount
        }

        monthlyMap.toList().sortedBy { it.first }
    }

    fun onPeriodChanged(period: Period) {
        _selectedPeriod.value = period
    }

    fun onCustomDateRangeChanged(start: Long, end: Long) {
        _customDateRange.value = start to end
    }

    private fun getFilteredTransactions(txs: List<com.example.flow.data.local.entity.TransactionEntity>): List<com.example.flow.data.local.entity.TransactionEntity> {
        val (startDate, endDate) = getDateRange()
        return txs.filter { it.timestamp in startDate..endDate }
    }

    private fun getDateRange(): Pair<Long, Long> {
        val calendar = Calendar.getInstance()
        val now = calendar.timeInMillis

        return when (_selectedPeriod.value) {
            Period.Week -> {
                calendar.add(Calendar.WEEK_OF_YEAR, -1)
                calendar.timeInMillis to now
            }
            Period.Month -> {
                calendar.set(Calendar.DAY_OF_MONTH, 1)
                calendar.set(Calendar.HOUR_OF_DAY, 0)
                calendar.set(Calendar.MINUTE, 0)
                calendar.set(Calendar.SECOND, 0)
                calendar.set(Calendar.MILLISECOND, 0)
                calendar.timeInMillis to now
            }
            Period.Year -> {
                calendar.set(Calendar.DAY_OF_YEAR, 1)
                calendar.set(Calendar.HOUR_OF_DAY, 0)
                calendar.set(Calendar.MINUTE, 0)
                calendar.set(Calendar.SECOND, 0)
                calendar.set(Calendar.MILLISECOND, 0)
                calendar.timeInMillis to now
            }
            Period.Custom -> {
                _customDateRange.value ?: (0L to now)
            }
        }
    }

    private fun getDayKey(timestamp: Long): Long {
        val calendar = Calendar.getInstance().apply { timeInMillis = timestamp }
        calendar.set(Calendar.HOUR_OF_DAY, 0)
        calendar.set(Calendar.MINUTE, 0)
        calendar.set(Calendar.SECOND, 0)
        calendar.set(Calendar.MILLISECOND, 0)
        return calendar.timeInMillis
    }

    private fun getMonthKey(timestamp: Long): Long {
        val calendar = Calendar.getInstance().apply { timeInMillis = timestamp }
        calendar.set(Calendar.DAY_OF_MONTH, 1)
        calendar.set(Calendar.HOUR_OF_DAY, 0)
        calendar.set(Calendar.MINUTE, 0)
        calendar.set(Calendar.SECOND, 0)
        calendar.set(Calendar.MILLISECOND, 0)
        return calendar.timeInMillis
    }
}
