import { db } from "@/firebaseConfig";
import { IBooking } from "@/schema/interfaces";
import { equalTo, onValue, orderByChild, query, ref } from "firebase/database";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from "react-native";

interface IUser {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
}

export default function ProfileScreen() {
  const [user, setUser] = useState<IUser>({
    id: "user_001", // giả sử user đang đăng nhập
    name: "Nguyễn Văn A",
    phone: "0339972579",
  });
  const [bookings, setBookings] = useState<IBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const q = query(ref(db, "bookings"), orderByChild("userId"), equalTo(user.id));
  const unsubscribe = onValue(
    q,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const list = Object.values(data) as IBooking[];
        setBookings(list.sort((a, b) => b.bookedAt.localeCompare(a.bookedAt)));
      } else {
        setBookings([]);
      }
      setLoading(false);
    },
    (error) => {
      console.error("Firebase error:", error);
      setLoading(false);
    }
  );

  return () => unsubscribe();
}, []);


  return (
    <View style={styles.container}>
      {/* --- THÔNG TIN CÁ NHÂN --- */}
      <View style={styles.profileSection}>
        <Image
          source={{
            uri:
              user.avatar ||
              "https://cdn-icons-png.flaticon.com/512/149/149071.png",
          }}
          style={styles.avatar}
        />
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.phone}>{user.phone}</Text>
      </View>

      {/* --- LỊCH SỬ ĐẶT VÉ --- */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>Lịch sử đặt vé</Text>
        {loading ? (
          <ActivityIndicator size="large" color="#333" />
        ) : bookings.length === 0 ? (
          <Text style={styles.empty}>Bạn chưa có lịch sử đặt vé nào.</Text>
        ) : (
          <FlatList
            data={bookings}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.bookingCard}>
                <Text style={styles.bookingTitle}>
                  Tuyến: {item.tripInfo.routeName}
                </Text>
                <Text>Ghế: {item.seatNumber}</Text>
                <Text>Ngày đi: {new Date(item.tripInfo.departureTime).toLocaleString()}</Text>
                <Text>Giá vé: {item.price.toLocaleString()} VNĐ</Text>
                <Text
                  style={[
                    styles.status,
                    {
                      color:
                        item.bookingStatus === "confirmed"
                          ? "green"
                          : item.bookingStatus === "cancelled"
                          ? "red"
                          : "orange",
                    },
                  ]}
                >
                  Trạng thái: {item.bookingStatus}
                </Text>
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  profileSection: {
    alignItems: "center",
    marginBottom: 20,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 10,
  },
  name: { fontSize: 20, fontWeight: "bold" },
  phone: { fontSize: 16, color: "#666" },
  historySection: { flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: "600", marginBottom: 10 },
  bookingCard: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#f9f9f9",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  bookingTitle: { fontWeight: "600", marginBottom: 4 },
  status: { marginTop: 4, fontWeight: "bold" },
  empty: { textAlign: "center", color: "#999", marginTop: 30 },
});
