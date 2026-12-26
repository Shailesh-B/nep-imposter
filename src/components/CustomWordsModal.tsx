import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { WordEntry } from '../types';

interface CustomWordsModalProps {
  open: boolean;
  onClose: () => void;
  customWords: WordEntry[];
  onAddWord: (word: string, hint: string) => void;
  onDeleteWord: (id: string) => void;
}

export function CustomWordsModal({
  open,
  onClose,
  customWords,
  onAddWord,
  onDeleteWord,
}: CustomWordsModalProps) {
  const [word, setWord] = useState('');
  const [hint, setHint] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = word.trim();
    if (!clean) return;
    onAddWord(clean, hint.trim() || 'Custom');
    setWord('');
    setHint('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#121821] border border-white/10 shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="text-base font-black uppercase tracking-wider text-white">
            ✨ Custom Words
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-2 border-b border-white/10">
          <div className="flex gap-2">
            <input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="Word..."
              maxLength={36}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/60"
            />
            <input
              type="text"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="Hint..."
              maxLength={30}
              className="w-32 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/60"
            />
            <button
              type="submit"
              disabled={!word.trim()}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-35 text-slate-950 font-black text-sm flex items-center justify-center transition cursor-pointer"
              aria-label="Add word"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </form>

        <div className="p-4 max-h-60 overflow-y-auto space-y-2">
          {customWords.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-5">Empty</p>
          ) : (
            customWords.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/5"
              >
                <div className="min-w-0">
                  <span className="font-bold text-sm text-white block truncate">
                    {item.word}
                  </span>
                  <span className="text-[11px] text-slate-400 block truncate">
                    Hint: {item.hint}
                  </span>
                </div>
                <button
                  onClick={() => onDeleteWord(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer shrink-0"
                  aria-label={`Delete ${item.word}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
