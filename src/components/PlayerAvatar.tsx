import { PLAYER_AVATAR_GRADIENTS } from '../utils/gameLogic';

interface PlayerAvatarProps {
  name: string;
  colorIndex: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  ring?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-xl',
  xl: 'w-20 h-20 text-3xl',
};

export function PlayerAvatar({
  name,
  colorIndex,
  size = 'md',
  ring = false,
}: PlayerAvatarProps) {
  const gradient =
    PLAYER_AVATAR_GRADIENTS[colorIndex % PLAYER_AVATAR_GRADIENTS.length];
  const initial = (name.trim()[0] || '?').toUpperCase();

  return (
    <div
      className={`rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center font-extrabold text-white shadow-lg shrink-0 select-none ${
        SIZE_CLASSES[size]
      } ${ring ? 'ring-2 ring-white/30 ring-offset-2 ring-offset-[#0D101B]' : ''}`}
    >
      {initial}
    </div>
  );
}
