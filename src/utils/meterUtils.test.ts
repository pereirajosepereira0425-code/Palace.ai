import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseMeterPack,
  serializeMeterPack,
  createMetersFromNames,
  mergeCharacterAndPersonaMeters,
  buildMetersSystemInstruction,
  parseAndStripMeterUpdates,
  computeFallbackMeterUpdates,
  METER_PRESET_TEMPLATES,
} from './meterUtils.ts';
import { parseCharacterUrl } from './characterUtils.ts';
import {
  buildSpicyChatResultFromJson,
  parseSpicyChatMarkdownFallback,
} from '../../server/urlImporter.ts';

test('parseMeterPack normalizes JSON string, bare arrays, and SpicyChat meter_pack wrappers', () => {
  const fromSpicyWrapper = parseMeterPack({
    meter_pack: {
      title: 'Copy of Anatomy of Desire: Female Body (18+)',
      creator: '@sillybeans99896',
      meters: [
        { name: 'Arousal', value: 15, min: 0, max: 100 },
        { name: 'Orgasms', type: 'state', state: '0' },
        { name: 'Composure', value: 90, min: 0, max: 100 },
      ],
    },
  });

  assert.ok(fromSpicyWrapper);
  assert.equal(fromSpicyWrapper.title, 'Copy of Anatomy of Desire: Female Body (18+)');
  assert.equal(fromSpicyWrapper.creator, 'sillybeans99896');
  assert.equal(fromSpicyWrapper.meters.length, 3);
  assert.equal(fromSpicyWrapper.meters[0].kind, 'bar');
  assert.equal(fromSpicyWrapper.meters[0].value, 15);
  assert.equal(fromSpicyWrapper.meters[1].kind, 'state');
  assert.equal(fromSpicyWrapper.meters[1].stateText, '0');

  const serialized = serializeMeterPack(fromSpicyWrapper);
  const roundTripped = parseMeterPack(serialized);
  assert.ok(roundTripped);
  assert.equal(roundTripped.meters.length, 3);
  assert.equal(roundTripped.title, fromSpicyWrapper.title);
});

test('createMetersFromNames converts quick SpicyChat comma-separated lists into bar and state meters', () => {
  const meters = createMetersFromNames('Arousal: 10, Orgasms, Composure: 85, Trust, Skin');
  assert.equal(meters.length, 5);
  assert.equal(meters[0].name, 'Arousal');
  assert.equal(meters[0].kind, 'bar');
  assert.equal(meters[0].value, 10);
  assert.equal(meters[1].name, 'Orgasms');
  assert.equal(meters[1].kind, 'state');
  assert.equal(meters[1].stateText, '0');
  assert.equal(meters[2].name, 'Composure');
  assert.equal(meters[2].value, 85);
  assert.equal(meters[4].name, 'Skin');
  assert.equal(meters[4].kind, 'state');
});

test('mergeCharacterAndPersonaMeters combines both packs without ID collisions and applies session overrides', () => {
  const charPack = serializeMeterPack({
    title: 'Martial Artist Trackers',
    meters: [
      { id: 'm_trust', name: 'Trust', kind: 'bar', value: 40, min: 0, max: 100 },
      { id: 'm_stamina', name: 'Stamina', kind: 'bar', value: 80, min: 0, max: 100 },
    ],
  });
  const persPack = serializeMeterPack({
    title: 'Player Stats',
    meters: [
      { id: 'm_trust', name: 'Trust', kind: 'bar', value: 50, min: 0, max: 100 },
      { id: 'm_mood', name: 'Mood', kind: 'state', value: 0, stateText: 'Ready' },
    ],
  });

  const merged = mergeCharacterAndPersonaMeters(charPack, persPack, {
    m_trust: { value: 65 },
    persona_m_trust: { value: 72 },
  });

  assert.equal(merged.meters.length, 4);
  assert.equal(merged.meters[0].owner, 'character');
  assert.equal(merged.meters[0].value, 65);
  assert.equal(merged.meters[2].owner, 'persona');
  assert.equal(merged.meters[2].id, 'persona_m_trust');
  assert.equal(merged.meters[2].value, 72);
});

test('parseAndStripMeterUpdates parses JSON [METERS] updates, clamps values, and removes tag completely', () => {
  const baseMeters = METER_PRESET_TEMPLATES[0].meters.map((m) => ({ ...m }));
  const rawAiReply = `*She smiles warmly and lowers her guard.*\n\n"Thank you for bringing the soda."\n\n[METERS]{"Affection": 42, "Trust": "+10", "Mood": "Relieved"}[/METERS]`;

  const result = parseAndStripMeterUpdates(rawAiReply, baseMeters);
  assert.equal(result.hadExplicitTag, true);
  assert.ok(!result.cleanReply.includes('[METERS]'));
  assert.ok(!result.cleanReply.includes('[/METERS]'));
  assert.ok(result.cleanReply.includes('Thank you for bringing the soda.'));

  const affection = result.updatedMeters.find((m) => m.name === 'Affection');
  const trust = result.updatedMeters.find((m) => m.name === 'Trust');
  const mood = result.updatedMeters.find((m) => m.name === 'Mood');
  assert.equal(affection?.value, 42);
  assert.equal(trust?.value, 45); // 35 + 10
  assert.equal(mood?.stateText, 'Relieved');
  assert.ok(result.changedIds.includes('m_affection'));
});

test('buildMetersSystemInstruction formats active meters cleanly for AI prompt injection', () => {
  const meters = METER_PRESET_TEMPLATES[0].meters.slice(0, 2).map((m) => ({
    ...m,
    owner: 'character' as const,
  }));
  const prompt = buildMetersSystemInstruction(meters, 'Martial Artist', 'Alex');
  assert.ok(prompt.includes('[Dynamic Story Meters Active]'));
  assert.ok(prompt.includes('Affection'));
  assert.ok(prompt.includes('[METERS]'));
});

test('computeFallbackMeterUpdates adjusts meters sensibly when offline fallback engine replies', () => {
  const meters = METER_PRESET_TEMPLATES[0].meters.map((m) => ({ ...m }));
  const updated = computeFallbackMeterUpdates(
    'I gently smile and hand her a warm drink.',
    '*She smiles softly, feeling trust and warmth.*',
    meters
  );
  assert.ok(updated.changedIds.length > 0);
  const trust = updated.updatedMeters.find((m) => m.name === 'Trust');
  assert.ok((trust?.value || 0) > 35);
});

test('parseCharacterUrl recognizes desktop, mobile, and localized SpicyChat URLs', () => {
  const mobile = parseCharacterUrl('https://m.spicychat.ai/en/chatbot/0d25f5a0-edd4-49a3-98b3-e3fa64a84e2f');
  assert.equal(mobile.source, 'spicychat');
  assert.equal(mobile.idOrPath, '0d25f5a0-edd4-49a3-98b3-e3fa64a84e2f');

  const botPath = parseCharacterUrl('https://spicychat.ai/chat/0d25f5a0-edd4-49a3-98b3-e3fa64a84e2f');
  assert.equal(botPath.source, 'spicychat');
  assert.equal(botPath.idOrPath, '0d25f5a0-edd4-49a3-98b3-e3fa64a84e2f');
});

test('buildSpicyChatResultFromJson extracts nd-api avatar CDN, rulebook lore, and meter_pack cleanly', () => {
  const imported = buildSpicyChatResultFromJson(
    {
      name: 'Martial Artist',
      title: 'Martial arts grandmaster~',
      avatar_url: 'avatars/martial_artist.webp',
      creator_username: '@berekgeters',
      greeting: 'Hey. You. Got any soda? Could really use some energy here.',
      persona: 'Martial arts grandmaster hiding in an abandoned complex.',
      tags: ['Female', 'Gentle Dom', 'Mature'],
      is_nsfw: true,
      rulebook: {
        entries: [{ keys: ['Red belt'], content: 'Grandmaster tier discipline.' }],
      },
      meter_pack: {
        title: 'Copy of Anatomy of Desire: Female Body (18+)',
        creator: 'sillybeans99896',
        meters: [
          { name: 'Arousal', value: 0, min: 0, max: 100 },
          { name: 'Composure', value: 90, min: 0, max: 100 },
          { name: 'Trust', value: 45, min: 0, max: 100 },
        ],
      },
    },
    '0d25f5a0-edd4-49a3-98b3-e3fa64a84e2f'
  );

  assert.equal(imported.source, 'spicychat');
  assert.equal(imported.character.avatar, 'https://cdn.nd-api.com/avatars/martial_artist.webp');
  assert.equal(imported.character.creatorName, 'berekgeters');
  assert.equal(imported.character.lorebook.length, 1);

  const parsedMeters = parseMeterPack(imported.character.meters);
  assert.ok(parsedMeters);
  assert.equal(parsedMeters.title, 'Copy of Anatomy of Desire: Female Body (18+)');
  assert.equal(parsedMeters.creator, 'sillybeans99896');
  assert.equal(parsedMeters.meters.length, 3);
});

test('parseSpicyChatMarkdownFallback extracts Greeting, Creator, and Meters pack from Jina markdown', () => {
  const md = `Title: Martial Artist - Explore this AI Chatbot on Spicychat.ai

Markdown Content:
![Martial Artist](https://cdn.nd-api.com/avatars/martial.webp)
@berekgeters

Copy of Anatomy of Desire: Female Body (18+) by @sillybeans99896 View ›

Arousal, Orgasms, Composure, Trust, Stamina

Meters show at the top of the chat and change as the story plays out.

### Greeting
Hey. You. Got any soda? Could really use some energy here.
SHOW LESS`;

  const parsed = parseSpicyChatMarkdownFallback(md, '0d25f5a0-edd4-49a3-98b3-e3fa64a84e2f');
  assert.ok(parsed);
  assert.equal(parsed.character.name, 'Martial Artist');
  assert.equal(parsed.character.creatorName, 'berekgeters');
  assert.ok(parsed.character.greeting.includes('Got any soda?'));

  const meters = parseMeterPack(parsed.character.meters);
  assert.ok(meters);
  assert.equal(meters.title, 'Copy of Anatomy of Desire: Female Body (18+)');
  assert.equal(meters.creator, 'sillybeans99896');
  assert.equal(meters.meters.length, 5);
});
