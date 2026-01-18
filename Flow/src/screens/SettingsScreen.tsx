import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, Platform } from 'react-native';
import { shareExportedData, exportTransactionsToCSV, createBackup } from '../services/dataExportService';
import { importDataFromJSON } from '../services/dataImportService';
import { initDatabase } from '../services/database';
import { useCurrency, getCurrencyOptions } from '../context/CurrencyContext';
import { DATE_FORMAT_OPTIONS } from '../utils/dateFormats';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = () => {
  const { currency, setCurrency } = useCurrency();
  const [dateFormat, setDateFormat] = useState<string>('dd-mm-yyyy');
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedFormat = await AsyncStorage.getItem('flow_date_format');
      if (savedFormat) {
        setDateFormat(savedFormat);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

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

  const handleCreateBackup = async () => {
    setIsExporting(true);
    try {
      const fileUri = await createBackup();
      if (fileUri) {
        Alert.alert('Success', 'Backup created successfully!');
      } else {
        Alert.alert('Error', 'Failed to create backup.');
      }
    } catch (error) {
      console.error('Backup creation error:', error);
      Alert.alert('Error', 'Failed to create backup.');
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

  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    Alert.alert('Success', `Currency changed to ${newCurrency}`);
  };

  const handleDateFormatChange = async (newFormat: string) => {
    setDateFormat(newFormat);
    // Save to storage
    try {
      await AsyncStorage.setItem('flow_date_format', newFormat);
      Alert.alert('Success', `Date format changed to ${newFormat}`);
    } catch (error) {
      console.error('Error saving date format:', error);
      Alert.alert('Error', 'Failed to save date format preference.');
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
              // Reset settings to defaults
              await AsyncStorage.removeItem('flow_date_format');
              await AsyncStorage.removeItem('flow_currency');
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
          style={[styles.optionButton, isExporting && styles.disabledButton]}
          onPress={handleCreateBackup}
          disabled={isExporting}
        >
          <Text style={styles.optionText}>Create Backup</Text>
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

        <View style={styles.settingContainer}>
          <Text style={styles.optionText}>Currency</Text>
          <View style={styles.pickerContainer}>
            {getCurrencyOptions().map((curr) => (
              <TouchableOpacity
                key={curr.code}
                style={[
                  styles.pickerOption,
                  currency === curr.code && styles.selectedPickerOption
                ]}
                onPress={() => handleCurrencyChange(curr.code)}
              >
                <Text style={[
                  styles.pickerOptionText,
                  currency === curr.code && styles.selectedPickerOptionText
                ]}>
                  {curr.symbol} {curr.code}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.settingContainer}>
          <Text style={styles.optionText}>Date Format</Text>
          <View style={styles.pickerContainer}>
            {DATE_FORMAT_OPTIONS.map((format) => (
              <TouchableOpacity
                key={format.id}
                style={[
                  styles.pickerOption,
                  dateFormat === format.id && styles.selectedPickerOption
                ]}
                onPress={() => handleDateFormatChange(format.id)}
              >
                <Text style={[
                  styles.pickerOptionText,
                  dateFormat === format.id && styles.selectedPickerOptionText
                ]}>
                  {format.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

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
    backgroundColor: '#f8f9fa',
  },
  section: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#0f172a',
  },
  optionButton: {
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  settingContainer: {
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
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
  disabledButton: {
    opacity: 0.6,
  },
  optionText: {
    fontSize: 16,
    color: '#3b82f6',
    fontWeight: '500',
  },
  dangerText: {
    color: '#ef4444',
  },
  aboutText: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
  },
});

export default SettingsScreen;