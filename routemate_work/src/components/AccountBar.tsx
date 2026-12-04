import { ArrowLeftRight } from 'lucide-react';
import { UserProfile } from '../types';
import { Avatar } from './Avatar';

interface AccountBarProps {
  activeUser: UserProfile;
  users: UserProfile[];
  onSwitchUser: (userId: string) => void;
  ratingAverage: number;
  ratingCount: number;
}

export function AccountBar({
  activeUser,
  users,
  onSwitchUser,
  ratingAverage,
  ratingCount,
}: AccountBarProps) {
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar user={activeUser} size="sm" />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm min-w-0">
            <span className="font-semibold text-slate-900 truncate">{activeUser.name}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-600 text-xs sm:text-sm">{activeUser.homeCity}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono text-xs tabular-nums text-slate-600">
              {ratingCount > 0 ? `${ratingAverage.toFixed(1)} ★ (${ratingCount})` : 'New member'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <label
            htmlFor="persona-switcher"
            className="text-xs font-medium text-slate-500 flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            Switch traveler
          </label>
          <select
            id="persona-switcher"
            value={activeUser.id}
            onChange={(e) => onSwitchUser(e.target.value)}
            className="text-xs sm:text-sm font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 hover:border-slate-300 focus:border-teal-700 transition-colors cursor-pointer"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.homeCity})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
