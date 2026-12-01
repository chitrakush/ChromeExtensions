import { getSites, getCounts, getHours, validHours, formatTime, normalizeSite, matchSite } from "./common.js";
const $ = (id) => document.getElementById(id);
const save = async (sites) => { await chrome.storage.local.set({ sites }); await render(); };

async function add(text) {
  const site = normalizeSite(text);
  $("error").textContent = site ? "" : "Enter a website such as example.com";
  if (!site) return false;
  const sites = await getSites();
  if (!sites.includes(site)) await save([...sites, site].sort());
  return true;
}

async function render() {
  const [sites, counts] = [await getSites(), await getCounts()];
  $("list").replaceChildren(...sites.map((site) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = site;
    const n = document.createElement("small");
    n.textContent = `${counts[site] ?? 0} today`;
    const del = document.createElement("button");
    del.textContent = "Remove";
    del.setAttribute("aria-label", `Remove ${site}`);
    del.onclick = async () => save((await getSites()).filter((s) => s !== site));
    li.append(name, n, del);
    return li;
  }));

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url ?? "";
  const site = /^https?:/.test(url) ? normalizeSite(url) : null;
  $("current").hidden = !site || !!matchSite(url, sites);
  $("current").textContent = `Block ${site}`;
  $("current").onclick = () => add(site);
}

$("form").onsubmit = async (e) => {
  e.preventDefault();
  if (await add($("input").value)) $("input").value = "";
};

$("time").onsubmit = async (e) => {
  e.preventDefault();
  const hours = { start: $("start").value, end: $("end").value };
  if (!validHours(hours)) {
    $("timeStatus").textContent = "End time must be later than start time";
    return;
  }
  await chrome.storage.local.set({ hours });
  $("timeStatus").textContent = `Saved: ${formatTime(hours.start)} to ${formatTime(hours.end)}`;
};
$("time").oninput = () => { $("timeStatus").textContent = ""; };

const saved = await getHours();
$("start").value = saved.start;
$("end").value = saved.end;
render();
