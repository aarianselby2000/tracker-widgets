/* Health: the food bars, the water level, today's food, the streaks (Centrum Men, vitamin D and fiber gummies apart; creatine, with its morning and night dose under it), and what a photo still asks. */
var TIERS = [[500, 13], [365, 12], [200, 11], [150, 10], [100, 9], [60, 8], [45, 7], [30, 6], [21, 5], [14, 4], [7, 3], [3, 2], [1, 1]];
const tierOf = n => { for (let i = 0; i < TIERS.length; i++) if (n >= TIERS[i][0]) return TIERS[i][1]; return 0; };
const VITIC = on => CK.vit(on);

/** One food bar from the Tracker: label and amount over the drawing. b = [fill, bad, good, part, part's stage, plenty, goal]. */
function foodBar(x, y, w, k, label, val, b) {
  const s = 24 / 34, BW = w / s, st = { b: b[1], g: b[2], share: b[3], so: b[4], cb: k === "carbs" ? b[1] : 0, fo: k === "fat" ? b[1] : 0, plenty: !!b[5] }; if (k === "carbs" || k === "fat") st.b = 0;
  const X = Math.max(0, Math.min(1, b[0])) * BW, c = b[1] ? ["#ffb35a", "#ff9a3c", "#ff7a3c", "#ff5a3c", "#ff3c3c"][Math.min(4, b[1] - 1)] : b[2] || b[5] ? "#7fe0a0" : SOFT;
  const tg = b[6] > 0 && b[6] < .985 ? ln(b[6] * BW, 4, b[6] * BW, 30, "#e6ebf0", 1.6, ' stroke-dasharray="3 2.4" opacity=".8"') : "";
  return tx(x, y + 12.5, label, { s: 14, w: 700 }) + tx(x + w, y + 12.5, val, { s: 13.5, a: "end", c: c }) + at('<svg viewBox="-4 0 ' + n1(BW + 8) + ' 34">' + HXB[k](BW, X, st).replace(/<path class="hb-up"[^>]* 8 q-3 -4 0 -8[^>]*\/>/g, "") + tg + "</svg>", x - 2.8, y + 16, w + 5.6, 24);
}
/** A water bottle filled to frac (the Tracker's bottle). */
function bottle(x, y, w, frac) {
  const f = Math.max(0, Math.min(1, frac)), top = 16, h = 74, Y = top + h * (1 - f), a = grad("h", [[0, "#1a222c"], [.35, "#0c1117"], [1, "#141b23"]]), b = grad("v", [[0, "#b9ecff"], [1, "#3fa9f0"]]), id = "b" + (++UID);
  return at('<svg viewBox="0 0 40 92">' + a.d + b.d + '<defs><clipPath id="' + id + '"><rect x="4" y="16" width="32" height="74" rx="8"/></clipPath></defs>' + rr(12, 3, 16, 10, 3, "#79b8d9") + rr(4, top, 32, h, 8, a.u, ' stroke="#62b9ea" stroke-opacity=".65" stroke-width="1.6"') +
    (f > 0 ? '<g clip-path="url(#' + id + ')">' + rr(4, f < 1 ? Y + 2 : Y, 32, top + h - Y, 0, b.u) + (f < 1 ? pa("M-32 " + n1(Y + 2) + " q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 v4 h-80z", "#d8f5ff", null, 0, ' opacity=".9"') : "") + ci(14, 84, 1.6, "#ffffff", ' opacity=".75"') + ci(25, 86, 1.2, "#ffffff", ' opacity=".75"') + "</g>" : "") +
    rr(8, 22, 3, 58, 1.5, "#ffffff", ' opacity=".22"') + ln(4, 53, 12, 53, "#ffffff", 1, ' opacity=".35"') + "</svg>", x, y, w, w * 2.3);
}
function waterPanel(x, y, w, h, oz, goal, size, flat) {
  const n = Math.max(1, Math.ceil(goal / size)), have = Math.max(n, Math.min(6, Math.ceil(oz / size))), per = flat ? have : have === 4 ? 2 : Math.min(have, 3), lines = Math.ceil(have / per), bw = flat ? Math.min(19, (w - 72) / have) : Math.min(27, (w - 8) / per - 1, (h - 58 - 4 * (lines - 1)) / lines / 2.3), bh = bw * 2.3;
  let s = rr(x + .5, y + .5, w - 1, h - 1, 12, "rgba(79,184,240,.1)", ' stroke="#4fb8f0" stroke-opacity=".3"');
  const hh = bh * lines + 4 * (lines - 1), Y = flat ? y + (h - bh) / 2 : y + (h - hh - 46) / 2;
  for (let i = 0; i < have; i++) { const r = Math.floor(i / per), c = Math.min(per, have - r * per); s += bottle(flat ? x + 7 + i * (bw + 1) : x + (w - c * bw - (c - 1)) / 2 + (i - r * per) * (bw + 1), Y + r * (bh + 4), bw, (oz - i * size) / size); }
  if (flat) { const X = x + 7 + have * (bw + 1) + 6; return s + tx(X, y + h / 2 + 2, fmt(oz), { s: 19, w: 700, c: "#8fd6ff" }) + tx(X, y + h / 2 + 15, "of " + fmt(goal) + " oz", { s: 11.5, c: "#b4d6ea", m: x + w - X - 3 }); }
  return s + tx(x + w / 2, Y + hh + 29, fmt(oz), { s: 24, w: 700, a: "middle", c: "#8fd6ff" }) + tx(x + w / 2, Y + hh + 44, "of " + fmt(goal) + " oz", { s: 13, a: "middle", c: "#b4d6ea" });
}
/* The water level. Tracker v164 and newer: how much is in you now, out of a full tank; it was worked out at waterAt and keeps
   falling here at the same pace. Tracker v141 to v163: what you drank minus what was taken away. */
var WZC = ["#ff5a4d", "#ff5a4d", "#ffb14a", "#5cc4f5", "#7fe3c8"], WDROP = '<svg viewBox="0 0 24 24"><path d="M12 2.5c3.6 4.7 6.5 8.2 6.5 12a6.500 6.500 0 0 1-13 0c0-3.800 2.900-7.300 6.500-12z" fill="currentColor"/></svg>';
var WBRAIN = "M42 8c-3-2-7.5 0-7.5 4-1.5 2-1 5 1 6 1 2 4.5 2.5 6.5 1 2 1.5 5.5 1 6.5-1 2-1 2.5-4 1-6 0-4-4.5-6-7.5-4z", WKID = "M35 68c-4-1-6 3-5.5 7s4 6 6 4-.5-3.5-.5-5.5 2-4.5 0-5.5zM49 68c4-1 6 3 5.5 7s-4 6-6 4 .5-3.5.5-5.5-2-4.5 0-5.5z";
function waterFall(h, now) {
  const tank = Math.max(1, num(h.waterTank)), sv = num(h.waterSv), fn = num(h.waterFn), LN = Math.LN2 / 1.5;
  const use = L => tank / 20 * (sv / tank + (1 - sv / tank) * Math.max(0, Math.min(1, (L - sv) / Math.max(1, fn - sv)))) + Math.max(0, L - tank) * LN;
  let L = num(h.waterNow), left = (now - num(h.waterAt)) / 36e5; if (!(left > 0)) return L; left = Math.min(left, 24);
  const k = Math.max(.3, Math.min(1.5, num(h.waterUse) / use(L)));   // slower asleep
  while (left > 0) { const t = Math.min(.25, left); L = Math.max(0, L - k * use(L) * t); left -= t; }
  return L;
}
function waterLevel(h, oz, all, now, wait) {
  if (h.waterNow != null && num(h.waterTank) > 0) {
    const goal = num(h.waterTank), net = Math.round(waterFall(h, now) + num(wait)), sv = num(h.waterSv), fn = num(h.waterFn), met = oz >= all, z = met || net >= goal ? 4 : net >= fn ? 3 : net >= sv ? 2 : 1, go = v => fmt(Math.ceil(v)) + " oz to ";
    return { lost: num(h.waterL), goal: goal, net: net, sv: sv, fn: fn, two: Math.max(sv, Math.min(fn, 2 * fn - goal)), z: z, c: WZC[z], t: fmt(net), end: "full",
      name: ["", "Below survival", "Below functional", "Functional", met ? "Goal met" : "Full for now"][z],
      what: ["", "Can be too little for your kidneys", "Focus and mood can slip", "Focus and energy hold up", met ? "Covered today" : "You still use it up until bed"][z],
      next: met ? "" : z === 1 ? go(sv - net) + "survival" : z === 2 ? go(fn - net) + "functional" : go(all - oz) + "go" };
  }
  const lost = num(h.waterL), goal = Math.max(1, all - lost), net = Math.round((oz - lost) * 10) / 10, sv = num(h.waterSv), fn = num(h.waterFn), z = net >= goal ? 4 : net >= fn ? 3 : net >= sv ? 2 : net >= 0 ? 1 : 0, to = v => fmt(Math.ceil(v - net)) + " oz to ";
  return { lost: lost, goal: goal, net: net, sv: sv, fn: fn, two: Math.max(sv, Math.min(fn, 2 * fn - goal)), z: z, c: WZC[z], t: (net < 0 ? "−" : "") + fmt(Math.abs(net)),
    name: ["Below zero", "Below survival", "Below functional", "Functional", "Goal met"][z],
    what: ["More taken away than you drank", "Can be too little for your kidneys", "Focus and mood can slip", "Focus and energy hold up", "Covered today"][z],
    next: z < 2 ? to(sv) + "survival" : z === 2 ? to(fn) + "functional" : z === 3 ? to(goal) + "goal" : "" };
}
/** The body filled to the level; the brain, heart and muscles, and kidneys stay red (or orange) until their line is passed. */
function waterBody(x, y, h, L) {
  const f = Math.max(0, Math.min(1, L.net / L.goal)), Y = n1(160 - 156 * f), id = "w" + (++UID), line = (v, c) => { const q = n1(160 - 156 * v / L.goal); return ln(10, q, 74, q, c, 2.2, ' stroke-dasharray="6 4"'); };
  const og = (v, a, b) => { const ok = L.net >= v, c = ok ? "#7fe3c8" : L.z === 2 ? "#ffb14a" : "#ff5a4d", e = ok ? "#e6fff8" : L.z === 2 ? "#fff0d0" : "#ffd0c8"; return (b ? pa(b, "none", c, 4, ' stroke-linecap="round"') : "") + pa(a, "none", c, 6, ' stroke-linejoin="round" opacity=".35"') + pa(a, c, e, 1.6, ' stroke-linejoin="round"'); };
  return at('<svg viewBox="0 0 84 164"><defs><clipPath id="' + id + '"><path d="' + WBD + '"/></clipPath></defs>' + pa(WBD, "rgba(255,255,255,.07)") +
    (f > 0 ? '<g clip-path="url(#' + id + ')">' + rr(0, +Y, 84, 164, 0, L.c, ' opacity=".5"') + (f < 1 ? pa("M-4 " + Y + "q7 -4 14 0t14 0 14 0 14 0 14 0 14 0 14 0v5h-98z", L.c, null, 0, ' opacity=".85"') : "") + "</g>" : "") +
    pa(WBD, "none", mix(L.c, "#ffffff", .7), 2) + line(L.sv, L.net >= L.sv ? "#7fe3c8" : "#ff8a7d") + line(L.fn, L.net >= L.fn ? "#7fe3c8" : "#ffc46a") +
    og(L.fn, WBRAIN) +
    og(L.two, "M45 46c-2-3-7-2-7 2 0 4 5 6 7 9 2-3 7-5 7-9 0-4-5-5-7-2z", "M17 50c-2 5-3 11-3.5 16M67 50c2 5 3 11 3.5 16M33 101c-1.5 8-1.5 14 0 21M51 101c1.5 8 1.5 14 0 21") +
    og(L.sv, WKID) + "</svg>", x, y, h * 84 / 164, h);
}
/** Text that gets a little smaller before it's cut short. */
function tf(x, y, t, o, min) { let z = o.s; while (z > min && tw(t, z, o.w || 400, F) > o.m) z -= .25; return tx(x, y, t, Object.assign({}, o, { s: z })); }
/** "11 oz to functional", or "11 oz to go" where that doesn't fit. */
const waterNext = (L, m, w) => tw(L.next, 11, w, F) <= m ? L.next : L.next.replace(/ to .*/, " to go");
/** "−16 / 90 oz" in the level's colour, as big as fits. */
function waterNum(x, y, w, s, L) {
  const g = "/ " + fmt(L.goal) + " oz", gs = Math.min(13, s * .68), gw = tw(g, gs, 400, F) + 4; while (s > 13 && tw(L.t, s, 700, F) + gw > w) s -= .5;
  return tx(x, y, L.t, { s: s, w: 700, c: mix(L.c, "#ffffff", .82) }) + tx(x + tw(L.t, s, 700, F) + 4, y, g, { s: gs, c: SOFT });
}
function waterLevelPanel(x, y, w, h, L, flat) {
  const soft = mix(L.c, "#ffffff", .7), taken = "−" + fmt(L.lost) + " oz taken"; let s = rr(x + .5, y + .5, w - 1, h - 1, 12, alpha(L.c, .12), ' stroke="' + L.c + '" stroke-opacity=".5"');
  if (flat) {
    const tall = h > 110, fh = Math.min(h - 12, 80), X = x + 7 + fh * 84 / 164 + 6, m = x + w - X - 5, lh = tall ? 13.8 : 14.5; s += waterBody(x + 7, y + (h - fh) / 2, fh, L);
    const R = (tw(L.name, 11.5, 700, F) <= m ? [L.name] : wrap(L.name, m, 12.5, 700, 2)).map(t => [t, { s: 12.5, w: 700, c: soft }]); if (tall) wrap(L.what, m, 11.5, 400, 3).forEach(t => R.push([t, { s: 11.5, c: INK }]));
    if (L.lost) R.push([taken, { s: 12, w: 700, c: "#ff8a7d" }]); if (L.next) R.push([waterNext(L, m, 700), { s: 12, w: 700, c: "#9fdcff" }]);
    while (R.length > 1 && 24 + R.length * lh > h) R.splice(tall && R.length > 3 ? R.length - 3 : R.length - 1, 1);
    let Y = y + (h - 20 - R.length * lh) / 2 + 17; s += waterNum(X, Y, m, 19, L); Y += 1; R.forEach(r => { Y += lh; r[1].m = m; s += tf(X, Y, r[0], r[1], 11); }); return s;
  }
  const IW = w - 12, X = x + 6, small = h < 200, name = wrap(L.name, IW, 13.5, 700, small ? 1 : 2), what = wrap(L.what, IW, 12, 400, small ? 1 : 2), room = h - 9 - (L.lost ? 20 : 3) - 24 - name.length * 15 - what.length * 13.5 - (L.next ? 16 : 0) - 4, fh = Math.min(room, (w - 60) * 164 / 84), fw = fh * 84 / 164;
  let Y = y + 7 + (room - fh) / 2; s += waterBody(X + 2, Y, fh, L);
  // the three lines beside the body, with what each one is for
  const V = [[L.goal, "#9fdcff"], [L.fn, "#ffc46a"], [L.sv, "#ff8a7d"]], q = V.map(v => Y + fh * (160 - 156 * v[0] / L.goal) / 164 + (v[0] === L.goal ? 4 : 0)); for (let i = 1; i < 3; i++) if (q[i] < q[i - 1] + 15) q[i] = q[i - 1] + 15;
  V.forEach((v, i) => { const on = L.net >= v[0], c = on ? "#7fe3c8" : v[1], lx = X + fw + 6; s += tx(lx, q[i] + 4.5, fmt(v[0]), { s: 13.5, w: 700, c: c }); const nx = lx + tw(fmt(v[0]), 13.5, 700, F) + 4;
    s += on ? pa("M" + n1(nx) + " " + n1(q[i]) + "l3 3 5.500-6", "none", c, 2, ' stroke-linecap="round" stroke-linejoin="round"') : i ? at('<svg viewBox="' + (i === 1 ? "32 6 20 15" : "28 66 28 15") + '">' + pa(i === 1 ? WBRAIN : WKID, c) + "</svg>", nx, q[i] - 5.5, i === 1 ? 15 : 18, i === 1 ? 11 : 10) : tw(L.end || "goal", 11, 400, F) <= x + w - 3 - nx ? tx(nx, q[i] + 4, L.end || "goal", { s: 11, c: SOFT }) : ""; });
  Y += fh + 2;
  if (L.lost) { s += rr(X, Y, IW, 17, 8.5, "rgba(255,90,77,.2)", ' stroke="#ff5a4d" stroke-opacity=".5"'); const tl = tw(taken, 12, 700, F), tx0 = X + (IW - tl - 13) / 2; s += at(WDROP, tx0, Y + 3, 10, 11, { c: "#ff8a7d" }) + tx(tx0 + 13, Y + 12.8, taken, { s: 12, w: 700, c: "#ff9d92" }); Y += 18; }
  Y += 22; s += waterNum(X, Y, IW, 22, L); Y += 2; name.forEach(t => { Y += 15; s += tx(X, Y, t, { s: 13.5, w: 700, c: soft }); }); what.forEach(t => { Y += 13.5; s += tx(X, Y, t, { s: 12, c: INK }); }); if (L.next) s += tf(X, Y + 15.5, waterNext(L, IW, 700), { s: 12, w: 700, c: "#9fdcff", m: IW }, 11);
  return s;
}
const scoreCol = s => s >= 4 ? "#6fd39b" : s >= 1 ? "#46c79a" : s === 0 ? GREY : s >= -2 ? "#F0A040" : s >= -4 ? "#F0835C" : "#F07070";
const SCORE = { 7: "crown", 6: "star", 5: "star", 4: "flower", 3: "flower", 2: "plant", 1: "sprout", "-1": "wilt", "-2": "wilt", "-3": "warn", "-4": "warn", "-5": "warn", "-6": "fire", "-7": "skull" };
const FOODPIC = { sat: "f", fat: "f" };
/** A food: {name, kcal, at, p, c, f, serving, score, mk, n, wait}. Returns the row (47 high). */
function foodRow(x) {
  const g = grad("h", [[0, "#ff9f57", .17], [1, "#ffffff", .06]]), mk = /^n-/.test(x.mk || "") ? "mix" : FOODPIC[x.mk] || x.mk; let s = g.d + rr(0, 0, IN, 47, 11, g.u), R = IN - 5;
  s += at(MK[mk] || MK.mix, 10, 10, 27, 27);
  if (!x.wait) { s += rr(R - 34, 5, 34, 37, 10, alpha(A, .18)) + PLUS(R - 17, 23.5, 6.5, A); hit(R - 38, 0, 43, 47, { op: "food", again: x.name, kcal: x.kcal, p: x.p, c: x.c, f: x.f }, "Add " + x.name + " again"); }
  R -= x.wait ? 2 : 40;
  if (x.kcal >= 0) { const t = fmt(x.kcal); s += tx(R, 30, t, { s: 17, w: 700, c: "#ffb37a", a: "end" }); R -= tw(t, 17, 700, F) + 7; }
  if (x.score != null) { const t = (x.score > 0 ? "+" : x.score < 0 ? "−" : "") + Math.abs(x.score), i = SCORE[x.score], w = tw(t, 13, 700, F) + (i ? 15 : 0) + 11, c = scoreCol(x.score);
    s += rr(R - w, 13, w, 21, 7, alpha(c, .2)) + (i ? at('<svg viewBox="0 0 16 16">' + RIC[i] + "</svg>", R - w + 5, 17, 13, 13, { c: c }) : "") + tx(R - 6, 28, t, { s: 13, w: 700, c: c, a: "end" }); R -= w + 6; }
  const m = R - 46; s += tx(45, 20, x.name, { s: 14, w: 700, m: m });
  let X = 45; const put = (t, o) => { if (X + tw(t, o.s, o.w || 400, F) > 45 + m) return; s += tx(X, 37, t, o); X += tw(t, o.s, o.w || 400, F) + 6; };
  if (x.sub) put(fit(x.sub, m, 12.2), { s: 12.2, c: SOFT });
  if (x.p >= 0) { put("P " + fmt(x.p), { s: 12.2, w: 700, c: "#6B9CEC" }); put("C " + fmt(x.c), { s: 12.2, w: 700, c: "#E8BD34" }); put("F " + fmt(x.f), { s: 12.2, w: 700, c: "#EE77AE" }); }
  return s;
}
/** A streak on its fire: icon, days, what it's for. Tapping checks it off for today. */
function streakBtn(x, y, w, h, o) {
  const t = tierOf(o.n), c = t ? FIREC[t] : ["#39424d", "#6b7480", "#9aa4b1"], sh = t ? mix(c[0], "#05070c", .22) : null;
  let s = rr(x, y, w, h, 11, t ? mix(c[0], "#0b0f16", o.smo ? .12 : .3) : "rgba(255,255,255,.08)");
  if (t) s += clip(x, y, w, h, 11, at('<svg viewBox="0 0 200 100">' + (o.smo ? smoulderHTML(t) : fireHTML(t)) + "</svg>", x - 2, y + h * (o.smo ? -.3 : .12), w + 4, h * (o.smo ? 1.3 : .88), { flat: 1 }));
  s += rr(x + .75, y + .75, w - 1.5, h - 1.5, 10.5, "none", ' stroke="' + (o.on ? "#46d3b5" : o.smo ? mix(c[1], "#3a3634", .5) : c[1]) + '" stroke-width="1.5"');
  const ix = o.tight ? 25 : 36;   // beside the three supplement buttons there's less room
  s += o.tight ? at(o.ic, x + 4, y + h / 2 - 9.5, 19, 19) : at(o.ic, x + 7, y + h / 2 - 12, 24, 24);
  const T = (Y, v, q) => (sh ? '<g stroke="' + sh + '" stroke-width="3" stroke-linejoin="round" opacity=".85">' + tx(x + ix, Y, v, Object.assign({}, q, { c: sh })) + "</g>" : "") + tx(x + ix, Y, v, q), m = w - ix - 4 - (o.on ? 15 : 0);
  s += T(y + h / 2 - 2.5, o.top || daysOf(o.n || 0, o.tight && (o.n > 99 || o.on || !o.left)), { s: 14.5, w: 700, c: "#fff", m: m }) + T(y + h / 2 + 12, o.label, { s: 11.5, w: 500, c: "#fff", m: w - ix - (o.tight ? 2 : 4) });
  if (o.on) s += ci(x + w - 12, y + 12, 7.5, "#46d3b5") + pa("M" + n1(x + w - 15.5) + " " + (y + 12) + "l2.6 2.6 4.6-5", "none", "#04211b", 2, ' stroke-linecap="round" stroke-linejoin="round"');
  else if (o.n && !o.left) s += ci(x + w - 12, y + 12, 7.5, "#ffd23a") + tx(x + w - 12, y + 16.3, "!", { s: 12, w: 900, c: "#2b1f00", a: "middle" });
  hit(x, y, w, h, o.act, o.say);
  return s;
}
/** "16 days", or "121 d" where a long streak has little room. */
const daysOf = (n, short) => n + (short ? " d" : n === 1 ? " day" : " days");
/** A supplement's small check-off (5.12): icon, days in a row, name; the corner says checked, or "!" when today keeps the streak. */
function suppTile(x, y, w, h, o) {
  const t = tierOf(o.n), c = t ? FIREC[t] : ["#39424d", "#6b7480", "#9aa4b1"], sh = t ? mix(c[0], "#05070c", .22) : null, X = x + w / 2;
  let s = rr(x, y, w, h, 11, t ? mix(c[0], "#0b0f16", o.smo ? .12 : .3) : "rgba(255,255,255,.08)");
  if (t) s += clip(x, y, w, h, 11, at('<svg viewBox="0 0 200 100">' + (o.smo ? smoulderHTML(t) : fireHTML(t)) + "</svg>", x - 2, y + h * (o.smo ? -.2 : .3), w + 4, h * (o.smo ? 1.2 : .7), { flat: 1 }));
  s += rr(x + .75, y + .75, w - 1.5, h - 1.5, 10.5, "none", ' stroke="' + (o.on ? "#46d3b5" : o.smo ? mix(c[1], "#3a3634", .5) : c[1]) + '" stroke-width="1.5"') + at(o.ic, X - 11 - (o.on || (o.n && !o.left) ? 5 : 0), y + 4, 22, 22);
  const T = (Y, v, q) => { q.a = "middle"; q.m = w - 3; return (sh ? '<g stroke="' + sh + '" stroke-width="3" stroke-linejoin="round" opacity=".85">' + tx(X, Y, v, Object.assign({}, q, { c: sh })) + "</g>" : "") + tx(X, Y, v, q); };
  s += T(y + 37.5, daysOf(o.n, o.n > 99), { s: 12.3, w: 700, c: "#fff" }) + T(y + 49.5, o.label, { s: 11, w: 500, c: "#fff" });
  if (o.on) s += ci(x + w - 9.5, y + 9.5, 6.5, "#46d3b5") + pa("M" + n1(x + w - 12.6) + " " + (y + 9.6) + "l2.3 2.3 4-4.4", "none", "#04211b", 1.8, ' stroke-linecap="round" stroke-linejoin="round"');
  else if (o.n && !o.left) s += ci(x + w - 9.5, y + 9.5, 6.5, "#ffd23a") + tx(x + w - 9.5, y + 13.4, "!", { s: 11, w: 900, c: "#2b1f00", a: "middle" });
  hit(x, y, w, h, o.act, o.say);
  return s;
}
/** Food and Gifts from shares, the Tracker's own sums (splitTotal): an item with no price counts as an average one. */
function splitParts(total, lines, share) {
  const pr = lines.map(l => l.p != null && isFinite(+l.p) && +l.p >= 0 ? +l.p : null), known = pr.filter(v => v != null), sum = known.reduce((a, v) => a + v, 0), avg = known.length && sum > 0 ? sum / known.length : 1;
  const w = pr.map(v => sum > 0 ? (v == null ? avg : v) : 1), all = w.reduce((a, v) => a + v, 0), mine = all > 0 ? w.reduce((a, v, i) => a + v * share[i], 0) / all : 1, food = Math.round(total * mine * 100) / 100;
  return { food: food, gift: Math.round((total - food) * 100) / 100 };
}
var WHO = [["Mine", 1, "#46d3b5", "#04211b"], ["Half", .5, "#ffd166", "#2b1f00"], ["Theirs", 0, "#ff8fc4", "#34081f"]];
/** One line of a shared receipt: name, price, and Mine / Half / Theirs. w = width. */
function shareRow(name, sub, v, w, actOf) {
  const cur = v === 1 ? 0 : v === 0 ? 2 : 1, bw = [47, 43, 55], R = w - 145; let s = rr(0, 2, 4, 40, 2, WHO[cur][2]), X = R;
  s += tx(12, 19, name, { s: 14, w: 700, m: R - 20 }) + tx(12, 35, sub, { s: 12.5, c: SOFT, m: R - 20 });
  s += rr(R + .5, 2.5, 144, 39, 10, "none", ' stroke="#ffffff" stroke-opacity=".25"');
  WHO.forEach((q, i) => { if (i === cur) s += rr(X + 1, 3, bw[i] - 2, 38, 9, q[2]); else if (i && i - 1 !== cur) s += ln(X, 6, X, 38, "#ffffff", 1, ' opacity=".18"'); s += tx(X + bw[i] / 2, 26.8, q[0], { s: 13, w: 700, a: "middle", c: i === cur ? q[3] : "#d3d8df" }); hit(X, 0, bw[i], 44, actOf(q[1]), q[0] + ": " + name); X += bw[i]; });
  return s;
}
/** Runs f with its own drawing and taps, and returns a list row. */
function row(h, f, gap) { const o = O, t = HITS; HITS = []; const s = f(), r = { h: h + (gap == null ? 5 : gap), s: s, hits: HITS }; O = o; HITS = t; return r; }

function health(D) {
  begin("health");
  const w = D.w || {}, h = w.h || {}, H = D.H; let y = frame("health", D, "HEALTH");
  const gone = {}; pend(D, "ask").forEach(e => gone[e.ask] = 1);
  const asks = (h.asks || []).filter(a => a && !gone[a.id]), rc = asks.filter(a => a.k === "r")[0], q = asks.filter(a => a.k !== "r")[0], a = asks[0];
  if (a && a.k === "r") return receipt(D, a, y, asks.length);
  // what's waiting on the phone counts right away
  const T = { cal: [num(h.kcal), num(h.kcalT)], p: [num(h.p), num(h.pT)], c: [num(h.c), num(h.cT)], f: [num(h.f), num(h.fT)], na: [num(h.na), num(h.naL, 2300)], caf: [num(h.caf), num(h.cafL, 400)] }, B = h.bars || {}, add = { cal: 0, p: 0, c: 0, f: 0 };
  pend(D, "food").forEach(e => { if (e.kcal != null) { add.cal += num(e.kcal); add.p += num(e.p); add.c += num(e.c); add.f += num(e.f); } });
  // the Tracker's rule: a bar ends at the goal, or at today's amount once that's past it (then the goal is a mark inside)
  const bar = k => { const t = T[k], b = (B[k] || []).slice(), none = !b.length; if (none) b.push(0, 0, 0, 0, 0, 0, 1); if (add[k]) t[0] += add[k];
    if ((none || add[k]) && t[1] > 0) { const end = Math.max(t[0], t[1]); b[0] = t[0] / end; b[6] = t[1] / end; } if (none) b[2] = b[0] >= .9 && b[6] >= .95 ? 1 : 0; return b; };
  let oz = num(h.water), wait = 0; pend(D, "water").forEach(e => { oz += num(e.oz); wait += num(e.oz); });
  const goal = num(h.waterG, 100) || 100, size = num(h.bottle, 40) || 40;
  const bars = [["cal", "calories", "Calories", ""], ["p", "protein", "Protein", " g"], ["c", "carbs", "Carbs", " g"], ["f", "fat", "Fat", " g"]].concat(h.na == null ? [] : [["na", "sodium", "Sodium", " mg"]], [["caf", "caffeine", "Caffeine", " mg"]]).map(k => { const b = bar(k[0]), t = T[k[0]]; return { k: k[1], l: k[2], v: fmt(Math.round(t[0])) + (t[1] > 0 ? " / " + fmt(Math.round(t[1])) : "") + k[3], b: b }; });
  const foot = 108, need = q ? 168 : 0; let nb = q ? 2 : bars.length; if (nb === 6 && H - PAD - foot - y - nb * 44 - 30 < 96) { bars.splice(4, 1); nb = 5; }   // sodium shows where two foods still fit under it
  while (nb > 2 && H - PAD - foot - y - nb * 44 - 30 - need < 52) nb--;
  const flat = nb < 4, L = h.waterL == null || !num(h.waterSv) ? null : waterLevel(h, oz, goal, num(D.now.ts), wait), ww = L ? (flat ? 148 : 114) : flat ? 128 : 90, bw = IN - 12 - ww;
  for (let i = 0; i < nb; i++) O += foodBar(PAD, y + i * 44, bw, bars[i].k, bars[i].l, bars[i].v, bars[i].b);
  O += L ? waterLevelPanel(W - PAD - ww, y, ww, nb * 44 - 6, L, flat) : waterPanel(W - PAD - ww, y, ww, nb * 44 - 6, oz, goal, size, flat);
  y += nb * 44;
  if (q) y = question(D, q, y, asks.length);
  // today's food
  const left = T.cal[1] > 0 ? (T.cal[0] < T.cal[1] ? fmt(Math.round(T.cal[1] - T.cal[0])) + " kcal" + (T.p[1] > T.p[0] ? ", " + fmt(Math.round(T.p[1] - T.p[0])) + " g protein" : "") + " left" : T.p[1] > T.p[0] ? fmt(Math.round(T.p[1] - T.p[0])) + " g protein left" : "Calorie goal reached") : "";
  y += 18; O += h5(PAD, y, "TODAY’S FOOD") + tx(W - PAD, y, left, { s: 13, c: SOFT, a: "end", m: 200 }); y += 7;
  const rows = [], today = {};
  pend(D, "photo").forEach(() => rows.push(row(47, () => foodRow({ name: "Photo", kcal: -1, p: -1, sub: "read when the Tracker opens", mk: "mix", wait: 1 }))));
  pend(D, "food").forEach(e => rows.push(row(47, () => foodRow({ name: String(e.text || ""), kcal: e.kcal != null ? num(e.kcal) : -1, p: e.kcal != null ? num(e.p) : -1, c: num(e.c), f: num(e.f), sub: "waiting to sync", mk: "mix", wait: 1 }))));
  const ap = s => /^\d{1,2}:\d{2}$/.test(s || "") ? clock(+s.split(":")[0] * 60 + +s.split(":")[1], 1) : "";
  (h.foods || []).slice().reverse().forEach(x => { today[String(x[0]).toLowerCase()] = 1; rows.push(row(47, () => foodRow({ name: x[0], kcal: num(x[1], -1), sub: ap(x[2]) || x[6], p: num(x[3], -1), c: num(x[4]), f: num(x[5]), score: typeof x[8] === "number" ? x[8] : null, mk: x[9] || "mix" }))); });
  if (!rows.length) rows.push(row(24, () => tx(4, 16, "Nothing logged yet today", { s: 13.5, c: GREY })));
  const cm = (h.common || []).filter(x => !today[String(x[0]).toLowerCase()]);
  if (cm.length) { rows.push(row(20, () => h5(0, 14, "YOU EAT THESE A LOT"), 2)); cm.forEach(x => rows.push(row(47, () => foodRow({ name: x[0], kcal: num(x[1], -1), sub: x[7] >= 2 ? x[7] + "×" : x[5], p: num(x[2], -1), c: num(x[3]), f: num(x[4]), score: typeof x[6] === "number" ? x[6] : null, mk: x[8] || "mix" })))); }
  const list = { x: PAD, y: y, w: IN, h: Math.max(40, H - PAD - foot - y), rows: rows };
  // water by the bottle, food and the camera
  let Y = H - PAD - 102, X = PAD;
  [[.25, "+¼"], [.5, "+½"], [1, "+1"]].forEach(b => { O += btn(X, Y, 53, 40, b[1], { bg: "rgba(91,179,240,.16)", bd: "rgba(91,179,240,.36)", c: "#8fd0f8", s: 14.5, pw: 12, pic: (px, py) => bottle(px, py - 14, 12, b[0]) }, { op: "water", oz: Math.round(size * b[0] * 10) / 10 }, "Add " + fmt(size * b[0]) + " oz of water"); X += 58; });
  O += btn(X, Y, 104, 40, "Food", { bg: A, c: "#12161b", s: 14.5, pw: 12, pic: (px, py) => PLUS(px + 6, py, 5.5, "#12161b", 2.2) }, { open: "food" }, "Add food"); X += 109;
  O += btn(X, Y, W - PAD - X, 40, "", { bg: alpha(A, .18), bd: alpha(A, .4), pic: cam(A), pw: 22 }, { open: "food", camera: 1 }, "Photo of food or a receipt");
  // the streaks: Centrum Men, vitamin D and fiber gummies (one Vitamins button for a Tracker from before version 143); then creatine: one streak, with the morning (5 g) and night (10 g) doses under it, each with its brushing
  // a streak whose miss yesterday was forgiven smoulders until it's taken (the Tracker says which, since version 144)
  const smo = (k, on) => !on && (h.sm || []).indexOf(k) >= 0;
  Y += 46; const last = k => { const l = pend(D, "supps").filter(e => (!e.which && k !== "fb" && k !== "crm") || e.which === k || (e.which === "vit" && (k === "mv" || k === "vd")) || (k === "crm" && e.which === "cr5")); return l.length ? l[l.length - 1] : null; };
  const n0 = h.cr == 1, pc = last("cr"), nt = pc ? pc.on !== false : n0, a0 = h.crA == 1, pm = last("crm"), am = pm ? pm.on !== false : a0, any = am || nt, v0 = h.vit == 1, pv = last("vit"), v1 = pv ? pv.on !== false : v0;
  const bump = (n, was, now) => Math.max(0, num(n) + (now && !was ? 1 : was && !now ? -1 : 0)), all = bump(h.crT == null ? h.crS : h.crT, a0 || n0, any), cl = any ? 1 : num(h.crL, 1);
  const apart = h.vd != null, vw = apart ? 156 : 98, cx = PAD + vw + 5, cw = IN - vw - 5, bw2 = (cw - 5) / 2, vn = bump(h.vitS, v0, v1);
  if (apart) [["mv", "Centrum", "Centrum Men", v0, h.vitS, h.vitL], ["vd", "Vit D", "Vitamin D gummies", h.vd == 1, h.vdS, h.vdL], ["fb", "Fiber", "Fiber gummies", h.fb == 1, h.fbS, h.fbL]].forEach((b, i) => {
    const p = last(b[0]), on = p ? p.on !== false : b[3], n = bump(b[4], b[3], on);
    O += suppTile(PAD + i * 53, Y, 50, 56, { n: n, on: on, smo: smo(b[0], on), left: b[5] == null ? 1 : num(b[5]), label: b[1], ic: CK[b[0]](true), act: { op: "supps", which: b[0], on: !on }, say: b[2] + ", " + n + "-day streak" }); });
  else O += streakBtn(PAD, Y, vw, 56, { n: vn, on: v1, smo: smo("mv", v1), left: h.vitL == null ? 1 : h.vitL, label: "Vitamins", ic: VITIC(true), act: { op: "supps", which: "vit", on: !v1 }, say: "Vitamins, " + vn + "-day streak" });
  const t = tierOf(all), cold = smo("crT", any), fc = t ? FIREC[t] : ["#39424d", "#6b7480", "#9aa4b1"], lab = !all ? "Creatine streak" : all + (cl <= 0 ? "-day creatine · tonight" : "-day creatine streak");
  O += (cold ? at(flame(0, [mix(fc[0], "#2a2422", .5), fc[0], fc[1]]), cx + 2, Y + 6, 9, 8) + pa("M" + n1(cx + 6.5) + " " + n1(Y + 5) + "c-3-2 2.5-3-.5-6", "none", "#b4bcc6", 1.3, ' stroke-linecap="round" opacity=".7"') : at(flame(0, [fc[0], fc[1], fc[2] || "#ffffff"]), cx + 1, Y, 11, 14)) + tx(cx + 16, Y + 11.5, lab, { s: 12.5, w: 700, c: t ? mix(fc[2] || fc[1], "#ffffff", .45) : SOFT, m: cw - 18 });
  [["crm", "5 g", "Morning", am, "Morning creatine, 5 grams, with brushing"], ["cr", (num(h.crG, 10) || 10) + " g", "Night", nt, "Night creatine, 10 grams, with brushing"]].forEach((b, i) => {
    O += streakBtn(cx + i * (bw2 + 5), Y + 17, bw2, 39, { n: all, top: b[1], on: b[3], smo: cold, left: cl, label: b[2], tight: apart, ic: CK.cr(true), act: { op: "supps", which: b[0], on: !b[3] }, say: b[4] }); });
  return { svg: done(), hits: HITS, list: list };
}

/** A question about a photo: the choices with their calories, or type it, use the best guess, or don't log it. */
function question(D, a, y, n) {
  const L = wrap(a.q || "What is this?", IN - 24, 16, 700, 2), op = (a.o || []).slice(0, 4), rowsN = Math.ceil(op.length / 2), h = 22 + L.length * 19 + 10 + rowsN * 50 + 34, g = grad("d", [[0, "#ffd166", .2], [1, "#ffd166", .07]]);
  y += 2; O += g.d + rr(PAD + .5, y + .5, IN - 1, h - 1, 14, g.u, ' stroke="#ffd166"');
  let Y = y + 24; L.forEach(t => { O += tx(PAD + 12, Y, t, { s: 16, w: 700 }); Y += 19; });
  O += tx(PAD + 12, Y - 1, (a.g ? "From your photo (" + a.g + "). " : "From your photo. ") + "Not logged yet." + (n > 1 ? " " + (n - 1) + " more after this." : ""), { s: 13, c: SOFT, m: IN - 24 }); Y += 8;
  op.forEach((o, i) => { const one = op.length % 2 && i === op.length - 1, w = one ? IN - 24 : (IN - 30) / 2, X = PAD + 12 + (i % 2) * (w + 6); O += rr(X + .5, Y + .5, w - 1, 43, 11, "rgba(255,255,255,.13)", ' stroke="#ffffff" stroke-opacity=".24"') + tx(X + w / 2, Y + (o[1] != null ? 19 : 27), o[0], { s: 14.5, w: 700, a: "middle", m: w - 12 }) + (o[1] != null ? tx(X + w / 2, Y + 35, fmt(o[1]) + " kcal", { s: 12.5, a: "middle", c: SOFT }) : ""); hit(X, Y, w, 44, { op: "ask", ask: a.id, pick: i, label: o[0] }, o[0]); if (i % 2 || one) Y += 50; });
  if (op.length && op.length % 2 === 0) { } 
  const cw = (IN - 12) / 3;[["Type an answer", { open: "ask", ask: a.id, q: a.q }], ["Use best guess", { op: "ask", ask: a.id, guess: 1 }], ["Don’t log it", { op: "ask", ask: a.id, drop: 1 }]].forEach((t, i) => { const X = PAD + 6 + i * cw; O += tx(X + cw / 2, Y + 20, t[0], { s: 13.5, w: 700, c: "#ffd166", a: "middle", m: cw - 6 }); hit(X, Y - 4, cw, 38, t[1], t[0]); });
  return y + h + 2;
}

/** The pay buttons: tapping one saves. */
function payRow(x, y, w, act, hi) {
  const c = [["My card", "Self"], ["Mom", "Mom"], ["Dad", "Dad"], ["Cash", "Cash"]], bw = (w - 15) / 4;
  c.forEach((p, i) => { const on = hi ? hi === p[1] : i === 0; O += btn(x + i * (bw + 5), y, bw, 42, p[0], { s: 14, bg: on ? A : "rgba(255,255,255,.12)", c: on ? "#12161b" : INK }, act(p[1]), "Save, paid with " + p[0]); });
}
/** A shared receipt: whose each item was, then how it was paid. It takes the whole widget until it's answered. */
function receipt(D, a, y, n) {
  const ui = ((D.ui || {}).ask || {})[a.id] || {}, lines = (a.i || []).map(x => ({ n: x[0], p: x[1], k: x[2], q: x[3], o: x[4] })), sh = lines.map((l, i) => ui.sh && ui.sh[i] != null ? +ui.sh[i] : 1), pk = ui.pk || {}, H = D.H, B = H - PAD + 2;
  const g = grad("d", [[0, "#ffd166", .2], [1, "#ffd166", .07]]); O += g.d + rr(PAD + .5, y + .5, IN - 1, B - y - 1, 14, g.u, ' stroke="#ffd166"');
  O += tx(PAD + 12, y + 24, (a.s || "Receipt") + (num(a.t) ? " · " + usd(a.t) : ""), { s: 16, w: 700, m: IN - 24 - (n > 1 ? 60 : 0) }) + (n > 1 ? tx(W - PAD - 12, y + 24, "1 of " + n, { s: 12.5, c: "#ffd166", a: "end" }) : "") + tx(PAD + 12, y + 41, "Tap whose each item was. Only yours counts as food.", { s: 12.5, c: SOFT, m: IN - 18 });
  const rows = lines.map((l, i) => { const ask = l.o && l.o.length && sh[i] > 0; return row(ask ? 94 : 44, () => {
    let s = shareRow(l.n, [l.p != null ? usd(l.p) : "", sh[i] ? fmt(Math.round(l.k * sh[i])) + " kcal" : "0 kcal"].filter(Boolean).join(" · "), sh[i], IN - 20, v => ({ op: "askset", ask: a.id, i: i, v: v, n: lines.length }));
    if (ask) { s += tx(12, 58, l.q, { s: 12.5, c: "#ffd166", m: IN - 40 }); const bw = (IN - 32 - 5 * (l.o.length - 1)) / l.o.length; l.o.forEach((t, j) => { const on = pk[i] === j; s += btn(12 + j * (bw + 5), 64, bw, 28, t, { s: 12.5, r: 8, bg: on ? "#ffd166" : "rgba(255,255,255,.12)", c: on ? "#2b1f00" : INK }, { op: "askset", ask: a.id, i: i, pk: j, n: lines.length }, t); }); }
    return s; }, 8); });
  const P = splitParts(num(a.t), lines, sh), money = num(a.t) > 0, fy = B - (money ? 152 : 58);
  const list = { x: PAD + 10, y: y + 50, w: IN - 20, h: Math.max(40, fy - y - 54), rows: rows, rw: IN - 20 };
  if (money) {
    O += ic("MI_Food", PAD + 12, fy + 2, 24) + tx(PAD + 41, fy + 19, "Food", { s: 14.5 }) + tx(PAD + 78, fy + 19, usd(P.food), { s: 15, w: 700 }) + ic("MI_Gifts", PAD + 162, fy + 2, 24) + tx(PAD + 191, fy + 19, "Gifts", { s: 14.5 }) + tx(PAD + 228, fy + 19, usd(P.gift), { s: 15, w: 700 });
    O += tx(PAD + 12, fy + 42, "Tax and tip are split the same way.", { s: 12.5, c: SOFT }) + h5(PAD + 12, fy + 62, "TAP HOW YOU PAID TO SAVE", "#ffd166");
    payRow(PAD + 10, fy + 69, IN - 20, c => ({ op: "ask", ask: a.id, pay: c, send: 1 }), a.p && a.p !== "skip" ? a.p : "");
  } else O += btn(PAD + 10, fy + 2, IN - 20, 42 - 8, "Save my part", { bg: A, c: "#12161b", s: 14 }, { op: "ask", ask: a.id, pay: "skip", send: 1 });
  const Y = B - 20; [["Don’t add to Money", { op: "ask", ask: a.id, pay: "skip", send: 1 }], ["Don’t log it", { op: "ask", ask: a.id, drop: 1 }]].forEach((t, i) => { if (!money && !i) return; const c = PAD + IN * (i ? .75 : .25); O += tx(c, Y + 4, t[0], { s: 13.5, w: 700, c: "#ffd166", a: "middle" }); hit(c - 74, Y - 18, 148, 36, t[1], t[0]); });
  return { svg: done(), hits: HITS, list: list };
}
