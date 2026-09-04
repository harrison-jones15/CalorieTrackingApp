import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  loadDailyLogs,
  loadSettings,
  updateMaintenanceCalories,
  updateWeightForDate,
} from "../lib/storage";
import { DailyLogsByDate, UserSettings } from "../types";

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getSevenDayRange(selectedDate: Date) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(selectedDate);
    date.setDate(selectedDate.getDate() + (index - 3));
    return date;
  });
}

function formatMealTime(datetimeEaten: string) {
  return new Date(datetimeEaten).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Index() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const handleDateChange = (_event: unknown, date?: Date) => {
    if (date) {
      setSelectedDate(date);
    }
  };

  const sevenDayRange = getSevenDayRange(selectedDate);
  const selectedDateKey = getDateKey(selectedDate);

  const [settings, setSettings] = useState<UserSettings>({
    defaultMaintenanceCalories: 2200,
  });

  const [dailyLogsByDate, setDailyLogsByDate] = useState<DailyLogsByDate>({});

  const currentDay = dailyLogsByDate[selectedDateKey] ?? {
    date: selectedDateKey,
    maintenanceCalories: settings.defaultMaintenanceCalories,
    items: [],
    totals: {
      consumedCalories: 0,
      remainingCalories: settings.defaultMaintenanceCalories,
    },
  };

  const intakeCalories = currentDay.items.reduce(
    (total, item) => total + item.calories,
    0,
  );

  const maintenanceCalories = currentDay.maintenanceCalories;
  const remainingCalories = Math.max(0, maintenanceCalories - intakeCalories);

  const progressPercent =
    maintenanceCalories > 0
      ? Math.min((intakeCalories / maintenanceCalories) * 100, 100)
      : 0;

  const handleMaintenancePress = () => {
    Alert.prompt(
      "Maintenance calories",
      `Enter the maintenance calories for ${selectedDateKey}.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Update",
          onPress: async (value?: string) => {
            const updatedCalories = Number(value?.trim());

            if (
              !value?.trim() ||
              !/^\d+$/.test(value.trim()) ||
              !Number.isInteger(updatedCalories) ||
              updatedCalories <= 0
            ) {
              Alert.alert("Invalid calories", "Enter a positive whole number.");
              return;
            }

            try {
              const updatedLogs = await updateMaintenanceCalories(
                selectedDateKey,
                updatedCalories,
              );

              setDailyLogsByDate(updatedLogs);
            } catch {
              Alert.alert(
                "Unable to update",
                "The maintenance calories could not be updated.",
              );
            }
          },
        },
      ],
      "plain-text",
      String(maintenanceCalories),
      "number-pad",
    );
  };

  const handleWeightPress = () => {
    Alert.prompt(
      "Weight",
      `Enter your weight for ${selectedDateKey}.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Update",
          onPress: async (value?: string) => {
            const updatedWeight = Number(value?.trim());

            if (
              !value?.trim() ||
              !Number.isFinite(updatedWeight) ||
              updatedWeight <= 0
            ) {
              Alert.alert(
                "Invalid weight",
                "Enter a weight greater than zero.",
              );
              return;
            }

            try {
              const updatedLogs = await updateWeightForDate(
                selectedDateKey,
                updatedWeight,
                settings.defaultMaintenanceCalories,
              );

              setDailyLogsByDate(updatedLogs);
            } catch {
              Alert.alert(
                "Unable to update",
                "The weight could not be updated.",
              );
            }
          },
        },
      ],
      "plain-text",
      currentDay.weight === undefined ? "" : String(currentDay.weight),
      "decimal-pad",
    );
  };

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      async function loadLogs() {
        const [logs, loadedSettings] = await Promise.all([
          loadDailyLogs(),
          loadSettings(),
        ]);

        if (isMounted) {
          setDailyLogsByDate(logs);
          setSettings(loadedSettings);
        }
      }

      loadLogs();

      return () => {
        isMounted = false;
      };
    }, []),
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.datePickerRow}>
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="compact"
            onChange={handleDateChange}
            themeVariant="light"
          />

          <Pressable
            style={styles.settingsButton}
            onPress={() => router.push("/settings")}
            accessibilityLabel="Settings"
          >
            <Ionicons name="settings-outline" size={24} color="#333333" />
          </Pressable>
        </View>
        <View style={styles.daysRow}>
          {sevenDayRange.map((date) => {
            const dateKey = getDateKey(date);
            const isSelected = dateKey === selectedDateKey;

            return (
              <Pressable
                key={dateKey}
                style={styles.dayButton}
                onPress={() => setSelectedDate(date)}
              >
                <View
                  style={[
                    styles.dayCircle,
                    isSelected && styles.selectedDayCircle,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNumber,
                      isSelected && styles.selectedDayNumber,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.calorieSummary}>
          <View style={styles.calorieSummaryHeader}>
            <Text style={styles.calorieSummaryTitle}>Calories</Text>
            <Text style={styles.calorieSummaryTotal}>
              {intakeCalories} / {maintenanceCalories} kcal
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[styles.progressFill, { width: `${progressPercent}%` }]}
            />
          </View>

          <View style={styles.calorieValues}>
            <View style={styles.calorieValue}>
              <Text style={styles.calorieValueLabel}>Intake</Text>
              <Text style={styles.calorieValueNumber}>{intakeCalories}</Text>
            </View>

            <Pressable
              style={styles.calorieValue}
              onPress={handleMaintenancePress}
              accessibilityRole="button"
              accessibilityLabel="Change maintenance calories"
            >
              <Text style={styles.calorieValueLabel}>Maintenance</Text>
              <Text style={styles.calorieValueNumber}>
                {maintenanceCalories}
              </Text>
            </Pressable>

            <View style={styles.calorieValue}>
              <Text style={styles.calorieValueLabel}>Left</Text>
              <Text style={styles.calorieValueNumber}>{remainingCalories}</Text>
            </View>
          </View>
        </View>
        <Pressable
          style={styles.weightRow}
          onPress={handleWeightPress}
          accessibilityRole="button"
          accessibilityLabel="Change weight"
        >
          <Text style={styles.weightLabel}>Weight</Text>
          <Text style={styles.weightValue}>
            {currentDay.weight !== undefined
              ? `${currentDay.weight}kg`
              : "Add weight"}
          </Text>
        </Pressable>
        <View style={styles.mealLogHeader}>
          <Text style={styles.mealLogTitle}>Meal Log</Text>

          <Pressable
            style={styles.addMealButton}
            onPress={() =>
              router.push({
                pathname: "/addMeal",
                params: { date: selectedDateKey },
              })
            }
            accessibilityLabel="Add meal"
          >
            <Text style={styles.addMealButtonText}>+</Text>
          </Pressable>
        </View>
        <View style={styles.mealList}>
          {currentDay.items.length === 0 ? (
            <Text style={styles.emptyMealText}>
              No meals logged for this day.
            </Text>
          ) : (
            currentDay.items.map((item) => (
              <Pressable
                key={item.id}
                style={styles.mealRow}
                onPress={() =>
                  router.push({
                    pathname: "/mealDetails",
                    params: {
                      date: selectedDateKey,
                      mealId: item.id,
                    },
                  })
                }
              >
                <Text style={styles.mealTime}>
                  {formatMealTime(item.datetimeEaten)}
                </Text>

                <Text style={styles.mealName} numberOfLines={1}>
                  {item.name ?? "Unnamed meal"}
                </Text>

                <Text style={styles.mealCalories}>{item.calories} kcal</Text>
              </Pressable>
            ))
          )}
        </View>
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
  datePickerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  dateLabel: {
    fontSize: 18,
    fontWeight: "600",
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  dayButton: {
    flex: 1,
    alignItems: "center",
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedDayCircle: {
    backgroundColor: "#6b9cff",
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333333",
  },
  selectedDayNumber: {
    color: "#ffffff",
  },
  calorieSummary: {
    backgroundColor: "#f6f6f8",
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
  },
  calorieSummaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  calorieSummaryTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  calorieSummaryTotal: {
    fontSize: 14,
    color: "#666666",
  },
  progressTrack: {
    height: 12,
    borderRadius: 6,
    backgroundColor: "#dddddd",
    overflow: "hidden",
    marginBottom: 18,
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
    backgroundColor: "#6b9cff",
  },
  calorieValues: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  calorieValue: {
    alignItems: "center",
  },
  calorieValueLabel: {
    fontSize: 13,
    color: "#666666",
    marginBottom: 4,
  },
  calorieValueNumber: {
    fontSize: 18,
    fontWeight: "700",
  },
  mealLogHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  mealLogTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  addMealButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#6b9cff",
    alignItems: "center",
    justifyContent: "center",
  },
  addMealButtonText: {
    color: "#ffffff",
    fontSize: 26,
    fontWeight: "400",
    lineHeight: 28,
  },
  mealList: {
    gap: 10,
  },
  mealRow: {
    minHeight: 56,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#f6f6f8",
    flexDirection: "row",
    alignItems: "center",
  },
  mealTime: {
    width: 76,
    fontSize: 14,
    color: "#666666",
  },
  mealName: {
    flex: 1,
    marginHorizontal: 10,
    fontSize: 16,
    fontWeight: "600",
    color: "#222222",
  },
  mealCalories: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333333",
  },
  emptyMealText: {
    color: "#666666",
    fontSize: 15,
  },
  settingsButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  weightRow: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#f6f6f8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  weightLabel: {
    fontSize: 17,
    fontWeight: "600",
    color: "#222222",
  },
  weightValue: {
    fontSize: 16,
    color: "#666666",
  },
});
