import { fallbackSchedule } from './data';

const CACHE_KEY = 'kambar_schedule_cache_v1';

export async function loadSchedule() {
  try {
    const response = await fetch('/api/schedule');
    if (!response.ok) throw new Error('Schedule API unavailable');
    const data = await response.json();
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ data, syncedAt: new Date().toISOString() }));
    } catch {
      // Ignore storage quota errors
    }
    return { schedule: data, source: 'live', syncedAt: new Date().toISOString() };
  } catch {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached?.data?.routes) {
        return { schedule: cached.data, source: 'cached', syncedAt: cached.syncedAt || null };
      }
    } catch {
      // Ignore malformed cache
    }
    return { schedule: fallbackSchedule, source: 'fallback', syncedAt: null };
  }
}
