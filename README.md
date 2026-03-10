# 🔥 Firebase Expo App

Ứng dụng React Native + Expo tích hợp Firebase Authentication, Firestore và FCM Push Notifications.

---

## 📁 Cấu trúc dự án

```
firebase-expo-app/
├── App.js                        # Entry point, khởi tạo FCM
├── app.json                      # Expo config (plugins, bundle ID, ...)
├── package.json
├── babel.config.js
├── firestore.rules               # Firestore security rules
│
├── src/
│   ├── config/
│   │   └── firebase.js           # ⚠️ Điền Firebase config vào đây
│   │
│   ├── context/
│   │   └── AuthContext.js        # Global auth state + Firebase operations
│   │
│   ├── navigation/
│   │   └── AppNavigator.js       # React Navigation (Auth stack / App stack)
│   │
│   ├── screens/
│   │   ├── LoginScreen.js        # Đăng nhập
│   │   ├── RegisterScreen.js     # Đăng ký (email, phone, address, password)
│   │   ├── HomeScreen.js         # Dashboard + FCM log
│   │   └── ProfileScreen.js      # Cập nhật thông tin, email, mật khẩu
│   │
│   ├── components/
│   │   └── UIComponents.js       # InputField, Button, Card, AlertBox, ...
│   │
│   └── utils/
│       └── fcm.js                # FCM helper (token, channels, local notif)
```

---

## 🚀 Hướng dẫn cài đặt

### Bước 1 — Cài dependencies

```bash
npm install
# hoặc
yarn install
```

### Bước 2 — Tạo Firebase Project

1. Vào [Firebase Console](https://console.firebase.google.com)
2. **Create project** → đặt tên project
3. Bật các services:
   - **Authentication** → Sign-in method → **Email/Password** → Enable
   - **Firestore Database** → Create database → **Production mode**
   - **Cloud Messaging** (FCM) → Tự động bật khi tạo project

### Bước 3 — Lấy Firebase Config

1. Firebase Console → **Project Settings** → **General**
2. Kéo xuống **Your apps** → Add app → **Web** (`</>`)
3. Copy `firebaseConfig` object
4. Dán vào `src/config/firebase.js`

```javascript
// src/config/firebase.js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
};
```

### Bước 4 — Cài đặt FCM cho Mobile (iOS & Android)

#### Android:
1. Firebase Console → Project Settings → **Android** app
2. Nhập `package name` (phải khớp với `app.json` → `android.package`)
3. Download `google-services.json`
4. Đặt vào thư mục gốc: `firebase-expo-app/google-services.json`

#### iOS:
1. Firebase Console → Project Settings → **iOS** app
2. Nhập `bundle ID` (phải khớp với `app.json` → `ios.bundleIdentifier`)
3. Download `GoogleService-Info.plist`
4. Đặt vào thư mục gốc: `firebase-expo-app/GoogleService-Info.plist`

### Bước 5 — Cập nhật app.json

```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourcompany.firebaseapp"
    },
    "android": {
      "package": "com.yourcompany.firebaseapp"
    }
  }
}
```

### Bước 6 — Deploy Firestore Rules

```bash
# Cài Firebase CLI nếu chưa có
npm install -g firebase-tools

firebase login
firebase init firestore
firebase deploy --only firestore:rules
```

### Bước 7 — Chạy ứng dụng

```bash
# Development (Expo Go - KHÔNG hỗ trợ FCM đầy đủ)
npx expo start

# Build dev client (hỗ trợ FCM đầy đủ)
npx expo run:android
npx expo run:ios

# Hoặc dùng EAS Build
npx eas build --profile development --platform android
```

> ⚠️ **Lưu ý quan trọng**: FCM Push Notification chỉ hoạt động đầy đủ với **EAS Build** hoặc `expo run:android/ios`. Expo Go không hỗ trợ native push notifications.

---

## 📱 Tính năng

### ✅ Authentication
| Tính năng | Mô tả |
|-----------|-------|
| Đăng ký | Email, mật khẩu, tên, SĐT, địa chỉ |
| Đăng nhập | Email + password |
| Đăng xuất | Xóa session |
| Persist session | Tự động đăng nhập lại (AsyncStorage) |
| Xác thực email | Gửi email verification khi đăng ký |

### ✅ Quản lý thông tin người dùng
| Tính năng | Mô tả |
|-----------|-------|
| Cập nhật tên | Firestore |
| Cập nhật SĐT | Firestore |
| Cập nhật địa chỉ | Firestore |
| Đổi email | Firebase Auth + Firestore (yêu cầu re-auth) |
| Đổi mật khẩu | Firebase Auth (yêu cầu re-auth) |

### ✅ FCM Push Notifications
| Tính năng | Mô tả |
|-----------|-------|
| Xin quyền | iOS/Android permission request |
| Lấy token | Expo Push Token (wraps FCM) |
| Lưu token | Firestore để server gửi targeted notifications |
| Android channels | `default` và `alerts` |
| Foreground listener | Nhận notification khi app đang mở |
| Background/Quit | Nhận notification khi app tắt |
| Local notification | Test không cần server |
| Notification log | Hiển thị lịch sử notification trong app |

---

## 📡 Gửi Notification từ Server

### Qua Expo Push API (đơn giản nhất)
```bash
curl -X POST https://exp.host/--/api/v2/push/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "ExponentPushToken[xxxxxx]",
    "title": "Tiêu đề",
    "body": "Nội dung thông báo",
    "data": { "screen": "Home" }
  }'
```

### Qua Firebase Admin SDK (Node.js)
```javascript
const admin = require('firebase-admin');

admin.messaging().send({
  token: 'FCM_DEVICE_TOKEN',
  notification: {
    title: 'Tiêu đề',
    body: 'Nội dung thông báo'
  },
  data: { screen: 'Home' }
});
```

---

## 🔐 Firestore Schema

```
users/{uid}
├── uid: string
├── email: string
├── displayName: string
├── phone: string
├── address: string
├── fcmToken: string        ← Expo Push Token
├── createdAt: timestamp
└── updatedAt: timestamp
```

---

## 🛠 Tech Stack

- **React Native** 0.74 + **Expo** ~51
- **Firebase** v10 (Web SDK)
- **expo-notifications** — FCM/APNs push notifications
- **React Navigation** v6 — Navigation
- **AsyncStorage** — Session persistence
