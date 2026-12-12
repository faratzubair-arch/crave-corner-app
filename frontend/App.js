import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import AuthScreen from './screens/AuthScreen';
import MenuScreen from './screens/MenuScreen';
import TrackingScreen from './screens/TrackingScreen';
import OrderHistoryScreen from './screens/OrderHistoryScreen';
import ProfileScreen from './screens/ProfileScreen';
import ManagerScreen from './screens/ManagerScreen';
import RiderScreen from './screens/RiderScreen';

const API_URL = 'https://crave-corner-app.vercel.app';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('Menu');
  const [activeOrder, setActiveOrder] = useState(null);

  if (!user) {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor="#121212" />
        <AuthScreen apiUrl={API_URL} onLoginSuccess={(u) => setUser(u)} />
      </>
    );
  }

  if (user.role === 'manager') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#121212" />
        <ManagerScreen apiUrl={API_URL} onLogout={() => setUser(null)} />
      </SafeAreaView>
    );
  }

  if (user.role === 'rider') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#121212" />
        <RiderScreen apiUrl={API_URL} onLogout={() => setUser(null)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      <View style={styles.content}>
        {activeTab === 'Menu' && (
          <MenuScreen
            user={user}
            apiUrl={API_URL}
            onOrderPlaced={(order) => {
              setActiveOrder(order);
              setActiveTab('Tracking');
            }}
          />
        )}
        {activeTab === 'Tracking' && (
          <TrackingScreen activeOrder={activeOrder} apiUrl={API_URL} />
        )}
        {activeTab === 'Orders' && (
          <OrderHistoryScreen
            user={user}
            apiUrl={API_URL}
            onTrackOrder={(order) => {
              setActiveOrder(order);
              setActiveTab('Tracking');
            }}
          />
        )}
        {activeTab === 'Profile' && (
          <ProfileScreen
            user={user}
            apiUrl={API_URL}
            onUpdateUser={(updated) => setUser(updated)}
            onLogout={() => {
              setUser(null);
              setActiveOrder(null);
            }}
          />
        )}
      </View>

      <View style={styles.tabBar}>
        {[
          { key: 'Menu', label: 'MENU' },
          { key: 'Tracking', label: 'TRACK' },
          { key: 'Orders', label: 'ORDERS' },
          { key: 'Profile', label: 'PROFILE' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  content: { flex: 1 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#2A2A2A', backgroundColor: '#1A1A1A' },
  tab: { flex: 1, paddingVertical: 15, alignItems: 'center' },
  activeTab: { borderTopWidth: 3, borderColor: '#F4C430' },
  tabText: { fontSize: 11, color: '#888888', fontWeight: 'bold', letterSpacing: 1 },
  activeTabText: { color: '#F4C430' },
});