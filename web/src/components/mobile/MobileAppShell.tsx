import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { AdminTab } from '../../types/mycircle';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileComposeSheet } from './MobileComposeSheet';
import { MobileShellProvider } from './MobileShellContext';

export function MobileAppShell({ children }: { children: React.ReactNode }) {
  const { state } = useApp();
  const [composeOpen, setComposeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');

  useEffect(() => {
    setMenuOpen(false);
  }, [state.experience]);

  return (
    <MobileShellProvider value={{ menuOpen, setMenuOpen, adminTab, setAdminTab }}>
      <div className={`min-h-dvh ${state.experience === 'public' ? '' : 'pb-20 md:pb-0'}`}>
        {children}
        <MobileBottomNav onOpenCompose={() => setComposeOpen(true)} />
        <MobileComposeSheet open={composeOpen} onClose={() => setComposeOpen(false)} />
      </div>
    </MobileShellProvider>
  );
}
