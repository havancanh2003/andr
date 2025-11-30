import db from "./database";
import {
  IBooking,
  IBookingHistory,
  INotification,
  IRoute,
  IStop,
  ITrip,
  IUser,
  IVehicle,
} from "./interfaces";

// ================= USERS =================
export const addUser = async (user: IUser): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT INTO users (id, name, phone, email, password, role, createdAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        user.name,
        user.phone,
        user.email,
        user.password,
        user.role,
        user.createdAt,
      ]
    );
  } catch (error) {
    console.error("Error adding user:", error);
    throw error;
  }
};

export const getUserByEmail = async (email: string): Promise<IUser | null> => {
  try {
    const result = await db.getFirstAsync<{
      id: string;
      name: string;
      phone: string;
      email: string;
      password: string;
      role: string;
      createdAt: string;
    }>("SELECT * FROM users WHERE email = ?", [email]);

    if (!result) {
      return null;
    }

    return {
      id: result.id,
      name: result.name,
      phone: result.phone,
      email: result.email,
      password: result.password,
      role: result.role as IUser["role"],
      createdAt: result.createdAt,
    };
  } catch (error) {
    console.error("Error getting user by email:", error);
    throw error;
  }
};

export const getUserById = async (id: string): Promise<IUser | null> => {
  try {
    const result = await db.getFirstAsync<{
      id: string;
      name: string;
      phone: string;
      email: string;
      password: string;
      role: string;
      createdAt: string;
    }>("SELECT * FROM users WHERE id = ?", [id]);

    if (!result) {
      return null;
    }

    return {
      id: result.id,
      name: result.name,
      phone: result.phone,
      email: result.email,
      password: result.password,
      role: result.role as IUser["role"],
      createdAt: result.createdAt,
    };
  } catch (error) {
    console.error("Error getting user by id:", error);
    throw error;
  }
};

export const getAllUsers = async (): Promise<IUser[]> => {
  try {
    const results = await db.getAllAsync<{
      id: string;
      name: string;
      phone: string;
      email: string;
      password: string;
      role: string;
      createdAt: string;
    }>("SELECT * FROM users ORDER BY createdAt DESC");

    return results.map((row) => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      password: row.password,
      role: row.role as IUser["role"],
      createdAt: row.createdAt,
    }));
  } catch (error) {
    console.error("Error getting all users:", error);
    throw error;
  }
};

// ================= VEHICLES =================
export const addVehicle = async (vehicle: IVehicle): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT INTO vehicles (id, plateNumber, type, seatCount, seatLayout, driverName, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        vehicle.id,
        vehicle.plateNumber,
        vehicle.type,
        vehicle.seatCount,
        JSON.stringify(vehicle.seatLayout),
        vehicle.driverName,
        vehicle.status,
      ]
    );
  } catch (error) {
    console.error("Error adding vehicle:", error);
    throw error;
  }
};

export const getVehicles = async (): Promise<IVehicle[]> => {
  try {
    const results = await db.getAllAsync<{
      id: string;
      plateNumber: string;
      type: string;
      seatCount: number;
      seatLayout: string;
      driverName: string;
      status: string;
    }>("SELECT * FROM vehicles");

    return results.map((row) => ({
      id: row.id,
      plateNumber: row.plateNumber,
      type: row.type as IVehicle["type"],
      seatCount: row.seatCount,
      seatLayout: JSON.parse(row.seatLayout),
      driverName: row.driverName,
      status: row.status as IVehicle["status"],
    }));
  } catch (error) {
    console.error("Error getting vehicles:", error);
    throw error;
  }
};

export const getVehicleById = async (id: string): Promise<IVehicle | null> => {
  try {
    const result = await db.getFirstAsync<{
      id: string;
      plateNumber: string;
      type: string;
      seatCount: number;
      seatLayout: string;
      driverName: string;
      status: string;
    }>("SELECT * FROM vehicles WHERE id = ?", [id]);

    if (!result) {
      return null;
    }

    return {
      id: result.id,
      plateNumber: result.plateNumber,
      type: result.type as IVehicle["type"],
      seatCount: result.seatCount,
      seatLayout: JSON.parse(result.seatLayout),
      driverName: result.driverName,
      status: result.status as IVehicle["status"],
    };
  } catch (error) {
    console.error("Error getting vehicle by id:", error);
    throw error;
  }
};
export const deleteVehicle = async (vehicleId: string): Promise<void> => {
  try {
    await db.runAsync("DELETE FROM vehicles WHERE id = ?", [vehicleId]);
  } catch (error) {
    console.error("Error deleting vehicle:", error);
    throw error;
  }
};

// ================= VEHICLES - UPDATE =================
export const updateVehicle = async (vehicle: IVehicle): Promise<void> => {
  try {
    await db.runAsync(
      `UPDATE vehicles SET 
        plateNumber = ?, 
        type = ?, 
        seatCount = ?, 
        seatLayout = ?, 
        driverName = ?, 
        status = ? 
       WHERE id = ?`,
      [
        vehicle.plateNumber,
        vehicle.type,
        vehicle.seatCount,
        JSON.stringify(vehicle.seatLayout),
        vehicle.driverName,
        vehicle.status,
        vehicle.id,
      ]
    );
  } catch (error) {
    console.error("Error updating vehicle:", error);
    throw error;
  }
};
// ================= ROUTES & STOPS =================
export const addRouteWithStops = async (
  route: Omit<IRoute, "stops">,
  stops: IStop[]
): Promise<void> => {
  try {
    // Start a transaction
    await db.execAsync("BEGIN TRANSACTION");

    // Add route
    await db.runAsync(
      `INSERT INTO routes (id, name, duration, distanceKm, totalPrice, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        route.id,
        route.name,
        route.duration,
        route.distanceKm,
        route.totalPrice,
        route.status,
      ]
    );

    // Add stops
    for (const stop of stops) {
      await db.runAsync(
        `INSERT INTO route_stops (id, routeId, name, stop_order, priceToNext, accumulatedPrice) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          stop.stopId,
          route.id,
          stop.name,
          stop.order,
          stop.priceToNext,
          stop.accumulatedPrice,
        ]
      );
    }

    // Commit transaction
    await db.execAsync("COMMIT");
  } catch (error) {
    // Rollback on error
    await db.execAsync("ROLLBACK");
    console.error("Error adding route with stops:", error);
    throw error;
  }
};
export const deleteRoute = async (routeId: string): Promise<void> => {
  try {
    // Start a transaction to ensure both route and stops are deleted
    await db.execAsync("BEGIN TRANSACTION");

    // First delete all stops associated with the route
    await db.runAsync("DELETE FROM route_stops WHERE routeId = ?", [routeId]);

    // Then delete the route
    await db.runAsync("DELETE FROM routes WHERE id = ?", [routeId]);

    // Commit the transaction
    await db.execAsync("COMMIT");
  } catch (error) {
    // Rollback in case of error
    await db.execAsync("ROLLBACK");
    console.error("Error deleting route:", error);
    throw error;
  }
};

// ================= ROUTES - UPDATE FUNCTION =================
export const updateRoute = async (
  route: Omit<IRoute, "stops">,
  stops: IStop[]
): Promise<void> => {
  try {
    await db.execAsync("BEGIN TRANSACTION");

    // Update route
    await db.runAsync(
      `UPDATE routes SET name = ?, duration = ?, distanceKm = ?, totalPrice = ?, status = ? 
       WHERE id = ?`,
      [
        route.name,
        route.duration,
        route.distanceKm,
        route.totalPrice,
        route.status,
        route.id,
      ]
    );

    // Delete existing stops
    await db.runAsync("DELETE FROM route_stops WHERE routeId = ?", [route.id]);

    // Insert new stops
    for (const stop of stops) {
      await db.runAsync(
        `INSERT INTO route_stops (id, routeId, name, stop_order, priceToNext, accumulatedPrice) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          stop.stopId,
          route.id,
          stop.name,
          stop.order,
          stop.priceToNext,
          stop.accumulatedPrice,
        ]
      );
    }

    await db.execAsync("COMMIT");
  } catch (error) {
    await db.execAsync("ROLLBACK");
    console.error("Error updating route:", error);
    throw error;
  }
};

// ================= ROUTES - GET SINGLE ROUTE =================
export const getRouteById = async (id: string): Promise<IRoute | null> => {
  try {
    const route = await db.getFirstAsync<{
      id: string;
      name: string;
      duration: string;
      distanceKm: number;
      totalPrice: number;
      status: string;
    }>("SELECT * FROM routes WHERE id = ?", [id]);

    if (!route) {
      return null;
    }

    const stops = await db.getAllAsync<{
      id: string;
      routeId: string;
      name: string;
      stop_order: number;
      priceToNext: number;
      accumulatedPrice: number;
    }>("SELECT * FROM route_stops WHERE routeId = ? ORDER BY stop_order ASC", [
      id,
    ]);

    const routeStops: IStop[] = stops.map((stop) => ({
      stopId: stop.id,
      name: stop.name,
      order: stop.stop_order,
      priceToNext: stop.priceToNext,
      accumulatedPrice: stop.accumulatedPrice,
    }));

    return {
      id: route.id,
      name: route.name,
      duration: route.duration,
      distanceKm: route.distanceKm,
      stops: routeStops,
      totalPrice: route.totalPrice,
      status: route.status as IRoute["status"],
    };
  } catch (error) {
    console.error("Error getting route by id:", error);
    throw error;
  }
};
export const getRoutesWithStops = async (): Promise<IRoute[]> => {
  try {
    const routes = await db.getAllAsync<{
      id: string;
      name: string;
      duration: string;
      distanceKm: number;
      totalPrice: number;
      status: string;
    }>('SELECT * FROM routes WHERE status = "active"');

    const routesWithStops: IRoute[] = [];

    for (const route of routes) {
      const stops = await db.getAllAsync<{
        id: string;
        routeId: string;
        name: string;
        stop_order: number;
        priceToNext: number;
        accumulatedPrice: number;
      }>(
        "SELECT * FROM route_stops WHERE routeId = ? ORDER BY stop_order ASC",
        [route.id]
      );

      const routeStops: IStop[] = stops.map((stop) => ({
        stopId: stop.id,
        name: stop.name,
        order: stop.stop_order,
        priceToNext: stop.priceToNext,
        accumulatedPrice: stop.accumulatedPrice,
      }));

      routesWithStops.push({
        id: route.id,
        name: route.name,
        duration: route.duration,
        distanceKm: route.distanceKm,
        stops: routeStops,
        totalPrice: route.totalPrice,
        status: route.status as IRoute["status"],
      });
    }

    return routesWithStops;
  } catch (error) {
    console.error("Error getting routes with stops:", error);
    throw error;
  }
};

// ================= TRIPS =================
interface TripFilters {
  routeId?: string;
  departureDate?: string;
  status?: string;
}

export const addTrip = async (trip: ITrip): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT INTO trips (id, routeId, vehicleId, departureTime, arrivalTime, 
       availableSeats, bookedSeats, priceBase, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        trip.id,
        trip.routeId,
        trip.vehicleId,
        trip.departureTime,
        trip.arrivalTime,
        trip.availableSeats,
        JSON.stringify(trip.bookedSeats),
        trip.priceBase,
        trip.status,
      ]
    );
  } catch (error) {
    console.error("Error adding trip:", error);
    throw error;
  }
};

export const getTripsWithDetails = async (
  filters: TripFilters = {}
): Promise<ITrip[]> => {
  try {
    let query = `
      SELECT 
        trips.*,
        routes.name as routeName,
        routes.duration as routeDuration,
        routes.distanceKm as routeDistance,
        routes.totalPrice as routeTotalPrice,
        vehicles.plateNumber as vehiclePlateNumber,
        vehicles.type as vehicleType,
        vehicles.driverName as vehicleDriverName,
        vehicles.seatLayout as vehicleSeatLayout
      FROM trips
      INNER JOIN routes ON trips.routeId = routes.id
      INNER JOIN vehicles ON trips.vehicleId = vehicles.id
      WHERE trips.status = "active"
    `;
    const params: any[] = [];

    if (filters.routeId) {
      query += " AND trips.routeId = ?";
      params.push(filters.routeId);
    }

    if (filters.departureDate) {
      query += " AND date(trips.departureTime) = date(?)";
      params.push(filters.departureDate);
    }

    if (filters.status) {
      query += " AND trips.status = ?";
      params.push(filters.status);
    }

    const results = await db.getAllAsync<{
      id: string;
      routeId: string;
      vehicleId: string;
      departureTime: string;
      arrivalTime: string;
      availableSeats: number;
      bookedSeats: string;
      priceBase: number;
      status: string;
      routeName: string;
      routeDuration: string;
      routeDistance: number;
      routeTotalPrice: number;
      vehiclePlateNumber: string;
      vehicleType: string;
      vehicleDriverName: string;
      vehicleSeatLayout: string;
    }>(query, params);

    return results.map((trip) => ({
      id: trip.id,
      routeId: trip.routeId,
      vehicleId: trip.vehicleId,
      departureTime: trip.departureTime,
      arrivalTime: trip.arrivalTime,
      availableSeats: trip.availableSeats,
      bookedSeats: JSON.parse(trip.bookedSeats),
      priceBase: trip.priceBase,
      status: trip.status as ITrip["status"],
      routeInfo: {
        id: trip.routeId,
        name: trip.routeName,
        duration: trip.routeDuration,
        distanceKm: trip.routeDistance,
        totalPrice: trip.routeTotalPrice,
        status: "active",
      } as IRoute,
      vehicleInfo: {
        id: trip.vehicleId,
        plateNumber: trip.vehiclePlateNumber,
        type: trip.vehicleType,
        driverName: trip.vehicleDriverName,
        seatLayout: JSON.parse(trip.vehicleSeatLayout),
      } as any, // Using any to avoid complex type issues
    }));
  } catch (error) {
    console.error("Error getting trips with details:", error);
    throw error;
  }
};

export const updateTripSeats = async (
  tripId: string,
  bookedSeats: number[],
  availableSeats: number
): Promise<void> => {
  try {
    await db.runAsync(
      "UPDATE trips SET bookedSeats = ?, availableSeats = ? WHERE id = ?",
      [JSON.stringify(bookedSeats), availableSeats, tripId]
    );
  } catch (error) {
    console.error("Error updating trip seats:", error);
    throw error;
  }
};
export const updateTrip = async (trip: ITrip): Promise<void> => {
  try {
    await db.runAsync(
      `UPDATE trips SET 
        routeId = ?, 
        vehicleId = ?, 
        departureTime = ?, 
        arrivalTime = ?, 
        availableSeats = ?, 
        bookedSeats = ?, 
        priceBase = ?, 
        status = ? 
       WHERE id = ?`,
      [
        trip.routeId,
        trip.vehicleId,
        trip.departureTime,
        trip.arrivalTime,
        trip.availableSeats,
        JSON.stringify(trip.bookedSeats),
        trip.priceBase,
        trip.status,
        trip.id,
      ]
    );
  } catch (error) {
    console.error("Error updating trip:", error);
    throw error;
  }
};
export const deleteTrip = async (tripId: string): Promise<void> => {
  try {
    await db.runAsync("DELETE FROM trips WHERE id = ?", [tripId]);
  } catch (error) {
    console.error("Error deleting trip:", error);
    throw error;
  }
};

// ================= BOOKINGS =================
export const addBooking = async (booking: IBooking): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT INTO bookings (id, bookingCode, userId, tripId, seatNumber, 
       pickupStopId, dropoffStopId, price, totalPrice, paymentStatus, bookingStatus, bookedAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        booking.id,
        booking.bookingCode,
        booking.userId,
        booking.tripId,
        booking.seatNumber,
        booking.pickupStop,
        booking.dropoffStop,
        booking.price,
        booking.totalPrice,
        booking.paymentStatus,
        booking.bookingStatus,
        booking.bookedAt,
      ]
    );
  } catch (error) {
    console.error("Error adding booking:", error);
    throw error;
  }
};

export const getBookingsWithDetailsByUserId = async (
  userId: string
): Promise<IBooking[]> => {
  try {
    const query = `
      SELECT 
        bookings.*,
        users.name as userName,
        users.phone as userPhone,
        users.email as userEmail,
        trips.departureTime as tripDepartureTime,
        trips.arrivalTime as tripArrivalTime,
        routes.name as routeName,
        vehicles.plateNumber as vehiclePlateNumber,
        pickupStop.name as pickupStopName,
        dropoffStop.name as dropoffStopName
      FROM bookings
      INNER JOIN users ON bookings.userId = users.id
      INNER JOIN trips ON bookings.tripId = trips.id
      INNER JOIN routes ON trips.routeId = routes.id
      INNER JOIN vehicles ON trips.vehicleId = vehicles.id
      INNER JOIN route_stops as pickupStop ON bookings.pickupStopId = pickupStop.id
      INNER JOIN route_stops as dropoffStop ON bookings.dropoffStopId = dropoffStop.id
      WHERE bookings.userId = ?
      ORDER BY bookings.bookedAt DESC
    `;

    const results = await db.getAllAsync<{
      id: string;
      bookingCode: string;
      userId: string;
      tripId: string;
      seatNumber: number;
      pickupStopId: string;
      dropoffStopId: string;
      price: number;
      totalPrice: number;
      paymentStatus: string;
      bookingStatus: string;
      bookedAt: string;
      userName: string;
      userPhone: string;
      userEmail: string;
      tripDepartureTime: string;
      tripArrivalTime: string;
      routeName: string;
      vehiclePlateNumber: string;
      pickupStopName: string;
      dropoffStopName: string;
    }>(query, [userId]);

    return results.map((booking) => ({
      id: booking.id,
      bookingCode: booking.bookingCode,
      userId: booking.userId,
      tripId: booking.tripId,
      seatNumber: booking.seatNumber,
      pickupStop: booking.pickupStopName,
      dropoffStop: booking.dropoffStopName,
      price: booking.price,
      totalPrice: booking.totalPrice,
      paymentStatus: booking.paymentStatus as IBooking["paymentStatus"],
      bookingStatus: booking.bookingStatus as IBooking["bookingStatus"],
      bookedAt: booking.bookedAt,
      userInfo: {
        id: booking.userId,
        name: booking.userName,
        phone: booking.userPhone,
        email: booking.userEmail,
      } as IUser,
      tripInfo: {
        routeName: booking.routeName,
        vehiclePlate: booking.vehiclePlateNumber,
        departureTime: booking.tripDepartureTime,
      },
    }));
  } catch (error) {
    console.error("Error getting bookings by user id:", error);
    throw error;
  }
};

export const getAllBookingsWithDetails = async (): Promise<IBooking[]> => {
  try {
    const query = `
      SELECT 
        bookings.*,
        users.name as userName,
        users.phone as userPhone,
        users.email as userEmail,
        trips.departureTime as tripDepartureTime,
        trips.arrivalTime as tripArrivalTime,
        routes.name as routeName,
        vehicles.plateNumber as vehiclePlateNumber,
        pickupStop.name as pickupStopName,
        dropoffStop.name as dropoffStopName
      FROM bookings
      INNER JOIN users ON bookings.userId = users.id
      INNER JOIN trips ON bookings.tripId = trips.id
      INNER JOIN routes ON trips.routeId = routes.id
      INNER JOIN vehicles ON trips.vehicleId = vehicles.id
      INNER JOIN route_stops as pickupStop ON bookings.pickupStopId = pickupStop.id
      INNER JOIN route_stops as dropoffStop ON bookings.dropoffStopId = dropoffStop.id
      ORDER BY bookings.bookedAt DESC
    `;

    const results = await db.getAllAsync<{
      id: string;
      bookingCode: string;
      userId: string;
      tripId: string;
      seatNumber: number;
      pickupStopId: string;
      dropoffStopId: string;
      price: number;
      totalPrice: number;
      paymentStatus: string;
      bookingStatus: string;
      bookedAt: string;
      userName: string;
      userPhone: string;
      userEmail: string;
      tripDepartureTime: string;
      tripArrivalTime: string;
      routeName: string;
      vehiclePlateNumber: string;
      pickupStopName: string;
      dropoffStopName: string;
    }>(query);

    return results.map((booking) => ({
      id: booking.id,
      bookingCode: booking.bookingCode,
      userId: booking.userId,
      tripId: booking.tripId,
      seatNumber: booking.seatNumber,
      pickupStop: booking.pickupStopName,
      dropoffStop: booking.dropoffStopName,
      price: booking.price,
      totalPrice: booking.totalPrice,
      paymentStatus: booking.paymentStatus as IBooking["paymentStatus"],
      bookingStatus: booking.bookingStatus as IBooking["bookingStatus"],
      bookedAt: booking.bookedAt,
      userInfo: {
        id: booking.userId,
        name: booking.userName,
        phone: booking.userPhone,
        email: booking.userEmail,
      } as IUser,
      tripInfo: {
        routeName: booking.routeName,
        vehiclePlate: booking.vehiclePlateNumber,
        departureTime: booking.tripDepartureTime,
      },
    }));
  } catch (error) {
    console.error("Error getting all bookings:", error);
    throw error;
  }
};
export const getTripById = async (id: string): Promise<ITrip | null> => {
  try {
    const result = await db.getFirstAsync<{
      id: string;
      routeId: string;
      vehicleId: string;
      departureTime: string;
      arrivalTime: string;
      availableSeats: number;
      bookedSeats: string;
      priceBase: number;
      status: string;
    }>("SELECT * FROM trips WHERE id = ?", [id]);

    if (!result) {
      return null;
    }

    // For this context, we only need basic trip info including bookedSeats
    return {
      ...result,
      bookedSeats: JSON.parse(result.bookedSeats),
      routeInfo: {} as IRoute, // Not needed for this operation
      vehicleInfo: {} as any, // Not needed for this operation
    } as any;
  } catch (error) {
    console.error("Error getting trip by id:", error);
    throw error;
  }
};
export const updateBookingStatus = async (
  bookingId: string,
  bookingStatus: string,
  paymentStatus?: string
): Promise<void> => {
  try {
    let query = "UPDATE bookings SET bookingStatus = ?";
    const params: any[] = [bookingStatus];

    if (paymentStatus) {
      query += ", paymentStatus = ?";
      params.push(paymentStatus);
    }

    query += " WHERE id = ?";
    params.push(bookingId);

    await db.runAsync(query, params);
  } catch (error) {
    console.error("Error updating booking status:", error);
    throw error;
  }
};

export const getBookingById = async (id: string): Promise<IBooking | null> => {
  try {
    const query = `
      SELECT 
        bookings.*,
        users.name as userName,
        users.phone as userPhone,
        users.email as userEmail,
        trips.departureTime as tripDepartureTime,
        trips.arrivalTime as tripArrivalTime,
        routes.name as routeName,
        vehicles.plateNumber as vehiclePlateNumber,
        pickupStop.name as pickupStopName,
        dropoffStop.name as dropoffStopName
      FROM bookings
      INNER JOIN users ON bookings.userId = users.id
      INNER JOIN trips ON bookings.tripId = trips.id
      INNER JOIN routes ON trips.routeId = routes.id
      INNER JOIN vehicles ON trips.vehicleId = vehicles.id
      INNER JOIN route_stops as pickupStop ON bookings.pickupStopId = pickupStop.id
      INNER JOIN route_stops as dropoffStop ON bookings.dropoffStopId = dropoffStop.id
      WHERE bookings.id = ?
    `;

    const result = await db.getFirstAsync<{
      id: string;
      bookingCode: string;
      userId: string;
      tripId: string;
      seatNumber: number;
      pickupStopId: string;
      dropoffStopId: string;
      price: number;
      totalPrice: number;
      paymentStatus: string;
      bookingStatus: string;
      bookedAt: string;
      userName: string;
      userPhone: string;
      userEmail: string;
      tripDepartureTime: string;
      tripArrivalTime: string;
      routeName: string;
      vehiclePlateNumber: string;
      pickupStopName: string;
      dropoffStopName: string;
    }>(query, [id]);

    if (!result) {
      return null;
    }

    return {
      id: result.id,
      bookingCode: result.bookingCode,
      userId: result.userId,
      tripId: result.tripId,
      seatNumber: result.seatNumber,
      pickupStop: result.pickupStopName,
      dropoffStop: result.dropoffStopName,
      price: result.price,
      totalPrice: result.totalPrice,
      paymentStatus: result.paymentStatus as IBooking["paymentStatus"],
      bookingStatus: result.bookingStatus as IBooking["bookingStatus"],
      bookedAt: result.bookedAt,
      userInfo: {
        id: result.userId,
        name: result.userName,
        phone: result.userPhone,
        email: result.userEmail,
      } as IUser,
      tripInfo: {
        routeName: result.routeName,
        vehiclePlate: result.vehiclePlateNumber,
        departureTime: result.tripDepartureTime,
      },
    };
  } catch (error) {
    console.error("Error getting booking by id:", error);
    throw error;
  }
};

// ================= NOTIFICATIONS =================
export const addNotification = async (
  notification: INotification
): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT INTO notifications (id, userId, title, message, type, relatedBookingId, createdAt, is_read, bookingCode) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        notification.id,
        notification.userId,
        notification.title,
        notification.message,
        notification.type,
        notification.relatedBookingId || null,
        notification.createdAt,
        notification.read ? 1 : 0,
        notification.bookingCode || null,
      ]
    );
  } catch (error) {
    console.error("Error adding notification:", error);
    throw error;
  }
};

export const getNotificationsByUserId = async (
  userId: string
): Promise<INotification[]> => {
  try {
    const results = await db.getAllAsync<{
      id: string;
      userId: string;
      title: string;
      message: string;
      type: string;
      relatedBookingId: string | null;
      createdAt: string;
      is_read: number;
      bookingCode: string | null;
    }>(
      `SELECT * FROM notifications 
       WHERE userId = ? OR userId = 'all' 
       ORDER BY createdAt DESC`,
      [userId]
    );

    return results.map((notification) => ({
      id: notification.id,
      userId: notification.userId,
      title: notification.title,
      message: notification.message,
      type: notification.type as INotification["type"],
      relatedBookingId: notification.relatedBookingId || undefined,
      createdAt: notification.createdAt,
      read: notification.is_read === 1,
      bookingCode: notification.bookingCode || undefined,
    }));
  } catch (error) {
    console.error("Error getting notifications by user id:", error);
    throw error;
  }
};

export const markNotificationAsRead = async (
  notificationId: string
): Promise<void> => {
  try {
    await db.runAsync("UPDATE notifications SET is_read = 1 WHERE id = ?", [
      notificationId,
    ]);
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
};

// ================= BOOKING HISTORY =================
export const addBookingHistory = async (
  history: IBookingHistory
): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT INTO booking_history (id, bookingId, bookingCode, userId, action, description, createdAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        history.id,
        history.bookingId,
        history.bookingCode || null,
        history.userId,
        history.action,
        history.description,
        history.createdAt,
      ]
    );
  } catch (error) {
    console.error("Error adding booking history:", error);
    throw error;
  }
};

export const getBookingHistory = async (
  bookingId: string
): Promise<IBookingHistory[]> => {
  try {
    const results = await db.getAllAsync<{
      id: string;
      bookingId: string;
      bookingCode: string | null;
      userId: string;
      action: string;
      description: string;
      createdAt: string;
    }>(
      "SELECT * FROM booking_history WHERE bookingId = ? ORDER BY createdAt DESC",
      [bookingId]
    );

    return results.map((history) => ({
      id: history.id,
      bookingId: history.bookingId,
      bookingCode: history.bookingCode || undefined,
      userId: history.userId,
      action: history.action as IBookingHistory["action"],
      description: history.description,
      createdAt: history.createdAt,
    }));
  } catch (error) {
    console.error("Error getting booking history:", error);
    throw error;
  }
};

export default db;
