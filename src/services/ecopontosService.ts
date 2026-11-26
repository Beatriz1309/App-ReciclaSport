import { API_ENDPOINTS, CATEGORIA_PARA_PARAM_API } from '@/constants/api';
import { api, criarAbortControllerComTimeout } from '@/services/api';
import { CategoriaResiduo, PontoColeta } from '@/types';

export interface ListarEcopontosOptions {
  categoria?: CategoriaResiduo | null;
  signal?: AbortSignal;
}

/**
 * Serviço responsável pela comunicação com os endpoints de ecopontos da API.
 */
export class EcopontoService {
  /**
   * Lista os ecopontos do servidor, com suporte opcional a filtro ?material=...
   */
  async listar(options: ListarEcopontosOptions = {}): Promise<PontoColeta[]> {
    const { categoria, signal } = options;
    const params: Record<string, string> = {};

    if (categoria) {
      params.material = CATEGORIA_PARA_PARAM_API[categoria];
    }

    const { controller, limparTimeout } = criarAbortControllerComTimeout();
    const signalAtivo = signal ?? controller.signal;

    try {
      const response = await api.get<PontoColeta[]>(API_ENDPOINTS.ECOPONTOS, {
        params,
        signal: signalAtivo,
      });

      return Array.isArray(response.data) ? response.data : [];
    } finally {
      limparTimeout();
    }
  }

  /**
   * Busca os dados completos de um ecoponto específico pelo seu identificador.
   */
  async buscarPorId(id: string, signal?: AbortSignal): Promise<PontoColeta> {
    const { controller, limparTimeout } = criarAbortControllerComTimeout();
    const signalAtivo = signal ?? controller.signal;

    try {
      const response = await api.get<PontoColeta>(`${API_ENDPOINTS.ECOPONTOS}/${id}`, {
        signal: signalAtivo,
      });

      return response.data;
    } finally {
      limparTimeout();
    }
  }
}

export const ecopontoService = new EcopontoService();
