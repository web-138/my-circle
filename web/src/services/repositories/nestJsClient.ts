/**
 * NestJS Phase 1 HTTP Client for MyCircle Web (`ADR-001`, `API-002`).
 * Connects to the NestJS `/api/v1` backend when `VITE_API_BASE_URL` is configured.
 */

export interface ApiClientConfig {
  baseUrl: string;
  getAuthToken: () => string | null;
  devUserId?: string;
}

export class NestJsApiClient {
  constructor(private readonly config: ApiClientConfig) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set('Content-Type', 'application/json');

    const token = this.config.getAuthToken();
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

  getMe() {
    return this.request('/users/me');
  }

  listDiscoverableCircles() {
    return this.request('/circles/discover');
  }

  createCircle(body: { name: string; slug: string; type: string; visibility?: string; profileName?: string }) {
    return this.request('/circles', { method: 'POST', body: JSON.stringify(body) });
  }

  listCircleMembers(circleId: string) {
    return this.request(`/circles/${circleId}/members`);
  }

  listAnnouncements(circleId: string) {
    return this.request(`/circles/${circleId}/announcements`);
  }

  postAnnouncement(circleId: string, body: { title: string; body: string }) {
    return this.request(`/circles/${circleId}/announcements`, { method: 'POST', body: JSON.stringify(body) });
  }
}
