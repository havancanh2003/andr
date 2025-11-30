import { deleteRoute, getRoutesWithStops } from "@/schema/databaseService";
import { IRoute } from "@/schema/interfaces";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function RoutesManagement() {
  const router = useRouter();
  const [routes, setRoutes] = useState<IRoute[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      setLoading(true);
      const routesList = await getRoutesWithStops();
      setRoutes(routesList);
    } catch (error) {
      console.error("Error loading routes:", error);
      Alert.alert("Lỗi", "Không thể tải danh sách tuyến đường");
      setRoutes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (route: IRoute) => {
    Alert.alert(
      "Xóa tuyến đường",
      `Bạn có chắc muốn xóa tuyến đường "${route.name}"?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: () => deleteRouteFromDB(route.id),
        },
      ]
    );
  };

  const deleteRouteFromDB = async (routeId: string) => {
    try {
      await deleteRoute(routeId);
      Alert.alert("Thành công", "Đã xóa tuyến đường");
      // Reload the list after deletion
      await loadRoutes();
    } catch (error) {
      console.error("Error deleting route:", error);
      Alert.alert("Lỗi", "Không thể xóa tuyến đường");
    }
  };

  const getStatusText = (status: string) => {
    return status === "active" ? "Đang hoạt động" : "Ngừng hoạt động";
  };

  const getStatusColor = (status: string) => {
    return status === "active" ? "#4CAF50" : "#FF9800";
  };

  const formatStops = (stops: any[]) => {
    if (!stops || stops.length === 0) return "";
    const firstStop = stops[0].name;
    const lastStop = stops[stops.length - 1].name;
    return `${firstStop} → ${lastStop}`;
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/(admin)/route-form" as any)}
      >
        <Text style={styles.addButtonText}>+ Thêm tuyến đường mới</Text>
      </TouchableOpacity>

      <FlatList
        data={routes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.routeCard}>
            <View style={styles.routeHeader}>
              <Text style={styles.routeName}>{item.name}</Text>
              <View
                style={[
                  styles.status,
                  { backgroundColor: getStatusColor(item.status) },
                ]}
              >
                <Text style={styles.statusText}>
                  {getStatusText(item.status)}
                </Text>
              </View>
            </View>

            <Text style={styles.routePath}>{formatStops(item.stops)}</Text>

            <View style={styles.routeDetails}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Quãng đường:</Text>
                <Text style={styles.detailValue}>{item.distanceKm} km</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Thời gian:</Text>
                <Text style={styles.detailValue}>{item.duration}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Giá vé:</Text>
                <Text style={styles.detailValue}>
                  {new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  }).format(item.totalPrice)}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Số điểm dừng:</Text>
                <Text style={styles.detailValue}>
                  {item.stops?.length || 0}
                </Text>
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() =>
                  router.push(`/(admin)/route-form?id=${item.id}` as any)
                }
              >
                <Text style={styles.buttonText}>Sửa</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item)}
              >
                <Text style={styles.buttonText}>Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text>Chưa có tuyến đường nào</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  addButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
  },
  addButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  routeCard: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  routeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  routeName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    marginRight: 8,
  },
  status: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  routePath: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
    fontStyle: "italic",
  },
  routeDetails: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: "#666",
  },
  detailValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  editButton: {
    backgroundColor: "#FF9800",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  deleteButton: {
    backgroundColor: "#F44336",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  buttonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  empty: {
    alignItems: "center",
    padding: 40,
  },
});
