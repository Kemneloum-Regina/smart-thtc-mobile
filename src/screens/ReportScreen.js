import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { colors, spacing } from '../constants/colors';
import Card from '../components/Card';
import { getRapportDuJour } from '../services/api';

const ICONS = { entree: '🟢', rupture: '🔴', vente: '🟡' };

export default function ReportScreen() {
  const [rapport, setRapport] = useState(null);

  useEffect(() => {
    getRapportDuJour().then(setRapport);
  }, []);

  if (!rapport) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.title}>Rapport du jour</Text>
      <Text style={styles.subtitle}>Activité et ventes en temps réel</Text>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{rapport.ventes_du_jour}</Text>
          <Text style={styles.statLabel}>Ventes du jour</Text>
          <Text style={styles.statDelta}>▲ {rapport.variation_hier} vs hier</Text>
        </Card>
        <Card style={[styles.statCard, { marginLeft: spacing.md }]}>
          <Text style={styles.statValue}>{rapport.montant_total.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Montant total (FCFA)</Text>
        </Card>
      </View>

      <Text style={styles.sectionTitle}>Activité récente</Text>
      {rapport.activites.map((a, idx) => (
        <Card key={idx} style={styles.activityRow}>
          <Text style={{ fontSize: 16, marginRight: spacing.sm }}>{ICONS[a.type] || '•'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.activityText}>{a.libelle}</Text>
            <Text style={styles.activityTime}>{a.temps}</Text>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: 12, marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', marginBottom: spacing.md },
  statCard: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.accent, fontSize: 22, fontWeight: '800' },
  statLabel: { color: colors.textMuted, fontSize: 11, marginTop: 4, textAlign: 'center' },
  statDelta: { color: colors.success, fontSize: 11, marginTop: 2 },
  sectionTitle: { color: colors.white, fontSize: 15, fontWeight: '700', marginTop: spacing.sm, marginBottom: spacing.sm },
  activityRow: { flexDirection: 'row', alignItems: 'center' },
  activityText: { color: colors.text, fontSize: 13 },
  activityTime: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
});
