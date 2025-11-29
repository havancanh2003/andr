// screens/ConfirmBookingScreen.tsx
import { db } from "@/firebaseConfig";
import { IBooking, IBookingHistory, INotification } from "@/schema/interfaces";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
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
import { useAuth } from "../auth-context";

export default function ConfirmBookingScreen() {
  const { tripId, seats, pickupStop, dropoffStop, calculatedPrice, seatPrice } =
    useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const selectedSeats = JSON.parse(seats as string);
  const [trip, setTrip] = useState<any>(null);
  // const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bookingCode, setBookingCode] = useState<string>("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tripSnap = await get(ref(db, `trips/${tripId}`));
        if (tripSnap.exists()) {
          const tripData = tripSnap.val();
          if (!tripData.bookedSeats) tripData.bookedSeats = [];
          setTrip(tripData);
        }
      } catch (err) {
        console.error(err);
        Alert.alert("Lỗi", "Không thể tải dữ liệu xác nhận.");
      } finally {
        setLoading(false);
      }
    };
    const bookingCode = generateBookingCode(); // Generate mã booking
    setBookingCode(bookingCode);
    fetchData();
  }, [tripId]);

  // Hàm tính giá vé dựa trên điểm đón/trả
  const calculatePrice = (pickup: string, dropoff: string) => {
    if (!trip?.routeInfo?.stops || !pickup || !dropoff) return 0;

    const stops = trip.routeInfo.stops;
    const pickupIndex = stops.findIndex((stop: any) => stop.name === pickup);
    const dropoffIndex = stops.findIndex((stop: any) => stop.name === dropoff);

    if (
      pickupIndex === -1 ||
      dropoffIndex === -1 ||
      pickupIndex >= dropoffIndex
    ) {
      return 0;
    }

    // Tính tổng giá từ điểm đón đến điểm trả
    let totalPrice = 0;
    for (let i = pickupIndex; i < dropoffIndex; i++) {
      totalPrice += stops[i].priceToNext;
    }

    return totalPrice;
  };

  const getSeatPrice = () => {
    return seatPrice ? parseInt(seatPrice as string) : 0;
  };

  const getTotalPrice = () => {
    return calculatedPrice ? parseInt(calculatedPrice as string) : 0;
  };

  // Thêm hàm generate mã booking
  const generateBookingCode = () => {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, ""); // YYYYMMDD
    const randomNum = Math.floor(Math.random() * 90 + 10); // Random 10-99
    return `BK${dateStr}${randomNum}`;
  };

  // Cập nhật phần handleConfirm
  const handleConfirm = async () => {
    if (!trip || !user) return;
    setSaving(true);

    try {
      const seatPriceValue = getSeatPrice();
      const totalPriceValue = getTotalPrice();

      for (const seat of selectedSeats) {
        // === 1. Tạo bản ghi booking ===
        const bookingRef = push(ref(db, "bookings"));
        const newBookingId = bookingRef.key as string;
        const convTripId = typeof tripId === "string" ? tripId : tripId[0];
        const bookingData: IBooking = {
          id: newBookingId,
          bookingCode: bookingCode, // Thêm mã booking
          userId: user.id,
          userInfo: user,
          tripId: convTripId,
          tripInfo: {
            routeName: trip.routeInfo.name,
            vehiclePlate: trip.vehicleInfo.plateNumber,
            departureTime: trip.departureTime,
          },
          seatNumber: seat,
          pickupStop: pickupStop as string,
          dropoffStop: dropoffStop as string,
          price: seatPriceValue,
          totalPrice: seatPriceValue,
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
          bookingCode: bookingCode, // Thêm mã booking vào history
          userId: user.id,
          action: "created",
          description: `Đặt vé ghế ${seat} - Mã: ${bookingCode} trên tuyến ${trip.routeInfo.name} (${pickupStop} → ${dropoffStop})`,
          createdAt: new Date().toISOString(),
        };
        await set(historyRef, history);

        // === 3. Gửi thông báo đến người dùng ===
        const notiRef = push(ref(db, "notifications"));
        const noti: INotification = {
          id: notiRef.key!,
          userId: user.id,
          title: "Đặt vé thành công",
          message: `Bạn đã đặt thành công ghế ${seat} - Mã: ${bookingCode} trên chuyến ${trip.routeInfo.name} từ ${pickupStop} đến ${dropoffStop}.`,
          type: "booking",
          relatedBookingId: newBookingId,
          bookingCode: bookingCode, // Thêm mã booking vào notification
          createdAt: new Date().toISOString(),
          read: false,
        };
        await set(notiRef, noti);
      }

      // === 4. Cập nhật danh sách ghế đã đặt ===
      const updatedSeats = [...(trip.bookedSeats || []), ...selectedSeats];
      await update(ref(db, `trips/${tripId}`), { bookedSeats: updatedSeats });

      Alert.alert(
        "Thành công",
        `Đặt vé thành công! Mã booking: ${bookingCode}`,
        [
          {
            text: "OK",
            onPress: () => router.replace("/(tabs)"),
          },
        ]
      );
    } catch (err) {
      console.error(err);
      Alert.alert("Lỗi", "Không thể hoàn tất đặt vé.");
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang tải thông tin...</Text>
      </View>
    );
  }

  if (!trip || !user)
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Không có dữ liệu xác nhận.</Text>
      </View>
    );

  const seatPriceValue = getSeatPrice();
  const totalPriceValue = getTotalPrice();

  return (
    <>
      <Stack.Screen
        options={{
          title: "Xác nhận đặt vé",
          headerTitleAlign: "center",
        }}
      />
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          {/* <View style={styles.header}>
            <Text style={styles.headerTitle}>Xác nhận đặt vé</Text>
            <Text style={styles.headerSubtitle}>
              Kiểm tra thông tin trước khi xác nhận
            </Text>
          </View> */}

          {/* Trip Info Card */}
          <View style={styles.card}>
            <View
              style={[
                styles.cardHeader,
                {
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                },
              ]}
            >
              <Text style={styles.cardTitle}>Thông tin chuyến đi</Text>
              <Text
                style={[
                  styles.cardTitle,
                  {
                    textDecorationLine: "underline",
                    fontSize: 17,
                    fontStyle: "italic",
                  },
                ]}
              >
                {bookingCode}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tuyến đường:</Text>
              <Text style={styles.infoValue}>{trip.routeInfo.name}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Ngày khởi hành:</Text>
              <Text style={styles.infoValue}>
                {formatDate(trip.departureTime)}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Giờ khởi hành:</Text>
              <Text style={styles.infoValue}>
                {formatTime(trip.departureTime)}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Xe:</Text>
              <Text style={styles.infoValue}>
                {trip.vehicleInfo.type} - {trip.vehicleInfo.plateNumber}
              </Text>
            </View>
          </View>

          {/* Route Info Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Lộ trình</Text>
            </View>

            <View style={styles.routeInfo}>
              <View style={styles.routeStop}>
                <View style={styles.stopDot} />
                <View style={styles.stopContent}>
                  <Text style={styles.stopName}>{pickupStop}</Text>
                  <Text style={styles.stopType}>Điểm đón</Text>
                </View>
              </View>

              <View style={styles.routeLine} />

              <View style={styles.routeStop}>
                <View style={[styles.stopDot, styles.stopDotDestination]} />
                <View style={styles.stopContent}>
                  <Text style={styles.stopName}>{dropoffStop}</Text>
                  <Text style={styles.stopType}>Điểm trả</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Seat Info Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Thông tin ghế</Text>
            </View>

            <View style={styles.seatInfo}>
              <View style={styles.seatRow}>
                <Text style={styles.seatLabel}>Ghế đã chọn:</Text>
                <View style={styles.seatBadges}>
                  {selectedSeats.map((seat: number) => (
                    <View key={seat} style={styles.seatBadge}>
                      <Text style={styles.seatBadgeText}>{seat}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.seatRow}>
                <Text style={styles.seatLabel}>Số lượng:</Text>
                <Text style={styles.seatValue}>{selectedSeats.length} ghế</Text>
              </View>

              <View style={styles.seatRow}>
                <Text style={styles.seatLabel}>Giá vé/ghế:</Text>
                <Text style={styles.seatValue}>
                  {seatPriceValue.toLocaleString("vi-VN")} đ
                </Text>
              </View>
            </View>
          </View>

          {/* User Info Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Thông tin hành khách</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Họ tên:</Text>
              <Text style={styles.infoValue}>{user.name}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Số điện thoại:</Text>
              <Text style={styles.infoValue}>{user.phone}</Text>
            </View>
          </View>

          {/* Payment Summary Card */}
          <View style={[styles.card, styles.paymentCard, { marginBottom: 30 }]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Tổng thanh toán</Text>
            </View>

            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Tổng tiền:</Text>
              <Text style={styles.paymentValue}>
                {totalPriceValue.toLocaleString("vi-VN")} đ
              </Text>
            </View>

            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Trạng thái:</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Chưa thanh toán</Text>
              </View>
            </View>

            <View style={styles.paymentNote}>
              <Text style={styles.noteText}>
                💡 Thanh toán sẽ được thực hiện khi lên xe hoặc qua ví điện tử
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, styles.backButton]}
            onPress={() => router.back()}
            disabled={saving}
          >
            <Text style={styles.backButtonText}>Quay lại</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              styles.confirmButton,
              saving && styles.disabledButton,
            ]}
            disabled={saving}
            onPress={handleConfirm}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.confirmButtonText}>Xác nhận đặt vé</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  paymentCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#007AFF",
  },
  cardHeader: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1a1a1a",
    flex: 1,
    textAlign: "right",
  },
  routeInfo: {
    marginVertical: 8,
  },
  routeStop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  stopDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#007AFF",
    marginRight: 12,
  },
  stopDotDestination: {
    backgroundColor: "#4CAF50",
  },
  stopContent: {
    flex: 1,
  },
  stopName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1a1a1a",
    marginBottom: 2,
  },
  stopType: {
    fontSize: 12,
    color: "#666",
  },
  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: "#007AFF",
    marginLeft: 5,
    marginBottom: 8,
  },
  seatInfo: {
    marginVertical: 8,
  },
  seatRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  seatLabel: {
    fontSize: 14,
    color: "#666",
  },
  seatValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1a1a1a",
  },
  seatBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    flex: 1,
  },
  seatBadge: {
    backgroundColor: "#007AFF",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 4,
    marginBottom: 4,
  },
  seatBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  paymentLabel: {
    fontSize: 16,
    color: "#666",
  },
  paymentValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#E53935",
  },
  statusBadge: {
    backgroundColor: "#FFF3E0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FF9800",
  },
  paymentNote: {
    marginTop: 12,
    padding: 12,
    backgroundColor: "#E3F2FD",
    borderRadius: 8,
  },
  noteText: {
    fontSize: 12,
    color: "#1976D2",
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  confirmButton: {
    backgroundColor: "#007AFF",
  },
  disabledButton: {
    opacity: 0.6,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
});
