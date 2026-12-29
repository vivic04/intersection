/* ============ Vacation (v52) ============ */
// Set the dates once in the gym app (Settings → Vacation) and Intersection follows: it reads the same dates the
// gym app shares with Kitchen (gym-data/signals/vihaan.json). Dates can also be set here.
// On vacation nothing stops, it just gets lighter: the play becomes a "travel move" (a technique you know, matched
// to something that happens on trips: markets, hotel desks, guides, group plans), the streak is safe, cases and
// surprises pause, and the night check-in stays. "Do a play anyway" is always there.
const GYM_SIGNALS = "https://api.github.com/repos/vivic04/gym-data/contents/signals/vihaan.json";
const gymTok = () => (S.settings.gymTok || "").trim() || (() => { try { return (JSON.parse(localStorage.getItem("gym.cfg")) || {}).token || localStorage.getItem("gym.token") || ""; } catch (e) { return ""; } })();
function vacRange() {
  const g = S.gymVac && S.gymVac.from ? S.gymVac : null, m = S.vac && S.vac.from ? S.vac : null;
  return g && m ? ((S.gymVacAt || 0) > (S.vacAt || 0) ? g : m) : g || m;
}
function onVac(d = today()) { const v = vacRange(); return !!(v && v.from <= d && d <= v.to); }
const vacPlayToday = () => !!(S.vacPlay && S.vacPlay === today());
async function pullGymVac(force) {
  const tok = gymTok(); if (!tok) return;
  if (!force && Date.now() - (S.gymVacChecked || 0) < 20 * 60000) return;
  S.gymVacChecked = Date.now();
  try {
    const r = await fetch(GYM_SIGNALS, { headers: { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" }, cache: "no-store" });
    if (!r.ok) { S.gymErr = r.status; save(); return; }
    const j = JSON.parse(decodeURIComponent(escape(atob((await r.json()).content.replace(/\n/g, ""))))), v = j.vacation && j.vacation.from ? { from: j.vacation.from, to: j.vacation.to } : null;
    const was = JSON.stringify(S.gymVac || null); S.gymErr = 0;
    if (was !== JSON.stringify(v)) { S.gymVac = v; S.gymVacAt = Date.now(); save(); syncSoon(); if (view === "today" || view === "settings") render(); }
    else save();
  } catch (e) {}
}
// Moves that fit trips. [technique, situation, what to try]
const TRAVEL = [
  ["n5", "Hotel desk or booking", "Ask “How could we make a better room work tonight?” instead of “Can I get an upgrade?”"],
  ["n4", "Market, taxi or tour price", "Name your number first, a little below where you'd happily land."],
  ["n17", "Right after a quoted price", "Hear the price, then stay quiet for three full seconds."],
  ["n10", "A price that feels off", "Point to something fair: the posted price, the meter, what the last place charged."],
  ["n24", "Haggling at a stall", "Be genuinely ready to walk away, and do it politely if the number doesn't move."],
  ["n7", "Choosing between tours or vendors", "Ask for two options at once and compare them side by side."],
  ["n6", "Something went wrong with service", "Name what they're dealing with (“Sounds like a packed night”), then ask for the fix."],
  ["n2", "The group disagrees on plans", "Ask what each person actually wants from the day, not which plan they picked."],
  ["q3", "Getting a real recommendation", "Ask “Where did you last eat that you loved?” instead of “What's good around here?”"],
  ["q9", "Chatting with a local, guide or driver", "Ask one follow-up on whatever makes them light up."],
  ["q10", "A long chat with a guide", "Start broad (“What's life like here?”), then narrow to the specific."],
  ["c21", "Meeting new people", "Listen for what's underneath what they say, and reflect it back once."],
  ["c5", "Telling someone about your day", "Lead with one vivid, concrete detail instead of a summary."],
  ["c9", "Someone asks how the trip is going", "Give three highlights, no more."],
  ["v7", "The group can't decide where to eat", "Offer three options, then make the call."],
  ["v1", "Planning the day with others", "Put a rough plan on the table first and let people edit it."],
  ["e15", "Picking a restaurant or activity", "Set your bar first (rating, distance, price), then take the first one that clears it."],
  ["e5", "Every morning", "Pick the one thing that would make today great, and do it first."],
  ["e3", "Delays and travel hiccups", "Make one if-then plan: “If the train's late, then we…”"],
  ["e19", "End of the day", "Ask yourself: what went well, what would I change tomorrow?"],
  ["s12", "Recommending something to your group", "Sell it with a 20-second story, not a list of features."],
  ["s22", "Asking a stranger for a favour", "Be credible, reliable and warm, and make it about them, not you."],
];
function travelMove(d = today()) {
  const ok = TRAVEL.filter(x => T(x[0])), known = ok.filter(x => S.learned[x[0]]), pool = known.length >= 4 ? known : ok;
  const recent = new Set((S.history || []).filter(h => h.travel && dayGap(h.d, d) < 6).map(h => h.id));
  const fresh = pool.filter(x => !recent.has(x[0])), list = fresh.length ? fresh : pool;
  return list[Math.abs(dayHash("trv" + d)) % list.length];
}
const travelLogged = (d = today()) => (S.history || []).find(h => h.travel && h.d === d);
function vacBanner() {
  const v = vacRange(); if (!v) return "";
  const d = today(), fmt = x => new Date(x + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (onVac(d)) return `<p class="vacline">🌴 Vacation until ${fmt(v.to)} · everything's optional</p>`;
  if (v.from > d && dayGap(d, v.from) <= 7) return `<p class="vacline soft">🌴 Vacation from ${fmt(v.from)}</p>`;
  return "";
}
function travelHero() {
  const [id, sit, tip] = travelMove(), t = T(id), lg = travelLogged();
  return `<div class="dhtop"><i></i><span>Travel move</span><em>Any time</em></div><h2>${esc(t.t)}</h2>
    <p><b>${esc(sit)}.</b> ${esc(tip)}</p>
    ${lg ? `<p><b>${lg.r === "used" ? "Done. That counts as a real use." : "No chance today. That's fine."}</b></p>`
      : `<div class="btnrow"><button class="btn go" data-trv="used">Used it</button><button class="btn ghost" data-trv="none">No chance today</button></div>`}
    <button class="link" data-vacplay>Do today's play anyway</button>`;
}
function bindVacation() {
  $$("[data-trv]").forEach(b => b.onclick = () => {
    const [id] = travelMove(), r = b.dataset.trv;
    S.history = S.history.filter(h => !(h.travel && h.d === today()));
    S.history.push({ d: today(), type: "move", id, r: r === "used" ? "used" : "none", travel: true, xp: r === "used" ? 15 : 0, kind: "real", at: Date.now(), u: uid() });
    S.xp = deriveXP(); save(); syncSoon(); toast(r === "used" ? "+15 xp. Real use, on holiday." : "Enjoy the day."); render();
  });
  const vp = $("[data-vacplay]"); if (vp) vp.onclick = () => { S.vacPlay = today(); save(); render(); };
}
function vacSettingsHtml() {
  const v = vacRange(), tok = gymTok(), on = onVac(), m = S.vac || {};
  return `<section class="panel"><h3>Vacation</h3>
    <p class="small muted">Plays turn into one travel move a day, your streak is safe, and cases and surprises pause. Night check-ins stay.</p>
    <p class="small">${tok ? (S.gymErr ? `<b style="color:var(--bad)">● Gym app link failed (${S.gymErr}).</b> Paste a fresh token below.` : `<b style="color:var(--good)">● Linked to the gym app.</b> <span class="muted">Vacation dates set there show up here.</span>`) : `<span class="muted">Link the gym app so its vacation dates apply here too: in the gym app, Settings → <b>Copy token for cookbook</b>, then paste it below.</span>`}</p>
    <div class="btnrow"><input type="password" id="gymTok" placeholder="${tok ? "Linked" : "Gym app token"}" style="flex:1 1 160px"><button class="btn soft" id="saveGymTok">${tok ? "Update" : "Link"}</button></div>
    ${v ? `<p class="small">${on ? "On vacation now" : "Scheduled"}: ${v.from} to ${v.to}${S.gymVac && v === S.gymVac ? " (from the gym app)" : ""}</p>` : ""}
    <div class="row2" style="gap:8px;margin-top:8px"><div class="field" style="flex:1"><label for="vacFrom">From</label><input type="date" id="vacFrom" value="${esc(m.from || "")}"></div><div class="field" style="flex:1"><label for="vacTo">To</label><input type="date" id="vacTo" value="${esc(m.to || "")}"></div></div>
    <div class="btnrow"><button class="btn soft" id="vacSave">Set dates here</button>${S.vac && S.vac.from ? `<button class="link" id="vacEnd">${onVac() && vacRange() === S.vac ? "End vacation now" : "Clear"}</button>` : ""}</div>
  </section>`;
}
function bindVacSettings() {
  const sv = $("#saveGymTok"); if (sv) sv.onclick = () => { const t = $("#gymTok").value.trim(); if (!t) return toast("Paste the token first"); S.settings.gymTok = t; S.gymErr = 0; save(); toast("Linked. Checking the gym app…"); pullGymVac(true).then(() => render()); };
  const vs = $("#vacSave"); if (vs) vs.onclick = () => { const f = $("#vacFrom").value, t = $("#vacTo").value; if (!f || !t || t < f) return toast("Pick a start and end date"); S.vac = { from: f, to: t }; S.vacAt = Date.now(); save(); syncSoon(); toast("Vacation set. Enjoy it"); render(); };
  const ve = $("#vacEnd"); if (ve) ve.onclick = () => { const v = S.vac, d = today(); S.vac = v && v.from < d && v.to >= d ? { from: v.from, to: addDays(d, -1) } : null; S.vacAt = Date.now(); save(); syncSoon(); toast("Welcome back"); render(); };
}
