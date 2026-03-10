// App.js — Entry point
import React, { useEffect, useRef } from 'react';
import { Platform, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import {
  registerForPushNotificationsAsync,
  setupAndroidChannel,
} from './src/utils/fcm';

// ── FCM Initializer (trong AuthProvider để có access đến saveFcmToken) ──
function FCMInitializer() {
  const { user, saveFcmToken } = useAuth();
  const notifListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    if (!user) return; // Chỉ đăng ký FCM khi đã đăng nhập

    const initFCM = async () => {
      // 1. Tạo Android notification channels
      await setupAndroidChannel();

      // 2. Xin quyền & lấy push token
      const token = await registerForPushNotificationsAsync();
      if (token) {
        // 3. Lưu token vào Firestore để server có thể gửi notification
        await saveFcmToken(token);
      }
    };

    initFCM();

    // Lắng nghe notification background → foreground (app đang mở)
    notifListener.current = Notifications.addNotificationReceivedListener((notification) => {
      console.log('📬 Notification nhận được (foreground):', notification.request.content);
    });

    // Lắng nghe khi user tap vào notification (background/quit state)
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const { data } = response.notification.request.content;
      console.log('👆 User tap vào notification, data:', data);
      // TODO: Điều hướng dựa theo data.screen nếu cần
    });

    return () => {
      notifListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [user]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <FCMInitializer />
      <StatusBar style="light" backgroundColor="#0D0F14" />
      <AppNavigator />
    </AuthProvider>
  );
}
