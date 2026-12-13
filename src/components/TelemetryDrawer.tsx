"use client";

import React from "react";
import { Activity, X } from "lucide-react";
import { TelemetryEvent } from "@/lib/types";

interface TelemetryDrawerProps {
  open: boolean;
  events: TelemetryEvent[];
  onClose: () => void;
}

export function TelemetryDrawer({ open, events, onClose }: TelemetryDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Product Telemetry Stream</h3>
              <p className="text-[11px] text-slate-500">
                Live PM event taxonomy (PostHog / Mixpanel ready)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px]"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-700">{ev.name}</span>
                <span className="text-slate-400">{ev.timestamp}</span>
              </div>
              <pre className="mt-1.5 overflow-x-auto text-[10px] text-slate-600">
                {JSON.stringify(ev.properties, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
