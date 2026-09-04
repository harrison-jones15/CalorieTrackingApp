import AsyncStorage from "@react-native-async-storage/async-storage";
import { DailyLog, DailyLogsByDate, LogEntry, UserSettings } from "../types";

const DAILY_LOGS_STORAGE_KEY = "daily-logs";

const SETTINGS_STORAGE_KEY = "user-settings";

const defaultSettings: UserSettings = {
  defaultMaintenanceCalories: 2200,
};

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

export async function updateMealInDate(
  date: string,
  updatedMeal: LogEntry,
): Promise<DailyLogsByDate> {
  const dailyLogs = await loadDailyLogs();
  const existingDay = dailyLogs[date];

  if (!existingDay) {
    throw new Error("Day not found");
  }

  const items = existingDay.items.map((item) =>
    item.id === updatedMeal.id ? updatedMeal : item,
  );

  const consumedCalories = items.reduce(
    (total, item) => total + item.calories,
    0,
  );

  const updatedLogs = {
    ...dailyLogs,
    [date]: {
      ...existingDay,
      items,
      totals: {
        consumedCalories,
        remainingCalories: Math.max(
          0,
          existingDay.maintenanceCalories - consumedCalories,
        ),
      },
    },
  };

  await AsyncStorage.setItem(
    DAILY_LOGS_STORAGE_KEY,
    JSON.stringify(updatedLogs),
  );

  return updatedLogs;
}

export async function deleteMealFromDate(
  date: string,
  mealId: string,
): Promise<DailyLogsByDate> {
  const dailyLogs = await loadDailyLogs();
  const existingDay = dailyLogs[date];

  if (!existingDay) {
    throw new Error("Day not found");
  }

  const items = existingDay.items.filter((item) => item.id !== mealId);

  const consumedCalories = items.reduce(
    (total, item) => total + item.calories,
    0,
  );

  const updatedLogs = {
    ...dailyLogs,
    [date]: {
      ...existingDay,
      items,
      totals: {
        consumedCalories,
        remainingCalories: Math.max(
          0,
          existingDay.maintenanceCalories - consumedCalories,
        ),
      },
    },
  };

  await AsyncStorage.setItem(
    DAILY_LOGS_STORAGE_KEY,
    JSON.stringify(updatedLogs),
  );

  return updatedLogs;
}

export async function loadSettings(): Promise<UserSettings> {
  const storedSettings = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);

  if (!storedSettings) {
    return defaultSettings;
  }

  try {
    return {
      ...defaultSettings,
      ...JSON.parse(storedSettings),
    };
  } catch {
    return defaultSettings;
  }
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

export async function updateMaintenanceCalories(
  date: string,
  maintenanceCalories: number,
): Promise<DailyLogsByDate> {
  const dailyLogs = await loadDailyLogs();

  const existingDay: DailyLog = dailyLogs[date] ?? {
    date,
    maintenanceCalories,
    items: [],
    totals: {
      consumedCalories: 0,
      remainingCalories: maintenanceCalories,
    },
  };

  const consumedCalories = existingDay.items.reduce(
    (total, item) => total + item.calories,
    0,
  );

  const updatedDay: DailyLog = {
    ...existingDay,
    maintenanceCalories,
    totals: {
      consumedCalories,
      remainingCalories: Math.max(0, maintenanceCalories - consumedCalories),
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

export async function updateWeightForDate(
  date: string,
  weight: number,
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

  const updatedLogs = {
    ...dailyLogs,
    [date]: {
      ...existingDay,
      weight,
    },
  };

  await AsyncStorage.setItem(
    DAILY_LOGS_STORAGE_KEY,
    JSON.stringify(updatedLogs),
  );

  return updatedLogs;
}
