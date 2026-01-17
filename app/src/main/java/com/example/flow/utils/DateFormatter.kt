package com.example.flow.utils

import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

fun formatTime(timestamp: Long): String {
    return SimpleDateFormat("hh:mm a", Locale.getDefault()).format(Date(timestamp))
}

fun formatAmount(amount: Long): String {
    return "₹${amount / 100.0}"
}

fun formatAmountForEdit(amount: Long): String {
    return (amount / 100.0).toString()
}

fun formatDate(timestamp: Long): String {
    return SimpleDateFormat("MMMM dd, yyyy", Locale.getDefault()).format(Date(timestamp))
}

fun getDateHeader(timestamp: Long): String {
    val calendar = Calendar.getInstance()
    val today = calendar.apply {
        set(Calendar.HOUR_OF_DAY, 0)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
    }.timeInMillis

    val yesterday = today - 24 * 60 * 60 * 1000

    return when {
        timestamp >= today -> "Today"
        timestamp >= yesterday -> "Yesterday"
        else -> SimpleDateFormat("MMMM dd, yyyy", Locale.getDefault()).format(Date(timestamp))
    }
}
