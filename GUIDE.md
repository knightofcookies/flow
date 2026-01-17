

This is a prompt strategy designed for high-performance AI coding agents (like Cursor, Aider, GitHub Copilot Workspace, or Roo Code).

These agents work best with **modular, atomic tasks**. Do not ask it to "build the whole app." Ask it to build specific modules in order.

Here is the **Implementation Plan**. You can copy-paste each "Phase" block as a prompt into your CLI tool.

---

### Prerequisites (Prompt 0)
*Copy this into the tool first to set the context.*

> **Context:** You are an expert Android/Kotlin engineer. We are building a local-first expense tracking app named "Flow".
> **Tech Stack:**
> - Kotlin
> - Jetpack Compose (UI)
> - Room (Local Database)
> - Coroutines & Flow
> - MVVM Architecture
> - No backend, no internet permission required initially.
> **Goal:** Start with a Chat-based MVP where users type text to add expenses.
>
> Please analyze the project structure and prepare to implement the following features step-by-step.

---

### Phase 1: Project Configuration & Dependencies
*Goal: Set up the build system.*

> **Task:**
> 1. Open `build.gradle.kts` (Module: app).
> 2. Add the latest stable dependencies for:
>    - `androidx.room:room-runtime`, `room-ktx`, `room-compiler` (use KSP).
>    - `androidx.lifecycle:lifecycle-viewmodel-compose`, `lifecycle-runtime-ktx`.
>    - `androidx.activity:activity-compose`.
>    - Material3 compose libraries.
> 3. Ensure `buildFeatures { compose = true }` is enabled.
> 4. Apply the `com.google.devtools.ksp` plugin in the project-level gradle file if not present.
> 5. Sync the project and report any errors.

---

### Phase 2: Data Layer (Room Entities & DAO)
*Goal: Define the database schema.*

> **Task:**
> 1. Create a new data class `TransactionEntity` in `data/local/entity/TransactionEntity.kt`.
>    - Fields: `id` (Long, PK), `amount` (Long - store in cents/paise), `type` (String/Enum: "EXPENSE", "INCOME"), `category` (String?), `note` (String?), `timestamp` (Long), `source` (String: "MANUAL").
>    - Annotate with `@Entity`.
> 2. Create an interface `TransactionDao` in `data/local/dao/TransactionDao.kt`.
>    - Method: `suspend fun insert(transaction: TransactionEntity)`
>    - Method: `fun getAllTransactions(): Flow<List<TransactionEntity>>`
>    - Method: `suspend fun deleteAll()`
> 3. Create an abstract class `AppDatabase` extending `RoomDatabase`.
>    - Define the `transactions` DAO.
>    - Use version 1.
>    - Add a fallbackToDestructiveMigration() for now (MVP simplicity).
> 4. Create a Singleton object `DatabaseProvider` to get the database instance.

---

### Phase 3: Domain Layer (Business Logic & Parsing)
*Goal: Create the parser that turns text into data.*

> **Task:**
> 1. Create a data class `ParsedExpense` in `domain/model/ParsedExpense.kt`.
>    - Fields: `amount: Long?`, `category: String?`, `date: Long?`, `note: String?`.
> 2. Create an object/class `TransactionParser` in `domain/parser/TransactionParser.kt`.
>    - Implement a function `parse(input: String): ParsedExpense`.
>    - **Logic:**
>      - Use Regex to find the first number in the string (treat as amount).
>      - If string contains "today", set date to `System.currentTimeMillis()`.
>      - Extract the last word as the category/merchant hint if no other category is found.
>      - Handle basic currency symbols if present.
> 3. Create a class `TransactionRepository` in `data/repository/TransactionRepository.kt`.
>    - Constructor: Accept `TransactionDao`.
>    - Method: `suspend fun addTransaction(parsed: ParsedExpense)` maps `ParsedExpense` to `TransactionEntity` and calls DAO insert.

---

### Phase 4: Presentation Layer (ViewModel)
*Goal: Connect UI to Logic.*

> **Task:**
> 1. Create a class `ChatViewModel` in `ui/chat/ChatViewModel.kt`.
>    - Inherit from `ViewModel()`.
>    - Dependencies: `TransactionRepository`.
>    - State: `inputText` (String), `chatMessages` (List<String> or a sealed class for UI state).
>    - Function: `onSendMessage(text: String)`:
>      - Add user message to state.
>      - Call `TransactionParser.parse(text)`.
>      - If amount is found, call `repository.addTransaction()`.
>      - Add system confirmation message to state (e.g., "Saved: $amount for $category").
>      - Clear input text.

---

### Phase 5: UI Layer (Jetpack Compose)
*Goal: Build the chat screen.*

> **Task:**
> 1. Create a Composable function `ChatScreen` in `ui/chat/ChatScreen.kt`.
>    - Parameters: `viewModel: ChatViewModel`.
> 2. Inside `ChatScreen`:
>    - Use `Scaffold` layout.
>    - Top bar: Title "Flow Expense".
>    - Content: `LazyColumn` iterating through `viewModel.chatMessages`.
>      - Style user messages right-aligned, system messages left-aligned.
>    - Bottom Bar:
>      - `OutlinedTextField` bound to `viewModel.inputText`.
>      - `IconButton` (Send icon) calling `viewModel.onSendMessage()`.
> 3. Create a `MainActivity` in `ui/MainActivity.kt`.
>    - Set content to `ChatScreen(viewModel = viewModelFactory())`.

---

### Phase 6: Database Inspection & Fixes
*Goal: Verify everything works.*

> **Task:**
> 1. Review the entire build.
> 2. Fix any compilation errors related to Coroutines or Flow usage.
> 3. Ensure `DatabaseProvider` uses a context correctly (e.g., `applicationContext`).
> 4. In `MainActivity`, ensure the ViewModel is initialized correctly using the `ViewModelProvider` factory or Hilt/Koin if we were using it (for now, use manual factory or simple instantiation for speed).
> 5. Run the app on an emulator. Verify that typing "today 500 lunch" adds a row to the database.

---

### Next Steps (After MVP works)
*Do not run these until the app builds and runs.*

> **Future Task:**
> 1. **SMS Integration:**
>    - Add `READ_SMS` permission to `AndroidManifest.xml`.
>    - Create `SmsReceiver` extending `BroadcastReceiver`.
>    - Filter SMS for bank keywords ("debited", "paid").
>    - Extract text and pass to `TransactionParser`.
> 2. **Home Screen:**
>    - Create `HomeViewModel` observing `TransactionDao.getAllTransactions()`.
>    - Create `HomeScreen` displaying a list of recent expenses.

---

### Tips for using this with CLI tools

1.  **Context Management:** After Phase 1, ask the tool to "Print the directory structure" so you know where it put files.
2.  **Error Handling:** If the tool fails at Phase 4, paste the *error log* back into the tool and say: "Fix this error in the context of Phase 4."
3.  **Refactoring:** Once the code is generated, you can ask: "Refactor `TransactionParser` to be more robust" or "Add Unit Tests for `TransactionParser`."
