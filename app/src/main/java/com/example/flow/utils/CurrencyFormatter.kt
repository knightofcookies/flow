package com.example.flow.utils

object CurrencyFormatter {
    fun formatCents(amountInCents: Long, symbol: String = "₹"): String {
        val amount = amountInCents / 100.0
        return "$symbol${"%.2f".format(amount)}"
    }

    fun formatCents(amountInCents: Int, symbol: String = "₹"): String {
        val amount = amountInCents / 100.0
        return "$symbol${"%.2f".format(amount)}"
    }
}
