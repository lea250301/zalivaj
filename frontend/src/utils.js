export const STATUS_LABELS = {
  OPEN: 'Odprta',
  ACTIVE: 'Aktivna',
  COMPLETED: 'Zaključena',
  CANCELLED: 'Preklicana',
};

// "2026-11-01" → "1. 11. 2026"
export function formatDate(str) {
  if (!str) return '';
  const [y, m, d] = str.split('-').map(Number);
  return `${d}. ${m}. ${y}`;
}

export function formatRange(start, end) {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

// Današnji datum kot "YYYY-MM-DD" v lokalnem času brskalnika.
export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Slovenska dvojina in množina: 1 varstvo, 2 varstvi, 3–4 varstva, 5+ varstev
export function plural(n, one, two, few, many) {
  const m = n % 100;
  if (m === 1) return one;
  if (m === 2) return two;
  if (m === 3 || m === 4) return few;
  return many;
}

// Pogostost zalivanja: 1 → "na 1 dan", 3 → "na 3 dni"
export function wateringLabel(days) {
  return `na ${days} ${plural(days, 'dan', 'dni', 'dni', 'dni')}`;
}

// Čas opravljenega zalivanja v časovnem pasu aplikacije: "2026-12-03T07:05:00.000Z" → "3. 12. 2026 ob 08:05"
export function formatDateTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  const timeZone = 'Europe/Ljubljana';
  const day = new Intl.DateTimeFormat('en-CA', { timeZone }).format(date);
  const time = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).format(date);
  return `${formatDate(day)} ob ${time}`;
}

// Povzetek napredka varstva (US-10): "7 / 9 opravljenih · 1 zamujeno · 1 prihajajoče"
export function progressLabel({ total, done, overdue, upcoming }) {
  return [
    `${done} / ${total} opravljenih`,
    `${overdue} ${plural(overdue, 'zamujeno', 'zamujeni', 'zamujena', 'zamujenih')}`,
    `${upcoming} ${plural(upcoming, 'prihajajoče', 'prihajajoči', 'prihajajoča', 'prihajajočih')}`,
  ].join(' · ');
}

export function trustLabel(trust) {
  if (!trust || (trust.averageRating == null && trust.completedSittings === 0)) return 'Nov varuh – še brez ocen';
  const n = trust.completedSittings;
  const sittings = `${n} ${plural(n, 'opravljeno varstvo', 'opravljeni varstvi', 'opravljena varstva', 'opravljenih varstev')}`;
  if (trust.averageRating == null) return `še brez ocen · ${sittings}`;
  return `★ ${trust.averageRating.toFixed(1).replace('.', ',')} · ${sittings}`;
}

// Ali je v filtrih odprtih prošenj izpolnjeno vsaj eno polje (US-04).
export function hasActiveFilters(filters) {
  return Object.values(filters).some((v) => typeof v === 'string' && v.trim() !== '');
}
