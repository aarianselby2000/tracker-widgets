// Builds app/src/main/assets/art.js: the Tracker's drawing code (tracker.js) + kit.js + the widgets' layouts, as ES5 for Rhino.
// node build.js <path to typescript>                                              after changing a layout
// node build.js <path to typescript> <folder with the Tracker's sources> <gfx.json>   also takes the Tracker's drawings again
const fs = require("fs"), path = require("path"), [TS, V, GFX] = process.argv.slice(2);
const rd = f => fs.readFileSync(path.join(V, f), "utf8"), here = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const cut = (s, a, b, tag) => { const i = s.indexOf(a); if (i < 0) throw new Error("no start " + tag); const j = s.indexOf(b, i); if (j < 0) throw new Error("no end " + tag); return s.slice(i, j); };
function fromTracker() {
const fx = rd("health-fx.js"), out2 = rd("out2.html");
let src = "/* The Tracker's own drawing code and icons, taken from it by build.js. Change them in the Tracker, not here. */\nvar SECFX={};\n";
// the food bars
src += rd("v122bars2.js") + "\n";
// food icons, score icons, streak fire, supplement icons
src += "var MK=" + cut(fx, "    const MK={", "\n    };", "MK").replace("    const MK=", "") + "};\n";
src += "var RIC=" + cut(fx, "  const RIC={", "  const RFX=", "RIC").replace("  const RIC=", "") + "\n";
src += cut(fx, "  const FIREC=", "  function hxStreakFire(", "fire").replace(/const /, "var ").replaceAll("return '<svg viewBox=\"0 0 200 100\" preserveAspectRatio=\"none\" aria-hidden=\"true\">'+o+'</svg>'+em}", "return o}") + "\n";
src += "var CK={" + cut(fx, "    cr:on=>", "    grip:on=>", "CK") + "vit:on=>" + cut(fx, "const CK={vit:on=>", "\n", "vit").replace("const CK={vit:on=>", "") + "};\n";
// the study plant (21 stages) and the study flame
src += "var PLANT=(function(){" + rd("grow_block.js") + "\nreturn drawWeek})();\n";
// class colours, kinds and the Inbox's icons
src += rd("colors.js") + "\n";
// how hot a flame is
const s5 = rd("schedule5.js"); src += "var HEAT=(function(){" + cut(s5, "  const HS=[[", "  function HEATW(", "heat") + "return HEAT})();\n";
// the wallet
src += "var WALLET=" + cut(out2, "wallet:n=>", "</svg>'", "wallet").replace("wallet:", "") + "</svg>';\n";
// the body on the Water page
src += "var WBD=" + cut(out2, "const WBD='", "';", "body").replace("const WBD=", "") + "';\n";
// icons with their colours worked out by the page: money, event kinds, the moon and the mailbox
const g = JSON.parse(fs.readFileSync(GFX, "utf8")), G = {};
Object.keys(g).filter(k => g[k] && /^(MI_|CI_|moon$|mailbox$)/.test(k)).forEach(k => {
  let v = g[k].svg; const ids = [...v.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  v = v.replace(/url\(#([^)]+)\)/g, (m, x) => ids.includes(x) ? m : (y => y ? "url(#" + y + ")" : m)(ids.find(i => i.replace(/^g\d+_/, "") === x)));
  G[k] = v.replace(/ (aria-hidden|role|xmlns|aria-label)="[^"]*"/g, "").replace('style="fill:#000000;"', "");
});
return src + "var GFX=" + JSON.stringify(G) + ";\n";
}
if (V) fs.writeFileSync(path.join(__dirname, "tracker.js"), fromTracker());
let src = here("tracker.js");
["kit.js", "w_health.js", "w_money.js", "w_school.js", "w_schedule.js", "w_phone.js", "main.js"].forEach(f => { if (fs.existsSync(path.join(__dirname, f))) src += here(f) + "\n"; });
const ts = require(TS);
const r = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES5, removeComments: true, module: ts.ModuleKind.None, downlevelIteration: false }, reportDiagnostics: true });
(r.diagnostics || []).slice(0, 5).forEach(d => console.log("TS", ts.flattenDiagnosticMessageText(d.messageText, " ")));
let o = r.outputText.replace('"use strict";\n', "");
if (/script\.google\.com|@gmail/.test(o)) throw new Error("personal data in art.js");
fs.writeFileSync(path.join(__dirname, "../app/src/main/assets/art.js"), o);
console.log("art.js", o.length);
// the forms' drawings, worked out here so a form opens without running any of this
const pics = new Function("const tw=(s,z)=>String(s).length*z*.55;" + ["tracker.js", "kit.js", "w_money.js", "pics.js"].map(here).join("\n") + "\n;return formPics()")();
fs.writeFileSync(path.join(__dirname, "../app/src/main/assets/pics.json"), JSON.stringify(pics));
console.log("pics.json", Object.keys(pics).length, JSON.stringify(pics).length);
