import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoSair } from '@/components/BotaoSair';
import { ErroConexao } from '@/components/ErroConexao';
import { MaterialIcones } from '@/components/MaterialIcones';
import { Colors } from '@/constants/colors';
import { SharedStyles } from '@/constants/sharedStyles';
import { useEcopontos } from '@/hooks/useEcopontos';
import { useFavoritos } from '@/hooks/useFavoritos';
import { useLocation } from '@/hooks/useLocation';
import { PontoColeta } from '@/types';

const POSICOES_PINS = [
  { top: '28%', left: '25%', color: Colors.primary },
  { top: '18%', left: '52%', color: Colors.badgePilha },
  { top: '34%', left: '66%', color: Colors.primary },
  { top: '26%', left: '78%', color: Colors.badgeOleo },
  { top: '42%', left: '38%', color: Colors.badgePilha },
  { top: '56%', left: '51%', color: Colors.primary },
] as const;

export function MapasScreen() {
  const { coordenadas } = useLocation();
  const { ecopontos, carregando, erro, recarregar } = useEcopontos({
    localizacaoUsuario: coordenadas,
  });
  const { favoritos, carregarFavoritos } = useFavoritos();
  const [pontoSelecionadoId, setPontoSelecionadoId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      carregarFavoritos();
    }, [carregarFavoritos])
  );

  const pontosCombinados = useMemo(() => {
    const mapa = new Map<string, PontoColeta>();
    ecopontos.forEach((ponto) => mapa.set(ponto.id, ponto));
    favoritos.forEach((ponto) => mapa.set(ponto.id, ponto));
    return Array.from(mapa.values());
  }, [ecopontos, favoritos]);

  useEffect(() => {
    if (!pontoSelecionadoId && pontosCombinados.length > 0) {
      setPontoSelecionadoId(pontosCombinados[0].id);
    }
  }, [pontoSelecionadoId, pontosCombinados]);

  const pontoAtivo = useMemo(() => {
    return (
      pontosCombinados.find((p) => p.id === pontoSelecionadoId) ??
      pontosCombinados[0] ??
      null
    );
  }, [pontoSelecionadoId, pontosCombinados]);

  if (carregando && pontosCombinados.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={SharedStyles.centerStateBox}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={SharedStyles.emptyStateText}>Carregando mapa de ecopontos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (erro && pontosCombinados.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ErroConexao mensagem={erro} onRetry={recarregar} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.mapCanvas}>
        <View style={[styles.road, { top: '30%', transform: [{ rotate: '-18deg' }] }]} />
        <View style={[styles.road, { top: '55%', transform: [{ rotate: '12deg' }] }]} />
        <View style={[styles.roadVertical, { left: '48%', transform: [{ rotate: '8deg' }] }]} />

        <Text style={styles.cityLabel}>São Paulo</Text>

        <View style={styles.userLocationOuter}>
          <View style={styles.userLocationInner} />
        </View>

        {pontosCombinados.map((ponto, index) => {
          const posicao = POSICOES_PINS[index % POSICOES_PINS.length];
          return (
            <Pressable
              key={ponto.id}
              style={[
                styles.pinWrapper,
                { top: posicao.top, left: posicao.left },
              ]}
              onPress={() => setPontoSelecionadoId(ponto.id)}>
              <Ionicons name="location" size={38} color={posicao.color} />
            </Pressable>
          );
        })}

        <View style={styles.topControls}>
          <Pressable style={styles.roundBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={Colors.textPrimary} />
          </Pressable>

          <View style={styles.rightControls}>
            <Pressable style={styles.roundBtn} onPress={() => router.push('/(tabs)')}>
              <Ionicons name="reorder-two" size={24} color={Colors.textPrimary} />
            </Pressable>
            <BotaoSair corFundo={Colors.white} />
          </View>
        </View>

        {pontoAtivo && (
          <View style={styles.bottomCard}>
            <Text style={styles.cardTitle}>{pontoAtivo.nome}</Text>

            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="location" size={14} color={Colors.statusClosed} />
                <Text style={styles.metaText}>{pontoAtivo.distanciaKm}</Text>
              </View>

              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
                <Text style={styles.metaText}>{pontoAtivo.horarioFuncionamento}</Text>
              </View>
            </View>

            <View style={styles.footerRow}>
              <MaterialIcones categorias={pontoAtivo.categoria} />

              <Pressable
                style={styles.detailButton}
                onPress={() => router.push(`/detalhes/${pontoAtivo.id}`)}>
                <Text style={styles.detailButtonText}>Ver Detalhes</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E5E7EB',
  },
  mapCanvas: {
    flex: 1,
    backgroundColor: '#EDF2F7',
    position: 'relative',
    overflow: 'hidden',
  },
  road: {
    position: 'absolute',
    width: '140%',
    height: 14,
    backgroundColor: Colors.white,
    left: '-20%',
  },
  roadVertical: {
    position: 'absolute',
    width: 14,
    height: '120%',
    backgroundColor: Colors.white,
    top: '-10%',
  },
  cityLabel: {
    position: 'absolute',
    top: '43%',
    left: '46%',
    fontSize: 22,
    fontWeight: '800',
    color: '#374151',
  },
  userLocationOuter: {
    position: 'absolute',
    top: '51%',
    left: '60%',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(37, 99, 235, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userLocationInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#2563EB',
    borderWidth: 2.5,
    borderColor: Colors.white,
  },
  pinWrapper: {
    position: 'absolute',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  bottomCard: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  detailButton: {
    backgroundColor: '#333333',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  detailButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
});
