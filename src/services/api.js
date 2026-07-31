import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  if (!config.url.includes('/auth/login/')) {
    const token = await AsyncStorage.getItem('@thtc_token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
  }
  return config;
});

// ---------- AUTHENTIFICATION ----------
export async function login(identifiant, motDePasse) {
  const response = await api.post('/auth/login/', {
    identifiant: identifiant,
    mot_de_passe: motDePasse,
  });
  if (response.data.success) {
    return { token: response.data.token, user: response.data.user };
  }
  throw new Error(response.data.message || 'Identifiants invalides');
}

// ---------- STOCK ----------
export async function getStock() {
  const response = await api.get('/produits/');
  return response.data;
}

// ---------- RAPPORT DU JOUR ----------
export async function getRapportDuJour() {
  const response = await api.get('/rapport-du-jour/');
  return {
    ventes_du_jour: response.data.ventes_du_jour,
    variation_hier: '+0',
    montant_total: response.data.montant_total,
    articles_en_stock: response.data.articles_en_stock,
    ruptures_actives: response.data.ruptures_actives,
    activites: [],
  };
}

// ---------- OCR ----------
export async function analyserImageOCR(imageUri) {
  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    name: 'scan.jpg',
    type: 'image/jpeg',
  });

  const response = await api.post('/scan-ocr/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return response.data;
}

// ---------- VENTE ----------
export async function validerVente(vente) {
  const response = await api.post('/ventes/', vente);
  return response.data;
}

// ---------- PRODUITS (CRUD Admin) ----------
export async function ajouterProduit(produit) {
  const response = await api.post('/produits/', produit);
  return response.data;
}

export async function modifierProduit(id, produit) {
  const response = await api.put(`/produits/${id}/`, produit);
  return response.data;
}

export async function supprimerProduit(id) {
  await api.delete(`/produits/${id}/`);
}

export default api;