import { BUILTIN_WORDS, CATEGORIES } from '../data/nepaliWords';
import { CategoryId, CategoryMeta, Player, RoundState, WordEntry } from '../types';

export const PLAYER_AVATAR_GRADIENTS = [
  'from-emerald-500 to-teal-600',
  'from-rose-500 to-red-600',
  'from-teal-400 to-emerald-600',
  'from-red-500 to-rose-700',
  'from-green-500 to-emerald-700',
  'from-pink-500 to-rose-600',
  'from-cyan-500 to-teal-600',
  'from-orange-500 to-red-600',
];

export const DEFAULT_PLAYERS: Player[] = [
  { id: 'p-1', name: 'Aarav', colorIndex: 0 },
  { id: 'p-2', name: 'Prakriti', colorIndex: 1 },
  { id: 'p-3', name: 'Sujan', colorIndex: 2 },
  { id: 'p-4', name: 'Anisha', colorIndex: 3 },
];

export function maxImpostorsFor(playerCount: number): number {
  if (playerCount <= 4) return 1;
  if (playerCount <= 7) return 2;
  return 3;
}

export function getWordPool(
  selectedCategories: CategoryId[],
  customWords: WordEntry[]
): WordEntry[] {
  const allWords = [...BUILTIN_WORDS, ...customWords];
  if (
    selectedCategories.length === 0 ||
    selectedCategories.includes('random')
  ) {
    return allWords;
  }
  const filtered = allWords.filter((w) =>
    selectedCategories.includes(w.category)
  );
  return filtered.length > 0 ? filtered : allWords;
}

export function pickRandomWord(
  pool: WordEntry[],
  usedWordIds: string[]
): { word: WordEntry; resetUsed: boolean } {
  const fresh = pool.filter((w) => !usedWordIds.includes(w.id));
  if (fresh.length > 0) {
    const picked = fresh[Math.floor(Math.random() * fresh.length)];
    return { word: picked, resetUsed: false };
  }
  const picked = pool[Math.floor(Math.random() * pool.length)];
  return { word: picked, resetUsed: true };
}

export function createRound(params: {
  roundNumber: number;
  players: Player[];
  impostorCount: number;
  selectedCategories: CategoryId[];
  customWords: WordEntry[];
  usedWordIds: string[];
}): { round: RoundState; resetUsed: boolean } {
  const {
    roundNumber,
    players,
    impostorCount,
    selectedCategories,
    customWords,
    usedWordIds,
  } = params;

  const pool = getWordPool(selectedCategories, customWords);
  const { word, resetUsed } = pickRandomWord(pool, usedWordIds);

  const categoryMeta: CategoryMeta =
    CATEGORIES.find((c) => c.id === word.category) ?? CATEGORIES[0];

  const shuffledIds = [...players.map((p) => p.id)];
  for (let i = shuffledIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledIds[i], shuffledIds[j]] = [shuffledIds[j], shuffledIds[i]];
  }

  const clampedImpostors = Math.min(
    impostorCount,
    maxImpostorsFor(players.length)
  );
  const impostorIds = shuffledIds.slice(0, clampedImpostors);

  const startingPlayerId =
    players[Math.floor(Math.random() * players.length)].id;

  return {
    round: {
      roundNumber,
      word,
      categoryMeta,
      impostorIds,
      revealIndex: 0,
      startingPlayerId,
      voterIndex: 0,
      votes: {},
      mostVotedIds: [],
      winner: null,
    },
    resetUsed,
  };
}

export function tallyVotes(
  votes: Record<string, string>,
  impostorIds: string[]
): {
  counts: Record<string, number>;
  mostVotedIds: string[];
  winner: 'civilians' | 'impostors';
} {
  const counts: Record<string, number> = {};
  for (const targetId of Object.values(votes)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }

  let maxVotes = 0;
  for (const c of Object.values(counts)) {
    if (c > maxVotes) maxVotes = c;
  }

  const mostVotedIds =
    maxVotes > 0
      ? Object.keys(counts).filter((id) => counts[id] === maxVotes)
      : [];

  // Clean party rule: if there is a single clear top-voted player and they are an Impostor (or in multi-impostor, every top-voted non-tie player is an Impostor), Civilians win; on tie or innocent voted out, Impostor wins!
  const caughtImpostor =
    mostVotedIds.length === 1 && impostorIds.includes(mostVotedIds[0]);

  return {
    counts,
    mostVotedIds,
    winner: caughtImpostor ? 'civilians' : 'impostors',
  };
}
