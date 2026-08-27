import { DayInfo, MonthInfo } from '../types';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const SHORT_MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export const DAYS_OF_WEEK = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export const SHORT_DAYS_OF_WEEK = [
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'
];

/**
 * Check if a given year is a leap year.
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

/**
 * Get number of days in a specific month (0-indexed) for a given year.
 */
export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Get MonthInfo list for all 12 months in a given year.
 */
export function getAnnualMonths(year: number): MonthInfo[] {
  return MONTH_NAMES.map((name, index) => ({
    index,
    name,
    shortName: SHORT_MONTH_NAMES[index],
    daysCount: getDaysInMonth(year, index)
  }));
}

/**
 * Format Date object to YYYY-MM-DD string.
 */
export function formatDateToString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parse YYYY-MM-DD string to Date object in local time.
 */
export function parseStringToDate(dateString: string): Date {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Get Today's date string YYYY-MM-DD.
 */
export function getTodayString(): string {
  return formatDateToString(new Date());
}

/**
 * Get detailed DayInfo list for an entire month of a given year.
 */
export function getDaysForMonth(year: number, monthIndex: number): DayInfo[] {
  const daysCount = getDaysInMonth(year, monthIndex);
  const todayStr = getTodayString();
  const days: DayInfo[] = [];

  for (let d = 1; d <= daysCount; d++) {
    const dateObj = new Date(year, monthIndex, d);
    const dateString = formatDateToString(dateObj);
    const dayOfWeekIndex = dateObj.getDay();

    days.push({
      dateString,
      dayNumber: d,
      dayOfWeek: DAYS_OF_WEEK[dayOfWeekIndex],
      shortDayOfWeek: SHORT_DAYS_OF_WEEK[dayOfWeekIndex],
      isToday: dateString === todayStr,
      isWeekend: dayOfWeekIndex === 0 || dayOfWeekIndex === 6
    });
  }

  return days;
}

/**
 * Get 7 days (Monday to Sunday) for the week containing the given dateString.
 */
export function getWeekDays(dateString: string): DayInfo[] {
  const date = parseStringToDate(dateString);
  const dayOfWeek = date.getDay(); // 0 is Sun, 1 is Mon
  
  // Calculate Monday of this week
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMon);

  const todayStr = getTodayString();
  const weekDays: DayInfo[] = [];

  for (let i = 0; i < 7; i++) {
    const curr = new Date(monday);
    curr.setDate(monday.getDate() + i);
    const currStr = formatDateToString(curr);
    const currDayIndex = curr.getDay();

    weekDays.push({
      dateString: currStr,
      dayNumber: curr.getDate(),
      dayOfWeek: DAYS_OF_WEEK[currDayIndex],
      shortDayOfWeek: SHORT_DAYS_OF_WEEK[currDayIndex],
      isToday: currStr === todayStr,
      isWeekend: currDayIndex === 0 || currDayIndex === 6
    });
  }

  return weekDays;
}

/**
 * Format YYYY-MM-DD into readable string like "Monday, October 14, 2026"
 */
export function formatReadableDate(dateString: string): string {
  const date = parseStringToDate(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Format YYYY-MM-DD into short string like "Oct 14"
 */
export function formatShortDate(dateString: string): string {
  const date = parseStringToDate(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}
