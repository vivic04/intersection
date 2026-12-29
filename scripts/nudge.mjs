// Sends the day's notifications at the times chosen in the app: the play in the morning, one real move at midday,
// a check-in at night, plus the surprise on weekdays and the replay on Sundays if they're turned on.
// GitHub starts scheduled jobs late and skips most of them (about 4 of 48 a day). So a job that starts early WAITS
// for the next time that's coming up and sends it on the minute, instead of hoping another job starts then.
// Reads two files from the user's progress gist: the push subscription and the synced progress.
// This repo is public, so its logs are too: never print what a notification says.
import webpush from "web-push";
import { appendFileSync } from "node:fs";
// Every outcome is reported as a GitHub annotation so it's visible on the run page.
const note = (level, msg) => console.log(`::${level}::${msg}`);
const markSent = kind => { if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `sent_${kind}=true\n`); };

const GIST_ID = process.env.GIST_ID;
const FORCE = process.env.FORCE === "true";

// Read the gist. Anonymous API calls share a small rate limit across GitHub's runners, which caused
// occasional HTTP 403s. So: use the run's own token first (much higher limit), fall back to anonymous,
// and retry with a pause. If it's still rate-limited, skip quietly: the next run is 30 minutes away.
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function readGist() {
  const url = `https://api.github.com/gists/${GIST_ID.trim()}`, base = { "Accept": "application/vnd.github+json", "User-Agent": "intersection-nudge" };
  const tok = process.env.GITHUB_TOKEN;
  let res;
  for (let i = 0; i < 4; i++) {
    const useTok = tok && i % 2 === 0;
    res = await fetch(url, { headers: useTok ? { ...base, Authorization: `Bearer ${tok}` } : base }).catch(() => null);
    if (res && res.ok) return res;
    if (res && res.status === 404 && !useTok) return res;
    await sleep(3000 * (i + 1));
  }
  return res;
}
const WAIT_MAX = 345; // minutes a job may stay alive (GitHub stops jobs at 6 hours)
const started = Date.now();
const KIND = process.env.KIND || "play";
const SENT = { play: process.env.SENT_PLAY === "true", midday: process.env.SENT_MIDDAY === "true", surprise: process.env.SENT_SURPRISE === "true", debrief: process.env.SENT_DEBRIEF === "true", replay: process.env.SENT_REPLAY === "true" };
const gapDays = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const dayHash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; };
const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export function clock(tz, at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at).map(x => [x.type, x.value]));
  return { today: `${p.year}-${p.month}-${p.day}`, mins: +p.hour * 60 + +p.minute };
}
// Today's notifications: [kind, minute of the day, how late it may still go out]
export function schedule(push, prog, today) {
  const t = push.times || {}, wd = new Date(today + "T12:00:00Z").getUTCDay(), P = prog || {};
  const v = P.vacation, vac = !!(v && v.from <= today && today <= v.to);
  if (vac) { const out = [["play", Math.max(toMin(t.m) ?? 450, 600), 180]]; if (push.debrief !== false) out.push(["debrief", toMin(t.n) ?? 1320, 110]); return out; }
  const out = [["play", toMin(t.m) ?? 450, 150]];
  if (push.midday !== false) out.push(["midday", toMin(t.d) ?? 735, 120]);
  if (push.debrief !== false) out.push(["debrief", toMin(t.n) ?? 1320, 110]);
  if (push.surprise !== false && wd >= 1 && wd <= 5 && !P.surpOff && (P.learnedN || 0) >= 3 && P.surpDone !== today) out.push(["surprise", 690 + dayHash("surp" + today) % 300, 120]);
  if (push.replay !== false && wd === 0 && (P.learnedN || 0) >= 3 && !(P.lastReplay && gapDays(P.lastReplay, today) < 5)) out.push(["replay", 1080, 120]);
  return out.sort((a, b) => a[1] - b[1]);
}
// What to do right now: send something, wait for the next one, or stop.
export function decide(list, sent, mins, left) {
  const open = list.filter(([k]) => !sent[k]);
  const due = open.filter(([, at, late]) => mins >= at && mins <= at + late).pop(); // if several are overdue, only the latest
  if (due) return { send: due[0], skip: open.filter(([k, at]) => k !== due[0] && at < due[1]).map(x => x[0]) };
  const next = open.find(([, at]) => at > mins);
  return next && next[1] - mins <= left ? { wait: next[1] - mins, next } : { stop: true, next };
}
export function compose(kind, prog, today) {
  const P = prog || {}, log = P.log || {}, days = P.days || {}, doy = Math.floor((Date.parse(today) - Date.parse(today.slice(0, 4) + "-01-01")) / 864e5), pick = a => a[doy % a.length], move = P.move;
  if (kind === "midday") return { title: pick(["Too quiet? Let's cause something.", "One move, one real person", "Lunch break side quest", "Your move. Literally."]), body: move ? `Today's move: ${move.text}` : "Use one thing you've learned with a real person.", url: "./#midday" };
  if (kind === "debrief") {
    if (new Date(today + "T12:00:00Z").getUTCDay() === 0) return { title: "Your Sunday letter is here", body: "How the week really went. Then ten seconds for tonight.", url: "./#letter" };
    return { title: pick(["How was today?", "One tap before bed", "Rate the day, then sleep", "Ten seconds, then lights out"]), body: (days[today] || {}).n ? "Already checked in. Sleep well." : "One number and a tag or two.", url: "./#night" };
  }
  if (kind === "replay") return { title: pick(["Replay your week", "Game film time", "Three moments from your week"]), body: "Tag up to 3 real moments and the move that fit. About 2 minutes.", url: "./#replay" };
  if (kind === "surprise") return { title: pick(["Surprise situation", "Something just came up", "Quick one: what do you do?", "60 seconds. Go."]), body: pick(["A situation from what you've covered. Can you handle it?", "No warning, like real life. About a minute.", "Pick the move before you overthink it."]), url: "./#surprise" };
  if (P.vacation && P.vacation.from <= today && today <= P.vacation.to) return { title: pick(["Holiday side quest", "One travel move today", "Vacation mode, still sharp"]), body: "One move for today's adventures. Use it or skip it, your streak is safe.", url: "./" };
  if (log[today]) return { title: "Already played? Look at you.", body: "Give one take today: what you think, and how sure you are.", url: "./#take" };
  let streak = 0; { const d = new Date(today + "T12:00:00Z"), k = () => d.toISOString().slice(0, 10); d.setUTCDate(d.getUTCDate() - 1); while (log[k()] || (days[k()] || {}).rest) { if (log[k()]) streak++; d.setUTCDate(d.getUTCDate() - 1); } }
  const next = P.nextUp || { title: "Today's play", skill: "your skills", tip: "" };
  const title = streak >= 3 ? pick([`${streak} days and counting`, `Day ${streak + 1}. Shall we?`, `${streak} days. Keep it going.`]) : pick([`Today's play: ${next.title}`, "Five minutes. One play.", "Small play, big compounding.", "Quick one before the day gets loud"]);
  return { title, body: next.tip || `${next.title} is ready when you are. About five minutes.`, url: "./" };
}

async function load(old) {
  const gres = await readGist();
  if (old && (!gres || !gres.ok)) return old; // a hiccup while waiting: carry on with what we have
  if (!gres || !gres.ok) {
    const st = gres ? gres.status : "network error";
    if (!gres || st === 403 || st === 429 || st >= 500) { note("warning", `GitHub's API was busy (HTTP ${st}). Skipping this run.`); process.exit(0); }
    note("error", `Couldn't read the backup gist (HTTP ${st}). Check the GIST_ID secret matches the ID shown in the app.`); process.exit(1);
  }
  const gist = await gres.json();
  const file = async name => { const f = gist.files && gist.files[name]; if (!f) return null; return JSON.parse(f.truncated ? await (await fetch(f.raw_url)).text() : f.content); };
  const push = await file("intersection-push.json"), prog = await file("intersection-progress.json");
  if (!push) { note("error", "No notification settings found in the gist. In the app: Settings, Daily nudge, Turn on daily nudge."); process.exit(1); }
  if (!push.enabled || !push.subscription) { note("warning", "Daily nudge is turned off in the app."); process.exit(0); }
  return { push, prog };
}
async function send(kind, push, prog, today) {
  webpush.setVapidDetails("mailto:noreply@users.noreply.github.com", push.vapidPublic, push.vapidPrivate);
  try {
    await webpush.sendNotification(push.subscription, JSON.stringify(compose(kind, prog, today)), { TTL: 2 * 3600, urgency: "high" });
    note("notice", `Sent ${kind}`); SENT[kind] = true; markSent(kind);
  } catch (e) {
    const gone = e.statusCode === 404 || e.statusCode === 410;
    note("error", gone ? "Your phone's notification subscription expired. In the app: Settings, Daily nudge, Turn off, then turn on again."
      : `Apple's push service rejected the notification (${e.statusCode || "network"}): ${String(e.body || e.message).slice(0, 200)}`);
    process.exit(1);
  }
}
async function main() {
  if (!GIST_ID) { note("error", "The GIST_ID secret isn't set. Add it under repo Settings, Secrets and variables, Actions."); process.exit(1); }
  let { push, prog } = await load();
  const tz = push.tz || "America/Toronto", day0 = clock(tz).today;
  if (FORCE) return send(KIND, push, prog, day0);
  for (;;) {
    const { today, mins } = clock(tz), left = WAIT_MAX - (Date.now() - started) / 6e4;
    if (today !== day0) break; // tomorrow gets its own job, with its own record of what was sent
    const d = decide(schedule(push, prog, today), SENT, mins, left);
    if (d.send) { (d.skip || []).forEach(k => { SENT[k] = true; }); await send(d.send, push, prog, today); continue; }
    if (d.stop) { console.log(`Local ${hhmm(mins)}. ${d.next ? `Next is ${d.next[0]} at ${hhmm(d.next[1])}, too far off for this job.` : "Nothing left today."}`); break; }
    console.log(`Local ${hhmm(mins)}. Waiting for ${d.next[0]} at ${hhmm(d.next[1])}.`);
    // Wake up every 20 minutes to pick up changed times or progress, and right on the minute for the send.
    const secs = d.wait * 60 - new Date().getSeconds();
    await sleep(Math.max(1, Math.min(secs, 1200)) * 1000);
    ({ push, prog } = await load({ push, prog }));
  }
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) await main();
