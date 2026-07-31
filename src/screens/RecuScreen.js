import React from 'react';
import { View, Text, StyleSheet, ScrollView, Share } from 'react-native';
import { colors, radius, spacing } from '../constants/colors';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';

export default function RecuScreen({ navigation, route }) {
  const { recu } = route.params;

  const partagerRecu = async () => {
    const texte =
      `🧾 Reçu Smart-THTC\n` +
      `N° Facture : ${recu.numero_facture}\n` +
      `Date : ${new Date(recu.date_vente).toLocaleString('fr-FR')}\n` +
      `Vendeur : ${recu.vendeur}\n\n` +
      `Produit : ${recu.produit_nom}\n` +
      `Quantité : ${recu.quantite}\n` +
      `Prix unitaire : ${recu.prix_unitaire} FCFA\n` +
      `Montant total : ${recu.montant_total} FCFA\n\n` +
      `Merci pour votre achat chez Smart-THTC !`;

    try {
      await Share.share({ message: texte });
    } catch (e) {
      // partage annulé ou échoué, pas grave
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.successIcon}>✅</Text>
      <Text style={styles.title}>Vente Réussie</Text>
      <Text style={styles.subtitle}>Voici le reçu de la transaction</Text>

      <Card>
        <Text style={styles.factureLabel}>N° FACTURE</Text>
        <Text style={styles.factureNumero}>{recu.numero_facture}</Text>

        <View style={styles.separator} />

        <View style={styles.row}>
          <Text style={styles.label}>Date</Text>
          <Text style={styles.value}>{new Date(recu.date_vente).toLocaleString('fr-FR')}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Vendeur</Text>
          <Text style={styles.value}>{recu.vendeur}</Text>
        </View>

        <View style={styles.separator} />

        <View style={styles.row}>
          <Text style={styles.label}>Produit</Text>
          <Text style={styles.value}>{recu.produit_nom}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Quantité</Text>
          <Text style={styles.value}>{recu.quantite}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Prix unitaire</Text>
          <Text style={styles.value}>{recu.prix_unitaire} FCFA</Text>
        </View>

        <View style={styles.separator} />

        <View style={styles.row}>
          <Text style={styles.totalLabel}>MONTANT TOTAL</Text>
          <Text style={styles.totalValue}>{recu.montant_total} FCFA</Text>
        </View>
      </Card>

      <PrimaryButton title="📤 Partager le reçu (WhatsApp/SMS)" onPress={partagerRecu} />

      <Text
        style={styles.backLink}
        onPress={() => navigation.navigate('Home')}
      >
        ← Retour à l'accueil
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  successIcon: { fontSize: 40, textAlign: 'center', marginBottom: 4 },
  title: { color: colors.white, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  subtitle: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginBottom: spacing.lg },
  factureLabel: { color: colors.textMuted, fontSize: 10, letterSpacing: 1, textAlign: 'center' },
  factureNumero: { color: colors.accent, fontSize: 22, fontWeight: '800', textAlign: 'center', marginTop: 4 },
  separator: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { color: colors.textMuted, fontSize: 12 },
  value: { color: colors.white, fontSize: 12, fontWeight: '600' },
  totalLabel: { color: colors.white, fontSize: 14, fontWeight: '700' },
  totalValue: { color: colors.accent, fontSize: 18, fontWeight: '800' },
  backLink: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: spacing.lg },
});