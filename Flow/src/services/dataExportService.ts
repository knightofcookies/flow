import * as FileSystemOriginal from 'expo-file-system';

// Define the correct type for FileSystem with documentDirectory
interface FileSystemType {
  documentDirectory?: string;
  [key: string]: any;
}

const FileSystem = FileSystemOriginal as FileSystemType;
import * as Sharing from 'expo-sharing';
import { getAllTransactions } from './transactionService';
import { getAllCategories } from './categoryService';
import { getAllBudgets } from './budgetService';
import { Transaction, Category, Budget } from '../types';

interface ExportData {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  exportDate: number;
  version: string;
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
      exportDate: Date.now(),
      version: '1.0'
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const fileName = `flow_export_${new Date().toISOString().slice(0, 10)}.json`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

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
        t.id || '',
        new Date(t.timestamp).toISOString(),
        t.amount,
        t.type,
        t.category,
        `"${(t.note || '').replace(/"/g, '""')}"` // Escape quotes in notes
      ].join(',');
      csvContent += row + '\n';
    });

    const fileName = `transactions_export_${new Date().toISOString().slice(0, 10)}.csv`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, csvContent);

    return fileUri;
  } catch (error) {
    console.error('Error exporting transactions to CSV:', error);
    return null;
  }
};

// Additional export function for backup
export const createBackup = async (): Promise<string | null> => {
  try {
    const [transactions, categories, budgets] = await Promise.all([
      getAllTransactions(),
      getAllCategories(),
      getAllBudgets()
    ]);

    const backupData = {
      transactions,
      categories,
      budgets,
      backupDate: new Date().toISOString(),
      version: '1.0'
    };

    const jsonString = JSON.stringify(backupData, null, 2);
    const fileName = `flow_backup_${new Date().toISOString().slice(0, 10)}_${Date.now()}.json`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, jsonString);

    return fileUri;
  } catch (error) {
    console.error('Error creating backup:', error);
    return null;
  }
};