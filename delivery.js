/* ============ Delivery feedback (v57) ============ */
// After anything you say out loud: how long, how fast, filler words, and "I" vs "we". One line under the mic,
// plus a card on the You tab. iPhone speech-to-text tends to drop "um" and "uh", so the filler count is a floor.
const FILLER_RE = [["um", /\b(?:um+|umm+)\b/g], ["uh", /\b(?:uh+|er+m?)\b/g], ["like", /\blike,/g], ["you know", /\byou know\b/g], ["basically", /\bbasically\b/g],
  ["literally", /\bliterally\b/g], ["actually", /\bactually\b/g], ["kind of", /\b(?:kind|sort) of\b/g], ["I mean", /\bi mean\b/g], ["so yeah", /\bso yeah\b/g]];
function deliveryStats(text, secs) {
  const t = " " + String(text || "").toLowerCase().replace(/[’']/g, "'") + " ", words = (t.match(/[a-z0-9']+/g) || []).length;
  const fill = {}; let fillN = 0; FILLER_RE.forEach(([k, re]) => { const n = (t.match(re) || []).length; if (n) { fill[k] = n; fillN += n; } });
  const i = (t.match(/\b(?:i|i'm|i've|i'd|i'll|my|me|myself)\b/g) || []).length, we = (t.match(/\b(?:we|we're|we've|we'd|we'll|our|us|ourselves)\b/g) || []).length;
  secs = Math.max(1, secs || 1);
  return { secs, words, wpm: Math.round(words / secs * 60), fill, fillN, i, we };
}
const ctxKey = () => view + ":" + (view === "session" && sess ? (typeof curStep === "function" ? curStep() : "") + ":" + (sess.item && sess.item.id) : view === "library" && typeof prac !== "undefined" && prac ? prac.id : "");
function recordDelivery(text, secs) {
  if (!text || text.split(/\s+/).length < 8) return; // too short to say anything useful
  const st = Object.assign(deliveryStats(text, secs), { d: today(), at: Date.now(), ctx: ctxKey() });
  S.delivery = (S.delivery || []).concat([st]).slice(-500); save();
}
// "I" vs "we" only matters in interview stories; in a negotiation or team drill "we" is often right.
const storyCtx = c => /^library:/.test(c || "");
function deliveryVerdict(s, story) {
  if ((story != null ? story : storyCtx(s.ctx)) && s.words >= 40 && s.i + s.we >= 3 && s.we > s.i) return `More "we" than "I". Say what you did.`;
  if (s.wpm > 175) return "A bit fast. Slow down and pause after your main point.";
  if (s.secs > 150) return "Over 2½ minutes. Cut to the answer and one example.";
  if (s.secs >= 20 && s.fillN / (s.secs / 60) > 4) return "Lots of fillers. Pause instead of filling.";
  if (s.wpm && s.wpm < 105 && s.secs > 20) return "A little slow. Keep the energy up.";
  return "Clean delivery.";
}
function deliveryStripHtml() {
  const s = (S.delivery || []).slice(-1)[0];
  if (!s || Rec.on || s.ctx !== ctxKey() || Date.now() - s.at > 15 * 60000) return "";
  const col = (ok, mid) => ok ? "var(--good)" : mid ? "var(--e)" : "var(--bad)";
  const fpm = s.secs >= 20 ? s.fillN / (s.secs / 60) : 0, ratioOk = s.i >= s.we || s.i + s.we < 3;
  return `<div class="dlv"><div class="dlvg">
    <span><b style="color:${col(s.secs <= 120, s.secs <= 150)}">${fmtTime(s.secs)}</b><small>time</small></span>
    <span><b style="color:${col(s.wpm >= 120 && s.wpm <= 165, s.wpm >= 105 && s.wpm <= 180)}">${s.wpm}</b><small>words/min</small></span>
    <span><b style="color:${fpm <= 4 ? "inherit" : "var(--e)"}">${s.fillN}</b><small>fillers caught</small></span>
    <span><b style="color:${storyCtx(s.ctx) ? col(ratioOk, s.i * 1.5 >= s.we) : "inherit"}">${s.i}:${s.we}</b><small>I : we</small></span></div>
    <p class="small"><b>${esc(deliveryVerdict(s))}</b>${s.fillN ? ` <span class="muted">${Object.entries(s.fill).map(([k, n]) => `${k} ×${n}`).join(", ")}</span>` : ""}</p></div>`;
}
function deliveryCardHtml() {
  const L = (S.delivery || []).slice(-10); if (L.length < 2) return "";
  const avg = f => Math.round(L.reduce((a, s) => a + f(s), 0) / L.length * 10) / 10;
  const fpm = s => s.secs >= 20 ? s.fillN / (s.secs / 60) : 0, max = Math.max(1, ...L.map(fpm));
  const SL = L.filter(s => storyCtx(s.ctx)), iShare = SL.length ? Math.round(SL.reduce((a, s) => a + s.i, 0) / Math.max(1, SL.reduce((a, s) => a + s.i + s.we, 0)) * 100) + "%" : "–";
  return `<section class="panel"><div class="row2"><h3>How you speak</h3><span class="small muted">last ${L.length} answers</span></div>
    <div class="stats"><div class="stat"><b class="mono">${Math.round(avg(s => s.wpm))}</b><span>Words a minute</span></div><div class="stat"><b class="mono">${avg(fpm)}</b><span>Fillers a minute</span></div><div class="stat"><b class="mono">${iShare}</b><span>"I" in stories</span></div></div>
    <div class="dlvbars" aria-hidden="true">${L.map((s, j) => `<i style="height:${Math.max(6, Math.round(fpm(s) / max * 100))}%;${j === L.length - 1 ? "background:var(--accent)" : ""}"></i>`).join("")}</div>
    <p class="small muted">Fillers a minute, oldest to newest. Speech-to-text drops some "um"s, so treat fillers as a minimum; pace and "I" vs "we" are reliable. Aim for 120–165 words a minute and mostly "I" in interview stories.</p></section>`;
}
