import { useState } from 'react';
import {
  Plus,
  X,
  Volume2,
  VolumeX,
  Play,
  Check,
  Pencil,
} from 'lucide-react';
import { CATEGORIES } from '../data/nepaliWords';
import { CategoryId, GameSettings, Player, WordEntry } from '../types';
import { maxImpostorsFor } from '../utils/gameLogic';
import { PlayerAvatar } from './PlayerAvatar';
import { sfx } from '../utils/sound';

interface SetupScreenProps {
  players: Player[];
  settings: GameSettings;
  customWords: WordEntry[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onRenamePlayer: (id: string, name: string) => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onToggleCategory: (id: CategoryId) => void;
  onOpenCustomWords: () => void;
  onStartGame: () => void;
}

export function SetupScreen({
  players,
  settings,
  customWords,
  onAddPlayer,
  onRemovePlayer,
  onRenamePlayer,
  onUpdateSettings,
  onToggleCategory,
  onOpenCustomWords,
  onStartGame,
}: SetupScreenProps) {
  const [newPlayerName, setNewPlayerName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const startEditing = (player: Player) => {
    sfx.tap(settings.soundEnabled);
    setEditingId(player.id);
    setEditingName(player.name);
  };

  const commitEdit = () => {
    if (editingId && editingName.trim()) {
      onRenamePlayer(editingId, editingName);
    }
    setEditingId(null);
    setEditingName('');
  };

  const maxImp = maxImpostorsFor(players.length);
  const canStart = players.length >= 3;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPlayerName.trim();
    if (!clean || players.length >= 12) return;
    sfx.tap(settings.soundEnabled);
    onAddPlayer(clean);
    setNewPlayerName('');
  };

  return (
    <>
      <div className="pb-28 space-y-5 animate-pop-in">
        {/* Minimal Header */}
        <header className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center font-black text-lg text-white shadow-lg shadow-rose-600/25">
              ?
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              IMPOSTOR
            </h1>
          </div>

          <button
            onClick={() => {
              const next = !settings.soundEnabled;
              onUpdateSettings({ soundEnabled: next });
              if (next) sfx.tap(true);
            }}
            className="w-10 h-10 rounded-2xl bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center justify-center transition cursor-pointer"
            aria-label={settings.soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>
        </header>

        {/* Players */}
        <section className="rounded-3xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-slate-400">
              Players ({players.length})
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {players.map((player) => {
              const isEditing = editingId === player.id;
              return (
                <div
                  key={player.id}
                  className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-2xl bg-[#131A24] border transition ${
                    isEditing
                      ? 'border-emerald-400/70'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  <PlayerAvatar
                    name={isEditing ? editingName || player.name : player.name}
                    colorIndex={player.colorIndex}
                    size="sm"
                  />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onBlur={commitEdit}
                      onFocus={(e) => e.currentTarget.select()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          commitEdit();
                        } else if (e.key === 'Escape') {
                          setEditingId(null);
                          setEditingName('');
                        }
                      }}
                      maxLength={18}
                      autoFocus
                      className="w-24 bg-transparent text-sm font-bold text-white focus:outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEditing(player)}
                      className="text-sm font-bold text-white max-w-[110px] truncate text-left cursor-text"
                      title="Click to rename"
                    >
                      {player.name}
                    </button>
                  )}
                  {players.length > 3 && !isEditing && (
                    <button
                      onClick={() => {
                        sfx.tap(settings.soundEnabled);
                        onRemovePlayer(player.id);
                      }}
                      className="w-5 h-5 rounded-full hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition cursor-pointer"
                      aria-label={`Remove ${player.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {players.length < 12 && (
            <form onSubmit={handleAdd} className="flex gap-2">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="Add player..."
                maxLength={18}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B0F14] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60"
              />
              <button
                type="submit"
                disabled={!newPlayerName.trim()}
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-30 text-white font-bold text-sm flex items-center justify-center transition cursor-pointer"
                aria-label="Add player"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          )}
        </section>

        {/* Categories */}
        <section className="space-y-2.5">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400 px-1 block">
            Category
          </span>

          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORIES.map((cat) => {
              const isSelected = settings.selectedCategories.includes(cat.id);
              const isCustomEmpty =
                cat.id === 'custom' && customWords.length === 0;

              return (
                <div key={cat.id} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap(settings.soundEnabled);
                      if (isCustomEmpty) {
                        onOpenCustomWords();
                        return;
                      }
                      onToggleCategory(cat.id);
                    }}
                    className={`w-full rounded-2xl px-4 py-3.5 border flex items-center justify-between gap-2 transition-all cursor-pointer select-none active:scale-[0.98] ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-400/70 text-white shadow-lg shadow-emerald-500/10'
                        : 'bg-white/[0.03] border-white/10 hover:border-white/20 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl leading-none shrink-0">
                        {cat.emoji}
                      </span>
                      <span className="font-extrabold text-sm truncate">
                        {cat.name}
                      </span>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                        isSelected
                          ? 'bg-emerald-400 text-slate-950 border-emerald-400'
                          : 'border-white/20 bg-black/20'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </button>

                  {cat.id === 'custom' && customWords.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap(settings.soundEnabled);
                        onOpenCustomWords();
                      }}
                      className="absolute top-1/2 -translate-y-1/2 right-10 w-6 h-6 rounded-lg bg-black/40 hover:bg-black/60 flex items-center justify-center text-emerald-300 cursor-pointer"
                      aria-label="Edit custom words"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Minimal Rules Card */}
        <section className="rounded-3xl bg-white/[0.03] border border-white/10 p-4 space-y-4">
          {/* Impostors */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-white">Impostors</span>
            <div className="flex bg-[#0B0F14] p-1 rounded-xl border border-white/10">
              {[1, 2, 3].map((count) => {
                const disabled = count > maxImp;
                const active = settings.impostorCount === count;
                return (
                  <button
                    key={count}
                    disabled={disabled}
                    onClick={() => {
                      sfx.tap(settings.soundEnabled);
                      onUpdateSettings({ impostorCount: count });
                    }}
                    className={`w-10 h-8 rounded-lg text-sm font-black transition cursor-pointer ${
                      active
                        ? 'bg-rose-600 text-white shadow'
                        : disabled
                        ? 'text-slate-700 cursor-not-allowed'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-white/10" />

          {/* Anonymous Pass & Play Vote Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-white">
              Anonymous Vote
            </span>
            <button
              role="switch"
              aria-checked={settings.anonymousVote}
              onClick={() => {
                sfx.tap(settings.soundEnabled);
                onUpdateSettings({ anonymousVote: !settings.anonymousVote });
              }}
              className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                settings.anonymousVote ? 'bg-emerald-500' : 'bg-white/15'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  settings.anonymousVote ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>
      </div>

      {/* Fixed Start Button */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#0B0F14] via-[#0B0F14]/95 to-transparent pt-6 pb-4 px-4">
        <div className="max-w-md mx-auto">
          <button
            onClick={onStartGame}
            disabled={!canStart}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-40 text-slate-950 font-black text-base tracking-wider uppercase shadow-2xl shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            Start
          </button>
        </div>
      </div>
    </>
  );
}
