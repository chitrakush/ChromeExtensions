import { isWorkTime, getHours, dayKey, matchSite, getSites, getCounts } from "./common.js";

let queue = Promise.resolve(); // serialize writes so no visit is lost
const recent = new Map(); // tabId -> { site, time }

function addVisit(site) {
  queue = queue.then(async () => {
    const counts = await getCounts();
    counts[site] = (counts[site] ?? 0) + 1;
    await chrome.storage.local.set({ stats: { day: dayKey(), counts } });
  }).catch(console.error);
  return queue;
}

async function block(tabId, site, url) {
  const q = new URLSearchParams({ site, url });
  try {
    await chrome.tabs.update(tabId, { url: chrome.runtime.getURL("blocked.html") + "?" + q });
  } catch { /* tab was closed */ }
}

async function onNavigate(d) {
  if (d.frameId !== 0 || d.documentLifecycle === "prerender") return;
  const site = matchSite(d.url, await getSites());
  if (!site || !isWorkTime(await getHours())) return;

  // One attempt can fire both events; count it once.
  const last = recent.get(d.tabId);
  const duplicate = last?.site === site && d.timeStamp - last.time < 1500;
  recent.set(d.tabId, { site, time: d.timeStamp });
  await Promise.all([block(d.tabId, site, d.url), duplicate ? null : addVisit(site)]);
}

chrome.webNavigation.onBeforeNavigate.addListener(onNavigate);
// Also catches server redirects, back/forward cache and prerendered pages.
chrome.webNavigation.onCommitted.addListener(onNavigate);
chrome.tabs.onRemoved.addListener((id) => recent.delete(id));

// Tabs that were already open when block time began, or when settings changed.
async function sweep() {
  if (!isWorkTime(await getHours())) return;
  const sites = await getSites();
  for (const tab of await chrome.tabs.query({})) {
    const site = matchSite(tab.url ?? "", sites);
    if (site) await block(tab.id, site, tab.url);
  }
}

async function ensureAlarm() {
  if (!(await chrome.alarms.get("sweep"))) {
    await chrome.alarms.create("sweep", { periodInMinutes: 1 });
  }
}
ensureAlarm();
chrome.alarms.onAlarm.addListener(sweep);
chrome.runtime.onStartup.addListener(sweep);
chrome.storage.onChanged.addListener((c) => { if (c.sites || c.hours) sweep(); });

// Built-in sites, merged into the list once; removing one later sticks.
const BUILT_IN = ["youtube.com", "instagram.com"];
chrome.runtime.onInstalled.addListener(async () => {
  const { seeded, sites } = await chrome.storage.local.get({ seeded: [], sites: [] });
  const fresh = BUILT_IN.filter((s) => !seeded.includes(s));
  if (!fresh.length) return;
  await chrome.storage.local.set({
    seeded: [...seeded, ...fresh],
    sites: [...new Set([...sites, ...fresh])].sort(),
  });
});
