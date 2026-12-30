import test from 'node:test';
import assert from 'node:assert/strict';
import { extractAiSynthesis } from '../src/utils/aiSynthesis.js';
import {
  getOverallMastery,
  getTopicMastery,
  mergeStudyProgress,
  normalizeProgress,
} from '../src/utils/studyProgress.js';
import { getCompatibleDeckIdsForSpread } from '../src/data/decks/index.js';
import { SPREADS } from '../src/data/spreads.js';

test('extractAiSynthesis extracts final conclusion section and quick summary', () => {
  const md = [
    '### 1. Panorama',
    'Clima geral da tiragem.',
    '',
    '### 3. Síntese Direta & Conselho Prático',
    'Confie no passo pequeno de hoje. Ele destrava o ciclo inteiro.',
    '',
    '- Revise sua prioridade.',
  ].join('\n');

  const out = extractAiSynthesis(md);
  assert.equal(out.hasSynthesis, true);
  assert.match(out.heading, /Síntese/i);
  assert.match(out.quickSummary, /Confie no passo pequeno/);
  assert.ok(out.sections.length >= 2);
});

test('studyProgress counts mastered cards from all 4 decks and allows up to 350 items', () => {
  const items = [
    'card:m01',
    'card:lilifer:m22',
    'card:lenormand:len01',
    'card:prism:p01',
    'card:b01',
    'card:lilifer:c05',
  ];
  for (let i = 0; i < 200; i += 1) items.push(`card:prism:extra_${i}`);

  const norm = normalizeProgress({
    masteredItems: items,
    topicStats: { majors: { correct: 10, total: 10 }, minors: { correct: 4, total: 4 } },
  });
  assert.equal(norm.masteredItems.length, 206);
  assert.ok(getTopicMastery(norm, 'majors').masteredCount >= 4);
  assert.equal(getTopicMastery(norm, 'minors').masteredCount, 2);
  assert.ok(getOverallMastery(norm) > 0);
});

test('mergeStudyProgress keeps newer streak and unions masteredItems', () => {
  const local = {
    streak: 3,
    bestStreak: 5,
    lastStudyDate: '2026-12-30',
    masteredItems: ['card:m01', 'card:lenormand:len01'],
    updatedAt: '2026-12-30T12:00:00Z',
  };
  const remote = {
    streak: 2,
    bestStreak: 7,
    lastStudyDate: '2026-12-29',
    masteredItems: ['card:m02', 'card:prism:p01'],
    updatedAt: '2026-12-29T12:00:00Z',
  };
  const merged = mergeStudyProgress(local, remote);
  assert.equal(merged.streak, 3);
  assert.equal(merged.bestStreak, 7);
  assert.equal(merged.masteredItems.length, 4);
});

test('getCompatibleDeckIdsForSpread resolves single vs multi-deck spreads', () => {
  const classic = SPREADS.find((s) => s.id === 'passado-presente-futuro');
  const cigano = SPREADS.find((s) => s.id === 'lenormand-cruz-cigana');
  const prism = SPREADS.find((s) => s.id === 'prism-aura-reading');

  assert.deepEqual(getCompatibleDeckIdsForSpread(classic), ['marselha', 'lilifer']);
  assert.deepEqual(getCompatibleDeckIdsForSpread(cigano), ['lenormand']);
  assert.deepEqual(getCompatibleDeckIdsForSpread(prism), ['prism']);
});
