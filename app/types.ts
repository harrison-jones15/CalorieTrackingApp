
// Contains given macros about a food/drink per 100g
export interface FoodPreset {
  id: string;
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
}

// Food or drink log entries
export interface LogEntry {
  id: string;
  name: string; // If not contained in catalogue, use provided name
  foodPresetId?: string; // If not contained in catalogue, no preset id
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  eatenAt: string; // Full datetime string, not sure what you meant here, i'm aware it means i need the date and time but i don't know how to do it (i will remove this comment afterwards)
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyTotals {
  consumedCalories: number;
  consumedProtein: number;
  consumedCarbs: number;
  consumedFat: number;
  remainingCalories: number;
}

export interface DailyLog {
  date: string; // ISO date or yyyy-mm-dd
  target: MacroTargets;
  items: LogEntry[];
  totals: DailyTotals;
}

export type DailyLogsByDate = Record<string, DailyLog>;