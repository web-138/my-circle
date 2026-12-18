import React, { useState } from 'react';
import { Bell, Search, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const MOBILE_CATEGORIES = [
  { id: 'For You', label: 'For You' },
  { id: 'Explore', label: 'Explore' },
  { id: 'Communities', label: 'Communities' },
  { id: 'Businesses', label: 'Businesses' },
  { id: 'Opportunities', label: 'Opportunities' },
] as const;

export function MobileTopHeader({
  activeCategory = 'For You',
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
}: {
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}) {
  const { apiUser, navigatePublic, enterMemberWorkspace } = useApp();
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSearch = (val: string) => {
    setLocalSearch(val);
    onSearchChange?.(val);
  };

  return (
    <header className="sticky top-0 z-30 md:hidden bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 pt-3 pb-2.5 space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight text-emerald-700">MyCircle</p>
            <p className="text-[11px] text-slate-500 leading-tight">Connect · Share · Grow</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => (apiUser ? enterMemberWorkspace('inbox') : navigatePublic('/login'))}
            className="relative p-2 rounded-full text-slate-700 hover:bg-slate-100"
          >
            <Bell className="w-5 h-5" />
          </button>

          {apiUser ? (
            <button
              type="button"
              aria-label="Profile"
              onClick={() => enterMemberWorkspace('profile')}
              className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-xs flex items-center justify-center border border-emerald-200"
            >
              {(apiUser.displayName || apiUser.email || 'U').slice(0, 2).toUpperCase()}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigatePublic('/login')}
              className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={localSearch}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search posts, businesses, communities..."
          className="w-full rounded-full bg-slate-100 pl-9 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {MOBILE_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory?.(cat.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
