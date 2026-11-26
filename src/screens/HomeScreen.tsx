import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoSair } from '@/components/BotaoSair';
import { EcopontoCard } from '@/components/EcopontoCard';
import { ErroConexao } from '@/components/ErroConexao';
import { Colors } from '@/constants/colors';
import { FILTROS_RAPIDOS_HOME } from '@/constants/materiais';
import { SharedStyles } from '@/constants/sharedStyles';
import { useEcopontos } from '@/hooks/useEcopontos';
import { useLocation } from '@/hooks/useLocation';

export function HomeScreen() {
  const [modoOffice, setModoOffice] = useState(false);
  const { coordenadas } = useLocation();
  const {
    ecopontos,
    busca,
    setBusca,
    categoriaSelecionada,
    alternarCategoria,
    carregando,
    atualizando,
    erro,
    recarregar,
    atualizarViaPullToRefresh,
  } = useEcopontos({ localizacaoUsuario: coordenadas });

  const renderConteudo = () => {
    if (carregando && !atualizando) {
      return (
        <View style={SharedStyles.centerStateBox}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={SharedStyles.emptyStateText}>Carregando ecopontos...</Text>
        </View>
      );
    }

    if (erro) {
      return <ErroConexao mensagem={erro} onRetry={recarregar} />;
    }

    return (
      <FlatList
        data={ecopontos}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          ecopontos.length === 0 && styles.emptyListContainer,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={atualizarViaPullToRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={SharedStyles.centerStateBox}>
            <Ionicons name="leaf-outline" size={44} color={Colors.textSecondary} />
            <Text style={SharedStyles.emptyStateText}>
              Nenhum ecoponto encontrado para os filtros atuais.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <EcopontoCard
            item={item}
            onPress={() => router.push(`/detalhes/${item.id}`)}
          />
        )}
      />
    );
  };

  return (
    <SafeAreaView style={SharedStyles.primarySafeArea} edges={['top']}>
      {modoOffice ? (
        <View style={styles.officeBanner}>
          <View style={styles.headerSpacer} />
          <Pressable
            style={styles.officeTextContainer}
            onPress={() => setModoOffice(false)}>
            <Text style={styles.officeTitle}>Modo Office Ativo</Text>
            <Text style={styles.officeSub}>Toque para voltar ao modo padrão</Text>
          </Pressable>
          <BotaoSair />
        </View>
      ) : (
        <View style={styles.header}>
          <View style={styles.topRow}>
            <Text style={styles.brand}>ReciclaSpot</Text>

            <View style={styles.headerIcons}>
              <Pressable
                style={styles.circleIcon}
                onPress={() => setModoOffice(true)}
                accessibilityLabel="Ativar Modo Office">
                <Ionicons name="briefcase" size={20} color="#2C62B5" />
              </Pressable>
              <Pressable
                style={styles.circleIcon}
                onPress={() => router.push('/(tabs)/perfil')}
                accessibilityLabel="Abrir perfil">
                <Ionicons name="notifications" size={20} color="#E6B83A" />
              </Pressable>
              <BotaoSair />
            </View>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#888" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar ecopontos ou materiais..."
              placeholderTextColor="#888"
              value={busca}
              onChangeText={setBusca}
            />
          </View>

          <View style={styles.filtersRow}>
            {FILTROS_RAPIDOS_HOME.map((filtro) => {
              const ativo = categoriaSelecionada === filtro.categoria;
              return (
                <Pressable
                  key={filtro.labelCurto}
                  onPress={() => alternarCategoria(filtro.categoria)}
                  style={[
                    styles.filterCard,
                    { backgroundColor: filtro.corBadge },
                    ativo && styles.filterCardActive,
                  ]}>
                  <Ionicons name={filtro.icone} size={24} color={Colors.white} />
                  <Text style={styles.filterLabel}>{filtro.labelCurto}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <View style={SharedStyles.roundedSheetWhite}>{renderConteudo()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 22,
  },
  headerSpacer: {
    width: 38,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  brand: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.white,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 8,
  },
  circleIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 22,
    paddingHorizontal: 14,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  filtersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 10,
  },
  filterCard: {
    flex: 1,
    height: 68,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  filterCardActive: {
    borderWidth: 2.5,
    borderColor: Colors.white,
  },
  filterLabel: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  officeBanner: {
    backgroundColor: Colors.navyOffice,
    paddingVertical: 22,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  officeTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  officeTitle: {
    color: Colors.white,
    fontSize: 19,
    fontWeight: '700',
  },
  officeSub: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 4,
  },
  listContent: {
    padding: 18,
    paddingBottom: 28,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
});
