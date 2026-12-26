import { CategoryMeta, WordEntry } from '../types';
import { SCREEN_WORDS } from './packsScreen';
import { WORLD_WORDS } from './packsWorld';
import { LIVING_WORDS } from './packsLiving';

export const CATEGORIES: CategoryMeta[] = [
  { id: 'random', name: 'Random', emoji: '🎲' },
  { id: 'movies', name: 'Movies', emoji: '🎬' },
  { id: 'people', name: 'People', emoji: '🧑‍🎤' },
  { id: 'food', name: 'Food', emoji: '🥟' },
  { id: 'places', name: 'Places', emoji: '🌍' },
  { id: 'music', name: 'Music', emoji: '🎵' },
  { id: 'life', name: 'Life & Vibes', emoji: '🪔' },
  { id: 'tv', name: 'TV & 2000s', emoji: '📺' },
  { id: 'brands', name: 'Brands & Apps', emoji: '📱' },
  { id: 'custom', name: 'Custom', emoji: '✨' },
];

export const BUILTIN_WORDS: WordEntry[] = [
  ...SCREEN_WORDS,
  ...WORLD_WORDS,
  ...LIVING_WORDS,
];
