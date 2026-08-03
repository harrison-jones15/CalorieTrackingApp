import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { DailyLog, DailyLogsByDate, DailyTotals, FoodItem, MacroTargets } from "./types";
import { loadDailyLogs, saveDailyLogs } from "./utils/asyncStorageHelpers";

const DEFAULT_MACRO_TARGETS: MacroTargets = {
  calories: 2000,
  protein: 120,
  carbs: 225,
  fat: 70,
};

function getTodayKey(): string {
  return new Date().toISOString().split("T")[0];
}

function calculateDailyTotals(items: FoodItem[], target: MacroTargets): DailyTotals {
  const totals = items.reduce(
    (acc, item) => ({
      consumedCalories: acc.consumedCalories + item.calories * item.servings,
      consumedProtein: acc.consumedProtein + item.protein * item.servings,
      consumedCarbs: acc.consumedCarbs + item.carbs * item.servings,
      consumedFat: acc.consumedFat + item.fat * item.servings,
      remainingCalories: 0,
    }),
    {
      consumedCalories: 0,
      consumedProtein: 0,
      consumedCarbs: 0,
      consumedFat: 0,
      remainingCalories: 0,
    } as DailyTotals
  );

  return {
    ...totals,
    remainingCalories: Math.max(target.calories - totals.consumedCalories, 0),
  };
}

function createEmptyDailyLog(date: string): DailyLog {
  return {
    date,
    target: DEFAULT_MACRO_TARGETS,
    items: [],
    totals: calculateDailyTotals([], DEFAULT_MACRO_TARGETS),
  };
}

function DashboardSummary({ log }: { log: DailyLog }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Daily Progress</Text>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Target</Text>
        <Text style={styles.summaryValue}>{log.target.calories}</Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Consumed</Text>
        <Text style={styles.summaryValue}>{log.totals.consumedCalories}</Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Remaining</Text>
        <Text style={styles.summaryValue}>{log.totals.remainingCalories}</Text>
      </View>
      <View style={styles.macroRow}>
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Protein</Text>
          <Text style={styles.macroValue}>{log.totals.consumedProtein}g</Text>
        </View>
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Carbs</Text>
          <Text style={styles.macroValue}>{log.totals.consumedCarbs}g</Text>
        </View>
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Fat</Text>
          <Text style={styles.macroValue}>{log.totals.consumedFat}g</Text>
        </View>
      </View>
    </View>
  );
}

export default function Index() {
  const todayKey = getTodayKey();
  const [dailyLogs, setDailyLogs] = useState<DailyLogsByDate>({});
  const [currentLog, setCurrentLog] = useState<DailyLog>(createEmptyDailyLog(todayKey));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreLogs() {
      const storedLogs = await loadDailyLogs();
      const todayLog = storedLogs[todayKey] ?? createEmptyDailyLog(todayKey);
      setDailyLogs(storedLogs);
      setCurrentLog({
        ...todayLog,
        totals: calculateDailyTotals(todayLog.items, todayLog.target),
      });
      setIsLoading(false);
    }

    restoreLogs();
  }, [todayKey]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    saveDailyLogs({
      ...dailyLogs,
      [todayKey]: currentLog,
    });
  }, [dailyLogs, currentLog, isLoading, todayKey]);

  function updateCurrentLog(log: DailyLog) {
    setCurrentLog(log);
    setDailyLogs((prevLogs) => ({
      ...prevLogs,
      [todayKey]: log,
    }));
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Calorie Tracking</Text>
      <Text style={styles.subtext}>Today: {currentLog.date}</Text>
      <DashboardSummary log={currentLog} />
      <Text style={styles.entriesText}>Saved entries: {currentLog.items.length}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtext: {
    fontSize: 16,
    marginBottom: 18,
    color: "#666",
  },
  summaryCard: {
    borderRadius: 18,
    backgroundColor: "#f6f6f8",
    padding: 18,
    marginBottom: 18,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  summaryLabel: {
    color: "#444",
    fontSize: 15,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  macroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  macroItem: {
    alignItems: "center",
    flex: 1,
  },
  macroLabel: {
    color: "#666",
    fontSize: 13,
    marginBottom: 4,
  },
  macroValue: {
    fontSize: 15,
    fontWeight: "700",
  },
  entriesText: {
    fontSize: 15,
    marginTop: 12,
    color: "#444",
  },
});
