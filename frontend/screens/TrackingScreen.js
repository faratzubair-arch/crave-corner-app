import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import * as Location from 'expo-location';

export default function TrackingScreen({ activeOrder, apiUrl }) {
  const [order, setOrder] = useState(activeOrder);
  const [clientCoords, setClientCoords] = useState(null);

  useEffect(() => {
    setOrder(activeOrder);
  }, [activeOrder]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setClientCoords(location.coords);
      }
    })();
  }, []);

  useEffect(() => {
    if (!order?._id) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${apiUrl}/api/orders/${order._id}`);
        const data = await res.json();
        if (res.ok) setOrder(data);
      } catch (err) {}
    }, 4000);
    return () => clearInterval(interval);
  }, [order?._id]);

  if (!order) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>No Active Delivery</Text>
        <Text style={styles.emptyText}>Place an order from the Menu tab to track your rider in real time.</Text>
      </View>
    );
  }

  const lat = order.riderLocation?.latitude || 33.6844;
  const lng = order.riderLocation?.longitude || 73.0479;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>LIVE ORDER TRACKING</Text>

      <View style={styles.card}>
        <Text style={styles.label}>DELIVERY STATUS</Text>
        <Text style={styles.status}>{order.status}</Text>

        <Text style={styles.label}>DELIVERY ADDRESS</Text>
        <Text style={styles.value}>{order.deliveryAddress}</Text>

        <Text style={styles.label}>RIDER LIVE GPS COORDINATES</Text>
        <Text style={styles.coords}>Lat: {lat.toFixed(5)} | Lng: {lng.toFixed(5)}</Text>

        {clientCoords && (
          <>
            <Text style={styles.label}>YOUR CURRENT GPS LOCATION</Text>
            <Text style={styles.coords}>
              Lat: {clientCoords.latitude.toFixed(5)} | Lng: {clientCoords.longitude.toFixed(5)}
            </Text>
          </>
        )}

        <TouchableOpacity
          style={styles.mapBtn}
          onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`)}
        >
          <Text style={styles.mapBtnText}>OPEN LIVE LOCATION ON MAP</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.supportText}>Need help with your order? Call +92 339 9331331</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#121212' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 25, backgroundColor: '#121212' },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#F4C430', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#AAAAAA', textAlign: 'center' },
  header: { fontSize: 20, fontWeight: 'bold', color: '#F4C430', marginBottom: 15, letterSpacing: 1 },
  card: { backgroundColor: '#1E1E1E', padding: 20, borderRadius: 14, borderWidth: 1, borderColor: '#2A2A2A' },
  label: { fontSize: 11, color: '#888', fontWeight: 'bold', letterSpacing: 1, marginTop: 14 },
  status: { fontSize: 22, fontWeight: 'bold', color: '#28A745', marginTop: 4 },
  value: { fontSize: 15, color: '#FFFFFF', marginTop: 4 },
  coords: { fontSize: 14, fontFamily: 'monospace', color: '#F4C430', marginTop: 4 },
  mapBtn: { backgroundColor: '#28A745', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 22 },
  mapBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  supportText: { color: '#777', textAlign: 'center', marginTop: 20, fontSize: 12 },
});