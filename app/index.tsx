import {
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DailyLog, DailyLogsByDate } from "./types";

export default function Index() {
  const settings = {
    defaultMaintenanceCalories: 2200,
  };
  const day: DailyLog = {
    date: "2026-09-01",
    maintenanceCalories: 2200,
    items: [
      {
        id: "1",
        name: "Breakfast",
        description: "Toast and eggs",
        calories: 420,
        datetimeEaten: "2026-09-01T08:30:00",
      },
      {
        id: "2",
        name: "Lunch",
        description: "Chicken wrap",
        calories: 610,
        datetimeEaten: "2026-09-01T13:00:00",
      },
    ],
    totals: {
      consumedCalories: 1030,
      remainingCalories: 1170,
    },
  };

  const dailyLogsByDate: DailyLogsByDate = {
    "2026-09-01": {
      date: "2026-09-01",
      maintenanceCalories: 2200,
      items: [
        {
          id: "1",
          name: "Breakfast",
          description: "Toast and eggs",
          calories: 420,
          datetimeEaten: "2026-09-01T08:30:00",
        },
      ],
      totals: {
        consumedCalories: 420,
        remainingCalories: 1780,
      },
    },
    "2026-09-02": {
      date: "2026-09-02",
      maintenanceCalories: 2200,
      items: [],
      totals: {
        consumedCalories: 0,
        remainingCalories: 2200,
      },
    },
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Calorie Tracking App</Text>
        <Text style={styles.subtitle}>
          Daily Logs and Totals (Mock Data)
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666666",
    marginBottom: 18,
  },
  cardPlaceholder: {
    backgroundColor: "#f6f6f8",
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
  },
  cardText: {
    fontSize: 16,
    color: "#444444",
  },
  entriesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  entriesLabel: {
    fontSize: 15,
    color: "#444444",
  },
  addButton: {
    backgroundColor: "#6b9cff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  empty: {
    marginTop: 12,
    color: "#666666",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  swipeHint: {
    color: "#666666",
    fontSize: 14,
    marginBottom: 18,
    textAlign: "center",
  },
  navigationRow: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  navigationText: {
    color: "#888888",
    fontSize: 12,
  },
});