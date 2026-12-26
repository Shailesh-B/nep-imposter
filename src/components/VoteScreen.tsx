import { useState } from 'react';
import { ArrowRight, Check, Lock, Vote, X } from 'lucide-react';
import { GameSettings, Player, RoundState } from '../types';
import { PlayerAvatar } from './PlayerAvatar';
import { sfx } from '../utils/sound';

interface VoteScreenProps {
  players: Player[];
  round: RoundState;
  settings: GameSettings;
  onCastAnonymousVote: (voterId: string, targetId: string) => void;
  onAbortToReveal: () => void;
}

export function VoteScreen({
  players,
  round,
  settings,
  onCastAnonymousVote,
  onAbortToReveal,
}: VoteScreenProps) {
  const [ballotOpen, setBallotOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentVoter = players[round.voterIndex];
  const isLastVoter = round.voterIndex === players.length - 1;
  const progress = ((round.voterIndex + 1) / players.length) * 100;

  // Players can vote for anyone except themselves
  const candidates = players.filter((p) => p.id !== currentVoter.id);

  const handleLockVote = () => {
    if (!selectedId) return;
    sfx.tap(settings.soundEnabled);
    const target = selectedId;
    setSelectedId(null);
    setBallotOpen(false);
    onCastAnonymousVote(currentVoter.id, target);
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-2rem)] justify-between py-2 animate-pop-in">
      {/* Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black tracking-widest text-slate-400">
            VOTE {round.voterIndex + 1} / {players.length}
          </span>
          <button
            onClick={onAbortToReveal}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
            aria-label="Skip voting and reveal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-rose-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {!ballotOpen ? (
        /* Privacy Cover during Pass & Play */
        <div className="my-6 flex flex-col items-center">
          <div className="flex flex-col items-center text-center mb-6">
            <PlayerAvatar
              name={currentVoter.name}
              colorIndex={currentVoter.colorIndex}
              size="xl"
              ring
            />
            <h2 className="text-3xl font-black tracking-tight text-white mt-3">
              {currentVoter.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.tap(settings.soundEnabled);
              setBallotOpen(true);
            }}
            className="w-full rounded-3xl bg-[#131A24] border-2 border-white/15 hover:border-rose-500/50 min-h-[240px] flex flex-col items-center justify-center gap-4 shadow-2xl transition active:scale-[0.99] cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Vote className="w-8 h-8" />
            </div>
            <span className="text-base font-black uppercase tracking-widest text-white">
              Tap to Vote
            </span>
          </button>
        </div>
      ) : (
        /* Secret Ballot */
        <div className="my-4 space-y-4 animate-pop-in">
          <div className="flex items-center justify-center gap-2.5">
            <PlayerAvatar
              name={currentVoter.name}
              colorIndex={currentVoter.colorIndex}
              size="sm"
            />
            <h2 className="text-lg font-black text-white">
              {currentVoter.name}&apos;s Vote
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {candidates.map((player) => {
              const isSelected = selectedId === player.id;
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => {
                    sfx.tap(settings.soundEnabled);
                    setSelectedId(player.id);
                  }}
                  className={`relative rounded-2xl p-4 border-2 flex flex-col items-center text-center gap-2.5 transition-all cursor-pointer active:scale-[0.97] ${
                    isSelected
                      ? 'bg-rose-500/20 border-rose-500 shadow-lg shadow-rose-500/20'
                      : 'bg-[#131A24] border-white/10 hover:border-white/25'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                  <PlayerAvatar
                    name={player.name}
                    colorIndex={player.colorIndex}
                    size="lg"
                  />
                  <span className="font-extrabold text-sm text-white truncate max-w-full">
                    {player.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Lock Vote Button */}
      <div className="pt-2">
        {ballotOpen ? (
          <button
            onClick={handleLockVote}
            disabled={!selectedId}
            className={`w-full py-4 rounded-2xl font-black text-base uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer ${
              selectedId
                ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-xl shadow-rose-600/30'
                : 'bg-white/5 text-slate-600 border border-white/10 cursor-not-allowed'
            }`}
          >
            <Lock className="w-4 h-4" />
            {isLastVoter
              ? 'Reveal Results'
              : `Lock & Pass to ${players[round.voterIndex + 1].name}`}
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <div className="h-14" />
        )}
      </div>
    </div>
  );
}
