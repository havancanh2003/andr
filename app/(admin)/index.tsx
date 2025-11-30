// app/admin/dashboard.tsx
import { useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../auth-context";

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  const menuItems = [
    {
      title: "Quản lý Đặt vé",
      description: "Xem, xác nhận và hủy vé",
      icon: "🎫",
      route: "/(admin)/bookings",
      color: "#4CAF50",
    },
    {
      title: "Quản lý Xe",
      description: "Quản lý thông tin xe và tài xế",
      icon: "🚌",
      route: "/(admin)/vehicles",
      color: "#2196F3",
    },
    {
      title: "Quản lý Tuyến đường",
      description: "Thêm, sửa tuyến đường",
      icon: "🗺️",
      route: "/(admin)/routes",
      color: "#FF9800",
    },
    {
      title: "Quản lý Chuyến đi",
      description: "Lập lịch chuyến đi",
      icon: "⏰",
      route: "/(admin)/trips",
      color: "#9C27B0",
    },
  ];
  // useEffect(() => {
  //   initDatabase();
  // }, []);
  // useEffect(() => {
  //   seedDatabase();
  // }, []);
  return (
    <ScrollView style={styles.container}>
      {/* <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <Text style={styles.subtitle}>Chào mừng, {user?.name}</Text>
      </View> */}

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>12</Text>
          <Text style={styles.statLabel}>Vé hôm nay</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>8</Text>
          <Text style={styles.statLabel}>Chuyến đang chạy</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>3</Text>
          <Text style={styles.statLabel}>Cần xác nhận</Text>
        </View>
      </View>

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => router.push(item.route as any)}
          >
            <View
              style={[styles.iconContainer, { backgroundColor: item.color }]}
            >
              <Text style={styles.icon}>{item.icon}</Text>
            </View>
            <View style={styles.menuText}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#fff",
    padding: 20,
    // paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: "row",
    padding: 15,
    backgroundColor: "#fff",
    marginTop: 10,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 15,
    backgroundColor: "#f8f9fa",
    marginHorizontal: 5,
    borderRadius: 10,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#007AFF",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 5,
  },
  menuContainer: {
    marginTop: 20,
    padding: 15,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  icon: {
    fontSize: 20,
  },
  menuText: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  menuDescription: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  arrow: {
    fontSize: 20,
    color: "#ccc",
  },
});
