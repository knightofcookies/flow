package com.example.flow.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.navArgument
import com.example.flow.ui.chat.ChatScreen
import com.example.flow.ui.home.HomeScreen
import com.example.flow.ui.analytics.AnalyticsScreen
import com.example.flow.ui.analytics.CategoryDetailScreen
import com.example.flow.ui.categories.CategoriesScreen
import com.example.flow.ui.categories.CategoryEditScreen
import com.example.flow.ui.budgets.BudgetsScreen
import com.example.flow.ui.budgets.BudgetsViewModel
import com.example.flow.ui.transactions.TransactionDetailScreen
import com.example.flow.ui.transactions.TransactionEditScreen
import com.example.flow.ui.transactions.TransactionListScreen
import com.example.flow.ui.sms.SmsReviewScreen
import com.example.flow.ui.sms.SmsSettingsScreen
import com.example.flow.ui.accounts.AccountsScreen
import com.example.flow.ui.accounts.AccountDetailScreen
import com.example.flow.ui.accounts.AccountEditScreen
import com.example.flow.ui.accounts.AccountDetailViewModelFactory
import com.example.flow.ui.ChatViewModelFactory
import com.example.flow.ui.HomeViewModelFactory
import com.example.flow.ui.AnalyticsViewModelFactory
import com.example.flow.ui.TransactionListViewModelFactory
import com.example.flow.ui.TransactionDetailViewModelFactory
import com.example.flow.ui.TransactionEditViewModelFactory
import com.example.flow.ui.CategoriesViewModelFactory
import com.example.flow.ui.BudgetsViewModelFactory
import com.example.flow.ui.SmsReviewViewModelFactory
import com.example.flow.ui.SmsSettingsViewModelFactory
import com.example.flow.ui.CategoryDetailViewModelFactory

@Composable
fun FlowNavGraph(
    navController: NavHostController,
    modifier: Modifier = Modifier,
    repository: com.example.flow.data.repository.TransactionRepository,
    categoryRepository: com.example.flow.data.repository.CategoryRepository,
    budgetRepository: com.example.flow.data.repository.BudgetRepository,
    smsRepository: com.example.flow.data.repository.SmsRepository,
    accountRepository: com.example.flow.data.repository.AccountRepository
) {
    NavHost(
        navController = navController,
        startDestination = Screen.Home.route,
        modifier = modifier
    ) {
        composable(Screen.Home.route) {
            HomeScreen(
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(
                    factory = HomeViewModelFactory(repository, budgetRepository, accountRepository)
                ),
                navController = navController,
                onViewBudgets = { navController.navigate(Screen.Settings.route) }
            )
        }

        composable(Screen.Chat.route) {
            ChatScreen(viewModel = androidx.lifecycle.viewmodel.compose.viewModel(factory = ChatViewModelFactory(repository, accountRepository)))
        }

        composable(Screen.Analytics.route) {
            AnalyticsScreen(
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(factory = AnalyticsViewModelFactory(repository)),
                navController = navController
            )
        }

        composable(Screen.Transactions.route) {
            TransactionListScreen(
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(factory = TransactionListViewModelFactory(repository)),
                navController = navController
            )
        }

        composable(
            route = "transaction_detail/{transactionId}",
            arguments = listOf(
                navArgument("transactionId") { type = NavType.LongType }
            )
        ) { backStackEntry ->
            val transactionId = backStackEntry.arguments?.getLong("transactionId") ?: 0L
            TransactionDetailScreen(
                transactionId = transactionId,
                navController = navController,
                repository = repository,
                accountRepository = accountRepository
            )
        }

        composable(
            route = "transaction_edit/{transactionId}",
            arguments = listOf(
                navArgument("transactionId") { type = NavType.LongType }
            )
        ) { backStackEntry ->
            val transactionId = backStackEntry.arguments?.getLong("transactionId") ?: 0L
            TransactionEditScreen(
                transactionId = transactionId,
                navController = navController,
                repository = repository,
                accountRepository = accountRepository
            )
        }

        composable(
            route = "category_detail/{category}",
            arguments = listOf(
                navArgument("category") { type = NavType.StringType }
            )
        ) { backStackEntry ->
            val category = backStackEntry.arguments?.getString("category") ?: ""
            CategoryDetailScreen(
                category = category,
                navController = navController,
                repository = repository
            )
        }

        composable(Screen.Categories.route) {
            CategoriesScreen(
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(factory = CategoriesViewModelFactory(categoryRepository)),
                navController = navController
            )
        }

        composable(Screen.Settings.route) {
            BudgetsScreen(
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(factory = BudgetsViewModelFactory(budgetRepository)),
                navController = navController,
                categoryRepository = categoryRepository
            )
        }

        composable(Screen.SmsReview.route) {
            SmsReviewScreen(
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(
                    factory = SmsReviewViewModelFactory(smsRepository)
                ),
                onNavigateToTransactionDetail = { transactionId ->
                    navController.navigate(Screen.TransactionDetail.createRoute(transactionId))
                }
            )
        }

        composable(Screen.SmsSettings.route) {
            SmsSettingsScreen(
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(
                    factory = SmsSettingsViewModelFactory(smsRepository)
                )
            )
        }

        composable(
            route = "category_edit/{categoryId}",
            arguments = listOf(
                navArgument("categoryId") {
                    type = NavType.LongType
                    nullable = true
                }
            )
        ) { backStackEntry ->
            val categoryId = backStackEntry.arguments?.getLong("categoryId")
            CategoryEditScreen(
                categoryId = if (categoryId == -1L) null else categoryId,
                navController = navController,
                repository = categoryRepository,
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(factory = CategoriesViewModelFactory(categoryRepository))
            )
        }

        composable(Screen.Accounts.route) {
            AccountsScreen(
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(factory = AccountsViewModelFactory(accountRepository)),
                navController = navController
            )
        }

        composable(
            route = "account_detail/{accountId}",
            arguments = listOf(
                navArgument("accountId") { type = NavType.LongType }
            )
        ) { backStackEntry ->
            val accountId = backStackEntry.arguments?.getLong("accountId") ?: 0L
            AccountDetailScreen(
                accountId = accountId,
                navController = navController,
                accountRepository = accountRepository,
                transactionRepository = repository
            )
        }

        composable(
            route = "account_edit/{accountId}",
            arguments = listOf(
                navArgument("accountId") {
                    type = NavType.LongType
                    nullable = true
                }
            )
        ) { backStackEntry ->
            val accountId = backStackEntry.arguments?.getLong("accountId")
            AccountEditScreen(
                accountId = if (accountId == -1L || accountId == 0L) null else accountId,
                navController = navController,
                accountRepository = accountRepository,
                viewModel = androidx.lifecycle.viewmodel.compose.viewModel(factory = AccountsViewModelFactory(accountRepository))
            )
        }
    }
}
