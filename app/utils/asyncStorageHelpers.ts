import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyLogsByDate } from '../types';

const STORAGE_KEY = 'CalorieTrackingApp:dailyLogs';

export async function loadDailyLogs(): Promise<DailyLogsByDate> {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue ? (JSON.parse(jsonValue) as DailyLogsByDate) : {};
  } catch (error) {
    console.error('Failed to load daily logs', error);
    return {};
  }
}

export async function saveDailyLogs(logs: DailyLogsByDate): Promise<void> {
  try {
    const jsonValue = JSON.stringify(logs);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (error) {
    console.error('Failed to save daily logs', error);
  }
}

export async function clearDailyLogs(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear daily logs', error);
  }
}
