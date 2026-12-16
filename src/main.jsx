import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { loadSchedule } from './api';
import { fallbackSchedule } from './data';
import './styles.css';

// ─── i18n ────────────────────────────────────────────────────────────────────
const copy = {
  en: {
    brand: 'Kambar-Connect', brandSub: 'Kasargod Bus Guide',
    heroRoute: 'Kasaragod ↔ Kambar',
    tagline: 'Your everyday bus companion.',
    heroDesc: 'Find your next scheduled bus, explore stops, and browse the daily timetable.',
    home: 'Home', stopsTab: 'Stops', timetable: 'Timetable', details: 'Bus Details',
    from: 'From', to: 'To', route: 'Route', stops: 'Stops',
    arrival: 'Arrives', departure: 'Departs', duration: 'Duration',
    next: 'Next Bus', bothRoutes: 'Next Scheduled Buses', scheduled: 'Scheduled · Not Live GPS',
    sample: 'Community timetable', everyDay: 'Every day',
    viewRoute: 'View route', seeAll: 'See all buses',
    noMore: 'No matching buses', noMoreText: 'Try clearing your search or time filter, or switch direction.',
    resetFilters: 'Reset filters',
    upcoming: 'Upcoming', soon: 'Soon', boarding: 'Boarding', passed: 'Departed',
    tomorrow: 'Tomorrow', updated: 'Updated',
    notice: 'Timings are approximate. Buses may be delayed. Allow extra time.',
    confirmed: 'Approx.', language: 'മലയാളം',
    search: 'Search by bus operator or stop…', admin: 'Admin',
    liveTime: 'Local time', inMin: 'min',
    firstTomorrow: 'First bus tomorrow', timetableNotice: 'Full schedule',
    nextThree: 'Following departures', firstBus: 'First', lastBus: 'Last',
    recommended: 'Recommended', share: 'Share', copied: 'Copied!',
    favStops: 'Favourite stops', allStops: 'All stops',
    selectStop: 'Choose a stop to see passing buses and next departures.',
    nextFromStop: 'Next from this stop', allFromStop: 'All services at this stop',
    reportIssue: 'Report timing', reportTitle: 'Report a timetable issue',
    reportSub: 'Community submissions are reviewed by an admin and never treated as automatic cancellations.',
    reportType: 'Report type', reportMsg: 'Details (optional extra context)',
    reportPlaceholder: 'e.g. Bus departed at 8:40 AM instead of 8:30 AM, or did not operate today.',
    submitReport: 'Submit report', sending: 'Sending…',
    reportTypes: {
      timing: 'Incorrect timing',
      not_operating: 'Bus not operating',
      missed: 'Missed service',
      suggest_stop: 'Suggest new stop',
      route_change: 'Route change',
    },
    offlineBanner: 'You are offline — showing last saved timetable.',
    lastSynced: 'Last synced',
    pinDirection: 'Set default', pinned: 'Default',
    mapView: 'Map', listView: 'List', openInMaps: 'Open in Maps',
    verified: 'Verified', history: 'Update history',
    restore: 'Restore', noHistory: 'No previous versions recorded yet.',
    routeMapTitle: 'Interactive route map',
    loadingText: 'Loading bus timetable…',
    servicesCount: 'services',
  },
  ml: {
    brand: 'കമ്പാർ-കണക്ട്', brandSub: 'കാസർഗോഡ് ബസ് ഗൈഡ്',
    heroRoute: 'കാസർഗോഡ് ↔ കമ്പാർ',
    tagline: 'നിങ്ങളുടെ ദൈനംദിന ബസ് സഹായി.',
    heroDesc: 'അടുത്ത ബസ് കണ്ടെത്തുക, സ്റ്റോപ്പുകൾ പരിശോധിക്കുക, സമയപ്പട്ടിക കാണുക.',
    home: 'ഹോം', stopsTab: 'സ്റ്റോപ്പുകൾ', timetable: 'സമയപ്പട്ടിക', details: 'ബസ് വിവരങ്ങൾ',
    from: 'എവിടെ നിന്ന്', to: 'എവിടേക്ക്', route: 'റൂട്ട്', stops: 'സ്റ്റോപ്പ്',
    arrival: 'എത്തിച്ചേരൽ', departure: 'പുറപ്പെടൽ', duration: 'ദൈർഘ്യം',
    next: 'അടുത്ത ബസ്', bothRoutes: 'അടുത്ത ബസുകൾ', scheduled: 'ഷെഡ്യൂൾ · ലൈവ് GPS അല്ല',
    sample: 'സാമൂഹിക സമയപ്പട്ടിക', everyDay: 'എല്ലാ ദിവസവും',
    viewRoute: 'റൂട്ട് കാണുക', seeAll: 'എല്ലാ ബസും',
    noMore: 'ബസുകൾ കണ്ടെത്തിയില്ല', noMoreText: 'തിരയൽ അല്ലെങ്കിൽ സമയം ഫിൽട്ടർ മാറ്റി വീണ്ടും ശ്രമിക്കുക.',
    resetFilters: 'ഫിൽട്ടർ മാറ്റുക',
    upcoming: 'വരുന്നു', soon: 'ഉടൻ', boarding: 'ബോർഡിംഗ്', passed: 'പോയി',
    tomorrow: 'നാളെ', updated: 'അപ്ഡേറ്റ്',
    notice: 'സമയം ഏകദേശം മാത്രം. ബസ് വൈകാം. കൂടുതൽ സമയം അനുവദിക്കുക.',
    confirmed: 'ഏകദേശം', language: 'English',
    search: 'ബസ് പേര് അല്ലെങ്കിൽ സ്റ്റോപ്പ് തിരയുക…', admin: 'അഡ്മിൻ',
    liveTime: 'പ്രാദേശിക സമയം', inMin: 'മിനിറ്റ്',
    firstTomorrow: 'നാളെ ആദ്യ ബസ്', timetableNotice: 'സമ്പൂർണ്ണ സമയപ്പട്ടിക',
    nextThree: 'തുടർന്നുള്ള ബസുകൾ', firstBus: 'ആദ്യം', lastBus: 'അവസാനം',
    recommended: 'ശുപാർശ', share: 'പങ്കിടുക', copied: 'പകർത്തി!',
    favStops: 'പ്രിയപ്പെട്ട സ്റ്റോപ്പുകൾ', allStops: 'എല്ലാ സ്റ്റോപ്പുകളും',
    selectStop: 'ബസുകളും അടുത്ത സമയവും കാണാൻ ഒരു സ്റ്റോപ്പ് തിരഞ്ഞെടുക്കുക.',
    nextFromStop: 'ഈ സ്റ്റോപ്പിൽ നിന്നുള്ള അടുത്ത ബസ്', allFromStop: 'ഈ സ്റ്റോപ്പിലെ എല്ലാ ബസുകളും',
    reportIssue: 'തെറ്റ് അറിയിക്കുക', reportTitle: 'സമയപ്പട്ടികയിലെ തെറ്റ് അറിയിക്കുക',
    reportSub: 'കമ്മ്യൂണിറ്റി റിപ്പോർട്ടുകൾ അഡ്മിൻ പരിശോധിച്ച ശേഷമേ സ്ഥിരീകരിക്കൂ.',
    reportType: 'റിപ്പോർട്ട് തരം', reportMsg: 'വിവരങ്ങൾ',
    reportPlaceholder: 'ഉദാ: 8:30-ന് പകരം 8:40-ന് പുറപ്പെട്ടു അല്ലെങ്കിൽ ഇന്ന് ബസ് ഉണ്ടായിരുന്നില്ല.',
    submitReport: 'റിപ്പോർട്ട് അയയ്ക്കുക', sending: 'അയയ്ക്കുന്നു…',
    reportTypes: {
      timing: 'തെറ്റായ സമയം',
      not_operating: 'ബസ് സർവീസ് ഇല്ല',
      missed: 'സർവീസ് നഷ്ടപ്പെട്ടു',
      suggest_stop: 'പുതിയ സ്റ്റോപ്പ് നിർദ്ദേശിക്കുക',
      route_change: 'റൂട്ട് മാറ്റം',
    },
    offlineBanner: 'നിങ്ങൾ ഓഫ്‌ലൈനാണ് — അവസാനം സേവ് ചെയ്ത സമയപ്പട്ടിക കാണിക്കുന്നു.',
    lastSynced: 'അവസാനം സിങ്ക് ചെയ്തത്',
    pinDirection: 'സ്ഥിരമാക്കുക', pinned: 'സ്ഥിരം',
    mapView: 'മാപ്പ്', listView: 'ലിസ്റ്റ്', openInMaps: 'ഗൂഗിൾ മാപ്പിൽ കാണുക',
    verified: 'പരിശോധിച്ചത്', history: 'അപ്ഡേറ്റ് ചരിത്രം',
    restore: 'പുനഃസ്ഥാപിക്കുക', noHistory: 'മുൻ പതിപ്പുകൾ ഒന്നും ലഭ്യമല്ല.',
    routeMapTitle: 'ഇന്ററാക്ടീവ് റൂട്ട് മാപ്പ്',
    loadingText: 'സമയപ്പട്ടിക ലോഡ് ചെയ്യുന്നു…',
    servicesCount: 'സർവീസുകൾ',
  },
};

// ─── Storage helpers ──────────────────────────────────────────────────────────
const FAV_STOPS_KEY = 'kambar_fav_stops_v1';
const FAV_ROUTE_KEY = 'kambar_fav_route_v1';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

// ─── Schedule Helpers ────────────────────────────────────────────────────────
function toTrips(route) {
  return route.trips.map((trip, i) => {
    const [h, m] = trip.departure.split(':').map(Number);
    return { ...trip, id: trip.id || `${route.id}-${i}`, hour: h, minute: m, minutes: h * 60 + m };
  });
}

function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

function formatClock(date) {
  const h = date.getHours(), m = date.getMinutes();
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

function formatDate(date) {
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function minsUntil(tripMinutes, nowMinutes) {
  return tripMinutes - nowMinutes;
}

function getStatus(tripMinutes, nowMinutes) {
  const diff = tripMinutes - nowMinutes;
  if (diff < -1) return 'passed';
  if (diff <= 4) return 'boarding';
  if (diff <= 25) return 'soon';
  return 'upcoming';
}

function nextUpcomingTrips(route, nowMinutes, count = 3) {
  const trips = toTrips(route);
  const upcoming = trips.filter((t) => t.minutes >= nowMinutes);
  if (upcoming.length > 0) {
    return {
      list: upcoming.slice(0, count),
      tomorrow: false,
      first: trips[0] || null,
      last: trips[trips.length - 1] || null,
    };
  }
  return {
    list: trips.slice(0, count),
    tomorrow: true,
    first: trips[0] || null,
    last: trips[trips.length - 1] || null,
  };
}

// ─── Icons ───────────────────────────────────────────────────────────────────
function Icon({ name, size = 18 }) {
  const p = {
    bus: <><rect x="3" y="4" width="18" height="14" rx="3"/><path d="M7 18v2M17 18v2M3 10h18M8 14h.01M16 14h.01"/></>,
    arrow: <><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></>,
    back: <path d="m15 18-6-6 6-6"/>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></>,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></>,
    close: <path d="M18 6 6 18M6 6l12 12"/>,
    spark: <path d="m13 2-2 6.9L7 11l4.3 2.4L10 21l5-5.7 5 1.7-3.5-5.4L19 7l-6 .6z"/>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>,
    share: <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></>,
    flag: <><path d="M4 21V4"/><path d="M4 5h12l-1.5 4L16 13H4"/></>,
    pin: <><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2"/></>,
    wifiOff: <><path d="M2 2l20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 13a10 10 0 0 1 5.2-2.7"/><path d="M19 13a10 10 0 0 0-2.1-1.6"/><path d="M12 20h.01"/></>,
    map: <><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></>,
    list: <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></>,
    external: <><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></>,
    home: <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {p[name]}
    </svg>
  );
}

// ─── Loading Screen ──────────────────────────────────────────────────────────
function LoadingScreen({ text }) {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-wrap">
        <div className="loading-icon">
          <div className="loading-bus"><Icon name="bus" size={28} /></div>
        </div>
        <p className="loading-label">{text}</p>
        <div className="loading-track"><div className="loading-bar" /></div>
      </div>
    </div>
  );
}

// ─── Isolated 1-Second Live Clock ────────────────────────────────────────────
// Ticks every second internally without triggering full App re-renders.
function LiveClock({ t }) {
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="live-clock-card" aria-label={t.liveTime}>
      <span className="live-green-dot" />
      <span className="live-time-text">{formatClock(clock)}</span>
      <div className="live-clock-meta">
        <span className="live-label">{t.liveTime}</span>
        <span className="live-date-text">{formatDate(clock)}</span>
      </div>
    </div>
  );
}

// ─── Countdown Badge ──────────────────────────────────────────────────────────
function CountdownBadge({ mins, t, variant = 'card' }) {
  if (mins <= -2) return null;
  let cls, label;
  if (mins <= 1) { cls = 'badge-boarding'; label = t.boarding; }
  else if (mins <= 4) { cls = 'badge-boarding'; label = `${mins} ${t.inMin}`; }
  else if (mins <= 25) { cls = 'badge-soon'; label = `${mins} ${t.inMin}`; }
  else { cls = 'badge-upcoming'; label = `${mins} ${t.inMin}`; }
  return <span className={`countdown-badge ${cls} variant-${variant}`}>{label}</span>;
}

// ─── Next Bus Hero Card ───────────────────────────────────────────────────────
function NextBusCard({ route, nowMinutes, t, isDefault, onSetDefault, onSeeAll, onSelectTrip }) {
  const { list, tomorrow, first, last } = nextUpcomingTrips(route, nowMinutes, 3);
  const primary = list[0];
  if (!primary) return null;

  const mins = tomorrow ? null : minsUntil(primary.minutes, nowMinutes);
  const status = tomorrow ? 'tomorrow' : getStatus(primary.minutes, nowMinutes);
  const following = list.slice(1);

  return (
    <article className={`next-card next-card-${status}`}>
      <div className="next-card-header">
        <div className="next-card-route">
          <span>{route.from}</span>
          <Icon name="arrow" size={13} />
          <span>{route.to}</span>
        </div>
        <button
          type="button"
          className={`pin-dir-btn ${isDefault ? 'pinned' : ''}`}
          onClick={onSetDefault}
          aria-pressed={isDefault}
        >
          <Icon name="star" size={12} />
          <span>{isDefault ? t.pinned : t.pinDirection}</span>
        </button>
      </div>

      <div
        className="next-card-primary"
        onClick={() => onSelectTrip(primary, route.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelectTrip(primary, route.id)}
      >
        <div className="next-card-time-group">
          <span className="next-card-time">{formatTime(primary.departure)}</span>
          <div className="next-card-bus-row">
            <span className="next-card-bus-name">{primary.name}</span>
            {primary.arrival && <span className="next-card-arrival">→ {formatTime(primary.arrival)}</span>}
          </div>
        </div>
        <div className="next-card-badges">
          {!tomorrow && mins !== null && <CountdownBadge mins={mins} t={t} variant="hero" />}
          {tomorrow && <span className="countdown-badge badge-tomorrow variant-hero">{t.firstTomorrow}</span>}
          {!tomorrow && <span className="rec-tag">{t.recommended}</span>}
        </div>
      </div>

      {following.length > 0 && (
        <div className="next-three-list">
          <span className="next-three-label">{t.nextThree}</span>
          <div className="next-three-items">
            {following.map((item) => {
              const m = minsUntil(item.minutes, nowMinutes);
              return (
                <button
                  key={item.id}
                  type="button"
                  className="next-three-item"
                  onClick={() => onSelectTrip(item, route.id)}
                >
                  <div className="next-three-left">
                    <strong>{formatTime(item.departure)}</strong>
                    <span>{item.name}</span>
                  </div>
                  {!tomorrow && m >= 0 && <small>{m} {t.inMin}</small>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="next-card-footer">
        {first && last && (
          <span className="first-last-meta">
            {t.firstBus} {formatTime(first.departure)} · {t.lastBus} {formatTime(last.departure)}
          </span>
        )}
        <button type="button" className="next-card-cta" onClick={onSeeAll}>
          {t.seeAll} <Icon name="chevron" size={14} />
        </button>
      </div>
    </article>
  );
}

// ─── Trip Card ────────────────────────────────────────────────────────────────
function TripCard({ trip, route, nowMinutes, t, onDetails, onShare, sharedId }) {
  const status = getStatus(trip.minutes, nowMinutes);
  const mins = minsUntil(trip.minutes, nowMinutes);
  const statusLabel = { boarding: t.boarding, soon: t.soon, passed: t.passed, upcoming: t.upcoming }[status];

  return (
    <article
      className={`trip-card trip-${status}`}
      onClick={() => onDetails(trip)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onDetails(trip)}
    >
      <div className="trip-card-top">
        <div className={`trip-bus-mark trip-bus-${status}`}><Icon name="bus" size={16} /></div>
        <span className={`trip-pill trip-pill-${status}`}>{statusLabel}</span>
        {status !== 'passed' && <CountdownBadge mins={mins} t={t} variant="card" />}
      </div>
      <div className="trip-card-mid">
        <div>
          <h3 className="trip-name">{trip.name}</h3>
          <p className="trip-subroute">{route.from} <Icon name="arrow" size={11} /> {route.to}</p>
        </div>
        <span className={`trip-depart trip-depart-${status}`}>{formatTime(trip.departure)}</span>
      </div>
      <div className="trip-card-bot">
        <span><small>{t.stops}</small>{trip.stops?.length || 2}</span>
        <span><small>{t.arrival}</small>{trip.arrival ? formatTime(trip.arrival) : '—'}</span>
        <span><small>{t.duration}</small>{trip.duration || '—'}</span>
        <div className="trip-bot-actions">
          <button
            type="button"
            className="trip-share-btn"
            onClick={(e) => { e.stopPropagation(); onShare(trip, route); }}
            aria-label={`${t.share} ${trip.name}`}
          >
            <Icon name="share" size={13} />
            <span>{sharedId === trip.id ? t.copied : t.share}</span>
          </button>
          <button type="button" className="trip-cta" onClick={(e) => { e.stopPropagation(); onDetails(trip); }}>
            {t.viewRoute} <Icon name="chevron" size={12} />
          </button>
        </div>
      </div>
    </article>
  );
}

// ─── Route Pills ──────────────────────────────────────────────────────────────
function RoutePills({ schedule, routeId, setRouteId }) {
  return (
    <div className="route-pills" role="group" aria-label="Route direction">
      {schedule.routes.map((r) => (
        <button
          key={r.id}
          type="button"
          className={`route-pill ${routeId === r.id ? 'active' : ''}`}
          onClick={() => setRouteId(r.id)}
          aria-pressed={routeId === r.id}
        >
          <span className="route-pill-icon"><Icon name="bus" size={14} /></span>
          <span>{r.from}</span><Icon name="arrow" size={12} /><span>{r.to}</span>
        </button>
      ))}
    </div>
  );
}

// ─── Search Bar ───────────────────────────────────────────────────────────────
function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="search-bar">
      <Icon name="search" size={17} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {value && (
        <button type="button" className="search-clear" onClick={() => onChange('')} aria-label="Clear search">
          <Icon name="close" size={15} />
        </button>
      )}
    </div>
  );
}

// ─── Interactive Route Map ────────────────────────────────────────────────────
function RouteMap({ route, activeStop, onSelectStop, stopTimes, t }) {
  const stops = useMemo(() => {
    const set = new Set([route.from]);
    route.trips.forEach((tr) => (tr.stops || []).forEach((s) => set.add(s)));
    set.add(route.to);
    return Array.from(set);
  }, [route]);

  const focused = activeStop && stops.includes(activeStop) ? activeStop : stops[0];
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${focused}, Kasaragod, Kerala`)}`;

  return (
    <div className="route-map-card">
      <div className="route-map-head">
        <span className="eyebrow"><Icon name="map" size={13} /> {t.routeMapTitle}</span>
        <span className="route-map-dir">{route.from} <Icon name="arrow" size={12} /> {route.to}</span>
      </div>

      <div className="route-corridor" role="list">
        {stops.map((stop, idx) => {
          const isTerminal = idx === 0 || idx === stops.length - 1;
          const isSelected = stop === focused;
          const timeAtStop = stopTimes?.[stop];
          return (
            <button
              key={stop}
              type="button"
              role="listitem"
              className={`corridor-node ${isTerminal ? 'terminal' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectStop && onSelectStop(stop)}
            >
              <span className="corridor-dot" />
              <span>{stop}</span>
              {timeAtStop && <small className="corridor-time">{formatTime(timeAtStop)}</small>}
              {idx < stops.length - 1 && <span className="corridor-arrow" aria-hidden="true"><Icon name="arrow" size={13} /></span>}
            </button>
          );
        })}
      </div>

      <div className="route-map-footer">
        <div className="route-map-selected">
          <Icon name="pin" size={15} />
          <strong>{focused}</strong>
        </div>
        <a className="btn-outline map-ext-link" href={mapsUrl} target="_blank" rel="noopener noreferrer">
          <span>{t.openInMaps}</span>
          <Icon name="external" size={13} />
        </a>
      </div>
    </div>
  );
}


// ─── Report Modal ─────────────────────────────────────────────────────────────
function ReportModal({ target, t, onClose, onSubmitted }) {
  const [type, setType] = useState('timing');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const composed = message.trim() || `${t.reportTypes[type]} (${target.label || 'General'})`;
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          routeId: target.routeId || '',
          tripName: target.tripName || '',
          departure: target.departure || '',
          stop: target.stop || '',
          message: composed,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Unable to submit report');
      onSubmitted(data.message || 'Report submitted for admin review.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="report-title">
        <div className="modal-head">
          <div>
            <span className="eyebrow"><Icon name="flag" size={12} /> {t.sample}</span>
            <h3 id="report-title">{t.reportTitle}</h3>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        </div>

        {target.label && <div className="report-context">{target.label}</div>}
        <p className="report-disclaimer">{t.reportSub}</p>

        <form className="report-form" onSubmit={handleSubmit}>
          <label>
            <span>{t.reportType}</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {Object.entries(t.reportTypes).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{t.reportMsg}</span>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.reportPlaceholder}
              maxLength={1000}
            />
          </label>
          {error && <p className="admin-err" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? t.sending : t.submitReport}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Admin Visual Schedule Manager ───────────────────────────────────────────
function AdminScheduleManager({
  schedJson,
  setSchedJson,
  hasUnsavedChanges,
  onSaveObject,
  adminErr,
  adminOkMsg,
}) {
  const [editorMode, setEditorMode] = useState('visual');
  const [activeRouteIdx, setActiveRouteIdx] = useState(0);
  const [editingTripIdx, setEditingTripIdx] = useState(null);
  const [addingBus, setAddingBus] = useState(false);
  const [addingRoute, setAddingRoute] = useState(false);

  const [newRouteFrom, setNewRouteFrom] = useState('');
  const [newRouteTo, setNewRouteTo] = useState('');

  const [busForm, setBusForm] = useState({
    name: '',
    departure: '08:00',
    arrival: '',
    duration: '',
    stopsText: '',
    operatingDays: 'Every day',
    confirmed: true,
  });

  const parsed = useMemo(() => {
    try {
      const obj = JSON.parse(schedJson);
      return obj && Array.isArray(obj.routes) ? obj : null;
    } catch {
      return null;
    }
  }, [schedJson]);

  const updateScheduleObj = (updater) => {
    if (!parsed) return;
    const next = structuredClone(parsed);
    updater(next);
    next.updatedAt = new Date().toISOString().slice(0, 10);
    setSchedJson(JSON.stringify(next, null, 2));
  };

  if (!parsed || editorMode === 'json') {
    return (
      <div className="admin-editor">
        <div className="admin-editor-head">
          <div className="view-toggle" role="group" aria-label="Editor mode">
            <button type="button" className={editorMode === 'visual' ? 'active' : ''} onClick={() => setEditorMode('visual')} disabled={!parsed}>Visual Editor</button>
            <button type="button" className={editorMode === 'json' ? 'active' : ''} onClick={() => setEditorMode('json')}>Raw JSON</button>
          </div>
          {hasUnsavedChanges && <span className="unsaved-badge">Unsaved changes</span>}
        </div>
        {!parsed && <span className="admin-err" role="alert">JSON syntax is currently invalid — fix it below to switch back to Visual Editor.</span>}
        <textarea id="sched" value={schedJson} onChange={(e) => setSchedJson(e.target.value)} spellCheck="false" />
        <div className="admin-actions">
          {adminErr && <span className="admin-err" role="alert">{adminErr}</span>}
          {adminOkMsg && <span className="admin-ok" role="status">{adminOkMsg}</span>}
          <button className="btn-primary" type="button" onClick={() => parsed && onSaveObject(parsed)}>Save &amp; Publish</button>
        </div>
      </div>
    );
  }

  const safeIdx = Math.min(activeRouteIdx, Math.max(0, parsed.routes.length - 1));
  const currentRoute = parsed.routes[safeIdx];

  const startAddBus = () => {
    setEditingTripIdx(null);
    setBusForm({
      name: '',
      departure: '08:00',
      arrival: '',
      duration: '',
      stopsText: currentRoute ? `${currentRoute.from}, ${currentRoute.to}` : '',
      operatingDays: 'Every day',
      confirmed: true,
    });
    setAddingBus(true);
  };

  const startEditBus = (trip, idx) => {
    setAddingBus(false);
    setEditingTripIdx(idx);
    setBusForm({
      name: trip.name || '',
      departure: trip.departure || '08:00',
      arrival: trip.arrival || '',
      duration: trip.duration || '',
      stopsText: (trip.stops || [currentRoute.from, currentRoute.to]).join(', '),
      operatingDays: trip.operatingDays || 'Every day',
      confirmed: trip.confirmed !== false,
    });
  };

  const commitBusForm = (e) => {
    e.preventDefault();
    if (!busForm.name.trim() || !busForm.departure) return;
    const stops = busForm.stopsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanTrip = {
      id: editingTripIdx !== null && currentRoute.trips[editingTripIdx]?.id
        ? currentRoute.trips[editingTripIdx].id
        : `${currentRoute.id.slice(0, 3)}-${busForm.departure.replace(':', '')}-${Math.random().toString(36).slice(2, 5)}`,
      name: busForm.name.trim(),
      departure: busForm.departure,
      stops: stops.length >= 2 ? stops : [currentRoute.from, currentRoute.to],
      operatingDays: busForm.operatingDays.trim() || 'Every day',
      confirmed: Boolean(busForm.confirmed),
    };
    if (busForm.arrival) cleanTrip.arrival = busForm.arrival;
    if (busForm.duration.trim()) cleanTrip.duration = busForm.duration.trim();

    updateScheduleObj((next) => {
      const targetTrips = next.routes[safeIdx].trips;
      if (editingTripIdx !== null) {
        targetTrips[editingTripIdx] = cleanTrip;
      } else {
        targetTrips.push(cleanTrip);
      }
      targetTrips.sort((a, b) => a.departure.localeCompare(b.departure));
    });
    setAddingBus(false);
    setEditingTripIdx(null);
  };

  const deleteBus = (idx) => {
    const target = currentRoute.trips[idx];
    if (!window.confirm(`Delete ${target.name} (${formatTime(target.departure)})?`)) return;
    updateScheduleObj((next) => {
      next.routes[safeIdx].trips.splice(idx, 1);
    });
    if (editingTripIdx === idx) setEditingTripIdx(null);
  };

  const commitAddRoute = (e) => {
    e.preventDefault();
    const from = newRouteFrom.trim();
    const to = newRouteTo.trim();
    if (!from || !to) return;
    const id = `${from}-${to}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    updateScheduleObj((next) => {
      next.routes.push({ id: id || `route-${Date.now()}`, from, to, trips: [] });
    });
    setActiveRouteIdx(parsed.routes.length);
    setNewRouteFrom('');
    setNewRouteTo('');
    setAddingRoute(false);
  };

  const deleteRoute = () => {
    if (parsed.routes.length <= 1) return;
    if (!window.confirm(`Delete route "${currentRoute.from} → ${currentRoute.to}" and all its buses?`)) return;
    updateScheduleObj((next) => {
      next.routes.splice(safeIdx, 1);
    });
    setActiveRouteIdx(0);
  };

  return (
    <div className="admin-visual">
      {/* Top Bar: Mode Switch + Unsaved + Publish */}
      <div className="admin-visual-top">
        <div className="view-toggle" role="group" aria-label="Editor mode">
          <button type="button" className="active" onClick={() => setEditorMode('visual')}>Visual Editor</button>
          <button type="button" onClick={() => setEditorMode('json')}>Raw JSON</button>
        </div>
        <div className="admin-visual-save">
          {hasUnsavedChanges && <span className="unsaved-badge">Unsaved changes</span>}
          <button type="button" className="btn-primary" onClick={() => onSaveObject(parsed)}>
            Save &amp; Publish
          </button>
        </div>
      </div>

      {adminErr && <div className="admin-banner-err" role="alert">{adminErr}</div>}
      {adminOkMsg && <div className="admin-banner-ok" role="status">{adminOkMsg}</div>}

      {/* Metadata Card */}
      <div className="admin-meta-card">
        <label>
          <span>Version label</span>
          <input
            type="text"
            value={parsed.version || ''}
            onChange={(e) => updateScheduleObj((n) => { n.version = e.target.value; })}
          />
        </label>
        <label>
          <span>Updated date</span>
          <input
            type="date"
            value={parsed.updatedAt || ''}
            onChange={(e) => updateScheduleObj((n) => { n.updatedAt = e.target.value; })}
          />
        </label>
        <label>
          <span>Verified date</span>
          <input
            type="date"
            value={parsed.verifiedAt || parsed.updatedAt || ''}
            onChange={(e) => updateScheduleObj((n) => { n.verifiedAt = e.target.value; })}
          />
        </label>
      </div>

      {/* Route Selector + Add Route */}
      <div className="admin-routes-bar">
        <div className="route-pills">
          {parsed.routes.map((r, idx) => (
            <button
              key={r.id + idx}
              type="button"
              className={`route-pill ${safeIdx === idx ? 'active' : ''}`}
              onClick={() => { setActiveRouteIdx(idx); setEditingTripIdx(null); setAddingBus(false); }}
            >
              <span>{r.from}</span><Icon name="arrow" size={12} /><span>{r.to}</span>
              <small>({r.trips.length})</small>
            </button>
          ))}
        </div>
        <button type="button" className="btn-outline" onClick={() => setAddingRoute((v) => !v)}>
          {addingRoute ? 'Cancel' : '+ Add Route'}
        </button>
      </div>

      {addingRoute && (
        <form className="admin-bus-form" onSubmit={commitAddRoute}>
          <h4>New Route</h4>
          <div className="admin-form-grid">
            <label><span>From</span><input type="text" value={newRouteFrom} onChange={(e) => setNewRouteFrom(e.target.value)} placeholder="e.g. Kasaragod" required /></label>
            <label><span>To</span><input type="text" value={newRouteTo} onChange={(e) => setNewRouteTo(e.target.value)} placeholder="e.g. Kambar" required /></label>
          </div>
          <div className="admin-actions">
            <button type="submit" className="btn-primary">Create Route</button>
          </div>
        </form>
      )}

      {/* Selected Route Settings & Buses */}
      {currentRoute && (
        <div className="admin-route-panel">
          <div className="admin-route-header">
            <div className="admin-route-names">
              <label>
                <span>From</span>
                <input
                  type="text"
                  value={currentRoute.from}
                  onChange={(e) => updateScheduleObj((n) => { n.routes[safeIdx].from = e.target.value; })}
                />
              </label>
              <label>
                <span>To</span>
                <input
                  type="text"
                  value={currentRoute.to}
                  onChange={(e) => updateScheduleObj((n) => { n.routes[safeIdx].to = e.target.value; })}
                />
              </label>
            </div>
            <div className="admin-route-btns">
              <button type="button" className="btn-primary" onClick={startAddBus}>+ Add Bus</button>
              {parsed.routes.length > 1 && (
                <button type="button" className="btn-outline btn-danger" onClick={deleteRoute}>Delete Route</button>
              )}
            </div>
          </div>

          {(addingBus || editingTripIdx !== null) && (
            <form className="admin-bus-form" onSubmit={commitBusForm}>
              <h4>{editingTripIdx !== null ? 'Edit Bus' : 'Add New Bus'}</h4>
              <div className="admin-form-grid">
                <label>
                  <span>Bus / Operator Name</span>
                  <input type="text" value={busForm.name} onChange={(e) => setBusForm({ ...busForm, name: e.target.value })} placeholder="e.g. Naima" required />
                </label>
                <label>
                  <span>Departure Time</span>
                  <input type="time" value={busForm.departure} onChange={(e) => setBusForm({ ...busForm, departure: e.target.value })} required />
                </label>
                <label>
                  <span>Arrival Time (optional)</span>
                  <input type="time" value={busForm.arrival} onChange={(e) => setBusForm({ ...busForm, arrival: e.target.value })} />
                </label>
                <label>
                  <span>Duration (optional)</span>
                  <input type="text" value={busForm.duration} onChange={(e) => setBusForm({ ...busForm, duration: e.target.value })} placeholder="e.g. 25 min" />
                </label>
                <label className="admin-form-wide">
                  <span>Stops (comma-separated)</span>
                  <input type="text" value={busForm.stopsText} onChange={(e) => setBusForm({ ...busForm, stopsText: e.target.value })} placeholder="New Bus Stand, Kambar" />
                </label>
                <label>
                  <span>Operating Days</span>
                  <input type="text" value={busForm.operatingDays} onChange={(e) => setBusForm({ ...busForm, operatingDays: e.target.value })} />
                </label>
                <label className="admin-check-label">
                  <input type="checkbox" checked={busForm.confirmed} onChange={(e) => setBusForm({ ...busForm, confirmed: e.target.checked })} />
                  <span>Confirmed schedule</span>
                </label>
              </div>
              <div className="admin-actions">
                <button type="button" className="btn-outline" onClick={() => { setAddingBus(false); setEditingTripIdx(null); }}>Cancel</button>
                <button type="submit" className="btn-primary">{editingTripIdx !== null ? 'Update Bus' : 'Add Bus'}</button>
              </div>
            </form>
          )}

          <div className="admin-trips-list">
            {currentRoute.trips.length === 0 ? (
              <div className="empty-state"><h3>No buses on this route</h3><p>Click "+ Add Bus" above to add a departure.</p></div>
            ) : currentRoute.trips.map((trip, idx) => (
              <div key={trip.id + idx} className={`admin-trip-row ${editingTripIdx === idx ? 'editing' : ''}`}>
                <div className="admin-trip-time">{formatTime(trip.departure)}</div>
                <div className="admin-trip-info">
                  <strong>{trip.name}</strong>
                  <small>
                    {(trip.stops || [currentRoute.from, currentRoute.to]).join(' → ')}
                    {trip.arrival ? ` · Arr ${formatTime(trip.arrival)}` : ''}
                    {trip.duration ? ` · ${trip.duration}` : ''}
                  </small>
                </div>
                <div className="admin-trip-actions">
                  <button type="button" className="btn-outline" onClick={() => startEditBus(trip, idx)}>Edit</button>
                  <button type="button" className="btn-outline btn-danger" onClick={() => deleteBus(idx)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
function App() {
  const [lang, setLang] = useState('en');
  const [schedule, setSchedule] = useState(null);
  const [dataSource, setDataSource] = useState('live');
  const [syncedAt, setSyncedAt] = useState(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  const [favRouteId, setFavRouteId] = useState(() => readStorage(FAV_ROUTE_KEY, 'new-bus-stand-kambar'));
  const [routeId, setRouteId] = useState(() => readStorage(FAV_ROUTE_KEY, 'new-bus-stand-kambar'));
  const [favStops, setFavStops] = useState(() => readStorage(FAV_STOPS_KEY, ['New Bus Stand', 'Kambar']));
  const [selectedStop, setSelectedStop] = useState('');

  const [view, setView] = useState(window.location.pathname === '/admin' ? 'admin' : 'home');
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [query, setQuery] = useState('');
  const [aroundTime, setAroundTime] = useState('');

  // Minute-level clock for schedule cards (avoids full-tree re-renders every second)
  const [nowMinutes, setNowMinutes] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  const [sharedId, setSharedId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const [reportTarget, setReportTarget] = useState(null);
  const [stopsMode, setStopsMode] = useState('list');
  const [detailsMode, setDetailsMode] = useState('list');

  const [adminOk, setAdminOk] = useState(false);
  const [adminLoading, setAdminLoading] = useState(window.location.pathname === '/admin');
  const [adminTab, setAdminTab] = useState('schedule');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPw, setAdminPw] = useState('');
  const [adminErr, setAdminErr] = useState('');
  const [adminOkMsg, setAdminOkMsg] = useState('');
  const [schedJson, setSchedJson] = useState('');
  const [savedSchedJson, setSavedSchedJson] = useState('');
  const [adminReports, setAdminReports] = useState([]);
  const [adminVersions, setAdminVersions] = useState([]);

  const t = copy[lang];

  useEffect(() => {
    let lastFetchAt = Date.now();
    const syncSchedule = () => {
      loadSchedule().then(({ schedule: d, source, syncedAt: ts }) => {
        lastFetchAt = Date.now();
        const formatted = JSON.stringify(d, null, 2);
        setSchedule(d);
        setDataSource(source);
        setSyncedAt(ts);
        setSchedJson((prev) => (prev === savedSchedJson || !prev ? formatted : prev));
        setSavedSchedJson(formatted);
      });
    };
    syncSchedule();

    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFetchAt > 15000) {
        syncSchedule();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    const onOnline = () => { setIsOnline(true); syncSchedule(); };
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const timer = setInterval(() => {
      const d = new Date();
      const mins = d.getHours() * 60 + d.getMinutes();
      setNowMinutes((prev) => (prev === mins ? prev : mins));
    }, 5000);

    const onPop = () => setView(window.location.pathname === '/admin' ? 'admin' : 'home');
    window.addEventListener('popstate', onPop);
    if (window.location.pathname === '/admin') checkSession();

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleSetDefaultRoute = (id) => {
    setFavRouteId(id);
    setRouteId(id);
    writeStorage(FAV_ROUTE_KEY, id);
  };

  const toggleFavStop = (stop) => {
    const next = favStops.includes(stop)
      ? favStops.filter((s) => s !== stop)
      : [...favStops, stop];
    setFavStops(next);
    writeStorage(FAV_STOPS_KEY, next);
  };

  const handleShareTrip = async (trip, r) => {
    const text = `${trip.name} · ${r.from} → ${r.to} at ${formatTime(trip.departure)} (Kambar-Connect)`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Kambar-Connect Bus Timing', text, url: window.location.origin });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${text}\n${window.location.origin}`);
      }
      setSharedId(trip.id);
      setTimeout(() => setSharedId(null), 2000);
    } catch {
      // User cancelled share sheet
    }
  };

  const route = schedule?.routes.find((r) => r.id === routeId) || schedule?.routes[0];

  const trips = useMemo(() => {
    if (!route) return [];
    const q = query.trim().toLowerCase();
    const selMins = aroundTime
      ? Number(aroundTime.split(':')[0]) * 60 + Number(aroundTime.split(':')[1])
      : null;
    return toTrips(route).filter((tr) =>
      (!q || `${tr.name} ${(tr.stops || []).join(' ')}`.toLowerCase().includes(q)) &&
      (selMins === null || tr.minutes >= selMins)
    );
  }, [route, query, aroundTime]);

  const allStopsList = useMemo(() => {
    if (!schedule) return [];
    const set = new Set();
    schedule.routes.forEach((r) => {
      set.add(r.from);
      set.add(r.to);
      r.trips.forEach((tr) => (tr.stops || []).forEach((s) => set.add(s)));
    });
    return Array.from(set);
  }, [schedule]);

  const activeStop = selectedStop && allStopsList.includes(selectedStop)
    ? selectedStop
    : (favStops.find((s) => allStopsList.includes(s)) || allStopsList[0] || '');

  const stopServices = useMemo(() => {
    if (!schedule || !activeStop) return [];
    const rows = [];
    schedule.routes.forEach((r) => {
      toTrips(r).forEach((tr) => {
        const stops = tr.stops || [r.from, r.to];
        if (!stops.includes(activeStop)) return;
        const stopTime = tr.stopTimes?.[activeStop] || (r.from === activeStop ? tr.departure : null);
        const displayTime = stopTime || tr.departure;
        const [h, m] = displayTime.split(':').map(Number);
        rows.push({
          ...tr,
          route: r,
          stopTime,
          displayTime,
          stopMinutes: h * 60 + m,
          isOrigin: r.from === activeStop,
        });
      });
    });
    return rows.sort((a, b) => a.stopMinutes - b.stopMinutes);
  }, [schedule, activeStop]);

  const nextStopServices = useMemo(() => {
    const upcoming = stopServices.filter((s) => s.stopMinutes >= nowMinutes);
    return (upcoming.length ? upcoming : stopServices).slice(0, 3);
  }, [stopServices, nowMinutes]);

  const goHome = () => { window.history.pushState({}, '', '/'); setView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goStops = () => { window.history.pushState({}, '', '/'); setView('stops'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goTimetable = () => { window.history.pushState({}, '', '/'); setView('timetable'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goDetails = (trip, overrideRouteId) => {
    if (overrideRouteId) setRouteId(overrideRouteId);
    setSelectedTrip(trip);
    setView('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadAdminReports = async () => {
    try {
      const r = await fetch('/api/admin/suggestions', { credentials: 'include' });
      if (r.ok) {
        const d = await r.json();
        setAdminReports(d.suggestions || []);
      }
    } catch { /* ignore */ }
  };

  const checkSession = async () => {
    setAdminLoading(true);
    try {
      const r = await fetch('/api/admin/session', { credentials: 'include' });
      if (!r.ok) throw new Error();
      const d = await r.json();
      setAdminOk(true);
      setAdminEmail(d.email);
      loadAdminReports();
    } catch { setAdminOk(false); } finally { setAdminLoading(false); }
  };

  const loginAdmin = async (e) => {
    e.preventDefault(); setAdminErr(''); setAdminOkMsg('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email: adminEmail, password: adminPw }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setAdminErr(d.error || 'Login failed'); return; }
    setAdminOk(true); setAdminPw('');
    loadAdminReports();
  };

  const logoutAdmin = async () => { await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' }); setAdminOk(false); };

  const saveScheduleObject = async (parsed) => {
    setAdminErr(''); setAdminOkMsg('');
    if (!parsed || !Array.isArray(parsed.routes)) { setAdminErr('Schedule must have a "routes" array.'); return; }
    const r = await fetch('/api/admin/schedule', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(parsed) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setAdminErr(d.error || 'Save failed'); return; }
    const formatted = JSON.stringify(d, null, 2);
    setSchedule(d);
    setSchedJson(formatted);
    setSavedSchedJson(formatted);
    try {
      localStorage.setItem('kambar_schedule_cache_v1', JSON.stringify({ data: d, syncedAt: new Date().toISOString() }));
    } catch { /* ignore */ }
    setAdminOkMsg('Published! All public pages updated.');
  };

  const updateReportStatus = async (id, status) => {
    const r = await fetch(`/api/admin/suggestions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    if (r.ok) {
      setAdminReports((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    }
  };

  const loadAdminVersions = async () => {
    try {
      const r = await fetch('/api/admin/versions', { credentials: 'include' });
      if (r.ok) {
        const d = await r.json();
        setAdminVersions(d.versions || []);
      }
    } catch { /* ignore */ }
  };

  const restoreVersion = async (versionId) => {
    if (!window.confirm('Restore this previous schedule snapshot? The current schedule will be saved to history.')) return;
    setAdminErr(''); setAdminOkMsg('');
    const r = await fetch(`/api/admin/versions/${versionId}/restore`, { method: 'POST', credentials: 'include' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setAdminErr(d.error || 'Unable to restore version'); return; }
    const formatted = JSON.stringify(d, null, 2);
    setSchedule(d);
    setSchedJson(formatted);
    setSavedSchedJson(formatted);
    setAdminOkMsg('Previous schedule version restored!');
    loadAdminVersions();
  };

  if (!schedule || !route) return <LoadingScreen text={t.loadingText} />;

  const hasUnsavedChanges = schedJson !== savedSchedJson;
  const hasFilters = Boolean(query.trim() || aroundTime);

  return (
    <div className="app-shell" lang={lang}>
      <Analytics />

      {/* ── TOP BAR ── */}
      <header className="topbar">
        <div className="topbar-inner page-width">
          <button type="button" className="brand-btn" onClick={goHome}>
            <span className="brand-icon"><Icon name="bus" size={20} /></span>
            <span className="brand-text">
              <span>{t.brand}</span>
              <span className="brand-sub">{t.brandSub}</span>
            </span>
          </button>

          <nav className="topbar-nav" aria-label="Main navigation">
            <button type="button" className={`nav-btn ${view === 'home' ? 'active' : ''}`} onClick={goHome}>{t.home}</button>
            <button type="button" className={`nav-btn ${view === 'stops' ? 'active' : ''}`} onClick={goStops}>{t.stopsTab}</button>
            <button type="button" className={`nav-btn ${view === 'timetable' ? 'active' : ''}`} onClick={goTimetable}>{t.timetable}</button>
          </nav>

          <button type="button" className="lang-btn" onClick={() => setLang(lang === 'en' ? 'ml' : 'en')}>
            {t.language}
          </button>
        </div>
      </header>

      {(!isOnline || dataSource === 'cached') && (
        <div className="offline-bar" role="status">
          <div className="page-width offline-bar-inner">
            <Icon name="wifiOff" size={15} />
            <span>{t.offlineBanner}</span>
            {syncedAt && <small>{t.lastSynced}: {new Date(syncedAt).toLocaleString()}</small>}
          </div>
        </div>
      )}

      {toastMsg && <div className="toast-banner" role="status">{toastMsg}</div>}

      <main className="main page-width">

        {/* ══ ADMIN ══ */}
        {view === 'admin' && (
          <section className="admin-section anim-fadein">
            <div className="page-heading">
              <span className="eyebrow">Protected area</span>
              <h1>Timetable Admin</h1>
              <p>Edit bus timings, moderate community reports, or restore a previous snapshot.</p>
            </div>
            {adminLoading ? (
              <div className="soft-notice">Checking admin session…</div>
            ) : adminOk ? (
              <>
                <div className="admin-toolbar">
                  <div><strong>Signed in</strong><span>{adminEmail}</span></div>
                  <div className="admin-toolbar-actions">
                    <button type="button" className={`route-pill ${adminTab === 'schedule' ? 'active' : ''}`} onClick={() => setAdminTab('schedule')}>Schedule</button>
                    <button type="button" className={`route-pill ${adminTab === 'reports' ? 'active' : ''}`} onClick={() => { setAdminTab('reports'); loadAdminReports(); }}>
                      Reports ({adminReports.filter((r) => r.status === 'pending').length})
                    </button>
                    <button type="button" className={`route-pill ${adminTab === 'history' ? 'active' : ''}`} onClick={() => { setAdminTab('history'); loadAdminVersions(); }}>
                      History
                    </button>
                    <button type="button" className="btn-outline" onClick={logoutAdmin}>Sign out</button>
                  </div>
                </div>
                {adminTab === 'schedule' ? (
                  <AdminScheduleManager
                    schedJson={schedJson}
                    setSchedJson={setSchedJson}
                    hasUnsavedChanges={hasUnsavedChanges}
                    onSaveObject={saveScheduleObject}
                    adminErr={adminErr}
                    adminOkMsg={adminOkMsg}
                  />
                ) : adminTab === 'history' ? (
                  <div className="admin-reports-list">
                    {adminErr && <span className="admin-err" role="alert">{adminErr}</span>}
                    {adminOkMsg && <span className="admin-ok" role="status">{adminOkMsg}</span>}
                    {adminVersions.length === 0 ? (
                      <div className="empty-state"><h3>No saved snapshots yet</h3><p>Saving a schedule creates a restore point here.</p></div>
                    ) : adminVersions.map((ver) => (
                      <article key={ver.versionId} className="admin-report-card">
                        <div className="admin-report-top">
                          <span className="trip-pill trip-pill-upcoming">{ver.version}</span>
                          <small>{new Date(ver.savedAt).toLocaleString()}</small>
                        </div>
                        <div className="admin-report-meta">
                          <span>Services: {ver.tripCount}</span>
                          <span>Updated: {ver.updatedAt || '—'}</span>
                          <span>By: {ver.savedBy}</span>
                        </div>
                        <div className="admin-report-actions">
                          <button type="button" className="btn-outline" onClick={() => restoreVersion(ver.versionId)}>{t.restore}</button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="admin-reports-list">
                    {adminReports.length === 0 ? (
                      <div className="empty-state"><h3>No community reports yet</h3><p>Passenger corrections will appear here.</p></div>
                    ) : adminReports.map((rep) => (
                      <article key={rep.id} className="admin-report-card">
                        <div className="admin-report-top">
                          <span className="trip-pill trip-pill-soon">{rep.type}</span>
                          <span className={`trip-pill ${rep.status === 'reviewed' ? 'trip-pill-upcoming' : 'trip-pill-passed'}`}>{rep.status}</span>
                          <small>{new Date(rep.createdAt).toLocaleString()}</small>
                        </div>
                        <p className="admin-report-msg">{rep.message}</p>
                        {(rep.tripName || rep.stop) && (
                          <div className="admin-report-meta">
                            {rep.tripName && <span>Bus: {rep.tripName} {rep.departure}</span>}
                            {rep.stop && <span>Stop: {rep.stop}</span>}
                          </div>
                        )}
                        <div className="admin-report-actions">
                          <button type="button" className="btn-outline" onClick={() => updateReportStatus(rep.id, 'reviewed')}>Mark reviewed</button>
                          <button type="button" className="btn-outline" onClick={() => updateReportStatus(rep.id, 'dismissed')}>Dismiss</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <form className="admin-login" onSubmit={loginAdmin}>
                <h2>Admin sign in</h2>
                <label>Email<input type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} required autoComplete="email" /></label>
                <label>Password<input type="password" value={adminPw} onChange={(e) => setAdminPw(e.target.value)} required autoComplete="current-password" /></label>
                {adminErr && <span className="admin-err" role="alert">{adminErr}</span>}
                <button className="btn-primary" type="submit">Sign in</button>
              </form>
            )}
          </section>
        )}

        {/* ══ DETAILS ══ */}
        {view === 'details' && selectedTrip && (
          <section className="details-section anim-fadein">
            <button type="button" className="back-btn" onClick={goHome}><Icon name="back" size={18} /> {t.home}</button>
            <div className="details-hero">
              <div className="details-hero-top">
                <span className="eyebrow-light">{t.details}</span>
                <div className="details-hero-actions">
                  <button type="button" className="hero-action-btn" onClick={() => handleShareTrip(selectedTrip, route)}>
                    <Icon name="share" size={14} />
                    <span>{sharedId === selectedTrip.id ? t.copied : t.share}</span>
                  </button>
                  <button
                    type="button"
                    className="hero-action-btn"
                    onClick={() => setReportTarget({
                      routeId: route.id,
                      tripName: selectedTrip.name,
                      departure: selectedTrip.departure,
                      label: `${selectedTrip.name} · ${formatTime(selectedTrip.departure)} (${route.from} → ${route.to})`,
                    })}
                  >
                    <Icon name="flag" size={14} />
                    <span>{t.reportIssue}</span>
                  </button>
                </div>
              </div>
              <h1>{selectedTrip.name}</h1>
              <p className="details-direction">{route.from} <Icon name="arrow" size={14} /> {route.to}</p>
              <div className="details-times">
                <div><small>{t.departure}</small><strong>{formatTime(selectedTrip.departure)}</strong></div>
                <div><small>{t.arrival}</small><strong>{selectedTrip.arrival ? formatTime(selectedTrip.arrival) : '—'}</strong></div>
                <div><small>{t.duration}</small><strong>{selectedTrip.duration || '—'}</strong></div>
              </div>
            </div>
            <div className="details-body">
              <div>
                <div className="section-toggle-row">
                  <h2>{t.route}</h2>
                  <div className="view-toggle" role="group" aria-label="View mode">
                    <button type="button" className={detailsMode === 'list' ? 'active' : ''} onClick={() => setDetailsMode('list')}><Icon name="list" size={14} /> {t.listView}</button>
                    <button type="button" className={detailsMode === 'map' ? 'active' : ''} onClick={() => setDetailsMode('map')}><Icon name="map" size={14} /> {t.mapView}</button>
                  </div>
                </div>
                {detailsMode === 'map' ? (
                  <RouteMap
                    route={route}
                    activeStop={selectedStop || route.from}
                    stopTimes={selectedTrip.stopTimes}
                    onSelectStop={(stop) => { setSelectedStop(stop); goStops(); }}
                    t={t}
                  />
                ) : (
                  <div className="stop-line">
                    {(selectedTrip.stops || [route.from, route.to]).map((stop, i, arr) => (
                      <div className="stop" key={stop + i}>
                        <span className={`stop-dot ${i === 0 || i === arr.length - 1 ? 'terminal' : ''}`} />
                        <button type="button" className="stop-link" onClick={() => { setSelectedStop(stop); goStops(); }}>{stop}</button>
                        {selectedTrip.stopTimes?.[stop] && <span className="stop-time-tag">{formatTime(selectedTrip.stopTimes[stop])}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <aside className="soft-notice-card">
                <strong>{t.scheduled}</strong>
                <p>Arrival times and intermediate stops are community-maintained and may vary.</p>
                <small>{t.verified}: {schedule.verifiedAt || schedule.updatedAt} · {t.updated}: {schedule.updatedAt}</small>
              </aside>
            </div>
          </section>
        )}

        {/* ══ STOP-WISE TIMETABLE ══ */}
        {view === 'stops' && (
          <section className="stops-section anim-fadein">
            <div className="page-heading page-heading-row">
              <div>
                <span className="eyebrow"><Icon name="pin" size={13} /> {t.stopsTab}</span>
                <h1>{t.stops}</h1>
                <p>{t.selectStop}</p>
              </div>
              <div className="view-toggle" role="group" aria-label="View mode">
                <button type="button" className={stopsMode === 'list' ? 'active' : ''} onClick={() => setStopsMode('list')}><Icon name="list" size={14} /> {t.listView}</button>
                <button type="button" className={stopsMode === 'map' ? 'active' : ''} onClick={() => setStopsMode('map')}><Icon name="map" size={14} /> {t.mapView}</button>
              </div>
            </div>

            {stopsMode === 'map' && (
              <div className="stops-map-wrap">
                <RoutePills schedule={schedule} routeId={routeId} setRouteId={setRouteId} />
                <RouteMap
                  route={route}
                  activeStop={activeStop}
                  onSelectStop={(stop) => setSelectedStop(stop)}
                  t={t}
                />
              </div>
            )}

            {favStops.length > 0 && (
              <div className="fav-stops-block">
                <span className="section-eyebrow"><Icon name="star" size={13} /> {t.favStops}</span>
                <div className="stop-chips">
                  {favStops.filter((s) => allStopsList.includes(s)).map((stop) => (
                    <button
                      key={stop}
                      type="button"
                      className={`route-pill ${activeStop === stop ? 'active' : ''}`}
                      onClick={() => setSelectedStop(stop)}
                    >
                      <Icon name="pin" size={13} />
                      <span>{stop}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="all-stops-block">
              <span className="section-eyebrow">{t.allStops}</span>
              <div className="stop-chips">
                {allStopsList.map((stop) => {
                  const isFav = favStops.includes(stop);
                  return (
                    <div key={stop} className={`stop-chip-wrap ${activeStop === stop ? 'active' : ''}`}>
                      <button type="button" className="stop-chip-main" onClick={() => setSelectedStop(stop)}>
                        <span>{stop}</span>
                      </button>
                      <button
                        type="button"
                        className={`stop-star-btn ${isFav ? 'starred' : ''}`}
                        onClick={() => toggleFavStop(stop)}
                        aria-label={`Favourite ${stop}`}
                        aria-pressed={isFav}
                      >
                        <Icon name="star" size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {activeStop && (
              <>
                <div className="stop-next-panel">
                  <div className="list-header">
                    <h2>{t.nextFromStop}: {activeStop}</h2>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setReportTarget({ stop: activeStop, label: `Stop: ${activeStop}` })}
                    >
                      <Icon name="flag" size={14} /> {t.reportIssue}
                    </button>
                  </div>
                  <div className="stop-next-grid">
                    {nextStopServices.map((svc) => {
                      const mins = svc.stopMinutes - nowMinutes;
                      return (
                        <div
                          key={`next-${svc.route.id}-${svc.id}`}
                          className="stop-next-card"
                          onClick={() => goDetails(svc, svc.route.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => e.key === 'Enter' && goDetails(svc, svc.route.id)}
                        >
                          <div className="stop-next-top">
                            <span className="stop-dir-badge">{svc.route.from} <Icon name="arrow" size={11} /> {svc.route.to}</span>
                            {mins >= 0 && <CountdownBadge mins={mins} t={t} variant="card" />}
                          </div>
                          <strong>{svc.stopTime || svc.isOrigin ? formatTime(svc.displayTime) : `${formatTime(svc.displayTime)} (dep)`}</strong>
                          <span>{svc.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="list-header">
                  <h2>{t.allFromStop}</h2>
                  <span>{stopServices.length} {t.servicesCount}</span>
                </div>
                <div className="trip-grid">
                  {stopServices.map((svc) => (
                    <TripCard
                      key={`${svc.route.id}-${svc.id}`}
                      trip={svc}
                      route={svc.route}
                      nowMinutes={nowMinutes}
                      t={t}
                      onDetails={(tr) => goDetails(tr, svc.route.id)}
                      onShare={handleShareTrip}
                      sharedId={sharedId}
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {/* ══ FULL TIMETABLE ══ */}
        {view === 'timetable' && (
          <section className="timetable-section anim-fadein">
            <div className="page-heading">
              <span className="eyebrow">{t.timetableNotice}</span>
              <h1>{t.brandSub}</h1>
              <p>{t.scheduled}</p>
            </div>
            <div className="filter-section">
              <RoutePills schedule={schedule} routeId={routeId} setRouteId={setRouteId} />
              <div className="filter-row">
                <SearchBar value={query} onChange={setQuery} placeholder={t.search} />
                <label className="time-filter-label">
                  <Icon name="clock" size={15} />
                  <input type="time" value={aroundTime} onChange={(e) => setAroundTime(e.target.value)} aria-label="Filter by departure time" />
                </label>
                {hasFilters && (
                  <button type="button" className="filter-reset-btn" onClick={() => { setQuery(''); setAroundTime(''); }}>
                    {t.resetFilters}
                  </button>
                )}
              </div>
            </div>
            <div className="list-header">
              <h2>{route.from} <Icon name="arrow" size={16} /> {route.to}</h2>
              <span>{trips.length} {t.servicesCount} · {t.updated} {schedule.updatedAt}</span>
            </div>
            {trips.length ? (
              <div className="trip-grid">
                {trips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    route={route}
                    nowMinutes={nowMinutes}
                    t={t}
                    onDetails={goDetails}
                    onShare={handleShareTrip}
                    sharedId={sharedId}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Icon name="bus" size={34} />
                <h3>{t.noMore}</h3>
                <p>{t.noMoreText}</p>
                {hasFilters && (
                  <button type="button" className="btn-outline" onClick={() => { setQuery(''); setAroundTime(''); }}>
                    {t.resetFilters}
                  </button>
                )}
              </div>
            )}
          </section>
        )}

        {/* ══ HOME ══ */}
        {view === 'home' && (
          <>
            {/* Compact Editorial Hero + Isolated Live Clock */}
            <section className="home-hero anim-fadein">
              <div className="hero-left">
                <span className="hero-route-tag">
                  <span className="amber-dot" />
                  <span>{t.heroRoute}</span>
                  <span>·</span>
                  <span>{t.scheduled}</span>
                </span>
                <h1>{t.tagline}</h1>
                <p className="hero-subtitle">{t.heroDesc}</p>
              </div>
              <div className="hero-right">
                <LiveClock t={t} />
              </div>
            </section>

            {/* ── DUAL-DIRECTION NEXT BUS CARDS ── */}
            <section className="both-routes-section anim-fadein-d1">
              <div className="section-eyebrow">
                <Icon name="spark" size={14} />
                <span>{t.bothRoutes}</span>
              </div>
              <div className="next-cards-grid">
                {schedule.routes.map((r) => (
                  <NextBusCard
                    key={r.id}
                    route={r}
                    nowMinutes={nowMinutes}
                    t={t}
                    isDefault={favRouteId === r.id}
                    onSetDefault={() => handleSetDefaultRoute(r.id)}
                    onSelectTrip={goDetails}
                    onSeeAll={() => { setRouteId(r.id); goTimetable(); }}
                  />
                ))}
              </div>
            </section>

            {/* ── FILTER + SEARCH ── */}
            <section className="filter-section anim-fadein-d2">
              <RoutePills schedule={schedule} routeId={routeId} setRouteId={setRouteId} />
              <div className="filter-row">
                <SearchBar value={query} onChange={setQuery} placeholder={t.search} />
                <label className="time-filter-label">
                  <Icon name="clock" size={15} />
                  <input type="time" value={aroundTime} onChange={(e) => setAroundTime(e.target.value)} aria-label="Filter by departure time" />
                </label>
                {hasFilters && (
                  <button type="button" className="filter-reset-btn" onClick={() => { setQuery(''); setAroundTime(''); }}>
                    {t.resetFilters}
                  </button>
                )}
              </div>
            </section>

            {/* ── TRIP LIST ── */}
            <section className="results-section anim-fadein-d3">
              <div className="list-header">
                <h2>{route.from} <Icon name="arrow" size={16} /> {route.to}</h2>
                <span>{trips.length} {t.servicesCount}</span>
              </div>
              {trips.length ? (
                <div className="trip-grid">
                  {trips.map((trip) => (
                    <TripCard
                      key={trip.id}
                      trip={trip}
                      route={route}
                      nowMinutes={nowMinutes}
                      t={t}
                      onDetails={goDetails}
                      onShare={handleShareTrip}
                      sharedId={sharedId}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Icon name="bus" size={34} />
                  <h3>{t.noMore}</h3>
                  <p>{t.noMoreText}</p>
                  {hasFilters && (
                    <button type="button" className="btn-outline" onClick={() => { setQuery(''); setAroundTime(''); }}>
                      {t.resetFilters}
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Info banner + Community Report */}
            <div className="info-banner anim-fadein-d3">
              <div className="info-banner-icon"><Icon name="info" size={18} /></div>
              <div className="info-banner-copy">
                <strong>{t.scheduled}</strong>
                <p>{t.notice}</p>
              </div>
              <div className="info-banner-right">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setReportTarget({ routeId: route.id, label: `${route.from} → ${route.to}` })}
                >
                  <Icon name="flag" size={14} />
                  <span>{t.reportIssue}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      {/* ── MOBILE BOTTOM NAVIGATION ── */}
      {view !== 'admin' && (
        <nav className="bottom-nav" aria-label="Mobile navigation">
          <button type="button" className={`bottom-nav-btn ${view === 'home' ? 'active' : ''}`} onClick={goHome}>
            <Icon name="home" size={19} />
            <span>{t.home}</span>
          </button>
          <button type="button" className={`bottom-nav-btn ${view === 'stops' ? 'active' : ''}`} onClick={goStops}>
            <Icon name="pin" size={19} />
            <span>{t.stopsTab}</span>
          </button>
          <button type="button" className={`bottom-nav-btn ${view === 'timetable' ? 'active' : ''}`} onClick={goTimetable}>
            <Icon name="clock" size={19} />
            <span>{t.timetable}</span>
          </button>
        </nav>
      )}

      {reportTarget && (
        <ReportModal
          target={reportTarget}
          t={t}
          onClose={() => setReportTarget(null)}
          onSubmitted={(msg) => { setReportTarget(null); showToast(msg); }}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
