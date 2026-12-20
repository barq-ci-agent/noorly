"use strict";
/* ===== جسر تطبيق أندرويد: جدولة الأذان بمنبهات دقيقة ===== */
(() => {
  const A = window.AndroidNative;
  if (!A) return;
  window.__noWebAdhan = true;
  try { if (navigator.serviceWorker && navigator.serviceWorker.register) navigator.serviceWorker.register = function () { return Promise.reject(new Error("native app")); }; } catch (e) {}
  const epochFor = (y, m, d, hhmm, tz) => {
    const [h, mi] = hhmm.split(":").map(Number);
    const guess = Date.UTC(y, m - 1, d, h, mi, 0);
    let off = tzOffsetHours(new Date(guess), tz);
    off = tzOffsetHours(new Date(guess - off * 3600000), tz);
    return guess - off * 3600000;
  };
  function push() {
    try {
      const c = pcfg(), out = [], now = Date.now(), base = nowInTz(c.tz);
      for (let i = 0; i < 14; i++) {
        const dd = new Date(Date.UTC(base.y, base.m - 1, base.d + i, 12));
        const y = dd.getUTCFullYear(), mo = dd.getUTCMonth() + 1, da = dd.getUTCDate();
        const t = timesForDate(y, mo, da, c.lat, c.lon, c.tz);
        FIVE.forEach(([k, name]) => {
          const e = epochFor(y, mo, da, t[k], c.tz);
          if (e > now + 60000) out.push({ t: e, name: name });
        });
      }
      const mz = (MUEZZINS.find(m => m.id === c.muezzin) || MUEZZINS[0]).f.replace("audio/", "");
      A.schedule(JSON.stringify({ alarms: out, muezzin: mz, vol: c.vol }));
    } catch (e) {}
  }
  window.__noorlySync = push;

  const fmtT = ms => {
    if (!ms) return "لسه";
    try { return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", numberingSystem: "latn" }).format(new Date(ms)); } catch (e) { return new Date(ms).toLocaleString(); }
  };
  function paintUpdate() {
    const el = document.getElementById("nupd");
    if (!el) return;
    let t = 0; try { t = A.lastUpdate(); } catch (e) {}
    el.innerHTML = `آخر تحديث: ${fmtT(t)} · <a href="#" id="nupdNow">تحقق الآن</a>`;
    const b = document.getElementById("nupdNow");
    if (b) b.onclick = ev => { ev.preventDefault(); try { A.checkUpdate(); } catch (e) {} el.textContent = "بيتحقق…"; setTimeout(paintUpdate, 5000); };
  }
  function paintAppUpdate() {
    const box = document.getElementById("nupd2");
    if (!box) return;
    let info = null;
    try { info = JSON.parse(A.updateInfo()); } catch (e) { return; }
    if (!info || !info.available) { box.innerHTML = ""; return; }
    box.innerHTML = `<div class="updbox"><b>تحديث متاح — نسخة ${info.version}</b><small>${info.notes || ""}</small><button class="btn sm" id="updGo">تحديث الآن</button></div>`;
    const b = document.getElementById("updGo");
    if (!b) return;
    b.onclick = () => {
      b.disabled = true; b.textContent = "بينزّل…";
      let p = "";
      try { p = A.downloadUpdate(); } catch (e) {}
      if (!p) { b.disabled = false; b.textContent = "تحديث الآن"; toast("التنزيل فشل — اتأكد من النت وجرب تاني"); return; }
      b.textContent = "كمّل التثبيت";
      try { A.installUpdate(p); } catch (e) {}
    };
  }
  window.addEventListener("hashchange", () => { setTimeout(paintUpdate, 700); setTimeout(paintAppUpdate, 900); });
  setTimeout(paintUpdate, 3500);
  setTimeout(paintAppUpdate, 3800);
  setTimeout(() => { try { A.askNotifications(); } catch (e) {} push(); }, 2500);
  setTimeout(() => { try { const d = typeof dz === "function" ? dz() : { on: false, min: 60 }; A.setAdhkar(!!d.on, +d.min || 60); } catch (e) {} }, 3000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) push(); });
  setInterval(push, 6 * 3600 * 1000);
})();
