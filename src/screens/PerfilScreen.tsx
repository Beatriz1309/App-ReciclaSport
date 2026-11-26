import { BotaoSair } from '@/components/BotaoSair';
import { INCREMENTO_DESCARTE_KG, STORAGE_KEYS } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { SharedStyles } from '@/constants/sharedStyles';
import { usuarioService } from '@/services/usuariosService';
import { Usuario } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const USUARIO_CONVIDADO: Usuario = {
  id: 'visitante',
  nome: 'Cidadão ReciclaSpot',
  email: 'visitante@reciclaspot.gov.br',
  tipo: 'Cidadão',
  pontosReciclagem: 0,
  materiaisParaDescarte: ['Recicláveis Gerais'],
};

export function PerfilScreen() {
  const [usuario, setUsuario] = useState<Usuario>(USUARIO_CONVIDADO);
  const [quilosDescartados, setQuilosDescartados] = useState(0);
  const [fotoDescarteUri, setFotoDescarteUri] = useState<string | null>(null);
  const [carregandoCamera, setCarregandoCamera] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const carregarDadosPerfil = async () => {
        try {
          const [usuarioSalvo, fotoSalva, kgSalvos] = await Promise.all([
            usuarioService.obterUsuarioAtual(),
            AsyncStorage.getItem(STORAGE_KEYS.FOTO_DESCARTE),
            AsyncStorage.getItem(STORAGE_KEYS.QUILOS_DESCARTADOS),
          ]);

          if (usuarioSalvo) {
            setUsuario(usuarioSalvo);
          }
          if (fotoSalva) {
            setFotoDescarteUri(fotoSalva);
          }
          if (kgSalvos) {
            setQuilosDescartados(Number(kgSalvos));
          } else if (usuarioSalvo) {
            setQuilosDescartados(usuarioSalvo.pontosReciclagem);
          }
        } catch (error) {
          console.error('Erro ao ler dados do perfil:', error);
        }
      };

      carregarDadosPerfil();
    }, [])
  );

  const abrirCamera = async () => {
    setCarregandoCamera(true);
    try {
      const permissao = await ImagePicker.requestCameraPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Precisamos de acesso à câmera para fotografar os materiais recicláveis.'
        );
        return;
      }

      const resultado = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!resultado.canceled && resultado.assets.length > 0) {
        const uri = resultado.assets[0].uri;
        setFotoDescarteUri(uri);
        await AsyncStorage.setItem(STORAGE_KEYS.FOTO_DESCARTE, uri);
      }
    } finally {
      setCarregandoCamera(false);
    }
  };

  const registrarDescarte = async () => {
    if (!fotoDescarteUri) {
      Alert.alert(
        'Foto obrigatória',
        'Toque no ícone da câmera para tirar uma foto do material antes de registrar o descarte.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Abrir Câmera', onPress: abrirCamera },
        ]
      );
      return;
    }

    const novoTotal = quilosDescartados + INCREMENTO_DESCARTE_KG;
    setQuilosDescartados(novoTotal);
    await AsyncStorage.setItem(STORAGE_KEYS.QUILOS_DESCARTADOS, String(novoTotal));

    Alert.alert(
      'Descarte Registrado!',
      `Foto comprovada com sucesso. +${INCREMENTO_DESCARTE_KG} KG adicionados ao seu contador!`
    );
  };

  return (
    <SafeAreaView style={SharedStyles.primarySafeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerSpacer} />
          <Text style={styles.headerTitle}>Perfil</Text>
          <BotaoSair />
        </View>

        {usuario.fotoPerfilUri ? (
          <Image
            source={
              typeof usuario.fotoPerfilUri === 'string'
                ? { uri: usuario.fotoPerfilUri }
                : usuario.fotoPerfilUri
            }
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatarFallback}>
            <Ionicons name="person" size={44} color={Colors.primary} />
          </View>
        )}

        <Text style={styles.userName}>{usuario.nome}</Text>
        <Text style={styles.userEmail}>{usuario.email}</Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{usuario.tipo}</Text>
        </View>
      </View>

      <ScrollView style={styles.sheet} contentContainerStyle={styles.sheetContent}>
        <View style={styles.statsRow}>
          <View style={styles.statBlock}>
            <Text style={styles.kgValue}>{quilosDescartados} KG</Text>
            <Text style={styles.statLabel}>
              Contador de{'\n'}descartes{'\n'}conscientes
            </Text>
          </View>

          <View style={styles.statBlock}>
            <Text style={styles.materialsHeader}>
              Materiais que{'\n'}serão descartados
            </Text>
            {usuario.materiaisParaDescarte.map((mat) => (
              <Text key={mat} style={styles.materialItem}>
                {mat}
              </Text>
            ))}
          </View>
        </View>

        {carregandoCamera ? (
          <View style={styles.cameraCircle}>
            <ActivityIndicator size="large" color={Colors.white} />
          </View>
        ) : fotoDescarteUri ? (
          <View style={styles.previewWrapper}>
            <Image source={{ uri: fotoDescarteUri }} style={styles.previewImage} />
            <Pressable style={styles.retakeButton} onPress={abrirCamera}>
              <Ionicons name="camera-reverse-outline" size={16} color={Colors.white} />
              <Text style={styles.retakeText}>Tirar outra foto</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            style={styles.cameraCircle}
            onPress={abrirCamera}
            accessibilityLabel="Abrir câmera para fotografar descarte">
            <Ionicons name="camera-outline" size={44} color={Colors.textPrimary} />
          </Pressable>
        )}

        <Pressable style={styles.registerButton} onPress={registrarDescarte}>
          <Text style={styles.registerButtonText}>Registrar Novo Descarte</Text>
        </Pressable>

        <Pressable
          style={styles.historyButton}
          onPress={() => router.push('/descartes-sqlite' as any)}>
          <Ionicons name="list-outline" size={20} color={Colors.primary} />
          <Text style={styles.historyButtonText}>Histórico de Descartes (SQLite)</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 24,
  },
  headerSpacer: {
    width: 38,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  avatarFallback: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: Colors.white,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: 10,
  },
  userEmail: {
    fontSize: 12,
    color: Colors.white,
    marginTop: 2,
    opacity: 0.9,
  },
  badge: {
    backgroundColor: Colors.inputBackground,
    paddingHorizontal: 22,
    paddingVertical: 5,
    borderRadius: 14,
    marginTop: 8,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sheet: {
    flex: 1,
    backgroundColor: '#EFEFEF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sheetContent: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 36,
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
  },
  statBlock: {
    alignItems: 'center',
    flex: 1,
  },
  kgValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  materialsHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 18,
  },
  materialItem: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: 4,
  },
  cameraCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  previewWrapper: {
    alignItems: 'center',
    marginTop: 22,
    gap: 8,
  },
  previewImage: {
    width: 140,
    height: 105,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333333',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 5,
  },
  retakeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '600',
  },
  registerButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 15,
    paddingHorizontal: 32,
    borderRadius: 25,
    marginTop: 24,
    width: '88%',
    alignItems: 'center',
  },
  registerButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginTop: 12,
    width: '88%',
  },
  historyButtonText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});