const n2 = v => Math.round(v * 100) / 100;
/* School: the GPA with each class's letter, and everything due as paper cards in their class's colour. */
/** Time left: [text, how full the ring is, colour]. */
function left(D, due) {
  const p = String(due || "").replace(" ", "T").split("T"); if (p.length < 2) return ["", 1, "#8fa3bf", 1e9];
  const q = p[1].split(":"), mn = Math.round((ymd(p[0]) - ymd(D.iso)) / 864e5) * 1440 + +q[0] * 60 + +q[1] - D.min, hr = mn / 60, d = hr / 24;
  if (mn < 0) return ["late", 0, "#c22b2b", mn];
  const K = [[0, .04], [10, .12], [20, .25], [48, .42], [72, .55], [120, .75], [168, .88], [336, 1]]; let f = 1; for (let i = 1; i < K.length; i++) if (hr <= K[i][0]) { f = K[i - 1][1] + (hr - K[i - 1][0]) / (K[i][0] - K[i - 1][0]) * (K[i][1] - K[i - 1][1]); break; }
  return [mn < 60 ? mn + "m" : hr < 36 ? Math.round(hr) + "h" : Math.round(d) + "d", f, hr < 12 ? "#e23b3b" : hr < 36 ? "#e88a1a" : d < 3 ? "#c79a08" : d < 7 ? "#3f9a50" : "#3a78c9", mn];
}
const dueWhen = (D, due) => { const p = String(due || "").replace(" ", "T").split("T"); if (p.length < 2) return ""; const q = p[1].split(":"), m = +q[0] * 60 + +q[1], n = Math.round((ymd(p[0]) - ymd(D.iso)) / 864e5), t = clock(m, 1), d = ymd(p[0]); return n === 0 ? (m >= 1020 ? "tonight " : "today ") + t.replace(/p$/, m >= 1020 ? "" : "p") : n === 1 ? "tmrw " + t : n > 1 && n < 7 ? DOW[d.getDay()] + " " + t : DOW[d.getDay()] + " " + (d.getMonth() + 1) + "/" + d.getDate(); };
/** A countdown ring. */
function ringArc(x, y, r, f, c, bg, w) {
  let o = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + bg + '" stroke-width="' + w + '"/>'; if (f <= 0) return o;
  if (f >= .995) return o + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>';
  const a = f * 2 * Math.PI; return o + '<path d="M' + x + " " + (y - r) + "A" + r + " " + r + " 0 " + (f > .5 ? 1 : 0) + " 1 " + n2(x + r * Math.sin(a)) + " " + n2(y - r * Math.cos(a)) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>';
}
/** One assignment or exam (50 high). */
function paper(D, x) {
  const c = clsHue(D, x[2]), k = COLORS.kindOf({ title: x[1], kind: x[4] === "e" && !/quiz/i.test(x[1]) ? "exam" : "" }), dk = k === "exam", L = left(D, x[3]), g = dk ? grad("h", [[0, "#1f3f86"], [1, "#12244f"]]) : null, bg = dk ? g.u : mix(c, "#f6f1e3", .22), ink = dk ? "#ffffff" : "#1d2433", h = 56;
  let s = (dk ? g.d : "") + rr(0, 0, IN, h, 9, bg); if (!dk) for (let i = 1; i < 4; i++) s += ln(7, i * 16 - .5, IN, i * 16 - .5, "#506eaa", 1, ' stroke-opacity=".15"');
  s = clip(0, 0, IN, h, 9, s + rr(0, 0, 7, h, 0, c)); const y = h / 2;
  s += at(COLORS.svg(COLORS.SYMBOL[k] || "pencil").replace(dk ? 'fill="none"' : "\u0000", 'fill="#ffd23a"'), 16, y - 9, 18, 18, { c: dk ? "#ffd23a" : "#4a5468" });
  s += ringArc(268, y, 13, L[1], dk ? "#8fb8ff" : L[2], dk ? "#0b1838" : "rgba(0,0,0,.15)", 4) + tx(IN - 10, y + 6, L[0], { s: 17, w: 700, a: "end", c: L[3] < 0 ? "#c22b2b" : ink });
  s += tx(43, y - 5, x[1], { s: 15.2, w: 700, c: ink, m: 204 }); const n = fit(shortCls(x[2]), 108, 12.5, 700), w = tw(n, 12.5, 700, F) + 12, st = x[5] === "doing" ? (dk || x[4] === "e" ? "studying" : "started") : x[5] === "ready" ? "ready" : "";
  s += rr(43, y + 2, w, 17, 8.5, c) + tx(49, y + 15, n, { s: 12.5, w: 700, c: "#10151f" }) + tx(43 + w + 5, y + 15, dueWhen(D, x[3]) + (st ? " · " + st : ""), { s: 12.8, c: dk ? "#d5def2" : "#3d4658", m: 249 - 43 - w - 5 });
  return s;
}
function schoolView(D) {
  begin("school"); const w = D.w || {}, g = w.g, H = D.H; let y = frame("school", D, "SCHOOL"); const cls = ((g || {}).cls || []).slice(0, H < 400 ? 3 : 7), n = cls.length, fin = cls.filter(c => c[3]).length;
  if (g) {
    const lh = n > 5 ? 17.5 : 20.5, h = Math.max(78, n * lh + 16);
    O += rr(PAD, y, IN, h, 11, "rgba(143,184,255,.1)") + tx(PAD + 13, y + h / 2 + 2, g.gpa == null ? "–" : num(g.gpa).toFixed(2), { s: 36, w: 700, c: "#f2f6ff" }) + tx(PAD + 13, y + h / 2 + 18, fin && fin === n ? "GPA" : "est. GPA", { s: 13, c: SOFT }) + tx(PAD + 13, y + h / 2 + 33, fin ? (fin === n ? "all final" : fin + " of " + n + " final") : g.cgpa != null ? "cum. " + num(g.cgpa).toFixed(2) : "", { s: 13, c: SOFT });
    let Y = y + (h - n * lh) / 2 + lh / 2 + 5; const X = PAD + 117;
    cls.forEach(c => { const hue = clsHue(D, c[0]), pc = c[2] != null && !c[3] ? Math.round(c[2]) + "%" : ""; O += ci(X + 5, Y - 5, 5.5, hue) + tx(X + 18, Y, shortCls(c[0]), { s: 14, m: 102 }) + tx(X + 126, Y, c[1] || "–", { s: 14.5, w: 700, c: mix(hue, "#ffffff", .8) }) + (c[3] ? spaced(X + 160, Y - .5, "FINAL", { s: 12, f: F, c: "#6fe0a0", sp: .03 }).s : tx(X + 160, Y, pc, { s: 13, c: SOFT })); Y += lh; });
    y += h + 5;
  } else { O += tx(PAD, y + 16, "Open Grades in the Tracker once to show them here.", { s: 13, c: SOFT, m: IN }); y += 26; }
  const a = (w.a || []).slice().sort((p, q) => String(p[3]) < String(q[3]) ? -1 : 1); O += h5(PAD, y + 14, "DUE SOON") + (a.length ? tx(W - PAD, y + 14, a.length + (a.length === 1 ? " item" : " items"), { s: 13, c: SOFT, a: "end" }) : ""); y += 21;
  const rows = a.slice(0, 40).map(x => row(56, () => paper(D, x), 6)); if (!rows.length) rows.push(row(60, () => rr(0, 0, IN, 54, 9, "rgba(143,184,255,.1)") + tx(IN / 2, 32, "Nothing due. Nice.", { s: 14.5, a: "middle", c: "#cfe0ff" })));
  return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: Math.max(60, H - PAD + 4 - y), rows: rows } };
}
