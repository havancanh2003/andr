import { generateBookingCode, generateId } from "@/app/utils/hash";
import {
  IBooking,
  IBookingHistory,
  INotification,
  IRoute,
  ISeat,
  IStop,
  ITrip,
  IUser,
  IVehicle,
} from "@/schema/interfaces";
import {
  addBooking,
  addBookingHistory,
  addNotification,
  addRouteWithStops,
  addTrip,
  addUser,
  addVehicle,
} from "./databaseService";

// ================= SEED DATA =================

// 1. USERS
const seedUsers: IUser[] = [
  {
    id: generateId(),
    name: "Nguyễn Văn An",
    phone: "0912345678",
    email: "customer1@example.com",
    password: "hashed_password_1",
    role: "customer",
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId(),
    name: "Trần Thị Bình",
    phone: "0923456789",
    email: "customer2@example.com",
    password: "hashed_password_2",
    role: "customer",
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId(),
    name: "Lê Văn Cường",
    phone: "0934567890",
    email: "customer3@example.com",
    password: "hashed_password_3",
    role: "customer",
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId(),
    name: "Phạm Thị Dung",
    phone: "0945678901",
    email: "customer4@example.com",
    password: "hashed_password_4",
    role: "customer",
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId(),
    name: "Admin System",
    phone: "0956789012",
    email: "admin@busbooking.com",
    password: "hashed_admin_password",
    role: "admin",
    createdAt: new Date().toISOString(),
  },
];

// 2. VEHICLES
const createSeatLayout = (totalSeats: number): ISeat[] => {
  const seats: ISeat[] = [];
  let seatNumber = 1;

  for (let row = 1; row <= Math.ceil(totalSeats / 4); row++) {
    for (let col = 1; col <= 4 && seatNumber <= totalSeats; col++) {
      seats.push({
        seatNumber,
        row,
        column: col,
        status: "available",
      });
      seatNumber++;
    }
  }

  return seats;
};

const seedVehicles: IVehicle[] = [
  {
    id: generateId(),
    plateNumber: "29A-12345",
    type: "Limousine",
    seatCount: 16,
    seatLayout: createSeatLayout(16),
    driverName: "Nguyễn Văn Tài",
    status: "active",
  },
  {
    id: generateId(),
    plateNumber: "29B-67890",
    type: "Xe giường nằm",
    seatCount: 20,
    seatLayout: createSeatLayout(20),
    driverName: "Trần Văn Lái",
    status: "active",
  },
  {
    id: generateId(),
    plateNumber: "29C-54321",
    type: "Vip",
    seatCount: 12,
    seatLayout: createSeatLayout(12),
    driverName: "Lê Văn Hùng",
    status: "active",
  },
  {
    id: generateId(),
    plateNumber: "29D-98765",
    type: "Xe thường",
    seatCount: 24,
    seatLayout: createSeatLayout(24),
    driverName: "Phạm Văn Sáng",
    status: "active",
  },
  {
    id: generateId(),
    plateNumber: "29E-13579",
    type: "Limousine",
    seatCount: 16,
    seatLayout: createSeatLayout(16),
    driverName: "Hoàng Văn Minh",
    status: "maintenance",
  },
];

// 3. ROUTES & STOPS
const seedRoutes: { route: Omit<IRoute, "stops">; stops: IStop[] }[] = [
  {
    route: {
      id: generateId(),
      name: "Hà Nội - Hải Phòng",
      duration: "2h30m",
      distanceKm: 105,
      totalPrice: 120000,
      status: "active",
    },
    stops: [
      {
        stopId: generateId(),
        name: "Bến xe Giáp Bát - Hà Nội",
        order: 1,
        priceToNext: 0,
        accumulatedPrice: 0,
      },
      {
        stopId: generateId(),
        name: "Bến xe Nước Ngầm - Hà Nội",
        order: 2,
        priceToNext: 40000,
        accumulatedPrice: 40000,
      },
      {
        stopId: generateId(),
        name: "Cầu Rào - Hải Phòng",
        order: 3,
        priceToNext: 50000,
        accumulatedPrice: 90000,
      },
      {
        stopId: generateId(),
        name: "Bến xe Cầu Rào - Hải Phòng",
        order: 4,
        priceToNext: 30000,
        accumulatedPrice: 120000,
      },
    ],
  },
  {
    route: {
      id: generateId(),
      name: "Hà Nội - Quảng Ninh",
      duration: "3h30m",
      distanceKm: 155,
      totalPrice: 180000,
      status: "active",
    },
    stops: [
      {
        stopId: generateId(),
        name: "Bến xe Mỹ Đình - Hà Nội",
        order: 1,
        priceToNext: 0,
        accumulatedPrice: 0,
      },
      {
        stopId: generateId(),
        name: "Bắc Ninh",
        order: 2,
        priceToNext: 50000,
        accumulatedPrice: 50000,
      },
      {
        stopId: generateId(),
        name: "Hải Dương",
        order: 3,
        priceToNext: 40000,
        accumulatedPrice: 90000,
      },
      {
        stopId: generateId(),
        name: "Uông Bí - Quảng Ninh",
        order: 4,
        priceToNext: 50000,
        accumulatedPrice: 140000,
      },
      {
        stopId: generateId(),
        name: "Bến xe Hạ Long - Quảng Ninh",
        order: 5,
        priceToNext: 40000,
        accumulatedPrice: 180000,
      },
    ],
  },
  {
    route: {
      id: generateId(),
      name: "Hà Nội - Thái Bình",
      duration: "2h",
      distanceKm: 110,
      totalPrice: 100000,
      status: "active",
    },
    stops: [
      {
        stopId: generateId(),
        name: "Bến xe Giáp Bát - Hà Nội",
        order: 1,
        priceToNext: 0,
        accumulatedPrice: 0,
      },
      {
        stopId: generateId(),
        name: "Hưng Yên",
        order: 2,
        priceToNext: 40000,
        accumulatedPrice: 40000,
      },
      {
        stopId: generateId(),
        name: "Bến xe Thái Bình",
        order: 3,
        priceToNext: 60000,
        accumulatedPrice: 100000,
      },
    ],
  },
];

// 4. TRIPS
let seedTrips: ITrip[] = [];

// 5. BOOKINGS
let seedBookings: IBooking[] = [];

// 6. NOTIFICATIONS
let seedNotifications: INotification[] = [];

// 7. BOOKING HISTORY
let seedBookingHistory: IBookingHistory[] = [];

// ================= SEED FUNCTIONS =================

export const seedDatabase = async (): Promise<void> => {
  try {
    console.log("🌱 Starting database seeding...");

    // 1. Seed Users
    console.log("👥 Seeding users...");
    for (const user of seedUsers) {
      await addUser(user);
    }

    // 2. Seed Vehicles
    console.log("🚌 Seeding vehicles...");
    for (const vehicle of seedVehicles) {
      await addVehicle(vehicle);
    }

    // 3. Seed Routes & Stops
    console.log("🛣️ Seeding routes and stops...");
    for (const routeData of seedRoutes) {
      await addRouteWithStops(routeData.route, routeData.stops);
    }

    // 4. Seed Trips (using the created routes and vehicles)
    console.log("🚗 Seeding trips...");
    const today = new Date();

    // Get the first route and vehicle IDs
    const route1 = seedRoutes[0];
    const route2 = seedRoutes[1];
    const vehicle1 = seedVehicles[0];
    const vehicle2 = seedVehicles[1];
    const vehicle3 = seedVehicles[2];

    seedTrips = [
      {
        id: generateId(),
        routeId: route1.route.id,
        routeInfo: {
          ...route1.route,
          stops: route1.stops,
        },
        vehicleId: vehicle1.id,
        vehicleInfo: {
          id: vehicle1.id,
          plateNumber: vehicle1.plateNumber,
          type: vehicle1.type,
          driverName: vehicle1.driverName,
        },
        departureTime: new Date(
          today.getTime() + 24 * 60 * 60 * 1000
        ).toISOString(), // Tomorrow
        arrivalTime: new Date(
          today.getTime() + 24 * 60 * 60 * 1000 + 2.5 * 60 * 60 * 1000
        ).toISOString(),
        availableSeats: 14,
        bookedSeats: [1, 3],
        priceBase: route1.route.totalPrice,
        status: "active",
      },
      {
        id: generateId(),
        routeId: route1.route.id,
        routeInfo: {
          ...route1.route,
          stops: route1.stops,
        },
        vehicleId: vehicle2.id,
        vehicleInfo: {
          id: vehicle2.id,
          plateNumber: vehicle2.plateNumber,
          type: vehicle2.type,
          driverName: vehicle2.driverName,
        },
        departureTime: new Date(
          today.getTime() + 2 * 24 * 60 * 60 * 1000
        ).toISOString(), // Day after tomorrow
        arrivalTime: new Date(
          today.getTime() + 2 * 24 * 60 * 60 * 1000 + 2.5 * 60 * 60 * 1000
        ).toISOString(),
        availableSeats: 18,
        bookedSeats: [5, 7, 9],
        priceBase: route1.route.totalPrice,
        status: "active",
      },
      {
        id: generateId(),
        routeId: route2.route.id,
        routeInfo: {
          ...route2.route,
          stops: route2.stops,
        },
        vehicleId: vehicle3.id,
        vehicleInfo: {
          id: vehicle3.id,
          plateNumber: vehicle3.plateNumber,
          type: vehicle3.type,
          driverName: vehicle3.driverName,
        },
        departureTime: new Date(
          today.getTime() + 24 * 60 * 60 * 1000
        ).toISOString(), // Tomorrow
        arrivalTime: new Date(
          today.getTime() + 24 * 60 * 60 * 1000 + 3.5 * 60 * 60 * 1000
        ).toISOString(),
        availableSeats: 10,
        bookedSeats: [2, 4, 6],
        priceBase: route2.route.totalPrice,
        status: "active",
      },
      {
        id: generateId(),
        routeId: route2.route.id,
        routeInfo: {
          ...route2.route,
          stops: route2.stops,
        },
        vehicleId: vehicle1.id,
        vehicleInfo: {
          id: vehicle1.id,
          plateNumber: vehicle1.plateNumber,
          type: vehicle1.type,
          driverName: vehicle1.driverName,
        },
        departureTime: new Date(
          today.getTime() + 3 * 24 * 60 * 60 * 1000
        ).toISOString(), // 3 days later
        arrivalTime: new Date(
          today.getTime() + 3 * 24 * 60 * 60 * 1000 + 3.5 * 60 * 60 * 1000
        ).toISOString(),
        availableSeats: 16,
        bookedSeats: [],
        priceBase: route2.route.totalPrice,
        status: "active",
      },
      {
        id: generateId(),
        routeId: seedRoutes[2].route.id,
        routeInfo: {
          ...seedRoutes[2].route,
          stops: seedRoutes[2].stops,
        },
        vehicleId: seedVehicles[3].id,
        vehicleInfo: {
          id: seedVehicles[3].id,
          plateNumber: seedVehicles[3].plateNumber,
          type: seedVehicles[3].type,
          driverName: seedVehicles[3].driverName,
        },
        departureTime: new Date(
          today.getTime() + 24 * 60 * 60 * 1000
        ).toISOString(), // Tomorrow
        arrivalTime: new Date(
          today.getTime() + 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
        ).toISOString(),
        availableSeats: 22,
        bookedSeats: [8, 12],
        priceBase: seedRoutes[2].route.totalPrice,
        status: "active",
      },
    ];

    for (const trip of seedTrips) {
      await addTrip(trip);
    }

    // 5. Seed Bookings
    console.log("🎫 Seeding bookings...");
    seedBookings = [
      {
        id: generateId(),
        bookingCode: generateBookingCode(),
        userId: seedUsers[0].id,
        userInfo: seedUsers[0],
        tripId: seedTrips[0].id,
        tripInfo: {
          routeName: seedTrips[0].routeInfo.name,
          vehiclePlate: seedTrips[0].vehicleInfo.plateNumber,
          departureTime: seedTrips[0].departureTime,
        },
        seatNumber: 1,
        pickupStop: seedRoutes[0].stops[0].name,
        dropoffStop: seedRoutes[0].stops[3].name,
        price: seedTrips[0].priceBase,
        totalPrice: seedTrips[0].priceBase,
        paymentStatus: "paid",
        bookingStatus: "confirmed",
        bookedAt: new Date(today.getTime() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      },
      {
        id: generateId(),
        bookingCode: generateBookingCode(),
        userId: seedUsers[1].id,
        userInfo: seedUsers[1],
        tripId: seedTrips[0].id,
        tripInfo: {
          routeName: seedTrips[0].routeInfo.name,
          vehiclePlate: seedTrips[0].vehicleInfo.plateNumber,
          departureTime: seedTrips[0].departureTime,
        },
        seatNumber: 3,
        pickupStop: seedRoutes[0].stops[1].name,
        dropoffStop: seedRoutes[0].stops[2].name,
        price: 90000, // Price from stop 2 to stop 3
        totalPrice: 90000,
        paymentStatus: "paid",
        bookingStatus: "confirmed",
        bookedAt: new Date(today.getTime() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
      },
      {
        id: generateId(),
        bookingCode: generateBookingCode(),
        userId: seedUsers[2].id,
        userInfo: seedUsers[2],
        tripId: seedTrips[1].id,
        tripInfo: {
          routeName: seedTrips[1].routeInfo.name,
          vehiclePlate: seedTrips[1].vehicleInfo.plateNumber,
          departureTime: seedTrips[1].departureTime,
        },
        seatNumber: 5,
        pickupStop: seedRoutes[0].stops[0].name,
        dropoffStop: seedRoutes[0].stops[3].name,
        price: seedTrips[1].priceBase,
        totalPrice: seedTrips[1].priceBase,
        paymentStatus: "unpaid",
        bookingStatus: "pending",
        bookedAt: new Date(today.getTime() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
      },
      {
        id: generateId(),
        bookingCode: generateBookingCode(),
        userId: seedUsers[3].id,
        userInfo: seedUsers[3],
        tripId: seedTrips[2].id,
        tripInfo: {
          routeName: seedTrips[2].routeInfo.name,
          vehiclePlate: seedTrips[2].vehicleInfo.plateNumber,
          departureTime: seedTrips[2].departureTime,
        },
        seatNumber: 2,
        pickupStop: seedRoutes[1].stops[1].name,
        dropoffStop: seedRoutes[1].stops[4].name,
        price: 130000, // Price from stop 2 to stop 5
        totalPrice: 130000,
        paymentStatus: "paid",
        bookingStatus: "confirmed",
        bookedAt: new Date(today.getTime() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      },
      {
        id: generateId(),
        bookingCode: generateBookingCode(),
        userId: seedUsers[0].id,
        userInfo: seedUsers[0],
        tripId: seedTrips[4].id,
        tripInfo: {
          routeName: seedTrips[4].routeInfo.name,
          vehiclePlate: seedTrips[4].vehicleInfo.plateNumber,
          departureTime: seedTrips[4].departureTime,
        },
        seatNumber: 8,
        pickupStop: seedRoutes[2].stops[0].name,
        dropoffStop: seedRoutes[2].stops[2].name,
        price: seedTrips[4].priceBase,
        totalPrice: seedTrips[4].priceBase,
        paymentStatus: "paid",
        bookingStatus: "cancelled",
        bookedAt: new Date(today.getTime() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
      },
    ];

    for (const booking of seedBookings) {
      await addBooking(booking);
    }

    // 6. Seed Notifications
    console.log("🔔 Seeding notifications...");
    seedNotifications = [
      {
        id: generateId(),
        userId: seedUsers[0].id,
        title: "Đặt vé thành công",
        message: `Bạn đã đặt vé thành công mã ${seedBookings[0].bookingCode}`,
        type: "booking",
        relatedBookingId: seedBookings[0].id,
        bookingCode: seedBookings[0].bookingCode,
        createdAt: new Date(today.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        read: true,
      },
      {
        id: generateId(),
        userId: seedUsers[1].id,
        title: "Thanh toán thành công",
        message: `Thanh toán cho vé ${seedBookings[1].bookingCode} đã thành công`,
        type: "payment",
        relatedBookingId: seedBookings[1].id,
        bookingCode: seedBookings[1].bookingCode,
        createdAt: new Date(today.getTime() - 3 * 60 * 60 * 1000).toISOString(),
        read: true,
      },
      {
        id: generateId(),
        userId: "all",
        title: "Khuyến mãi đặc biệt",
        message: "Giảm 20% cho tất cả các chuyến đi trong tháng này",
        type: "promotion",
        createdAt: new Date(
          today.getTime() - 24 * 60 * 60 * 1000
        ).toISOString(), // Yesterday
        read: false,
      },
      {
        id: generateId(),
        userId: seedUsers[3].id,
        title: "Vé đã bị hủy",
        message: `Vé mã ${seedBookings[4].bookingCode} đã bị hủy. Số tiền sẽ được hoàn lại trong 3-5 ngày làm việc.`,
        type: "booking",
        relatedBookingId: seedBookings[4].id,
        bookingCode: seedBookings[4].bookingCode,
        createdAt: new Date(today.getTime() - 1 * 60 * 60 * 1000).toISOString(),
        read: false,
      },
      {
        id: generateId(),
        userId: "all",
        title: "Bảo trì hệ thống",
        message: "Hệ thống sẽ bảo trì từ 2h-4h sáng ngày mai",
        type: "system",
        createdAt: new Date(
          today.getTime() - 12 * 60 * 60 * 1000
        ).toISOString(), // 12 hours ago
        read: false,
      },
    ];

    for (const notification of seedNotifications) {
      await addNotification(notification);
    }

    // 7. Seed Booking History
    console.log("📚 Seeding booking history...");
    seedBookingHistory = [
      {
        id: generateId(),
        bookingId: seedBookings[0].id,
        bookingCode: seedBookings[0].bookingCode,
        userId: seedUsers[0].id,
        action: "created",
        description: "Đặt vé ghế 1",
        createdAt: seedBookings[0].bookedAt,
      },
      {
        id: generateId(),
        bookingId: seedBookings[0].id,
        bookingCode: seedBookings[0].bookingCode,
        userId: seedUsers[4].id, // Admin
        action: "confirmed",
        description: "Xác nhận vé thành công",
        createdAt: new Date(today.getTime() - 1 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: generateId(),
        bookingId: seedBookings[0].id,
        bookingCode: seedBookings[0].bookingCode,
        userId: seedUsers[0].id,
        action: "paid",
        description: "Thanh toán vé thành công",
        createdAt: new Date(
          today.getTime() - 1.5 * 60 * 60 * 1000
        ).toISOString(),
      },
      {
        id: generateId(),
        bookingId: seedBookings[4].id,
        bookingCode: seedBookings[4].bookingCode,
        userId: seedUsers[0].id,
        action: "created",
        description: "Đặt vé ghế 8",
        createdAt: seedBookings[4].bookedAt,
      },
      {
        id: generateId(),
        bookingId: seedBookings[4].id,
        bookingCode: seedBookings[4].bookingCode,
        userId: seedUsers[0].id,
        action: "cancelled",
        description: "Hủy vé do thay đổi kế hoạch",
        createdAt: new Date(
          today.getTime() - 0.5 * 60 * 60 * 1000
        ).toISOString(),
      },
    ];

    for (const history of seedBookingHistory) {
      await addBookingHistory(history);
    }

    console.log("✅ Database seeding completed successfully!");
    console.log(`📊 Seeded data:
      👥 Users: ${seedUsers.length}
      🚌 Vehicles: ${seedVehicles.length}
      🛣️ Routes: ${seedRoutes.length}
      🚗 Trips: ${seedTrips.length}
      🎫 Bookings: ${seedBookings.length}
      🔔 Notifications: ${seedNotifications.length}
      📚 Booking History: ${seedBookingHistory.length}
    `);
  } catch (error) {
    console.error("❌ Database seeding failed:", error);
    throw error;
  }
};

// Export seed data for testing purposes
export {
  seedBookingHistory,
  seedBookings,
  seedNotifications,
  seedRoutes,
  seedTrips,
  seedUsers,
  seedVehicles,
};
