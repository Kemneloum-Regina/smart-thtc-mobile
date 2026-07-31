import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../constants/colors';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import ScanScreen from '../screens/ScanScreen';
import StockScreen from '../screens/StockScreen';
import ReportScreen from '../screens/ReportScreen';
import ChatbotScreen from '../screens/ChatbotScreen';
import GererProduitsScreen from '../screens/GererProduitsScreen';
import RecuScreen from '../screens/RecuScreen';

const Stack = createNativeStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.white,
  headerTitleStyle: { color: colors.white },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.background },
};

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={screenOptions}>
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Scan" component={ScanScreen} options={{ title: 'Scanner produit' }} />
        <Stack.Screen name="Stock" component={StockScreen} options={{ title: 'Stock' }} />
        <Stack.Screen name="Report" component={ReportScreen} options={{ title: 'Rapport du jour' }} />
        <Stack.Screen name="Chatbot" component={ChatbotScreen} options={{ title: 'Assistant IA' }} />
        <Stack.Screen name="GererProduits" component={GererProduitsScreen} options={{ title: 'Gérer les produits' }} />
        <Stack.Screen name="Recu" component={RecuScreen} options={{ title: 'Reçu de vente', headerLeft: null }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}