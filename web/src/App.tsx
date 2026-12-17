import React from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { PublicShell } from './pages/public/PublicShell';
import { MemberShell } from './pages/member/MemberShell';
import { GovernanceShell } from './pages/governance/GovernanceShell';
import { AdminShell } from './pages/admin/AdminShell';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { OnboardingTourDrawer } from './components/OnboardingTourDrawer';
import { DevToolsGate } from './components/dev/DevToolsGate';
import { ToastViewport } from './components/ui/Primitives';

function UnifiedWorkspaceRouter() {
  const { state } = useApp();

  return (
    <MotionConfig reducedMotion={state.reducedMotion ? 'always' : 'user'}>
      <div className={`min-h-screen bg-ivory text-forest-ink flex flex-col ${state.reducedMotion ? 'reduce-motion' : ''}`}>
        <div className="flex-1">
          {state.experience === 'public' && <PublicShell />}
          {state.experience === 'member' && <MemberShell />}
          {state.experience === 'governance' && <GovernanceShell />}
          {state.experience === 'admin' && <AdminShell />}
        </div>

        <GlobalSearchModal />
        <OnboardingTourDrawer />
        {import.meta.env.DEV && <DevToolsGate />}
        <ToastViewport />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AppProvider>
      <UnifiedWorkspaceRouter />
    </AppProvider>
  );
}
