import React from 'react';
import { Compass, Home, MessageSquare, PenSquare, Users, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function MobileBottomNav({ onOpenCompose }: { onOpenCompose?: () => void }) {
  const { state, apiUser, navigatePublic, enterMemberWorkspace, requireRegisteredAction } = useApp();

  const isPublic = state.experience === 'public';

  const goTab = (tab: 'home' | 'explore' | 'discover' | 'inbox' | 'wallet') => {
    if (tab === 'inbox') {
      if (!requireRegisteredAction('message')) return;
      enterMemberWorkspace('inbox');
      return;
    }
    if (tab === 'wallet') {
      if (!requireRegisteredAction('wallet-payment')) return;
      enterMemberWorkspace('my-money');
      return;
    }
    if (isPublic) {
      navigatePublic(tab === 'home' ? '/' : tab === 'discover' ? '/discover' : '/explore');
    } else {
      enterMemberWorkspace(tab === 'home' ? 'home' : tab === 'explore' ? 'my-circles' : 'opportunities');
    }
  };

  const handleCompose = () => {
    if (!requireRegisteredAction('comment')) return;
    onOpenCompose?.();
  };

  return (
    <nav
      aria-label="Mobile navigation"
      data-testid="mobile-bottom-nav"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      {apiUser && (
        <button
          type="button"
          onClick={handleCompose}
          aria-label="Compose"
          className="absolute -top-14 right-4 w-12 h-12 rounded-full bg-emerald-600 text-white shadow-lg flex items-center justify-center hover:bg-emerald-700 active:scale-95 transition-transform"
        >
          <PenSquare className="w-5 h-5" />
        </button>
      )}

      <div className="grid grid-cols-5 h-16 items-center">
        <button
          type="button"
          onClick={() => goTab('home')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            (isPublic ? state.publicRoute === '/' : state.memberTab === 'home') ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => goTab('explore')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            (isPublic ? state.publicRoute === '/explore' : state.memberTab === 'my-circles') ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>Explore</span>
        </button>

        <button
          type="button"
          onClick={() => goTab('discover')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            (isPublic ? state.publicRoute === '/discover' : state.memberTab === 'opportunities') ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>Discover</span>
        </button>

        <button
          type="button"
          onClick={() => goTab('inbox')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            (!isPublic && state.memberTab === 'inbox') ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span>Messages</span>
        </button>

        <button
          type="button"
          onClick={() => goTab('wallet')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            (!isPublic && state.memberTab === 'my-money') ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          <Wallet className="w-5 h-5" />
          <span>Wallet</span>
        </button>
      </div>
    </nav>
  );
}
