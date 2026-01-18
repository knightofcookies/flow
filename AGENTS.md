# Flow - AI Agent Implementation Guide

This guide provides phased, atomic tasks for AI agents to build the Flow expense tracking application step-by-step.

## Context
- **App Name:** Flow
- **Type:** Personal expense tracker
- **Tech Stack:** Expo (React Native), TypeScript, React Navigation, SQLite
- **Current State:** Chat-based MVP exists with transaction parsing and local database

---

## Phase 1: Project Setup & Navigation Infrastructure

**Goal:** Initialize Expo project and add navigation system to enable multiple screens

**Task:**
1. Initialize Expo project:
   ```
   npx create-expo-app@latest Flow --template
   cd Flow
   npx expo install react-native-screens react-native-safe-area-context
   ```
2. Install navigation dependencies:
   ```
   npx expo install react-native-screens react-native-safe-area-context
   npx expo install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
   ```
3. Install additional dependencies:
   ```
   npx expo install expo-sqlite expo-file-system expo-sharing
   npx expo install react-native-chart-kit react-native-svg
   ```
4. Create directory structure:
   - `src/screens/` - for screen components
   - `src/components/` - for reusable UI components
   - `src/navigation/` - for navigation setup
   - `src/types/` - for TypeScript types
   - `src/utils/` - for utility functions
   - `src/hooks/` - for custom hooks
   - `src/services/` - for data services
5. Create `src/types/index.ts` with base types:
   ```typescript
   export interface Transaction {
     id?: number;
     timestamp: number;
     amount: number;
     type: 'expense' | 'income';
     category: string;
     note: string;
   }

   export interface Category {
     id?: number;
     name: string;
     color: string;
     icon?: string;
     isDefault: boolean;
   }

   export interface Budget {
     id?: number;
     categoryId: number;
     amount: number;
     month: number;
     year: number;
   }
   ```
6. Create `src/navigation/AppNavigator.tsx` with:
   ```typescript
   import { NavigationContainer } from '@react-navigation/native';
   import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
   import { createStackNavigator } from '@react-navigation/stack';

   const Tab = createBottomTabNavigator();
   const Stack = createStackNavigator();

   const HomeStack = () => (
     <Stack.Navigator>
       <Stack.Screen name="Home" component={HomeScreen} />
     </Stack.Navigator>
   );

   const TransactionsStack = () => (
     <Stack.Navigator>
       <Stack.Screen name="Transactions" component={TransactionsScreen} />
       <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
       <Stack.Screen name="TransactionEdit" component={TransactionEditScreen} />
     </Stack.Navigator>
   );

   const AnalyticsStack = () => (
     <Stack.Navigator>
       <Stack.Screen name="Analytics" component={AnalyticsScreen} />
     </Stack.Navigator>
   );

   const SettingsStack = () => (
     <Stack.Navigator>
       <Stack.Screen name="Settings" component={SettingsScreen} />
     </Stack.Navigator>
   );

   export const AppNavigator = () => {
     return (
       <NavigationContainer>
         <Tab.Navigator
           screenOptions={{
             headerShown: false,
           }}
         >
           <Tab.Screen name="HomeStack" component={HomeStack} options={{ title: 'Home' }} />
           <Tab.Screen name="TransactionsStack" component={TransactionsStack} options={{ title: 'Transactions' }} />
           <Tab.Screen name="AnalyticsStack" component={AnalyticsStack} options={{ title: 'Analytics' }} />
           <Tab.Screen name="SettingsStack" component={SettingsStack} options={{ title: 'Settings' }} />
         </Tab.Navigator>
       </NavigationContainer>
     );
   };
   ```
7. Update `App.tsx` to use `AppNavigator`:
   ```typescript
   import { AppNavigator } from './src/navigation/AppNavigator';

   export default function App() {
     return <AppNavigator />;
   }
   ```

**Verification:** App compiles and runs with navigation structure and bottom tab bar

---

## Phase 2: SQLite Database Integration

**Goal:** Set up SQLite database to store transactions, categories, and budgets

**Task:**
1. Create `src/services/database.ts` with database initialization:
   ```typescript
   import * as SQLite from 'expo-sqlite';
   import { Platform } from 'react-native';

   const db = SQLite.openDatabase('flow.db');

   export const initDatabase = () => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             `CREATE TABLE IF NOT EXISTS transactions (
               id INTEGER PRIMARY KEY AUTOINCREMENT,
               timestamp INTEGER NOT NULL,
               amount REAL NOT NULL,
               type TEXT NOT NULL,
               category TEXT NOT NULL,
               note TEXT
             );`
           );

           tx.executeSql(
             `CREATE TABLE IF NOT EXISTS categories (
               id INTEGER PRIMARY KEY AUTOINCREMENT,
               name TEXT NOT NULL,
               color TEXT NOT NULL,
               icon TEXT,
               isDefault BOOLEAN DEFAULT 0
             );`
           );

           tx.executeSql(
             `CREATE TABLE IF NOT EXISTS budgets (
               id INTEGER PRIMARY KEY AUTOINCREMENT,
               categoryId INTEGER NOT NULL,
               amount REAL NOT NULL,
               month INTEGER NOT NULL,
               year INTEGER NOT NULL,
               FOREIGN KEY (categoryId) REFERENCES categories (id)
             );`
           );
         },
         (error) => {
           console.log('Error creating tables:', error);
           reject(error);
         },
         () => {
           console.log('Tables created successfully');
           resolve(true);
         }
       );
     });
   };

   export default db;
   ```
2. Create `src/services/transactionService.ts` with CRUD operations:
   ```typescript
   import db from './database';
   import { Transaction } from '../types';

   export const getAllTransactions = (): Promise<Transaction[]> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'SELECT * FROM transactions ORDER BY timestamp DESC',
             [],
             (_, { rows }) => {
               resolve(rows._array as Transaction[]);
             },
             (_, error) => {
               console.log('Error getting transactions:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const insertTransaction = (transaction: Omit<Transaction, 'id'>): Promise<number> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'INSERT INTO transactions (timestamp, amount, type, category, note) VALUES (?, ?, ?, ?, ?)',
             [transaction.timestamp, transaction.amount, transaction.type, transaction.category, transaction.note],
             (_, result) => {
               resolve(result.insertId);
             },
             (_, error) => {
               console.log('Error inserting transaction:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const updateTransaction = (transaction: Transaction): Promise<void> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'UPDATE transactions SET timestamp=?, amount=?, type=?, category=?, note=? WHERE id=?',
             [transaction.timestamp, transaction.amount, transaction.type, transaction.category, transaction.note, transaction.id],
             () => {
               resolve();
             },
             (_, error) => {
               console.log('Error updating transaction:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const deleteTransaction = (id: number): Promise<void> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'DELETE FROM transactions WHERE id = ?',
             [id],
             () => {
               resolve();
             },
             (_, error) => {
               console.log('Error deleting transaction:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };
   ```
3. Create `src/services/categoryService.ts` with CRUD operations:
   ```typescript
   import db from './database';
   import { Category } from '../types';

   export const getAllCategories = (): Promise<Category[]> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'SELECT * FROM categories',
             [],
             (_, { rows }) => {
               resolve(rows._array as Category[]);
             },
             (_, error) => {
               console.log('Error getting categories:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const insertCategory = (category: Omit<Category, 'id'>): Promise<number> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'INSERT INTO categories (name, color, icon, isDefault) VALUES (?, ?, ?, ?)',
             [category.name, category.color, category.icon || null, category.isDefault ? 1 : 0],
             (_, result) => {
               resolve(result.insertId);
             },
             (_, error) => {
               console.log('Error inserting category:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const updateCategory = (category: Category): Promise<void> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'UPDATE categories SET name=?, color=?, icon=?, isDefault=? WHERE id=?',
             [category.name, category.color, category.icon || null, category.isDefault ? 1 : 0, category.id],
             () => {
               resolve();
             },
             (_, error) => {
               console.log('Error updating category:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const deleteCategory = (id: number): Promise<void> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'DELETE FROM categories WHERE id = ?',
             [id],
             () => {
               resolve();
             },
             (_, error) => {
               console.log('Error deleting category:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const initializeDefaultCategories = async () => {
     const defaultCategories: Omit<Category, 'id'>[] = [
       { name: 'Food', color: '#FF6B6B', isDefault: true },
       { name: 'Transport', color: '#4ECDC4', isDefault: true },
       { name: 'Shopping', color: '#45B7D1', isDefault: true },
       { name: 'Entertainment', color: '#96CEB4', isDefault: true },
       { name: 'Bills', color: '#FFEAA7', isDefault: true },
       { name: 'Health', color: '#DDA0DD', isDefault: true },
       { name: 'Others', color: '#95A5A6', isDefault: true },
     ];

     const existingCategories = await getAllCategories();
     if (existingCategories.length === 0) {
       for (const category of defaultCategories) {
         await insertCategory(category);
       }
     }
   };
   ```
4. Create `src/services/budgetService.ts` with CRUD operations:
   ```typescript
   import db from './database';
   import { Budget } from '../types';

   export const getAllBudgets = (): Promise<Budget[]> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'SELECT * FROM budgets',
             [],
             (_, { rows }) => {
               resolve(rows._array as Budget[]);
             },
             (_, error) => {
               console.log('Error getting budgets:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const getBudgetByCategoryAndMonth = (categoryId: number, month: number, year: number): Promise<Budget | undefined> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'SELECT * FROM budgets WHERE categoryId = ? AND month = ? AND year = ?',
             [categoryId, month, year],
             (_, { rows }) => {
               resolve(rows._array.length > 0 ? rows._array[0] as Budget : undefined);
             },
             (_, error) => {
               console.log('Error getting budget:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const insertBudget = (budget: Omit<Budget, 'id'>): Promise<number> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'INSERT INTO budgets (categoryId, amount, month, year) VALUES (?, ?, ?, ?)',
             [budget.categoryId, budget.amount, budget.month, budget.year],
             (_, result) => {
               resolve(result.insertId);
             },
             (_, error) => {
               console.log('Error inserting budget:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const updateBudget = (budget: Budget): Promise<void> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'UPDATE budgets SET categoryId=?, amount=?, month=?, year=? WHERE id=?',
             [budget.categoryId, budget.amount, budget.month, budget.year, budget.id],
             () => {
               resolve();
             },
             (_, error) => {
               console.log('Error updating budget:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };

   export const deleteBudget = (id: number): Promise<void> => {
     return new Promise((resolve, reject) => {
       db.transaction(
         (tx) => {
           tx.executeSql(
             'DELETE FROM budgets WHERE id = ?',
             [id],
             () => {
               resolve();
             },
             (_, error) => {
               console.log('Error deleting budget:', error);
               reject(error);
               return false;
             }
           );
         }
       );
     });
   };
   ```
5. Update `App.tsx` to initialize database on app startup:
   ```typescript
   import { useEffect, useState } from 'react';
   import { initDatabase, initializeDefaultCategories } from './src/services/database';
   import { AppNavigator } from './src/navigation/AppNavigator';

   export default function App() {
     const [dbReady, setDbReady] = useState(false);

     useEffect(() => {
       const initializeApp = async () => {
         try {
           await initDatabase();
           await initializeDefaultCategories();
           setDbReady(true);
         } catch (error) {
           console.error('Error initializing app:', error);
         }
       };

       initializeApp();
     }, []);

     if (!dbReady) {
       return null; // Or a loading screen
     }

     return <AppNavigator />;
   }
   ```

**Verification:** Database is initialized with required tables, default categories are added, and CRUD operations work for all entities

---

## Phase 3: Transaction List Screen

**Goal:** Display, search, filter, edit, and delete transactions

**Task:**
1. Create `src/screens/TransactionsScreen.tsx`:
   ```typescript
   import React, { useState, useEffect } from 'react';
   import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, Alert } from 'react-native';
   import { getAllTransactions, deleteTransaction } from '../services/transactionService';
   import { Transaction } from '../types';
   import { formatCurrency, formatDate } from '../utils/formatters';

   interface GroupedTransactions {
     [key: string]: Transaction[];
   }

   const TransactionsScreen = ({ navigation }: any) => {
     const [transactions, setTransactions] = useState<Transaction[]>([]);
     const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
     const [searchQuery, setSearchQuery] = useState('');
     const [loading, setLoading] = useState(true);

     useEffect(() => {
       loadTransactions();
     }, []);

     useEffect(() => {
       filterTransactions();
     }, [searchQuery, transactions]);

     const loadTransactions = async () => {
       try {
         const result = await getAllTransactions();
         setTransactions(result);
         setLoading(false);
       } catch (error) {
         console.error('Error loading transactions:', error);
         setLoading(false);
       }
     };

     const filterTransactions = () => {
       if (!searchQuery.trim()) {
         setFilteredTransactions(transactions);
         return;
       }

       const query = searchQuery.toLowerCase();
       const filtered = transactions.filter(
         (t) =>
           t.note.toLowerCase().includes(query) ||
           t.category.toLowerCase().includes(query) ||
           formatCurrency(t.amount).includes(query)
       );
       setFilteredTransactions(filtered);
     };

     const handleDeleteTransaction = async (id: number) => {
       Alert.alert(
         'Delete Transaction',
         'Are you sure you want to delete this transaction?',
         [
           { text: 'Cancel', style: 'cancel' },
           {
             text: 'Delete',
             style: 'destructive',
             onPress: async () => {
               try {
                 await deleteTransaction(id);
                 loadTransactions(); // Reload transactions
               } catch (error) {
                 console.error('Error deleting transaction:', error);
               }
             },
           },
         ]
       );
     };

     const groupTransactionsByDate = (transactions: Transaction[]): GroupedTransactions => {
       const groups: GroupedTransactions = {};

       transactions.forEach(transaction => {
         const dateStr = formatDate(new Date(transaction.timestamp));
         if (!groups[dateStr]) {
           groups[dateStr] = [];
         }
         groups[dateStr].push(transaction);
       });

       return groups;
     };

     const groupedTransactions = groupTransactionsByDate(filteredTransactions);

     const renderTransactionItem = ({ item }: { item: Transaction }) => (
       <TouchableOpacity
         style={styles.transactionItem}
         onPress={() => navigation.navigate('TransactionDetail', { transaction: item })}
         onLongPress={() => handleDeleteTransaction(item.id!)}
       >
         <View style={styles.transactionInfo}>
           <Text style={styles.transactionCategory}>{item.category}</Text>
           <Text style={styles.transactionNote}>{item.note}</Text>
         </View>
         <View style={styles.transactionAmountContainer}>
           <Text style={[styles.transactionAmount, { color: item.type === 'income' ? '#4CAF50' : '#F44336' }]}>
             {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
           </Text>
           <Text style={styles.transactionTime}>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
         </View>
       </TouchableOpacity>
     );

     const renderSectionHeader = (title: string) => (
       <View style={styles.sectionHeader}>
         <Text style={styles.sectionHeaderText}>{title}</Text>
       </View>
     );

     if (loading) {
       return (
         <View style={styles.container}>
           <Text>Loading transactions...</Text>
         </View>
       );
     }

     return (
       <View style={styles.container}>
         <View style={styles.searchContainer}>
           <TextInput
             style={styles.searchInput}
             placeholder="Search transactions..."
             value={searchQuery}
             onChangeText={setSearchQuery}
           />
         </View>

         <FlatList
           data={Object.entries(groupedTransactions)}
           keyExtractor={([date]) => date}
           renderItem={({ item: [date, transactions] }) => (
             <View>
               {renderSectionHeader(date)}
               <FlatList
                 data={transactions}
                 keyExtractor={(item) => item.id!.toString()}
                 renderItem={renderTransactionItem}
                 scrollEnabled={false}
               />
             </View>
           )}
           contentContainerStyle={styles.listContent}
         />

         <TouchableOpacity
           style={styles.fab}
           onPress={() => navigation.navigate('Chat')} // Navigate to chat for adding new transaction
         >
           <Text style={styles.fabText}>+</Text>
         </TouchableOpacity>
       </View>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       backgroundColor: '#f5f5f5',
     },
     searchContainer: {
       padding: 16,
       backgroundColor: '#fff',
     },
     searchInput: {
       borderWidth: 1,
       borderColor: '#ddd',
       borderRadius: 8,
       padding: 12,
       fontSize: 16,
     },
     listContent: {
       paddingBottom: 80,
     },
     sectionHeader: {
       backgroundColor: '#e0e0e0',
       paddingVertical: 8,
       paddingHorizontal: 16,
     },
     sectionHeaderText: {
       fontWeight: 'bold',
       fontSize: 14,
       color: '#666',
     },
     transactionItem: {
       flexDirection: 'row',
       justifyContent: 'space-between',
       alignItems: 'center',
       padding: 16,
       backgroundColor: '#fff',
       borderBottomWidth: 1,
       borderBottomColor: '#eee',
     },
     transactionInfo: {
       flex: 1,
     },
     transactionCategory: {
       fontWeight: 'bold',
       fontSize: 16,
     },
     transactionNote: {
       fontSize: 14,
       color: '#666',
       marginTop: 4,
     },
     transactionAmountContainer: {
       alignItems: 'flex-end',
     },
     transactionAmount: {
       fontSize: 16,
       fontWeight: 'bold',
     },
     transactionTime: {
       fontSize: 12,
       color: '#999',
       marginTop: 4,
     },
     fab: {
       position: 'absolute',
       right: 20,
       bottom: 20,
       width: 56,
       height: 56,
       borderRadius: 28,
       backgroundColor: '#007AFF',
       justifyContent: 'center',
       alignItems: 'center',
       elevation: 8,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 2 },
       shadowOpacity: 0.25,
       shadowRadius: 4,
     },
     fabText: {
       color: '#fff',
       fontSize: 24,
       fontWeight: 'bold',
     },
   });

   export default TransactionsScreen;
   ```
2. Create `src/screens/TransactionDetailScreen.tsx`:
   ```typescript
   import React from 'react';
   import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
   import { deleteTransaction } from '../services/transactionService';
   import { Transaction } from '../types';
   import { formatCurrency, formatDate } from '../utils/formatters';

   const TransactionDetailScreen = ({ route, navigation }: any) => {
     const { transaction } = route.params;

     const handleDelete = () => {
       Alert.alert(
         'Delete Transaction',
         'Are you sure you want to delete this transaction?',
         [
           { text: 'Cancel', style: 'cancel' },
           {
             text: 'Delete',
             style: 'destructive',
             onPress: async () => {
               try {
                 await deleteTransaction(transaction.id!);
                 navigation.goBack(); // Go back to transactions list
               } catch (error) {
                 console.error('Error deleting transaction:', error);
               }
             },
           },
         ]
       );
     };

     return (
       <View style={styles.container}>
         <View style={styles.detailCard}>
           <Text style={styles.detailTitle}>Transaction Details</Text>

           <View style={styles.detailRow}>
             <Text style={styles.label}>Amount:</Text>
             <Text style={[styles.value, { color: transaction.type === 'income' ? '#4CAF50' : '#F44336' }]}>
               {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
             </Text>
           </View>

           <View style={styles.detailRow}>
             <Text style={styles.label}>Category:</Text>
             <Text style={styles.value}>{transaction.category}</Text>
           </View>

           <View style={styles.detailRow}>
             <Text style={styles.label}>Note:</Text>
             <Text style={styles.value}>{transaction.note}</Text>
           </View>

           <View style={styles.detailRow}>
             <Text style={styles.label}>Date:</Text>
             <Text style={styles.value}>{formatDate(new Date(transaction.timestamp))}</Text>
           </View>

           <View style={styles.detailRow}>
             <Text style={styles.label}>Time:</Text>
             <Text style={styles.value}>{new Date(transaction.timestamp).toLocaleTimeString()}</Text>
           </View>

           <View style={styles.buttonContainer}>
             <TouchableOpacity
               style={[styles.button, styles.editButton]}
               onPress={() => navigation.navigate('TransactionEdit', { transaction })}
             >
               <Text style={styles.buttonText}>Edit</Text>
             </TouchableOpacity>

             <TouchableOpacity
               style={[styles.button, styles.deleteButton]}
               onPress={handleDelete}
             >
               <Text style={styles.buttonText}>Delete</Text>
             </TouchableOpacity>
           </View>
         </View>
       </View>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       backgroundColor: '#f5f5f5',
       padding: 16,
     },
     detailCard: {
       backgroundColor: '#fff',
       borderRadius: 8,
       padding: 16,
       elevation: 2,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 1 },
       shadowOpacity: 0.22,
       shadowRadius: 2.22,
     },
     detailTitle: {
       fontSize: 20,
       fontWeight: 'bold',
       marginBottom: 16,
       textAlign: 'center',
     },
     detailRow: {
       flexDirection: 'row',
       justifyContent: 'space-between',
       alignItems: 'center',
       paddingVertical: 8,
       borderBottomWidth: 1,
       borderBottomColor: '#eee',
     },
     label: {
       fontSize: 16,
       color: '#666',
     },
     value: {
       fontSize: 16,
       fontWeight: 'bold',
       textAlign: 'right',
     },
     buttonContainer: {
       flexDirection: 'row',
       justifyContent: 'space-between',
       marginTop: 24,
     },
     button: {
       flex: 1,
       padding: 12,
       borderRadius: 8,
       alignItems: 'center',
       marginHorizontal: 4,
     },
     editButton: {
       backgroundColor: '#2196F3',
     },
     deleteButton: {
       backgroundColor: '#F44336',
     },
     buttonText: {
       color: '#fff',
       fontWeight: 'bold',
       fontSize: 16,
     },
   });

   export default TransactionDetailScreen;
   ```
3. Create `src/screens/TransactionEditScreen.tsx`:
   ```typescript
   import React, { useState, useEffect } from 'react';
   import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
   import { getAllCategories } from '../services/categoryService';
   import { updateTransaction } from '../services/transactionService';
   import { Transaction, Category } from '../types';

   const TransactionEditScreen = ({ route, navigation }: any) => {
     const { transaction } = route.params;
     const [amount, setAmount] = useState(transaction.amount.toString());
     const [category, setCategory] = useState(transaction.category);
     const [note, setNote] = useState(transaction.note);
     const [categories, setCategories] = useState<Category[]>([]);
     const [loading, setLoading] = useState(true);

     useEffect(() => {
       loadCategories();
     }, []);

     const loadCategories = async () => {
       try {
         const result = await getAllCategories();
         setCategories(result);
         setLoading(false);
       } catch (error) {
         console.error('Error loading categories:', error);
         setLoading(false);
       }
     };

     const handleSave = async () => {
       if (!amount || isNaN(parseFloat(amount))) {
         Alert.alert('Error', 'Please enter a valid amount');
         return;
       }

       try {
         const updatedTransaction: Transaction = {
           ...transaction,
           amount: parseFloat(amount),
           category,
           note,
         };

         await updateTransaction(updatedTransaction);
         navigation.goBack();
       } catch (error) {
         console.error('Error updating transaction:', error);
         Alert.alert('Error', 'Failed to update transaction');
       }
     };

     if (loading) {
       return (
         <View style={styles.container}>
           <Text>Loading...</Text>
         </View>
       );
     }

     return (
       <ScrollView style={styles.container}>
         <View style={styles.formContainer}>
           <Text style={styles.label}>Amount</Text>
           <TextInput
             style={styles.input}
             value={amount}
             onChangeText={setAmount}
             keyboardType="numeric"
             placeholder="Enter amount"
           />

           <Text style={styles.label}>Category</Text>
           <View style={styles.pickerContainer}>
             {categories.map((cat) => (
               <TouchableOpacity
                 key={cat.id}
                 style={[
                   styles.categoryOption,
                   category === cat.name && styles.selectedCategory,
                 ]}
                 onPress={() => setCategory(cat.name)}
               >
                 <Text style={styles.categoryText}>{cat.name}</Text>
               </TouchableOpacity>
             ))}
           </View>

           <Text style={styles.label}>Note</Text>
           <TextInput
             style={styles.textArea}
             value={note}
             onChangeText={setNote}
             placeholder="Enter note"
             multiline
             numberOfLines={4}
           />

           <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
             <Text style={styles.saveButtonText}>Save</Text>
           </TouchableOpacity>
         </View>
       </ScrollView>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       backgroundColor: '#f5f5f5',
     },
     formContainer: {
       padding: 16,
     },
     label: {
       fontSize: 16,
       fontWeight: 'bold',
       marginBottom: 8,
       marginTop: 16,
     },
     input: {
       borderWidth: 1,
       borderColor: '#ddd',
       borderRadius: 8,
       padding: 12,
       fontSize: 16,
       backgroundColor: '#fff',
     },
     textArea: {
       borderWidth: 1,
       borderColor: '#ddd',
       borderRadius: 8,
       padding: 12,
       fontSize: 16,
       backgroundColor: '#fff',
       height: 100,
       textAlignVertical: 'top',
     },
     pickerContainer: {
       flexDirection: 'row',
       flexWrap: 'wrap',
     },
     categoryOption: {
       padding: 8,
       margin: 4,
       borderRadius: 8,
       backgroundColor: '#e0e0e0',
     },
     selectedCategory: {
       backgroundColor: '#2196F3',
     },
     categoryText: {
       color: '#333',
     },
     saveButton: {
       backgroundColor: '#2196F3',
       padding: 16,
       borderRadius: 8,
       alignItems: 'center',
       marginTop: 24,
     },
     saveButtonText: {
       color: '#fff',
       fontSize: 18,
       fontWeight: 'bold',
     },
   });

   export default TransactionEditScreen;
   ```
4. Create `src/utils/formatters.ts`:
   ```typescript
   export const formatCurrency = (amount: number): string => {
     return `₹${amount.toFixed(2)}`;
   };

   export const formatDate = (date: Date): string => {
     const today = new Date();
     const yesterday = new Date(today);
     yesterday.setDate(yesterday.getDate() - 1);

     if (date.toDateString() === today.toDateString()) {
       return 'Today';
     } else if (date.toDateString() === yesterday.toDateString()) {
       return 'Yesterday';
     } else {
       return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
     }
   };
   ```

**Verification:** Can view all transactions, search/filter them, edit and delete transactions

---

## Phase 4: Home Dashboard

**Goal:** Create engaging home screen with financial overview

**Task:**
1. Create `src/screens/HomeScreen.tsx`:
   ```typescript
   import React, { useState, useEffect } from 'react';
   import { View, Text, TouchableOpacity, StyleSheet, ScrollView, RefreshControl } from 'react-native';
   import { getAllTransactions } from '../services/transactionService';
   import { Transaction } from '../types';
   import { formatCurrency } from '../utils/formatters';

   const HomeScreen = ({ navigation }: any) => {
     const [monthlyTotal, setMonthlyTotal] = useState(0);
     const [todayTotal, setTodayTotal] = useState(0);
     const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
     const [categoryBreakdown, setCategoryBreakdown] = useState<{[key: string]: number}>({});
     const [loading, setLoading] = useState(true);
     const [refreshing, setRefreshing] = useState(false);

     useEffect(() => {
       loadDashboardData();
     }, []);

     const loadDashboardData = async () => {
       try {
         const transactions = await getAllTransactions();
         calculateDashboardData(transactions);
         setLoading(false);
       } catch (error) {
         console.error('Error loading dashboard data:', error);
         setLoading(false);
       }
     };

     const calculateDashboardData = (transactions: Transaction[]) => {
       const now = new Date();
       const currentMonth = now.getMonth();
       const currentYear = now.getFullYear();
       const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

       // Calculate monthly total
       const monthlyExpenses = transactions
         .filter(t => {
           const tDate = new Date(t.timestamp);
           return t.type === 'expense' &&
                  tDate.getMonth() === currentMonth &&
                  tDate.getFullYear() === currentYear;
         })
         .reduce((sum, t) => sum + t.amount, 0);

       // Calculate today's total
       const todaysExpenses = transactions
         .filter(t => {
           const tDate = new Date(t.timestamp);
           const tDay = new Date(tDate.getFullYear(), tDate.getMonth(), tDate.getDate());
           return t.type === 'expense' && tDay.getTime() === today.getTime();
         })
         .reduce((sum, t) => sum + t.amount, 0);

       // Get recent transactions (last 5)
       const recent = transactions.slice(0, 5);

       // Calculate category breakdown
       const categoryTotals: {[key: string]: number} = {};
       transactions
         .filter(t => t.type === 'expense')
         .forEach(t => {
           if (categoryTotals[t.category]) {
             categoryTotals[t.category] += t.amount;
           } else {
             categoryTotals[t.category] = t.amount;
           }
         });

       setMonthlyTotal(monthlyExpenses);
       setTodayTotal(todaysExpenses);
       setRecentTransactions(recent);
       setCategoryBreakdown(categoryTotals);
     };

     const onRefresh = async () => {
       setRefreshing(true);
       await loadDashboardData();
       setRefreshing(false);
     };

     const renderSummaryCard = (title: string, value: string, subtitle?: string) => (
       <View style={styles.summaryCard}>
         <Text style={styles.cardTitle}>{title}</Text>
         <Text style={styles.cardValue}>{value}</Text>
         {subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
       </View>
     );

     const renderQuickAction = (title: string, icon: string, onPress: () => void) => (
       <TouchableOpacity style={styles.quickAction} onPress={onPress}>
         <Text style={styles.actionIcon}>{icon}</Text>
         <Text style={styles.actionText}>{title}</Text>
       </TouchableOpacity>
     );

     if (loading) {
       return (
         <View style={styles.container}>
           <Text>Loading dashboard...</Text>
         </View>
       );
     }

     return (
       <ScrollView
         style={styles.container}
         refreshControl={
           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
         }
       >
         {/* Summary Cards */}
         <View style={styles.summaryContainer}>
           {renderSummaryCard('This Month', formatCurrency(monthlyTotal))}
           {renderSummaryCard('Today', formatCurrency(todayTotal))}
           {renderSummaryCard('Transactions', recentTransactions.length.toString())}
         </View>

         {/* Quick Actions */}
         <View style={styles.section}>
           <Text style={styles.sectionTitle}>Quick Actions</Text>
           <View style={styles.quickActionsContainer}>
             {renderQuickAction('Add Expense', '+', () => navigation.navigate('Chat'))}
             {renderQuickAction('View All', '→', () => navigation.navigate('TransactionsStack', { screen: 'Transactions' }))}
             {renderQuickAction('Analytics', '📊', () => navigation.navigate('AnalyticsStack', { screen: 'Analytics' }))}
           </View>
         </View>

         {/* Recent Transactions */}
         <View style={styles.section}>
           <Text style={styles.sectionTitle}>Recent Transactions</Text>
           {recentTransactions.length > 0 ? (
             recentTransactions.map((transaction, index) => (
               <View key={index} style={styles.transactionItem}>
                 <View style={styles.transactionInfo}>
                   <Text style={styles.transactionCategory}>{transaction.category}</Text>
                   <Text style={styles.transactionNote}>{transaction.note}</Text>
                 </View>
                 <Text style={[styles.transactionAmount, { color: transaction.type === 'income' ? '#4CAF50' : '#F44336' }]}>
                   {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                 </Text>
               </View>
             ))
           ) : (
             <Text style={styles.emptyText}>No recent transactions</Text>
           )}
         </View>

         {/* Category Breakdown */}
         <View style={styles.section}>
           <Text style={styles.sectionTitle}>Category Breakdown</Text>
           {Object.keys(categoryBreakdown).length > 0 ? (
             Object.entries(categoryBreakdown).map(([category, amount], index) => (
               <View key={index} style={styles.breakdownItem}>
                 <Text style={styles.breakdownCategory}>{category}</Text>
                 <Text style={styles.breakdownAmount}>{formatCurrency(amount)}</Text>
               </View>
             ))
           ) : (
             <Text style={styles.emptyText}>No spending data</Text>
           )}
         </View>

         <TouchableOpacity
           style={styles.fab}
           onPress={() => navigation.navigate('Chat')}
         >
           <Text style={styles.fabText}>+</Text>
         </TouchableOpacity>
       </ScrollView>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       backgroundColor: '#f5f5f5',
     },
     summaryContainer: {
       flexDirection: 'row',
       flexWrap: 'wrap',
       padding: 16,
     },
     summaryCard: {
       flex: 1,
       minWidth: 100,
       backgroundColor: '#fff',
       borderRadius: 8,
       padding: 16,
       margin: 8,
       alignItems: 'center',
       elevation: 2,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 1 },
       shadowOpacity: 0.22,
       shadowRadius: 2.22,
     },
     cardTitle: {
       fontSize: 14,
       color: '#666',
       marginBottom: 4,
     },
     cardValue: {
       fontSize: 20,
       fontWeight: 'bold',
     },
     cardSubtitle: {
       fontSize: 12,
       color: '#999',
       marginTop: 4,
     },
     section: {
       backgroundColor: '#fff',
       margin: 16,
       borderRadius: 8,
       padding: 16,
       elevation: 2,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 1 },
       shadowOpacity: 0.22,
       shadowRadius: 2.22,
     },
     sectionTitle: {
       fontSize: 18,
       fontWeight: 'bold',
       marginBottom: 16,
     },
     quickActionsContainer: {
       flexDirection: 'row',
       justifyContent: 'space-around',
     },
     quickAction: {
       alignItems: 'center',
       padding: 12,
     },
     actionIcon: {
       fontSize: 24,
       marginBottom: 4,
     },
     actionText: {
       fontSize: 14,
       color: '#666',
     },
     transactionItem: {
       flexDirection: 'row',
       justifyContent: 'space-between',
       alignItems: 'center',
       paddingVertical: 12,
       borderBottomWidth: 1,
       borderBottomColor: '#eee',
     },
     transactionInfo: {
       flex: 1,
     },
     transactionCategory: {
       fontWeight: 'bold',
     },
     transactionNote: {
       fontSize: 14,
       color: '#666',
     },
     transactionAmount: {
       fontWeight: 'bold',
     },
     breakdownItem: {
       flexDirection: 'row',
       justifyContent: 'space-between',
       paddingVertical: 8,
     },
     breakdownCategory: {
       fontSize: 16,
     },
     breakdownAmount: {
       fontSize: 16,
       fontWeight: 'bold',
     },
     emptyText: {
       textAlign: 'center',
       color: '#999',
       padding: 16,
     },
     fab: {
       position: 'absolute',
       right: 20,
       bottom: 20,
       width: 56,
       height: 56,
       borderRadius: 28,
       backgroundColor: '#007AFF',
       justifyContent: 'center',
       alignItems: 'center',
       elevation: 8,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 2 },
       shadowOpacity: 0.25,
       shadowRadius: 4,
     },
     fabText: {
       color: '#fff',
       fontSize: 24,
       fontWeight: 'bold',
     },
   });

   export default HomeScreen;
   ```
2. Update `AppNavigator.tsx` to include the Chat screen (for adding expenses):
   ```typescript
   import { NavigationContainer } from '@react-navigation/native';
   import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
   import { createStackNavigator } from '@react-navigation/stack';
   import HomeScreen from '../screens/HomeScreen';
   import TransactionsScreen from '../screens/TransactionsScreen';
   import TransactionDetailScreen from '../screens/TransactionDetailScreen';
   import TransactionEditScreen from '../screens/TransactionEditScreen';
   import AnalyticsScreen from '../screens/AnalyticsScreen';
   import SettingsScreen from '../screens/SettingsScreen';

   const Tab = createBottomTabNavigator();
   const Stack = createStackNavigator();

   // Assuming you have a ChatScreen component
   import ChatScreen from '../screens/ChatScreen';

   const HomeStack = () => (
     <Stack.Navigator>
       <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
       <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Add Expense' }} />
     </Stack.Navigator>
   );

   const TransactionsStack = () => (
     <Stack.Navigator>
       <Stack.Screen name="Transactions" component={TransactionsScreen} options={{ title: 'Transactions' }} />
       <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} options={{ title: 'Transaction Detail' }} />
       <Stack.Screen name="TransactionEdit" component={TransactionEditScreen} options={{ title: 'Edit Transaction' }} />
       <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Add Expense' }} />
     </Stack.Navigator>
   );

   const AnalyticsStack = () => (
     <Stack.Navigator>
       <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Analytics' }} />
     </Stack.Navigator>
   );

   const SettingsStack = () => (
     <Stack.Navigator>
       <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
     </Stack.Navigator>
   );

   export const AppNavigator = () => {
     return (
       <NavigationContainer>
         <Tab.Navigator
           screenOptions={{
             headerShown: false,
           }}
         >
           <Tab.Screen name="HomeStack" component={HomeStack} options={{ title: 'Home' }} />
           <Tab.Screen name="TransactionsStack" component={TransactionsStack} options={{ title: 'Transactions' }} />
           <Tab.Screen name="AnalyticsStack" component={AnalyticsStack} options={{ title: 'Analytics' }} />
           <Tab.Screen name="SettingsStack" component={SettingsStack} options={{ title: 'Settings' }} />
         </Tab.Navigator>
       </NavigationContainer>
     );
   };
   ```

**Verification:** Home screen shows current spending metrics, recent activity, and quick actions

---

## Phase 5: Analytics & Insights

**Goal:** Visual spending analysis with charts

**Task:**
1. Create `src/screens/AnalyticsScreen.tsx`:
   ```typescript
   import React, { useState, useEffect } from 'react';
   import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native';
   import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
   import { getAllTransactions } from '../services/transactionService';
   import { Transaction } from '../types';
   import { formatCurrency } from '../utils/formatters';

   const screenWidth = Dimensions.get('window').width;

   const AnalyticsScreen = () => {
     const [transactions, setTransactions] = useState<Transaction[]>([]);
     const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
     const [categorySpending, setCategorySpending] = useState<{name: string, amount: number, color: string}[]>([]);
     const [dailySpending, setDailySpending] = useState<{day: string, amount: number}[]>([]);
     const [loading, setLoading] = useState(true);

     useEffect(() => {
       loadAnalyticsData();
     }, [selectedPeriod]);

     const loadAnalyticsData = async () => {
       try {
         const allTransactions = await getAllTransactions();
         const expenseTransactions = allTransactions.filter(t => t.type === 'expense');
         setTransactions(expenseTransactions);

         calculateAnalytics(expenseTransactions);
         setLoading(false);
       } catch (error) {
         console.error('Error loading analytics data:', error);
         setLoading(false);
       }
     };

     const calculateAnalytics = (transactions: Transaction[]) => {
       // Calculate category spending
       const categoryTotals: {[key: string]: number} = {};
       transactions.forEach(t => {
         if (categoryTotals[t.category]) {
           categoryTotals[t.category] += t.amount;
         } else {
           categoryTotals[t.category] = t.amount;
         }
       });

       // Generate random colors for categories
       const categoriesWithColors = Object.entries(categoryTotals).map(([name, amount], index) => ({
         name,
         amount,
         color: getRandomColor(index)
       }));

       setCategorySpending(categoriesWithColors);

       // Calculate daily spending based on selected period
       const now = new Date();
       let filteredTransactions = [...transactions];

       if (selectedPeriod === 'week') {
         const weekAgo = new Date(now);
         weekAgo.setDate(weekAgo.getDate() - 7);
         filteredTransactions = transactions.filter(t => new Date(t.timestamp) >= weekAgo);
       } else if (selectedPeriod === 'month') {
         const monthAgo = new Date(now);
         monthAgo.setMonth(monthAgo.getMonth() - 1);
         filteredTransactions = transactions.filter(t => new Date(t.timestamp) >= monthAgo);
       } // For year, we'll show all transactions

       // Group by day for the chart
       const dailyTotals: {[key: string]: number} = {};
       filteredTransactions.forEach(t => {
         const date = new Date(t.timestamp);
         const dayKey = `${date.getDate()}/${date.getMonth() + 1}`;
         if (dailyTotals[dayKey]) {
           dailyTotals[dayKey] += t.amount;
         } else {
           dailyTotals[dayKey] = t.amount;
         }
       });

       const dailyData = Object.entries(dailyTotals)
         .sort((a, b) => {
           const [dayA, monthA] = a[0].split('/').map(Number);
           const [dayB, monthB] = b[0].split('/').map(Number);
           return monthA !== monthB ? monthA - monthB : dayA - dayB;
         })
         .map(([day, amount]) => ({ day, amount }));

       setDailySpending(dailyData);
     };

     const getRandomColor = (index: number) => {
       const colors = [
         '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
         '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
       ];
       return colors[index % colors.length];
     };

     const renderPeriodSelector = () => (
       <View style={styles.periodSelector}>
         {(['week', 'month', 'year'] as const).map(period => (
           <TouchableOpacity
             key={period}
             style={[
               styles.periodButton,
               selectedPeriod === period && styles.selectedPeriodButton
             ]}
             onPress={() => setSelectedPeriod(period)}
           >
             <Text
               style={[
                 styles.periodButtonText,
                 selectedPeriod === period && styles.selectedPeriodButtonText
               ]}
             >
               {period.charAt(0).toUpperCase() + period.slice(1)}
             </Text>
           </TouchableOpacity>
         ))}
       </View>
     );

     if (loading) {
       return (
         <View style={styles.container}>
           <Text>Loading analytics...</Text>
         </View>
       );
     }

     return (
       <ScrollView style={styles.container}>
         {renderPeriodSelector()}

         {/* Category Breakdown Pie Chart */}
         <View style={styles.chartContainer}>
           <Text style={styles.chartTitle}>Category Breakdown</Text>
           {categorySpending.length > 0 ? (
             <PieChart
               data={categorySpending}
               width={screenWidth - 32}
               height={220}
               chartConfig={{
                 backgroundColor: '#ffffff',
                 backgroundGradientFrom: '#ffffff',
                 backgroundGradientTo: '#ffffff',
                 decimalPlaces: 2,
                 color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                 style: {
                   borderRadius: 16
                 }
               }}
               accessor="amount"
               backgroundColor="transparent"
               paddingLeft="15"
               absolute
             />
           ) : (
             <Text style={styles.emptyChartText}>No spending data available</Text>
           )}
         </View>

         {/* Daily Spending Line Chart */}
         <View style={styles.chartContainer}>
           <Text style={styles.chartTitle}>Daily Spending</Text>
           {dailySpending.length > 0 ? (
             <LineChart
               data={{
                 labels: dailySpending.map(d => d.day),
                 datasets: [{
                   data: dailySpending.map(d => d.amount)
                 }]
               }}
               width={screenWidth - 32}
               height={220}
               chartConfig={{
                 backgroundColor: '#ffffff',
                 backgroundGradientFrom: '#ffffff',
                 backgroundGradientTo: '#ffffff',
                 decimalPlaces: 2,
                 color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
                 style: {
                   borderRadius: 16
                 }
               }}
               bezier
               style={{
                 marginVertical: 8,
                 borderRadius: 16
               }}
             />
           ) : (
             <Text style={styles.emptyChartText}>No spending data available</Text>
           )}
         </View>

         {/* Category List */}
         <View style={styles.section}>
           <Text style={styles.sectionTitle}>Spending by Category</Text>
           {categorySpending.length > 0 ? (
             categorySpending.map((item, index) => (
               <View key={index} style={styles.categoryItem}>
                 <View style={[styles.categoryColor, { backgroundColor: item.color }]} />
                 <Text style={styles.categoryName}>{item.name}</Text>
                 <Text style={styles.categoryAmount}>{formatCurrency(item.amount)}</Text>
               </View>
             ))
           ) : (
             <Text style={styles.emptyText}>No spending data</Text>
           )}
         </View>
       </ScrollView>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       backgroundColor: '#f5f5f5',
     },
     periodSelector: {
       flexDirection: 'row',
       justifyContent: 'space-around',
       padding: 16,
       backgroundColor: '#fff',
       margin: 16,
       borderRadius: 8,
     },
     periodButton: {
       paddingVertical: 8,
       paddingHorizontal: 16,
       borderRadius: 20,
       backgroundColor: '#e0e0e0',
     },
     selectedPeriodButton: {
       backgroundColor: '#2196F3',
     },
     periodButtonText: {
       color: '#666',
       fontWeight: '500',
     },
     selectedPeriodButtonText: {
       color: '#fff',
       fontWeight: 'bold',
     },
     chartContainer: {
       backgroundColor: '#fff',
       margin: 16,
       borderRadius: 8,
       padding: 16,
       alignItems: 'center',
     },
     chartTitle: {
       fontSize: 18,
       fontWeight: 'bold',
       marginBottom: 16,
     },
     emptyChartText: {
       textAlign: 'center',
       color: '#999',
       padding: 16,
     },
     section: {
       backgroundColor: '#fff',
       margin: 16,
       borderRadius: 8,
       padding: 16,
     },
     sectionTitle: {
       fontSize: 18,
       fontWeight: 'bold',
       marginBottom: 16,
     },
     categoryItem: {
       flexDirection: 'row',
       alignItems: 'center',
       paddingVertical: 12,
       borderBottomWidth: 1,
       borderBottomColor: '#eee',
     },
     categoryColor: {
       width: 16,
       height: 16,
       borderRadius: 8,
       marginRight: 12,
     },
     categoryName: {
       flex: 1,
       fontSize: 16,
     },
     categoryAmount: {
       fontSize: 16,
       fontWeight: 'bold',
     },
     emptyText: {
       textAlign: 'center',
       color: '#999',
       padding: 16,
     },
   });

   export default AnalyticsScreen;
   ```
2. Update navigation to include Analytics screen in the navigator file

**Verification:** Can view spending breakdowns, trends, and category details with charts

---

## Phase 6: Categories Management

**Goal:** Organize and customize expense categories

**Task:**
1. Create `src/screens/CategoriesScreen.tsx`:
   ```typescript
   import React, { useState, useEffect } from 'react';
   import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, Modal, TextInput } from 'react-native';
   import { getAllCategories, insertCategory, updateCategory, deleteCategory } from '../services/categoryService';
   import { Category } from '../types';

   const CategoriesScreen = () => {
     const [categories, setCategories] = useState<Category[]>([]);
     const [modalVisible, setModalVisible] = useState(false);
     const [editingCategory, setEditingCategory] = useState<Category | null>(null);
     const [name, setName] = useState('');
     const [color, setColor] = useState('#FF6B6B');
     const [loading, setLoading] = useState(true);

     useEffect(() => {
       loadCategories();
     }, []);

     const loadCategories = async () => {
       try {
         const result = await getAllCategories();
         setCategories(result);
         setLoading(false);
       } catch (error) {
         console.error('Error loading categories:', error);
         setLoading(false);
       }
     };

     const handleAddCategory = () => {
       setEditingCategory(null);
       setName('');
       setColor('#FF6B6B');
       setModalVisible(true);
     };

     const handleEditCategory = (category: Category) => {
       setEditingCategory(category);
       setName(category.name);
       setColor(category.color);
       setModalVisible(true);
     };

     const handleDeleteCategory = (id: number) => {
       Alert.alert(
         'Delete Category',
         'Are you sure you want to delete this category? This action cannot be undone.',
         [
           { text: 'Cancel', style: 'cancel' },
           {
             text: 'Delete',
             style: 'destructive',
             onPress: async () => {
               try {
                 await deleteCategory(id);
                 loadCategories();
               } catch (error) {
                 console.error('Error deleting category:', error);
                 Alert.alert('Error', 'Failed to delete category');
               }
             },
           },
         ]
       );
     };

     const handleSaveCategory = async () => {
       if (!name.trim()) {
         Alert.alert('Error', 'Please enter a category name');
         return;
       }

       try {
         if (editingCategory) {
           // Update existing category
           const updatedCategory: Category = {
             ...editingCategory,
             name,
             color,
           };
           await updateCategory(updatedCategory);
         } else {
           // Create new category
           await insertCategory({
             name,
             color,
             isDefault: false,
           });
         }

         setModalVisible(false);
         loadCategories();
       } catch (error) {
         console.error('Error saving category:', error);
         Alert.alert('Error', 'Failed to save category');
       }
     };

     const renderCategoryItem = ({ item }: { item: Category }) => (
       <View style={styles.categoryItem}>
         <View style={[styles.categoryColor, { backgroundColor: item.color }]} />
         <Text style={styles.categoryName}>{item.name}</Text>
         <View style={styles.categoryActions}>
           <TouchableOpacity
             style={styles.editButton}
             onPress={() => handleEditCategory(item)}
           >
             <Text style={styles.editButtonText}>Edit</Text>
           </TouchableOpacity>
           {!item.isDefault && (
             <TouchableOpacity
               style={styles.deleteButton}
               onPress={() => handleDeleteCategory(item.id!)}
             >
               <Text style={styles.deleteButtonText}>Delete</Text>
             </TouchableOpacity>
           )}
         </View>
       </View>
     );

     if (loading) {
       return (
         <View style={styles.container}>
           <Text>Loading categories...</Text>
         </View>
       );
     }

     return (
       <View style={styles.container}>
         <FlatList
           data={categories}
           keyExtractor={(item) => item.id!.toString()}
           renderItem={renderCategoryItem}
           contentContainerStyle={styles.listContent}
         />

         <TouchableOpacity style={styles.fab} onPress={handleAddCategory}>
           <Text style={styles.fabText}>+</Text>
         </TouchableOpacity>

         {/* Modal for adding/editing categories */}
         <Modal
           animationType="slide"
           transparent={true}
           visible={modalVisible}
           onRequestClose={() => setModalVisible(false)}
         >
           <View style={styles.modalContainer}>
             <View style={styles.modalContent}>
               <Text style={styles.modalTitle}>
                 {editingCategory ? 'Edit Category' : 'Add Category'}
               </Text>

               <Text style={styles.label}>Name</Text>
               <TextInput
                 style={styles.input}
                 value={name}
                 onChangeText={setName}
                 placeholder="Enter category name"
               />

               <Text style={styles.label}>Color</Text>
               <View style={styles.colorPickerContainer}>
                 {['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#95A5A6'].map((c) => (
                   <TouchableOpacity
                     key={c}
                     style={[
                       styles.colorOption,
                       { backgroundColor: c },
                       color === c && styles.selectedColor
                     ]}
                     onPress={() => setColor(c)}
                   />
                 ))}
                 <TextInput
                   style={styles.colorInput}
                   value={color}
                   onChangeText={setColor}
                   placeholder="#FF6B6B"
                 />
               </View>

               <View style={styles.modalButtons}>
                 <TouchableOpacity
                   style={[styles.modalButton, styles.cancelButton]}
                   onPress={() => setModalVisible(false)}
                 >
                   <Text style={styles.modalButtonText}>Cancel</Text>
                 </TouchableOpacity>

                 <TouchableOpacity
                   style={[styles.modalButton, styles.saveButton]}
                   onPress={handleSaveCategory}
                 >
                   <Text style={styles.modalButtonText}>Save</Text>
                 </TouchableOpacity>
               </View>
             </View>
           </View>
         </Modal>
       </View>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       backgroundColor: '#f5f5f5',
     },
     listContent: {
       padding: 16,
     },
     categoryItem: {
       flexDirection: 'row',
       alignItems: 'center',
       backgroundColor: '#fff',
       padding: 16,
       borderRadius: 8,
       marginBottom: 8,
       elevation: 2,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 1 },
       shadowOpacity: 0.22,
       shadowRadius: 2.22,
     },
     categoryColor: {
       width: 24,
       height: 24,
       borderRadius: 12,
       marginRight: 12,
     },
     categoryName: {
       flex: 1,
       fontSize: 16,
       fontWeight: '500',
     },
     categoryActions: {
       flexDirection: 'row',
     },
     editButton: {
       backgroundColor: '#2196F3',
       paddingHorizontal: 12,
       paddingVertical: 6,
       borderRadius: 4,
       marginLeft: 8,
     },
     editButtonText: {
       color: '#fff',
       fontSize: 14,
     },
     deleteButton: {
       backgroundColor: '#F44336',
       paddingHorizontal: 12,
       paddingVertical: 6,
       borderRadius: 4,
       marginLeft: 8,
     },
     deleteButtonText: {
       color: '#fff',
       fontSize: 14,
     },
     fab: {
       position: 'absolute',
       right: 20,
       bottom: 20,
       width: 56,
       height: 56,
       borderRadius: 28,
       backgroundColor: '#007AFF',
       justifyContent: 'center',
       alignItems: 'center',
       elevation: 8,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 2 },
       shadowOpacity: 0.25,
       shadowRadius: 4,
     },
     fabText: {
       color: '#fff',
       fontSize: 24,
       fontWeight: 'bold',
     },
     modalContainer: {
       flex: 1,
       justifyContent: 'center',
       alignItems: 'center',
       backgroundColor: 'rgba(0, 0, 0, 0.5)',
     },
     modalContent: {
       backgroundColor: '#fff',
       width: '80%',
       maxWidth: 400,
       padding: 20,
       borderRadius: 10,
     },
     modalTitle: {
       fontSize: 20,
       fontWeight: 'bold',
       marginBottom: 20,
       textAlign: 'center',
     },
     label: {
       fontSize: 16,
       fontWeight: 'bold',
       marginBottom: 8,
     },
     input: {
       borderWidth: 1,
       borderColor: '#ddd',
       borderRadius: 8,
       padding: 12,
       fontSize: 16,
       marginBottom: 16,
       backgroundColor: '#f9f9f9',
     },
     colorPickerContainer: {
       marginBottom: 16,
     },
     colorOption: {
       width: 30,
       height: 30,
       borderRadius: 15,
       margin: 4,
       alignSelf: 'flex-start',
     },
     selectedColor: {
       borderWidth: 2,
       borderColor: '#000',
     },
     colorInput: {
       borderWidth: 1,
       borderColor: '#ddd',
       borderRadius: 8,
       padding: 8,
       fontSize: 14,
       marginTop: 8,
       backgroundColor: '#f9f9f9',
     },
     modalButtons: {
       flexDirection: 'row',
       justifyContent: 'space-between',
       marginTop: 16,
     },
     modalButton: {
       flex: 1,
       padding: 12,
       borderRadius: 8,
       alignItems: 'center',
       marginHorizontal: 4,
     },
     cancelButton: {
       backgroundColor: '#e0e0e0',
     },
     saveButton: {
       backgroundColor: '#2196F3',
     },
     modalButtonText: {
       color: '#fff',
       fontWeight: 'bold',
       fontSize: 16,
     },
   });

   export default CategoriesScreen;
   ```
2. Update navigation to include Categories screen
3. Update transaction screens to use the new categories from the database

**Verification:** Can manage custom categories, assign colors, and use them in transactions

---

## Phase 7: Budgets & Goals

**Goal:** Set and track category spending limits

**Task:**
1. Create `src/screens/BudgetsScreen.tsx`:
   ```typescript
   import React, { useState, useEffect } from 'react';
   import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, Modal, TextInput, Picker } from 'react-native';
   import { getAllBudgets, getBudgetByCategoryAndMonth, insertBudget, updateBudget, deleteBudget } from '../services/budgetService';
   import { getAllCategories } from '../services/categoryService';
   import { Budget, Category } from '../types';
   import { formatCurrency } from '../utils/formatters';

   const BudgetsScreen = () => {
     const [budgets, setBudgets] = useState<any[]>([]);
     const [categories, setCategories] = useState<Category[]>([]);
     const [modalVisible, setModalVisible] = useState(false);
     const [editingBudget, setEditingBudget] = useState<any>(null);
     const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
     const [amount, setAmount] = useState('');
     const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
     const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
     const [loading, setLoading] = useState(true);

     useEffect(() => {
       loadData();
     }, [currentMonth, currentYear]);

     const loadData = async () => {
       try {
         const [budgetsResult, categoriesResult] = await Promise.all([
           getAllBudgets(),
           getAllCategories()
         ]);

         setCategories(categoriesResult);

         // Calculate budget with spending info
         const budgetsWithSpending = await Promise.all(
           budgetsResult
             .filter(b => b.month === currentMonth && b.year === currentYear)
             .map(async (budget) => {
               const category = categoriesResult.find(c => c.id === budget.categoryId);
               // Calculate spent amount for this category in current month
               // This would require importing and using transaction service
               // For now, we'll simulate with placeholder values
               const spent = Math.random() * budget.amount; // Placeholder

               return {
                 ...budget,
                 categoryName: category?.name || 'Unknown',
                 spent,
                 remaining: budget.amount - spent,
                 percentage: (spent / budget.amount) * 100
               };
             })
         );

         setBudgets(budgetsWithSpending);
         setLoading(false);
       } catch (error) {
         console.error('Error loading budgets:', error);
         setLoading(false);
       }
     };

     const handleAddBudget = () => {
       setEditingBudget(null);
       setSelectedCategory(categories[0]?.id || null);
       setAmount('');
       setModalVisible(true);
     };

     const handleEditBudget = (budget: any) => {
       setEditingBudget(budget);
       setSelectedCategory(budget.categoryId);
       setAmount(budget.amount.toString());
       setModalVisible(true);
     };

     const handleDeleteBudget = (id: number) => {
       Alert.alert(
         'Delete Budget',
         'Are you sure you want to delete this budget?',
         [
           { text: 'Cancel', style: 'cancel' },
           {
             text: 'Delete',
             style: 'destructive',
             onPress: async () => {
               try {
                 await deleteBudget(id);
                 loadData();
               } catch (error) {
                 console.error('Error deleting budget:', error);
                 Alert.alert('Error', 'Failed to delete budget');
               }
             },
           },
         ]
       );
     };

     const handleSaveBudget = async () => {
       if (!selectedCategory || !amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
         Alert.alert('Error', 'Please select a category and enter a valid amount');
         return;
       }

       try {
         const budgetData = {
           categoryId: selectedCategory,
           amount: parseFloat(amount),
           month: currentMonth,
           year: currentYear
         };

         if (editingBudget) {
           // Update existing budget
           const updatedBudget = {
             ...editingBudget,
             ...budgetData
           };
           await updateBudget(updatedBudget);
         } else {
           // Create new budget
           await insertBudget(budgetData);
         }

         setModalVisible(false);
         loadData();
       } catch (error) {
         console.error('Error saving budget:', error);
         Alert.alert('Error', 'Failed to save budget');
       }
     };

     const renderBudgetItem = ({ item }: { item: any }) => {
       const isOverBudget = item.percentage > 100;
       const progress = Math.min(item.percentage, 100); // Cap at 100% for display

       return (
         <View style={[styles.budgetItem, isOverBudget && styles.overBudgetItem]}>
           <View style={styles.budgetHeader}>
             <Text style={styles.budgetCategory}>{item.categoryName}</Text>
             <View style={styles.budgetActions}>
               <TouchableOpacity
                 style={styles.editButton}
                 onPress={() => handleEditBudget(item)}
               >
                 <Text style={styles.editButtonText}>Edit</Text>
               </TouchableOpacity>
               <TouchableOpacity
                 style={styles.deleteButton}
                 onPress={() => handleDeleteBudget(item.id!)}
               >
                 <Text style={styles.deleteButtonText}>Delete</Text>
               </TouchableOpacity>
             </View>
           </View>

           <View style={styles.budgetDetails}>
             <Text style={styles.budgetAmount}>Budget: {formatCurrency(item.amount)}</Text>
             <Text style={styles.spentAmount}>Spent: {formatCurrency(item.spent)}</Text>
             <Text style={styles.remainingAmount}>Remaining: {formatCurrency(item.remaining)}</Text>
           </View>

           <View style={styles.progressBarContainer}>
             <View style={styles.progressBarBackground}>
               <View
                 style={[
                   styles.progressBarFill,
                   {
                     width: `${progress}%`,
                     backgroundColor: isOverBudget ? '#F44336' : '#4CAF50'
                   }
                 ]}
               />
             </View>
             <Text style={styles.progressText}>{Math.round(item.percentage)}%</Text>
           </View>

           {isOverBudget && (
             <Text style={styles.overBudgetWarning}>Over budget!</Text>
           )}
         </View>
       );
     };

     if (loading) {
       return (
         <View style={styles.container}>
           <Text>Loading budgets...</Text>
         </View>
       );
     }

     return (
       <View style={styles.container}>
         <View style={styles.controlsContainer}>
           <Text style={styles.controlLabel}>Month:</Text>
           <Picker
             selectedValue={currentMonth}
             style={styles.picker}
             onValueChange={(value) => setCurrentMonth(value)}
           >
             {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
               <Picker.Item key={month} label={`${month}`} value={month} />
             ))}
           </Picker>

           <Text style={styles.controlLabel}>Year:</Text>
           <Picker
             selectedValue={currentYear}
             style={styles.picker}
             onValueChange={(value) => setCurrentYear(value)}
           >
             {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
               <Picker.Item key={year} label={`${year}`} value={year} />
             ))}
           </Picker>
         </View>

         <FlatList
           data={budgets}
           keyExtractor={(item) => item.id!.toString()}
           renderItem={renderBudgetItem}
           contentContainerStyle={styles.listContent}
         />

         <TouchableOpacity style={styles.fab} onPress={handleAddBudget}>
           <Text style={styles.fabText}>+</Text>
         </TouchableOpacity>

         {/* Modal for adding/editing budgets */}
         <Modal
           animationType="slide"
           transparent={true}
           visible={modalVisible}
           onRequestClose={() => setModalVisible(false)}
         >
           <View style={styles.modalContainer}>
             <View style={styles.modalContent}>
               <Text style={styles.modalTitle}>
                 {editingBudget ? 'Edit Budget' : 'Set Budget'}
               </Text>

               <Text style={styles.label}>Category</Text>
               <Picker
                 selectedValue={selectedCategory}
                 style={styles.picker}
                 onValueChange={(value) => setSelectedCategory(value)}
               >
                 {categories.map(category => (
                   <Picker.Item key={category.id} label={category.name} value={category.id} />
                 ))}
               </Picker>

               <Text style={styles.label}>Amount</Text>
               <TextInput
                 style={styles.input}
                 value={amount}
                 onChangeText={setAmount}
                 placeholder="Enter budget amount"
                 keyboardType="numeric"
               />

               <View style={styles.modalButtons}>
                 <TouchableOpacity
                   style={[styles.modalButton, styles.cancelButton]}
                   onPress={() => setModalVisible(false)}
                 >
                   <Text style={styles.modalButtonText}>Cancel</Text>
                 </TouchableOpacity>

                 <TouchableOpacity
                   style={[styles.modalButton, styles.saveButton]}
                   onPress={handleSaveBudget}
                 >
                   <Text style={styles.modalButtonText}>Save</Text>
                 </TouchableOpacity>
               </View>
             </View>
           </View>
         </Modal>
       </View>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       backgroundColor: '#f5f5f5',
     },
     controlsContainer: {
       flexDirection: 'row',
       alignItems: 'center',
       padding: 16,
       backgroundColor: '#fff',
       borderBottomWidth: 1,
       borderBottomColor: '#eee',
     },
     controlLabel: {
       fontSize: 16,
       marginHorizontal: 8,
     },
     picker: {
       flex: 1,
       height: 50,
     },
     listContent: {
       padding: 16,
     },
     budgetItem: {
       backgroundColor: '#fff',
       padding: 16,
       borderRadius: 8,
       marginBottom: 12,
       elevation: 2,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 1 },
       shadowOpacity: 0.22,
       shadowRadius: 2.22,
     },
     overBudgetItem: {
       borderLeftWidth: 4,
       borderLeftColor: '#F44336',
     },
     budgetHeader: {
       flexDirection: 'row',
       justifyContent: 'space-between',
       alignItems: 'center',
       marginBottom: 12,
     },
     budgetCategory: {
       fontSize: 18,
       fontWeight: 'bold',
     },
     budgetActions: {
       flexDirection: 'row',
     },
     editButton: {
       backgroundColor: '#2196F3',
       paddingHorizontal: 12,
       paddingVertical: 6,
       borderRadius: 4,
       marginLeft: 8,
     },
     editButtonText: {
       color: '#fff',
       fontSize: 14,
     },
     deleteButton: {
       backgroundColor: '#F44336',
       paddingHorizontal: 12,
       paddingVertical: 6,
       borderRadius: 4,
       marginLeft: 8,
     },
     deleteButtonText: {
       color: '#fff',
       fontSize: 14,
     },
     budgetDetails: {
       marginBottom: 12,
     },
     budgetAmount: {
       fontSize: 16,
       fontWeight: '500',
       color: '#333',
     },
     spentAmount: {
       fontSize: 16,
       color: '#666',
     },
     remainingAmount: {
       fontSize: 16,
       fontWeight: 'bold',
     },
     progressBarContainer: {
       flexDirection: 'row',
       alignItems: 'center',
       marginBottom: 8,
     },
     progressBarBackground: {
       flex: 1,
       height: 10,
       backgroundColor: '#e0e0e0',
       borderRadius: 5,
       overflow: 'hidden',
     },
     progressBarFill: {
       height: '100%',
       borderRadius: 5,
     },
     progressText: {
       marginLeft: 10,
       fontWeight: 'bold',
       minWidth: 40,
     },
     overBudgetWarning: {
       color: '#F44336',
       fontWeight: 'bold',
       textAlign: 'center',
     },
     fab: {
       position: 'absolute',
       right: 20,
       bottom: 20,
       width: 56,
       height: 56,
       borderRadius: 28,
       backgroundColor: '#007AFF',
       justifyContent: 'center',
       alignItems: 'center',
       elevation: 8,
       shadowColor: '#000',
       shadowOffset: { width: 0, height: 2 },
       shadowOpacity: 0.25,
       shadowRadius: 4,
     },
     fabText: {
       color: '#fff',
       fontSize: 24,
       fontWeight: 'bold',
     },
     modalContainer: {
       flex: 1,
       justifyContent: 'center',
       alignItems: 'center',
       backgroundColor: 'rgba(0, 0, 0, 0.5)',
     },
     modalContent: {
       backgroundColor: '#fff',
       width: '80%',
       maxWidth: 400,
       padding: 20,
       borderRadius: 10,
     },
     modalTitle: {
       fontSize: 20,
       fontWeight: 'bold',
       marginBottom: 20,
       textAlign: 'center',
     },
     label: {
       fontSize: 16,
       fontWeight: 'bold',
       marginBottom: 8,
     },
     input: {
       borderWidth: 1,
       borderColor: '#ddd',
       borderRadius: 8,
       padding: 12,
       fontSize: 16,
       marginBottom: 16,
       backgroundColor: '#f9f9f9',
     },
     modalButtons: {
       flexDirection: 'row',
       justifyContent: 'space-between',
       marginTop: 16,
     },
     modalButton: {
       flex: 1,
       padding: 12,
       borderRadius: 8,
       alignItems: 'center',
       marginHorizontal: 4,
     },
     cancelButton: {
       backgroundColor: '#e0e0e0',
     },
     saveButton: {
       backgroundColor: '#2196F3',
     },
     modalButtonText: {
       color: '#fff',
       fontWeight: 'bold',
       fontSize: 16,
     },
   });

   export default BudgetsScreen;
   ```
2. Update navigation to include Budgets screen
3. Update Home screen to show budget alerts

**Verification:** Can set monthly budgets per category, track progress, see over-budget warnings

---

## Phase 8: Data Management

**Goal:** Export, backup, and restore user data

**Task:**
1. Create `src/services/dataExportService.ts`:
   ```typescript
   import * as FileSystem from 'expo-file-system';
   import * as Sharing from 'expo-sharing';
   import { getAllTransactions, getAllCategories, getAllBudgets } from './index';
   import { Transaction, Category, Budget } from '../types';

   interface ExportData {
     transactions: Transaction[];
     categories: Category[];
     budgets: Budget[];
     exportDate: number;
   }

   export const exportDataToJSON = async (): Promise<string | null> => {
     try {
       const [transactions, categories, budgets] = await Promise.all([
         getAllTransactions(),
         getAllCategories(),
         getAllBudgets()
       ]);

       const exportData: ExportData = {
         transactions,
         categories,
         budgets,
         exportDate: Date.now()
       };

       const jsonString = JSON.stringify(exportData, null, 2);
       const fileUri = `${FileSystem.documentDirectory}flow_export_${Date.now()}.json`;

       await FileSystem.writeAsStringAsync(fileUri, jsonString);

       return fileUri;
     } catch (error) {
       console.error('Error exporting data:', error);
       return null;
     }
   };

   export const shareExportedData = async (): Promise<boolean> => {
     try {
       const fileUri = await exportDataToJSON();
       if (!fileUri) {
         return false;
       }

       if (await Sharing.isAvailableAsync()) {
         await Sharing.shareAsync(fileUri);
         return true;
       } else {
         console.log('Sharing is not available on this device');
         return false;
       }
     } catch (error) {
       console.error('Error sharing exported data:', error);
       return false;
     }
   };

   export const exportTransactionsToCSV = async (): Promise<string | null> => {
     try {
       const transactions = await getAllTransactions();

       // CSV header
       let csvContent = 'ID,Timestamp,Amount,Type,Category,Note\n';

       // Add each transaction as a row
       transactions.forEach(t => {
         const row = [
           t.id,
           new Date(t.timestamp).toISOString(),
           t.amount,
           t.type,
           t.category,
           `"${t.note.replace(/"/g, '""')}"` // Escape quotes in notes
         ].join(',');
         csvContent += row + '\n';
       });

       const fileUri = `${FileSystem.documentDirectory}transactions_export_${Date.now()}.csv`;
       await FileSystem.writeAsStringAsync(fileUri, csvContent);

       return fileUri;
     } catch (error) {
       console.error('Error exporting transactions to CSV:', error);
       return null;
     }
   };
   ```
2. Create `src/services/dataImportService.ts`:
   ```typescript
   import * as DocumentPicker from 'expo-document-picker';
   import { insertTransaction, insertCategory, insertBudget } from './index';
   import { Transaction, Category, Budget } from '../types';

   interface ImportResult {
     successCount: number;
     errorCount: number;
     errors: string[];
   }

   export const importDataFromJSON = async (): Promise<ImportResult> => {
     try {
       const result = await DocumentPicker.getDocumentAsync({
         type: 'application/json',
       });

       if (result.canceled || !result.assets || result.assets.length === 0) {
         return { successCount: 0, errorCount: 0, errors: [] };
       }

       const uri = result.assets[0].uri;
       const jsonString = await (await fetch(uri)).text();
       const importData = JSON.parse(jsonString);

       let successCount = 0;
       let errorCount = 0;
       const errors: string[] = [];

       // Import transactions
       if (importData.transactions && Array.isArray(importData.transactions)) {
         for (const transaction of importData.transactions) {
           try {
             await insertTransaction(transaction);
             successCount++;
           } catch (err) {
             errorCount++;
             errors.push(`Transaction ${transaction.id}: ${(err as Error).message}`);
           }
         }
       }

       // Import categories
       if (importData.categories && Array.isArray(importData.categories)) {
         for (const category of importData.categories) {
           try {
             await insertCategory(category);
             successCount++;
           } catch (err) {
             errorCount++;
             errors.push(`Category ${category.id}: ${(err as Error).message}`);
           }
         }
       }

       // Import budgets
       if (importData.budgets && Array.isArray(importData.budgets)) {
         for (const budget of importData.budgets) {
           try {
             await insertBudget(budget);
             successCount++;
           } catch (err) {
             errorCount++;
             errors.push(`Budget ${budget.id}: ${(err as Error).message}`);
           }
         }
       }

       return { successCount, errorCount, errors };
     } catch (error) {
       console.error('Error importing data:', error);
       return {
         successCount: 0,
         errorCount: 1,
         errors: [`Import failed: ${(error as Error).message}`]
       };
     }
   };
   ```
3. Create `src/screens/SettingsScreen.tsx`:
   ```typescript
   import React, { useState } from 'react';
   import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
   import { shareExportedData, exportTransactionsToCSV } from '../services/dataExportService';
   import { importDataFromJSON } from '../services/dataImportService';
   import { initDatabase } from '../services/database';

   const SettingsScreen = () => {
   const [isExporting, setIsExporting] = useState(false);
   const [isImporting, setIsImporting] = useState(false);

   const handleExportData = async () => {
     setIsExporting(true);
     try {
       const success = await shareExportedData();
       if (success) {
         Alert.alert('Success', 'Data exported and shared successfully!');
       } else {
         Alert.alert('Error', 'Could not share the exported data.');
       }
     } catch (error) {
       console.error('Export error:', error);
       Alert.alert('Error', 'Failed to export data.');
     } finally {
       setIsExporting(false);
     }
   };

   const handleExportCSV = async () => {
     setIsExporting(true);
     try {
       const fileUri = await exportTransactionsToCSV();
       if (fileUri) {
         // Share the CSV file
         // Implementation depends on your sharing library
         Alert.alert('Success', 'CSV exported successfully!');
       } else {
         Alert.alert('Error', 'Failed to export CSV.');
       }
     } catch (error) {
       console.error('CSV export error:', error);
       Alert.alert('Error', 'Failed to export CSV.');
     } finally {
       setIsExporting(false);
     }
   };

   const handleImportData = async () => {
     setIsImporting(true);
     try {
       const result = await importDataFromJSON();
       Alert.alert(
         'Import Complete',
         `Successfully imported: ${result.successCount} items, ${result.errorCount} errors occurred.`,
         [{ text: 'OK' }]
       );
     } catch (error) {
       console.error('Import error:', error);
       Alert.alert('Error', 'Failed to import data.');
     } finally {
       setIsImporting(false);
     }
   };

   const handleClearData = () => {
     Alert.alert(
       'Clear All Data',
       'Are you sure you want to delete ALL your data? This action cannot be undone.',
       [
         { text: 'Cancel', style: 'cancel' },
         {
           text: 'Clear Data',
           style: 'destructive',
           onPress: async () => {
             // Implementation for clearing all data
             // This would involve dropping and recreating tables
             Alert.alert('Not Implemented', 'Data clearing functionality coming soon.');
           },
         },
       ]
     );
   };

   const handleResetApp = () => {
     Alert.alert(
       'Reset App',
       'This will reset the app to its initial state. Are you sure?',
       [
         { text: 'Cancel', style: 'cancel' },
         {
           text: 'Reset',
           style: 'destructive',
           onPress: async () => {
             try {
               // Reinitialize the database
               await initDatabase();
               Alert.alert('Success', 'App has been reset to initial state.');
             } catch (error) {
               console.error('Reset error:', error);
               Alert.alert('Error', 'Failed to reset app.');
             }
           },
         },
       ]
     );
   };

   return (
     <ScrollView style={styles.container}>
       <View style={styles.section}>
         <Text style={styles.sectionTitle}>Data Management</Text>

         <TouchableOpacity
           style={[styles.optionButton, isExporting && styles.disabledButton]}
           onPress={handleExportData}
           disabled={isExporting}
         >
           <Text style={styles.optionText}>Export All Data (JSON)</Text>
         </TouchableOpacity>

         <TouchableOpacity
           style={[styles.optionButton, isExporting && styles.disabledButton]}
           onPress={handleExportCSV}
           disabled={isExporting}
         >
           <Text style={styles.optionText}>Export Transactions (CSV)</Text>
         </TouchableOpacity>

         <TouchableOpacity
           style={[styles.optionButton, isImporting && styles.disabledButton]}
           onPress={handleImportData}
           disabled={isImporting}
         >
           <Text style={styles.optionText}>Import Data (JSON)</Text>
         </TouchableOpacity>

         <TouchableOpacity
           style={styles.optionButton}
           onPress={handleClearData}
         >
           <Text style={[styles.optionText, styles.dangerText]}>Clear All Data</Text>
         </TouchableOpacity>
       </View>

       <View style={styles.section}>
         <Text style={styles.sectionTitle}>App Settings</Text>

         <TouchableOpacity
           style={styles.optionButton}
           onPress={() => Alert.alert('Coming Soon', 'Currency selection coming soon.')}
         >
           <Text style={styles.optionText}>Currency</Text>
         </TouchableOpacity>

         <TouchableOpacity
           style={styles.optionButton}
           onPress={() => Alert.alert('Coming Soon', 'Date format selection coming soon.')}
         >
           <Text style={styles.optionText}>Date Format</Text>
         </TouchableOpacity>

         <TouchableOpacity
           style={styles.optionButton}
           onPress={handleResetApp}
         >
           <Text style={[styles.optionText, styles.dangerText]}>Reset App</Text>
         </TouchableOpacity>
       </View>

       <View style={styles.section}>
         <Text style={styles.sectionTitle}>About</Text>
         <Text style={styles.aboutText}>Flow Expense Tracker v1.0</Text>
         <Text style={styles.aboutText}>Track your expenses with ease</Text>
       </View>
     </ScrollView>
   );
};

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       backgroundColor: '#f5f5f5',
     },
     section: {
       backgroundColor: '#fff',
       margin: 16,
       borderRadius: 8,
       padding: 16,
     },
     sectionTitle: {
       fontSize: 18,
       fontWeight: 'bold',
       marginBottom: 16,
       color: '#333',
     },
     optionButton: {
       paddingVertical: 12,
       paddingHorizontal: 8,
       borderBottomWidth: 1,
       borderBottomColor: '#eee',
     },
     disabledButton: {
       opacity: 0.6,
     },
     optionText: {
       fontSize: 16,
       color: '#2196F3',
     },
     dangerText: {
       color: '#F44336',
     },
     aboutText: {
       fontSize: 14,
       color: '#666',
       marginBottom: 8,
     },
   });

   export default SettingsScreen;
   ```
4. Update navigation to include Settings screen

**Verification:** Can export to JSON/CSV, import JSON, reset app, clear data

---

## Phase 9: Polish & UX

**Goal:** Production-ready, polished experience

**Task:**
1. Add loading states and empty states:
   ```typescript
   // Create src/components/LoadingComponent.tsx
   import React from 'react';
   import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

   interface LoadingProps {
     message?: string;
   }

   const LoadingComponent = ({ message = 'Loading...' }: LoadingProps) => {
     return (
       <View style={styles.container}>
         <ActivityIndicator size="large" color="#2196F3" />
         <Text style={styles.message}>{message}</Text>
       </View>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       justifyContent: 'center',
       alignItems: 'center',
     },
     message: {
       marginTop: 16,
       fontSize: 16,
       color: '#666',
     },
   });

   export default LoadingComponent;
   ```
2. Add error handling component:
   ```typescript
   // Create src/components/ErrorComponent.tsx
   import React from 'react';
   import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

   interface ErrorProps {
     message: string;
     onRetry?: () => void;
   }

   const ErrorComponent = ({ message, onRetry }: ErrorProps) => {
     return (
       <View style={styles.container}>
         <Text style={styles.errorText}>{message}</Text>
         {onRetry && (
           <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
             <Text style={styles.retryButtonText}>Retry</Text>
           </TouchableOpacity>
         )}
       </View>
     );
   };

   const styles = StyleSheet.create({
     container: {
       flex: 1,
       justifyContent: 'center',
       alignItems: 'center',
       padding: 20,
     },
     errorText: {
       fontSize: 16,
       color: '#F44336',
       textAlign: 'center',
       marginBottom: 16,
     },
     retryButton: {
       backgroundColor: '#2196F3',
       paddingHorizontal: 20,
       paddingVertical: 10,
       borderRadius: 8,
     },
     retryButtonText: {
       color: '#fff',
       fontWeight: 'bold',
     },
   });

   export default ErrorComponent;
   ```
3. Add pull-to-refresh to all list screens
4. Improve dark mode support by adding a theme context:
   ```typescript
   // Create src/context/ThemeContext.tsx
   import React, { createContext, useContext, useState, ReactNode } from 'react';

   interface ThemeContextType {
     isDarkMode: boolean;
     toggleTheme: () => void;
   }

   const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

   export const useTheme = () => {
     const context = useContext(ThemeContext);
     if (context === undefined) {
       throw new Error('useTheme must be used within a ThemeProvider');
     }
     return context;
   };

   interface ThemeProviderProps {
     children: ReactNode;
   }

   export const ThemeProvider = ({ children }: ThemeProviderProps) => {
     const [isDarkMode, setIsDarkMode] = useState(false);

     const toggleTheme = () => {
       setIsDarkMode(prev => !prev);
     };

     const theme = {
       isDarkMode,
       toggleTheme,
     };

     return (
       <ThemeContext.Provider value={theme}>
         {children}
       </ThemeContext.Provider>
     );
   };
   ```
5. Add accessibility improvements to all components
6. Add animations using react-native-reanimated if needed
7. Create onboarding flow for first-time users

**Verification:** App is polished, handles edge cases, feels production-ready

---

## Tips for AI Agents

1. **Context Management:** After each phase, verify that the files are created in the correct directories
2. **Error Handling:** If a phase fails, identify the specific error and address it before proceeding
3. **Testing:** Test the functionality on both iOS and Android simulators/devices before proceeding
4. **Refactoring:** Between phases, you may need to refactor previous code. Make sure to maintain consistency
5. **Dependencies:** Always check that dependencies are properly installed and linked
6. **Database Operations:** Test all database operations to ensure they work correctly
7. **UI Consistency:** Maintain consistent styling and user experience across all screens
8. **Performance:** Monitor app performance, especially when dealing with large datasets

---

## Priority Order

The phases are designed to be implemented in order. Each phase builds upon the previous ones.

**MVP (Minimum Viable Product):** Phases 1-4
**Core Features:** Phases 5-6
**Advanced Features:** Phases 7-8
**Polish:** Phase 9

---

## Current Implementation Status

- ⬜ Phase 0: Initial Chat MVP (needs to be migrated to Expo)
- ⬜ Phase 1: Project Setup & Navigation Infrastructure
- ⬜ Phase 2: SQLite Database Integration
- ⬜ Phase 3: Transaction List Screen
- ⬜ Phase 4: Home Dashboard
- ⬜ Phase 5: Analytics & Insights
- ⬜ Phase 6: Categories Management
- ⬜ Phase 7: Budgets & Goals
- ⬜ Phase 8: Data Management
- ⬜ Phase 9: Polish & UX

---

## Next Steps

Start with **Phase 1: Project Setup & Navigation Infrastructure** to initialize the Expo project and set up navigation. This is the foundation for all subsequent features.

Copy the entire Phase 1 task block as a prompt to the AI agent to begin implementation.
