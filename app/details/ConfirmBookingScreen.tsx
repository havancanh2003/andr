// screens/ConfirmBookingScreen.tsx
import { db } from "@/firebaseConfig";
import { IBookingHistory, INotification } from "@/schema/interfaces";
import { useLocalSearchParams, useRouter } from "expo-router";
import { get, push, ref, set, update } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function ConfirmBookingScreen() {
  const { tripId, seats } = useLocalSearchParams();
  const router = useRouter();
  const selectedSeats = JSON.parse(seats as string);
  const [trip, setTrip] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tripSnap = await get(ref(db, `trips/${tripId}`));
        if (tripSnap.exists()) {
          const tripData = tripSnap.val();
          if (!tripData.bookedSeats) tripData.bookedSeats = [];
          setTrip(tripData);
        }

        const userSnap = await get(ref(db, "users/user_001"));
        if (userSnap.exists()) setUser(userSnap.val());
      } catch (err) {
        console.error(err);
        Alert.alert("Lỗi", "Không thể tải dữ liệu xác nhận.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [tripId]);

  const handleConfirm = async () => {
    if (!trip || !user) return;
    setSaving(true);

    try {
        for (const seat of selectedSeats) {
        // === 1. Tạo bản ghi booking ===
        const bookingRef = push(ref(db, "bookings"));
        const newBookingId = bookingRef.key as string;

        const bookingData = {
            id: newBookingId,
            userId: user.id,
            userInfo: user,
            tripId,
            tripInfo: {
            routeName: trip.routeInfo.name,
            vehiclePlate: trip.vehicleInfo.plateNumber,
            departureTime: trip.departureTime,
            },
            seatNumber: seat,
            pickupStop: trip.routeInfo.stops[0]?.name || "Điểm đầu",
            dropoffStop:
            trip.routeInfo.stops[trip.routeInfo.stops.length - 1]?.name || "Điểm cuối",
            price: trip.priceBase,
            paymentStatus: "unpaid",
            bookingStatus: "confirmed",
            bookedAt: new Date().toISOString(),
        };

        await set(bookingRef, bookingData);

        // === 2. Ghi lịch sử đặt vé ===
        const historyRef = push(ref(db, "bookingHistories"));
        const history: IBookingHistory = {
            id: historyRef.key!,
            bookingId: newBookingId,
            userId: user.id,
            action: "created",
            description: `Đặt vé ghế ${seat} trên tuyến ${trip.routeInfo.name}`,
            createdAt: new Date().toISOString(),
        };
        await set(historyRef, history);

        // === 3. Gửi thông báo đến người dùng ===
        const notiRef = push(ref(db, "notifications"));
        const noti: INotification = {
            id: notiRef.key!,
            userId: user.id,
            title: "Đặt vé thành công",
            message: `Bạn đã đặt thành công ghế ${seat} trên chuyến ${trip.routeInfo.name}.`,
            type: "booking",
            relatedBookingId: newBookingId,
            createdAt: new Date().toISOString(),
            read: false,
        };
        await set(notiRef, noti);
        }

        // === 4. Cập nhật danh sách ghế đã đặt ===
        const updatedSeats = [...(trip.bookedSeats || []), ...selectedSeats];
        await update(ref(db, `trips/${tripId}`), { bookedSeats: updatedSeats });

        Alert.alert("Thành công", "Bạn đã đặt vé thành công!");
        router.replace("/"); // quay về trang chính
    } catch (err) {
        console.error(err);
        Alert.alert("Lỗi", "Không thể hoàn tất đặt vé.");
    } finally {
        setSaving(false);
    }
    };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Đang tải thông tin...</Text>
      </View>
    );
  }

  if (!trip || !user)
    return <Text style={{ textAlign: "center", marginTop: 100 }}>Không có dữ liệu xác nhận.</Text>;

  const total = selectedSeats.length * trip.priceBase;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Xác nhận đặt vé</Text>

      {/* Trip Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Thông tin chuyến</Text>
        <View style={styles.rowBetween}>
          <Text>Tuyến:</Text>
          <Text style={styles.bold}>{trip.routeInfo.name}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text>Xe:</Text>
          <Text>{trip.vehicleInfo.type} - {trip.vehicleInfo.plateNumber}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text>Thời gian khởi hành:</Text>
          <Text>{new Date(trip.departureTime).toLocaleString("vi-VN")}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text>Ghế chọn:</Text>
          <Text style={styles.bold}>{selectedSeats.join(", ")}</Text>
        </View>
      </View>

      {/* User Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
        <View style={styles.rowBetween}>
          <Text>Họ tên:</Text>
          <Text style={styles.bold}>{user.name}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text>Số điện thoại:</Text>
          <Text style={styles.bold}>{user.phone}</Text>
        </View>
      </View>

      {/* Payment Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Thanh toán</Text>
        <View style={styles.rowBetween}>
          <Text>Giá vé:</Text>
          <Text>{trip.priceBase.toLocaleString("vi-VN")} đ</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text>Số ghế:</Text>
          <Text>{selectedSeats.length}</Text>
        </View>
        <View style={[styles.rowBetween, { marginTop: 8 }]}>
          <Text style={styles.bold}>Tổng cộng:</Text>
          <Text style={[styles.bold, { color: "red" }]}>
            {total.toLocaleString("vi-VN")} đ
          </Text>
        </View>
        <View style={[styles.rowBetween, { marginTop: 8 }]}>
          <Text>Trạng thái:</Text>
          <Text style={{ color: "#FFA500", fontWeight: "600" }}>Chưa thanh toán</Text>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#ccc" }]}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Quay lại</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#007AFF" }]}
          disabled={saving}
          onPress={handleConfirm}
        >
          <Text style={styles.buttonText}>{saving ? "Đang xử lý..." : "Xác nhận đặt vé"}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB", padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { fontSize: 20, fontWeight: "700", marginBottom: 12, textAlign: "center" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  sectionTitle: { fontWeight: "600", marginBottom: 8, fontSize: 15 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", marginVertical: 4 },
  bold: { fontWeight: "700" },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 30,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 4,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
});
