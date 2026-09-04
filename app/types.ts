// Setting values
export interface UserSettings {
  defaultMaintenanceCalories: number;
}

// Food or drink log entries
export interface LogEntry {
  id: string;
  name?: string; // provided name or Unnamed meal if not provided
  description?: string; // Optional description of the item
  calories: number;
  datetimeEaten: string; // ISO date-time string
}

export interface DailyTotals {
  consumedCalories: number;
  remainingCalories: number;
}

export interface DailyLog {
  date: string; // ISO date-time string
  maintenanceCalories: number;
  weight?: number;
  items: LogEntry[];
  totals: DailyTotals;
}

export type DailyLogsByDate = Record<string, DailyLog>;
