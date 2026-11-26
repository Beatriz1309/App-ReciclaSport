export type CategoriaResiduo =
  | 'Eletrônicos'
  | 'Óleo Usado'
  | 'Pilhas/Baterias'
  | 'Recicláveis Gerais'
  | 'Medicamentos';

export type TipoUsuario = 'Cidadão' | 'Voluntário';

export type ImagemFonte = number | { uri: string } | string;

export interface Coordenadas {
  latitude: number;
  longitude: number;
}

export interface PontoColeta {
  id: string;
  nome: string;
  categoria: CategoriaResiduo[];
  endereco: string;
  bairro: string;
  distanciaKm: string;
  abertoAgora: boolean;
  horarioFuncionamento: string;
  latitude: number;
  longitude: number;
  imagemUri: ImagemFonte;
  telefoneContato: string;
  aceitaEntulho: boolean;
  favorito?: boolean;
}

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  tipo: TipoUsuario;
  pontosReciclagem: number;
  fotoPerfilUri?: ImagemFonte;
  materiaisParaDescarte: string[];
}

export interface CadastroUsuarioPayload {
  nome: string;
  email: string;
  senha: string;
  tipo: TipoUsuario;
  materiaisParaDescarte?: string[];
}

export interface FiltroEcopontosParams {
  material?: string;
  busca?: string;
}

export interface ResultadoValidacao {
  valido: boolean;
  erros: Record<string, string>;
}
