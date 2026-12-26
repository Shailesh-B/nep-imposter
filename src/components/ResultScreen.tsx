import { useState } from 'react';
import { RotateCcw, Settings2, Trophy, Flame, Eye } from 'lucide-react';
import { GameSettings, Player, RoundState } from '../types';
import { PlayerAvatar } from './PlayerAvatar';
import { sfx } from '../utils/sound';

interface ResultScreenProps {
  players: Player[];
  round: RoundState;
  settings: GameSettings;
  onNextRound: () => void;
  onBackToSetup: () => void;
}

export function ResultScreen({
  players,
  round,
  settings,
  onNextRound,
  onBackToSetup,
}: ResultScreenProps) {
  // Keep word hidden initially so a caught Impostor can guess it out loud!
  const [wordRevealed, setWordRevealed] = useState(false);

  const impostors = players.filter((p) => round.impostorIds.includes(p.id));
  const hasVotes = Object.keys(round.votes).length > 0;
  const civiliansWon = round.winner === 'civilians';

  const voteCounts: Record<string, number> = {};
  for (const targetId of Object.values(round.votes)) {
    voteCounts[targetId] = (voteCounts[targetId] ?? 0) + 1;
  }
  const votedPlayers = players
    .filter((p) => (voteCounts[p.id] ?? 0) > 0)
    .sort((a, b) => (voteCounts[b.id] ?? 0) - (voteCounts[a.id] ?? 0));

  return (
    <div className="flex flex-col min-h-[calc(100dvh-2rem)] justify-between py-2 space-y-4 animate-pop-in">
      <div className="space-y-4">
        {/* Outcome Banner (shown when anonymous voting occurred) */}
        {hasVotes && round.winner && (
          <div
            className={`rounded-3xl p-5 text-center border-2 ${
              civiliansWon
                ? 'bg-emerald-950/80 border-emerald-400/60'
                : 'bg-rose-950/80 border-rose-500/60'
            }`}
          >
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 mb-2">
              {civiliansWon ? (
                <Trophy className="w-6 h-6 text-emerald-300" />
              ) : (
                <Flame className="w-6 h-6 text-rose-400" />
              )}
            </div>
            <h2 className="text-2xl font-black uppercase tracking-wider text-white">
              {civiliansWon ? 'Impostor Caught' : 'Impostor Wins'}
            </h2>
          </div>
        )}

        {/* Red Impostor Card */}
        <div className="rounded-3xl bg-gradient-to-b from-rose-950/90 to-[#180A10] border-2 border-rose-500/60 p-6 text-center space-y-3 shadow-xl shadow-rose-900/20">
          <span className="text-xs font-black uppercase tracking-widest text-rose-400">
            Impostor{impostors.length > 1 ? 's' : ''}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {impostors.map((imp) => (
              <div
                key={imp.id}
                className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-black/35 border border-rose-500/30"
              >
                <PlayerAvatar
                  name={imp.name}
                  colorIndex={imp.colorIndex}
                  size="md"
                />
                <span className="text-xl font-black text-white">{imp.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Green Word Card — Hidden by default until tapped! */}
        {wordRevealed ? (
          <button
            type="button"
            onClick={() => {
              sfx.tap(settings.soundEnabled);
              setWordRevealed(false);
            }}
            className="w-full rounded-3xl bg-gradient-to-b from-emerald-950/90 to-[#091A14] border-2 border-emerald-400/60 p-6 text-center space-y-2 shadow-xl shadow-emerald-900/20 cursor-pointer animate-pop-in"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-emerald-300">
              {round.categoryMeta.emoji} Word
            </span>
            <h3 className="text-3xl font-black text-white tracking-tight block">
              {round.word.word}
            </h3>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              sfx.revealCard(settings.soundEnabled, false);
              setWordRevealed(true);
            }}
            className="w-full rounded-3xl bg-[#111E1A] hover:bg-[#152721] border-2 border-dashed border-emerald-400/50 p-6 text-center flex flex-col items-center justify-center gap-2.5 shadow-xl transition active:scale-[0.99] cursor-pointer min-h-[124px]"
          >
            <Eye className="w-6 h-6 text-emerald-400" />
            <span className="text-sm font-black uppercase tracking-widest text-emerald-300">
              Tap to Reveal Word
            </span>
          </button>
        )}

        {/* Compact Anonymous Vote Tally */}
        {hasVotes && votedPlayers.length > 0 && (
          <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-4 space-y-2.5">
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 block">
              Votes
            </span>
            <div className="flex flex-wrap gap-2">
              {votedPlayers.map((p) => {
                const isTop = round.mostVotedIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-2xl border ${
                      isTop
                        ? 'bg-rose-500/15 border-rose-500/40 text-white'
                        : 'bg-[#131A24] border-white/10 text-slate-300'
                    }`}
                  >
                    <PlayerAvatar
                      name={p.name}
                      colorIndex={p.colorIndex}
                      size="sm"
                    />
                    <span className="text-sm font-bold">{p.name}</span>
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white/10">
                      {voteCounts[p.id]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2.5 pt-2">
        <button
          onClick={() => {
            sfx.tap(settings.soundEnabled);
            onNextRound();
          }}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-base uppercase tracking-wider shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          Play Again
        </button>

        <button
          onClick={() => {
            sfx.tap(settings.soundEnabled);
            onBackToSetup();
          }}
          className="w-full py-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Settings2 className="w-4 h-4" />
          Setup
        </button>
      </div>
    </div>
  );
}
