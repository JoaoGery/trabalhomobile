import React, { useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Button,
  Alert,
  TextInput,
  FlatList,
  TouchableOpacity,
  Modal,
  Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { auth, db } from './firebase';
import { signOut } from 'firebase/auth';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  deleteDoc,
  doc,
  updateDoc,
  Timestamp
} from 'firebase/firestore';

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './App';

type HomeScreenProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

type Tarefa = {
  id: string;
  descricao: string;
  dataLimite?: Timestamp;
};

export default function Home() {
  const navigation = useNavigation<HomeScreenProp>();
  const tarefasCollectionRef = useMemo(() => collection(db, 'tarefas'), []);

  const [novaTarefa, setNovaTarefa] = useState('');
  const [novaDataLimite, setNovaDataLimite] = useState(new Date());
  const [mostrarDatePickerCreate, setMostrarDatePickerCreate] = useState(false);

  const [tarefas, setTarefas] = useState<Tarefa[]>([]);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [tarefaSelecionada, setTarefaSelecionada] = useState<Tarefa | null>(null);
  const [descricaoEdit, setDescricaoEdit] = useState('');
  const [dataEdit, setDataEdit] = useState(new Date());
  const [mostrarDatePickerEdit, setMostrarDatePickerEdit] = useState(false);

  useEffect(() => {
    const q = query(tarefasCollectionRef, where('userId', '==', auth.currentUser?.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const listaTarefas = snapshot.docs.map((itemDoc) => ({
        id: itemDoc.id,
        descricao: itemDoc.data().descricao,
        dataLimite: itemDoc.data().dataLimite
      }));
      setTarefas(listaTarefas);
    });

    return () => unsubscribe();
  }, [tarefasCollectionRef]);

  const adicionarTarefa = async () => {
    if (novaTarefa.trim() === '') {
      Alert.alert('Digite uma meta de estudo.');
      return;
    }

    try {
      await addDoc(tarefasCollectionRef, {
        descricao: novaTarefa,
        userId: auth.currentUser?.uid,
        dataLimite: Timestamp.fromDate(novaDataLimite),
        criadoEm: new Date()
      });
      setNovaTarefa('');
      setNovaDataLimite(new Date());
    } catch (error) {
      Alert.alert('Erro ao adicionar item');
      console.error(error);
    }
  };

  const abrirModalEditar = (tarefa: Tarefa) => {
    setTarefaSelecionada(tarefa);
    setDescricaoEdit(tarefa.descricao);
    setDataEdit(tarefa.dataLimite ? tarefa.dataLimite.toDate() : new Date());
    setEditModalVisible(true);
  };

  const salvarEdicao = async () => {
    if (!tarefaSelecionada) {
      return;
    }
    if (descricaoEdit.trim() === '') {
      Alert.alert('Digite uma descrição válida.');
      return;
    }

    await updateDoc(doc(db, 'tarefas', tarefaSelecionada.id), {
      descricao: descricaoEdit,
      dataLimite: Timestamp.fromDate(dataEdit)
    });

    setEditModalVisible(false);
    setTarefaSelecionada(null);
  };

  const abrirModalDelete = (tarefa: Tarefa) => {
    setTarefaSelecionada(tarefa);
    setDeleteModalVisible(true);
  };

  const confirmarDelete = async () => {
    if (!tarefaSelecionada) {
      return;
    }
    await deleteDoc(doc(db, 'tarefas', tarefaSelecionada.id));
    setDeleteModalVisible(false);
    setTarefaSelecionada(null);
  };

  const deslogar = () => {
    signOut(auth).then(() => {
      navigation.replace('Login');
    });
  };

  const formatarData = (timestamp?: Timestamp) => {
    if (!timestamp) {
      return 'Sem data';
    }
    return timestamp.toDate().toLocaleString('pt-BR');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎯 Planner de Estudos</Text>
      <Text style={styles.emailText}>Logado como: {auth.currentUser?.email}</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ex: Revisar React Native"
          value={novaTarefa}
          onChangeText={setNovaTarefa}
        />
      </View>

      <TouchableOpacity onPress={() => setMostrarDatePickerCreate(true)} style={styles.dateButton}>
        <Text style={styles.dateButtonText}>Data/hora da meta: {novaDataLimite.toLocaleString('pt-BR')}</Text>
      </TouchableOpacity>

      {mostrarDatePickerCreate && (
        <DateTimePicker
          value={novaDataLimite}
          mode="datetime"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_, selectedDate) => {
            setMostrarDatePickerCreate(Platform.OS === 'ios');
            if (selectedDate) {
              setNovaDataLimite(selectedDate);
            }
          }}
        />
      )}

      <Button title="Adicionar meta" onPress={adicionarTarefa} />

      <FlatList
        data={tarefas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.tarefaItem}>
            <Text style={styles.tarefaDescricao}>{item.descricao}</Text>
            <Text style={styles.dataText}>Prazo: {formatarData(item.dataLimite)}</Text>

            <View style={styles.actionRow}>
              <Button title="Editar" onPress={() => abrirModalEditar(item)} />
              <Button title="Excluir" color="#D0021B" onPress={() => abrirModalDelete(item)} />
            </View>
          </View>
        )}
        style={{ width: '100%', marginVertical: 20 }}
      />

      <Button title="Sair (Logout)" onPress={deslogar} color="#FF3B30" />

      <Modal visible={editModalVisible} transparent animationType="slide" onRequestClose={() => setEditModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar meta</Text>
            <TextInput style={styles.input} value={descricaoEdit} onChangeText={setDescricaoEdit} />

            <TouchableOpacity onPress={() => setMostrarDatePickerEdit(true)} style={styles.dateButton}>
              <Text style={styles.dateButtonText}>Nova data/hora: {dataEdit.toLocaleString('pt-BR')}</Text>
            </TouchableOpacity>

            {mostrarDatePickerEdit && (
              <DateTimePicker
                value={dataEdit}
                mode="datetime"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, selectedDate) => {
                  setMostrarDatePickerEdit(Platform.OS === 'ios');
                  if (selectedDate) {
                    setDataEdit(selectedDate);
                  }
                }}
              />
            )}

            <View style={styles.modalButtons}>
              <Button title="Cancelar" color="#666" onPress={() => setEditModalVisible(false)} />
              <Button title="Salvar" onPress={salvarEdicao} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirmar exclusão</Text>
            <Text>Tem certeza que deseja apagar esta meta?</Text>
            <View style={styles.modalButtons}>
              <Button title="Não" color="#666" onPress={() => setDeleteModalVisible(false)} />
              <Button title="Sim, apagar" color="#D0021B" onPress={confirmarDelete} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: 'center', backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, marginTop: 10, marginBottom: 10, fontWeight: 'bold' },
  emailText: { fontSize: 14, marginBottom: 20, color: '#666' },
  inputContainer: { width: '100%', marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
    width: '100%'
  },
  dateButton: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 10
  },
  dateButtonText: { color: '#333' },
  tarefaItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 5,
    marginBottom: 10,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2
  },
  tarefaDescricao: { fontWeight: 'bold', fontSize: 15 },
  dataText: { marginTop: 6, color: '#555' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    padding: 20
  },
  modalContent: { backgroundColor: '#fff', borderRadius: 10, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }
});
