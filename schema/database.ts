import { openDatabaseSync } from "expo-sqlite";

const databaseName = "bus_booking.db";
const db = openDatabaseSync(databaseName);

export const initDatabase = async (): Promise<void> => {
  try {
    // ================= USERS TABLE =================
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT CHECK(role IN ('customer', 'admin', 'driver')) DEFAULT 'customer',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // ================= VEHICLES TABLE =================
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id TEXT PRIMARY KEY,
        plateNumber TEXT UNIQUE NOT NULL,
        type TEXT CHECK(type IN ('Limousine', 'Xe giường nằm', 'Vip', 'Xe thường')) NOT NULL,
        seatCount INTEGER NOT NULL,
        seatLayout TEXT NOT NULL,
        driverName TEXT NOT NULL,
        status TEXT CHECK(status IN ('active', 'inactive', 'maintenance')) DEFAULT 'active'
      );
    `);

    // ================= ROUTES TABLE =================
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS routes (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        duration TEXT NOT NULL,
        distanceKm REAL NOT NULL,
        totalPrice REAL NOT NULL,
        status TEXT CHECK(status IN ('active', 'inactive')) DEFAULT 'active'
      );
    `);

    // ================= ROUTE_STOPS TABLE =================
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS route_stops (
        id TEXT PRIMARY KEY,
        routeId TEXT NOT NULL,
        name TEXT NOT NULL,
        stop_order INTEGER NOT NULL,
        priceToNext REAL NOT NULL,
        accumulatedPrice REAL NOT NULL
      );
    `);

    // ================= TRIPS TABLE =================
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS trips (
        id TEXT PRIMARY KEY,
        routeId TEXT NOT NULL,
        vehicleId TEXT NOT NULL,
        departureTime DATETIME NOT NULL,
        arrivalTime DATETIME NOT NULL,
        availableSeats INTEGER NOT NULL,
        bookedSeats TEXT NOT NULL,
        priceBase REAL NOT NULL,
        status TEXT CHECK(status IN ('active', 'cancelled', 'completed')) DEFAULT 'active'
      );
    `);

    // ================= BOOKINGS TABLE =================
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        bookingCode TEXT UNIQUE NOT NULL,
        userId TEXT NOT NULL,
        tripId TEXT NOT NULL,
        seatNumber INTEGER NOT NULL,
        pickupStopId TEXT NOT NULL,
        dropoffStopId TEXT NOT NULL,
        price REAL NOT NULL,
        totalPrice REAL NOT NULL,
        paymentStatus TEXT CHECK(paymentStatus IN ('unpaid', 'paid', 'refunded')) DEFAULT 'unpaid',
        bookingStatus TEXT CHECK(bookingStatus IN ('pending', 'confirmed', 'cancelled')) DEFAULT 'pending',
        bookedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // ================= NOTIFICATIONS TABLE =================
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        type TEXT CHECK(type IN ('booking', 'payment', 'system', 'promotion')) NOT NULL,
        relatedBookingId TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        is_read BOOLEAN DEFAULT FALSE,
        bookingCode TEXT
      );
    `);

    // ================= BOOKING_HISTORY TABLE =================
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS booking_history (
        id TEXT PRIMARY KEY,
        bookingId TEXT NOT NULL,
        bookingCode TEXT,
        userId TEXT NOT NULL,
        action TEXT CHECK(action IN ('created', 'confirmed', 'cancelled', 'paid', 'refunded')) NOT NULL,
        description TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("✅ All tables created successfully");
  } catch (error) {
    console.log("❌ Error creating tables:", error);
    throw error;
  }
};
export const clearDatabase = async (): Promise<void> => {
  try {
    await db.execAsync("DELETE FROM booking_history");
    await db.execAsync("DELETE FROM notifications");
    await db.execAsync("DELETE FROM bookings");
    await db.execAsync("DELETE FROM trips");
    await db.execAsync("DELETE FROM route_stops");
    await db.execAsync("DELETE FROM routes");
    await db.execAsync("DELETE FROM vehicles");
    await db.execAsync("DELETE FROM users");
    console.log("🗑️ Database cleared successfully");
  } catch (error) {
    console.error("❌ Error clearing database:", error);
    throw error;
  }
};

export default db;
