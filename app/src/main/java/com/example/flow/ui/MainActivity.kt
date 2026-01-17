package com.example.flow.ui

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.createSavedStateHandle
import androidx.lifecycle.viewmodel.CreationExtras
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.rememberNavController
import com.example.flow.data.local.DatabaseProvider
import com.example.flow.data.repository.TransactionRepository
import com.example.flow.data.repository.CategoryRepository
import com.example.flow.data.repository.BudgetRepository
import com.example.flow.data.repository.SmsRepository
import com.example.flow.data.repository.AccountRepository
import com.example.flow.sms.parser.SmsParser
import com.example.flow.ui.chat.ChatScreen
import com.example.flow.ui.chat.ChatViewModel
import com.example.flow.ui.navigation.BottomNavBar
import com.example.flow.ui.navigation.FlowNavGraph
import com.example.flow.ui.theme.FlowTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val database = DatabaseProvider.getDatabase(applicationContext)
        val repository = TransactionRepository(database.transactionDao())
        val categoryRepository = CategoryRepository(database.categoryDao())
        val budgetRepository = BudgetRepository(database.budgetDao(), database.categoryDao(), database.transactionDao())
        val smsParser = SmsParser()
        val smsRepository = SmsRepository(database.smsDao(), database.transactionDao(), smsParser)
        val accountRepository = AccountRepository(database.accountDao(), database.transactionDao())

        setContent {
            FlowTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MainScreen(repository = repository, categoryRepository = categoryRepository, budgetRepository = budgetRepository, smsRepository = smsRepository, accountRepository = accountRepository)
                }
            }
        }
    }
}

@Composable
fun MainScreen(repository: TransactionRepository, categoryRepository: CategoryRepository, budgetRepository: BudgetRepository, smsRepository: SmsRepository, accountRepository: AccountRepository) {
    val navController = rememberNavController()

    Scaffold(
        bottomBar = { BottomNavBar(navController = navController) }
    ) { padding ->
        FlowNavGraph(
            navController = navController,
            modifier = Modifier.fillMaxSize(),
            repository = repository,
            categoryRepository = categoryRepository,
            budgetRepository = budgetRepository,
            smsRepository = smsRepository,
            accountRepository = accountRepository
        )
    }
}

class ChatViewModelFactory(
    private val repository: TransactionRepository,
    private val accountRepository: AccountRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(ChatViewModel::class.java)) {
            return ChatViewModel(repository, accountRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class TransactionListViewModelFactory(
    private val repository: TransactionRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.transactions.TransactionListViewModel::class.java)) {
            return com.example.flow.ui.transactions.TransactionListViewModel(repository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class TransactionDetailViewModelFactory(
    private val repository: TransactionRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        val savedStateHandle = extras.createSavedStateHandle()
        if (modelClass.isAssignableFrom(com.example.flow.ui.transactions.TransactionDetailViewModel::class.java)) {
            return com.example.flow.ui.transactions.TransactionDetailViewModel(repository, savedStateHandle) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class TransactionEditViewModelFactory(
    private val repository: TransactionRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        val savedStateHandle = extras.createSavedStateHandle()
        if (modelClass.isAssignableFrom(com.example.flow.ui.transactions.TransactionEditViewModel::class.java)) {
            return com.example.flow.ui.transactions.TransactionEditViewModel(repository, savedStateHandle) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class HomeViewModelFactory(
    private val repository: TransactionRepository,
    private val budgetRepository: BudgetRepository,
    private val accountRepository: AccountRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.home.HomeViewModel::class.java)) {
            return com.example.flow.ui.home.HomeViewModel(repository, budgetRepository, accountRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class AnalyticsViewModelFactory(
    private val repository: TransactionRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.analytics.AnalyticsViewModel::class.java)) {
            return com.example.flow.ui.analytics.AnalyticsViewModel(repository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class CategoryDetailViewModelFactory(
    private val repository: TransactionRepository,
    private val category: String
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.analytics.CategoryDetailViewModel::class.java)) {
            return com.example.flow.ui.analytics.CategoryDetailViewModel(repository, category) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class CategoriesViewModelFactory(
    private val categoryRepository: CategoryRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.categories.CategoriesViewModel::class.java)) {
            return com.example.flow.ui.categories.CategoriesViewModel(categoryRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class BudgetsViewModelFactory(
    private val budgetRepository: BudgetRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.budgets.BudgetsViewModel::class.java)) {
            return com.example.flow.ui.budgets.BudgetsViewModel(budgetRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class SmsReviewViewModelFactory(
    private val smsRepository: SmsRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.sms.SmsReviewViewModel::class.java)) {
            return com.example.flow.ui.sms.SmsReviewViewModel(smsRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class SmsSettingsViewModelFactory(
    private val smsRepository: SmsRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.sms.SmsSettingsViewModel::class.java)) {
            return com.example.flow.ui.sms.SmsSettingsViewModel(smsRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class AccountsViewModelFactory(
    private val accountRepository: AccountRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        if (modelClass.isAssignableFrom(com.example.flow.ui.accounts.AccountsViewModel::class.java)) {
            return com.example.flow.ui.accounts.AccountsViewModel(accountRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class AccountDetailViewModelFactory(
    private val accountRepository: AccountRepository,
    private val transactionRepository: TransactionRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T {
        val savedStateHandle = extras.createSavedStateHandle()
        if (modelClass.isAssignableFrom(com.example.flow.ui.accounts.AccountDetailViewModel::class.java)) {
            return com.example.flow.ui.accounts.AccountDetailViewModel(accountRepository, transactionRepository, savedStateHandle) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

