import * as DocumentPicker from 'expo-document-picker';
import { insertTransaction } from './transactionService';
import { insertCategory } from './categoryService';
import { insertBudget } from './budgetService';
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

    // Handle both old and new export formats
    const transactions = importData.transactions || importData.data?.transactions || [];
    const categories = importData.categories || importData.data?.categories || [];
    const budgets = importData.budgets || importData.data?.budgets || [];

    // Import transactions
    for (const transaction of transactions) {
      try {
        await insertTransaction(transaction);
        successCount++;
      } catch (err) {
        errorCount++;
        errors.push(`Transaction ${transaction.id}: ${(err as Error).message}`);
      }
    }

    // Import categories
    for (const category of categories) {
      try {
        await insertCategory(category);
        successCount++;
      } catch (err) {
        errorCount++;
        errors.push(`Category ${category.id}: ${(err as Error).message}`);
      }
    }

    // Import budgets
    for (const budget of budgets) {
      try {
        await insertBudget(budget);
        successCount++;
      } catch (err) {
        errorCount++;
        errors.push(`Budget ${budget.id}: ${(err as Error).message}`);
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

// Function to restore from backup
export const restoreFromBackup = async (backupUri: string): Promise<ImportResult> => {
  try {
    const jsonString = await (await fetch(backupUri)).text();
    const backupData = JSON.parse(jsonString);

    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    // Clear existing data first (optional - you might want to skip this depending on requirements)
    // For now, we'll just add to existing data

    // Import transactions
    for (const transaction of backupData.transactions || []) {
      try {
        await insertTransaction(transaction);
        successCount++;
      } catch (err) {
        errorCount++;
        errors.push(`Transaction ${transaction.id}: ${(err as Error).message}`);
      }
    }

    // Import categories
    for (const category of backupData.categories || []) {
      try {
        await insertCategory(category);
        successCount++;
      } catch (err) {
        errorCount++;
        errors.push(`Category ${category.id}: ${(err as Error).message}`);
      }
    }

    // Import budgets
    for (const budget of backupData.budgets || []) {
      try {
        await insertBudget(budget);
        successCount++;
      } catch (err) {
        errorCount++;
        errors.push(`Budget ${budget.id}: ${(err as Error).message}`);
      }
    }

    return { successCount, errorCount, errors };
  } catch (error) {
    console.error('Error restoring from backup:', error);
    return {
      successCount: 0,
      errorCount: 1,
      errors: [`Restore failed: ${(error as Error).message}`]
    };
  }
};