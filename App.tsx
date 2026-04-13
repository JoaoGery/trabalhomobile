import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Login from './Login';
import Home from './Home';
import Register from './Register';
import RecuperaSenha from './RecuperaSenha';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Register: undefined;
  RecuperaSenha: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={Login} options={{ title: 'StudyTrack - Login' }} />
        <Stack.Screen name="Register" component={Register} options={{ title: 'Criar conta' }} />
        <Stack.Screen name="Home" component={Home} options={{ title: 'Minhas metas de estudo' }} />
        <Stack.Screen name="RecuperaSenha" component={RecuperaSenha} options={{ title: 'Recuperar senha' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
