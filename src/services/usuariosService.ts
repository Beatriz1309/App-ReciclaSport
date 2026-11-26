import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS, STORAGE_KEYS } from '@/constants/api';
import { api, criarAbortControllerComTimeout } from '@/services/api';
import { CadastroUsuarioPayload, Usuario } from '@/types';

/**
 * Serviço responsável pelo cadastro e persistência local do perfil do usuário.
 */
export class UsuarioService {
  /**
   * Envia o cadastro de um novo cidadão/voluntário para o servidor via POST /usuarios.
   */
  async cadastrar(
    payload: CadastroUsuarioPayload,
    signal?: AbortSignal
  ): Promise<Usuario> {
    const { controller, limparTimeout } = criarAbortControllerComTimeout();
    const signalAtivo = signal ?? controller.signal;

    try {
      const corpoRequisicao = {
        ...payload,
        pontosReciclagem: 0,
        materiaisParaDescarte: payload.materiaisParaDescarte ?? ['Recicláveis Gerais'],
      };

      const response = await api.post<Usuario>(API_ENDPOINTS.USUARIOS, corpoRequisicao, {
        signal: signalAtivo,
      });

      const usuarioCriado: Usuario = {
        id: response.data?.id ?? String(Date.now()),
        nome: response.data?.nome ?? payload.nome,
        email: response.data?.email ?? payload.email,
        tipo: response.data?.tipo ?? payload.tipo,
        pontosReciclagem: response.data?.pontosReciclagem ?? 0,
        fotoPerfilUri: response.data?.fotoPerfilUri,
        materiaisParaDescarte: response.data?.materiaisParaDescarte ??
          corpoRequisicao.materiaisParaDescarte,
      };

      await this.salvarUsuarioAtual(usuarioCriado);
      return usuarioCriado;
    } finally {
      limparTimeout();
    }
  }

  async obterUsuarioAtual(): Promise<Usuario | null> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEYS.USUARIO_ATUAL);
      if (!json) return null;
      return JSON.parse(json) as Usuario;
    } catch (error) {
      console.error('Erro ao ler usuário salvo:', error);
      return null;
    }
  }

  async salvarUsuarioAtual(usuario: Usuario): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USUARIO_ATUAL, JSON.stringify(usuario));
  }

  async limparUsuarioAtual(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.USUARIO_ATUAL);
  }
}

export const usuarioService = new UsuarioService();
