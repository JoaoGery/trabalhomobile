import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert } from 'react-native';

import { auth } from './firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './App';

type LoginScreenProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const navigation = useNavigation<LoginScreenProp>();

  const logar = () => {
    signInWithEmailAndPassword(auth, email, senha)
      .then(() => {
        navigation.replace('Home');
      })
      .catch((erro) => {
        Alert.alert('Erro', erro.message);
      });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📚 StudyTrack</Text>
      <Text style={styles.subtitle}>Organize suas metas de estudo por data.</Text>

      <TextInput
        style={styles.input}
        placeholder="E-mail"
        autoCapitalize="none"
        onChangeText={setEmail}
        value={email}
      />

      <TextInput
        style={styles.input}
        placeholder="Senha"
        secureTextEntry
        onChangeText={setSenha}
        value={senha}
      />

      <Button title="Entrar" onPress={logar} />

      <View style={{ marginTop: 20 }}>
        <Button title="Criar conta" onPress={() => navigation.navigate('Register')} color="#007BFF" />
      </View>

      <View style={{ marginTop: 10 }}>
        <Button title="Esqueceu a senha?" onPress={() => navigation.navigate('RecuperaSenha')} color="#FF9500" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 28, marginBottom: 10, textAlign: 'center', fontWeight: 'bold' },
  subtitle: { fontSize: 14, marginBottom: 20, textAlign: 'center', color: '#666' },
  input: { borderWidth: 1, padding: 10, marginBottom: 15, borderRadius: 5 }
});
