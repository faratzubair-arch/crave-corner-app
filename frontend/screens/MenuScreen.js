import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert, ScrollView, Image } from 'react-native';

const CATEGORIES = ['All', 'Chinese', 'Fast Food', 'Fries', 'Desserts'];

export default function MenuScreen({ user, apiUrl, onOrderPlaced }) {
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOptions, setSelectedOptions] = useState({});
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/menu`);
        const data = await res.json();
        if (res.ok) setMenuItems(data);
      } catch (err) {}
    };
    fetchMenu();
  }, []);

  // Filter menu items by both selected category and search query
  const filteredMenu = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getActiveOption = (item) => {
    const idx = selectedOptions[item._id] || 0;
    return item.options[idx] || item.options[0];
  };

  const getItemQty = (item, optionLabel) => {
    const key = `${item._id}_${optionLabel}`;
    const found = cart.find((c) => c.key === key);
    return found ? found.qty : 0;
  };

  const increaseQty = (item, option) => {
    const key = `${item._id}_${option.label}`;
    const existing = cart.find((c) => c.key === key);
    if (existing) {
      setCart(cart.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c)));
    } else {
      setCart([
        ...cart,
        {
          key,
          name: `${item.name} (${option.label})`,
          price: option.price,
          qty: 1,
        },
      ]);
    }
  };

  const decreaseQty = (item, option) => {
    const key = `${item._id}_${option.label}`;
    const existing = cart.find((c) => c.key === key);
    if (!existing) return;
    if (existing.qty === 1) {
      setCart(cart.filter((c) => c.key !== key));
    } else {
      setCart(cart.map((c) => (c.key === key ? { ...c, qty: c.qty - 1 } : c)));
    }
  };

  const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
  const totalAmount = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return Alert.alert('Empty Cart', 'Please select items from the menu first.');
    if (!user.address) return Alert.alert('Missing Address', 'Please add your delivery address in the Profile tab.');

    const orderItems = cart.map((c) => ({
      name: `${c.qty}x ${c.name}`,
      price: c.price * c.qty,
    }));

    try {
      const res = await fetch(`${apiUrl}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user._id,
          customerName: user.name,
          items: orderItems,
          totalAmount,
          deliveryAddress: user.address,
        }),
      });
      const order = await res.json();
      if (res.ok) {
        setCart([]);
        Alert.alert('Order Placed', 'Your order has been sent to the Crave Corner kitchen.');
        onOrderPlaced(order);
      }
    } catch (err) {
      Alert.alert('Order Error', 'Unable to place order. Please check your connection.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Brand Header */}
      <View style={styles.headerRow}>
        <Image source={require('../assets/logo.png')} style={styles.headerLogo} resizeMode="contain" />
        <View>
          <Text style={styles.headerTitle}>CRAVE CORNER</Text>
          <Text style={styles.headerSub}>Select Portion & Quantity</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu items (e.g. Zinger, Momos, Soup)..."
          placeholderTextColor="#888888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity style={styles.clearSearchBtn} onPress={() => setSearchQuery('')}>
            <Text style={styles.clearSearchText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter Tabs */}
      <View style={styles.catWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.catBtn, selectedCategory === cat && styles.catBtnActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.catText, selectedCategory === cat && styles.catTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Filtered Menu List */}
      <FlatList
        data={filteredMenu}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <Text style={styles.emptySearchText}>No menu items matched "{searchQuery}"</Text>
        }
        renderItem={({ item }) => {
          const activeOption = getActiveOption(item);
          const qty = getItemQty(item, activeOption.label);

          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemCat}>{item.category.toUpperCase()} CORNER</Text>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>Rs. {activeOption.price}</Text>
                </View>

                <View style={styles.qtyBox}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => decreaseQty(item, activeOption)}>
                    <Text style={styles.qtyBtnText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyValue}>{qty}</Text>
                  <TouchableOpacity style={styles.qtyBtnAdd} onPress={() => increaseQty(item, activeOption)}>
                    <Text style={styles.qtyBtnAddText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {item.options.length > 1 && (
                <View style={styles.optionRow}>
                  {item.options.map((opt, idx) => {
                    const isSelected = (selectedOptions[item._id] || 0) === idx;
                    return (
                      <TouchableOpacity
                        key={opt.label}
                        style={[styles.optChip, isSelected && styles.optChipActive]}
                        onPress={() => setSelectedOptions({ ...selectedOptions, [item._id]: idx })}
                      >
                        <Text style={[styles.optText, isSelected && styles.optTextActive]}>
                          {opt.label} (Rs.{opt.price})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          );
        }}
      />

      {/* Checkout Bar */}
      {cart.length > 0 && (
        <View style={styles.cartBar}>
          <View>
            <Text style={styles.cartInfo}>{totalItems} Item(s) | Rs. {totalAmount}</Text>
            <TouchableOpacity onPress={() => setCart([])}>
              <Text style={styles.clearText}>Clear Cart</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.orderBtn} onPress={placeOrder}>
            <Text style={styles.orderText}>PLACE ORDER</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#121212' },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  headerLogo: { width: 46, height: 46 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#F4C430', letterSpacing: 1 },
  headerSub: { fontSize: 12, color: '#28A745', fontWeight: '600' },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E1E1E', borderRadius: 10, borderWidth: 1, borderColor: '#333333', paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, color: '#FFFFFF', paddingVertical: 11, fontSize: 14 },
  clearSearchBtn: { padding: 6 },
  clearSearchText: { color: '#F4C430', fontWeight: 'bold', fontSize: 15 },
  catWrapper: { marginBottom: 12 },
  catBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#1E1E1E', marginRight: 8, borderWidth: 1, borderColor: '#333' },
  catBtnActive: { backgroundColor: '#28A745', borderColor: '#28A745' },
  catText: { color: '#CCCCCC', fontWeight: '600', fontSize: 13 },
  catTextActive: { color: '#FFFFFF', fontWeight: 'bold' },
  emptySearchText: { color: '#888888', textAlign: 'center', marginTop: 30, fontSize: 14 },
  card: { backgroundColor: '#1E1E1E', padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#2A2A2A' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemCat: { fontSize: 10, color: '#28A745', fontWeight: 'bold', letterSpacing: 0.8, marginBottom: 2 },
  itemName: { fontSize: 15, fontWeight: 'bold', color: '#FFFFFF' },
  itemPrice: { fontSize: 14, fontWeight: 'bold', color: '#F4C430', marginTop: 4 },
  qtyBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#121212', borderRadius: 8, borderWidth: 1, borderColor: '#333' },
  qtyBtn: { paddingVertical: 6, paddingHorizontal: 12 },
  qtyBtnText: { color: '#F4C430', fontSize: 16, fontWeight: 'bold' },
  qtyValue: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14, paddingHorizontal: 6 },
  qtyBtnAdd: { backgroundColor: '#F4C430', paddingVertical: 6, paddingHorizontal: 12, borderTopRightRadius: 7, borderBottomRightRadius: 7 },
  qtyBtnAddText: { color: '#121212', fontSize: 16, fontWeight: 'bold' },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#2A2A2A' },
  optChip: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6, backgroundColor: '#121212', borderWidth: 1, borderColor: '#333' },
  optChipActive: { borderColor: '#F4C430', backgroundColor: '#2A2410' },
  optText: { color: '#AAAAAA', fontSize: 11, fontWeight: '600' },
  optTextActive: { color: '#F4C430', fontWeight: 'bold' },
  cartBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#28A745', padding: 15, borderRadius: 12, marginTop: 5 },
  cartInfo: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  clearText: { color: '#E0E0E0', fontSize: 12, textDecorationLine: 'underline', marginTop: 2 },
  orderBtn: { backgroundColor: '#121212', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8 },
  orderText: { color: '#F4C430', fontWeight: 'bold', fontSize: 13 },
});