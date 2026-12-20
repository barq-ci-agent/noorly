"use strict";
/* ===== النية والحالة: آيات وأدعية على قد حالك + منتقي وقت عربي ===== */

/* --- أرقام لاتينية زي باقي التطبيق --- */
Object.assign(ICON, { heart: '<path d="M12 20s-7-4.6-7-9.5A4 4 0 0 1 12 7.6 4 4 0 0 1 19 10.5C19 15.4 12 20 12 20z"/>' });
const LN = n => String(n);
const AR2LAT = s => String(s).replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

/* --- عرض وقت 12 ساعة بالعربي: 06:00 -> 6:00 ص --- */
function t12(v) {
  const [h0, m0] = AR2LAT(v || "06:00").split(":").map(Number);
  const h = isNaN(h0) ? 6 : h0, m = isNaN(m0) ? 0 : m0;
  const ap = h < 12 ? "ص" : "م";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${LN(hh)}:${m < 10 ? "0" + LN(m) : LN(m)} ${ap}`;
}

/* --- منتقي وقت بلغة عربية (بدل input type=time الإنجليزي) --- */
function timeSheet(cur, onDone) {
  const [ch, cm] = AR2LAT(cur || "06:00").split(":").map(Number);
  let H = isNaN(ch) ? 6 : ch, M = isNaN(cm) ? 0 : cm;
  const el = document.createElement("div");
  el.className = "cs ts";
  const draw = () => {
    const ap = H < 12 ? "ص" : "م", h12 = H % 12 === 0 ? 12 : H % 12;
    el.innerHTML = `<div class="cs-bg"></div><div class="cs-card tsc">
      <div class="cs-h"><b>اختار الوقت</b><button class="ib" id="tsx" aria-label="إغلاق">${svg("close")}</button></div>
      <div class="ts-big"><span>${LN(h12)}</span><i>:</i><span>${M < 10 ? "0" + LN(M) : LN(M)}</span><em>${ap}</em></div>
      <div class="ts-cols">
        <div class="ts-col"><small>الساعة</small><div class="ts-list" data-k="h">${Array.from({ length: 12 }, (_, i) => i + 1).map(n => `<button data-h="${n}" class="${n === h12 ? "on" : ""}">${LN(n)}</button>`).join("")}</div></div>
        <div class="ts-col"><small>الدقيقة</small><div class="ts-list" data-k="m">${[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(n => `<button data-m="${n}" class="${n === M ? "on" : ""}">${n < 10 ? "0" + LN(n) : LN(n)}</button>`).join("")}</div></div>
      </div>
      <div class="ts-ap"><button data-ap="am" class="${ap === "ص" ? "on" : ""}">ص</button><button data-ap="pm" class="${ap === "م" ? "on" : ""}">م</button></div>
      <button class="btn" id="tsok" style="margin-top:12px">تم</button>
    </div>`;
    el.querySelector(".cs-bg").onclick = close;
    el.querySelector("#tsx").onclick = close;
    el.querySelectorAll("[data-h]").forEach(b => b.onclick = () => { const n = +b.dataset.h; H = (H < 12 ? 0 : 12) + (n % 12); draw(); });
    el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { M = +b.dataset.m; draw(); });
    el.querySelectorAll("[data-ap]").forEach(b => b.onclick = () => { const pm = b.dataset.ap === "pm"; if (pm && H < 12) H += 12; if (!pm && H >= 12) H -= 12; draw(); });
    el.querySelector("#tsok").onclick = () => { close(); onDone(`${H < 10 ? "0" + LN(H) : LN(H)}:${M < 10 ? "0" + LN(M) : LN(M)}`); };
  };
  const close = () => el.remove();
  document.body.appendChild(el);
  draw();
}

/* --- الحالة: بيانات الآيات من ملف --- */
let MOODS = null;
const getMoods = async () => { if (!MOODS) MOODS = await jget("data/moods.json"); return MOODS; };

function moodCard() {
  const list = (MOODS && MOODS.moods) || [];
  if (!list.length) return `<section class="mood-card"><div class="az-h"><b>${svg("heart")} حاسس بإيه؟</b></div><div class="mood-row"><a href="#/mood/sad">حزين</a></div></section>`;
  return `<section class="mood-card">
    <div class="az-h"><b>${svg("heart")} حاسس بإيه؟</b><small>آيات وأدعية على قد حالك</small></div>
    <div class="mood-row wrap">${list.map(m => `<a href="#/mood/${m.id}">${m.name}</a>`).join("")}</div>
  </section>`;
}

async function viewMood(id) {
  V.name = "mood"; setTab("mood");
  const d = await getMoods();
  const m = d.moods.find(x => x.id === id) || d.moods[0];
  $("#mn").innerHTML = `<div class="phead"><a class="ib sq" href="#/" aria-label="رجوع">${svg("right")}</a><div class="ph-t"><b>${esc(m.name)}</b><small>آيات وأدعية على قد حالك</small></div></div>
    <div class="mood-list">
      ${m.verses.map(v => `<article class="mood-v"><p class="q">${esc(v.t)}</p><div class="mv-f"><span>${esc(v.ref)}</span><a href="#/search?q=${encodeURIComponent(v.t.split(" ").slice(0, 4).join(" "))}">اقرأ في المصحف</a></div></article>`).join("")}
      ${(m.duas || []).map(v => `<article class="mood-v dua"><p>${esc(v.t)}</p><div class="mv-f"><span>${esc(v.ref)}</span></div></article>`).join("")}
    </div>
    <div class="mood-foot">
      <a class="btn ghost sm" href="#/azkar">${svg("sun2")} الأذكار</a>
      <a class="btn ghost sm" href="#/tasbih">${svg("beads")} السبحة</a>
    </div>
    <div class="sh2"><h3>حالات تانية</h3></div>
    <div class="mood-row wide">${d.moods.filter(x => x.id !== m.id).map(x => `<a href="#/mood/${x.id}">${x.name}</a>`).join("")}</div>
    <div class="mood-end"></div>`;
  syncNavActive("mood");
}
