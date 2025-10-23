import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function HomeDetail() {
  const [from, setFrom] = useState("Vũng Tàu");
  const [to, setTo] = useState("Bến xe Miền Đông");
  const [date, setDate] = useState("27/05/2024");
  const [time, setTime] = useState("08:00");
  const [guests, setGuests] = useState("1");

  return (
    <ScrollView style={styles.container}>
      {/* Banner */}
      <Image
        source={require('@/assets/images/partial-react-logo.png')}
        style={styles.banner}
      />

      {/* Thông tin người dùng */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.subText}>Xin chào!</Text>
            <Text style={styles.userName}>Nguyễn Văn A</Text>
          </View>
          <Ionicons name="person-circle-outline" size={48} color="#007AFF" />
        </View>
      </View>

      {/* Form tìm chuyến */}
      <View style={[styles.card, { marginTop: 12 }]}>
        {/* Điểm xuất phát */}
        <View style={styles.section}>
          <View style={styles.iconRow}>
            <Ionicons name="location-outline" size={20} color="#007AFF" />
            <Text style={styles.label}>Nơi xuất phát</Text>
          </View>
          <TextInput
            style={styles.input}
            value={from}
            onChangeText={setFrom}
            placeholder="Nhập nơi đi"
          />
        </View>

        {/* Điểm kết thúc */}
        <View style={styles.section}>
          <View style={styles.iconRow}>
            <Ionicons name="flag-outline" size={20} color="red" />
            <Text style={styles.label}>Nơi kết thúc</Text>
          </View>
          <TextInput
            style={styles.input}
            value={to}
            onChangeText={setTo}
            placeholder="Nhập nơi đến"
          />
        </View>

        {/* Ngày và giờ */}
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <View style={styles.iconRow}>
              <Ionicons name="calendar-outline" size={18} color="#007AFF" />
              <Text style={styles.label}>Ngày đi</Text>
            </View>
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
            />
          </View>

          <View style={{ flex: 1, marginLeft: 8 }}>
            <View style={styles.iconRow}>
              <Ionicons name="time-outline" size={18} color="#007AFF" />
              <Text style={styles.label}>Giờ khởi hành</Text>
            </View>
            <TextInput
              style={styles.input}
              value={time}
              onChangeText={setTime}
            />
          </View>
        </View>

        {/* Số khách */}
        <View style={styles.section}>
          <View style={styles.iconRow}>
            <Ionicons name="people-outline" size={20} color="#007AFF" />
            <Text style={styles.label}>Số khách</Text>
          </View>
          <TextInput
            style={styles.input}
            value={guests}
            onChangeText={setGuests}
            keyboardType="numeric"
          />
        </View>

        {/* Nút tìm kiếm */}
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Tìm kiếm</Text>
        </TouchableOpacity>
      </View>

      {/* Điểm đến phổ biến */}
      <View style={styles.popularSection}>
        <Text style={styles.popularTitle}>Điểm đến phổ biến</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {["Hà Nội", "Quảng Ninh", "Đà Nẵng", "Nha Trang"].map((city, i) => (
            <View key={i} style={styles.popularCard}>
              <Text style={styles.popularText}>{city}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F2",
  },
  banner: {
    width: "100%",
    height: 150,
    resizeMode: "cover",
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginTop: 10,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  section: {
    marginBottom: 12,
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  label: {
    marginLeft: 6,
    color: "#666",
    fontSize: 14,
  },
  input: {
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subText: {
    color: "#888",
  },
  userName: {
    fontSize: 17,
    fontWeight: "600",
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: {
    textAlign: "center",
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  popularSection: {
    marginTop: 18,
    marginHorizontal: 16,
  },
  popularTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 10,
  },
  popularCard: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginRight: 10,
    elevation: 2,
  },
  popularText: {
    fontSize: 15,
  },
});
