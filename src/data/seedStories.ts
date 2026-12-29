import { Story, StoryPrompt } from '../types/story';
import heroBoardImage from '../assets/images/obsidian_studio_desk_1798566207630.jpg';

export const HERO_BOARD_IMAGE = heroBoardImage;

// Sin historias predeterminadas: el usuario empieza con un estudio completamente limpio.
export const SEED_STORIES: Story[] = [];

export const STORY_PROMPTS: StoryPrompt[] = [
  {
    id: 'prompt-cafe',
    title: 'La panadería de las seis',
    genre: 'Ficción contemporánea',
    setting: 'Barrio antiguo, otoño',
    logline:
      'Cada viernes aparece una receta escrita a mano bajo la puerta del obrador, y dos vecinos que apenas se conocían deciden descubrir quién las deja.',
  },
  {
    id: 'prompt-cartas',
    title: 'Cartas en el invernadero',
    genre: 'Misterio',
    setting: 'Casa de campo, primavera',
    logline:
      'Al restaurar un pequeño jardín familiar, una botánica encuentra un cuaderno con pistas que conectan a cuatro antiguos amigos de su abuela.',
  },
  {
    id: 'prompt-costa',
    title: 'El tren de la mañana',
    genre: 'Drama histórico',
    setting: 'Pueblo costero, años 60',
    logline:
      'Durante un viaje corto hacia el puerto, tres pasajeros descubren que sus maletas y sus recuerdos están unidos por una misma librería cerrada hace años.',
  },
];
