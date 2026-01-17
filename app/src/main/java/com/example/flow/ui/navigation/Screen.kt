package com.example.flow.ui.navigation

sealed class Screen(val route: String) {
    data object Home : Screen("home")
    data object Chat : Screen("chat")
    data object Transactions : Screen("transactions")
    data object Analytics : Screen("analytics")
    data object Settings : Screen("settings")
    data object Categories : Screen("categories")
    data object SmsReview : Screen("sms_review")
    data object SmsSettings : Screen("sms_settings")
    data object Accounts : Screen("accounts")

    data object TransactionDetail : Screen("transaction_detail/{transactionId}") {
        const val ARG_TRANSACTION_ID = "transactionId"
        fun createRoute(transactionId: Long) = "transaction_detail/$transactionId"
    }

    data object TransactionEdit : Screen("transaction_edit/{transactionId}") {
        const val ARG_TRANSACTION_ID = "transactionId"
        fun createRoute(transactionId: Long) = "transaction_edit/$transactionId"
    }

    data object CategoryDetail : Screen("category_detail/{category}") {
        const val ARG_CATEGORY = "category"
        fun createRoute(category: String) = "category_detail/$category"
    }

    data object CategoryEdit : Screen("category_edit/{categoryId}") {
        const val ARG_CATEGORY_ID = "categoryId"
        fun createRoute(categoryId: Long?) = if (categoryId == null) "category_edit/0" else "category_edit/$categoryId"
    }

    data object AccountDetail : Screen("account_detail/{accountId}") {
        const val ARG_ACCOUNT_ID = "accountId"
        fun createRoute(accountId: Long) = "account_detail/$accountId"
    }

    data object AccountEdit : Screen("account_edit/{accountId}") {
        const val ARG_ACCOUNT_ID = "accountId"
        fun createRoute(accountId: Long?) = if (accountId == null) "account_edit/0" else "account_edit/$accountId"
    }
}
