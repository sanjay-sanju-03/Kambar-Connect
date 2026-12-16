import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findRoute, normaliseTrips, readSchedule } from './schedule.js';
import { getDatabase } from './db.js';
import { clearSession, ensureAdmin, loginAdmin, requireAdmin, setSession } from './auth.js';

const app = express();
const port = process.env.PORT || 3001;
const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');
const localSchedulePath = path.join(dataDir, 'schedule.json');
const localSuggestionsPath = path.join(dataDir, 'suggestions.json');
const localVersionsPath = path.join(dataDir, 'versions.json');
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

async function readLocalVersions() {
  try {
    return JSON.parse(await fs.readFile(localVersionsPath, 'utf8'));
  } catch {
    return [];
  }
}

async function recordScheduleVersion(previousSchedule, savedBy = 'admin') {
  if (!previousSchedule || !Array.isArray(previousSchedule.routes)) return;
  const tripCount = previousSchedule.routes.reduce((sum, r) => sum + (r.trips?.length || 0), 0);
  const snapshot = {
    versionId: `ver-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    savedAt: new Date().toISOString(),
    savedBy,
    version: previousSchedule.version || 'Timetable',
    updatedAt: previousSchedule.updatedAt || '',
    verifiedAt: previousSchedule.verifiedAt || '',
    tripCount,
    schedule: previousSchedule,
  };
  if (process.env.MONGODB_URI) {
    await (await getDatabase()).collection('schedule_versions').insertOne(snapshot);
    return;
  }
  const versions = await readLocalVersions();
  versions.unshift(snapshot);
  await fs.writeFile(localVersionsPath, `${JSON.stringify(versions.slice(0, 20), null, 2)}\n`, 'utf8');
}

async function readLocalSuggestions() {
  try {
    return JSON.parse(await fs.readFile(localSuggestionsPath, 'utf8'));
  } catch {
    return [];
  }
}

async function saveSuggestion(entry) {
  if (process.env.MONGODB_URI) {
    await (await getDatabase()).collection('suggestions').insertOne(entry);
    return;
  }
  const items = await readLocalSuggestions();
  items.unshift(entry);
  await fs.writeFile(localSuggestionsPath, `${JSON.stringify(items.slice(0, 200), null, 2)}\n`, 'utf8');
}

async function getStoredSchedule() {
  if (!process.env.MONGODB_URI) return readSchedule();
  try {
    const schedules = (await getDatabase()).collection('schedules');
    const stored = await schedules.findOne({ key: 'current' }, { projection: { _id: 0, key: 0 } });
    if (stored) return stored;
    const local = JSON.parse(await fs.readFile(localSchedulePath, 'utf8'));
    await schedules.insertOne({ key: 'current', ...local });
    return local;
  } catch (error) {
    console.warn(`MongoDB unavailable, falling back to local schedule.json: ${error.message}`);
    return readSchedule();
  }
}

app.get('/api/health', (_request, response) => response.json({ ok: true, service: 'kasargod-bus-guide-api', database: Boolean(process.env.MONGODB_URI) }));
app.get('/api/schedule', async (_request, response) => {
  try {
    response.set('Cache-Control', 'no-store');
    return response.json(await getStoredSchedule());
  } catch { return response.status(500).json({ error: 'Unable to read schedule' }); }
});
app.get('/api/routes/:routeId/trips', async (request, response) => {
  try {
    const route = findRoute(await getStoredSchedule(), request.params.routeId);
    if (!route) return response.status(404).json({ error: 'Route not found' });
    return response.json({ route, trips: normaliseTrips(route) });
  } catch { return response.status(500).json({ error: 'Unable to read route' }); }
});
app.post('/api/suggestions', async (request, response) => {
  try {
    const { message, type = 'timing', routeId = '', tripName = '', departure = '', stop = '' } = request.body || {};
    const trimmed = String(message || '').trim();
    if (!trimmed || trimmed.length > 1000) return response.status(400).json({ error: 'A short correction message is required.' });
    const entry = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: String(type).slice(0, 40),
      routeId: String(routeId).slice(0, 60),
      tripName: String(tripName).slice(0, 80),
      departure: String(departure).slice(0, 20),
      stop: String(stop).slice(0, 80),
      message: trimmed,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    await saveSuggestion(entry);
    return response.status(202).json({ received: true, id: entry.id, message: 'Thanks — the report is queued for admin review.' });
  } catch {
    return response.status(500).json({ error: 'Unable to save report' });
  }
});

app.get('/api/admin/suggestions', requireAdmin, async (_request, response) => {
  try {
    if (process.env.MONGODB_URI) {
      const items = await (await getDatabase()).collection('suggestions').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(100).toArray();
      return response.json({ suggestions: items });
    }
    return response.json({ suggestions: await readLocalSuggestions() });
  } catch {
    return response.status(500).json({ error: 'Unable to read reports' });
  }
});

app.patch('/api/admin/suggestions/:id', requireAdmin, async (request, response) => {
  try {
    const nextStatus = request.body?.status;
    if (!['pending', 'reviewed', 'dismissed'].includes(nextStatus)) {
      return response.status(400).json({ error: 'Invalid status' });
    }
    const { id } = request.params;
    if (process.env.MONGODB_URI) {
      const result = await (await getDatabase()).collection('suggestions').updateOne({ id }, { $set: { status: nextStatus, updatedAt: new Date().toISOString() } });
      if (!result.matchedCount) return response.status(404).json({ error: 'Report not found' });
      return response.json({ id, status: nextStatus });
    }
    const items = await readLocalSuggestions();
    const item = items.find((entry) => entry.id === id);
    if (!item) return response.status(404).json({ error: 'Report not found' });
    item.status = nextStatus;
    item.updatedAt = new Date().toISOString();
    await fs.writeFile(localSuggestionsPath, `${JSON.stringify(items, null, 2)}\n`, 'utf8');
    return response.json({ id, status: nextStatus });
  } catch {
    return response.status(500).json({ error: 'Unable to update report' });
  }
});

app.post('/api/admin/login', async (request, response) => {
  try {
    const token = await loginAdmin(request.body || {});
    if (!token) return response.status(401).json({ error: 'Invalid email or password' });
    setSession(response, token);
    return response.json({ authenticated: true });
  } catch { return response.status(503).json({ error: 'Admin authentication is not configured' }); }
});
app.post('/api/admin/logout', (_request, response) => { clearSession(response); response.status(204).end(); });
app.get('/api/admin/session', requireAdmin, (request, response) => response.json({ authenticated: true, email: request.admin.email }));
app.get('/api/versions', async (_request, response) => {
  try {
    const current = await getStoredSchedule();
    const tripCount = current.routes.reduce((sum, r) => sum + (r.trips?.length || 0), 0);
    if (process.env.MONGODB_URI) {
      const history = await (await getDatabase()).collection('schedule_versions')
        .find({}, { projection: { _id: 0, schedule: 0 } })
        .sort({ savedAt: -1 })
        .limit(10)
        .toArray();
      return response.json({ current: { version: current.version, updatedAt: current.updatedAt, verifiedAt: current.verifiedAt || current.updatedAt, tripCount }, history });
    }
    const history = (await readLocalVersions()).slice(0, 10).map(({ schedule: _s, ...meta }) => meta);
    return response.json({ current: { version: current.version, updatedAt: current.updatedAt, verifiedAt: current.verifiedAt || current.updatedAt, tripCount }, history });
  } catch {
    return response.status(500).json({ error: 'Unable to read version history' });
  }
});

app.put('/api/admin/schedule', requireAdmin, async (request, response) => {
  try {
    const schedule = request.body;
    if (!schedule || !Array.isArray(schedule.routes)) return response.status(400).json({ error: 'A valid schedule with routes is required' });
    const previous = await getStoredSchedule().catch(() => null);
    await recordScheduleVersion(previous, request.admin?.email || 'admin');
    if (process.env.MONGODB_URI) {
      await (await getDatabase()).collection('schedules').replaceOne({ key: 'current' }, { key: 'current', ...schedule }, { upsert: true });
    } else {
      await fs.writeFile(localSchedulePath, `${JSON.stringify(schedule, null, 2)}\n`, 'utf8');
    }
    return response.json(schedule);
  } catch { return response.status(500).json({ error: 'Unable to save schedule' }); }
});

app.get('/api/admin/versions', requireAdmin, async (_request, response) => {
  try {
    if (process.env.MONGODB_URI) {
      const items = await (await getDatabase()).collection('schedule_versions')
        .find({}, { projection: { _id: 0, schedule: 0 } })
        .sort({ savedAt: -1 })
        .limit(20)
        .toArray();
      return response.json({ versions: items });
    }
    const items = (await readLocalVersions()).map(({ schedule: _s, ...meta }) => meta);
    return response.json({ versions: items });
  } catch {
    return response.status(500).json({ error: 'Unable to read version history' });
  }
});

app.post('/api/admin/versions/:versionId/restore', requireAdmin, async (request, response) => {
  try {
    const { versionId } = request.params;
    let target;
    if (process.env.MONGODB_URI) {
      target = await (await getDatabase()).collection('schedule_versions').findOne({ versionId });
    } else {
      target = (await readLocalVersions()).find((v) => v.versionId === versionId);
    }
    if (!target?.schedule) return response.status(404).json({ error: 'Version not found' });
    const previous = await getStoredSchedule().catch(() => null);
    await recordScheduleVersion(previous, request.admin?.email || 'admin');
    if (process.env.MONGODB_URI) {
      await (await getDatabase()).collection('schedules').replaceOne({ key: 'current' }, { key: 'current', ...target.schedule }, { upsert: true });
    } else {
      await fs.writeFile(localSchedulePath, `${JSON.stringify(target.schedule, null, 2)}\n`, 'utf8');
    }
    return response.json(target.schedule);
  } catch {
    return response.status(500).json({ error: 'Unable to restore version' });
  }
});

const distDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
app.use(express.static(distDirectory));
app.get('*', (_request, response) => response.sendFile(path.join(distDirectory, 'index.html')));

ensureAdmin().catch((error) => {
  console.error(`Unable to initialise admin database: ${error.message}`);
});

if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`Kasargod Bus Guide API listening on http://localhost:${port}`));
}

export default app;
