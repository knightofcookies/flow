import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { formatDate as formatDateUtil, DATE_FORMAT_OPTIONS } from '../utils/dateFormats';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface DateContextType {
  dateFormat: string;
  setDateFormat: (format: string) => void;
  formatDate: (date: Date) => string;
  formatDateTime: (date: Date) => string;
}

const DateContext = createContext<DateContextType | undefined>(undefined);

export const DateProvider = ({ children }: { children: ReactNode }) => {
  const [dateFormat, setDateFormatState] = useState<string>('dd-mm-yyyy');

  useEffect(() => {
    // Get saved date format from storage or default to dd-mm-yyyy
    const loadDateFormat = async () => {
      try {
        const savedFormat = await AsyncStorage.getItem('flow_date_format');
        if (savedFormat) {
          setDateFormatState(savedFormat);
        }
      } catch (error) {
        console.error('Error loading date format from storage:', error);
      }
    };

    loadDateFormat();
  }, []);

  const setDateFormat = async (newFormat: string) => {
    setDateFormatState(newFormat);
    // Save to storage
    try {
      await AsyncStorage.setItem('flow_date_format', newFormat);
    } catch (error) {
      console.error('Error saving date format to storage:', error);
    }
  };

  const formatDate = (date: Date): string => {
    return formatDateUtil(date, dateFormat);
  };

  const formatDateTime = (date: Date): string => {
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `${formatDateUtil(date, dateFormat)} ${time}`;
  };

  const value = {
    dateFormat,
    setDateFormat,
    formatDate,
    formatDateTime
  };

  return (
    <DateContext.Provider value={value}>
      {children}
    </DateContext.Provider>
  );
};

export const useDate = () => {
  const context = useContext(DateContext);
  if (context === undefined) {
    throw new Error('useDate must be used within a DateProvider');
  }
  return context;
};

// Helper function to get date format options
export const getDateFormatOptions = () => DATE_FORMAT_OPTIONS;