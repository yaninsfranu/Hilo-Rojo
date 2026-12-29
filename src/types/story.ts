export type AppView =
  | 'inicio'
  | 'telarana'
  | 'personajes'
  | 'tramas'
  | 'capitulos'
  | 'logros';

export type ThemeMode = 'light' | 'dark';

export type AccentPaletteId =
  | 'cobalto'
  | 'oro'
  | 'grafito'
  | 'esmeralda'
  | 'zafiro'
  | 'cobre';

export interface AccentPaletteMeta {
  id: AccentPaletteId;
  name: string;
  swatchLight: string;
  swatchDark: string;
  bgPreviewLight: string;
  bgPreviewDark: string;
}

export const ACCENT_PALETTES: AccentPaletteMeta[] = [
  {
    id: 'cobalto',
    name: 'Cobalto',
    swatchLight: '#1F5FD1',
    swatchDark: '#4C8DFF',
    bgPreviewLight: '#F5F7FA',
    bgPreviewDark: '#0B0E14',
  },
  {
    id: 'oro',
    name: 'Oro',
    swatchLight: '#8A6518',
    swatchDark: '#D4A84F',
    bgPreviewLight: '#F7F6F2',
    bgPreviewDark: '#0D0C0B',
  },
  {
    id: 'grafito',
    name: 'Grafito',
    swatchLight: '#1A1D24',
    swatchDark: '#E4E8F0',
    bgPreviewLight: '#F6F6F7',
    bgPreviewDark: '#0C0D10',
  },
  {
    id: 'esmeralda',
    name: 'Esmeralda',
    swatchLight: '#136F4E',
    swatchDark: '#34C78F',
    bgPreviewLight: '#F3F7F6',
    bgPreviewDark: '#0A100F',
  },
  {
    id: 'zafiro',
    name: 'Zafiro',
    swatchLight: '#16618F',
    swatchDark: '#56B4E9',
    bgPreviewLight: '#F3F6FA',
    bgPreviewDark: '#0A0F16',
  },
  {
    id: 'cobre',
    name: 'Cobre',
    swatchLight: '#9B4721',
    swatchDark: '#E0865A',
    bgPreviewLight: '#F7F4F2',
    bgPreviewDark: '#100C0B',
  },
];

export type StoryStatus = 'Borrador' | 'En desarrollo' | 'Revisión' | 'Terminada';

export type CharacterRole =
  | 'Protagonista'
  | 'Antagonista'
  | 'Aliado'
  | 'Confidente'
  | 'Testigo'
  | 'Secundario';

export type RelationType =
  | 'alianza'
  | 'familia'
  | 'amor'
  | 'tension'
  | 'secreto'
  | 'deuda';

export type RelationIntensity = 'Sutil' | 'Fuerte' | 'Central';

export type PlotCategory =
  | 'Trama principal'
  | 'Subtrama'
  | 'Misterio'
  | 'Arco personal';

export type BeatStage =
  | 'Inicio'
  | 'Detonante'
  | 'Desarrollo'
  | 'Giro'
  | 'Clímax'
  | 'Desenlace';

export type ChapterStatus = 'Idea' | 'En curso' | 'Escrito';

export interface Chapter {
  id: string;
  number: number;
  title: string;
  summary: string;
  status: ChapterStatus;
  content: string;
  characterIds: string[];
  plotIds: string[];
  plotNotes?: string;
}

export interface WritingProgress {
  dailyWords: Record<string, number>; // YYYY-MM-DD -> words written/logged
  dailyGoal: number;
}

export interface Character {
  id: string;
  name: string;
  alias?: string;
  role: CharacterRole;
  occupation: string;
  age?: string;
  image?: string;
  avatarTone: string;
  facade: string;
  truth: string;
  desire: string;
  flaw: string;
  voiceNote: string;
  notes: string;
  x: number;
  y: number;
}

export interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  type: RelationType;
  label: string;
  tag?: string;
  color?: string;
  lineStyle?: ThreadLineStyle;
  detail: string;
  intensity: RelationIntensity;
  directed: boolean;
}

export type ThreadLineStyle = 'solid' | 'dashed' | 'dotted';

export const THREAD_COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: 'Cobalto', hex: '#4C8DFF' },
  { name: 'Oro', hex: '#D4A84F' },
  { name: 'Esmeralda', hex: '#34C78F' },
  { name: 'Coral', hex: '#E0705A' },
  { name: 'Zafiro', hex: '#56B4E9' },
  { name: 'Amatista', hex: '#A586E8' },
  { name: 'Rosa', hex: '#DC7298' },
  { name: 'Cobre', hex: '#D68956' },
  { name: 'Plata', hex: '#9AA3B5' },
  { name: 'Marfil', hex: '#DCD8CE' },
];

export interface PlotBeat {
  id: string;
  stage: BeatStage;
  title: string;
  summary: string;
  clue?: string;
  tension: number; // 1 to 10
  characterIds: string[];
  completed: boolean;
}

export interface PlotArc {
  id: string;
  title: string;
  category: PlotCategory;
  question: string;
  summary: string;
  status: 'Activa' | 'En pausa' | 'Resuelta';
  characterIds: string[];
  beats: PlotBeat[];
}

export interface BoardNote {
  id: string;
  text: string;
  x: number;
  y: number;
  tone: 'paper' | 'sage' | 'sand';
}

export interface Story {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  status: StoryStatus;
  logline: string;
  setting: string;
  coverImage?: string;
  coverTone: string;
  updatedAt: string;
  updatedTimestamp?: number;
  characters: Character[];
  connections: Connection[];
  plots: PlotArc[];
  chapters?: Chapter[];
  notes: BoardNote[];
}

export interface StoryPrompt {
  id: string;
  title: string;
  genre: string;
  setting: string;
  logline: string;
}

export const RELATION_META: Record<
  RelationType,
  {
    label: string;
    lightColor: string;
    darkColor: string;
    dash?: string;
  }
> = {
  alianza: {
    label: 'Amistad',
    lightColor: '#1F5FD1',
    darkColor: '#4C8DFF',
  },
  familia: {
    label: 'Familia',
    lightColor: '#136F4E',
    darkColor: '#34C78F',
  },
  amor: {
    label: 'Afecto',
    lightColor: '#9E3E59',
    darkColor: '#DC7298',
  },
  tension: {
    label: 'Conflicto',
    lightColor: '#9B4721',
    darkColor: '#E0705A',
  },
  secreto: {
    label: 'Secreto',
    lightColor: '#8A6518',
    darkColor: '#D4A84F',
    dash: '6 5',
  },
  deuda: {
    label: 'Vínculo',
    lightColor: '#505B6E',
    darkColor: '#9AA3B5',
    dash: '3 4',
  },
};

export const CHARACTER_ROLES: CharacterRole[] = [
  'Protagonista',
  'Aliado',
  'Confidente',
  'Antagonista',
  'Testigo',
  'Secundario',
];

export const STORY_GENRES = [
  'Ficción contemporánea',
  'Fantasía',
  'Fantasía urbana',
  'Ciencia ficción',
  'Misterio',
  'Novela negra / Policial',
  'Romance',
  'Drama',
  'Drama histórico',
  'Aventura',
  'Suspense',
  'Realismo mágico',
  'Costumbrista / Cotidiano',
  'Juvenil',
  'Comedia',
  'Distopía',
  'Terror',
  'Cuentos / Relatos',
  'Poesía / Prosa poética',
  'Ensayo / Crónica',
  'Otro',
];

export const AVATAR_TONES = [
  { id: 'cobalto', bg: '#204073', text: '#F2F4F8' },
  { id: 'oro', bg: '#5E4B22', text: '#F7F4EA' },
  { id: 'grafito', bg: '#2B3240', text: '#F2F4F8' },
  { id: 'esmeralda', bg: '#1B4D3D', text: '#EEF7F4' },
  { id: 'zafiro', bg: '#1E4663', text: '#EFF6FC' },
  { id: 'cobre', bg: '#593324', text: '#F7F0EC' },
];
