// app/admin/vehicle-form.tsx
import {
  addVehicle,
  getVehicleById,
  updateVehicle,
} from "@/schema/databaseService";
import { ISeat, IVehicle } from "@/schema/interfaces";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Định nghĩa các loại xe được phép
const vehicleTypes: IVehicle["type"][] = [
  "Limousine",
  "Xe giường nằm",
  "Vip",
  "Xe thường",
];

export default function VehicleForm() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    plateNumber: "",
    type: "Limousine" as IVehicle["type"],
    seatCount: "",
    driverName: "",
    status: "active" as IVehicle["status"],
  });

  useEffect(() => {
    if (id) {
      loadVehicle();
    }
  }, [id]);

  const loadVehicle = async () => {
    setLoading(true);
    try {
      const vehicleData = await getVehicleById(id as string);
      if (vehicleData) {
        setFormData({
          plateNumber: vehicleData.plateNumber,
          type: vehicleData.type,
          seatCount: vehicleData.seatCount.toString(),
          driverName: vehicleData.driverName || "",
          status: vehicleData.status,
        });
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải thông tin xe");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const generateSeatLayout = (seatCount: number): ISeat[] => {
    const seats: ISeat[] = [];
    const columnsPerRow = 4;

    for (let i = 0; i < seatCount; i++) {
      seats.push({
        seatNumber: i + 1,
        row: Math.floor(i / columnsPerRow) + 1,
        column: (i % columnsPerRow) + 1,
        status: "available",
      });
    }
    return seats;
  };

  const handleSave = async () => {
    if (!formData.plateNumber || !formData.type || !formData.seatCount) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    const seatCount = parseInt(formData.seatCount);
    if (isNaN(seatCount) || seatCount <= 0) {
      Alert.alert("Lỗi", "Số ghế phải là số dương");
      return;
    }

    setSaving(true);
    try {
      const vehicleId = id ? id.toString() : `vehicle_${Date.now()}`;
      const vehicleData: IVehicle = {
        id: vehicleId,
        plateNumber: formData.plateNumber,
        type: formData.type,
        seatCount: seatCount,
        seatLayout: generateSeatLayout(seatCount),
        driverName: formData.driverName,
        status: formData.status,
      };

      if (id) {
        await updateVehicle(vehicleData);
      } else {
        await addVehicle(vehicleData);
      }

      Alert.alert("Thành công", id ? "Đã cập nhật xe" : "Đã thêm xe mới", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể lưu thông tin xe");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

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
        <Text style={styles.label}>Biển số xe *</Text>
        <TextInput
          style={styles.input}
          value={formData.plateNumber}
          onChangeText={(value) => handleChange("plateNumber", value)}
          placeholder="Nhập biển số xe"
        />

        <Text style={styles.label}>Số ghế *</Text>
        <TextInput
          style={styles.input}
          value={formData.seatCount}
          onChangeText={(value) => handleChange("seatCount", value)}
          placeholder="Nhập số ghế"
          keyboardType="numeric"
        />

        <Text style={styles.label}>Tài xế</Text>
        <TextInput
          style={styles.input}
          value={formData.driverName}
          onChangeText={(value) => handleChange("driverName", value)}
          placeholder="Nhập tên tài xế (tùy chọn)"
        />

        <Text style={styles.label}>Loại xe *</Text>
        <View style={styles.typeContainer}>
          {vehicleTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typeOption,
                formData.type === type && styles.typeOptionActive,
              ]}
              onPress={() => handleChange("type", type)}
            >
              <Text
                style={[
                  styles.typeText,
                  formData.type === type && styles.typeTextActive,
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Trạng thái</Text>
        <View style={styles.statusContainer}>
          {(["active", "inactive", "maintenance"] as const).map((status) => (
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
                {status === "active"
                  ? "Hoạt động"
                  : status === "inactive"
                  ? "Ngừng hoạt động"
                  : "Bảo trì"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.saveButtonText}>
              {id ? "Cập nhật" : "Thêm xe"}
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
  typeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
    gap: 8,
  },
  typeOption: {
    flex: 1,
    minWidth: "48%",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  typeOptionActive: {
    backgroundColor: "#007AFF",
  },
  typeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  typeTextActive: {
    color: "white",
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
