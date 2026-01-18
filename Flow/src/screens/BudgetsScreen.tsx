import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, Modal, TextInput, ScrollView } from 'react-native';
import { Budget, Category, Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import Toast from '../components/Toast';
import useBudgets from '../hooks/useBudgets';
import useCategories from '../hooks/useCategories';
import useTransactions from '../hooks/useTransactions';

const BudgetsScreen = () => {
  const { formatCurrency } = useCurrency();
  const [budgets, setBudgets] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [monthYearModalVisible, setMonthYearModalVisible] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [amount, setAmount] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [toast, setToast] = useState({ message: '', type: 'info' as 'success' | 'error' | 'info' | 'warning', visible: false });

  const { budgets: allBudgets, loading: budgetsLoading, error: budgetsError, loadBudgets, addBudget, updateBudgetById, removeBudget } = useBudgets();
  const { categories, loading: categoriesLoading, error: categoriesError, loadCategories } = useCategories();
  const { transactions, loading: transactionsLoading, error: transactionsError, loadTransactions } = useTransactions();

  const loading = budgetsLoading || categoriesLoading || transactionsLoading;
  const error = budgetsError || categoriesError || transactionsError;

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    loadData();
  }, [currentMonth, currentYear]);

  const loadData = async () => {
    try {
      // Load all data
      await Promise.all([loadBudgets(), loadCategories(), loadTransactions()]);

      // Calculate budget with spending info
      const budgetsWithSpending = allBudgets
        .filter(b => b.month === currentMonth && b.year === currentYear)
        .map(budget => {
          const category = categories.find(c => c.id === budget.categoryId);

          // Calculate actual spending for this category in the current month/year
          const spent = transactions
            .filter(t =>
              t.category === category?.name &&
              t.type === 'expense' &&
              new Date(t.timestamp).getMonth() + 1 === currentMonth &&
              new Date(t.timestamp).getFullYear() === currentYear
            )
            .reduce((sum, t) => sum + t.amount, 0);

          const remaining = budget.amount - spent;
          const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

          return {
            ...budget,
            categoryName: category?.name || 'Unknown',
            spent,
            remaining,
            percentage
          };
        });

      setBudgets(budgetsWithSpending);
    } catch (error) {
      console.error('Error loading budgets:', error);
      showToast('Failed to load budgets', 'error');
    }
  };

  // Refresh data when transactions change
  useEffect(() => {
    if (categories.length > 0 && transactions.length > 0) {
      calculateSpending();
    }
  }, [transactions, categories, currentMonth, currentYear]);

  const calculateSpending = () => {
    const budgetsWithSpending = budgets.map(budget => {
      const category = categories.find(c => c.id === budget.categoryId);

      // Calculate actual spending for this category in the current month/year
      const spent = transactions
        .filter(t =>
          t.category === category?.name &&
          t.type === 'expense' &&
          new Date(t.timestamp).getMonth() + 1 === currentMonth &&
          new Date(t.timestamp).getFullYear() === currentYear
        )
        .reduce((sum, t) => sum + t.amount, 0);

      const remaining = budget.amount - spent;
      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

      return {
        ...budget,
        categoryName: category?.name || 'Unknown',
        spent,
        remaining,
        percentage
      };
    });

    setBudgets(budgetsWithSpending);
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
              await removeBudget(id);
              showToast('Budget deleted successfully', 'success');
              loadData(); // Reload data
            } catch (error: any) {
              console.error('Error deleting budget:', error);
              showToast(error.message || 'Failed to delete budget', 'error');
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
          ...budgetData,
          id: editingBudget.id
        };
        await updateBudgetById(updatedBudget);
        showToast('Budget updated successfully', 'success');
      } else {
        // Create new budget
        await addBudget(budgetData);
        showToast('Budget added successfully', 'success');
      }

      setModalVisible(false);
      loadData();
    } catch (error: any) {
      console.error('Error saving budget:', error);
      showToast(error.message || 'Failed to save budget', 'error');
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
        <Text style={styles.loadingText}>Loading budgets...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.controlsContainer}>
        <View style={styles.pickerContainer}>
          <Text style={styles.controlLabel}>Month:</Text>
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => setMonthYearModalVisible(true)}
          >
            <Text style={styles.pickerButtonText}>
              {new Date(0, currentMonth - 1).toLocaleString('default', { month: 'long' })}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.controlLabel}>Year:</Text>
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => setMonthYearModalVisible(true)}
          >
            <Text style={styles.pickerButtonText}>{currentYear}</Text>
          </TouchableOpacity>
        </View>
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
            <View style={styles.pickerContainer}>
              {categories.map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.pickerOption,
                    selectedCategory === category.id && styles.selectedPickerOption
                  ]}
                  onPress={() => setSelectedCategory(category.id!)}
                >
                  <Text style={[
                    styles.pickerOptionText,
                    selectedCategory === category.id && styles.selectedPickerOptionText
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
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

      {/* Modal for selecting month and year */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={monthYearModalVisible}
        onRequestClose={() => setMonthYearModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Month & Year</Text>

            <Text style={styles.label}>Month</Text>
            <ScrollView style={styles.monthYearPickerContainer}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                <TouchableOpacity
                  key={month}
                  style={[
                    styles.monthYearOption,
                    currentMonth === month && styles.selectedMonthYearOption
                  ]}
                  onPress={() => setCurrentMonth(month)}
                >
                  <Text style={[
                    styles.monthYearOptionText,
                    currentMonth === month && styles.selectedMonthYearOptionText
                  ]}>
                    {new Date(0, month - 1).toLocaleString('default', { month: 'long' })}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Year</Text>
            <ScrollView style={styles.monthYearPickerContainer}>
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                <TouchableOpacity
                  key={year}
                  style={[
                    styles.monthYearOption,
                    currentYear === year && styles.selectedMonthYearOption
                  ]}
                  onPress={() => setCurrentYear(year)}
                >
                  <Text style={[
                    styles.monthYearOptionText,
                    currentYear === year && styles.selectedMonthYearOptionText
                  ]}>
                    {year}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={() => {
                setMonthYearModalVisible(false);
                loadData(); // Reload data with new month/year
              }}
            >
              <Text style={styles.saveButtonText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Toast
        message={toast.message}
        isVisible={toast.visible}
        type={toast.type}
        onDismiss={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    textAlign: 'center',
    paddingTop: 50,
    fontSize: 16,
    color: '#6c757d',
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  controlLabel: {
    fontSize: 16,
    marginHorizontal: 8,
    color: '#495057',
    fontWeight: '500',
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
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  overBudgetItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  budgetCategory: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212529',
  },
  budgetActions: {
    flexDirection: 'row',
  },
  editButton: {
    backgroundColor: '#0d6efd',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  budgetDetails: {
    marginBottom: 16,
  },
  budgetAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  spentAmount: {
    fontSize: 16,
    color: '#6c757d',
    marginTop: 4,
  },
  remainingAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    marginTop: 4,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBarBackground: {
    flex: 1,
    height: 12,
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressText: {
    marginLeft: 12,
    fontWeight: '600',
    minWidth: 40,
    color: '#212529',
  },
  overBudgetWarning: {
    color: '#dc3545',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0d6efd',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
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
    width: '85%',
    maxWidth: 400,
    padding: 24,
    borderRadius: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 24,
    textAlign: 'center',
    color: '#212529',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#495057',
  },
  input: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#e9ecef',
  },
  saveButton: {
    backgroundColor: '#0d6efd',
  },
  modalButtonText: {
    color: '#212529',
    fontWeight: '600',
    fontSize: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  pickerOption: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  selectedPickerOption: {
    backgroundColor: '#3b82f6',
  },
  pickerOptionText: {
    fontSize: 14,
    color: '#475569',
  },
  selectedPickerOptionText: {
    color: '#fff',
  },
  monthYearPickerContainer: {
    maxHeight: 150,
    marginBottom: 16,
  },
  monthYearOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  selectedMonthYearOption: {
    backgroundColor: '#dbeafe',
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  monthYearOptionText: {
    fontSize: 16,
    color: '#1e293b',
  },
  selectedMonthYearOptionText: {
    color: '#1d4ed8',
    fontWeight: '600',
  },
  pickerWrapper: {
    flex: 1,
    marginLeft: 8,
  },
  pickerButton: {
    backgroundColor: '#f1f5f9',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#475569',
    fontWeight: '500',
  },
});

export default BudgetsScreen;