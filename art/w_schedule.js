/* Schedule: both days on one 24-hour strip of sky. Sleep & study: a night skyline over a desk of books. */
const CATC = { class: "#6e9fea", exam: "#6e9fea", study: "#b59cff", research: "#5ec2c9", work: "#E77E66", fitness: "#74C35E", club: "#EE77AE", meal: "#EDB04E", routine: "#C9AE7A", sleep: "#8A94A8", travel: "#8E97A5", due: "#9C93FF", other: "#8B95A7" };
const HEARTP = "M8 14S1.5 9.8 1.5 5.4A3.4 3.4 0 0 1 8 3.6a3.4 3.4 0 0 1 6.5 1.8C14.5 9.8 8 14 8 14z";
const heart = (x, y, s, c) => at('<svg viewBox="0 0 16 16"><path d="' + HEARTP + '" fill="' + (c || "#ff8fc4") + '"/></svg>', x, y, s, s);
const SUN = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="#ffd667" opacity=".25"/><circle cx="40" cy="40" r="20" fill="#ffd667"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(i => '<path d="M40 10V2" transform="rotate(' + i + ' 40 40)" stroke="#ffd667" stroke-width="4" stroke-linecap="round"/>').join("") + "</svg>";
const NAMES = ["AARIAN", "MIRANDA"];
/** The two names over their columns. */
const names = (x, w, gap, y) => { const a = spaced(x + 2, y, NAMES[0], { s: 13, c: "#8fb8ff" }), b = spaced(x + w + gap + 2, y, NAMES[1], { s: 13, c: "#ff9ecb" }); return a.s + b.s + heart(x + w + gap + b.w + 8, y - 10.5, 12); };
const arrow = (x, y, dir) => pa(dir < 0 ? "M" + (x + 4) + " " + (y - 6) + "l-6 6 6 6" : "M" + (x - 4) + " " + (y - 6) + "l6 6-6 6", "none", A, 2.4, ' stroke-linecap="round" stroke-linejoin="round"');
/** ‹ title ›. */
function stepper(y, title, prev, next, mid, say) {
  O += rr(PAD, y, 44, 28, 9, "rgba(255,255,255,.07)") + rr(W - PAD - 44, y, 44, 28, 9, "rgba(255,255,255,.07)") + arrow(PAD + 22, y + 14, -1) + arrow(W - PAD - 22, y + 14, 1) + spaced(W / 2, y + 19, title, { s: 15, c: INK, a: "middle", sp: .04 }).s;
  hit(PAD, y - 3, 50, 34, prev, "Previous " + say); hit(W - PAD - 50, y - 3, 50, 34, next, "Next " + say); if (mid) hit(PAD + 60, y - 3, IN - 120, 34, mid, title);
}
/** Events side by side when they overlap. */
function lanes(list) {
  const ev = (list || []).filter(Boolean).map(r => { const s = num(r[0]); let e = num(r[1]); if (e <= s) e = Math.min(1440, e + 1440); return { s: s, e: e, t: String(r[2] || ""), k: r[3] || "other", both: r[4] == 1, p: r[5] || "", c: isHex(r[6]) ? r[6] : CATC[r[3]] || CATC.other, lane: 0, n: 1 }; }).sort((a, b) => a.s - b.s || b.e - a.e);
  let g = [], end = -1; const fin = () => { const ends = []; g.forEach(e => { let i = 0; while (i < ends.length && ends[i] > e.s) i++; ends[i] = e.e; e.lane = i; }); g.forEach(e => { e.n = Math.max(1, ends.length); }); };
  ev.forEach(e => { if (e.s >= end && g.length) { fin(); g = []; } g.push(e); end = Math.max(end, e.e); }); fin(); return ev;
}
function scheduleView(D) {
  begin("schedule"); const s = (D.w || {}).s || {}, H = D.H; let y = frame("schedule", D, "SCHEDULE");
  const days = [s].concat(s.days || []), off = Math.max(0, Math.min(days.length - 1, num((D.ui || {}).day))), day = days[off] || {}, iso = day.date || dayPlus(D.iso, off), d = ymd(iso), diff = Math.round((d - ymd(D.iso)) / 864e5), n = days.length;
  stepper(y, (diff === 0 ? "TODAY" : diff === 1 ? "TOMORROW" : DOW[d.getDay()].toUpperCase()) + " · " + (diff === 0 || diff === 1 ? DOW[d.getDay()].toUpperCase() + " " : "") + (d.getMonth() + 1) + "/" + d.getDate(), { op: "day", to: (off - 1 + n) % n }, { op: "day", to: (off + 1) % n }, { op: "day", to: 0 }, "day"); y += 33;
  const gx = 48, gap = 6, cw = (IN - gx - 2 * gap) / 2, x1 = PAD + gx + gap, x2 = x1 + cw + gap; O += names(x1, cw, gap, y + 11); y += 16;
  const h = H - PAD - y, p = h / 1440, now = diff === 0 ? D.min : -1, Y = m => y + m * p;
  // the sky: night, sunrise, day, sunset
  const sky = grad("v", [[0, "#0c0a2c"], [.22, "#1a1650"], [.29, "#8a5a8e"], [.33, "#f0a878"], [.41, "#6db4f0"], [.62, "#4f9be8"], [.7, "#f0945c"], [.76, "#6a3f86"], [.86, "#14103c"], [1, "#0c0a2c"]]);
  O += sky.d + rr(PAD, y, gx, h, 8, sky.u) + [[8, .03], [30, .07], [18, .13], [38, .17], [12, .9], [34, .94], [22, .97]].map(q => ci(PAD + q[0], y + h * q[1], .9, "#ffffff", ' opacity=".8"')).join("") + ic("moon", PAD + 13, y + 9, 20);
  const sunAt = now >= 390 && now <= 1170 ? now : now < 0 ? 780 : 0, step = h < 260 ? 360 : 180; if (sunAt) O += at(SUN, PAD + 2, Y(sunAt) - 14, 28, 28);
  for (let m = step; m < 1440; m += step) if (now < 0 || Math.abs(m - now) > 26) O += ln(PAD + gx + 2, Y(m), W - PAD, Y(m), "#ffffff", 1, ' stroke-opacity=".09"') + '<g stroke="#0a0820" stroke-width="2.6" stroke-linejoin="round" opacity=".75">' + tx(PAD + gx - 5, Y(m) + 4.5, clock(m, 1), { s: 12.5, w: 500, a: "end", c: "#0a0820" }) + "</g>" + tx(PAD + gx - 5, Y(m) + 4.5, clock(m, 1), { s: 12.5, w: 500, a: "end", c: "#fff" });
  if (now >= 0) O += ln(PAD + 2, Y(now), W - PAD, Y(now), "#ff5aa0", 2.4);
  [[day.me, x1], [day.mi, x2]].forEach(q => lanes(q[0]).forEach(e => {
    const lw = cw / e.n, X = q[1] + e.lane * lw, w = lw - (e.n > 1 ? 1.5 : 0), top = Y(e.s) + .7, hh = Math.max(5, (e.e - e.s) * p - 1.4), past = now >= 0 && e.e <= now, cur = now >= e.s && now < e.e, g = grad("h", [[0, e.c, .56], [1, e.c, .28]]), sm = hh < 18;
    let b = g.d + rr(X, top, w, hh, Math.min(6, hh / 2), g.u) + (cur ? rr(X + .75, top + .75, w - 1.5, hh - 1.5, 5.5, "none", ' stroke="#ffffff" stroke-width="1.5"') : "");
    if (hh >= 10.5) {
      const is = sm ? 11 : 15, ty = sm ? top + hh / 2 + 4.3 : top + 15.5, thin = w < 92; let x0 = X + 4;
      if (!thin) { b += kindIc(e.k, x0, sm ? top + hh / 2 - is / 2 : top + 3.5, is); x0 += is + 3; }
      if (e.both) { b += heart(x0, ty - 9, 10, "#ff9ecb"); x0 += 12; }
      const t = thin && hh >= 30 && !e.both ? wrap(e.t, w - 7, 12.5, 500, Math.min(3, Math.floor((hh - 3) / 13.5))) : [e.t], fs = sm ? 11.8 : thin ? 12.5 : 13.5;
      t.forEach((q, i) => { b += tx(x0, ty + i * 13.5 - (thin && !sm ? 1.5 : 0), q, { s: fs, w: 500, c: "#fff", m: X + w - 3 - x0 }); });
      const y2 = ty + (t.length - 1) * 13.5 + 14; if (y2 < top + hh - 2) b += tx(X + 5, y2, clock(e.s, 1) + "–" + clock(e.e, 1) + (e.p && !thin ? " · " + e.p : ""), { s: thin ? 11.2 : 11.8, c: "#dcd6f5", m: w - 8 });
    }
    O += past ? '<g opacity=".62">' + b + "</g>" : b;
  }));
  if (!(day.me || []).length && !(day.mi || []).length) O += tx((x1 + W - PAD) / 2, y + h / 2, "Nothing planned", { s: 14, a: "middle", c: SOFT });
  if (now >= 0) { const t = clock(now).replace(/ .M/, ""), w = tw(t, 12, 700, F) + 10; O += rr(PAD + gx - w + 2, Y(now) - 8, w, 16, 8, "#ff5aa0") + tx(PAD + gx - w / 2 + 2, Y(now) + 4.3, t, { s: 12, w: 700, c: "#2a0716", a: "middle" }); }
  return { svg: done(), hits: HITS, list: null };
}

const starry = (x, y, w, h) => [[.12, .3], [.33, .12], [.58, .34], [.71, .1], [.86, .24], [.46, .22], [.22, .5], [.93, .5]].map((q, i) => ci(x + q[0] * w, y + 30 + q[1] * (h - 34), i % 3 ? .8 : 1.2, "#ffffff", ' opacity=".75"')).join("");
const dayL = iso => "SMTWTFS".charAt(ymd(iso).getDay());
const hmAt = t => { const q = String(t || "").split(":"); return q.length < 2 ? "" : clock(+q[0] * 60 + +q[1]); };
function sleepView(D) {
  begin("sleep"); const s = (D.w || {}).s || {}, sl = s.sl || {}, st = s.st || {}, H = D.H; let y = frame("sleep", D, "SLEEP & STUDY");
  const room = H - PAD - y - 2 * 40 - 18, h1 = Math.round(Math.max(64, room * .46)), h2 = room - h1;
  // last night, and a building for each night: its height is the hours slept
  const ps = pend(D, "sleep"), lp = ps[ps.length - 1], bed = lp ? lp.do === "bed" : !!sl.open, sk = grad("v", [[0, "#120d3a"], [1, "#241b62"]]), L = sl.last, wk = (sl.wk || []).slice(-7);
  O += sk.d + rr(PAD, y, IN, h1, 12, sk.u) + starry(PAD, y, IN, h1);
  const t1 = bed ? "In bed since " + (lp ? hmAt(lp.hm) : sl.open) : L ? hm(L[0]) + " last night" : "No sleep logged yet", avg = sl.avg != null && !bed ? "avg " + hm(sl.avg) : "";
  O += tx(PAD + 11, y + 22, t1, { s: 16, w: 700, m: IN - 30 - tw(avg, 13) }) + tx(W - PAD - 11, y + 22, avg, { s: 13, c: "#d6ceff", a: "end" });
  const ah = h1 - 26 - 17 - 16; if (ah >= 22 && wk.length) {
    const mw = 44, bw = (IN - 22 - mw) / wk.length, base = y + h1 - 19, top = Math.max(600, Math.max.apply(null, wk.map(q => num(q[1])))); O += ic("moon", PAD + 13, y + 36, 36);
    const yy = base - 480 / top * ah; O += ln(PAD + 11 + mw, yy, W - PAD - 11, yy, "#cfc6ff", 1.2, ' stroke-dasharray="4 3" opacity=".75"');
    wk.forEach((q, i) => { const m = num(q[1]), bh = m / top * ah, X = PAD + 11 + mw + i * bw + bw * .08, w = bw * .84, sh = m < 420, g = grad("v", sh ? [[0, "#a34e74"], [1, "#5e2b56"]] : [[0, "#4a43a0"], [1, "#2b2570"]]), last = i === wk.length - 1;
      if (m > 0) { O += g.d + rr(X, base - bh, w, bh, 2.5, g.u, ' stroke="#cfc6ff" stroke-opacity=".3"'); for (let r = 0; r < Math.floor((bh - 5) / 11); r++) for (let k = 0; k < 3; k++) O += rr(X + w * (.17 + k * .27), base - bh + 5 + r * 11, w * .13, 4.5, .8, (i * 5 + r * 3 + k * 7) % 4 ? "#ffe08a" : "#6f66b8", sh ? ' opacity=".7"' : ""); const v = (m / 60).toFixed(1), vw = tw(v, 12) + 6; O += rr(X + w / 2 - vw / 2, base - bh - 15, vw, 14, 3, "#191348") + tx(X + w / 2, base - bh - 4, v, { s: 12, a: "middle", c: "#e9e4ff" }); }
      O += tx(X + w / 2, y + h1 - 5, dayL(q[0]), { s: 13, w: last ? 700 : 400, a: "middle", c: last ? "#fff" : "#d6ceff" }); });
    O += ln(PAD + 11 + mw, base + .5, W - PAD - 11, base + .5, "#cfc6ff", 1, ' opacity=".35"');
  } else if (L && !bed) O += tx(PAD + 11, y + 42, "Asleep " + L[1] + ", up " + L[2], { s: 13, c: "#d6ceff" });
  y += h1 + 6;
  O += btn(PAD, y, IN, 40, bed ? "Woke up" : "Going to bed", { s: 14.5, bg: bed ? "#ffd667" : "rgba(255,255,255,.1)", c: bed ? "#2b1f00" : "#dcd5ff", pw: 18, pic: (px, py) => bed ? at(SUN.split("#ffd667").join("#8a5a00"), px - 2, py - 11, 22, 22) : kindIc("sleep", px, py - 9, 18, "#cfc6ff") }, { op: "sleep", do: bed ? "wake" : "bed" }); y += 46;
  // studying: hours as stacked books in class colours, a flame for focus, and the week's plant
  const pt = pend(D, "study"), lt = pt[pt.length - 1], on = lt ? lt.do === "start" : !!st.open; O += sk.d.replace(/id="[^"]+"/, 'id="sk2"') + rr(PAD, y, IN, h2, 12, "url(#sk2)") + starry(PAD, y, IN, h2 * .7);
  const wkT = hm(num(st.week)) + " this week", t2 = on ? "Studying" + (st.what && !lt ? " " + st.what : "") + (lt ? " since " + hmAt(lt.hm) : st.open ? " since " + st.open : "") : hm(num(st.today)) + " today"; O += tx(PAD + 11, y + 22, t2, { s: 16, w: 700, m: IN - 32 - tw(wkT, 13) }) + tx(W - PAD - 11, y + 22, wkT, { s: 13, c: "#d6ceff", a: "end" });
  const cl = (st.cls2 || (st.cls || []).map(c => [c[0], c[1], clsHue(D, c[0])])).slice(0, h2 > 170 ? 4 : 2); let ly = y + 40; cl.forEach((c, i) => { const X = PAD + 11 + (i % 2) * (IN - 22) / 2, v = hm(num(c[1])); O += rr(X, ly - 10, 10, 10, 3, c[2]) + tx(X + 16, ly, shortCls(c[0]), { s: 13, m: (IN - 22) / 2 - 26 - tw(v, 13, 700) }) + tx(X + 20 + Math.min(tw(shortCls(c[0]), 13), (IN - 22) / 2 - 26 - tw(v, 13, 700)), ly, v, { s: 13, w: 700, c: "#e9e4ff" }); if (i % 2 || i === cl.length - 1) ly += 18; });
  const days = (st.days || []).slice(-7), pw = h2 > 130 ? 74 : 0, base = y + h2 - 21, dh = base - ly - 2; if (days.length && dh > 14) {
    const bw = (IN - 22 - pw - 4) / days.length, mx = Math.max.apply(null, [90].concat(days.map(q => num(q[1]))));
    days.forEach((q, i) => {
      const X = PAD + 11 + i * bw + 1.5, w = bw - 3; let Y = base; const parts = (st.dcls && st.dcls[i]) || (num(q[1]) > 0 ? [["#3ec2ac", num(q[1])]] : []);
      parts.forEach((p, si) => { const ph = p[1] / mx * dh, n = Math.max(1, Math.round(ph / 11)), bh = ph / n; for (let k = 0; k < n; k++) { const r = (i * 13 + si * 7 + k * 5) % 9, w2 = w * (84 + r * 2) / 100, sh = mix(p[0], "#0a0820", .62 + (r % 4) * .09); Y -= bh; O += rr(X + (w - w2) / 2 + (r % 3 - 1) * w * .03, Y + .7, w2, Math.max(1.5, bh - 1.4), 1.6, sh) + rr(X + (w - w2) / 2 + (r % 3 - 1) * w * .03 + w2 * .12, Y + .7, 1.6, Math.max(1.5, bh - 1.4), 0, "#ffffff", ' opacity=".35"'); } });
      const f = st.foc ? st.foc[i] : null, last = i === days.length - 1, dl = dayL(q[0]), fw = f ? 5 + f * 1.3 : 0, lw = tw(dl, 13, last ? 700 : 400); O += tx(X + w / 2 - fw / 2, y + h2 - 6, dl, { s: 13, w: last ? 700 : 400, a: "middle", c: last ? "#fff" : "#d6ceff" }) + (f ? at(flame(f), X + w / 2 - fw / 2 + lw / 2 + 1, y + h2 - 6 - fw * 1.25, fw + 1.5, (fw + 1.5) * 1.3) : "");
    });
    O += ln(PAD + 11, base + .5, W - PAD - 15 - pw, base + .5, "#c79a6a", 2);
    if (pw) { const ph = Math.min(pw * 140 / 120, h2 - 30); O += at(PLANT(Math.max(0, Math.min(20, Math.floor(num(st.fh, num(st.week) / 60))))), W - PAD - 9 - pw, y + h2 - ph - 4, pw, ph); }
  }
  y += h2 + 6; O += btn(PAD, y, IN, 40, on ? "Done studying" : "Start studying", { s: 14.5, bg: on ? "#46d3b5" : A, c: "#12161b", pw: 12, pic: (px, py) => on ? rr(px, py - 6, 12, 12, 2, "#12161b") : pa("M" + n1(px) + " " + n1(py - 7) + "l11 7-11 7z", "#12161b") }, { open: on ? "study" : "studystart" });
  return { svg: done(), hits: HITS, list: null };
}
