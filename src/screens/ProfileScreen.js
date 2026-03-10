// src/screens/ProfileScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import {
  InputField,
  PrimaryButton,
  AlertBox,
  Card,
  COLORS,
} from '../components/UIComponents';

// ── TAB BAR ──
const tabs = [
  { id: 'info', label: 'Thông tin', icon: 'person-outline' },
  { id: 'email', label: 'Email', icon: 'mail-outline' },
  { id: 'password', label: 'Mật khẩu', icon: 'lock-closed-outline' },
];

export default function ProfileScreen({ navigation }) {
  const { user, userProfile, updateProfile, changeEmail, changePassword, clearError, error } = useAuth();
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  // ── Tab: Thông tin cơ bản ──
  const [infoForm, setInfoForm] = useState({
    displayName: '',
    phone: '',
    address: '',
  });

  // ── Tab: Đổi Email ──
  const [emailForm, setEmailForm] = useState({
    currentPassword: '',
    newEmail: '',
  });

  // ── Tab: Đổi mật khẩu ──
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (userProfile) {
      setInfoForm({
        displayName: userProfile.displayName || '',
        phone: userProfile.phone || '',
        address: userProfile.address || '',
      });
    }
    if (user) {
      setEmailForm((prev) => ({ ...prev, newEmail: user.email || '' }));
    }
  }, [userProfile, user]);

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  // ── UPDATE THÔNG TIN ──
  const handleUpdateInfo = async () => {
    setLoading(true);
    clearError();
    const result = await updateProfile(infoForm);
    setLoading(false);
    if (result.success) showSuccess('Cập nhật thông tin thành công!');
  };

  // ── ĐỔI EMAIL ──
  const handleChangeEmail = async () => {
    if (!emailForm.currentPassword || !emailForm.newEmail) {
      return;
    }
    setLoading(true);
    clearError();
    const result = await changeEmail(emailForm.currentPassword, emailForm.newEmail.trim());
    setLoading(false);
    if (result.success) {
      showSuccess('Đổi email thành công! Vui lòng xác thực email mới.');
      setEmailForm((prev) => ({ ...prev, currentPassword: '' }));
    }
  };

  // ── ĐỔI MẬT KHẨU ──
  const handleChangePassword = async () => {
    if (!passForm.currentPassword || !passForm.newPassword) return;
    if (passForm.newPassword !== passForm.confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp.');
      return;
    }
    if (passForm.newPassword.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    setLoading(true);
    clearError();
    const result = await changePassword(passForm.currentPassword, passForm.newPassword);
    setLoading(false);
    if (result.success) {
      showSuccess('Đổi mật khẩu thành công!');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
  };

  const displayName = userProfile?.displayName || user?.email || 'Người dùng';
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Tài khoản của tôi</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.displayName}>{displayName}</Text>
          <Text style={styles.emailText}>{user?.email}</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
              onPress={() => { setActiveTab(tab.id); clearError(); setSuccess(''); }}
            >
              <Ionicons
                name={tab.icon}
                size={15}
                color={activeTab === tab.id ? COLORS.accent : COLORS.muted}
              />
              <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AlertBox message={success} type="success" onDismiss={() => setSuccess('')} />
          <AlertBox message={error} type="error" onDismiss={clearError} />

          {/* ── TAB: THÔNG TIN ── */}
          {activeTab === 'info' && (
            <Card>
              <Text style={styles.cardHeading}>Thông tin cá nhân</Text>
              <Text style={styles.cardDesc}>Cập nhật tên, số điện thoại và địa chỉ</Text>

              <InputField
                label="Họ và tên"
                value={infoForm.displayName}
                onChangeText={(v) => setInfoForm((p) => ({ ...p, displayName: v }))}
                placeholder="Nguyễn Văn A"
                icon="person-outline"
                autoCapitalize="words"
              />
              <InputField
                label="Số điện thoại"
                value={infoForm.phone}
                onChangeText={(v) => setInfoForm((p) => ({ ...p, phone: v }))}
                placeholder="0912 345 678"
                keyboardType="phone-pad"
                icon="call-outline"
              />
              <InputField
                label="Địa chỉ"
                value={infoForm.address}
                onChangeText={(v) => setInfoForm((p) => ({ ...p, address: v }))}
                placeholder="123 Đường ABC, Quận 1, TP.HCM"
                icon="location-outline"
                autoCapitalize="sentences"
              />
              <PrimaryButton
                title="Lưu thay đổi"
                onPress={handleUpdateInfo}
                loading={loading}
              />
            </Card>
          )}

          {/* ── TAB: EMAIL ── */}
          {activeTab === 'email' && (
            <Card>
              <Text style={styles.cardHeading}>Đổi địa chỉ Email</Text>
              <Text style={styles.cardDesc}>
                Nhập mật khẩu hiện tại để xác thực rồi đổi email mới
              </Text>

              <View style={styles.infoRow}>
                <Ionicons name="information-circle-outline" size={14} color={COLORS.warn} />
                <Text style={styles.infoText}>Email hiện tại: {user?.email}</Text>
              </View>

              <InputField
                label="Mật khẩu hiện tại"
                value={emailForm.currentPassword}
                onChangeText={(v) => setEmailForm((p) => ({ ...p, currentPassword: v }))}
                placeholder="Nhập mật khẩu để xác thực"
                secureTextEntry
                icon="lock-closed-outline"
              />
              <InputField
                label="Email mới"
                value={emailForm.newEmail}
                onChangeText={(v) => setEmailForm((p) => ({ ...p, newEmail: v }))}
                placeholder="newemail@example.com"
                keyboardType="email-address"
                icon="mail-outline"
              />
              <PrimaryButton
                title="Cập nhật Email"
                onPress={handleChangeEmail}
                loading={loading}
              />
            </Card>
          )}

          {/* ── TAB: MẬT KHẨU ── */}
          {activeTab === 'password' && (
            <Card>
              <Text style={styles.cardHeading}>Đổi mật khẩu</Text>
              <Text style={styles.cardDesc}>Mật khẩu mới phải có ít nhất 6 ký tự</Text>

              <InputField
                label="Mật khẩu hiện tại"
                value={passForm.currentPassword}
                onChangeText={(v) => setPassForm((p) => ({ ...p, currentPassword: v }))}
                placeholder="Mật khẩu hiện tại"
                secureTextEntry
                icon="lock-closed-outline"
              />
              <InputField
                label="Mật khẩu mới"
                value={passForm.newPassword}
                onChangeText={(v) => setPassForm((p) => ({ ...p, newPassword: v }))}
                placeholder="Tối thiểu 6 ký tự"
                secureTextEntry
                icon="key-outline"
              />
              <InputField
                label="Xác nhận mật khẩu mới"
                value={passForm.confirmPassword}
                onChangeText={(v) => setPassForm((p) => ({ ...p, confirmPassword: v }))}
                placeholder="Nhập lại mật khẩu mới"
                secureTextEntry
                icon="shield-checkmark-outline"
              />
              <PrimaryButton
                title="Đổi mật khẩu"
                onPress={handleChangePassword}
                loading={loading}
              />
            </Card>
          )}

          {/* Thông tin tài khoản (readonly) */}
          <Card>
            <Text style={styles.cardHeading}>Thông tin tài khoản</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>UID</Text>
              <Text style={styles.metaValue} numberOfLines={1}>{user?.uid}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>Xác thực email</Text>
              <Text style={[styles.metaValue, { color: user?.emailVerified ? COLORS.success : COLORS.warn }]}>
                {user?.emailVerified ? 'Đã xác thực' : 'Chưa xác thực'}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>Ngày tạo</Text>
              <Text style={styles.metaValue}>
                {user?.metadata?.creationTime
                  ? new Date(user.metadata.creationTime).toLocaleDateString('vi-VN')
                  : '—'}
              </Text>
            </View>
            <View style={[styles.metaRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.metaKey}>FCM Token</Text>
              <Text style={[styles.metaValue, { color: userProfile?.fcmToken ? COLORS.success : COLORS.muted }]}>
                {userProfile?.fcmToken ? '✓ Đã đăng ký' : '✗ Chưa đăng ký'}
              </Text>
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  pageTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },

  avatarSection: { alignItems: 'center', paddingVertical: 20 },
  avatar: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: COLORS.accent + '22',
    borderWidth: 2, borderColor: COLORS.accent + '55',
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  avatarText: { fontSize: 24, fontWeight: '800', color: COLORS.accent },
  displayName: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emailText: { fontSize: 13, color: COLORS.muted, marginTop: 3 },

  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, paddingVertical: 9, borderRadius: 9,
  },
  tabActive: { backgroundColor: COLORS.surface2 },
  tabLabel: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  tabLabelActive: { color: COLORS.accent },

  scroll: { paddingHorizontal: 20, paddingBottom: 40 },

  cardHeading: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  cardDesc: { fontSize: 13, color: COLORS.muted, marginBottom: 18, lineHeight: 18 },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  infoText: { fontSize: 13, color: COLORS.warn },

  metaRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  metaKey: { fontSize: 13, color: COLORS.muted, flex: 1 },
  metaValue: { fontSize: 13, color: COLORS.text, fontWeight: '500', flex: 1, textAlign: 'right' },
});
