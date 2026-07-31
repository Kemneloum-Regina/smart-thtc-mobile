import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, radius, spacing } from '../constants/colors';
import PrimaryButton from '../components/PrimaryButton';
import { login } from '../services/api';

export default function LoginScreen({ navigation }) {
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!identifiant || !motDePasse) {
      Alert.alert('Champs manquants', 'Merci de renseigner votre identifiant et mot de passe.');
      return;
    }
    setLoading(true);
    try {
      const result = await login(identifiant, motDePasse);
      await AsyncStorage.setItem('@thtc_token', result.token);
      await AsyncStorage.setItem('@thtc_user', JSON.stringify(result.user));
      navigation.replace('Home', { user: result.user });
    } catch (err) {
      Alert.alert('Échec de connexion', err.message || 'Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.badge}>
        <View style={styles.badgeDot} />
        <Text style={styles.badgeText}>Smart-THTC</Text>
      </View>

      <Text style={styles.title}>Bon retour 👋</Text>
      <Text style={styles.subtitle}>Connectez-vous à votre espace</Text>

      <Text style={styles.label}>IDENTIFIANT</Text>
      <TextInput
        style={styles.input}
        value={identifiant}
        onChangeText={setIdentifiant}
        placeholder="Nom d'utilisateur"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
      />

      <Text style={styles.label}>MOT DE PASSE</Text>
      <TextInput
        style={styles.input}
        value={motDePasse}
        onChangeText={setMotDePasse}
        placeholder="••••••••"
        placeholderTextColor={colors.textMuted}
        secureTextEntry
      />

      <PrimaryButton title="Se connecter →" onPress={handleLogin} loading={loading} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: 'center' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    marginBottom: spacing.lg,
  },
  badgeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent, marginRight: 6 },
  badgeText: { color: colors.white, fontWeight: '600', fontSize: 12 },
  title: { color: colors.white, fontSize: 24, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: 13, marginBottom: spacing.lg },
  label: { color: colors.textMuted, fontSize: 11, letterSpacing: 1, marginBottom: 6, marginTop: spacing.md },
  input: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.white,
    fontSize: 15,
  },
});