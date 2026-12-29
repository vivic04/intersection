/* ============ Cases (v48) ============ */
// Case of the day on the commute, and an optional 30-minute case at the weekend. How hard it is follows your mood:
// Rough or Tired gets a short guided case, Normal a playthrough with a nudge if you want one, Sharp a playthrough
// with no help and a spoken recommendation at the end. You choose what to ask at each step, the data you see depends
// on your pick, and every pick moves you on with the reason. "Play live" hands the whole case (every chart, what to
// reveal when, the twist and how to score you) to your chosen AI app.
const CASE_LABEL = { quick: "Guided", lead: "You lead", hard: "You lead · no hints", long: "Weekend case" };
const casesRun = () => (S.history || []).filter(h => h.type === "case");
const caseDoneToday = () => casesRun().some(h => h.d === today() && h.mode !== "long");
const weekendStart = () => { const d = new Date(today() + "T12:00:00"), wd = d.getDay(); return addDays(today(), wd === 0 ? -1 : wd === 6 ? 0 : -((wd + 1) % 7)); };
const isWeekend = () => [0, 6].includes(new Date().getDay());
const longDoneThisWeekend = () => casesRun().some(h => h.mode === "long" && h.d >= weekendStart());
function caseMode() { const m = dayOf(today()).m; return m === 0 ? "hard" : m === 2 || m === 3 ? "quick" : "lead"; }
// Turn either kind of case into one shape.
function caseData(cid) {
  const p = (IX.play || []).find(c => c.id === cid);
  if (p) return Object.assign({ kind: "play" }, p);
  const k = (IX.cases || []).find(c => c[0] === cid); if (!k) return null;
  const [id, real, tag, title, setup, q, opts, best, out, lesson, moves] = k;
  return { kind: "quick", id, real: real === "real", tag, title, mins: 3, brief: setup, moves, lesson,
    steps: [{ q, o: opts.map((t, i) => ({ t, s: i === best ? 2 : 0, why: i === best ? lesson : "" })) }], strong: out };
}
// Today's pick: not done before (or least recently done), and one that uses this week's focus skill if there is one.
function pickCase(long) {
  const done = new Map(casesRun().map(h => [h.cid, h.d])), d = today(), fs = focusOn() && S.focus && S.focus.sk;
  const ids = long ? IX.play.filter(c => c.weekend).map(c => c.id)
    : caseMode() === "quick" ? IX.cases.map(c => c[0]) : IX.play.filter(c => !c.weekend).map(c => c.id).concat(IX.cases.map(c => c[0]));
  const score = id => { const c = caseData(id), seen = done.get(id); return (seen ? -1000 + dayGap(seen, d) : 0) + (fs && c.moves.some(m => T(m) && T(m).sk === fs) ? 5 : 0) + (c.kind === "play" ? 20 : 0) + (dayHash(d + id) % 100) / 100; };
  return ids.sort((a, b) => score(b) - score(a))[0];
}
// The run in progress (kept until it's finished, so a case you start on the train picks up where you left it).
function caseRun(long) {
  const r = S.caseRun;
  if (r && !r.done && !!r.long === !!long && (long || r.d === today())) return r;
  const cid = pickCase(long), c = caseData(cid);
  return { cid, mode: long ? "long" : c.kind === "quick" ? "quick" : caseMode(), d: today(), long: !!long, i: -1, picks: [], say: "", self: null, fresh: true };
}
const shuffle = (arr, salt) => arr.map((x, j) => [x, j]).sort((a, b) => dayHash(salt + a[1]) - dayHash(salt + b[1]));
const lc1 = s => s.charAt(0).toLowerCase() + s.slice(1);
function dataHtml(sh) {
  if (!sh) return "";
  if (sh.note) return `<div class="cdata"><p>${esc(sh.note)}</p></div>`;
  if (sh.quote) return `<div class="cdata">${sh.quote.map(q => `<p class="cq">${esc(q)}</p>`).join("")}</div>`;
  if (sh.bars) { const [title, rows] = sh.bars, max = Math.max(...rows.map(r => Math.abs(r[1])));
    return `<div class="cdata"><b>${esc(title)}</b>${rows.map(([l, v, s]) => `<div class="cbar"><span>${esc(l)}</span><i style="width:${Math.round(Math.abs(v) / max * 100)}%;${v < 0 ? "background:var(--bad)" : ""}"></i><em>${esc(s || String(v))}</em></div>`).join("")}</div>`; }
  if (sh.table) { const [title, head, rows] = sh.table;
    return `<div class="cdata"><b>${esc(title)}</b><div class="ctable"><table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`; }
  if (sh.line) { const [title, labels, vals] = sh.line, W = 300, H = 90, lo = Math.min(...vals) - 2, hi = Math.max(...vals) + 2;
    const pts = vals.map((v, i) => [10 + i * (W - 20) / (vals.length - 1), H - 14 - (v - lo) / (hi - lo) * (H - 28)]);
    return `<div class="cdata"><b>${esc(title)}</b><svg viewBox="0 0 ${W} ${H}" class="cline"><polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="var(--k)" stroke-width="2.5"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--k)"/><text x="${p[0]}" y="${H - 2}" text-anchor="middle">${esc(labels[i])}</text><text x="${p[0]}" y="${p[1] - 7}" text-anchor="middle">${vals[i]}</text>`).join("")}</svg></div>`; }
  return "";
}
const dataText = sh => !sh ? "" : sh.note ? sh.note : sh.quote ? sh.quote.join(" / ") : sh.bars ? sh.bars[0] + ": " + sh.bars[1].map(r => `${r[0]} ${r[2] || r[1]}`).join("; ")
  : sh.table ? sh.table[0] + ": " + [sh.table[1].join(" | ")].concat(sh.table[2].map(r => r.join(" | "))).join(" // ") : sh.line ? sh.line[0] + ": " + sh.line[1].map((l, i) => `${l} ${sh.line[2][i]}`).join(", ") : "";
// Everything the AI needs to run the case live, so you never have to read the prompt.
function casePrompt(c, mode) {
  const led = mode === "quick" ? "interviewer-led" : "candidate-led";
  const bank = c.steps.flatMap(s => s.o.filter(o => o.show).map(o => `- If I ask about "${o.t}": ${dataText(o.show)}`));
  const twist = c.steps.find(s => s.update);
  return `You're my case interviewer. Run a ${led} ${c.tag.toLowerCase()} case, out loud style, about ${Math.max(10, c.mins + 5)} minutes. I'm a young professional in AI strategy at a bank, preparing for product management interviews.

Case: ${c.title}
Open with this, in your own words: ${c.brief}

How to run it:
${led === "candidate-led" ? `- Let me drive. Don't give me a structure or tell me what to look at. Wait for me to ask.
- Reveal data only when I ask for something that matches the data bank below, and only that piece. Show numbers as a small table or a simple text bar chart.
- If I ask for something not in the bank, give a short, realistic answer that fits the case, or say it isn't available.
- If I go down a weak path, let me, then ask one question that makes me notice.` : `- Guide me step by step with the key questions below, one at a time. Give me the matching data when I get there.`}
- Push back once on my reasoning, like a real interviewer.
${twist ? `- Partway through, after I've worked through the early data, drop this update: ${twist.update}` : ""}
- Keep replies short. Don't hint at the answer or grade me until the end.

Data bank (reveal only when asked):
${bank.join("\n") || "- Make up realistic numbers consistent with the brief if I ask for data."}

Key questions, in a sensible order: ${c.steps.map(s => s.q).join(" | ")}

What a strong answer covers (keep this to yourself): ${c.strong}${c.path ? " Strong path: " + c.path.join(" → ") + "." : ""}

At the end, ask me for a 60-second recommendation. Then score me 1–5 on Structure, Asking for the right data, Analysis, and Recommendation, give an overall score out of 5, name the one thing to fix next time, and show the strong answer.`;
}
function caseView(long) {
  const r = caseRun(long), c = caseData(r.cid), GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude;
  const tagline = `<div class="sub">${esc(c.tag)} · ${c.mins} min · ${CASE_LABEL[r.mode]}${c.kind === "quick" ? (c.real ? " · real story" : " · scenario") : " · scenario"}</div>`;
  const live = `<a class="btn ghost wide" id="caseLive" href="#" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">Play it live in ${esc(GA.name)}</a>`;
  if (r.i < 0) return `${closeBar()}<section class="casev" style="--k:var(--${T(c.moves[0]) ? T(c.moves[0]).sk : "c"})">${tagline}<h1>${esc(c.title)}</h1>
    <p class="cbrief">${esc(c.brief)}</p>
    <p class="small muted">${r.mode === "quick" ? "One decision. Make your call, then see what happened." : r.mode === "hard" ? "You lead. No hints. Each pick decides what you see next." : r.mode === "long" ? `${c.steps.length} parts. Stop any time and pick it up later.` : "You lead. Each pick decides what you see next. Nudges if you want them."}</p>
    <button class="btn go wide" data-cstart>Start</button>${live}</section>`;
  const picks = r.picks, file = picks.map((p, j) => p != null && c.steps[j] && j < r.i ? c.steps[j].o[p].show : null).filter(Boolean); // data from earlier steps
  const fileHtml = file.length ? `<details class="cfile" ${r.i >= c.steps.length ? "" : "open"}><summary>Case file · ${file.length}</summary>${file.map(dataHtml).join("")}</details>` : "";
  const head = `${closeBar("today", "Save & close")}<section class="casev" style="--k:var(--${T(c.moves[0]) ? T(c.moves[0]).sk : "c"})">${tagline}<h2>${esc(c.title)}</h2>
    <div class="steps">${c.steps.map((_, j) => `<i class="${j < r.i || (j === r.i && picks[j] != null) ? "on" : ""}"></i>`).join("")}${c.say && r.mode !== "quick" ? `<i class="${r.i > c.steps.length ? "on" : ""}"></i>` : ""}</div>`;
  if (r.i < c.steps.length) {
    const st = c.steps[r.i], pick = picks[r.i], opts = shuffle(st.o, c.id + r.i);
    const best = st.o.reduce((b, o, j) => o.s > st.o[b].s ? j : b, 0);
    let body = `${fileHtml}${st.update ? `<div class="cupdate">${esc(st.update)}</div>` : ""}<h3 class="cq2">${esc(st.q)}</h3>`;
    if (pick == null) {
      body += `<div class="opts">${opts.map(([o, j]) => `<button class="opt" data-cpick="${j}">${esc(o.t)}</button>`).join("")}</div>`;
      if (r.mode === "lead") body += `<details class="cnudge"><summary>Need a nudge?</summary><p class="small">${esc(st.o[best].why.split(/(?<=\.)\s/)[0])}</p></details>`;
    } else {
      const o = st.o[pick], strong = o.s === 2;
      body += `<div class="opts">${opts.map(([x, j]) => `<div class="opt ${x.s === 2 ? "right" : j === pick ? "wrong" : ""}">${esc(x.t)}</div>`).join("")}</div>
        <p><b>${c.kind === "quick" ? (strong ? "Good call." : "Not quite.") : strong ? "Strong move." : o.s === 1 ? "Fine, but not the strongest." : "Weak move."}</b> ${c.kind === "quick" ? "" : esc(o.why)}</p>
        ${c.kind === "quick" ? `<div class="cdata"><b>${c.real ? "What happened" : "Strong answer"}</b><p>${esc(c.strong)}</p></div><p><b>Lesson:</b> ${esc(c.lesson)}</p>`
          : !strong ? `<p class="small muted">A strong candidate would: ${esc(lc1(st.o[best].t))}. ${esc(st.o[best].why)}</p>` : ""}
        ${o.show ? `<div class="cgot"><span class="sub">You got</span>${dataHtml(o.show)}</div>` : ""}
        <button class="btn go wide" data-cnext>${r.i + 1 < c.steps.length ? "Next" : c.say && r.mode !== "quick" ? "Make your recommendation" : "See your score"}</button>`;
    }
    return head + body + `</section>`;
  }
  if (r.i === c.steps.length && c.say && r.mode !== "quick" && r.self == null) {
    return head + `${fileHtml}<h3 class="cq2">${esc(c.say)}</h3>
      <p class="small muted">Say it out loud first. Then type or dictate the gist, and compare.</p>
      <textarea id="caseSay" placeholder="Your recommendation">${esc(r.say)}</textarea>
      ${r.showStrong ? `<div class="cdata"><b>A strong answer</b><p>${esc(c.strong)}</p></div>
        <p class="small muted">How close were you?</p><div class="btnrow"><button class="btn ghost" data-cself="0">Missed it</button><button class="btn ghost" data-cself="1">Partly</button><button class="btn k" data-cself="2">Nailed it</button></div>`
        : `<button class="btn go wide" data-cshow>Compare with a strong answer</button><button class="link" data-cself="skip">Skip this part</button>`}</section>`;
  }
  // Scorecard
  const marks = c.steps.map((st, j) => st.o[picks[j]] ? st.o[picks[j]].s : 0).concat(r.self != null && r.self !== "skip" ? [r.self] : []);
  const pct = Math.round(marks.reduce((a, b) => a + b, 0) / (marks.length * 2) * 100);
  return head + `<div class="cscore"><b>${pct}%</b><span>${pct >= 85 ? "Strong. You'd pass this round." : pct >= 60 ? "Solid, with one or two weaker calls." : "Worth another go. Check the strong path."}</span></div>
    <div class="cmarks">${c.steps.map((st, j) => { const s = st.o[picks[j]] ? st.o[picks[j]].s : 0; return `<div><i class="m${s}">${s === 2 ? "✓" : s === 1 ? "~" : "✗"}</i><span>${esc(st.q)}</span></div>`; }).join("")}</div>
    ${c.path ? `<div class="cdata"><b>The strong path</b><ol>${c.path.map(p => `<li>${esc(p)}</li>`).join("")}</ol></div>` : ""}
    <div><span class="small muted">Techniques this case used</span><div class="chips" style="flex-wrap:wrap;margin-top:6px">${c.moves.filter(T).map(id => techChip(id, false)).join("")}</div></div>
    <button class="btn go wide" data-cdone>Done</button>${live}</section>`;
}
function finishCase(r) {
  const c = caseData(r.cid);
  const marks = c.steps.map((st, j) => st.o[r.picks[j]] ? st.o[r.picks[j]].s : 0).concat(r.self != null && r.self !== "skip" ? [r.self] : []);
  const pct = Math.round(marks.reduce((a, b) => a + b, 0) / (marks.length * 2) * 100), xp = (r.mode === "long" ? 30 : 10) + Math.round(pct / 10);
  S.history.push({ d: today(), type: "case", id: c.moves.find(T) || "", cid: c.id, mode: r.mode, pct, xp, kind: "practice", at: Date.now(), u: uid() });
  r.done = true; S.caseRun = null; S.xp = deriveXP(); save(); syncSoon();
  toast(pct >= 85 ? `+${xp} xp. Strong case.` : `+${xp} xp`);
}
function bindCase(long) {
  bindPet && bindPet(); $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  const r = caseRun(long), c = caseData(r.cid), again = top => { S.caseRun = r; delete r.fresh; save(); render(); if (top) scrollTo(0, 0); };
  const lv = $("#caseLive"); if (lv) lv.onclick = () => {
    const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude, p = casePrompt(c, r.mode);
    lv.href = GA.url(p); copyText(p).then(ok => toast(GA.paste ? "Case copied. Paste it into " + GA.name + "." : "Opening " + GA.name + "…"));
  };
  const st = $("[data-cstart]"); if (st) st.onclick = () => { r.i = 0; again(true); };
  $$("[data-cpick]").forEach(b => b.onclick = () => { r.picks[r.i] = +b.dataset.cpick; again(false); });
  const nx = $("[data-cnext]"); if (nx) nx.onclick = () => { r.i++; if (r.i >= c.steps.length && !(c.say && r.mode !== "quick")) r.self = "skip"; again(true); };
  const sy = $("#caseSay"); if (sy) sy.oninput = () => { r.say = sy.value; S.caseRun = r; save(); };
  const sh = $("[data-cshow]"); if (sh) sh.onclick = () => { r.showStrong = true; again(false); };
  $$("[data-cself]").forEach(b => b.onclick = () => { r.self = b.dataset.cself === "skip" ? "skip" : +b.dataset.cself; r.i = c.steps.length + 1; again(true); });
  const dn = $("[data-cdone]"); if (dn) dn.onclick = () => { finishCase(r); go("today"); };
}
