// Sends up to three kinds of notification a day, each at most once: the morning play (at the time chosen in the app,
// skipped if you've played), a surprise situation on weekdays between 11:30 and 16:30, and an evening check-in
// for today's move (skipped if you've logged it). One kind per run; the workflow remembers which were sent today.
// Reads two files from the user's private progress gist: the push subscription and the synced progress.
import webpush from "web-push";
import { appendFileSync } from "node:fs";
// Every outcome is reported as a GitHub annotation so it's visible on the run page.
const note = (level, msg) => console.log(`::${level}::${msg}`);
const markSent = kind => { if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `sent=${kind}\n`); };

const GIST_ID = process.env.GIST_ID;
const FORCE = process.env.FORCE === "true";
if (!GIST_ID) { note("error", "The GIST_ID secret isn't set. Add it under repo Settings → Secrets and variables → Actions."); process.exit(1); }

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
const gres = await readGist();
if (!gres || !gres.ok) {
  const st = gres ? gres.status : "network error";
  if (!gres || st === 403 || st === 429 || st >= 500) { note("warning", `GitHub's API was busy (HTTP ${st}). Skipping this run; the next one tries again in 30 minutes.`); process.exit(0); }
  note("error", `Couldn't read the backup gist (HTTP ${st}). Check the GIST_ID secret matches the ID shown in the app.`); process.exit(1);
}
const gist = await gres.json();
async function file(name) {
  const f = gist.files && gist.files[name]; if (!f) return null;
  const txt = f.truncated ? await (await fetch(f.raw_url)).text() : f.content;
  return JSON.parse(txt);
}
const push = await file("intersection-push.json");
const prog = await file("intersection-progress.json");
if (!push) { note("error", "No notification settings found in the gist. In the app: Settings → Daily nudge → Turn on daily nudge."); process.exit(1); }
if (!push.enabled || !push.subscription) { note("warning", "Daily nudge is turned off in the app."); process.exit(0); }

const tz = push.tz || "America/Toronto";
const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map(p => [p.type, p.value]));
const today = `${parts.year}-${parts.month}-${parts.day}`, hour = +parts.hour, mins = hour * 60 + +parts.minute;
const log = (prog && prog.log) || {};
const SENT = { play: process.env.SENT_PLAY === "true", surprise: process.env.SENT_SURPRISE === "true", debrief: process.env.SENT_DEBRIEF === "true", replay: process.env.SENT_REPLAY === "true" };
const weekday = new Date(today + "T12:00:00Z").getUTCDay();
const gapDays = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const KIND = process.env.KIND || "play";
// Same formula as the app: today's surprise time.
const dayHash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const surpMin = 11 * 60 + 30 + dayHash("surp" + today) % (5 * 60); // 11:30 to 16:30, clear of the commute and the gym
const doy = Math.floor((Date.parse(today) - Date.parse(today.slice(0, 4) + "-01-01")) / 864e5);
const pick = arr => arr[doy % arr.length];
const move = prog && prog.move;

// GitHub's scheduler can run late or skip runs, so each kind has a window of a few hours after its time.
let kind = null;
if (FORCE) kind = KIND;
else if (push.debrief !== false && !SENT.debrief && move && move.loggedOn !== today && hour >= (push.debriefHour || 20) && hour <= (push.debriefHour || 20) + 2) kind = "debrief";
else if (push.replay !== false && !SENT.replay && weekday === 0 && hour >= 18 && hour <= 19 && (prog && prog.learnedN || 0) >= 3 && !(prog && prog.lastReplay && gapDays(prog.lastReplay, today) < 5)) kind = "replay";
else if (push.surprise !== false && weekday >= 1 && weekday <= 5 && !SENT.surprise && !(prog && prog.surpOff) && (prog && prog.learnedN || 0) >= 3 && prog.surpDone !== today && mins >= surpMin && mins <= surpMin + 180) kind = "surprise";
else if (!SENT.play && hour - +push.hour >= 0 && hour - +push.hour <= 2 && !log[today]) kind = "play";
if (!kind) { console.log(`Local ${parts.hour}:${parts.minute}. Nothing due (surprise at ${Math.floor(surpMin / 60)}:${String(surpMin % 60).padStart(2, "0")}, sent: ${JSON.stringify(SENT)}).`); process.exit(0); }

let title, body, url = "./";
if (kind === "debrief") {
  title = pick(["Did today's move happen?", "Quick check-in", "How did it go today?", "One tap before bed"]);
  body = move ? `${move.text} Used it, missed it, or no chance?` : "Log how today's move went. One tap.";
  url = "./#move";
} else if (kind === "replay") {
  title = pick(["🎞️ Replay your week", "🎞️ Game film time", "🎞️ Three moments from your week"]);
  body = "Tag up to 3 real moments and the move that fit. About 2 minutes.";
  url = "./#replay";
} else if (kind === "surprise") {
  title = pick(["⚡ Surprise situation", "⚡ Something just came up", "⚡ Quick one: what do you do?", "⚡ 60 seconds. Go."]);
  body = pick(["A situation from what you've covered. Can you handle it?", "No warning, like real life. About a minute.", "Pick the move before you overthink it.", "Real conversations don't wait for you to be ready."]);
  url = "./#surprise";
} else {
  // Streak as of yesterday (today isn't done yet)
  let streak = 0; { const d = new Date(today + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); while (log[d.toISOString().slice(0, 10)]) { streak++; d.setUTCDate(d.getUTCDate() - 1); } }
  const next = (prog && prog.nextUp) || { title: "today's play", skill: "your skills", tip: "" };
  const fill = s => s.replaceAll("{play}", next.title).replaceAll("{skill}", next.skill).replaceAll("{streak}", String(streak)).replaceAll("{days}", streak === 1 ? "1 day" : streak + " days");
  if (streak >= 3) title = fill(pick(["🔥 {days} and counting", "🔥 Streak: {days}", "Don't let {days} go to waste", "{days}. Keep the chain going."]));
  else title = fill(pick(["Today's play: {play}", "Five minutes. One play.", "Your {skill} called. It wants a rematch.", "Small play, big compounding.", "Quick one before the day gets loud", "Coach here 👋"]));
  // The morning push also carries today's move, so it's on your mind before your first meeting.
  body = move ? `Today's move: ${move.text}` : (next.tip ? fill(next.tip) : fill("{play} is ready when you are. About five minutes."));
}

console.log(`Composed ${kind}: ${title} | ${body}`);
webpush.setVapidDetails("mailto:noreply@users.noreply.github.com", push.vapidPublic, push.vapidPrivate);
try {
  await webpush.sendNotification(push.subscription, JSON.stringify({ title, body, url }), { TTL: 3 * 3600, urgency: "normal" });
  note("notice", `Sent ${kind}: ${title} | ${body}`);
  markSent(kind);
} catch (e) {
  const gone = e.statusCode === 404 || e.statusCode === 410;
  note("error", gone ? "Your phone's notification subscription expired. In the app: Settings → Daily nudge → Turn off, then turn on again."
    : `Apple's push service rejected the notification (${e.statusCode || "network"}): ${String(e.body || e.message).slice(0, 200)}`);
  process.exit(1);
}
