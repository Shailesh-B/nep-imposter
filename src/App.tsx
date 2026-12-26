import { useEffect, useState } from 'react';
import {
  CategoryId,
  GamePhase,
  GameSettings,
  Player,
  RoundState,
  WordEntry,
} from './types';
import {
  createRound,
  DEFAULT_PLAYERS,
  maxImpostorsFor,
  tallyVotes,
} from './utils/gameLogic';
import { CATEGORIES } from './data/nepaliWords';
import { SetupScreen } from './components/SetupScreen';
import { HandoffScreen } from './components/HandoffScreen';
import { PlayScreen } from './components/PlayScreen';
import { VoteScreen } from './components/VoteScreen';
import { ResultScreen } from './components/ResultScreen';
import { CustomWordsModal } from './components/CustomWordsModal';
import { sfx } from './utils/sound';

const STORAGE_KEYS = {
  players: 'nep_impostor_players_v2',
  settings: 'nep_impostor_settings_v2',
  customWords: 'nep_impostor_custom_words_v3',
  wordHistory: 'nep_impostor_history_v1',
};

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

interface StoredHistory {
  sweptAt: number;
  usedIds: string[];
}

const DEFAULT_SETTINGS: GameSettings = {
  impostorCount: 1,
  selectedCategories: ['random'],
  anonymousVote: false,
  soundEnabled: true,
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadWordHistory(): string[] {
  const stored = loadJSON<StoredHistory | null>(STORAGE_KEYS.wordHistory, null);
  if (!stored || typeof stored.sweptAt !== 'number') {
    return [];
  }
  // Automatically sweep played-word history clean every 30 days
  if (Date.now() - stored.sweptAt > THIRTY_DAYS_MS) {
    return [];
  }
  return Array.isArray(stored.usedIds) ? stored.usedIds : [];
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('setup');
  const [players, setPlayers] = useState<Player[]>(() =>
    loadJSON<Player[]>(STORAGE_KEYS.players, DEFAULT_PLAYERS)
  );
  const [settings, setSettings] = useState<GameSettings>(() => {
    const saved = loadJSON<Partial<GameSettings>>(STORAGE_KEYS.settings, {});
    const validIds = new Set<CategoryId>(CATEGORIES.map((c) => c.id));
    const cleanCats = (saved.selectedCategories ?? []).filter((c) =>
      validIds.has(c)
    );
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      selectedCategories: cleanCats.length > 0 ? cleanCats : ['random'],
    };
  });
  const [customWords, setCustomWords] = useState<WordEntry[]>(() =>
    loadJSON<WordEntry[]>(STORAGE_KEYS.customWords, [])
  );

  const [usedWordIds, setUsedWordIds] = useState<string[]>(() =>
    loadWordHistory()
  );
  const [roundCounter, setRoundCounter] = useState(0);
  const [round, setRound] = useState<RoundState | null>(null);
  const [showCustomWords, setShowCustomWords] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.players, JSON.stringify(players));
    } catch {
      // ignore
    }
  }, [players]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customWords, JSON.stringify(customWords));
    } catch {
      // ignore
    }
  }, [customWords]);

  useEffect(() => {
    try {
      const existing = loadJSON<StoredHistory | null>(
        STORAGE_KEYS.wordHistory,
        null
      );
      const sweptAt =
        existing && Date.now() - existing.sweptAt <= THIRTY_DAYS_MS
          ? existing.sweptAt
          : Date.now();
      localStorage.setItem(
        STORAGE_KEYS.wordHistory,
        JSON.stringify({ sweptAt, usedIds: usedWordIds })
      );
    } catch {
      // ignore
    }
  }, [usedWordIds]);

  useEffect(() => {
    const maxImp = maxImpostorsFor(players.length);
    if (settings.impostorCount > maxImp) {
      setSettings((prev) => ({ ...prev, impostorCount: maxImp }));
    }
  }, [players.length, settings.impostorCount]);

  const handleAddPlayer = (name: string) => {
    setPlayers((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        colorIndex: prev.length,
      },
    ]);
  };

  const handleRemovePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleRenamePlayer = (id: string, name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: clean } : p))
    );
  };

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleCategory = (id: CategoryId) => {
    setSettings((prev) => {
      if (id === 'random') {
        return { ...prev, selectedCategories: ['random'] };
      }
      const withoutRandom = prev.selectedCategories.filter((c) => c !== 'random');
      const exists = withoutRandom.includes(id);
      const next = exists
        ? withoutRandom.filter((c) => c !== id)
        : [...withoutRandom, id];
      return {
        ...prev,
        selectedCategories: next.length > 0 ? next : ['random'],
      };
    });
  };

  const handleAddCustomWord = (word: string, hint: string) => {
    const entry: WordEntry = {
      id: `cw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      word,
      hint,
      category: 'custom',
    };
    setCustomWords((prev) => [entry, ...prev]);
    setSettings((prev) => {
      const withoutRandom = prev.selectedCategories.filter((c) => c !== 'random');
      return withoutRandom.includes('custom')
        ? prev
        : { ...prev, selectedCategories: [...withoutRandom, 'custom'] };
    });
  };

  const handleDeleteCustomWord = (id: string) => {
    setCustomWords((prev) => {
      const next = prev.filter((w) => w.id !== id);
      if (next.length === 0) {
        setSettings((s) => {
          const remaining = s.selectedCategories.filter((c) => c !== 'custom');
          return {
            ...s,
            selectedCategories: remaining.length > 0 ? remaining : ['random'],
          };
        });
      }
      return next;
    });
  };

  const startNewRound = () => {
    const nextNum = roundCounter + 1;
    const { round: newRound, resetUsed } = createRound({
      roundNumber: nextNum,
      players,
      impostorCount: settings.impostorCount,
      selectedCategories: settings.selectedCategories,
      customWords,
      usedWordIds,
    });
    setRoundCounter(nextNum);
    setUsedWordIds((prev) =>
      resetUsed ? [newRound.word.id] : [...prev, newRound.word.id]
    );
    setRound(newRound);
    setPhase('handoff');
    sfx.tap(settings.soundEnabled);
  };

  const handleNextReveal = () => {
    if (!round) return;
    if (round.revealIndex < players.length - 1) {
      setRound({ ...round, revealIndex: round.revealIndex + 1 });
    } else {
      sfx.roundStart(settings.soundEnabled);
      setPhase('play');
    }
  };

  const handleRerollStarter = () => {
    if (!round || players.length <= 1) return;
    const candidates = players.filter((p) => p.id !== round.startingPlayerId);
    const nextStarter =
      candidates[Math.floor(Math.random() * candidates.length)] ?? players[0];
    setRound({ ...round, startingPlayerId: nextStarter.id });
  };

  const handleCastAnonymousVote = (voterId: string, targetId: string) => {
    if (!round) return;
    const nextVotes = { ...round.votes, [voterId]: targetId };

    if (round.voterIndex < players.length - 1) {
      setRound({
        ...round,
        votes: nextVotes,
        voterIndex: round.voterIndex + 1,
      });
    } else {
      const { mostVotedIds, winner } = tallyVotes(nextVotes, round.impostorIds);
      setRound({
        ...round,
        votes: nextVotes,
        mostVotedIds,
        winner,
      });
      sfx.victory(settings.soundEnabled, winner === 'civilians');
      setPhase('result');
    }
  };

  const handleRevealImpostor = () => {
    if (!round) return;
    setRound({
      ...round,
      winner: null,
    });
    sfx.revealCard(settings.soundEnabled, true);
    setPhase('result');
  };

  return (
    <div className="min-h-dvh bg-red-green text-[#FAF8F5] flex flex-col">
      <main className="w-full max-w-md mx-auto flex-1 px-4 py-4">
        {phase === 'setup' && (
          <SetupScreen
            players={players}
            settings={settings}
            customWords={customWords}
            onAddPlayer={handleAddPlayer}
            onRemovePlayer={handleRemovePlayer}
            onRenamePlayer={handleRenamePlayer}
            onUpdateSettings={handleUpdateSettings}
            onToggleCategory={handleToggleCategory}
            onOpenCustomWords={() => setShowCustomWords(true)}
            onStartGame={startNewRound}
          />
        )}

        {phase === 'handoff' && round && (
          <HandoffScreen
            players={players}
            round={round}
            settings={settings}
            onNextPlayer={handleNextReveal}
            onAbort={() => setPhase('setup')}
          />
        )}

        {phase === 'play' && round && (
          <PlayScreen
            players={players}
            round={round}
            settings={settings}
            onRerollStarter={handleRerollStarter}
            onGoToVote={() => {
              setRound({ ...round, voterIndex: 0, votes: {} });
              setPhase('vote');
            }}
            onRevealImpostor={handleRevealImpostor}
            onAbort={() => setPhase('setup')}
          />
        )}

        {phase === 'vote' && round && (
          <VoteScreen
            players={players}
            round={round}
            settings={settings}
            onCastAnonymousVote={handleCastAnonymousVote}
            onAbortToReveal={handleRevealImpostor}
          />
        )}

        {phase === 'result' && round && (
          <ResultScreen
            players={players}
            round={round}
            settings={settings}
            onNextRound={startNewRound}
            onBackToSetup={() => setPhase('setup')}
          />
        )}
      </main>

      <CustomWordsModal
        open={showCustomWords}
        onClose={() => setShowCustomWords(false)}
        customWords={customWords}
        onAddWord={handleAddCustomWord}
        onDeleteWord={handleDeleteCustomWord}
      />
    </div>
  );
}
