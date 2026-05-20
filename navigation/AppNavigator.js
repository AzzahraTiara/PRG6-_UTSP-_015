import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../pages/LoginScreen.js';
import HomeScreen from '../pages/HomeScreen.js';
import SapiScreen from '../pages/SapiScreen';
import DombaScreen from '../pages/DombaScreen';
import KambingScreen from '../pages/KambingScreen';
import DetailScreen from '../pages/DetailScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator 
      initialRouteName="Login"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2c3e50',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: 'Dashboard', headerBackVisible: false }}
      />
      <Stack.Screen 
        name="House" 
        component={SapiScreen} 
        options={{ title: 'Daftar Sapi' }}
      />
      <Stack.Screen 
        name="Apartment" 
        component={DombaScreen} 
        options={{ title: 'Daftar Domba' }}
      />
      <Stack.Screen 
        name="Boarding" 
        component={KambingScreen} 
        options={{ title: 'Daftar Kambing' }}
      />
      <Stack.Screen 
        name="Detail" 
        component={DetailScreen} 
        options={{ title: 'Detail Hewan' }}
      />
    </Stack.Navigator>
  );
}