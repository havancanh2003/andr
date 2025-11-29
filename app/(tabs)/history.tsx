import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { useAuth } from "../auth-context";

export default function HistoryScreen() {
  const [activeTab, setActiveTab] = useState("current");
  const { user } = useAuth();
  // Danh sách vé mẫu
  const tickets = [
    {
      id: 1,
      code: "JPPP9",
      from: "Vũng Tàu",
      to: "TP. Hồ Chí Minh",
      status: "Chưa thanh toán",
      color: "red",
      time: "19:00",
      date: "10-05-2023",
      seat: "16",
      license: "51A-123.45",
      position: "2",
      driver: "Nguyễn Văn A",
      phone: "0999999999",
      arriveTime: "01:00 11-05-2023",
    },
    {
      id: 2,
      code: "JPPP9",
      from: "Vũng Tàu",
      to: "TP. Hồ Chí Minh",
      status: "Đã thanh toán",
      color: "green",
      time: "19:00",
      date: "10-05-2023",
      seat: "16",
      license: "51A-123.45",
      position: "2",
      driver: "Nguyễn Văn A",
      phone: "0999999999",
      arriveTime: "01:00 11-05-2023",
    },
  ];

  return (
    <></>
    // <ScrollView style={styles.container}>
    //   <Text style={styles.title}>Lịch sử</Text>

    //   <View style={styles.tabs}>
    //     <TouchableOpacity
    //       style={[styles.tab, activeTab === "current" && styles.activeTab]}
    //       onPress={() => setActiveTab("current")}
    //     >
    //       <Text
    //         style={[
    //           styles.tabText,
    //           activeTab === "current" && styles.activeText,
    //         ]}
    //       >
    //         Vé hiện tại
    //       </Text>
    //     </TouchableOpacity>

    //     <TouchableOpacity
    //       style={[styles.tab, activeTab === "done" && styles.activeTab]}
    //       onPress={() => setActiveTab("done")}
    //     >
    //       <Text
    //         style={[styles.tabText, activeTab === "done" && styles.activeText]}
    //       >
    //         Vé đã đi
    //       </Text>
    //     </TouchableOpacity>

    //     <TouchableOpacity
    //       style={[styles.tab, activeTab === "cancel" && styles.activeTab]}
    //       onPress={() => setActiveTab("cancel")}
    //     >
    //       <Text
    //         style={[
    //           styles.tabText,
    //           activeTab === "cancel" && styles.activeText,
    //         ]}
    //       >
    //         Vé đã hủy
    //       </Text>
    //     </TouchableOpacity>
    //   </View>

    //   {tickets.map((t) => (
    //     <View key={t.id} style={styles.ticketCard}>
    //       <View style={styles.rowBetween}>
    //         <View>
    //           <Text style={styles.time}>{t.time}</Text>
    //           <Text style={styles.date}>{t.date}</Text>
    //         </View>
    //         <Text style={[styles.status, { color: t.color }]}>{t.status}</Text>
    //       </View>

    //       <View style={styles.infoSection}>
    //         <Text style={styles.label}>
    //           Mã vé: <Text style={styles.bold}>{t.code}</Text>
    //         </Text>

    //         <View style={styles.row}>
    //           <Ionicons name="location-outline" color="green" size={16} />
    //           <Text style={styles.routeText}>{t.from}</Text>
    //         </View>
    //         <View style={styles.row}>
    //           <Ionicons name="flag-outline" color="red" size={16} />
    //           <Text style={styles.routeText}>{t.to}</Text>
    //         </View>

    //         <Text style={styles.label}>Số ghế: {t.seat}</Text>
    //         <Text style={styles.label}>Giờ tới bến: {t.arriveTime}</Text>
    //       </View>

    //       <View style={styles.footer}>
    //         <Text style={styles.small}>Biển số xe: {t.license}</Text>
    //         <Text style={styles.small}>Vị trí xe: {t.position}</Text>
    //         <Text style={styles.small}>Tên tài xế: {t.driver}</Text>
    //         <Text style={styles.small}>SĐT: {t.phone}</Text>
    //       </View>
    //     </View>
    //   ))}
    // </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F2",
    paddingHorizontal: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 10,
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 6,
    marginBottom: 12,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tabText: {
    fontSize: 14,
    color: "#666",
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#007AFF",
  },
  activeText: {
    color: "#007AFF",
    fontWeight: "600",
  },
  ticketCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  time: {
    fontSize: 20,
    fontWeight: "bold",
  },
  date: {
    fontSize: 13,
    color: "#888",
  },
  status: {
    fontWeight: "600",
    marginTop: 4,
  },
  infoSection: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EEE",
    paddingTop: 8,
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
  },
  bold: {
    fontWeight: "600",
  },
  routeText: {
    marginLeft: 4,
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  footer: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#EEE",
    paddingTop: 8,
  },
  small: {
    fontSize: 12,
    color: "#555",
  },
});
