import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { colors, spacing } from '../constants/colors';

export default function SplashScreen({ navigation }) {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const listenerId = progressAnim.addListener(({ value }) => {
      setPercent(Math.round(value * 100));
    });

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 1800,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start(() => {
      navigation.replace('Login');
    });

    return () => progressAnim.removeListener(listenerId);
  }, []);

  const widthInterpolated = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.logoCircle}>
        <Text style={styles.logoText}>THTC</Text>
      </View>
      <Text style={styles.title}>Smart-THTC</Text>
      <Text style={styles.subtitle}>GESTION INTELLIGENTE</Text>

      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: widthInterpolated }]} />
      </View>
      <Text style={styles.progressLabel}>Chargement... {percent}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  logoCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    shadowColor: colors.accent,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  logoText: { color: colors.accent, fontSize: 28, fontWeight: '800', letterSpacing: 1 },
  title: { color: colors.white, fontSize: 24, fontWeight: '700', marginTop: spacing.sm },
  subtitle: { color: colors.textMuted, fontSize: 12, letterSpacing: 2, marginTop: 4, marginBottom: spacing.xl },
  progressTrack: {
    width: '80%',
    height: 4,
    backgroundColor: colors.cardAlt,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: spacing.xl,
  },
  progressFill: { height: '100%', backgroundColor: colors.accent },
  progressLabel: { color: colors.textMuted, fontSize: 12, marginTop: spacing.sm },
});
