package com.example.flow.domain.parser

import com.example.flow.domain.model.ParsedExpense
import java.util.Currency

object TransactionParser {
    fun parse(input: String): ParsedExpense {
        val amount = findAmount(input)
        val date = findDate(input)
        val category = findCategory(input)
        val note = if (amount != null) input.removePrefix(category ?: "").trim() else input.trim()

        return ParsedExpense(
            amount = amount,
            category = category,
            date = date,
            note = if (note.isEmpty()) null else note
        )
    }

    private fun findAmount(input: String): Long? {
        val cleanInput = input.replace(",", "")
        val amountPattern = Regex("""(?<![0-9])([0-9]+(?:\.[0-9]{1,2})?)(?![0-9])""")
        val match = amountPattern.find(cleanInput)
        
        return match?.groupValues?.get(1)?.let { amountStr ->
            if (amountStr.contains(".")) {
                val parts = amountStr.split(".")
                val dollars = parts[0].toLongOrNull() ?: 0L
                val cents = parts[1].toLongOrNull() ?: 0L
                dollars * 100 + cents
            } else {
                amountStr.toLongOrNull()
            }
        }
    }

    private fun findDate(input: String): Long? {
        return if (input.contains("today", ignoreCase = true)) {
            System.currentTimeMillis()
        } else {
            null
        }
    }

    private fun findCategory(input: String): String? {
        val words = input.split("\\s+".toRegex()).filter { it.isNotEmpty() }
        if (words.size >= 2) {
            val lastWord = words.last()
            if (lastWord.matches(Regex("[a-zA-Z]+"))) {
                return lastWord
            }
        }
        return null
    }
}
