// import {
//   DarkTheme,
//   DefaultTheme,
//   ThemeProvider,
// } from "@react-navigation/native";
// import { Stack, useRouter } from "expo-router";
// import { StatusBar } from "expo-status-bar";
// import { useEffect } from "react";
// import "react-native-reanimated";

// import { useColorScheme } from "@/hooks/use-color-scheme";
// import { AuthProvider, useAuth } from "./auth-context";

// export const unstable_settings = {
//   anchor: "(tabs)",
// };

// function RootLayoutNav() {
//   const colorScheme = useColorScheme();
//   const { user, loading } = useAuth();
//   const router = useRouter();

//   // Điều hướng tự động dựa trên trạng thái user
//   useEffect(() => {
//     if (!loading) {
//       if (!user) {
//         // Chưa đăng nhập - chuyển đến auth
//         router.replace("/login" as any);
//       } else {
//         // Đã đăng nhập - chuyển đến trang phù hợp với role
//         if (user.role === "admin") {
//           router.replace("/(admin)" as any);
//         } else {
//           router.replace("/(tabs)" as any);
//         }
//       }
//     }
//   }, [user, loading]);

//   if (loading) {
//     return null; // Hoặc component loading
//   }

//   return (
//     <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
//       <Stack>
//         <Stack.Screen name="(auth)" options={{ headerShown: false }} />
//         <Stack.Screen name="(admin)" options={{ headerShown: false }} />
//         <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
//       </Stack>
//       <StatusBar style="auto" />
//     </ThemeProvider>
//   );
// }

// export default function RootLayout() {
//   return (
//     <AuthProvider>
//       <RootLayoutNav />
//     </AuthProvider>
//   );
// }
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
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
  const [isNavigationReady, setIsNavigationReady] = useState(false);

  // Đảm bảo component đã mount trước khi điều hướng
  useEffect(() => {
    setIsNavigationReady(true);
  }, []);

  // Điều hướng sau khi cả component đã ready và không loading
  useEffect(() => {
    if (isNavigationReady && !loading) {
      // TẠM THỜI: Chuyển hướng thẳng đến admin route
      console.log("Navigating to admin...");
      router.replace("/(admin)" as any);

      /*
      // COMMENT LẠI PHẦN ĐIỀU HƯỚNG TỰ ĐỘNG NÀY
      if (!user) {
        router.replace("/login" as any);
      } else {
        if (user.role === "admin") {
          router.replace("/(admin)" as any);
        } else {
          router.replace("/(tabs)" as any);
        }
      }
      */
    }
  }, [isNavigationReady, loading, user]);

  // Hiển thị loading trong khi chờ
  if (loading || !isNavigationReady) {
    return (
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(admin)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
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
