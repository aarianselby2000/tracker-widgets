/* Inbox, Calendar, Weather and Screen time (with Battery). */
const SECS = [["money", "MONEY", "#f2c14e"], ["school", "SCHOOL", "#6e9fea"], ["schedule", "SCHEDULE", "#a78bf0"], ["health", "HEALTH", "#46d3b5"], ["note", "NOTES", "#ee77ae"]], SHOW = 3;
const IBDEF = { money: ["card", "#f2c14e", "purchase"], school: ["cap", "#6e9fea", "school"], schedule: ["cal", "#a78bf0", "event"], health: ["food", "#46d3b5", "food"], note: ["mail", "#ee77ae", "note"] };
const shortDates = t => String(t).replace(/(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/g, (m, y, mo, d, h, mi) => +mo + "/" + +d + (h != null && h !== "" ? " " + clock(+h * 60 + +mi, 1) : "")).replace(/–(\d\d):(\d\d)/g, (m, h, mi) => "–" + clock(+h * 60 + +mi, 1));
/** One email: icon, what it is, what it says, and Add / the account to use / skip. Split opens the receipt's lines under it. */
function mail(D, r, rows) {
  const key = r[0], sec = String(r[1]).replace("_update", ""), df = IBDEF[sec] || IBDEF.note, icon = r[7] || df[0], c = isHex(r[8]) ? r[8] : df[1], lab = String(r[9] || df[2]).toUpperCase(), note = r[1] === "note", money = r[6] == 1, can = money && r[10] != null, sp = can ? ((D.ui || {}).split || {})[key] : null;
  const parts = shortDates(r[2]).split(" · "), from = String(r[4] || ""), title = parts[0] + (sec === "school" && parts.length > 2 && /^due/.test(parts[2]) ? ", " + parts[2] : ""), rest = parts.slice(1).filter((p, i) => !(sec === "school" && i === 1 && /^due/.test(p))), sub = rest.concat(from ? [from.split(" · ").pop()] : []).join(" · ");
  const lines = sp ? (r[10].length ? r[10].map(l => ({ n: l[0], p: l[1] })) : [{ n: "The whole receipt", p: num(r[12]) }]) : [], base = { op: "sug", key: key, label: parts[0] }, B = x => Object.assign({}, base, x), h = money && !sp ? 98 : 60;
  const card = (H, top, bot) => { const g = grad("h", [[0, c, .16], [1, "#ffffff", .05]]); return g.d + clip(0, 0, IN, H, top && bot ? 13 : .1, rr(0, top ? 0 : -20, IN, H + (top ? 0 : 20) + (bot ? 0 : 20), 13, g.u)); };
  rows.push(row(h, () => {
    let s = card(h, 1, !sp), R = IN - 8; s += rr(8.5, 10.5, 39, 39, 12, mix(c, "#100810", .24), ' stroke="' + c + '" stroke-opacity=".6"') + inboxIc(icon, 17, 19, 22, c);
    s += btn(R - 34, 12, 34, 36, "", { bg: "rgba(255,255,255,.09)", pic: (x, y) => note ? pa("M" + n1(x - 1) + " " + n1(y) + "l4 4 7-8", "none", INK, 2.2, ' stroke-linecap="round" stroke-linejoin="round"') : pa("M" + n1(x) + " " + n1(y - 4.5) + "l9 9m0-9l-9 9", "none", "#c9b4c0", 2, ' stroke-linecap="round"'), pw: 9 }, B({ do: "skip" }), note ? "OK, clear this" : "Skip"); R -= 40;
    if (!money && !note) { const t = r[5] == 1 ? "Apply" : "Add", w = tw(t, 14, 700) + 24; s += btn(R - w, 12, w, 36, t, { bg: A, c: "#2a0716", s: 14 }, B({ do: "add" })); R -= w + 6; }
    const m = R - 57; s += tx(56, 20, lab, { s: 12, w: 700, c: mix(c, "#ffffff", .78), m: m }) + tx(56, 36.5, title, { s: 14.8, w: 700, m: m }) + tx(56, 52, sub, { s: 12.8, c: "#c9b4c0", m: m });
    if (money && !sp) {
      const cs = [["Checking", "Self"], ["Mom", "Mom"], ["Dad", "Dad"], ["Cash", "Cash"]], tot = IN - 16 - 5 * (can ? 4 : 3), ws = can ? [.27, .18, .17, .18, .2] : [.31, .23, .23, .23]; let X = 8;
      cs.forEach((q, i) => { const w = tot * ws[i]; s += btn(X, 59, w, 32, q[0], { s: 13.5, bg: i ? "rgba(255,255,255,.1)" : A, c: i ? INK : "#2a0716", r: 9 }, B({ do: "add", card: q[1] }), "Add to " + q[0]); X += w + 5; });
      if (can) s += btn(X, 59, tot * ws[4], 32, "Split", { s: 13.5, bg: "rgba(255,209,102,.16)", bd: "#ffd166", c: "#ffd166", r: 9 }, { op: "ibsplit", key: key, n: r[10].length || 1, on: 1 }, "Split this receipt");
    }
    return s;
  }, sp ? 0 : 6));
  if (!sp) return;
  const sh = lines.map((l, i) => sp[i] != null ? +sp[i] : r[11] && r[11].length === lines.length ? +r[11][i] : 1), P = splitParts(num(r[12]), lines, sh);
  lines.forEach((l, i) => rows.push(row(50, () => card(50) + '<g transform="translate(10 2)">' + shareRow(l.n, l.p != null ? usd(l.p) : "no price", sh[i], IN - 20, v => ({ op: "ibsplit", key: key, i: i, v: v, n: lines.length })) + "</g>", 0)));
  // the share rows are drawn 10 right and 2 down inside their card; move their taps the same way
  rows.slice(-lines.length).forEach(r2 => r2.hits.forEach(t => { t[0] += 10; t[1] += 2; }));
  rows.push(row(104, () => {
    let s = card(104, 0, 1) + ic("MI_Food", 10, 2, 22) + tx(37, 18, "Food", { s: 14 }) + tx(72, 18, usd(P.food), { s: 14.5, w: 700 }) + ic("MI_Gifts", 148, 2, 22) + tx(175, 18, "Gifts", { s: 14 }) + tx(210, 18, usd(P.gift), { s: 14.5, w: 700 });
    s += h5(10, 42, "TAP HOW YOU PAID TO SAVE", "#ffd166") + tx(IN - 10, 42, "Don’t split", { s: 13, w: 700, c: "#ffd166", a: "end" }); hit(IN - 90, 26, 90, 24, { op: "ibsplit", key: key, on: 0 }, "Don't split");
    const bw = (IN - 31) / 4; [["Checking", "Self"], ["Mom", "Mom"], ["Dad", "Dad"], ["Cash", "Cash"]].forEach((q, i) => { s += btn(8 + i * (bw + 5), 54, bw, 40, q[0], { s: 14, bg: i ? "rgba(255,255,255,.12)" : A, c: i ? INK : "#2a0716" }, B({ do: "add", card: q[1], shares: sh }), "Save, paid with " + q[0]); });
    return s;
  }));
}
function inboxView(D) {
  begin("inbox"); const ui = D.ui || {}, gone = ui.gone || {}, all = ((D.w || {}).i || []).filter(r => r && !gone[r[0]]), n = all.length, arm = ui.arm || "";
  const y = frame("inbox", D, "INBOX" + (n ? " · " + n : ""), { hd: 48, pic: at(GFX.mailbox.replace(">7<", ">" + (n > 99 ? "99" : n) + "<"), PAD - 4, 10, 54, 50), px: PAD + 55, sub: "", btns: n ? [[arm === "all" ? "Clear " + n + "?" : "Clear all", { op: "ibclear", sec: "all" }, arm === "all" ? { bg: "#e24b4a", c: "#fff" } : { c: "#e9c9d8" }]] : [] });
  const rows = []; SECS.forEach(q => {
    const l = all.filter(r => { const s = String(r[1]).replace("_update", ""); return s === q[0] || (q[0] === "note" && !IBDEF[s]); }); if (!l.length) return;
    const t = arm === q[0] ? "Clear " + l.length + "?" : "Clear", open = (ui.open || []).indexOf(q[0]) >= 0;
    rows.push(row(26, () => h5(2, 18, q[1] + " · " + l.length, mix(q[2], "#ffffff", .8)) + btn(IN - tw(t, 12.5, 700) - 20, 2, tw(t, 12.5, 700) + 20, 22, t, { s: 12.5, r: 8, bg: arm === q[0] ? "#e24b4a" : "rgba(255,255,255,.07)", c: arm === q[0] ? "#fff" : "#c9b4c0" }, { op: "ibclear", sec: q[0], keys: JSON.stringify(l.map(r => r[0])) }, "Clear all in " + q[1].toLowerCase()), 4));
    (open ? l : l.slice(0, SHOW)).forEach(r => mail(D, r, rows));
    if (l.length > SHOW) rows.push(row(28, () => btn(IN / 2 - 60, 0, 120, 26, open ? "Show less" : "+ " + (l.length - SHOW) + " more", { s: 13, bg: "rgba(255,255,255,.07)", c: "#e9c9d8" }, { op: "ibmore", sec: q[0] })));
  });
  if (!n) rows.push(row(90, () => rr(0, 10, IN, 70, 13, "rgba(255,143,196,.08)") + tx(IN / 2, 42, "All clear", { s: 16, w: 700, a: "middle" }) + tx(IN / 2, 61, "New emails show here after a sync.", { s: 13, a: "middle", c: "#c9b4c0" })));
  return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: D.H - PAD + 4 - y, rows: rows } };
}

/* ---- Calendar ---- */
const guessKind = (D, t) => { const s = String(t).toLowerCase(); return /\bexam\b|midterm|\bfinal\b|quiz/.test(s) ? "exam" : /gym|workout|\brun\b|lift|yoga|practice|game/.test(s) ? "fitness" : /lunch|dinner|breakfast|brunch|coffee/.test(s) ? "meal" : /\bwork\b|shift|job|interview/.test(s) ? "work" : /study|homework|review/.test(s) ? "study" : /research/.test(s) ? "research" : /club|meeting|party|birthday|concert/.test(s) ? "club" : /flight|drive|train|bus|trip/.test(s) ? "travel" : COLORS.matchClass(t, ((D.w || {}).cl || [])) ? "class" : /\bdue\b/.test(s) ? "due" : "other"; };
const evCell = (x, w, k, c, t, sub, both) => { const X = x + 33; return rr(x, 0, w, 42, 8, alpha(c, .24)) + kindIc(k, x + 8, 12, 18, mix(c, "#ffffff", .75)) + (both ? heart(X, 8.5, 11, "#ff9ecb") : "") + tx(X + (both ? 14 : 0), 18, t, { s: 14, w: 700, m: w - 38 - (both ? 14 : 0) }) + tx(X, 34, sub, { s: 12.3, c: "#cfc8ea", m: w - 38 }); };
function calendarView(D) {
  begin("calendar"); const C = (D.x || {}).cal || {}, ui = D.ui || {}, H = D.H; let y = frame("calendar", D, "CALENDAR", { sub: "" });
  const mon = num(ui.mon), t0 = ymd(D.iso), first = new Date(t0.getFullYear(), t0.getMonth() + mon, 1, 12), sel = ui.sel || "";
  stepper(y, MON[first.getMonth()] + " " + first.getFullYear(), { op: "calmon", to: mon - 1 }, { op: "calmon", to: mon + 1 }, { op: "calmon", to: 0 }, "month"); y += 35;
  const cw = IN / 7, dim = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12).getDate(), wks = Math.ceil((first.getDay() + dim) / 7), ch = H < 420 ? 25 : 32; "SMTWTFS".split("").forEach((d, i) => { O += tx(PAD + (i + .5) * cw, y + 9, d, { s: 12.5, a: "middle", c: "#b8b0d6" }); }); y += 14;
  const ev = C.ev || [], on = iso => ev.filter(e => e.d0 <= iso && iso < e.d1);
  for (let i = 0; i < wks * 7; i++) {
    const d = new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay() + i, 12), iso = isoOf(d), X = PAD + (i % 7) * cw, Y = y + Math.floor(i / 7) * ch, inM = d.getMonth() === first.getMonth(), td = iso === D.iso, sl = iso === sel, here = on(iso);
    if (td || sl) O += rr(X + cw / 2 - 17, Y, 34, ch - 2, 9, td ? "#ffb84f" : "none", sl ? ' stroke="#ffffff" stroke-width="2"' : "");
    O += tx(X + cw / 2, Y + (ch > 28 ? 16.5 : 15), d.getDate(), { s: 14.5, w: td || sl ? 700 : 400, a: "middle", c: td ? "#241400" : !inM ? "#625c7d" : iso < D.iso ? "#a9a2c6" : INK });
    const cs = []; if (inM) here.forEach(e => { if (cs.length < 3 && cs.indexOf(e.c) < 0) cs.push(e.c); }); cs.forEach((c, j) => { O += ci(X + cw / 2 + (j - (cs.length - 1) / 2) * 7.5, Y + ch - 8, 2.6, td ? mix(c, "#241400", .45) : c); });
    hit(X, Y, cw, ch, { op: "calday", to: sl ? "" : iso }, MON[d.getMonth()] + " " + d.getDate() + (here.length ? ", " + here.length + (here.length === 1 ? " event" : " events") : ""));
  }
  y += wks * ch + 2; const colw = (IN - 6) / 2; O += names(PAD, colw, 6, y + 12); if (sel) O += btn(W - PAD - 62, y - 2, 62, 20, "All days", { s: 12, r: 7 }, { op: "calday", to: "" }, "Show all days"); y += 18;
  // the days under the month: the chosen one, or everything coming up
  const s = (D.w || {}).s || {}, mi = {}; if (s.date) mi[s.date] = s.mi; (s.days || []).forEach(d => { mi[d.date] = d.mi; });
  const list = []; if (sel) list.push(sel); else { const a = mon === 0 ? D.iso : isoOf(first), n = mon === 0 ? Math.max(15, dim - t0.getDate() + 1) : dim; for (let i = 0; i < n; i++) list.push(dayPlus(a, i)); }
  const rows = [], cl = (D.w || {}).cl || [];
  list.forEach(iso => {
    const now = !sel && iso === D.iso, me = on(iso).filter(e => !(now && e.end != null && e.end < num((D.now || {}).ts))).map(e => { const q = COLORS.matchClass(e.t, cl); return { k: guessKind(D, e.t), c: q ? clsHue(D, q) : e.c, t: e.t, s: (e.all ? "all day" : (e.d0 === iso ? clock(e.s, 1) : "…") + "–" + (dayPlus(e.d1, -1) === iso ? clock(e.e, 1) : "…")) + (e.p ? " · " + e.p : "") }; });
    const her = (mi[iso] || []).filter(e => e && e[3] !== "sleep" && !(now && (e[1] > e[0] ? e[1] : e[1] + 1440) <= D.min)).map(e => ({ k: e[3], c: isHex(e[6]) ? e[6] : CATC[e[3]] || "#ee77ae", t: e[2], both: e[4] == 1, s: clock(e[0], 1) + "–" + clock(e[1], 1) + (e[5] ? " · " + e[5] : "") }));
    if (!me.length && !her.length && !sel) return; const d = ymd(iso), df = Math.round((d - t0) / 864e5), lab = (df === 0 ? "TODAY · " : df === 1 ? "TOMORROW · " : "") + DOW[d.getDay()].toUpperCase() + " " + (d.getMonth() + 1) + "/" + d.getDate();
    rows.push(row(20, () => h5(2, 14, lab, df === 0 ? "#ffb84f" : null), 2)); const n = Math.max(1, me.length, her.length), none = x => rr(x, 0, colw, 42, 8, "rgba(255,255,255,.04)") + tx(x + 12, 26, "Nothing", { s: 13, c: "#9a93b8" });
    for (let i = 0; i < n; i++) rows.push(row(42, () => (me[i] ? evCell(0, colw, me[i].k, me[i].c, me[i].t, me[i].s) : i ? "" : none(0)) + (her[i] ? evCell(colw + 6, colw, her[i].k, her[i].c, her[i].t, her[i].s, her[i].both) : i || !mi[iso] ? "" : none(colw + 6))));
  });
  if (C.ok === false) rows.unshift(row(46, () => rr(0, 0, IN, 44, 10, "rgba(255,184,79,.14)") + tx(12, 19, "Open Tracker Widgets and tap Allow calendar", { s: 13.3, w: 700, m: IN - 20 }) + tx(12, 35, "to see your own events here.", { s: 13, c: SOFT })));
  else if (!rows.length) rows.push(row(40, () => tx(4, 22, mon ? "Nothing this month." : "Nothing in the next two weeks.", { s: 14, c: SOFT })));
  return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: Math.max(44, H - PAD + 4 - y), rows: rows } };
}

/* ---- Weather ---- */
const CLD = (c, st) => '<path d="M8 19a5 5 0 0 1 0-10 7 7 0 0 1 13.4-1.4A5.8 5.8 0 0 1 22 19z" fill="' + (c || "#dfe6f2") + '" stroke="' + (st || "#8e9bb3") + '"/>';
const RAY = (x, y, r) => ci(x, y, r * 1.55, "#ffd667", ' opacity=".25"') + ci(x, y, r, "#ffd667") + [0, 60, 120, 180, 240, 300].map(a => '<path d="M' + x + " " + n1(y - r * 1.35) + "v-" + n1(r * .45) + '" transform="rotate(' + a + " " + x + " " + y + ')" stroke="#ffd667" stroke-width="1.6" stroke-linecap="round"/>').join("");
const MOONP = (x, y, s) => '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="#fff3c4"/></g>';
const drops = (c, n) => [10, 15.5, 21, 12.8, 18.4].slice(0, n).map((x, i) => '<path d="M' + x + " " + (i > 2 ? 24.6 : 21) + 'l-1.4 3.4" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round"/>').join("");
const flakes = () => [10, 16, 22, 13, 19].map((x, i) => ci(x, i > 2 ? 27 : 23, 1.3, "#ffffff")).join("");
/** [name, drawing] for a weather code. */
function wxIs(code, day) {
  const sun = RAY(15, 15, 7.5), mn = MOONP(3, 3, 1), part = (day ? RAY(20, 9, 5.5) : MOONP(11, 0, .75)) + '<g transform="translate(0 3)">' + CLD() + "</g>", g = CLD("#b9c4d6", "#7b889f");
  if (code === 0) return ["Clear", day ? sun : mn]; if (code === 1) return ["Mostly clear", day ? sun : mn]; if (code === 2) return ["Partly cloudy", part]; if (code === 3) return ["Cloudy", '<g transform="translate(0 3)">' + CLD() + "</g>"];
  if (code === 45 || code === 48) return ["Fog", [8, 13, 18, 23].map((y, i) => '<path d="M' + (4 + i % 2 * 3) + " " + y + 'h20" stroke="#cdd6e4" stroke-width="2.4" stroke-linecap="round"/>').join("")];
  if (code >= 51 && code <= 57) return ["Drizzle", CLD() + drops("#7cc8ff", 2)]; if (code === 66 || code === 67) return ["Freezing rain", g + drops("#bfe8ff", 3)]; if (code >= 61 && code <= 65) return [code === 65 ? "Heavy rain" : "Rain", g + drops("#5bb8ff", code === 61 ? 3 : 5)];
  if (code >= 71 && code <= 77) return ["Snow", CLD() + flakes()]; if (code >= 80 && code <= 82) return ["Showers", g + drops("#5bb8ff", 4)]; if (code === 85 || code === 86) return ["Snow showers", CLD() + flakes()];
  if (code >= 95) return ["Thunderstorms", g + '<path d="M16 17l-5 7h4l-2 5 7-8h-4l2-4z" fill="#ffd23a" stroke="#6a4a0a" stroke-width=".6"/>']; return ["", CLD()];
}
const wxAt = (code, day, x, y, s) => at('<svg viewBox="0 0 30 30">' + wxIs(code, day)[1] + "</svg>", x, y, s, s);
const isWet = c => c >= 51 && c <= 67 || c >= 80 && c <= 82 || c >= 95, isSnow = c => c >= 71 && c <= 77 || c === 85 || c === 86;
/** What to wear for the next 12 hours, and rain or snow coming today. */
function wxTips(o) {
  const h = o.hourly, cur = o.current, hp = h.precipitation_probability || [], ha = h.apparent_temperature || [], today = String(h.time[0]).slice(0, 10), hr = t => { const q = +String(t).slice(11, 13); return (q % 12 || 12) + (q < 12 ? " AM" : " PM"); }, c = num(cur.weather_code); let rain = "";
  if (isWet(c) || isSnow(c)) { let stop = -1; for (let i = 1; i < h.time.length && String(h.time[i]).slice(0, 10) === today; i++) if (num(hp[i]) < 30) { stop = i; break; } rain = (isSnow(c) ? "Snow" : "Rain") + " now" + (stop > 0 ? ", easing by about " + hr(h.time[stop]) : ""); }
  else for (let i = 1; i < h.time.length && String(h.time[i]).slice(0, 10) === today; i++) if (num(hp[i]) >= 50) { rain = (isSnow(num((h.weather_code || [])[i])) ? "Snow" : "Rain") + " likely from about " + hr(h.time[i]) + " (" + num(hp[i]) + "%)"; break; }
  const feel = num(cur.apparent_temperature); let mn = feel, at0 = 0, wet = 0; for (let i = 0; i < Math.min(12, h.time.length); i++) { const f = num(ha[i], feel); if (f < mn) { mn = f; at0 = i; } wet = Math.max(wet, num(hp[i])); }
  const um = wet >= 50, base = mn < 25 ? "Heavy coat, hat" + (um ? ", gloves" : " and gloves") : mn < 40 ? "Warm jacket" : mn < 55 ? "Light jacket or hoodie" : mn < 70 ? "Long sleeves" : "T-shirt weather";
  return [base + (um ? " and umbrella" : ""), at0 >= 2 && feel - mn >= 3 ? "feels " + Math.round(mn) + "° by " + hr(h.time[at0]) : "", rain];
}
const COAT = '<svg viewBox="0 0 24 24"><path d="M8 3l4 3 4-3 5 4-2 5-2-1v10H7V11l-2 1-2-5z" fill="#8fd0ff" stroke="#1b4a6a" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 6v15M9.5 14h1M9.5 17h1" stroke="#1b4a6a" stroke-width="1.2" fill="none"/></svg>';
const DROP = '<svg viewBox="0 0 20 24"><path d="M10 2c-4 6-7 9-7 13a7 7 0 0 0 14 0c0-4-3-7-7-13z" fill="#6cc3ff"/></svg>';
const atMin = t => +String(t).slice(11, 13) * 60 + +String(t).slice(14, 16);
function weatherView(D) {
  begin("weather"); const X = (D.x || {}).wx || {}, o = X.o, H = D.H; let y = frame("weather", D, "WEATHER", { sub: (X.place ? X.place + (X.ago ? " · " : "") : "") + (X.ago || "") });
  if (!o || !o.current) { O += tx(PAD, y + 24, "Getting the weather. Tap Sync if it doesn’t show up.", { s: 14, c: SOFT, m: IN }); return { svg: done(), hits: HITS, list: null }; }
  const c = o.current, d = o.daily, h = o.hourly, day = num(c.is_day, 1) === 1, is = wxIs(num(c.weather_code), day), temp = Math.round(num(c.temperature_2m)) + "°", hw = wxTips(o), pr = num((d.precipitation_probability_max || [])[0]), LT = "#c3d6e8";
  O += (num(c.weather_code) < 2 ? (day ? at(SUN, PAD - 2, y + 4, 74, 74) : at(GFX.moon, PAD + 2, y + 8, 64, 64)) : wxAt(num(c.weather_code), day, PAD, y + 4, 72)) + tx(PAD + 78, y + 59, temp, { s: 54, c: "#f2f8ff" }); const x2 = PAD + 86 + tw(temp, 54), m2 = W - PAD - x2;
  O += tx(x2, y + 25, is[0], { s: 16, w: 700, m: m2 }) + tx(x2, y + 43, "feels like " + Math.round(num(c.apparent_temperature)) + "°", { s: 13.5, c: LT, m: m2 }) + tx(x2, y + 60, "H " + Math.round(num(d.temperature_2m_max[0])) + "° · L " + Math.round(num(d.temperature_2m_min[0])) + "°", { s: 13.5, c: LT, m: m2 }) + tx(x2, y + 77, "wind " + Math.round(num(c.wind_speed_10m)) + " mph" + (pr > 0 ? " · rain " + pr + "%" : ""), { s: 13.5, c: LT, m: m2 }); y += 86;
  const one = !hw[1] || tw(hw[0] + ", " + hw[1], 14, 700, F) <= IN - 48, L2 = [[hw[0] + (one && hw[1] ? ", " + hw[1] : ""), { s: 14, w: 700, m: IN - 48 }]]; if (!one) L2.push([hw[1].charAt(0).toUpperCase() + hw[1].slice(1), { s: 13.5, c: LT }]); if (hw[2]) L2.push([hw[2], { s: 13.5, c: "#a9dcff", m: IN - 48 }, 1]);
  const wh = 16 + L2.length * 18.5; O += rr(PAD, y, IN, wh, 10, "rgba(143,208,255,.12)") + at(COAT, PAD + 9, y + 6, 22, 22); L2.forEach((q, i) => { const Y = y + 22 + i * 18.5; O += tx(PAD + 39, Y, q[0], q[1]) + (q[2] ? at(DROP, PAD + 13, Y - 13, 14, 17) : ""); }); y += wh + 4;
  const nD = Math.max(0, d.time.length - 1);
  if (H - PAD - y > 150) {
    O += h5(PAD, y + 14, "NEXT HOURS") + tx(W - PAD, y + 14, d.sunrise && d.sunset ? "sun " + clock(atMin(d.sunrise[0]), 1) + "–" + clock(atMin(d.sunset[0]), 1) : "", { s: 13, c: LT, a: "end" }); y += 21; O += rr(PAD, y, IN, 82, 10, "rgba(143,208,255,.1)"); const n = 7, cw = IN / n;
    for (let i = 0; i < n && i * 2 < h.time.length; i++) { const j = i * 2, cx = PAD + (i + .5) * cw, p = num((h.precipitation_probability || [])[j]); O += tx(cx, y + 16, i ? clock(atMin(h.time[j]), 1) : "Now", { s: 13, a: "middle", c: LT }) + wxAt(num(h.weather_code[j]), num((h.is_day || [])[j], 1) === 1, cx - 14, y + 20, 28) + tx(cx, y + 63, Math.round(num(h.temperature_2m[j])) + "°", { s: 14.5, w: 700, a: "middle" }) + (p >= 15 ? tx(cx, y + 77, p + "%", { s: 12, a: "middle", c: "#7cc8ff" }) : ""); }
    y += 86;
  }
  O += h5(PAD, y + 14, "NEXT DAYS"); y += 20; const k = Math.max(1, Math.min(nD, Math.floor((H - PAD + 2 - y) / 27))), rh = Math.min(36, (H - PAD + 2 - y) / k); let lo = 999, hi = -999; for (let i = 1; i <= k; i++) { lo = Math.min(lo, num(d.temperature_2m_min[i])); hi = Math.max(hi, num(d.temperature_2m_max[i])); }
  for (let i = 1; i <= k && i <= nD; i++) {
    const cy = y + (i - .5) * rh, a = num(d.temperature_2m_min[i]), b = num(d.temperature_2m_max[i]), bx = PAD + 152, bw = IN - 152 - 36, q = v => bx + (v - lo) / Math.max(1, hi - lo) * bw, p = num((d.precipitation_probability_max || [])[i]), g = grad("h", [[0, "#6cc3ff"], [1, "#ffc15a"]]);
    O += tx(PAD, cy + 5, i === 1 ? "Tmrw" : DOW[ymd(d.time[i]).getDay()], { s: 14.5, w: 700 }) + wxAt(num(d.weather_code[i]), true, PAD + 42, cy - 13, 26) + (p >= 20 ? tx(PAD + 74, cy + 4.8, p + "%", { s: 12.5, c: "#7cc8ff" }) : "") + tx(bx - 8, cy + 5, Math.round(a) + "°", { s: 14, a: "end", c: LT }) + rr(bx, cy - 3.5, bw, 7, 3.5, "#22364d") + g.d + rr(q(a), cy - 3.5, Math.max(7, q(b) - q(a)), 7, 3.5, g.u) + tx(W - PAD, cy + 5, Math.round(b) + "°", { s: 14, w: 700, a: "end" });
  }
  return { svg: done(), hits: HITS, list: null };
}

/* ---- Screen time and Battery ---- */
function cells(x, y, w, f, over) { let s = ""; const on = f * 12; for (let i = 0; i < 12; i++) s += rr(5 + i * 24.5, 8, 22, 18, 3, i + 1 <= on + .001 ? (over ? "#f07070" : "#b29cf5") : i < on ? (over ? "#a34848" : "#6a5ba0") : "#262236"); return at('<svg viewBox="0 0 309 34">' + rr(1, 4, 300, 26, 6, "#17151f", ' stroke="#5a5570" stroke-width="1.5"') + rr(302, 11, 6, 12, 2, "#5a5570") + s + "</svg>", x, y, w, w * 34 / 309); }
/** Seven days of bars with a dashed line at the limit. */
function weekBars(y, h, days, line, lab, cf) {
  const n = days.length, bw = IN / Math.max(1, n), mx = Math.max.apply(null, [line * 1.1].concat(days.map(d => num(d[1])))) || 1, base = y + h - 19, ah = h - 19 - 16, ly = base - line / mx * ah; O += ln(PAD, ly, W - PAD, ly, "#cfc6ff", 1.2, ' stroke-dasharray="4 3" opacity=".7"');
  days.forEach((d, i) => { const v = num(d[1]), X = PAD + i * bw + bw * .12, w = bw * .76, bh = v / mx * ah, last = i === n - 1, t = v > 0 ? lab(v) : "", w2 = tw(t, 12) + 6; if (bh > 0) O += rr(X, base - Math.max(2, bh), w, Math.max(2, bh), 4, cf(v), last ? "" : ' opacity=".68"'); if (t) O += rr(X + w / 2 - w2 / 2, base - bh - 15, w2, 14, 3, "#21202f") + tx(X + w / 2, base - bh - 4, t, { s: 12, a: "middle", c: "#dcd6f5" }); O += tx(X + w / 2, y + h - 5, dayL(d[0]), { s: 13, w: last ? 700 : 400, a: "middle", c: last ? "#fff" : "#b8b0d6" }); });
}
const durMs = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + "m" : Math.floor(m / 60) + "h " + m % 60 + "m"; };
function screenView(D) {
  begin("screen"); const S = (D.x || {}).sc || {}, bt = S.mode === "batt", H = D.H, b = S.batt || {}; let y = frame("screen", D, bt ? "BATTERY" : "SCREEN TIME", { sub: "", btns: [[bt ? "Screen" : "Battery", { op: "scmode", to: bt ? "" : "batt" }, {}]] });
  const say = (a, b2) => { O += rr(PAD, y + 4, IN, 58, 11, "rgba(185,165,255,.12)") + tx(PAD + 12, y + 27, a, { s: 14.5, w: 700, m: IN - 24 }) + tx(PAD + 12, y + 46, b2, { s: 13, c: SOFT, m: IN - 24 }); return { svg: done(), hits: HITS, list: null }; };
  if (!bt && S.ok === false) return say("Open Tracker Widgets, tap Allow screen time", "It stays on your phone.");
  if (bt && b.ok === false) return say("Battery by app needs a one-time permission", "The app’s README has the computer command.");
  let f, big, of, dv, dt, sub, days, line, lab, apps;
  if (bt) { f = num(b.pct) / 100; big = Math.round(num(b.pct)) + "%"; of = "of a charge"; dv = b.y != null ? num(b.pct) - b.y : null; dt = dv == null ? "" : Math.abs(dv) < 1 ? "same as yesterday" : Math.round(Math.abs(dv)) + "% vs yesterday"; sub = [b.now, b.since ? "counting since " + b.since : ""].filter(Boolean).join(" · "); days = b.days || []; line = 100; lab = v => Math.round(v) + "%"; apps = b.apps || []; }
  else { const lim = num(S.lim, 240) * 6e4, tot = num(S.total); f = tot / lim; big = durMs(tot); of = "of " + durMs(lim).replace(" 0m", ""); dv = S.y ? tot - S.y : null; dt = dv == null ? "" : Math.abs(dv) < 6e4 ? "same as yesterday" : durMs(Math.abs(dv)) + " vs yesterday"; sub = tot <= lim ? durMs(lim - tot) + " left today" : durMs(tot - lim) + " over your limit"; days = S.days || []; line = num(S.lim, 240); lab = v => (v / 60).toFixed(1); apps = S.apps || []; }
  O += tx(PAD, y + 38, big, { s: 40, w: 700, c: "#f3efff" }) + tx(PAD + tw(big, 40, 700) + 8, y + 38, of, { s: 14, c: "#b8b0d6" }); const same = dt.slice(0, 4) === "same", dc = !dt || same ? SOFT : dv > 0 ? "#f2a65a" : "#6fd39b"; if (dt) O += tx(W - PAD, y + 38, dt, { s: 13, w: 700, a: "end", c: dc }) + (same ? "" : tri(W - PAD - tw(dt, 13, 700) - 12, y + 33.5, dv > 0, dc)); y += 48;
  O += cells(PAD, y, IN, Math.min(1, f), f > 1); y += 37; O += tx(PAD, y + 13, sub, { s: 13.5, c: !bt && f > 1 ? "#f07070" : SOFT, m: IN }); y += 20;
  if (H - PAD - y > 190 && days.length) { const h = Math.min(104, (H - PAD - y) * .36); weekBars(y, h, days, line, lab, v => v > line ? "#f07070" : "#a78bf0"); y += h + 4; }
  O += h5(PAD, y + 14, "TODAY BY APP"); y += 22; const top = apps.length ? Math.max(.1, num(apps[0][2])) : 1, rows = apps.map(a => { const v = num(a[2]), t = bt ? (v < 10 ? v.toFixed(1) : Math.round(v)) + "%" : durMs(v), r = row(40, () => rr(2, 3, 30, 30, 8, "rgba(255,255,255,.08)") + tx(42, 16, a[1], { s: 14.5, m: IN - 50 - tw(t, 14, 700) }) + tx(IN, 16, t, { s: 14, w: 700, a: "end", c: "#e9e4ff" }) + rr(42, 23, IN - 42, 6, 3, "#2a2838") + rr(42, 23, Math.max(5, v / top * (IN - 42)), 6, 3, "#a78bf0"), 2); r.ic = [a[0], 2, 3, 30]; return r; });
  if (!rows.length) rows.push(row(30, () => tx(2, 18, bt ? "Counting starts now. Check back in a little while." : "Nothing over a minute yet today.", { s: 13.5, c: SOFT, m: IN })));
  return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: Math.max(40, H - PAD + 4 - y), rows: rows } };
}
