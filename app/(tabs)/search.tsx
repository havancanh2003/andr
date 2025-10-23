import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const trips = [
  { id: '1', time: '5:50', arrival: '6:10', price: 250000, type: 'Xe VIP • Còn 9 chỗ' },
  { id: '2', time: '6:30', arrival: '7:50', price: 260000, type: 'Xe Thường • Còn 5 chỗ' },
  { id: '3', time: '7:10', arrival: '9:00', price: 270000, type: 'Limousine 9 chỗ' },
];

export default function SearchScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <FlatList
        data={trips}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.time}>{item.time} → {item.arrival}</Text>
            <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>
            <Text style={styles.type}>{item.type}</Text>
            <TouchableOpacity style={styles.button}>
              <Text style={styles.buttonText}>Đặt chỗ</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Thanh điều khiển dưới */}
      <View style={styles.bottomBar}>
        <TouchableOpacity onPress={() => router.push('/details/filter-modal')}>
          <Ionicons name="filter-outline" size={20} color="#007AFF" />
          <Text style={styles.bottomText}>Bộ lọc</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="swap-vertical-outline" size={20} color="#007AFF" />
          <Text style={styles.bottomText}>Sắp xếp</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 10 },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    marginVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  time: { fontSize: 16, fontWeight: '600', marginBottom: 5 },
  price: { fontSize: 18, color: '#E53935', fontWeight: 'bold' },
  type: { fontSize: 14, color: '#666', marginVertical: 5 },
  button: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  bottomText: { fontSize: 12, color: '#007AFF', marginTop: 3, textAlign: 'center' },
});
