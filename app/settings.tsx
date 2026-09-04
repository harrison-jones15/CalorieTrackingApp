import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { loadSettings, saveSettings } from "./lib/storage";

export default function Settings() {
  const router = useRouter();
  const [maintenanceCalories, setMaintenanceCalories] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUserSettings() {
      const settings = await loadSettings();

      setMaintenanceCalories(String(settings.defaultMaintenanceCalories));
      setIsLoading(false);
    }

    loadUserSettings();
  }, []);

  const handleSave = async () => {
    const calorieValue = Number(maintenanceCalories);

    if (
      !maintenanceCalories.trim() ||
      !Number.isFinite(calorieValue) ||
      calorieValue <= 0
    ) {
      Alert.alert(
        "Invalid calories",
        "Enter a maintenance value greater than zero.",
      );
      return;
    }

    try {
      await saveSettings({
        defaultMaintenanceCalories: calorieValue,
      });

      router.back();
    } catch {
      Alert.alert(
        "Unable to save",
        "Your maintenance calories could not be saved.",
      );
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text>Loading settings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.title}>Maintenance calories</Text>
        <Text style={styles.description}>
          This value is used as the default for new days.
        </Text>

        <TextInput
          value={maintenanceCalories}
          onChangeText={setMaintenanceCalories}
          keyboardType="number-pad"
          style={styles.input}
          placeholder="2200"
        />

        <Pressable
          style={[
            styles.saveButton,
            !maintenanceCalories.trim() && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={!maintenanceCalories.trim()}
        >
          <Text style={styles.saveButtonText}>Save settings</Text>
        </Pressable>
      </View>
    </View>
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
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: "#666666",
    marginBottom: 24,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#d6d6d6",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 18,
  },
  saveButton: {
    minHeight: 50,
    marginTop: 24,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#6b9cff",
  },
  disabledButton: {
    backgroundColor: "#c7c7cc",
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
