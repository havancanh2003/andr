// ================= USERS =================
export interface IUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  password: string;
  role: "customer" | "admin" | "driver";
  createdAt: string; // ISO date
}
export interface AuthContextType {
  user: IUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Omit<IUser, "id" | "createdAt">) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}
// ================= VEHICLES =================
export interface ISeat {
  seatNumber: number;
  row: number;
  column: number;
  status: "available" | "booked" | "maintenance";
}
export interface IVehicle {
  id: string;
  plateNumber: string;
  type: "Limousine" | "Xe giường nằm" | "Vip" | "Xe thường"; // "Limousine", "Xe giường nằm", ...
  seatCount: number;
  seatLayout: ISeat[];
  driverName: string;
  status: "active" | "inactive" | "maintenance";
}

// ================= ROUTES =================
export interface IStop {
  stopId: string;
  name: string;
  order: number;
  priceToNext: number; // giá đến điểm kế tiếp
  accumulatedPrice: number;
}

export interface IRoute {
  id: string;
  name: string;
  duration: string; // ex: "3h30m"
  distanceKm: number;
  stops: IStop[];
  totalPrice: number;
  status: "active" | "inactive";
}

// ================= TRIPS =================
export interface ITripVehicleInfo {
  id: string;
  plateNumber: string;
  type: string;
  driverName: string;
}

export interface ITrip {
  id: string;
  routeId: string;
  routeInfo: IRoute; // snapshot tránh join
  vehicleId: string;
  vehicleInfo: ITripVehicleInfo; // snapshot tránh join
  departureTime: string; // ISO date
  arrivalTime: string; // ISO date
  availableSeats: number;
  bookedSeats: number[]; // danh sách ghế đã đặt
  priceBase: number; // giá cơ bản full tuyến
  status: "active" | "cancelled" | "completed";
}

// ================= BOOKINGS =================
export interface ITripInfoSnapshot {
  routeName: string;
  vehiclePlate: string;
  departureTime: string;
}

export interface IBooking {
  id: string;
  bookingCode: string;
  userId: string;
  userInfo: IUser; // snapshot
  tripId: string;
  tripInfo: ITripInfoSnapshot;
  seatNumber: number;
  pickupStop: string; // điểm lên
  dropoffStop: string; // điểm xuống
  price: number;
  totalPrice: number;
  paymentStatus: "unpaid" | "paid" | "refunded";
  bookingStatus: "pending" | "confirmed" | "cancelled";
  bookedAt: string;
}
export interface INotification {
  id: string; // id tự sinh (push key)
  userId: string | "all"; // "all" = thông báo chung, hoặc id user cụ thể
  title: string; // tiêu đề ngắn
  message: string; // nội dung chi tiết
  type: "booking" | "payment" | "system" | "promotion"; // loại thông báo
  relatedBookingId?: string; // liên kết đến booking (nếu có)
  createdAt: string; // ISO date
  read: boolean; // người dùng đã xem chưa
  bookingCode?: string;
}
export interface IBookingHistory {
  id: string; // id tự sinh (push key)
  bookingId: string; // liên kết đến IBooking
  bookingCode?: string;
  userId: string;
  action: "created" | "confirmed" | "cancelled" | "paid" | "refunded"; // hành động
  description: string; // mô tả chi tiết (VD: "Đặt vé ghế 12", "Đã thanh toán vé")
  createdAt: string; // ISO date
}
