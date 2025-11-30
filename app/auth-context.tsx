// import { db } from "@/firebaseConfig";
// import { IUser } from "@/schema/interfaces";
// import { get, push, ref, set } from "firebase/database";
// import React, { createContext, useContext, useEffect, useState } from "react";
// import { Alert } from "react-native";
// import { simpleHash, verifyPassword } from "./utils/hash";
// // @ts-ignore
// import AsyncStorage from "@react-native-async-storage/async-storage";

// interface AuthContextType {
//   user: IUser | null;
//   login: (email: string, password: string) => Promise<boolean>;
//   register: (userData: Omit<IUser, "id" | "createdAt">) => Promise<boolean>;
//   logout: () => Promise<void>;
//   loading: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export function AuthProvider({ children }: { children: React.ReactNode }) {
//   const [user, setUser] = useState<IUser | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [isLoggingOut, setIsLoggingOut] = useState(false);

//   // Kiểm tra phiên đăng nhập khi khởi động app
//   useEffect(() => {
//     checkStoredAuth();
//   }, []);

//   const checkStoredAuth = async () => {
//     try {
//       const storedUser = await AsyncStorage.getItem("user");
//       if (storedUser) {
//         const userData = JSON.parse(storedUser);
//         setUser(userData);
//       }
//     } catch (error) {
//       console.error("Error checking stored auth:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const login = async (email: string, password: string): Promise<boolean> => {
//     try {
//       setLoading(true);

//       // Lấy tất cả users từ Firebase
//       const usersRef = ref(db, "users");
//       const snapshot = await get(usersRef);

//       if (!snapshot.exists()) {
//         Alert.alert("Lỗi", "Không tìm thấy người dùng nào");
//         return false;
//       }

//       const users = snapshot.val();

//       // Tìm user theo email
//       const foundUserKey = Object.keys(users).find(
//         (key) => users[key].email === email
//       );

//       if (!foundUserKey) {
//         Alert.alert("Lỗi", "Email không tồn tại");
//         return false;
//       }

//       const foundUser = users[foundUserKey];

//       // Verify password
//       if (!verifyPassword(password, foundUser.password)) {
//         Alert.alert("Lỗi", "Mật khẩu không đúng");
//         return false;
//       }

//       // Cập nhật thông tin user đầy đủ
//       const userWithId = {
//         ...foundUser,
//         id: foundUserKey,
//       };

//       setUser(userWithId);
//       await AsyncStorage.setItem("user", JSON.stringify(userWithId));
//       return true;
//     } catch (error: any) {
//       console.error("Login error:", error);
//       Alert.alert("Lỗi", "Đăng nhập thất bại: " + error.message);
//       return false;
//     } finally {
//       setLoading(false);
//     }
//   };

//   const register = async (
//     userData: Omit<IUser, "id" | "createdAt">
//   ): Promise<boolean> => {
//     try {
//       setLoading(true);

//       // Kiểm tra email đã tồn tại chưa
//       const usersRef = ref(db, "users");
//       const snapshot = await get(usersRef);

//       if (snapshot.exists()) {
//         const users = snapshot.val();
//         const emailExists = Object.values(users).some(
//           (user: any) => user.email === userData.email
//         );

//         if (emailExists) {
//           Alert.alert("Lỗi", "Email đã được sử dụng");
//           return false;
//         }
//       }

//       // Tạo user mới
//       const newUserRef = push(usersRef);
//       const newUser: IUser = {
//         ...userData,
//         id: newUserRef.key!,
//         password: simpleHash(userData.password),
//         createdAt: new Date().toISOString(),
//       };

//       await set(newUserRef, newUser);
//       Alert.alert("Thành công", "Đăng ký thành công! Vui lòng đăng nhập.");
//       return true;
//     } catch (error: any) {
//       console.error("Register error:", error);
//       Alert.alert("Lỗi", "Đăng ký thất bại: " + error.message);
//       return false;
//     } finally {
//       setLoading(false);
//     }
//   };

//   const logout = async (): Promise<void> => {
//     try {
//       if (isLoggingOut) return;

//       setIsLoggingOut(true);
//       console.log("Starting logout process...");

//       // Xóa state trước
//       setUser(null);

//       // Xóa storage
//       await AsyncStorage.removeItem("user");

//       console.log("Logout successful - user cleared");

//       // Reset trạng thái
//       setIsLoggingOut(false);
//     } catch (error) {
//       console.error("Logout error:", error);
//       setIsLoggingOut(false);
//       throw error;
//     }
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         login,
//         register,
//         logout,
//         loading: loading || isLoggingOut,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// }
import { IUser } from "@/schema/interfaces";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AuthContextType {
  user: IUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Omit<IUser, "id" | "createdAt">) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user data for admin
const mockAdminUser: IUser = {
  id: "1",
  name: "Admin User",
  phone: "0123456789",
  email: "admin@example.com",
  password: "hashed_password",
  role: "admin",
  createdAt: new Date().toISOString(),
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Khởi tạo auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Trong thực tế, bạn sẽ check AsyncStorage ở đây
        // const storedUser = await AsyncStorage.getItem('user');
        // if (storedUser) {
        //   setUser(JSON.parse(storedUser));
        // } else {
        //   setUser(mockAdminUser);
        // }

        // Tạm thời set mock admin user
        setUser(mockAdminUser);
      } catch (error) {
        console.error("Error initializing auth:", error);
        setUser(mockAdminUser); // Fallback to mock user
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Implementation for login
    return true;
  };

  const register = async (
    userData: Omit<IUser, "id" | "createdAt">
  ): Promise<boolean> => {
    // Implementation for register
    return true;
  };

  const logout = () => {
    setUser(null);
    console.log("Logout called");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        loading,
      }}
    >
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
