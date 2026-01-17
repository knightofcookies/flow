package com.example.flow.ui.transactions

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.flow.data.local.entity.TransactionEntity
import com.example.flow.ui.TransactionDetailViewModelFactory
import com.example.flow.ui.navigation.Screen
import com.example.flow.utils.CurrencyFormatter
import com.example.flow.utils.formatTime
import com.example.flow.utils.formatAmount
import com.example.flow.utils.formatDate

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TransactionDetailScreen(
    transactionId: Long,
    navController: NavController,
    repository: com.example.flow.data.repository.TransactionRepository,
    accountRepository: com.example.flow.data.repository.AccountRepository
) {
    val viewModel: TransactionDetailViewModel = viewModel(
        factory = TransactionDetailViewModelFactory(repository)
    )
    val transaction by viewModel.transaction.collectAsState()
    var showDeleteDialog by remember { mutableStateOf(false) }

    val accounts by accountRepository.getAllAccounts().collectAsState(emptyList())
    val account = transaction?.accountId?.let { id -> accounts.find { it.id == id } }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Transaction Details", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = { navController.navigateUp() }) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    IconButton(
                        onClick = { navController.navigate(Screen.TransactionEdit.createRoute(transactionId)) }
                    ) {
                        Icon(Icons.Default.Edit, contentDescription = "Edit")
                    }
                    IconButton(
                        onClick = { showDeleteDialog = true }
                    ) {
                        Icon(
                            androidx.compose.material.icons.Icons.Default.Delete,
                            contentDescription = "Delete",
                            tint = MaterialTheme.colorScheme.error
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                )
            )
        }
    ) { padding ->
        if (transaction == null) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding),
                contentAlignment = Alignment.Center
            ) {
                Text("Transaction not found")
            }
        } else {
            TransactionDetailContent(
                transaction = transaction!!,
                account = account,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
            )
        }
    }

    if (showDeleteDialog) {
        DeleteConfirmationDialog(
            onConfirm = {
                viewModel.deleteTransaction(transactionId)
                navController.navigateUp()
            },
            onDismiss = { showDeleteDialog = false }
        )
    }
}

@Composable
fun TransactionDetailContent(
    transaction: TransactionEntity,
    account: com.example.flow.data.local.entity.AccountEntity?,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        AmountCard(
            amount = formatAmount(transaction.amount),
            type = transaction.type
        )

        Spacer(modifier = Modifier.height(16.dp))

        DetailCard(label = "Category", value = transaction.category ?: "Uncategorized")
        Spacer(modifier = Modifier.height(8.dp))
        DetailCard(label = "Note", value = transaction.note ?: "No note")
        Spacer(modifier = Modifier.height(8.dp))
        DetailCard(label = "Type", value = transaction.type)
        Spacer(modifier = Modifier.height(8.dp))
        DetailCard(label = "Source", value = transaction.source)
        Spacer(modifier = Modifier.height(8.dp))
        if (account != null) {
            DetailCard(label = "Account", value = "${account.name} (${account.type})")
            Spacer(modifier = Modifier.height(8.dp))
        }
        DetailCard(label = "Date", value = formatDate(transaction.timestamp))
        Spacer(modifier = Modifier.height(8.dp))
        DetailCard(label = "Time", value = formatTime(transaction.timestamp))
    }
}

@Composable
fun AmountCard(amount: String, type: String) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .height(150.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = if (type == "EXPENSE") {
                MaterialTheme.colorScheme.errorContainer
            } else {
                MaterialTheme.colorScheme.primaryContainer
            }
        )
    ) {
        Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = amount,
                fontSize = 36.sp,
                fontWeight = FontWeight.Bold,
                color = if (type == "EXPENSE") {
                    MaterialTheme.colorScheme.onErrorContainer
                } else {
                    MaterialTheme.colorScheme.onPrimaryContainer
                }
            )
        }
    }
}

@Composable
fun DetailCard(label: String, value: String) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceVariant
        )
    ) {
        Column(
            modifier = Modifier.padding(16.dp)
        ) {
            Text(
                text = label,
                fontSize = 14.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = value,
                fontSize = 16.sp,
                fontWeight = FontWeight.Medium
            )
        }
    }
}

@Composable
fun DeleteConfirmationDialog(
    onConfirm: () -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Delete Transaction") },
        text = { Text("Are you sure you want to delete this transaction? This action cannot be undone.") },
        confirmButton = {
            Button(
                onClick = onConfirm,
                colors = androidx.compose.material3.ButtonDefaults.buttonColors(
                    containerColor = MaterialTheme.colorScheme.error
                )
            ) {
                Text("Delete")
            }
        },
        dismissButton = {
            OutlinedButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}

