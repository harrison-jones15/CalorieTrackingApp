import DateTimePicker, {
    DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import {
    deleteMealFromDate,
    loadDailyLogs,
    updateMealInDate,
} from "./lib/storage";
import { LogEntry } from "./types";

function getParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function MealDetails() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    date?: string;
    mealId?: string;
  }>();

  const date = getParam(params.date);
  const mealId = getParam(params.mealId);

  const [mealTime, setMealTime] = useState(new Date());
  const [meal, setMeal] = useState<LogEntry | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [calories, setCalories] = useState("");

  useEffect(() => {
    async function loadMeal() {
      if (!date || !mealId) {
        return;
      }

      const logs = await loadDailyLogs();
      const foundMeal = logs[date]?.items.find((item) => item.id === mealId);

      if (foundMeal) {
        const savedMealTime = new Date(foundMeal.datetimeEaten);

        setMeal(foundMeal);
        setName(foundMeal.name ?? "");
        setDescription(foundMeal.description ?? "");
        setCalories(String(foundMeal.calories));
        setMealTime(savedMealTime);
      }
    }

    loadMeal();
  }, [date, mealId]);

  const handleTimeChange = (
    _event: DateTimePickerEvent,
    selectedTime?: Date,
  ) => {
    if (!selectedTime) {
      return;
    }

    const updatedTime = new Date(mealTime);

    updatedTime.setHours(
      selectedTime.getHours(),
      selectedTime.getMinutes(),
      0,
      0,
    );

    setMealTime(updatedTime);
  };

  const handleSave = async () => {
    if (!date || !meal) {
      return;
    }

    const calorieValue = Number(calories);

    if (
      !calories.trim() ||
      !/^\d+$/.test(calories.trim()) ||
      !Number.isInteger(calorieValue) ||
      calorieValue < 0
    ) {
      Alert.alert("Invalid calories", "Enter a whole number of zero or more.");
      return;
    }

    const updatedMeal: LogEntry = {
      ...meal,
      name: name.trim() || undefined,
      description: description.trim() || undefined,
      calories: calorieValue,
      datetimeEaten: mealTime.toISOString(),
    };

    try {
      await updateMealInDate(date, updatedMeal);
      router.back();
    } catch {
      Alert.alert("Unable to save", "The meal could not be updated.");
    }
  };

  const handleDelete = () => {
    if (!date || !meal) {
      return;
    }

    Alert.alert("Delete meal?", "This meal will be permanently removed.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteMealFromDate(date, meal.id);
            router.back();
          } catch {
            Alert.alert("Unable to delete", "The meal could not be deleted.");
          }
        },
      },
    ]);
  };

  if (!meal) {
    return (
      <View style={styles.centered}>
        <Text>Meal not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.label}>Meal time</Text>

      <View style={styles.timeRow}>
        <Text style={styles.timeRowLabel}>Time eaten</Text>

        <DateTimePicker
          value={mealTime}
          mode="time"
          display="compact"
          onChange={handleTimeChange}
          themeVariant="light"
        />
      </View>
      <Text style={styles.label}>Meal name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Optional"
        style={styles.input}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Optional"
        style={[styles.input, styles.descriptionInput]}
        multiline
        textAlignVertical="top"
      />

      <Text style={styles.label}>Total calories</Text>
      <TextInput
        value={calories}
        onChangeText={setCalories}
        keyboardType="number-pad"
        style={styles.input}
      />
      <Pressable style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Save changes</Text>
      </Pressable>
      <Pressable style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteButtonText}>Delete meal</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  content: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#ffffff",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  cancelText: {
    color: "#666666",
    fontSize: 16,
  },
  saveText: {
    color: "#6b9cff",
    fontSize: 16,
    fontWeight: "700",
  },
  label: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 15,
    fontWeight: "600",
    color: "#333333",
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#d6d6d6",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    backgroundColor: "#ffffff",
  },
  descriptionInput: {
    minHeight: 110,
    paddingTop: 14,
  },
  deleteButton: {
    minHeight: 50,
    marginTop: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffe5e5",
  },
  deleteButtonText: {
    color: "#c62828",
    fontSize: 16,
    fontWeight: "700",
  },
  saveButton: {
    minHeight: 50,
    marginTop: 24,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#6b9cff",
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  timeRow: {
    minHeight: 52,
    paddingHorizontal: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeRowLabel: {
    fontSize: 17,
    color: "#222222",
  },
});
