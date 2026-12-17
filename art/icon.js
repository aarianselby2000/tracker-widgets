// Draws the app icon (5.10) and writes it as Android vector drawables.
//   node icon.js                  writes res/drawable/ic_launcher_bg.xml, ic_launcher_fg.xml and ic_launcher_mono.xml,
//                                 and its parts for inside the app: ic_mark.xml, ic_ring.xml and ic_flame.xml
//   node icon.js preview out.html shows it cut the way launchers cut it, at several sizes
// 108 units wide; launchers show the middle 72 and anything outside the middle 66 can be cut off.
const fs = require("fs"), path = require("path");
const n = x => String(Math.round(x * 100) / 100);
const pol = (r, a) => [54 + r * Math.sin(a * Math.PI / 180), 54 - r * Math.cos(a * Math.PI / 180)];
const arc = (r, a, b) => { const p = pol(r, a), q = pol(r, b); return "M" + p.map(n) + "A" + r + "," + r + " 0 " + (b - a > 180 ? 1 : 0) + " 1 " + q.map(n); };
// a shape: {d, f fill | g gradient, s stroke, w width, a opacity, o "evenodd"}; g: {t:"l",x1,y1,x2,y2,c:[[at,colour]]} or {t:"r",x,y,r,c}
const lin = (x1, y1, x2, y2, ...c) => ({ t: "l", x1, y1, x2, y2, c }), rad = (x, y, r, ...c) => ({ t: "r", x, y, r, c });
const SEC = [["#ff9f57", "#ffc48f"], ["#f2c14e", "#ffe08a"], ["#6ea8ff", "#a9ccff"], ["#b08cff", "#d6caff"]];   // Health, Money, School, Schedule

/* the dark room with the Tracker's grid, lit from the top left */
function back() {
  const o = [{ d: "M0,0h108v108h-108z", g: lin(0, 0, 108, 108, [0, "#241a2e"], [.5, "#12121c"], [1, "#0a0b12"]) }];
  let g = ""; for (let i = 9; i < 108; i += 9) g += "M" + i + ",0v108M0," + i + "h108";
  o.push({ d: g, s: "#ffffff", w: .5, a: .07 });
  o.push({ d: "M0,0h108v108h-108z", g: rad(30, 26, 62, [0, "#59ff9f57"], [1, "#00ff9f57"]) });
  o.push({ d: "M0,0h108v108h-108z", g: rad(84, 86, 56, [0, "#4db08cff"], [1, "#00b08cff"]) });
  return o;
}
/* the streak flame, its middle at 54,55 */
const FL = (k, dx, dy) => {
  const m = (x, y) => n(54 + (x - 10) * k + dx) + "," + n(54 + (y - 13.2) * k + dy);
  return {
    out: "M" + m(10, 25) + "C" + m(3, 25) + " " + m(1, 19) + " " + m(3, 14) + "C" + m(4.5, 10.4) + " " + m(7.5, 9) + " " + m(7, 4) + "C" + m(6.7, 2.6) + " " + m(6.8, 1.8) + " " + m(7, 1) + "C" + m(10.5, 3) + " " + m(12.5, 6) + " " + m(12.2, 9.6) + "C" + m(14, 10.6) + " " + m(14.6, 9) + " " + m(14.4, 7) + "C" + m(18, 10.4) + " " + m(18.8, 15) + " " + m(17.8, 18.6) + "C" + m(16.8, 22.6) + " " + m(13.8, 25) + " " + m(10, 25) + "z",
    mid: "M" + m(10, 25) + "C" + m(6.6, 25) + " " + m(5, 22.4) + " " + m(5.8, 19.6) + "C" + m(6.5, 17.4) + " " + m(8.4, 16.4) + " " + m(8.4, 13.6) + "C" + m(11, 15.2) + " " + m(12, 17.2) + " " + m(11.8, 19.2) + "C" + m(12.8, 18.4) + " " + m(13.4, 17.4) + " " + m(13.4, 16.2) + "C" + m(15.4, 18.2) + " " + m(15.8, 20.6) + " " + m(15, 22.4) + "C" + m(14.2, 24.2) + " " + m(12.4, 25) + " " + m(10, 25) + "z"
  };
};
/* the day as a ring in the sections' colors, a streak flame inside */
function ring() {
  const o = [], R = 27.5, gap = 11;
  SEC.forEach((c, i) => { const a = i * 90 + gap - 45, b = a + 90 - gap * 2; o.push({ d: arc(R, a, b), s: c[0], w: 12.5, a: .22 }); });
  SEC.forEach((c, i) => { const a = i * 90 + gap - 45, b = a + 90 - gap * 2, p = pol(R, a), q = pol(R, b); o.push({ d: arc(R, a, b), sg: lin(p[0], p[1], q[0], q[1], [0, c[0]], [1, c[1]]), w: 7.2 }); });
  const f = FL(1.42, 0, 0);
  o.push({ d: "M54,54m-20,0a20,20 0 1 0 40,0a20,20 0 1 0 -40,0z", g: rad(54, 58, 20, [0, "#66ff8a2a"], [1, "#00ff8a2a"]) });
  o.push({ d: f.out, g: lin(54, 37, 54, 70, [0, "#ffb24a"], [1, "#ff5a36"]) }, { d: f.mid, g: lin(54, 52, 54, 70, [0, "#fff3c4"], [1, "#ffc93a"]) });
  return o;
}
/* one color, for themed icons */
function mono(of) { return of.filter(q => q.a == null && !(q.g && q.g.t === "r")).map(q => ({ d: q.d, f: q.f || q.g ? "#ffffffff" : null, s: q.s || q.sg ? "#ffffffff" : null, w: q.w })); }

const argb = (c, a) => { c = c.replace("#", ""); if (c.length === 6) c = "ff" + c; if (a != null) c = ("0" + Math.round(parseInt(c.slice(0, 2), 16) * a).toString(16)).slice(-2) + c.slice(2); return "#" + c.toUpperCase(); };
function vector(shapes, note, crop) {   // crop: only what launchers show, for use inside the app
  const gr = (g, at) => '\n        <aapt:attr name="android:' + at + '"><gradient ' + (g.t === "l" ? 'android:type="linear" android:startX="' + n(g.x1) + '" android:startY="' + n(g.y1) + '" android:endX="' + n(g.x2) + '" android:endY="' + n(g.y2) + '"' : 'android:type="radial" android:centerX="' + n(g.x) + '" android:centerY="' + n(g.y) + '" android:gradientRadius="' + n(g.r) + '"') + ">" + g.c.map(c => '<item android:offset="' + c[0] + '" android:color="' + argb(c[1]) + '" />').join("") + "</gradient></aapt:attr>";
  return '<?xml version="1.0" encoding="utf-8"?>\n<!-- ' + note + " Made by art/icon.js. -->\n" + '<vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt" android:width="' + (crop ? 72 : 108) + 'dp" android:height="' + (crop ? 72 : 108) + 'dp" android:viewportWidth="' + (crop ? 72 : 108) + '" android:viewportHeight="' + (crop ? 72 : 108) + '">\n' + (crop ? '    <group android:translateX="-18" android:translateY="-18">\n' : "") +
    shapes.map(q => { const line = q.s || q.sg ? ' android:strokeWidth="' + q.w + '" android:strokeLineCap="' + (q.w < 1 ? "butt" : "round") + '" android:strokeLineJoin="round"' : ""; const kids = (q.g ? gr(q.g, "fillColor") : "") + (q.sg ? gr(q.sg, "strokeColor") : "");
      return "    <path" + (q.f ? ' android:fillColor="' + argb(q.f, q.a) + '"' : "") + (q.s ? ' android:strokeColor="' + argb(q.s, q.a) + '"' : "") + line + ' android:pathData="' + q.d + '"' + (kids ? ">" + kids + "\n    </path>" : " />"); }).join("\n") + (crop ? "\n    </group>" : "") + "\n</vector>\n";
}
let U = 0;
function svg(shapes, size, extra) {
  let D = ""; const ref = g => { const id = "i" + (++U), st = g.c.map(c => { const x = argb(c[1]); return '<stop offset="' + c[0] + '" stop-color="#' + x.slice(3) + '" stop-opacity="' + parseInt(x.slice(1, 3), 16) / 255 + '"/>'; }).join(""); D += g.t === "l" ? '<linearGradient gradientUnits="userSpaceOnUse" id="' + id + '" x1="' + g.x1 + '" y1="' + g.y1 + '" x2="' + g.x2 + '" y2="' + g.y2 + '">' + st + "</linearGradient>" : '<radialGradient gradientUnits="userSpaceOnUse" id="' + id + '" cx="' + g.x + '" cy="' + g.y + '" r="' + g.r + '">' + st + "</radialGradient>"; return "url(#" + id + ")"; };
  const b = shapes.map(q => '<path d="' + q.d + '" fill="' + (q.f ? "#" + argb(q.f).slice(3) : q.g ? ref(q.g) : "none") + '"' + (q.s || q.sg ? ' stroke="' + (q.s ? "#" + argb(q.s).slice(3) : ref(q.sg)) + '" stroke-width="' + q.w + '" stroke-linecap="round" stroke-linejoin="round"' : "") + (q.a != null ? ' opacity="' + q.a + '"' : "") + "/>").join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="18 18 72 72" style="' + (extra || "") + '"><defs>' + D + "</defs>" + b + "</svg>";
}
const PICK = ring, NOTE = "The app icon: the day as a ring in the Health, Money, School and Schedule colors, with the streak flame.";
if (process.argv[2] === "preview") {
  const row = (name, f) => '<div style="display:flex;gap:22px;align-items:center;margin:14px"><b style="width:60px">' + name + "</b>" + [[190, "50%"], [190, "28%"], [96, "50%"], [56, "50%"], [56, "28%"], [36, "50%"]].map(q => svg(back().concat(f()), q[0], "border-radius:" + q[1])).join("") + svg([{ d: "M0,0h108v108h-108z", f: "#d7e3f5" }].concat(mono(f()).map(q => ({ d: q.d, f: q.f ? "#1d3b66" : null, s: q.s ? "#1d3b66" : null, w: q.w }))), 96, "border-radius:50%") + "</div>";
  fs.writeFileSync(process.argv[3], '<body style="margin:0;background:linear-gradient(120deg,#46566f,#8a7f95);font:16px sans-serif;color:#fff">' + row("icon", PICK) + "</body>");
} else {
  const R = path.join(__dirname, "../app/src/main/res/drawable/"), w = (f, s) => fs.writeFileSync(R + f, s);
  w("ic_launcher_bg.xml", vector(back(), "Behind the app icon: the Tracker's dark grid.")); w("ic_launcher_fg.xml", vector(PICK(), NOTE)); w("ic_launcher_mono.xml", vector(mono(PICK()), "The app icon in one color, for themed icons."));
  const all = PICK(), k = all.findIndex(q => q.d.indexOf("M54,54m") === 0);   // the ring's parts come first, then the flame's glow
  w("ic_mark.xml", vector(all, "The app icon without its background.", 1)); w("ic_ring.xml", vector(all.slice(0, k), "The icon's ring: turns while the widgets sync.", 1)); w("ic_flame.xml", vector(all.slice(k), "The icon's flame.", 1));
  console.log("icon written");
}
