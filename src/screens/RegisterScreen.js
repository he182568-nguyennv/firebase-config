// src/screens/RegisterScreen.js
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
  COLORS,
} from '../components/UIComponents';

export default function RegisterScreen({ navigation }) {
  const { register, clearError, error } = useAuth();
  const [form, setForm] = useState({
    displayName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const set = (key) => (val) => setForm((prev) => ({ ...prev, [key]: val }));

  const validate = () => {
    if (!form.displayName.trim()) return 'Vui lòng nhập họ tên.';
    if (!form.email.trim()) return 'Vui lòng nhập email.';
    if (!form.password) return 'Vui lòng nhập mật khẩu.';
    if (form.password.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự.';
    if (form.password !== form.confirmPassword) return 'Mật khẩu xác nhận không khớp.';
    return null;
  };

  const handleRegister = async () => {
    setLocalError('');
    const err = validate();
    if (err) { setLocalError(err); return; }

    setLoading(true);
    const result = await register(form.email.trim(), form.password, form.displayName.trim());
    setLoading(false);

    if (result.success) {
      // AuthContext sẽ cập nhật userProfile sau khi đăng ký thành công
    }
  };

  const displayError = localError || error;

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
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => { clearError(); navigation.goBack(); }}
              style={styles.backBtn}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.title}>Tạo tài khoản</Text>
            <Text style={styles.subtitle}>Điền thông tin để bắt đầu</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <AlertBox
              message={displayError}
              type="error"
              onDismiss={() => { setLocalError(''); clearError(); }}
            />

            <InputField
              label="Họ và tên"
              value={form.displayName}
              onChangeText={set('displayName')}
              placeholder="Nguyễn Văn A"
              icon="person-outline"
              autoCapitalize="words"
            />

            <InputField
              label="Email"
              value={form.email}
              onChangeText={set('email')}
              placeholder="your@email.com"
              keyboardType="email-address"
              icon="mail-outline"
            />

            <InputField
              label="Số điện thoại"
              value={form.phone}
              onChangeText={set('phone')}
              placeholder="0912 345 678"
              keyboardType="phone-pad"
              icon="call-outline"
            />

            <InputField
              label="Địa chỉ"
              value={form.address}
              onChangeText={set('address')}
              placeholder="123 Đường ABC, Quận 1, TP.HCM"
              icon="location-outline"
              autoCapitalize="sentences"
            />

            <InputField
              label="Mật khẩu"
              value={form.password}
              onChangeText={set('password')}
              placeholder="Tối thiểu 6 ký tự"
              secureTextEntry
              icon="lock-closed-outline"
            />

            <InputField
              label="Xác nhận mật khẩu"
              value={form.confirmPassword}
              onChangeText={set('confirmPassword')}
              placeholder="Nhập lại mật khẩu"
              secureTextEntry
              icon="shield-checkmark-outline"
            />

            <PrimaryButton
              title="Đăng ký"
              onPress={handleRegister}
              loading={loading}
              style={{ marginTop: 8 }}
            />

            <PrimaryButton
              title="Đã có tài khoản? Đăng nhập"
              onPress={() => { clearError(); navigation.goBack(); }}
              variant="ghost"
              style={{ marginTop: 8 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },

  header: { paddingTop: 16, paddingBottom: 32 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: COLORS.muted, marginTop: 6 },

  form: {},
});
