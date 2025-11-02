// app/admin/trips.tsx
import { db } from "@/firebaseConfig";
import { ITrip } from "@/schema/interfaces";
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

export default function TripsManagement() {
  const router = useRouter();
  const [trips, setTrips] = useState<ITrip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = () => {
    const tripsRef = ref(db, "trips");
    onValue(tripsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const tripsList = Object.keys(data).map((key) => ({
          ...data[key],
          id: key,
        }));
        // Sắp xếp theo thời gian khởi hành (sắp tới trước)
        tripsList.sort(
          (a, b) =>
            new Date(a.departureTime).getTime() -
            new Date(b.departureTime).getTime()
        );
        setTrips(tripsList);
      } else {
        setTrips([]);
      }
      setLoading(false);
    });
  };

  const handleDelete = (trip: ITrip) => {
    Alert.alert(
      "Xóa chuyến đi",
      `Bạn có chắc muốn xóa chuyến đi ${trip.routeInfo.name}?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: () => deleteTrip(trip.id),
        },
      ]
    );
  };

  const deleteTrip = async (tripId: string) => {
    try {
      await remove(ref(db, `trips/${tripId}`));
      Alert.alert("Thành công", "Đã xóa chuyến đi");
    } catch (error) {
      Alert.alert("Lỗi", "Không thể xóa chuyến đi");
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Đang hoạt động";
      case "cancelled":
        return "Đã hủy";
      case "completed":
        return "Hoàn thành";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "#4CAF50";
      case "cancelled":
        return "#F44336";
      case "completed":
        return "#2196F3";
      default:
        return "#666";
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString("vi-VN"),
      time: date.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const getAvailableSeatsText = (trip: ITrip) => {
    return `${trip.availableSeats} / ${trip.vehicleInfo.type}`;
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
        onPress={() => router.push("/(admin)/trip-form" as any)}
      >
        <Text style={styles.addButtonText}>+ Thêm chuyến đi mới</Text>
      </TouchableOpacity>

      <FlatList
        data={trips}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const departure = formatDateTime(item.departureTime);
          const arrival = formatDateTime(item.arrivalTime);

          return (
            <View style={styles.tripCard}>
              <View style={styles.tripHeader}>
                <Text style={styles.routeName}>{item.routeInfo.name}</Text>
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

              <View style={styles.tripDetails}>
                <View style={styles.timeSection}>
                  <Text style={styles.timeText}>{departure.time}</Text>
                  <Text style={styles.dateText}>{departure.date}</Text>
                </View>

                <View style={styles.durationSection}>
                  <Text style={styles.durationText}>→</Text>
                  <Text style={styles.durationTime}>
                    {item.routeInfo.duration}
                  </Text>
                </View>

                <View style={styles.timeSection}>
                  <Text style={styles.timeText}>{arrival.time}</Text>
                  <Text style={styles.dateText}>{arrival.date}</Text>
                </View>
              </View>

              <View style={styles.tripInfo}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Xe:</Text>
                  <Text style={styles.infoValue}>
                    {item.vehicleInfo.plateNumber} -{" "}
                    {item.vehicleInfo.driverName}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Ghế trống:</Text>
                  <Text style={styles.infoValue}>
                    {getAvailableSeatsText(item)}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Giá vé:</Text>
                  <Text style={styles.priceValue}>
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(item.priceBase)}
                  </Text>
                </View>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() =>
                    router.push(`/(admin)/trip-form?id=${item.id}` as any)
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
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text>Chưa có chuyến đi nào</Text>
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
  tripCard: {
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
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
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
  tripDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    padding: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  timeSection: {
    alignItems: "center",
    flex: 1,
  },
  timeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  dateText: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  durationSection: {
    alignItems: "center",
    flex: 1,
  },
  durationText: {
    fontSize: 20,
    color: "#007AFF",
    fontWeight: "bold",
  },
  durationTime: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  tripInfo: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  priceValue: {
    fontSize: 14,
    color: "#E91E63",
    fontWeight: "bold",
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
