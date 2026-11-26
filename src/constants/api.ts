import { CategoriaResiduo } from '@/types';

/**
 * URL base da API RESTful do ReciclaSpot.
 * Em emulador Android, 10.0.2.2 aponta para o localhost da máquina hospedeira.
 * Em dispositivo físico, defina EXPO_PUBLIC_API_URL com o IP local ou domínio HTTPS.
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim() || 'http://10.0.2.2:3000';

/** Limite padrão de espera (8 segundos) para requisições de rede móveis. */
export const API_TIMEOUT_MS = 8000;

export const API_ENDPOINTS = {
  ECOPONTOS: '/ecopontos',
  USUARIOS: '/usuarios',
} as const;

export const STORAGE_KEYS = {
  FAVORITOS: '@reciclaspot:favoritos',
  USUARIO_ATUAL: '@reciclaspot:usuario_atual',
  FOTO_DESCARTE: '@reciclaspot:foto_descarte',
  QUILOS_DESCARTADOS: '@reciclaspot:quilos_descartados',
} as const;

export const MENSAGENS_REDE = {
  ERRO_CONEXAO: 'Erro ao carregar dados. Verifique sua conexão',
  ERRO_TIMEOUT: 'A conexão demorou mais que o esperado. Verifique sua internet.',
  TENTAR_NOVAMENTE: 'Tentar Novamente',
} as const;

export const GOOGLE_MAPS_SEARCH_URL = 'https://www.google.com/maps/search/?api=1&query=';

export const COORDENADAS_PADRAO = {
  latitude: -23.55052,
  longitude: -46.633308,
} as const;

export const RAIO_TERRA_KM = 6371;
export const INCREMENTO_DESCARTE_KG = 2;
export const SPLASH_DURATION_MS = 2500;
export const TAMANHO_MINIMO_SENHA = 6;
export const TAMANHO_MINIMO_NOME = 3;

export const CATEGORIA_PARA_PARAM_API: Record<CategoriaResiduo, string> = {
  'Eletrônicos': 'eletronico',
  'Óleo Usado': 'oleo',
  'Pilhas/Baterias': 'pilha',
  'Recicláveis Gerais': 'reciclavel',
  'Medicamentos': 'medicamento',
};
