import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, radius, spacing } from '../constants/colors';
import Card from '../components/Card';
import { getRapportDuJour } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MenuButton = ({ icon, title, subtitle, onPress, tone = 'accent' }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.85}
    style={[styles.menuBtn, tone === 'accent' ? styles.menuAccent : styles.menuCard]}
  >
    <Text style={styles.menuIcon}>{icon}</Text>
    <View style={{ flex: 1 }}>
      <Text style={[styles.menuTitle, tone === 'accent' && styles.menuTitleDark]}>{title}</Text>
      <Text style={[styles.menuSubtitle, tone === 'accent' && styles.menuSubtitleDark]}>{subtitle}</Text>
    </View>
  </TouchableOpacity>
);

export default function HomeScreen({ navigation, route }) {
  const user = route?.params?.user || { nom: 'Utilisateur', role: 'vendeur' };
  const isAdmin = user.role === 'admin';
  const [stats, setStats] = useState({ articles_en_stock: '—', ruptures_actives: '—' });

  useEffect(() => {
    getRapportDuJour().then(setStats);
  }, []);

  const seDeconnecter = async () => {
    await AsyncStorage.removeItem('@thtc_token');
    await AsyncStorage.removeItem('@thtc_user');
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <View style={styles.headerRow}>
        <Text style={styles.brand}>Smart-THTC</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>{isAdmin ? 'Admin' : 'En service'}</Text>
          </View>
          <Text style={styles.logoutBtn} onPress={seDeconnecter}>Déconnexion</Text>
        </View>
      </View>

      <Text style={styles.greeting}>Bonjour, {user.nom} 👋</Text>
      <Text style={styles.subGreeting}>Que souhaitez-vous faire aujourd'hui ?</Text>

      <MenuButton
        icon="📷"
        title="Scanner un produit"
        subtitle="Lecture code-barres rapide"
        tone="accent"
        onPress={() => navigation.navigate('Scan')}
      />
      <MenuButton
        icon="📦"
        title="Consulter le stock"
        subtitle="Niveaux, alertes & mouvements"
        onPress={() => navigation.navigate('Stock')}
      />
      <MenuButton
        icon="📊"
        title="Rapport du jour"
        subtitle="Activité et ventes en temps réel"
        onPress={() => navigation.navigate('Report')}
      />
      <MenuButton
        icon="🤖"
        title="Assistant IA"
        subtitle="Posez vos questions au chatbot"
        onPress={() => navigation.navigate('Chatbot')}
      />

      {isAdmin && (
        <>
          <Text style={styles.sectionLabel}>ESPACE ADMIN</Text>
          <MenuButton
            icon="🏢"
            title="Gérer produits"
            subtitle="Ajout, modification, approvisionnements"
            onPress={() => navigation.navigate('GererProduits')}
          />
        </>
      )}

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{stats.articles_en_stock}</Text>
          <Text style={styles.statLabel}>Articles en stock</Text>
        </Card>
        <Card style={[styles.statCard, { marginLeft: spacing.md }]}>
          <Text style={[styles.statValue, { color: colors.danger }]}>{stats.ruptures_actives}</Text>
          <Text style={styles.statLabel}>Ruptures actives</Text>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { color: colors.accent, fontSize: 18, fontWeight: '700' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success, marginRight: 6 },
  statusText: { color: colors.text, fontSize: 11 },
  logoutBtn: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  greeting: { color: colors.white, fontSize: 22, fontWeight: '700', marginTop: spacing.lg },
  subGreeting: { color: colors.textMuted, fontSize: 13, marginBottom: spacing.lg },
  sectionLabel: { color: colors.textMuted, fontSize: 11, letterSpacing: 1, marginTop: spacing.md, marginBottom: spacing.sm },
  menuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  menuAccent: { backgroundColor: colors.accent },
  menuCard: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  menuIcon: { fontSize: 22, marginRight: spacing.md },
  menuTitle: { color: colors.white, fontSize: 15, fontWeight: '700' },
  menuTitleDark: { color: colors.background },
  menuSubtitle: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  menuSubtitleDark: { color: '#1E2A1A' },
  statsRow: { flexDirection: 'row', marginTop: spacing.sm },
  statCard: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.accent, fontSize: 24, fontWeight: '800' },
  statLabel: { color: colors.textMuted, fontSize: 11, marginTop: 4, textAlign: 'center' },
});