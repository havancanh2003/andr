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

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const router = useRouter();

  // Nếu đã đăng nhập thì chuyển hướng
  React.useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        router.replace("/(admin)" as any);
      } else {
        router.replace("/(tabs)" as any);
      }
    }
  }, [user]);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập email và mật khẩu");
      return;
    }

    setLoading(true);
    const success = await login(email, password);
    if (!success) {
      setPassword("");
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
              marginBottom: 48,
              color: "#1f2937",
            }}
          >
            Đăng nhập
          </Text>

          <View style={{ gap: 16, marginBottom: 24 }}>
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
                placeholder="Nhập email của bạn"
                value={email}
                onChangeText={setEmail}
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
                placeholder="Nhập mật khẩu"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
              />
            </View>
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: "#3b82f6",
              borderRadius: 8,
              paddingVertical: 16,
              marginBottom: 16,
              shadowColor: "#3b82f6",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={handleLogin}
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
                Đăng nhập
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ alignItems: "center", marginTop: 16 }}>
            <Text style={{ color: "#6b7280", marginBottom: 8 }}>
              Chưa có tài khoản?
            </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text
                  style={{ color: "#3b82f6", fontWeight: "600", fontSize: 16 }}
                >
                  Đăng ký ngay
                </Text>
              </TouchableOpacity>
            </Link>
          </View>

          {/* Thông tin tài khoản test */}
          <View
            style={{
              marginTop: 32,
              padding: 16,
              backgroundColor: "#f3f4f6",
              borderRadius: 8,
            }}
          >
            <Text
              style={{
                fontWeight: "600",
                marginBottom: 12,
                textAlign: "center",
                color: "#1f2937",
              }}
            >
              Tài khoản test:
            </Text>
            <Text style={{ fontSize: 14, color: "#6b7280", marginBottom: 4 }}>
              👨‍💼 Admin: admin@example.com / admin123
            </Text>
            <Text style={{ fontSize: 14, color: "#6b7280", marginBottom: 4 }}>
              👤 Customer: customer@example.com / customer123
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
