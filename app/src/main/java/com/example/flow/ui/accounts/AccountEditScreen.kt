package com.example.flow.ui.accounts

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import com.example.flow.utils.parseAmount
import com.example.flow.data.repository.AccountRepository
import com.example.flow.ui.navigation.Screen
import com.example.flow.utils.formatAmountForEdit
import com.example.flow.utils.parseAmount

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountEditScreen(
    accountId: Long?,
    navController: NavController,
    accountRepository: AccountRepository,
    viewModel: AccountsViewModel = viewModel()
) {
    val accounts by viewModel.accounts.collectAsState(emptyList())

    var name by remember { mutableStateOf("") }
    var type by remember { mutableStateOf("CASH") }
    var initialBalance by remember { mutableStateOf("") }
    var selectedColor by remember { mutableStateOf(Color(0xFF6200EE)) }
    var showTypeDropdown by remember { mutableStateOf(false) }

    val account = if (accountId != null && accountId > 0) {
        accounts.find { it.id == accountId }
    } else {
        null
    }

    LaunchedEffect(account) {
        account?.let {
            name = it.name
            type = it.type
            initialBalance = formatAmountForEdit(it.initialBalance)
            selectedColor = Color(it.color)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(if (account == null) "New Account" else "Edit Account", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = { navController.navigateUp() }) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    IconButton(
                        onClick = {
                            if (account != null) {
                                viewModel.onUpdateAccount(
                                    account.copy(
                                        name = name,
                                        type = type,
                                        initialBalance = parseAmount(initialBalance),
                                        currentBalance = account.currentBalance + (parseAmount(initialBalance) - account.initialBalance),
                                        color = selectedColor.value.toLong()
                                    )
                                )
                            } else {
                                viewModel.onAddAccount(name, type, parseAmount(initialBalance), selectedColor.value.toLong(), null)
                            }
                            navController.navigateUp()
                        }
                    ) {
                        Icon(Icons.Default.Check, contentDescription = "Save")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                )
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp)
        ) {
            OutlinedTextField(
                value = name,
                onValueChange = { name = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Account Name") },
                placeholder = { Text("e.g., HDFC Savings") },
                shape = RoundedCornerShape(12.dp)
            )

            Spacer(modifier = Modifier.height(16.dp))

            Column {
                Text(
                    text = "Account Type",
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 14.sp
                )
                Spacer(modifier = Modifier.height(8.dp))

                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { showTypeDropdown = true },
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceVariant
                    )
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = getAccountIcon(type),
                                contentDescription = type
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Text(
                                text = type,
                                fontSize = 16.sp
                            )
                        }
                    }

                    DropdownMenu(
                        expanded = showTypeDropdown,
                        onDismissRequest = { showTypeDropdown = false },
                        modifier = Modifier.fillMaxWidth(0.9f)
                    ) {
                        ACCOUNT_TYPES.forEach { accountType ->
                            DropdownMenuItem(
                                text = {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(imageVector = getAccountIcon(accountType))
                                        Spacer(modifier = Modifier.width(12.dp))
                                        Text(accountType)
                                    }
                                },
                                onClick = {
                                    type = accountType
                                    showTypeDropdown = false
                                }
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            OutlinedTextField(
                value = initialBalance,
                onValueChange = { initialBalance = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Initial Balance") },
                placeholder = { Text("₹0.00") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                shape = RoundedCornerShape(12.dp)
            )

            Spacer(modifier = Modifier.height(24.dp))

            Text(
                text = "Color",
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp
            )
            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(12.dp)
            ) {
                COLOR_OPTIONS.forEach { color ->
                    ColorPickerOption(
                        color = color,
                        selected = selectedColor == color,
                        onClick = { selectedColor = color }
                    )
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            Button(
                onClick = {
                    if (account != null) {
                        viewModel.onUpdateAccount(
                            account.copy(
                                name = name,
                                type = type,
                                initialBalance = parseAmount(initialBalance),
                                currentBalance = account.currentBalance + (parseAmount(initialBalance) - account.initialBalance),
                                color = selectedColor.value.toLong()
                            )
                        )
                    } else {
                        viewModel.onAddAccount(name, type, parseAmount(initialBalance), selectedColor.value.toLong(), null)
                    }
                    navController.navigateUp()
                },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Save Account")
            }
        }
    }
}

@Composable
fun ColorPickerOption(
    color: Color,
    selected: Boolean,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(48.dp)
            .clip(CircleShape)
            .background(color)
            .then(
                if (selected) {
                    Modifier.size(56.dp)
                } else {
                    Modifier
                }
            )
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        if (selected) {
            Icon(
                imageVector = Icons.Default.Check,
                contentDescription = "Selected",
                tint = Color.White
            )
        }
    }
}

fun getAccountIcon(type: String) = when (type) {
    "CASH" -> Icons.Default.Wallet
    "BANK_CARD" -> Icons.Default.AccountBalance
    "UPI" -> Icons.Default.Wallet
    "CREDIT_CARD" -> Icons.Default.CreditCard
    else -> Icons.Default.Wallet
}

val ACCOUNT_TYPES = listOf("CASH", "BANK_CARD", "UPI", "CREDIT_CARD")

val COLOR_OPTIONS = listOf(
    Color(0xFF6200EE),
    Color(0xFF03DAC6),
    Color(0xFFBB86FC),
    Color(0xFFFF5722),
    Color(0xFF4CAF50),
    Color(0xFF2196F3),
    Color(0xFFFFC107),
    Color(0xFF9C27B0)
)
