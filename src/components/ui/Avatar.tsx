import { getAvatarColors } from '../../lib/compatibility';

interface AvatarProps {
  name: string;
  seed: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Avatar({ name, seed, size = 'md', className = '' }: AvatarProps) {
  const { bg, text } = getAvatarColors(seed || name);
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sizes = {
    sm:  'w-8 h-8 text-xs',
    md:  'w-10 h-10 text-sm',
    lg:  'w-14 h-14 text-lg',
    xl:  'w-20 h-20 text-2xl',
  };

  return (
    <div
      className={`rounded-full flex items-center justify-center font-display font-semibold flex-shrink-0 ${sizes[size]} ${className}`}
      style={{ backgroundColor: bg, color: text }}
    >
      {initials || '?'}
    </div>
  );
}
