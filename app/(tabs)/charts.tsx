import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ChartView = "calories" | "weight";

export default function Charts() {
  const [selectedView, setSelectedView] = useState<ChartView>("calories");

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.segmentedControl}>
          <Pressable
            style={[
              styles.segment,
              selectedView === "calories" && styles.selectedSegment,
            ]}
            onPress={() => setSelectedView("calories")}
          >
            <Text
              style={[
                styles.segmentText,
                selectedView === "calories" && styles.selectedSegmentText,
              ]}
            >
              Calories
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.segment,
              selectedView === "weight" && styles.selectedSegment,
            ]}
            onPress={() => setSelectedView("weight")}
          >
            <Text
              style={[
                styles.segmentText,
                selectedView === "weight" && styles.selectedSegmentText,
              ]}
            >
              Weight
            </Text>
          </Pressable>
        </View>

        <Text style={styles.placeholder}>
          {selectedView === "calories"
            ? "Calories chart coming soon"
            : "Weight chart coming soon"}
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
  segmentedControl: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 10,
    backgroundColor: "#e5e5ea",
  },
  segment: {
    flex: 1,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  selectedSegment: {
    backgroundColor: "#ffffff",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#6e6e73",
  },
  selectedSegmentText: {
    color: "#111111",
    fontWeight: "600",
  },
  placeholder: {
    marginTop: 32,
    textAlign: "center",
    color: "#8e8e93",
    fontSize: 16,
  },
});
