import { db } from "@/firebaseConfig";
import { IRoute, IStop } from "@/schema/interfaces";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { get, ref } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { useAuth } from "../auth-context";

export default function HomeDetail() {
  const { user } = useAuth();
  const router = useRouter();

  // States cho form
  const [departure, setDeparture] = useState("");
  const [destination, setDestination] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState("");
  const [passengerCount, setPassengerCount] = useState(1);

  // States cho modal và picker
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showDepartureModal, setShowDepartureModal] = useState(false);
  const [showDestinationModal, setShowDestinationModal] = useState(false);

  // States cho dữ liệu
  const [routes, setRoutes] = useState<IRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [allStops, setAllStops] = useState<string[]>([]);
  const [filteredStops, setFilteredStops] = useState<string[]>([]);

  // Lấy dữ liệu routes từ Firebase
  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        // setLoading(true);
        const routesRef = ref(db, "routes");
        const snapshot = await get(routesRef);
        console.log(snapshot);

        if (snapshot.exists()) {
          const data = snapshot.val();
          const routesList: IRoute[] = Object.keys(data)
            .map((key) => ({
              ...data[key],
              id: key,
            }))
            .filter((route: IRoute) => route.status === "active");

          setRoutes(routesList);

          // Extract all unique stops
          const stopsSet = new Set<string>();
          routesList.forEach((route) => {
            route.stops.forEach((stop: IStop) => {
              stopsSet.add(stop.name);
            });
          });

          const stopsArray = Array.from(stopsSet).sort();
          setAllStops(stopsArray);
          setFilteredStops(stopsArray);
        }
      } catch (error) {
        console.error("Error fetching routes:", error);
        Alert.alert("Lỗi", "Không thể tải dữ liệu tuyến đường");
      } finally {
        setLoading(false);
      }
    };

    fetchRoutes();
  }, []);

  // Hàm xử lý tìm kiếm
  const handleSearch = () => {
    if (!departure || !destination) {
      Alert.alert("Thiếu thông tin", "Vui lòng chọn điểm đi và điểm đến");
      return;
    }

    if (departure === destination) {
      Alert.alert("Lỗi", "Điểm đi và điểm đến không được trùng nhau");
      return;
    }

    // Chuyển hướng đến màn hình tìm kiếm với các tham số
    router.push({
      pathname: "/search",
      params: {
        departure,
        destination,
        date: selectedDate.toISOString(),
        passengers: passengerCount.toString(),
        time: selectedTime,
      },
    });
  };

  // Hàm xử lý chọn ngày
  const handleDateConfirm = (date: Date) => {
    setSelectedDate(date);
    setShowDatePicker(false);
  };

  // Hàm xử lý chọn giờ
  const handleTimeConfirm = (time: Date) => {
    const timeString = time.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setSelectedTime(timeString);
    setShowTimePicker(false);
  };

  // Hàm lọc stops cho modal
  const filterStops = (searchText: string) => {
    if (!searchText) {
      setFilteredStops(allStops);
    } else {
      const filtered = allStops.filter((stop) =>
        stop.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredStops(filtered);
    }
  };

  // Hàm chọn điểm đi/điểm đến
  const handleStopSelect = (
    stop: string,
    type: "departure" | "destination"
  ) => {
    if (type === "departure") {
      setDeparture(stop);
      setShowDepartureModal(false);
    } else {
      setDestination(stop);
      setShowDestinationModal(false);
    }
  };

  // Hàm tăng/giảm số khách
  const increasePassenger = () => {
    setPassengerCount((prev) => prev + 1);
  };

  const decreasePassenger = () => {
    if (passengerCount > 1) {
      setPassengerCount((prev) => prev - 1);
    }
  };

  // Format ngày hiển thị
  const formatDisplayDate = (date: Date) => {
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Modal chọn điểm đi
  const DepartureModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showDepartureModal}
      onRequestClose={() => setShowDepartureModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Chọn điểm đi</Text>

          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setShowDepartureModal(false)}
          >
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm điểm đi..."
              onChangeText={(text) => filterStops(text)}
            />
          </View>

          <FlatList
            data={filteredStops}
            keyExtractor={(item) => item}
            style={styles.stopsList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.stopItem}
                onPress={() => handleStopSelect(item, "departure")}
              >
                <Ionicons name="location-outline" size={20} color="#007AFF" />
                <Text style={styles.stopText}>{item}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Không tìm thấy điểm dừng</Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );

  // Modal chọn điểm đến
  const DestinationModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showDestinationModal}
      onRequestClose={() => setShowDestinationModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Chọn điểm đến</Text>

          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setShowDestinationModal(false)}
          >
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm điểm đến..."
              onChangeText={(text) => filterStops(text)}
            />
          </View>

          <FlatList
            data={filteredStops}
            keyExtractor={(item) => item}
            style={styles.stopsList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.stopItem}
                onPress={() => handleStopSelect(item, "destination")}
              >
                <Ionicons name="location-outline" size={20} color="#007AFF" />
                <Text style={styles.stopText}>{item}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Không tìm thấy điểm dừng</Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header với thông tin khuyến mãi */}
      <View style={styles.header}>
        <View style={styles.promoBadge}>
          <Text style={styles.promoText}>ĐẠT KỶ LỤC DOANH THU</Text>
          <Text style={styles.promoPercent}>30%</Text>
        </View>

        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Xin chào!</Text>
          <Text style={styles.userName}>{user?.name || "Khách"}</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Form tìm kiếm */}
        <View style={styles.searchForm}>
          {/* Nơi xuất phát */}
          <View style={styles.inputGroup}>
            <View style={styles.inputHeader}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.inputLabel}>Nơi xuất phát</Text>
            </View>
            <TouchableOpacity
              style={styles.inputContainer}
              onPress={() => setShowDepartureModal(true)}
            >
              <Text
                style={[styles.input, !departure && styles.placeholderText]}
              >
                {departure || "Chọn điểm đi"}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Nơi kết thúc */}
          <View style={styles.inputGroup}>
            <View style={styles.inputHeader}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.inputLabel}>Nơi kết thúc</Text>
            </View>
            <TouchableOpacity
              style={styles.inputContainer}
              onPress={() => setShowDestinationModal(true)}
            >
              <Text
                style={[styles.input, !destination && styles.placeholderText]}
              >
                {destination || "Chọn điểm đến"}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Chọn ngày đi */}
          <View style={styles.inputGroup}>
            <View style={styles.inputHeader}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.inputLabel}>Chọn ngày đi</Text>
            </View>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateTimeText}>
                {formatDisplayDate(selectedDate)}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Giờ khởi hành */}
          <View style={styles.inputGroup}>
            <View style={styles.inputHeader}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.inputLabel}>Giờ khởi hành</Text>
            </View>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.dateTimeText}>
                {selectedTime || "Chọn giờ khởi hành"}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Số khách */}
          <View style={styles.inputGroup}>
            <View style={styles.inputHeader}>
              <Ionicons name="people-outline" size={16} color="#666" />
              <Text style={styles.inputLabel}>Số khách</Text>
            </View>
            <View style={styles.passengerContainer}>
              <TouchableOpacity
                style={styles.passengerButton}
                onPress={decreasePassenger}
              >
                <Ionicons name="remove" size={16} color="#007AFF" />
              </TouchableOpacity>

              <Text style={styles.passengerCount}>{passengerCount}</Text>

              <TouchableOpacity
                style={styles.passengerButton}
                onPress={increasePassenger}
              >
                <Ionicons name="add" size={16} color="#007AFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Nút tìm kiếm */}
          <TouchableOpacity
            style={[
              styles.searchButton,
              (!departure || !destination) && styles.searchButtonDisabled,
            ]}
            onPress={handleSearch}
            disabled={!departure || !destination}
          >
            <Text style={styles.searchButtonText}>Tìm kiếm chuyến xe</Text>
          </TouchableOpacity>
        </View>

        {/* Thông tin thêm */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Tại sao chọn chúng tôi?</Text>
          <View style={styles.features}>
            <View style={styles.feature}>
              <Ionicons name="shield-checkmark" size={24} color="#007AFF" />
              <Text style={styles.featureText}>An toàn tuyệt đối</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="time" size={24} color="#007AFF" />
              <Text style={styles.featureText}>Đúng giờ</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="heart" size={24} color="#007AFF" />
              <Text style={styles.featureText}>Dịch vụ tận tâm</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* DateTime Pickers */}
      <DateTimePickerModal
        isVisible={showDatePicker}
        mode="date"
        onConfirm={handleDateConfirm}
        onCancel={() => setShowDatePicker(false)}
        date={selectedDate}
        minimumDate={new Date()}
        locale="vi_VN"
        confirmTextIOS="Chọn"
        cancelTextIOS="Hủy"
      />

      <DateTimePickerModal
        isVisible={showTimePicker}
        mode="time"
        onConfirm={handleTimeConfirm}
        onCancel={() => setShowTimePicker(false)}
        date={new Date()}
        locale="vi_VN"
        confirmTextIOS="Chọn"
        cancelTextIOS="Hủy"
      />

      {/* Modals */}
      <DepartureModal />
      <DestinationModal />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  header: {
    backgroundColor: "#1E40AF",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  promoBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  promoText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  promoPercent: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "bold",
  },
  welcomeSection: {
    marginBottom: 10,
  },
  welcomeText: {
    color: "#fff",
    fontSize: 16,
    opacity: 0.9,
    marginBottom: 4,
  },
  userName: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: -20,
  },
  searchForm: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    color: "#666",
    marginLeft: 6,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  input: {
    fontSize: 16,
    color: "#1F2937",
    flex: 1,
  },
  placeholderText: {
    color: "#9CA3AF",
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 8,
  },
  dateTimeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dateTimeText: {
    fontSize: 16,
    color: "#1F2937",
  },
  passengerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  passengerButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  passengerCount: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    minWidth: 40,
    textAlign: "center",
  },
  searchButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#007AFF",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  searchButtonDisabled: {
    backgroundColor: "#9CA3AF",
    shadowColor: "#9CA3AF",
  },
  searchButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  infoSection: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 16,
    textAlign: "center",
  },
  features: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  feature: {
    alignItems: "center",
    flex: 1,
  },
  featureText: {
    marginTop: 8,
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  // Modal styles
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
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 16,
  },
  modalClose: {
    position: "absolute",
    top: 20,
    right: 20,
    padding: 4,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#333",
  },
  stopsList: {
    maxHeight: 400,
  },
  stopItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  stopText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 12,
  },
  emptyState: {
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
});
