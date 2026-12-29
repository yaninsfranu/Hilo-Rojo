export type AppView =
  | 'inicio'
  | 'telarana'
  | 'personajes'
  | 'tramas'
  | 'capitulos'
  | 'logros';

export type ThemeMode = 'light' | 'dark';

export type AccentPaletteId =
  | 'bosque'
  | 'oceano'
  | 'terracota'
  | 'ciruela'
  | 'ambar'
  | 'rosa';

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
    id: 'bosque',
    name: 'Bosque',
    swatchLight: '#1D5C43',
    swatchDark: '#7DD3A6',
    bgPreviewLight: '#F4F1EA',
    bgPreviewDark: '#121210',
  },
  {
    id: 'oceano',
    name: 'Océano',
    swatchLight: '#1D5682',
    swatchDark: '#7EC3F0',
    bgPreviewLight: '#EEF3F7',
    bgPreviewDark: '#0F1419',
  },
  {
    id: 'terracota',
    name: 'Terracota',
    swatchLight: '#A63D20',
    swatchDark: '#F29B7C',
    bgPreviewLight: '#F7EFE9',
    bgPreviewDark: '#16110E',
  },
  {
    id: 'ciruela',
    name: 'Ciruela',
    swatchLight: '#6C3568',
    swatchDark: '#DAA0D7',
    bgPreviewLight: '#F4EFF5',
    bgPreviewDark: '#151017',
  },
  {
    id: 'ambar',
    name: 'Ámbar',
    swatchLight: '#8F560C',
    swatchDark: '#F0BC65',
    bgPreviewLight: '#F7F2E6',
    bgPreviewDark: '#15120C',
  },
  {
    id: 'rosa',
    name: 'Rosa',
    swatchLight: '#9B3353',
    swatchDark: '#EEA0B9',
    bgPreviewLight: '#F7EFF2',
    bgPreviewDark: '#161013',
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
  { name: 'Salvia', hex: '#1E5B42' },
  { name: 'Río', hex: '#255B7A' },
  { name: 'Arcilla', hex: '#A23B22' },
  { name: 'Ocre', hex: '#9A5B12' },
  { name: 'Rosa seco', hex: '#9E3E59' },
  { name: 'Ciruela', hex: '#6B3E63' },
  { name: 'Oliva', hex: '#4E5E2A' },
  { name: 'Cacao', hex: '#5C402D' },
  { name: 'Índigo', hex: '#374B7D' },
  { name: 'Piedra', hex: '#524C42' },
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
    lightColor: '#1E5B42',
    darkColor: '#7CD0A1',
  },
  familia: {
    label: 'Familia',
    lightColor: '#255B7A',
    darkColor: '#7AC0E0',
  },
  amor: {
    label: 'Afecto',
    lightColor: '#9E3E59',
    darkColor: '#E392A7',
  },
  tension: {
    label: 'Conflicto',
    lightColor: '#A23B22',
    darkColor: '#EC8F75',
  },
  secreto: {
    label: 'Secreto',
    lightColor: '#9A5B12',
    darkColor: '#ECB361',
    dash: '6 5',
  },
  deuda: {
    label: 'Vínculo',
    lightColor: '#524C42',
    darkColor: '#C2B8A8',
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
  { id: 'sage', bg: '#2E5943', text: '#FAF6EE' },
  { id: 'river', bg: '#2F5569', text: '#F4F8FA' },
  { id: 'clay', bg: '#854B31', text: '#FCF7F2' },
  { id: 'olive', bg: '#4D5933', text: '#F8F7F0' },
  { id: 'plum', bg: '#6B4251', text: '#FBF4F7' },
  { id: 'sand', bg: '#635440', text: '#FAF6EE' },
];
