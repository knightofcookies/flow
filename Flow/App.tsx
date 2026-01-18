import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { initDatabase, initializeDefaultCategories } from './src/services/database';
import { CurrencyProvider } from './src/context/CurrencyContext';
import { DateProvider } from './src/context/DateContext';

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

  return (
    <CurrencyProvider>
      <DateProvider>
        <AppNavigator />
        <StatusBar style="auto" />
      </DateProvider>
    </CurrencyProvider>
  );
}
