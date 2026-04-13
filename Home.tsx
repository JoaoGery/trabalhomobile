import React,{useState, useEffect} from 'react';
import { StyleSheet, Text, View, Button, Alert, TextInput, FlatList } from 'react-native';

import { auth, db } from '../firebase'; 
import { signOut } from 'firebase/auth'; 

import { collection, addDoc, onSnapshot, query, where} from 'firebase/firestore';

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';

type HomeScreenProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

type Tarefa = {
  id: string;
  descricao: string;
}

export default function Home() {
  const navigation = useNavigation<HomeScreenProp>();

  const [novaTarefa, setNovaTarefa] =useState('');
  const [ tarefas, setTarefas] = useState<Tarefa[]>([]);

  const tarefasCollectionRef = collection(db, "tarefas");

  useEffect(() =>{
    const q = query(tarefasCollectionRef, where("userId", "==", auth.currentUser?.uid));

    const unsubcribe = onSnapshot(q,(snapshot) =>{
      const listaTarefas = snapshot.docs.map((doc) => ({
        id: doc.id,
        descricao: doc.data().descricao
      }));
      setTarefas(listaTarefas);
    })
    return () => unsubcribe();
  }, []);

  const adicionarTarefa = async () =>{
    if (novaTarefa ===''){
      Alert.alert('Digite uma tarefa');
      return;
    }
    try{
      await addDoc(tarefasCollectionRef, {
        descricao: novaTarefa,
        userId: auth.currentUser?.uid,
        criadoEM: new Date()
      });
      setNovaTarefa('');
    } catch(error){
      console.error(error);
    }
  };

  const deslogar = () => {
    signOut(auth).then(() => {
      navigation.replace('Login'); 
    });
  };

  return (
    <View style={styles.container}>
     
      <Text style={styles.title}>Minhas Tarefas</Text>
      <Text style={styles.emailText}>Logado como: {auth.currentUser?.email}</Text>

   
      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input}
          placeholder="Digite uma nova tarefa..."
          value={novaTarefa}
          onChangeText={setNovaTarefa}
        />
        <Button title="Add" onPress={adicionarTarefa} />
      </View>

      
      <FlatList 
        data={tarefas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.tarefaItem}>
            <Text>{item.descricao}</Text>
          </View>
        )}
        style={{ width: '100%', marginBottom: 20 }}
      />

     
      <Button title="Sair (Logout)" onPress={deslogar} color="#FF3B30" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: 'center', backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, marginTop: 40, marginBottom: 10, fontWeight: 'bold' },
  emailText: { fontSize: 14, marginBottom: 20, color: '#666' },
  inputContainer: { flexDirection: 'row', width: '100%', marginBottom: 20 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 5, marginRight: 10, backgroundColor: '#fff' },
  tarefaItem: { backgroundColor: '#fff', padding: 15, borderRadius: 5, marginBottom: 10, width: '100%', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 2 }
});