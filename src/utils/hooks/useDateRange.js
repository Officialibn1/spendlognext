import { useState } from 'react';
import { lastNDaysRange, currentMonthRange, currentWeekRange, todayISO } from '@/utils/dateHelpers';

export function useDateRange(defaultRange = '7D') {
  const [activeRange, setActiveRange] = useState(defaultRange);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  function getRange() {
    switch (activeRange) {
      case 'today':
        return { startDate: todayISO(), endDate: todayISO() };
      case 'week':
        return currentWeekRange();
      case 'month':
        return currentMonthRange();
      case '7D':
        return lastNDaysRange(7);
      case '14D':
        return lastNDaysRange(14);
      case '30D':
        return lastNDaysRange(30);
      case '8W':
        return lastNDaysRange(56);
      case '12W':
        return lastNDaysRange(84);
      case '6M':
        return lastNDaysRange(180);
      case '12M':
        return lastNDaysRange(365);
      case 'custom':
        return { startDate: customStart, endDate: customEnd };
      default:
        return lastNDaysRange(7);
    }
  }

  const range = getRange();

  return {
    activeRange,
    setActiveRange,
    customStart,
    setCustomStart,
    customEnd,
    setCustomEnd,
    startDate: range.startDate,
    endDate: range.endDate,
  };
}
