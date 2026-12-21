"use strict";
/* نورلي — مواقيت الصلاة (حساب فلكي محلي بطريقة الهيئة المصرية العامة للمساحة)، الأذان، الأذكار، السبحة */

Object.assign(ICON, {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  beads: '<circle cx="6" cy="6" r="2.2"/><circle cx="12" cy="4.5" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="20" cy="12" r="2.2"/><circle cx="17" cy="18" r="2.2"/><circle cx="10" cy="19.5" r="2.2"/><circle cx="4.5" cy="14" r="2.2"/>',
  sun2: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  mosque: '<path d="M4 20v-6.5a8 8 0 0 1 16 0V20"/><path d="M2 20h20"/><path d="M12 6.2V4"/><path d="M9.5 20v-2.6a2.5 2.5 0 0 1 5 0V20"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>',
  vib: '<rect x="8.5" y="3.5" width="7" height="17" rx="2"/><path d="M4.5 9v6M19.5 9v6"/>',
  snd: '<path d="M4 10v4h3l4 3V7L7 10z"/><path d="M16 9a4.2 4.2 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>',
  undo: '<path d="M4.5 9.5h9a4.5 4.5 0 0 1 0 9H8"/><path d="M8 5.5l-3.5 4 3.5 4"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-6M22 20H2"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/>'
});

/* ===== 1) محرك حساب المواقيت (فلكي، بدون إنترنت) ===== */
const DEG = Math.PI / 180;
const dsin = d => Math.sin(d * DEG), dcos = d => Math.cos(d * DEG), dtan = d => Math.tan(d * DEG);
const darcsin = x => Math.asin(x) / DEG, darccos = x => Math.acos(x) / DEG;
const darctan2 = (y, x) => Math.atan2(y, x) / DEG, darccot = x => Math.atan(1 / x) / DEG;
const fixAngle = a => ((a % 360) + 360) % 360, fixHour = a => ((a % 24) + 24) % 24;

function julianDay(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}
function sunPos(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  let RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15; RA = fixHour(RA);
  return [darcsin(dsin(e) * dsin(L)), q / 15 - RA];
}
function solarNoon(jd, t) { return fixHour(12 - sunPos(jd + t)[1]); }
function angleHour(angle, jd, t, ccw, lat) {
  const decl = sunPos(jd + t)[0], noon = solarNoon(jd, t);
  let x = (-dsin(angle) - dsin(decl) * dsin(lat)) / (dcos(decl) * dcos(lat));
  x = Math.max(-1, Math.min(1, x));
  const T = darccos(x) / 15;
  return noon + (ccw ? -T : T);
}
function asrHour(factor, jd, t, lat) {
  const decl = sunPos(jd + t)[0];
  return angleHour(-darccot(factor + dtan(Math.abs(lat - decl))), jd, t, false, lat);
}
/* طريقة الهيئة المصرية العامة للمساحة: الفجر ١٩٫٥° — العشاء ١٧٫٥° — العصر ظل ١ */
function rawTimes(y, m, d, lat, lon, tzH) {
  const jd = julianDay(y, m, d) - lon / (15 * 24);
  const t = {
    Fajr: angleHour(19.5, jd, 5 / 24, true, lat),
    Sunrise: angleHour(0.833, jd, 6 / 24, true, lat),
    Dhuhr: solarNoon(jd, 12 / 24),
    Asr: asrHour(1, jd, 13 / 24, lat),
    Maghrib: angleHour(0.833, jd, 18 / 24, false, lat),
    Isha: angleHour(17.5, jd, 18 / 24, false, lat)
  };
  const out = {};
  for (const k in t) out[k] = fixHour(t[k] + tzH - lon / 15);
  return out;
}
const two = n => String(n).padStart(2, "0");
const N = n => String(n);
const hm = h => { const m = Math.round(h * 60); return two(Math.floor(m / 60) % 24) + ":" + two(m % 60); };

function tzOffsetHours(date, tz) {
  try {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const p = Object.fromEntries(f.formatToParts(date).map(x => [x.type, x.value]));
    return (Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second) - date.getTime()) / 3600000;
  } catch { return -new Date().getTimezoneOffset() / 60; }
}
function nowInTz(tz) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const p = Object.fromEntries(f.formatToParts(new Date()).map(x => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, s: ((+p.hour) % 24) * 3600 + +p.minute * 60 + +p.second };
}
function timesForDate(y, m, d, lat, lon, tz) {
  const tzH = tzOffsetHours(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)), tz);
  const r = rawTimes(y, m, d, lat, lon, tzH);
  const out = {}; for (const k in r) out[k] = hm(r[k]);
  out.tzH = tzH;
  return out;
}

/* المدن: مصر أولاً ثم مدن عربية وعالمية */
const CITIES = [
  ["طنطا", 30.7885, 31.0019, "Africa/Cairo"], ["القاهرة", 30.0444, 31.2357, "Africa/Cairo"], ["الجيزة", 30.0131, 31.2089, "Africa/Cairo"],
  ["الإسكندرية", 31.2001, 29.9187, "Africa/Cairo"], ["بورسعيد", 31.2653, 32.3019, "Africa/Cairo"], ["السويس", 29.9668, 32.5498, "Africa/Cairo"],
  ["المنصورة", 31.0409, 31.3785, "Africa/Cairo"], ["المحلة الكبرى", 30.9706, 31.1667, "Africa/Cairo"], ["كفر الشيخ", 31.1107, 30.9388, "Africa/Cairo"],
  ["دمياط", 31.4165, 31.8133, "Africa/Cairo"], ["الزقازيق", 30.5877, 31.5020, "Africa/Cairo"], ["بنها", 30.4660, 31.1848, "Africa/Cairo"],
  ["شبين الكوم", 30.5570, 31.0100, "Africa/Cairo"], ["دمنهور", 31.0341, 30.4682, "Africa/Cairo"], ["طنطا · سيدي عبد الله", 30.8000, 30.9900, "Africa/Cairo"],
  ["الإسماعيلية", 30.6043, 32.2715, "Africa/Cairo"], ["بني سويف", 29.0661, 31.0994, "Africa/Cairo"], ["الفيوم", 29.3084, 30.8428, "Africa/Cairo"],
  ["المنيا", 28.1099, 30.7503, "Africa/Cairo"], ["أسيوط", 27.1809, 31.1837, "Africa/Cairo"], ["سوهاج", 26.5591, 31.6957, "Africa/Cairo"],
  ["قنا", 26.1551, 32.7160, "Africa/Cairo"], ["الأقصر", 25.6872, 32.6396, "Africa/Cairo"], ["أسوان", 24.0889, 32.8998, "Africa/Cairo"],
  ["البحر الأحمر · الغردقة", 27.2579, 33.8116, "Africa/Cairo"], ["شرم الشيخ", 27.9158, 34.3300, "Africa/Cairo"], ["مرسى مطروح", 31.3543, 27.2373, "Africa/Cairo"],
  ["العريش", 31.1316, 33.7984, "Africa/Cairo"], ["مكة المكرمة", 21.4225, 39.8262, "Asia/Riyadh"], ["المدينة المنورة", 24.5247, 39.5692, "Asia/Riyadh"],
  ["الرياض", 24.7136, 46.6753, "Asia/Riyadh"], ["جدة", 21.4858, 39.1925, "Asia/Riyadh"], ["دبي", 25.2048, 55.2708, "Asia/Dubai"],
  ["الدوحة", 25.2854, 51.5310, "Asia/Qatar"], ["الكويت", 29.3759, 47.9774, "Asia/Kuwait"], ["المنامة", 26.2285, 50.5860, "Asia/Bahrain"],
  ["مسقط", 23.5880, 58.3829, "Asia/Muscat"], ["عمّان", 31.9454, 35.9284, "Asia/Amman"], ["القدس", 31.7683, 35.2137, "Asia/Jerusalem"],
  ["غزة", 31.5017, 34.4668, "Asia/Gaza"], ["بيروت", 33.8938, 35.5018, "Asia/Beirut"], ["دمشق", 33.5138, 36.2765, "Asia/Damascus"],
  ["بغداد", 33.3152, 44.3661, "Asia/Baghdad"], ["الخرطوم", 15.5007, 32.5599, "Africa/Khartoum"], ["طرابلس", 32.8872, 13.1913, "Africa/Tripoli"],
  ["تونس", 36.8065, 10.1815, "Africa/Tunis"], ["الجزائر", 36.7538, 3.0588, "Africa/Algiers"], ["الرباط", 34.0209, -6.8416, "Africa/Casablanca"],
  ["إستانبول", 41.0082, 28.9784, "Europe/Istanbul"], ["لندن", 51.5074, -0.1278, "Europe/London"], ["برلين", 52.5200, 13.4050, "Europe/Berlin"],
  ["نيويورك", 40.7128, -74.0060, "America/New_York"], ["تورونتو", 43.6532, -79.3832, "America/Toronto"]
];
function nearestCity(lat, lon) {
  let best = null, bd = 1e9;
  for (const [n, la, lo, tz] of CITIES) {
    const dy = (la - lat) * 111, dx = (lo - lon) * 111 * Math.cos(lat * DEG);
    const d = dy * dy + dx * dx;
    if (d < bd) { bd = d; best = { n, lat: la, lon: lo, tz }; }
  }
  return bd < 60 * 60 ? best : null;
}
const pcfg = () => Object.assign({ city: "طنطا", lat: 30.7885, lon: 31.0019, tz: "Africa/Cairo", adhan: true, notify: true, muezzin: "fakhri", vol: 0.9 }, store.get("pcfg", {}));
const savePcfg = o => { store.set("pcfg", Object.assign(pcfg(), o)); };
const PNAMES = [["Fajr", "الفجر"], ["Sunrise", "الشروق"], ["Dhuhr", "الظهر"], ["Asr", "العصر"], ["Maghrib", "المغرب"], ["Isha", "العشاء"]];
const FIVE = [["Fajr", "الفجر"], ["Dhuhr", "الظهر"], ["Asr", "العصر"], ["Maghrib", "المغرب"], ["Isha", "العشاء"]];
const to12 = t => { let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "م" : "ص"; h = h % 12 || 12; return h + ":" + two(m) + " " + ap; };
const hms = s => { s = Math.max(0, Math.floor(s)); return AR(two(Math.floor(s / 3600)) + ":" + two(Math.floor(s % 3600 / 60)) + ":" + two(s % 60)); };
const hmsN = s => { s = Math.max(0, Math.floor(s)); return two(Math.floor(s / 3600)) + ":" + two(Math.floor(s % 3600 / 60)) + ":" + two(s % 60); };

function dayTimes(y, m, d) { const c = pcfg(); return timesForDate(y, m, d, c.lat, c.lon, c.tz); }
function nextPrayer() {
  const c = pcfg(), now = nowInTz(c.tz), today = dayTimes(now.y, now.m, now.d);
  for (const [k, n] of PNAMES) {
    const [h, mi] = today[k].split(":").map(Number), s = h * 3600 + mi * 60;
    if (s > now.s) return { k, n, secs: s - now.s, today, now, city: c.city };
  }
  const nd = new Date(Date.UTC(now.y, now.m - 1, now.d)); nd.setUTCDate(nd.getUTCDate() + 1);
  const tm = dayTimes(nd.getUTCFullYear(), nd.getUTCMonth() + 1, nd.getUTCDate());
  const [h, mi] = tm.Fajr.split(":").map(Number);
  return { k: "Fajr", n: "الفجر", secs: 86400 - now.s + h * 3600 + mi * 60, today, now, city: c.city, tomorrow: true };
}
/* ===== 2) الأذان: المؤذنون، المشغل، شاشة الأذان ===== */
const MUEZZINS = [
  { id: "fakhri", n: "صباح فخري", d: "أذان شامي · ملكية عامة", f: "audio/adhan-1.mp3" },
  { id: "emran", n: "محمد عمران", d: "مؤذن مصري · أذان الفجر", f: "audio/adhan-3.mp3" },
  { id: "maati", n: "يوسف معاطي", d: "مؤذن مصري", f: "audio/adhan-6.mp3" },
  { id: "haram", n: "أذان الحرم المكي", d: "أذان المغرب · مكة المكرمة", f: "audio/adhan-5.mp3" },
  { id: "surayhi", n: "الشيخ سريحي", d: "أذان العصر · المسجد النبوي", f: "audio/adhan-4.mp3" },
  { id: "bahtimy", n: "البهتيمي", d: "أذان مصري", f: "audio/adhan-7.mp3" },
  { id: "aaqib", n: "عاقب عزيز", d: "أذان عذب · CC0", f: "audio/adhan-2.mp3" },
  { id: "hadi", n: "أذان هادئ", d: "تسجيل استوديو", f: "audio/adhan.mp3" }
];
const muezzinOf = id => MUEZZINS.find(m => m.id === id) || MUEZZINS[0];

let adhAudio = null, adhPlaying = null, adhTimer = null, lastFired = "";

function adhScreenHTML() {
  return `<div class="adhn-bg"></div>
    <div class="adhn-in">
      <div class="adhn-art">
        <svg viewBox="0 0 260 160" class="adhn-mosque" aria-hidden="true">
          <circle cx="130" cy="22" r="11" class="adhn-glow"/>
          <circle cx="130" cy="22" r="3.6" class="adhn-dot"/>
          <g class="adhn-min"><path d="M52 142V76"/><path d="M66 142V76"/><path d="M52 76a7 7 0 0 1 14 0"/><path d="M49 98h20"/></g>
          <g class="adhn-min"><path d="M194 142V76"/><path d="M208 142V76"/><path d="M194 76a7 7 0 0 1 14 0"/><path d="M191 98h20"/></g>
          <path d="M78 142v-30c0-29 23-52 52-52s52 23 52 52v30" class="adhn-dome"/>
          <path d="M130 60v-9" class="adhn-line"/>
          <circle cx="130" cy="48" r="3.2" class="adhn-dot"/>
          <path d="M16 142h228" class="adhn-ground"/>
        </svg>
        <div class="adhn-rays" aria-hidden="true"></div>
      </div>
      <div class="adhn-k">حان الآن وقت صلاة</div>
      <h2 id="adh-name">المغرب</h2>
      <div class="adhn-time" id="adh-time"></div>
      <div class="adhn-mz" id="adh-mz"></div>
      <button class="adhn-stop" id="adh-stop">${svg("stop")}<span>إيقاف الأذان</span></button>
      <div class="adhn-vol"><span>${svg("snd")}</span><input type="range" id="adh-vol" min="0" max="100" value="90" aria-label="مستوى الصوت"></div>
      <button class="adhn-x" id="adh-x">إغلاق الشاشة</button>
    </div>`;
}
function adhEl() { return document.getElementById("adh"); }
function openAdhScreen(prayerName, time, mz) {
  let el = adhEl();
  if (!el) { el = document.createElement("div"); el.id = "adh"; el.className = "adhn"; document.body.appendChild(el); }
  el.innerHTML = adhScreenHTML();
  el.hidden = false;
  document.getElementById("adh-name").textContent = prayerName;
  document.getElementById("adh-time").textContent = time || "";
  document.getElementById("adh-mz").textContent = mz || "";
  document.getElementById("adh-stop").onclick = stopAdhan;
  document.getElementById("adh-x").onclick = stopAdhan;
  const v = document.getElementById("adh-vol");
  v.value = Math.round(pcfg().vol * 100);
  v.oninput = () => { savePcfg({ vol: v.value / 100 }); if (adhAudio) adhAudio.volume = v.value / 100; };
  requestAnimationFrame(() => el.classList.add("on"));
}
function closeAdhScreen() {
  const el = adhEl(); if (!el) return;
  el.classList.remove("on");
  setTimeout(() => { if (el && !el.classList.contains("on")) { el.hidden = true; el.innerHTML = ""; } }, 320);
}
function stopAdhan() {
  try { if (adhAudio) { adhAudio.pause(); adhAudio.currentTime = 0; } } catch (e) {}
  adhPlaying = null;
  closeAdhScreen();
  if (navigator.vibrate) navigator.vibrate(0);
}
function playAdhan(mzId, prayerName, time) {
  if (window.__noWebAdhan) { try { if (window.AndroidNative) AndroidNative.testAdhan(prayerName || ""); } catch (e) {} return; }
  const mz = muezzinOf(mzId || pcfg().muezzin);
  stopAdhan();
  try {
    adhAudio = new Audio(mz.f);
    adhAudio.preload = "auto";
    adhAudio.volume = Math.max(0, Math.min(1, pcfg().vol));
    adhAudio.onended = () => { adhPlaying = null; closeAdhScreen(); };
    const p = adhAudio.play();
    if (p && p.catch) p.catch(() => { toast("اضغط تشغيل الأذان لبدء الصوت"); });
    adhPlaying = mz.id;
    openAdhScreen(prayerName || "الأذان", time || "", "أذان " + mz.n);
    return true;
  } catch (e) { toast("تعذر تشغيل الأذان"); return false; }
}
/* فحص كل ٢٠ ثانية: لو دخل وقت صلاة نشغّل الأذان ونبعت إشعار */
function tickAdhan() {
  const c = pcfg();
  if (!c.adhan && !c.notify) return;
  let np; try { np = nextPrayer(); } catch (e) { return; }
  const now = nowInTz(c.tz), today = dayTimes(now.y, now.m, now.d);
  for (const [k, n] of PNAMES) {
    if (k === "Sunrise") continue;
    const [h, mi] = today[k].split(":").map(Number), s = h * 3600 + mi * 60;
    const diff = now.s - s;
    const key = now.y + "-" + now.m + "-" + now.d + "-" + k;
    if (diff >= 0 && diff < 50 && lastFired !== key) {
      lastFired = key;
      if (c.notify) { try { notifyNow("حان وقت صلاة " + n, "الله أكبر · " + to12(today[k])); } catch (e) {} }
      if (c.adhan) playAdhan(c.muezzin, n, to12(today[k]));
      return;
    }
  }
}
function startAdhanWatch() { clearInterval(adhTimer); adhTimer = setInterval(tickAdhan, 20000); tickAdhan(); }
try { startAdhanWatch(); } catch (e) {}


/* ===== التنبيهات: أذان، أذكار الصباح والمساء، وتذكير الورد ===== */
const remCfg = () => Object.assign({ sabah: true, sabahT: "06:00", masaa: true, masaaT: "17:30", wird: true, adhan: true }, store.get("rem", {}));
const saveRem = o => { store.set("rem", Object.assign(remCfg(), o)); };
let remTimer = null;
function minutesNow() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function hmToMin(t) { const [h, m] = String(t || "00:00").split(":").map(Number); return h * 60 + m; }
function tickReminders() {
  const c = remCfg(), now = minutesNow(), key = todayKey();
  const fired = store.get("remFired", {});
  if (fired.k !== key) { fired.k = key; fired.v = {}; }
  const fire = (id, title, body) => {
    if (fired.v[id]) return;
    fired.v[id] = 1; store.set("remFired", fired);
    try { notifyNow(title, body); } catch (e) {}
    toast(title);
  };
  if (c.sabah && now >= hmToMin(c.sabahT) && now < hmToMin(c.sabahT) + 90) fire("sabah", "أذكار الصباح", "ابدأ أذكار الصباح — ٢٤ ذكراً في كارت الأذكار.");
  if (c.masaa && now >= hmToMin(c.masaaT) && now < hmToMin(c.masaaT) + 90) fire("masaa", "أذكار المساء", "وقت أذكار المساء — افتح الأذكار وكمّل وردك.");
  if (c.wird) {
    const w = store.get("wird", { time: "05:30" });
    const t = hmToMin(w.time || "05:30");
    if (now >= t && now < t + 90) fire("wird", "ورد القرآن", "لسه فاضل من وردك النهاردة — كمّل صفحة ولا اتنين.");
  }
}
function startReminders() { clearInterval(remTimer); remTimer = setInterval(tickReminders, 30000); setTimeout(tickReminders, 4000); }
try { startReminders(); } catch (e) {}

/* ===== 3) شاشة المواقيت ===== */
const dz = () => Object.assign({ on: false, min: 60 }, store.get("dhikr", {}));
function citySheet(onPick) {
  const el = document.createElement("div");
  el.className = "cs";
  el.innerHTML = `<div class="cs-bg"></div><div class="cs-card">
    <div class="cs-h"><b>اختار المدينة</b><button class="ib" id="csx" aria-label="إغلاق">${svg("close")}</button></div>
    <input class="cs-q" id="csq" placeholder="اكتب اسم المدينة" autocomplete="off">
    <div class="cs-list" id="csl"></div>
    <div class="cs-f"><button class="btn ghost sm" id="csg">${svg("pin")} استخدم موقعي</button></div>
  </div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  el.querySelector(".cs-bg").onclick = close;
  el.querySelector("#csx").onclick = close;
  const list = el.querySelector("#csl");
  const draw = q => {
    const qq = (q || "").trim();
    const rows = CITIES.filter(c => !qq || c[0].includes(qq));
    list.innerHTML = rows.slice(0, 60).map(c => `<button class="cs-i" data-n="${esc(c[0])}"><b>${esc(c[0])}</b><small>${esc(c[3])}</small></button>`).join("") || `<div class="empty" style="padding:18px">مفيش مدينة بالاسم ده</div>`;
    list.querySelectorAll(".cs-i").forEach(b => b.onclick = () => {
      const c = CITIES.find(x => x[0] === b.dataset.n); if (!c) return;
      savePcfg({ city: c[0], lat: c[1], lon: c[2], tz: c[3] });
      close(); onPick && onPick();
    });
  };
  draw("");
  el.querySelector("#csq").oninput = e => draw(e.target.value);
  el.querySelector("#csg").onclick = () => {
    if (!navigator.geolocation) return toast("المتصفح لا يدعم تحديد الموقع");
    toast("بنجيب موقعك...");
    navigator.geolocation.getCurrentPosition(p => {
      const lat = +p.coords.latitude.toFixed(4), lon = +p.coords.longitude.toFixed(4);
      const near = nearestCity(lat, lon);
      savePcfg({ lat, lon, city: near ? near.n : "موقعي", tz: near ? near.tz : (Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Cairo") });
      close(); onPick && onPick();
    }, () => toast("لم يُسمح بتحديد الموقع. اختار المدينة من القائمة."), { timeout: 12000, maximumAge: 600000 });
  };
}

async function viewPrayer() {
  await getMeta(); V.name = "prayer"; topbar("مواقيت الصلاة", "طريقة الهيئة المصرية العامة للمساحة", backBtn("#/"));
  const draw = () => {
    const c = pcfg();
    let np = null; try { np = nextPrayer(); } catch (e) {}
    const t = np ? np.today : null;
    const mz = muezzinOf(c.muezzin);
    $("#mn").innerHTML = `<div class="pad">
      <div class="card pbig" id="pbig">
        ${t ? `<div class="prow"><span class="chip on">${np.tomorrow ? "فجر بكرة" : "الصلاة القادمة"}</span><span class="chip loc">${svg("pin")} ${esc(c.city)}</span></div>
        <div class="pmain"><div class="adh"><small>الأذان</small><b>${to12(t[np.k])}</b></div><div class="cdw"><small>صلاة ${np.n} · بعد</small><div class="cdn" id="pcd">${hmsN(np.secs)}</div></div></div>
        <div class="plist">${PNAMES.map(([k, n]) => `<div class="pr ${k === np.k ? "on" : ""} ${k === "Sunrise" ? "sun" : ""}"><span>${n}</span><b>${to12(t[k])}</b></div>`).join("")}</div>
        <div class="pmeta">${svg("globe")} ${esc(c.tz)} · توقيت الجهاز · بدون إنترنت</div>`
        : `<div class="empty" style="padding:20px">تعذر الحساب. اختار المدينة تاني.</div>`}
      </div>
      <div class="row2">
        <button class="btn ghost" id="pchg">${svg("pin")} تغيير المدينة</button>
        <button class="btn ghost" id="pgeo">${svg("target")} موقعي الحالي</button>
      </div>
      <div class="h">الأذان</div>
      <div class="card">
        <label class="chk"><input type="checkbox" id="padh" ${c.adhan ? "checked" : ""}> شغّل الأذان تلقائي عند دخول الوقت</label>
        <label class="chk"><input type="checkbox" id="pntf" ${c.notify ? "checked" : ""}> إشعار بالصلاة (لو الإشعارات مسموحة)</label>
        <div class="mz-pick">${MUEZZINS.map(m => `<button class="mz ${m.id === c.muezzin ? "on" : ""}" data-mz="${m.id}"><span class="mz-i">${svg("mosque")}</span><div><b>${m.n}</b><small>${m.d}</small></div>${m.id === c.muezzin ? `<span class="mz-ok">${svg("check")}</span>` : ""}</button>`).join("")}</div>
        <div class="row2" style="margin-top:10px">
          <button class="btn sm" id="ptry">${svg("play")} سمّعني الأذان</button>
          <button class="btn sm ghost" id="pstop">${svg("stop")} إيقاف</button>
        </div>
        <div class="cap" style="margin-inline:0">المؤذن المختار: <b>${mz.n}</b> — الأصوات تسجيلات متاحة للاستخدام العام.</div>
      </div>
      <div class="h">التنبيهات</div>
      <div class="card">
        <label class="chk"><input type="checkbox" id="rSabah" ${remCfg().sabah ? "checked" : ""}> تنبيه أذكار الصباح</label>
        <button class="tin tpb" id="rSabahT" data-t="${remCfg().sabahT}">${t12(remCfg().sabahT)}</button>
        <label class="chk"><input type="checkbox" id="rMasaa" ${remCfg().masaa ? "checked" : ""}> تنبيه أذكار المساء</label>
        <button class="tin tpb" id="rMasaaT" data-t="${remCfg().masaaT}">${t12(remCfg().masaaT)}</button>
        <label class="chk"><input type="checkbox" id="rWird" ${remCfg().wird ? "checked" : ""}> تذكير ورد القرآن</label>
        <button class="btn sm ghost" id="rTest" style="margin-top:10px">${svg("bell")} جرّب تنبيه دلوقتي</button>
        <div class="cap" style="margin-inline:0">التنبيه بيوصل والتطبيق مفتوح أو في الخلفية. لو التطبيق مقفول خالص، المتصفحات ما بتبعتش تنبيه من غير سيرفر إشعارات — ده اللي تطبيق الأندرويد هيحله.</div>
      </div>
      <div class="h">تذكير الذكر</div>
      <div class="card">
        <label class="chk"><input type="checkbox" id="dzOn" ${dz().on ? "checked" : ""}> تذكيرات ذكر قصيرة على فترات</label>
        <div class="dz-row"><span>كل</span><select id="dzMin" class="tin">${[15, 30, 60, 120, 180, 240].map(m => `<option value="${m}" ${dz().min === m ? "selected" : ""}>${m < 60 ? m + " دقيقة" : (m / 60) + " ساعة"}</option>`).join("")}</select></div>
        <button class="btn sm ghost" id="dzTest" style="margin-top:8px">${svg("bell")} جرّب تذكير دلوقتي</button>
        <div class="cap" style="margin-inline:0">تذكيرات قصيرة: استغفر الله العظيم، سبحان الله، لا إله إلا الله، اللهم صلِّ على محمد… ${window.AndroidNative ? "بتوصل حتى لو التطبيق مقفول، وبتفضل شغالة بعد ريستارت الفون." : "على الموقع بتوصل والتطبيق مفتوح أو في الخلفية؛ مع تطبيق الأندرويد بتوصل والفون مقفول."} لو الفون صامت بتظهر من غير صوت.</div>
      </div>
      <div class="note">
        <b>${svg("bell")} الأذان والفون مقفول</b>
        <p>الموقع المثبّت بيشتغل والأذان شغّال طالما التطبيق مفتوح أو في الخلفية. لكن الصوت مع الفون المقفول (شاشة مقفولة) المتصفحات ما بتسمحش بيه — ده محتاج تطبيق أندرويد أصلي، وهو اللي جاي في الخطوة الجاية. على الموقع: الأذان بيشتغل بشاشة كاملة وزرار إيقاف واضح.</p>
      </div>
      ${adSlot("prayer-bottom")}</div>`;
    const box = $("#pbig"); let secs = np ? np.secs : 0;
    clearInterval(box._t);
    box._t = setInterval(() => {
      const e = $("#pcd"); if (!e) return clearInterval(box._t);
      secs--; if (secs < 0) { clearInterval(box._t); draw(); return; } e.textContent = hmsN(secs);
    }, 1000);
    $("#pchg").onclick = () => citySheet(draw);
    $("#pgeo").onclick = () => {
      if (!navigator.geolocation) return toast("المتصفح لا يدعم تحديد الموقع");
      navigator.geolocation.getCurrentPosition(p => {
        const lat = +p.coords.latitude.toFixed(4), lon = +p.coords.longitude.toFixed(4), near = nearestCity(lat, lon);
        savePcfg({ lat, lon, city: near ? near.n : "موقعي", tz: near ? near.tz : (Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Cairo") });
        draw(); toast("تم تحديد موقعك");
      }, () => toast("لم يُسمح بتحديد الموقع"), { timeout: 12000, maximumAge: 600000 });
    };
    $("#padh").onchange = e => { savePcfg({ adhan: e.target.checked }); };
    $("#pntf").onchange = async e => {
      if (e.target.checked && "Notification" in window) { const p = await Notification.requestPermission(); if (p !== "granted") { e.target.checked = false; toast("الإشعارات غير مسموحة في المتصفح"); } }
      savePcfg({ notify: e.target.checked });
    };
    $$("[data-mz]").forEach(b => b.onclick = () => { savePcfg({ muezzin: b.dataset.mz }); draw(); });
    $("#rSabah").onchange = e => saveRem({ sabah: e.target.checked });
    $("#rMasaa").onchange = e => saveRem({ masaa: e.target.checked });
    $("#rWird").onchange = e => saveRem({ wird: e.target.checked });
    $("#rSabahT").onclick = () => timeSheet($("#rSabahT").dataset.t, v => { $("#rSabahT").dataset.t = v; $("#rSabahT").textContent = t12(v); saveRem({ sabahT: v }); });
    $("#rMasaaT").onclick = () => timeSheet($("#rMasaaT").dataset.t, v => { $("#rMasaaT").dataset.t = v; $("#rMasaaT").textContent = t12(v); saveRem({ masaaT: v }); });
    $("#dzOn").onchange = e => { const o = Object.assign(dz(), { on: e.target.checked }); store.set("dhikr", o); if (window.AndroidNative && AndroidNative.setAdhkar) { try { AndroidNative.setAdhkar(o.on, o.min); } catch (err) {} } };
    $("#dzMin").onchange = e => { const o = Object.assign(dz(), { min: +e.target.value }); store.set("dhikr", o); if (window.AndroidNative && AndroidNative.setAdhkar) { try { AndroidNative.setAdhkar(o.on, o.min); } catch (err) {} } toast("تم حفظ الفترة"); };
    $("#dzTest").onclick = () => { if (window.AndroidNative && AndroidNative.testAdhkar) { try { AndroidNative.testAdhkar(); return; } catch (e) {} } try { notifyNow("ذكر", "استغفر الله العظيم"); } catch (e) {} toast("اتبعت تذكير تجريبي"); };
    $("#rTest").onclick = async () => {
      if ("Notification" in window && Notification.permission !== "granted") { try { await Notification.requestPermission(); } catch (e) {} }
      try { notifyNow("نورلي", "ده شكل التنبيه — بيوصلك في وقته لو التطبيق مفتوح أو في الخلفية."); } catch (e) { toast("الإشعارات مش مسموحة في المتصفح ده"); }
      toast("اتبعت تنبيه تجريبي");
    };
    $("#ptry").onclick = () => playAdhan(c.muezzin, np ? np.n : "تجربة", np ? to12(np.today[np.k]) : "");
    $("#pstop").onclick = () => stopAdhan();
    renderMini();
  };
  draw();
}
/* ===== 4) الأذكار ===== */
let AZ = null;
const getAz = async () => {
  if (AZ) return AZ;
  const base = await jget("data/azkar.json");
  try { const d = await jget("data/duas.json"); Object.assign(base, d); } catch (e) {}
  AZ = base; return AZ;
};
async function viewAzkar(set) {
  await getMeta(); const az = await getAz(); V.name = "azkar";
  const h = new Date().getHours(); set = az[set] ? set : (h >= 4 && h < 15 ? "sabah" : h >= 15 && h < 22 ? "sabah" : "sleep");
  const title = set === "sabah" ? (h >= 15 || h < 4 ? "أذكار المساء" : "أذكار الصباح") : az[set].title;
  topbar(title, set === "duas" ? "آيات قرآنية · اضغط على الدعاء لعدّ التكرار" : "من حصن المسلم · اضغط على الذكر لعدّ التكرار", backBtn("#/"));
  const st = store.get("azk", {}); if (st.k !== todayKey()) { st.k = todayKey(); st.v = {}; } st.v[set] = st.v[set] || {};
  const left = i => Math.max(0, az[set].items[i].n - (st.v[set][i] || 0));
  const tabs = [["sabah", "الصباح والمساء"], ["after", "بعد الصلاة"], ["sleep", "النوم"], ["wake", "الاستيقاظ"], ["duas", "أدعية"]];
  $("#mn").innerHTML = `<div class="seg" style="margin-top:14px;flex-wrap:wrap">${tabs.map(([k, t]) => `<button data-z="${k}" class="${k === set ? "on" : ""}">${t}</button>`).join("")}</div>
  <div class="cap" id="zp"></div><div class="zlist">${az[set].items.map((x, i) => `<button class="zk ${left(i) === 0 ? "done" : ""}" data-i="${i}"><div class="zt">${esc(x.t)}</div>${x.ref ? `<div class="zr">${esc(x.ref)}</div>` : ""}<div class="zn"><span>${left(i) === 0 ? "تم" : "المتبقي"}</span><b>${left(i) === 0 ? "✓" : AR(left(i))}</b></div></button>`).join("")}</div>${adSlot("azkar-bottom")}
  <div class="foot">${set === "duas" ? "المصدر: القرآن الكريم" : "المصدر: حصن المسلم (hisnmuslim.com)"}</div>`;
  const prog = () => { const d = az[set].items.filter((_, i) => left(i) === 0).length; $("#zp").textContent = `أتممت ${AR(d)} من ${AR(az[set].items.length)}`; }; prog();
  $$("[data-z]").forEach(b => b.onclick = () => go("#/azkar/" + b.dataset.z));
  $$(".zk").forEach(b => b.onclick = () => {
    const i = +b.dataset.i; if (left(i) === 0) return; st.v[set][i] = (st.v[set][i] || 0) + 1; store.set("azk", st); if (navigator.vibrate) navigator.vibrate(12);
    const n = left(i); b.classList.toggle("done", n === 0); b.querySelector(".zn").innerHTML = `<span>${n === 0 ? "تم" : "المتبقي"}</span><b>${n === 0 ? "✓" : AR(n)}</b>`; prog();
    if (n === 0) { const nx = $$(".zk")[i + 1]; if (nx && !nx.classList.contains("done")) nx.scrollIntoView({ behavior: "smooth", block: "center" }); }
  });
  renderMini();
}

/* ===== 5) السبحة الكاملة ===== */
const TASB = [
  { t: "سبحان الله", g: 33 }, { t: "الحمد لله", g: 33 }, { t: "الله أكبر", g: 34 },
  { t: "لا إله إلا الله", g: 100 }, { t: "أستغفر الله", g: 100 }, { t: "اللهم صلِّ على محمد", g: 100 },
  { t: "لا حول ولا قوة إلا بالله", g: 100 }, { t: "سبحان الله وبحمده", g: 100 }, { t: "سبحان الله العظيم", g: 100 }
];
const AFTER_PRAYER = [0, 1, 2];
const tstate = () => Object.assign({
  i: 0, c: 0, target: 33, rounds: 0, day: todayKey(), today: 0, goal: 1000,
  vib: true, snd: true, hist: {}, custom: [], seq: null, si: 0
}, store.get("tasb2", {}));
function tsave(st) { try { store.set("tasb2", st); } catch (e) {} }
function tdhikrList(st) { return TASB.concat((st.custom || []).map(t => ({ t, g: 100 }))); }
let tAC = null;
function tick() {
  const st = tstate(); if (!st.snd) return;
  try {
    tAC = tAC || new (window.AudioContext || window.webkitAudioContext)();
    const o = tAC.createOscillator(), g = tAC.createGain();
    o.type = "sine"; o.frequency.value = 880;
    g.gain.setValueAtTime(0.06, tAC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, tAC.currentTime + 0.06);
    o.connect(g); g.connect(tAC.destination); o.start(); o.stop(tAC.currentTime + 0.07);
  } catch (e) {}
}
function buzz(kind) {
  const st = tstate(); if (!st.vib || !navigator.vibrate) return;
  navigator.vibrate(kind === "done" ? [40, 50, 40, 50, 90] : kind === "undo" ? 6 : 14);
}
function tStreak(hist) {
  let n = 0; const d = new Date();
  for (let i = 0; i < 400; i++) {
    const k = d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
    if ((hist[k] || 0) > 0) n++; else if (i > 0) break;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
function tHistHTML(hist) {
  const days = [], WD2 = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
  const d = new Date();
  for (let i = 6; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); const k = x.getFullYear() + "-" + two(x.getMonth() + 1) + "-" + two(x.getDate()); days.push({ k, n: hist[k] || 0, w: WD2[x.getDay()] }); }
  const max = Math.max(33, ...days.map(x => x.n));
  return `<div class="th-bars">${days.map(x => `<div class="th-d"><i style="height:${Math.max(4, Math.round(x.n / max * 54))}px"></i><small>${x.w}</small><span>${x.n ? AR(x.n) : ""}</span></div>`).join("")}</div>`;
}

async function viewTasbih() {
  await getMeta(); V.name = "tasbih"; topbar("السبحة", "عدّاد وأذكار وأهداف · بيحفظ تقدمك", backBtn("#/"));
  let st = tstate();
  if (st.day !== todayKey()) { st.day = todayKey(); st.today = 0; tsave(st); }

  const draw = () => {
    const list = tdhikrList(st);
    if (st.i >= list.length) st.i = 0;
    const d = list[st.i];
    const pct = st.target ? Math.min(100, st.c / st.target * 100) : 0;
    const C = 2 * Math.PI * 88;
    $("#mn").innerHTML = `<div class="pad tz">
      <div class="tz-head">
        <div class="tz-stat"><b>${N(st.today)}</b><small>تسبيحة اليوم</small></div>
        <div class="tz-stat"><b>${N(st.rounds)}</b><small>دورات</small></div>
        <div class="tz-stat"><b>${N(tStreak(st.hist))}</b><small>يوم متصل</small></div>
      </div>
      <button class="tz-ring" id="tzRing" aria-label="اضغط للتسبيح">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="88" class="tz-bg"/>
          <circle cx="100" cy="100" r="88" class="tz-arc" id="tzArc" stroke-dasharray="${C}" stroke-dashoffset="${C - C * pct / 100}"/>
        </svg>
        <span class="tz-n" id="tzN">${N(st.c)}</span>
        <span class="tz-of" id="tzOf">${st.target ? "من " + N(st.target) : "بلا حد"}</span>
        <span class="tz-hint">اضغط</span>
      </button>
      <div class="tz-dh q" id="tzDh">${esc(d.t)}</div>
      <div class="tz-tools">
        <button class="tz-t" id="tzUndo">${svg("undo")}<span>تراجع</span></button>
        <button class="tz-t" id="tzReset">${svg("target")}<span>تصفير</span></button>
        <button class="tz-t ${st.vib ? "on" : ""}" id="tzVib">${svg("vib")}<span>اهتزاز</span></button>
        <button class="tz-t ${st.snd ? "on" : ""}" id="tzSnd">${svg("snd")}<span>صوت</span></button>
      </div>
      <div class="tz-chips" id="tzChips">${list.map((x, k) => `<button class="tz-c ${k === st.i ? "on" : ""}" data-k="${k}">${esc(x.t)}</button>`).join("")}<button class="tz-c add" id="tzAdd">${svg("plus")} ذكر</button></div>
      <div class="tz-tgts">
        <span>الهدف</span>
        ${[33, 99, 100, 1000, 0].map(v => `<button class="tz-g ${st.target === v ? "on" : ""}" data-g="${v}">${v ? N(v) : "بلا حد"}</button>`).join("")}
      </div>
      ${st.seq ? `<div class="tz-seq">ورد ما بعد الصلاة · ${N(st.si + 1)} من ${N(st.seq.length)} <button id="tzSeqX">إلغاء</button></div>` : `<button class="btn ghost sm" id="tzSeq">ورد ما بعد الصلاة (٣٣ + ٣٣ + ٣٤)</button>`}
      <div class="tz-goal">
        <div class="tz-gh"><b>هدف اليوم</b><span>${N(st.today)} / ${N(st.goal)}</span></div>
        <div class="prog"><i style="width:${Math.min(100, st.today / Math.max(1, st.goal) * 100)}%"></i></div>
      </div>
      <div class="tz-hist"><div class="tz-gh"><b>آخر ٧ أيام</b><span>إجمالي ${N(Object.values(st.hist).reduce((a, b) => a + b, 0))}</span></div>${tHistHTML(st.hist)}</div>
      <div class="tz-note">السبحة بتشتغل من غير إنترنت وبتفتكر مكانك لو قفلت الصفحة. اهتزاز وصوت اختياري.</div>
      ${adSlot("tasbih-bottom")}</div>`;

    const arc = $("#tzArc"), num = $("#tzN");
    const paint = () => {
      const p = st.target ? Math.min(100, st.c / st.target * 100) : 0;
      if (arc) arc.setAttribute("stroke-dashoffset", String(C - C * p / 100));
      if (num) num.textContent = N(st.c);
    };
    $("#tzRing").onclick = () => {
      st.c++; st.today++; st.hist[st.day] = (st.hist[st.day] || 0) + 1;
      const hit = st.target && st.c >= st.target;
      if (hit) { st.rounds++; st.c = 0; }
      tsave(st); tick(); buzz(hit ? "done" : "tap");
      paint();
      const th = $(".tz-head"), gh = $(".tz-gh span"), bars = $(".tz-hist");
      if (th) th.children[0].querySelector("b").textContent = N(st.today);
      if (th) th.children[1].querySelector("b").textContent = N(st.rounds);
      if (gh) gh.textContent = `${N(st.today)} / ${N(st.goal)}`;
      if (bars) bars.innerHTML = `<div class="tz-gh"><b>آخر ٧ أيام</b><span>إجمالي ${N(Object.values(st.hist).reduce((a, b) => a + b, 0))}</span></div>` + tHistHTML(st.hist);
      const of = $("#tzOf"); if (of) of.textContent = st.target ? "من " + N(st.target) : "بلا حد";
      if (hit) {
        toast("أتممت " + (st.target ? N(st.target) : "") + " — تقبل الله");
        if (st.seq) {
          st.si++;
          if (st.si >= st.seq.length) { st.seq = null; st.si = 0; toast("خلصت ورد ما بعد الصلاة"); }
          else { st.i = st.seq[st.si]; st.target = list[st.i] ? list[st.i].g : 33; }
          tsave(st); draw();
        }
      }
    };
    $("#tzUndo").onclick = () => { if (st.c > 0) { st.c--; st.today = Math.max(0, st.today - 1); st.hist[st.day] = Math.max(0, (st.hist[st.day] || 0) - 1); tsave(st); buzz("undo"); paint(); } };
    $("#tzReset").onclick = () => { st.c = 0; tsave(st); draw(); toast("اتصفّر العدّاد"); };
    $("#tzVib").onclick = () => { st.vib = !st.vib; tsave(st); draw(); };
    $("#tzSnd").onclick = () => { st.snd = !st.snd; tsave(st); draw(); };
    $("#tzChips").querySelectorAll("[data-k]").forEach(b => b.onclick = () => { st.i = +b.dataset.k; st.c = 0; st.target = list[st.i].g; tsave(st); draw(); });
    $("#tzAdd").onclick = () => {
      const v = prompt("اكتب الذكر اللي عايز تضيفه");
      if (v && v.trim()) { st.custom = (st.custom || []).concat(v.trim()); st.i = tdhikrList(st).length - 1; st.c = 0; st.target = 100; tsave(st); draw(); }
    };
    $$("[data-g]").forEach(b => b.onclick = () => { st.target = +b.dataset.g; tsave(st); draw(); });
    const sq = $("#tzSeq");
    if (sq) sq.onclick = () => { st.seq = AFTER_PRAYER.slice(); st.si = 0; st.i = st.seq[0]; st.c = 0; st.target = list[st.i].g; tsave(st); draw(); };
    const sqx = $("#tzSeqX"); if (sqx) sqx.onclick = () => { st.seq = null; st.si = 0; tsave(st); draw(); };
  };
  draw(); renderMini();
}
/* ===== 6) الرئيسية: الهيدر، المناسبة، كارت الصلاة، متتبع الصلوات ===== */
Object.assign(ICON, { check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2.5 1.5 2.5C10 9 11 5 12 3z"/>', star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/>', pray: '<path d="M12 4v3M7 21v-6l-2-3 3-4h8l3 4-2 3v6M9 21h6"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>' });
const PT = [["الفجر"], ["الظهر"], ["العصر"], ["المغرب"], ["العشاء"], ["الوتر"]];
const ptrackAll = () => store.get("ptrack", {});
const ptDay = k => ptrackAll()[k || todayKey()] || [0, 0, 0, 0, 0, 0];
function ptStats() {
  const all = ptrackAll(); let pts = 0; Object.values(all).forEach(a => a.forEach((v, i) => { if (v) pts += i === 5 ? 6 : 10; }));
  let st = 0; const d = new Date(); const key = x => x.getFullYear() + "-" + two(x.getMonth() + 1) + "-" + two(x.getDate());
  const full = x => { const a = all[key(x)]; return a && a.slice(0, 5).every(Boolean); };
  if (!full(d)) d.setDate(d.getDate() - 1);
  while (full(d)) { st++; d.setDate(d.getDate() - 1); }
  return { pts, st };
}
function hijriLine() {
  const h = hijriFallback(new Date());
  const now = new Date(), cc = store.get("calcache", {})["cal:" + now.getFullYear() + "-" + (now.getMonth() + 1)];
  const x = cc && cc.find(z => z.g === now.getDate()) || (h && { d: h.d, m: h.m, y: h.y });
  return x ? { d: x.d, m: x.m, y: x.y, txt: `${WD[now.getDay()]} · ${AR(x.d)} ${HM[x.m - 1]} ${AR(x.y)} هـ` } : { txt: "" };
}
function nextOccasion() {
  const base = hijriFallback(new Date()); if (!base) return null; const hl = hijriLine(); let adj = 0; if (hl.d && base.m === hl.m) adj = base.d - hl.d; if (Math.abs(adj) > 1) adj = 0;
  const out = {}; const d = new Date();
  for (let i = 0; i < 420; i++) { const h = hijriFallback(d); const k = h.d + "-" + h.m; if (OCC[k] && !(k in out)) out[k] = { n: OCC[k], days: i + adj, d: h.d, m: h.m }; d.setDate(d.getDate() + 1); }
  const list = Object.values(out).filter(o => o.days >= 0).sort((a, b) => a.days - b.days);
  return { next: list[0], ram: out["1-9"] && { days: out["1-9"].days } };
}

/* تقدّم الأذكار لليوم (يُحسب من نفس تخزين صفحة الأذكار) */
const AZ_TOTALS = { sabah: 24, after: 8, sleep: 13, wake: 4, duas: 20 };
function azDone(set) {
  const st = store.get("azk", {});
  if (!st || st.k !== todayKey() || !st.v || !st.v[set]) return 0;
  const done = st.v[set]; let n = 0;
  for (const k in done) if (done[k] > 0) n++;
  return Math.min(n, AZ_TOTALS[set] || n);
}
const azTotal = set => AZ_TOTALS[set] || 0;

const SALAM = () => { const h = new Date().getHours(); return h < 12 ? "صباح الخير" : h < 18 ? "السلام عليكم" : "مساء الخير"; };
function homeTop() {
  const hl = hijriLine(), tr = ptDay(), n5 = tr.slice(0, 5).filter(Boolean).length, ps = ptStats();
  const oc = nextOccasion();
  return `<header class="htop"><div class="hl"><b>${SALAM()}${Auth.s ? "، " + esc(userName()) : ""}</b><small id="hdate">${hl.txt}</small></div>
    <div class="hbtns"><a class="ib sq" href="#/search" aria-label="بحث">${svg("search")}</a><button class="ib sq" id="themeBtn" aria-label="تغيير المظهر">${svg(theme === "dark" ? "sun" : "moon")}</button><a class="ib sq" href="#/account" aria-label="حسابي">${Auth.s ? `<span class="av">${esc(userName().charAt(0).toUpperCase())}</span>` : svg("user")}</a></div>
    <span class="logo q">نورلي</span></header>
  ${oc && oc.next ? `<a class="occ-card" href="#/calendar"><span class="oi">${svg("cal")}</span><div><b>${oc.next.days === 0 ? "اليوم: " : ""}${oc.next.n}${oc.next.days ? ` · بعد ${AR(oc.next.days)} يوم` : ""}</b><small>${AR(oc.next.d)} ${HM[oc.next.m - 1]}${oc.ram && oc.next.m !== 9 ? ` · رمضان بعد ${AR(oc.ram.days)} يوم` : ""}</small></div><span class="chip">المناسبات</span></a>` : ""}
  <div class="h">المواقيت</div>
  <section class="pcard" id="pcard"><div class="empty" style="padding:30px 10px">جارٍ حساب المواقيت...</div></section>
  <section class="az-card">
    <div class="az-h"><b>${svg("sun2")} الأذكار</b><a href="#/azkar">الكل ${svg("left")}</a></div>
    <div class="az-grid">
      <a href="#/azkar/sabah"><b>الصباح والمساء</b><small>${azDone("sabah")} من ${azTotal("sabah")}</small></a>
      <a href="#/azkar/after"><b>بعد الصلاة</b><small>${azDone("after")} من ${azTotal("after")}</small></a>
      <a href="#/azkar/sleep"><b>النوم</b><small>${azDone("sleep")} من ${azTotal("sleep")}</small></a>
      <a href="#/azkar/duas"><b>أدعية</b><small>${azDone("duas")} من ${azTotal("duas")}</small></a>
    </div>
  </section>
  ${moodCard()}
  <section class="card trk" id="trk"><div class="trkh"><b>${svg("check")} صلواتك اليومية (${AR(n5)}/٥)</b><span class="bd fl">${svg("flame")} ${AR(ps.st)} يوم</span><span class="bd pt">${svg("star")} ${AR(ps.pts)} نقطة</span></div>
   <div class="trkr">${PT.map(([n], i) => `<button class="tk ${tr[i] ? "on" : ""}" data-i="${i}" aria-pressed="${!!tr[i]}"><i>${tr[i] ? svg("check") : ""}</i><span>${n}</span></button>`).join("")}</div></section>`;
}
function spaces() {
  const it = [["#/tasbih", "beads", "السبحة", "عدّاد وأذكار وأهداف"], ["#/prayer", "clock", "مواقيت الصلاة", "طريقة الهيئة المصرية · أذان"], ["#/mushaf", "book", "القرآن الكريم", "مصحف المدينة، تفسير وترجمة"], ["#/azkar", "sun2", "الأذكار", "الصباح والمساء وبعد الصلاة"], ["#/player", "headphones", "الاستماع والحفظ", "قرّاء، تكرار ووقفة للحفظ"], ["#/calendar", "cal", "التقويم الهجري", "المناسبات وتحويل التاريخ"], ["#/community", "users", "تلاوات المجتمع", "أصوات بعد مراجعتها"], ["#/library", "lib", "المكتبة", "قوائم ومحفوظ وعلامات"]];
  return `<div class="sh2"><h3>مساحتك الإيمانية</h3><small>أقسام لوردك وتعلّمك اليومي</small></div><div class="spaces">${it.map(([h, ic, t, s]) => `<a class="sp" href="${h}"><span class="si">${svg(ic)}</span><div><b>${t}</b><small>${s}</small></div></a>`).join("")}</div>`;
}
function fillHome2() {
  $$(".tk").forEach(b => b.onclick = () => {
    const k = todayKey(), all = ptrackAll(), a = all[k] || [0, 0, 0, 0, 0, 0];
    a[+b.dataset.i] = a[+b.dataset.i] ? 0 : 1; all[k] = a;
    const ks = Object.keys(all).sort().slice(-60), o = {}; ks.forEach(x => o[x] = all[x]); store.set("ptrack", o);
    if (navigator.vibrate) navigator.vibrate(8);
    $("#trk").outerHTML = homeTop().match(/<section class="card trk"[\s\S]*?<\/section>/)[0]; fillHome2();
  });
}
async function fillHome() {
  const box = $("#pcard"); if (!box) return;
  fillHome2();
  const c = pcfg();
  try {
    const np = nextPrayer();
    const t = np.today;
    const dd = $("#hdate"); if (dd) dd.textContent = `${WD[new Date().getDay()]} · ${AR(todHijri().d)} ${HM[todHijri().m - 1]} ${AR(todHijri().y)} هـ`;
    const secsOf = k => { const [h, m] = t[k].split(":").map(Number); return h * 3600 + m * 60; };
    const order = PNAMES.map(([k]) => k), idx = order.indexOf(np.k), nowS = np.now.s;
    let prev = idx > 0 ? secsOf(order[idx - 1]) : secsOf("Isha") - 86400;
    const nxt = idx > 0 && nowS + np.secs < 86400 ? secsOf(np.k) : nowS + np.secs;
    let secs = np.secs;
    const frac = () => Math.min(100, Math.max(0, (nowS + (np.secs - secs) - prev) / Math.max(1, nxt - prev) * 100));
    box.innerHTML = `<div class="prow"><span class="chip on">الصلاة القادمة</span><span class="chip loc">${svg("pin")} ${esc(c.city)}</span></div>
     <div class="pmain"><div class="adh"><small>الأذان</small><b>${to12(t[np.k])}</b></div><div class="cdw"><small>صلاة ${np.n} · بعد</small><div class="cdn" id="hcd">${hmsN(secs)}</div></div></div>
     <div class="pbar"><i id="hbar" style="width:${frac()}%"></i></div>
     <div class="p5">${FIVE.map(([k, n]) => `<a href="#/prayer" class="${k === np.k ? "on" : ""}"><span>${n}</span><b>${to12(t[k])}</b></a>`).join("")}</div>
     <a class="pgo" href="#/prayer">الأذان والمؤذن · ${esc(muezzinOf(c.muezzin).n)} ${svg("left")}</a>`;
    clearInterval(box._t);
    box._t = setInterval(() => { const e = $("#hcd"); if (!e) return clearInterval(box._t); secs--; if (secs < 0) { clearInterval(box._t); fillHome(); return; } e.textContent = hmsN(secs); const b = $("#hbar"); if (b) b.style.width = frac() + "%"; }, 1000);
  } catch (e) {
    box.innerHTML = `<div class="pnone"><span class="oi">${svg("clock")}</span><div><b>مواقيت الصلاة</b><small>اختار مدينتك لعرض المواقيت</small></div><a class="btn sm" href="#/prayer">اختار المدينة</a></div>`;
  }
}
function todHijri() { const h = hijriFallback(new Date()); return h || { d: 1, m: 1, y: 1448 }; }
