import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MENSAGENS_REDE } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { SharedStyles } from '@/constants/sharedStyles';

interface ErroConexaoProps {
  mensagem?: string;
  onRetry: () => void;
}

/**
 * Componente visual exibido quando ocorre falha de rede ou timeout na API.
 */
export function ErroConexao({
  mensagem = MENSAGENS_REDE.ERRO_CONEXAO,
  onRetry,
}: ErroConexaoProps) {
  return (
    <View style={SharedStyles.centerStateBox}>
      <Ionicons name="cloud-offline-outline" size={48} color={Colors.statusClosed} />
      <Text style={styles.title}>{MENSAGENS_REDE.ERRO_CONEXAO}</Text>
      {mensagem !== MENSAGENS_REDE.ERRO_CONEXAO && (
        <Text style={styles.subtitle}>{mensagem}</Text>
      )}
      <Pressable
        style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
        onPress={onRetry}>
        <Ionicons name="refresh" size={18} color={Colors.white} />
        <Text style={styles.retryText}>{MENSAGENS_REDE.TENTAR_NOVAMENTE}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  retryButton: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 22,
  },
  retryText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
