// src/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import {
  InputField,
  PrimaryButton,
  AlertBox,
  Divider,
  COLORS,
} from '../components/UIComponents';

export default function LoginScreen({ navigation }) {
  const { login, clearError, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      return;
    }
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (result.success) {
      // Navigation handled by App.js (onAuthStateChanged)
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo / Header */}
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Ionicons name="flame" size={36} color={COLORS.accent} />
            </View>
            <Text style={styles.appName}>Firebase App</Text>
            <Text style={styles.tagline}>Đăng nhập để tiếp tục</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <AlertBox message={error} type="error" onDismiss={clearError} />

            <InputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="your@email.com"
              keyboardType="email-address"
              icon="mail-outline"
            />

            <InputField
              label="Mật khẩu"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
              icon="lock-closed-outline"
            />

            <PrimaryButton
              title="Đăng nhập"
              onPress={handleLogin}
              loading={loading}
              style={{ marginTop: 8 }}
            />

            <Divider label="hoặc" />

            <PrimaryButton
              title="Tạo tài khoản mới"
              onPress={() => {
                clearError();
                navigation.navigate('Register');
              }}
              variant="secondary"
            />
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            Bằng việc đăng nhập, bạn đồng ý với{'\n'}
            <Text style={{ color: COLORS.accent }}>Điều khoản dịch vụ</Text> và{' '}
            <Text style={{ color: COLORS.accent }}>Chính sách bảo mật</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 32 },

  header: { alignItems: 'center', paddingTop: 48, paddingBottom: 40 },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  tagline: { fontSize: 15, color: COLORS.muted, marginTop: 6 },

  form: { gap: 0 },

  footer: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 32,
  },
});
