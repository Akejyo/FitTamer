import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DemoProvider } from "@/state/demo";
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DemoProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "#121821" },
          }}
        >
          {/* Bottom-nav tabs switch instantly instead of sliding */}
          <Stack.Screen name="index" options={{ animation: "none" }} />
          <Stack.Screen name="pets" options={{ animation: "none" }} />
          <Stack.Screen name="quests" options={{ animation: "none" }} />
          <Stack.Screen name="party" options={{ animation: "none" }} />
        </Stack>
      </DemoProvider>
    </SafeAreaProvider>
  );
}
