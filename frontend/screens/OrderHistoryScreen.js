import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';

export default function OrderHistoryScreen({ user, apiUrl, onTrackOrder }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchUserOrders = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/orders/user/${user._id}`);
        const data = await res.json();
        if (res.ok) setOrders(data);
      } catch (err) {}
    };
    fetchUserOrders();
  }, [user._id]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>MY ORDER HISTORY</Text>
      <Text style={styles.subHeader}>Tap any active order to view live delivery tracking</Text>

      {orders.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>You have not placed any orders yet.</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.dateText}>
                  {new Date(item.createdAt).toLocaleDateString()} • {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Text style={[styles.badge, item.status === 'Delivered' ? styles.badgeDone : styles.badgeActive]}>
                  {item.status}
                </Text>
              </View>

              <Text style={styles.itemsText}>
                {item.items?.map((i) => i.name).join(', ')}
              </Text>
              <Text style={styles.addressText}>Delivered to: {item.deliveryAddress}</Text>

              <View style={styles.bottomRow}>
                <Text style={styles.totalText}>Total: Rs. {item.totalAmount}</Text>
                {item.status !== 'Delivered' && (
                  <TouchableOpacity style={styles.trackBtn} onPress={() => onTrackOrder(item)}>
                    <Text style={styles.trackBtnText}>TRACK LIVE</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#121212' },
  header: { fontSize: 20, fontWeight: 'bold', color: '#F4C430', letterSpacing: 1 },
  subHeader: { fontSize: 12, color: '#888888', marginBottom: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#888888', fontSize: 15 },
  card: { backgroundColor: '#1E1E1E', padding: 15, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#2A2A2A' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  dateText: { fontSize: 12, color: '#AAAAAA' },
  badge: { fontSize: 11, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeActive: { color: '#F4C430', backgroundColor: '#2A2410' },
  badgeDone: { color: '#28A745', backgroundColor: '#132A19' },
  itemsText: { fontSize: 14, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  addressText: { fontSize: 12, color: '#999999', marginBottom: 10 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#2A2A2A', paddingTop: 10 },
  totalText: { fontSize: 15, fontWeight: 'bold', color: '#F4C430' },
  trackBtn: { backgroundColor: '#28A745', paddingVertical: 6, paddingHorizontal: 14, borderRadius: 6 },
  trackBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 11 },
});