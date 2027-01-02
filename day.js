/* ============ The daily loop (v43) ============ */
// Morning play, a one-minute take, one move for real at midday, a ten-second check-in at night, a letter on Sunday.
// Everything here is ADDED to the saved state (S.days, S.takes, S.stories, S.letters). Nothing older is rewritten.
const FULLSCREEN = ["take", "midday", "night", "letter", "judge", "redo", "wrap", "case", "wcase", "cmath", "iv"];
const SKW = { q: "Questions", c: "Communication", e: "Execution", n: "Negotiation", s: "Sales", v: "Have a View" };

/* ---- The avatar: six petals, one per skill. A petal sprouts when you start a skill, grows as you learn it, and flowers when you've mastered it. ---- */
// Each mood gets its own face, so you can tell days apart at a glance: eyes, mouth, brows and a little extra.
const INK = "#10131A";
const eye = (x, ry = 6.5, glint = true) => `<ellipse cx="${x}" cy="73" rx="4.6" ry="${ry}" fill="${INK}"/>${glint ? `<circle cx="${x + 1.6}" cy="${73 - ry * .45}" r="1.5" fill="#fff"/>` : ""}`;
const arcEye = (x, up) => `<path d="M${x - 5} 74 Q${x} ${up ? 67 : 79} ${x + 5} 74" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
const mouth = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const cheeks = `<ellipse class="blush" cx="56" cy="85" rx="5" ry="3" fill="#FF8FA3" opacity=".55"/><ellipse class="blush" cx="94" cy="85" rx="5" ry="3" fill="#FF8FA3" opacity=".55"/>`;
const HEAD = { sharp: "#FFD966", party: "#FFB8CC", good: "#E9ECF2", ok: "#E9ECF2", sleepy: "#C8D2F4", soft: "#B9C3D3", low: "#B9C3D3" };
const star = (x, y) => `<path d="M${x} ${y - 7}l2.1 4.6 5 .5-3.8 3.4 1.1 4.9-4.4-2.6-4.4 2.6 1.1-4.9-3.8-3.4 5-.5z" fill="${INK}"/>`;
const FACE = {
  // Sharp: sparkly eyes, raised brows, big grin, rosy cheeks and a twinkle
  // Sharp: a friendly wink and a wide closed smile on yellow, rosy cheeks, a little twinkle
  sharp: () => `<g class="eyes">${eye(64)}</g>${arcEye(86, true)}${cheeks}${mouth("M61 85 Q75 99 89 85")}<path class="twinkle" d="M110 42l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#FFD966"/>`,
  // Normal: soft round eyes and an easy smile
  good: () => `<g class="eyes">${eye(64)}${eye(86)}</g>${mouth("M65 86 Q75 95 85 86")}`,
  ok: () => `<g class="eyes">${eye(64, 5.5)}${eye(86, 5.5)}</g>${mouth("M67 88 Q75 92 83 88")}`,
  // Tired: droopy lids, a yawn and floating z's
  sleepy: () => `<g><path d="M58 72h12M80 72h12" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M59 66 Q64 63 69 66M81 66 Q86 63 91 66" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".5"/></g><ellipse cx="75" cy="90" rx="5.5" ry="6.5" fill="${INK}"/><g class="zz" fill="none" stroke="#9FB3FF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M104 50h8l-8 9h8"/><path d="M116 34h6l-6 7h6"/></g>`,
  // Rough: worried brows, eyes looking down, a wobbly mouth and a little rain cloud
  soft: () => `<g class="eyes">${eye(64, 4.6, false)}${eye(86, 4.6, false)}</g><path d="M57 65 Q63 63 69 60M81 60 Q87 63 93 65" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>${mouth("M65 91 Q70 87 75 90 Q80 93 85 89")}<path class="tear" d="M90 80 q-3 5 0 7 q3-2 0-7z" fill="#7FB3FF"/><g class="cloud"><path d="M100 40a7 7 0 0 1 13-3 6 6 0 0 1 8 6h-21a5 5 0 0 1 0-3z" fill="#B8C2D6"/><path class="drop" d="M108 49q-2 4 0 5q2-1 0-5zM115 49q-2 4 0 5q2-1 0-5z" fill="#7FB3FF"/></g>`,
  low: () => `<g class="eyes">${eye(64, 4.6, false)}${eye(86, 4.6, false)}</g>${mouth("M67 91 Q75 87 83 91")}`,
  // Celebrating: happy closed eyes, open laugh and confetti
  party: () => `<g>${arcEye(64, true)}${arcEye(86, true)}</g>${cheeks}<path d="M62 83 Q75 102 88 83 Z" fill="${INK}"/><g class="confetti">${[[30, 40, "var(--q)"], [118, 36, "var(--c)"], [24, 96, "var(--n)"], [126, 100, "var(--s)"], [74, 14, "var(--v)"]].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="6" height="6" rx="1.5" fill="${c}" style="animation-delay:${i * .25}s"/>`).join("")}</g>`
};
function growth(k) {
  const all = IX.lib.filter(t => t.sk === k), got = all.filter(t => S.learned[t.id]), mas = got.filter(t => isMastered(S.mem[t.id]));
  return { got: got.length, all: all.length, f: all.length ? got.length / all.length : 0, bloom: got.length === all.length && mas.length >= all.length * .6 };
}
function flowerSvg(x, y, s) {
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><g fill="#FFF6DF" stroke="var(--bg)" stroke-width="1">${[0, 1, 2, 3, 4].map(a => `<path d="M0 0C-6.4 -3 -6.6 -11 0 -13C6.6 -11 6.4 -3 0 0Z" transform="rotate(${a * 72})"/>`).join("")}</g><circle r="3.4" fill="var(--e)"/></g>`;
}
let petSpin = 0;
// Today's face: party once the play is done (unless it's a rough day), otherwise the mood you picked.
function todayFace() {
  const d = today(), m = dayOf(d).m, done = !!S.log[d], resume = S.cur && S.cur.date === d && !S.cur.finished;
  return done && !resume && m !== 3 ? "party" : m != null ? ["sharp", "good", "sleepy", "soft"][m] : daySince() >= 3 ? "sleepy" : "good";
}
const miniFace = mood => `<svg class="mini" width="30" height="30" viewBox="38 38 74 74" aria-hidden="true"><circle cx="75" cy="75" r="33" fill="${HEAD[mood] || HEAD.good}"/>${(FACE[mood] || FACE.good)()}</svg>`;
function pet(mood = "good", size = 88, tap = false) {
  const face = (FACE[mood] || FACE.good)();
  let petals = "", flowers = "";
  ORDER.forEach((k, i) => {
    const g = growth(k); if (!g.got) return;
    const a = -Math.PI / 2 + i * Math.PI / 3, e = Math.sqrt(g.f), r = 12 + 18 * e, d = 33 + 3 * e;
    petals += `<circle cx="${(75 + Math.cos(a) * d).toFixed(1)}" cy="${(75 + Math.sin(a) * d).toFixed(1)}" r="${r.toFixed(1)}" fill="var(--${k})" fill-opacity="${(.55 + .35 * e).toFixed(2)}"/>`;
    if (g.bloom) flowers += flowerSvg(75 + Math.cos(a) * 54, 75 + Math.sin(a) * 54, .8);
  });
  const svg = `<svg class="pet mood-${mood}" width="${size}" height="${size}" viewBox="0 0 150 150" aria-hidden="true"><g class="petals" style="transform:rotate(${petSpin * 60}deg)">${petals}${flowers}</g><circle class="head" cx="75" cy="75" r="33" fill="${HEAD[mood] || HEAD.good}"/><g class="face">${face}</g></svg>`;
  return tap ? `<button class="petbtn" data-pet aria-label="Say hi">${svg}</button>` : svg;
}
// What the flower says when you poke it. It picks a line that fits the moment (mood, time, streak, how you're growing), never the same one twice in a row.
const PET_SAYS = {
  any: ["Hey. That tickles.", "Wheee.", "I'm a flower. What's your excuse?", "Again.", "Dizzy. Worth it.", "Boop received.", "I photosynthesise. You practise. Deal?",
    "Ask me a question. Wait, I can't talk back. Ask someone real.", "You poke, I spin. It's a whole system.", "I've been rooting for you.", "One good question beats ten good answers.",
    "Say less, mean more.", "Plot twist: the next meeting is your practice round.", "I don't have hands, so you do the hard part.", "Every petal here is something you learned.",
    "Have a view. Hold it loosely.", "You know what's sexy? A clear ask.", "Pause. Then answer. Like a pro.", "Small reps. Big you.", "I'm not dizzy, the room is."],
  morning: ["Morning. Coffee first, wisdom second.", "Early bird gets the reps.", "Today's question: what's the one thing?"],
  evening: ["Evening. One move used for real today?", "Wind down. Tomorrow-you is watching.", "Night check-in is ten seconds. Just saying."],
  sharp: ["Look at you. Go break something (a record).", "Sharp mode: someone's getting a great question today.", "Energy's high. Spend it on the hard thing."],
  good: ["Normal is underrated. Steady wins.", "Solid day. Let's stack a rep."],
  sleepy: ["Two easy questions. That's it. Then nap.", "Tired brains still count. Small rep.", "Yawn... no, you yawn."],
  soft: ["Rough day? I'm just happy you showed up.", "Go easy. Text someone you like.", "Nothing to prove today. You're allowed to be a plant."],
  party: ["Done for today. Show-off.", "Petals up. That's a wrap.", "You did the thing. I'm doing a lap."],
  streak: n => [`${n} days in a row. Don't make it weird.`, `Streak: ${n}. I'm keeping count, obviously.`],
  bloom: ["You've got a full bloom now. I'm basically a bouquet.", "A whole flower out of a skill. Respect."]
};
let petLast = "";
function petLine(mood) {
  const hr = new Date().getHours(), st = typeof streak === "function" ? streak() : 0, blooms = ORDER.some(k => growth(k).bloom);
  let pool = [...PET_SAYS.any, ...(PET_SAYS[mood] || [])];
  if (hr < 11) pool.push(...PET_SAYS.morning); if (hr >= 19) pool.push(...PET_SAYS.evening);
  if (st >= 3) pool.push(...PET_SAYS.streak(st)); if (blooms) pool.push(...PET_SAYS.bloom);
  pool = pool.filter(x => x !== petLast); petLast = pool[Math.floor(Math.random() * pool.length)]; return petLast;
}
// Poke: squash-and-bounce, petals spin, a speech bubble pops up over the flower.
function bindPet() {
  const p = $("[data-pet]"); if (!p) return;
  p.onclick = () => {
    petSpin++; const svg = p.querySelector(".pet"), g = p.querySelector(".petals");
    if (g) g.style.transform = `rotate(${petSpin * 60}deg)`;
    if (svg) { svg.classList.remove("poke"); void svg.getBBox(); svg.classList.add("poke"); clearTimeout(bindPet.p); bindPet.p = setTimeout(() => svg.classList.remove("poke"), 600); }
    const mood = ((svg && svg.getAttribute("class")) || "").match(/mood-(\w+)/); const line = petLine(mood ? mood[1] : "good");
    let b = p.querySelector(".petsay"); if (!b) { b = document.createElement("span"); b.className = "petsay"; b.setAttribute("role", "status"); p.appendChild(b); }
    b.textContent = line; b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
    clearTimeout(bindPet.t); bindPet.t = setTimeout(() => b.classList.remove("show"), 3200);
  };
}

/* ---- How you are today: sets how hard the play is. The week's skill never changes. ---- */
const MOODS = ["Sharp", "Normal", "Tired", "Rough"];
const dayOf = d => (S.days || {})[d] || {};
const setDay = (d, patch) => { S.days = S.days || {}; S.days[d] = Object.assign({}, S.days[d], patch); save(); syncSoon(); };
const isRest = d => !!dayOf(d).rest || (typeof onVac === "function" && onVac(d)); // vacation days never break the streak
const nightDay = () => new Date().getHours() < 4 ? addDays(today(), -1) : today(); // a check-in after midnight belongs to the day before
const nightsBack = n => Array.from({ length: n }, (_, i) => dayOf(addDays(today(), -i - (dayOf(today()).n ? 0 : 1))).n);
const lowRun = () => { const a = nightsBack(3); return a.every(x => x && x <= 2); };
function moodItem(m) {
  const fs = focusSkill();
  if (m === 0) { // Sharp: a situation that mixes skills, if one is open to you
    const c = QUEUE.find(q => q.type === "challenge" && qAvail(q) && (!fs || CH(q.id).sk.includes(fs)) && CH(q.id).sk.every(k => skLearned(k) > 0));
    if (c) return c;
  }
  if (m === 2) { // Tired: two quick questions you've seen before
    const ids = Object.keys(S.reviews).filter(id => T(id) && S.learned[id]), rank = id => (T(id).sk === fs ? 0 : 1) + dayHash(today() + id) % 100 / 100;
    const revs = ids.sort((a, b) => rank(a) - rank(b)).slice(0, 2);
    if (revs.length) return { type: "light", id: revs[0], revs };
  }
  return nextItem();
}
function finishLight() {
  const d = today(), it = sess.item;
  S.log[d] = (S.log[d] || 0) + 1;
  S.history.push({ d, type: "light", id: it.id, xp: sess.gained, score: null, kind: sess.kind, at: Date.now(), u: uid() });
  S.xp = deriveXP(); sess.finished = true; syncSoon();
}
const daySince = () => { const ks = Object.keys(S.log).sort(); return ks.length ? dayGap(ks[ks.length - 1], today()) : 0; };

function todayView() {
  const now = new Date(), hr = now.getHours(), d = today(), day = dayOf(d), m = day.m;
  const done = !!S.log[d], resume = S.cur && S.cur.date === d && !S.cur.finished ? S.cur : null;
  const item = resume ? resume.item : moodItem(m), sks = itemSkills(item), fs = focusSkill(), k = fs || sks[0];
  const away = daySince();
  const hello = done && !resume && m !== 3 ? "Look at you go" : m === 0 ? "Look who's sharp" : m === 2 ? "Oof. Long night?" : m === 3 ? "Go easy today" : away >= 3 ? "Oh hey, you're back" : hr < 12 ? "Morning, you" : hr < 17 ? "Hey, you" : "Evening, you";
  const face = todayFace();
  const focusDay = fs && S.focus ? Math.min(FOCUS_DAYS, dayGap(S.focus.start, d) + 1) : 0;
  const label = fs ? `${SKW[fs]} week, day ${focusDay}` : SKW[k];
  const rest = m === 3 && !done && !resume;
  let hero;
  if (rest) hero = `<div class="dhtop"><i></i><span>${label.split(",")[0]} can wait</span></div><h2>Message someone you like and make a plan</h2><p>A person will help more than a lesson would.${day.rest ? "" : " Your streak is safe."}</p>
      ${day.rest ? `<p><b>Good. That's today done.</b></p>` : `<button class="btn go" data-rest>I'll text someone</button>`}<button class="link" data-anyway>Do a play anyway</button>`;
  else if (done && !resume) { const nx = nextItem(); hero = `<div class="dhtop"><i></i><span>${label}</span></div><h2>Today's play is done</h2><p>Next up: ${esc(itemTitle(nx))}.</p>
      <button class="btn go" data-bonus>One more? Show-off.</button>${nx.redo && pathNext() >= 0 ? `<button class="link" data-newtopic="bonus">Learn a new topic instead</button>` : ""}`; }
  else {
    const n = lastNote(x => x.id === item.id), mins = item.type === "light" ? "2 min" : item.type === "test" ? "15 min" : item.type === "challenge" ? "8 min" : "5 min";
    const why = item.type === "light" ? "The hard one can wait until tomorrow." : n ? `Last time you noted: “${n.note}”` : m === 0 && item.type === "challenge" ? "You're sharp, so this one mixes skills." : item.redo ? "You've met this one before. New situation, same move." : (nextUpInfo() || {}).tip && !resume && m == null ? nextUpInfo().tip : "One idea, one quick check, one go at it.";
    const cross = !resume && item.type !== "light" && !sks.includes(k);
    hero = `<div class="dhtop"><i></i><span>${label}</span><em>${mins}</em></div><h2>${item.type === "light" ? "Easy mode: two questions you already know" : esc(itemTitle(item))}</h2><p>${esc(why)}</p>
      <p class="dhmeta">${resume ? "Saved where you left off" : item.type === "light" ? "Counts for your streak" : itemLabel(item)}${cross ? " · " + sks.map(s => SK[s].name).join(" + ") : ""}</p>
      <button class="btn go" data-start>${resume ? "Carry on" : m === 0 ? "Bring it on" : m === 2 ? "Fine, two minutes" : "Let's go"}</button>
      ${!resume && item.redo && pathNext() >= 0 ? `<button class="link" data-newtopic="daily">Learn a new topic instead</button>` : ""}`;
  }
  const vac = onVac(d);
  if (vac && !resume && !vacPlayToday()) hero = travelHero();
  const tk = (S.takes || []).some(t => t.d === d && !t.gone), mv = loggedToday(), nt = day.n;
  const row = (go, when, what, dn, t) => `<button class="later ${dn ? "done" : ""}" data-go="${go}"><span>${when}</span><b>${what}</b><em>${dn ? "Done ✓" : t}</em></button>`;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  const wk = weekStart(), change = (S.letters || {})[wk];
  return `<header class="dayhead"><div><div class="sub">${now.toLocaleDateString(undefined, { weekday: "long" })} · ${streak()}-day streak</div><h1>${vac ? (hr < 12 ? "Holiday morning" : "Holiday mode") : hello}</h1></div>${pet(face, 92, true)}</header>
  ${vacBanner()}
  ${syncBroken() ? `<button class="surprise warn" data-tab="settings"><span>☁️</span><span><b>Your backup stopped</b><small>GitHub rejected the key. Tap to reconnect.</small></span><span class="go">Fix</span></button>` : ""}
  <div class="moods moodpick" role="group" aria-label="How are you today?">${MOODS.map((l, i) => `<button data-mood="${i}" aria-pressed="${m === i}" class="${m === i ? "on" : ""}">${miniFace(["sharp", "good", "sleepy", "soft"][i])}<span>${l}</span></button>`).join("")}</div>
  <section class="dayhero" style="--k:var(--${rest ? "s" : k})">${hero}</section>
  ${lowRun() && m !== 3 ? `<section class="panel"><b>A few low days in a row.</b><p class="small">Who could you call today? If it keeps up, talk to someone you trust or a professional.</p></section>` : ""}
  ${letterReady() ? `<button class="surprise" data-go="letter"><span>💌</span><span><b>Your Sunday letter</b><small>How the week really went</small></span><span class="go">Read</span></button>` : ""}
  ${vac ? "" : surpriseDoneRow()}
  <section class="laters"><h3>Later today</h3>
    ${ivTodayRow()}
    ${vac || ivActive() ? "" : row("case", "Any time", S.liveCase ? "Log your live round" : "Case of the day", caseDoneToday() && !S.liveCase, S.liveCase ? "10 sec" : caseMode() === "quick" ? "3 min" : "5–8 min")}
    ${isWeekend() && !vac ? row("wcase", "Weekend", "30-minute case, if you like", longDoneThisWeekend(), "30 min") : ""}
    ${vac ? "" : row("take", "Any time", "Give your take", tk, takeCarried() ? "From " + fmtDay(S.takeCur.from) : "1 min")}
    ${vac ? "" : row("midday", "Midday", "Use one move for real", !!(mv && mv.r), "1 min")}
    ${weekendRows(vac)}
    ${row("night", "Night", "One-tap check-in", !!nt, "10 sec")}</section>
  ${vac ? "" : surprisePop()}
  ${planStrip()}
  ${change && change.y ? `<p class="small muted">This week's change: ${esc(change.c)}</p>` : ""}
  ${!isStandalone() && ios ? `<div class="install"><b>Install on your iPhone</b><p class="small muted">In Safari, tap Share, then "Add to Home Screen".</p></div>` : ""}`;
}
// Weekly extras and a surprise you put off sit in the Later today list as rows, not cards, so nothing stacks.
function weekendRows(vac) {
  const when = isWeekend() ? "Weekend" : "This week", n = redoReady() ? redoList().length : 0;
  return (replayDue() ? `<button class="later" data-replay><span>${when}</span><b>Replay your week</b><em>2 min</em></button>` : "")
    + (n ? `<button class="later" data-go="redo"><span>${when}</span><b>Misses redo</b><em>${n} · ${Math.max(1, Math.round(n * .5))} min</em></button>` : "")
    + (!vac && surpriseReady() && S.surpPop === today() ? `<button class="later waiting" data-surprise><span>Waiting</span><b>Surprise situation</b><em>1 min</em></button>` : "");
}
// The surprise pops up once, the first time you open the app after its random time. Not now drops it into the list.
function surprisePop() {
  if (!surpriseReady() || S.surpPop === today() || wrapAutoDue()) return "";
  return `<div class="spop" role="dialog" aria-label="Surprise situation"><div class="spcard"><div class="eyebrow">⚡ Surprise</div><h3>Something just came up</h3><p class="small muted">60 seconds, from what you've covered</p>
    <button class="btn go" data-spgo>Go</button><button class="link" data-splater>Not now</button></div></div>`;
}
// The monthly wrap opens by itself once, the first time you open the app in the new month. After that it lives under You.
const wrapAutoDue = () => { const k = wrapDue(); return !!(k && monthDays(k).length && !(S.wrapsSeen || {})[k]); };
let wrapAutoTried = false;
function go(v) { view = v; if (v === "take" && takeDraft && takeDraft.d !== today()) takeDraft = null; // today's take (and a half-done answer) stays put all day
  if (v === "night") nightDraft = null; render(); scrollTo(0, 0); }
function bindDay() {
  bindPet(); bindRecheck(); bindVacation();
  if (view === "today" && !wrapAutoTried && wrapAutoDue()) { wrapAutoTried = true; setTimeout(() => openWrap(wrapDue()), 250); }
  const spg = $("[data-spgo]"); if (spg) spg.onclick = () => { S.surpPop = today(); save(); syncSoon(); startSession("practice", surpriseItem()); };
  const spl = $("[data-splater]"); if (spl) spl.onclick = () => { S.surpPop = today(); save(); syncSoon(); render(); };
  $$("[data-ivhub]").forEach(b => b.onclick = () => { ivHubU = b.dataset.ivhub; ivPanel = null; go("iv"); });
  $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  $$("[data-mood]").forEach(b => b.onclick = () => { const i = +b.dataset.mood; petSpin++; setDay(today(), { m: dayOf(today()).m === i ? null : i, mAt: Date.now() }); const y = scrollY; render(); scrollTo(0, y); });
  const r = $("[data-rest]"); if (r) r.onclick = () => { setDay(today(), { rest: true, mAt: Date.now() }); render(); toast("Good call."); };
  const a = $("[data-anyway]"); if (a) a.onclick = () => { setDay(today(), { m: 2, mAt: Date.now() }); render(); };
}
const closeBar = (to = "today", label = "Close") => `<button class="link closebar" data-go="${to}">${label}</button>`;

/* ---- A take: say what you think and how sure you are. It comes back later so you learn how good your calls are. ---- */
// [question, days until it's checked]. 0 = an opinion, asked again in 60 days to see if you've changed your mind.
const TAKES = [
  ["Will most banks let AI agents act without a human sign-off by the end of 2027?", 370], ["Will you do at least three live mocks in the next 30 days?", 30],
  ["Is a great demo worth more than a great document?", 0], ["Will an AI model you use every day be replaced by a better one within 60 days?", 60],
  ["Should every team have to measure its AI before launching it?", 0], ["Will you practise on at least five of the next seven days?", 7],
  ["Would you rather ship something rough this week than something polished next month?", 0], ["Will your phone screen time be lower next week than this week?", 7],
  ["Is most work that could be automated not worth doing in the first place?", 0], ["Will someone ask you \"what do you think?\" at work in the next seven days?", 7],
  ["Is specialising a better bet than being a generalist right now?", 0], ["Will chat still be the main way people use AI in a year?", 365],
  ["Should you tell people when AI helped you write something?", 0], ["Will you use a move from this app with a real person three times in the next two weeks?", 14],
  ["Is it better to be early and wrong than late and right?", 0], ["Will your average play score be higher in 30 days than it is today?", 30],
  ["Do most meetings need a decision to be worth having?", 0], ["Will a new AI company become a household name within six months?", 180],
  ["Is an AI answer that's right 95% of the time good enough for a bank?", 0], ["Will you go to the gym at least four times in the next seven days?", 7],
  ["Should a product say no to its loudest users?", 0], ["Will you finish something you've been putting off within seven days?", 7],
  ["Is remote work worse for people early in their career?", 0], ["Will most of the apps on your phone have an AI assistant in them within a year?", 365],
  ["Is it a mistake to launch without knowing how you'll measure success?", 0], ["Will your next presentation go better than you expect?", 30],
  ["Do people buy because of features?", 0], ["Will you talk to someone new this week for more than five minutes?", 7],
  ["Is a small loyal audience better than a big casual one?", 0], ["Will you still like this week's biggest decision in 30 days?", 30],
  ["Should companies build their own AI tools rather than buy them?", 0], ["Will voice replace typing for most of what you ask AI within a year?", 365],
  ["Is taste harder to learn than coding?", 0], ["Will you sleep seven hours or more on at least five of the next seven nights?", 7],
  ["Is it better to manage people or to own a product?", 0], ["Will an AI tool save you at least two hours in the next seven days?", 7],
  ["Should you always give your opinion before you hear your manager's?", 0], ["Will you have told five work stories out loud within 30 days?", 30],
  ["Are most dashboards never used after the first month?", 0], ["Will the biggest AI story of the week be forgotten in 30 days?", 30],
  ["Is being liked more useful than being right at work?", 0], ["Will you ship one fix to something you've built in the next 14 days?", 14]
];
let takeDraft = null;
const takesLive = () => (S.takes || []).filter(t => !t.gone);
// Today's question stays until you answer it or ask for another, so a day you skip rolls it over to tomorrow.
function pickTake() {
  const used = new Set(takesLive().map(t => t.q)), pool = TAKES.filter(t => !used.has(t[0])), a = pool.length ? pool : TAKES;
  const cur = S.takeCur && a.find(t => t[0] === S.takeCur.q); if (cur) return cur;
  const t = a[dayHash("take" + today()) % a.length]; S.takeCur = { q: t[0], from: today() }; save(); return t;
}
function nextTake() {
  const used = new Set(takesLive().map(t => t.q)), a = TAKES.filter(t => !used.has(t[0]) && (!S.takeCur || t[0] !== S.takeCur.q)), b = a.length ? a : TAKES;
  S.skipN = (S.skipN || 0) + 1; const t = b[(dayHash("take" + today()) + S.skipN) % b.length]; S.takeCur = { q: t[0], from: today() }; save();
}
const takeCarried = () => !!(S.takeCur && S.takeCur.from < today() && !(S.takes || []).some(t => t.q === S.takeCur.q));
function takeView() {
  const done = takesLive().find(t => t.d === today());
  if (!takeDraft) takeDraft = done ? { d: today(), saved: done } : { d: today(), skip: 0, own: false, q: "", days: 30, a: null, sure: 70, why: "", saved: null };
  const D = takeDraft;
  if (D.saved) { const t = D.saved; return `${closeBar()}<div class="petmid">${pet("sharp", 132, true)}</div>
    <section class="panel"><b class="big2">Locked in: ${t.a}, ${t.sure}% sure</b><p>No take-backs. ${t.op ? `I'll ask again around ${fmtDay(t.check)} and see if you still agree with yourself.` : `I'll ask on ${fmtDay(t.check)} and we'll see who was right.`}</p></section>
    ${t.q ? `<p class="small muted">${esc(t.q)}</p>` : ""}<p class="muted">Next time someone asks "What do you think?", you're already armed.</p><button class="btn go wide" data-go="today">Done</button><button class="link" data-tkmore>Give another one</button>`; }
  const t = pickTake();
  return `${closeBar()}<header><div class="sub">Hot take, 1 minute</div>${D.own ? `<h1>What's your call?</h1>` : `<h1>${esc(t[0])}</h1>`}</header>
  ${done ? `<p class="small muted">You've given one today. More is fine.</p>` : !D.own && takeCarried() ? `<p class="small muted">Rolled over from ${fmtDay(S.takeCur.from)}. Still waiting on your call.</p>` : ""}
  ${D.own ? `<textarea id="tkQ" rows="2" aria-label="Your prediction, as a yes or no question" placeholder="A yes or no question. Something from a podcast, work or life.">${esc(D.q)}</textarea>
    <div class="field"><label for="tkDays">Check it in</label><select id="tkDays">${[[7, "A week"], [30, "A month"], [90, "Three months"], [365, "A year"]].map(([n, l]) => `<option value="${n}" ${D.days === n ? "selected" : ""}>${l}</option>`).join("")}</select></div>` : ""}
  <div class="yn" role="group" aria-label="Your answer">${["Yes", "No"].map(x => `<button data-tka="${x}" aria-pressed="${D.a === x}" class="${D.a === x ? "on" : ""}">${x}</button>`).join("")}</div>
  <div><div class="row2"><b>How sure are you?</b><span class="sure" id="tkSure">${D.sure}%</span></div>
    <input type="range" id="tkR" min="50" max="100" step="5" value="${D.sure}" aria-label="How sure are you"><div class="row2 small muted"><span>Coin flip</span><span>Certain</span></div></div>
  <div class="field"><label for="tkWhy">Say why in 30 seconds</label><textarea id="tkWhy" rows="3" placeholder="Tap the mic on your keyboard and talk. Umms are free.">${esc(D.why)}</textarea></div>
  <button class="btn go wide" data-tksave ${D.a ? "" : "disabled"}>Save my take</button>
  <div class="row2">${D.own ? `<button class="link" data-tkown>Give me a question instead</button>` : `<button class="link" data-tkskip>Another question</button><button class="link" data-tkown>Use my own</button>`}</div>`;
}
function bindTake() {
  bindPet(); $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  const more = $("[data-tkmore]"); if (more) more.onclick = () => { takeDraft = { d: today(), skip: 0, own: false, q: "", days: 30, a: null, sure: 70, why: "", saved: null }; render(); scrollTo(0, 0); };
  const D = takeDraft; if (!D || D.saved) return;
  const keep = () => { const w = $("#tkWhy"), q = $("#tkQ"), n = $("#tkDays"); if (w) D.why = w.value; if (q) D.q = q.value; if (n) D.days = +n.value; };
  const again = () => { keep(); const y = scrollY; render(); scrollTo(0, y); };
  $$("[data-tka]").forEach(b => b.onclick = () => { D.a = b.dataset.tka; again(); });
  const r = $("#tkR"); r.oninput = () => { D.sure = +r.value; $("#tkSure").textContent = D.sure + "%"; };
  const sk = $("[data-tkskip]"); if (sk) sk.onclick = () => { D.a = null; nextTake(); again(); };
  $("[data-tkown]").onclick = () => { keep(); D.own = !D.own; D.a = null; again(); };
  $("[data-tksave]").onclick = () => {
    keep(); const b = pickTake(), q = D.own ? D.q.trim() : b[0];
    if (!q) return toast("Write your question first");
    const op = !D.own && !b[1], t = { u: uid(), d: today(), q, a: D.a, sure: D.sure, why: D.why.trim(), op, check: addDays(today(), D.own ? D.days : b[1] || 60), res: null, at: Date.now(), mt: Date.now() };
    S.takes = S.takes || []; S.takes.push(t); D.saved = t; if (S.takeCur && S.takeCur.q === q) S.takeCur = null; petSpin += 2; save(); syncSoon(); render(); scrollTo(0, 0);
  };
}

/* ---- Your judgment ---- */
const callsDue = () => takesLive().filter(t => !t.res && t.check <= today()).sort((a, b) => a.check > b.check ? 1 : -1);
let judged = null;
function judgeView() {
  const due = callsDue(), t = due[0], res = takesLive().filter(x => x.res === "right" || x.res === "wrong");
  const B = [["50 to 60%", 50, 60], ["65 to 80%", 65, 80], ["85% or more", 85, 100]].map(([l, a, b]) => { const xs = res.filter(x => x.sure >= a && x.sure <= b); return { l, n: xs.length, hit: xs.length ? Math.round(xs.filter(x => x.res === "right").length / xs.length * 100) : 0, said: xs.length ? Math.round(xs.reduce((s, x) => s + x.sure, 0) / xs.length) : (a + b) / 2 }; });
  const hit = res.length ? res.filter(x => x.res === "right").length / res.length * 100 : 0, said = res.length ? res.reduce((s, x) => s + x.sure, 0) / res.length : 0, gap = Math.round(said - hit);
  const next = takesLive().filter(x => !x.res && x.check > today()).sort((a, b) => a.check > b.check ? 1 : -1).slice(0, 6);
  return `${closeBar("progress", "Back")}<header><div class="sub">Your judgment</div><h1>Were you right, though?</h1></header>
  ${t ? `<section class="dayhero" style="--k:var(--v)"><div class="dhtop"><i></i><span>Ready to check</span>${due.length > 1 ? `<em>${due.length - 1} more</em>` : ""}</div><h2>${esc(t.q)}</h2><p>You said ${t.a}, ${t.sure}% sure.${t.why ? ` “${esc(t.why)}”` : ""}</p>
    <div class="tri">${t.op ? `<button data-res="same">Still ${t.a}</button><button data-res="changed">Changed my mind</button>` : `<button data-res="right">I was right</button><button data-res="wrong">I was wrong</button><button class="ghost" data-res="early">Too early</button>`}</div></section>`
    : judged ? `<section class="panel"><b class="big2">${{ right: "Called it.", wrong: "Useful miss.", same: "Consistent.", changed: "Good. That's what thinking is for.", early: "No problem. I'll ask again." }[judged]}</b></section>` : ""}
  <section class="panel"><h3>When you say you're sure, are you?</h3>${res.length ? B.map(b => `<div class="cal"><span>${b.l}</span><div class="calb"><i style="width:${b.hit}%"></i>${b.n ? `<u style="left:${b.said}%"></u>` : ""}</div><b>${b.n ? b.hit + "%" : "–"}</b></div>`).join("") + `<p>${res.length < 10 ? `${res.length} checked so far. It means more after 10.` : gap > 8 ? `You're right less often than you expect. Shave about ${gap} points off.` : gap < -8 ? "You're right more often than you think. Back yourself." : "Your confidence matches reality. That's rare."}</p><p class="small muted">The bar is how often you were right. The line is what you predicted.</p>` : `<p class="small muted">Shows up once your first call has been checked.</p>`}</section>
  <section class="panel"><h3>Coming up</h3>${next.length ? next.map(x => `<div class="noterow row2"><span>${esc(x.q)}<small> ${fmtDay(x.check)}</small></span><b style="white-space:nowrap">${x.a} ${x.sure}%</b></div>`).join("") : `<p class="small muted">No open calls. Give a take and it lands here.</p>`}</section>
  <button class="btn soft wide" data-go="take">Give a take</button>`;
}
function bindJudge() {
  $$("[data-go]").forEach(b => b.onclick = () => { judged = null; go(b.dataset.go); });
  $$("[data-res]").forEach(b => b.onclick = () => { const t = callsDue()[0], r = b.dataset.res; if (!t) return; judged = r; if (r === "early") t.check = addDays(today(), 14); else { t.res = r; t.resD = today(); } t.mt = Date.now(); save(); syncSoon(); render(); });
}

/* ---- Midday: use one move with a real person, or make a moment ---- */
// Dice faces for the "roll again" button: 1 to 6 pips.
const PIPS = ["M12 12h.01", "M8.5 8.5h.01M15.5 15.5h.01", "M8.5 8.5h.01M12 12h.01M15.5 15.5h.01", "M8.5 8.5h.01M15.5 8.5h.01M8.5 15.5h.01M15.5 15.5h.01", "M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01", "M8.5 8h.01M15.5 8h.01M8.5 12h.01M15.5 12h.01M8.5 16h.01M15.5 16h.01"];
function middayView() {
  const mv = currentMove(), sk = focusSkill() || (mv ? T(mv.id).sk : "q"), lg = loggedToday();
  return `${closeBar()}<header class="dayhead"><div><div class="sub">Midday</div><h1>${lg && lg.r === "used" ? "Look at you, out in the world" : "Too quiet? Let's cause something."}</h1></div>${pet(lg && lg.r === "used" ? "sharp" : "good", 84, true)}</header>
  ${movePanel()}
  ${lg && lg.r ? "" : currentMove() && !(S.midAlt === today()) ? `<button class="link" data-midalt>No moment for this today? Roll a different one</button>` : `<section class="panel idea ${currentMove() ? "alt" : ""}" style="--k:var(--${sk})"><div class="skl">${currentMove() ? "Instead of today's move" : SKW[sk] + ", for real"}</div><p class="ideat" id="ideat">${esc(makePrompt(sk))}</p><button class="roll" data-makeother aria-label="Roll a different one"><svg class="die" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path class="pips" d="${PIPS[(S.makeN || 0) % 6]}" stroke-width="3" stroke-linecap="round"/></svg>Roll again</button></section>`}
  <button class="btn soft wide" data-go="today">${lg && lg.r ? "Done" : "Back to today"}</button>`;
}
function bindMidday() { bindPet(); $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go)); bindMoves(); bindPlanToday();
  const ma = $("[data-midalt]"); if (ma) ma.onclick = () => { S.midAlt = today(); save(); render(); const t = $("#ideat"); if (t) t.scrollIntoView({ behavior: "smooth", block: "center" }); }; }

/* ---- Night: one number and a tag or two ---- */
const TAGS = ["Quiet day", "Saw friends", "Family", "Gym", "Presented", "Built something", "Late night", "Alone a lot"];
let nightDraft = null;
function nightView() {
  const d = nightDay(), x = dayOf(d);
  if (!nightDraft) nightDraft = { n: x.n || 0, tags: (x.tags || []).slice(), note: x.note || "", open: !!x.note };
  const D = nightDraft, mv = loggedToday(), needMove = d === today() && S.move && !(mv && mv.r);
  const next = !D.n ? "Pick a number and I'll plan around it." : D.n <= 2 ? "Thanks for telling me. Tomorrow starts light." : D.n === 3 ? "Your usual five minutes." : "Sleep well and pick Sharp. I've got a hard one for you.";
  return `${closeBar()}<header class="dayhead"><div><div class="sub">${d === today() ? "Tonight" : "Yesterday"}</div><h1>How was today?</h1></div>${pet(D.n ? ["low", "soft", "ok", "good", "sharp"][D.n - 1] : "good", 92, true)}</header>
  <div><div class="nights" role="group" aria-label="How was today, 1 to 5">${[1, 2, 3, 4, 5].map(i => `<button data-n="${i}" aria-pressed="${D.n === i}" class="${D.n === i ? "on" : ""}" style="height:${64 + (i - 1) * 19}px">${i}</button>`).join("")}</div><div class="row2 muted small" style="margin-top:8px"><span>Rough</span><span>Great</span></div></div>
  <div><b>What was in it?</b><div class="rpchips">${TAGS.map((t, i) => `<button data-tag="${i}" aria-pressed="${D.tags.includes(t)}" class="${D.tags.includes(t) ? "on" : ""}">${t}</button>`).join("")}${D.open ? "" : `<button class="nnote-btn" data-nnote>💬 Add a note</button>`}</div>
  ${D.open ? `<div class="nbubble"><textarea id="nnote" rows="3" maxlength="500" placeholder="Anything else about today? What happened, who, how it felt…">${esc(D.note)}</textarea></div>` : ""}</div>
  ${needMove ? `<div><b>Did you use today's move?</b><p class="small muted">${esc(T(S.move.id) ? T(S.move.id).t : "")}</p><div class="rpchips"><button data-mvlog="used">Used it</button><button data-mvlog="missed">Missed the moment</button><button data-mvlog="none">No chance</button></div></div>` : ""}
  <section class="panel"><b>Tomorrow</b><p>${next}</p></section>
  <button class="btn go wide" data-nsave ${D.n ? "" : "disabled"}>Good night</button>`;
}
function bindNight() {
  bindPet(); $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  const D = nightDraft, again = () => { const y = scrollY; render(); scrollTo(0, y); };
  $$("[data-n]").forEach(b => b.onclick = () => { D.n = +b.dataset.n; again(); });
  $$("[data-tag]").forEach(b => b.onclick = () => { const t = TAGS[+b.dataset.tag]; D.tags = D.tags.includes(t) ? D.tags.filter(x => x !== t) : D.tags.concat(t); again(); });
  const nb = $("[data-nnote]"); if (nb) nb.onclick = () => { D.open = true; again(); const t = $("#nnote"); if (t) t.focus(); };
  const ta = $("#nnote"); if (ta) { const fit = () => { ta.style.height = "auto"; ta.style.height = Math.min(220, ta.scrollHeight) + "px"; }; fit(); ta.oninput = () => { D.note = ta.value; fit(); }; }
  bindMoves();
  $("[data-nsave]").onclick = () => { setDay(nightDay(), { n: D.n, tags: D.tags, note: (D.note || "").trim(), nAt: Date.now() }); go("today"); toast(D.n <= 2 ? "Thanks for telling me. Sleep well." : "Good night."); };
}

/* ---- Sunday letter ---- */
const letterWeek = () => { const wd = new Date().getDay(); return wd === 1 ? addDays(weekStart(), -7) : weekStart(); };
const letterReady = () => { const wd = new Date().getDay(); return (wd === 0 || wd === 1) && !(S.letters || {})[addDays(letterWeek(), 7)]; };
function letterData() {
  const ws = letterWeek(), ds = Array.from({ length: 7 }, (_, i) => addDays(ws, i)).filter(d => d <= today()), inW = d => ds.includes(d);
  const played = ds.filter(d => S.log[d]), missed = ds.filter(d => !S.log[d] && !isRest(d) && d !== today()), nights = ds.map(d => dayOf(d).n).filter(Boolean);
  const best = S.history.filter(h => inW(h.d) && h.score >= 4 && (T(h.id) || CH(h.id))).sort((a, b) => b.score - a.score)[0], low = S.history.filter(h => inW(h.d) && h.score > 0 && h.score <= 2 && (T(h.id) || CH(h.id)))[0];
  const used = moveLogs().filter(h => inW(h.d) && h.r === "used").length, reps = repsOf(null, ds[0], ds[ds.length - 1]), wd = d => new Date(d + "T12:00:00").toLocaleDateString(undefined, { weekday: "long" });
  const title = h => itemTitle({ type: T(h.id) ? "learn" : "challenge", id: h.id }), avg = nights.length ? nights.reduce((a, b) => a + b, 0) / nights.length : 0;
  const call = takesLive().filter(t => t.resD && inW(t.resD) && !t.op).pop(), open = takesLive().filter(t => inW(t.d)).pop();
  const g = weekThing();
  return {
    ws, head: played.length >= 5 ? "Well, that was a week" : played.length >= 2 ? "A decent week" : "A quiet one",
    intro: `You practised on ${played.length} ${played.length === 1 ? "day" : "days"}${reps.length ? `, logged ${reps.length} rep${reps.length > 1 ? "s" : ""}` : ""}${used ? ` and used a move for real ${used === 1 ? "once" : used + " times"}` : ""}.${avg ? ` Your days averaged ${avg.toFixed(1)} out of 5.` : ""}`,
    good: best ? `${title(best)}. You scored ${best.score} out of 5 on ${wd(best.d)}.` : used ? "You used what you practised on a real person. That's the whole point." : played.length ? `You showed up ${played.length === 1 ? "once" : played.length + " times"}. That counts.` : "You're reading this, so you're not out.",
    bad: missed.length ? `No play on ${missed.map(wd).join(", ").replace(/, ([^,]*)$/, " or $1")}.` : low ? `${title(low)} was hard. It'll come back in a new situation.` : used ? "Honestly? Not much." : "No moves used on a real person.",
    call: call ? `You were ${call.sure}% sure: ${call.q} You said ${call.a}, and you were ${call.res}.` : open ? `${open.q} You said ${open.a}, ${open.sure}% sure. I'll check on ${fmtDay(open.check)}.` : "",
    change: missed.length >= 3 ? "Do the play before you leave the house. The two-minute one counts." : !used ? "Use one move on a real person by Wednesday." : g === "mock" ? "Book a live mock before Thursday." : "Pick Sharp once this week and take the hard one."
  };
}
function letterView() {
  const L = letterData(), key = addDays(L.ws, 7), box = (t, x) => x ? `<section class="panel"><h3>${t}</h3><p>${esc(x)}</p></section>` : "";
  return `${closeBar()}<header class="dayhead"><div><div class="sub">Sunday letter</div><h1>${L.head}</h1></div>${pet(todayFace(), 84, true)}</header><p class="lead">${esc(L.intro)}</p>
  ${box("What worked", L.good)}${box("What didn't", L.bad)}${box("A call you made", L.call)}
  ${(() => { const ns = Array.from({ length: 7 }, (_, i) => addDays(L.ws, i)).filter(d => d <= today() && dayOf(d).note); return ns.length ? `<section class="panel"><h3>In your words</h3>${ns.map(d => `<div class="nquote"><span>${new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "short" })} · ${dayOf(d).n || "–"}/5</span><p>${esc(dayOf(d).note)}</p></div>`).join("")}</section>` : ""; })()}
  <section class="dayhero" style="--k:var(--v)"><div class="dhtop"><i></i><span>One change for next week</span></div><h2>${esc(L.change)}</h2><button class="btn go" data-let="1">Do it</button><button class="link" data-let="0">Leave it</button></section>`;
}
function bindLetter() {
  bindPet(); $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  $$("[data-let]").forEach(b => b.onclick = () => { const L = letterData(); S.letters = S.letters || {}; S.letters[addDays(L.ws, 7)] = { c: L.change, y: b.dataset.let === "1", at: Date.now() }; save(); syncSoon(); go("today"); toast(b.dataset.let === "1" ? "Deal." : "Fair enough."); });
}

/* ---- You: the tree, headspace, patterns, judgment ---- */
let youMore = false;
function noticed() {
  const out = [], ds = Object.entries(S.days || {}), rated = ds.filter(([, x]) => x.n), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  for (const t of TAGS) { const a = rated.filter(([, x]) => (x.tags || []).includes(t)).map(([, x]) => x.n), b = rated.filter(([, x]) => !(x.tags || []).includes(t)).map(([, x]) => x.n);
    if (a.length >= 5 && b.length >= 5 && Math.abs(mean(a) - mean(b)) >= .5) out.push({ t: `Days tagged "${t}" are rated ${mean(a) > mean(b) ? "higher" : "lower"}`, n: Math.min(a.length, b.length), g: Math.abs(mean(a) - mean(b)) }); }
  const by = i => S.history.filter(h => h.score > 0 && h.kind !== "practice" && dayOf(h.d).m === i).map(h => h.score);
  const sh = by(0).concat(by(1)), ti = by(2).concat(by(3));
  if (sh.length >= 5 && ti.length >= 5 && Math.abs(mean(sh) - mean(ti)) >= .3) out.push({ t: `You score ${mean(sh) > mean(ti) ? "higher" : "lower"} on days you feel fresh`, n: Math.min(sh.length, ti.length), g: Math.abs(mean(sh) - mean(ti)) });
  return out.sort((a, b) => b.g - a.g).slice(0, 4);
}
function youTop() {
  const wk = Math.max(1, Math.ceil(dayGap(S.started || Object.keys(S.log).sort()[0] || today(), today()) / 7)), pats = noticed(), due = callsDue().length, tl = takesLive();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6)), blooms = ORDER.filter(k => growth(k).bloom).length, started = ORDER.filter(k => growth(k).got).length;
  return `<header class="dayhead"><div><div class="sub">After ${wk} week${wk > 1 ? "s" : ""}</div><h1>Look at you go</h1></div>${pet(todayFace(), 92, true)}</header>
  ${wrapMonths().length ? `<button class="surprise" data-wrapopen="${wrapMonths()[0]}"><span>📅</span><span><b>Monthly wraps</b><small>${wrapMonths().map(monthName).join(" · ")}</small></span><span class="go">Open</span></button>` : ""}
  <section class="panel treepanel"><canvas id="tree" aria-label="Your growth tree: one branch per skill, a leaf per technique learned, a blossom per technique mastered"></canvas>
    <div class="row2"><span class="small muted">${Tree.caption()}</span><button class="link small" id="treeReplay" style="white-space:nowrap">↻ Replay</button></div></section>
  <section class="panel"><div class="row2"><h3>Your six petals</h3><span class="small muted">${blooms ? `${blooms} in flower` : `${started} of 6 growing`}</span></div>
    <div class="ledger">${ORDER.map(k => { const g = growth(k); return `<button class="lrow" style="--k:var(--${k})" data-lib="${k}"><span class="name"><i></i>${SK[k].name}</span><span class="lv">${g.bloom ? "In flower" : `${g.got} of ${g.all} learned`}</span><span class="bar"><span style="width:${Math.round(g.f * 100)}%"></span></span></button>`; }).join("")}</div>
    <p class="small muted">A petal flowers when you've learned all of a skill and mastered most of it.</p></section>
  ${scoreTrend()}
  <section class="panel"><h3>Headspace this week</h3>${days.some(d => dayOf(d).n) ? `<div class="hs">${days.map(d => { const n = dayOf(d).n || 0; return `<div><i class="${n >= 3 ? "hi" : ""}" style="height:${n ? 12 + n * 10 : 4}px"></i><small>${new Date(d + "T12:00:00").toLocaleDateString(undefined, { weekday: "narrow" })}</small></div>`; }).join("")}</div>` : `<p class="small muted">Shows up after your first night check-in.</p>`}</section>
  <section class="panel"><h3>What the app has noticed</h3>${pats.length ? pats.map(p => `<div class="noterow"><p><b>${esc(p.t)}</b></p><small>${p.n >= 20 ? "Strong" : p.n >= 10 ? "Likely" : "Early sign"}, ${p.n} days</small></div>`).join("") : `<p class="small muted">Patterns show up after about two weeks of check-ins.</p>`}</section>
  <button class="surprise" data-go="judge"><span>🎯</span><span><b>Your judgment</b><small>${tl.length} call${tl.length === 1 ? "" : "s"} made${due ? `, ${due} ready to check` : ""}</small></span><span class="go">Open</span></button>
  <button class="btn soft wide" data-tab="settings">Settings</button>`;
}
function bindYou() {
  bindPet(); $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  const tc = $("#tree"); if (tc) Tree.mount(tc, false);
  const tr = $("#treeReplay"); if (tr) tr.onclick = () => Tree.mount($("#tree"), true);
  const m = $(".youmore"); if (m) m.ontoggle = () => { youMore = m.open; };
  $$("[data-lib]").forEach(b => b.onclick = () => { libSkill = b.dataset.lib; libTab = "skills"; view = "library"; render(); scrollTo(0, 0); });
}

/* ---- Library: skills, stories you can tell, lessons from real life ---- */
let libTab = "skills", storyEdit = null;
const storiesLive = () => (S.stories || []).filter(s => !s.gone).sort((a, b) => (b.at || 0) - (a.at || 0));
const libTabs = () => `<div class="moods" role="group" aria-label="Library">${[["skills", "Skills"], ["map", "Map"], ["stories", "Interview"], ["lessons", "Lessons"]].map(([k, l]) => `<button data-libtab="${k}" class="${libTab === k ? "on" : ""}" aria-pressed="${libTab === k}">${l}</button>`).join("")}</div>`;
// The map: every situation, the move for it, and how close you are to owning it. Search it like a cheat sheet.
function mapView() {
  return `<header><div class="sub">Library</div><h1>What to use when</h1></header>${libTabs()}${momentMap()}
  <input type="search" id="momentq" class="msearch" value="${esc(momentQ)}" placeholder="Search: vague, blank, email" aria-label="Search situations">
  <div id="momentlist">${momentsView()}</div>`;
}
function storiesView() { return storyBankView(); } // the story bank lives in stories.js
let lessonOpen = false, lessonEdit = null;
// Find the note behind a lesson, wherever it lives: your own lesson, a move note, a practice note, or a live-round fix.
function lessonSource(src) {
  const [k, u] = String(src).split(/:(.*)/s);
  if (k === "mine") { const l = (S.lessons || []).find(x => x.u === u); return l && { get: () => l.note, set: v => { l.note = v; l.mt = Date.now(); if (!v) l.gone = true; } }; }
  if (k === "rep") { const r = (S.reps || []).find(x => x.u === u); return r && { get: () => r.note, set: v => { r.note = v; r.mt = Date.now(); } }; }
  if (k === "move") { const h = (S.history || []).find(x => x.u === u); return h && { get: () => h.note, set: v => { h.note = v; h.mt = Date.now(); } }; }
  if (k === "fix") { const h = (S.history || []).find(x => x.u === u); return h && { get: () => h.fix, set: v => { h.fix = v || null; h.mt = Date.now(); } }; }
  return null;
}
function lessonsView() {
  const notes = allNotes();
  const form = lessonOpen ? `<section class="panel"><h3>New lesson</h3>
    <div class="field"><label for="lsN">What did you learn?</label><textarea id="lsN" placeholder="Next time a stakeholder goes vague, ask for one example before agreeing"></textarea></div>
    <div class="field"><label for="lsA">About (optional)</label><input type="text" id="lsA" list="lsTech" placeholder="A situation or technique"><datalist id="lsTech">${IX.lib.map(t => `<option value="${esc(t.t)}">`).join("")}</datalist></div>
    <p class="small muted">No names or confidential work details.</p><div class="btnrow"><button class="btn go" data-lssave>Save</button><button class="btn ghost" data-lscancel>Cancel</button></div></section>`
    : `<button class="btn go wide" data-lsnew>Add a lesson</button>`;
  return `<header><div class="sub">Library</div><h1>Lessons from real life</h1></header>${libTabs()}
  <p class="small muted">From notes on moves you used for real, plan practice, live cases, and anything you add. If one is tied to a technique, it comes back in that play.</p>${form}
  ${notes.length ? `<section class="panel">${notes.map((n, i) => lessonEdit === n.src ? `<div class="noterow lsedit"><label class="small muted" for="lsE">${esc(n.label)}</label><textarea id="lsE">${esc(n.note)}</textarea>
      <div class="btnrow"><button class="btn go" data-lsesave="${esc(n.src)}">Save</button><button class="btn ghost" data-lsecancel>Cancel</button></div></div>`
    : `<div class="noterow"><p>${esc(n.note)}</p><small>${fmtDay(n.d)} · ${esc(n.label)}</small><div class="noteacts"><button class="link small" data-lsedit="${esc(n.src)}">Edit</button><button class="link small" data-tostory="${i}">Make it a story</button><button class="link small" data-lsrm="${esc(n.src)}">Delete</button></div></div>`).join("")}</section>` : ""}`;
}
function bindLibTabs() {
  $$("[data-libtab]").forEach(b => b.onclick = () => { libTab = b.dataset.libtab; storyEdit = null; lessonOpen = false; lessonEdit = null; render(); scrollTo(0, 0); });
  const open = e => { storyEdit = e; libTab = "stories"; render(); scrollTo(0, 0); };
  const nw = $("[data-stnew]"); if (nw) nw.onclick = () => open({ t: "", b: ["", "", ""], g: "" });
  $$("[data-stedit]").forEach(b => b.onclick = () => { const s = storiesLive().find(x => x.u === b.dataset.stedit); open({ u: s.u, t: s.t, b: s.b.slice(), g: s.g }); });
  $$("[data-tostory]").forEach(b => b.onclick = () => { const n = allNotes()[+b.dataset.tostory]; open({ t: "", b: ["", "", n.note], g: n.label }); });
  const c = $("[data-stcancel]"); if (c) c.onclick = () => { storyEdit = null; render(); };
  const ln = $("[data-lsnew]"); if (ln) ln.onclick = () => { lessonOpen = true; render(); setTimeout(() => { const t = $("#lsN"); if (t) t.focus(); }, 50); };
  const lc = $("[data-lscancel]"); if (lc) lc.onclick = () => { lessonOpen = false; render(); };
  const ls = $("[data-lssave]"); if (ls) ls.onclick = () => {
    const note = $("#lsN").value.trim(), about = $("#lsA").value.trim(); if (!note) return toast("Write the lesson first");
    const t = IX.lib.find(x => x.t.toLowerCase() === about.toLowerCase());
    S.lessons = S.lessons || []; S.lessons.push({ u: uid(), d: today(), at: Date.now(), mt: Date.now(), note, about: t ? t.t : about, id: t ? t.id : null });
    lessonOpen = false; save(); syncSoon(); render(); toast(t ? "Saved. It'll come back in that play" : "Lesson saved");
  };
  $$("[data-lsedit]").forEach(b => b.onclick = () => { lessonEdit = b.dataset.lsedit; lessonOpen = false; render(); setTimeout(() => { const t = $("#lsE"); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 50); });
  const lec = $("[data-lsecancel]"); if (lec) lec.onclick = () => { lessonEdit = null; render(); };
  const les = $("[data-lsesave]"); if (les) { les.onmousedown = e => e.preventDefault(); les.onclick = () => { const s = lessonSource(les.dataset.lsesave), v = $("#lsE").value.trim(); if (!s) return;
    if (!v) return toast("Write something, or use Delete"); s.set(v); lessonEdit = null; save(); syncSoon(); render(); toast("Lesson updated"); }; }
  $$("[data-lsrm]").forEach(b => b.onclick = () => { const s = lessonSource(b.dataset.lsrm); if (!s) return; const old = s.get(); s.set(""); save(); syncSoon(); render();
    undoToast("Lesson deleted", () => { if (b.dataset.lsrm.startsWith("mine:")) { const l = (S.lessons || []).find(x => "mine:" + x.u === b.dataset.lsrm); if (l) l.gone = false; } s.set(old); save(); syncSoon(); render(); }); });
  const sv = $("[data-stsave]"); if (sv) sv.onclick = () => {
    const t = $("#stT").value.trim(); if (!t) return toast("Give it a name first");
    const v = { t, b: [0, 1, 2].map(i => $("#st" + i).value.trim()), g: $("#stG").value.trim(), mt: Date.now() }, s = storyEdit.u && S.stories.find(x => x.u === storyEdit.u);
    if (s) Object.assign(s, v); else S.stories.push(Object.assign({ u: uid(), told: 0, at: Date.now() }, v));
    storyEdit = null; save(); syncSoon(); render(); toast("Story saved");
  };
  const dl = $("[data-stdel]"); if (dl) dl.onclick = () => { const s = S.stories.find(x => x.u === storyEdit.u); s.gone = true; s.mt = Date.now(); storyEdit = null; save(); syncSoon(); render(); undoToast("Story deleted", () => { s.gone = false; s.mt = Date.now(); save(); syncSoon(); render(); }); };
  // Telling a story also counts toward this month's plan.
  $$("[data-told]").forEach(b => b.onclick = () => { const s = S.stories.find(x => x.u === b.dataset.told); s.told = (s.told || 0) + 1; s.pAt = Date.now(); s.mt = Date.now();
    S.history.push({ d: today(), type: "rep", id: "c1", what: "Told a story out loud", xp: 10, kind: "practice", at: Date.now(), u: uid() }); S.xp = deriveXP(); S.reps.push({ u: uid(), d: today(), g: "story", live: false, o: "", note: "", at: Date.now() }); save(); syncSoon(); render(); toast("Counted in your plan"); });
  if (libTab === "stories") bindStoryBank();
}

/* ---- Merging the new pieces between devices: newest edit wins, nothing is dropped ---- */
function mergeDay(M, L, R) {
  M.days = {};
  for (const d of new Set([...Object.keys(L.days || {}), ...Object.keys(R.days || {})])) {
    const a = (L.days || {})[d] || {}, b = (R.days || {})[d] || {}, am = (a.mAt || 0) >= (b.mAt || 0) ? a : b, an = (a.nAt || 0) >= (b.nAt || 0) ? a : b, o = {};
    for (const k of ["m", "mAt", "rest"]) if (am[k] !== undefined) o[k] = am[k];
    for (const k of ["n", "tags", "nAt"]) if (an[k] !== undefined) o[k] = an[k];
    M.days[d] = o;
  }
  for (const f of ["takes", "stories", "lessons", "storyQs", "interviews"]) { const m = new Map((L[f] || []).map(x => [x.u, x])); for (const x of R[f] || []) { const o = m.get(x.u); if (!o || (x.mt || 0) > (o.mt || 0)) m.set(x.u, x); } M[f] = [...m.values()].sort((a, b) => (a.at || 0) - (b.at || 0)); }
  M.letters = Object.assign({}, L.letters || {}); for (const [k, x] of Object.entries(R.letters || {})) if (!M.letters[k] || (x.at || 0) > (M.letters[k].at || 0)) M.letters[k] = x;
}
/* ---- Backup health: say so when GitHub stops accepting the key ---- */
const syncBroken = () => !!(S.settings.ghToken && S.settings.gistId && S.settings.syncErr);

/* ---- Misses redo: Friday to Sunday, every quiz question you got wrong in the last 7 days, same question, same level ---- */
const redoList = () => (S.qmiss || []).filter(m => !m.done && T(m.id) && dayGap(m.d, today()) <= 7);
const redoReady = () => [5, 6, 0].includes(new Date().getDay()) && redoList().length > 0;
function redoStrip() {
  if (!redoReady()) return ""; const n = redoList().length;
  return `<button class="surprise" data-go="redo"><span>🔁</span><span><b>Misses redo</b><small>${n} question${n > 1 ? "s" : ""} you got wrong this week · about ${Math.max(1, Math.round(n * .5))} min</small></span><span class="go">Go</span></button>`;
}
let redoS = null;
function redoView() {
  if (!redoS) redoS = { list: redoList().map(m => m.u), i: 0, right: 0, pick: null };
  const R = redoS, all = S.qmiss || [];
  if (R.i >= R.list.length) return `${closeBar()}<div class="petmid">${pet(R.right === R.list.length ? "party" : "good", 120, true)}</div><section class="panel"><b class="big2">${R.right} of ${R.list.length} fixed</b>
    <p>${R.right === R.list.length ? "Clean sweep. Those won't catch you again." : "The ones you missed again stay on the list for next week."}</p></section><button class="btn go wide" data-go="today">Done</button>`;
  const m = all.find(x => x.u === R.list[R.i]), t = T(m.id), q = qFor(t, m.l, m.turn), order = qOrder(q.o.length, hash(m.u)), p = R.pick;
  return `${closeBar()}<div class="eyebrow">Misses redo · ${R.i + 1} of ${R.list.length} · ${LVL[q.l]}</div><h2>${esc(q.q)}</h2><p class="small muted">${esc(t.t)} · you missed this on ${fmtDay(m.d)}</p>
    <div class="opts">${order.map(i => { let c = ""; if (p != null) { if (i === q.a) c = "right"; else if (i === p) c = "wrong"; } return `<button class="opt ${c}" data-rdo="${i}" ${p != null ? "disabled" : ""}>${esc(q.o[i])}</button>`; }).join("")}</div>
    ${p != null ? `<p class="why"><b>${p === q.a ? "Fixed." : "Still tricky."}</b> ${esc(q.w)}</p>${qWhy(q, p, order)}<button class="btn wide go" data-rdnext>${R.i + 1 < R.list.length ? "Next" : "See how you did"}</button>` : ""}`;
}
function bindRedo() {
  bindPet(); $$("[data-go]").forEach(b => b.onclick = () => { redoS = null; go(b.dataset.go); });
  const R = redoS; if (!R) return;
  $$("[data-rdo]").forEach(b => b.onclick = () => {
    const m = (S.qmiss || []).find(x => x.u === R.list[R.i]), q = qFor(T(m.id), m.l, m.turn), i = +b.dataset.rdo, ok = i === q.a;
    R.pick = i; m.mt = Date.now(); if (ok) { R.right++; m.done = today(); } else m.d = today(); // a second miss stays on the list for next week
    qResult(m.id, m.l, ok, true); award(T(m.id).sk, ok ? 5 : 1); save(); syncSoon(); const y = scrollY; render(); scrollTo(0, y);
  });
  const n = $("[data-rdnext]"); if (n) n.onclick = () => { R.i++; R.pick = null; render(); scrollTo(0, 0); };
}

/* ---- Monthly wrap: a story you tap through at the end of each month. Built automatically from what you did. ----
   It appears on Today in the last two days of a month and the first week of the next, and stays under You for later. */
const monthKey = d => d.slice(0, 7);
const monthName = k => new Date(k + "-15T12:00:00").toLocaleDateString(undefined, { month: "long" });
const prevMonth = k => { const d = new Date(k + "-15T12:00:00"); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 7); };
function wrapDue() { // the month the wrap is about right now, if any
  const t = today(), d = new Date(t + "T12:00:00"), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  if (d.getDate() >= last - 1) return monthKey(t);
  if (d.getDate() <= 7) return prevMonth(monthKey(t));
  return null;
}
const monthDays = k => Object.keys(S.log).filter(d => d.startsWith(k) && S.log[d]);
const wrapMonths = () => { const ks = [...new Set(Object.keys(S.log).map(monthKey))].filter(k => k < monthKey(today()) || k === wrapDue()).sort().reverse(); return ks.filter(k => monthDays(k).length); };
function wrapStrip() {
  const k = wrapDue(); if (!k || !monthDays(k).length) return "";
  const seen = (S.wrapsSeen || {})[k];
  return `<button class="surprise ${seen ? "" : "wrapnew"}" data-wrapopen="${k}"><span>📅</span><span><b>Your ${monthName(k)} wrap</b><small>${seen ? "Tap to watch again" : "The month in a minute · what to adjust"}</small></span><span class="go">${seen ? "Open" : "Watch"}</span></button>`;
}
function wrapData(k) {
  const inM = d => d && d.startsWith(k), pk = prevMonth(k), inP = d => d && d.startsWith(pk);
  const days = monthDays(k), hist = (S.history || []).filter(h => inM(h.d)), prevHist = (S.history || []).filter(h => inP(h.d));
  const skOf = h => { const t = T(h.id); if (t) return [t.sk]; const c = CH(h.id); return c ? c.sk : []; };
  const bySk = Object.fromEntries(ORDER.map(k2 => [k2, 0])); hist.forEach(h => skOf(h).forEach(x => bySk[x] != null && bySk[x]++));
  const top = ORDER.slice().sort((a, b) => bySk[b] - bySk[a]), totalSk = Object.values(bySk).reduce((a, b) => a + b, 0) || 1;
  const learned = Object.entries(S.learned || {}).filter(([id, d]) => inM(d) && T(id)).map(([id]) => T(id));
  const sc = hs => hs.filter(h => h.score > 0 && (T(h.id) || CH(h.id))).map(h => h.score), avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const now = avg(sc(hist)), before = avg(sc(prevHist));
  const best = hist.filter(h => h.score >= 4 && (T(h.id) || CH(h.id))).sort((a, b) => b.score - a.score || (b.at || 0) - (a.at || 0))[0];
  const misses = (S.qmiss || []).filter(m => inM(m.d)), fixed = misses.filter(m => m.done);
  const missSk = {}; misses.forEach(m => { const t = T(m.id); if (t) missSk[t.sk] = (missSk[t.sk] || 0) + 1; });
  const used = hist.filter(h => h.type === "move" && h.r === "used").length, takes = (S.takes || []).filter(t => inM(t.d) && !t.gone).length;
  const calls = (S.takes || []).filter(t => inM(t.resD) && (t.res === "right" || t.res === "wrong")), hit = calls.length ? Math.round(calls.filter(t => t.res === "right").length / calls.length * 100) : null;
  let run = 0, bestRun = 0; const all = Array.from({ length: 31 }, (_, i) => `${k}-${String(i + 1).padStart(2, "0")}`).filter(d => d <= today() && new Date(d + "T12:00:00").getMonth() === new Date(k + "-15T12:00:00").getMonth());
  all.forEach(d => { if (S.log[d] || isRest(d)) { run += S.log[d] ? 1 : 0; bestRun = Math.max(bestRun, run); } else run = 0; });
  const moods = all.map(d => dayOf(d).m), mc = [0, 1, 2, 3].map(i => moods.filter(m => m === i).length), mostMood = mc.indexOf(Math.max(...mc));
  const quiet = ORDER.filter(x => growth(x).got && bySk[x] === 0), weak = Object.entries(missSk).sort((a, b) => b[1] - a[1])[0];
  const next = weak && weak[1] >= 3 ? { sk: weak[0], why: `${weak[1]} quiz misses this month, the most of any skill.` } : quiet.length ? { sk: quiet[0], why: `You didn't practise it once this month.` } : { sk: top[top.length - 1], why: `It got the least practice this month.` };
  return { k, days: days.length, of: all.length, bestRun, bySk, top, totalSk, learned, now, before, best, misses: misses.length, fixed: fixed.length, used, takes, hit, calls: calls.length, moods, mc, mostMood, next };
}
let wrapS = null, wrapTimer = null;
function wrapSlides(W) {
  const M = monthName(W.k), sk = x => SKW[x], fmt = x => x == null ? "–" : x.toFixed(1);
  const bars = W.top.filter(x => W.bySk[x]).map(x => `<div class="wbar" style="--k:var(--${x})"><span>${sk(x)}</span><i style="width:${Math.max(6, W.bySk[x] / W.bySk[W.top[0]] * 100)}%"></i><b>${W.bySk[x]}</b></div>`).join("");
  const delta = W.now != null && W.before != null ? W.now - W.before : null;
  return [
    { k: "v", h: `<div class="wsub">Your</div><h1 class="wbig">${M}</h1><div class="petmid">${pet(W.days >= W.of * .6 ? "party" : "good", 150)}</div><p class="wlead">${W.days} day${W.days === 1 ? "" : "s"} practised${W.bestRun > 1 ? ` · best run ${W.bestRun} in a row` : ""}</p>` },
    { k: W.top[0] || "q", h: `<div class="wsub">What you focused on</div><h1>Mostly ${sk(W.top[0])}</h1>${bars ? `<div class="wbars">${bars}</div>` : `<p>Not much practice to split this month.</p>`}<p class="wlead">${W.top.filter(x => W.bySk[x]).length} of 6 skills got practice.</p>` },
    { k: "e", h: `<div class="wsub">What grew</div><h1 class="wnum">+${W.learned.length}</h1><p class="wlead">technique${W.learned.length === 1 ? "" : "s"} learned</p>${W.learned.slice(0, 4).map(t => `<div class="wchip" style="--k:var(--${t.sk})">${esc(t.t)}</div>`).join("")}${W.learned.length > 4 ? `<p class="small muted">and ${W.learned.length - 4} more</p>` : ""}` },
    { k: "n", h: `<div class="wsub">How you performed</div><h1 class="wnum">${fmt(W.now)}<small>/5</small></h1><p class="wlead">average play score${delta != null ? `, ${delta >= 0 ? "up" : "down"} ${Math.abs(delta).toFixed(1)} from ${monthName(prevMonth(W.k))}` : ""}</p>
      <div class="wstats"><div><b>${W.misses}</b><span>quiz misses</span></div><div><b>${W.fixed}</b><span>fixed on redo</span></div></div>` },
    { k: "s", h: `<div class="wsub">Out in the real world</div><div class="wstats big"><div><b>${W.used}</b><span>move${W.used === 1 ? "" : "s"} used for real</span></div><div><b>${W.takes}</b><span>take${W.takes === 1 ? "" : "s"} given</span></div>${W.hit != null ? `<div><b>${W.hit}%</b><span>of ${W.calls} calls right</span></div>` : ""}</div><p class="wlead">${W.used >= 4 ? "That's the part that actually changes things." : "This is where next month's gains are."}</p>` },
    { k: "c", h: `<div class="wsub">How the month felt</div><h1>Mostly ${MOODS[W.mostMood].toLowerCase()}</h1><div class="wmoods">${W.moods.map(m => m == null ? `<i></i>` : miniFace(["sharp", "good", "sleepy", "soft"][m])).join("")}</div><p class="small muted">One face per day you checked in.</p>` },
    W.best ? { k: (T(W.best.id) || {}).sk || "v", h: `<div class="wsub">Best moment</div><h1>${esc(itemTitle({ type: T(W.best.id) ? "learn" : "challenge", id: W.best.id }))}</h1><p class="wnum">${W.best.score}<small>/5</small></p><p class="wlead">${fmtDay(W.best.d)}</p>` } : null,
    { k: W.next.sk, h: `<div class="wsub">Adjust for next month</div><h1>Put ${sk(W.next.sk)} first</h1><p class="wlead">${esc(W.next.why)}</p><button class="btn go wide" data-wrapfocus="${W.next.sk}">Make it my next focus</button><button class="link" data-go="today">Not now</button>` }
  ].filter(Boolean);
}
function wrapView() {
  const W = wrapData(wrapS.k), sl = wrapSlides(W), i = Math.min(wrapS.i, sl.length - 1), x = sl[i];
  return `<div class="wrap" style="--k:var(--${x.k})"><div class="wprog">${sl.map((_, j) => `<i class="${j < i ? "done" : j === i ? "on" : ""}"></i>`).join("")}</div>
    <button class="wclose" data-go="today" aria-label="Close">✕</button><div class="wtap"><button data-wprev aria-label="Back"></button><button data-wnext aria-label="Next"></button></div>
    <div class="wslide">${x.h}</div></div>`;
}
function bindWrap() {
  bindPet(); clearTimeout(wrapTimer);
  $$("[data-go]").forEach(b => b.onclick = () => { clearTimeout(wrapTimer); wrapS = null; go(b.dataset.go); });
  const n = wrapSlides(wrapData(wrapS.k)).length, step = d => { wrapS.i = Math.max(0, Math.min(n - 1, wrapS.i + d)); render(); };
  $("[data-wprev]").onclick = () => step(-1); $("[data-wnext]").onclick = () => step(1);
  const f = $("[data-wrapfocus]"); if (f) f.onclick = () => { setFocus(f.dataset.wrapfocus); clearTimeout(wrapTimer); wrapS = null; toast(`${SKW[f.dataset.wrapfocus]} is your focus now`); go("today"); };
  if (wrapS.i < n - 1) wrapTimer = setTimeout(() => { if (view === "wrap") step(1); }, 6500); // stories move on by themselves; tap to go faster or back
  S.wrapsSeen = S.wrapsSeen || {}; if (!S.wrapsSeen[wrapS.k]) { S.wrapsSeen[wrapS.k] = Date.now(); save(); syncSoon(); }
}
function openWrap(k) { wrapS = { k, i: 0 }; go("wrap"); }
