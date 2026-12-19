import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Ban,
  Briefcase,
  Building2,
  Check,
  CheckCheck,
  FileText,
  Flag,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Paperclip,
  Search,
  Send,
  Share2,
  ShieldAlert,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createNestJsApiClient } from '../services/repositories/nestJsClient';
import {
  INITIAL_UNIFIED_THREADS,
  MessageAttachment,
  SHAREABLE_ITEMS,
  SharedContentCard,
  UnifiedMessage,
  UnifiedThread,
  UnifiedThreadCategory,
} from '../data/unifiedMessagingData';
import { StatusBadge } from './ui/Primitives';

type InboxFilter = 'All' | UnifiedThreadCategory;

const FILTERS: InboxFilter[] = [
  'All',
  'Personal',
  'Circle',
  'Business',
  'Opportunity',
  'Request',
];

export function UnifiedInboxWorkspace() {
  const { state, apiUser, isWriteBlocked, pushToast, navigatePublic } = useApp();
  const isGuestOrUnauth = !apiUser && state.experience === 'public';

  const [threads, setThreads] = useState<UnifiedThread[]>([]);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [threadsError, setThreadsError] = useState<string | null>(null);

  useEffect(() => {
    if (state.experience === 'public') {
      setThreads([]);
      setThreadsError(null);
      setLoadingThreads(false);
      return;
    }

    if (!apiUser) {
      setThreads(INITIAL_UNIFIED_THREADS);
      setThreadsError(null);
      setLoadingThreads(false);
      return;
    }

    const client = createNestJsApiClient();
    if (!client) {
      setThreads([]);
      setThreadsError('Messaging is unavailable because the API is not configured.');
      setLoadingThreads(false);
      return;
    }
    setLoadingThreads(true);
    setThreadsError(null);
    client
      .listMessagingThreads()
      .then((rows) => {
        const mapped: UnifiedThread[] = (rows ?? []).map((r: any) => ({
          id: r.id,
          category: r.category ?? 'Personal',
          title: r.title,
          participantsLabel: `${(r.participantIds ?? []).length} participants`,
          unreadCount: (r.messages ?? []).filter(
            (m: any) => !(m.readByUserIds ?? []).includes(apiUser.id),
          ).length,
          lastTimestamp: r.updatedAt ? new Date(r.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
          confidential: Boolean(r.confidential),
          authorizedOnly: true,
          blocked: (r.blockedByUserIds ?? []).includes(apiUser.id),
          requestStatus: r.requestStatus,
          messages: (r.messages ?? []).map((m: any) => ({
            id: m.id,
            senderName: m.senderUserId === apiUser.id ? 'You' : m.senderUserId,
            isSelf: m.senderUserId === apiUser.id,
            body: m.body,
            timestamp: m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
            status: (m.readByUserIds ?? []).length > 1 ? 'read' : 'delivered',
            attachments: (m.attachments ?? []).map((a: any) => ({
              id: a.id,
              name: a.fileName,
              type: a.mimeType,
              sizeLabel: `${Math.max(1, Math.round((a.sizeBytes ?? 0) / 1024))} KB`,
            })),
            sharedCard: m.sharedItemJson ?? undefined,
          })),
        }));
        setThreads(mapped);
        if (mapped.length > 0) setSelectedId(mapped[0].id);
      })
      .catch((err) => {
        setThreadsError(err instanceof Error ? err.message : 'Failed to load conversations.');
        setThreads([]);
      })
      .finally(() => setLoadingThreads(false));
  }, [apiUser, state.experience]);

  const [activeFilter, setActiveFilter] = useState<InboxFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_UNIFIED_THREADS[0].id);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [revealedConfidential, setRevealedConfidential] = useState<Record<string, boolean>>({});

  const [composerText, setComposerText] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<MessageAttachment[]>([]);
  const [pendingShare, setPendingShare] = useState<SharedContentCard | null>(null);
  const [sharePickerOpen, setSharePickerOpen] = useState(false);
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const unreadByFilter = useMemo(() => {
    const counts: Record<InboxFilter, number> = {
      All: 0,
      Personal: 0,
      Circle: 0,
      Business: 0,
      Opportunity: 0,
      Request: 0,
    };
    for (const t of threads) {
      if (t.blocked) continue;
      counts.All += t.unreadCount;
      counts[t.category] += t.unreadCount;
    }
    return counts;
  }, [threads]);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (activeFilter !== 'All' && t.category !== activeFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.participantsLabel.toLowerCase().includes(q) ||
        t.messages.some((m) => m.body.toLowerCase().includes(q))
      );
    });
  }, [threads, activeFilter, searchQuery]);

  const activeThread =
    threads.find((t) => t.id === selectedId) ?? filteredThreads[0] ?? null;

  const selectThread = (threadId: string) => {
    setSelectedId(threadId);
    setMobileShowDetail(true);
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)),
    );
  };

  const handleAttachFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const sizeKB = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
    setPendingAttachments((prev) => [
      ...prev,
      {
        id: `att-${Date.now()}`,
        name: file.name,
        type: isImage ? 'image' : 'file',
        sizeLabel,
      },
    ]);
    e.target.value = '';
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || isGuestOrUnauth || isWriteBlocked || activeThread.blocked) return;
    if (!composerText.trim() && pendingAttachments.length === 0 && !pendingShare) return;

    const msgId = `msg-${Date.now()}`;
    const newMessage: UnifiedMessage = {
      id: msgId,
      senderName: 'You',
      isSelf: true,
      body: composerText.trim() || (pendingShare ? `Shared ${pendingShare.kind}: ${pendingShare.title}` : 'Sent attachment'),
      timestamp: 'Just now',
      status: 'sent',
      attachments: pendingAttachments.length > 0 ? pendingAttachments : undefined,
      sharedCard: pendingShare ?? undefined,
    };

    const targetId = activeThread.id;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetId
          ? {
              ...t,
              lastTimestamp: 'Just now',
              messages: [...t.messages, newMessage],
            }
          : t,
      ),
    );
    setComposerText('');
    setPendingAttachments([]);
    setPendingShare(null);

    // Real-time delivery & typing indicator simulation
    setTypingThreadId(targetId);
    window.setTimeout(() => {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === msgId ? { ...m, status: 'delivered' } : m,
                ),
              }
            : t,
        ),
      );
    }, 500);

    window.setTimeout(() => {
      setTypingThreadId((curr) => (curr === targetId ? null : curr));
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === msgId ? { ...m, status: 'read' } : m,
                ),
              }
            : t,
        ),
      );
    }, 1400);
  };

  const handleAcceptRequest = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? { ...t, isRequest: false, category: 'Business', unreadCount: 0 }
          : t,
      ),
    );
    pushToast('Request Accepted', 'Conversation moved to Businesses.', 'success');
  };

  const handleDeclineRequest = (threadId: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== threadId));
    pushToast('Request Declined', 'Message request removed.', 'info');
  };

  const handleToggleBlock = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, blocked: !t.blocked } : t)),
    );
    pushToast('Safety Control Updated', 'Sender block status updated.', 'warning');
  };

  const handleReportThread = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, reported: true } : t)),
    );
    pushToast('Conversation Reported', 'Flagged for Trust & Safety review.', 'warning');
  };

  const renderCategoryIcon = (cat: UnifiedThreadCategory) => {
    switch (cat) {
      case 'Personal':
        return <User className="w-3 h-3" />;
      case 'Circle':
        return <Users className="w-3 h-3" />;
      case 'Business':
        return <Building2 className="w-3 h-3" />;
      case 'Opportunity':
        return <Briefcase className="w-3 h-3" />;
      case 'Request':
        return <MessageSquare className="w-3 h-3" />;
    }
  };

  return (
    <div className="space-y-4" data-testid="unified-inbox-workspace">
      {!apiUser && state.experience !== 'public' && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-forest-ink/70">
          <StatusBadge tone="amber">Reference Data</StatusBadge>
          <span>Sample conversations for this local demo; messages are not delivered.</span>
        </div>
      )}
      {threadsError && (
        <div
          role="alert"
          className="rounded-xl border border-amber/35 bg-amber-tint/75 px-4 py-3 text-xs text-forest-ink"
        >
          Unable to load live conversations: {threadsError}
        </div>
      )}
      {/* Category Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setActiveFilter(f)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                activeFilter === f
                  ? 'bg-forest text-amber'
                  : 'bg-paper border border-forest/15 text-forest-ink hover:border-forest/40'
              }`}
            >
              <span>{f}</span>
              {unreadByFilter[f] > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber text-forest-ink text-[10px] font-bold">
                  {unreadByFilter[f]}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-forest-ink/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-paper border border-forest/15 text-xs focus:outline-none focus:border-forest"
          />
        </div>
      </div>

      {/* Main 2-Pane Unified Inbox */}
      <div className="mc-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
        {/* Thread List */}
        <div
          className={`lg:col-span-5 border-r border-forest/10 divide-y divide-forest/10 overflow-y-auto max-h-[640px] ${
            mobileShowDetail ? 'hidden lg:block' : 'block'
          }`}
        >
          {loadingThreads ? (
            <div className="p-6 text-center text-xs text-forest-ink/60">Loading conversations...</div>
          ) : filteredThreads.length === 0 ? (
            <div className="p-6 text-center text-xs text-forest-ink/60">
              {threadsError ? 'Conversations are unavailable right now.' : 'No conversations in this category.'}
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const active = thread.id === activeThread?.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => selectThread(thread.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    active ? 'bg-forest-tint/70' : 'hover:bg-ivory/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <StatusBadge
                      tone={
                        thread.confidential || thread.isRequest
                          ? 'amber'
                          : thread.blocked
                            ? 'danger'
                            : 'neutral'
                      }
                    >
                      {thread.confidential ? (
                        <Lock className="w-3 h-3" />
                      ) : (
                        renderCategoryIcon(thread.category)
                      )}
                      {thread.category}
                    </StatusBadge>
                    <div className="flex items-center gap-1.5">
                      {thread.unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-amber text-forest-ink text-[10px] font-bold flex items-center justify-center">
                          {thread.unreadCount}
                        </span>
                      )}
                      <span className="text-[11px] text-forest-ink/55">
                        {thread.lastTimestamp}
                      </span>
                    </div>
                  </div>
                  <p
                    className={`text-sm text-forest-ink line-clamp-1 ${
                      thread.unreadCount > 0 ? 'font-bold' : 'font-semibold'
                    }`}
                  >
                    {thread.title}
                  </p>
                  <p className="text-[11px] text-forest-ink/60 truncate mt-0.5">
                    {thread.confidential
                      ? 'Confidential thread · open to reveal'
                      : thread.messages[thread.messages.length - 1]?.body || thread.participantsLabel}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Active Thread Detail */}
        <div
          className={`lg:col-span-7 flex flex-col bg-paper ${
            mobileShowDetail ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {activeThread ? (
            <>
              {/* Thread Header */}
              <div className="px-5 py-3.5 border-b border-forest/10 flex flex-wrap items-center justify-between gap-2 bg-ivory/60">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="lg:hidden text-xs font-bold text-forest mb-1 block cursor-pointer"
                  >
                    ← Back to Inbox
                  </button>
                  <h2 className="font-serif text-lg font-semibold text-forest-ink truncate">
                    {activeThread.title}
                  </h2>
                  <p className="text-[11px] text-forest-ink/65">
                    {activeThread.participantsLabel}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleBlock(activeThread.id)}
                    title={activeThread.blocked ? 'Unblock sender' : 'Block sender'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                      activeThread.blocked
                        ? 'bg-status-danger-bg border-red-700/30 text-red-800'
                        : 'bg-paper border-forest/15 text-forest-ink/75 hover:border-forest/40'
                    }`}
                  >
                    <Ban className="w-3 h-3" />
                    {activeThread.blocked ? 'Blocked' : 'Block'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReportThread(activeThread.id)}
                    disabled={activeThread.reported}
                    title="Report conversation"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-paper border border-forest/15 text-[11px] font-semibold text-forest-ink/75 hover:border-forest/40 disabled:opacity-50 cursor-pointer"
                  >
                    <Flag className="w-3 h-3" />
                    {activeThread.reported ? 'Reported' : 'Report'}
                  </button>
                </div>
              </div>

              {/* Message Request Banner */}
              {activeThread.isRequest && (
                <div className="px-5 py-3 bg-amber/15 border-b border-amber/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-forest-ink">
                    Incoming Message Request — accept to reply and move to Businesses.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAcceptRequest(activeThread.id)}
                      className="px-3 py-1 rounded-lg bg-forest text-paper font-bold cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeclineRequest(activeThread.id)}
                      className="px-3 py-1 rounded-lg bg-paper border border-forest/20 text-forest-ink font-bold cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              )}

              {/* Messages Stream */}
              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {activeThread.confidential && !revealedConfidential[activeThread.id] ? (
                  <div className="p-5 rounded-2xl bg-amber-tint border border-amber/35 text-center space-y-2">
                    <Lock className="w-5 h-5 text-forest mx-auto" />
                    <p className="text-xs font-semibold text-forest-ink">
                      Confidential welfare correspondence is redacted by default.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedConfidential((prev) => ({
                          ...prev,
                          [activeThread.id]: true,
                        }))
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-forest text-paper text-xs font-bold cursor-pointer"
                    >
                      Reveal Thread
                    </button>
                  </div>
                ) : (
                  activeThread.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs space-y-2 ${
                          msg.isSelf
                            ? 'bg-forest text-paper'
                            : 'bg-ivory border border-forest/10 text-forest-ink'
                        }`}
                      >
                        {!msg.isSelf && (
                          <p className="text-[10px] font-bold text-forest">{msg.senderName}</p>
                        )}
                        <p className="leading-relaxed">{msg.body}</p>

                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="space-y-1 pt-1">
                            {msg.attachments.map((att) => (
                              <div
                                key={att.id}
                                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[11px] ${
                                  msg.isSelf
                                    ? 'bg-paper/15 text-paper'
                                    : 'bg-paper border border-forest/15 text-forest-ink'
                                }`}
                              >
                                {att.type === 'image' ? (
                                  <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <FileText className="w-3.5 h-3.5 shrink-0" />
                                )}
                                <span className="truncate font-semibold">{att.name}</span>
                                <span className="opacity-70 shrink-0">{att.sizeLabel}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {msg.sharedCard && (
                          <div
                            className={`p-2.5 rounded-xl border text-[11px] ${
                              msg.isSelf
                                ? 'bg-paper/15 border-paper/25 text-paper'
                                : 'bg-paper border-forest/15 text-forest-ink'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber block">
                              Shared {msg.sharedCard.kind}
                            </span>
                            <p className="font-semibold mt-0.5">{msg.sharedCard.title}</p>
                            <p className="opacity-75 text-[10px]">{msg.sharedCard.subtitle}</p>
                          </div>
                        )}

                        <div
                          className={`flex items-center justify-end gap-1 text-[10px] ${
                            msg.isSelf ? 'text-paper/70' : 'text-forest-ink/50'
                          }`}
                        >
                          <span>{msg.timestamp}</span>
                          {msg.isSelf && msg.status === 'sent' && <Check className="w-3 h-3" />}
                          {msg.isSelf && msg.status === 'delivered' && (
                            <CheckCheck className="w-3 h-3" />
                          )}
                          {msg.isSelf && msg.status === 'read' && (
                            <CheckCheck className="w-3 h-3 text-amber" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {typingThreadId === activeThread.id && (
                  <div className="text-[11px] text-forest-ink/60 italic px-1">
                    Typing...
                  </div>
                )}
              </div>

              {/* Composer */}
              {isGuestOrUnauth ? (
                <div className="p-4 border-t border-forest/10 bg-ivory flex items-center justify-between gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-forest-ink/80 font-semibold">
                    <ShieldAlert className="w-4 h-4 text-amber" />
                    Guests cannot send private messages. Sign in to participate.
                  </span>
                  <button
                    type="button"
                    onClick={() => navigatePublic('/login')}
                    className="px-3 py-1.5 rounded-lg bg-forest text-paper font-bold cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              ) : activeThread.blocked ? (
                <div className="p-4 border-t border-forest/10 bg-ivory text-center text-xs text-forest-ink/65">
                  You blocked this sender. Unblock above to resume messaging.
                </div>
              ) : (
                <form
                  onSubmit={handleSendMessage}
                  className="p-4 border-t border-forest/10 bg-ivory/40 space-y-2.5"
                >
                  {(pendingAttachments.length > 0 || pendingShare) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {pendingAttachments.map((att) => (
                        <span
                          key={att.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-paper border border-forest/15 text-[11px] font-semibold"
                        >
                          <Paperclip className="w-3 h-3 text-forest" />
                          {att.name}
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAttachments((p) => p.filter((x) => x.id !== att.id))
                            }
                            className="cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                      {pendingShare && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber/20 border border-amber/40 text-[11px] font-semibold">
                          <Share2 className="w-3 h-3 text-forest" />
                          {pendingShare.kind}: {pendingShare.title}
                          <button
                            type="button"
                            onClick={() => setPendingShare(null)}
                            className="cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      )}
                    </div>
                  )}

                  {sharePickerOpen && (
                    <div className="p-3 rounded-xl bg-paper border border-forest/15 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-forest-ink">
                        <span>Share a Post, Reel, or Opportunity</span>
                        <button
                          type="button"
                          onClick={() => setSharePickerOpen(false)}
                          className="cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {SHAREABLE_ITEMS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setPendingShare(item);
                            setSharePickerOpen(false);
                          }}
                          className="w-full text-left p-2 rounded-lg hover:bg-ivory text-xs flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="font-semibold truncate">{item.title}</span>
                          <StatusBadge tone="neutral">{item.kind}</StatusBadge>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleAttachFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Attach image or file"
                      className="p-2 rounded-xl bg-paper border border-forest/15 text-forest-ink/75 hover:border-forest cursor-pointer"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSharePickerOpen((v) => !v)}
                      title="Share Post, Reel, or Opportunity"
                      className="p-2 rounded-xl bg-paper border border-forest/15 text-forest-ink/75 hover:border-forest cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                      disabled={isWriteBlocked || activeThread.isRequest}
                      placeholder={
                        activeThread.isRequest
                          ? 'Accept message request above to reply...'
                          : 'Write a message...'
                      }
                      className="flex-1 px-3.5 py-2 rounded-xl bg-paper border border-forest/15 text-xs focus:outline-none focus:border-forest disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={isWriteBlocked || activeThread.isRequest}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-forest-ink/60">
              Select a conversation to view messages.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
