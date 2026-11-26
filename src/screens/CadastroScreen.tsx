import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MENSAGENS_REDE } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { SharedStyles } from '@/constants/sharedStyles';
import { ApiHttpError } from '@/services/api';
import { usuarioService } from '@/services/usuariosService';
import { TipoUsuario } from '@/types';
import { validarFormularioCadastro } from '@/utils/validacao';

export function CadastroScreen() {
  const [tipo, setTipo] = useState<TipoUsuario>('Cidadão');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [errosCampo, setErrosCampo] = useState<Record<string, string>>({});
  const [erroRede, setErroRede] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const handleCadastrar = async () => {
    const validacao = validarFormularioCadastro({ nome, email, senha, tipo });
    setErrosCampo(validacao.erros);

    if (!validacao.valido) {
      return;
    }

    setEnviando(true);
    setErroRede(null);

    try {
      await usuarioService.cadastrar({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        tipo,
      });

      Alert.alert('Cadastro concluído', 'Sua conta foi registrada com sucesso!', [
        { text: 'Continuar', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (error) {
      const mensagem =
        error instanceof ApiHttpError ? error.message : MENSAGENS_REDE.ERRO_CONEXAO;
      setErroRede(mensagem);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
          </Pressable>

          <Text style={styles.headerTitle}>Cadastro</Text>
          <Text style={styles.subtitle}>
            Crie sua conta para registrar descartes e acompanhar ecopontos.
          </Text>

          <View style={styles.roleContainer}>
            {(['Cidadão', 'Voluntário'] as TipoUsuario[]).map((opcao) => {
              const ativo = tipo === opcao;
              return (
                <Pressable
                  key={opcao}
                  onPress={() => setTipo(opcao)}
                  style={[
                    styles.roleButton,
                    ativo ? styles.roleActive : styles.roleInactive,
                  ]}>
                  <Text
                    style={[
                      styles.roleText,
                      ativo ? styles.roleTextActive : styles.roleTextInactive,
                    ]}>
                    {opcao}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Nome completo</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Seu nome"
              placeholderTextColor={Colors.textSecondary}
            />
            {errosCampo.nome && <Text style={styles.fieldError}>{errosCampo.nome}</Text>}

            <Text style={[styles.label, styles.spacingTop]}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="seu@email.com"
              placeholderTextColor={Colors.textSecondary}
            />
            {errosCampo.email && <Text style={styles.fieldError}>{errosCampo.email}</Text>}

            <Text style={[styles.label, styles.spacingTop]}>Senha</Text>
            <TextInput
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              placeholder="Mínimo 6 caracteres"
              placeholderTextColor={Colors.textSecondary}
            />
            {errosCampo.senha && <Text style={styles.fieldError}>{errosCampo.senha}</Text>}
          </View>

          {erroRede && (
            <View style={styles.networkErrorBox}>
              <Text style={styles.networkErrorText}>{erroRede}</Text>
            </View>
          )}

          <Pressable
            style={[
              SharedStyles.primaryPillButton,
              styles.submitButton,
              enviando && styles.disabledButton,
            ]}
            disabled={enviando}
            onPress={handleCadastrar}>
            {enviando ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text style={SharedStyles.primaryPillButtonText}>Finalizar Cadastro</Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 32,
    paddingVertical: 24,
    justifyContent: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.cardBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 26,
  },
  roleButton: {
    paddingVertical: 11,
    paddingHorizontal: 26,
    borderRadius: 22,
    minWidth: 126,
    alignItems: 'center',
  },
  roleActive: {
    backgroundColor: Colors.primary,
  },
  roleInactive: {
    backgroundColor: Colors.inputBackground,
  },
  roleText: {
    fontSize: 15,
    fontWeight: '700',
  },
  roleTextActive: {
    color: Colors.white,
  },
  roleTextInactive: {
    color: '#222222',
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 6,
    marginLeft: 4,
  },
  spacingTop: {
    marginTop: 14,
  },
  input: {
    backgroundColor: Colors.inputBackground,
    height: 46,
    borderRadius: 23,
    paddingHorizontal: 18,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  fieldError: {
    color: Colors.statusClosed,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 6,
  },
  networkErrorBox: {
    marginTop: 18,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
  },
  networkErrorText: {
    color: Colors.statusClosed,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  submitButton: {
    marginTop: 28,
    alignSelf: 'center',
    width: '86%',
  },
  disabledButton: {
    opacity: 0.7,
  },
});
