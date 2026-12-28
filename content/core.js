// Content registry. Each skill file calls IX.add(skill, techniques); challenges.js calls IX.challenges(list).
window.IX = {
  lib: [], ch: [],
  add(sk, arr) {
    const base = this.lib.filter(l => l.sk === sk).length;
    arr.forEach((x, j) => { const i = base + j; this.lib.push(Object.assign({ sk, id: sk + (i + 1), tier: i < 8 ? 1 : i < 16 ? 2 : 3 }, x)); });
  },
  qx: {}, qfx: {},
  quizx(obj) { Object.assign(this.qx, obj); },
  quizxFix(obj) { Object.assign(this.qfx, obj); },
  qx2: {},
  quizx2(obj) { Object.assign(this.qx2, obj); },
  qx2f: {},
  quizx2Fix(obj) { for (const [k, v] of Object.entries(obj)) this.qx2f[k] = Object.assign(this.qx2f[k] || {}, v); },
  vars: {},
  variants(obj) { this.vars = obj; },
  moreVariants(obj) { for (const [id, arr] of Object.entries(obj)) this.vars[id] = (this.vars[id] || []).concat(arr); },
  challenges(arr) {
    this.ch = arr.map((x, i) => Object.assign({ id: "x" + (i + 1) }, x));
  },
  // Appends challenges after the original list, so existing challenge ids never shift.
  moreChallenges(arr) {
    const base = this.ch.length;
    arr.forEach((x, i) => this.ch.push(Object.assign({ id: "x" + (base + i + 1) }, x)));
  }
};
