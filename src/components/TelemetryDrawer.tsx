'use client';

import { Activity, X } from 'lucide-react';
import type { TelemetryEvent } from '@/lib/pulsecheckData';

interface EventsDrawerProps {
  open: boolean;
  events: TelemetryEvent[];
  onClose: () => void;
}

export function EventsDrawer({ open, events, onClose }: EventsDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Product telemetry stream"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#121215]">
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Activity size={16} strokeWidth={1.5} className="text-[#3B82F6]" />
            <div>
              <h2 className="text-[14px] font-medium text-[#F4F4F5]">Product telemetry stream</h2>
              <p className="text-[11px] text-[#71717A]">
                Live event taxonomy (PostHog and Mixpanel ready)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close telemetry stream"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] transition-colors duration-150 hover:text-[#F4F4F5]"
          >
            <X size={15} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-lg border border-white/8 bg-[#0E0E10] p-3 font-mono text-[11px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#3B82F6]">{ev.name}</span>
                <span className="text-[#71717A] tabular-nums">{ev.timestamp}</span>
              </div>
              <pre className="mt-2 overflow-x-auto text-[#A1A1AA]">
                {JSON.stringify(ev.payload, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
