import React from 'react';
import { Compass, FolderKanban, Home, Landmark, Menu, MessageSquare, PenSquare, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useMobileShell } from './MobileShellContext';

export function MobileBottomNav({ onOpenCompose }: { onOpenCompose?: () => void }) {
  const { state, apiUser, enterMemberWorkspace, openCircleWorkspace, requireRegisteredAction } = useApp();
  const { setMenuOpen, setAdminTab, adminTab } = useMobileShell();

  const handleCompose = () => {
    if (!requireRegisteredAction('comment')) return;
    onOpenCompose?.();
  };

  if (state.experience === 'public') return null;

  const isAdmin = state.experience === 'admin';
  const isGovernance = state.experience === 'governance';
  const isCircleWorkspace = state.workspaceScope === 'circle' || isGovernance;
  const circleId = state.activeCircleId;

  const personalTabs = [
    { id: 'home', label: 'Home', icon: Home, action: () => enterMemberWorkspace('home'), active: state.memberTab === 'home' },
    { id: 'circles', label: 'Circles', icon: Compass, action: () => enterMemberWorkspace('my-circles'), active: state.memberTab === 'my-circles' },
    { id: 'money', label: 'Money', icon: Wallet, action: () => enterMemberWorkspace('my-money'), active: state.memberTab === 'my-money' },
    {
      id: 'inbox',
      label: 'Inbox',
      icon: MessageSquare,
      action: () => {
        if (requireRegisteredAction('message')) enterMemberWorkspace('inbox');
      },
      active: state.memberTab === 'inbox',
    },
  ];

  const circleTabs = [
    { id: 'overview', label: 'Overview', icon: Home, action: () => openCircleWorkspace(circleId, 'overview'), active: !isGovernance && state.circleTab === 'overview' },
    { id: 'money', label: 'Money', icon: Wallet, action: () => openCircleWorkspace(circleId, 'money'), active: !isGovernance && state.circleTab === 'money' },
    { id: 'governance', label: 'Governance', icon: Landmark, action: () => openCircleWorkspace(circleId, 'meetings'), active: isGovernance || state.circleTab === 'meetings' },
    { id: 'projects', label: 'Projects', icon: FolderKanban, action: () => openCircleWorkspace(circleId, 'goals'), active: !isGovernance && state.circleTab === 'goals' },
  ];

  const adminTabs = [
    { id: 'overview', label: 'Overview', icon: Home, action: () => setAdminTab('overview'), active: adminTab === 'overview' },
    { id: 'users', label: 'Users', icon: MessageSquare, action: () => setAdminTab('users'), active: adminTab === 'users' },
    { id: 'circles', label: 'Circles', icon: Compass, action: () => setAdminTab('circles'), active: adminTab === 'circles' },
    { id: 'audit', label: 'Audit', icon: Landmark, action: () => setAdminTab('audit'), active: adminTab === 'audit' },
  ];

  const tabs = isAdmin ? adminTabs : isCircleWorkspace ? circleTabs : personalTabs;
  const menuLabel = isAdmin ? 'Admin menu' : isGovernance ? 'Governance menu' : 'Workspace menu';

  return (
    <nav
      aria-label="Mobile navigation"
      data-testid="mobile-bottom-nav"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      {apiUser && !isAdmin && (
        <button
          type="button"
          onClick={handleCompose}
          aria-label="Compose"
          className="absolute -top-14 right-4 w-12 h-12 rounded-full bg-emerald-600 text-white shadow-lg flex items-center justify-center hover:bg-emerald-700 active:scale-95 transition-transform"
        >
          <PenSquare className="w-5 h-5" />
        </button>
      )}

      <div className="grid h-16 grid-cols-5 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.action}
              aria-current={tab.active ? 'page' : undefined}
              className={`flex min-w-0 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                tab.active ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="max-w-full truncate">{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={`Open ${menuLabel.toLowerCase()}`}
          className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500"
        >
          <Menu className="w-5 h-5" />
          <span>Menu</span>
        </button>
      </div>
    </nav>
  );
}
