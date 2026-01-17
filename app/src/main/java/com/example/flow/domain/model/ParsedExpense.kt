package com.example.flow.domain.model

data class ParsedExpense(
    val amount: Long?,
    val category: String?,
    val date: Long?,
    val note: String?
)
