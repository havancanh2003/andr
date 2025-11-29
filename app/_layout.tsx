import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { AuthProvider, useAuth } from "./auth-context";

export const unstable_settings = {
  anchor: "(tabs)",
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { user, loading } = useAuth();
  const router = useRouter();

  // Điều hướng tự động dựa trên trạng thái user
  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Chưa đăng nhập - chuyển đến auth
        router.replace("/login" as any);
      } else {
        // Đã đăng nhập - chuyển đến trang phù hợp với role
        if (user.role === "admin") {
          router.replace("/(admin)" as any);
        } else {
          router.replace("/(tabs)" as any);
        }
      }
    }
  }, [user, loading]);

  if (loading) {
    return null; // Hoặc component loading
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(admin)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
