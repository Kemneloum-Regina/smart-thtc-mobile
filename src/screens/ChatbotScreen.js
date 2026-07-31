import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, radius, spacing } from '../constants/colors';
import { getStock } from '../services/api';

// Chatbot simple basé sur des règles de mots-clés.
// Pour la vraie version, remplacer `genererReponse` par un appel API :
// POST /api/chatbot/  { message } -> { reponse }  (endpoint Django + moteur NLP)

async function genererReponse(message) {
  const msg = message.toLowerCase();

  if (msg.includes('rupture') || msg.includes('alerte')) {
    const stock = await getStock();
    const enRupture = stock.filter((p) => p.qte_stock <= p.seuil_alerte);
    if (enRupture.length === 0) return "Aucun produit en rupture actuellement. 👍";
    return `⚠️ ${enRupture.length} produit(s) en alerte de rupture : ${enRupture
      .map((p) => p.designation)
      .join(', ')}.`;
  }

  if (msg.includes('stock') && (msg.includes('combien') || msg.includes('niveau'))) {
    const stock = await getStock();
    const total = stock.reduce((sum, p) => sum + p.qte_stock, 0);
    return `Il y a actuellement ${total} articles au total, répartis sur ${stock.length} produits.`;
  }

  if (msg.includes('vente') || msg.includes('ca ') || msg.includes('chiffre')) {
    return "Les ventes du jour peuvent être consultées dans l'onglet 'Rapport du jour' 📊.";
  }

  if (msg.includes('bonjour') || msg.includes('salut') || msg.includes('bonsoir')) {
    return 'Bonjour ! Je suis l\'assistant Smart-THTC. Demande-moi les stocks, ruptures ou ventes du jour.';
  }

  if (msg.includes('merci')) {
    return 'Avec plaisir ! N\'hésite pas si tu as d\'autres questions.';
  }

  return "Je n'ai pas bien compris. Tu peux me demander par exemple : \"quels produits sont en rupture ?\" ou \"combien d'articles en stock ?\".";
}

export default function ChatbotScreen() {
  const [messages, setMessages] = useState([
    { id: '0', from: 'bot', text: 'Bonjour 👋 Je suis ton assistant Smart-THTC. Comment puis-je t\'aider ?' },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  const envoyer = async () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now().toString(), from: 'user', text: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    const reponse = await genererReponse(userMsg.text);
    setMessages((prev) => [...prev, { id: Date.now().toString() + 'b', from: 'bot', text: reponse }]);
    setSending(false);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const renderItem = ({ item }) => (
    <View style={[styles.bubble, item.from === 'user' ? styles.bubbleUser : styles.bubbleBot]}>
      <Text style={item.from === 'user' ? styles.textUser : styles.textBot}>{item.text}</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <Text style={styles.title}>🤖 Assistant IA</Text>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: spacing.md }}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Écris ta question..."
          placeholderTextColor={colors.textMuted}
          onSubmitEditing={envoyer}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={envoyer} disabled={sending}>
          <Text style={styles.sendText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { color: colors.white, fontSize: 18, fontWeight: '700', marginBottom: spacing.sm },
  bubble: { maxWidth: '80%', padding: spacing.sm, borderRadius: radius.md, marginBottom: spacing.sm },
  bubbleBot: { backgroundColor: colors.card, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.border },
  bubbleUser: { backgroundColor: colors.accent, alignSelf: 'flex-end' },
  textBot: { color: colors.text, fontSize: 13 },
  textUser: { color: colors.background, fontSize: 13, fontWeight: '600' },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  input: {
    flex: 1,
    backgroundColor: colors.cardAlt,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.white,
    marginRight: spacing.sm,
  },
  sendBtn: {
    backgroundColor: colors.accent,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: { color: colors.background, fontSize: 16, fontWeight: '800' },
});
