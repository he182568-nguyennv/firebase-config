// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendEmailVerification,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Lắng nghe trạng thái đăng nhập
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        await fetchUserProfile(firebaseUser.uid);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Lấy thông tin profile từ Firestore
  const fetchUserProfile = async (uid) => {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setUserProfile(docSnap.data());
      }
    } catch (err) {
      console.error('Lỗi lấy profile:', err);
    }
  };

  // ── ĐĂNG KÝ ──
  const register = async (email, password, displayName) => {
    setError(null);
    try {
      const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);
      // Tạo document trong Firestore
      await setDoc(doc(db, 'users', newUser.uid), {
        uid: newUser.uid,
        email,
        displayName: displayName || '',
        phone: '',
        address: '',
        fcmToken: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await sendEmailVerification(newUser);
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err.code);
      setError(message);
      return { success: false, error: message };
    }
  };

  // ── ĐĂNG NHẬP ──
  const login = async (email, password) => {
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err.code);
      setError(message);
      return { success: false, error: message };
    }
  };

  // ── ĐĂNG XUẤT ──
  const logout = async () => {
    try {
      await signOut(auth);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // ── CẬP NHẬT PROFILE (phone, address, displayName) ──
  const updateProfile = async (data) => {
    setError(null);
    try {
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
      await fetchUserProfile(user.uid);
      return { success: true };
    } catch (err) {
      const message = err.message;
      setError(message);
      return { success: false, error: message };
    }
  };

  // ── CẬP NHẬT EMAIL ──
  const changeEmail = async (currentPassword, newEmail) => {
    setError(null);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updateEmail(user, newEmail);
      await updateDoc(doc(db, 'users', user.uid), {
        email: newEmail,
        updatedAt: serverTimestamp(),
      });
      await fetchUserProfile(user.uid);
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err.code);
      setError(message);
      return { success: false, error: message };
    }
  };

  // ── ĐỔI MẬT KHẨU ──
  const changePassword = async (currentPassword, newPassword) => {
    setError(null);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err.code);
      setError(message);
      return { success: false, error: message };
    }
  };

  // ── LƯU FCM TOKEN ──
  const saveFcmToken = async (token) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        fcmToken: token,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Lỗi lưu FCM token:', err);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        error,
        clearError,
        register,
        login,
        logout,
        updateProfile,
        changeEmail,
        changePassword,
        saveFcmToken,
        fetchUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Map Firebase error codes → thông báo tiếng Việt
const getErrorMessage = (code) => {
  const messages = {
    'auth/email-already-in-use': 'Email này đã được sử dụng.',
    'auth/invalid-email': 'Email không hợp lệ.',
    'auth/user-not-found': 'Không tìm thấy tài khoản.',
    'auth/wrong-password': 'Mật khẩu không đúng.',
    'auth/weak-password': 'Mật khẩu phải có ít nhất 6 ký tự.',
    'auth/too-many-requests': 'Quá nhiều lần thử. Vui lòng thử lại sau.',
    'auth/network-request-failed': 'Lỗi kết nối mạng.',
    'auth/requires-recent-login': 'Vui lòng đăng nhập lại để thực hiện thao tác này.',
  };
  return messages[code] || 'Đã có lỗi xảy ra. Vui lòng thử lại.';
};
