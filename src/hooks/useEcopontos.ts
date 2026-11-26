import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MENSAGENS_REDE } from '@/constants/api';
import { ApiHttpError, isRequestCanceled } from '@/services/api';
import { ecopontoService } from '@/services/ecopontosService';
import { CategoriaResiduo, Coordenadas, PontoColeta } from '@/types';
import { calcularDistanciaKm, formatarDistanciaKm } from '@/utils/distancia';

interface UseEcopontosOptions {
  localizacaoUsuario?: Coordenadas | null;
}

/**
 * Hook responsável por carregar, filtrar e atualizar a lista de ecopontos da API.
 */
export function useEcopontos(options: UseEcopontosOptions = {}) {
  const { localizacaoUsuario } = options;

  const [ecopontos, setEcopontos] = useState<PontoColeta[]>([]);
  const [busca, setBusca] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<CategoriaResiduo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const carregarEcopontos = useCallback(
    async (modoRefresh: boolean = false) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (modoRefresh) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }
      setErro(null);

      try {
        const dados = await ecopontoService.listar({
          categoria: categoriaSelecionada,
          signal: controller.signal,
        });

        setEcopontos(dados);
      } catch (error) {
        if (isRequestCanceled(error)) {
          return;
        }
        const mensagem =
          error instanceof ApiHttpError ? error.message : MENSAGENS_REDE.ERRO_CONEXAO;
        setErro(mensagem);
      } finally {
        if (abortControllerRef.current === controller) {
          setCarregando(false);
          setAtualizando(false);
        }
      }
    },
    [categoriaSelecionada]
  );

  useEffect(() => {
    carregarEcopontos(false);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [carregarEcopontos]);

  const alternarCategoria = useCallback((categoria: CategoriaResiduo) => {
    setCategoriaSelecionada((anterior) => (anterior === categoria ? null : categoria));
  }, []);

  const recarregar = useCallback(() => {
    return carregarEcopontos(false);
  }, [carregarEcopontos]);

  const atualizarViaPullToRefresh = useCallback(() => {
    return carregarEcopontos(true);
  }, [carregarEcopontos]);

  const ecopontosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return ecopontos
      .filter((ponto) => {
        if (!termo) return true;
        return (
          ponto.nome.toLowerCase().includes(termo) ||
          ponto.endereco.toLowerCase().includes(termo) ||
          ponto.bairro.toLowerCase().includes(termo)
        );
      })
      .map((ponto) => {
        if (!localizacaoUsuario) return ponto;

        const distancia = calcularDistanciaKm(localizacaoUsuario, {
          latitude: ponto.latitude,
          longitude: ponto.longitude,
        });

        return {
          ...ponto,
          distanciaKm: formatarDistanciaKm(distancia),
        };
      });
  }, [busca, ecopontos, localizacaoUsuario]);

  return {
    ecopontos: ecopontosFiltrados,
    busca,
    setBusca,
    categoriaSelecionada,
    alternarCategoria,
    carregando,
    atualizando,
    erro,
    recarregar,
    atualizarViaPullToRefresh,
  };
}
