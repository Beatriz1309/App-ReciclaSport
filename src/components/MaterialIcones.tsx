import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { MATERIAIS_CONFIG } from '@/constants/materiais';
import { CategoriaResiduo } from '@/types';

interface MaterialIconesProps {
  categorias: CategoriaResiduo[];
  size?: number;
}

/**
 * Renderiza os ícones dos materiais aceitos por um ecoponto.
 */
export function MaterialIcones({ categorias, size = 16 }: MaterialIconesProps) {
  const itensVisiveis = MATERIAIS_CONFIG.filter((item) =>
    categorias.includes(item.categoria)
  );

  return (
    <View style={styles.row}>
      {itensVisiveis.map((item) => (
        <Ionicons
          key={item.categoria}
          name={item.iconeDetalhe}
          size={size}
          color={item.corIcone}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
});
