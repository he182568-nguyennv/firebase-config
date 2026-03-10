// src/components/UIComponents.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  bg: '#0D0F14',
  surface: '#161B27',
  surface2: '#1E2535',
  border: '#2A3347',
  accent: '#4F8EF7',
  accent2: '#7C5CFC',
  success: '#22D3A5',
  danger: '#F05B5B',
  warn: '#F5A623',
  text: '#E8ECF4',
  muted: '#6B7694',
  white: '#FFFFFF',
};

// ── INPUT FIELD ──
export const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  icon,
  editable = true,
  error,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);
  const isPassword = secureTextEntry;

  return (
    <View style={styles.fieldContainer}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputWrapperFocused,
          error && styles.inputWrapperError,
          !editable && styles.inputWrapperDisabled,
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={18}
            color={focused ? COLORS.accent : COLORS.muted}
            style={styles.inputIcon}
          />
        )}
        <TextInput
          style={[styles.input, !editable && styles.inputDisabled]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.muted}
          secureTextEntry={isPassword && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeBtn}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={COLORS.muted}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

// ── PRIMARY BUTTON ──
export const PrimaryButton = ({ title, onPress, loading, disabled, style, variant = 'primary' }) => {
  const isDisabled = loading || disabled;
  return (
    <TouchableOpacity
      style={[
        styles.btn,
        variant === 'secondary' && styles.btnSecondary,
        variant === 'danger' && styles.btnDanger,
        variant === 'ghost' && styles.btnGhost,
        isDisabled && styles.btnDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? COLORS.accent : COLORS.white} size="small" />
      ) : (
        <Text
          style={[
            styles.btnText,
            variant === 'ghost' && styles.btnGhostText,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

// ── CARD ──
export const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

// ── SECTION HEADER ──
export const SectionHeader = ({ title, subtitle }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
  </View>
);

// ── DIVIDER ──
export const Divider = ({ label }) => (
  <View style={styles.dividerRow}>
    <View style={styles.dividerLine} />
    {label && <Text style={styles.dividerLabel}>{label}</Text>}
    {label && <View style={styles.dividerLine} />}
  </View>
);

// ── ALERT BOX ──
export const AlertBox = ({ message, type = 'error', onDismiss }) => {
  if (!message) return null;
  const colors = {
    error: { bg: 'rgba(240,91,91,0.12)', border: '#F05B5B', icon: 'alert-circle-outline' },
    success: { bg: 'rgba(34,211,165,0.12)', border: '#22D3A5', icon: 'checkmark-circle-outline' },
    info: { bg: 'rgba(79,142,247,0.12)', border: '#4F8EF7', icon: 'information-circle-outline' },
  };
  const c = colors[type];
  return (
    <View style={[styles.alertBox, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Ionicons name={c.icon} size={18} color={c.border} style={{ marginRight: 8 }} />
      <Text style={[styles.alertText, { color: c.border }]} numberOfLines={3}>{message}</Text>
      {onDismiss && (
        <TouchableOpacity onPress={onDismiss} style={{ marginLeft: 'auto' }}>
          <Ionicons name="close" size={16} color={c.border} />
        </TouchableOpacity>
      )}
    </View>
  );
};

// ── BADGE ──
export const Badge = ({ label, color = COLORS.accent }) => (
  <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color + '55' }]}>
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

export { COLORS };

const styles = StyleSheet.create({
  fieldContainer: { marginBottom: 16 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.muted,
    marginBottom: 6,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface2,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 52,
  },
  inputWrapperFocused: { borderColor: COLORS.accent },
  inputWrapperError: { borderColor: COLORS.danger },
  inputWrapperDisabled: { opacity: 0.5 },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontFamily: 'System',
  },
  inputDisabled: { color: COLORS.muted },
  eyeBtn: { padding: 4 },
  errorText: { color: COLORS.danger, fontSize: 12, marginTop: 4, marginLeft: 4 },

  btn: {
    height: 52,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    marginTop: 4,
  },
  btnSecondary: { backgroundColor: COLORS.surface2, borderWidth: 1.5, borderColor: COLORS.border },
  btnDanger: { backgroundColor: COLORS.danger },
  btnGhost: { backgroundColor: 'transparent' },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: COLORS.white, fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
  btnGhostText: { color: COLORS.accent },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },

  sectionHeader: { marginBottom: 20 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  sectionSubtitle: { fontSize: 13, color: COLORS.muted, marginTop: 4 },

  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerLabel: { color: COLORS.muted, fontSize: 13, marginHorizontal: 12 },

  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  alertText: { fontSize: 13, fontWeight: '500', flex: 1, lineHeight: 18 },

  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
});
