
import { UserRound } from 'lucide-react';
import type { User } from '@/types/kanban';

interface UserAvatarProps {
  user: User | null;
}

const COLORS = [
  'bg-indigo-100 text-indigo-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
];

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function getColor(id: string): string {
  const hash = Array.from(id).reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );

  return COLORS[hash % COLORS.length];
}

export function UserAvatar({ user }: UserAvatarProps) {
  if (!user) {
    return (
      <span
        title="Unassigned"
        aria-label="Unassigned"
        className="flex size-8 items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-400"
      >
        <UserRound size={15} />
      </span>
    );
  }

  return (
    <span
      title={user.name}
      aria-label={user.name}
      className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${getColor(user.id)}`}
    >
      {getInitials(user.name)}
    </span>
  );
}
