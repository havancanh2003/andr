import { db } from "@/firebaseConfig";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { get, ref } from "firebase/database";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { useAuth } from "../auth-context";

// Định nghĩa interface cho filter
interface PriceRange {
  min: number;
  max: number;
}

interface FilterOptions {
  vehicleTypes: string[];
  priceRange: PriceRange;
  availableSeats: number;
}

// Tách FilterModal thành component độc lập
const FilterModal = React.memo(
  ({
    visible,
    onClose,
    filterOptions,
    onVehicleTypeToggle,
    onPriceRangeChange,
    onSeatsChange,
    onReset,
    onApply,
    availableVehicleTypes,
    filteredTripsCount,
  }: {
    visible: boolean;
    onClose: () => void;
    filterOptions: FilterOptions;
    onVehicleTypeToggle: (type: string) => void;
    onPriceRangeChange: (field: "min" | "max", value: string) => void;
    onSeatsChange: (value: string) => void;
    onReset: () => void;
    onApply: () => void;
    availableVehicleTypes: string[];
    filteredTripsCount: number;
  }) => {
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.filterModalContent]}>
            <Text style={styles.modalTitle}>Bộ lọc</Text>

            <TouchableOpacity style={styles.modalClose} onPress={onClose}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>

            <ScrollView style={styles.filterContent}>
              {/* Loại xe */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Loại xe</Text>
                <View style={styles.vehicleTypeContainer}>
                  {availableVehicleTypes.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.vehicleTypeButton,
                        filterOptions.vehicleTypes.includes(type) &&
                          styles.vehicleTypeButtonActive,
                      ]}
                      onPress={() => onVehicleTypeToggle(type)}
                    >
                      <Text
                        style={[
                          styles.vehicleTypeText,
                          filterOptions.vehicleTypes.includes(type) &&
                            styles.vehicleTypeTextActive,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Khoảng giá */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Khoảng giá</Text>
                <View style={styles.priceRangeContainer}>
                  <View style={styles.priceInputGroup}>
                    <Text style={styles.priceLabel}>Từ</Text>
                    <View style={styles.priceInputWrapper}>
                      <TextInput
                        style={styles.priceInput}
                        value={filterOptions.priceRange.min.toString()}
                        onChangeText={(value) =>
                          onPriceRangeChange("min", value)
                        }
                        keyboardType="numeric"
                        placeholder="0"
                      />
                      <Text style={styles.currencyText}>đ</Text>
                    </View>
                  </View>

                  <View style={styles.priceInputGroup}>
                    <Text style={styles.priceLabel}>Đến</Text>
                    <View style={styles.priceInputWrapper}>
                      <TextInput
                        style={styles.priceInput}
                        value={filterOptions.priceRange.max.toString()}
                        onChangeText={(value) =>
                          onPriceRangeChange("max", value)
                        }
                        keyboardType="numeric"
                        placeholder="1000000"
                      />
                      <Text style={styles.currencyText}>đ</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Số chỗ trống tối thiểu */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Số chỗ trống tối thiểu</Text>
                <View style={styles.seatsContainer}>
                  <TextInput
                    style={styles.seatsInput}
                    value={filterOptions.availableSeats.toString()}
                    onChangeText={onSeatsChange}
                    keyboardType="numeric"
                    placeholder="0"
                  />
                  <Text style={styles.seatsLabel}>chỗ</Text>
                </View>
              </View>

              {/* Thống kê filter */}
              <View style={styles.filterStats}>
                <Text style={styles.filterStatsText}>
                  Đang hiển thị: {filteredTripsCount} chuyến
                </Text>
              </View>
            </ScrollView>

            {/* Action buttons */}
            <View style={styles.filterActions}>
              <TouchableOpacity
                style={[styles.filterButton, styles.resetButton]}
                onPress={onReset}
              >
                <Text style={styles.resetButtonText}>Đặt lại</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterButton, styles.applyButton]}
                onPress={onApply}
              >
                <Text style={styles.applyButtonText}>Áp dụng</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
);

// Tách SortModal thành component độc lập
const SortModal = React.memo(
  ({
    visible,
    onClose,
    sortBy,
    onSortChange,
  }: {
    visible: boolean;
    onClose: () => void;
    sortBy: string;
    onSortChange: (key: string) => void;
  }) => {
    const sortOptions = [
      { key: "departureTime", label: "Giờ khởi hành sớm nhất" },
      { key: "arrivalTime", label: "Giờ đến sớm nhất" },
      { key: "priceLowToHigh", label: "Giá thấp đến cao" },
      { key: "priceHighToLow", label: "Giá cao đến thấp" },
    ];

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Sắp xếp theo</Text>

            <TouchableOpacity style={styles.modalClose} onPress={onClose}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>

            {sortOptions.map((option) => (
              <TouchableOpacity
                key={option.key}
                style={styles.sortOption}
                onPress={() => onSortChange(option.key)}
              >
                <Text style={styles.sortOptionText}>{option.label}</Text>
                {sortBy === option.key && (
                  <Ionicons name="checkmark" size={20} color="#007AFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    );
  }
);

// Tách StopsModal thành component độc lập
const StopsModal = React.memo(
  ({
    visible,
    onClose,
    stops,
    routeName,
  }: {
    visible: boolean;
    onClose: () => void;
    stops: any[];
    routeName: string;
  }) => {
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.stopsModalContent]}>
            <Text style={styles.modalTitle}>Điểm đón/trả</Text>
            <Text style={styles.routeName}>{routeName}</Text>

            <TouchableOpacity style={styles.modalClose} onPress={onClose}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>

            <FlatList
              data={stops}
              keyExtractor={(item) => item.stopId}
              contentContainerStyle={styles.stopsList}
              renderItem={({ item, index }) => (
                <View style={styles.stopItem}>
                  <View style={styles.stopIndicator}>
                    <View style={styles.stopDot} />
                    {index < stops.length - 1 && (
                      <View style={styles.stopLine} />
                    )}
                  </View>
                  <View style={styles.stopInfo}>
                    <Text style={styles.stopName}>{item.name}</Text>
                    <Text style={styles.stopOrder}>
                      Điểm {item.order} {index === 0 && "(Điểm đầu)"}
                      {index === stops.length - 1 && "(Điểm cuối)"}
                    </Text>
                    {item.priceToNext > 0 && (
                      <Text style={styles.stopPrice}>
                        +{item.priceToNext.toLocaleString("vi-VN")} đ
                      </Text>
                    )}
                  </View>
                </View>
              )}
            />

            <View style={styles.stopsFooter}>
              <Text style={styles.stopsNote}>
                💡 Giá vé được tính từ điểm đón đến điểm trả
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
);

// Tách PolicyModal thành component độc lập
const PolicyModal = React.memo(
  ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.policyModalContent]}>
            <Text style={styles.modalTitle}>Chính sách vé xe</Text>

            <TouchableOpacity style={styles.modalClose} onPress={onClose}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>

            <ScrollView style={styles.policyContent}>
              <Text style={styles.policySectionTitle}>
                1. Đặt vé & Thanh toán
              </Text>
              <Text style={styles.policyText}>
                - Vé được đặt tối đa 30 ngày trước chuyến đi{"\n"}- Hủy vé trước
                24h: hoàn 90% giá vé{"\n"}- Hủy vé trước 12h: hoàn 70% giá vé
                {"\n"}- Hủy vé dưới 12h: không hoàn tiền
              </Text>

              <Text style={styles.policySectionTitle}>2. Lên xe</Text>
              <Text style={styles.policyText}>
                - Có mặt tại điểm đón trước 15 phút{"\n"}- Xuất trình vé điện tử
                hoặc CMND/CCCD
              </Text>

              <Text style={styles.policySectionTitle}>3. Hành lý</Text>
              <Text style={styles.policyText}>
                - Miễn phí 20kg hành lý/xe{"\n"}- Quá cước: 5.000 đ/kg
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }
);

export default function SearchScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [trips, setTrips] = useState<any[]>([]);
  const [filteredTrips, setFilteredTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("departureTime");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);
  const [showStopsModal, setShowStopsModal] = useState(false);
  const [selectedTripStops, setSelectedTripStops] = useState<any[]>([]);
  const [selectedTripName, setSelectedTripName] = useState("");
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // State cho bộ lọc
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    vehicleTypes: [],
    priceRange: { min: 0, max: 1000000 },
    availableSeats: 0,
  });

  // Các loại xe có sẵn
  const availableVehicleTypes = [
    "Limousine",
    "Xe giường nằm",
    "Vip",
    "Xe thường",
  ];

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const snapshot = await get(ref(db, "trips"));
        if (snapshot.exists()) {
          const data = snapshot.val();
          const arr = Object.values(data).filter(
            (t: any) => t.status === "active"
          );
          setTrips(arr);
          setFilteredTrips(arr);
        }
      } catch (err) {
        console.error("Error fetching trips:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  // Filter và sort trips
  useEffect(() => {
    let result = [...trips];

    // Filter theo ngày
    const selectedDateStart = new Date(selectedDate);
    selectedDateStart.setHours(0, 0, 0, 0);

    const selectedDateEnd = new Date(selectedDate);
    selectedDateEnd.setHours(23, 59, 59, 999);

    result = result.filter((trip) => {
      const tripDepartureTime = new Date(trip.departureTime);
      return (
        tripDepartureTime >= selectedDateStart &&
        tripDepartureTime <= selectedDateEnd
      );
    });

    // Filter theo search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (trip) =>
          trip.routeInfo.name.toLowerCase().includes(query) ||
          trip.vehicleInfo.type.toLowerCase().includes(query) ||
          trip.vehicleInfo.plateNumber.toLowerCase().includes(query)
      );
    }

    // Filter theo loại xe
    if (filterOptions.vehicleTypes.length > 0) {
      result = result.filter((trip) =>
        filterOptions.vehicleTypes.includes(trip.vehicleInfo.type)
      );
    }

    // Filter theo khoảng giá
    result = result.filter(
      (trip) =>
        trip.priceBase >= filterOptions.priceRange.min &&
        trip.priceBase <= filterOptions.priceRange.max
    );

    // Filter theo số chỗ trống
    if (filterOptions.availableSeats > 0) {
      result = result.filter(
        (trip) => trip.availableSeats >= filterOptions.availableSeats
      );
    }

    // Filter chỉ hiển thị active trips
    result = result.filter((trip) => trip.status === "active");

    // Sort trips
    result.sort((a, b) => {
      switch (sortBy) {
        case "departureTime":
          return (
            new Date(a.departureTime).getTime() -
            new Date(b.departureTime).getTime()
          );
        case "priceLowToHigh":
          return a.priceBase - b.priceBase;
        case "priceHighToLow":
          return b.priceBase - a.priceBase;
        case "arrivalTime":
          return (
            new Date(a.arrivalTime).getTime() -
            new Date(b.arrivalTime).getTime()
          );
        default:
          return 0;
      }
    });

    setFilteredTrips(result);
  }, [trips, selectedDate, searchQuery, sortBy, filterOptions]);

  // Sử dụng useCallback để tránh tạo lại hàm mỗi lần render
  const handleVehicleTypeToggle = useCallback((type: string) => {
    setFilterOptions((prev) => {
      const newTypes = prev.vehicleTypes.includes(type)
        ? prev.vehicleTypes.filter((t) => t !== type)
        : [...prev.vehicleTypes, type];

      return { ...prev, vehicleTypes: newTypes };
    });
  }, []);

  const handlePriceRangeChange = useCallback(
    (field: "min" | "max", value: string) => {
      const numValue = value === "" ? 0 : parseInt(value) || 0;
      setFilterOptions((prev) => ({
        ...prev,
        priceRange: {
          ...prev.priceRange,
          [field]: numValue,
        },
      }));
    },
    []
  );

  const handleSeatsChange = useCallback((value: string) => {
    const numValue = value === "" ? 0 : parseInt(value) || 0;
    setFilterOptions((prev) => ({
      ...prev,
      availableSeats: numValue,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilterOptions({
      vehicleTypes: [],
      priceRange: { min: 0, max: 1000000 },
      availableSeats: 0,
    });
  }, []);

  const applyFilters = useCallback(() => {
    setShowFilterModal(false);
  }, []);

  const handleSortChange = useCallback((key: string) => {
    setSortBy(key);
    setShowSortModal(false);
  }, []);

  const handleShowStops = useCallback((trip: any) => {
    setSelectedTripStops(trip.routeInfo.stops || []);
    setSelectedTripName(trip.routeInfo.name);
    setShowStopsModal(true);
  }, []);

  const formatTime = useCallback((iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, []);

  const formatDate = useCallback((date: Date) => {
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }, []);

  const handleDateConfirm = useCallback((date: Date) => {
    setSelectedDate(date);
    setShowDatePicker(false);
  }, []);

  const changeDate = useCallback(
    (days: number) => {
      const newDate = new Date(selectedDate);
      newDate.setDate(newDate.getDate() + days);
      setSelectedDate(newDate);
    },
    [selectedDate]
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header với search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm tuyến đường, loại xe..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Date selector */}
      <View style={styles.dateSelector}>
        <TouchableOpacity
          style={styles.dateArrow}
          onPress={() => changeDate(-1)}
        >
          <Ionicons name="chevron-back" size={20} color="#007AFF" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowDatePicker(true)}
          style={styles.dateDisplay}
        >
          <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dateArrow}
          onPress={() => changeDate(1)}
        >
          <Ionicons name="chevron-forward" size={20} color="#007AFF" />
        </TouchableOpacity>

        <DateTimePickerModal
          isVisible={showDatePicker}
          mode="date"
          onConfirm={handleDateConfirm}
          onCancel={() => setShowDatePicker(false)}
          date={selectedDate}
          locale="vi_VN"
          confirmTextIOS="Xác nhận"
          cancelTextIOS="Hủy"
          minimumDate={new Date()}
        />
      </View>

      {/* Trip List */}
      <FlatList
        data={filteredTrips}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Time and Price Row */}
            <View style={styles.timeRow}>
              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>
                  {formatTime(item.departureTime)}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#666" />
                <Text style={styles.timeText}>
                  {formatTime(item.arrivalTime)}
                </Text>
              </View>
              <Text style={styles.price}>
                {item.priceBase.toLocaleString("vi-VN")} đ
              </Text>
            </View>

            {/* Duration and Seats */}
            <View style={styles.metaRow}>
              <Text style={styles.durationText}>
                {item.routeInfo.duration} • {item.availableSeats} chỗ trống
              </Text>

              <TouchableOpacity
                style={styles.bookButton}
                onPress={() => {
                  if (!user) {
                    router.push("/(auth)/login");
                    return;
                  }
                  router.push({
                    pathname: "/details/seat-selection-screen",
                    params: { tripId: item.id },
                  });
                }}
              >
                <Text style={styles.bookText}>Đặt chỗ</Text>
              </TouchableOpacity>
            </View>

            {/* Vehicle Info */}
            <View style={styles.infoRow}>
              <Image
                source={{
                  uri: "https://images.icon-icons.com/196/PNG/128/car_23773.png",
                }}
                style={styles.vehicleImage}
              />
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleType}>{item.vehicleInfo.type}</Text>
                <Text style={styles.subText}>
                  Biển số: {item.vehicleInfo.plateNumber}
                </Text>
                <Text style={styles.subText}>{item.routeInfo.name}</Text>
              </View>
            </View>

            {/* Action Row */}
            <View style={styles.actionRow}>
              <View style={styles.linkGroup}>
                <TouchableOpacity style={styles.linkButton}>
                  <Ionicons name="image-outline" size={16} color="#007AFF" />
                  <Text style={styles.linkText}>Hình ảnh</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={() => handleShowStops(item)}
                >
                  <Ionicons name="location-outline" size={16} color="#007AFF" />
                  <Text style={styles.linkText}>Điểm đón/trả</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={() => setShowPolicyModal(true)}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={16}
                    color="#007AFF"
                  />
                  <Text style={styles.linkText}>Chính sách</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="car-outline" size={64} color="#ccc" />
            <Text style={styles.emptyStateText}>
              Không tìm thấy chuyến xe nào
            </Text>
            <Text style={styles.emptyStateSubText}>
              Hãy thử chọn ngày khác hoặc thay đổi bộ lọc
            </Text>
          </View>
        }
      />

      {/* Footer Filter Bar */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerButton}
          onPress={() => setShowFilterModal(true)}
        >
          <Ionicons name="filter-outline" size={20} color="#666" />
          <Text style={styles.footerText}>Bộ lọc</Text>
          {/* Hiển thị badge nếu có filter đang active */}
          {(filterOptions.vehicleTypes.length > 0 ||
            filterOptions.priceRange.min > 0 ||
            filterOptions.priceRange.max < 1000000 ||
            filterOptions.availableSeats > 0) && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>!</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerButton}
          onPress={() => setShowSortModal(true)}
        >
          <Ionicons name="swap-vertical-outline" size={20} color="#666" />
          <Text style={styles.footerText}>Sắp xếp</Text>
        </TouchableOpacity>
      </View>

      {/* Sử dụng các Modal component độc lập */}
      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        filterOptions={filterOptions}
        onVehicleTypeToggle={handleVehicleTypeToggle}
        onPriceRangeChange={handlePriceRangeChange}
        onSeatsChange={handleSeatsChange}
        onReset={resetFilters}
        onApply={applyFilters}
        availableVehicleTypes={availableVehicleTypes}
        filteredTripsCount={filteredTrips.length}
      />

      <SortModal
        visible={showSortModal}
        onClose={() => setShowSortModal(false)}
        sortBy={sortBy}
        onSortChange={handleSortChange}
      />

      <StopsModal
        visible={showStopsModal}
        onClose={() => setShowStopsModal(false)}
        stops={selectedTripStops}
        routeName={selectedTripName}
      />

      <PolicyModal
        visible={showPolicyModal}
        onClose={() => setShowPolicyModal(false)}
      />
    </View>
  );
}

// Styles giữ nguyên như trước...
const styles = StyleSheet.create({
  // ... (giữ nguyên tất cả các styles từ code trước)
  container: {
    flex: 1,
    backgroundColor: "#F6F8FB",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#333",
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  dateArrow: {
    padding: 8,
  },
  dateDisplay: {
    alignItems: "center",
  },
  dateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
    marginBottom: 2,
  },
  routeText: {
    fontSize: 14,
    color: "#666",
  },
  tripCounter: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  tripCounterText: {
    fontSize: 14,
    color: "#666",
  },
  listContent: {
    padding: 12,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#222",
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    color: "#E53935",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  durationText: {
    fontSize: 14,
    color: "#666",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  vehicleImage: {
    width: 60,
    height: 40,
    resizeMode: "contain",
    marginRight: 12,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  subText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  linkGroup: {
    flexDirection: "row",
    gap: 16,
  },
  linkButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  linkText: {
    color: "#007AFF",
    fontSize: 14,
    fontWeight: "500",
  },
  bookButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  bookText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  footerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 8,
    position: "relative",
  },
  footerText: {
    color: "#444",
    fontWeight: "500",
    fontSize: 14,
  },
  filterBadge: {
    position: "absolute",
    top: 2,
    right: 12,
    backgroundColor: "#FF3B30",
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 300,
  },
  filterModalContent: {
    maxHeight: "80%",
  },
  stopsModalContent: {
    maxHeight: "80%",
  },
  policyModalContent: {
    maxHeight: "70%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 10,
  },
  routeName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#007AFF",
    textAlign: "center",
    marginBottom: 20,
  },
  modalClose: {
    position: "absolute",
    top: 20,
    right: 20,
    padding: 4,
  },
  // Filter Modal Styles
  filterContent: {
    flex: 1,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "#333",
  },
  vehicleTypeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  vehicleTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  vehicleTypeButtonActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  vehicleTypeText: {
    fontSize: 14,
    color: "#666",
  },
  vehicleTypeTextActive: {
    color: "#fff",
    fontWeight: "500",
  },
  priceRangeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  priceInputGroup: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 6,
  },
  priceInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  priceInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  currencyText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
  },
  seatsContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  seatsInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  seatsLabel: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
  filterStats: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  filterStatsText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  filterActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  resetButton: {
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  applyButton: {
    backgroundColor: "#007AFF",
  },
  resetButtonText: {
    color: "#666",
    fontWeight: "600",
    fontSize: 16,
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  // Các styles khác giữ nguyên...
  sortOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  sortOptionText: {
    fontSize: 16,
    color: "#333",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
  // Stops Modal Styles
  stopsList: {
    paddingVertical: 10,
  },
  stopItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  stopIndicator: {
    alignItems: "center",
    marginRight: 12,
    width: 24,
  },
  stopDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#007AFF",
  },
  stopLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#007AFF",
    marginTop: 4,
    minHeight: 30,
  },
  stopInfo: {
    flex: 1,
  },
  stopName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  stopOrder: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  stopPrice: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "500",
  },
  stopsFooter: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  stopsNote: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    fontStyle: "italic",
  },
  policyContent: {
    flex: 1,
  },
  policySectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginTop: 16,
    marginBottom: 8,
  },
  policyText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});
