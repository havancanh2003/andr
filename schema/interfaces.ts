// ================= USERS =================
export interface IUser {
  id: string;
  name: string;
  phone: string;
  role: "customer" | "admin" | "driver";
  createdAt: string; // ISO date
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
  type: string; // "Limousine", "Xe giường nằm", ...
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
  userId: string;
  userInfo: IUser; // snapshot
  tripId: string;
  tripInfo: ITripInfoSnapshot;
  seatNumber: number;
  pickupStop: string;  // điểm lên
  dropoffStop: string; // điểm xuống
  price: number;
  paymentStatus: "unpaid" | "paid" | "refunded";
  bookingStatus: "pending" | "confirmed" | "cancelled";
  bookedAt: string;
}
