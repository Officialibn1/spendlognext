import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  subDays,
  subWeeks,
  subMonths,
  parseISO,
  isToday,
  isYesterday,
  startOfDay,
  endOfDay,
} from 'date-fns';

export function toISODate(date) {
  return format(date instanceof Date ? date : new Date(date), 'yyyy-MM-dd');
}

export function todayISO() {
  return toISODate(new Date());
}

export function currentMonthRange() {
  const now = new Date();
  return {
    startDate: toISODate(startOfMonth(now)),
    endDate: toISODate(endOfMonth(now)),
  };
}

export function currentWeekRange() {
  const now = new Date();
  return {
    startDate: toISODate(startOfWeek(now, { weekStartsOn: 1 })),
    endDate: toISODate(endOfWeek(now, { weekStartsOn: 1 })),
  };
}

export function lastNDaysRange(n) {
  const now = new Date();
  return {
    startDate: toISODate(subDays(now, n - 1)),
    endDate: toISODate(now),
  };
}

export function last7DaysRange() {
  return lastNDaysRange(7);
}

export function friendlyDate(dateStr) {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEEE, MMM d');
}

export function formatDateHeader(dateStr) {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'MMMM d, yyyy');
}

export function formatShortDate(dateStr) {
  return format(parseISO(dateStr), 'MMM d');
}

export function formatMonthYear(dateStr) {
  return format(parseISO(dateStr), 'MMM yyyy');
}

export function getDayLabel(dateStr) {
  return format(parseISO(dateStr), 'EEE');
}

export function getWeeksInRange(startDate, endDate) {
  const weeks = [];
  let current = new Date(startDate);
  const end = new Date(endDate);
  while (current <= end) {
    const weekStart = startOfWeek(current, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(current, { weekStartsOn: 1 });
    const label = format(weekStart, 'MMM d');
    if (!weeks.find(w => w.startDate === toISODate(weekStart))) {
      weeks.push({
        startDate: toISODate(weekStart),
        endDate: toISODate(weekEnd),
        label,
      });
    }
    current = subDays(weekEnd, -1);
  }
  return weeks;
}

export function getMonthsInRange(startDate, endDate) {
  const months = [];
  let current = startOfMonth(new Date(startDate));
  const end = new Date(endDate);
  while (current <= end) {
    months.push({
      startDate: toISODate(startOfMonth(current)),
      endDate: toISODate(endOfMonth(current)),
      label: format(current, 'MMM yy'),
    });
    current = subMonths(current, -1);
  }
  return months;
}
