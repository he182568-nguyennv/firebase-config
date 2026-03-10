// src/screens/HomeScreen.js
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../context/AuthContext';
import { sendLocalNotification, clearAllNotifications } from '../utils/fcm';
import { AlertBox, Badge, COLORS, Card } from '../components/UIComponents';

export default function HomeScreen({ navigation }) {
  const { user, userProfile, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [fcmToken, setFcmToken] = useState('');
  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    // Lấy FCM token đã lưu
    if (userProfile?.fcmToken) {
      setFcmToken(userProfile.fcmToken);
    }

    // Lắng nghe notification khi app đang mở (foreground)
    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      const { title, body } = notification.request.content;
      setNotifications((prev) => [
        { id: Date.now().toString(), title, body, time: new Date().toLocaleTimeString('vi-VN') },
        ...prev.slice(0, 9), // Giữ tối đa 10
      ]);
    });

    // Lắng nghe khi user nhấn vào notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      console.log('📨 Notification tapped:', data);
      // Điều hướng dựa vào data nếu cần
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [userProfile]);

  const handleTestNotification = async () => {
    await sendLocalNotification(
      '🔔 Thông báo thử nghiệm',
      `Xin chào ${userProfile?.displayName || user?.email}! FCM đang hoạt động.`,
      { screen: 'Home', type: 'test' }
    );
  };

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất không?', [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: logout },
    ]);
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
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>Xin chào 👋</Text>
            <Text style={styles.username} numberOfLines={1}>{displayName}</Text>
          </View>
          <View style={styles.topActions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Profile')}
            >
              <Ionicons name="person-outline" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.iconBtn, { marginLeft: 8 }]} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* User Card */}
        <Card style={styles.userCard}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardName}>{displayName}</Text>
              <Text style={styles.cardEmail}>{user?.email}</Text>
              <View style={styles.badgeRow}>
                {user?.emailVerified ? (
                  <Badge label="✓ Email xác thực" color={COLORS.success} />
                ) : (
                  <Badge label="⚠ Chưa xác thực" color={COLORS.warn} />
                )}
              </View>
            </View>
          </View>

          {userProfile?.phone ? (
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={14} color={COLORS.muted} />
              <Text style={styles.infoText}>{userProfile.phone}</Text>
            </View>
          ) : null}

          {userProfile?.address ? (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={14} color={COLORS.muted} />
              <Text style={styles.infoText}>{userProfile.address}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="create-outline" size={14} color={COLORS.accent} />
            <Text style={styles.editBtnText}>Chỉnh sửa thông tin</Text>
          </TouchableOpacity>
        </Card>

        {/* FCM Card */}
        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="notifications" size={20} color={COLORS.accent} />
            <Text style={styles.cardTitle}>Push Notification (FCM)</Text>
            <Badge label="ACTIVE" color={COLORS.success} />
          </View>

          {fcmToken ? (
            <View style={styles.tokenBox}>
              <Text style={styles.tokenLabel}>Expo Push Token</Text>
              <Text style={styles.tokenValue} numberOfLines={2}>{fcmToken}</Text>
            </View>
          ) : (
            <AlertBox
              message="FCM token chưa được đăng ký. Hãy cấp quyền thông báo."
              type="info"
            />
          )}

          <TouchableOpacity style={styles.testBtn} onPress={handleTestNotification}>
            <Ionicons name="paper-plane-outline" size={16} color={COLORS.white} />
            <Text style={styles.testBtnText}>Gửi notification thử nghiệm</Text>
          </TouchableOpacity>
        </Card>

        {/* Notification Log */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Nhật ký thông báo</Text>
          {notifications.length > 0 && (
            <TouchableOpacity onPress={() => setNotifications([])}>
              <Text style={styles.clearText}>Xóa tất cả</Text>
            </TouchableOpacity>
          )}
        </View>

        {notifications.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="notifications-off-outline" size={36} color={COLORS.muted} />
            <Text style={styles.emptyText}>Chưa có thông báo nào{'\n'}Nhấn nút thử nghiệm để kiểm tra</Text>
          </View>
        ) : (
          notifications.map((n) => (
            <View key={n.id} style={styles.notifItem}>
              <View style={styles.notifDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.notifTitle}>{n.title}</Text>
                <Text style={styles.notifBody}>{n.body}</Text>
              </View>
              <Text style={styles.notifTime}>{n.time}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 20, paddingBottom: 40 },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 13, color: COLORS.muted, fontWeight: '500' },
  username: { fontSize: 20, fontWeight: '800', color: COLORS.text, maxWidth: 200 },
  topActions: { flexDirection: 'row' },
  iconBtn: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },

  userCard: { borderColor: COLORS.accent + '40' },
  avatarRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 12 },
  avatar: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: COLORS.accent + '22',
    borderWidth: 1.5, borderColor: COLORS.accent + '55',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: COLORS.accent },
  cardName: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  cardEmail: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  badgeRow: { marginTop: 6 },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  infoText: { fontSize: 13, color: COLORS.muted },

  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 12, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  editBtnText: { fontSize: 13, color: COLORS.accent, fontWeight: '600' },

  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, flex: 1 },

  tokenBox: {
    backgroundColor: COLORS.bg,
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tokenLabel: { fontSize: 11, color: COLORS.muted, fontWeight: '600', marginBottom: 4 },
  tokenValue: { fontSize: 11, color: COLORS.success, fontFamily: 'monospace' },

  testBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.accent2, borderRadius: 10, height: 44,
  },
  testBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },

  sectionHead: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  clearText: { fontSize: 13, color: COLORS.danger },

  emptyBox: { alignItems: 'center', paddingVertical: 32, gap: 10 },
  emptyText: { textAlign: 'center', color: COLORS.muted, fontSize: 13, lineHeight: 20 },

  notifItem: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  notifDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: COLORS.accent, marginTop: 4,
  },
  notifTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  notifBody: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  notifTime: { fontSize: 11, color: COLORS.muted },
});
