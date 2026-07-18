// In dev: uses Vite proxy; in prod: full Render URL from env var
const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const API_BASE = `${API_BASE_URL}/api/articles`;

async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function fetchArticles(date, page = 1, limit = 20) {
  const dateStr = date.toISOString().split('T')[0];
  const data = await getJSON(
    `${API_BASE}?date=${dateStr}&page=${page}&limit=${limit}`
  );
  return data; // { data, total, page, limit }
}

export async function fetchLatestDate() {
  const data = await getJSON(`${API_BASE}/latest-date`);
  return data.date ? new Date(data.date) : null;
}

export async function fetchAvailableDates() {
  const data = await getJSON(`${API_BASE}/available-dates`);
  return data.dates.map((d) => new Date(d));
}
