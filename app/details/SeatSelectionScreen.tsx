// screens/SeatSelectionScreen.tsx
import { db } from "@/firebaseConfig";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { get, ref } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../auth-context";

export default function SeatSelectionScreen() {
  const { tripId } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState<any>(null);
  const [vehicle, setVehicle] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const [pickupStop, setPickupStop] = useState<string>("");
  const [dropoffStop, setDropoffStop] = useState<string>("");
  const [showStopsModal, setShowStopsModal] = useState(false);
  const [calculatedPrice, setCalculatedPrice] = useState(0);

  const calculatePrice = (pickup: string, dropoff: string) => {
    if (!trip?.routeInfo?.stops || !pickup || !dropoff) return 0;

    const stops = trip.routeInfo.stops;
    const pickupStop = stops.find((stop: any) => stop.name === pickup);
    const dropoffStop = stops.find((stop: any) => stop.name === dropoff);

    if (!pickupStop || !dropoffStop || pickupStop.order >= dropoffStop.order) {
      return 0;
    }

    // Nếu có accumulatedPrice
    if (
      pickupStop.accumulatedPrice !== undefined &&
      dropoffStop.accumulatedPrice !== undefined
    ) {
      return dropoffStop.accumulatedPrice - pickupStop.accumulatedPrice;
    }

    // Fallback: tính thủ công
    let totalPrice = 0;
    const pickupIndex = stops.findIndex((stop: any) => stop.name === pickup);
    const dropoffIndex = stops.findIndex((stop: any) => stop.name === dropoff);

    for (let i = pickupIndex; i < dropoffIndex; i++) {
      totalPrice += stops[i].priceToNext;
    }

    return totalPrice;
  };

  // Cập nhật total khi chọn ghế và điểm đón/trả
  useEffect(() => {
    if (pickupStop && dropoffStop) {
      const basePrice = calculatePrice(pickupStop, dropoffStop);
      setCalculatedPrice(basePrice * selectedSeats.length);
    } else {
      setCalculatedPrice(0);
    }
  }, [pickupStop, dropoffStop, selectedSeats.length]);
  // Modal chọn điểm đón/trả
  // const StopsSelectionModal = () => (
  //   <Modal
  //     animationType="slide"
  //     transparent={true}
  //     visible={showStopsModal}
  //     onRequestClose={() => setShowStopsModal(false)}
  //   >
  //     <View style={styles.modalOverlay}>
  //       <View style={[styles.modalContent, styles.stopsModalContent]}>
  //         <Text style={styles.modalTitle}>Chọn điểm đón & điểm trả</Text>

  //         <TouchableOpacity
  //           style={styles.modalClose}
  //           onPress={() => setShowStopsModal(false)}
  //         >
  //           <Ionicons name="close" size={24} color="#666" />
  //         </TouchableOpacity>

  //         {/* Chọn điểm đón */}
  //         <View style={styles.stopSection}>
  //           <Text style={styles.stopSectionTitle}>Điểm đón</Text>
  //           <ScrollView
  //             style={styles.stopsList}
  //             horizontal
  //             showsHorizontalScrollIndicator={false}
  //           >
  //             {trip?.routeInfo?.stops
  //               ?.slice(0, -1)
  //               .map((stop: any, index: number) => (
  //                 <TouchableOpacity
  //                   key={stop.stopId}
  //                   style={[
  //                     styles.stopButton,
  //                     pickupStop === stop.name && styles.selectedStopButton,
  //                   ]}
  //                   onPress={() => {
  //                     setPickupStop(stop.name);
  //                     // Nếu điểm trả đã chọn và nằm trước điểm đón, reset điểm trả
  //                     if (
  //                       dropoffStop &&
  //                       index >=
  //                         trip.routeInfo.stops.findIndex(
  //                           (s: any) => s.name === dropoffStop
  //                         )
  //                     ) {
  //                       setDropoffStop("");
  //                     }
  //                   }}
  //                 >
  //                   <Text
  //                     style={[
  //                       styles.stopButtonText,
  //                       pickupStop === stop.name &&
  //                         styles.selectedStopButtonText,
  //                     ]}
  //                   >
  //                     {stop.name}
  //                   </Text>
  //                   {index === 0 && (
  //                     <Text style={styles.stopNote}>(Điểm đầu)</Text>
  //                   )}
  //                 </TouchableOpacity>
  //               ))}
  //           </ScrollView>
  //         </View>

  //         {/* Chọn điểm trả */}
  //         <View style={styles.stopSection}>
  //           <Text style={styles.stopSectionTitle}>Điểm trả</Text>
  //           <ScrollView
  //             style={styles.stopsList}
  //             horizontal
  //             showsHorizontalScrollIndicator={false}
  //           >
  //             {trip?.routeInfo?.stops
  //               ?.slice(1)
  //               .map((stop: any, index: number) => (
  //                 <TouchableOpacity
  //                   key={stop.stopId}
  //                   style={[
  //                     styles.stopButton,
  //                     dropoffStop === stop.name && styles.selectedStopButton,
  //                     !pickupStop && styles.disabledStopButton,
  //                   ]}
  //                   disabled={!pickupStop}
  //                   onPress={() => {
  //                     const pickupIndex = trip.routeInfo.stops.findIndex(
  //                       (s: any) => s.name === pickupStop
  //                     );
  //                     const dropoffIndex = trip.routeInfo.stops.findIndex(
  //                       (s: any) => s.name === stop.name
  //                     );

  //                     if (dropoffIndex > pickupIndex) {
  //                       setDropoffStop(stop.name);
  //                     }
  //                   }}
  //                 >
  //                   <Text
  //                     style={[
  //                       styles.stopButtonText,
  //                       dropoffStop === stop.name &&
  //                         styles.selectedStopButtonText,
  //                       !pickupStop && styles.disabledStopButtonText,
  //                     ]}
  //                   >
  //                     {stop.name}
  //                   </Text>
  //                   {index === trip.routeInfo.stops.slice(1).length - 1 && (
  //                     <Text style={styles.stopNote}>(Điểm cuối)</Text>
  //                   )}
  //                 </TouchableOpacity>
  //               ))}
  //           </ScrollView>
  //         </View>

  //         {/* Hiển thị giá */}
  //         {pickupStop && dropoffStop && (
  //           <View style={styles.pricePreview}>
  //             <Text style={styles.pricePreviewText}>
  //               Giá vé:{" "}
  //               {calculatePrice(pickupStop, dropoffStop).toLocaleString(
  //                 "vi-VN"
  //               )}{" "}
  //               đ/ghế
  //             </Text>
  //           </View>
  //         )}

  //         <TouchableOpacity
  //           style={[
  //             styles.confirmStopsButton,
  //             (!pickupStop || !dropoffStop) && styles.disabledButton,
  //           ]}
  //           disabled={!pickupStop || !dropoffStop}
  //           onPress={() => setShowStopsModal(false)}
  //         >
  //           <Text style={styles.confirmStopsButtonText}>Xác nhận</Text>
  //         </TouchableOpacity>
  //       </View>
  //     </View>
  //   </Modal>
  // );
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
    if (!user) {
      Alert.alert("Lỗi", "Vui lòng đăng nhập để đặt vé");
      return;
    }
    router.push({
      pathname: "/details/ConfirmBookingScreen",
      params: {
        tripId,
        seats: JSON.stringify(selectedSeats),
        pickupStop,
        dropoffStop,
      },
    });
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
    <>
      <Stack.Screen
        options={{
          title: "Chọn ghế",
          headerTitleAlign: "center",
        }}
      />
      <View style={styles.container}>
        {/* Chọn điểm đón/trả */}
        <View style={styles.stopsSelection}>
          <TouchableOpacity
            style={styles.stopsButton}
            onPress={() => setShowStopsModal(true)}
          >
            <Ionicons name="location-outline" size={20} color="#007AFF" />
            <View style={styles.stopsTextContainer}>
              <Text style={styles.stopsLabel}>
                {pickupStop && dropoffStop
                  ? `${pickupStop} → ${dropoffStop}`
                  : "Chọn điểm đón & điểm trả"}
              </Text>
              {pickupStop && dropoffStop && (
                <Text style={styles.stopsPrice}>
                  {calculatePrice(pickupStop, dropoffStop).toLocaleString(
                    "vi-VN"
                  )}{" "}
                  đ/ghế
                </Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Hiển thị thông báo nếu chưa chọn điểm đón/trả */}
        {(!pickupStop || !dropoffStop) && (
          <View style={styles.warningBanner}>
            <Ionicons name="information-circle" size={20} color="#FF9800" />
            <Text style={styles.warningText}>
              Vui lòng chọn điểm đón và điểm trả trước khi chọn ghế
            </Text>
          </View>
        )}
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
        <ScrollView
          contentContainerStyle={[
            styles.seatArea,
            (!pickupStop || !dropoffStop) && styles.disabledSeatArea,
          ]}
        >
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
                      const isSelected = selectedSeats.includes(
                        seat.seatNumber
                      );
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
                      const isSelected = selectedSeats.includes(
                        seat.seatNumber
                      );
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
                <Text>—</Text>
              )}
            </View>
            <View style={{ width: "30%" }}>
              <Text style={[styles.totalText, { color: "#333" }]}>
                Tổng tiền
              </Text>
              <Text style={styles.totalText}>
                {calculatedPrice.toLocaleString("vi-VN")} đ
              </Text>
            </View>
          </View>

          {/* Nút tiếp tục - disable nếu chưa chọn đủ thông tin */}
          <TouchableOpacity
            style={[
              styles.continueButton,
              (selectedSeats.length === 0 || !pickupStop || !dropoffStop) &&
                styles.disabledButton,
            ]}
            disabled={
              selectedSeats.length === 0 ||
              !pickupStop ||
              !dropoffStop ||
              booking
            }
            onPress={handleBooking}
          >
            <Text style={styles.continueButtonText}>
              {booking ? "Đang đặt..." : "Tiếp tục"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Modal chọn điểm đón/trả */}
        <StopsSelectionModal
          visible={showStopsModal}
          onClose={() => setShowStopsModal(false)}
          trip={trip}
          pickupStop={pickupStop}
          setPickupStop={setPickupStop}
          dropoffStop={dropoffStop}
          setDropoffStop={setDropoffStop}
          calculatePrice={calculatePrice}
        />
      </View>
    </>
  );
}
const StopsSelectionModal = ({
  visible,
  onClose,
  trip,
  pickupStop,
  setPickupStop,
  dropoffStop,
  setDropoffStop,
  calculatePrice,
}: any) => {
  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, styles.stopsModalContent]}>
          <Text style={styles.modalTitle}>Chọn điểm đón & điểm trả</Text>

          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>

          {/* Điểm đón */}
          <View style={styles.stopSection}>
            <Text style={styles.stopSectionTitle}>Điểm đón</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {trip?.routeInfo?.stops
                ?.slice(0, -1)
                .map((stop: any, index: number) => (
                  <TouchableOpacity
                    key={stop.stopId}
                    style={[
                      styles.stopButton,
                      pickupStop === stop.name && styles.selectedStopButton,
                    ]}
                    onPress={() => {
                      setPickupStop(stop.name);
                      const dropoffIndex = trip.routeInfo.stops.findIndex(
                        (s: any) => s.name === dropoffStop
                      );
                      if (dropoffStop && index >= dropoffIndex) {
                        setDropoffStop("");
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.stopButtonText,
                        pickupStop === stop.name &&
                          styles.selectedStopButtonText,
                      ]}
                    >
                      {stop.name}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>

          {/* Điểm trả */}
          <View style={styles.stopSection}>
            <Text style={styles.stopSectionTitle}>Điểm trả</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {trip?.routeInfo?.stops?.slice(1).map((stop: any) => {
                const pickupIndex = trip.routeInfo.stops.findIndex(
                  (s: any) => s.name === pickupStop
                );
                const dropoffIndex = trip.routeInfo.stops.findIndex(
                  (s: any) => s.name === stop.name
                );
                const disabled = !pickupStop || dropoffIndex <= pickupIndex;
                return (
                  <TouchableOpacity
                    key={stop.stopId}
                    style={[
                      styles.stopButton,
                      dropoffStop === stop.name && styles.selectedStopButton,
                      disabled && styles.disabledStopButton,
                    ]}
                    disabled={disabled}
                    onPress={() => setDropoffStop(stop.name)}
                  >
                    <Text
                      style={[
                        styles.stopButtonText,
                        dropoffStop === stop.name &&
                          styles.selectedStopButtonText,
                        disabled && styles.disabledStopButtonText,
                      ]}
                    >
                      {stop.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Giá */}
          {pickupStop && dropoffStop && (
            <View style={styles.pricePreview}>
              <Text style={styles.pricePreviewText}>
                Giá vé:{" "}
                {calculatePrice(pickupStop, dropoffStop).toLocaleString(
                  "vi-VN"
                )}{" "}
                đ/ghế
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.confirmStopsButton,
              (!pickupStop || !dropoffStop) && styles.disabledButton,
            ]}
            disabled={!pickupStop || !dropoffStop}
            onPress={onClose}
          >
            <Text style={styles.confirmStopsButtonText}>Xác nhận</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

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
  // Styles mới
  tripInfo: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tripRoute: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  tripTime: {
    fontSize: 14,
    color: "#666",
  },
  stopsSelection: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  stopsButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  stopsTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  stopsLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1a1a1a",
    marginBottom: 2,
  },
  stopsPrice: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "500",
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3E0",
    padding: 12,
    margin: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#FF9800",
  },
  warningText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#E65100",
    flex: 1,
  },
  disabledSeatArea: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  stopsModalContent: {
    maxHeight: "70%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
  },
  modalClose: {
    position: "absolute",
    top: 20,
    right: 20,
    padding: 4,
  },
  stopSection: {
    marginBottom: 20,
  },
  stopSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "#333",
  },
  stopsList: {
    flexGrow: 0,
  },
  stopButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    marginRight: 8,
    minWidth: 120,
    alignItems: "center",
  },
  selectedStopButton: {
    backgroundColor: "#007AFF",
  },
  disabledStopButton: {
    opacity: 0.5,
  },
  stopButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    textAlign: "center",
  },
  selectedStopButtonText: {
    color: "#fff",
  },
  disabledStopButtonText: {
    color: "#999",
  },
  stopNote: {
    fontSize: 10,
    color: "#666",
    marginTop: 4,
  },
  pricePreview: {
    backgroundColor: "#E8F5E8",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  pricePreviewText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4CAF50",
    textAlign: "center",
  },
  confirmStopsButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#ccc",
    opacity: 0.5,
  },
  confirmStopsButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
