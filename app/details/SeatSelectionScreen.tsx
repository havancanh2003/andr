// screens/SeatSelectionScreen.tsx
import { db } from "@/firebaseConfig";
import { useLocalSearchParams, useRouter } from "expo-router";
import { get, ref } from "firebase/database";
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

export default function SeatSelectionScreen() {
  const { tripId } = useLocalSearchParams();
  const router = useRouter();
  const [trip, setTrip] = useState<any>(null);
  const [vehicle, setVehicle] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const tripSnap = await get(ref(db, `trips/${tripId}`));
        if (tripSnap.exists()) {
          const tripData = tripSnap.val();
          setTrip(tripData);

          const vehicleSnap = await get(
            ref(db, `vehicles/${tripData.vehicleId}`)
          );
          if (vehicleSnap.exists()) {
            setVehicle(vehicleSnap.val());
          }
        }
      } catch (e) {
        Alert.alert("Lỗi", "Không thể tải dữ liệu chuyến xe.");
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [tripId]);

  const toggleSeat = (seatNumber: number) => {
    if ((trip.bookedSeats || []).includes(seatNumber)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatNumber)
        ? prev.filter((s) => s !== seatNumber)
        : [...prev, seatNumber]
    );
  };

  const total = selectedSeats.length * trip?.priceBase || 0;

  const handleBooking = async () => {
    router.push({
      pathname: "/details/ConfirmBookingScreen",
      params: {
        tripId,
        seats: JSON.stringify(selectedSeats),
      },
    });
    // if (!trip || selectedSeats.length === 0) return;
    // setBooking(true);

    // try {
    //   const userId = "user_001"; // giả định user đăng nhập
    //   const userSnap = await get(ref(db, `users/${userId}`));
    //   const userInfo = userSnap.exists() ? userSnap.val() : null;

    //   for (const seat of selectedSeats) {
    //     const newBookingRef = push(ref(db, "bookings"));
    //     await set(newBookingRef, {
    //       id: newBookingRef.key,
    //       userId,
    //       userInfo,
    //       tripId,
    //       tripInfo: {
    //         routeName: trip.routeInfo.name,
    //         vehiclePlate: trip.vehicleInfo.plateNumber,
    //         departureTime: trip.departureTime,
    //       },
    //       seatNumber: seat,
    //       pickupStop: trip.routeInfo.stops[0]?.name || "Điểm đầu",
    //       dropoffStop:
    //         trip.routeInfo.stops[trip.routeInfo.stops.length - 1]?.name || "Điểm cuối",
    //       price: trip.priceBase,
    //       paymentStatus: "unpaid",
    //       bookingStatus: "confirmed",
    //       bookedAt: new Date().toISOString(),
    //     });
    //   }

    //   // cập nhật danh sách ghế đã đặt của trip
    //   const updatedSeats = [...trip.bookedSeats, ...selectedSeats];
    //   await update(ref(db, `trips/${tripId}`), { bookedSeats: updatedSeats });

    //   Alert.alert("Thành công", "Đặt chỗ thành công!");
    //   router.back();
    // } catch (err) {
    //   console.error(err);
    //   Alert.alert("Lỗi", "Không thể đặt chỗ, vui lòng thử lại.");
    // } finally {
    //   setBooking(false);
    // }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  if (!trip || !vehicle)
    return (
      <Text style={{ textAlign: "center", marginTop: 100 }}>
        Không tìm thấy dữ liệu.
      </Text>
    );

  return (
    <View style={styles.container}>
      {/* Header */}
      {/* <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: "#007AFF" }}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Chọn ghế</Text>
        <View />
      </View> */}
      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.seat,
              { backgroundColor: "#eee", width: 25, height: 25 },
            ]}
          />
          <Text style={styles.legendText}>Ghế trống</Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.seat,
              { backgroundColor: "#4CAF50", width: 25, height: 25 },
            ]}
          />
          <Text style={styles.legendText}>Ghế đang chọn</Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.seat,
              { backgroundColor: "#888", width: 25, height: 25 },
            ]}
          />
          <Text style={styles.legendText}>Ghế đã đặt</Text>
        </View>
      </View>

      {/* Seat Layout */}
      <ScrollView contentContainerStyle={styles.seatArea}>
        {/* Hàng đầu tiên: icon vô lăng */}
        {/* <View style={styles.driverRow}>
          <Text style={{ fontSize: 40 }}>🛞</Text> */}
        {/* <Image
            source={{
              uri: "https://cdn-icons-png.flaticon.com/512/1048/1048314.png",
            }}
            style={{ width: 40, height: 40 }}
          /> */}
        {/* </View> */}
        <View style={styles.driverRow}>
          {/* Cột 1 & 2: Vị trí vô lăng */}
          <View style={styles.side}>
            <Text style={{ fontSize: 40 }}>🛞</Text>
          </View>
          {/* Lối đi */}
          <View style={styles.aisle} />
          {/* Cột 3 & 4: Khoảng trống còn lại */}
          <View style={styles.side}>
            {/* Khoảng trống để căn chỉnh vô lăng sang trái */}
          </View>
        </View>
        {/* Các hàng ghế */}
        {(() => {
          // nhóm ghế theo hàng
          const rows: any = {};
          vehicle.seatLayout.forEach((seat: any) => {
            if (!rows[seat.row]) rows[seat.row] = [];
            rows[seat.row].push(seat);
          });

          return Object.keys(rows).map((rowKey) => {
            const seatsInRow = rows[rowKey];
            // chia ghế thành 2 bên (trái - phải)
            const leftSide = seatsInRow.filter((s: any) => s.column <= 2);
            const rightSide = seatsInRow.filter((s: any) => s.column > 2);

            return (
              <View key={rowKey} style={styles.row}>
                {/* Bên trái */}
                <View style={styles.side}>
                  {leftSide.map((seat: any) => {
                    const isBooked = (trip.bookedSeats || []).includes(
                      seat.seatNumber
                    );
                    const isSelected = selectedSeats.includes(seat.seatNumber);
                    return (
                      <TouchableOpacity
                        key={seat.seatNumber}
                        style={[
                          styles.seat,
                          isBooked && { backgroundColor: "#999" },
                          isSelected && { backgroundColor: "#4CAF50" },
                        ]}
                        disabled={isBooked}
                        onPress={() => toggleSeat(seat.seatNumber)}
                      >
                        <Text style={styles.seatText}>{seat.seatNumber}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Lối đi */}
                <View style={styles.aisle} />

                {/* Bên phải */}
                <View style={styles.side}>
                  {rightSide.map((seat: any) => {
                    const isBooked = (trip.bookedSeats || []).includes(
                      seat.seatNumber
                    );
                    const isSelected = selectedSeats.includes(seat.seatNumber);
                    return (
                      <TouchableOpacity
                        key={seat.seatNumber}
                        style={[
                          styles.seat,
                          isBooked && { backgroundColor: "#999" },
                          isSelected && { backgroundColor: "#4CAF50" },
                        ]}
                        disabled={isBooked}
                        onPress={() => toggleSeat(seat.seatNumber)}
                      >
                        <Text style={styles.seatText}>{seat.seatNumber}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            );
          });
        })()}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.selectedContainer}>
          <View style={styles.selectedContainer2}>
            <Text style={styles.footerLabel}>Ghế đã chọn:</Text>

            {selectedSeats.length > 0 ? (
              <View style={styles.selectedSeatsContainer}>
                {selectedSeats.map((seat) => (
                  <View key={seat} style={styles.selectedSeatButton}>
                    <Text style={styles.selectedSeatText}>{seat}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={{}}>—</Text>
            )}
          </View>
          <View style={{ width: "30%" }}>
            <Text style={[styles.totalText, { color: "#333" }]}>Tổng tiền</Text>
            <Text style={styles.totalText}>
              {total.toLocaleString("vi-VN")}
            </Text>
          </View>
        </View>

        {/* Nút Tiếp tục full width */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            { opacity: selectedSeats.length === 0 ? 0.5 : 1 },
          ]}
          disabled={selectedSeats.length === 0 || booking}
          onPress={handleBooking}
        >
          <Text style={styles.continueButtonText}>
            {booking ? "Đang đặt..." : "Tiếp tục"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  title: { fontSize: 18, fontWeight: "700" },
  legend: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
    borderBottomWidth: 1,
    paddingBottom: 5,
    borderRadius: 20,
    borderColor: "#908c8cff",
  },
  legendItem: { flexDirection: "row", alignItems: "center" },
  legendText: { marginLeft: 6 },
  //
  emptySpace: {
    flex: 3, // chừa chỗ bên phải
  },
  seatArea: {
    paddingVertical: 10,
    alignItems: "stretch", // Thay đổi: Đảm bảo các hàng chiếm toàn bộ chiều ngang
    // paddingHorizontal: 20, // Thêm padding ngang cho đẹp
  },
  driverRow: {
    alignItems: "flex-start",
    marginBottom: 12,
    marginLeft: 15,
    flexDirection: "row",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingLeft: 13,
    paddingRight: 13,
  },
  side: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  aisle: {
    width: 30, // lối đi giữa 2 dãy
  },
  seat: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },
  seatText: {
    fontWeight: "600",
  },
  seatGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  // seatText: { fontWeight: "bold" },
  footer: {
    borderTopWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
  },

  selectedContainer: {
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  selectedContainer2: {
    width: "70%",
  },

  footerLabel: {
    fontWeight: "600",
    fontSize: 15,
    marginBottom: 6,
  },

  selectedSeatsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },

  selectedSeatButton: {
    backgroundColor: "#1E90FF",
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  selectedSeatText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  totalText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "red",
    textAlign: "right",
  },

  continueButton: {
    backgroundColor: "#1E90FF",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    width: "100%", // 👈 full width
  },

  continueButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
