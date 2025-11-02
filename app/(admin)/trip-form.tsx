// app/admin/trip-form.tsx
import { db } from "@/firebaseConfig";
import { IRoute, ITrip, IVehicle } from "@/schema/interfaces";
import { useLocalSearchParams, useRouter } from "expo-router";
import { onValue, ref, set } from "firebase/database";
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
import DateTimePickerModal from "react-native-modal-datetime-picker";

export default function TripForm() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [routes, setRoutes] = useState<IRoute[]>([]);
  const [vehicles, setVehicles] = useState<IVehicle[]>([]);

  const [formData, setFormData] = useState({
    routeId: "",
    vehicleId: "",
    departureTime: new Date(),
    arrivalTime: new Date(),
    priceBase: "",
    status: "active" as "active" | "cancelled" | "completed",
  });

  const [isDeparturePickerVisible, setDeparturePickerVisibility] =
    useState(false);
  const [isArrivalPickerVisible, setArrivalPickerVisibility] = useState(false);

  useEffect(() => {
    loadRoutesAndVehicles();
    if (id) {
      loadTrip();
    }
  }, [id]);

  const loadRoutesAndVehicles = () => {
    // Load routes
    const routesRef = ref(db, "routes");
    onValue(routesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const routesList = Object.keys(data).map((key) => ({
          ...data[key],
          id: key,
        }));
        setRoutes(
          routesList.filter((route: IRoute) => route.status === "active")
        );
      }
    });

    // Load vehicles
    const vehiclesRef = ref(db, "vehicles");
    onValue(vehiclesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const vehiclesList = Object.keys(data).map((key) => ({
          ...data[key],
          id: key,
        }));
        setVehicles(
          vehiclesList.filter(
            (vehicle: IVehicle) => vehicle.status === "active"
          )
        );
      }
    });
  };

  const loadTrip = () => {
    setLoading(true);
    const tripRef = ref(db, `trips/${id}`);
    onValue(tripRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setFormData({
          routeId: data.routeId,
          vehicleId: data.vehicleId,
          departureTime: new Date(data.departureTime),
          arrivalTime: new Date(data.arrivalTime),
          priceBase: data.priceBase.toString(),
          status: data.status,
        });
      }
      setLoading(false);
    });
  };

  const showDeparturePicker = () => {
    setDeparturePickerVisibility(true);
  };

  const hideDeparturePicker = () => {
    setDeparturePickerVisibility(false);
  };

  const showArrivalPicker = () => {
    setArrivalPickerVisibility(true);
  };

  const hideArrivalPicker = () => {
    setArrivalPickerVisibility(false);
  };

  const handleDepartureConfirm = (selectedDate: Date) => {
    setFormData((prev) => ({ ...prev, departureTime: selectedDate }));
    hideDeparturePicker();
  };

  const handleArrivalConfirm = (selectedDate: Date) => {
    setFormData((prev) => ({ ...prev, arrivalTime: selectedDate }));
    hideArrivalPicker();
  };

  const handleSave = async () => {
    if (!formData.routeId || !formData.vehicleId || !formData.priceBase) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    const priceBase = parseFloat(formData.priceBase);
    if (isNaN(priceBase) || priceBase <= 0) {
      Alert.alert("Lỗi", "Giá vé phải là số dương");
      return;
    }

    if (formData.departureTime >= formData.arrivalTime) {
      Alert.alert("Lỗi", "Thời gian đến phải sau thời gian khởi hành");
      return;
    }

    const selectedRoute = routes.find((route) => route.id === formData.routeId);
    const selectedVehicle = vehicles.find(
      (vehicle) => vehicle.id === formData.vehicleId
    );

    if (!selectedRoute || !selectedVehicle) {
      Alert.alert("Lỗi", "Vui lòng chọn tuyến đường và xe hợp lệ");
      return;
    }

    setSaving(true);
    try {
      const tripId = id ? id.toString() : `trip_${Date.now()}`;
      const tripData: ITrip = {
        id: tripId,
        routeId: formData.routeId,
        routeInfo: selectedRoute,
        vehicleId: formData.vehicleId,
        vehicleInfo: {
          id: selectedVehicle.id,
          plateNumber: selectedVehicle.plateNumber,
          type: selectedVehicle.type,
          driverName: selectedVehicle.driverName,
        },
        departureTime: formData.departureTime.toISOString(),
        arrivalTime: formData.arrivalTime.toISOString(),
        availableSeats: selectedVehicle.seatCount,
        bookedSeats: [],
        priceBase: priceBase,
        status: formData.status,
      };

      await set(ref(db, `trips/${tripId}`), tripData);

      Alert.alert(
        "Thành công",
        id ? "Đã cập nhật chuyến đi" : "Đã thêm chuyến đi mới",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert("Lỗi", "Không thể lưu thông tin chuyến đi");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleRouteChange = (routeId: string) => {
    const selectedRoute = routes.find((route) => route.id === routeId);
    if (selectedRoute) {
      setFormData((prev) => ({
        ...prev,
        routeId,
        priceBase: selectedRoute.totalPrice.toString(),
      }));
    }
  };

  const handleVehicleChange = (vehicleId: string) => {
    setFormData((prev) => ({ ...prev, vehicleId }));
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSelectedRoute = () =>
    routes.find((route) => route.id === formData.routeId);
  const getSelectedVehicle = () =>
    vehicles.find((vehicle) => vehicle.id === formData.vehicleId);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.sectionTitle}>Thông tin chuyến đi</Text>

        <Text style={styles.label}>Tuyến đường *</Text>
        <View style={styles.optionsContainer}>
          {routes.map((route) => (
            <TouchableOpacity
              key={route.id}
              style={[
                styles.option,
                formData.routeId === route.id && styles.optionActive,
              ]}
              onPress={() => handleRouteChange(route.id)}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.routeId === route.id && styles.optionTextActive,
                ]}
              >
                {route.name}
              </Text>
              <Text style={styles.optionSubtext}>
                {route.distanceKm} km • {route.duration}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Xe *</Text>
        <View style={styles.optionsContainer}>
          {vehicles.map((vehicle) => (
            <TouchableOpacity
              key={vehicle.id}
              style={[
                styles.option,
                formData.vehicleId === vehicle.id && styles.optionActive,
              ]}
              onPress={() => handleVehicleChange(vehicle.id)}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.vehicleId === vehicle.id && styles.optionTextActive,
                ]}
              >
                {vehicle.plateNumber} - {vehicle.type}
              </Text>
              <Text style={styles.optionSubtext}>
                {vehicle.driverName} • {vehicle.seatCount} ghế
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Thời gian khởi hành *</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={showDeparturePicker}
        >
          <Text style={styles.dateButtonText}>
            {formatDateTime(formData.departureTime)}
          </Text>
        </TouchableOpacity>

        <Text style={styles.label}>Thời gian đến *</Text>
        <TouchableOpacity style={styles.dateButton} onPress={showArrivalPicker}>
          <Text style={styles.dateButtonText}>
            {formatDateTime(formData.arrivalTime)}
          </Text>
        </TouchableOpacity>

        {/* DateTime Pickers */}
        <DateTimePickerModal
          isVisible={isDeparturePickerVisible}
          mode="datetime"
          onConfirm={handleDepartureConfirm}
          onCancel={hideDeparturePicker}
          date={formData.departureTime}
          locale="vi_VN"
          //   headerTextIOS="Chọn thời gian khởi hành"
          confirmTextIOS="Xác nhận"
          cancelTextIOS="Hủy"
        />

        <DateTimePickerModal
          isVisible={isArrivalPickerVisible}
          mode="datetime"
          onConfirm={handleArrivalConfirm}
          onCancel={hideArrivalPicker}
          date={formData.arrivalTime}
          locale="vi_VN"
          //   headerTextIOS="Chọn thời gian đến"
          confirmTextIOS="Xác nhận"
          cancelTextIOS="Hủy"
        />

        <Text style={styles.label}>Giá vé cơ bản (VND) *</Text>
        <TouchableOpacity style={styles.priceInput}>
          <Text style={styles.priceText}>
            {new Intl.NumberFormat("vi-VN").format(
              parseInt(formData.priceBase) || 0
            )}{" "}
            VND
          </Text>
        </TouchableOpacity>
        <Text style={styles.helperText}>
          Giá vé được lấy tự động từ tuyến đường đã chọn
        </Text>

        <Text style={styles.label}>Trạng thái</Text>
        <View style={styles.statusContainer}>
          {(["active", "cancelled", "completed"] as const).map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusOption,
                formData.status === status && styles.statusOptionActive,
              ]}
              onPress={() => setFormData((prev) => ({ ...prev, status }))}
            >
              <Text
                style={[
                  styles.statusText,
                  formData.status === status && styles.statusTextActive,
                ]}
              >
                {status === "active"
                  ? "Đang hoạt động"
                  : status === "cancelled"
                  ? "Đã hủy"
                  : "Hoàn thành"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Thông tin tổng hợp */}
        {(getSelectedRoute() || getSelectedVehicle()) && (
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>Tóm tắt chuyến đi</Text>

            {getSelectedRoute() && (
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Tuyến đường:</Text>
                <Text style={styles.summaryValue}>
                  {getSelectedRoute()?.name}
                </Text>
              </View>
            )}

            {getSelectedVehicle() && (
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Phương tiện:</Text>
                <Text style={styles.summaryValue}>
                  {getSelectedVehicle()?.plateNumber} -{" "}
                  {getSelectedVehicle()?.type}
                </Text>
              </View>
            )}

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Thời gian:</Text>
              <Text style={styles.summaryValue}>
                {formatDateTime(formData.departureTime)} →{" "}
                {formatDateTime(formData.arrivalTime)}
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Số ghế trống:</Text>
              <Text style={styles.summaryValue}>
                {getSelectedVehicle()?.seatCount || 0} ghế
              </Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.saveButtonText}>
              {id ? "Cập nhật" : "Thêm chuyến đi"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelButtonText}>Hủy</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  form: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  optionsContainer: {
    marginBottom: 16,
  },
  option: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  optionActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  optionText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  optionTextActive: {
    color: "white",
  },
  optionSubtext: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  dateButton: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  dateButtonText: {
    fontSize: 16,
    color: "#333",
  },
  priceInput: {
    backgroundColor: "#f0f0f0",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  priceText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  helperText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 16,
    fontStyle: "italic",
  },
  statusContainer: {
    flexDirection: "row",
    marginBottom: 24,
    gap: 8,
  },
  statusOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  statusOptionActive: {
    backgroundColor: "#007AFF",
  },
  statusText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  statusTextActive: {
    color: "white",
  },
  summary: {
    backgroundColor: "#e3f2fd",
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1976d2",
    marginBottom: 12,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    flex: 1,
    textAlign: "right",
  },
  saveButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
  },
});
