import AsyncStorage from "@react-native-async-storage/async-storage";
import { DailyLog, DailyLogsByDate, LogEntry } from "../types";

const DAILY_LOGS_STORAGE_KEY = "daily-logs";

export async function loadDailyLogs(): Promise<DailyLogsByDate> {
  const storedLogs = await AsyncStorage.getItem(DAILY_LOGS_STORAGE_KEY);

  if (!storedLogs) {
    return {};
  }

  try {
    return JSON.parse(storedLogs) as DailyLogsByDate;
  } catch {
    return {};
  }
}

export async function addMealToDate(
  date: string,
  meal: LogEntry,
  defaultMaintenanceCalories: number,
): Promise<DailyLogsByDate> {
  const dailyLogs = await loadDailyLogs();

  const existingDay: DailyLog = dailyLogs[date] ?? {
    date,
    maintenanceCalories: defaultMaintenanceCalories,
    items: [],
    totals: {
      consumedCalories: 0,
      remainingCalories: defaultMaintenanceCalories,
    },
  };

  const items = [...existingDay.items, meal];
  const consumedCalories = items.reduce(
    (total, item) => total + item.calories,
    0,
  );

  const updatedDay: DailyLog = {
    ...existingDay,
    items,
    totals: {
      consumedCalories,
      remainingCalories: Math.max(
        0,
        existingDay.maintenanceCalories - consumedCalories,
      ),
    },
  };

  const updatedLogs = {
    ...dailyLogs,
    [date]: updatedDay,
  };

  await AsyncStorage.setItem(
    DAILY_LOGS_STORAGE_KEY,
    JSON.stringify(updatedLogs),
  );

  return updatedLogs;
}
