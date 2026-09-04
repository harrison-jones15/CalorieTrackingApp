import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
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
    </Stack>
  );
}
