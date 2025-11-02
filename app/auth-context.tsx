import { db } from "@/firebaseConfig";
import { IUser } from "@/schema/interfaces";
import { get, push, ref, set } from "firebase/database";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { simpleHash, verifyPassword } from "./utils/hash";
// @ts-ignore
import AsyncStorage from "@react-native-async-storage/async-storage";
interface AuthContextType {
  user: IUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Omit<IUser, "id" | "createdAt">) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Kiểm tra phiên đăng nhập khi khởi động app
  useEffect(() => {
    checkStoredAuth();
  }, []);

  const checkStoredAuth = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Error checking stored auth:", error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setLoading(true);

      // Lấy tất cả users từ Firebase
      const usersRef = ref(db, "users");
      const snapshot = await get(usersRef);

      if (!snapshot.exists()) {
        Alert.alert("Lỗi", "Không tìm thấy người dùng nào");
        return false;
      }

      const users = snapshot.val();

      // Tìm user theo email
      const foundUserKey = Object.keys(users).find(
        (key) => users[key].email === email
      );

      if (!foundUserKey) {
        Alert.alert("Lỗi", "Email không tồn tại");
        return false;
      }

      const foundUser = users[foundUserKey];

      // Verify password
      if (!verifyPassword(password, foundUser.password)) {
        Alert.alert("Lỗi", "Mật khẩu không đúng");
        return false;
      }

      setUser(foundUser);
      await AsyncStorage.setItem("user", JSON.stringify(foundUser));
      return true;
    } catch (error: any) {
      console.error("Login error:", error);
      Alert.alert("Lỗi", "Đăng nhập thất bại: " + error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    userData: Omit<IUser, "id" | "createdAt">
  ): Promise<boolean> => {
    try {
      setLoading(true);

      // Kiểm tra email đã tồn tại chưa
      const usersRef = ref(db, "users");
      const snapshot = await get(usersRef);

      if (snapshot.exists()) {
        const users = snapshot.val();
        const emailExists = Object.values(users).some(
          (user: any) => user.email === userData.email
        );

        if (emailExists) {
          Alert.alert("Lỗi", "Email đã được sử dụng");
          return false;
        }
      }

      // Tạo user mới
      const newUserRef = push(usersRef);
      const newUser: IUser = {
        ...userData,
        id: newUserRef.key!,
        password: simpleHash(userData.password), // Băm mật khẩu
        createdAt: new Date().toISOString(),
      };

      await set(newUserRef, newUser);

      Alert.alert("Thành công", "Đăng ký thành công! Vui lòng đăng nhập.");
      return true;
    } catch (error: any) {
      console.error("Register error:", error);
      Alert.alert("Lỗi", "Đăng ký thất bại: " + error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      console.log("Starting logout process...");
      setUser(null);
      await AsyncStorage.removeItem("user");
      console.log("Logout successful - user cleared");

      // Điều hướng về login ngay lập tức
      // Sử dụng window.location hoặc expo-router navigation
      const { router } = require("expo-router");
      router.replace("/(auth)/login");
      //   if (typeof window !== "undefined") {
      //     // For web
      //     window.location.href = "/";
      //   } else {
      //     // For mobile - sử dụng expo-router
      //     const { router } = require("expo-router");
      //     router.replace("/(auth)/login");
      //   }
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
