import { useState } from 'react';
import { shareExportedData, exportTransactionsToCSV, createBackup } from '../services/dataExportService';
import { importDataFromJSON } from '../services/dataImportService';

interface ImportResult {
  successCount: number;
  errorCount: number;
  errors: string[];
}

const useDataManagement = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportData = async (): Promise<boolean> => {
    setIsExporting(true);
    setError(null);
    
    try {
      const success = await shareExportedData();
      return success;
    } catch (err: any) {
      setError(err.message || 'Failed to export data');
      console.error('Export error:', err);
      return false;
    } finally {
      setIsExporting(false);
    }
  };

  const exportToCSV = async (): Promise<boolean> => {
    setIsExporting(true);
    setError(null);
    
    try {
      const fileUri = await exportTransactionsToCSV();
      return !!fileUri;
    } catch (err: any) {
      setError(err.message || 'Failed to export CSV');
      console.error('CSV export error:', err);
      return false;
    } finally {
      setIsExporting(false);
    }
  };

  const createBackupData = async (): Promise<boolean> => {
    setIsExporting(true);
    setError(null);
    
    try {
      const fileUri = await createBackup();
      return !!fileUri;
    } catch (err: any) {
      setError(err.message || 'Failed to create backup');
      console.error('Backup creation error:', err);
      return false;
    } finally {
      setIsExporting(false);
    }
  };

  const importData = async (): Promise<ImportResult | null> => {
    setIsImporting(true);
    setError(null);
    
    try {
      const result = await importDataFromJSON();
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to import data');
      console.error('Import error:', err);
      return null;
    } finally {
      setIsImporting(false);
    }
  };

  return {
    isExporting,
    isImporting,
    error,
    exportData,
    exportToCSV,
    createBackupData,
    importData,
    setError
  };
};

export default useDataManagement;