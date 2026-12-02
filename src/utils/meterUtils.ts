export type MeterKind = 'bar' | 'state';

export interface MeterItem {
  id: string;
  name: string;
  icon?: string;
  kind: MeterKind;
  value: number;
  min?: number;
  max?: number;
  stateText?: string;
  description?: string;
  owner?: 'character' | 'persona';
}

export interface MeterPackConfig {
  title?: string;
  creator?: string;
  description?: string;
  enabled?: boolean;
  meters: MeterItem[];
}

export interface SessionMeterStateEntry {
  value: number;
  stateText?: string;
}

export type SessionMeterStateMap = Record<string, SessionMeterStateEntry>;

export interface MeterPresetTemplate {
  id: string;
  title: string;
  creator: string;
  description: string;
  badge: string;
  isNsfw?: boolean;
  meters: Omit<MeterItem, 'owner'>[];
}

function slugifyId(raw: string, idx: number): string {
  const clean = (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean ? `m_${clean}_${idx}` : `meter_${idx}`;
}

export function guessMeterIcon(name: string): string {
  const lower = (name || '').toLowerCase();
  if (/arousal|heat|desire|lust|passion/.test(lower)) return '🔥';
  if (/orgasm|climax|peak/.test(lower)) return '✨';
  if (/composure|calm|sanity|resolve|focus/.test(lower)) return '🛡️';
  if (/trust|affection|bond|love|romance|heart/.test(lower)) return '💚';
  if (/stamina|energy|endurance|fatigue/.test(lower)) return '⚡';
  if (/overload|stress|tension|danger|suspicion|threat/.test(lower)) return '💥';
  if (/wet|moisture|sweat|tears/.test(lower)) return '💧';
  if (/mouth|lip|voice|kiss/.test(lower)) return '👄';
  if (/breast|chest|nipple|skin|body/.test(lower)) return '✨';
  if (/penis|cock|dick|position/.test(lower)) return '🗺️';
  if (/hp|health|vitality|life|blood/.test(lower)) return '❤️';
  if (/mana|magic|mp|aura|spirit/.test(lower)) return '🔮';
  if (/gold|coin|money|credits|wealth/.test(lower)) return '🪙';
  if (/clue|intel|secret|lore/.test(lower)) return '🔍';
  if (/mood|emotion|temper/.test(lower)) return '🎭';
  return '📊';
}

const SPICYCHAT_ICON_MAP: Record<string, string> = {
  flame: '🔥',
  fire: '🔥',
  star: '✨',
  sparkles: '✨',
  shield: '🛡️',
  heart: '💚',
  map: '🗺️',
  bolt: '⚡',
  zap: '⚡',
  alert: '💥',
  warning: '⚠️',
  droplet: '💧',
  water: '💧',
  eye: '👁️',
  lock: '🔒',
  crown: '👑',
  brain: '🧠',
  sword: '⚔️',
  skull: '💀',
  moon: '🌙',
  sun: '☀️',
  smile: '😊',
};

export function mapMeterIcon(rawIcon: string | undefined, name: string): string {
  const trimmed = (rawIcon || '').trim();
  if (!trimmed) return guessMeterIcon(name);
  const slug = trimmed.toLowerCase();
  if (SPICYCHAT_ICON_MAP[slug]) return SPICYCHAT_ICON_MAP[slug];
  // If rawIcon is a plain ASCII slug (like "gauge"), map via name rather than showing raw slug text
  if (/^[a-z0-9_-]+$/i.test(trimmed)) {
    return guessMeterIcon(name);
  }
  return trimmed;
}

export const METER_PRESET_TEMPLATES: MeterPresetTemplate[] = [
  {
    id: 'romance_bond',
    title: 'Heart & Trust Tracker',
    creator: '@palace',
    description: 'Tracks emotional closeness, trust, tension, and current mood as the conversation unfolds.',
    badge: 'SFW / Romance',
    meters: [
      { id: 'm_affection', name: 'Affection', icon: '❤️', kind: 'bar', value: 25, min: 0, max: 100, description: 'Warmth and fondness toward the user' },
      { id: 'm_trust', name: 'Trust', icon: '💚', kind: 'bar', value: 35, min: 0, max: 100, description: 'Emotional safety and openness' },
      { id: 'm_composure', name: 'Composure', icon: '🛡️', kind: 'bar', value: 85, min: 0, max: 100, description: 'Poise and emotional control' },
      { id: 'm_tension', name: 'Tension', icon: '⚡', kind: 'bar', value: 15, min: 0, max: 100, description: 'Romantic or dramatic charge in the scene' },
      { id: 'm_mood', name: 'Mood', icon: '🎭', kind: 'state', value: 0, stateText: 'Guarded', description: 'Short current emotional state label' },
    ],
  },
  {
    id: 'rpg_adventure',
    title: 'Adventurer Vitals & Stance',
    creator: '@palace',
    description: 'Classic RPG resource bars for combat, dungeon delves, and survival roleplay.',
    badge: 'RPG / Action',
    meters: [
      { id: 'm_hp', name: 'HP', icon: '❤️', kind: 'bar', value: 100, min: 0, max: 100, description: 'Physical health remaining' },
      { id: 'm_stamina', name: 'Stamina', icon: '⚡', kind: 'bar', value: 90, min: 0, max: 100, description: 'Physical energy for actions' },
      { id: 'm_mana', name: 'Mana', icon: '🔮', kind: 'bar', value: 80, min: 0, max: 100, description: 'Arcane / elemental reserves' },
      { id: 'm_morale', name: 'Morale', icon: '🛡️', kind: 'bar', value: 75, min: 0, max: 100, description: 'Courage and tactical resolve' },
      { id: 'm_status', name: 'Condition', icon: '✨', kind: 'state', value: 0, stateText: 'Ready', description: 'Active buff, wound, or status effect' },
    ],
  },
  {
    id: 'mystery_suspense',
    title: 'Investigation & Suspicion',
    creator: '@palace',
    description: 'Tracks paranoia, alertness, sanity, and uncovered clues in thrillers and horror.',
    badge: 'Mystery / Thriller',
    meters: [
      { id: 'm_suspicion', name: 'Suspicion', icon: '👁️', kind: 'bar', value: 20, min: 0, max: 100, description: 'How suspicious the character feels' },
      { id: 'm_composure', name: 'Sanity', icon: '🛡️', kind: 'bar', value: 90, min: 0, max: 100, description: 'Mental steadiness under stress' },
      { id: 'm_danger', name: 'Danger', icon: '⚠️', kind: 'bar', value: 30, min: 0, max: 100, description: 'Immediate environmental threat level' },
      { id: 'm_clues', name: 'Clues', icon: '🔍', kind: 'state', value: 0, stateText: '0 found', description: 'Count or summary of discovered clues' },
    ],
  },
  {
    id: 'anatomy_desire_18',
    title: 'Anatomy of Desire (18+)',
    creator: '@spicychat',
    description: 'SpicyChat-style multi-meter pack tracking arousal, composure, stamina, trust, and sensory state.',
    badge: '18+ / SpicyChat',
    isNsfw: true,
    meters: [
      { id: 'm_arousal', name: 'Arousal', icon: '🔥', kind: 'bar', value: 0, min: 0, max: 100, description: 'Current physical excitement level' },
      { id: 'm_orgasms', name: 'Orgasms', icon: '✨', kind: 'state', value: 0, stateText: '0', description: 'Count during the current scene' },
      { id: 'm_composure', name: 'Composure', icon: '🛡️', kind: 'bar', value: 95, min: 0, max: 100, description: 'Self-control and poise' },
      { id: 'm_trust', name: 'Trust', icon: '💚', kind: 'bar', value: 40, min: 0, max: 100, description: 'Intimacy and comfort with partner' },
      { id: 'm_stamina', name: 'Stamina', icon: '⚡', kind: 'bar', value: 100, min: 0, max: 100, description: 'Physical energy remaining' },
      { id: 'm_overload', name: 'Overload', icon: '💥', kind: 'bar', value: 0, min: 0, max: 100, description: 'Sensory intensity buildup' },
      { id: 'm_wetness', name: 'Wetness', icon: '💧', kind: 'state', value: 0, stateText: 'Dry', description: 'Sensory state descriptor' },
      { id: 'm_mouth', name: 'Mouth', icon: '👄', kind: 'state', value: 0, stateText: 'Relaxed', description: 'Current state / reaction' },
      { id: 'm_breasts', name: 'Breasts', icon: '✨', kind: 'state', value: 0, stateText: 'Calm', description: 'Current sensitivity / state' },
      { id: 'm_nipples', name: 'Nipples', icon: '✨', kind: 'state', value: 0, stateText: 'Relaxed', description: 'Current reaction' },
      { id: 'm_skin', name: 'Skin', icon: '✨', kind: 'state', value: 0, stateText: 'Normal', description: 'Flushed, warm, trembling, etc.' },
    ],
  },
];

function normalizeRawMeterItem(
  raw: any,
  idx: number,
  initialEntry?: { value?: unknown; selected?: unknown } | null
): MeterItem | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    return {
      id: slugifyId(trimmed, idx),
      name: trimmed.slice(0, 48),
      icon: guessMeterIcon(trimmed),
      kind: 'bar',
      value: 50,
      min: 0,
      max: 100,
    };
  }
  if (typeof raw !== 'object') return null;

  const name = String(raw.name || raw.label || raw.title || raw.key || '').trim();
  if (!name) return null;

  const min = Number.isFinite(Number(raw.min ?? raw.minValue ?? raw.min_value))
    ? Number(raw.min ?? raw.minValue ?? raw.min_value)
    : 0;
  const maxCandidate = Number(raw.max ?? raw.maxValue ?? raw.max_value);
  const max = Number.isFinite(maxCandidate) && maxCandidate > min ? maxCandidate : 100;

  const rawValue =
    initialEntry?.value ??
    raw.value ??
    raw.initialValue ??
    raw.initial_value ??
    raw.default ??
    raw.current;
  const numericVal = Number.isFinite(Number(rawValue)) ? Number(rawValue) : Math.round((min + max) / 2);

  const rawType = String(raw.kind || raw.type || raw.meter_type || '').toLowerCase();
  const hasStateText =
    typeof initialEntry?.selected === 'string' ||
    typeof raw.stateText === 'string' ||
    typeof raw.state === 'string' ||
    typeof raw.status === 'string';
  const kind: MeterKind =
    rawType === 'state' ||
    rawType === 'text' ||
    rawType === 'status' ||
    rawType === 'counter' ||
    rawType === 'number' ||
    rawType === 'select' ||
    String(raw.display || '').toLowerCase() === 'number' ||
    (!Number.isFinite(Number(rawValue)) && hasStateText)
      ? 'state'
      : 'bar';

  const clampedVal =
    rawType === 'number' || rawType === 'counter'
      ? Math.max(0, Math.round(Number.isFinite(Number(rawValue)) ? Number(rawValue) : 0))
      : Math.max(min, Math.min(max, numericVal));
  const stateText =
    kind === 'state'
      ? String(
          initialEntry?.selected ??
            raw.stateText ??
            raw.state ??
            raw.status ??
            (rawValue !== undefined ? rawValue : rawType === 'number' ? '0' : 'Neutral')
        ).trim() || (rawType === 'number' ? '0' : 'Neutral')
      : undefined;

  let descriptionText = String(raw.description || raw.prompt || raw.instructions || '').trim();
  if (!descriptionText && raw.tells_users && typeof raw.tells_users === 'object') {
    const raises = Array.isArray(raw.tells_users.raises) ? raw.tells_users.raises.filter(Boolean).slice(0, 2) : [];
    const lowers = Array.isArray(raw.tells_users.lowers) ? raw.tells_users.lowers.filter(Boolean).slice(0, 2) : [];
    const parts: string[] = [];
    if (raises.length > 0) parts.push(`Raises: ${raises.join('; ')}`);
    if (lowers.length > 0) parts.push(`Lowers: ${lowers.join('; ')}`);
    descriptionText = parts.join(' | ');
  }

  return {
    id: String(raw.id || slugifyId(name, idx)),
    name: name.slice(0, 48),
    icon: mapMeterIcon(String(raw.icon || raw.emoji || '').trim(), name),
    kind,
    value: clampedVal,
    min,
    max,
    ...(stateText !== undefined ? { stateText } : {}),
    ...(descriptionText ? { description: descriptionText.slice(0, 260) } : {}),
  };
}

/**
 * Normalizes stored JSON string, raw object, array, or SpicyChat meter/rulebook payloads into MeterPackConfig.
 * Returns null if no meters are configured.
 */
export function parseMeterPack(raw: unknown): MeterPackConfig | null {
  if (!raw) return null;

  let parsed: any = raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === '{}' || trimmed === '[]' || trimmed === 'null') return null;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      // Allow plain comma-separated fallback strings
      const fromCsv = createMetersFromNames(trimmed);
      return fromCsv.length > 0 ? { title: 'Custom Meters', enabled: true, meters: fromCsv } : null;
    }
  }

  if (!parsed || typeof parsed !== 'object') return null;

  // Accept bare array of meters
  if (Array.isArray(parsed)) {
    const meters = parsed
      .map((item, idx) => normalizeRawMeterItem(item, idx))
      .filter((m): m is MeterItem => Boolean(m));
    if (meters.length === 0) return null;
    return {
      title: 'Story Meters',
      enabled: true,
      meters,
    };
  }

  // Handle nested wrapper (e.g. SpicyChat meter_pack / meterPack / rulebook.rulebook)
  const initialStateMeters: Record<string, any> =
    (parsed.initial_state?.meters && typeof parsed.initial_state.meters === 'object'
      ? parsed.initial_state.meters
      : parsed.rulebook?.initial_state?.meters && typeof parsed.rulebook.initial_state.meters === 'object'
      ? parsed.rulebook.initial_state.meters
      : {}) || {};

  const container =
    parsed.meter_pack && typeof parsed.meter_pack === 'object'
      ? parsed.meter_pack
      : parsed.meterPack && typeof parsed.meterPack === 'object'
      ? parsed.meterPack
      : parsed.rulebook?.rulebook && typeof parsed.rulebook.rulebook === 'object'
      ? parsed.rulebook.rulebook
      : parsed.rulebook && typeof parsed.rulebook === 'object' && Array.isArray(parsed.rulebook.meters)
      ? parsed.rulebook
      : parsed;

  const rawList = Array.isArray(container.meters)
    ? container.meters
    : Array.isArray(container.items)
    ? container.items
    : Array.isArray(container.trackers)
    ? container.trackers
    : Array.isArray(container.status_bars)
    ? container.status_bars
    : Array.isArray(container.attributes)
    ? container.attributes
    : [];

  const meters = rawList
    .map((item: any, idx: number) => {
      const itemId = item && typeof item === 'object' ? String(item.id || '') : '';
      const initEntry = itemId && initialStateMeters[itemId] ? initialStateMeters[itemId] : null;
      return normalizeRawMeterItem(item, idx, initEntry);
    })
    .filter((m: MeterItem | null): m is MeterItem => Boolean(m));

  if (meters.length === 0 && !container.title) return null;

  const title = String(
    container.title || container.name || container.pack_title || container.packName || 'Story Meters'
  ).trim();
  const creator = String(
    container.creator ||
      container.author ||
      container.creator_username ||
      container.creatorName ||
      ''
  )
    .replace(/^@+/, '')
    .trim();
  const description = String(container.description || container.instructions || '').trim();

  return {
    title: title || 'Story Meters',
    ...(creator ? { creator } : {}),
    ...(description ? { description } : {}),
    enabled: container.enabled !== false,
    meters,
  };
}

export function serializeMeterPack(pack: MeterPackConfig | null | undefined): string {
  if (!pack || !Array.isArray(pack.meters) || pack.meters.length === 0) {
    return '';
  }
  const cleanMeters = pack.meters
    .map((m, idx) => normalizeRawMeterItem(m, idx))
    .filter((m): m is MeterItem => Boolean(m));
  if (cleanMeters.length === 0) return '';

  return JSON.stringify({
    title: (pack.title || 'Story Meters').trim(),
    ...(pack.creator ? { creator: pack.creator.replace(/^@+/, '').trim() } : {}),
    ...(pack.description ? { description: pack.description.trim() } : {}),
    enabled: pack.enabled !== false,
    meters: cleanMeters,
  });
}

/**
 * Parses a quick comma/newline separated meter list (like "Arousal, Orgasms, Composure, Trust")
 * or "Name: 50" pairs into MeterItem objects.
 */
export function createMetersFromNames(input: string): MeterItem[] {
  const tokens = (input || '')
    .split(/[\n,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const items: MeterItem[] = [];
  const seen = new Set<string>();

  tokens.forEach((tok, idx) => {
    const colonMatch = tok.match(/^([^:=]+)\s*[:=]\s*(.+)$/);
    const rawName = (colonMatch ? colonMatch[1] : tok).trim();
    const rawRight = colonMatch ? colonMatch[2].trim() : '';
    if (!rawName) return;

    const lowerName = rawName.toLowerCase();
    if (seen.has(lowerName)) return;
    seen.add(lowerName);

    const numVal = rawRight && /^-?\d+(?:\.\d+)?%?$/.test(rawRight) ? parseFloat(rawRight) : NaN;
    const isStateHint =
      Boolean(rawRight && Number.isNaN(numVal)) ||
      /orgasm|mood|condition|status|mouth|wetness|breasts|nipples|skin|vagina|clitoris|anal|penis|clues/i.test(
        lowerName
      );

    if (isStateHint) {
      items.push({
        id: slugifyId(rawName, idx),
        name: rawName.slice(0, 48),
        icon: guessMeterIcon(rawName),
        kind: 'state',
        value: 0,
        min: 0,
        max: 100,
        stateText: rawRight || (/orgasm|clues/i.test(lowerName) ? '0' : 'Neutral'),
      });
    } else {
      const defaultVal = Number.isFinite(numVal)
        ? Math.max(0, Math.min(100, Math.round(numVal)))
        : /composure|stamina|hp|health|sanity|mana|morale/i.test(lowerName)
        ? 90
        : /arousal|overload|suspicion|danger|tension/i.test(lowerName)
        ? 10
        : 45;
      items.push({
        id: slugifyId(rawName, idx),
        name: rawName.slice(0, 48),
        icon: guessMeterIcon(rawName),
        kind: 'bar',
        value: defaultVal,
        min: 0,
        max: 100,
      });
    }
  });

  return items;
}

export function mergeCharacterAndPersonaMeters(
  characterMetersRaw: unknown,
  personaMetersRaw?: unknown,
  sessionState?: SessionMeterStateMap | null
): {
  packTitle: string;
  packCreator?: string;
  packDescription?: string;
  meters: MeterItem[];
} {
  const charPack = parseMeterPack(characterMetersRaw);
  const persPack = parseMeterPack(personaMetersRaw);

  const combined: MeterItem[] = [];
  const usedKeys = new Set<string>();

  if (charPack && charPack.enabled !== false) {
    for (const m of charPack.meters) {
      const key = m.id || m.name.toLowerCase();
      usedKeys.add(key);
      const saved = sessionState?.[m.id] || sessionState?.[m.name];
      combined.push({
        ...m,
        owner: 'character',
        value: saved && Number.isFinite(saved.value) ? Math.max(m.min ?? 0, Math.min(m.max ?? 100, saved.value)) : m.value,
        ...(m.kind === 'state' ? { stateText: saved?.stateText ?? m.stateText ?? 'Neutral' } : {}),
      });
    }
  }

  if (persPack && persPack.enabled !== false) {
    for (const m of persPack.meters) {
      const baseKey = m.id || m.name.toLowerCase();
      const id = usedKeys.has(baseKey) ? `persona_${baseKey}` : baseKey;
      usedKeys.add(id);
      const saved = sessionState?.[id] || sessionState?.[m.id] || sessionState?.[m.name];
      combined.push({
        ...m,
        id,
        owner: 'persona',
        value: saved && Number.isFinite(saved.value) ? Math.max(m.min ?? 0, Math.min(m.max ?? 100, saved.value)) : m.value,
        ...(m.kind === 'state' ? { stateText: saved?.stateText ?? m.stateText ?? 'Neutral' } : {}),
      });
    }
  }

  const packTitle =
    charPack?.title && persPack?.title && charPack.meters.length > 0 && persPack.meters.length > 0
      ? `${charPack.title} + ${persPack.title}`
      : charPack?.meters.length
      ? charPack.title || 'Story Meters'
      : persPack?.title || 'Persona Meters';

  return {
    packTitle,
    packCreator: charPack?.creator || persPack?.creator,
    packDescription: [charPack?.description, persPack?.description].filter(Boolean).join(' • ') || undefined,
    meters: combined,
  };
}

export function buildMetersSystemInstruction(
  meters: MeterItem[],
  characterName: string,
  personaName?: string
): string {
  if (!meters || meters.length === 0) return '';

  const lines = meters.map((m) => {
    const scope = m.owner === 'persona' ? `${personaName || 'User'}'s` : `${characterName}'s`;
    const valStr =
      m.kind === 'state'
        ? `"${m.stateText || String(m.value)}" (status text/count)`
        : `${m.value}/${m.max ?? 100} (range ${m.min ?? 0}-${m.max ?? 100})`;
    return `- ${m.name} (${scope}): currently ${valStr}${m.description ? ` — ${m.description}` : ''}`;
  });

  return [
    `[Dynamic Story Meters Active]`,
    `Track and update these story meters naturally based on what actually happens in the roleplay:`,
    ...lines,
    `At the VERY END of your response, append a single compact block on its own line in this exact format containing ONLY meters that changed (or current values):`,
    `[METERS]{"MeterName": numberOrShortStateText}[/METERS]`,
    `Do NOT mention the [METERS] tag in your narrative prose.`,
  ].join('\n');
}

export function applyMeterStateToMeters(
  currentMeters: MeterItem[],
  updates: Record<string, unknown>
): { updatedMeters: MeterItem[]; stateMap: SessionMeterStateMap; changedIds: string[] } {
  const byLowerName = new Map<string, string>();
  const byId = new Map<string, string>();
  currentMeters.forEach((m) => {
    byLowerName.set(m.name.toLowerCase(), m.id);
    byId.set(m.id.toLowerCase(), m.id);
  });

  const normalizedUpdates = new Map<string, unknown>();
  for (const [rawKey, rawVal] of Object.entries(updates || {})) {
    const lk = rawKey.trim().toLowerCase();
    const targetId = byId.get(lk) || byLowerName.get(lk);
    if (targetId) {
      normalizedUpdates.set(targetId, rawVal);
    }
  }

  const changedIds: string[] = [];
  const stateMap: SessionMeterStateMap = {};

  const updatedMeters = currentMeters.map((m) => {
    const min = m.min ?? 0;
    const max = m.max ?? 100;
    let nextValue = m.value;
    let nextStateText = m.stateText;

    if (normalizedUpdates.has(m.id)) {
      const incoming = normalizedUpdates.get(m.id);
      if (m.kind === 'bar') {
        if (typeof incoming === 'number' && Number.isFinite(incoming)) {
          nextValue = Math.max(min, Math.min(max, Math.round(incoming)));
        } else if (typeof incoming === 'string') {
          const trimmed = incoming.trim();
          const relMatch = trimmed.match(/^([+-]\d+(?:\.\d+)?)$/);
          if (relMatch) {
            nextValue = Math.max(min, Math.min(max, Math.round(m.value + parseFloat(relMatch[1]))));
          } else {
            const num = parseFloat(trimmed.replace(/%/g, ''));
            if (Number.isFinite(num)) {
              nextValue = Math.max(min, Math.min(max, Math.round(num)));
            }
          }
        }
        if (nextValue !== m.value) changedIds.push(m.id);
      } else {
        const textVal = String(incoming ?? '').trim().slice(0, 40);
        if (textVal && textVal !== (m.stateText || '')) {
          nextStateText = textVal;
          const asNum = parseFloat(textVal);
          if (Number.isFinite(asNum)) nextValue = asNum;
          changedIds.push(m.id);
        }
      }
    }

    stateMap[m.id] = {
      value: nextValue,
      ...(nextStateText !== undefined ? { stateText: nextStateText } : {}),
    };

    return {
      ...m,
      value: nextValue,
      ...(nextStateText !== undefined ? { stateText: nextStateText } : {}),
    };
  });

  return { updatedMeters, stateMap, changedIds };
}

/**
 * Extracts `[METERS]{...}[/METERS]` or `<meters>{...}</meters>` from AI text and strips all protocol tags cleanly.
 */
export function parseAndStripMeterUpdates(
  rawReply: string,
  currentMeters: MeterItem[]
): {
  cleanReply: string;
  updatedMeters: MeterItem[];
  stateMap: SessionMeterStateMap;
  changedIds: string[];
  hadExplicitTag: boolean;
} {
  const input = String(rawReply || '');
  let parsedObj: Record<string, unknown> = {};
  let hadExplicitTag = false;

  const bracketRegex = /\[METERS\]\s*([\s\S]*?)\s*\[\/METERS\]/gi;
  const xmlRegex = /<meters>\s*([\s\S]*?)\s*<\/meters>/gi;

  const extractJsonObj = (inner: string) => {
    const trimmed = inner.trim();
    const first = trimmed.indexOf('{');
    const last = trimmed.lastIndexOf('}');
    if (first !== -1 && last > first) {
      try {
        const obj = JSON.parse(trimmed.slice(first, last + 1));
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          parsedObj = { ...parsedObj, ...obj };
          hadExplicitTag = true;
        }
      } catch {
        // Ignore malformed tag JSON but still strip tag from reply
      }
    }
  };

  let match: RegExpExecArray | null;
  while ((match = bracketRegex.exec(input)) !== null) {
    hadExplicitTag = true;
    extractJsonObj(match[1]);
  }
  while ((match = xmlRegex.exec(input)) !== null) {
    hadExplicitTag = true;
    extractJsonObj(match[1]);
  }

  const cleanReply = input
    .replace(/\[METERS\][\s\S]*?\[\/METERS\]/gi, '')
    .replace(/<meters>[\s\S]*?<\/meters>/gi, '')
    .replace(/\[METERS\][\s\S]*$/gi, '')
    .trim();

  const applied = applyMeterStateToMeters(currentMeters, parsedObj);
  return {
    cleanReply,
    updatedMeters: applied.updatedMeters,
    stateMap: applied.stateMap,
    changedIds: applied.changedIds,
    hadExplicitTag,
  };
}

/**
 * Deterministic story-aware meter adjustment used when an offline/free fallback engine replies without explicit `[METERS]`.
 */
export function computeFallbackMeterUpdates(
  userMessage: string,
  replyText: string,
  currentMeters: MeterItem[]
): { updatedMeters: MeterItem[]; stateMap: SessionMeterStateMap; changedIds: string[] } {
  if (!currentMeters || currentMeters.length === 0) {
    return { updatedMeters: [], stateMap: {}, changedIds: [] };
  }

  const combined = `${userMessage || ''}\n${replyText || ''}`.toLowerCase();
  const isWarmOrAffectionate = /smile|gentle|trust|hug|hold|warm|blush|close|thank|soft|care|kiss|touch|whisper/.test(combined);
  const isIntimateOrPassionate = /kiss|moan|breath|press|pull close|tremble|heat|flush|shiver|desire|caress|body|heart race/.test(combined);
  const isCombatOrExertion = /strike|dodge|slash|run|sprint|attack|cast|magic|spell|shield|block|pain|bleed|tired/.test(combined);
  const isSuspenseOrDanger = /shadow|killer|blood|danger|suspicious|lie|trap|door|watch|listen|clue|whisper/.test(combined);
  const isResting = /rest|soda|drink|water|sit|relax|breathe|calm|heal|sleep/.test(combined);

  const patch: Record<string, unknown> = {};

  for (const m of currentMeters) {
    const ln = m.name.toLowerCase();
    const min = m.min ?? 0;
    const max = m.max ?? 100;

    if (m.kind === 'bar') {
      let delta = 0;
      if (/trust|affection|bond|love/.test(ln)) {
        if (isWarmOrAffectionate) delta += 5;
        if (isSuspenseOrDanger && !isWarmOrAffectionate) delta -= 3;
      } else if (/arousal|overload|desire|heat/.test(ln)) {
        if (isIntimateOrPassionate) delta += 12;
        else if (isWarmOrAffectionate) delta += 4;
      } else if (/composure|sanity/.test(ln)) {
        if (isIntimateOrPassionate || isSuspenseOrDanger) delta -= 6;
        else if (isResting) delta += 4;
      } else if (/stamina|energy|mana|hp|health/.test(ln)) {
        if (isCombatOrExertion || isIntimateOrPassionate) delta -= 6;
        else if (isResting) delta += 8;
      } else if (/tension|suspicion|danger/.test(ln)) {
        if (isSuspenseOrDanger) delta += 9;
        else if (isWarmOrAffectionate || isResting) delta -= 4;
      } else if (isWarmOrAffectionate || isCombatOrExertion || isSuspenseOrDanger) {
        delta += 3;
      }

      if (delta !== 0) {
        patch[m.id] = Math.max(min, Math.min(max, m.value + delta));
      }
    } else {
      if (/mood|condition|status/.test(ln)) {
        if (isIntimateOrPassionate) patch[m.id] = 'Flushed';
        else if (isCombatOrExertion) patch[m.id] = 'Alert';
        else if (isWarmOrAffectionate) patch[m.id] = 'Warm';
        else if (isSuspenseOrDanger) patch[m.id] = 'Tense';
      } else if (/skin/.test(ln) && isIntimateOrPassionate) {
        patch[m.id] = 'Warm & Flushed';
      } else if (/wetness/.test(ln) && isIntimateOrPassionate) {
        patch[m.id] = 'Aroused';
      } else if (/mouth|breasts|nipples/.test(ln) && isIntimateOrPassionate) {
        patch[m.id] = 'Sensitive';
      } else if (/clues/.test(ln) && /clue|inspect|find|note|key|tape/.test(combined)) {
        const currentNum = parseInt(m.stateText || '0', 10);
        if (Number.isFinite(currentNum)) patch[m.id] = `${currentNum + 1} found`;
      }
    }
  }

  return applyMeterStateToMeters(currentMeters, patch);
}
