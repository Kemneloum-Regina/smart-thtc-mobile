import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { colors, radius, spacing } from '../constants/colors';
import Card from '../components/Card';
import { getStock } from '../services/api';

export default function StockScreen() {
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStock().then((data) => {
      setProduits(data);
      setLoading(false);
    });
  }, []);

  const renderItem = ({ item }) => {
    const enRupture = item.qte_stock <= item.seuil_alerte;
    return (
      <Card style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.nom}>{item.designation}</Text>
          <Text style={styles.prix}>{item.prix_unitaire.toLocaleString()} FCFA</Text>
        </View>
        <View style={styles.qtyWrap}>
          <Text style={[styles.qty, enRupture && { color: colors.danger }]}>{item.qte_stock}</Text>
          {enRupture && <Text style={styles.alertLabel}>⚠ Stock bas</Text>}
        </View>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>État du stock</Text>
      <Text style={styles.subtitle}>{produits.length} produits référencés</Text>
      <FlatList
        data={produits}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: spacing.lg }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  center: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: 12, marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  nom: { color: colors.white, fontSize: 15, fontWeight: '600' },
  prix: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  qtyWrap: { alignItems: 'flex-end' },
  qty: { color: colors.accent, fontSize: 18, fontWeight: '800' },
  alertLabel: { color: colors.danger, fontSize: 10, marginTop: 2 },
});
