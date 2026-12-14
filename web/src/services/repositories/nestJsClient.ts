import { getCurrentFirebaseIdToken } from '../firebase';

/**
 * NestJS Phase 1 HTTP Client for MyCircle Web (`ADR-001`, `API-002`).
 * Connects to the NestJS `/api/v1` backend when `VITE_API_BASE_URL` is configured.
 */

export interface DiscoverableCircleApiRecord {
  id: string;
  name: string;
  slug: string;
  type: string;
  visibility: string;
  configJson?: Record<string, unknown>;
  createdAt: string;
  _count?: { memberships: number };
}

export interface MeRoleRecord {
  role: {
    id: string;
    name: string;
    permissionsJson: string[];
  };
}

export interface MeMembershipRecord {
  id: string;
  circleId: string;
  profileName: string;
  status: string;
  joinedAt: string;
  circle: {
    id: string;
    name: string;
    slug: string;
    type: string;
    visibility: string;
    configJson?: Record<string, unknown>;
  };
  roles: MeRoleRecord[];
}

export interface MeApiResponse {
  id: string;
  firebaseUid: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  locale: string;
  discoverable: boolean;
  memberships: MeMembershipRecord[];
}

export interface ApiClientConfig {
  baseUrl: string;
  getAuthToken: () => Promise<string | null> | string | null;
  devUserId?: string;
}

export class NestJsApiClient {
  constructor(private readonly config: ApiClientConfig) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set('Content-Type', 'application/json');

    const token = await this.config.getAuthToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    } else if (this.config.devUserId) {
      headers.set('x-user-id', this.config.devUserId);
    }

    const res = await fetch(`${this.config.baseUrl.replace(/\/$/, '')}${path}`, {
      ...init,
      headers,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API ${res.status}: ${text}`);
    }
    return res.json() as Promise<T>;
  }

  health() {
    return this.request<{ module: string; status: string }>('/circles/health');
  }

  getMe() {
    return this.request<MeApiResponse>('/users/me');
  }

  listDiscoverableCircles() {
    return this.request<DiscoverableCircleApiRecord[]>('/circles/discover');
  }

  getDiscoverableCircle(slug: string) {
    return this.request<DiscoverableCircleApiRecord>(`/circles/discover/${encodeURIComponent(slug)}`);
  }

  createCircle(body: {
    name: string;
    slug: string;
    type: 'chama' | 'welfare' | 'investment' | 'professional' | 'custom';
    visibility?: 'private' | 'discoverable';
    profileName?: string;
    configJson?: Record<string, unknown>;
  }) {
    return this.request<{ id: string; slug: string; name: string; visibility: string }>('/circles', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  listCircleMembers(circleId: string) {
    return this.request(`/circles/${circleId}/members`);
  }

  listAnnouncements(circleId: string) {
    return this.request<Array<{ id: string; title: string; body: string; authorUserId: string; createdAt: string }>>(
      `/circles/${circleId}/announcements`,
    );
  }

  postAnnouncement(circleId: string, body: { title: string; body: string }) {
    return this.request(`/circles/${circleId}/announcements`, { method: 'POST', body: JSON.stringify(body) });
  }

  listMeetings(circleId: string) {
    return this.request<Array<{ id: string; title: string; scheduledAt: string; status: string }>>(
      `/circles/${circleId}/meetings`,
    );
  }

  listVotes(circleId: string) {
    return this.request<Array<{ id: string; title: string; ballotType: string; quorumPct: number; status: string }>>(
      `/circles/${circleId}/governance/votes`,
    );
  }

  listContributions(circleId: string) {
    return this.request<
      Array<{
        id: string;
        circleId: string;
        userId: string;
        amountKes: number;
        reconciliationType: string;
        createdAt: string;
      }>
    >(`/circles/${circleId}/finance/contributions`);
  }

  recordContribution(
    circleId: string,
    body: { amountKes: number; reconciliationType?: 'provider_verified' | 'manual'; proofType?: string },
  ) {
    return this.request(`/circles/${circleId}/finance/contributions`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }
}

export function createNestJsApiClient(): NestJsApiClient | null {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  if (!baseUrl) return null;

  return new NestJsApiClient({
    baseUrl,
    getAuthToken: async () => {
      const freshToken = await getCurrentFirebaseIdToken();
      if (freshToken) return freshToken;
      if (typeof window !== 'undefined') {
        return window.sessionStorage.getItem('mycircle_firebase_token');
      }
      return null;
    },
  });
}
