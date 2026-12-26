export type GamePhase = 'setup' | 'handoff' | 'play' | 'vote' | 'result';

export type CategoryId =
  | 'random'
  | 'movies'
  | 'people'
  | 'food'
  | 'places'
  | 'music'
  | 'life'
  | 'tv'
  | 'brands'
  | 'custom';

export interface WordEntry {
  id: string;
  word: string;
  hint: string;
  category: Exclude<CategoryId, 'random'>;
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  emoji: string;
}

export interface Player {
  id: string;
  name: string;
  colorIndex: number;
}

export interface GameSettings {
  impostorCount: number;
  selectedCategories: CategoryId[];
  anonymousVote: boolean;
  soundEnabled: boolean;
}

export interface RoundState {
  roundNumber: number;
  word: WordEntry;
  categoryMeta: CategoryMeta;
  impostorIds: string[];
  revealIndex: number;
  startingPlayerId: string;
  voterIndex: number;
  votes: Record<string, string>;
  mostVotedIds: string[];
  winner: 'civilians' | 'impostors' | null;
}
