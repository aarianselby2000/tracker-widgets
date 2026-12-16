/* Money: the balances as drawings, spending as two torn receipts, and the latest entries. */
const BANK = '<svg viewBox="0 0 64 64"><path d="M6 24L32 8l26 16z" fill="#f2c14e" stroke="#6a4a0a" stroke-width="1.5"/><rect x="8" y="24" width="48" height="4" fill="#d9a82e"/>' + [14, 24, 34, 44].map(x => '<rect x="' + x + '" y="29" width="6" height="20" fill="#e8c46a" stroke="#6a4a0a"/>').join("") + '<rect x="6" y="50" width="52" height="6" rx="1" fill="#d9a82e" stroke="#6a4a0a"/><circle cx="32" cy="18" r="4" fill="#fff3c4"/><text x="32" y="20.5" font-size="6" text-anchor="middle" fill="#6a4a0a" font-family="monospace" font-weight="700">$</text></svg>';
const PIGP = "M10 34c0-12 10-19 22-19s20 6 22 13l5 1v9l-5 2c-2 4-5 7-9 9v6h-7v-4H26v4h-7v-6c-6-3-9-8-9-14z";
const PIG = p => { const y = n1(46 - 30 * Math.max(0, Math.min(1, p))), id = "pg" + (++UID); return '<svg viewBox="0 0 64 64"><defs><clipPath id="' + id + '"><path d="' + PIGP + '"/></clipPath></defs><path d="' + PIGP + '" fill="#ff9ec4" stroke="#7a2a4a" stroke-width="1.6"/><g clip-path="url(#' + id + ')"><rect x="0" y="' + y + '" width="64" height="64" fill="#f2c14e" opacity=".92"/><path d="M0 ' + y + ' q8 -2.5 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#fff3c4" stroke-width="1.2"/></g><path d="M18 17l-3-7 9 4" fill="#ff7aaa" stroke="#7a2a4a" stroke-width="1.4"/><circle cx="44" cy="27" r="1.8" fill="#3a1020"/><ellipse cx="57" cy="33.5" rx="2.6" ry="3.6" fill="#ff7aaa" stroke="#7a2a4a"/><rect x="26" y="14" width="10" height="2.4" rx="1.2" fill="#3a1020"/><circle cx="31" cy="8" r="4.5" fill="#f2c14e" stroke="#6a4a0a"/></svg>'; };
const CARD = c => '<svg viewBox="0 0 34 22"><rect x=".5" y=".5" width="33" height="21" rx="3" fill="' + c + '" stroke="#1a1204"/><rect x="0" y="5" width="34" height="3.5" fill="#1a1204" opacity=".7"/><rect x="4" y="12" width="7" height="5" rx="1" fill="#fff3c4" opacity=".85"/><path d="M15 15h12" stroke="#1a1204" stroke-width="1.2" opacity=".5"/></svg>';
/** Coins up to the balance, the red line at the minimum and the cushion above it. */
function gauge(x, y, w, bal, min, buf) {
  const top = Math.max(bal * 1.15, min * 3, 1), X = v => Math.max(0, Math.min(300, v / top * 300)); let o = rr(X(min), 4, X(min + buf) - X(min), 22, 0, "#f2a65a", ' fill-opacity=".2"');
  for (let i = 0; i < 27; i++) { const q = 6 + i * 11; if (q > X(bal)) break; o += '<ellipse cx="' + q + '" cy="21" rx="5" ry="2" fill="#a8791a"/><ellipse cx="' + q + '" cy="19" rx="5" ry="2" fill="#f2c14e" stroke="#6a4a0a" stroke-width=".6"/>' + (i % 3 === 0 ? '<ellipse cx="' + q + '" cy="16" rx="5" ry="2" fill="#ffd76a" stroke="#6a4a0a" stroke-width=".6"/>' : ""); }
  return at('<svg viewBox="0 8 300 18">' + o + ln(X(min), 9, X(min), 26, "#ff7a6a", 2.4) + "</svg>", x, y, w, w * 18 / 300);
}
/** How one entry moves an account (the same rules as ListService.effect). */
function effect(k, dir, type, card, amt) {
  amt = Math.abs(amt);
  if (k === "savings") return type === "To savings" ? amt : type === "From savings" ? -amt : 0;
  if (k === "cash") { if (type === "ATM withdrawal") return amt; if (type === "Cash deposit") return -amt; if (dir === "move") return 0; return card === "Cash" ? (dir === "in" ? amt : -amt) : 0; }
  if (type === "To savings" || type === "ATM withdrawal") return -amt; if (type === "From savings" || type === "Cash deposit") return amt; if (dir === "move") return 0;
  if (dir === "in") return card === "Cash" ? 0 : amt; return card === "Self" ? -amt : 0;
}
const tri = (x, y, up, c, s) => { s = s || 4; return pa(up ? "M" + n1(x) + " " + n1(y + s * .8) + "h" + s * 2 + "l-" + s + "-" + n1(s * 1.6) + "z" : "M" + n1(x) + " " + n1(y - s * .8) + "h" + s * 2 + "l-" + s + " " + n1(s * 1.6) + "z", c); };
/** ▲ $202.55, ending at x. */
function change(x, y, v, s) { if (v == null || Math.abs(v) < .005) return ""; const t = usd(v), c = v > 0 ? "#7fe0a0" : "#ff9a8a"; return tx(x, y, t, { s: s, w: 700, f: FM, c: c, a: "end" }) + tri(x - tw(t, s, 700, FM) - 13, y - s * .34, v > 0, c); }
const torn = (x, y, w, c) => { let d = "M" + x + " " + y + "h" + n1(w) + "v10"; const n = Math.max(1, Math.floor(w / 12)), q = w / n / 2; for (let i = 0; i < n; i++) d += "l-" + n1(q) + " 3.4l-" + n1(q) + " -3.4"; return pa(d + "z", c); };
function moneyView(D) {
  begin("money"); const m = (D.w || {}).m || {}, H = D.H; let y = frame("money", D, "MONEY"); const P = pend(D, "money"), acc = {}; (m.acc || []).forEach(a => acc[a.k] = a);
  const SP = { Food: 1, Supplies: 1, Gifts: 1, Fun: 1, Bill: 1 }; (m.cats || []).forEach(c => SP[c] = 1);
  let spent = num(m.spent); const by = { Mom: 0, Dad: 0, Cash: 0 }; P.forEach(e => { if (e.dir === "out" && SP[e.type]) { spent += num(e.amount); if (by[e.card] != null) by[e.card] += num(e.amount); } });
  const pe = k => P.reduce((s, e) => s + effect(k, e.dir, e.type || "", e.card || "", num(e.amount)), 0), lab = (x, y, t) => h5(x, y, t, "#e6cf95"), BIG = "#fff3cf";
  const ck = acc.checking, sv = acc.savings, cs = acc.cash, tight = H < 440;
  if (ck) {
    const has = ck.bal != null, p = pe("checking"), bal = num(ck.bal) + p, min = num(ck.min), room = bal - min, c = !has || room > num(ck.buffer) ? BIG : room < 0 ? "#ff8a7a" : "#ffb35a";
    O += at(BANK, PAD + 1, y + 12, 46, 46) + lab(PAD + 59, y + 11, "CHECKING") + (has && ck.chg != null ? change(W - PAD, y + 11.5, num(ck.chg) + p, 14) : "");
    O += tx(PAD + 59, y + 37, has ? (p ? "≈" : "") + (bal < 0 ? "−" : "") + usd(bal) : "Not set", { s: 24, w: 700, f: FM, c: c, m: IN - 60 });
    if (has) O += gauge(PAD + 59, y + 42, IN - 59, bal, min, num(ck.buffer)) + tx(PAD + 59, y + 72, room < 0 ? usd(room) + " below your " + usd(min, 0) + " minimum" : usd(room, 0) + " above your " + usd(min, 0) + " minimum", { s: 13, c: "#d8cdae", m: IN - 60 });
    y += 80;
  }
  if (!tight || H > 380) {
    const bw = (IN - 8) / 2, cd = m.cardSpend || {};
    [["Mom", "#ff8fc4"], ["Dad", "#6e9fea"]].forEach((q, i) => { const X = PAD + i * (bw + 8), v = num((cd[q[0]] || [])[0]) + by[q[0]]; O += rr(X, y, bw, 34, 9, "rgba(242,193,78,.1)") + at(CARD(q[1]), X + 9, y + 7, 30, 20) + tx(X + 47, y + 22, q[0], { s: 14 }) + tx(X + bw - 9, y + 22, usd(v, 0), { s: 14.5, w: 700, f: FM, a: "end", c: BIG }); });
    y += 42;
  }
  if (sv || cs) {
    const X2 = PAD + 178;
    if (sv) { const bal = num(sv.bal) + pe("savings"), g = num(sv.goal), f = g > 0 ? bal / g : 0; O += at(PIG(f), PAD + 3, y + 3, 42, 42) + lab(PAD + 54, y + 12, "SAVINGS") + (g > 0 ? tx(X2 - 12, y + 12.5, Math.round(f * 100) + "%", { s: 14, w: 700, f: FM, c: "#7fe0a0", a: "end" }) : "") + tx(PAD + 54, y + 33, sv.bal == null ? "–" : usd(bal, 0), { s: 19, w: 700, f: FM, c: BIG, m: 114 }) + tx(PAD + 54, y + 48, g > 0 ? "of " + usd(g, 0) : "", { s: 13, c: "#d8cdae" }); }
    if (cs) { const bal = num(cs.bal) + pe("cash"), sp = num(cs.spent) + by.Cash; O += at(WALLET(bal <= 0 ? 0 : bal < 20 ? 1 : bal < 60 ? 2 : bal < 120 ? 3 : 5), X2 + 4, y + 3, 42, 42) + lab(X2 + 54, y + 12, "CASH") + tx(X2 + 54, y + 33, cs.bal == null ? "–" : (bal < 0 ? "−" : "") + usd(bal, 0), { s: 19, w: 700, f: FM, c: bal < 0 ? "#ff8a7a" : BIG, m: W - PAD - X2 - 54 }) + tx(X2 + 54, y + 48, usd(sp, 0) + " spent", { s: 13, c: "#d8cdae" }); }
    y += 57;
  }
  const prev = num(m.spentPrev), mx = Math.max(spent, prev, 1), tears = !tight, rh = tears ? 70 : 32, pm = m.prevMonth ? MON[+String(m.prevMonth).slice(5, 7) - 1].slice(0, 3) : "Last";
  O += rr(PAD, y, IN, rh, 11, "rgba(242,193,78,.09)") + lab(PAD + 11, y + 21, "SPENT THIS MONTH") + tx(W - PAD - 11, y + 22.5, usd(spent), { s: 19, w: 700, f: FM, a: "end", c: BIG });
  if (tears) { const tw1 = IN - 22 - 36; O += tx(PAD + 11, y + 43, "Now", { s: 12.5, c: "#d8cdae" }) + torn(PAD + 47, y + 33, Math.max(8, spent / mx * tw1), "#f2c14e") + tx(PAD + 11, y + 60, pm, { s: 12.5, c: "#d8cdae" }) + torn(PAD + 47, y + 50, Math.max(8, prev / mx * tw1), "#8a7748"); }
  y += rh + 5;
  const rows = [], rec = (t, src, sub, v, wait) => row(42, () => { const a = (v > 0 ? "+" : "−") + usd(v), aw = tw(a, 15, 700, FM); return ic(GFX["MI_" + t] ? "MI_" + t : v > 0 ? "MI_Other income" : "MI_Supplies", 2, 7, 28) + tx(41, 19, src, { s: 14.5, w: 700, m: IN - 49 - aw }) + tx(41, 34, sub, { s: 12.8, c: wait ? "#ffd98a" : "#c9bfa2", m: IN - 49 - aw }) + tx(IN, 26, a, { s: 15, w: 700, f: FM, a: "end", c: v > 0 ? "#7fe0a0" : BIG }) + ln(0, 41.5, IN, 41.5, "#f2c14e", 1, ' stroke-opacity=".3" stroke-dasharray="3 3"'); }, 0);
  P.forEach(e => rows.push(rec(e.type, e.source || e.type || "Entry", "waiting to sync", (e.dir === "in" ? 1 : -1) * num(e.amount), 1)));
  (m.feed || []).forEach(x => rows.push(rec(x[3], x[1] || x[3], [x[4] === "To savings" || x[4] === "From savings" ? "Savings" : x[4], x[0]].filter(Boolean).join(" · "), num(x[2]))));
  if (!rows.length) rows.push(row(30, () => tx(4, 20, "No entries yet", { s: 13.5, c: GREY })));
  const Y = H - PAD - 40, bw = (IN - 62) / 2;
  O += btn(PAD, Y, bw, 40, "− Spent", { bg: A, c: "#12161b", s: 14.5 }, { open: "money", dir: "out" }, "Add something you spent") + btn(PAD + bw + 6, Y, bw, 40, "+ Got", { bg: alpha(A, .18), bd: alpha(A, .4), c: A, s: 14.5 }, { open: "money", dir: "in" }, "Add money you got") + btn(W - PAD - 50, Y, 50, 40, "", { bg: alpha(A, .18), bd: alpha(A, .4), pic: cam(A), pw: 22 }, { open: "money", dir: "out", camera: 1 }, "Photo of a receipt");
  return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: Math.max(42, Y - 8 - y), rows: rows } };
}
