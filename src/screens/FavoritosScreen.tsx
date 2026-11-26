import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotaoSair } from '@/components/BotaoSair';
import { EcopontoCard } from '@/components/EcopontoCard';
import { Colors } from '@/constants/colors';
import { SharedStyles } from '@/constants/sharedStyles';
import { useFavoritos } from '@/hooks/useFavoritos';

export function FavoritosScreen() {
  const { favoritos, carregando, carregarFavoritos } = useFavoritos();

  useFocusEffect(
    useCallback(() => {
      carregarFavoritos();
    }, [carregarFavoritos])
  );

  return (
    <SafeAreaView style={SharedStyles.primarySafeArea} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Favoritos</Text>
          <Text style={styles.subtitle}>Seus pontos de coleta salvos (Offline)</Text>
        </View>
        <BotaoSair />
      </View>

      <View style={SharedStyles.roundedSheetWhite}>
        {carregando && favoritos.length === 0 ? (
          <View style={SharedStyles.centerStateBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={SharedStyles.emptyStateText}>Carregando pontos salvos...</Text>
          </View>
        ) : favoritos.length === 0 ? (
          <View style={SharedStyles.centerStateBox}>
            <Text style={SharedStyles.emptyStateText}>
              Você ainda não favoritou nenhum ecoponto.{'\n'}
              Acesse um ponto de coleta para salvar offline!
            </Text>
          </View>
        ) : (
          <FlatList
            data={favoritos}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={carregando}
                onRefresh={carregarFavoritos}
                colors={[Colors.primary]}
                tintColor={Colors.primary}
              />
            }
            renderItem={({ item }) => (
              <EcopontoCard
                item={item}
                onPress={() => router.push(`/detalhes/${item.id}`)}
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.white,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.white,
    opacity: 0.9,
    marginTop: 4,
  },
  listContent: {
    padding: 18,
  },
});
