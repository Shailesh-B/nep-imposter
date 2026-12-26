import { useRef, useState } from 'react';
import {
  Fingerprint,
  ArrowRight,
  AlertTriangle,
  X,
} from 'lucide-react';
import { GameSettings, Player, RoundState } from '../types';
import { PlayerAvatar } from './PlayerAvatar';
import { sfx } from '../utils/sound';

interface HandoffScreenProps {
  players: Player[];
  round: RoundState;
  settings: GameSettings;
  onNextPlayer: () => void;
  onAbort: () => void;
}

export function HandoffScreen({
  players,
  round,
  settings,
  onNextPlayer,
  onAbort,
}: HandoffScreenProps) {
  const [isPeeking, setIsPeeking] = useState(false);
  const [hasPeeked, setHasPeeked] = useState(false);
  const pressStartRef = useRef<number>(0);

  const currentPlayer = players[round.revealIndex];
  const isImpostor = round.impostorIds.includes(currentPlayer.id);
  const isLastPlayer = round.revealIndex === players.length - 1;
  const progress = ((round.revealIndex + 1) / players.length) * 100;

  const reveal = () => {
    setIsPeeking(true);
    if (!hasPeeked) {
      setHasPeeked(true);
      sfx.revealCard(settings.soundEnabled, isImpostor);
    } else {
      sfx.tap(settings.soundEnabled);
    }
  };

  const handlePointerDown = () => {
    pressStartRef.current = Date.now();
    if (!isPeeking) {
      reveal();
    }
  };

  const handlePointerUp = () => {
    const heldMs = Date.now() - pressStartRef.current;
    if (heldMs >= 220) {
      setIsPeeking(false);
    } else if (isPeeking && pressStartRef.current === 0) {
      setIsPeeking(false);
    }
  };

  const handleAdvance = () => {
    setIsPeeking(false);
    setHasPeeked(false);
    sfx.tap(settings.soundEnabled);
    onNextPlayer();
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-2rem)] justify-between py-2 animate-pop-in">
      {/* Minimal Progress Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black tracking-widest text-slate-400">
            {round.revealIndex + 1} / {players.length}
          </span>
          <button
            onClick={onAbort}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
            aria-label="Back to setup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Player + Card */}
      <div className="my-6 flex flex-col items-center">
        <div className="flex flex-col items-center text-center mb-6">
          <PlayerAvatar
            name={currentPlayer.name}
            colorIndex={currentPlayer.colorIndex}
            size="xl"
            ring
          />
          <h2 className="text-3xl font-black tracking-tight text-white mt-3">
            {currentPlayer.name}
          </h2>
        </div>

        <div
          role="button"
          tabIndex={0}
          onPointerDown={() => {
            if (isPeeking) {
              pressStartRef.current = 0;
              setIsPeeking(false);
            } else {
              handlePointerDown();
            }
          }}
          onPointerUp={() => {
            if (pressStartRef.current > 0) {
              handlePointerUp();
            }
          }}
          onPointerLeave={() => {
            if (pressStartRef.current > 0 && Date.now() - pressStartRef.current >= 220) {
              setIsPeeking(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              if (isPeeking) setIsPeeking(false);
              else reveal();
            }
          }}
          className={`no-select w-full rounded-3xl border-2 transition-all duration-200 cursor-pointer relative overflow-hidden min-h-[260px] flex flex-col items-center justify-center p-6 text-center shadow-2xl ${
            isPeeking
              ? isImpostor
                ? 'bg-gradient-to-b from-rose-950 via-[#260B14] to-[#14070C] border-rose-500 shadow-rose-600/25 scale-[1.01]'
                : 'bg-gradient-to-b from-emerald-950 via-[#0B261D] to-[#071510] border-emerald-400 shadow-emerald-500/25 scale-[1.01]'
              : 'bg-[#131A24] border-white/15 hover:border-white/30 active:scale-[0.99]'
          }`}
        >
          {!isPeeking ? (
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <span className="absolute inset-0 rounded-full bg-emerald-400/25 animate-pulse-ring" />
                <div className="w-16 h-16 rounded-full bg-white/[0.06] border border-white/15 flex items-center justify-center text-emerald-400 relative">
                  <Fingerprint className="w-8 h-8" />
                </div>
              </div>
              <span className="text-base font-black uppercase tracking-widest text-white">
                {hasPeeked ? 'Tap to Peek Again' : 'Hold or Tap'}
              </span>
            </div>
          ) : isImpostor ? (
            <div className="flex flex-col items-center gap-3.5 animate-pop-in">
              <div className="w-13 h-13 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-4xl font-black tracking-wider uppercase text-rose-400">
                IMPOSTOR
              </h3>
              <span className="px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-sm font-bold text-rose-100">
                Hint: {round.word.hint}
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 animate-pop-in">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold">
                {round.categoryMeta.emoji} {round.categoryMeta.name}
              </span>
              <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                {round.word.word}
              </h3>
            </div>
          )}
        </div>
      </div>

      {/* Next Button */}
      <div className="pt-2">
        <button
          onClick={handleAdvance}
          disabled={!hasPeeked}
          className={`w-full py-4 rounded-2xl font-black text-base uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer ${
            hasPeeked
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-xl shadow-emerald-500/25'
              : 'bg-white/5 text-slate-600 border border-white/10 cursor-not-allowed'
          }`}
        >
          {isLastPlayer ? 'Play' : `Pass to ${players[round.revealIndex + 1].name}`}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
