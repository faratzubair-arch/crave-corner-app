import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';

export default function ProfileScreen({ user, apiUrl, onUpdateUser, onLogout }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [address, setAddress] = useState(user.address || '');

  const handleSave = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/users/${user._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, address }),
      });
      const updatedUser = await res.json();
      if (res.ok) {
        onUpdateUser(updatedUser);
        setIsEditing(false);
        Alert.alert('Profile Updated', 'Your contact details and delivery address have been saved.');
      }
    } catch (err) {
      Alert.alert('Update Error', 'Unable to save profile changes.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>CUSTOMER PROFILE</Text>

      <View style={styles.card}>
        <Text style={styles.label}>REGISTERED EMAIL</Text>
        <Text style={styles.readOnly}>{user.email}</Text>

        <Text style={styles.label}>FULL NAME</Text>
        {isEditing ? (
          <TextInput style={styles.input} value={name} onChangeText={setName} />
        ) : (
          <Text style={styles.value}>{user.name}</Text>
        )}

        <Text style={styles.label}>PHONE NUMBER</Text>
        {isEditing ? (
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        ) : (
          <Text style={styles.value}>{user.phone}</Text>
        )}

        <Text style={styles.label}>DELIVERY ADDRESS</Text>
        {isEditing ? (
          <TextInput style={styles.input} value={address} onChangeText={setAddress} multiline />
        ) : (
          <Text style={styles.value}>{user.address || 'No delivery address saved'}</Text>
        )}

        {isEditing ? (
          <View style={styles.row}>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>SAVE CHANGES</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
              <Text style={styles.cancelText}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
            <Text style={styles.editBtnText}>EDIT PROFILE</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Text style={styles.logoutText}>LOGOUT</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#121212' },
  header: { fontSize: 20, fontWeight: 'bold', color: '#F4C430', marginBottom: 15, letterSpacing: 1 },
  card: { backgroundColor: '#1E1E1E', padding: 20, borderRadius: 14, borderWidth: 1, borderColor: '#2A2A2A' },
  label: { fontSize: 11, color: '#888', fontWeight: 'bold', letterSpacing: 1, marginTop: 14 },
  readOnly: { fontSize: 15, color: '#AAAAAA', marginTop: 4 },
  value: { fontSize: 16, fontWeight: '600', color: '#FFFFFF', marginTop: 4 },
  input: { backgroundColor: '#121212', borderWidth: 1, borderColor: '#F4C430', color: '#FFFFFF', borderRadius: 8, padding: 10, marginTop: 6, fontSize: 15 },
  editBtn: { backgroundColor: '#F4C430', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 22 },
  editBtnText: { color: '#121212', fontWeight: 'bold', fontSize: 14 },
  row: { flexDirection: 'row', gap: 10, marginTop: 22 },
  saveBtn: { flex: 1, backgroundColor: '#28A745', padding: 14, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: '#777', padding: 14, borderRadius: 10, alignItems: 'center' },
  cancelText: { color: '#CCCCCC', fontWeight: 'bold', fontSize: 13 },
  logoutBtn: { marginTop: 20, padding: 14, borderRadius: 10, backgroundColor: '#2A1515', borderWidth: 1, borderColor: '#E63946', alignItems: 'center' },
  logoutText: { color: '#E63946', fontWeight: 'bold', fontSize: 14 },
});