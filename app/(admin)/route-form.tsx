// app/admin/route-form.tsx
import {
  addRouteWithStops,
  getRouteById,
  updateRoute,
} from "@/schema/databaseService";
import { IRoute, IStop } from "@/schema/interfaces";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function RouteForm() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    duration: "",
    distanceKm: "",
    totalPrice: "",
    status: "active" as "active" | "inactive",
  });

  const [stops, setStops] = useState<IStop[]>([]);

  useEffect(() => {
    if (id) {
      loadRoute();
    }
  }, [id]);

  const loadRoute = async () => {
    setLoading(true);
    try {
      const routeData = await getRouteById(id as string);
      if (routeData) {
        setFormData({
          name: routeData.name,
          duration: routeData.duration,
          distanceKm: routeData.distanceKm.toString(),
          totalPrice: routeData.totalPrice.toString(),
          status: routeData.status,
        });
        setStops(routeData.stops || []);
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải thông tin tuyến đường");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const addStop = () => {
    const newStop: IStop = {
      stopId: `stop_${Date.now()}`,
      name: "",
      order: stops.length + 1,
      priceToNext: 0,
      accumulatedPrice: 0,
    };
    setStops([...stops, newStop]);
  };

  const updateStop = (
    index: number,
    field: keyof IStop,
    value: string | number
  ) => {
    const updatedStops = [...stops];

    if (field === "name") {
      updatedStops[index].name = value as string;
    } else if (field === "priceToNext") {
      updatedStops[index].priceToNext = Number(value);
    }

    // Tính toán accumulatedPrice
    let accumulated = 0;
    for (let i = 0; i < updatedStops.length; i++) {
      if (i > 0) {
        accumulated += updatedStops[i - 1].priceToNext;
      }
      updatedStops[i].accumulatedPrice = accumulated;
    }

    setStops(updatedStops);

    // Cập nhật totalPrice
    if (updatedStops.length > 0) {
      const lastStop = updatedStops[updatedStops.length - 1];
      setFormData((prev) => ({
        ...prev,
        totalPrice: lastStop.accumulatedPrice.toString(),
      }));
    }
  };

  const removeStop = (index: number) => {
    if (stops.length <= 2) {
      Alert.alert("Lỗi", "Tuyến đường cần ít nhất 2 điểm dừng");
      return;
    }

    const updatedStops = stops
      .filter((_, i) => i !== index)
      .map((stop, i) => ({ ...stop, order: i + 1 }));

    setStops(updatedStops);

    // Cập nhật totalPrice
    if (updatedStops.length > 0) {
      const lastStop = updatedStops[updatedStops.length - 1];
      setFormData((prev) => ({
        ...prev,
        totalPrice: lastStop.accumulatedPrice.toString(),
      }));
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.duration || !formData.distanceKm) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    if (stops.length < 2) {
      Alert.alert("Lỗi", "Tuyến đường cần ít nhất 2 điểm dừng");
      return;
    }

    // Kiểm tra tên các điểm dừng
    for (const stop of stops) {
      if (!stop.name.trim()) {
        Alert.alert("Lỗi", "Vui lòng điền tên cho tất cả các điểm dừng");
        return;
      }
    }

    const distanceKm = parseFloat(formData.distanceKm);
    if (isNaN(distanceKm) || distanceKm <= 0) {
      Alert.alert("Lỗi", "Quãng đường phải là số dương");
      return;
    }

    setSaving(true);
    try {
      const routeId = id ? id.toString() : `route_${Date.now()}`;
      const totalPrice =
        stops.length > 0 ? stops[stops.length - 1].accumulatedPrice : 0;

      const routeData: Omit<IRoute, "stops"> = {
        id: routeId,
        name: formData.name,
        duration: formData.duration,
        distanceKm: distanceKm,
        totalPrice: totalPrice,
        status: formData.status,
      };

      if (id) {
        // Update existing route
        await updateRoute(routeData, stops);
      } else {
        // Create new route
        await addRouteWithStops(routeData, stops);
      }

      Alert.alert(
        "Thành công",
        id ? "Đã cập nhật tuyến đường" : "Đã thêm tuyến đường mới",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert("Lỗi", "Không thể lưu thông tin tuyến đường");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const renderStopItem = ({ item, index }: { item: IStop; index: number }) => (
    <View style={styles.stopCard}>
      <View style={styles.stopHeader}>
        <Text style={styles.stopOrder}>Điểm {index + 1}</Text>
        {index >= 2 && (
          <TouchableOpacity
            style={styles.removeStopButton}
            onPress={() => removeStop(index)}
          >
            <Text style={styles.removeStopText}>×</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.label}>Tên điểm dừng *</Text>
      <TextInput
        style={styles.input}
        value={item.name}
        onChangeText={(value) => updateStop(index, "name", value)}
        placeholder="Nhập tên điểm dừng"
      />

      {index < stops.length - 1 && (
        <>
          <Text style={styles.label}>Giá đến điểm kế tiếp (VND)</Text>
          <TextInput
            style={styles.input}
            value={item.priceToNext.toString()}
            onChangeText={(value) =>
              updateStop(index, "priceToNext", value.replace(/[^0-9]/g, ""))
            }
            placeholder="0"
            keyboardType="numeric"
          />
        </>
      )}

      <Text style={styles.accumulatedPrice}>
        Giá tích lũy:{" "}
        {new Intl.NumberFormat("vi-VN").format(item.accumulatedPrice)} VND
      </Text>
    </View>
  );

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
        <Text style={styles.sectionTitle}>Thông tin tuyến đường</Text>

        <Text style={styles.label}>Tên tuyến đường *</Text>
        <TextInput
          style={styles.input}
          value={formData.name}
          onChangeText={(value) => handleChange("name", value)}
          placeholder="VD: Hà Nội - Hải Phòng"
        />

        <Text style={styles.label}>Thời gian di chuyển *</Text>
        <TextInput
          style={styles.input}
          value={formData.duration}
          onChangeText={(value) => handleChange("duration", value)}
          placeholder="VD: 2h30m"
        />

        <Text style={styles.label}>Quãng đường (km) *</Text>
        <TextInput
          style={styles.input}
          value={formData.distanceKm}
          onChangeText={(value) =>
            handleChange("distanceKm", value.replace(/[^0-9.]/g, ""))
          }
          placeholder="VD: 120"
          keyboardType="numeric"
        />

        <Text style={styles.label}>Tổng giá vé</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#f0f0f0" }]}
          value={new Intl.NumberFormat("vi-VN").format(
            parseInt(formData.totalPrice) || 0
          )}
          editable={false}
          placeholder="Tự động tính từ các điểm dừng"
        />

        <Text style={styles.label}>Trạng thái</Text>
        <View style={styles.statusContainer}>
          {(["active", "inactive"] as const).map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusOption,
                formData.status === status && styles.statusOptionActive,
              ]}
              onPress={() => handleChange("status", status)}
            >
              <Text
                style={[
                  styles.statusText,
                  formData.status === status && styles.statusTextActive,
                ]}
              >
                {status === "active" ? "Đang hoạt động" : "Ngừng hoạt động"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Điểm dừng</Text>
        <Text style={styles.sectionSubtitle}>
          Tổng số điểm dừng: {stops.length} | Tổng giá:{" "}
          {new Intl.NumberFormat("vi-VN").format(
            parseInt(formData.totalPrice) || 0
          )}{" "}
          VND
        </Text>

        <FlatList
          data={stops}
          renderItem={renderStopItem}
          keyExtractor={(item) => item.stopId}
          scrollEnabled={false}
          style={styles.stopsList}
        />

        <TouchableOpacity style={styles.addStopButton} onPress={addStop}>
          <Text style={styles.addStopButtonText}>+ Thêm điểm dừng</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.saveButtonText}>
              {id ? "Cập nhật" : "Thêm tuyến đường"}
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
    marginTop: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
    fontStyle: "italic",
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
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
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  statusTextActive: {
    color: "white",
  },
  stopsList: {
    marginBottom: 16,
  },
  stopCard: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  stopHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  stopOrder: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#007AFF",
  },
  removeStopButton: {
    backgroundColor: "#F44336",
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  removeStopText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  accumulatedPrice: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "500",
    marginTop: 8,
  },
  addStopButton: {
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 24,
  },
  addStopButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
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
