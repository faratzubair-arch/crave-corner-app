import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Alert, ScrollView } from 'react-native';

export default function ManagerScreen({ apiUrl, onLogout }) {
  const [activeTab, setActiveTab] = useState('Orders');
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [category, setCategory] = useState('Chinese');
  const [itemName, setItemName] = useState('');
  const [portionLabel, setPortionLabel] = useState('Standard');
  const [price, setPrice] = useState('');

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/orders`);
      const data = await res.json();
      if (res.ok) setOrders(data);
    } catch (err) {}
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/menu`);
      const data = await res.json();
      if (res.ok) setMenuItems(data);
    } catch (err) {}
  };

  useEffect(() => {
    fetchOrders();
    fetchMenu();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${apiUrl}/api/orders/${orderId}/location`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchOrders();
        Alert.alert('Status Updated', `Order marked as "${newStatus}"`);
      }
    } catch (err) {
      Alert.alert('Error', 'Unable to update order status');
    }
  };

  const handleSaveMenuItem = async () => {
    if (!itemName || !price) return Alert.alert('Missing Fields', 'Please enter item name and price.');

    const payload = {
      category,
      name: itemName,
      options: [{ label: portionLabel || 'Standard', price: Number(price) }],
    };

    try {
      const url = editingId ? `${apiUrl}/api/menu/${editingId}` : `${apiUrl}/api/menu`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setEditingId(null);
        setItemName('');
        setPortionLabel('Standard');
        setPrice('');
        fetchMenu();
        Alert.alert('Success', editingId ? 'Menu item updated!' : 'New menu item added!');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to save menu item');
    }
  };

  const startEditItem = (item) => {
    setEditingId(item._id);
    setCategory(item.category);
    setItemName(item.name);
    setPortionLabel(item.options[0]?.label || 'Standard');
    setPrice(String(item.options[0]?.price || ''));
  };

  const deleteMenuItem = async (id) => {
    await fetch(`${apiUrl}/api/menu/${id}`, { method: 'DELETE' });
    fetchMenu();
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.header}>MANAGER PANEL</Text>
          <Text style={styles.subHeader}>Crave Corner Operations</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>LOGOUT</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.switchRow}>
        {['Orders', 'Menu'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.switchTab, activeTab === tab && styles.switchTabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.switchTabText, activeTab === tab && styles.switchTabTextActive]}>
              {tab === 'Orders' ? `LIVE ORDERS (${orders.length})` : `MANAGE MENU (${menuItems.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'Orders' ? (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.customerName}>{item.customerName}</Text>
                <Text style={styles.statusBadge}>{item.status}</Text>
              </View>
              <Text style={styles.address}>Address: {item.deliveryAddress}</Text>
              <Text style={styles.itemsList}>Items: {item.items?.map((i) => i.name).join(', ')}</Text>
              <Text style={styles.amount}>Total: Rs. {item.totalAmount}</Text>

              <View style={styles.actionRow}>
                {['Preparing', 'On the Way', 'Delivered'].map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[styles.statusBtn, item.status === st && styles.statusBtnActive]}
                    onPress={() => updateOrderStatus(item._id, st)}
                  >
                    <Text style={[styles.statusBtnText, item.status === st && styles.statusBtnTextActive]}>{st}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        />
      ) : (
        <ScrollView>
          <View style={styles.formBox}>
            <Text style={styles.formTitle}>{editingId ? 'EDIT MENU ITEM' : 'ADD NEW MENU ITEM'}</Text>

            <View style={styles.catRow}>
              {['Chinese', 'Fast Food', 'Fries', 'Desserts'].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.catChip, category === c && styles.catChipActive]}
                  onPress={() => setCategory(c)}
                >
                  <Text style={[styles.catChipText, category === c && styles.catChipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Item Name (e.g. Chicken Manchurian)"
              placeholderTextColor="#888"
              value={itemName}
              onChangeText={setItemName}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Portion (e.g. Half / Full)"
                placeholderTextColor="#888"
                value={portionLabel}
                onChangeText={setPortionLabel}
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Price (Rs.)"
                placeholderTextColor="#888"
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveMenuItem}>
              <Text style={styles.saveBtnText}>{editingId ? 'UPDATE ITEM' : 'ADD TO MENU'}</Text>
            </TouchableOpacity>
          </View>

          {menuItems.map((item) => (
            <View key={item._id} style={styles.menuRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.menuCat}>{item.category}</Text>
                <Text style={styles.menuName}>{item.name}</Text>
                <Text style={styles.menuPrice}>
                  {item.options.map((o) => `${o.label}: Rs.${o.price}`).join(' | ')}
                </Text>
              </View>
              <TouchableOpacity style={styles.editSmallBtn} onPress={() => startEditItem(item)}>
                <Text style={styles.editSmallText}>EDIT</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.delSmallBtn} onPress={() => deleteMenuItem(item._id)}>
                <Text style={styles.delSmallText}>DEL</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#121212' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  header: { fontSize: 20, fontWeight: 'bold', color: '#F4C430', letterSpacing: 1 },
  subHeader: { fontSize: 12, color: '#28A745', fontWeight: '600' },
  logoutBtn: { backgroundColor: '#2A1515', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E63946' },
  logoutText: { color: '#E63946', fontWeight: 'bold', fontSize: 12 },
  switchRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  switchTab: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#1E1E1E', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  switchTabActive: { backgroundColor: '#F4C430', borderColor: '#F4C430' },
  switchTabText: { color: '#AAAAAA', fontWeight: 'bold', fontSize: 12 },
  switchTabTextActive: { color: '#121212' },
  card: { backgroundColor: '#1E1E1E', padding: 15, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#2A2A2A' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  customerName: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF' },
  statusBadge: { fontSize: 12, fontWeight: 'bold', color: '#28A745', backgroundColor: '#132A19', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  address: { fontSize: 13, color: '#CCCCCC', marginBottom: 4 },
  itemsList: { fontSize: 12, color: '#999999', marginBottom: 6 },
  amount: { fontSize: 14, fontWeight: 'bold', color: '#F4C430', marginBottom: 10 },
  actionRow: { flexDirection: 'row', gap: 6 },
  statusBtn: { flex: 1, paddingVertical: 8, borderRadius: 6, backgroundColor: '#121212', borderWidth: 1, borderColor: '#333', alignItems: 'center' },
  statusBtnActive: { backgroundColor: '#F4C430', borderColor: '#F4C430' },
  statusBtnText: { color: '#AAAAAA', fontSize: 11, fontWeight: 'bold' },
  statusBtnTextActive: { color: '#121212' },
  formBox: { backgroundColor: '#1E1E1E', padding: 14, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#333' },
  formTitle: { fontSize: 13, fontWeight: 'bold', color: '#F4C430', marginBottom: 10 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  catChip: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6, backgroundColor: '#121212', borderWidth: 1, borderColor: '#333' },
  catChipActive: { backgroundColor: '#28A745', borderColor: '#28A745' },
  catChipText: { color: '#AAA', fontSize: 11, fontWeight: 'bold' },
  catChipTextActive: { color: '#FFF' },
  input: { backgroundColor: '#121212', borderWidth: 1, borderColor: '#333', color: '#FFF', borderRadius: 8, padding: 10, marginBottom: 8, fontSize: 13 },
  saveBtn: { backgroundColor: '#28A745', padding: 12, borderRadius: 8, alignItems: 'center' },
  saveBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  menuRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E1E1E', padding: 12, borderRadius: 10, marginBottom: 8, gap: 8 },
  menuCat: { fontSize: 10, color: '#28A745', fontWeight: 'bold' },
  menuName: { fontSize: 14, fontWeight: 'bold', color: '#FFF' },
  menuPrice: { fontSize: 12, color: '#F4C430', marginTop: 2 },
  editSmallBtn: { backgroundColor: '#2A2410', borderWidth: 1, borderColor: '#F4C430', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6 },
  editSmallText: { color: '#F4C430', fontSize: 11, fontWeight: 'bold' },
  delSmallBtn: { backgroundColor: '#2A1515', borderWidth: 1, borderColor: '#E63946', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6 },
  delSmallText: { color: '#E63946', fontSize: 11, fontWeight: 'bold' },
});