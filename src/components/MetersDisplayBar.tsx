import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  RotateCcw,
  Sliders,
  X,
} from 'lucide-react';
import type { MeterItem } from '../utils/meterUtils.ts';

interface MetersDisplayBarProps {
  packTitle: string;
  packCreator?: string;
  packDescription?: string;
  meters: MeterItem[];
  variant: 'detail' | 'chat';
  changedIds?: string[];
  onUpdateMeterValue?: (meterId: string, patch: { value?: number; stateText?: string }) => void;
  onResetMeters?: () => void;
}

export const MetersDisplayBar: React.FC<MetersDisplayBarProps> = ({
  packTitle,
  packCreator,
  packDescription,
  meters,
  variant,
  changedIds = [],
  onUpdateMeterValue,
  onResetMeters,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [collapsedInChat, setCollapsedInChat] = useState(false);

  if (!meters || meters.length === 0) return null;

  const changedSet = new Set(changedIds);

  const renderChip = (m: MeterItem, compact = false) => {
    const isChanged = changedSet.has(m.id);
    const pct =
      m.kind === 'bar'
        ? Math.max(
            0,
            Math.min(
              100,
              Math.round(((m.value - (m.min ?? 0)) / Math.max(1, (m.max ?? 100) - (m.min ?? 0))) * 100)
            )
          )
        : 0;

    return (
      <button
        key={m.id}
        type="button"
        onClick={() => setModalOpen(true)}
        title={m.description || `${m.name}: ${m.kind === 'state' ? m.stateText || m.value : `${m.value}/${m.max ?? 100}`}`}
        className={`group relative overflow-hidden inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-left transition-all cursor-pointer ${
          isChanged
            ? 'border-sky-400 bg-sky-950/60 text-white shadow-[0_0_12px_rgba(56,189,248,0.28)]'
            : 'border-zinc-800/90 bg-zinc-900/90 text-zinc-200 hover:border-sky-500/40'
        } ${compact ? 'text-[11px]' : 'text-xs'}`}
      >
        {m.kind === 'bar' && (
          <span
            className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-sky-500/20 to-purple-500/15 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        )}
        <span className="relative z-10 shrink-0">{m.icon || '📊'}</span>
        <span className="relative z-10 font-semibold truncate max-w-[110px]">{m.name}</span>
        {variant === 'chat' && (
          <span className="relative z-10 font-mono text-[10px] text-sky-300 font-bold">
            {m.kind === 'state' ? m.stateText || String(m.value) : `${m.value}`}
          </span>
        )}
        {m.owner === 'persona' && (
          <span className="relative z-10 rounded bg-purple-500/25 px-1 text-[9px] font-bold text-purple-200">
            You
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {variant === 'detail' ? (
        <div
          data-testid="character-meters-card"
          className="rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-4 space-y-2.5 shadow-lg"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-600 text-white shadow-sm shrink-0">
                <Activity className="h-4 w-4" />
              </span>
              <div className="flex flex-wrap items-baseline gap-x-2 min-w-0">
                <span className="text-sm font-bold text-zinc-100 truncate">{packTitle}</span>
                {packCreator && (
                  <span className="text-xs text-zinc-400 truncate">
                    by @{packCreator.replace(/^@+/, '')}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              data-testid="meters-view-details-btn"
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-0.5 text-xs font-bold text-sky-400 hover:text-sky-300 shrink-0 cursor-pointer"
            >
              <span>View</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">{meters.map((m) => renderChip(m))}</div>

          <p className="text-[11px] text-zinc-500">
            Meters show at the top of the chat and change as the story plays out.
          </p>
        </div>
      ) : (
        <div
          data-testid="chat-meters-bar"
          className="border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md px-3 sm:px-6 py-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-sky-600/90 text-white shrink-0">
                <Activity className="h-3 w-3" />
              </span>
              <span className="text-[11px] font-bold text-zinc-200 truncate">{packTitle}</span>
              <span className="text-[10px] text-zinc-500 font-medium hidden sm:inline">
                ({meters.length} live)
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="chat-meters-view-btn"
                onClick={() => setModalOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-semibold text-sky-300 hover:border-sky-500/40 cursor-pointer"
              >
                <Sliders className="h-3 w-3" />
                <span>View</span>
                <ChevronRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label={collapsedInChat ? 'Expand meters bar' : 'Collapse meters bar'}
                onClick={() => setCollapsedInChat((v) => !v)}
                className="rounded-lg border border-zinc-800 bg-zinc-900 p-1 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                {collapsedInChat ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {!collapsedInChat && (
            <div className="mt-2 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
              {meters.map((m) => renderChip(m, true))}
            </div>
          )}
        </div>
      )}

      {/* Detailed View / Live Adjust Modal (portaled to body to escape parent z-index stacking contexts) */}
      {modalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in"
            onClick={() => setModalOpen(false)}
          >
            <div
              data-testid="meters-detail-modal"
              className="w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-600 text-white shrink-0">
                  <Activity className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">{packTitle}</h3>
                  {packCreator && (
                    <p className="text-xs text-zinc-400 truncate">by @{packCreator.replace(/^@+/, '')}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {variant === 'chat' && onResetMeters && (
                  <button
                    type="button"
                    onClick={() => onResetMeters()}
                    className="flex items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-sky-500/40 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close meters modal"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {packDescription && (
                <p className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5 text-xs text-zinc-300">
                  {packDescription}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {meters.map((m) => {
                  const min = m.min ?? 0;
                  const max = m.max ?? 100;
                  const pct =
                    m.kind === 'bar'
                      ? Math.max(0, Math.min(100, Math.round(((m.value - min) / Math.max(1, max - min)) * 100)))
                      : 0;
                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span>{m.icon || '📊'}</span>
                          <span className="text-xs font-bold text-zinc-100 truncate">{m.name}</span>
                          {m.owner === 'persona' && (
                            <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[9px] font-bold text-purple-200">
                              Persona
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono font-bold text-sky-300 shrink-0">
                          {m.kind === 'state' ? m.stateText || String(m.value) : `${m.value}/${max}`}
                        </span>
                      </div>

                      {m.kind === 'bar' ? (
                        variant === 'chat' && onUpdateMeterValue ? (
                          <input
                            type="range"
                            min={min}
                            max={max}
                            value={m.value}
                            aria-label={`Adjust ${m.name}`}
                            onChange={(e) => onUpdateMeterValue(m.id, { value: Number(e.target.value) })}
                            className="w-full accent-sky-500 cursor-pointer"
                          />
                        ) : (
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-purple-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        )
                      ) : variant === 'chat' && onUpdateMeterValue ? (
                        <input
                          type="text"
                          value={m.stateText || ''}
                          aria-label={`Set ${m.name} state`}
                          onChange={(e) => onUpdateMeterValue(m.id, { stateText: e.target.value })}
                          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-200 focus:border-sky-500 focus:outline-none"
                        />
                      ) : null}

                      {m.description && (
                        <p className="text-[11px] text-zinc-400 leading-snug">{m.description}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};
