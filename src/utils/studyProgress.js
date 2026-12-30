// Study progress persistence, streak calculation, mastery metrics & cloud merge — Lâmina (Tarot de Marselha)

export const STUDY_STORAGE_KEY = 'lamina_tarot_study_progress_v1';

export const TOPIC_IDS = ['suits', 'majors', 'minors', 'spreads'];

export const TOPIC_TOTAL_ITEMS = {
  suits: 5,
  majors: 22,
  minors: 56,
  spreads: 14,
};

export function getDateKeyOffset(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createEmptyProgress() {
  return {
    streak: 0,
    bestStreak: 0,
    lastStudyDate: '',
    activeDates: [],
    dailyCompletedDates: [],
    topicStats: {
      suits: { correct: 0, total: 0 },
      majors: { correct: 0, total: 0 },
      minors: { correct: 0, total: 0 },
      spreads: { correct: 0, total: 0 },
    },
    masteredItems: [],
    weakItems: [],
    history: [],
    updatedAt: '',
  };
}

export function normalizeProgress(raw) {
  const base = createEmptyProgress();
  if (!raw || typeof raw !== 'object') return base;

  const topicStats = { ...base.topicStats };
  for (const tid of TOPIC_IDS) {
    const src = raw.topicStats?.[tid];
    topicStats[tid] = {
      correct: Math.max(0, Number(src?.correct) || 0),
      total: Math.max(0, Number(src?.total) || 0),
    };
  }

  const dedupeStrings = (arr, max) => {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      if (typeof item === 'string' && item.length > 0 && item.length <= 80 && !seen.has(item)) {
        seen.add(item);
        out.push(item);
        if (out.length >= max) break;
      }
    }
    return out;
  };

  const history = Array.isArray(raw.history)
    ? raw.history
        .filter((h) => h && typeof h === 'object' && typeof h.id === 'string')
        .slice(0, 40)
        .map((h) => ({
          id: String(h.id).slice(0, 64),
          dateKey: String(h.dateKey || '').slice(0, 16),
          completedAt: String(h.completedAt || '').slice(0, 64),
          mode: String(h.mode || 'daily').slice(0, 32),
          title: String(h.title || 'Sessão de Estudo').slice(0, 80),
          correct: Math.max(0, Number(h.correct) || 0),
          total: Math.max(1, Number(h.total) || 1),
          accuracy: Math.max(0, Math.min(100, Math.round(Number(h.accuracy) || 0))),
        }))
    : [];

  return {
    streak: Math.max(0, Number(raw.streak) || 0),
    bestStreak: Math.max(0, Number(raw.bestStreak) || 0),
    lastStudyDate: typeof raw.lastStudyDate === 'string' ? raw.lastStudyDate.slice(0, 16) : '',
    activeDates: dedupeStrings(raw.activeDates, 60),
    dailyCompletedDates: dedupeStrings(raw.dailyCompletedDates, 60),
    topicStats,
    masteredItems: dedupeStrings(raw.masteredItems, 350),
    weakItems: dedupeStrings(raw.weakItems, 100),
    history,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt.slice(0, 64) : '',
  };
}

export function loadLocalStudyProgress() {
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return createEmptyProgress();
  }
}

export function saveLocalStudyProgress(progress) {
  try {
    window.localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(normalizeProgress(progress)));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeEffectiveStreak(progress, todayKey = getDateKeyOffset(0)) {
  const yesterdayKey = getDateKeyOffset(-1);
  if (!progress?.lastStudyDate) return 0;
  if (progress.lastStudyDate === todayKey || progress.lastStudyDate === yesterdayKey) {
    return progress.streak || 0;
  }
  return 0;
}

export function isDailyDoneToday(progress, todayKey = getDateKeyOffset(0)) {
  return Array.isArray(progress?.dailyCompletedDates)
    ? progress.dailyCompletedDates.includes(todayKey)
    : false;
}

export function getLast7DaysStatus(progress) {
  const activeSet = new Set(progress?.activeDates || []);
  const dailySet = new Set(progress?.dailyCompletedDates || []);
  const labels = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const days = [];
  for (let i = -6; i <= 0; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const key = getDateKeyOffset(i);
    days.push({
      dateKey: key,
      dayLetter: labels[d.getDay()],
      isToday: i === 0,
      active: activeSet.has(key),
      dailyDone: dailySet.has(key),
    });
  }
  return days;
}

export function getTopicMastery(progress, topicId) {
  const stats = progress?.topicStats?.[topicId] || { correct: 0, total: 0 };
  const mastered = Array.isArray(progress?.masteredItems) ? progress.masteredItems : [];
  let masteredCount = 0;

  if (topicId === 'suits') {
    masteredCount = mastered.filter((id) => id.startsWith('suit:')).length;
  } else if (topicId === 'majors') {
    masteredCount = mastered.filter(
      (id) =>
        id.startsWith('card:m') ||
        id.startsWith('card:lilifer:m') ||
        id.startsWith('card:lenormand:') ||
        id.startsWith('card:prism:')
    ).length;
  } else if (topicId === 'minors') {
    masteredCount = mastered.filter((id) => /^card:(?:lilifer:)?[bced]/.test(id)).length;
  } else if (topicId === 'spreads') {
    masteredCount = mastered.filter(
      (id) => id.startsWith('spread:') || id.startsWith('practice:')
    ).length;
  }

  const totalItems = TOPIC_TOTAL_ITEMS[topicId] || 10;

  if (stats.total === 0 && masteredCount === 0) {
    return { percent: 0, accuracy: 0, masteredCount: 0, totalItems, answered: 0 };
  }

  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const coverageRatio = Math.min(1, masteredCount / totalItems);
  const depthWeight = Math.min(1, stats.total / Math.min(totalItems, 12));
  const percent = Math.min(
    100,
    Math.round(coverageRatio * 65 + (accuracy / 100) * depthWeight * 35)
  );

  return {
    percent,
    accuracy,
    masteredCount,
    totalItems,
    answered: stats.total,
  };
}

export function getOverallMastery(progress) {
  const vals = TOPIC_IDS.map((t) => getTopicMastery(progress, t).percent);
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function recordStudySession(prevProgress, { mode, title, results }) {
  const prev = normalizeProgress(prevProgress);
  const todayKey = getDateKeyOffset(0);
  const yesterdayKey = getDateKeyOffset(-1);

  const nextTopicStats = {};
  for (const tid of TOPIC_IDS) {
    nextTopicStats[tid] = { ...prev.topicStats[tid] };
  }

  const masteredSet = new Set(prev.masteredItems);
  const weakSet = new Set(prev.weakItems);

  let correctCount = 0;
  for (const r of results) {
    if (r.correct) correctCount += 1;
    const tid = TOPIC_IDS.includes(r.topicId) ? r.topicId : 'spreads';
    nextTopicStats[tid].total += 1;
    if (r.correct) nextTopicStats[tid].correct += 1;

    if (r.itemKey) {
      if (r.correct) {
        masteredSet.add(r.itemKey);
        weakSet.delete(r.itemKey);
      } else {
        weakSet.add(r.itemKey);
      }
    }
  }

  let nextStreak = prev.streak;
  if (prev.lastStudyDate === todayKey) {
    nextStreak = Math.max(1, prev.streak);
  } else if (prev.lastStudyDate === yesterdayKey) {
    nextStreak = prev.streak + 1;
  } else {
    nextStreak = 1;
  }
  const nextBestStreak = Math.max(prev.bestStreak, nextStreak);

  const activeDates = [todayKey, ...prev.activeDates.filter((d) => d !== todayKey)].slice(0, 60);
  const dailyCompletedDates =
    mode === 'daily'
      ? [todayKey, ...prev.dailyCompletedDates.filter((d) => d !== todayKey)].slice(0, 60)
      : prev.dailyCompletedDates;

  const total = Math.max(1, results.length);
  const accuracy = Math.round((correctCount / total) * 100);
  const nowIso = new Date().toISOString();

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dateKey: todayKey,
    completedAt: nowIso,
    mode,
    title: String(title || 'Sessão de Estudo').slice(0, 80),
    correct: correctCount,
    total,
    accuracy,
  };

  return normalizeProgress({
    streak: nextStreak,
    bestStreak: nextBestStreak,
    lastStudyDate: todayKey,
    activeDates,
    dailyCompletedDates,
    topicStats: nextTopicStats,
    masteredItems: Array.from(masteredSet),
    weakItems: Array.from(weakSet),
    history: [entry, ...prev.history].slice(0, 40),
    updatedAt: nowIso,
  });
}

export function mergeStudyProgress(localRaw, remoteRaw) {
  const local = normalizeProgress(localRaw);
  const remote = normalizeProgress(remoteRaw);

  if (!remote.updatedAt) return local;
  if (!local.updatedAt) return remote;

  const newer = local.updatedAt >= remote.updatedAt ? local : remote;
  const older = local.updatedAt >= remote.updatedAt ? remote : local;

  const historyMap = new Map();
  for (const h of [...newer.history, ...older.history]) {
    if (!historyMap.has(h.id)) historyMap.set(h.id, h);
  }
  const mergedHistory = Array.from(historyMap.values())
    .sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || ''))
    .slice(0, 40);

  const topicStats = {};
  for (const tid of TOPIC_IDS) {
    topicStats[tid] = {
      correct: Math.max(local.topicStats[tid].correct, remote.topicStats[tid].correct),
      total: Math.max(local.topicStats[tid].total, remote.topicStats[tid].total),
    };
  }

  return normalizeProgress({
    streak: newer.lastStudyDate >= older.lastStudyDate ? newer.streak : older.streak,
    bestStreak: Math.max(local.bestStreak, remote.bestStreak),
    lastStudyDate: newer.lastStudyDate >= older.lastStudyDate ? newer.lastStudyDate : older.lastStudyDate,
    activeDates: Array.from(new Set([...newer.activeDates, ...older.activeDates])).sort().reverse(),
    dailyCompletedDates: Array.from(
      new Set([...newer.dailyCompletedDates, ...older.dailyCompletedDates])
    )
      .sort()
      .reverse(),
    topicStats,
    masteredItems: Array.from(new Set([...newer.masteredItems, ...older.masteredItems])),
    weakItems: newer.weakItems,
    history: mergedHistory,
    updatedAt: newer.updatedAt,
  });
}
