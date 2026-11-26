import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { SharedStyles } from '@/constants/sharedStyles';
import { usuarioService } from '@/services/usuariosService';
import { TipoUsuario } from '@/types';
import { validarFormularioLogin } from '@/utils/validacao';

export function LoginScreen() {
  const [perfilTipo, setPerfilTipo] = useState<TipoUsuario>('Cidadão');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erroForm, setErroForm] = useState<string | null>(null);

  const handleEntrar = async () => {
    const validacao = validarFormularioLogin(email, senha);
    if (!validacao.valido) {
      const primeiraMensagem = Object.values(validacao.erros)[0];
      setErroForm(primeiraMensagem);
      return;
    }

    setErroForm(null);
    await usuarioService.salvarUsuarioAtual({
      id: `local-${Date.now()}`,
      nome: email.split('@')[0] || 'Cidadão ReciclaSpot',
      email: email.trim(),
      tipo: perfilTipo,
      pontosReciclagem: 0,
      materiaisParaDescarte: ['Recicláveis Gerais'],
    });

    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}>
        <Text style={styles.headerTitle}>Login</Text>

        <View style={styles.roleContainer}>
          {(['Cidadão', 'Voluntário'] as TipoUsuario[]).map((tipo) => {
            const ativo = perfilTipo === tipo;
            return (
              <Pressable
                key={tipo}
                onPress={() => setPerfilTipo(tipo)}
                style={[
                  styles.roleButton,
                  ativo ? styles.roleActive : styles.roleInactive,
                ]}>
                <Text
                  style={[
                    styles.roleText,
                    ativo ? styles.roleTextActive : styles.roleTextInactive,
                  ]}>
                  {tipo}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="seu@email.com"
            placeholderTextColor={Colors.textSecondary}
          />

          <Text style={[styles.label, styles.passwordLabel]}>Senha</Text>
          <TextInput
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            placeholder="******"
            placeholderTextColor={Colors.textSecondary}
          />

          {erroForm && <Text style={styles.errorText}>{erroForm}</Text>}
        </View>

        <View style={styles.actions}>
          <Pressable
            style={[SharedStyles.primaryPillButton, styles.loginButton]}
            onPress={handleEntrar}>
            <Text style={styles.loginButtonText}>Entrar</Text>
          </Pressable>

          <Pressable onPress={() => router.push('./cadastro')}>
            <Text style={styles.registerText}>Cadastra-se</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  container: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 42,
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 36,
  },
  roleButton: {
    paddingVertical: 11,
    paddingHorizontal: 28,
    borderRadius: 22,
    minWidth: 130,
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
  passwordLabel: {
    marginTop: 18,
  },
  input: {
    backgroundColor: Colors.inputBackground,
    height: 46,
    borderRadius: 23,
    paddingHorizontal: 18,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  errorText: {
    color: Colors.statusClosed,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
    marginLeft: 4,
  },
  actions: {
    alignItems: 'center',
    marginTop: 34,
    gap: 14,
  },
  loginButton: {
    width: '82%',
  },
  loginButtonText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '700',
  },
  registerText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});
