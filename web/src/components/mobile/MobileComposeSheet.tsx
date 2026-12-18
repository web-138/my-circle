import React, { useState } from 'react';
import { MessageSquare, Send, ShieldCheck, Users, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function MobileComposeSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { apiUser, enterMemberWorkspace } = useApp();
  const [selectedAction, setSelectedAction] = useState<'message' | 'circle' | 'mgr'>('message');

  if (!open || !apiUser) return null;

  const handleGo = () => {
    onClose();
    if (selectedAction === 'message') {
      enterMemberWorkspace('inbox');
    } else if (selectedAction === 'circle') {
      enterMemberWorkspace('my-circles');
    } else {
      enterMemberWorkspace('merry-go-round');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 md:hidden bg-black/50 backdrop-blur-xs flex items-end"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Compose"
    >
      <div className="w-full rounded-t-3xl bg-white p-5 pb-8 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Quick Action</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close compose"
            className="p-1.5 rounded-full bg-slate-100 text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedAction('message')}
            className={`flex items-center gap-3 rounded-xl border p-3 text-left ${
              selectedAction === 'message'
                ? 'border-emerald-600 bg-emerald-50/70'
                : 'border-slate-200 bg-white'
            }`}
          >
            <MessageSquare className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Send Direct Message</p>
              <p className="text-xs text-slate-500">Open Unified Inbox with participant-only auth</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedAction('circle')}
            className={`flex items-center gap-3 rounded-xl border p-3 text-left ${
              selectedAction === 'circle'
                ? 'border-emerald-600 bg-emerald-50/70'
                : 'border-slate-200 bg-white'
            }`}
          >
            <Users className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Circle Workspace</p>
              <p className="text-xs text-slate-500">Post updates or manage circle activities</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedAction('mgr')}
            className={`flex items-center gap-3 rounded-xl border p-3 text-left ${
              selectedAction === 'mgr'
                ? 'border-emerald-600 bg-emerald-50/70'
                : 'border-slate-200 bg-white'
            }`}
          >
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Merry-Go-Round</p>
              <p className="text-xs text-slate-500">Officer-gated payout requests & dual-control</p>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={handleGo}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Send className="w-4 h-4" />
          Continue
        </button>
      </div>
    </div>
  );
}
