# Flow - AI Agent Implementation Guide

This guide provides phased, atomic tasks for AI agents to build the Flow expense tracking application step-by-step.

## Context
- **App Name:** Flow
- **Type:** Personal expense tracker
- **Tech Stack:** Kotlin, Jetpack Compose, Room, Coroutines & Flow, MVVM
- **Current State:** Chat-based MVP exists with transaction parsing and local database

---

## Phase 1: Navigation Infrastructure

**Goal:** Add navigation system to enable multiple screens

**Task:**
1. Add Navigation dependency to `app/build.gradle.kts`:
   ```
   implementation(libs.androidx.navigation.compose)
   ```
2. Update `libs.versions.toml` (if it exists) or add version catalog entries for navigation-compose
3. Create a new package `ui/navigation/` and add a file `FlowNavGraph.kt` with:
   ```kotlin
   @Composable
   fun FlowNavGraph(
       navController: NavHostController,
       modifier: Modifier = Modifier
   ) {
       NavHost(
           navController = navController,
           startDestination = Screen.Home.route,
           modifier = modifier
       ) {
           // Will add destinations in subsequent phases
       }
   }
   ```
4. Create a sealed class `Screen` in `ui/navigation/Screen.kt` with routes:
   - `Home("home")`
   - `Chat("chat")`
   - `Transactions("transactions")`
   - `Analytics("analytics")`
   - `Settings("settings")`
5. Refactor `MainActivity.kt`:
   - Create `NavController` instance
   - Replace `ChatScreen()` with `FlowNavGraph(navController = navController)`
   - Pass repository/factory to nav graph via composable parameters
6. Create `BottomNavBar` composable in `ui/navigation/BottomNavBar.kt` with:
   - Navigation items for Home, Chat, Transactions, Analytics
   - Icons for each destination
   - Selected state highlighting
7. Wrap `FlowNavGraph` with `Scaffold` in MainActivity with bottom bar

**Verification:** App compiles with navigation structure, bottom bar visible (though screens not yet implemented)

---

## Phase 2: Transaction List Screen

**Goal:** Display, search, filter, edit, and delete transactions

**Task:**
1. Create `TransactionListViewModel.kt` in `ui/transactions/`:
   - Constructor takes `TransactionRepository`
   - State: `transactions: Flow<List<TransactionEntity>>` from repository
   - State: `searchQuery: String`
   - State: `selectedCategory: String?`
   - State: `dateRange: Pair<Long, Long>?`
   - Function: `onSearchQueryChanged(query: String)`
   - Function: `onCategoryFilterChanged(category: String?)`
   - Function: `onDateRangeChanged(range: Pair<Long, Long>?)`
   - Function: `deleteTransaction(id: Long)`
   - Function: `getFilteredTransactions(): Flow<List<TransactionEntity>>`
2. Create `TransactionListScreen.kt` in `ui/transactions/`:
   - Use `Scaffold` with top bar (search icon, filter icon)
   - `LazyColumn` displaying transactions grouped by date
   - Date headers (Today, Yesterday, Earlier)
   - Each transaction item shows:
     - Category (if available)
     - Amount formatted (e.g., ₹500.00)
     - Note/merchant
     - Time
   - Swipe-to-delete gesture
   - Click to navigate to transaction detail
   - Floating action button to add new transaction (goes to chat)
3. Create `TransactionDetailScreen.kt` in `ui/transactions/`:
   - Displays all transaction details
   - Edit button to modify transaction
   - Delete button with confirmation dialog
4. Create `TransactionEditScreen.kt` in `ui/transactions/`:
   - Form with fields: Amount, Category (dropdown), Note, Date
   - Save button updates transaction
5. Update `FlowNavGraph.kt`:
   - Add composable for `Screen.Transactions`
   - Add composable for `Screen.TransactionDetail` with `transactionId` argument
   - Add composable for `Screen.TransactionEdit` with `transactionId` argument
6. Create view model factory for `TransactionListViewModel` in MainActivity

**Verification:** Can view all transactions, search/filter them, edit and delete transactions

---

## Phase 3: Home Dashboard

**Goal:** Create engaging home screen with financial overview

**Task:**
1. Create `HomeViewModel.kt` in `ui/home/`:
   - Constructor takes `TransactionRepository`
   - State: `monthlyTotal: Flow<Long>` (sum of this month's expenses)
   - State: `todayTotal: Flow<Long>` (sum of today's expenses)
   - State: `recentTransactions: Flow<List<TransactionEntity>>` (limit 5)
   - State: `categoryBreakdown: Flow<Map<String, Long>>` (category -> amount)
   - Function: `refreshData()`
2. Create `HomeScreen.kt` in `ui/home/`:
   - Use `Scaffold` with top bar
   - Summary cards row showing:
     - This Month (total expense)
     - Today (total expense)
     - Transaction count
   - Quick action buttons:
     - Add Expense (navigate to Chat)
     - View All (navigate to Transactions)
     - Analytics (navigate to Analytics)
   - Recent transactions section (limit 5)
   - Mini category breakdown (horizontal scroll)
   - FAB for quick add expense
3. Add currency formatting utility in `utils/CurrencyFormatter.kt`:
   - Format cents to currency string (e.g., "₹500.00")
   - Support negative amounts for income
4. Update `FlowNavGraph.kt` to add `Screen.Home` composable

**Verification:** Home screen shows current spending metrics, recent activity, and quick actions

---

## Phase 4: Analytics & Insights

**Goal:** Visual spending analysis with charts

**Task:**
1. Add chart library to `app/build.gradle.kts`:
   ```
   implementation("com.github.PhilJay:MPAndroidChart:v3.1.0")
   ```
2. Create `AnalyticsViewModel.kt` in `ui/analytics/`:
   - Constructor takes `TransactionRepository`
   - State: `selectedPeriod: Period` (Week, Month, Year, Custom)
   - State: `categorySpending: Flow<Map<String, Long>>`
   - State: `dailySpending: Flow<List<Pair<Long, Long>>>` (date -> amount)
   - State: `monthlySpending: Flow<List<Pair<Long, Long>>>` (month -> amount)
   - Function: `onPeriodChanged(period: Period)`
   - Function: `onCustomDateRangeChanged(start: Long, end: Long)`
3. Create `AnalyticsScreen.kt` in `ui/analytics/`:
   - Period selector chips (Week/Month/Year/Custom)
   - Pie chart showing category breakdown
   - Bar chart showing daily/monthly spending
   - Line chart for trends (over time)
   - Category list with percentages and amounts
   - Clickable category to show transactions for that category
4. Create `CategoryDetailScreen.kt` in `ui/analytics/`:
   - Shows all transactions for selected category
   - Summary of category spending over time
5. Create Android View wrapper for MPAndroidChart in `ui/analytics/Charts.kt`:
   - Composable wrappers for PieChart, BarChart, LineChart
   - Configure chart colors, labels, animations
6. Update `FlowNavGraph.kt`:
   - Add composable for `Screen.Analytics`
   - Add composable for `Screen.CategoryDetail` with `category` argument

**Verification:** Can view spending breakdowns, trends, and category details with charts

---

## Phase 5: Categories Management

**Goal:** Organize and customize expense categories

**Task:**
1. Create `CategoryEntity.kt` in `data/local/entity/`:
   ```kotlin
   @Entity(tableName = "categories")
   data class CategoryEntity(
       @PrimaryKey(autoGenerate = true)
       val id: Long = 0,
       val name: String,
       val color: Long, // ARGB color as Long
       val icon: String?, // Icon name or identifier
       val isDefault: Boolean,
       val createdAt: Long
   )
   ```
2. Create `CategoryDao.kt` in `data/local/dao/`:
   - `insert(category: CategoryEntity): Long`
   - `getAll(): Flow<List<CategoryEntity>>`
   - `getById(id: Long): CategoryEntity?`
   - `update(category: CategoryEntity)`
   - `delete(id: Long)`
   - `getDefaultCategories(): List<CategoryEntity>`
3. Update `AppDatabase.kt`:
   - Add `CategoryEntity` to entities list
   - Increment version to 2
   - Add migration strategy
   - Add abstract method `categoryDao(): CategoryDao`
4. Create `CategoryRepository.kt` in `data/repository/`:
   - Constructor takes `CategoryDao`
   - `getAllCategories(): Flow<List<CategoryEntity>>`
   - `getCategoryById(id: Long): CategoryEntity?`
   - `createCategory(name: String, color: Long, icon: String?)`
   - `updateCategory(category: CategoryEntity)`
   - `deleteCategory(id: Long)`
   - `initializeDefaultCategories()` (pre-populate on first launch)
5. Create `CategoriesViewModel.kt` in `ui/categories/`:
   - Constructor takes `CategoryRepository`
   - State: `categories: Flow<List<CategoryEntity>>`
   - Function: `onAddCategory(name: String, color: Long, icon: String?)`
   - Function: `onUpdateCategory(category: CategoryEntity)`
   - Function: `onDeleteCategory(id: Long)`
6. Create `CategoriesScreen.kt` in `ui/categories/`:
   - Grid or list of categories with their colors/icons
   - Add new category FAB
   - Click to edit category
   - Swipe to delete category (with confirmation)
7. Create `CategoryEditScreen.kt` in `ui/categories/`:
   - Form with: Name input, Color picker, Icon selector
   - Save button
8. Update transaction creation/editing to use category dropdown from repository
9. Update `TransactionEntity` to use category name reference (keep existing structure)
10. Create database migration script in `data/local/migration/Migration1to2.kt`:
    - Create categories table
    - Insert default categories (Food, Transport, Shopping, Entertainment, Bills, Health, Others)

**Verification:** Can manage custom categories, assign colors/icons, and use them in transactions

---

## Phase 6: Budgets & Goals

**Goal:** Set and track category spending limits

**Task:**
1. Create `BudgetEntity.kt` in `data/local/entity/`:
   ```kotlin
   @Entity(tableName = "budgets")
   data class BudgetEntity(
       @PrimaryKey(autoGenerate = true)
       val id: Long = 0,
       val categoryId: Long,
       val amount: Long, // Budget amount in cents
       val month: Int, // 1-12
       val year: Int,
       val createdAt: Long
   )
   ```
2. Create `BudgetDao.kt` in `data/local/dao/`:
   - `insert(budget: BudgetEntity): Long`
   - `getAll(): Flow<List<BudgetEntity>>`
   - `getByCategoryAndMonth(categoryId: Long, month: Int, year: Int): BudgetEntity?`
   - `update(budget: BudgetEntity)`
   - `delete(id: Long)`
   - `getBudgetsForMonth(month: Int, year: Int): Flow<List<BudgetEntity>>`
3. Update `AppDatabase.kt`:
   - Add `BudgetEntity` to entities
   - Increment version to 3
   - Add abstract method `budgetDao(): BudgetDao`
4. Create `BudgetRepository.kt` in `data/repository/`:
   - Constructor takes `BudgetDao`, `CategoryDao`, `TransactionDao`
   - `getAllBudgets(): Flow<List<BudgetEntity>>`
   - `setBudget(categoryId: Long, amount: Long, month: Int, year: Int)`
   - `getBudgetWithSpending(month: Int, year: Int): Flow<List<BudgetWithSpending>>`
   - `checkOverBudget(month: Int, year: Int): Flow<List<BudgetAlert>>`
5. Create data class `BudgetWithSpending`:
   - `budget: BudgetEntity`
   - `category: CategoryEntity`
   - `spent: Long`
   - `remaining: Long`
   - `percentage: Float`
6. Create data class `BudgetAlert`:
   - `categoryName: String`
   - `budget: Long`
   - `spent: Long`
   - `isOverBudget: Boolean`
7. Create `BudgetsViewModel.kt` in `ui/budgets/`:
   - Constructor takes `BudgetRepository`
   - State: `budgets: Flow<List<BudgetWithSpending>>`
   - State: `selectedMonth: Int`
   - State: `selectedYear: Int`
   - Function: `onMonthChanged(month: Int)`
   - Function: `onYearChanged(year: Int)`
   - Function: `onSetBudget(categoryId: Long, amount: Long)`
   - Function: `onDeleteBudget(id: Long)`
8. Create `BudgetsScreen.kt` in `ui/budgets/`:
   - Month/year selector
   - List of categories with:
     - Budget amount
     - Progress bar (spent vs budget)
     - Percentage remaining
     - Over-budget warning (red if over)
   - Add budget FAB (shows category selector dialog)
   - Click budget to edit amount
9. Create `BudgetEditDialog.kt` in `ui/budgets/`:
   - Category dropdown (from repository)
   - Amount input field
   - Save/Cancel buttons
10. Update `HomeScreen.kt`:
    - Add budget alerts section
    - Show warning if any category is over budget
11. Create monthly budget reset logic in `BudgetRepository`:
    - Function `resetBudgetsForNewMonth()` that copies previous month's budgets

**Verification:** Can set monthly budgets per category, track progress, see over-budget warnings

---

## Phase 7: SMS Auto-Import

**Goal:** Automatically import transactions from bank SMS

**Task:**
1. Add SMS permission to `AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.RECEIVE_SMS" />
   <uses-permission android:name="android.permission.READ_SMS" />
   ```
2. Create `SmsReceiver.kt` in `sms/`:
   - Extend `BroadcastReceiver`
   - Filter for `android.provider.Telephony.SMS_RECEIVED`
   - Extract message body from intent
   - Parse SMS content
   - Call repository to add transaction
3. Create `SmsParser.kt` in `sms/parser/`:
   - Function `isBankSms(message: String): Boolean`
   - Function `parseBankSms(message: String): ParsedExpense?`
   - Detect banks by keywords:
     - SBI, HDFC, ICICI, Axis, Kotak, etc.
   - Detect debit keywords: "debited", "paid", "spent", "purchase"
   - Detect currency: "Rs", "INR", "₹"
   - Extract amount using regex
   - Extract merchant/note
   - Extract date/time
4. Create `SmsTransactionEntity.kt` in `data/local/entity/` (optional):
   - For storing pending SMS transactions
   - Fields: `id`, `originalMessage`, `parsedData`, `isReviewed`, `isImported`
5. Update `TransactionEntity`:
   - Add field: `source: String` ("MANUAL", "SMS")
6. Create `SmsReviewScreen.kt` in `ui/sms/`:
   - List of pending SMS transactions
   - Review each transaction:
     - Show parsed data
     - Allow editing before saving
     - Approve/Reject buttons
   - Bulk approve/reject
7. Create `SmsSettingsScreen.kt` in `ui/settings/`:
   - Toggle enable/disable SMS parsing
   - Select banks to monitor
   - Test SMS parsing (paste SMS to test)
8. Register `SmsReceiver` in `AndroidManifest.xml`:
   ```xml
   <receiver android:name=".sms.SmsReceiver" android:enabled="@bool/sms_enabled">
       <intent-filter>
           <action android:name="android.provider.Telephony.SMS_RECEIVED" />
       </intent-filter>
   </receiver>
   ```
9. Implement duplicate detection in `TransactionRepository`:
   - Function `isDuplicate(parsed: ParsedExpense): Boolean`
   - Check by amount, date, and category within 5-minute window
10. Add notification for new SMS transactions (optional):
    - Show notification when SMS detected
    - Tap to review

**Verification:** Bank SMS are automatically detected, parsed, and available for review

---

## Phase 8: Multiple Accounts

**Goal:** Track different payment methods

**Task:**
1. Create `AccountEntity.kt` in `data/local/entity/`:
   ```kotlin
   @Entity(tableName = "accounts")
   data class AccountEntity(
       @PrimaryKey(autoGenerate = true)
       val id: Long = 0,
       val name: String,
       val type: String, // CASH, BANK_CARD, UPI, CREDIT_CARD
       val initialBalance: Long,
       val currentBalance: Long,
       val color: Long,
       val icon: String?,
       val createdAt: Long
   )
   ```
2. Create `AccountDao.kt` in `data/local/dao/`:
   - `insert(account: AccountEntity): Long`
   - `getAll(): Flow<List<AccountEntity>>`
   - `getById(id: Long): AccountEntity?`
   - `update(account: AccountEntity)`
   - `delete(id: Long)`
   - `updateBalance(accountId: Long, amount: Long)`
3. Update `AppDatabase.kt`:
   - Add `AccountEntity` to entities
   - Increment version to 4
   - Add abstract method `accountDao(): AccountDao`
4. Create `AccountRepository.kt` in `data/repository/`:
   - Constructor takes `AccountDao`, `TransactionDao`
   - `getAllAccounts(): Flow<List<AccountEntity>>`
   - `createAccount(name: String, type: String, initialBalance: Long)`
   - `updateAccount(account: AccountEntity)`
   - `deleteAccount(id: Long)`
   - `updateAccountBalance(accountId: Long, amount: Long)`
   - `getAccountBalanceHistory(accountId: Long): Flow<List<BalanceSnapshot>>`
5. Update `TransactionEntity`:
   - Add field: `accountId: Long` (nullable for backward compatibility)
6. Create `AccountsScreen.kt` in `ui/accounts/`:
   - List of accounts with:
     - Name and type
     - Current balance
     - Color and icon
   - Add account FAB
   - Click to view account details
7. Create `AccountDetailScreen.kt` in `ui/accounts/`:
   - Account balance card
   - Transactions for this account
   - Edit account button
8. Create `AccountEditScreen.kt` in `ui/accounts/`:
   - Form with: Name, Type (dropdown), Initial Balance, Color, Icon
   - Save button
9. Update transaction creation screens:
   - Add account dropdown (from repository)
   - Default to first account if available
10. Update `HomeScreen`:
    - Show accounts section with total balance
11. Update `AnalyticsScreen`:
    - Add filter by account
    - Show account breakdown

**Verification:** Can create multiple accounts, assign transactions to accounts, track balances

---

## Phase 9: Data Management

**Goal:** Export, backup, and restore user data

**Task:**
1. Create `DataExporter.kt` in `utils/export/`:
   - Function `exportTransactionsToCsv(context: Context, transactions: List<TransactionEntity>): Uri?`
   - Function `exportTransactionsToCsvByDateRange(start: Long, end: Long): Uri?`
   - CSV format: id,timestamp,amount,type,category,note,source,accountId
   - Create file in app's external storage
   - Return file URI for sharing
2. Create `DataImporter.kt` in `utils/import/`:
   - Function `importTransactionsFromCsv(uri: Uri): ImportResult`
   - Parse CSV file
   - Validate each row
   - Handle duplicates (skip or merge option)
   - Return success count, error count, error details
3. Create data classes:
   - `ImportResult(successCount: Int, errorCount: Int, errors: List<String>)`
4. Create `BackupManager.kt` in `utils/backup/`:
   - Function `createBackup(context: Context): Uri?`
   - Copy database file to backup location
   - Compress backup (optional)
   - Function `restoreBackup(uri: Uri): Boolean`
   - Close database, copy backup file, reopen database
5. Create `SettingsScreen.kt` in `ui/settings/`:
   - Export CSV section with:
     - Date range picker
     - Export button
     - Share exported file option
   - Import CSV section:
     - File picker
     - Import button
     - Import results display
   - Backup/Restore section:
     - Create backup button
     - Restore backup button
   - Data management section:
     - Clear all data button (with confirmation)
   - Preferences section:
     - Currency selector (₹, $, €, etc.)
     - Date format preference
     - Default account setting
6. Create `ClearDataDialog.kt` in `ui/settings/`:
   - Warning message
   - Confirm with typing "DELETE"
   - Confirm button
7. Add file picker integration:
   - Use `ActivityResultContracts.GetContent()` for CSV import
   - Use `ActivityResultContracts.CreateDocument()` for CSV export
8. Update `FlowNavGraph.kt`:
   - Add composable for `Screen.Settings`

**Verification:** Can export to CSV, import CSV, create/restore backups, clear data

---

## Phase 10: Polish & UX

**Goal:** Production-ready, polished experience

**Task:**
1. Add loading states:
   - Create `LoadingScreen.kt` with animated progress indicator
   - Show loading when data is being fetched
   - Use `AsyncImage` or similar for async operations
2. Add empty states:
   - `EmptyTransactionsState.kt` - Illustration + "No transactions yet" message
   - `EmptyCategoriesState.kt` - "No categories" with create button
   - `EmptyBudgetsState.kt` - "No budgets set" with set budget button
   - Show in respective screens when lists are empty
3. Improve error handling:
   - Create `ErrorDialog.kt` with:
     - Error message
     - Retry button
     - Dismiss button
   - Wrap all repository calls in try-catch
   - Show error dialog on exceptions
   - Log errors for debugging
4. Add pull-to-refresh:
   - Use `SwipeRefresh` composable (or Material3 equivalent)
   - Add to transaction list, home screen, analytics
   - Call refresh on ViewModel when pulled
5. Improve dark mode:
   - Test all screens in dark mode
   - Adjust colors for contrast
   - Ensure charts are visible in dark mode
6. Add accessibility:
   - Add `contentDescription` to all icons
   - Add accessibility labels for screen readers
   - Support keyboard navigation
7. Improve keyboard handling:
   - Auto-hide keyboard on send
   - Handle keyboard visibility changes
   - Scroll to focused input when keyboard appears
8. Add screen transitions:
   - Use `AnimatedNavHost` or `AnimatedContent`
   - Add slide/fade animations between screens
9. Create onboarding:
   - Create `OnboardingScreen.kt` with:
     - Feature highlights (Add via chat, SMS import, Analytics)
     - "Get Started" button
     - Skip option
   - Track if user has seen onboarding (SharedPreferences)
   - Show on first launch
10. Add recurring transactions (optional):
    - Create `RecurringTransactionEntity`
    - Store recurrence rule (daily, weekly, monthly)
    - Create scheduler to auto-add recurring transactions
11. Add widget support (optional):
    - Create home screen widget showing:
      - Today's spending
      - Quick add expense button
    - Implement `AppWidgetProvider`

**Verification:** App is polished, handles edge cases, feels production-ready

---

## Tips for AI Agents

1. **Context Management:** After each phase, ask to "Print the directory structure" to verify file placement
2. **Error Handling:** If a phase fails, paste the error log and reference the phase number
3. **Testing:** After each phase, test the functionality on emulator/device before proceeding
4. **Refactoring:** Between phases, you may need to refactor previous code. Ask user for approval first
5. **Dependencies:** Always check existing dependencies in `build.gradle.kts` before adding new ones
6. **Database Migrations:** When updating database schema, always create migration scripts to preserve data
7. **UI Consistency:** Follow existing Compose patterns and Material3 guidelines
8. **State Management:** Use StateFlow/Flow consistently for reactive state

---

## Priority Order

The phases are designed to be implemented in order. Each phase builds upon the previous ones.

**MVP (Minimum Viable Product):** Phases 1-4
**Core Features:** Phases 5-6
**Advanced Features:** Phases 7-9
**Polish:** Phase 10

---

## Current Implementation Status

- ✅ Phase 0: Initial Chat MVP (completed)
- ⬜ Phase 1: Navigation Infrastructure
- ⬜ Phase 2: Transaction List Screen
- ⬜ Phase 3: Home Dashboard
- ⬜ Phase 4: Analytics & Insights
- ⬜ Phase 5: Categories Management
- ⬜ Phase 6: Budgets & Goals
- ⬜ Phase 7: SMS Auto-Import
- ⬜ Phase 8: Multiple Accounts
- ⬜ Phase 9: Data Management
- ⬜ Phase 10: Polish & UX

---

## Next Steps

Start with **Phase 1: Navigation Infrastructure** to enable multiple screens. This is the foundation for all subsequent features.

Copy the entire Phase 1 task block as a prompt to the AI agent to begin implementation.
