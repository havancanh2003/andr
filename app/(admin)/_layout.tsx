// app/admin/_layout.tsx
import { Stack } from "expo-router";
import { Alert, Text, TouchableOpacity } from "react-native";
import { useAuth } from "../auth-context";

export default function AdminLayout() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất?", [
      {
        text: "Hủy",
        style: "cancel",
      },
      {
        text: "Đăng xuất",
        style: "destructive",
        onPress: logout,
      },
    ]);
  };

  return (
    <Stack>
      <Stack.Screen
        name="dashboard"
        options={{
          title: `Chào mừng, ${user?.name}`,
          headerRight: () => (
            <TouchableOpacity onPress={handleLogout}>
              <Text style={{ color: "#007AFF", fontWeight: "600" }}>
                Đăng xuất
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="bookings"
        options={{
          title: "Quản lý Đặt vé",
          headerBackTitle: "Quay lại",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="booking-detail"
        options={{
          title: "Chi tiết Vé",
          headerBackTitle: "Quay lại",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="vehicles"
        options={{
          title: "Quản lý Xe",
          headerBackTitle: "Quay lại",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="vehicle-form"
        options={{
          title: "Thông tin Xe",
          headerBackTitle: "Quay lại",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="routes"
        options={{
          title: "Quản lý Tuyến đường",
          headerBackTitle: "Quay lại",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="route-form"
        options={{
          title: "Thông tin Tuyến đường",
          headerBackTitle: "Quay lại",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="trips"
        options={{
          title: "Quản lý Chuyến đi",
          headerBackTitle: "Quay lại",
          headerTitleAlign: "center",
        }}
      />
      <Stack.Screen
        name="trip-form"
        options={{
          title: "Thông tin Chuyến đi",
          headerBackTitle: "Quay lại",
          headerTitleAlign: "center",
        }}
      />
    </Stack>
  );
}
