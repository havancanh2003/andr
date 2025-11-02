import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../auth-context";

export default function RegisterScreen() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    const { name, phone, email, password, confirmPassword } = formData;

    if (!name || !phone || !email || !password) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Lỗi", "Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    setLoading(true);
    const success = await register({
      name,
      phone,
      email,
      password,
      role: "customer", // Mặc định là customer
    });

    if (success) {
      router.replace("/(auth)/login");
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: "white" }}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ flex: 1, paddingHorizontal: 24, paddingVertical: 48 }}>
          <Text
            style={{
              fontSize: 32,
              fontWeight: "bold",
              textAlign: "center",
              marginBottom: 32,
              color: "#1f2937",
            }}
          >
            Đăng ký
          </Text>

          <View style={{ gap: 16, marginBottom: 24 }}>
            <View>
              <Text
                style={{ marginBottom: 8, fontWeight: "500", color: "#374151" }}
              >
                Họ và tên
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#d1d5db",
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  fontSize: 16,
                  backgroundColor: "#f9fafb",
                }}
                placeholder="Nhập họ và tên"
                value={formData.name}
                onChangeText={(value) => handleChange("name", value)}
              />
            </View>

            <View>
              <Text
                style={{ marginBottom: 8, fontWeight: "500", color: "#374151" }}
              >
                Số điện thoại
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#d1d5db",
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  fontSize: 16,
                  backgroundColor: "#f9fafb",
                }}
                placeholder="Nhập số điện thoại"
                value={formData.phone}
                onChangeText={(value) => handleChange("phone", value)}
                keyboardType="phone-pad"
              />
            </View>

            <View>
              <Text
                style={{ marginBottom: 8, fontWeight: "500", color: "#374151" }}
              >
                Email
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#d1d5db",
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  fontSize: 16,
                  backgroundColor: "#f9fafb",
                }}
                placeholder="Nhập email"
                value={formData.email}
                onChangeText={(value) => handleChange("email", value)}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>

            <View>
              <Text
                style={{ marginBottom: 8, fontWeight: "500", color: "#374151" }}
              >
                Mật khẩu
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#d1d5db",
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  fontSize: 16,
                  backgroundColor: "#f9fafb",
                }}
                placeholder="Nhập mật khẩu (ít nhất 6 ký tự)"
                value={formData.password}
                onChangeText={(value) => handleChange("password", value)}
                secureTextEntry
                autoComplete="password-new"
              />
            </View>

            <View>
              <Text
                style={{ marginBottom: 8, fontWeight: "500", color: "#374151" }}
              >
                Xác nhận mật khẩu
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: "#d1d5db",
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  fontSize: 16,
                  backgroundColor: "#f9fafb",
                }}
                placeholder="Nhập lại mật khẩu"
                value={formData.confirmPassword}
                onChangeText={(value) => handleChange("confirmPassword", value)}
                secureTextEntry
                autoComplete="password-new"
              />
            </View>
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: "#10b981",
              borderRadius: 8,
              paddingVertical: 16,
              marginBottom: 16,
              shadowColor: "#10b981",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text
                style={{
                  color: "white",
                  textAlign: "center",
                  fontWeight: "600",
                  fontSize: 18,
                }}
              >
                Đăng ký
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ alignItems: "center", marginTop: 16 }}>
            <Text style={{ color: "#6b7280", marginBottom: 8 }}>
              Đã có tài khoản?
            </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text
                  style={{ color: "#3b82f6", fontWeight: "600", fontSize: 16 }}
                >
                  Đăng nhập ngay
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
