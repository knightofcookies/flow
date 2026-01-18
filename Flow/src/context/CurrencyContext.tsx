import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CurrencyContextType {
  currency: string;
  setCurrency: (currency: string) => void;
  formatCurrency: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

// Define available currencies
const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
];

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrencyState] = useState<string>('INR');

  useEffect(() => {
    // Get saved currency from storage or default to INR
    const loadCurrency = async () => {
      try {
        const savedCurrency = await AsyncStorage.getItem('flow_currency');
        if (savedCurrency) {
          setCurrencyState(savedCurrency);
        }
      } catch (error) {
        console.error('Error loading currency from storage:', error);
      }
    };

    loadCurrency();
  }, []);

  const setCurrency = async (newCurrency: string) => {
    setCurrencyState(newCurrency);
    // Save to storage
    try {
      await AsyncStorage.setItem('flow_currency', newCurrency);
    } catch (error) {
      console.error('Error saving currency to storage:', error);
    }
  };

  const formatCurrency = (amount: number): string => {
    const currencyInfo = CURRENCIES.find(c => c.code === currency);
    const symbol = currencyInfo ? currencyInfo.symbol : '₹';
    
    // Format the number with 2 decimal places
    return `${symbol}${amount.toFixed(2)}`;
  };

  const value = {
    currency,
    setCurrency,
    formatCurrency
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

// Helper function to get currency options
export const getCurrencyOptions = () => CURRENCIES;