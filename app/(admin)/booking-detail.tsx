// app/admin/booking-detail.tsx
import { db } from "@/firebaseConfig";
import { IBooking, INotification } from "@/schema/interfaces";
import { useLocalSearchParams, useRouter } from "expo-router";
import { get, onValue, push, ref, set, update } from "firebase/database";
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

export default function BookingDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [booking, setBooking] = useState<IBooking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const bookingRef = ref(db, `bookings/${id}`);
      onValue(bookingRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setBooking({ ...data, id: id as string });
        }
        setLoading(false);
      });
    }
  }, [id]);

  const handleConfirm = () => {
    Alert.alert("Xác nhận vé", "Bạn có chắc chắn muốn xác nhận vé này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xác nhận",
        onPress: () => updateBookingStatus("confirmed"),
      },
    ]);
  };

  const handleCancel = () => {
    Alert.alert("Hủy vé", "Bạn có chắc chắn muốn hủy vé này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Hủy vé",
        style: "destructive",
        onPress: () => updateBookingStatus("cancelled"),
      },
    ]);
  };

  const updateBookingStatus = async (newStatus: "confirmed" | "cancelled") => {
    if (!booking) return;

    try {
      const bookingRef = ref(db, `bookings/${booking.id}`);
      const updates: any = {
        bookingStatus: newStatus,
      };

      if (newStatus === "cancelled") {
        // updates.paymentStatus = "refunded";

        // Cập nhật lại danh sách ghế đã đặt trong trip
        const tripRef = ref(db, `trips/${booking.tripId}`);
        const tripSnapshot = await get(tripRef);

        if (tripSnapshot.exists()) {
          const tripData = tripSnapshot.val();
          if (tripData.bookedSeats && Array.isArray(tripData.bookedSeats)) {
            // Lọc bỏ ghế đã hủy khỏi danh sách bookedSeats
            const updatedBookedSeats = tripData.bookedSeats.filter(
              (seat: number) => seat !== booking.seatNumber
            );

            // Cập nhật lại danh sách ghế đã đặt
            await update(tripRef, {
              bookedSeats: updatedBookedSeats,
            });
          }
        }
      }

      await update(bookingRef, updates);
      if (newStatus === "cancelled") {
        // Gửi thông báo cho người dùng
        const notiRef = push(ref(db, "notifications"));
        const noti: INotification = {
          id: notiRef.key!,
          userId: booking.userId,
          title: "Vé đã bị hủy",
          message: `Vé mã ${booking.bookingCode} trên chuyến ${booking.tripInfo.routeName} đã bị hủy. Số tiền sẽ được hoàn lại (nếu đã thanh toán).`,
          type: "booking",
          relatedBookingId: booking.id,
          bookingCode: booking.bookingCode,
          createdAt: new Date().toISOString(),
          read: false,
        };
        await set(notiRef, noti);
      }
      Alert.alert(
        "Thành công",
        `Đã cập nhật trạng thái vé thành ${
          newStatus === "confirmed" ? "Đã xác nhận" : "Đã hủy"
        }`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert("Lỗi", "Không thể cập nhật trạng thái vé");
      console.error(error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "#4CAF50";
      case "pending":
        return "#FF9800";
      case "cancelled":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "#4CAF50";
      case "unpaid":
        return "#FF9800";
      case "refunded":
        return "#9C27B0";
      default:
        return "#666";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) => {
    return amount
      ? new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
        }).format(amount)
      : "";
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang tải thông tin vé...</Text>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Không tìm thấy thông tin vé</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header với mã vé và trạng thái */}
      <View style={styles.header}>
        <Text style={styles.bookingCode}>{booking.bookingCode}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(booking.bookingStatus) },
          ]}
        >
          <Text style={styles.statusText}>
            {booking.bookingStatus === "confirmed"
              ? "Đã xác nhận"
              : booking.bookingStatus === "pending"
              ? "Chờ xác nhận"
              : "Đã hủy"}
          </Text>
        </View>
      </View>

      {/* Thông tin chuyến đi */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin chuyến đi</Text>
        <InfoRow label="Tuyến đường" value={booking.tripInfo.routeName} />
        <InfoRow label="Biển số xe" value={booking.tripInfo.vehiclePlate} />
        <InfoRow
          label="Giờ khởi hành"
          value={formatDate(booking.tripInfo.departureTime)}
        />
        <InfoRow label="Điểm đón" value={booking.pickupStop} />
        <InfoRow label="Điểm trả" value={booking.dropoffStop} />
        <InfoRow label="Ghế số" value={booking.seatNumber.toString()} />
      </View>

      {/* Thông tin khách hàng */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
        <InfoRow label="Họ tên" value={booking.userInfo.name} />
        <InfoRow label="Email" value={booking.userInfo.email} />
        <InfoRow label="SĐT" value={booking.userInfo.phone} />
      </View>

      {/* Thông tin thanh toán */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin thanh toán</Text>
        <InfoRow label="Giá vé" value={formatCurrency(booking.price)} />
        <InfoRow label="Tổng tiền" value={formatCurrency(booking.totalPrice)} />
        <View style={styles.paymentStatus}>
          <Text style={styles.infoLabel}>Trạng thái thanh toán:</Text>
          <View
            style={[
              styles.paymentBadge,
              { backgroundColor: getPaymentStatusColor(booking.paymentStatus) },
            ]}
          >
            <Text style={styles.paymentText}>
              {booking.paymentStatus === "paid"
                ? "Đã thanh toán"
                : booking.paymentStatus === "unpaid"
                ? "Chưa thanh toán"
                : "Đã hoàn tiền"}
            </Text>
          </View>
        </View>
        <InfoRow label="Thời gian đặt" value={formatDate(booking.bookedAt)} />
      </View>

      {/* Actions */}
      {booking.bookingStatus !== "cancelled" && (
        <View style={styles.actions}>
          {booking.bookingStatus === "pending" && (
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirm}
            >
              <Text style={styles.confirmButtonText}>Xác nhận vé</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>Hủy vé</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  header: {
    backgroundColor: "#fff",
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  bookingCode: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  section: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 15,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    flex: 2,
    textAlign: "right",
  },
  paymentStatus: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  paymentText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    padding: 15,
    gap: 10,
  },
  confirmButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    flex: 1,
  },
  confirmButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    backgroundColor: "#F44336",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    flex: 1,
  },
  cancelButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
