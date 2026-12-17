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
  return P;
}
