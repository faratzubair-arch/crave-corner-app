import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, ScrollView } from 'react-native';

export default function AuthScreen({ apiUrl, onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('customer');

  const handleSubmit = async () => {
    const endpoint = isLogin ? '/api/login' : '/api/signup';
    const body = isLogin
      ? { email, password }
      : { name, email, password, phone, address: role === 'customer' ? address : '', role };

    try {
      const res = await fetch(`${apiUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        return Alert.alert('Authentication Failed', data.error || 'Please check your credentials');
      }
      onLoginSuccess(data);
    } catch (err) {
      Alert.alert('Network Error', 'Unable to connect to the server. Verify your backend connection.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={require('../assets/logo.png')} style={styles.logoImage} resizeMode="contain" />
      <Text style={styles.brandTitle}>CRAVE CORNER</Text>
      <Text style={styles.brandTagline}>CHINESE & FAST FOOD</Text>
      <Text style={styles.subtitle}>
        {isLogin ? 'Sign in to continue' : 'Create a new account'}
      </Text>

      {!isLogin && (
        <>
          <Text style={styles.roleLabel}>SELECT ACCOUNT ROLE</Text>
          <View style={styles.roleRow}>
            {['customer', 'manager', 'rider'].map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setRole(r)}
                style={[styles.roleBtn, role === r && styles.roleBtnActive]}
              >
                <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                  {r.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor="#888"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number (e.g. 0300-1234567)"
            placeholderTextColor="#888"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          {role === 'customer' && (
            <TextInput
              style={styles.input}
              placeholder="Delivery Address"
              placeholderTextColor="#888"
              value={address}
              onChangeText={setAddress}
            />
          )}
        </>
      )}

      <TextInput
        style={styles.input}
        placeholder="Email Address"
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.primaryBtn} onPress={handleSubmit}>
        <Text style={styles.primaryBtnText}>{isLogin ? 'LOGIN' : 'SIGN UP'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
        <Text style={styles.switchText}>
          {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Login'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.helpline}>Order Helpline: +92 339 9331331</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 25, backgroundColor: '#121212' },
  logoImage: { width: 120, height: 120, alignSelf: 'center', marginBottom: 8 },
  brandTitle: { fontSize: 28, fontWeight: 'bold', color: '#F4C430', textAlign: 'center', letterSpacing: 1.5 },
  brandTagline: { fontSize: 12, fontWeight: 'bold', color: '#28A745', textAlign: 'center', letterSpacing: 2, marginBottom: 15 },
  subtitle: { fontSize: 14, color: '#BBBBBB', textAlign: 'center', marginBottom: 20 },
  input: { backgroundColor: '#1E1E1E', borderWidth: 1, borderColor: '#333', color: '#FFFFFF', borderRadius: 10, padding: 14, marginBottom: 12, fontSize: 15 },
  roleLabel: { fontSize: 11, color: '#888', fontWeight: 'bold', letterSpacing: 1, marginBottom: 6 },
  roleRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  roleBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#333', backgroundColor: '#1E1E1E', alignItems: 'center' },
  roleBtnActive: { backgroundColor: '#F4C430', borderColor: '#F4C430' },
  roleText: { color: '#AAAAAA', fontWeight: 'bold', fontSize: 11 },
  roleTextActive: { color: '#121212' },
  primaryBtn: { backgroundColor: '#F4C430', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  primaryBtnText: { color: '#121212', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  switchText: { color: '#28A745', textAlign: 'center', marginTop: 18, fontWeight: '600', fontSize: 14 },
  helpline: { color: '#777', textAlign: 'center', marginTop: 22, fontSize: 12 },
});