import React, { useState, useMemo } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import {
  createMetersFromNames,
  guessMeterIcon,
  METER_PRESET_TEMPLATES,
  parseMeterPack,
  serializeMeterPack,
  type MeterItem,
  type MeterKind,
  type MeterPackConfig,
} from '../utils/meterUtils.ts';

interface MetersEditorProps {
  value: string | null | undefined;
  onChange: (serializedJson: string) => void;
  contextLabel?: 'character' | 'persona';
  defaultCreator?: string;
}

const EMOJI_SUGGESTIONS = ['🔥', '✨', '🛡️', '💚', '⚡', '💥', '💧', '👄', '❤️', '🔮', '🎭', '⚠️', '🔍', '📊'];

export const MetersEditor: React.FC<MetersEditorProps> = ({
  value,
  onChange,
  contextLabel = 'character',
  defaultCreator = '',
}) => {
  const parsedPack = useMemo(() => parseMeterPack(value), [value]);
  const [expanded, setExpanded] = useState<boolean>(() => Boolean(parsedPack && parsedPack.meters.length > 0));
  const [quickBulkInput, setQuickBulkInput] = useState('');
  const [showJsonPaste, setShowJsonPaste] = useState(false);
  const [jsonPasteText, setJsonPasteText] = useState('');
  const [jsonError, setJsonError] = useState('');

  const pack: MeterPackConfig = parsedPack || {
    title: contextLabel === 'persona' ? 'Persona Meters' : 'Story Meters',
    creator: defaultCreator,
    description: '',
    enabled: true,
    meters: [],
  };

  const commitPack = (next: MeterPackConfig | null) => {
    if (!next || next.meters.length === 0) {
      onChange('');
      return;
    }
    onChange(serializeMeterPack(next));
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = METER_PRESET_TEMPLATES.find((p) => p.id === presetId);
    if (!preset) return;
    setExpanded(true);
    commitPack({
      title: preset.title,
      creator: defaultCreator || preset.creator.replace(/^@+/, ''),
      description: preset.description,
      enabled: true,
      meters: preset.meters.map((m) => ({ ...m })),
    });
  };

  const handleQuickAdd = () => {
    if (!quickBulkInput.trim()) return;
    const incoming = createMetersFromNames(quickBulkInput);
    if (incoming.length === 0) return;

    const existingNames = new Set(pack.meters.map((m) => m.name.toLowerCase()));
    const uniqueIncoming = incoming
      .filter((m) => !existingNames.has(m.name.toLowerCase()))
      .map((m, idx) => ({
        ...m,
        id: `${m.id}_${Date.now().toString(36)}_${idx}`,
      }));

    if (uniqueIncoming.length > 0) {
      commitPack({
        ...pack,
        title: pack.title || (contextLabel === 'persona' ? 'Persona Meters' : 'Story Meters'),
        enabled: true,
        meters: [...pack.meters, ...uniqueIncoming],
      });
    }
    setQuickBulkInput('');
    setExpanded(true);
  };

  const handleAddSingleMeter = () => {
    const newId = `m_custom_${Date.now().toString(36)}`;
    const newMeter: MeterItem = {
      id: newId,
      name: `Meter ${pack.meters.length + 1}`,
      icon: '📊',
      kind: 'bar',
      value: 50,
      min: 0,
      max: 100,
      description: '',
    };
    setExpanded(true);
    commitPack({
      ...pack,
      title: pack.title || (contextLabel === 'persona' ? 'Persona Meters' : 'Story Meters'),
      enabled: true,
      meters: [...pack.meters, newMeter],
    });
  };

  const handleUpdateMeter = (idx: number, patch: Partial<MeterItem>) => {
    const nextMeters = pack.meters.map((m, i) => {
      if (i !== idx) return m;
      const merged = { ...m, ...patch };
      if (patch.name !== undefined && (!m.icon || m.icon === guessMeterIcon(m.name))) {
        merged.icon = guessMeterIcon(patch.name);
      }
      if (patch.kind === 'state' && merged.stateText === undefined) {
        merged.stateText = String(merged.value ?? 0);
      }
      return merged;
    });
    commitPack({ ...pack, meters: nextMeters });
  };

  const handleRemoveMeter = (idx: number) => {
    const nextMeters = pack.meters.filter((_, i) => i !== idx);
    commitPack(nextMeters.length > 0 ? { ...pack, meters: nextMeters } : null);
  };

  const handleImportJson = () => {
    setJsonError('');
    const parsed = parseMeterPack(jsonPasteText.trim());
    if (!parsed || parsed.meters.length === 0) {
      setJsonError('Could not recognize meters JSON or meter list.');
      return;
    }
    commitPack(parsed);
    setShowJsonPaste(false);
    setJsonPasteText('');
    setExpanded(true);
  };

  const activeCount = pack.meters.length;

  return (
    <div
      data-testid={`${contextLabel}-meters-editor`}
      className="rounded-3xl border border-zinc-800/80 bg-zinc-900/45 p-5 backdrop-blur-md space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-600/25 border border-sky-500/40 text-sky-300 shrink-0">
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-2">
              <span>Optional: Story Meters (SpicyChat Style)</span>
              {activeCount > 0 ? (
                <span className="rounded-md bg-sky-500/20 border border-sky-400/40 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                  {activeCount} active
                </span>
              ) : (
                <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
                  Optional
                </span>
              )}
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
              )}
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Meters show at the top of the chat and dynamically update as your {contextLabel} story plays out.
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => {
                commitPack(null);
              }}
              className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-900/40 cursor-pointer"
            >
              Clear Meters
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-sky-500/50 cursor-pointer"
          >
            {expanded ? 'Collapse' : activeCount > 0 ? 'Edit Meters' : '+ Configure Meters'}
          </button>
        </div>
      </div>

      {/* Live Preview Chip Bar (always visible when configured, even collapsed) */}
      {activeCount > 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-600 text-white shrink-0">
                <Activity className="h-3.5 w-3.5" />
              </span>
              <span className="font-bold text-zinc-100 truncate">{pack.title || 'Story Meters'}</span>
              {pack.creator && (
                <span className="text-[11px] text-zinc-400 truncate">by @{pack.creator}</span>
              )}
            </div>
            <span className="text-[10px] font-semibold text-sky-400 shrink-0">Preview</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pack.meters.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2 py-1 text-[11px] font-semibold text-zinc-200"
              >
                <span>{m.icon || '📊'}</span>
                <span>{m.name}</span>
                <span className="text-zinc-400 font-mono text-[10px]">
                  {m.kind === 'state' ? m.stateText || '0' : `${m.value}`}
                </span>
              </span>
            ))}
          </div>
          <p className="text-[10px] text-zinc-500">
            Meters show at the top of the chat and change as the story plays out.
          </p>
        </div>
      )}

      {expanded && (
        <div className="space-y-4 pt-1 border-t border-zinc-800/70">
          {/* Curated Presets */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>Load SpicyChat / Story Meter Preset Pack</span>
              </span>
              <button
                type="button"
                onClick={() => setShowJsonPaste((v) => !v)}
                className="text-[11px] font-semibold text-sky-300 hover:underline cursor-pointer"
              >
                {showJsonPaste ? 'Hide JSON / Text Import' : 'Import Meters JSON'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {METER_PRESET_TEMPLATES.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset.id)}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-2.5 text-left hover:border-sky-500/50 hover:bg-zinc-900 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-xs font-bold text-zinc-100 truncate">{preset.title}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] text-zinc-400">{preset.meters.length} meters</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                        preset.isNsfw
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-sky-500/20 text-sky-300'
                      }`}
                    >
                      {preset.badge}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {showJsonPaste && (
            <div className="rounded-2xl border border-sky-500/30 bg-zinc-950 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-sky-300">
                  Paste SpicyChat Meter Pack JSON or comma-separated names
                </span>
                <button
                  type="button"
                  onClick={() => setShowJsonPaste(false)}
                  className="text-zinc-500 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={3}
                value={jsonPasteText}
                onChange={(e) => setJsonPasteText(e.target.value)}
                placeholder='{"title":"My Pack","meters":[{"name":"Arousal","value":0}]} or Arousal, Composure, Trust, Stamina'
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 text-xs text-zinc-100 focus:border-sky-500 focus:outline-none"
              />
              {jsonError && <p className="text-[11px] text-rose-400">{jsonError}</p>}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-500 cursor-pointer"
                >
                  Apply Meters
                </button>
              </div>
            </div>
          )}

          {/* Quick Comma-Separated Add Bar */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              aria-label="Quick add meters by comma"
              value={quickBulkInput}
              onChange={(e) => setQuickBulkInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleQuickAdd();
                }
              }}
              placeholder="Quick add (comma-separated): e.g. Arousal: 10, Composure: 90, Trust: 40, Stamina, Mood"
              className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-sky-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!quickBulkInput.trim()}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-600/30 border border-sky-500/40 px-4 py-2 text-xs font-bold text-sky-200 hover:bg-sky-600/50 disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>Quick Add Meters</span>
            </button>
          </div>

          {/* Pack Title & Author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                Meter Pack Title
              </label>
              <input
                type="text"
                aria-label="Meter Pack Title"
                value={pack.title || ''}
                onChange={(e) =>
                  commitPack({
                    ...pack,
                    title: e.target.value,
                    enabled: true,
                  })
                }
                placeholder="e.g. Copy of Anatomy of Desire / Heart & Trust"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                Pack Creator Handle (Optional)
              </label>
              <input
                type="text"
                aria-label="Meter Pack Creator"
                value={pack.creator || ''}
                onChange={(e) =>
                  commitPack({
                    ...pack,
                    creator: e.target.value.replace(/^@+/, ''),
                    enabled: true,
                  })
                }
                placeholder="e.g. sillybeans99896"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Meter Rows List */}
          <div className="space-y-2">
            {pack.meters.map((meter, idx) => (
              <div
                key={meter.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/90 p-3 items-center"
              >
                {/* Icon & Name */}
                <div className="md:col-span-4 flex items-center gap-2">
                  <select
                    aria-label={`Meter icon ${idx + 1}`}
                    value={meter.icon || '📊'}
                    onChange={(e) => handleUpdateMeter(idx, { icon: e.target.value })}
                    className="rounded-xl border border-zinc-800 bg-zinc-900 px-2 py-2 text-sm text-white focus:outline-none"
                  >
                    {Array.from(new Set([meter.icon || '📊', ...EMOJI_SUGGESTIONS])).map((em) => (
                      <option key={em} value={em}>
                        {em}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    aria-label={`Meter name ${idx + 1}`}
                    value={meter.name}
                    onChange={(e) => handleUpdateMeter(idx, { name: e.target.value })}
                    placeholder="Meter name (e.g. Trust)"
                    className="flex-1 min-w-0 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                {/* Kind selector */}
                <div className="md:col-span-2">
                  <select
                    aria-label={`Meter type ${idx + 1}`}
                    value={meter.kind}
                    onChange={(e) => handleUpdateMeter(idx, { kind: e.target.value as MeterKind })}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-xs font-semibold text-zinc-200 focus:border-sky-500 focus:outline-none"
                  >
                    <option value="bar">Bar (0-100)</option>
                    <option value="state">State / Text</option>
                  </select>
                </div>

                {/* Starting value / state */}
                <div className="md:col-span-2">
                  {meter.kind === 'bar' ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        aria-label={`Meter starting value ${idx + 1}`}
                        min={meter.min ?? 0}
                        max={meter.max ?? 100}
                        value={meter.value}
                        onChange={(e) =>
                          handleUpdateMeter(idx, {
                            value: Number.isFinite(Number(e.target.value))
                              ? Number(e.target.value)
                              : 0,
                          })
                        }
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-xs font-mono text-zinc-100 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <input
                      type="text"
                      aria-label={`Meter starting state ${idx + 1}`}
                      value={meter.stateText || ''}
                      onChange={(e) => handleUpdateMeter(idx, { stateText: e.target.value })}
                      placeholder="Initial state (e.g. Calm)"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-100 focus:border-sky-500 focus:outline-none"
                    />
                  )}
                </div>

                {/* AI instruction description */}
                <div className="md:col-span-3">
                  <input
                    type="text"
                    aria-label={`Meter guidance ${idx + 1}`}
                    value={meter.description || ''}
                    onChange={(e) => handleUpdateMeter(idx, { description: e.target.value })}
                    placeholder="Hint for AI (optional)"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-300 placeholder-zinc-600 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                {/* Delete button */}
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    aria-label={`Delete meter ${idx + 1}`}
                    onClick={() => handleRemoveMeter(idx)}
                    className="p-2 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-1">
            <button
              type="button"
              onClick={handleAddSingleMeter}
              className="flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-600/20 px-3.5 py-2 text-xs font-bold text-sky-200 hover:bg-sky-600/35 transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Custom Meter</span>
            </button>

            <span className="text-[11px] text-zinc-500">
              Saved alongside your {contextLabel} automatically
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
