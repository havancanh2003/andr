// app/admin/vehicles.tsx
import { db } from "@/firebaseConfig";
import { IVehicle } from "@/schema/interfaces";
import { useRouter } from "expo-router";
import { onValue, ref, remove } from "firebase/database";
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

export default function VehiclesManagement() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<IVehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = () => {
    const vehiclesRef = ref(db, "vehicles");
    onValue(vehiclesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const vehiclesList = Object.keys(data).map((key) => ({
          ...data[key],
          id: key,
        }));
        setVehicles(vehiclesList);
      } else {
        setVehicles([]);
      }
      setLoading(false);
    });
  };

  const handleDelete = (vehicle: IVehicle) => {
    Alert.alert("Xóa xe", `Bạn có chắc muốn xóa xe ${vehicle.plateNumber}?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => deleteVehicle(vehicle.id),
      },
    ]);
  };

  const deleteVehicle = async (vehicleId: string) => {
    try {
      await remove(ref(db, `vehicles/${vehicleId}`));
      Alert.alert("Thành công", "Đã xóa xe");
    } catch (error) {
      Alert.alert("Lỗi", "Không thể xóa xe");
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Hoạt động";
      case "inactive":
        return "Ngừng hoạt động";
      case "maintenance":
        return "Bảo trì";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "#4CAF50";
      case "inactive":
        return "#FF9800";
      case "maintenance":
        return "#F44336";
      default:
        return "#666";
    }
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
        onPress={() => router.push("/(admin)/vehicle-form" as any)}
      >
        <Text style={styles.addButtonText}>+ Thêm xe mới</Text>
      </TouchableOpacity>

      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.vehicleCard}>
            <View style={styles.vehicleHeader}>
              <Text style={styles.plateNumber}>{item.plateNumber}</Text>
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

            <Text style={styles.type}>Loại xe: {item.type ?? "--"}</Text>
            <Text style={styles.driver}>
              Tài xế: {item.driverName || "Chưa có"}
            </Text>
            <Text style={styles.seats}>Số ghế: {item.seatCount}</Text>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() =>
                  router.push(`/(admin)/vehicle-form?id=${item.id}` as any)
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
            <Text>Chưa có xe nào</Text>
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
  vehicleCard: {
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
  vehicleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  plateNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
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
  type: {
    fontSize: 16,
    color: "#666",
    marginBottom: 4,
  },
  driver: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  seats: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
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
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: "#F44336",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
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
