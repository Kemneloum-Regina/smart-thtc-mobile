import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, Alert, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, radius, spacing } from '../constants/colors';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import { analyserImageOCR, validerVente, getStock } from '../services/api';

// Étapes du diagramme de séquence "Nouvelle vente" :
// 1: Nouvelle vente -> 2: Afficher formulaire -> 3: Capture photo scan
// -> 4: Analyser image (Module OCR) -> 5: Retourner texte scan
// -> 6: ValiderVente (Système BD) -> 7: Confirmation -> 8: Vente Réussie

export default function ScanScreen({ navigation }) {
  const [imageUri, setImageUri] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [texteScan, setTexteScan] = useState(null);
  const [quantite, setQuantite] = useState('1');
  const [saving, setSaving] = useState(false);

  const [produits, setProduits] = useState([]);
  const [selectedProduit, setSelectedProduit] = useState(null);

  const [modeManuel, setModeManuel] = useState(false);

  // Charge la liste des produits dès l'ouverture de l'écran
  useEffect(() => {
    (async () => {
      try {
        const data = await getStock();
        setProduits(data);
      } catch (e) {
        Alert.alert('Erreur', 'Impossible de charger la liste des produits.');
      }
    })();
  }, []);

  const capturerPhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission requise', "L'accès à la caméra est nécessaire pour scanner un produit.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (result.canceled) return;

    const uri = result.assets[0].uri;
    setImageUri(uri);
    setTexteScan(null);
    setSelectedProduit(null);
    setScanning(true);
    try {
      const data = await analyserImageOCR(uri); // 4-5 : Analyser image / retourner texte scan
      setTexteScan(data);
    } catch (e) {
      Alert.alert('Erreur OCR', "Impossible d'analyser l'image, réessaie.");
    } finally {
      setScanning(false);
    }
  };

  const activerModeManuel = () => {
    setModeManuel(true);
    setImageUri(null);
    setTexteScan(null);
    setSelectedProduit(null);
  };

  const revenirAuScan = () => {
    setModeManuel(false);
    setSelectedProduit(null);
  };

  const confirmerVente = async () => {
    if (!selectedProduit) {
      Alert.alert('Produit requis', 'Sélectionne un produit dans la liste avant de valider.');
      return;
    }
    setSaving(true);
    try {
      const userJson = await AsyncStorage.getItem('@thtc_user');
      const user = userJson ? JSON.parse(userJson) : null;

      if (!user || !user.id) {
        Alert.alert('Erreur', 'Utilisateur non identifié, reconnecte-toi.');
        setSaving(false);
        return;
      }

      const prixUnitaire = selectedProduit.prix_unitaire;
      const quantiteNum = Number(quantite);

      const response = await validerVente({
        utilisateur: user.id,
        lignes: [
          {
            produit: selectedProduit.id,
            quantite_vendue: quantiteNum,
            prix_facture: prixUnitaire,
          },
        ],
      });

      navigation.replace('Recu', {
        recu: {
          numero_facture: response.numero_facture,
          date_vente: response.date_vente,
          vendeur: user.nom,
          produit_nom: selectedProduit.designation,
          quantite: quantiteNum,
          prix_unitaire: prixUnitaire,
          montant_total: response.montant_total,
        },
      });
    } catch (e) {
      Alert.alert('Erreur', "La vente n'a pas pu être enregistrée.");
    } finally {
      setSaving(false);
    }
  };

  const afficherSelection = modeManuel || texteScan;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Nouvelle vente</Text>
      <Text style={styles.subtitle}>Scanne le produit ou saisis-le manuellement</Text>

      {!modeManuel && (
        <Card>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.preview} />
          ) : (
            <View style={styles.placeholder}>
              <Text style={{ fontSize: 32 }}>📷</Text>
              <Text style={styles.placeholderText}>Aucune photo capturée</Text>
            </View>
          )}
          <PrimaryButton title="📸 Capturer photo scan" onPress={capturerPhoto} loading={scanning} />
        </Card>
      )}

      {afficherSelection && (
        <Card>
          {texteScan && !modeManuel && (
            <>
              <Text style={styles.label}>TEXTE DÉTECTÉ (OCR)</Text>
              <Text style={styles.detected}>{texteScan.texte_scan}</Text>
            </>
          )}

          {modeManuel && (
            <Text style={styles.detected}>✍️ Sélection manuelle du produit</Text>
          )}

          <Text style={styles.label}>CHOISIR LE PRODUIT CORRESPONDANT</Text>
          <View style={styles.produitList}>
            {produits.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.produitItem,
                  selectedProduit?.id === p.id && styles.produitItemSelected,
                ]}
                onPress={() => setSelectedProduit(p)}
              >
                <Text style={styles.produitItemText}>{p.designation}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>QUANTITÉ</Text>
          <TextInput
            style={styles.input}
            value={quantite}
            onChangeText={setQuantite}
            keyboardType="numeric"
          />

          <PrimaryButton title="Valider la vente" onPress={confirmerVente} loading={saving} />
        </Card>
      )}

      {!modeManuel ? (
        <Text style={styles.manualLink} onPress={activerModeManuel}>
          Saisir manuellement à la place →
        </Text>
      ) : (
        <Text style={styles.manualLink} onPress={revenirAuScan}>
          ← Revenir au scan photo
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: 12, marginBottom: spacing.md },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 160,
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    marginBottom: spacing.md,
  },
  placeholderText: { color: colors.textMuted, marginTop: 6, fontSize: 12 },
  preview: { width: '100%', height: 200, borderRadius: radius.sm, marginBottom: spacing.md },
  label: { color: colors.textMuted, fontSize: 11, letterSpacing: 1, marginTop: spacing.sm, marginBottom: 4 },
  detected: { color: colors.accent, fontSize: 16, fontWeight: '700', marginBottom: spacing.sm },
  produitList: { marginBottom: spacing.sm },
  produitItem: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginBottom: 6,
  },
  produitItemSelected: {
    borderColor: colors.accent,
    borderWidth: 2,
  },
  produitItemText: { color: colors.white, fontSize: 14 },
  input: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.white,
    marginBottom: spacing.md,
  },
  manualLink: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: spacing.lg },
});