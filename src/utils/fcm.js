// src/utils/fcm.js
// Cài đặt Firebase Cloud Messaging (FCM) với expo-notifications

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform, Alert } from 'react-native';

// Cấu hình cách hiển thị notification khi app đang mở (foreground)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Yêu cầu quyền & lấy Expo Push Token (hoạt động với FCM trên Android/iOS)
 * Token này dùng để gửi notification qua Expo Push Service → FCM → thiết bị
 */
export const registerForPushNotificationsAsync = async () => {
  // Chỉ hoạt động trên thiết bị thật
  if (!Device.isDevice) {
    Alert.alert(
      'Thông báo',
      'Push notification chỉ hoạt động trên thiết bị thật, không phải simulator.'
    );
    return null;
  }

  // Kiểm tra quyền hiện tại
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Xin quyền nếu chưa được cấp
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert(
      'Không có quyền',
      'Bạn cần cấp quyền thông báo để nhận push notification.\nVào Cài đặt → Ứng dụng để bật lại.'
    );
    return null;
  }

  // Lấy Expo Push Token (wraps FCM token)
  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenData.data;
    console.log('📱 Expo Push Token:', token);
    return token;
  } catch (error) {
    console.error('Lỗi lấy push token:', error);
    return null;
  }
};

/**
 * Lấy FCM token gốc (native device token)
 * Dùng khi muốn gửi notification trực tiếp qua Firebase Console
 */
export const getNativeDeviceToken = async () => {
  try {
    const tokenData = await Notifications.getDevicePushTokenAsync();
    console.log('🔑 Native FCM Token:', tokenData.data);
    return tokenData.data;
  } catch (error) {
    console.error('Lỗi lấy native token:', error);
    return null;
  }
};

/**
 * Cài đặt Android notification channel (bắt buộc cho Android 8+)
 */
export const setupAndroidChannel = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Thông báo chung',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#4F8EF7',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('alerts', {
      name: 'Cảnh báo quan trọng',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 500, 250, 500],
      lightColor: '#F05B5B',
      sound: 'default',
    });
  }
};

/**
 * Gửi local notification (test không cần server)
 */
export const sendLocalNotification = async (title, body, data = {}) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: 'default',
    },
    trigger: null, // Gửi ngay lập tức
  });
};

/**
 * Hủy tất cả notification đang scheduled
 */
export const clearAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
};
