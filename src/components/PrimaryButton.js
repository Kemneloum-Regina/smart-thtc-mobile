import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, radius, spacing } from '../constants/colors';

export default function PrimaryButton({ title, onPress, loading, variant = 'accent', disabled }) {
  const isAccent = variant === 'accent';
  return (
    <TouchableOpacity
      style={[
        styles.button,
        isAccent ? styles.accentBg : styles.cardBg,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={isAccent ? colors.background : colors.accent} />
      ) : (
        <Text style={[styles.text, isAccent ? styles.textDark : styles.textAccent]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xs,
  },
  accentBg: { backgroundColor: colors.accent },
  cardBg: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  disabled: { opacity: 0.5 },
  text: { fontSize: 16, fontWeight: '700' },
  textDark: { color: '#0B1220' },
  textAccent: { color: colors.accent },
});
