import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BotaoSair } from '@/components/BotaoSair';
import { ErroConexao } from '@/components/ErroConexao';
import { GOOGLE_MAPS_SEARCH_URL, MENSAGENS_REDE } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { MATERIAIS_CONFIG } from '@/constants/materiais';
import { SharedStyles } from '@/constants/sharedStyles';
import { useFavoritos } from '@/hooks/useFavoritos';
import { ApiHttpError, isRequestCanceled } from '@/services/api';
import { ecopontoService } from '@/services/ecopontosService';
import { getFavoritosOffline } from '@/services/favoritosStorage';
import { PontoColeta } from '@/types';

export function DetalhesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alternarFavorito, verificarFavorito } = useFavoritos();

  const [ponto, setPonto] = useState<PontoColeta | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [favoritado, setFavoritado] = useState(false);
  const [salvandoFavorito, setSalvandoFavorito] = useState(false);

  const carregarDetalhes = useCallback(async () => {
    if (!id) {
      setErro('Ecoponto não informado.');
      setCarregando(false);
      return;
    }

    const controller = new AbortController();
    setCarregando(true);
    setErro(null);

    try {
      const dados = await ecopontoService.buscarPorId(id, controller.signal);
      setPonto(dados);
      const jaFavoritado = await verificarFavorito(dados.id);
      setFavoritado(jaFavoritado);
    } catch (error) {
      if (isRequestCanceled(error)) return;

      // Se já estiver salvo nos favoritos offline, exibe a cópia local
      const salvosOffline = await getFavoritosOffline();
      const pontoOffline = salvosOffline.find((item) => item.id === id);

      if (pontoOffline) {
        setPonto(pontoOffline);
        setFavoritado(true);
      } else {
        const mensagem =
          error instanceof ApiHttpError ? error.message : MENSAGENS_REDE.ERRO_CONEXAO;
        setErro(mensagem);
      }
    } finally {
      setCarregando(false);
    }
  }, [id, verificarFavorito]);

  useEffect(() => {
    carregarDetalhes();
  }, [carregarDetalhes]);

  const handleToggleFavorito = async () => {
    if (!ponto || salvandoFavorito) return;

    setSalvandoFavorito(true);
    try {
      const novoEstado = await alternarFavorito(ponto);
      setFavoritado(novoEstado);

      Alert.alert(
        novoEstado ? 'Adicionado aos Favoritos' : 'Removido dos Favoritos',
        novoEstado
          ? 'Ecoponto salvo localmente! Você pode acessá-lo mesmo sem internet.'
          : 'Ecoponto removido da sua lista offline.'
      );
    } finally {
      setSalvandoFavorito(false);
    }
  };

  const abrirRotas = async () => {
    if (!ponto) return;
    const url = `${GOOGLE_MAPS_SEARCH_URL}${encodeURIComponent(
      `${ponto.latitude},${ponto.longitude}`
    )}`;

    try {
      if (Platform.OS === 'web') {
        window.open(url, '_blank');
      } else {
        await Linking.openURL(url);
      }
    } catch {
      Alert.alert(
        'Erro ao abrir o Google Maps',
        `Não foi possível abrir o navegador ou aplicativo do Maps.\n\nEndereço: ${ponto.endereco}`
      );
    }
  };

  if (carregando) {
    return (
      <View style={SharedStyles.centerStateBox}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={SharedStyles.emptyStateText}>Carregando detalhes do ecoponto...</Text>
      </View>
    );
  }

  if (erro || !ponto) {
    return (
      <View style={styles.container}>
        <Pressable style={styles.backButtonError} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </Pressable>
        <ErroConexao mensagem={erro ?? MENSAGENS_REDE.ERRO_CONEXAO} onRetry={carregarDetalhes} />
      </View>
    );
  }

  const materiaisAceitos = MATERIAIS_CONFIG.filter((mat) =>
    ponto.categoria.includes(mat.categoria)
  );

  return (
    <View style={styles.container}>
      <View style={styles.imageWrapper}>
        <Image
          source={typeof ponto.imagemUri === 'string' ? { uri: ponto.imagemUri } : ponto.imagemUri}
          style={styles.coverImage}
          contentFit="cover"
        />

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </Pressable>

        <View style={styles.logoutWrapper}>
          <BotaoSair />
        </View>
      </View>

      <ScrollView style={styles.sheet} contentContainerStyle={styles.sheetContent}>
        <Text style={styles.title}>{ponto.nome}</Text>

        <Pressable
          style={[
            styles.favoriteButton,
            favoritado ? styles.favoriteButtonActive : styles.favoriteButtonInactive,
          ]}
          onPress={handleToggleFavorito}>
          {salvandoFavorito ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Ionicons
                name={favoritado ? 'heart' : 'heart-outline'}
                size={20}
                color={favoritado ? Colors.white : Colors.primary}
              />
              <Text
                style={[
                  styles.favoriteButtonText,
                  favoritado ? styles.favoriteTextActive : styles.favoriteTextInactive,
                ]}>
                {favoritado ? 'Remover dos Favoritos' : 'Favoritar Ponto'}
              </Text>
            </>
          )}
        </Pressable>

        <Text style={styles.sectionLabel}>Endereço</Text>
        <Text style={styles.sectionValue}>
          {ponto.endereco} — {ponto.bairro}
        </Text>

        <Text style={styles.sectionLabel}>Horário de funcionamento</Text>
        <Text style={styles.sectionValue}>{ponto.horarioFuncionamento}</Text>

        <Text style={styles.sectionLabel}>Contato</Text>
        <Text style={styles.sectionValue}>{ponto.telefoneContato}</Text>

        <Text style={styles.sectionLabel}>Materiais Aceitos</Text>

        <View style={styles.materialsGrid}>
          {materiaisAceitos.map((material) => (
            <View key={material.categoria} style={styles.materialCard}>
              <Ionicons
                name={material.iconeDetalhe}
                size={30}
                color={material.corIcone}
              />
              <Text style={styles.materialText}>{material.labelDetalhe}</Text>
            </View>
          ))}
        </View>

        <Pressable style={styles.routeButton} onPress={abrirRotas}>
          <Text style={styles.routeButtonText}>Como chegar (rotas)</Text>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  imageWrapper: {
    height: 245,
    width: '100%',
    position: 'relative',
    backgroundColor: '#E5E7EB',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonError: {
    marginTop: 48,
    marginLeft: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.cardBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutWrapper: {
    position: 'absolute',
    top: 48,
    right: 16,
  },
  sheet: {
    flex: 1,
    backgroundColor: '#EFEFEF',
    marginTop: -22,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sheetContent: {
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 14,
  },
  favoriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  favoriteButtonInactive: {
    backgroundColor: Colors.white,
    borderColor: Colors.primary,
  },
  favoriteButtonActive: {
    backgroundColor: '#D93025',
    borderColor: '#D93025',
  },
  favoriteButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  favoriteTextInactive: {
    color: Colors.primary,
  },
  favoriteTextActive: {
    color: Colors.white,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 12,
  },
  sectionValue: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  materialsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 14,
  },
  materialCard: {
    width: '30%',
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  materialText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  routeButton: {
    marginTop: 28,
    backgroundColor: Colors.primary,
    borderRadius: 26,
    paddingVertical: 15,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  routeButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
