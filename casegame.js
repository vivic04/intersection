/* ============ Cases (v49) ============ */
// Case of the day on the commute, and an optional 30-minute case at the weekend.
// v49 (council audit): you build your own structure first by tapping buckets, so you generate before you see any
// options. A tool card comes up on a miss and on the scorecard, and missed cases come back later as rematches.
// A spoken recommendation is checked against a list, not a gut rating. Live rounds can log their score back here.
// Case math trains the mental arithmetic cases depend on. Product and strategy alternate about 60/40.
// Mood sets the format: Rough gets a short guided case, Tired a playthrough with nudges, Normal adds the spoken
// recommendation, Sharp adds "think first" before every set of options.
const CASE_LABEL = { quick: "Guided", lite: "You lead · nudges on", lead: "You lead", hard: "You lead · think first", long: "Weekend case" };
const FRAMES = {
  profit: { q: "Profit fell. Which buckets would you break it into?", good: ["Price per unit", "Volume sold", "Fixed costs", "Variable costs"], bad: ["Brand awareness", "Team morale", "Social media buzz"] },
  entry: { q: "Should we enter? What would you look at?", good: ["Market size and growth", "Competitors and their share", "Our edge", "Unit economics", "How to enter: build, buy or partner"], bad: ["Logo and name", "Office location", "Hiring plan"] },
  pricing: { q: "Pricing decision. What would you look at?", good: ["Value to each segment", "Competitor prices", "Our cost (the floor)", "Customers we'd lose or win"], bad: ["Last year's price", "Round numbers", "Ad budget"] },
  growth: { q: "We need to grow revenue. Which levers?", good: ["More customers", "More spend per customer", "More frequent visits", "New products or seasons"], bad: ["Cut costs", "Rebrand", "New CEO"] },
  mna: { q: "Should we buy them? What would you look at?", good: ["Why buy: the strategic logic", "Synergies, sized", "Price vs what it's worth to us", "Alternatives: build or partner", "Integration risks"], bad: ["Speed to close", "Press coverage", "Their office"] },
  sizing: { q: "Size the market. What do you need?", good: ["Units you can count", "Share who'd buy", "Price per unit", "One-time vs recurring"], bad: ["Search for a report", "Gut feel", "A competitor's revenue alone"] },
  competition: { q: "A rival is taking customers. What do you look at?", good: ["Who's leaving and what they're worth", "Can the rival keep it up?", "Cost of each response", "Our most profitable segments"], bad: ["Match them right away", "Our slogan", "Their logo"] },
  ops: { q: "Waits are up. What would you look at?", good: ["Steps in the process", "The slowest step", "Capacity vs demand", "What changed recently"], bad: ["Waiting room comfort", "Staff uniforms", "Website design"] },
  metricdrop: { q: "A key number dropped. What do you check?", good: ["Is it real? Tracking, calendar, outages", "Split by segment: region, platform, user", "Our own recent changes", "Normal day-to-day noise"], bad: ["Plan a win-back campaign", "Blame marketing", "Redesign the app"] },
  backlog: { q: "How will you rank the backlog?", good: ["Reach", "Impact", "Confidence", "Effort"], bad: ["Who shouts loudest", "What's newest", "The boss's favourite"] },
  adoption: { q: "People aren't using it. What do you look at?", good: ["Funnel steps and conversion", "Where people drop", "Why: trust, friction or value", "Who succeeds vs who doesn't"], bad: ["Add more features", "More marketing", "New logo"] },
  retention: { q: "Is growth healthy? What do you look at?", good: ["Retention by signup cohort", "Where new users come from", "First-week behaviour", "What stayers do differently"], bad: ["Total downloads", "Press coverage", "Bigger ad budget"] },
  northstar: { q: "Pick a north star. What makes a good one?", good: ["Measures value customers get", "Every team can move it", "Hard to game", "Has guardrail metrics"], bad: ["Biggest number", "What investors like", "Growing fastest"] },
  experiment: { q: "A test looks like a win. What do you check?", good: ["Sample size", "Is the gap significant?", "Big enough to matter?", "Can we roll it back?"], bad: ["How excited the team is", "Relative lift only", "Run one more week"] },
  request: { q: "A big client wants a custom feature. What do you weigh?", good: ["The need behind the request", "Who else needs it", "Cost and what it pushes out", "A smaller version that meets the need"], bad: ["Deal size alone", "Say yes first", "Competitor features"] },
  mvp: { q: "Too many features, fixed date. How do you cut?", good: ["The one outcome to prove", "Must-haves for that outcome", "Effort vs time available", "Buffer for the deadline"], bad: ["Everyone's top 3", "Newest tech", "Most marketable"] },
  newproduct: { q: "Should we build this product? What do you look at?", good: ["Customer need, with evidence", "Size of the opportunity", "Our right to win", "Risks: regulation, trust", "Cheapest test"], bad: ["Competitor hype", "Tech we want to use", "Launch date"] },
  evals: { q: "Is the new model better? What do you need?", good: ["A fixed test set", "Clear pass criteria", "Before vs after comparison", "Regressions and edge cases"], bad: ["How it feels", "Vendor benchmark only", "A demo for the boss"] },
  launch: { q: "Launching something risky. What do you plan?", good: ["What could go wrong (pre-mortem)", "Guardrails and limits", "Who signs off", "Pilot before scaling"], bad: ["Launch date only", "PR plan", "Feature list"] },
  view: { q: "Pick between options. What do you weigh?", good: ["Each option against its goal", "Reach if expanded", "Cost and effort", "Your confidence and trigger"], bad: ["Which one people like", "The newest one", "Wait for more data"] },
  buildbuy: { q: "Build or buy? What do you weigh?", good: ["Is it core to our edge?", "Cost of each", "Time to launch", "Control and risk", "Talent we'd need"], bad: ["What's trendy", "The vendor's pitch", "Office politics"] },
  design: { q: "Design a product. Where do you go?", good: ["Pick one user segment", "Their top pain points", "Smallest fix for the top pains", "Success metric and guardrails"], bad: ["Brainstorm features first", "Design for everyone", "Our own taste"] },
};
const ARCH = { p1: "adoption", p2: "metricdrop", p3: "newproduct", p4: "evals", p5: "backlog", p6: "sizing", p7: "launch", p8: "view", w1: "buildbuy", w2: "launch",
  pb1: "backlog", pb2: "adoption", pb3: "retention", pb4: "northstar", pb5: "experiment", pb6: "request", pb7: "mvp", pb8: "pricing",
  sb1: "profit", sb2: "entry", sb3: "pricing", sb4: "mna", sb5: "growth", sb6: "sizing", sb7: "competition", sb8: "ops", w3: "profit", w4: "design", w5: "entry", w6: "retention" };
const TRACK = { p1: "product", p2: "product", p3: "strategy", p4: "product", p5: "product", p6: "strategy", p7: "product", p8: "strategy", w1: "strategy", w2: "product" };
// Curriculum order inside each track: basics first. Days interleave the two tracks.
const CASE_ORDER = ["pb1", "pb2", "pb3", "pb4", "p2", "pb5", "pb7", "pb6", "p5", "p1", "pb8", "p4", "p7", "sb1", "sb6", "sb2", "sb3", "sb5", "sb7", "sb8", "sb4", "p6", "p3", "p8", "w4", "w3", "w6", "w5", "w1", "w2"];
const casesRun = () => (S.history || []).filter(h => h.type === "case");
// Playing the case live in Claude (and logging the scores) counts as doing it, same as playing it here.
const liveCaseOf = h => h.mode === "live" && h.cid && !/^pmq:/.test(h.cid) && h.cid !== "pmloop" && caseData(h.cid);
const caseDoneToday = () => casesRun().some(h => h.d === today() && (!["long", "live", "math"].includes(h.mode) || (liveCaseOf(h) && !liveCaseOf(h).weekend)));
const weekendStart = () => { const wd = new Date(today() + "T12:00:00").getDay(); return addDays(today(), wd === 0 ? -1 : wd === 6 ? 0 : -((wd + 1) % 7)); };
const isWeekend = () => [0, 6].includes(new Date().getDay());
const longDoneThisWeekend = () => casesRun().some(h => h.d >= weekendStart() && (h.mode === "long" || (liveCaseOf(h) && liveCaseOf(h).weekend)));
function caseMode() { const m = dayOf(today()).m; return m === 0 ? "hard" : m === 3 ? "quick" : m === 2 ? "lite" : "lead"; }
const hasSay = (c, mode) => c.say && c.kind === "play" && mode !== "lite" && mode !== "quick";
const trackOf = c => c.track || TRACK[c.id] || "product";
function caseData(cid) {
  const p = (IX.play || []).find(c => c.id === cid);
  if (p) return Object.assign({ kind: "play", track: TRACK[cid], arch: ARCH[cid] }, p); // newer cases carry their own track and arch
  const k = (IX.cases || []).find(c => c[0] === cid); if (!k) return null;
  const [id, real, tag, title, setup, q, opts, best, out, lesson, moves] = k;
  return { kind: "quick", id, real: real === "real", tag, title, mins: 3, brief: setup, moves, lesson,
    steps: [{ q, o: opts.map((t, i) => ({ t, s: i === best ? 2 : 0, why: i === best ? lesson : "" })) }], strong: out };
}
// Today's pick: about 60% product, 40% strategy, alternating rather than in blocks. Basics come first within a
// track. Every third day, a case you scored under 70% on (10+ days ago) comes back as a rematch.
function pickCase(long) {
  // Every round counts as played, live rounds in your AI app included (a live round used to leave the case looking fresh).
  const d = today(), last = new Map(); casesRun().forEach(h => { if (h.cid) last.set(h.cid, h); });
  const recentArch = new Set(casesRun().filter(h => h.cid && dayGap(h.d, d) <= 5).map(h => (caseData(h.cid) || {}).arch).filter(Boolean));
  if (caseMode() === "quick" && !long) {
    const ids = IX.cases.map(c => c[0]);
    return ids.sort((a, b) => ((last.has(a) ? -1000 + dayGap(last.get(a).d, d) : 0) + (dayHash(d + a) % 100) / 100) < ((last.has(b) ? -1000 + dayGap(last.get(b).d, d) : 0) + (dayHash(d + b) % 100) / 100) ? 1 : -1)[0];
  }
  const pool = CASE_ORDER.filter(id => { const c = (IX.play || []).find(x => x.id === id); return c && !!c.weekend === !!long; })
    .concat((IX.play || []).filter(c => !!c.weekend === !!long && !CASE_ORDER.includes(c.id)).map(c => c.id));
  // Rematches only for in-app rounds you scored under 70%; a live round already got its feedback in your AI app.
  const rematch = pool.filter(id => last.has(id) && last.get(id).mode !== "live" && last.get(id).pct < 70 && dayGap(last.get(id).d, d) >= 10);
  if (rematch.length && dayHash("rm" + d) % 3 === 0) return rematch[0];
  const track = long ? null : dayHash("tr" + d) % 5 < 3 ? "product" : "strategy";
  // Fresh cases first, and not the same kind (profit, pricing...) as anything you played in the last 5 days.
  const byVariety = ids => ids.filter(id => !recentArch.has(caseData(id).arch)).concat(ids.filter(id => recentArch.has(caseData(id).arch)));
  const fresh = byVariety(pool.filter(id => !last.has(id))), inTrack = fresh.filter(id => !track || trackOf(caseData(id)) === track);
  if (inTrack.length) return inTrack[0];
  if (fresh.length) return fresh[0];
  return pool.slice().sort((a, b) => dayGap(last.get(b).d, d) - dayGap(last.get(a).d, d))[0] || pool[0];
}
function caseRun(long) {
  const r = S.caseRun;
  if (r && (!r.picks || !caseData(r.cid))) { S.caseRun = null; return caseRun(long); }
  if (r && !r.shown) r.shown = {};
  if (r && !r.done && !!r.long === !!long && (long || r.d === today())) return r;
  const cid = pickCase(long), c = caseData(cid), prev = casesRun().filter(h => h.cid === cid).pop(); // any earlier round, live included, so a replay is labelled
  return { cid, mode: long ? "long" : c.kind === "quick" ? "quick" : caseMode(), d: today(), long: !!long, i: -1, picks: [], say: "", self: null, frame: null, shown: {}, rematch: !!prev, fresh: true };
}
const shuffle = (arr, salt) => arr.map((x, j) => [x, j]).sort((a, b) => dayHash(salt + a[1]) - dayHash(salt + b[1]));
const lc1 = s => s.charAt(0).toLowerCase() + s.slice(1);
function dataHtml(sh) {
  if (!sh) return "";
  if (sh.note) return `<div class="cdata"><p>${esc(sh.note)}</p></div>`;
  if (sh.quote) return `<div class="cdata">${sh.quote.map(q => `<p class="cq">${esc(q)}</p>`).join("")}</div>`;
  if (sh.bars) { const [title, rows] = sh.bars, max = Math.max(...rows.map(r => Math.abs(r[1]))) || 1;
    return `<div class="cdata"><b>${esc(title)}</b>${rows.map(([l, v, s]) => `<div class="cbar"><span>${esc(l)}</span><i style="width:${Math.round(Math.abs(v) / max * 100)}%;${v < 0 ? "background:var(--bad)" : ""}"></i><em>${esc(s || String(v))}</em></div>`).join("")}</div>`; }
  if (sh.table) { const [title, head, rows] = sh.table;
    return `<div class="cdata"><b>${esc(title)}</b><div class="ctable"><table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`; }
  if (sh.line) { const [title, labels, vals] = sh.line, W = 300, H = 90, lo = Math.min(...vals) - 2, hi = Math.max(...vals) + 2;
    const pts = vals.map((v, i) => [14 + i * (W - 28) / (vals.length - 1), H - 14 - (v - lo) / (hi - lo) * (H - 28)]);
    return `<div class="cdata"><b>${esc(title)}</b><svg viewBox="0 0 ${W} ${H}" class="cline"><polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="var(--k)" stroke-width="2.5"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--k)"/><text x="${p[0]}" y="${H - 2}" text-anchor="middle">${esc(labels[i])}</text><text x="${p[0]}" y="${p[1] - 7}" text-anchor="middle">${vals[i]}</text>`).join("")}</svg></div>`; }
  return "";
}
const dataText = sh => !sh ? "" : sh.note ? sh.note : sh.quote ? sh.quote.join(" / ") : sh.bars ? sh.bars[0] + ": " + sh.bars[1].map(r => `${r[0]} ${r[2] || r[1]}`).join("; ")
  : sh.table ? sh.table[0] + ": " + [sh.table[1].join(" | ")].concat(sh.table[2].map(r => r.join(" | "))).join(" // ") : sh.line ? sh.line[0] + ": " + sh.line[1].map((l, i) => `${l} ${sh.line[2][i]}`).join(", ") : "";
const frameScore = (f, picks) => { const g = picks.filter(p => f.good.includes(p)).length, b = picks.filter(p => !f.good.includes(p)).length;
  return g >= f.good.length - 1 && b === 0 ? 2 : g >= Math.ceil(f.good.length / 2) ? 1 : 0; };
function caseMarks(c, r) {
  const m = c.steps.map((st, j) => st.o[r.picks[j]] ? st.o[r.picks[j]].s : 0);
  if (r.frame && c.arch) m.unshift(frameScore(FRAMES[c.arch], r.frame));
  if (typeof r.self === "number") m.push(r.self);
  return m;
}
const casePct = (c, r) => { const m = caseMarks(c, r); return Math.round(m.reduce((a, b) => a + b, 0) / (m.length * 2) * 100); };
// Your track record, so the next case (in the app or live) goes after what you got wrong before.
// Same type of case first; live-round weak spots and "fix this" notes from any case.
const archOf = h => h.arch || (caseData(h.cid) || {}).arch || null;
function pastFeedback(arch) {
  const hs = casesRun().filter(h => h.mode !== "math"), same = hs.filter(h => archOf(h) === arch).slice(-5), out = [];
  const count = arr => { const m = new Map(); arr.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const fm = count(same.flatMap(h => h.fmiss || [])).slice(0, 4), fb = count(same.flatMap(h => h.fbad || [])).slice(0, 3);
  if (fm.length) out.push(`In my structure I've left out: ${fm.map(([x, n]) => n > 1 ? `${x} (${n} times)` : x).join("; ")}.`);
  if (fb.length) out.push(`I've included things that don't belong, like: ${fb.map(([x]) => x).join("; ")}.`);
  same.flatMap(h => h.miss || []).slice(-4).forEach(m => out.push(`Asked "${m.q}", I chose "${m.got}" instead of "${m.best}".`));
  const recs = same.filter(h => h.rec != null); if (recs.length && recs.filter(h => h.rec < 2).length >= Math.ceil(recs.length / 2)) out.push("My final recommendations have been incomplete: missing the answer up front, a number, or a risk.");
  const lives = hs.filter(h => h.mode === "live" && h.scores).slice(-5);
  if (lives.length) { const names = ["Structure", "Asking for data", "Analysis and maths", "Recommendation"], av = names.map((_, i) => lives.reduce((a, h) => a + (h.scores[i] || 0), 0) / lives.length), lo = av.indexOf(Math.min(...av));
    if (av[lo] < 4) out.push(`In live rounds my weakest area is ${names[lo]} (about ${Math.round(av[lo] * 10) / 10}/5).`); }
  [...new Set(hs.filter(h => h.fix).map(h => h.fix.trim()))].slice(-3).forEach(f => out.push(`A past interviewer told me to fix: ${f}`));
  const pcts = same.filter(h => h.pct != null && h.mode !== "live").map(h => h.pct);
  return { lines: out, n: same.length, avg: pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null,
    one: fm.length ? `Last time on this type you left out ${fm[0][0].toLowerCase()}.` : same.flatMap(h => h.miss || []).length ? `Last time on this type: ${lc1(same.flatMap(h => h.miss || []).slice(-1)[0].q)}` : "" };
}
const feedbackBlock = arch => { const pf = pastFeedback(arch); if (!pf.lines.length) return "";
  return `\nMy track record${pf.n ? ` (${pf.n} earlier ${pf.n === 1 ? "case" : "cases"} of this type${pf.avg != null ? `, averaging ${pf.avg}%` : ""})` : ""}. Use it: steer the case so I have to show these specific skills, push harder where I've slipped, and in your final feedback say whether I fixed each one. Don't read this list back to me before the end.
${pf.lines.map(x => "- " + x).join("\n")}
`; };
// Everything the AI needs to run the case live, so you never read the prompt.
function casePrompt(c, mode) {
  const led = mode === "quick" ? "interviewer-led" : "candidate-led", f = c.arch && FRAMES[c.arch];
  const bank = c.steps.flatMap(s => s.o.filter(o => o.show).map(o => `- If I ask about "${o.t}": ${dataText(o.show)}`));
  const twist = c.steps.find(s => s.update);
  return `You're my case interviewer. Run a ${led} ${c.tag.toLowerCase()} case, out loud style, about ${Math.max(10, c.mins + 5)} minutes. I'm a young professional in AI strategy at a bank, preparing for product management interviews.

Case: ${c.title}
Open with this, in your own words: ${c.brief}

How to run it:
- First ask me how I'd structure the problem. Don't suggest a structure.
${led === "candidate-led" ? `- Let me drive. Don't tell me what to look at. Wait for me to ask.
- Reveal data only when I ask for something that matches the data bank below, and only that piece. Show each piece of data as a real case exhibit, the way consulting and PM interviews do: draw it as a chart (bars to compare, a line for a trend, a funnel for drop-off) or a clean table, as a visual or artifact if you can, with a title, units and a source line like \"Exhibit 2\". Then stop and let me read it.
- If I ask for something not in the bank, give a short, realistic answer that fits the case, or say it isn't available.
- If I go down a weak path, let me, then ask one question that makes me notice.` : `- Guide me step by step with the key questions below, one at a time. Give me the matching data when I get there. Show each piece of data as a real case exhibit, the way consulting and PM interviews do: draw it as a chart (bars to compare, a line for a trend, a funnel for drop-off) or a clean table, as a visual or artifact if you can, with a title, units and a source line like \"Exhibit 2\". Then stop and let me read it.`}
- Make me do at least one calculation out loud.
- Push back once on my reasoning, like a real interviewer.
${twist ? `- Partway through, after I've worked through the early data, drop this update: ${twist.update}` : ""}
- Keep replies short. Don't hint at the answer or grade me until the end.

Data bank (reveal only when asked):
${bank.join("\n") || "- Make up realistic numbers consistent with the brief if I ask for data."}

Key questions, in a sensible order: ${c.steps.map(s => s.q).join(" | ")}
${f ? `A strong structure covers: ${f.good.join("; ")}.` : ""}
What a strong final answer covers (keep this to yourself): ${c.strong}${c.path ? " Strong path: " + c.path.join(" → ") + "." : ""}

${feedbackBlock(c.arch)}
At the end, ask me for a 60-second recommendation. Then score me 1–5 on Structure, Asking for the right data, Analysis (including the maths), and Recommendation. Give the four scores on one line like "Scores: 4 3 4 3", name the one thing to fix next time, and show the strong answer.`;
}
// A PM loop on one of your own apps: real users, real backlog (none of your employer's data).
const pmLoopPrompt = () => `Be my product management coach for 30 minutes. I build my own small apps: Intersection (a daily soft-skills practice app), a gym tracker and a recipe app. I use them every day.

Run a PM loop with me on one of them (ask which):
1. Ask me for 5–8 pieces of real feedback or friction I've noticed. Don't suggest any.
2. Have me group them into themes.
3. Have me write the top 3 as problem statements (not solutions) for the backlog.
4. Make me rank them with RICE out loud, and challenge my numbers once.
5. Ask me for one north-star metric and one guardrail for the top item.
6. Ask what I'd cut or say no to, and why.

${feedbackBlock("pmloop")}
Keep replies short and push back like a senior PM. At the end score me 1–5 on Structure, Prioritisation, Metrics and Saying no, give the scores on one line like "Scores: 4 3 4 3", and name the one thing to fix next time.`;
function liveLogHtml() {
  const L = S.liveCase; if (!L) return "";
  if (Date.now() - L.at > 3 * 864e5) { S.liveCase = null; return ""; }
  const c = L.cid === "pmloop" ? { title: "PM loop on your own app" } : caseData(L.cid); if (!c) return "";
  const v = L.v || [];
  return `<div class="cdata clive"><b>Back from the live round? Log the scores</b><span class="small muted">${esc(c.title)}</span>
    ${["Structure", "Data asks", "Analysis", "Recommendation"].map((k, i) => `<div class="clrow"><span>${k}</span><div>${[1, 2, 3, 4, 5].map(n => `<button class="${v[i] === n ? "on" : ""}" data-clv="${i}:${n}">${n}</button>`).join("")}</div></div>`).join("")}
    <input type="text" id="clfix" placeholder="The one thing to fix it named (optional)" value="${esc(L.fix || "")}">
    <div class="btnrow"><button class="btn k" data-clsave ${v.filter(Boolean).length < 4 ? "disabled" : ""}>Save</button><button class="link" data-clskip>Didn't finish it</button></div></div>`;
}
function benchHtml() {
  const recent = casesRun().filter(h => h.mode === "lead" || h.mode === "hard" || h.mode === "long").slice(-10);
  const live = casesRun().filter(h => h.mode === "live").slice(-3), bestLive = live.length ? Math.max(...live.map(h => h.avg || 0)) : 0;
  if (!recent.length) return "";
  const avg = Math.round(recent.reduce((a, h) => a + h.pct, 0) / recent.length);
  const ready = recent.length >= 10 && avg >= 80 && bestLive >= 4;
  return `<p class="small muted">${ready ? "Case-ready: last 10 at " + avg + "% and a live round at " + bestLive + "/5." : `Last ${recent.length} cases: ${avg}% · case-ready at 80% over 10, plus a live round at 4/5${bestLive ? " (best so far " + bestLive + ")" : ""}`}</p>`;
}
// Outside resources for going deeper: videos, full courses, and real people to practise with.
const MORE = [
  ["PrepLounge", "https://www.preplounge.com/en/case-interview-practice", "Free mock cases with real people (6 free)"],
  ["RocketBlocks", "https://www.rocketblocks.me", "Case and PM drills, free guides and mock videos"],
  ["Exponent", "https://www.tryexponent.com/pm", "PM interview course and question bank"],
];
const moreHtml = () => `<details class="ctool"><summary>More practice</summary>${MORE.map(([n, u, d]) => `<p><a href="${u}" target="_blank" rel="noopener">${n}</a> · <span class="muted">${d}</span></p>`).join("")}</details>`;
function toolCard(c, open) {
  if (!c.concept) return "";
  return `<details class="ctool" ${open ? "open" : ""}><summary>Tool · ${esc(c.concept.n)}</summary><p>${esc(c.concept.d)}</p></details>`;
}
function caseView(long) {
  const r = caseRun(long), c = caseData(r.cid), GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude, f = c.arch && FRAMES[c.arch];
  const tagline = `<div class="sub">${esc(c.tag)} · ${c.mins} min · ${r.rematch ? "Rematch · " : ""}${CASE_LABEL[r.mode]}${c.kind === "quick" ? (c.real ? " · real story" : " · scenario") : ""}</div>`;
  const live = (primary) => `<a class="btn ${primary ? "go" : "ghost"} wide" id="caseLive" href="#" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">${primary ? "Play it live in " + esc(GA.name) + " (best)" : "Play it live in " + esc(GA.name)}</a>`;
  const math = `<button class="link" data-go="cmath">Case math · 2 min warm-up</button>`;
  const k = `--k:var(--${T(c.moves[0]) ? T(c.moves[0]).sk : "c"})`;
  if (r.i < 0) return `${closeBar()}<section class="casev" style="${k}">${liveLogHtml()}${tagline}<h1>${esc(c.title)}</h1>
    <p class="cbrief">${esc(c.brief)}</p>${c.arch && pastFeedback(c.arch).one ? `<p class="small cwatch">↺ ${esc(pastFeedback(c.arch).one)}</p>` : ""}
    <p class="small muted">${r.mode === "quick" ? "One decision. Make your call, then see what happened." : r.mode === "long" ? `Structure first, then ${c.steps.length} parts. Live is the real test; here is the practice version.` : r.mode === "hard" ? "Structure first. Before each set of options, have your own answer ready." : "Structure first, then you lead. Each pick decides what you see next."}</p>
    ${r.mode === "long" ? live(true) + `<button class="btn ghost wide" data-cstart>Play it here</button><button class="link" id="pmLoop">Or: a live PM loop on one of my apps</button>${moreHtml()}` : `<button class="btn go wide" data-cstart>Start</button>${live(false)}`}${math}</section>`;
  const picks = r.picks, file = picks.map((p, j) => p != null && c.steps[j] && j < r.i ? c.steps[j].o[p].show : null).filter(Boolean);
  const fileHtml = file.length ? `<details class="cfile" ${r.i >= c.steps.length ? "" : "open"}><summary>Case file · ${file.length}</summary>${file.map(dataHtml).join("")}</details>` : "";
  const nSay = hasSay(c, r.mode) ? 1 : 0, nFrame = f && c.kind === "play" ? 1 : 0;
  const doneN = (nFrame && r.frame ? 1 : 0) + picks.filter(p => p != null).length + (typeof r.self === "number" ? 1 : 0);
  const bar = `<div class="steps">${Array.from({ length: nFrame + c.steps.length + nSay }, (_, j) => `<i class="${j < doneN ? "on" : ""}"></i>`).join("")}</div>`;
  const head = `${closeBar("today", "Save & close")}<section class="casev" style="${k}">${tagline}<h2>${esc(c.title)}</h2>${bar}`;
  // Step 0: build your own structure by tapping buckets (works one-handed on a train).
  if (nFrame && r.i === 0 && !r.frameDone) {
    const sel = r.fsel || [], chips = shuffle(f.good.concat(f.bad), c.id + "f");
    if (!r.frame) return head + `<h3 class="cq2">${esc(f.q)}</h3><p class="small muted">Pick ${f.good.length}. ${r.mode === "hard" || r.mode === "long" ? "Say your structure out loud first if you can." : ""}</p>
      <div class="fchips">${chips.map(([x]) => `<button class="fchip ${sel.includes(x) ? "on" : ""}" data-fpick="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      <button class="btn go wide" data-fdone ${sel.length ? "" : "disabled"}>Check my structure</button></section>`;
    const s = frameScore(f, r.frame);
    return head + `<h3 class="cq2">${esc(f.q)}</h3><div class="fchips">${chips.map(([x]) => { const g = f.good.includes(x), p = r.frame.includes(x);
      return `<span class="fchip ${g && p ? "right" : !g && p ? "wrong" : g ? "miss" : "dim"}">${esc(x)}</span>`; }).join("")}</div>
      <p><b>${s === 2 ? "Strong structure." : s === 1 ? "Partly there." : "Weak structure."}</b> ${s < 2 ? "Dashed ones are what you missed." : ""}</p>${s < 2 ? toolCard(c, true) : ""}
      <button class="btn go wide" data-fnext>Into the case</button></section>`;
  }
  if (r.i < c.steps.length) {
    const st = c.steps[r.i], pick = picks[r.i], opts = shuffle(st.o, c.id + r.i);
    const best = st.o.reduce((b, o, j) => o.s > st.o[b].s ? j : b, 0);
    let body = `${fileHtml}${st.update ? `<div class="cupdate">${esc(st.update)}</div>` : ""}<h3 class="cq2">${esc(st.q)}</h3>`;
    if (pick == null) {
      if ((r.mode === "hard" || r.mode === "long") && !r.shown[r.i]) body += `<p class="small muted">Get your own answer ready, then compare.</p><button class="btn ghost wide" data-cshowopts>I've got mine · show options</button>`;
      else {
        body += `<div class="opts">${opts.map(([o, j]) => `<button class="opt" data-cpick="${j}">${esc(o.t)}</button>`).join("")}</div>`;
        if (r.mode === "lead" || r.mode === "lite") body += `<details class="cnudge"><summary>Need a nudge?</summary><p class="small">${esc(st.o[best].why.split(/(?<=\.)\s/)[0])}</p></details>`;
      }
    } else {
      const o = st.o[pick], strong = o.s === 2;
      body += `<div class="opts">${opts.map(([x, j]) => `<div class="opt ${x.s === 2 ? "right" : j === pick ? "wrong" : ""}">${esc(x.t)}</div>`).join("")}</div>
        <p><b>${c.kind === "quick" ? (strong ? "Good call." : "Not quite.") : strong ? "Strong move." : o.s === 1 ? "Fine, but not the strongest." : "Weak move."}</b> ${c.kind === "quick" ? "" : esc(o.why)}</p>
        ${c.kind === "quick" ? `<div class="cdata"><b>${c.real ? "What happened" : "Strong answer"}</b><p>${esc(c.strong)}</p></div><p><b>Lesson:</b> ${esc(c.lesson)}</p>`
          : !strong ? `<p class="small muted">A strong candidate would: ${esc(lc1(st.o[best].t))}. ${esc(st.o[best].why)}</p>${toolCard(c, false)}` : ""}
        ${o.show ? `<div class="cgot"><span class="sub">You got</span>${dataHtml(o.show)}</div>` : ""}
        <button class="btn go wide" data-cnext>${r.i + 1 < c.steps.length ? "Next" : nSay ? "Make your recommendation" : "See your score"}</button>`;
    }
    return head + body + `</section>`;
  }
  if (r.i === c.steps.length && nSay && r.self == null) {
    const checks = (f ? f.good : []).concat(["Answer first, then the why", "Named a number from the case", "Said a risk or next step"]), ck = r.ck || [];
    return head + `${fileHtml}<h3 class="cq2">${esc(c.say)}</h3>
      ${r.showStrong ? `<div class="cdata"><b>A strong answer</b><p>${esc(c.strong)}</p></div>
        ${r.say ? `<div class="cdata"><b>Yours</b><p>${esc(r.say)}</p></div>` : ""}
        <p class="small muted">Tick what your answer actually covered.</p>
        <div class="cchecks">${checks.map((x, i) => `<button class="fchip ${ck.includes(i) ? "on" : ""}" data-ck="${i}">${esc(x)}</button>`).join("")}</div>
        <button class="btn go wide" data-cscore>Score it</button>`
      : `<p class="small muted">Say it out loud. The mic writes it down; or type the gist.</p>${recorderHtml("Tap to say your recommendation")}
        <textarea id="caseSay" placeholder="Your recommendation">${esc(r.say)}</textarea>
        <button class="btn go wide" data-cshow>Compare with a strong answer</button><button class="link" data-cself="skip">Skip this part</button>`}</section>`;
  }
  // Scorecard
  const pct = casePct(c, r), marks = c.steps.map((st, j) => [st.q, st.o[picks[j]] ? st.o[picks[j]].s : 0]);
  if (r.frame && f) marks.unshift(["Your structure", frameScore(f, r.frame)]);
  if (typeof r.self === "number") marks.push(["Your recommendation", r.self]);
  return head + `<div class="cscore"><b>${pct}%</b><span>${pct >= 85 ? "Strong. You'd pass this round." : pct >= 60 ? "Solid, with one or two weaker calls." : "Worth a rematch. It'll come back in about 10 days."}</span></div>
    <div class="cmarks">${marks.map(([q, s]) => `<div><i class="m${s}">${s === 2 ? "✓" : s === 1 ? "~" : "✗"}</i><span>${esc(q)}</span></div>`).join("")}</div>
    ${toolCard(c, true)}
    ${c.path ? `<div class="cdata"><b>The strong path</b><ol>${c.path.map(p => `<li>${esc(p)}</li>`).join("")}</ol></div>` : ""}
    ${benchHtml()}
    <div><span class="small muted">Techniques this case used</span><div class="chips" style="flex-wrap:wrap;margin-top:6px">${c.moves.filter(T).map(id => techChip(id, false)).join("")}</div></div>
    ${moreHtml()}<button class="btn go wide" data-cdone>Done</button>${live(false)}${math}</section>`.replace("<h2>", liveLogHtml() + "<h2>");
}
function finishCase(r) {
  const c = caseData(r.cid), pct = casePct(c, r), xp = (r.mode === "long" ? 30 : 10) + Math.round(pct / 10);
  const f = c.arch && FRAMES[c.arch], cut = s => s.length > 90 ? s.slice(0, 88) + "…" : s;
  const miss = c.steps.map((st, j) => { const o = st.o[r.picks[j]], best = st.o.reduce((b, x) => x.s > b.s ? x : b, st.o[0]); return o && o.s < 2 ? { q: cut(st.q), got: cut(o.t), best: cut(best.t) } : null; }).filter(Boolean);
  S.history.push({ d: today(), type: "case", id: c.moves.find(T) || "q15", cid: c.id, arch: c.arch || null, mode: r.mode, pct, xp, kind: "practice", at: Date.now(), u: uid(),
    miss, fmiss: f && r.frame ? f.good.filter(x => !r.frame.includes(x)) : [], fbad: f && r.frame ? r.frame.filter(x => !f.good.includes(x)) : [], rec: typeof r.self === "number" ? r.self : null });
  r.done = true; S.caseRun = null; S.xp = deriveXP(); save(); syncSoon();
  toast(pct >= 85 ? `+${xp} xp. Strong case.` : `+${xp} xp`);
}
function bindCaseRec(r) {
  const rb = $("#recBtn"); if (rb) rb.onclick = async () => {
    if (Rec.busy) return;
    if (!Rec.on) { Rec.busy = true; const ok = await startRec(); Rec.busy = false; if (!ok) return;
      rb.classList.add("on"); $("#recHint").textContent = "Recording… tap to stop"; $("#liveText").hidden = false; $("#liveText").textContent = "Listening…"; const st = $("#stopRec"); if (st) st.hidden = false;
    } else finishRecording();
  };
  const sr = $("#stopRec"); if (sr) sr.onclick = () => { if (Rec.on) finishRecording(); };
}
function bindCase(long) {
  if (typeof bindPet === "function") bindPet(); $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  const r = caseRun(long), c = caseData(r.cid), again = top => { S.caseRun = r; delete r.fresh; save(); render(); if (top) scrollTo(0, 0); };
  const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude;
  const openLive = (el, p, cid) => { el.href = GA.url(p); S.liveCase = { cid, at: Date.now(), v: [] }; save(); copyText(p).then(() => toast(GA.paste ? "Case copied. Paste it into " + GA.name + "." : "Opening " + GA.name + "…")); };
  const lv = $("#caseLive"); if (lv) lv.onclick = () => openLive(lv, casePrompt(c, r.mode), c.id);
  const pm = $("#pmLoop"); if (pm) pm.onclick = () => { const p = pmLoopPrompt(); S.liveCase = { cid: "pmloop", at: Date.now(), v: [] }; save(); copyText(p); window.open(GA.url(p), "_blank"); render(); };
  const cf = $("#clfix"); if (cf) cf.oninput = () => { S.liveCase.fix = cf.value; save(); };
  $$("[data-clv]").forEach(b => b.onclick = () => { const [i, n] = b.dataset.clv.split(":").map(Number); S.liveCase.v[i] = n; save(); render(); });
  const cls = $("[data-clsave]"); if (cls) cls.onclick = () => { const L = S.liveCase, avg = Math.round(L.v.reduce((a, b) => a + b, 0) / 4 * 10) / 10, cc = L.cid === "pmloop" ? null : caseData(L.cid);
    const entry = { d: today(), type: "case", id: cc ? cc.moves.find(T) || "q15" : "e13", cid: L.cid, arch: cc ? cc.arch || null : "pmloop", mode: "live", pct: Math.round(avg * 20), avg, scores: L.v, fix: (L.fix || "").trim() || null, xp: 25, kind: "practice", at: Date.now() };
    const same = S.history.find(h => h.type === "case" && h.mode === "live" && h.cid === L.cid && h.d === today()); // logged twice today: update, don't add
    if (same) Object.assign(same, entry); else S.history.push(Object.assign(entry, { u: uid() }));
    // The case you played live is finished: clear it so it doesn't come back as a fresh case, and go back to Today.
    if (S.caseRun && S.caseRun.cid === L.cid) S.caseRun = null;
    S.liveCase = null; S.xp = deriveXP(); save(); syncSoon(); toast("+25 xp. Case done, played live."); go("today"); };
  const clk = $("[data-clskip]"); if (clk) clk.onclick = () => { S.liveCase = null; save(); render(); };
  const st = $("[data-cstart]"); if (st) st.onclick = () => { r.i = 0; again(true); };
  $$("[data-fpick]").forEach(b => b.onclick = () => { const f = FRAMES[c.arch], x = b.dataset.fpick; r.fsel = r.fsel || [];
    if (r.fsel.includes(x)) r.fsel = r.fsel.filter(y => y !== x); else if (r.fsel.length < f.good.length) r.fsel.push(x); else toast("Pick " + f.good.length + ". Tap one to swap it out."); again(false); });
  const fd = $("[data-fdone]"); if (fd) fd.onclick = () => { r.frame = r.fsel.slice(); again(false); };
  const fn = $("[data-fnext]"); if (fn) fn.onclick = () => { r.frameDone = true; again(true); };
  const so = $("[data-cshowopts]"); if (so) so.onclick = () => { r.shown[r.i] = true; again(false); };
  $$("[data-cpick]").forEach(b => b.onclick = () => { r.picks[r.i] = +b.dataset.cpick; again(false); });
  const nx = $("[data-cnext]"); if (nx) nx.onclick = () => { r.i++; if (r.i >= c.steps.length && !hasSay(c, r.mode)) r.self = "skip"; again(true); };
  const sy = $("#caseSay"); if (sy) sy.oninput = () => { r.say = sy.value; S.caseRun = r; save(); };
  const sh = $("[data-cshow]"); if (sh) sh.onclick = () => { if (Rec.on) finishRecording(); r.showStrong = true; again(false); };
  $$("[data-ck]").forEach(b => b.onclick = () => { const i = +b.dataset.ck; r.ck = r.ck || []; r.ck = r.ck.includes(i) ? r.ck.filter(x => x !== i) : r.ck.concat(i); again(false); });
  const cs = $("[data-cscore]"); if (cs) cs.onclick = () => { const f = FRAMES[c.arch], n = (f ? f.good.length : 0) + 3, got = (r.ck || []).length / n;
    r.self = got >= 0.75 ? 2 : got >= 0.4 ? 1 : 0; r.i = c.steps.length + 1; again(true); };
  $$("[data-cself]").forEach(b => b.onclick = () => { r.self = "skip"; r.i = c.steps.length + 1; again(true); });
  const dn = $("[data-cdone]"); if (dn) dn.onclick = () => { finishCase(r); go("today"); };
  bindCaseRec(r);
}

const $s = x => (x < 0 ? "−$" : "$") + Math.abs(x).toLocaleString();
/* ---------- Case math: the arithmetic cases lean on, 5 questions, about 2 minutes ---------- */
const fmtM = v => v >= 1000 ? "$" + (v / 1000).toFixed(v % 1000 ? 1 : 0) + "B" : v >= 1 ? "$" + (Math.round(v * 10) / 10) + "M" : "$" + Math.round(v * 1000) + "k";
const MATH = [
  h => { const a = [40, 60, 80, 120, 250][h % 5], ch = [-30, -20, -15, 10, 25, 40][Math.floor(h / 8) % 6], b = Math.round(a * (100 + ch) / 100), inv = Math.round((b - a) / b * 100);
    return { q: `Sales went from ${a} to ${b}. What's the % change?`, a: (ch > 0 ? "+" : "") + ch + "%", w: [(inv > 0 ? "+" : "") + inv + "%", (ch > 0 ? "+" : "") + Math.round(ch * 1.5) + "%"], why: `Change ÷ starting value: ${b - a} ÷ ${a}.` }; },
  h => { const homes = [1.2, 2.4, 3, 4.5, 15][h % 5], sh = [5, 10, 15, 20][Math.floor(h / 4) % 4], price = [100, 200, 300, 500][Math.floor(h / 16) % 4], v = homes * sh / 100 * price;
    return { q: `${homes}M households × ${sh}% would buy × $${price} a year. Market size?`, a: fmtM(v), w: [fmtM(v * 10), fmtM(v / 10)], why: `${homes}M × ${sh}% = ${Math.round(homes * sh * 10) / 1000}M buyers × $${price}.` }; },
  h => { const pr = [[10, 12], [15, 18], [20, 25], [8, 10], [40, 50], [12, 15], [30, 36]][h % 7], be = Math.round((1 - pr[0] / pr[1]) * 100), up = Math.round((pr[1] / pr[0] - 1) * 100);
    return { q: `Price goes from $${pr[0]} to $${pr[1]}. What share of customers could you lose before revenue falls?`, a: "About " + be + "%", w: ["About " + up + "%", "About " + Math.round(be / 2) + "%"], why: `Break-even: 1 − old ÷ new price = 1 − ${pr[0]}/${pr[1]}. Not the same as the ${up}% price rise.` }; },
  h => { const R = [50, 80, 120, 200][h % 4], m = [10, 20, 25, 40][Math.floor(h / 4) % 4], C = R * (100 - m) / 100, mu = Math.round((R - C) / C * 100);
    return { q: `Revenue $${R}M, costs $${C}M. Profit margin?`, a: m + "%", w: [mu + "%", (100 - m) + "%"], why: `Profit ÷ revenue: ${R - C} ÷ ${R}. (${mu}% is markup on cost.)` }; },
  h => { const p = [20, 35, 50][h % 3], c = [8, 12, 15][Math.floor(h / 4) % 3], mo = [12, 24, 36][Math.floor(h / 16) % 3], up = [100, 200, 300][Math.floor(h / 64) % 3], v = (p - c) * mo - up;
    return { q: `A customer pays $${p}/month, costs $${c}/month to serve, stays ${mo} months, and costs $${up} upfront. Lifetime profit?`, a: $s(v), w: [$s(p * mo - up), $s((p - c) * mo)], why: `(${p} − ${c}) × ${mo} − ${up}.` }; },
  h => { const up = [120, 240, 360, 600][h % 4], mg = [10, 20, 30][Math.floor(h / 4) % 3], v = Math.round(up / mg * 10) / 10;
    return { q: `$${up} to win a customer, $${mg} a month margin. Payback time?`, a: v + " months", w: [Math.round(v * 2 * 10) / 10 + " months", Math.round(v / 2 * 10) / 10 + " months"], why: `Upfront ÷ monthly margin: ${up} ÷ ${mg}.` }; },
  h => { const g = [6, 8, 9, 12, 18][h % 5], y = Math.round(72 / g);
    return { q: `Growing ${g}% a year, roughly how long to double?`, a: "About " + y + " years", w: ["About " + Math.round(100 / g) + " years", "About " + Math.round(y / 2) + " years"], why: `Rule of 72: 72 ÷ ${g}.` }; },
  h => { const n = [2000, 5000, 12000, 40000][h % 4], cv = [2, 3, 4, 5][Math.floor(h / 4) % 4], aov = [40, 60, 80][Math.floor(h / 16) % 3], v = n * cv / 100 * aov;
    return { q: `${n.toLocaleString()} visitors a day, ${cv}% buy, $${aov} average order. Daily revenue?`, a: "$" + v.toLocaleString(), w: ["$" + (v * 10).toLocaleString(), "$" + (v / 10).toLocaleString()], why: `${n.toLocaleString()} × ${cv}% = ${n * cv / 100} orders × $${aov}.` }; },
];
function mathSet() { const d = today() + (S.mathRun ? S.mathRun.n : 0); return Array.from({ length: 5 }, (_, i) => { const h = dayHash(d + "m" + i), q = MATH[(Math.abs(dayHash(d + "m")) + i) % MATH.length](Math.abs(dayHash(d + "x" + i)));
  return Object.assign(q, { opts: shuffle([q.a].concat(q.w), d + i).map(([x]) => x) }); }); }
function cmathView() {
  const m = S.mathRun && S.mathRun.d === today() && !S.mathRun.done ? S.mathRun : (S.mathRun = { d: today(), n: (S.mathRun && S.mathRun.d === today() ? S.mathRun.n + 1 : 0), i: 0, ans: [] });
  const set = mathSet();
  if (m.i >= set.length) { const sc = m.ans.filter((a, i) => a === set[i].a).length;
    return `${closeBar("case", "Back")}<section class="casev"><div class="sub">Case math</div><h2>${sc}/5</h2><p class="muted">${sc === 5 ? "Clean. Interviewers love fast, steady arithmetic." : sc >= 3 ? "Good. Say the steps out loud next time." : "Slow down: write the formula first, then the numbers."}</p>
      <button class="btn go wide" data-mdone>Done</button><button class="link" data-magain>Another 5</button></section>`; }
  const q = set[m.i], a = m.ans[m.i];
  return `${closeBar("case", "Back")}<section class="casev"><div class="sub">Case math · ${m.i + 1} of 5 · do it in your head</div>
    <div class="steps">${set.map((_, j) => `<i class="${j < m.i || a ? "on" : ""}"></i>`).join("")}</div><h3 class="cq2">${esc(q.q)}</h3>
    <div class="opts">${q.opts.map(x => a ? `<div class="opt ${x === q.a ? "right" : x === a ? "wrong" : ""}">${esc(x)}</div>` : `<button class="opt" data-mpick="${esc(x)}">${esc(x)}</button>`).join("")}</div>
    ${a ? `<p><b>${a === q.a ? "Right." : "Not quite."}</b> ${esc(q.why)}</p><button class="btn go wide" data-mnext>${m.i < 4 ? "Next" : "See score"}</button>` : ""}</section>`;
}
function bindCmath() {
  $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  const m = S.mathRun, set = mathSet();
  $$("[data-mpick]").forEach(b => b.onclick = () => { m.ans[m.i] = b.dataset.mpick; save(); render(); });
  const nx = $("[data-mnext]"); if (nx) nx.onclick = () => { m.i++; save(); render(); scrollTo(0, 0); };
  const fin = () => { const sc = m.ans.filter((a, i) => a === set[i].a).length; m.done = true;
    S.history.push({ d: today(), type: "case", id: "q15", cid: "math", mode: "math", pct: sc * 20, xp: 3 + sc, kind: "practice", at: Date.now(), u: uid() }); S.xp = deriveXP(); save(); syncSoon(); };
  const dn = $("[data-mdone]"); if (dn) dn.onclick = () => { fin(); go("today"); };
  const ag = $("[data-magain]"); if (ag) ag.onclick = () => { fin(); S.mathRun = { d: today(), n: m.n + 1, i: 0, ans: [] }; save(); render(); };
}
