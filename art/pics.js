/* The small drawings on the forms the widgets open (Add food, Add entry, Quick add, studying). build.js runs this after
   tracker.js and kit.js and w_money.js, and saves the result as app/src/main/assets/pics.json: {name: svg}. */
function formPics() {
  const K = "#1a1204", sv = (vb, s) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + s + "</svg>", st = ' stroke-linejoin="round" stroke-linecap="round"', P = {};
  const plain = (svg, w, h) => sv("0 0 " + w + " " + h, at(svg, 0, 0, w, h));
  // what the Add food box suggests: eggs on a plate, toast and juice
  const toast = '<g transform="rotate(-9 27 18)">' + pa("M14 15c-4-1-4-9 3-10 4-1.600 15-1.600 19 0 7 1 7 9 3 10v15c0 1.500-1 2.500-2.500 2.500h-20c-1.500 0-2.500-1-2.500-2.500z", "#c9803a", K, 1.2, st) + pa("M17 14.500c-3.500-1-3-6 1-6.800 4-1.200 13-1.200 17 0 4 .8 4.500 5.800 1 6.800v14h-19z", "#f7d08a") + rr(22, 15, 9, 8, 1.5, "#ffe66d", ' stroke="#d9a82e" stroke-width=".8" transform="rotate(8 26 19)"') + "</g>";
  const plate = '<ellipse cx="50" cy="36" rx="27" ry="7.500" fill="#dfe6ee" stroke="' + K + '" stroke-width="1.200"/><ellipse cx="50" cy="35" rx="20" ry="4.800" fill="#bcc7d4"/>';
  const egg = (x, y, f) => '<g transform="translate(' + x + " " + y + ') scale(' + f + ')">' + pa("M-13 2c-2-5 3-7 6-7.500 3-3.500 10-3.500 13-.5 5-.5 8 3 6.500 6.500-1 4-6 4.500-9 5.500-5 2-14 1.500-16.500-4z", "#ffffff", K, 1.2, st) + '<ellipse cx="0" cy="-.500" rx="5.400" ry="4.400" fill="#ffb52e" stroke="#d98a12" stroke-width=".8"/><ellipse cx="-1.600" cy="-2" rx="1.600" ry="1" fill="#fff3c4"/></g>';
  const juice = pa("M88 4l-3 9", "none", "#ff8fc4", 2, st) + pa("M76 11h19l-2 27c-.1 1.500-1 2.500-2.500 2.500h-10c-1.500 0-2.400-1-2.500-2.500z", "#1d2733", K, 1.2, st) + pa("M77 18h17l-1.500 20c-.1 1-.8 1.600-1.800 1.600h-10.400c-1 0-1.700-.6-1.800-1.600z", "#ffa63d") + pa("M77 18h17l-.2 2.600h-16.600z", "#ffd08a") + pa("M80 22l1 14", "none", "#ffffff", 1.4, ' stroke-opacity=".55" stroke-linecap="round"') + ci(76, 11, 5.5, "#ff9a2e", ' stroke="' + K + '"') + ci(76, 11, 3.7, "#ffd08a") + pa("M76 7.500v7M72.500 11h7", "none", "#ff9a2e", 1);
  P.food = sv("8 0 90 44", toast + plate + egg(43, 32, .95) + egg(60, 33, .8) + juice);
  // a question about a photo: a camera asking
  P.ask = sv("0 0 44 44", pa("M5 14h8l3.500-5h11l3.500 5h8v23h-34z", "#3a2413", "#ff9f57", 2, st) + ci(22, 25, 8.5, "#ff9f57") + ci(22, 25, 6.8, "#1d120a") + '<text x="22" y="29.500" font-size="12" font-weight="700" font-family="sans-serif" text-anchor="middle" fill="#ffc48f">?</text>');
  // money out, in and between accounts
  const coin = (x, y, r) => ci(x, y, r, "#f2c14e", ' stroke="#6a4a0a" stroke-width="1"') + ci(x, y, r * .68, "none", ' stroke="#a8791a" stroke-width=".8"') + rr(x - .7, y - r * .42, 1.4, r * .84, .7, "#6a4a0a");
  const arrow = (x, y, up) => pa(up ? "M" + x + " " + (y + 12) + "v-12m-5 5l5-5 5 5" : "M" + x + " " + (y - 12) + "v12m-5-5l5 5 5-5", "none", up ? "#7fe0a0" : "#ff9a8a", 3, st);
  P.out = sv("0 0 72 44", at(WALLET(3), 2, 0, 44, 44) + coin(57, 12, 6) + coin(50, 5, 3.6) + arrow(64, 22, true).split("#7fe0a0").join("#ff9a8a"));
  P["in"] = sv("0 0 72 44", at(WALLET(5), 2, 0, 44, 44) + coin(56, 8, 6) + coin(66, 15, 4) + arrow(58, 38, false).split("#ff9a8a").join("#7fe0a0"));
  P.move = sv("0 0 84 44", at(BANK, 0, 2, 40, 40) + at(PIG(.5), 44, 4, 38, 38) + coin(42, 9, 5));
  // quick add and studying
  P.quick = plain(GFX.mailbox.replace(/<circle[^>]*><\/circle><text[^>]*>7<\/text>/, ""), 44, 44);   // without its count
  P.study = sv("0 0 64 44", at(flame(4), 22, 0, 21, 27) + pa("M32 26c-6-4-16-5-26-4v17c10-1 20 0 26 4 6-4 16-5 26-4v-17c-10-1-20 0-26 4z", "#2b2358", "#b9a5ff", 1.8, st) + pa("M32 26v17M12 28c5 0 10 .6 14 2.400M12 33c5 0 10 .6 14 2.400M52 28c-5 0-10 .6-14 2.400M52 33c-5 0-10 .6-14 2.400", "none", "#b9a5ff", 1.2, st + ' stroke-opacity=".8"'));
  // categories, and how it was paid
  Object.keys(GFX).filter(k => /^MI_/.test(k)).forEach(k => { P[k] = plain(GFX[k], 24, 24); });
  P.card_Self = plain(CARD("#f2c14e"), 34, 22); P.card_Mom = plain(CARD("#ff8fc4"), 34, 22); P.card_Dad = plain(CARD("#6e9fea"), 34, 22);
  P.card_Cash = plain(GFX.MI_Paycheck, 24, 24);
  // the app's tiles
  const pol = (r, a) => n1(22 + r * Math.sin(a * Math.PI / 180)) + " " + n1(22 - r * Math.cos(a * Math.PI / 180)), bow = (r, a, b, c, w) => pa("M" + pol(r, a) + "A" + r + " " + r + " 0 " + (b - a > 180 ? 1 : 0) + " 1 " + pol(r, b), "none", c, w);
  P.t_health = sv("0 0 44 44", pa("M22 39C10 31 4 24.500 4 16.500 4 10.500 8.500 6.500 13.500 6.500c3.500 0 6.800 2 8.500 5 1.700-3 5-5 8.500-5C35.500 6.500 40 10.500 40 16.500 40 24.500 34 31 22 39z", "#ff7a5c", K, 1.4, st) + pa("M9.500 13.500c1-2.200 2.800-3.300 5-3.300", "none", "#ffd0b8", 2.2, st) + pa("M5 22h9l3-6.500 5 12 3.500-8 2 2.500h11.500", "none", "#fff3e6", 2.6, st));
  P.t_money = plain(WALLET(4), 44, 44);
  P.t_school = sv("0 0 44 44", pa("M22 25c-5-3.500-12-4.500-19-3.500v15c7-.8 14 .2 19 3.500 5-3.300 12-4.300 19-3.500v-15c-7-1-14 0-19 3.500z", "#dfe9ff", "#1a2a52", 1.4, st) + pa("M22 25v15M7 26c3.800 0 7.500.5 11 2M7 30.500c3.800 0 7.500.5 11 2M37 26c-3.800 0-7.500.5-11 2M37 30.500c-3.800 0-7.500.5-11 2", "none", "#8fa9dd", 1.2, st) + at(GFX["MI_Financial aid"], 7, -3, 30, 30));
  P.t_schedule = sv("0 0 44 44", ci(22, 22, 20, "#191338") + bow(16, -58, 62, "#3b2f7a", 6) + bow(16, 66, 118, "#ff9f57", 6) + bow(16, 122, 200, "#8fb8ff", 6) + bow(16, 204, 240, "#7fe0a0", 6) + bow(16, 244, 298, "#f2c14e", 6) + pa("M27.500 25.500a7 7 0 1 1-6-10.500 5.600 5.600 0 0 0 6 10.500z", "#fff3c4") + ln(22, 22, 33, 11, "#ff5a8a", 2.2, ' stroke-linecap="round"') + ci(22, 22, 2.4, "#ff5a8a"));
  P.t_inbox = P.quick;
  P.t_screen = sv("0 0 44 44", rr(11, 2, 22, 40, 4.5, "#241c44", ' stroke="#b9a5ff" stroke-width="2"') + rr(18.5, 5, 7, 1.8, .9, "#b9a5ff") + rr(15, 27, 3.6, 9, 1.2, "#7fe0a0") + rr(20.2, 20, 3.6, 16, 1.2, "#f2c14e") + rr(25.4, 13, 3.6, 23, 1.2, "#ff8fc4"));
  P.t_weather = sv("0 0 44 44", pa("M29 2.500v4M41.500 15h-4M37.800 6.200l-2.800 2.800M20.200 6.200l2.800 2.800", "none", "#ffd76a", 2.4, st) + ci(29, 15, 7.5, "#ffc23a", ' stroke="' + K + '"') + pa("M12 32.500a7.500 7.500 0 0 1 .6-15 9.500 9.500 0 0 1 18-.5 7.800 7.800 0 0 1 1.900 15.500z", "#eaf4ff", "#24405e", 1.4, st) + pa("M14 36.500l-1.500 4M22 36.500l-1.500 4M30 36.500l-1.500 4", "none", "#6cc2ff", 2.4, st));
  P.t_calendar = sv("0 0 44 44", rr(4, 7, 36, 33, 5, "#f1edff", ' stroke="#2b2358" stroke-width="1.400"') + pa("M4 17v-5a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v5z", "#b08cff", "#2b2358", 1.4, st) + rr(12, 3, 3.4, 8, 1.7, "#e9e2ff", ' stroke="#2b2358"') + rr(28.6, 3, 3.4, 8, 1.7, "#e9e2ff", ' stroke="#2b2358"') + [[12, 23, "#ff9f57"], [22, 23, "#8fb8ff"], [32, 23, "#c9bff0"], [12, 32, "#c9bff0"], [22, 32, "#ff5a8a"], [32, 32, "#7fcf8f"]].map(q => ci(q[0], q[1], 2.9, q[2])).join(""));
  return P;
}
