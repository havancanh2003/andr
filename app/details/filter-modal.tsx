import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function FilterModal() {
  const [priceRange, setPriceRange] = useState([420000, 800000]);
  const [seatFront, setSeatFront] = useState(true);
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bộ lọc</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Giá vé</Text>
        <Text style={styles.value}>
          {priceRange[0].toLocaleString()}đ - {priceRange[1].toLocaleString()}đ
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Vị trí ghế</Text>
        <View style={styles.switchRow}>
          <Text>Hàng ghế đầu</Text>
          <Switch value={seatFront} onValueChange={setSeatFront} />
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.clearBtn} onPress={() => router.back()}>
          <Text style={{ color: '#007AFF' }}>Xóa bộ lọc</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.applyBtn} onPress={() => router.back()}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Áp dụng</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 20 },
  section: { marginVertical: 10 },
  label: { fontSize: 14, color: '#444', marginBottom: 5 },
  value: { color: '#007AFF', fontWeight: '600' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 40,
  },
  clearBtn: {
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 25,
  },
  applyBtn: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 25,
  },
});
