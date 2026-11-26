import { Colors } from '@/constants/colors';
import { SharedStyles } from '@/constants/sharedStyles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Definição da Interface adaptada ao domínio do ReciclaSpot
interface RegistroDescarte {
  id: number;
  material: string;
  pesoKg: number;
  ecoponto: string;
}

export function DescartesSqliteScreen() {
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);
  const [material, setMaterial] = useState<string>('');
  const [pesoKg, setPesoKg] = useState<string>('');
  const [ecoponto, setEcoponto] = useState<string>('');
  const [registros, setRegistros] = useState<RegistroDescarte[]>([]);
  const [idEditando, setIdEditando] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Inicializa o banco de dados 'reciclaspot.db' e cria a tabela
  useEffect(() => {
    async function initDB() {
      try {
        const database = await SQLite.openDatabaseAsync('reciclaspot.db');
        setDb(database);

        await database.execAsync(`
          PRAGMA journal_mode = WAL;
          CREATE TABLE IF NOT EXISTS descartes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            material TEXT NOT NULL,
            pesoKg REAL NOT NULL,
            ecoponto TEXT NOT NULL
          );
        `);

        await carregarDescartes(database);
      } catch (error) {
        console.error('Erro ao inicializar o SQLite:', error);
        Alert.alert('Erro', 'Não foi possível abrir o banco de dados local.');
      } finally {
        setLoading(false);
      }
    }

    initDB();
  }, []);

  // 2. READ: Leitura de dados (SELECT)
  async function carregarDescartes(databaseInstance?: SQLite.SQLiteDatabase) {
    const activeDb = databaseInstance || db;
    if (!activeDb) return;

    try {
      const result = await activeDb.getAllAsync<RegistroDescarte>(
        'SELECT * FROM descartes ORDER BY id DESC;'
      );
      setRegistros(result);
    } catch (error) {
      console.error('Erro ao carregar descartes:', error);
    }
  }

  // 3. CREATE / UPDATE: Salvar ou Editar Registro
  async function handleSalvarDescarte() {
    if (!material.trim() || !pesoKg.trim() || !ecoponto.trim()) {
      Alert.alert('Aviso', 'Preencha o material, o peso (KG) e o ecoponto!');
      return;
    }

    const pesoNumerico = parseFloat(pesoKg.replace(',', '.'));
    if (isNaN(pesoNumerico) || pesoNumerico <= 0) {
      Alert.alert('Aviso', 'O peso em KG deve ser um valor numérico válido.');
      return;
    }

    if (!db) return;

    try {
      if (idEditando !== null) {
        // UPDATE
        await db.runAsync(
          'UPDATE descartes SET material = ?, pesoKg = ?, ecoponto = ? WHERE id = ?;',
          [material.trim(), pesoNumerico, ecoponto.trim(), idEditando]
        );
        Alert.alert('Sucesso', 'Registro de descarte atualizado!');
      } else {
        // CREATE
        await db.runAsync(
          'INSERT INTO descartes (material, pesoKg, ecoponto) VALUES (?, ?, ?);',
          [material.trim(), pesoNumerico, ecoponto.trim()]
        );
        Alert.alert('Sucesso', 'Descarte registrado no banco local!');
      }

      limparFormulario();
      await carregarDescartes();
    } catch (error) {
      console.error('Erro ao salvar descarte:', error);
      Alert.alert('Erro', 'Ocorreu uma falha ao salvar o registro no SQLite.');
    }
  }

  // 4. DELETE: Remoção de Registro
  async function handleDeletarDescarte(id: number) {
    if (!db) return;

    Alert.alert(
      'Confirmar Exclusão',
      'Deseja realmente remover este registro de descarte?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await db.runAsync('DELETE FROM descartes WHERE id = ?;', [id]);
              Alert.alert('Removido', 'Registro excluído do banco de dados.');
              await carregarDescartes();
            } catch (error) {
              console.error('Erro ao deletar registro:', error);
              Alert.alert('Erro', 'Não foi possível excluir o registro.');
            }
          },
        },
      ]
    );
  }

  // Funções Auxiliares de Interface
  function prepararEdicao(item: RegistroDescarte) {
    setIdEditando(item.id);
    setMaterial(item.material);
    setPesoKg(item.pesoKg.toString());
    setEcoponto(item.ecoponto);
  }

  function limparFormulario() {
    setIdEditando(null);
    setMaterial('');
    setPesoKg('');
    setEcoponto('');
  }

  const totalKg = registros.reduce((acc, item) => acc + item.pesoKg, 0);

  if (loading) {
    return (
      <View style={SharedStyles.centerStateBox}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={SharedStyles.emptyStateText}>Carregando Banco de Dados Local...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={SharedStyles.primarySafeArea} edges={['top']}>
      {/* Cabeçalho padrão ReciclaSpot */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </Pressable>
        <View style={styles.headerTextBox}>
          <Text style={styles.headerTitle}>Histórico de Descartes</Text>
          <Text style={styles.headerSubtitle}>
            Total acumulado: {totalKg.toFixed(1)} KG (SQLite Offline)
          </Text>
        </View>
      </View>

      <View style={SharedStyles.roundedSheetWhite}>
        <View style={styles.content}>
          {/* Formulário de Cadastro */}
          <View style={styles.formContainer}>
            <TextInput
              style={styles.input}
              placeholder="Material (ex: Pilhas, Óleo, Plástico)"
              placeholderTextColor={Colors.textSecondary}
              value={material}
              onChangeText={setMaterial}
            />
            <TextInput
              style={styles.input}
              placeholder="Peso em KG (ex: 2.5)"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="numeric"
              value={pesoKg}
              onChangeText={setPesoKg}
            />
            <TextInput
              style={styles.input}
              placeholder="Nome do Ecoponto (ex: Ecoponto Centro)"
              placeholderTextColor={Colors.textSecondary}
              value={ecoponto}
              onChangeText={setEcoponto}
            />

            <TouchableOpacity
              style={[
                styles.button,
                idEditando !== null ? styles.buttonUpdate : styles.buttonAdd,
              ]}
              onPress={handleSalvarDescarte}>
              <Text style={styles.buttonText}>
                {idEditando !== null ? 'Atualizar Descarte' : 'Registrar Descarte'}
              </Text>
            </TouchableOpacity>

            {idEditando !== null && (
              <TouchableOpacity style={styles.buttonCancel} onPress={limparFormulario}>
                <Text style={styles.buttonCancelText}>Cancelar Edição</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.sectionTitle}>
            Descartes Armazenados ({registros.length})
          </Text>

          {/* Listagem com FlatList */}
          <FlatList
            data={registros}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemMaterial}>{item.material}</Text>
                  <Text style={styles.itemEcoponto}>{item.ecoponto}</Text>
                  <Text style={styles.itemPeso}>{item.pesoKg.toFixed(2)} KG</Text>
                </View>
                <View style={styles.actionsGroup}>
                  <TouchableOpacity onPress={() => prepararEdicao(item)}>
                    <Text style={styles.btnEdit}>Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeletarDescarte(item.id)}>
                    <Text style={styles.btnDelete}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                Nenhum descarte registrado no banco local.
              </Text>
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextBox: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: 13,
    color: Colors.white,
    opacity: 0.9,
    marginTop: 2,
  },
  content: {
    flex: 1,
    padding: 18,
  },
  formContainer: {
    backgroundColor: Colors.cardBackground,
    padding: 15,
    borderRadius: 16,
    marginBottom: 18,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  button: {
    padding: 13,
    borderRadius: 22,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonAdd: {
    backgroundColor: Colors.primary,
  },
  buttonUpdate: {
    backgroundColor: '#2563EB',
  },
  buttonCancel: {
    marginTop: 10,
    alignItems: 'center',
  },
  buttonCancelText: {
    color: Colors.textSecondary,
    fontWeight: '700',
    fontSize: 13,
  },
  buttonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemMaterial: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  itemEcoponto: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  itemPeso: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 4,
  },
  actionsGroup: {
    flexDirection: 'row',
    gap: 14,
  },
  btnEdit: {
    color: '#2563EB',
    fontWeight: '700',
  },
  btnDelete: {
    color: Colors.statusClosed,
    fontWeight: '700',
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textSecondary,
    marginTop: 24,
  },
});