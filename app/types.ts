export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem {
  id: string;
  name: string;
  mealType: MealType;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servings: number;
  createdAt: string; // ISO date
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
  items: FoodItem[];
  totals: DailyTotals;
}

export type DailyLogsByDate = Record<string, DailyLog>;