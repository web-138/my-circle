export type GuestModeLevel = 'off' | 'read-only' | 'interactive';

export type GuestRestrictedAction =
  | 'like'
  | 'save'
  | 'comment'
  | 'follow'
  | 'message'
  | 'join-circle'
  | 'wallet-payment';

const MODE_KEY = 'mycircle:guest:mode';
const LIKES_KEY = 'mycircle:guest:likes';
const SAVES_KEY = 'mycircle:guest:saves';

export function loadGuestMode(): GuestModeLevel {
  try {
    const raw = window.localStorage.getItem(MODE_KEY);
    if (raw === 'read-only' || raw === 'interactive') return raw;
  } catch {
    // ignore
  }
  return 'off';
}

export function saveGuestMode(mode: GuestModeLevel): void {
  try {
    if (mode === 'off') {
      window.localStorage.removeItem(MODE_KEY);
    } else {
      window.localStorage.setItem(MODE_KEY, mode);
    }
  } catch {
    // ignore
  }
}

export function loadGuestLikes(): string[] {
  try {
    const raw = window.localStorage.getItem(LIKES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestLikes(ids: string[]): void {
  try {
    window.localStorage.setItem(LIKES_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadGuestSaves(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestSaves(ids: string[]): void {
  try {
    window.localStorage.setItem(SAVES_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

/**
 * Security & Permission Matrix for Guest Mode:
 * - Read-only Guest: browse only; all interactive actions require registration.
 * - Interactive Guest: local-only like & save allowed; comments, follows,
 *   messages, circle joining, and wallets/payments remain strictly blocked.
 */
export function canGuestPerform(
  mode: GuestModeLevel,
  action: GuestRestrictedAction,
): boolean {
  if (mode === 'interactive') {
    return action === 'like' || action === 'save';
  }
  return false;
}

export function getGuestRestrictionMessage(action: GuestRestrictedAction): string {
  switch (action) {
    case 'like':
      return 'Switch to Interactive Guest or create an account to like public posts and Reels.';
    case 'save':
      return 'Switch to Interactive Guest or create an account to save items.';
    case 'comment':
      return 'Sign up or sign in to post comments in community discussions.';
    case 'follow':
      return 'Sign up or sign in to follow circles and businesses.';
    case 'message':
      return 'Guests cannot send private messages. Sign up or sign in to message members or businesses.';
    case 'join-circle':
      return 'Private circle membership requires a verified MyCircle account. Sign up to request an invite.';
    case 'wallet-payment':
      return 'Wallets, ledgers, and financial declarations are strictly restricted to registered circle members.';
  }
}
