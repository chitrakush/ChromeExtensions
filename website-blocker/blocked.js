import { getCounts, getHours, isWorkTime, formatTime } from "./common.js";
const $ = (id) => document.getElementById(id);
const q = new URLSearchParams(location.search);
const site = q.get("site") ?? "";
const url = q.get("url") ?? "";

async function render() {
  const n = (await getCounts())[site] ?? 0;
  $("site").textContent = site;
  $("count").textContent = n;
  $("label").textContent = `${n === 1 ? "time" : "times"} you tried to open this site during work time today`;
  const hours = await getHours();
  const over = !isWorkTime(hours);
  $("hours").textContent = `Back at ${formatTime(hours.end)}`;
  $("hours").hidden = over;
  $("go").hidden = !(over && /^https?:\/\//i.test(url));
  if (!$("go").hidden) $("go").href = url;
}
render();
chrome.storage.onChanged.addListener(render);
setInterval(render, 15000);
