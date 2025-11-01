import { db } from "@/firebaseConfig";
import { Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs"; // Import dayjs để xử lý ngày tháng dễ dàng hơn
import { useRouter } from "expo-router";
import { get, ref } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const getNextDates = (count = 5) => {
  const dates = [];
  for (let i = 0; i < count; i++) {
    dates.push(dayjs().add(i, "day"));
  }
  return dates;
};

export default function SearchScreen() {
  const router = useRouter();
  const [trips, setTrips] = useState<any[]>([]);
  const [filteredTrips, setFilteredTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("departureTime");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const snapshot = await get(ref(db, "trips"));
        if (snapshot.exists()) {
          const data = snapshot.val();
          const arr = Object.values(data).filter(
            (t: any) => t.status === "active"
          );
          setTrips(arr);
          setFilteredTrips(arr);
        }
      } catch (err) {
        console.error("Error fetching trips:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  // Filter và sort trips
  useEffect(() => {
    let result = [...trips];

    // Filter theo ngày
    const selectedDateString = selectedDate.toISOString().split("T")[0];
    result = result.filter((trip) => {
      const tripDate = trip.departureTime.split("T")[0];
      return tripDate === selectedDateString;
    });

    // Filter theo search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (trip) =>
          trip.routeInfo.name.toLowerCase().includes(query) ||
          trip.vehicleInfo.type.toLowerCase().includes(query) ||
          trip.vehicleInfo.plateNumber.toLowerCase().includes(query)
      );
    }

    // Sort trips
    result.sort((a, b) => {
      switch (sortBy) {
        case "departureTime":
          return (
            new Date(a.departureTime).getTime() -
            new Date(b.departureTime).getTime()
          );
        case "priceLowToHigh":
          return a.priceBase - b.priceBase;
        case "priceHighToLow":
          return b.priceBase - a.priceBase;
        case "arrivalTime":
          return (
            new Date(a.arrivalTime).getTime() -
            new Date(b.arrivalTime).getTime()
          );
        default:
          return 0;
      }
    });

    setFilteredTrips(result);
  }, [trips, selectedDate, searchQuery, sortBy]);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const FilterModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showFilterModal}
      onRequestClose={() => setShowFilterModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Bộ lọc</Text>

          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setShowFilterModal(false)}
          >
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Loại xe</Text>
            {/* Thêm các option filter loại xe ở đây */}
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Giá vé</Text>
            {/* Thêm slider hoặc input cho giá vé */}
          </View>

          <TouchableOpacity style={styles.applyButton}>
            <Text style={styles.applyButtonText}>Áp dụng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const SortModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showSortModal}
      onRequestClose={() => setShowSortModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Sắp xếp theo</Text>

          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setShowSortModal(false)}
          >
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>

          {[
            { key: "departureTime", label: "Giờ khởi hành sớm nhất" },
            { key: "arrivalTime", label: "Giờ đến sớm nhất" },
            { key: "priceLowToHigh", label: "Giá thấp đến cao" },
            { key: "priceHighToLow", label: "Giá cao đến thấp" },
          ].map((option) => (
            <TouchableOpacity
              key={option.key}
              style={styles.sortOption}
              onPress={() => {
                setSortBy(option.key);
                setShowSortModal(false);
              }}
            >
              <Text style={styles.sortOptionText}>{option.label}</Text>
              {sortBy === option.key && (
                <Ionicons name="checkmark" size={20} color="#007AFF" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header với search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm tuyến đường, loại xe..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Date selector */}
      <View style={styles.dateSelector}>
        <TouchableOpacity
          style={styles.dateArrow}
          onPress={() => changeDate(-1)}
        >
          <Ionicons name="chevron-back" size={20} color="#007AFF" />
        </TouchableOpacity>

        <View style={styles.dateDisplay}>
          <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
          <Text style={styles.routeText}>Đà Nẵng → Hồ Chí Minh</Text>
        </View>

        <TouchableOpacity
          style={styles.dateArrow}
          onPress={() => changeDate(1)}
        >
          <Ionicons name="chevron-forward" size={20} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Trip counter */}
      <View style={styles.tripCounter}>
        <Text style={styles.tripCounterText}>
          {filteredTrips.length} chuyến xe được tìm thấy
        </Text>
      </View>

      {/* Trip List */}
      <FlatList
        data={filteredTrips}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Time and Price Row */}
            <View style={styles.timeRow}>
              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>
                  {formatTime(item.departureTime)}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#666" />
                <Text style={styles.timeText}>
                  {formatTime(item.arrivalTime)}
                </Text>
              </View>
              <Text style={styles.price}>
                {item.priceBase.toLocaleString("vi-VN")} đ
              </Text>
            </View>

            {/* Duration and Seats */}
            <View style={styles.metaRow}>
              <Text style={styles.durationText}>
                {item.routeInfo.duration} • {item.availableSeats} chỗ trống
              </Text>

              <TouchableOpacity
                style={styles.bookButton}
                onPress={() =>
                  router.push({
                    pathname: "/details/SeatSelectionScreen",
                    params: { tripId: item.id },
                  })
                }
              >
                <Text style={styles.bookText}>Đặt chỗ</Text>
              </TouchableOpacity>
            </View>

            {/* Vehicle Info */}
            <View style={styles.infoRow}>
              <Image
                source={{
                  uri: "https://cdn-icons-png.flaticon.com/512/2332/2332102.png",
                }}
                style={styles.vehicleImage}
              />
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleType}>{item.vehicleInfo.type}</Text>
                <Text style={styles.subText}>
                  Biển số: {item.vehicleInfo.plateNumber}
                </Text>
                <Text style={styles.subText}>{item.routeInfo.name}</Text>
              </View>
            </View>

            {/* Action Row */}
            <View style={styles.actionRow}>
              <View style={styles.linkGroup}>
                <TouchableOpacity style={styles.linkButton}>
                  <Ionicons name="image-outline" size={16} color="#007AFF" />
                  <Text style={styles.linkText}>Hình ảnh</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.linkButton}>
                  <Ionicons name="location-outline" size={16} color="#007AFF" />
                  <Text style={styles.linkText}>Điểm đón/trả</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.linkButton}>
                  <Ionicons
                    name="document-text-outline"
                    size={16}
                    color="#007AFF"
                  />
                  <Text style={styles.linkText}>Chính sách</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="car-outline" size={64} color="#ccc" />
            <Text style={styles.emptyStateText}>
              Không tìm thấy chuyến xe nào
            </Text>
            <Text style={styles.emptyStateSubText}>
              Hãy thử chọn ngày khác hoặc thay đổi bộ lọc
            </Text>
          </View>
        }
      />

      {/* Footer Filter Bar */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerButton}
          onPress={() => setShowFilterModal(true)}
        >
          <Ionicons name="filter-outline" size={20} color="#666" />
          <Text style={styles.footerText}>Bộ lọc</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerButton}
          onPress={() => setShowSortModal(true)}
        >
          <Ionicons name="swap-vertical-outline" size={20} color="#666" />
          <Text style={styles.footerText}>Sắp xếp</Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <FilterModal />
      <SortModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8FB",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#333",
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  dateArrow: {
    padding: 8,
  },
  dateDisplay: {
    alignItems: "center",
  },
  dateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
    marginBottom: 2,
  },
  routeText: {
    fontSize: 14,
    color: "#666",
  },
  tripCounter: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  tripCounterText: {
    fontSize: 14,
    color: "#666",
  },
  listContent: {
    padding: 12,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#222",
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    color: "#E53935",
  },
  metaRow: {
    flexDirection: "row", // 🔹 sắp xếp theo hàng ngang
    justifyContent: "space-between", // 🔹 text bên trái, button bên phải
    alignItems: "center", // 🔹 căn giữa theo chiều dọc
    marginTop: 10,
  },
  durationText: {
    fontSize: 14,
    color: "#666",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  vehicleImage: {
    width: 60,
    height: 40,
    resizeMode: "contain",
    marginRight: 12,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  subText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  linkGroup: {
    flexDirection: "row",
    gap: 16,
  },
  linkButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  linkText: {
    color: "#007AFF",
    fontSize: 14,
    fontWeight: "500",
  },
  bookButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  bookText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  footerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  footerText: {
    color: "#444",
    fontWeight: "500",
    fontSize: 14,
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
    minHeight: 300,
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
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
    color: "#333",
  },
  applyButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  sortOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  sortOptionText: {
    fontSize: 16,
    color: "#333",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
});
