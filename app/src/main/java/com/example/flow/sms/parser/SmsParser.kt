package com.example.flow.sms.parser

import com.example.flow.domain.model.ParsedExpense
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class SmsParser {

    private val bankKeywords = listOf(
        "SBI", "HDFC", "ICICI", "AXIS", "KOTAK", "IndusInd", "Yes Bank",
        "Canara", "Union Bank", "Bank of Baroda", "PNB", "IDFC", "Federal"
    )

    private val debitKeywords = listOf(
        "debited", "spent", "purchase", "paid to", "paid", "transaction"
    )

    private val currencyPatterns = listOf(
        "Rs\\.?\\s*(\\d+(?:\\.\\d+)?)",
        "INR\\s*(\\d+(?:\\.\\d+)?)",
        "₹\\s*(\\d+(?:,\\d+)*(?:\\.\\d+)?)",
        "(\\d+(?:,\\d+)*(?:\\.\\d+)?)\\s*Rs"
    )

    fun isBankSms(message: String): Boolean {
        val upperMessage = message.uppercase()
        return bankKeywords.any { upperMessage.contains(it.uppercase()) }
    }

    fun parseBankSms(message: String): ParsedExpense? {
        val upperMessage = message.uppercase()

        val isDebit = debitKeywords.any { upperMessage.contains(it.uppercase()) }
        if (!isDebit) return null

        val amount = extractAmount(message)
        if (amount == null) return null

        val category = inferCategory(message)
        val note = extractNote(message)
        val date = extractDate(message)

        return ParsedExpense(
            amount = amount,
            category = category,
            note = note,
            date = date
        )
    }

    private fun extractAmount(message: String): Long? {
        for (pattern in currencyPatterns) {
            val regex = Regex(pattern, RegexOption.IGNORE_CASE)
            val match = regex.find(message) ?: continue

            val amountStr = match.groupValues[1]
                .replace(",", "")
                .replace(" ", "")

            val amount = amountStr.toDoubleOrNull() ?: continue
            val amountInCents = (amount * 100).toLong()
            if (amountInCents > 0) {
                return amountInCents
            }
        }
        return null
    }

    private fun inferCategory(message: String): String? {
        val categoryKeywords = mapOf(
            "Food" to listOf("food", "restaurant", "cafe", "zomato", "swiggy", "pizza", "burger", "hotel", "dining"),
            "Transport" to listOf("uber", "ola", "metro", "bus", "train", "taxi", "petrol", "fuel", "parking", "toll"),
            "Shopping" to listOf("amazon", "flipkart", "myntra", "shop", "store", "mall", "market", "grocery", "supermarket"),
            "Entertainment" to listOf("netflix", "spotify", "prime", "movie", "concert", "game", "subscription"),
            "Bills" to listOf("electricity", "water", "gas", "internet", "mobile", "recharge", "bill", "emi"),
            "Health" to listOf("pharmacy", "medical", "hospital", "doctor", "clinic", "medicine"),
            "Others" to emptyList()
        )

        val lowerMessage = message.lowercase()
        for ((category, keywords) in categoryKeywords) {
            if (keywords.any { lowerMessage.contains(it) }) {
                return category
            }
        }
        return null
    }

    private fun extractNote(message: String): String {
        val debitKeyword = debitKeywords.find { message.lowercase().contains(it.lowercase()) }
        if (debitKeyword != null) {
            val index = message.lowercase().indexOf(debitKeyword.lowercase())
            if (index != -1) {
                val afterKeyword = message.substring(index + debitKeyword.length).trim()
                val dotIndex = afterKeyword.indexOf('.')
                val atIndex = afterKeyword.indexOf('@')
                val endIndex = listOfNotNull(
                    dotIndex.takeIf { it > 0 },
                    atIndex.takeIf { it > 0 }
                ).minOrNull()
                return if (endIndex != null && endIndex > 0) afterKeyword.substring(0, endIndex).trim() else afterKeyword.trim()
            }
        }

        val words = message.split(" ").filter { it.isNotEmpty() }
        return words.take(5).joinToString(" ").take(50)
    }

    private fun extractDate(message: String): Long? {
        val datePatterns = listOf(
            "\\d{2}-\\d{2}-\\d{4}",
            "\\d{2}/\\d{2}/\\d{4}",
            "\\d{4}-\\d{2}-\\d{2}"
        )

        for (pattern in datePatterns) {
            val regex = Regex(pattern)
            val match = regex.find(message) ?: continue

            val dateStr = match.value
            val format = when {
                dateStr.contains("/") -> SimpleDateFormat("dd/MM/yyyy", Locale.getDefault())
                dateStr.contains("-") && dateStr.startsWith("20") -> SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                else -> SimpleDateFormat("dd-MM-yyyy", Locale.getDefault())
            }

            return try {
                format.parse(dateStr)?.time
            } catch (e: Exception) {
                null
            }
        }

        return System.currentTimeMillis()
    }
}
