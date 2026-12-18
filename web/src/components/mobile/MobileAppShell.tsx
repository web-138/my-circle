import React, { useState } from 'react';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileComposeSheet } from './MobileComposeSheet';
import { MobileTopHeader } from './MobileTopHeader';

export function MobileAppShell({ children }: { children: React.ReactNode }) {
  const [composeOpen, setComposeOpen] = useState(false);

  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <MobileTopHeader />
      {children}
      <MobileBottomNav onOpenCompose={() => setComposeOpen(true)} />
      <MobileComposeSheet open={composeOpen} onClose={() => setComposeOpen(false)} />
    </div>
  );
}
