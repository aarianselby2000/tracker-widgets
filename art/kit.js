/* Helpers for drawing a widget as one SVG. Every widget is laid out 360 units wide; Java scales it to its real size.
   tw(text, size, weight, family) comes from Java: the text's width in the phone's own font. */
var INK = "#E9EDF2", SOFT = "#b9c0ca", GREY = "#9AA4B1", W = 360, PAD = 14, IN = 332;
var O, HITS, UID = 0;
var F = "sans-serif", FC = "sans-serif-condensed", FM = "monospace";
const n1 = x => Math.round(x * 10) / 10;
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const hex2 = c => { c = String(c || "#9aa4b1").replace("#", ""); if (c.length === 3) c = c.replace(/./g, "$&$&"); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
const toHex = a => "#" + a.map(x => ("0" + Math.round(Math.max(0, Math.min(255, x))).toString(16)).slice(-2)).join("");
/** p parts of colour a in colour b (CSS color-mix). */
const mix = (a, b, p) => { const x = hex2(a), y = hex2(b); return toHex(x.map((v, i) => v * p + y[i] * (1 - p))); };
const alpha = (c, a) => { const x = hex2(c); return "rgba(" + x.join(",") + "," + n1(a * 100) / 100 + ")"; };
const isHex = c => /^#[0-9a-f]{6}$/i.test(String(c || ""));

/** Text, baseline at y. o: s size, w weight, c colour, a anchor (start|middle|end), f family, m widest it may be. */
function tx(x, y, s, o) {
  o = o || {}; const sz = o.s || 14.5, w = o.w || 400, f = o.f || F; s = String(s == null ? "" : s);
  if (o.m) s = fit(s, o.m, sz, w, f);
  if (!s) return "";
  return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + sz + '" font-weight="' + w + '" font-family="' + f + '" fill="' + (o.c || INK) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.op ? ' opacity="' + o.op + '"' : "") + ">" + (/[&<]/.test(s) ? "<![CDATA[" + s.split("]]>").join("]] >") + "]]>" : s) + "</text>";   // AndroidSVG drops &amp; inside text
}
/** Shortens text with … so it fits. */
function fit(s, max, sz, w, f) {
  s = String(s); if (tw(s, sz, w || 400, f || F) <= max) return s;
  let lo = 0, hi = s.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (tw(s.slice(0, m).replace(/\s+$/, "") + "…", sz, w || 400, f || F) <= max) lo = m; else hi = m - 1; }
  return lo < 1 ? "" : s.slice(0, lo).replace(/\s+$/, "") + "…";
}
/** Breaks text into at most n lines. */
function wrap(s, max, sz, w, n) {
  const ws = String(s).split(/\s+/), L = []; let c = "";
  for (let i = 0; i < ws.length; i++) { const t = c ? c + " " + ws[i] : ws[i]; if (tw(t, sz, w || 400, F) <= max || !c) c = t; else { L.push(c); c = ws[i]; if (L.length === n - 1) { c = ws.slice(i).join(" "); break; } } }
  if (c) L.push(fit(c, max, sz, w || 400, F)); return L;
}
/** Text with space between the letters (titles). Returns {s, w}. */
function spaced(x, y, s, o) {
  const sz = o.s, w = o.w || 700, f = o.f || FC, sp = sz * (o.sp || .07); let q = "", X = x;
  if (o.a === "middle") { let t = 0; for (let i = 0; i < s.length; i++) t += tw(s[i], sz, w, f) + sp; X = x - (t - sp) / 2; }
  const x0 = X; for (let i = 0; i < s.length; i++) { const ch = s.charAt(i); if (ch !== " ") q += tx(X, y, ch, { s: sz, w: w, f: f, c: o.c }); X += tw(ch, sz, w, f) + sp; }
  return { s: q, w: X - x0 - sp };
}
const rr = (x, y, w, h, r, fill, more) => '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(Math.max(0, w)) + '" height="' + n1(Math.max(0, h)) + '" rx="' + r + '" fill="' + fill + '"' + (more || "") + "/>";
const ln = (x1, y1, x2, y2, c, w, more) => '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (more || "") + "/>";
const ci = (x, y, r, c, more) => '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="' + c + '"' + (more || "") + "/>";
const pa = (d, fill, st, sw, more) => '<path d="' + d + '" fill="' + (fill || "none") + '"' + (st ? ' stroke="' + st + '" stroke-width="' + (sw || 1) + '"' : "") + (more || "") + "/>";
/** A linear gradient; stops [[offset, colour, opacity]]. Returns {d: the definition, u: its url}. dir: "h", "v" or "d". */
function grad(dir, stops) {
  const id = "g" + (++UID);
  return { d: '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="' + (dir === "v" ? 0 : 1) + '" y2="' + (dir === "h" ? 0 : dir === "v" ? 1 : .6) + '">' + stops.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '" stop-opacity="' + (s[2] == null ? 1 : s[2]) + '"/>').join("") + "</linearGradient></defs>", u: "url(#" + id + ")" };
}
/** Places an <svg> (or the inside of one, with its viewBox) at a spot and size. */
function at(svg, x, y, w, h, o) {
  o = o || {};
  const m = svg.match(/^<svg([^>]*)>/), vb = o.vb || (m && (m[1].match(/viewBox="([^"]+)"/) || [])[1]) || "0 0 24 24";
  let b = m ? svg.slice(m[0].length).replace(/<\/svg>[^<]*$/, "") : svg;
  if (o.c) b = b.split("currentColor").join(o.c);
  const keep = m ? (m[1].match(/ (fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|style)="[^"]*"/g) || []).join("") : "";
  return '<svg x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" viewBox="' + vb + '"' + (o.flat ? ' preserveAspectRatio="none"' : "") + (o.c ? keep.split("currentColor").join(o.c) : keep) + (o.more || "") + ">" + b + "</svg>";
}
const ic = (k, x, y, s) => GFX[k] ? at(GFX[k], x, y, s, s) : "";
/** An event-kind icon in one colour. */
const kindIc = (k, x, y, s, c) => at((GFX["CI_" + k] || GFX.CI_other).split("#ffffff").join(c || "#ffffff"), x, y, s, s);
const inboxIc = (k, x, y, s, c) => at(COLORS.svg(k), x, y, s, s, { c: c });
/** Cuts drawing s to a rounded box. */
function clip(x, y, w, h, r, s) { const id = "k" + (++UID); return '<defs><clipPath id="' + id + '"><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + r + '"/></clipPath></defs><g clip-path="url(#' + id + ')">' + s + "</g>"; }
/** A spot that can be tapped: what it does (sent to ActionReceiver, or {open:…} for a form) and what TalkBack says. */
function hit(x, y, w, h, act, say) { HITS.push([n1(x), n1(y), n1(w), n1(h), act, say || ""]); }
/** A button. o: bg, c, bd border colour, s size, r radius, pic drawing placed left of the text, pw its width. */
function btn(x, y, w, h, label, o, act, say) {
  o = o || {}; const s = o.s || 13.5, pw = o.pic ? (o.pw || 18) + (label ? 5 : 0) : 0, t = label ? fit(label, w - 8 - pw, s, 700) : "", tl = t ? tw(t, s, 700, F) : 0, X = x + (w - tl - pw) / 2;
  if (act) hit(x, y, w, h, act, say || label);
  return rr(x + (o.bd ? .5 : 0), y + (o.bd ? .5 : 0), w - (o.bd ? 1 : 0), h - (o.bd ? 1 : 0), o.r || 10, o.bg || "rgba(255,255,255,.1)", o.bd ? ' stroke="' + o.bd + '"' : "") + (o.pic ? o.pic(X, y + h / 2) : "") + (t ? tx(X + pw, y + h / 2 + s * .36, t, { s: s, w: 700, c: o.c || "#c3cad3" }) : "");
}
const SYNCP = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.4-5.7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M21 2.5v6.4h-6.4z" fill="currentColor"/></svg>';
/** A drawn plus sign, s from its middle to each tip. */
const PLUS = (x, y, s, c, w) => pa("M" + n1(x - s) + " " + n1(y) + "h" + s * 2 + "M" + n1(x) + " " + n1(y - s) + "v" + s * 2, "none", c, w || 2.4, ' stroke-linecap="round"');
const CAMP = c => '<path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="' + c + '" stroke-width="2"/>';
const cam = c => (x, y) => at(CAMP(c), x, y - 11, 22, 22);

/* ---- the frame ---- */
var TH = {
  health: ["#ff9f57", "rgba(17,17,20,.86)"], money: ["#f2c14e", "rgba(25,20,8,.87)"], school: ["#8fb8ff", "rgba(10,18,42,.87)"], schedule: ["#b9a5ff", "rgba(20,15,44,.87)"], sleep: ["#b9a5ff", "rgba(20,15,44,.87)"],
  calendar: ["#b9a5ff", "rgba(20,15,44,.87)"], inbox: ["#ff8fc4", "rgba(33,11,27,.87)"], weather: ["#8fd0ff", "rgba(14,30,52,.84)"], screen: ["#b9a5ff", "rgba(20,18,32,.86)"]
};
var A = "#ff9f57";
function begin(kind) { O = ""; HITS = []; A = TH[kind][0]; }
/** Background, title, the "updated" line, extra header buttons [[label, act, {c}]] and Sync. Returns where the content starts. */
function frame(kind, D, title, o) {
  o = o || {}; const H = D.H, r = D.r || 24, id = "bg" + (++UID);
  O += '<defs><radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="scale(' + n1(W * 1.2) + " " + n1(H * .6) + ')"><stop offset="0" stop-color="' + A + '" stop-opacity=".24"/><stop offset="1" stop-color="' + A + '" stop-opacity="0"/></radialGradient></defs>';
  O += rr(0, 0, W, H, r, TH[kind][1]) + rr(0, 0, W, H, r, "url(#" + id + ")") + rr(.5, .5, W - 1, H - 1, r - .5, "none", ' stroke="' + A + '" stroke-opacity=".45"');
  const y = 12, hd = o.hd || 30; let X = PAD;
  if (o.pic) { O += o.pic; X = o.px; }
  if (kind === "health") {
    const t = spaced(X + 9, y + 21.5, title, { s: 18, c: "#1c0f04" }), w = t.w + 27, g = grad("h", [[0, "#ff9f57"], [1, "#ffc48f"]]);
    O += g.d + pa("M" + X + " " + y + "h" + n1(w) + "l-" + n1(w * .11) + " 30h-" + n1(w * .89) + "z", g.u) + t.s; X += w + 6;
  } else { const t = spaced(X, y + hd / 2 + 6.2, title, { s: 18, c: A }); O += t.s; X += t.w + 8; }
  let R = W - PAD; const bs = [["Sync", o.sync || { op: "sync" }, { pic: (x, y) => at(SYNCP, x, y - 7.5, 15, 15, { c: INK }), pw: 15 }]].concat(o.btns || []);
  bs.forEach(b => { const w = tw(b[0], 13, 700, F) + 19 + (b[2].pic ? b[2].pw + 5 : 0); R -= w; O += btn(R, y + hd / 2 - 14, w, 28, b[0], { s: 13, c: b[2].c || INK, bg: b[2].bg, pic: b[2].pic, pw: b[2].pw }, b[1]); R -= 6; });
  if (o.sub !== "") O += tx(X, y + hd / 2 + 4.5, o.sub == null ? D.upd : o.sub, { s: 12, c: SOFT, m: R - X });
  return y + hd + 6;
}
/** A small heading. */
const h5 = (x, y, s, c) => spaced(x, y, s, { s: 13.5, c: c || mix(A, "#cfd6de", .65) }).s;
const done = () => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " HHH" + '">' + O + "</svg>";

/* ---- words ---- */
const fmt = x => { x = Math.round(x * 10) / 10; const p = String(x).split("."); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (p[1] ? "." + p[1] : ""); };
const usd = (x, d) => { const a = Math.abs(x).toFixed(d == null ? 2 : d).split("."); return "$" + a[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (a[1] ? "." + a[1] : ""); };
const clock = (m, short) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), q = m % 60; return (h % 12 || 12) + (q ? ":" + ("0" + q).slice(-2) : "") + (short ? (h < 12 ? "a" : "p") : (h < 12 ? " AM" : " PM")); };
const hm = m => { m = Math.round(m); return m < 60 ? m + "m" : Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : ""); };
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ymd = s => { const p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
const isoOf = d => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
const dayPlus = (s, n) => { const d = ymd(s); d.setDate(d.getDate() + n); return isoOf(d); };
const num = (x, d) => typeof x === "number" && isFinite(x) ? x : x != null && x !== "" && isFinite(+x) ? +x : d == null ? 0 : d;
/** A class's short name, as in the Tracker. */
const shortCls = n => { const t = String(n || "").trim().toLowerCase().split(/\s+/).filter(Boolean).map(x => /^(i|ii|iii|iv)$/.test(x) ? x.toUpperCase() : /^(of|and|to|in|for)$/.test(x) ? x : x.charAt(0).toUpperCase() + x.slice(1)).join(" ");
  return t.replace("Chemical Engrng", "ChemE").replace("Chemical Engineering", "ChemE").replace("Chemistry", "Chem").replace("Thermodynamics", "Thermo").replace("Intro to ", "").replace("Majors ", ""); };
/** Each class's colour: the Tracker's own (w.cc), else its palette in order. */
function clsHue(D, name) {
  const cc = (D.w && D.w.cc) || {}, k = COLORS.key(name), s = COLORS.key(shortCls(name)); if (!k) return "#8fa3bf";
  for (const n in cc) { const q = COLORS.key(n); if (q === k || q === s || COLORS.key(shortCls(n)) === s) return isHex(cc[n]) ? cc[n] : "#8fa3bf"; }
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997; return COLORS.PALETTE[h % COLORS.PALETTE.length];
}
const pend = (D, op) => (D.ph || []).filter(e => e && e.op === op);
/** The Tracker's study flame; f = heat, 0 to 5. */
const flame = (f, cols) => { const H = cols || HEAT(f); return '<svg viewBox="0 0 20 26"><path d="M10 25C3 25 1 19 3 14c1.5-3.6 4.5-5 4-10 3.5 2 5.5 5 5.2 8.6C14 10.6 14.6 9 14.4 7c3.6 3.4 4.4 8 3.4 11.6C16.8 22.6 13.8 25 10 25Z" fill="' + H[0] + '"/><path d="M10 25c-3.4 0-5-2.6-4.2-5.4.7-2.2 2.6-3.2 2.6-6 2.6 1.6 3.6 3.6 3.4 5.6 1-.8 1.6-1.8 1.6-3 2 2 2.4 4.4 1.6 6.2C14.2 24.2 12.4 25 10 25Z" fill="' + H[1] + '"/><ellipse cx="10" cy="21.5" rx="1.8" ry="2.4" fill="' + H[2] + '"/></svg>'; };
