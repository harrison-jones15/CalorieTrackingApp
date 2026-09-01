import { LogEntry } from '../types';

export function calculateDailyTotals(items: LogEntry[], maintenanceCalories: number) {
  const safeItems = Array.isArray(items) ? items : [];

  const consumedCalories = safeItems.reduce((sum, item) => {
    const value = Number(item.calories ?? 0);
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);

  const remainingCalories = Math.max(
    0,
    Math.round(maintenanceCalories - consumedCalories)
  );

  return {
    consumedCalories,
    remainingCalories,
  };
}