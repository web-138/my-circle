import React, { createContext, useContext } from 'react';
import type { AdminTab } from '../../types/mycircle';

interface MobileShellContextValue {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  setAdminTab: (tab: AdminTab) => void;
  adminTab: AdminTab;
}

const MobileShellContext = createContext<MobileShellContextValue | null>(null);

export const MobileShellProvider = MobileShellContext.Provider;

export function useMobileShell() {
  const context = useContext(MobileShellContext);
  if (!context) {
    throw new Error('useMobileShell must be used within MobileShellProvider.');
  }
  return context;
}
