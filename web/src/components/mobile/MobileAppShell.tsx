import React from 'react';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileTopHeader } from './MobileTopHeader';

export function MobileAppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <MobileTopHeader />
      {children}
      <MobileBottomNav />
    </div>
  );
}
