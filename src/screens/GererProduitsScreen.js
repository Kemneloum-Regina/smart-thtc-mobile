import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, radius, spacing } from '../constants/colors';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import { getStock, ajouterProduit, modifierProduit, supprimerProduit } from '../services/api';

const emptyForm = { designation: '', qte_stock: '', categorie: '', prix_unitaire: '', seuil_alerte: '', marque: '' };

export default function GererProduitsScreen({ navigation }) {
  const scrollRef = useRef(null);
  const [produits, setProduits] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

 const charger = async () => {
  try {
    const data = await getStock();
    setProduits(data);
  } catch (e) {
    console.log('ERREUR CHARGER PRODUITS:', e.message, e);
    Alert.alert('Erreur', `Impossible de charger les produits.\n\nDétail: ${e.message}`);
  }
};

  useFocusEffect(useCallback(() => { charger(); }, []));

  const remplirFormPourEdition = (produit) => {
  setEditingId(produit.id);
  setForm({
    designation: produit.designation,
    qte_stock: String(produit.qte_stock),
    categorie: produit.categorie || '',
    prix_unitaire: String(produit.prix_unitaire),
    seuil_alerte: String(produit.seuil_alerte),
    marque: produit.marque || '',
  });
  scrollRef.current?.scrollTo({ y: 0, animated: true });
};

  const annulerEdition = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const enregistrer = async () => {
    if (!form.designation || !form.prix_unitaire) {
      Alert.alert('Champs requis', 'Désignation et prix unitaire sont obligatoires.');
      return;
    }
    setSaving(true);
    const payload = {
      designation: form.designation,
      qte_stock: Number(form.qte_stock) || 0,
      categorie: form.categorie,
      prix_unitaire: Number(form.prix_unitaire),
      seuil_alerte: Number(form.seuil_alerte) || 5,
      marque: form.marque,
    };
    try {
      if (editingId) {
        await modifierProduit(editingId, payload);
      } else {
        await ajouterProduit(payload);
      }
      annulerEdition();
      await charger();
    } catch (e) {
      Alert.alert('Erreur', "L'enregistrement a échoué. Vérifie les champs.");
    } finally {
      setSaving(false);
    }
  };

  const confirmerSuppression = (produit) => {
    Alert.alert(
      'Supprimer ce produit ?',
      `"${produit.designation}" sera supprimé définitivement.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await supprimerProduit(produit.id);
              await charger();
            } catch (e) {
              Alert.alert('Erreur', 'La suppression a échoué.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView ref={scrollRef} style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.title}>Gérer les produits</Text>
      <Text style={styles.subtitle}>Ajouter, modifier ou supprimer un produit</Text>

      <Card>
        <Text style={styles.formTitle}>{editingId ? 'Modifier le produit' : 'Nouveau produit'}</Text>

        <Text style={styles.label}>DÉSIGNATION</Text>
        <TextInput style={styles.input} value={form.designation}
          onChangeText={(v) => setForm({ ...form, designation: v })} placeholder="Ex: Clavier mécanique RGB" placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>CATÉGORIE</Text>
        <TextInput style={styles.input} value={form.categorie}
          onChangeText={(v) => setForm({ ...form, categorie: v })} placeholder="Ex: Périphérique" placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>MARQUE</Text>
        <TextInput style={styles.input} value={form.marque}
          onChangeText={(v) => setForm({ ...form, marque: v })} placeholder="Ex: Logitech" placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>PRIX UNITAIRE (FCFA)</Text>
        <TextInput style={styles.input} value={form.prix_unitaire}
          onChangeText={(v) => setForm({ ...form, prix_unitaire: v })} keyboardType="numeric" placeholder="Ex: 15000" placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>QUANTITÉ EN STOCK</Text>
        <TextInput style={styles.input} value={form.qte_stock}
          onChangeText={(v) => setForm({ ...form, qte_stock: v })} keyboardType="numeric" placeholder="Ex: 20" placeholderTextColor={colors.textMuted} />

        <Text style={styles.label}>SEUIL D'ALERTE</Text>
        <TextInput style={styles.input} value={form.seuil_alerte}
          onChangeText={(v) => setForm({ ...form, seuil_alerte: v })} keyboardType="numeric" placeholder="Ex: 5" placeholderTextColor={colors.textMuted} />

        <PrimaryButton title={editingId ? 'Enregistrer les modifications' : 'Ajouter le produit'} onPress={enregistrer} loading={saving} />
        {editingId && (
          <Text style={styles.cancelLink} onPress={annulerEdition}>Annuler la modification</Text>
        )}
      </Card>

      <Text style={styles.sectionLabel}>PRODUITS EXISTANTS ({produits.length})</Text>
      {produits.map((p) => (
        <Card key={p.id} style={styles.produitCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.produitNom}>{p.designation}</Text>
            <Text style={styles.produitInfo}>{p.categorie || '—'} • {p.prix_unitaire} FCFA • Stock: {p.qte_stock}</Text>
          </View>
          <TouchableOpacity onPress={() => remplirFormPourEdition(p)} style={styles.actionBtn}>
            <Text style={styles.actionText}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => confirmerSuppression(p)} style={styles.actionBtn}>
            <Text style={styles.actionText}>🗑️</Text>
          </TouchableOpacity>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: 12, marginBottom: spacing.md },
  formTitle: { color: colors.white, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm },
  label: { color: colors.textMuted, fontSize: 11, letterSpacing: 1, marginTop: spacing.sm, marginBottom: 4 },
  input: {
    backgroundColor: colors.cardAlt, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, paddingVertical: 10, color: colors.white, marginBottom: spacing.sm,
  },
  cancelLink: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: spacing.sm },
  sectionLabel: { color: colors.textMuted, fontSize: 11, letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm },
  produitCard: { flexDirection: 'row', alignItems: 'center' },
  produitNom: { color: colors.white, fontSize: 14, fontWeight: '700' },
  produitInfo: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  actionBtn: { padding: 8, marginLeft: 4 },
  actionText: { fontSize: 18 },
});