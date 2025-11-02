import { Stack } from "expo-router";
import { Alert, Text, TouchableOpacity } from "react-native";
import { useAuth } from "../auth-context";

export default function AdminLayout() {
  const { user: authUser, logout } = useAuth(); // Lấy user từ auth context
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
          title: "Admin Dashboard",
          headerRight: () => (
            <TouchableOpacity onPress={handleLogout}>
              <Text>Đăng xuất</Text>
            </TouchableOpacity>
          ),
        }}
      />
    </Stack>
  );
}
