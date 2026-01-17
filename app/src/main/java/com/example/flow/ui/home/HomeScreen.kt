package com.example.flow.ui.home

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Money
import androidx.compose.material.icons.filled.Payments
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.flow.ui.navigation.Screen
import com.example.flow.utils.CurrencyFormatter
import com.example.flow.utils.formatTime

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    viewModel: HomeViewModel,
    navController: NavController,
    onViewBudgets: () -> Unit
) {
    val monthlyTotal by viewModel.monthlyTotal.collectAsState(0L)
    val todayTotal by viewModel.todayTotal.collectAsState(0L)
    val transactionCount by viewModel.transactionCount.collectAsState(0)
    val recentTransactions by viewModel.recentTransactions.collectAsState(emptyList())
    val categoryBreakdown by viewModel.categoryBreakdown.collectAsState(emptyMap())
    val budgetAlerts by viewModel.budgetAlerts.collectAsState(emptyList())
    val accounts by viewModel.accounts.collectAsState(emptyList())
    val totalBalance by viewModel.totalBalance.collectAsState(0L)

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Flow", fontWeight = FontWeight.Bold) },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                )
            )
        },
        floatingActionButton = {
            FloatingActionButton(
                onClick = { navController.navigate(Screen.Chat.route) }
            ) {
                Icon(Icons.Default.Add, contentDescription = "Add Expense")
            }
        }
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            BudgetAlertsSection(
                budgetAlerts = budgetAlerts,
                onViewBudgets = onViewBudgets
            )

            Spacer(modifier = Modifier.height(16.dp))

            SummaryCards(
                monthlyTotal = monthlyTotal,
                todayTotal = todayTotal,
                transactionCount = transactionCount
            )

            Spacer(modifier = Modifier.height(16.dp))

            AccountsSection(
                accounts = accounts,
                totalBalance = totalBalance,
                navController = navController
            )

            Spacer(modifier = Modifier.height(16.dp))

            QuickActions(
                onAddExpense = { navController.navigate(Screen.Chat.route) },
                onViewAll = { navController.navigate(Screen.Transactions.route) },
                onAnalytics = { navController.navigate(Screen.Analytics.route) }
            )

            Spacer(modifier = Modifier.height(24.dp))

            CategoryBreakdownSection(
                categoryBreakdown = categoryBreakdown
            )

            Spacer(modifier = Modifier.height(24.dp))

            RecentTransactionsSection(
                transactions = recentTransactions,
                onItemClick = { navController.navigate(Screen.TransactionDetail.createRoute(it)) }
            )
        }
    }
}

@Composable
fun BudgetAlertsSection(
    budgetAlerts: List<com.example.flow.data.repository.BudgetAlert>,
    onViewBudgets: () -> Unit
) {
    if (budgetAlerts.isNotEmpty()) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.errorContainer
            )
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp)
            ) {
                Row(
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        Icons.Default.Warning,
                        contentDescription = "Warning",
                        tint = MaterialTheme.colorScheme.error
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Budget Alert",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onErrorContainer
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                budgetAlerts.forEach { alert ->
                    BudgetAlertItem(alert = alert)
                }
            }
        }
    }
}

@Composable
fun BudgetAlertItem(alert: com.example.flow.data.repository.BudgetAlert) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column {
            Text(
                text = alert.categoryName,
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onErrorContainer
            )
            Text(
                text = "Spent: ${CurrencyFormatter.formatCents(alert.spent)} / ${CurrencyFormatter.formatCents(alert.budget)}",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onErrorContainer
            )
        }
        Text(
            text = "Over by ${CurrencyFormatter.formatCents(alert.spent - alert.budget)}",
            fontSize = 14.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.error
        )
    }
}

@Composable
fun AccountsSection(
    accounts: List<com.example.flow.data.local.entity.AccountEntity>,
    totalBalance: Long,
    navController: NavController
) {
    Column {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Accounts",
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold
            )
            if (accounts.isNotEmpty()) {
                androidx.compose.material3.TextButton(
                    onClick = { navController.navigate(Screen.Accounts.route) }
                ) {
                    Text(
                        text = "View All",
                        fontSize = 14.sp
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        if (accounts.isEmpty()) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceVariant
                )
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "No accounts yet",
                        fontSize = 14.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    androidx.compose.material3.TextButton(
                        onClick = { navController.navigate(Screen.Accounts.route) }
                    ) {
                        Text("Add Account")
                    }
                }
            }
        } else {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer
                )
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Total Balance",
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                        Text(
                            text = CurrencyFormatter.formatCents(totalBalance),
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    accounts.take(3).forEach { account ->
                        AccountSummaryItem(
                            account = account,
                            onClick = { navController.navigate(Screen.AccountDetail.createRoute(it.id)) }
                        )
                        if (accounts.take(3).last() != account) {
                            Spacer(modifier = Modifier.height(8.dp))
                        }
                    }

                    if (accounts.size > 3) {
                        Spacer(modifier = Modifier.height(12.dp))
                        androidx.compose.material3.TextButton(
                            modifier = Modifier.fillMaxWidth(),
                            onClick = { navController.navigate(Screen.Accounts.route) }
                        ) {
                            Text("View all ${accounts.size} accounts")
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun AccountSummaryItem(
    account: com.example.flow.data.local.entity.AccountEntity,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() },
        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.weight(1f)
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(Color(account.color)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = getAccountIcon(account.type),
                    contentDescription = account.type,
                    tint = Color.White,
                    modifier = Modifier.size(20.dp)
                )
            }

            Spacer(modifier = Modifier.width(12.dp))

            Column {
                Text(
                    text = account.name,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = account.type,
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        Text(
            text = CurrencyFormatter.formatCents(account.currentBalance),
            fontSize = 14.sp,
            fontWeight = FontWeight.Bold,
            color = if (account.currentBalance >= 0) {
                MaterialTheme.colorScheme.primary
            } else {
                MaterialTheme.colorScheme.error
            }
        )
    }
}

fun getAccountIcon(type: String) = when (type) {
    "CASH" -> Icons.Default.Money    "BANK_CARD" -> Icons.Default.Payments
    "UPI" -> Icons.Default.Money
    "CREDIT_CARD" -> Icons.Default.Payments    else -> Icons.Default.Money
}

@Composable
fun SummaryCards(
    monthlyTotal: Long,
    todayTotal: Long,
    transactionCount: Int
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        SummaryCard(
            modifier = Modifier.weight(1f),
            title = "This Month",
            amount = monthlyTotal,
            color = MaterialTheme.colorScheme.primaryContainer
        )
        SummaryCard(
            modifier = Modifier.weight(1f),
            title = "Today",
            amount = todayTotal,
            color = MaterialTheme.colorScheme.secondaryContainer
        )
    }

    Spacer(modifier = Modifier.height(12.dp))

    SummaryCard(
        modifier = Modifier.fillMaxWidth(),
        title = "Total Transactions",
        amount = transactionCount.toLong(),
        color = MaterialTheme.colorScheme.tertiaryContainer,
        isCount = true
    )
}

@Composable
fun SummaryCard(
    modifier: Modifier = Modifier,
    title: String,
    amount: Long,
    color: Color,
    isCount: Boolean = false
) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = color)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Text(
                text = title,
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = if (isCount) amount.toString() else CurrencyFormatter.formatCents(amount),
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )
        }
    }
}

@Composable
fun QuickActions(
    onAddExpense: () -> Unit,
    onViewAll: () -> Unit,
    onAnalytics: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        QuickActionButton(
            modifier = Modifier.weight(1f),
            icon = { Icon(Icons.Default.Add, contentDescription = null) },
            text = "Add",
            onClick = onAddExpense,
            color = MaterialTheme.colorScheme.primary
        )
        QuickActionButton(
            modifier = Modifier.weight(1f),
            icon = { Icon(Icons.Default.List, contentDescription = null) },
            text = "View All",
            onClick = onViewAll,
            color = MaterialTheme.colorScheme.secondary
        )
        QuickActionButton(
            modifier = Modifier.weight(1f),
            icon = { Icon(Icons.Default.Info, contentDescription = null) },
            text = "Analytics",
            onClick = onAnalytics,
            color = MaterialTheme.colorScheme.tertiary
        )
    }
}

@Composable
fun QuickActionButton(
    modifier: Modifier = Modifier,
    icon: @Composable () -> Unit,
    text: String,
    onClick: () -> Unit,
    color: Color
) {
    Card(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = color)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            icon()
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = text,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onPrimary
            )
        }
    }
}

@Composable
fun CategoryBreakdownSection(categoryBreakdown: Map<String, Long>) {
    Column {
        Text(
            text = "Category Breakdown",
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold
        )

        if (categoryBreakdown.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "No categories yet",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        } else {
            LazyColumn(
                modifier = Modifier.padding(top = 12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(categoryBreakdown.toList()) { (category, amount) ->
                    CategoryItem(
                        category = category,
                        amount = amount
                    )
                }
            }
        }
    }
}

@Composable
fun CategoryItem(
    category: String,
    amount: Long
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceVariant
        )
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(
                            MaterialTheme.colorScheme.primary.copy(alpha = 0.2f)
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = category.firstOrNull()?.uppercase() ?: "?",
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                Spacer(modifier = Modifier.width(12.dp))
                Text(
                    text = category,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium
                )
            }

            Text(
                text = CurrencyFormatter.formatCents(amount),
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )
        }
    }
}

@Composable
fun RecentTransactionsSection(
    transactions: List<com.example.flow.data.local.entity.TransactionEntity>,
    onItemClick: (Long) -> Unit
) {
    Column {
        Text(
            text = "Recent Transactions",
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold
        )

        if (transactions.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "No transactions yet",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        } else {
            LazyColumn(
                modifier = Modifier.padding(top = 12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(transactions) { transaction ->
                    TransactionItem(
                        transaction = transaction,
                        onClick = { onItemClick(transaction.id) }
                    )
                }
            }
        }
    }
}

@Composable
fun TransactionItem(
    transaction: com.example.flow.data.local.entity.TransactionEntity,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface
        )
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                transaction.category?.let { category ->
                    Text(
                        text = category,
                        fontWeight = FontWeight.Medium,
                        fontSize = 14.sp
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                }
                Text(
                    text = transaction.note ?: "No note",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = CurrencyFormatter.formatCents(transaction.amount),
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = if (transaction.type == "EXPENSE") {
                        MaterialTheme.colorScheme.error
                    } else {
                        MaterialTheme.colorScheme.primary
                    }
                )
                Text(
                    text = formatTime(transaction.timestamp),
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
