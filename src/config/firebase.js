// src/config/firebase.js
// ⚠️  Thay thế các giá trị bên dưới bằng config từ Firebase Console
// Firebase Console → Project Settings → General → Your apps → Web app

import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getMessaging, isSupported } from "firebase/messaging";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyAOoeqazuTnvCkj9bsMbUizentxgkl33Y8",
  authDomain: "bonus-4-c55da.firebaseapp.com",
  projectId: "bonus-4-c55da",
  storageBucket: "bonus-4-c55da.firebasestorage.app",
  messagingSenderId: "573267232186",
  appId: "1:573267232186:web:e33790403d77a5d0fd8983",
  measurementId: "G-4VSRX7Y96M",
};

// Khởi tạo Firebase App (tránh khởi tạo lại nhiều lần)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Firebase Auth với AsyncStorage persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Firestore Database
const db = getFirestore(app);

export { app, auth, db };
