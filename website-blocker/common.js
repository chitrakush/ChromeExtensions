// Work hours, in this computer's local time.
export const START_HOUR = 10;
export const END_HOUR = 18;

export function isWorkTime(d = new Date()) {
  const day = d.getDay(); // 0 = Sunday, 6 = Saturday
  return day >= 1 && day <= 5 && d.getHours() >= START_HOUR && d.getHours() < END_HOUR;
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
