import React, { useMemo, useState } from 'react';
import { CalendarDays, Heart, MapPin, Search, Send, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PERSONAS } from '../../data/seedData';
import { PageMotionShell, SlidingTabBar, TactileCard } from '../../components/ui/MotionPrimitives';
import { StatusBadge } from '../../components/ui/Primitives';

type FeedCategory = 'Circle Update' | 'Opportunity' | 'Skills Exchange';

interface CommunityPost {
  id: string;
  author: string;
  initials: string;
  role: string;
  circleName: string;
  category: FeedCategory;
  timestamp: string;
  body: string;
  likes: number;
}

const INITIAL_POSTS: CommunityPost[] = [
  {
    id: 'community-update-1',
    author: 'Grace Mwangi',
    initials: 'GM',
    role: 'Secretary',
    circleName: 'Umoja Welfare Group',
    category: 'Circle Update',
    timestamp: 'Today',
    body: 'The July circle meeting notice and agenda are ready. Members can review the schedule and RSVP from Events.',
    likes: 8,
  },
  {
    id: 'community-update-2',
    author: 'David Njoroge',
    initials: 'DN',
    role: 'Chairperson',
    circleName: 'Kilimani Builders Collective',
    category: 'Opportunity',
    timestamp: 'Yesterday',
    body: 'The Ruiru project team is looking for a quantity-surveying partner for its next milestone. See the Opportunities hub for details.',
    likes: 12,
  },
  {
    id: 'community-update-3',
    author: 'Brian Kamau',
    initials: 'BK',
    role: 'Voting Member',
    circleName: 'Kilimani Builders Collective',
    category: 'Skills Exchange',
    timestamp: '2 days ago',
    body: 'Available for peer knowledge-sharing on civil works planning and contractor coordination.',
    likes: 5,
  },
];

type CommunityFeedFilter = 'All' | FeedCategory;

const FEED_FILTERS: CommunityFeedFilter[] = [
  'All',
  'Circle Update',
  'Opportunity',
  'Skills Exchange',
];

export function MemberSocialFeedView() {
  const { activePersona, state, isWriteBlocked, pushToast } = useApp();
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [filter, setFilter] = useState<CommunityFeedFilter>('All');
  const [draft, setDraft] = useState('');
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const circleName =
    state.circles.find((circle) => circle.id === state.activeCircleId)?.name ?? 'MyCircle Community';

  const visiblePosts = posts.filter((post) => filter === 'All' || post.category === filter);

  const publishPost = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || isWriteBlocked) return;

    setPosts((current) => [
      {
        id: `community-post-${Date.now()}`,
        author: activePersona.name,
        initials: activePersona.initials,
        role: 'Member',
        circleName,
        category: 'Circle Update',
        timestamp: 'Just now',
        body,
        likes: 0,
      },
      ...current,
    ]);
    setDraft('');
    pushToast('Demo update published', 'This post remains on this page and is not sent to a service.', 'success');
  };

  const toggleLike = (postId: string) => {
    setLikedPostIds((current) =>
      current.includes(postId) ? current.filter((id) => id !== postId) : [...current, postId],
    );
  };

  return (
    <PageMotionShell motionKey="member-social-feed" combo="rise" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Social Feed</h1>
        <p className="mt-1 text-sm text-forest-ink/70">
          Share community updates and discover opportunities across your circles.
        </p>
      </div>

      <div className="rounded-xl border border-forest/12 bg-ivory-warm/70 px-4 py-3 text-xs text-forest-ink/70">
        Reference posts are for demonstration. Keep confidential welfare and dispute details out of community updates.
      </div>

      <form onSubmit={publishPost} className="mc-card rounded-2xl p-4 sm:p-5 space-y-3">
        <label htmlFor="community-post" className="block text-sm font-semibold text-forest-ink">
          Share an update
        </label>
        <textarea
          id="community-post"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Share a circle update, opportunity, or skill you can offer..."
          className="w-full resize-y rounded-xl border border-forest/15 bg-ivory px-3.5 py-3 text-sm focus:border-forest focus:outline-none"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-forest-ink/55">{draft.length}/500 · Local demo only</span>
          <button
            type="submit"
            disabled={isWriteBlocked || !draft.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-paper hover:bg-forest-mid disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Publish
          </button>
        </div>
      </form>

      <SlidingTabBar
        layoutGroup="member-community-feed"
        active={filter}
        onChange={setFilter}
        tabs={FEED_FILTERS.map((item) => ({
          id: item,
          label: item === 'All' ? 'All Updates' : item,
          count: item === 'All' ? posts.length : posts.filter((post) => post.category === item).length,
        }))}
      />

      <div className="space-y-4">
        {visiblePosts.map((post) => {
          const liked = likedPostIds.includes(post.id);
          return (
            <TactileCard key={post.id} className="rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest text-sm font-bold text-amber">
                    {post.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-forest-ink">{post.author}</p>
                    <p className="truncate text-xs text-forest-ink/60">
                      {post.role} · {post.circleName} · {post.timestamp}
                    </p>
                  </div>
                </div>
                <StatusBadge tone={post.category === 'Opportunity' ? 'amber' : 'neutral'}>
                  {post.category}
                </StatusBadge>
              </div>
              <p className="text-sm leading-relaxed text-forest-ink/85">{post.body}</p>
              <div className="flex items-center justify-between border-t border-forest/10 pt-3">
                <span className="text-xs text-forest-ink/55">
                  {post.likes + Number(liked)} appreciation{post.likes + Number(liked) === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  aria-pressed={liked}
                  onClick={() => toggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    liked ? 'bg-amber-tint text-amber-ink' : 'text-forest-ink/70 hover:bg-ivory-warm'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
                  {liked ? 'Appreciated' : 'Appreciate'}
                </button>
              </div>
            </TactileCard>
          );
        })}
      </div>
    </PageMotionShell>
  );
}

export function MemberPeopleConnectionsView() {
  const { state, activePersona, pushToast } = useApp();
  const [query, setQuery] = useState('');
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const circle = state.circles.find((item) => item.id === state.activeCircleId);

  const people = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return Object.values(PERSONAS).filter((person) => {
      const roles = person.rolesByCircle[state.activeCircleId];
      if (person.id === activePersona.id || !roles?.length) return false;
      return (
        !normalizedQuery ||
        person.name.toLowerCase().includes(normalizedQuery) ||
        person.bio.toLowerCase().includes(normalizedQuery) ||
        roles.join(' ').toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activePersona.id, query, state.activeCircleId]);

  const requestConnection = (personId: string, personName: string) => {
    setRequestedIds((current) => (current.includes(personId) ? current : [...current, personId]));
    pushToast('Connection request noted', `Demo request for ${personName}; no message was sent.`, 'info');
  };

  return (
    <PageMotionShell motionKey="member-people" combo="rise" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">People &amp; Connections</h1>
        <p className="mt-1 text-sm text-forest-ink/70">
          Discover members who share {circle?.name ?? 'your circles'} and request an introduction.
        </p>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-ink/45" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search members, roles, or expertise..."
          aria-label="Search people and connections"
          className="w-full rounded-xl border border-forest/15 bg-paper py-2.5 pl-10 pr-4 text-sm focus:border-forest focus:outline-none"
        />
      </div>

      <p className="text-xs text-forest-ink/60">
        Reference member profiles are shown without private contact details. Connection requests are demo-only.
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {people.map((person) => {
          const roles = person.rolesByCircle[state.activeCircleId] ?? [];
          const requested = requestedIds.includes(person.id);
          return (
            <TactileCard key={person.id} className="rounded-2xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest text-sm font-bold text-amber">
                  {person.initials}
                </div>
                <div className="min-w-0">
                  <h2 className="font-serif text-lg font-semibold text-forest-ink">{person.name}</h2>
                  <p className="text-xs text-forest-ink/60">{person.location}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {roles.map((role) => (
                  <StatusBadge key={role} tone="neutral">{role}</StatusBadge>
                ))}
                <StatusBadge tone="approved"><Users className="mr-1 h-3 w-3" />Shared circle</StatusBadge>
              </div>
              <p className="min-h-12 text-sm leading-relaxed text-forest-ink/75">{person.bio}</p>
              <button
                type="button"
                onClick={() => requestConnection(person.id, person.shortName)}
                disabled={requested}
                className="w-full rounded-xl border border-forest/15 bg-ivory px-4 py-2.5 text-sm font-semibold text-forest hover:border-forest/35 disabled:cursor-default disabled:bg-forest-tint disabled:text-forest"
              >
                {requested ? 'Request noted · demo only' : 'Request connection'}
              </button>
            </TactileCard>
          );
        })}
      </div>

      {people.length === 0 && (
        <div className="mc-card rounded-2xl p-10 text-center">
          <p className="font-semibold text-forest-ink">No matching circle members</p>
          <p className="mt-1 text-sm text-forest-ink/65">Try another name, role, or expertise.</p>
        </div>
      )}
    </PageMotionShell>
  );
}

interface CommunityEvent {
  id: string;
  title: string;
  host: string;
  date: string;
  time: string;
  location: string;
  description: string;
  status: 'Upcoming' | 'Past';
}

const COMMUNITY_EVENTS: CommunityEvent[] = [
  {
    id: 'event-kbc-showcase',
    title: 'Quarterly Project Showcase & Member Networking',
    host: 'Kilimani Builders Collective',
    date: '2027-01-16',
    time: '10:00 EAT',
    location: 'Kilimani Civic Hall · Nairobi',
    description: 'Review project milestones and meet members working across the built environment.',
    status: 'Upcoming',
  },
  {
    id: 'event-uwg-exchange',
    title: 'Community Skills & Resource Exchange',
    host: 'Umoja Welfare Group',
    date: '2027-01-23',
    time: '14:00 EAT',
    location: 'Umoja II Community Social Hall',
    description: 'A practical afternoon for members to share skills, services, and community resources.',
    status: 'Upcoming',
  },
  {
    id: 'event-peer-learning',
    title: 'Kenya Chamas Peer Learning Circle',
    host: 'MyCircle Community',
    date: '2027-02-04',
    time: '18:30 EAT',
    location: 'Online · Verified meeting link shared with RSVPs',
    description: 'Discuss clear record-keeping, member privacy, and continuity between office-bearer terms.',
    status: 'Upcoming',
  },
  {
    id: 'event-archive-workshop',
    title: 'Circle Records & Minutes Workshop',
    host: 'Mombasa Coastal Mentors',
    date: '2026-11-14',
    time: '09:30 EAT',
    location: 'Nyali, Mombasa',
    description: 'A completed peer workshop on preserving decisions and formal meeting records.',
    status: 'Past',
  },
];

type EventFilter = 'All Events' | 'Upcoming' | 'Past' | 'My RSVPs';

const EVENT_FILTERS: EventFilter[] = ['All Events', 'Upcoming', 'Past', 'My RSVPs'];

export function MemberEventsView() {
  const { isWriteBlocked, pushToast } = useApp();
  const [filter, setFilter] = useState<EventFilter>('All Events');
  const [rsvpIds, setRsvpIds] = useState<string[]>(['event-kbc-showcase']);

  const visibleEvents = COMMUNITY_EVENTS.filter((event) => {
    if (filter === 'Upcoming' || filter === 'Past') return event.status === filter;
    if (filter === 'My RSVPs') return rsvpIds.includes(event.id);
    return true;
  });

  const toggleRsvp = (event: CommunityEvent) => {
    const alreadyGoing = rsvpIds.includes(event.id);
    setRsvpIds((current) =>
      alreadyGoing ? current.filter((id) => id !== event.id) : [...current, event.id],
    );
    pushToast(
      alreadyGoing ? 'RSVP removed' : 'RSVP saved',
      `${event.title} · local demo only.`,
      'info',
    );
  };

  return (
    <PageMotionShell motionKey="member-events" combo="rise" className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-ink">Events</h1>
        <p className="mt-1 text-sm text-forest-ink/70">
          Find community gatherings, peer-learning sessions, and circle events.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone="amber">Reference Events</StatusBadge>
        <span className="text-xs text-forest-ink/60">RSVP changes are temporary in this view and are not sent.</span>
      </div>

      <SlidingTabBar
        layoutGroup="member-community-events"
        active={filter}
        onChange={setFilter}
        tabs={EVENT_FILTERS.map((item) => ({
          id: item,
          label: item,
          count:
            item === 'All Events'
              ? COMMUNITY_EVENTS.length
              : item === 'My RSVPs'
                ? rsvpIds.length
                : COMMUNITY_EVENTS.filter((event) => event.status === item).length,
        }))}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {visibleEvents.map((event) => {
          const attending = rsvpIds.includes(event.id);
          const eventDate = new Date(`${event.date}T12:00:00`).toLocaleDateString('en-KE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          });
          return (
            <TactileCard key={event.id} className="rounded-2xl p-5 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge tone={event.status === 'Upcoming' ? 'approved' : 'neutral'}>
                    {event.status}
                  </StatusBadge>
                  <span className="text-xs font-semibold text-forest-ink/60">{event.host}</span>
                </div>
                <h2 className="font-serif text-xl font-semibold text-forest-ink">{event.title}</h2>
                <p className="text-sm leading-relaxed text-forest-ink/75">{event.description}</p>
                <div className="space-y-1.5 border-t border-forest/10 pt-3 text-xs text-forest-ink/70">
                  <p className="inline-flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5 text-forest" />
                    {eventDate} · {event.time}
                  </p>
                  <p className="inline-flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-forest" />
                    {event.location}
                  </p>
                </div>
              </div>
              {event.status === 'Upcoming' && (
                <button
                  type="button"
                  onClick={() => toggleRsvp(event)}
                  disabled={isWriteBlocked}
                  aria-pressed={attending}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    attending
                      ? 'border border-forest/15 bg-forest-tint text-forest'
                      : 'bg-forest text-paper hover:bg-forest-mid'
                  }`}
                >
                  {attending ? 'Attending · Cancel RSVP' : 'RSVP to Event'}
                </button>
              )}
            </TactileCard>
          );
        })}
      </div>

      {visibleEvents.length === 0 && (
        <div className="mc-card rounded-2xl p-10 text-center">
          <CalendarDays className="mx-auto h-8 w-8 text-forest/55" />
          <p className="mt-2 font-semibold text-forest-ink">No events in this view</p>
          <p className="mt-1 text-sm text-forest-ink/65">Choose another filter to browse the reference calendar.</p>
        </div>
      )}
    </PageMotionShell>
  );
}
