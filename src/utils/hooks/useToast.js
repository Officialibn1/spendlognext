import { useToastContext } from '@/context/ToastContext';

export function useToast() {
  const { addToast } = useToastContext();

  return {
    success: (message) => addToast(message, 'success'),
    error: (message) => addToast(message, 'error'),
    toast: addToast,
  };
}
