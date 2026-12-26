import { Eye, Shuffle, Vote, X } from 'lucide-react';
import { GameSettings, Player, RoundState } from '../types';
import { PlayerAvatar } from './PlayerAvatar';
import { sfx } from '../utils/sound';

interface PlayScreenProps {
  players: Player[];
  round: RoundState;
  settings: GameSettings;
  onRerollStarter: () => void;
  onGoToVote: () => void;
  onRevealImpostor: () => void;
  onAbort: () => void;
}

export function PlayScreen({
  players,
  round,
  settings,
  onRerollStarter,
  onGoToVote,
  onRevealImpostor,
  onAbort,
}: PlayScreenProps) {
  const starter =
    players.find((p) => p.id === round.startingPlayerId) ?? players[0];

  return (
    <div className="flex flex-col min-h-[calc(100dvh-2rem)] justify-between py-2 animate-pop-in">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <span className="px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-xs font-extrabold text-rose-300">
          {round.impostorIds.length} Impostor{round.impostorIds.length > 1 ? 's' : ''}
        </span>
        <button
          onClick={onAbort}
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
          aria-label="Back to setup"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Center Starter Spotlight */}
      <div className="my-auto py-8 flex flex-col items-center text-center">
        <div className="w-full rounded-3xl bg-[#131A24] border border-emerald-500/30 p-8 flex flex-col items-center gap-4 shadow-2xl relative">
          <button
            onClick={() => {
              sfx.tap(settings.soundEnabled);
              onRerollStarter();
            }}
            className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 transition cursor-pointer"
            aria-label="Pick another starter"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <PlayerAvatar
            name={starter.name}
            colorIndex={starter.colorIndex}
            size="xl"
            ring
          />

          <div>
            <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
              Starts First
            </span>
            <h2 className="text-3xl font-black text-white mt-1">
              {starter.name}
            </h2>
          </div>
        </div>
      </div>

      {/* Bottom Primary Action */}
      <div className="space-y-2.5 pt-2">
        {settings.anonymousVote ? (
          <>
            <button
              onClick={() => {
                sfx.tap(settings.soundEnabled);
                onGoToVote();
              }}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-red-500 text-white font-black text-base uppercase tracking-wider shadow-xl shadow-rose-600/30 flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
            >
              <Vote className="w-5 h-5" />
              Vote
            </button>
            <button
              onClick={() => {
                sfx.tap(settings.soundEnabled);
                onRevealImpostor();
              }}
              className="w-full py-3 rounded-2xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Skip to Reveal
            </button>
          </>
        ) : (
          <button
            onClick={() => {
              sfx.tap(settings.soundEnabled);
              onRevealImpostor();
            }}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-red-500 text-white font-black text-base uppercase tracking-wider shadow-xl shadow-rose-600/30 flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
          >
            <Eye className="w-5 h-5" />
            Reveal Impostor
          </button>
        )}
      </div>
    </div>
  );
}
