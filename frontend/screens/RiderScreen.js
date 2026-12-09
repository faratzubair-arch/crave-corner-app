import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import * as Location from 'expo-location';

export default function RiderScreen({ apiUrl, onLogout }) {
  const [orders, setOrders] = useState([]);
  const [activeDeliveryId, setActiveDeliveryId] = useState(null);
  const [currentCoords, setCurrentCoords] = useState(null);
  const locationSubRef = useRef(null);
  const simCoordsRef = useRef({ latitude: 33.6844, longitude: 73.0479 });

  const fetchActiveOrders = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/orders`);
      const data = await res.json();
      if (res.ok) {
        setOrders(data.filter((o) => o.status !== 'Delivered'));
      }
    } catch (err) {}
  };

  useEffect(() => {
    fetchActiveOrders();
    const interval = setInterval(fetchActiveOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let webInterval = null;

    const startTracking = async () => {
      if (!activeDeliveryId) {
        if (locationSubRef.current) {
          locationSubRef.current.remove();
          locationSubRef.current = null;
        }
        return;
      }

      if (Platform.OS === 'web') {
        webInterval = setInterval(async () => {
          const lat = simCoordsRef.current.latitude + 0.0008;
          const lng = simCoordsRef.current.longitude + 0.0008;
          simCoordsRef.current = { latitude: lat, longitude: lng };
          setCurrentCoords({ latitude: lat, longitude: lng });

          await fetch(`${apiUrl}/api/orders/${activeDeliveryId}/location`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude: lat, longitude: lng, status: 'On the Way' }),
          });
        }, 4000);
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow GPS location access to share live delivery tracking.');
        setActiveDeliveryId(null);
        return;
      }

      locationSubRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 3000,
          distanceInterval: 5,
        },
        async (loc) => {
          const { latitude, longitude } = loc.coords;
          setCurrentCoords({ latitude, longitude });

          try {
            await fetch(`${apiUrl}/api/orders/${activeDeliveryId}/location`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ latitude, longitude, status: 'On the Way' }),
            });
          } catch (err) {}
        }
      );
    };

    startTracking();

    return () => {
      if (locationSubRef.current) locationSubRef.current.remove();
      if (webInterval) clearInterval(webInterval);
    };
  }, [activeDeliveryId]);

  const markDelivered = async (orderId) => {
    await fetch(`${apiUrl}/api/orders/${orderId}/location`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Delivered' }),
    });
    if (activeDeliveryId === orderId) setActiveDeliveryId(null);
    fetchActiveOrders();
    Alert.alert('Completed', 'Order marked as Delivered!');
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.header}>RIDER DELIVERY PANEL</Text>
          <Text style={styles.subHeader}>
            {activeDeliveryId ? 'Live GPS Sharing Active' : 'Select an order to start delivery'}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>LOGOUT</Text>
        </TouchableOpacity>
      </View>

      {currentCoords && activeDeliveryId && (
        <View style={styles.gpsBanner}>
          <Text style={styles.gpsText}>
            Live GPS: {currentCoords.latitude.toFixed(5)}, {currentCoords.longitude.toFixed(5)}
          </Text>
        </View>
      )}

      <FlatList
        data={orders}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => {
          const isTrackingThis = activeDeliveryId === item._id;
          return (
            <View style={styles.card}>
              <Text style={styles.customerName}>{item.customerName}</Text>
              <Text style={styles.address}>Drop-off: {item.deliveryAddress}</Text>
              <Text style={styles.amount}>Collect Cash: Rs. {item.totalAmount}</Text>

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.startBtn, isTrackingThis && styles.activeBtn]}
                  onPress={() => setActiveDeliveryId(isTrackingThis ? null : item._id)}
                >
                  <Text style={styles.startBtnText}>
                    {isTrackingThis ? 'STOP GPS SHARE' : 'START DELIVERY'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.doneBtn} onPress={() => markDelivered(item._id)}>
                  <Text style={styles.doneBtnText}>MARK DELIVERED</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#121212' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  header: { fontSize: 20, fontWeight: 'bold', color: '#F4C430', letterSpacing: 1 },
  subHeader: { fontSize: 12, color: '#28A745', fontWeight: '600' },
  logoutBtn: { backgroundColor: '#2A1515', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E63946' },
  logoutText: { color: '#E63946', fontWeight: 'bold', fontSize: 12 },
  gpsBanner: { backgroundColor: '#132A19', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#28A745', marginBottom: 12 },
  gpsText: { color: '#28A745', fontFamily: 'monospace', fontSize: 12, textAlign: 'center', fontWeight: 'bold' },
  card: { backgroundColor: '#1E1E1E', padding: 15, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#2A2A2A' },
  customerName: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  address: { fontSize: 13, color: '#CCCCCC', marginBottom: 4 },
  amount: { fontSize: 14, fontWeight: 'bold', color: '#F4C430', marginBottom: 12 },
  btnRow: { flexDirection: 'row', gap: 8 },
  startBtn: { flex: 1, backgroundColor: '#F4C430', padding: 12, borderRadius: 8, alignItems: 'center' },
  activeBtn: { backgroundColor: '#E63946' },
  startBtnText: { color: '#121212', fontWeight: 'bold', fontSize: 12 },
  doneBtn: { flex: 1, backgroundColor: '#28A745', padding: 12, borderRadius: 8, alignItems: 'center' },
  doneBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
});