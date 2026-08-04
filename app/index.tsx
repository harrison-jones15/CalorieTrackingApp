import { useState } from "react";
import {
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LogEntry } from "./types";
import { calculateDailyTotals } from "./utils/calculateDailyTotals";

export default function Index() {
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const mockItemsToday: LogEntry[] = [
    {
      id: "1",
      name: "Chicken Breast",
      foodPresetId: "1",
      grams: 200,
      calories: 230,
      protein: 43,
      carbs: 0,
      fat: 6.6,
      eatenAt: today,
    },
  ];

  const mockItemsYesterday: LogEntry[] = [
    {
      id: "2",
      name: "Oatmeal",
      grams: 100,
      calories: 150,
      protein: 5,
      carbs: 27,
      fat: 3,
      eatenAt: yesterday,
    },
    {
      id: "3",
      name: "Banana",
      grams: 118,
      calories: 105,
      protein: 1,
      carbs: 27,
      fat: 0.3,
      eatenAt: yesterday,
    },
  ];

  const mockItemsTwoDaysAgo: LogEntry[] = [
    {
      id: "4",
      name: "Greek Yogurt",
      grams: 150,
      calories: 130,
      protein: 12,
      carbs: 8,
      fat: 4,
      eatenAt: twoDaysAgo,
    },
  ];

  const mockLogs = [
  {
    date: "2026-08-04",
    target: { calories: 2000, protein: 120, carbs: 225, fat: 70 },
    items: [],
    totals: {
      consumedCalories: 0,
      consumedProtein: 0,
      consumedCarbs: 0,
      consumedFat: 0,
      remainingCalories: 2000,
    },
  },
  {
    date: "2026-08-03",
    target: { calories: 2000, protein: 120, carbs: 225, fat: 70 },
    items: [],
    totals: {
      consumedCalories: 300,
      consumedProtein: 25,
      consumedCarbs: 40,
      consumedFat: 10,
      remainingCalories: 1700,
    },
  },
  ];

  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const currentLog = mockLogs[currentDayIndex];
  const dailyTotals = calculateDailyTotals(currentLog.items, currentLog.target);

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) =>
      Math.abs(gestureState.dx) > Math.abs(gestureState.dy) &&
      Math.abs(gestureState.dx) > 10,
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -50 && currentDayIndex < mockLogs.length - 1) {
        setCurrentDayIndex((index) => Math.min(index + 1, mockLogs.length - 1));
      }

      if (gestureState.dx > 50 && currentDayIndex > 0) {
        setCurrentDayIndex((index) => Math.max(index - 1, 0));
      }
    },
  });

  const canSwipeLeft = currentDayIndex < mockLogs.length - 1;
  const canSwipeRight = currentDayIndex > 0;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container} {...panResponder.panHandlers}>
        <Text style={styles.title}>Calorie Tracking</Text>
        <Text style={styles.subtitle}>{currentLog.date}</Text>
        <Text style={styles.swipeHint}>
          Swipe left to see older days, right to go back.
        </Text>

        <View style={styles.cardPlaceholder}>
          <Text style={styles.cardTitle}>Daily progress</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.cardText}>Target</Text>
            <Text style={styles.cardValue}>{currentLog.target.calories}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.cardText}>Consumed</Text>
            <Text style={styles.cardValue}>{dailyTotals.consumedCalories}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.cardText}>Remaining</Text>
            <Text style={styles.cardValue}>{dailyTotals.remainingCalories}</Text>
          </View>
        </View>

        <View style={styles.entriesRow}>
          <Text style={styles.entriesLabel}>
            Entries: {currentLog.items.length}
          </Text>
          <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {currentLog.items.length === 0 ? (
          <Text style={styles.empty}>No entries yet.</Text>
        ) : null}

        <View style={styles.navigationRow}>
          <Text style={styles.navigationText}>
            {canSwipeRight ? "Swipe right for newer day" : ""}
          </Text>
          <Text style={styles.navigationText}>
            {canSwipeLeft ? "Swipe left for older day" : ""}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

// Like CSS, but JavaScript objects — camelCase, numbers often mean "dp"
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