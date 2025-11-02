import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../auth-context";
export default function HomeDetail() {
  const { user } = useAuth();
  const [departure, setDeparture] = useState("Hà nội");
  const [destination, setDestination] = useState("Quảng Ninh");
  const [selectedDate, setSelectedDate] = useState("27/05/2024");
  const [selectedTime, setSelectedTime] = useState("08:00");
  const [passengerCount, setPassengerCount] = useState(1);

  const increasePassenger = () => {
    setPassengerCount((prev) => prev + 1);
  };

  const decreasePassenger = () => {
    if (passengerCount > 1) {
      setPassengerCount((prev) => prev - 1);
    }
  };

  const handleSearch = () => {
    // Xử lý tìm kiếm chuyến xe
    console.log("Tìm kiếm chuyến xe...");
  };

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
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={departure}
                onChangeText={setDeparture}
                placeholder="Nhập điểm đi"
              />
            </View>
          </View>

          {/* Nơi kết thúc */}
          <View style={styles.inputGroup}>
            <View style={styles.inputHeader}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.inputLabel}>Nơi kết thúc</Text>
            </View>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={destination}
                onChangeText={setDestination}
                placeholder="Nhập điểm đến"
              />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Chọn ngày đi */}
          <View style={styles.inputGroup}>
            <View style={styles.inputHeader}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.inputLabel}>Chọn ngày đi</Text>
            </View>
            <TouchableOpacity style={styles.dateTimeButton}>
              <Text style={styles.dateTimeText}>{selectedDate}</Text>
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
            <TouchableOpacity style={styles.dateTimeButton}>
              <Text style={styles.dateTimeText}>{selectedTime}</Text>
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
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>Tìm kiếm</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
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
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  input: {
    fontSize: 16,
    color: "#1F2937",
    padding: 0,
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
  searchButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
