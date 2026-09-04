import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { addMealToDate, loadSettings } from "./lib/storage";
import { LogEntry } from "./types";

function parseDate(dateParam?: string) {
  if (!dateParam) {
    return new Date();
  }

  const parsedDate = new Date(`${dateParam}T12:00:00`);

  return Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
}

function formatDate(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function AddMeal() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date?: string }>();

  const selectedDay = parseDate(date);
  const [mealTime, setMealTime] = useState(selectedDay);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [calories, setCalories] = useState("");

  const handleTimeChange = (
    _event: DateTimePickerEvent,
    selectedTime?: Date,
  ) => {
    if (selectedTime) {
      const updatedTime = new Date(selectedDay);
      updatedTime.setHours(
        selectedTime.getHours(),
        selectedTime.getMinutes(),
        0,
        0,
      );
      setMealTime(updatedTime);
    }
  };

  const handleSave = async () => {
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

    const newMeal: LogEntry = {
      id: Date.now().toString(),
      name: name.trim() || undefined,
      description: description.trim() || undefined,
      calories: calorieValue,
      datetimeEaten: mealTime.toISOString(),
    };

    try {
      const settings = await loadSettings();
      await addMealToDate(
        date ?? getDateKey(selectedDay),
        newMeal,
        settings.defaultMaintenanceCalories,
      );
      router.back();
    } catch {
      Alert.alert(
        "Unable to save meal",
        "Something went wrong while saving this meal.",
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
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
            returnKeyType="next"
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Optional"
            style={[styles.input, styles.multilineInput]}
            multiline
            textAlignVertical="top"
          />

          <Text style={styles.label}>Total calories</Text>
          <TextInput
            value={calories}
            onChangeText={setCalories}
            placeholder="Required"
            style={styles.input}
            keyboardType="number-pad"
            returnKeyType="done"
          />

          <Pressable
            style={[
              styles.saveButton,
              !calories.trim() && styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={!calories.trim()}
          >
            <Text style={styles.saveButtonText}>Save meal</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  content: {
    padding: 24,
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
  form: {
    gap: 10,
  },
  label: {
    marginTop: 10,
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
    justifyContent: "center",
    fontSize: 16,
    backgroundColor: "#ffffff",
  },
  readOnlyField: {
    minHeight: 48,
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: "center",
    backgroundColor: "#f1f1f3",
  },
  readOnlyText: {
    fontSize: 16,
    color: "#555555",
  },
  multilineInput: {
    minHeight: 100,
    paddingTop: 14,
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
  saveButtonDisabled: {
    backgroundColor: "#c7c7cc",
  },
});
