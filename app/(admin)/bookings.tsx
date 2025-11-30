import {
  addNotification,
  getAllBookingsWithDetails,
  getTripById,
  updateBookingStatus,
  updateTripSeats,
} from "@/schema/databaseService";
import { IBooking, INotification } from "@/schema/interfaces";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { generateId } from "../utils/hash";

type BookingStatus = "pending" | "confirmed" | "cancelled";
type PaymentStatus = "unpaid" | "paid" | "refunded";

export default function BookingsManagement() {
  const router = useRouter();
  const [bookings, setBookings] = useState<IBooking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<IBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>(
    "all"
  );
  const [paymentFilter, setPaymentFilter] = useState<"all" | PaymentStatus>(
    "all"
  );

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [bookings, searchQuery, statusFilter, paymentFilter]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      // Lấy tất cả bookings từ SQLite
      const bookingsList = await getAllBookingsWithDetails();

      // Sắp xếp theo thời gian đặt (mới nhất trước)
      bookingsList.sort(
        (a, b) =>
          new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime()
      );

      setBookings(bookingsList);
    } catch (error) {
      console.error("Error loading bookings:", error);
      Alert.alert("Lỗi", "Không thể tải danh sách vé");
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterBookings = () => {
    let filtered = bookings;

    // Lọc theo từ khóa tìm kiếm
    if (searchQuery) {
      filtered = filtered.filter(
        (booking) =>
          booking.bookingCode
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          booking.userInfo.name
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          booking.tripInfo.routeName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
      );
    }

    // Lọc theo trạng thái đặt
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (booking) => booking.bookingStatus === statusFilter
      );
    }

    // Lọc theo trạng thái thanh toán
    if (paymentFilter !== "all") {
      filtered = filtered.filter(
        (booking) => booking.paymentStatus === paymentFilter
      );
    }

    setFilteredBookings(filtered);
  };

  const handleConfirmBooking = (bookingId: string) => {
    Alert.alert("Xác nhận vé", "Bạn có chắc chắn muốn xác nhận vé này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xác nhận",
        onPress: () => updateBookingStatusInDB(bookingId, "confirmed"),
      },
    ]);
  };

  const handleCancelBooking = (bookingId: string) => {
    Alert.alert("Hủy vé", "Bạn có chắc chắn muốn hủy vé này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Hủy vé",
        style: "destructive",
        onPress: () => updateBookingStatusInDB(bookingId, "cancelled"),
      },
    ]);
  };

  const updateBookingStatusInDB = async (
    bookingId: string,
    newStatus: BookingStatus
  ) => {
    try {
      const booking = bookings.find((b) => b.id === bookingId);
      if (!booking) {
        Alert.alert("Lỗi", "Không tìm thấy thông tin vé");
        return;
      }

      // Cập nhật trạng thái booking trong SQLite
      await updateBookingStatus(bookingId, newStatus);

      if (newStatus === "cancelled") {
        // Cập nhật lại danh sách ghế đã đặt trong trip
        const trip = await getTripById(booking.tripId);
        if (trip && Array.isArray(trip.bookedSeats)) {
          // Lọc bỏ ghế đã hủy khỏi danh sách bookedSeats
          const updatedBookedSeats = trip.bookedSeats.filter(
            (seat: number) => seat !== booking.seatNumber
          );

          // Cập nhật lại danh sách ghế đã đặt và tăng availableSeats
          const newAvailableSeats = trip.availableSeats + 1;
          await updateTripSeats(
            booking.tripId,
            updatedBookedSeats,
            newAvailableSeats
          );
        }

        // Gửi thông báo cho người dùng
        const notification: INotification = {
          id: generateId(),
          userId: booking.userId,
          title: "Vé đã bị hủy",
          message: `Vé mã ${booking.bookingCode} trên chuyến ${booking.tripInfo.routeName} đã bị hủy. Số tiền sẽ được hoàn lại (nếu đã thanh toán).`,
          type: "booking",
          relatedBookingId: booking.id,
          bookingCode: booking.bookingCode,
          createdAt: new Date().toISOString(),
          read: false,
        };
        await addNotification(notification);
      }

      Alert.alert(
        "Thành công",
        `Đã cập nhật trạng thái vé thành ${getStatusText(newStatus)}`
      );

      // Tải lại danh sách
      await loadBookings();
    } catch (error) {
      console.error("Error updating booking status:", error);
      Alert.alert("Lỗi", "Không thể cập nhật trạng thái vé");
    }
  };

  const getStatusColor = (status: BookingStatus) => {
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

  const getPaymentStatusColor = (status: PaymentStatus) => {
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

  const getStatusText = (status: BookingStatus) => {
    switch (status) {
      case "confirmed":
        return "Đã xác nhận";
      case "pending":
        return "Chờ xác nhận";
      case "cancelled":
        return "Đã hủy";
      default:
        return status;
    }
  };

  const getPaymentStatusText = (status: PaymentStatus) => {
    switch (status) {
      case "paid":
        return "Đã thanh toán";
      case "unpaid":
        return "Chưa thanh toán";
      case "refunded":
        return "Đã hoàn tiền";
      default:
        return status;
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
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadBookings();
  };

  const renderBookingItem = ({ item }: { item: IBooking }) => (
    <TouchableOpacity
      style={styles.bookingCard}
      onPress={() =>
        router.push(`/(admin)/booking-detail?id=${item.id}` as any)
      }
    >
      <View style={styles.bookingHeader}>
        <Text style={styles.bookingCode}>{item.bookingCode}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.bookingStatus) },
          ]}
        >
          <Text style={styles.statusText}>
            {getStatusText(item.bookingStatus)}
          </Text>
        </View>
      </View>

      <View style={styles.bookingInfo}>
        <Text style={styles.routeName}>{item.tripInfo.routeName}</Text>
        <Text style={styles.passengerName}>Khách: {item.userInfo.name}</Text>
        <Text style={styles.detailText}>Ghế: {item.seatNumber}</Text>
        <Text style={styles.detailText}>
          Lên: {item.pickupStop} → Xuống: {item.dropoffStop}
        </Text>
        <Text style={styles.detailText}>
          Khởi hành: {formatDate(item.tripInfo.departureTime)}
        </Text>
        <Text style={styles.detailText}>Giá: {formatCurrency(item.price)}</Text>
      </View>

      <View style={styles.bookingFooter}>
        <View
          style={[
            styles.paymentBadge,
            { backgroundColor: getPaymentStatusColor(item.paymentStatus) },
          ]}
        >
          <Text style={styles.paymentText}>
            {getPaymentStatusText(item.paymentStatus)}
          </Text>
        </View>

        <View style={styles.actionButtons}>
          {item.bookingStatus === "pending" && (
            <TouchableOpacity
              style={[styles.actionButton, styles.confirmButton]}
              onPress={() => handleConfirmBooking(item.id)}
            >
              <Text style={styles.buttonText}>Xác nhận</Text>
            </TouchableOpacity>
          )}

          {item.bookingStatus !== "cancelled" && (
            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => handleCancelBooking(item.id)}
            >
              <Text style={styles.buttonText}>Hủy vé</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search và Filter */}
      <View style={styles.filterContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm theo mã vé, tên khách..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Trạng thái:</Text>
          <View style={styles.filterButtons}>
            {(["all", "pending", "confirmed", "cancelled"] as const).map(
              (status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.filterButton,
                    statusFilter === status && styles.filterButtonActive,
                  ]}
                  onPress={() => setStatusFilter(status)}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      statusFilter === status && styles.filterButtonTextActive,
                    ]}
                  >
                    {status === "all" ? "Tất cả" : getStatusText(status)}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>
        </View>

        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Thanh toán:</Text>
          <View style={styles.filterButtons}>
            {(["all", "unpaid", "paid", "refunded"] as const).map((payment) => (
              <TouchableOpacity
                key={payment}
                style={[
                  styles.filterButton,
                  paymentFilter === payment && styles.filterButtonActive,
                ]}
                onPress={() => setPaymentFilter(payment)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    paymentFilter === payment && styles.filterButtonTextActive,
                  ]}
                >
                  {payment === "all" ? "Tất cả" : getPaymentStatusText(payment)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Danh sách vé */}
      <FlatList
        data={filteredBookings}
        renderItem={renderBookingItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Không có vé nào</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
  },
  filterContainer: {
    backgroundColor: "#fff",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  searchInput: {
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  filterRow: {
    alignItems: "flex-start",
    marginBottom: 10,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    width: 80,
  },
  filterButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 5,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: "#f8f9fa",
    marginRight: 8,
    marginBottom: 5,
  },
  filterButtonActive: {
    backgroundColor: "#007AFF",
  },
  filterButtonText: {
    fontSize: 12,
    color: "#666",
  },
  filterButtonTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  listContainer: {
    padding: 15,
  },
  bookingCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  bookingCode: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  bookingInfo: {
    marginBottom: 10,
  },
  routeName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#007AFF",
    marginBottom: 4,
  },
  passengerName: {
    fontSize: 14,
    color: "#333",
    marginBottom: 2,
  },
  detailText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  bookingFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 10,
  },
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  paymentText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  actionButtons: {
    flexDirection: "row",
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 8,
  },
  confirmButton: {
    backgroundColor: "#4CAF50",
  },
  cancelButton: {
    backgroundColor: "#F44336",
  },
  buttonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
});
