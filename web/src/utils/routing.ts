import {
  CircleWorkspaceTab,
  GovernanceTab,
  MemberPersonalTab,
} from '../types/mycircle';

export type ParsedMemberRoute =
  | {
      scope: 'personal';
      personalTab: MemberPersonalTab;
      threadId?: string;
    }
  | {
      scope: 'circle';
      circleId: string;
      circleTab: CircleWorkspaceTab;
      govTab?: GovernanceTab;
    };

const PERSONAL_PATH_MAP: Record<string, MemberPersonalTab> = {
  '/home': 'home',
  '/circles': 'my-circles',
  '/money': 'my-money',
  '/passport': 'passport',
  '/opportunities': 'opportunities',
  '/skills': 'skills',
  '/inbox': 'inbox',
  '/profile': 'profile',
};

const PERSONAL_TAB_TO_PATH: Record<MemberPersonalTab, string> = {
  home: '/home',
  'my-circles': '/circles',
  'merry-go-round': '/money',
  'my-money': '/money',
  opportunities: '/opportunities',
  skills: '/skills',
  passport: '/passport',
  inbox: '/inbox',
  profile: '/profile',
};

const CIRCLE_PATH_TO_TAB: Record<string, CircleWorkspaceTab> = {
  overview: 'overview',
  money: 'money',
  governance: 'meetings',
  meetings: 'meetings',
  welfare: 'welfare',
  projects: 'goals',
  goals: 'goals',
  disputes: 'disputes',
  members: 'members',
};

const CIRCLE_TAB_TO_PATH: Record<CircleWorkspaceTab, string> = {
  overview: 'overview',
  money: 'money',
  meetings: 'governance',
  welfare: 'welfare',
  goals: 'projects',
  disputes: 'disputes',
  members: 'members',
};

const VALID_GOV_TABS = new Set<GovernanceTab>([
  'overview',
  'meetings',
  'agendas',
  'proposals',
  'votes',
  'decisions',
  'resolutions',
  'minutes',
  'admin',
]);

export function parseMemberRoute(pathname: string): ParsedMemberRoute | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/home') {
    return { scope: 'personal', personalTab: 'home' };
  }

  if (clean.startsWith('/inbox/')) {
    const threadId = decodeURIComponent(clean.slice('/inbox/'.length));
    return { scope: 'personal', personalTab: 'inbox', threadId };
  }

  if (PERSONAL_PATH_MAP[clean]) {
    return { scope: 'personal', personalTab: PERSONAL_PATH_MAP[clean] };
  }

  const circleMatch = clean.match(/^\/circles\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?$/);
  if (circleMatch) {
    const circleId = decodeURIComponent(circleMatch[1]);
    const segment = circleMatch[2] || 'overview';
    const subSegment = circleMatch[3];
    const circleTab = CIRCLE_PATH_TO_TAB[segment] ?? 'overview';

    if (circleTab === 'meetings') {
      const govTab =
        subSegment && VALID_GOV_TABS.has(subSegment as GovernanceTab)
          ? (subSegment as GovernanceTab)
          : 'overview';
      return { scope: 'circle', circleId, circleTab: 'meetings', govTab };
    }

    return { scope: 'circle', circleId, circleTab };
  }

  return null;
}

export function buildMemberPath(route: ParsedMemberRoute): string {
  if (route.scope === 'personal') {
    if (route.personalTab === 'inbox' && route.threadId) {
      return `/inbox/${encodeURIComponent(route.threadId)}`;
    }
    return PERSONAL_TAB_TO_PATH[route.personalTab] ?? '/home';
  }

  const segment = CIRCLE_TAB_TO_PATH[route.circleTab] ?? 'overview';
  if (route.circleTab === 'meetings' && route.govTab && route.govTab !== 'overview') {
    return `/circles/${encodeURIComponent(route.circleId)}/governance/${route.govTab}`;
  }
  return `/circles/${encodeURIComponent(route.circleId)}/${segment}`;
}

export function syncBrowserUrl(path: string, replace = false): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === path) return;
  if (replace) {
    window.history.replaceState(null, '', path);
  } else {
    window.history.pushState(null, '', path);
  }
}
