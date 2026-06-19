'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [currency, setCurrencyState] = useState('₦');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('spendlog_currency');
    if (stored) setCurrencyState(stored);
    setMounted(true);
  }, []);

  function setCurrency(symbol) {
    setCurrencyState(symbol);
    localStorage.setItem('spendlog_currency', symbol);
  }

  return (
    <SettingsContext.Provider value={{ currency, setCurrency, mounted }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
