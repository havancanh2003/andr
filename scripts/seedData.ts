import { simpleHash } from "@/app/utils/hash";
import { ref, set } from "firebase/database";
import { db } from "../firebaseConfig";
import { IBooking, IRoute, IUser, IVehicle } from "../schema/interfaces";

export async function seed() {
  console.log("Seeding full detailed dataset...");

  // ================= USERS =================
  const users = {
    user_001: {
      id: "user_001",
      name: "Nguyễn Văn A",
      phone: "0339972579",
      email: "customer@example.com",
      password: simpleHash("customer123"), // Mật khẩu đã băm
      role: "customer",
      createdAt: "2025-10-01T08:00:00+07:00",
    } as IUser,
    user_002: {
      id: "user_002",
      name: "Trần Thị B",
      phone: "0909988776",
      email: "customer2@example.com",
      password: simpleHash("customer123"),
      role: "customer",
      createdAt: "2025-10-02T09:00:00+07:00",
    } as IUser,
    user_003: {
      id: "user_003",
      name: "Admin Nhà Xe",
      phone: "0909000111",
      email: "admin@example.com",
      password: simpleHash("admin123"), // Mật khẩu đã băm
      role: "admin",
      createdAt: "2025-10-01T07:30:00+07:00",
    } as IUser,
  };

  // ================= VEHICLES =================
  const vehicles = {
    vehicle_001: {
      id: "vehicle_001",
      plateNumber: "29B-12345",
      type: "Xe giường nằm", // Đã sửa
      seatCount: 40,
      seatLayout: Array.from({ length: 40 }, (_, i) => ({
        seatNumber: i + 1,
        row: Math.floor(i / 4) + 1,
        column: (i % 4) + 1,
        status: "available",
      })),
      driverName: "Nguyễn Hữu Long",
      status: "active",
    } as IVehicle,
    vehicle_002: {
      id: "vehicle_002",
      plateNumber: "14B-67890",
      type: "Limousine", // Đã sửa
      seatCount: 9,
      seatLayout: Array.from({ length: 9 }, (_, i) => ({
        seatNumber: i + 1,
        row: Math.floor(i / 3) + 1,
        column: (i % 3) + 1,
        status: "available",
      })),
      driverName: "Phạm Đức Nam",
      status: "active",
    } as IVehicle,
    vehicle_003: {
      id: "vehicle_003",
      plateNumber: "30B-88888",
      type: "Xe thường", // Đã sửa
      seatCount: 29,
      seatLayout: Array.from({ length: 29 }, (_, i) => ({
        seatNumber: i + 1,
        row: Math.floor(i / 5) + 1,
        column: (i % 5) + 1,
        status: "available",
      })),
      driverName: "Lê Văn An",
      status: "maintenance",
    } as IVehicle,
  };

  // ================= ROUTES =================
  const routes = {
    route_001: {
      id: "route_001",
      name: "Hà Nội – Quảng Ninh",
      duration: "3h30m",
      distanceKm: 160,
      stops: [
        {
          stopId: "stop_1",
          name: "Bến xe Mỹ Đình",
          order: 1,
          priceToNext: 0,
          accumulatedPrice: 0,
        },
        {
          stopId: "stop_2",
          name: "Cầu Chương Dương",
          order: 2,
          priceToNext: 30000,
          accumulatedPrice: 30000,
        },
        {
          stopId: "stop_3",
          name: "Uông Bí",
          order: 3,
          priceToNext: 50000,
          accumulatedPrice: 80000,
        },
        {
          stopId: "stop_4",
          name: "Bãi Cháy",
          order: 4,
          priceToNext: 100000,
          accumulatedPrice: 180000,
        },
      ],
      totalPrice: 180000,
      status: "active",
    } as IRoute,

    route_002: {
      id: "route_002",
      name: "Hà Nội – Hải Phòng",
      duration: "2h00m",
      distanceKm: 120,
      stops: [
        {
          stopId: "stop_1",
          name: "Gia Lâm",
          order: 1,
          priceToNext: 0,
          accumulatedPrice: 0,
        },
        {
          stopId: "stop_2",
          name: "Hưng Yên",
          order: 2,
          priceToNext: 40000,
          accumulatedPrice: 40000,
        },
        {
          stopId: "stop_3",
          name: "Hải Phòng",
          order: 3,
          priceToNext: 80000,
          accumulatedPrice: 120000,
        },
      ],
      totalPrice: 120000,
      status: "active",
    } as IRoute,

    route_003: {
      id: "route_003",
      name: "Quảng Ninh – Hà Nội",
      duration: "3h30m",
      distanceKm: 160,
      stops: [
        {
          stopId: "stop_1",
          name: "Bãi Cháy",
          order: 1,
          priceToNext: 0,
          accumulatedPrice: 0,
        },
        {
          stopId: "stop_2",
          name: "Uông Bí",
          order: 2,
          priceToNext: 50000,
          accumulatedPrice: 50000,
        },
        {
          stopId: "stop_3",
          name: "Gia Lâm",
          order: 3,
          priceToNext: 130000,
          accumulatedPrice: 180000,
        },
      ],
      totalPrice: 180000,
      status: "active",
    } as IRoute,
  };

  // ================= TRIPS =================
  const trips = {
    trip_001: {
      id: "trip_001",
      routeId: "route_001",
      routeInfo: routes.route_001, // snapshot để tránh join
      vehicleId: "vehicle_001",
      vehicleInfo: {
        id: "vehicle_001",
        plateNumber: vehicles.vehicle_001.plateNumber,
        type: vehicles.vehicle_001.type,
        driverName: vehicles.vehicle_001.driverName,
      },
      departureTime: "2025-10-23T08:00:00+07:00",
      arrivalTime: "2025-10-23T11:30:00+07:00",
      availableSeats: 40,
      bookedSeats: [],
      priceBase: 180000,
      status: "active",
    },
    trip_002: {
      id: "trip_002",
      routeId: "route_001",
      routeInfo: routes.route_001,
      vehicleId: "vehicle_002",
      vehicleInfo: {
        id: "vehicle_002",
        plateNumber: vehicles.vehicle_002.plateNumber,
        type: vehicles.vehicle_002.type,
        driverName: vehicles.vehicle_002.driverName,
      },
      departureTime: "2025-10-23T14:00:00+07:00",
      arrivalTime: "2025-10-23T17:30:00+07:00",
      availableSeats: 9,
      bookedSeats: [3],
      priceBase: 180000,
      status: "active",
    },
    trip_003: {
      id: "trip_003",
      routeId: "route_002",
      routeInfo: routes.route_002,
      vehicleId: "vehicle_003",
      vehicleInfo: {
        id: "vehicle_003",
        plateNumber: vehicles.vehicle_003.plateNumber,
        type: vehicles.vehicle_003.type,
        driverName: vehicles.vehicle_003.driverName,
      },
      departureTime: "2025-10-23T18:00:00+07:00",
      arrivalTime: "2025-10-23T20:00:00+07:00",
      availableSeats: 29,
      bookedSeats: [],
      priceBase: 120000,
      status: "cancelled",
    },
  };

  // ================= BOOKINGS =================
  const bookings = {
    booking_001: {
      id: "booking_001",
      bookingCode: "BK0001",
      userId: "user_001",
      userInfo: users.user_001, // snapshot
      tripId: "trip_001",
      tripInfo: {
        routeName: trips.trip_001.routeInfo.name,
        vehiclePlate: trips.trip_001.vehicleInfo.plateNumber,
        departureTime: trips.trip_001.departureTime,
      },
      seatNumber: 12,
      pickupStop: "Bến xe Mỹ Đình",
      dropoffStop: "Bãi Cháy",
      price: 180000,
      totalPrice: 2160000,
      paymentStatus: "unpaid",
      bookingStatus: "pending",
      bookedAt: "2025-10-22T20:00:00+07:00",
    } as IBooking,
    booking_002: {
      id: "booking_002",
      userId: "user_002",
      bookingCode: "BK0002",
      userInfo: users.user_002,
      tripId: "trip_002",
      tripInfo: {
        routeName: trips.trip_002.routeInfo.name,
        vehiclePlate: trips.trip_002.vehicleInfo.plateNumber,
        departureTime: trips.trip_002.departureTime,
      },
      seatNumber: 3,
      pickupStop: "Cầu Chương Dương",
      dropoffStop: "Bãi Cháy",
      price: 160000,
      totalPrice: 480000,
      paymentStatus: "paid",
      bookingStatus: "confirmed",
      bookedAt: "2025-10-22T21:00:00+07:00",
    },
    booking_003: {
      id: "booking_003",
      bookingCode: "BK0002",
      userId: "user_001",
      userInfo: users.user_001,
      tripId: "trip_002",
      tripInfo: {
        routeName: trips.trip_002.routeInfo.name,
        vehiclePlate: trips.trip_002.vehicleInfo.plateNumber,
        departureTime: trips.trip_002.departureTime,
      },
      seatNumber: 1,
      pickupStop: "Bến xe Mỹ Đình",
      dropoffStop: "Uông Bí",
      price: 150000,
      totalPrice: 150000,
      paymentStatus: "refunded",
      bookingStatus: "cancelled",
      bookedAt: "2025-10-21T20:00:00+07:00",
    } as IBooking,
  };

  await set(ref(db, "users"), users);
  // await set(ref(db, "vehicles"), vehicles);
  // await set(ref(db, "routes"), routes);
  // await set(ref(db, "trips"), trips);
  // await set(ref(db, "bookings"), bookings);

  console.log("Users seeded successfully!");
  console.log("Test accounts created:");
  console.log("Admin: admin@example.com / admin123");
  console.log("Customer: customer@example.com / customer123");
}

seed().catch(console.error);
