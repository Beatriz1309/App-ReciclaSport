import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { CategoriaResiduo } from '@/types';

export interface MaterialConfig {
  categoria: CategoriaResiduo;
  labelCurto: string;
  labelDetalhe: string;
  corBadge: string;
  corIcone: string;
  icone: keyof typeof Ionicons.glyphMap;
  iconeDetalhe: keyof typeof Ionicons.glyphMap;
}

export const MATERIAIS_CONFIG: MaterialConfig[] = [
  {
    categoria: 'Pilhas/Baterias',
    labelCurto: 'Pilha',
    labelDetalhe: 'Pilhas e baterias',
    corBadge: Colors.badgePilha,
    corIcone: '#28A745',
    icone: 'battery-charging',
    iconeDetalhe: 'battery-charging',
  },
  {
    categoria: 'Óleo Usado',
    labelCurto: 'Óleo',
    labelDetalhe: 'Óleo de cozinha',
    corBadge: Colors.badgeOleo,
    corIcone: '#D93025',
    icone: 'water',
    iconeDetalhe: 'water',
  },
  {
    categoria: 'Eletrônicos',
    labelCurto: 'E-waste',
    labelDetalhe: 'Eletrônicos',
    corBadge: Colors.badgeEwaste,
    corIcone: '#222222',
    icone: 'phone-portrait',
    iconeDetalhe: 'laptop-outline',
  },
  {
    categoria: 'Recicláveis Gerais',
    labelCurto: 'Lâmpada',
    labelDetalhe: 'Recicláveis gerais',
    corBadge: Colors.badgeLampada,
    corIcone: '#E6B83A',
    icone: 'bulb',
    iconeDetalhe: 'bulb-outline',
  },
  {
    categoria: 'Medicamentos',
    labelCurto: 'Remédios',
    labelDetalhe: 'Medicamentos',
    corBadge: Colors.badgeOleo,
    corIcone: '#2C62B5',
    icone: 'medkit',
    iconeDetalhe: 'medkit-outline',
  },
];

export const FILTROS_RAPIDOS_HOME = MATERIAIS_CONFIG.slice(0, 4);
