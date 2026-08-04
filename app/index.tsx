import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DailyLog, FoodPreset, LogEntry } from "./types";

export default function Index() {
  const today = new Date().toISOString().split("T")[0];
  const foodPreset: FoodPreset = {
    id: "1",
    name: "Raw Chicken Breast",
    caloriesPer100g: 115,
    proteinPer100g: 21.5,
    carbsPer100g: 0,
    fatPer100g: 3.3,
  };
  const mockItems: LogEntry[] = [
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
  const mockLog: DailyLog = {
    date: today,
    target: {
      calories: 2000,
      protein: 120,
      carbs: 225,
      fat: 70,
    },
    items: mockItems,
    totals: {
      consumedCalories: 230,
      consumedProtein: 43,
      consumedCarbs: 0,
      consumedFat: 6.6,
      remainingCalories: 1770, // should match target.calories - consumedCalories
    },
  };

  return (
    // SafeAreaView keeps content out of the notch / status bar on iPhone
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Calorie Tracking</Text>
        <Text style={styles.subtitle}>Today: {mockLog.date}</Text>

        <View style={styles.cardPlaceholder}>
          <Text style={styles.cardTitle}>Daily progress</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.cardText}>Target</Text>
            <Text style={styles.cardValue}>{mockLog.target.calories}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.cardText}>Consumed</Text>
            <Text style={styles.cardValue}>{mockLog.totals.consumedCalories}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.cardText}>Remaining</Text>
            <Text style={styles.cardValue}>{mockLog.totals.remainingCalories}</Text>
          </View>

          {/* TODO: optional — protein / carbs / fat from mockLog.totals */}
        </View>
        <View style={styles.entriesRow}>
          <Text style={styles.entriesLabel}>Entries: {mockLog.items.length}</Text>
          <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {mockLog.items.length === 0 ? (
          <Text style={styles.empty}>No entries yet.</Text>
        ) : null}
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
});