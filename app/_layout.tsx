import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="addMeal"
        options={{
          title: "Add Meal",
          headerShown: true,
          headerBackTitle: "Back",
        }}
      />

      <Stack.Screen
        name="mealDetails"
        options={{
          title: "Meal Details",
          headerShown: true,
          headerBackTitle: "Meals",
        }}
      />

      <Stack.Screen
        name="settings"
        options={{
          title: "Settings",
          headerShown: true,
          headerBackTitle: "Back",
        }}
      />
    </Stack>
  );
}
