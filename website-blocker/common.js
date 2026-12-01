// Block time used until one is saved in the popup (24-hour, local time).
export const DEFAULT_HOURS = { start: "10:00", end: "18:00" };

export async function getHours() {
  return (await chrome.storage.local.get({ hours: DEFAULT_HOURS })).hours;
}

// "HH:MM" strings compare correctly as text. The end must be later that day.
export function validHours({ start, end }) {
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  return time.test(start) && time.test(end) && start < end;
}

export function isWorkTime({ start, end }, d = new Date()) {
  const day = d.getDay(); // 0 = Sunday, 6 = Saturday
  const now = [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
  return day >= 1 && day <= 5 && now >= start && now < end;
}

// "18:30" -> "6:30 PM"
export function formatTime(time) {
  const [h, m] = time.split(":");
  return `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
}

export function dayKey(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}

// "https://www.YouTube.com/feed" -> "youtube.com"; null if not a web address.
export function normalizeSite(input) {
  let s = input.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/\.$/, "").replace(/^www\./, "");
  return host.includes(".") ? host : null;
}

// The listed site a URL belongs to (including subdomains), or null.
export function matchSite(url, sites) {
  let u;
  try { u = new URL(url); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/\.$/, "");
  return sites.find((s) => host === s || host.endsWith("." + s)) ?? null;
}

export async function getSites() {
  return (await chrome.storage.local.get({ sites: [] })).sites;
}

export async function getCounts() {
  const { stats } = await chrome.storage.local.get({ stats: null });
  return stats?.day === dayKey() ? stats.counts : {};
}
