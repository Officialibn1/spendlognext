'use client';
import { SettingsProvider } from '@/context/SettingsContext';
import { ToastProvider } from '@/context/ToastContext';
import ToastContainer from '@/components/ui/Toast';

export function Providers({ children }) {
  return (
    <SettingsProvider>
      <ToastProvider>
        {children}
        <ToastContainer />
      </ToastProvider>
    </SettingsProvider>
  );
}
