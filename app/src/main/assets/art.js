var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var SECFX = {};
var hxClip = 0;
var HXB = (function () {
    var T = function (W) { return '<rect x="0" y="11" width="' + W + '" height="12" rx="6" fill="#1f252c"/>'; };
    var sp = function (x, y, c, d) { return '<path class="hb-tw" style="animation-delay:' + d + 's" d="M' + x + ' ' + (y - 4) + ' L' + (x + 1.2) + ' ' + (y - 1.2) + ' L' + (x + 4) + ' ' + y + ' L' + (x + 1.2) + ' ' + (y + 1.2) + ' L' + x + ' ' + (y + 4) + ' L' + (x - 1.2) + ' ' + (y + 1.2) + ' L' + (x - 4) + ' ' + y + ' L' + (x - 1.2) + ' ' + (y - 1.2) + 'Z" fill="' + c + '"/>'; };
    var sps = function (W, n, y, c) { var o = ''; for (var k = 0; k < n; k++)
        o += sp(W * (k + .5) / n, y + (k % 2) * 3, c, (k * .37) % 1.4); return o; };
    var drip = function (x, y, c, d, rx, cls) { return '<ellipse class="' + (cls || 'hb-drip') + '" style="animation-delay:' + d + 's" cx="' + x + '" cy="' + y + '" rx="' + (rx || 2) + '" ry="' + ((rx || 2) * 1.5) + '" fill="' + c + '"/>'; };
    var smoke = function (x, y, d) { return '<circle class="hb-smoke" style="animation-delay:' + d + 's" cx="' + x + '" cy="' + y + '" r="3" fill="#8a8f96"/>'; };
    var kern = function (x, y) { return '<ellipse cx="' + x + '" cy="' + (y == null ? 12 : y) + '" rx="4.5" ry="2.4" transform="rotate(-28 ' + x + ' ' + (y == null ? 12 : y) + ')" fill="#e8b84a" stroke="#a07418"/>' + (y == null ? '<ellipse cx="' + x + '" cy="22" rx="4.5" ry="2.4" transform="rotate(28 ' + x + ' 22)" fill="#e8b84a" stroke="#a07418"/>' : ''); };
    var cube = function (x, y, f, st, cls, d) { return '<rect' + (cls ? ' class="' + cls + '"' : '') + (d ? ' style="animation-delay:' + d + 's"' : '') + ' x="' + x + '" y="' + y + '" width="8" height="8" rx="1.5" fill="' + f + '" stroke="' + st + '"/>'; };
    var foot = function (x, y, f, st) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="5.5" ry="3" fill="' + f + '" stroke="' + st + '"/><ellipse cx="' + (x - 7) + '" cy="' + y + '" rx="2.4" ry="2.2" fill="' + f + '" stroke="' + st + '"/>' + [0, 1, 2].map(function (t) { return '<circle cx="' + (x + 7) + '" cy="' + (y - 2.4 + t * 2.4) + '" r="1" fill="' + f + '" stroke="' + st + '"/>'; }).join(''); };
    var flames = function (X, core, hb, step) { var s = ''; for (var x = 0, i = 0; x < X - 10; x += 13, i++) {
        var h = hb + (i % 3) * step;
        s += '<g class="hb-fl" style="animation-delay:' + (i % 4) * .1 + 's"><path d="M' + x + ' 24 Q' + (x + 2) + ' ' + (24 - h * .6) + ' ' + (x + 7) + ' ' + (24 - h) + ' Q' + (x + 12) + ' ' + (24 - h * .5) + ' ' + (x + 14) + ' 24 Z" fill="#ff6a2b"/><path d="M' + (x + 4) + ' 24 Q' + (x + 5) + ' ' + (24 - h * .42) + ' ' + (x + 7) + ' ' + (24 - h * .65) + ' Q' + (x + 10) + ' ' + (24 - h * .32) + ' ' + (x + 10) + ' 24 Z" fill="' + core + '"/></g>';
    } return s; };
    var plates = function (W, X, bend, col, edge, opt) {
        opt = opt || {};
        var c = W / 2;
        var o = '<path d="M0 ' + (15 - bend * .4) + ' Q' + c + ' ' + (15 + bend * 1.6) + ' ' + W + ' ' + (15 - bend * .4) + '" fill="none" stroke="' + (opt.bar || '#8a939d') + '" stroke-width="3"/>', x = 4;
        for (var i = 0; x + 8 < X; x += 11, i++) {
            var h = [24, 24, 20, 16][i % 4], y = 15 - bend * .4 + bend * 2 * .8 * (1 - Math.pow((x + 4 - c) / c, 2)) + 2, gd = opt.gold && (opt.gold >= 2 || x < 36 || x > W - 44), gr = opt.grey && x > W * .82;
            o += '<rect x="' + x + '" y="' + (y - h / 2) + '" width="8" height="' + h + '" rx="2" fill="' + (gr ? '#5b6168' : gd ? '#ffd76a' : col) + '" stroke="' + (gr ? '#3a3f45' : gd ? '#a8791a' : edge) + '"' + (bend > 8 ? ' transform="rotate(' + ((x - c) / c * -bend * .7).toFixed(1) + ' ' + (x + 4) + ' ' + y.toFixed(1) + ')"' : '') + '/>';
        }
        return o + (X < W - 6 ? '<rect x="' + (x + 1) + '" y="11" width="5" height="12" rx="1.5" fill="#d6dce2"/>' : '');
    };
    var zap = function (x, d) { return '<path class="hb-bl2" style="animation-delay:' + d + 's" d="M' + x + ' 1 l-3 5 h3 l-3 6" fill="none" stroke="#ffe14a" stroke-width="1.5" stroke-linejoin="round"/>'; };
    var crack = function (x, c) { return '<path d="M' + x + ' 6 l3 6 l-4 5 l4 6 l-2 5" fill="none" stroke="' + (c || '#fff') + '" stroke-width="1.4"/>'; };
    var fireAt = function (x0, x1, base, h) { var s = ''; for (var x = x0, i = 0; x < x1 - 8; x += 11, i++) {
        var hh = h + (i % 3) * 3;
        s += '<g class="hb-fl" style="animation-delay:' + (i % 4) * .1 + 's"><path d="M' + x + ' ' + base + ' Q' + (x + 2) + ' ' + (base - hh * .6) + ' ' + (x + 6) + ' ' + (base - hh) + ' Q' + (x + 10) + ' ' + (base - hh * .5) + ' ' + (x + 12) + ' ' + base + ' Z" fill="#ff6a2b" opacity=".92"/><path d="M' + (x + 3.5) + ' ' + base + ' Q' + (x + 4.5) + ' ' + (base - hh * .42) + ' ' + (x + 6) + ' ' + (base - hh * .65) + ' Q' + (x + 8.5) + ' ' + (base - hh * .32) + ' ' + (x + 8.5) + ' ' + base + ' Z" fill="#ffcf5a"/></g>';
    } return s; };
    var smokes = function (x0, x1, n) { var s = ''; for (var k = 0; k < n; k++)
        s += smoke(x0 + (x1 - x0) * (k + .5) / n, 6, (k * .45) % 2); return s; };
    var cells = function (W, f) { var n = Math.max(1, Math.round((W - 9) / 24)), q = (W - 9) / n; var o = ''; for (var k = 0; k < n; k++)
        o += f(+(2 + k * q).toFixed(1), +(q - 3).toFixed(1), k); return o; };
    var cal45 = function (W, b) {
        var o = '<g class="hb-shk2"><rect x="-2" y="5" width="' + (W - 4) + '" height="24" rx="5" fill="none" stroke="#ff2a2a" stroke-width="' + (b === 5 ? 2.5 : 1.5) + '"/>';
        o += cells(W, function (x, c, i) { var burnt = b === 5 && i % 3 !== 1; return '<rect class="' + (burnt ? '' : 'hb-bl2') + '" style="animation-delay:' + (i % 2) * .2 + 's" x="' + x + '" y="8" width="' + c + '" height="18" rx="3" fill="' + (burnt ? '#3a0d0d' : '#ff3b3b') + '"/>'; });
        o += crack(W * .3) + crack(W * .62) + (b === 5 ? crack(W * .15, '#ffcf5a') + crack(W * .8, '#ffcf5a') : '') + '</g><rect x="' + (W - 5) + '" y="12" width="5" height="10" rx="1.5" fill="#ff3b3b"/>';
        return o + (b === 4 ? fireAt(W - 30, W + 4, 14, 8) + smokes(W * .5, W, 4) + sps(W, 3, 4, '#ffd27a') : fireAt(0, W, 26, 16) + smokes(0, W, 8) + sps(W, 8, 2, '#ffe14a'));
    };
    var prot45 = function (W, b) {
        var P = function (w, x, bd) { return plates(w, x, bd, '#ff3b3b', '#5c0000', { bar: '#e0e4e8' }); };
        if (b === 4) {
            var o_1 = '<g class="hb-shk2"><g class="hb-bl">' + P(W, W * .8, 19) + '</g></g>' + crack(W / 2 - 2);
            for (var k = 0; k < 4; k++)
                o_1 += '<rect class="hb-fall2" style="animation-delay:' + k * .3 + 's" x="' + (k % 2 ? W - 14 - k * 3 : 6 + k * 3) + '" y="4" width="8" height="18" rx="2" fill="#ff3b3b" stroke="#5c0000"/>';
            [.2, .4, .6, .8].forEach(function (q, k) { return o_1 += drip(W * q, 33, '#7fc8ff', k * .25, 1.8, 'hb-drip2'); });
            return o_1;
        }
        var h = W / 2 - 8, a = (Math.atan(9 / Math.max(h, 1)) * 180 / Math.PI).toFixed(1);
        var o = '<g class="hb-shk2"><g transform="rotate(' + a + ' 0 15)">' + P(h, h, 4) + '</g><g transform="translate(' + (W / 2 + 8) + ',0) rotate(-' + a + ' ' + h + ' 15)">' + P(h, h, 4) + '</g></g>';
        o += '<path class="hb-bl2" d="M' + (W / 2 - 8) + ' 22 l3 -3 l2 4 l3 -4 l3 3" fill="none" stroke="#ffe14a" stroke-width="1.6"/>';
        for (var k = 0; k < 6; k++) {
            var x = W * .08 + k * W * .15;
            o += '<rect x="' + x + '" y="27" width="18" height="6" rx="2" fill="' + (k % 2 ? '#ff3b3b' : '#c22') + '" stroke="#5c0000" transform="rotate(' + (k % 2 ? 6 : -5) + ' ' + (x + 9) + ' 30)"/>';
        }
        return o + sps(W, 4, 3, '#ffe14a');
    };
    var caf45 = function (W, b) {
        var n1 = b === 5 ? 10 : 6, n2 = b === 5 ? 8 : 4, n3 = b === 5 ? 5 : 3;
        var o = '<g class="hb-shk2">' + T(W) + '<rect x="0" y="10" width="' + (W - 2) + '" height="14" rx="7" fill="#5a2414"/><rect x="4" y="10" width="' + (W - 10) + '" height="3.5" rx="1.7" fill="#ff8a4a"/>';
        for (var x = 20, k = 0; x < W - 10; x += 20, k++)
            o += '<circle class="hb-bub2" style="animation-delay:' + (k * .2) % 1.5 + 's" cx="' + x + '" cy="9" r="' + (3 + k % 2) + '" fill="#e07a4a"/>';
        if (b === 5)
            o += crack(W * .25, '#ffcf5a') + crack(W * .55, '#ffcf5a') + crack(W * .8, '#ffcf5a');
        o += '</g>';
        for (var k = 0; k < n1; k++)
            o += '<path class="hb-up" style="animation-delay:' + (k * .3) % 2 + 's" d="M' + (W * (k + .5) / n1) + ' 8 q-3 -4 0 -8" fill="none" stroke="#f0e2d0" stroke-width="2" stroke-linecap="round"/>';
        for (var k = 0; k < n2; k++)
            o += drip(W * (k + .5) / n2, 27, '#4a2c1a', k * .2, 2, 'hb-drip2');
        for (var k = 0; k < n3; k++)
            o += zap(W * (k + .7) / n3, k * .23);
        return o + (b === 5 ? smokes(0, W, 6) : '');
    };
    return {
        calories: function (W, X, s) {
            var b = s.b;
            var o = '';
            if (!b) {
                o = '<rect x="-2" y="5" width="' + (W - 4) + '" height="24" rx="5" fill="none" stroke="' + (X >= W - 14 ? '#9be15d' : '#4a525c') + '" stroke-width="1.5"/><rect x="' + (W - 5) + '" y="12" width="5" height="10" rx="1.5" fill="#4a525c"/>';
                var last_1 = -99;
                o += cells(W, function (x, c) { var on = x + c <= X + 10; if (on)
                    last_1 = x + c / 2 - 10.5; return '<rect x="' + x + '" y="8" width="' + c + '" height="18" rx="3" fill="' + (on ? '#9be15d' : '#20262d') + '"/>'; });
                if (last_1 > -20)
                    o += '<path class="hb-bl" d="M' + (last_1 + 12).toFixed(1) + ' 10 l-6 8 h4 l-2 6 l6 -8 h-4 z" fill="#1b3a0c"/>';
                if (X >= W - 14)
                    o += sp(W + 3, 16, '#d8ffb0', 0);
                return o;
            }
            if (b >= 4)
                return cal45(W, b);
            var col = b === 1 ? '#ffb547' : '#ff5c5c';
            o += '<g class="' + (b === 3 ? 'hb-shk2 ' : '') + (b >= 2 ? 'hb-bulge' : '') + '"><rect x="-2" y="5" width="' + (W - 4) + '" height="24" rx="5" fill="none" stroke="' + col + '" stroke-width="1.5"/>';
            o += cells(W, function (x, c, k) { return '<rect class="' + (b === 3 ? 'hb-bl2' : b === 2 ? 'hb-bl' : '') + '" style="animation-delay:' + (k % 2) * .5 + 's" x="' + x + '" y="8" width="' + c + '" height="18" rx="3" fill="' + col + '"/>'; });
            o += '</g><rect x="' + (W - 5) + '" y="12" width="5" height="10" rx="1.5" fill="' + col + '"/>';
            for (var k = 0; k < [0, 1, 3, 5][b]; k++)
                o += sp(W + 3 + (k % 2) * 4, 6 + k * 5, '#ffd27a', k * .25);
            if (b === 3)
                [0, 1].forEach(function (k) { return o += smoke(W - 2 + k * 3, 4, k * .9); });
            return o;
        },
        protein: function (W, X, s) {
            if (s.b >= 4)
                return prot45(W, s.b);
            if (s.b === 1)
                return plates(W, W, 4, '#ff9a52', '#8a3f10', { grey: 1 }) + '<rect x="' + (W - 4) + '" y="10" width="4" height="14" rx="1.5" fill="#ffb547"/>';
            if (s.b === 2) {
                var o_2 = '<g class="hb-shk">' + plates(W, W, 11, '#ff5c5c', '#7a1a1a', { bar: '#c9ced4' }) + '</g>';
                [.3, .5, .7].forEach(function (q, k) { return o_2 += drip(W * q, 33, '#7fc8ff', k * .5, 1.8); });
                return o_2;
            }
            if (s.b === 3) {
                var o_3 = '<g class="hb-shk2"><g class="hb-bl">' + plates(W, W, 15, '#ff3b3b', '#5c0000', { bar: '#e0e4e8' }) + '</g></g><path d="M' + (W / 2 - 4) + ' 22 l3 4 l-2 3 l4 4" fill="none" stroke="#fff" stroke-width="1.6"/>';
                [.2, .35, .5, .65, .8].forEach(function (q, k) { return o_3 += drip(W * q, 33, '#7fc8ff', k * .3, 1.8); });
                return o_3;
            }
            if (s.g === 1)
                return plates(W, W, 0, '#ff9a52', '#8a3f10') + '<rect x="-20" y="4" width="18" height="26" fill="#fff" opacity=".35"><animate attributeName="x" from="-20" to="' + W + '" dur="2.4s" repeatCount="indefinite"/></rect>';
            if (s.g === 2)
                return plates(W, W, 5, '#ff9a52', '#8a3f10', { gold: 1 }) + sps(W, 4, 1, '#ffe9a6');
            if (s.g === 3)
                return '<g class="hb-pulse">' + plates(W, W, 7, '#ff9a52', '#8a3f10', { gold: 2 }) + '</g>' + sps(W, 7, 1, '#fff3c4');
            if (s.plenty)
                return plates(W, W, 0, '#e9a273', '#8a5a3a') + '<rect x="-2" y="2" width="' + (W + 4) + '" height="30" rx="6" fill="none" stroke="#e9a273" stroke-opacity=".35"/>';
            return plates(W, X, 0, '#ff9a52', '#8a3f10');
        },
        carbs: function (W, X, s) {
            var su = X * s.share, cb = s.cb, so = s.so;
            var o = '<line' + (cb >= 3 ? ' class="hb-bl2"' : '') + ' x1="0" y1="17" x2="' + W + '" y2="17" stroke="' + ['#4b4128', '#ffb547', '#ff6f6f', '#ff3b3b', '#ff2a2a', '#ff2a2a'][cb] + '" stroke-width="2"/>';
            if (so >= 4) {
                var all = so === 5;
                o += '<ellipse class="hb-bulge" cx="' + (all ? W / 2 : su / 2) + '" cy="32" rx="' + (all ? W / 2 : su / 2 + 6) + '" ry="2.8" fill="#ff7fb8"/>';
                for (var x = 2; x < su - 6; x += 9) {
                    o += cube(x, 18, '#ff8fc4', '#ff2f8a', 'hb-shk2');
                    o += cube(x + 2, 9, '#ffb3d6', '#ff2f8a', 'hb-shk2');
                    o += cube(x + 4, 0, '#ffd0e6', '#ff4fa0');
                }
                var nf = all ? 16 : 8, x0 = all ? 0 : Math.max(0, su - 60), x1 = all ? W : su + 20;
                for (var k = 0; k < nf; k++)
                    o += cube(x0 + (x1 - x0) * (k + .5) / nf - 4, -4, '#fff', '#ff8fc4', 'hb-fall2', (k * .17) % 1.2);
                var nd = all ? 6 : 3;
                for (var k = 0; k < nd; k++)
                    o += drip(su * (k + 1) / (nd + 1), 31, '#ff7fb8', k * .3, 2, 'hb-drip2');
                o += sps(all ? W : su, all ? 8 : 5, -2, '#ff4fa0');
            }
            else if (so === 3) {
                for (var x = 2; x < su - 6; x += 9) {
                    o += cube(x, 18, '#ffb3d6', '#ff2f8a', 'hb-shk2');
                    o += cube(x + 2, 9, '#ffd0e6', '#ff4fa0');
                    if (x % 18 < 9)
                        o += cube(x + 4, 0, '#fff', '#ff8fc4');
                }
                for (var k = 0; k < 5; k++)
                    o += cube(Math.max(2, su - 40 + k * 8), -4, '#fff', '#ff8fc4', 'hb-fall', k * .25);
                o += sps(su, 5, -2, '#ff8fc4');
            }
            else if (so === 2) {
                for (var x = 2; x < su - 6; x += 9) {
                    o += cube(x, 18, '#ffd0e6', '#ff4fa0', 'hb-shk');
                    if (x % 18 < 9)
                        o += cube(x + 3, 9, '#fff', '#ff8fc4');
                }
                [0, 1, 2].forEach(function (k) { return o += cube(Math.max(2, su - 30 + k * 10), 2, '#fff', '#ff8fc4', 'hb-fall', k * .5); });
                o += sps(su, 3, 5, '#ff8fc4');
            }
            else if (so === 1) {
                for (var x = 3; x < su - 6; x += 10)
                    o += cube(x, x % 20 ? 11 : 13, '#ffe3ef', '#ff8fc4');
                o += sps(su, 2, 6, '#ffb3d6');
            }
            else
                for (var x = 3; x < su - 6; x += 10)
                    o += cube(x, x % 20 ? 11 : 13, '#fff', '#f3c6da', 'hb-bl', (x % 3) * .3);
            for (var x = su + 4; x < X - 2; x += 8)
                o += kern(x);
            var n = [0, 1, 4, 7, 10, 14][cb];
            for (var k = 0; k < n; k++)
                o += '<ellipse class="' + (cb >= 3 ? 'hb-fall2' : 'hb-fall') + '" style="animation-delay:' + (k * (cb === 1 ? 1 : .3)) + 's" cx="' + (W - 6 + (k % 3) * 2) + '" cy="' + (12 + (k % 4) * 3) + '" rx="3.5" ry="2" fill="#e8b84a"/>';
            var pile = [0, 0, 0, 5, Math.round(W * .4 / 6), Math.round(W / 6)][cb];
            for (var k = 0; k < pile; k++)
                o += kern(W - 6 - k * 6, 31);
            if (cb >= 4)
                for (var k = 0; k < pile / 2; k++)
                    o += kern(W - 9 - k * 6, 27);
            if (cb === 5) {
                for (var k = 0; k < pile / 4; k++)
                    o += kern(W - 12 - k * 6, 23);
                for (var k = 0; k < 8; k++)
                    o += '<ellipse class="hb-fall2" style="animation-delay:' + (k * .2) + 's" cx="' + (W * (k + .5) / 8) + '" cy="2" rx="3.5" ry="2" fill="#e8b84a"/>';
            }
            if (!cb && X > 20 && X < W - 14)
                for (var k = 0; k < 3; k++)
                    o += '<line x1="' + X + '" y1="17" x2="' + (X + 14) + '" y2="' + (9 + k * 8) + '" stroke="#c99a3a"/>';
            return o;
        },
        fat: function (W, X, s) {
            var b = X * s.share, so = s.so, fo = s.fo;
            var o = T(W);
            if (b > 2 && so >= 4) {
                o += '<path d="M0 12 Q' + (b * .25) + ' 9 ' + (b * .5) + ' 12 T' + b + ' 12 Q' + (b + 6) + ' 20 ' + b + ' 28 H0 Z" fill="#f7e27c"/><ellipse class="hb-bulge" cx="' + (b * .6) + '" cy="32" rx="' + (b * .6) + '" ry="3" fill="#e9cf5a"/>';
                for (var k = 0; k < 6; k++)
                    o += '<circle class="hb-bub2" style="animation-delay:' + (k * .25) + 's" cx="' + (b * (k + .5) / 6) + '" cy="14" r="1.8" fill="#fff6c0"/>';
                for (var k = 0; k < 4; k++)
                    o += drip(b * (k + .5) / 4, 31, '#f7e27c', k * .3, 2, 'hb-drip2');
                if (so === 5)
                    o += fireAt(0, b, 14, 10) + smokes(0, b, 3);
            }
            else if (b > 2) {
                var top = so >= 2 ? 7 : 6, shk = so === 3 ? ' class="hb-shk2"' : so === 2 ? ' class="hb-shk"' : '';
                o += '<g' + shk + '><path d="M0 6 H' + b + (so ? ' Q' + (b + 2) + ' 17 ' + b + ' 28' : ' V28') + ' H0 Z" fill="#f7e27c"/>' + (b > 26 ? '<rect x="0" y="6" width="22" height="22" rx="2" fill="#efece2"/><line x1="7" y1="6" x2="7" y2="28" stroke="#c9c4b4"/><line x1="15" y1="6" x2="15" y2="28" stroke="#c9c4b4"/>' : '') + (so === 1 ? '<rect x="-14" y="7" width="14" height="20" fill="#fff" opacity=".4"><animate attributeName="x" from="-14" to="' + b + '" dur="2.4s" repeatCount="indefinite"/></rect>' : '') + '</g>';
                var gap = [0, 0, 45, 30][so];
                if (so === 1)
                    o += drip(b - 6, 31, '#f7e27c', 0);
                if (gap)
                    for (var x = 30, k = 0; x < b - 6; x += gap, k++)
                        o += '<path d="M' + (x - 4) + ' 28 q4 ' + (5 + k % 3 * 2) + ' 8 0" fill="#f7e27c"/>' + drip(x, 31, '#f7e27c', k * .35, 2, so === 3 ? 'hb-drip2' : 'hb-drip');
                if (so === 3)
                    o += '<ellipse class="hb-bulge" cx="' + (b * .5) + '" cy="32" rx="' + (b * .45) + '" ry="2.6" fill="#e9cf5a"/>';
            }
            var oe = fo ? W - 2 : X;
            if (oe > b + 8) {
                var tk = fo >= 2 ? 16 : 14, y = fo >= 2 ? 9 : 10;
                o += '<rect x="' + (b + 3) + '" y="' + y + '" width="' + (oe - b - 3) + '" height="' + tk + '" rx="7" fill="#b9a82a"/><rect x="' + (b + 8) + '" y="' + (y + 2) + '" width="' + Math.max(0, oe - b - 20) + '" height="2.5" rx="1.2" fill="#e9df8c"/>';
                [.35, .55, .75].forEach(function (q, i) { return o += '<circle class="hb-bub" style="animation-delay:' + i * .8 + 's" cx="' + (b + (oe - b) * q) + '" cy="19" r="2" fill="#efe7a8"/>'; });
            }
            if (fo === 1)
                o += drip(W - 6, 26, '#b9a82a', 0);
            if (fo >= 2) {
                var pw = [0, 0, .18, .38, .5, .5][fo];
                o += '<path d="M' + (W - 2) + ' 17 q6 2 4 10 q-2 6 -6 2" fill="#b9a82a"/><ellipse class="hb-bulge" cx="' + (W * (1 - pw)) + '" cy="32" rx="' + (W * pw) + '" ry="' + (fo >= 3 ? 3.8 : 3) + '" fill="#9a8c22"/><rect x="' + (W * (1 - pw * 1.4)) + '" y="30.6" width="' + (W * pw * .6) + '" height="1.2" rx=".6" fill="#efe7a8"/>';
                var nd = [0, 0, 3, 5, 8, 10][fo];
                for (var k = 0; k < nd; k++)
                    o += drip(W - 8 - k * Math.min(24, (W - b) / nd), 26, '#b9a82a', k * .35, 2, fo >= 3 ? 'hb-drip2' : 'hb-drip');
            }
            if (fo === 5)
                o += fireAt(b + 4, W, 24, 12) + smokes(b, W, 5);
            return o;
        },
        sodium: function (W, X, s) {
            var b = Math.min(3, s.b), e = b ? W - 2 : X, C = [["#6f86a3", "#dbe7f4", "#f4f8fc"], ["#8d7f92", "#efdfe6", "#fbf4f6"], ["#a4626c", "#f2c9cd", "#fdeef0"], ["#a83a44", "#ffb3b3", "#ffe6e6"]][b];
            var o = T(W);
            if (e > 4)
                o += '<rect x="0" y="10" width="' + e + '" height="14" rx="7" fill="' + C[0] + '"/><rect x="4" y="10" width="' + Math.max(0, e - 8) + '" height="3.5" rx="1.7" fill="' + C[1] + '" opacity=".75"/>';
            for (var x = 9, k = 0; x < e - 9; x += 13, k++) {
                var z = 4 + k * 7 % 3, y = 13.5 + k * 5 % 5;
                o += '<rect x="' + x + '" y="' + y + '" width="' + z + '" height="' + z + '" rx=".8" transform="rotate(' + (k * 31 % 60 - 30) + ' ' + (x + z / 2) + ' ' + (y + z / 2) + ')" fill="' + C[2] + '" opacity="' + (.95 - k % 3 * .2) + '"/>';
            }
            for (var k = 0; k < [0, 3, 5, 7][b]; k++)
                o += '<rect class="hb-fall2" style="animation-delay:' + (k * .23).toFixed(2) + 's" x="' + (W - 34 + k * 5) + '" y="4" width="3.6" height="3.6" fill="' + C[2] + '"/>';
            return o;
        },
        caffeine: function (W, X, s) {
            var b = s.b;
            if (b >= 4)
                return caf45(W, b);
            if (!b) {
                var o_4 = T(W);
                if (X > 4)
                    o_4 += '<rect x="0" y="10" width="' + X + '" height="14" rx="7" fill="#4a2c1a"/><rect x="4" y="10" width="' + Math.max(0, X - 8) + '" height="3.5" rx="1.7" fill="#c8915a"/>';
                if (X > 14)
                    for (var k = 0; k < 3; k++)
                        o_4 += '<path class="hb-up" style="animation-delay:' + k * .8 + 's" d="M' + (X - 14 + k * 6) + ' 8 q-3 -4 0 -8 q3 -4 0 -8" fill="none" stroke="#d9cbb8" stroke-width="1.6" stroke-linecap="round"/>';
                return o_4;
            }
            var o = '<g class="' + ['', '', 'hb-shk', 'hb-shk2'][b] + '">' + T(W) + '<rect x="0" y="10" width="' + (W - 2) + '" height="14" rx="7" fill="' + (b === 3 ? '#5a2414' : '#4a2c1a') + '"/><rect x="4" y="10" width="' + (W - 10) + '" height="3.5" rx="1.7" fill="' + (b === 3 ? '#e07a4a' : '#c8915a') + '"/>';
            var gap = [0, 90, 48, 26][b];
            for (var x = 30, k = 0; x < W - 10; x += gap, k++)
                o += '<circle class="' + (b === 3 ? 'hb-bub2' : 'hb-bub') + '" style="animation-delay:' + (k * .3) % 2 + 's" cx="' + x + '" cy="9" r="' + (2 + k % 2 + (b === 3 ? 1 : 0)) + '" fill="' + (b === 3 ? '#e07a4a' : '#c8915a') + '"/>';
            o += '</g>';
            for (var k = 0; k < [0, 0, 3, 5][b]; k++)
                o += drip(W - 4 + (k % 3) * 2, 26, '#4a2c1a', k * .35, 2, b === 3 ? 'hb-drip2' : 'hb-drip');
            for (var k = 0; k < [0, 4, 4, 6][b]; k++)
                o += '<path class="hb-up" style="animation-delay:' + k * .45 + 's" d="M' + (W - 70 + k * 12) + ' 8 q-3 -4 0 -8 q3 -4 0 -8" fill="none" stroke="' + (b === 3 ? '#f0e2d0' : '#d9cbb8') + '" stroke-width="' + (b === 3 ? 2 : 1.6) + '" stroke-linecap="round"/>';
            return o;
        },
        steps: function (W, X, s) {
            var o = '', last = '';
            var g = s.g, fx = g ? Math.min(W - 14, W / [1, 1, 1.5, 2][g]) : 0;
            if (g) {
                o += '<line x1="' + fx + '" y1="2" x2="' + fx + '" y2="32" stroke="#cfd6dd" stroke-width="1.5"/><g class="hb-wave">';
                for (var r = 0; r < 3; r++)
                    for (var c = 0; c < 3; c++)
                        o += '<rect x="' + (fx + 1 + c * 4) + '" y="' + (2 + r * 4) + '" width="4" height="4" fill="' + ((r + c) % 2 ? '#fff' : '#222') + '"/>';
                o += '</g>';
            }
            for (var x = 6, i = 0; x < W - 6; x += 17, i++) {
                var y = i % 2 ? 21 : 12;
                if (g) {
                    o += foot(x, y, x > fx + 6 ? '#ffd76a' : '#46d3b5', 'none');
                    continue;
                }
                var on = x < X, p = foot(x, y, on ? '#46d3b5' : 'none', on ? 'none' : '#2c4a45');
                if (on)
                    last = p;
                o += p;
            }
            if (g >= 2) {
                var cs = ['#ff9a52', '#46d3b5', '#ffd76a', '#b48cff', '#ff5f7a'];
                for (var k = 0; k < (g === 3 ? 10 : 5); k++)
                    o += '<rect class="hb-conf" style="--dx:' + ((k % 5) * 6 - 12) + 'px;animation-delay:' + (k * .27) % 1.8 + 's" x="' + (fx + 10 + k * ((W - fx - 14) / (g === 3 ? 10 : 5))) + '" y="0" width="3" height="5" fill="' + cs[k % 5] + '"/>';
            }
            if (g === 3)
                o += sps(W, 6, 2, '#ffe9a6');
            return o + (last ? '<g class="hb-bl">' + last + '</g>' : '');
        },
        active: function (W, X, s) {
            var g = s.g;
            if (g) {
                var step = [47, 47, 36, 28][g], col = g === 1 ? '#ff5f7a' : '#ffd76a';
                var d_1 = 'M0 17', x_1 = 0;
                while (x_1 < W - 20) {
                    d_1 += ' L' + (x_1 + step - 33) + ' 17 l3 -3 l3 3 l3 0 l2 4 l3 -15 l3 18 l2 -7 l4 0 l3 -3 l3 3';
                    x_1 += step;
                }
                return '<path d="' + d_1 + '" fill="none" stroke="' + col + '" stroke-width="' + (g === 3 ? 2.4 : 2) + '" stroke-linejoin="round"/><path class="' + (g === 1 ? 'hb-beat' : 'hb-fast') + '" d="M' + (W - 8) + ' 12 c-3 -4 -9 -1 -6 4 l6 6 l6 -6 c3 -5 -3 -8 -6 -4z" fill="#ff5f7a"/>' + (g === 3 ? sps(W, 5, 1, '#ffe9a6') : '');
            }
            var d = 'M0 17', x = 0;
            while (x < X) {
                d += ' L' + (x + 14) + ' 17 l3 -3 l3 3 l4 0 l2 4 l3 -15 l3 18 l2 -7 l6 0 l3 -3 l4 3';
                x += 47;
            }
            var id = 'hbck' + (++hxClip);
            return '<rect x="0" y="11" width="' + W + '" height="12" rx="6" fill="#241a1e"/><clipPath id="' + id + '"><rect x="0" y="0" width="' + X + '" height="34"/></clipPath><path d="' + d + '" clip-path="url(#' + id + ')" fill="none" stroke="#ff5f7a" stroke-width="2" stroke-linejoin="round"/>' + (X > 3 ? '<circle class="hb-bl" cx="' + X + '" cy="17" r="3" fill="#ffd0d8"/>' : '');
        },
        kcal: function (W, X, s) {
            var g = s.g;
            if (g) {
                var E = W - 8;
                var o_5 = T(W) + '<rect x="0" y="22" width="' + E + '" height="5" rx="2.5" fill="#6e1d0a"/>' + flames(E, ['', '#ffcf5a', '#7fc8ff', '#e6f6ff'][g], [0, 12, 16, 20][g], [0, 4, 5, 6][g]);
                var n = [0, 3, 6, 10][g];
                for (var k = 0; k < n; k++)
                    o_5 += '<circle class="hb-up" style="animation-delay:' + (k * .31) % 2.4 + 's" cx="' + (W * (k + 1) / (n + 1)) + '" cy="4" r="1.4" fill="' + (g === 1 ? '#ffd27a' : '#cfe9ff') + '"/>';
                if (g === 3)
                    o_5 += '<path class="hb-heat" d="M0 0 q' + W / 8 + ' -3 ' + W / 4 + ' 0 t' + W / 4 + ' 0 t' + W / 4 + ' 0 t' + W / 4 + ' 0" fill="none" stroke="#cfe9ff" stroke-opacity=".4"/>';
                return o_5;
            }
            var o = T(W);
            if (X > 4)
                o += '<rect x="0" y="22" width="' + X + '" height="5" rx="2.5" fill="#6e1d0a"/>' + flames(X, '#ffcf5a', 12, 4);
            if (X > 14)
                [0, 1, 2].forEach(function (k) { return o += '<circle class="hb-up" style="animation-delay:' + k * .7 + 's" cx="' + (X - 6 + k * 4) + '" cy="10" r="1.3" fill="#ffd27a"/>'; });
            return o;
        }
    };
})();
function hxBars(app) {
    app.querySelectorAll(".mrow[data-th]").forEach(function (r) {
        var k = r.dataset.th, fn = HXB[k], bar = r.querySelector(".mbar");
        if (!fn || !bar)
            return;
        var px = bar.clientWidth;
        if (!px)
            return;
        var i = bar.querySelector(":scope>i"), f = Math.max(0, Math.min(1, (parseFloat(i && i.style.width) || 0) / 100)), m = (r.className.match(/ov-([bg])(\d)/) || []);
        var sub = bar.querySelector(".fsug,.fsat"), share = sub ? Math.max(0, Math.min(1, (parseFloat(sub.style.width) || 0) / 100)) : 0, fc = bar.querySelector('.fcarb[class*=" b"]'), chip = r.querySelector(".ovc");
        var st = { b: m[1] === "b" ? +m[2] : 0, g: m[1] === "g" ? +m[2] : 0, share: share, so: Math.min(5, +(bar.dataset.so || 0)), cb: fc ? Math.min(5, +(fc.className.match(/ b(\d)/) || [0, 0])[1]) : 0, fo: Math.min(5, +(bar.dataset.fo || 0)),
            plenty: !m[1] && !!chip && /plenty/i.test(chip.textContent) };
        if (k === "carbs" || k === "fat") {
            st.b = 0;
            st.g = 0;
        }
        var W = Math.round(px * 34 / 26), X = Math.round(W * f), sig = [k, W, X, st.b, st.g, share.toFixed(3), st.so, st.cb, st.fo, st.plenty].join("|");
        if (bar.dataset.hb === sig)
            return;
        bar.dataset.hb = sig;
        bar.classList.add("hb");
        var sv = bar.querySelector(":scope>svg.hb-svg");
        if (!sv) {
            sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            sv.setAttribute("class", "hb-svg");
            sv.setAttribute("aria-hidden", "true");
            bar.appendChild(sv);
        }
        sv.setAttribute("viewBox", "0 0 " + W + " 34");
        sv.setAttribute("preserveAspectRatio", "none");
        sv.innerHTML = fn(W, X, st);
    });
}
var MK = {
    p: '<g class="hb-lift"><rect x="3" y="11" width="18" height="2.4" rx="1" fill="#c9ced4"/><rect x="4" y="6" width="3.5" height="12" rx="1" fill="#ff9a52"/><rect x="16.5" y="6" width="3.5" height="12" rx="1" fill="#ff9a52"/></g>',
    c: '<g class="hb-sway"><line x1="12" y1="22" x2="12" y2="6" stroke="#c99a3a" stroke-width="1.4"/>' + [8, 12, 16].map(function (y) { return '<ellipse cx="9.5" cy="' + y + '" rx="3" ry="1.6" transform="rotate(-35 9.5 ' + y + ')" fill="#e8b84a"/><ellipse cx="14.5" cy="' + y + '" rx="3" ry="1.6" transform="rotate(35 14.5 ' + y + ')" fill="#e8b84a"/>'; }).join('') + '</g>',
    f: '<g class="hb-wob"><path d="M12 3 Q19 12 19 15 A7 7 0 0 1 5 15 Q5 12 12 3Z" fill="#c9b52e"/><ellipse cx="9.5" cy="14" rx="1.6" ry="3" fill="#f3ea9a" opacity=".8"/></g>',
    sug: '<rect x="6" y="8" width="11" height="11" rx="2" fill="#fff" stroke="#ff8fc4"/><path class="hb-tw" d="M19 4 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1z" fill="#ff8fc4"/>',
    caf: '<rect x="5" y="11" width="11" height="9" rx="2" fill="#4a2c1a" stroke="#c8915a"/><path d="M16 13 q4 0 4 3 q0 3 -4 3" fill="none" stroke="#c8915a" stroke-width="1.4"/>' + [8, 12].map(function (x, i) { return '<path class="hb-up" style="animation-delay:' + i * .6 + 's" d="M' + x + ' 9 q-2 -2 0 -4 q2 -2 0 -4" fill="none" stroke="#d9cbb8" stroke-width="1.2"/>'; }).join(''),
    mix: '<g class="hb-spin"><path d="M12 12 L12 3 A9 9 0 0 1 19.8 16.5Z" fill="#ff9a52"/><path d="M12 12 L19.8 16.5 A9 9 0 0 1 4.2 16.5Z" fill="#e8b84a"/><path d="M12 12 L4.2 16.5 A9 9 0 0 1 12 3Z" fill="#f7e27c"/></g>',
    zero: '<path class="hb-bob" d="M12 4 Q18 12 18 15 A6 6 0 0 1 6 15 Q6 12 12 4Z" fill="#4fb8f0"/>'
};
var RIC = {
    sprout: '<path d="M8 15V8.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8 9.5C8 6.4 6 4.4 2.8 4.4c0 3.1 2 5.1 5.2 5.1z" fill="currentColor"/>',
    plant: '<path d="M8 15V6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8 10.5C8 7.5 6 5.5 2.6 5.5c0 3 2 5 5.4 5z" fill="currentColor"/><path d="M8 7.2c0-3 2-5.2 5.4-5.2 0 3-2 5.2-5.4 5.2z" fill="currentColor"/>',
    flower: '<path d="M8 15V9" stroke="#46d36a" stroke-width="1.5" stroke-linecap="round"/>' + [0, 72, 144, 216, 288].map(function (a) { return '<circle cx="' + (8 + 3.1 * Math.sin(a * Math.PI / 180)).toFixed(2) + '" cy="' + (6.4 - 3.1 * Math.cos(a * Math.PI / 180)).toFixed(2) + '" r="2.3" fill="currentColor"/>'; }).join("") + '<circle cx="8" cy="6.4" r="1.7" fill="#ffe066"/>',
    star: '<path d="M8 1.2l2 4.2 4.6.5-3.4 3.1.9 4.6L8 11.4l-4.1 2.2.9-4.6L1.4 5.9 6 5.4z" fill="currentColor"/>',
    crown: '<path d="M1.6 12.6h12.8l1-8.2-4.2 3.1L8 2.2 4.8 7.5.6 4.4z" fill="#ffd34d" stroke="#8a5a00" stroke-width=".8" stroke-linejoin="round"/><circle cx="8" cy="9.6" r="1.1" fill="#ff5a8a"/><circle cx="4.4" cy="10.2" r=".8" fill="#5ad1ff"/><circle cx="11.6" cy="10.2" r=".8" fill="#5ad1ff"/>',
    dot: '<circle cx="8" cy="8" r="3.2" fill="currentColor"/>',
    wilt: '<path d="M4.5 15c0-5 1.4-7.4 4.6-8" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M9.1 7c3.2.2 5 2.4 4.8 6.4-3.1-.3-4.9-2.4-4.8-6.4z" fill="currentColor" opacity=".85"/>',
    warn: '<path d="M8 1.4l7.2 12.8H.8z" fill="currentColor" stroke="#1a1a1a" stroke-width=".7" stroke-linejoin="round"/><path d="M8 5.8v4.2" stroke="#1a1a1a" stroke-width="1.7" stroke-linecap="round"/><circle cx="8" cy="12.2" r=".95" fill="#1a1a1a"/>',
    fire: '<path d="M8 15.2c-3.4 0-5.2-2.1-5.2-4.8 0-2.6 2.1-3.8 2.5-6.6 1.6 1 2.5 2.7 2.3 4.2 1-.9 1.6-2.1 1.6-3.5 2.5 1.7 4 3.9 4 6 0 2.7-1.8 4.7-5.2 4.7z" fill="#ff7a1a"/><path d="M8 15.2c-1.6 0-2.5-1-2.5-2.3 0-1.4 1.2-2 1.5-3.4.9.7 1.3 1.6 1.2 2.4.6-.4.9-1 .9-1.8 1.2.9 1.9 2 1.9 3 0 1.3-1 2.1-3 2.1z" fill="#ffe08a"/>',
    skull: '<path d="M8 1.2c-3.7 0-6.2 2.5-6.2 5.8 0 2 1 3.3 2.1 3.9v2.4h8.2v-2.4c1.1-.6 2.1-1.9 2.1-3.9 0-3.3-2.5-5.8-6.2-5.8z" fill="#f4f1ea"/><circle cx="5.5" cy="7.3" r="1.7" fill="#1a0606"/><circle cx="10.5" cy="7.3" r="1.7" fill="#1a0606"/><path d="M7.2 10.4h1.6L8 9z" fill="#1a0606"/><path d="M6 13.3v1.6M8 13.3v1.6M10 13.3v1.6" stroke="#f4f1ea" stroke-width="1.2"/>'
};
var FIREC = { 1: ["#b8401a", "#ff8a3c", "#ffd27a"], 2: ["#c94a1c", "#ff8a3c", "#ffe0a0"], 3: ["#d4501c", "#ff9a3c", "#fff0c4"], 4: ["#1a4fd0", "#4fa8ff", "#d8f0ff"], 5: ["#0a8a9a", "#19e3d0", "#dcfffb"],
    6: ["#c92a1c", "#ff6a2c", "#ffd24a"], 7: ["#8a1010", "#ff3c1e", "#ffb03a"], 8: ["#5a1aa8", "#c040ff", "#ff9ae6"], 9: ["#ff6a2c", "#ffc23a", "#fff3b0"], 10: ["#0a7a4a", "#3dffa8", "#b8ffda"],
    11: ["#ff8a1e", "#ffc23a", "#ffffff"], 12: ["#3a2aa0", "#7a6cff", "#cfc8ff"], 13: ["#c0306a", "#b06aff", "#fff"] };
var prand = function (i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function fireHTML(t) {
    var c = FIREC[t] || FIREC[1], n = Math.min(28, 6 + Math.round(t * 1.6)), hf = Math.min(1, .34 + t * .058);
    var o = '';
    var _loop_1 = function (i) {
        var x = (i + .5) * 200 / n + (prand(i + t) - .5) * 8, w = 200 / n * (1.7 + prand(i * 3) * .6), h = 100 * hf * (.55 + .45 * prand(i * 7 + t)), sk = (prand(i * 5) - .5) * w * .5;
        var tongue = function (s, col, op) { var ww = w * s, hh = h * s; return '<path d="M' + (x - ww / 2).toFixed(1) + ' 100 Q' + (x - ww / 2).toFixed(1) + ' ' + (100 - hh * .55).toFixed(1) + ' ' + (x + sk * s).toFixed(1) + ' ' + (100 - hh).toFixed(1) + ' Q' + (x + ww / 2).toFixed(1) + ' ' + (100 - hh * .55).toFixed(1) + ' ' + (x + ww / 2).toFixed(1) + ' 100Z" fill="' + col + '" opacity="' + op + '"/>'; };
        o += '<g class="hx-tng" style="animation-duration:' + (.6 + prand(i * 11) * .7).toFixed(2) + 's;animation-delay:-' + (prand(i * 13) * 1.2).toFixed(2) + 's">' + tongue(1, c[0], .7) + tongue(.68, c[1], .7) + tongue(.36, c[2], .55) + '</g>';
    };
    for (var i = 0; i < n; i++) {
        _loop_1(i);
    }
    var em = '';
    for (var i = 0; i < Math.min(18, 3 + t * 1.4); i++)
        em += '<i style="left:' + (prand(i * 17 + t) * 100).toFixed(1) + '%;animation-delay:-' + (prand(i * 19) * 2.4).toFixed(2) + 's;animation-duration:' + (1.6 + prand(i * 23) * 1.4).toFixed(2) + 's"></i>';
    return o;
}
;
function smoulderHTML(t) {
    var c = FIREC[t] || FIREC[1];
    var o = '';
    var _loop_2 = function (i) {
        var x = 18 + i * 41 + (prand(i * 31 + t) - .5) * 18, h = 48 + prand(i * 37 + t) * 34, w = 7 + prand(i * 41) * 7, y = 84;
        var d = function (k) { return 'M' + x.toFixed(1) + ' ' + y + ' C' + (x - w).toFixed(1) + ' ' + (y - h * .3 * k).toFixed(1) + ' ' + (x + w).toFixed(1) + ' ' + (y - h * .55 * k).toFixed(1) + ' ' + (x - w * .3).toFixed(1) + ' ' + (y - h * k).toFixed(1); }, ln_1 = function (k, sw, op) { return '<path d="' + d(k) + '" fill="none" stroke="#b4bcc6" stroke-width="' + sw + '" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="' + op + '"/>'; };
        o += '<g class="hx-smk" style="animation-duration:' + (3 + prand(i * 43) * 2).toFixed(2) + 's;animation-delay:-' + (prand(i * 47) * 4).toFixed(2) + 's">' + ln_1(1, 3, .2) + ln_1(.78, 5, .15) + ln_1(.5, 7, .13) + '</g>';
    };
    for (var i = 0; i < 5; i++) {
        _loop_2(i);
    }
    for (var i = 0; i < 4; i++) {
        var x = 24 + i * 50 + (prand(i * 59 + t) - .5) * 22, h = 13 + prand(i * 61) * 9;
        o += '<g class="hx-tng" style="animation-duration:' + (1.3 + prand(i * 11)).toFixed(2) + 's"><path d="M' + (x - 5).toFixed(1) + ' 92 Q' + (x - 5).toFixed(1) + ' ' + (92 - h * .5).toFixed(1) + ' ' + x.toFixed(1) + ' ' + (92 - h).toFixed(1) + ' Q' + (x + 5).toFixed(1) + ' ' + (92 - h * .5).toFixed(1) + ' ' + (x + 5).toFixed(1) + ' 92Z" fill="' + c[1] + '" opacity=".55"/></g>';
    }
    for (var i = 0; i < 13; i++) {
        var x = i * 16.6 + (prand(i * 67 + t) - .5) * 6, r = 9 + prand(i * 71) * 4, y = 99 - prand(i * 73) * 4;
        o += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="' + r.toFixed(1) + '" ry="' + (r * .72).toFixed(1) + '" fill="#1d1412"/><ellipse class="hx-coal" style="animation-delay:-' + (prand(i * 79) * 3).toFixed(2) + 's" cx="' + x.toFixed(1) + '" cy="' + (y + 1.5).toFixed(1) + '" rx="' + (r * .72).toFixed(1) + '" ry="' + (r * .42).toFixed(1) + '" fill="' + c[i % 3 ? 0 : 1] + '" opacity=".85"/>';
    }
    var em = '';
    for (var i = 0; i < 4; i++)
        em += '<i style="left:' + (12 + prand(i * 17 + t) * 76).toFixed(1) + '%;animation-delay:-' + (prand(i * 19) * 5).toFixed(2) + 's;animation-duration:' + (4 + prand(i * 23) * 2).toFixed(2) + 's"></i>';
    return o;
}
var CK = { cr: function (on) { return '<g transform="translate(0 1) scale(1.5)"><path d="M7.5 2.6C6.3 1.5 4.5 2 4.1 3.5 2.6 3.7 1.7 5.2 2.2 6.6 1 7.5 1 9.3 2.2 10.2c-.2 1.6 1.1 2.9 2.6 2.7.5 1.1 2 1.4 2.7.5zM8.5 2.6C9.7 1.5 11.5 2 11.9 3.5c1.5.2 2.4 1.7 1.9 3.1 1.2.9 1.2 2.7 0 3.6.2 1.6-1.1 2.9-2.6 2.7-.5 1.1-2 1.4-2.7.5z" fill="' + (on ? '#ff9ec4' : 'none') + '" stroke="' + (on ? '#8a2a58' : '#6b7480') + '" stroke-width="1"/>' + (on ? '<path d="M4.1 5.4q1.5-.3 2 1M3.6 9.3q1.6.4 2.3-.8M11.9 5.4q-1.5-.3-2 1M12.4 9.3q-1.6.4-2.3-.8" fill="none" stroke="#8a2a58" stroke-width=".8" stroke-linecap="round"/>' : '') + '</g>'; },
    cr5: function (on) { var a = on ? '#46d3b5' : 'none', s = on ? '#0f5a4a' : '#6b7480'; return '<rect x="7.5" y="10.6" width="9" height="2.8" fill="' + (on ? '#dfe6ec' : 'none') + '" stroke="' + s + '" stroke-width="1"/><rect x="4" y="5.5" width="4" height="13" rx="1.4" fill="' + a + '" stroke="' + s + '" stroke-width="1.2"/><rect x="16" y="5.5" width="4" height="13" rx="1.4" fill="' + a + '" stroke="' + s + '" stroke-width="1.2"/><rect x="1.2" y="8.2" width="2.8" height="7.6" rx="1.1" fill="' + a + '" stroke="' + s + '" stroke-width="1.2"/><rect x="20" y="8.2" width="2.8" height="7.6" rx="1.1" fill="' + a + '" stroke="' + s + '" stroke-width="1.2"/>'; },
    mv: function (on) { return CK.vit(on); },
    vd: function (on) { var s = on ? '#a8640a' : '#6b7480'; return '<g stroke="' + (on ? '#ffd23a' : s) + '" stroke-width="1.7" stroke-linecap="round">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { var c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); return '<line x1="' + (12 + 8 * c).toFixed(1) + '" y1="' + (12 + 8 * n).toFixed(1) + '" x2="' + (12 + 10.3 * c).toFixed(1) + '" y2="' + (12 + 10.3 * n).toFixed(1) + '"/>'; }).join('') + '</g><rect x="6.2" y="6.2" width="11.6" height="11.6" rx="4.6" fill="' + (on ? '#ffae2b' : 'none') + '" stroke="' + s + '" stroke-width="1.3"/>' + (on ? '<path d="M8.6 10.200q.4-1.7 2.4-1.8" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"/><circle cx="14.6" cy="14.4" r=".8" fill="#fff" opacity=".6"/><circle cx="11.2" cy="15.4" r=".7" fill="#fff" opacity=".6"/>' : ''); },
    fb: function (on) { var s = on ? '#8a1f45' : '#6b7480'; return '<path d="M12 21.500c-4.4-1.6-7.6-5.2-7.6-9.2 0-3 2.2-4.7 4.7-4.7 1.2 0 2.2.4 2.9 1 .7-.6 1.7-1 2.9-1 2.5 0 4.7 1.7 4.7 4.7 0 4-3.2 7.6-7.6 9.200z" fill="' + (on ? '#ff5f8f' : 'none') + '" stroke="' + s + '" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 8.400c-.3-2.2-1.7-3.6-4-4 .1 2.1 1.5 3.7 4 4zM12 8.400c.2-2.6 1.7-4.7 4.3-5.6.3 2.9-1.3 5-4.3 5.600z" fill="' + (on ? '#7ed36a' : 'none') + '" stroke="' + (on ? '#2f6b22' : s) + '" stroke-width="1.1" stroke-linejoin="round"/>' + (on ? '<g fill="#ffd9e5">' + [[8, 12], [12, 12.4], [16, 12], [10, 15.4], [14, 15.4], [12, 18.2]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".9"/>'; }).join('') + '</g>' : ''); },
    vit: function (on) { return '<g transform="rotate(-35 12 12)"><rect x="3" y="8.5" width="18" height="7" rx="3.5" fill="' + (on ? '#ffb547' : 'none') + '" stroke="' + (on ? '#a86a10' : '#6b7480') + '" stroke-width="1.4"/><rect x="12" y="8.5" width="9" height="7" rx="3.5" fill="' + (on ? '#fff0d0' : 'none') + '" stroke="' + (on ? '#a86a10' : '#6b7480') + '" stroke-width="1.4"/></g>'; },
};
var PLANT = (function () {
    var GP = {
        week: { noun: "week", proj: "potted plant", wide: 0, names: ["A seed, waiting", "Sprouting", "First leaves", "Growing", "Leafy", "Budding", "First flower", "In bloom", "Two flowers", "Full bloom", "Climbing", "Bushy", "Flowering bush", "Overflowing the pot", "Trailing vines", "A butterfly visits", "Big blooms", "Bees arrive", "Prize-winning plant", "Glowing blooms", "Golden plant"] },
        month: { noun: "month", proj: "tree", wide: 0, names: ["An acorn in the ground", "A shoot", "Seedling", "Sapling", "Staked sapling", "Young tree", "Leafing out", "Growing tall", "Spreading branches", "Shady tree", "Tree in blossom", "Full blossom", "First fruit", "Fruit tree", "Birds nesting", "A swing", "A treehouse", "Grand old tree", "Mighty oak", "Ancient tree", "Golden tree"] },
        season: { noun: "season", proj: "garden", wide: 1, names: ["A bare plot", "Turned soil", "Seeds in rows", "Sprouts", "Seedlings", "Vegetable rows", "A picket fence", "A flower bed", "Watering can", "A young fruit tree", "A stone path", "A second tree", "Pumpkins", "A garden bench", "A pond", "Ducks on the pond", "A greenhouse", "An orchard", "Butterflies and bees", "Sunflowers", "Golden garden"] },
        year: { noun: "year", proj: "forest", wide: 1, names: ["An open meadow", "One seedling", "A few seedlings", "Saplings", "The first tree", "A grove", "A thicket", "A stream", "Deer", "Woods", "Deep woods", "Mushrooms", "An owl", "A waterfall", "Old growth", "A cabin", "Deep forest", "Mountains beyond", "Fireflies", "Northern lights", "Golden forest"] },
        all: { noun: "all time", proj: "world", wide: 0, names: ["Stardust", "A pebble", "A rock", "A moonlet", "A planetoid", "First water", "Oceans", "An atmosphere", "First green", "Continents", "Forests", "Clouds", "Rivers", "Snowcaps", "Villages", "Cities", "A moon", "Rings", "A second moon", "A glowing world", "Golden world"] }
    };
    var GN = 20;
    function gCap(per) { var d = Math.max(1, Math.round((per.end - per.start) / 864e5) + 1); return d * 24; }
    function gT(C) { var T = [0, .01]; for (var k = 2; k <= GN; k++)
        T.push(Math.pow(C, (k - 2) / (GN - 2))); return T; }
    function gStage(h, T) { var k = 0; T.forEach(function (t, i) { if (h >= t && (i < 2 ? h > 0 || i === 0 : true))
        k = i; }); return h <= 0 ? 0 : Math.max(1, k); }
    var gNice = function (x) { return x < 10 ? String(Math.round(x * 10) / 10) : x < 100 ? String(Math.round(x)) : x < 1000 ? String(Math.round(x / 5) * 5) : Math.round(x / 10) * 10 >= 1e4 ? (Math.round(x / 100) / 10).toLocaleString() + "k" : String(Math.round(x / 10) * 10); };
    var gHM = function (x) { if (x < 1)
        return Math.max(1, Math.round(x * 60)) + "m"; var H = Math.floor(x), M = Math.round((x - H) * 60); return H.toLocaleString() + "h" + (M && H < 100 ? " " + M + "m" : ""); };
    var f = function (n) { return (+n).toFixed(1); };
    var RND = function (seed) { var r = seed; return function () { return (r = (r * 9301 + 49297) % 233280) / 233280; }; };
    var flower = function (x, y, sc, pc) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + sc + ')">' + __spreadArray([], Array(6), true).map(function (_, i) { return '<ellipse rx="4" ry="8" cy="-7" fill="' + (pc || "#ff8fc0") + '" transform="rotate(' + i * 60 + ')"/>'; }).join("") + '<circle r="4.5" fill="#ffd23a"/></g>'; };
    var leaf = function (x, y, sd, sc, cl) { return '<path d="M' + f(x) + ' ' + f(y) + 'q' + f(sd * 14 * sc) + ' ' + f(-8 * sc) + ' ' + f(sd * 20 * sc) + ' ' + f(-2 * sc) + 'q' + f(sd * -8 * sc) + ' ' + f(8 * sc) + ' ' + f(sd * -20 * sc) + ' ' + f(2 * sc) + 'z" fill="' + (cl || "#5fd08a") + '" stroke="#2c7a48" stroke-width=".8"/>'; };
    var spk = function (x, y, i) { return '<path class="pl-spk" style="animation-delay:-' + (i * .45).toFixed(2) + 's" d="M' + f(x) + ' ' + f(y - 3) + 'l1 2.4l2.4 1l-2.4 1l-1 2.4l-1 -2.4l-2.4 -1l2.4 -1z" fill="#fff3c4"/>'; };
    var glow = function (id, cx, cy, r) { return '<defs><radialGradient id="' + id + '"><stop offset="0" stop-color="#ffe08a" stop-opacity=".55"/><stop offset=".6" stop-color="#ffd23a" stop-opacity=".16"/><stop offset="1" stop-color="#ffd23a" stop-opacity="0"/></radialGradient></defs><circle class="pl-halo" cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="url(#' + id + ')"/>'; };
    var fly = function (x, y, c) { return '<g class="pl-fly" style="--fx:' + f(x) + 'px;--fy:' + f(y) + 'px"><ellipse cx="' + f(x - 3) + '" cy="' + f(y) + '" rx="3.4" ry="4.4" fill="' + c + '"/><ellipse cx="' + f(x + 3) + '" cy="' + f(y) + '" rx="3.4" ry="4.4" fill="' + c + '"/><rect x="' + f(x - .6) + '" y="' + f(y - 3) + '" width="1.2" height="6" rx=".6" fill="#2a1d10"/></g>'; };
    var bee = function (x, y, i) { return '<g class="pl-bee" style="animation-delay:-' + (i * .7).toFixed(1) + 's"><ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="3" ry="2.2" fill="#ffd23a" stroke="#2a1d10" stroke-width=".6"/><path d="M' + f(x - .6) + ' ' + f(y - 2) + 'v4M' + f(x + 1) + ' ' + f(y - 2) + 'v4" stroke="#2a1d10" stroke-width=".8"/><ellipse cx="' + f(x - .4) + '" cy="' + f(y - 2.8) + '" rx="1.8" ry="1.2" fill="#fff" opacity=".8"/></g>'; };
    var pot = '<path d="M38 118h44l-6 20H44z" fill="#c8693a" stroke="#7a3a1a" stroke-width="1.2"/><rect x="35" y="112" width="50" height="7" rx="2" fill="#e07a45" stroke="#7a3a1a" stroke-width="1.2"/><ellipse cx="60" cy="112.6" rx="22" ry="2.4" fill="#5a3a22"/>';
    function drawWeek(k) {
        var B = 116, gold = k >= 20;
        var s = '<svg viewBox="0 0 120 140" aria-hidden="true">';
        if (k >= 19)
            s += glow("gwk", 60, 60, 58);
        if (k === 0)
            return s + '<g class="seed"><ellipse cx="60" cy="109" rx="10" ry="6.5" fill="#a8743f" stroke="#5a3a1a" stroke-width="1.2"/><path d="M54 106q6 -3.4 12 0" stroke="#e0b47a" stroke-width="1.2" fill="none"/><ellipse cx="56" cy="106" rx="2.4" ry="1.3" fill="#d8a86a" opacity=".7"/></g>' + pot + '<text x="60" y="96" text-anchor="middle" font-size="9" fill="#9fd8c8" opacity=".8">z z</text></svg>';
        var H = k === 1 ? 14 : 16 + Math.min(k, 12) * 5.5, top = B - H, pc = gold ? "#ffd76a" : "#ff8fc0", pc2 = gold ? "#ffe9a8" : "#ffb0d4", big = k >= 16 ? 1.25 : 1;
        s += '<g class="stem"><path d="M60 ' + B + 'Q' + (k > 3 ? 55 : 60) + ' ' + f(B - H / 2) + ' 60 ' + f(top) + '" stroke="#46b36a" stroke-width="' + (k >= 10 ? 3.6 : 3) + '" fill="none" stroke-linecap="round"/>';
        if (k >= 10)
            s += '<path d="M60 ' + (B - 4) + 'Q42 ' + f(B - H * .45) + ' 30 ' + f(B - H * .72) + '" stroke="#46b36a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M60 ' + (B - 4) + 'Q78 ' + f(B - H * .45) + ' 90 ' + f(B - H * .72) + '" stroke="#46b36a" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
        if (k >= 14)
            s += '<path d="M40 114q-14 6 -16 22" stroke="#46b36a" stroke-width="2" fill="none"/><path d="M80 114q14 6 16 22" stroke="#46b36a" stroke-width="2" fill="none"/>' + leaf(30, 124, -1, .55) + leaf(26, 132, 1, .5) + leaf(90, 124, 1, .55) + leaf(94, 132, -1, .5);
        var nl = k === 1 ? 0 : Math.min(16, Math.floor((k - 1) * 1.5));
        for (var i = 0; i < nl; i++) {
            var y = B - 2 - (i + 1) * (H / (nl + 1));
            s += leaf(60, y, i % 2 ? 1 : -1, 1, i % 3 ? "#5fd08a" : "#46b36a");
        }
        if (k >= 11)
            [[30, .72, -1], [90, .72, 1]].forEach(function (_a) {
                var x = _a[0], q = _a[1], sd = _a[2];
                for (var j = 0; j < (k >= 13 ? 5 : 3); j++)
                    s += leaf(x - sd * (j * 3), B - H * q + 10 + j * 8, sd, .75);
            });
        if (k >= 13)
            s += leaf(40, 112, -1, .7) + leaf(80, 112, 1, .7);
        if (k === 1)
            s += '<ellipse cx="54.5" cy="' + f(top - 1) + '" rx="6" ry="3" fill="#7ee0a0" stroke="#2c7a48" stroke-width=".8" transform="rotate(-28 54.5 ' + f(top - 1) + ')"/><ellipse cx="65.5" cy="' + f(top - 1) + '" rx="6" ry="3" fill="#7ee0a0" stroke="#2c7a48" stroke-width=".8" transform="rotate(28 65.5 ' + f(top - 1) + ')"/>';
        if (k === 5)
            s += '<ellipse cx="60" cy="' + f(top - 3) + '" rx="4" ry="6" fill="#ff8fc0"/>';
        if (k >= 6)
            s += flower(60, top, (k >= 7 ? 1 : .8) * big, pc);
        if (k >= 8)
            s += flower(46, B - H * .62, .7 * big, pc2);
        if (k >= 9)
            s += flower(74, B - H * .5, .7 * big, pc2);
        if (k >= 12)
            s += flower(30, B - H * .72, .75 * big, gold ? pc : "#ff7ab0") + flower(90, B - H * .72, .75 * big, gold ? pc : "#ff7ab0");
        if (k >= 13)
            s += flower(50, B - H * .35, .55 * big, pc) + flower(70, B - H * .3, .55 * big, pc);
        s += '</g>';
        if (k >= 15)
            s += fly(94, 30, gold ? "#ffe08a" : "#8fd0ff");
        if (k >= 17)
            s += bee(28, 40, 0) + bee(84, 56, 1);
        s += pot;
        if (k >= 18)
            s += '<g transform="translate(60 128)"><path d="M-3 3l-3 8l3 -2l2 3zM3 3l3 8l-3 -2l-2 3z" fill="#4a7bd8"/><circle r="5.5" fill="#6ea8ff" stroke="#fff" stroke-width="1"/><text y="2.2" text-anchor="middle" font-size="6" font-weight="800" fill="#fff">1</text></g>';
        if (gold)
            [[22, 30], [98, 20], [18, 80], [104, 74], [60, 6]].forEach(function (_a, i) {
                var x = _a[0], y = _a[1];
                return s += spk(x, y, i);
            });
        return s + '</svg>';
    }
    function drawMonth(k) {
        var B = 116, gold = k >= 20;
        var s = '<svg viewBox="0 0 120 140" aria-hidden="true">';
        if (k >= 19)
            s += glow("gmo", 60, 52, 62);
        s += '<ellipse cx="60" cy="122" rx="54" ry="11" fill="#3f6b2e"/><ellipse cx="60" cy="120" rx="50" ry="8" fill="#5a8f3a"/>' + __spreadArray([], Array(9), true).map(function (_, i) { var x = 16 + i * 11; return '<path d="M' + x + ' 121l2 -6l2 6M' + (x + 4) + ' 121l2 -5l1 5" stroke="#7cc55a" stroke-width="1" fill="none"/>'; }).join("");
        if (k === 0)
            return s + '<g class="seed"><ellipse cx="60" cy="113" rx="6" ry="7" fill="#a8743f" stroke="#5a3a1a"/><path d="M53 108q7 -7 14 0z" fill="#6a4a24" stroke="#3a2a10" stroke-width=".8"/><path d="M60 101v-3" stroke="#3a2a10" stroke-width="1.4"/></g></svg>';
        if (k <= 2) {
            var H = k === 1 ? 12 : 22;
            s += '<g class="stem"><path d="M60 ' + B + 'v' + (-H) + '" stroke="#5a8f3a" stroke-width="2.2"/>' + leaf(60, B - H + 2, -1, .6) + leaf(60, B - H + 2, 1, .6) + (k === 2 ? leaf(60, B - H + 10, -1, .5) + leaf(60, B - H + 10, 1, .5) : '') + '</g></svg>';
            return s;
        }
        if (k <= 4) {
            s += '<g class="stem tree"><path d="M58.6 ' + B + 'L59.2 84L60.8 84L61.4 ' + B + 'Z" fill="#7a4a24"/><circle cx="60" cy="78" r="11" fill="#46b36a"/><circle cx="55" cy="80" r="7" fill="#3a9a58"/><circle cx="64" cy="75" r="6" fill="#6fe09a" opacity=".6"/></g>';
            if (k === 4)
                s += '<path d="M66 ' + (B + 2) + 'L66 86" stroke="#c9a070" stroke-width="2"/><path d="M60 98L66 96" stroke="#e8d6a8" stroke-width="1.4"/>';
            return s + '</svg>';
        }
        var t = (k - 5) / 15, TH = 26 + t * 20, R = 14 + t * 21, w0 = 4 + t * 9, w1 = 2.2 + t * 2.4, cy = B - TH - R * .55, C = gold ? ["#a8761a", "#f2c14e", "#ffe08a"] : k >= 17 ? ["#1f6a3c", "#3aa45e", "#5fd08a"] : ["#2c7a48", "#46b36a", "#6fe09a"], r = RND(11);
        s += '<g class="stem tree"><path d="M' + f(60 - w0 / 2) + ' ' + B + 'Q' + f(60 - w1) + ' ' + f(B - TH * .5) + ' ' + f(60 - w1 / 2) + ' ' + f(B - TH) + 'L' + f(60 + w1 / 2) + ' ' + f(B - TH) + 'Q' + f(60 + w1) + ' ' + f(B - TH * .5) + ' ' + f(60 + w0 / 2) + ' ' + B + 'Z" fill="' + (gold ? "#8a5a1a" : "#7a4a24") + '" stroke="#4a2a10" stroke-width="1"/>';
        if (k >= 18)
            s += '<path d="M' + f(60 - w0 / 2) + ' ' + B + 'q-6 2 -10 6M' + f(60 + w0 / 2) + ' ' + B + 'q6 2 10 6" stroke="#5a3418" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
        if (k >= 8)
            s += '<line x1="60" y1="' + f(B - TH * .55) + '" x2="' + f(60 - R * .62) + '" y2="' + f(cy + R * .1) + '" stroke="#6a3e1c" stroke-width="' + f(1.5 + t * 2) + '" stroke-linecap="round"/><line x1="60" y1="' + f(B - TH * .7) + '" x2="' + f(60 + R * .62) + '" y2="' + f(cy) + '" stroke="#6a3e1c" stroke-width="' + f(1.5 + t * 2) + '" stroke-linecap="round"/>';
        var bl = [[0, .15, 1.05], [-.62, .28, .72], [.62, .28, .72], [-.36, -.42, .72], [.36, -.42, .72], [0, -.6, .6]];
        [[C[0], 1, .08], [C[1], .92, 0], [C[2], .5, -.12]].forEach(function (_a, li) {
            var cl = _a[0], q = _a[1], dy = _a[2];
            return bl.forEach(function (_a, bi) {
                var x = _a[0], y = _a[1], rr = _a[2];
                if (li === 2 && bi > 3)
                    return;
                if (k < 7 && bi > 3)
                    return;
                s += '<circle cx="' + f(60 + x * R - (li === 2 ? R * .12 : 0)) + '" cy="' + f(cy + y * R + dy * R) + '" r="' + f(rr * R * q) + '" fill="' + cl + '"' + (li === 2 ? ' opacity=".55"' : '') + '/>';
            });
        });
        var dots = function (n, fn) { for (var i = 0; i < n; i++) {
            var a = r() * Math.PI * 2, d = Math.sqrt(r()) * R * .85;
            s += fn(60 + Math.cos(a) * d * 1.15, cy + Math.sin(a) * d * .85, i);
        } };
        if (k >= 10 && k < 12)
            dots(k === 10 ? 8 : 16, function (x, y) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="2.3" fill="#ffb0d4" stroke="#ff7ab0" stroke-width=".6"/>'; });
        if (k >= 12)
            dots(k === 12 ? 5 : 12, function (x, y, i) { return i % 3 === 2 && k >= 13 ? '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="2" fill="#ffd0e6"/>' : '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="2.8" fill="' + (gold ? "#fff3c4" : "#ff5a4a") + '" stroke="' + (gold ? "#c9961a" : "#a8261a") + '" stroke-width=".6"/>'; });
        if (k >= 14) {
            var nx = 60 + R * .55, ny = cy + R * .12;
            s += '<path d="M' + f(nx - 7) + ' ' + f(ny) + 'q7 7 14 0z" fill="#8a5a2a" stroke="#4a2a10" stroke-width=".8"/><g transform="translate(' + f(nx - 2) + ' ' + f(ny - 4) + ')"><ellipse rx="4.5" ry="3.4" fill="#6ea8ff"/><circle cx="3.6" cy="-2.6" r="2.4" fill="#6ea8ff"/><path d="M5.6 -2.8l2.4 .6l-2.4 .8z" fill="#ffb347"/></g>';
        }
        if (k >= 16) {
            var hx = 60 - R * .42, hy = cy + R * .22;
            s += '<rect x="' + f(hx - 8) + '" y="' + f(hy - 2) + '" width="16" height="11" fill="#b07a44" stroke="#5a3418"/><path d="M' + f(hx - 10) + ' ' + f(hy - 2) + 'L' + f(hx) + ' ' + f(hy - 10) + 'L' + f(hx + 10) + ' ' + f(hy - 2) + 'Z" fill="#c8693a" stroke="#5a3418"/><rect x="' + f(hx - 2) + '" y="' + f(hy + 2) + '" width="4" height="5" fill="#ffd56a"/>';
        }
        s += '</g>';
        if (k >= 15) {
            var sx = 60 + R * .5, sy = cy + R * .3;
            s += '<g class="pl-swing" style="transform-origin:' + f(sx + 4) + 'px ' + f(sy) + 'px"><path d="M' + f(sx) + ' ' + f(sy) + 'V' + f(B - 12) + 'M' + f(sx + 8) + ' ' + f(sy) + 'V' + f(B - 12) + '" stroke="#e8d6a8" stroke-width=".8"/><rect x="' + f(sx - 2) + '" y="' + f(B - 12) + '" width="12" height="2.4" rx="1" fill="#8a5a2a"/></g>';
        }
        if (k >= 19)
            for (var i = 0; i < 6; i++)
                s += '<circle class="pl-ff" style="animation-delay:-' + (i * .6) + 's" cx="' + f(20 + i * 16) + '" cy="' + f(96 - (i % 3) * 10) + '" r="1.3" fill="#fff6a8"/>';
        if (gold)
            [[14, 30], [104, 24], [10, 80], [108, 70], [60, 4]].forEach(function (_a, i) {
                var x = _a[0], y = _a[1];
                return s += spk(x, y, i);
            });
        return s + '</svg>';
    }
    function drawSeason(k) {
        var gold = k >= 20, r = RND(5);
        var s = '<svg viewBox="0 0 200 140" aria-hidden="true">';
        s += '<rect x="0" y="62" width="200" height="78" rx="10" fill="#3f6b2e"/><rect x="0" y="62" width="200" height="10" rx="5" fill="#5a8f3a"/>';
        if (k >= 16)
            s += '<g><rect x="10" y="30" width="38" height="32" fill="rgba(180,230,255,.25)" stroke="#cfeaff" stroke-width="1.2"/><path d="M8 32L29 16L50 32" fill="rgba(180,230,255,.3)" stroke="#cfeaff" stroke-width="1.2"/><path d="M29 16V62M10 46H48" stroke="#cfeaff" stroke-width=".8"/><circle cx="20" cy="54" r="4" fill="#5fd08a"/><circle cx="38" cy="54" r="4" fill="#ff8a5a"/></g>';
        var tree = function (x, y, sc, fr) { var o = '<rect x="' + f(x - 2 * sc) + '" y="' + f(y - 18 * sc) + '" width="' + f(4 * sc) + '" height="' + f(18 * sc) + '" fill="#7a4a24"/><circle cx="' + f(x) + '" cy="' + f(y - 24 * sc) + '" r="' + f(12 * sc) + '" fill="#46b36a"/><circle cx="' + f(x - 4 * sc) + '" cy="' + f(y - 28 * sc) + '" r="' + f(6 * sc) + '" fill="#6fe09a" opacity=".6"/>'; if (fr)
            for (var i = 0; i < 5; i++)
                o += '<circle cx="' + f(x + (r() - .5) * 18 * sc) + '" cy="' + f(y - 24 * sc + (r() - .5) * 14 * sc) + '" r="' + f(1.8 * sc) + '" fill="' + (gold ? "#fff3c4" : "#ff5a4a") + '"/>'; return o; };
        if (k >= 11)
            s += tree(62, 62, k >= 17 ? 1.15 : .9, k >= 17);
        if (k >= 9)
            s += tree(176, 66, k >= 17 ? 1.3 : k >= 11 ? 1.05 : .75, k >= 13);
        if (k >= 17)
            s += tree(140, 60, 1, true);
        if (k >= 6) {
            s += '<g>';
            for (var x = 4; x < 200; x += 9)
                s += '<path d="M' + x + ' 72v-12l2.5 -3l2.5 3v12z" fill="#efe6cf" stroke="#b8a888" stroke-width=".6"/>';
            s += '<rect x="0" y="63" width="200" height="2" fill="#d8ccb0"/><rect x="0" y="68" width="200" height="2" fill="#d8ccb0"/></g>';
        }
        if (k >= 19)
            for (var i = 0; i < 6; i++) {
                var x = 88 + i * 9;
                s += '<path d="M' + x + ' 72V' + (46 - i % 2 * 4) + '" stroke="#46b36a" stroke-width="1.4"/><circle cx="' + x + '" cy="' + (46 - i % 2 * 4) + '" r="4.6" fill="#ffb300"/><circle cx="' + x + '" cy="' + (46 - i % 2 * 4) + '" r="2" fill="#5a3418"/>';
            }
        s += '<rect x="64" y="80" width="88" height="44" rx="4" fill="' + (k >= 1 ? "#5a3a22" : "#6a4a2e") + '"/>';
        if (k === 0)
            for (var i = 0; i < 6; i++)
                s += '<path d="M' + (70 + i * 14) + ' 100l2 -4l2 4" stroke="#8a9a4a" stroke-width="1" fill="none"/>';
        if (k >= 1)
            for (var y = 86; y < 122; y += 8)
                s += '<path d="M68 ' + y + 'H148" stroke="#3a2412" stroke-width="1.6"/>';
        for (var y = 86, row_1 = 0; y < 122; y += 8, row_1++)
            for (var x = 72; x < 148; x += 10) {
                if (k >= 2 && k < 3)
                    s += '<circle cx="' + x + '" cy="' + (y - 1) + '" r=".9" fill="#c9a070"/>';
                else if (k >= 3 && k < 5)
                    s += '<path d="M' + x + ' ' + (y - 1) + 'l-2 -' + (k >= 4 ? 5 : 3) + 'M' + x + ' ' + (y - 1) + 'l2 -' + (k >= 4 ? 5 : 3) + '" stroke="#7ee0a0" stroke-width="1.2"/>';
                else if (k >= 5)
                    s += row_1 % 2 ? '<circle cx="' + x + '" cy="' + (y - 3) + '" r="3.2" fill="#5fd08a" stroke="#2c7a48" stroke-width=".6"/>' : '<path d="M' + x + ' ' + (y - 1) + 'l-2 -6M' + x + ' ' + (y - 1) + 'l0 -7M' + x + ' ' + (y - 1) + 'l2 -6" stroke="#46b36a" stroke-width="1.1"/><rect x="' + (x - 1) + '" y="' + (y - 1) + '" width="2" height="2" fill="#ff8a3a"/>';
            }
        if (k >= 7)
            for (var i = 0; i < 14; i++)
                s += '<circle cx="' + f(8 + (i % 7) * 7 + (i > 6 ? 3 : 0)) + '" cy="' + f(84 + (i > 6 ? 10 : 0) + (i % 2) * 3) + '" r="2.6" fill="' + ["#ff8fc0", "#ffd23a", "#b48cff", "#ff7a5a"][i % 4] + '"/>';
        if (k >= 10)
            for (var i = 0; i < 7; i++)
                s += '<ellipse cx="' + f(108 + (i % 2 ? 3 : -3)) + '" cy="' + f(128 - i * 0 + (i > 0 ? 0 : 0)) + '" rx="0" ry="0"/>';
        if (k >= 10)
            [[100, 134], [94, 128], [100, 122], [56, 92], [48, 88], [40, 84]].forEach(function (_a) {
                var x = _a[0], y = _a[1];
                return s += '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="2.6" fill="#b8b0a0" stroke="#8a8270" stroke-width=".6"/>';
            });
        if (k >= 12)
            [[156, 120], [166, 126], [150, 128]].forEach(function (_a) {
                var x = _a[0], y = _a[1];
                return s += '<ellipse cx="' + x + '" cy="' + y + '" rx="5.4" ry="4" fill="#ff8a2a" stroke="#c9601a" stroke-width=".8"/><path d="M' + x + ' ' + (y - 4) + 'v-2" stroke="#46b36a" stroke-width="1.2"/>';
            });
        if (k >= 13)
            s += '<g><rect x="12" y="104" width="30" height="3" fill="#8a5a2a"/><rect x="12" y="98" width="30" height="2.4" fill="#8a5a2a"/><path d="M15 107v7M39 107v7" stroke="#5a3418" stroke-width="2"/></g>';
        if (k >= 14)
            s += '<ellipse cx="176" cy="112" rx="20" ry="9" fill="#3a8ad8" stroke="#2a5a9a"/><ellipse cx="170" cy="110" rx="5" ry="2" fill="#8fd0ff" opacity=".6"/><ellipse cx="184" cy="114" rx="3" ry="1.6" fill="#46b36a"/>';
        if (k >= 15)
            [[168, 110], [180, 108]].forEach(function (_a, i) {
                var x = _a[0], y = _a[1];
                return s += '<g class="pl-duck" style="animation-delay:-' + (i * 1.5) + 's"><ellipse cx="' + x + '" cy="' + y + '" rx="3.6" ry="2.4" fill="#fff"/><circle cx="' + (x + 2.6) + '" cy="' + (y - 2.4) + '" r="1.6" fill="#fff"/><path d="M' + (x + 4) + ' ' + (y - 2.4) + 'l1.8 .4l-1.8 .6z" fill="#ffb347"/></g>';
            });
        if (k >= 8)
            s += '<g transform="translate(150 98)"><path d="M0 0h9l-1 8h-7z" fill="#6ea8ff" stroke="#3a5a9a" stroke-width=".6"/><path d="M9 2l6 -4" stroke="#6ea8ff" stroke-width="1.6"/><path d="M1 0q4 -6 8 0" stroke="#3a5a9a" fill="none"/></g>';
        if (k >= 18)
            s += fly(120, 40, "#8fd0ff") + fly(30, 70, "#ffb0d4") + bee(80, 76, 0) + bee(128, 82, 1);
        if (gold)
            s += '<rect x="0" y="0" width="200" height="140" fill="#ffd76a" opacity=".14"/>' + [[20, 14], [100, 8], [180, 20], [60, 40], [150, 46]].map(function (_a, i) {
                var x = _a[0], y = _a[1];
                return spk(x, y, i);
            }).join("");
        return s + '</svg>';
    }
    function drawYear(k) {
        var gold = k >= 20, r = RND(3);
        var s = '<svg viewBox="0 0 200 140" aria-hidden="true">';
        if (k >= 19)
            s += '<path class="pl-aur" d="M0 22Q50 4 100 20T200 14" stroke="#7ee0a0" stroke-width="10" fill="none" opacity=".35"/><path class="pl-aur" style="animation-delay:-2s" d="M0 30Q60 12 110 28T200 24" stroke="#b48cff" stroke-width="6" fill="none" opacity=".3"/>';
        if (k >= 17)
            s += '<path d="M0 70L30 30L52 56L80 18L112 62L140 26L170 58L200 34V80H0Z" fill="#4a4a7a"/><path d="M80 18L72 30L80 28L88 32ZM140 26L132 38L140 36L148 40ZM30 30L24 40L30 38L36 42Z" fill="#fff"/>';
        s += '<path d="M0 78Q50 58 100 72T200 66V140H0Z" fill="#2f5a2a"/><path d="M0 96Q60 80 120 94T200 88V140H0Z" fill="#3f6b2e"/><path d="M0 116Q70 104 130 114T200 110V140H0Z" fill="#5a8f3a"/>';
        if (k >= 13)
            s += '<path d="M150 70q4 -2 6 0v34q-3 2 -6 0z" fill="#8fd0ff" opacity=".85"/><path class="pl-fall" d="M151 72v30M154 72v30" stroke="#fff" stroke-width=".8" stroke-dasharray="3 4"/>';
        if (k >= 7)
            s += '<path d="M154 104Q130 112 110 120T40 140" stroke="#3a8ad8" stroke-width="' + (k >= 13 ? 7 : 5) + '" fill="none"/><path class="pl-flow" d="M154 104Q130 112 110 120T40 140" stroke="#8fd0ff" stroke-width="1.2" stroke-dasharray="4 8" fill="none"/>';
        if (k === 0)
            for (var i = 0; i < 14; i++)
                s += '<path d="M' + (8 + i * 14) + ' 124l2 -6l2 6" stroke="#7cc55a" stroke-width="1" fill="none"/>';
        if (k >= 1 && k <= 3) {
            var n = k === 1 ? 1 : k === 2 ? 4 : 8;
            for (var i = 0; i < n; i++) {
                var x = 40 + ((i * 37) % 130), y = 110 + (i % 3) * 6, h = k === 3 ? 14 : 7;
                s += '<path d="M' + x + ' ' + y + 'v-' + h + '" stroke="#5a8f3a" stroke-width="1.4"/>' + leaf(x, y - h + 2, -1, .35) + leaf(x, y - h + 2, 1, .35);
            }
        }
        if (k >= 4) {
            var n = Math.round(1 + (k - 4) * 2.6), rows = [[74, .55, "#1f4a2a"], [92, .75, "#2c6a3a"], [114, 1, "#3aa45e"]];
            for (var i = 0; i < n; i++) {
                var row_2 = rows[i % 3], x = 8 + r() * 184, y = row_2[0] + r() * 6, sc = row_2[1] * (.8 + r() * .5), cl = gold ? ["#c9961a", "#e8b84a", "#ffd76a"][i % 3] : k >= 16 && i % 4 === 0 ? "#1a4a2a" : row_2[2];
                if (x > 140 && x < 160 && k >= 13)
                    continue;
                s += i % 2 ? '<path d="M' + f(x) + ' ' + f(y - 30 * sc) + 'L' + f(x - 9 * sc) + ' ' + f(y - 4 * sc) + 'H' + f(x + 9 * sc) + 'Z" fill="' + cl + '"/><rect x="' + f(x - 1.2 * sc) + '" y="' + f(y - 4 * sc) + '" width="' + f(2.4 * sc) + '" height="' + f(5 * sc) + '" fill="#5a3418"/>'
                    : '<rect x="' + f(x - 1.4 * sc) + '" y="' + f(y - 12 * sc) + '" width="' + f(2.8 * sc) + '" height="' + f(12 * sc) + '" fill="#6a3e1c"/><circle cx="' + f(x) + '" cy="' + f(y - 18 * sc) + '" r="' + f(9 * sc) + '" fill="' + cl + '"/>';
            }
        }
        if (k >= 8)
            s += '<g transform="translate(36 112)"><ellipse cx="0" cy="0" rx="7" ry="3.6" fill="#a8743f"/><path d="M5 -2l3 -7M-4 2v6M4 2v6M-1 2v6" stroke="#a8743f" stroke-width="1.6"/><circle cx="8" cy="-9" r="2.4" fill="#a8743f"/><path d="M7 -11l-2 -4M9 -11l2 -4" stroke="#6a4a24" stroke-width=".8"/></g>';
        if (k >= 11)
            [[60, 128], [66, 130], [120, 126]].forEach(function (_a) {
                var x = _a[0], y = _a[1];
                return s += '<path d="M' + (x - 3) + ' ' + y + 'a3 3 0 0 1 6 0z" fill="#ff5a4a"/><rect x="' + (x - .8) + '" y="' + y + '" width="1.6" height="3" fill="#efe6cf"/>';
            });
        if (k >= 12)
            s += '<g transform="translate(96 80)"><ellipse rx="4" ry="5" fill="#8a6a4a"/><circle cx="-1.6" cy="-1.6" r="1.4" fill="#ffd23a"/><circle cx="1.6" cy="-1.6" r="1.4" fill="#ffd23a"/></g>';
        if (k >= 15)
            s += '<g transform="translate(176 118)"><rect x="-10" y="-10" width="20" height="12" fill="#8a5a2a" stroke="#4a2a10" stroke-width=".8"/><path d="M-12 -10L0 -19L12 -10Z" fill="#a8261a"/><rect x="-2" y="-6" width="4" height="8" fill="#4a2a10"/><rect x="4" y="-7" width="4" height="3" fill="#ffd56a"/><rect x="5" y="-22" width="3" height="8" fill="#6a4a3a"/><circle class="pl-smoke" cx="6.5" cy="-25" r="2.4" fill="#cfc6ff" opacity=".5"/></g>';
        if (k >= 18)
            for (var i = 0; i < 8; i++)
                s += '<circle class="pl-ff" style="animation-delay:-' + (i * .55).toFixed(2) + 's" cx="' + f(20 + i * 22) + '" cy="' + f(96 + (i % 3) * 8) + '" r="1.4" fill="#fff6a8"/>';
        if (gold)
            [[20, 40], [100, 30], [180, 46], [60, 60], [150, 8]].forEach(function (_a, i) {
                var x = _a[0], y = _a[1];
                return s += spk(x, y, i);
            });
        return s + '</svg>';
    }
    function drawAll(k) {
        var gold = k >= 20, cx = 70, cy = 70, id = "gw" + Math.random().toString(36).slice(2, 6), r = RND(9);
        var s = '<svg viewBox="0 0 140 140" aria-hidden="true">';
        for (var i = 0; i < 16; i++)
            s += '<circle class="pl-ff" style="animation-delay:-' + (i * .4).toFixed(1) + 's" cx="' + f(r() * 140) + '" cy="' + f(r() * 140) + '" r="' + (i % 4 ? .6 : 1) + '" fill="#fff"/>';
        if (k === 0) {
            s += '<g class="pl-dust">';
            for (var i = 0; i < 40; i++) {
                var a = i * .5, d = 6 + i * 1.1;
                s += '<circle cx="' + f(cx + Math.cos(a) * d) + '" cy="' + f(cy + Math.sin(a) * d * .6) + '" r="' + (i % 5 ? .8 : 1.4) + '" fill="' + (i % 3 ? "#cfc6ff" : "#ffe08a") + '"/>';
            }
            return s + '</g></svg>';
        }
        var R = k === 1 ? 6 : k === 2 ? 12 : k === 3 ? 18 : k === 4 ? 24 : 24 + (k - 5) * 1.2;
        if (k >= 19)
            s += glow(id + "h", cx, cy, R * 1.9);
        if (k >= 7)
            s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(R + 4) + '" fill="' + (gold ? "rgba(255,215,106,.25)" : "rgba(140,200,255,.22)") + '"/>';
        if (k >= 17)
            s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + f(R * 1.7) + '" ry="' + f(R * .42) + '" fill="none" stroke="' + (gold ? "#ffe08a" : "#d8c8a0") + '" stroke-width="3" opacity=".7" transform="rotate(-18 ' + cx + ' ' + cy + ')"/>';
        s += '<defs><clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + f(R) + '"/></clipPath></defs><g clip-path="url(#' + id + ')">';
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(R) + '" fill="' + (gold ? "#e8b84a" : k >= 6 ? "#2a6ad8" : "#8a8078") + '"/>';
        if (k >= 2 && k < 6)
            for (var i = 0; i < 6; i++)
                s += '<circle cx="' + f(cx + (r() - .5) * R * 1.4) + '" cy="' + f(cy + (r() - .5) * R * 1.4) + '" r="' + f(R * (.08 + r() * .12)) + '" fill="#6a6058" stroke="#5a5048" stroke-width=".6"/>';
        if (k === 5)
            for (var i = 0; i < 4; i++)
                s += '<ellipse cx="' + f(cx + (r() - .5) * R) + '" cy="' + f(cy + (r() - .5) * R) + '" rx="' + f(R * .22) + '" ry="' + f(R * .14) + '" fill="#3a8ad8"/>';
        if (k >= 8) {
            var land = [[-.4, -.25, .45, .32], [.35, .2, .4, .3], [-.1, .5, .3, .18], [.45, -.45, .22, .16]];
            land.forEach(function (_a, i) {
                var x = _a[0], y = _a[1], a = _a[2], b = _a[3];
                if (k < 9 && i > 0)
                    return;
                var sc = k < 9 ? .35 : 1;
                s += '<ellipse cx="' + f(cx + x * R) + '" cy="' + f(cy + y * R) + '" rx="' + f(a * R * sc) + '" ry="' + f(b * R * sc) + '" fill="' + (gold ? "#f2c14e" : "#5aa84a") + '" transform="rotate(' + (i * 35 - 20) + ' ' + f(cx + x * R) + ' ' + f(cy + y * R) + ')"/>';
            });
            if (k >= 10)
                land.forEach(function (_a) {
                    var x = _a[0], y = _a[1], a = _a[2], b = _a[3];
                    for (var j = 0; j < 4; j++)
                        s += '<circle cx="' + f(cx + (x + (r() - .5) * a) * R) + '" cy="' + f(cy + (y + (r() - .5) * b) * R) + '" r="' + f(R * .05) + '" fill="' + (gold ? "#c9961a" : "#2c7a3a") + '"/>';
                });
            if (k >= 12)
                s += '<path d="M' + f(cx - .6 * R) + ' ' + f(cy - .3 * R) + 'q' + f(.2 * R) + ' ' + f(.1 * R) + ' ' + f(.35 * R) + ' ' + f(.02 * R) + 'M' + f(cx + .2 * R) + ' ' + f(cy + .15 * R) + 'q' + f(.15 * R) + ' ' + f(.1 * R) + ' ' + f(.3 * R) + ' ' + f(.05 * R) + '" stroke="#8fd0ff" stroke-width="1" fill="none"/>';
            if (k >= 13)
                s += '<ellipse cx="' + cx + '" cy="' + f(cy - R * .95) + '" rx="' + f(R * .6) + '" ry="' + f(R * .2) + '" fill="#fff"/><ellipse cx="' + cx + '" cy="' + f(cy + R * .97) + '" rx="' + f(R * .5) + '" ry="' + f(R * .16) + '" fill="#fff"/>';
        }
        if (k >= 6)
            s += '<path d="M' + f(cx + R * .15) + ' ' + f(cy - R * 1.1) + 'A' + f(R * 1.1) + ' ' + f(R * 1.1) + ' 0 0 1 ' + f(cx + R * .15) + ' ' + f(cy + R * 1.1) + 'A' + f(R * .8) + ' ' + f(R * 1.1) + ' 0 0 0 ' + f(cx + R * .15) + ' ' + f(cy - R * 1.1) + 'Z" fill="rgba(5,4,20,.45)"/>';
        if (k >= 14)
            for (var i = 0; i < (k >= 15 ? 14 : 6); i++)
                s += '<circle class="pl-ff" style="animation-delay:-' + (i * .3).toFixed(1) + 's" cx="' + f(cx + R * (.35 + r() * .5)) + '" cy="' + f(cy + (r() - .5) * R * 1.3) + '" r="' + (k >= 15 ? .9 : .6) + '" fill="#ffe08a"/>';
        if (k >= 11)
            s += '<g class="pl-cloud"><ellipse cx="' + f(cx - R * .3) + '" cy="' + f(cy - R * .1) + '" rx="' + f(R * .35) + '" ry="' + f(R * .07) + '" fill="#fff" opacity=".8"/><ellipse cx="' + f(cx + R * .2) + '" cy="' + f(cy + R * .35) + '" rx="' + f(R * .3) + '" ry="' + f(R * .06) + '" fill="#fff" opacity=".7"/><ellipse cx="' + f(cx + R * .1) + '" cy="' + f(cy - R * .55) + '" rx="' + f(R * .25) + '" ry="' + f(R * .05) + '" fill="#fff" opacity=".7"/></g>';
        s += '<circle cx="' + f(cx - R * .35) + '" cy="' + f(cy - R * .35) + '" r="' + f(R * .5) + '" fill="#fff" opacity=".1"/></g>';
        if (k >= 17)
            s += '<path d="M' + f(cx - R * 1.62) + ' ' + f(cy + R * .44) + 'A' + f(R * 1.7) + ' ' + f(R * .42) + ' -18 0 0 ' + f(cx + R * 1.62) + ' ' + f(cy - R * .44) + '" fill="none" stroke="' + (gold ? "#ffe08a" : "#d8c8a0") + '" stroke-width="3" opacity=".85"/>';
        if (k >= 16)
            s += '<g class="pl-orbit" style="transform-origin:' + cx + 'px ' + cy + 'px"><circle cx="' + f(cx + R * 1.55) + '" cy="' + f(cy - R * .6) + '" r="' + f(R * .16) + '" fill="#e8e0d0"/></g>';
        if (k >= 18)
            s += '<g class="pl-orbit" style="transform-origin:' + cx + 'px ' + cy + 'px;animation-duration:26s;animation-direction:reverse"><circle cx="' + f(cx - R * 1.4) + '" cy="' + f(cy + R * .9) + '" r="' + f(R * .1) + '" fill="#ffb0a0"/></g>';
        if (gold)
            [[14, 20], [120, 16], [10, 110], [126, 118], [70, 4]].forEach(function (_a, i) {
                var x = _a[0], y = _a[1];
                return s += spk(x, y, i);
            });
        return s + '</svg>';
    }
    var GD = { week: drawWeek, month: drawMonth, season: drawSeason, year: drawYear, all: drawAll };
    function plant(c) {
        var pn = c.R.getElementById("panel-study");
        if (!pn)
            return;
        var SW = globalThis.__schW;
        var per = null;
        try {
            per = SW && SW.studyPeriod ? SW.studyPeriod() : null;
        }
        catch (e) { }
        var kind = per && GP[per.kind] ? per.kind : "week", P = GP[kind], C = per ? gCap(per) : 168, T = gT(C);
        var t = __spreadArray([], pn.querySelectorAll(".tile"), true).find(function (x) { return /time worked/i.test((x.querySelector(".k") || {}).textContent || ""); });
        var box = pn.querySelector(".sv-plant");
        var em = t ? null : pn.querySelector("p.empty");
        if (!t && !em) {
            if (box)
                box.remove();
            return;
        }
        var v = t ? ((t.querySelector(".v") || {}).textContent || "").trim() : "", hm = v.match(/([\d,]+)\s*h/), mm = v.match(/(\d+)\s*m/), hrs = t ? (hm ? +hm[1].replace(/,/g, "") : 0) + (mm ? +mm[1] / 60 : 0) : 0;
        var sig = kind + "|" + C + "|" + (t ? v : "none");
        if (box && box.dataset.v === sig && (t || box.nextElementSibling === em))
            return;
        if (box)
            box.remove();
        var k = gStage(hrs, T), nx = k < GN ? k + 1 : null, left = nx ? T[nx] - hrs : 0;
        var dots = '<i class="pl-dots" title="Stage ' + k + ' of ' + GN + '">' + P.names.map(function (l, i) { return '<em class="' + (i <= k ? "on" : "") + (i === k ? " cur" : "") + '" title="' + esc(l) + (i >= 2 ? " · " + gNice(T[i]) + "h" : "") + '"></em>'; }).join("") + '</i>';
        var per2 = kind === "all" ? "since your first session" : "in this " + P.noun;
        var txt = (nx ? 'Next: ' + P.names[nx] + (nx >= 2 ? ' at ' + gNice(T[nx]) + 'h' : ' with your first minutes') + (hrs > 0 ? ' (' + gHM(left) + ' to go)' : '') + '. ' : 'Every hour ' + per2 + '. This is the last stage. ') +
            'This ' + (kind === "all" ? "all-time" : P.noun) + '\'s project is a ' + P.proj + ': ' + GN + ' stages from 1 hour up to ' + gNice(C) + 'h, every hour ' + per2 + '.';
        var head = (t ? esc(v) + ' worked' : 'Nothing logged yet') + ' · ' + P.names[k];
        var html = '<div class="sv-plant' + (P.wide ? ' wide' : '') + (k >= GN ? ' gold' : '') + '" data-v="' + esc(sig) + '" data-k="' + kind + '">' + GD[kind](k) + '<div><b>' + head + '</b>' + dots + '<span>' + txt + '</span></div></div>';
        if (t)
            t.parentNode.insertAdjacentHTML("beforebegin", html);
        else
            em.insertAdjacentHTML("beforebegin", html);
    }
    return drawWeek;
})();
var COLORS = (function () {
    var PALETTE = ["#6e9fea", "#e0675f", "#46b39a", "#f2a65a", "#c38bf0", "#5ec2c9", "#e889b4", "#a3c45b", "#d4a373", "#8fa3f5"];
    var ACTIVITY = { gym: "#46d3b5", study: "#b59cff", sleep: "#7c8cff", personal: "#ee77ae" };
    var CATEGORY = { class: "#6e9fea", exam: "#6e9fea", schoolwork: "#6e9fea", due: "#6e9fea", research: "#5ec2c9", work: "#f2c14e", gym: "#46d3b5", clubs: "#ff9a52", meals: "#a3d977", routine: "#8fa3bf", sleep: "#7c8cff", commute: "#9aa5b1", other: "#ee77ae" };
    var CLASSY = { class: 1, exam: 1, schoolwork: 1, due: 1 };
    var key = function (n) { return String(n == null ? "" : n).toLowerCase().replace(/[^a-z0-9]/g, ""); };
    var code = function (n) { var m = String(n || "").match(/([a-z]{2,5})\s*-?\s*(\d{3}[a-z]?)/i); return m ? (m[1] + m[2]).toLowerCase() : ""; };
    function assign(names, saved) {
        var src = (saved && saved.classes) || {}, out = {}, used = new Set(), byKey = {};
        var changed = false;
        Object.keys(src).forEach(function (n) { out[n] = src[n]; used.add(String(src[n]).toLowerCase()); byKey[key(n)] = src[n]; });
        var i = 0;
        (names || []).forEach(function (n) {
            if (n == null || !key(n))
                return;
            var k = key(n);
            if (byKey[k])
                return;
            var c = PALETTE.find(function (p) { return !used.has(p); });
            if (!c) {
                c = PALETTE[i % PALETTE.length];
                i++;
            }
            out[n] = c;
            byKey[k] = c;
            used.add(c);
            changed = true;
        });
        return { classes: out, changed: changed };
    }
    var colorOf = function (name, saved) { var src = (saved && saved.classes) || saved || {}, k = key(name); for (var n in src)
        if (key(n) === k)
            return src[n]; return null; };
    function kindOf(it) {
        it = it || {};
        var t = String(it.kind || it.type || "").toLowerCase();
        if (t === "exam")
            return "exam";
        var n = String(it.name || it.title || "").toLowerCase();
        if (/quiz/.test(n))
            return "quiz";
        if (/\blab\b|report/.test(n))
            return "lab";
        if (/reading|perusall|chapter/.test(n))
            return "reading";
        return "homework";
    }
    var tier = function (k) { return k === "exam" ? "deep" : (k === "quiz" || k === "lab") ? "mid" : "light"; };
    var eventTier = function (ev) {
        ev = ev || {};
        var t = String(ev.title || "").toLowerCase(), c = String(ev.category || "").toLowerCase();
        if (c === "exam" || /\bquiz\b|\bexam\b|midterm/.test(t))
            return "deep";
        if (/\blab\b/.test(t))
            return "mid";
        return "light";
    };
    var SYMBOL = { homework: "pencil", reading: "pencil", lab: "flask", quiz: "question", exam: "star" };
    var I = {
        pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
        flask: '<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5-10V3"/><path d="M7.5 14h9"/>',
        question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
        star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
        cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
        cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
        card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
        dumb: '<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>',
        food: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 2-2 6 0 8v10"/>',
        ppl: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5"/>',
        mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'
    };
    var svg = function (n, cls) { return '<svg class="' + (cls || "cc-ic") + '" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || I.mail) + '</svg>'; };
    function matchClass(title, names) { var t = key(title); var best = null, at = 1e9; (names || []).forEach(function (n) { [key(n), code(n)].forEach(function (k) { if (!k)
        return; var p = t.indexOf(k); if (p >= 0 && p < at) {
        at = p;
        best = n;
    } }); }); return best; }
    function eventColor(ev, names, saved) {
        ev = ev || {};
        var c = String(ev.category || "other").toLowerCase(), tr = eventTier(ev);
        var base = CATEGORY[c] || CATEGORY.other, cls = null;
        if (CLASSY[c]) {
            cls = matchClass(ev.title, names);
            if (cls) {
                var s = colorOf(cls, saved);
                if (s)
                    base = s;
            }
        }
        return { base: base, tier: tr, cls: cls };
    }
    function inboxCat(x) {
        x = x || {};
        var ty = String(x.type || "").toLowerCase(), k = String(x.kind || "").toLowerCase();
        if (ty === "school")
            return (k === "exam" || k === "quiz") ? { icon: "cal", sections: ["school"] } : { icon: "cap", sections: ["school"] };
        if (ty === "schedule")
            return { icon: "cal", sections: ["schedule"] };
        if (ty === "money")
            return x.food ? { icon: "food", sections: ["health", "money"] } : { icon: "card", sections: ["money"] };
        if (ty === "health")
            return x.food ? { icon: "food", sections: ["health"] } : { icon: "dumb", sections: ["health"] };
        return { icon: "mail", sections: [] };
    }
    return { PALETTE: PALETTE, ACTIVITY: ACTIVITY, CATEGORY: CATEGORY, SYMBOL: SYMBOL, key: key, code: code, assign: assign, colorOf: colorOf, kindOf: kindOf, tier: tier, eventTier: eventTier, svg: svg, matchClass: matchClass, eventColor: eventColor, inboxCat: inboxCat, ICONS: I };
})();
if (typeof module !== "undefined")
    module.exports = COLORS;
var HEAT = (function () {
    var HS = [["#4a2a24", "#6a3a2a", "#8a4a2a"], ["#b8321e", "#e2522a", "#ff8a4a"], ["#e2522a", "#ff7a2a", "#ffb05a"], ["#ff8a2a", "#ffb347", "#ffe08a"], ["#ffb300", "#ffd23a", "#fff6c8"], ["#ffe9a8", "#fffaf0", "#7cc8ff"]];
    var mix = function (a, b, t) { return "#" + [0, 2, 4].map(function (i) { return Math.round(parseInt(a.substr(1 + i, 2), 16) * (1 - t) + parseInt(b.substr(1 + i, 2), 16) * t).toString(16).padStart(2, "0"); }).join(""); };
    function HEAT(x) { x = Math.max(0, Math.min(5, x || 0)); var i = Math.min(4, Math.floor(x)), t = x - i; return HS[i].map(function (c, j) { return mix(c, HS[i + 1][j], t); }); }
    return HEAT;
})();
var WALLET = function (n) { return '<svg class="mx-art" viewBox="0 0 64 64" aria-hidden="true">' + Array.from({ length: Math.max(0, Math.min(5, n)) }, function (_, i) { return '<rect class="mx-bill" style="animation-delay:-' + (i * .5) + 's" x="' + (14 + i * 4) + '" y="' + (12 + i * 1.5) + '" width="30" height="16" rx="2" fill="#7fd46a" stroke="#2a6a1a" transform="rotate(' + (-12 + i * 6) + ' 32 28)"/>'; }).join("") +
    '<path d="M6 26h48a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#8a5a2a" stroke="#3a2008" stroke-width="1.6"/><rect x="40" y="34" width="18" height="10" rx="3" fill="#a8703a" stroke="#3a2008"/><circle cx="46" cy="39" r="2" fill="#f2c14e"/></svg>'; };
var WBD = 'M42 4c7 0 11 5 11 12 0 6-2.500 10.500-5.500 12.500v4c9 2.500 17 4 20 9.500 3.500 7 5 22 6.500 35 .9 8-.6 14-3.500 14s-4.500-4-5-9l-5-25-2 18c2 10 3.500 16 2.500 27l-4.500 51c-.4 5-2 7-5.500 7s-5-2-5-6l-3-50h-2l-3 50c0 4-1.500 6-5 6s-5.100-2-5.500-7l-4.500-51c-1-11 .5-17 2.500-27l-2-18-5 25c-.5 5-2 9-5 9s-4.400-6-3.500-14c1.500-13 3-28 6.500-35 3-5.500 11-7 20-9.500v-4C33.500 26.500 31 22 31 16c0-7 4-12 11-12z';
var GFX = { "MI_Food": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><path d=\"M4 11a8 6 0 0 1 16 0z\" fill=\"#f0a64a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#f0a64a;stroke:#1a1204;stroke-linejoin:round;\"></path><circle cx=\"9\" cy=\"8\" r=\".6\" fill=\"#fff3c4\" style=\"fill:#fff3c4;\"></circle><circle cx=\"13\" cy=\"7.4\" r=\".6\" fill=\"#fff3c4\" style=\"fill:#fff3c4;\"></circle><rect x=\"3.5\" y=\"12\" width=\"17\" height=\"2.2\" rx=\"1.1\" fill=\"#6fcf4a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#6fcf4a;stroke:#1a1204;stroke-linejoin:round;\"></rect><rect x=\"4\" y=\"14.2\" width=\"16\" height=\"2.4\" rx=\"1\" fill=\"#8a4a2a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#8a4a2a;stroke:#1a1204;stroke-linejoin:round;\"></rect><path d=\"M4 17h16a2 2 0 0 1-2 3H6a2 2 0 0 1-2-3z\" fill=\"#f0a64a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#f0a64a;stroke:#1a1204;stroke-linejoin:round;\"></path></svg>", "MI_Supplies": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><path d=\"M5 8h14l-1 13H6z\" fill=\"#5ec2c9\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#5ec2c9;stroke:#1a1204;stroke-linejoin:round;\"></path><path d=\"M9 8V6a3 3 0 0 1 6 0v2\" fill=\"none\" stroke=\"#1a1204\" stroke-width=\"1.4\" style=\"fill:none;stroke:#1a1204;stroke-width:1.4px;\"></path><path d=\"M8 12h8\" stroke=\"#fff\" stroke-width=\"1\" opacity=\".6\" style=\"fill:#000000;stroke:#ffffff;opacity:0.6;\"></path></svg>", "MI_Gifts": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><rect x=\"4\" y=\"10\" width=\"16\" height=\"11\" rx=\"1\" fill=\"#e889b4\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#e889b4;stroke:#1a1204;stroke-linejoin:round;\"></rect><rect x=\"3\" y=\"7.5\" width=\"18\" height=\"3.5\" rx=\"1\" fill=\"#ff5aa0\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ff5aa0;stroke:#1a1204;stroke-linejoin:round;\"></rect><path d=\"M12 7.5V21\" stroke=\"#ffd25a\" stroke-width=\"2.2\" style=\"fill:#000000;stroke:#ffd25a;stroke-width:2.2px;\"></path><path d=\"M12 7.5c-3-4-6-2-4 0zM12 7.5c3-4 6-2 4 0z\" fill=\"#ffd25a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ffd25a;stroke:#1a1204;stroke-linejoin:round;\"></path></svg>", "MI_Fun": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><path d=\"M3 8h18v3a1.6 1.6 0 0 0 0 3v3H3v-3a1.6 1.6 0 0 0 0-3z\" fill=\"#c38bf0\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#c38bf0;stroke:#1a1204;stroke-linejoin:round;\"></path><path d=\"M8 8v9\" stroke=\"#1a1204\" stroke-dasharray=\"1.2 1.4\" style=\"fill:#000000;stroke:#1a1204;stroke-dasharray:1.2px, 1.4px;\"></path><path d=\"M14 10.2l.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3z\" fill=\"#ffe08a\" style=\"fill:#ffe08a;\"></path></svg>", "MI_Bill": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><path d=\"M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z\" fill=\"#e9eef2\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#e9eef2;stroke:#1a1204;stroke-linejoin:round;\"></path><path d=\"M9 8h6M9 11h6M9 14h4\" stroke=\"#8a96a3\" stroke-width=\"1.1\" style=\"fill:#000000;stroke:#8a96a3;stroke-width:1.1px;\"></path><path d=\"M14 13l-2.5 4h2l-1 3 3-4.4h-2z\" fill=\"#ffc23a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ffc23a;stroke:#1a1204;stroke-linejoin:round;\"></path></svg>", "MI_Paycheck": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><rect x=\"2\" y=\"6\" width=\"20\" height=\"12\" rx=\"1.5\" fill=\"#7fd46a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#7fd46a;stroke:#1a1204;stroke-linejoin:round;\"></rect><circle cx=\"12\" cy=\"12\" r=\"3.4\" fill=\"#4fae3c\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#4fae3c;stroke:#1a1204;stroke-linejoin:round;\"></circle><path d=\"M12 10v4M11 11h1.6a.8.8 0 0 1 0 1.6h-1.2a.8.8 0 0 0 0 1.6H13\" stroke=\"#e9ffe0\" stroke-width=\".9\" fill=\"none\" style=\"fill:none;stroke:#e9ffe0;stroke-width:0.9px;\"></path><circle cx=\"5.5\" cy=\"12\" r=\"1\" fill=\"#4fae3c\" style=\"fill:#4fae3c;\"></circle><circle cx=\"18.5\" cy=\"12\" r=\"1\" fill=\"#4fae3c\" style=\"fill:#4fae3c;\"></circle></svg>", "MI_From family": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><path d=\"M3 11l9-7 9 7v10H3z\" fill=\"#f2a65a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#f2a65a;stroke:#1a1204;stroke-linejoin:round;\"></path><path d=\"M12 19c-4-2.6-5-4.6-3.6-6 1-1 2.6-.6 3.6.8 1-1.4 2.6-1.8 3.6-.8 1.4 1.4.4 3.4-3.6 6z\" fill=\"#ff5a7a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ff5a7a;stroke:#1a1204;stroke-linejoin:round;\"></path></svg>", "MI_Paid back": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><path d=\"M4 9h12l-3-3M20 15H8l3 3\" fill=\"none\" stroke=\"#7fd46a\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#7fd46a;stroke-width:2.4px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "MI_Financial aid": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><path d=\"M2 9l10-5 10 5-10 5z\" fill=\"#6e9fea\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#6e9fea;stroke:#1a1204;stroke-linejoin:round;\"></path><path d=\"M6 11v5c3 2.5 9 2.5 12 0v-5\" fill=\"#4a78c8\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#4a78c8;stroke:#1a1204;stroke-linejoin:round;\"></path><path d=\"M21 9v6\" stroke=\"#ffd25a\" stroke-width=\"1.4\" style=\"fill:#000000;stroke:#ffd25a;stroke-width:1.4px;\"></path><circle cx=\"21\" cy=\"15.5\" r=\"1.2\" fill=\"#ffd25a\" style=\"fill:#ffd25a;\"></circle></svg>", "MI_Refund": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><path d=\"M5 12a7 7 0 1 0 2-5\" fill=\"none\" stroke=\"#5ec2c9\" stroke-width=\"2.4\" stroke-linecap=\"round\" style=\"fill:none;stroke:#5ec2c9;stroke-width:2.4px;stroke-linecap:round;\"></path><path d=\"M3 4v5h5\" fill=\"none\" stroke=\"#5ec2c9\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#5ec2c9;stroke-width:2.4px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "MI_Gift received": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><rect x=\"4\" y=\"10\" width=\"16\" height=\"11\" rx=\"1\" fill=\"#ffd25a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ffd25a;stroke:#1a1204;stroke-linejoin:round;\"></rect><rect x=\"3\" y=\"7.5\" width=\"18\" height=\"3.5\" rx=\"1\" fill=\"#f2a65a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#f2a65a;stroke:#1a1204;stroke-linejoin:round;\"></rect><path d=\"M12 7.5V21\" stroke=\"#ff5a7a\" stroke-width=\"2.2\" style=\"fill:#000000;stroke:#ff5a7a;stroke-width:2.2px;\"></path></svg>", "MI_Other income": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><circle cx=\"12\" cy=\"12\" r=\"9\" fill=\"#f2c14e\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#f2c14e;stroke:#1a1204;stroke-linejoin:round;\"></circle><circle cx=\"12\" cy=\"12\" r=\"6.5\" fill=\"none\" stroke=\"#a8791a\" style=\"fill:none;stroke:#a8791a;\"></circle><path d=\"M12 8v8M10 10h3a1 1 0 0 1 0 2h-2a1 1 0 0 0 0 2h3\" stroke=\"#6a4a0a\" stroke-width=\"1.2\" fill=\"none\" style=\"fill:none;stroke:#6a4a0a;stroke-width:1.2px;\"></path></svg>", "MI_To savings": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><ellipse cx=\"12\" cy=\"14\" rx=\"8\" ry=\"6\" fill=\"#ff9ec4\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ff9ec4;stroke:#1a1204;stroke-linejoin:round;\"></ellipse><circle cx=\"19\" cy=\"13\" r=\"2\" fill=\"#ff7aaa\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ff7aaa;stroke:#1a1204;stroke-linejoin:round;\"></circle><path d=\"M8 19v2M15 19v2\" stroke=\"#1a1204\" stroke-width=\"1.6\" style=\"fill:#000000;stroke:#1a1204;stroke-width:1.6px;\"></path><path d=\"M10 8h4\" stroke=\"#1a1204\" stroke-width=\"1.6\" style=\"fill:#000000;stroke:#1a1204;stroke-width:1.6px;\"></path><circle cx=\"12\" cy=\"3.6\" r=\"2.6\" fill=\"#f2c14e\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#f2c14e;stroke:#1a1204;stroke-linejoin:round;\"></circle></svg>", "MI_From savings": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><ellipse cx=\"12\" cy=\"12\" rx=\"8\" ry=\"6\" fill=\"#ff9ec4\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ff9ec4;stroke:#1a1204;stroke-linejoin:round;\"></ellipse><circle cx=\"19\" cy=\"11\" r=\"2\" fill=\"#ff7aaa\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#ff7aaa;stroke:#1a1204;stroke-linejoin:round;\"></circle><path d=\"M10 6h4\" stroke=\"#1a1204\" stroke-width=\"1.6\" style=\"fill:#000000;stroke:#1a1204;stroke-width:1.6px;\"></path><circle cx=\"12\" cy=\"21\" r=\"2.4\" fill=\"#f2c14e\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#f2c14e;stroke:#1a1204;stroke-linejoin:round;\"></circle></svg>", "MI_ATM withdrawal": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><rect x=\"3\" y=\"3\" width=\"18\" height=\"12\" rx=\"1.5\" fill=\"#8a96a3\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#8a96a3;stroke:#1a1204;stroke-linejoin:round;\"></rect><rect x=\"6\" y=\"6\" width=\"12\" height=\"2\" fill=\"#1a1204\" style=\"fill:#1a1204;\"></rect><rect x=\"7\" y=\"11\" width=\"10\" height=\"10\" rx=\"1\" fill=\"#7fd46a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#7fd46a;stroke:#1a1204;stroke-linejoin:round;\"></rect></svg>", "MI_Cash deposit": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" ><rect x=\"3\" y=\"9\" width=\"18\" height=\"10\" rx=\"1.5\" fill=\"#7fd46a\" stroke=\"#1a1204\" stroke-width=\"1\" stroke-linejoin=\"round\" style=\"fill:#7fd46a;stroke:#1a1204;stroke-linejoin:round;\"></rect><circle cx=\"12\" cy=\"14\" r=\"2.6\" fill=\"#4fae3c\" style=\"fill:#4fae3c;\"></circle><path d=\"M12 2v5M9.5 4.5L12 7l2.5-2.5\" stroke=\"#ffe08a\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" style=\"fill:none;stroke:#ffe08a;stroke-width:1.8px;stroke-linecap:round;\"></path></svg>", "CI_class": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path><path d=\"M4 19V5M8 7h7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_exam": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_study": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M4 20l1-4L16 5l3 3L8 19z\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path><path d=\"M14 7l3 3\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_research": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5-10V3\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path><path d=\"M7.5 14h9\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_work": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></rect><path d=\"M9 7V5h6v2M3 12h18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_fitness": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_club": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M9 18V5l11-2v13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path><circle cx=\"6.5\" cy=\"18\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></circle><circle cx=\"17.5\" cy=\"16\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></circle></svg>", "CI_meal": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 2-2 6 0 8v10\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_routine": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><circle cx=\"12\" cy=\"13\" r=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></circle><path d=\"M12 10v3l2 1.5M5 4L2.5 6.5M19 4l2.5 2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_sleep": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_travel": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"13\" rx=\"3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></rect><path d=\"M4 11h16M7 20l1-3M17 20l-1-3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path><circle cx=\"8\" cy=\"14\" r=\".8\" fill=\"currentColor\" style=\"fill:#ffffff;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></circle><circle cx=\"16\" cy=\"14\" r=\".8\" fill=\"currentColor\" style=\"fill:#ffffff;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></circle></svg>", "CI_other": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_due": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><path d=\"M5 21V4M5 4h12l-3 4 3 4H5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "CI_free": "<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></circle><path d=\"M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"fill:none;stroke:#ffffff;stroke-width:2px;stroke-linecap:round;stroke-linejoin:round;\"></path></svg>", "moon": "<svg viewBox=\"0 0 24 24\" ><path d=\"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z\" fill=\"#fff3c4\" style=\"fill:#fff3c4;\"></path><circle cx=\"11\" cy=\"14\" r=\"1.2\" fill=\"#e8d9a0\" style=\"fill:#e8d9a0;\"></circle><circle cx=\"14.5\" cy=\"17\" r=\".8\" fill=\"#e8d9a0\" style=\"fill:#e8d9a0;\"></circle></svg>", "mailbox": "<svg viewBox=\"0 0 140 130\" ><rect x=\"64\" y=\"78\" width=\"10\" height=\"50\" rx=\"2\" fill=\"#7a4a5e\" style=\"fill:#7a4a5e;\"></rect><path d=\"M50 128h38\" stroke=\"#4a2a3a\" stroke-width=\"4\" stroke-linecap=\"round\" style=\"fill:#000000;stroke:#4a2a3a;stroke-width:4px;stroke-linecap:round;\"></path><g style=\"fill:#000000;\"><rect x=\"44\" y=\"22\" width=\"26\" height=\"20\" rx=\"2\" fill=\"#fff3f8\" stroke=\"#7a2a4a\" stroke-width=\"1.2\" transform=\"rotate(-8 57 32)\" style=\"fill:#fff3f8;stroke:#7a2a4a;stroke-width:1.2px;\"></rect></g><g style=\"fill:#000000;\"><rect x=\"53\" y=\"19\" width=\"26\" height=\"20\" rx=\"2\" fill=\"#ffe0ee\" stroke=\"#7a2a4a\" stroke-width=\"1.2\" transform=\"rotate(-1 66 32)\" style=\"fill:#ffe0ee;stroke:#7a2a4a;stroke-width:1.2px;\"></rect></g><g style=\"fill:#000000;\"><rect x=\"62\" y=\"16\" width=\"26\" height=\"20\" rx=\"2\" fill=\"#fff6d6\" stroke=\"#7a2a4a\" stroke-width=\"1.2\" transform=\"rotate(6 75 32)\" style=\"fill:#fff6d6;stroke:#7a2a4a;stroke-width:1.2px;\"></rect></g><g style=\"fill:#000000;\"><rect x=\"71\" y=\"13\" width=\"26\" height=\"20\" rx=\"2\" fill=\"#e6f0ff\" stroke=\"#7a2a4a\" stroke-width=\"1.2\" transform=\"rotate(13 84 32)\" style=\"fill:#e6f0ff;stroke:#7a2a4a;stroke-width:1.2px;\"></rect></g><path d=\"M18 50a22 22 0 0 1 44 0v34H18z\" fill=\"#ee77ae\" stroke=\"#7a2a4a\" stroke-width=\"2\" style=\"fill:#ee77ae;stroke:#7a2a4a;stroke-width:2px;\"></path><path d=\"M40 28h56a24 24 0 0 1 24 24v32H62V50a22 22 0 0 0-22-22z\" fill=\"#c45a8a\" stroke=\"#7a2a4a\" stroke-width=\"2\" style=\"fill:#c45a8a;stroke:#7a2a4a;stroke-width:2px;\"></path><path d=\"M24 54h32v26H24z\" fill=\"#2a0f1e\" stroke=\"#7a2a4a\" stroke-width=\"1.5\" style=\"fill:#2a0f1e;stroke:#7a2a4a;stroke-width:1.5px;transform:matrix(1, 0, 0, 1, 0, 0);transform-origin:28px 70px;transform-box:view-box;\"></path><path d=\"M48 30h40\" stroke=\"#7a2a4a\" stroke-width=\"3\" stroke-linecap=\"round\" style=\"fill:#000000;stroke:#7a2a4a;stroke-width:3px;stroke-linecap:round;\"></path><g style=\"fill:#000000;\"><rect x=\"102\" y=\"40\" width=\"5\" height=\"26\" fill=\"#6a4a0a\" style=\"fill:#6a4a0a;\"></rect><path d=\"M107 40h18l-5 6 5 6h-18z\" fill=\"#ffd23a\" stroke=\"#6a4a0a\" stroke-width=\"1.2\" style=\"fill:#ffd23a;stroke:#6a4a0a;stroke-width:1.2px;\"></path></g><circle cx=\"24\" cy=\"30\" r=\"12\" fill=\"#ff5a8a\" stroke=\"#fff\" stroke-width=\"2\" style=\"fill:#ff5a8a;stroke:#ffffff;stroke-width:2px;\"></circle><text x=\"24\" y=\"35\" text-anchor=\"middle\" fill=\"#fff\" style=\"fill:#ffffff;font-family:Manrope, sans-serif;font-size:13px;font-weight:800;text-anchor:middle;\">7</text></svg>" };
var INK = "#E9EDF2", SOFT = "#b9c0ca", GREY = "#9AA4B1", W = 360, PAD = 14, IN = 332;
var O, HITS, UID = 0;
var F = "sans-serif", FC = "sans-serif-condensed", FM = "monospace";
var n1 = function (x) { return Math.round(x * 10) / 10; };
var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
var hex2 = function (c) { c = String(c || "#9aa4b1").replace("#", ""); if (c.length === 3)
    c = c.replace(/./g, "$&$&"); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); };
var toHex = function (a) { return "#" + a.map(function (x) { return ("0" + Math.round(Math.max(0, Math.min(255, x))).toString(16)).slice(-2); }).join(""); };
var mix = function (a, b, p) { var x = hex2(a), y = hex2(b); return toHex(x.map(function (v, i) { return v * p + y[i] * (1 - p); })); };
var alpha = function (c, a) { var x = hex2(c); return "rgba(" + x.join(",") + "," + n1(a * 100) / 100 + ")"; };
var isHex = function (c) { return /^#[0-9a-f]{6}$/i.test(String(c || "")); };
function tx(x, y, s, o) {
    o = o || {};
    var sz = o.s || 14.5, w = o.w || 400, f = o.f || F;
    s = String(s == null ? "" : s);
    if (o.m)
        s = fit(s, o.m, sz, w, f);
    if (!s)
        return "";
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + sz + '" font-weight="' + w + '" font-family="' + f + '" fill="' + (o.c || INK) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.op ? ' opacity="' + o.op + '"' : "") + ">" + (/[&<]/.test(s) ? "<![CDATA[" + s.split("]]>").join("]] >") + "]]>" : s) + "</text>";
}
function fit(s, max, sz, w, f) {
    s = String(s);
    if (tw(s, sz, w || 400, f || F) <= max)
        return s;
    var lo = 0, hi = s.length;
    while (lo < hi) {
        var m = (lo + hi + 1) >> 1;
        if (tw(s.slice(0, m).replace(/\s+$/, "") + "…", sz, w || 400, f || F) <= max)
            lo = m;
        else
            hi = m - 1;
    }
    return lo < 1 ? "" : s.slice(0, lo).replace(/\s+$/, "") + "…";
}
function wrap(s, max, sz, w, n) {
    var ws = String(s).split(/\s+/), L = [];
    var c = "";
    for (var i = 0; i < ws.length; i++) {
        var t = c ? c + " " + ws[i] : ws[i];
        if (tw(t, sz, w || 400, F) <= max || !c)
            c = t;
        else {
            L.push(c);
            c = ws[i];
            if (L.length === n - 1) {
                c = ws.slice(i).join(" ");
                break;
            }
        }
    }
    if (c)
        L.push(fit(c, max, sz, w || 400, F));
    return L;
}
function spaced(x, y, s, o) {
    var sz = o.s, w = o.w || 700, f = o.f || FC, sp = sz * (o.sp || .07);
    var q = "", X = x;
    if (o.a === "middle") {
        var t = 0;
        for (var i = 0; i < s.length; i++)
            t += tw(s[i], sz, w, f) + sp;
        X = x - (t - sp) / 2;
    }
    var x0 = X;
    for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (ch !== " ")
            q += tx(X, y, ch, { s: sz, w: w, f: f, c: o.c });
        X += tw(ch, sz, w, f) + sp;
    }
    return { s: q, w: X - x0 - sp };
}
var rr = function (x, y, w, h, r, fill, more) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(Math.max(0, w)) + '" height="' + n1(Math.max(0, h)) + '" rx="' + r + '" fill="' + fill + '"' + (more || "") + "/>"; };
var ln = function (x1, y1, x2, y2, c, w, more) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (more || "") + "/>"; };
var ci = function (x, y, r, c, more) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="' + c + '"' + (more || "") + "/>"; };
var pa = function (d, fill, st, sw, more) { return '<path d="' + d + '" fill="' + (fill || "none") + '"' + (st ? ' stroke="' + st + '" stroke-width="' + (sw || 1) + '"' : "") + (more || "") + "/>"; };
function grad(dir, stops) {
    var id = "g" + (++UID);
    return { d: '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="' + (dir === "v" ? 0 : 1) + '" y2="' + (dir === "h" ? 0 : dir === "v" ? 1 : .6) + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '" stop-opacity="' + (s[2] == null ? 1 : s[2]) + '"/>'; }).join("") + "</linearGradient></defs>", u: "url(#" + id + ")" };
}
function at(svg, x, y, w, h, o) {
    o = o || {};
    var m = svg.match(/^<svg([^>]*)>/), vb = o.vb || (m && (m[1].match(/viewBox="([^"]+)"/) || [])[1]) || "0 0 24 24";
    var b = m ? svg.slice(m[0].length).replace(/<\/svg>[^<]*$/, "") : svg;
    if (o.c)
        b = b.split("currentColor").join(o.c);
    var keep = m ? (m[1].match(/ (fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|style)="[^"]*"/g) || []).join("") : "";
    return '<svg x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" viewBox="' + vb + '"' + (o.flat ? ' preserveAspectRatio="none"' : "") + (o.c ? keep.split("currentColor").join(o.c) : keep) + (o.more || "") + ">" + b + "</svg>";
}
var ic = function (k, x, y, s) { return GFX[k] ? at(GFX[k], x, y, s, s) : ""; };
var kindIc = function (k, x, y, s, c) { return at((GFX["CI_" + k] || GFX.CI_other).split("#ffffff").join(c || "#ffffff"), x, y, s, s); };
var inboxIc = function (k, x, y, s, c) { return at(COLORS.svg(k), x, y, s, s, { c: c }); };
function clip(x, y, w, h, r, s) { var id = "k" + (++UID); return '<defs><clipPath id="' + id + '"><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + r + '"/></clipPath></defs><g clip-path="url(#' + id + ')">' + s + "</g>"; }
function hit(x, y, w, h, act, say) { HITS.push([n1(x), n1(y), n1(w), n1(h), act, say || ""]); }
function btn(x, y, w, h, label, o, act, say) {
    o = o || {};
    var s = o.s || 13.5, pw = o.pic ? (o.pw || 18) + (label ? 5 : 0) : 0, t = label ? fit(label, w - 8 - pw, s, 700) : "", tl = t ? tw(t, s, 700, F) : 0, X = x + (w - tl - pw) / 2;
    if (act)
        hit(x, y, w, h, act, say || label);
    return rr(x + (o.bd ? .5 : 0), y + (o.bd ? .5 : 0), w - (o.bd ? 1 : 0), h - (o.bd ? 1 : 0), o.r || 10, o.bg || "rgba(255,255,255,.1)", o.bd ? ' stroke="' + o.bd + '"' : "") + (o.pic ? o.pic(X, y + h / 2) : "") + (t ? tx(X + pw, y + h / 2 + s * .36, t, { s: s, w: 700, c: o.c || "#c3cad3" }) : "");
}
var SYNCP = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.4-5.7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M21 2.5v6.4h-6.4z" fill="currentColor"/></svg>';
var PLUS = function (x, y, s, c, w) { return pa("M" + n1(x - s) + " " + n1(y) + "h" + s * 2 + "M" + n1(x) + " " + n1(y - s) + "v" + s * 2, "none", c, w || 2.4, ' stroke-linecap="round"'); };
var CAMP = function (c) { return '<path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="' + c + '" stroke-width="2"/>'; };
var cam = function (c) { return function (x, y) { return at(CAMP(c), x, y - 11, 22, 22); }; };
var TH = {
    health: ["#ff9f57", "rgba(17,17,20,.86)"], money: ["#f2c14e", "rgba(25,20,8,.87)"], school: ["#8fb8ff", "rgba(10,18,42,.87)"], schedule: ["#b9a5ff", "rgba(20,15,44,.87)"], sleep: ["#b9a5ff", "rgba(20,15,44,.87)"],
    calendar: ["#b9a5ff", "rgba(20,15,44,.87)"], inbox: ["#ff8fc4", "rgba(33,11,27,.87)"], weather: ["#8fd0ff", "rgba(14,30,52,.84)"], screen: ["#b9a5ff", "rgba(20,18,32,.86)"]
};
var A = "#ff9f57";
function begin(kind) { O = ""; HITS = []; A = TH[kind][0]; }
function frame(kind, D, title, o) {
    o = o || {};
    var H = D.H, r = D.r || 24, id = "bg" + (++UID);
    O += '<defs><radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="scale(' + n1(W * 1.2) + " " + n1(H * .6) + ')"><stop offset="0" stop-color="' + A + '" stop-opacity=".24"/><stop offset="1" stop-color="' + A + '" stop-opacity="0"/></radialGradient></defs>';
    O += rr(0, 0, W, H, r, TH[kind][1]) + rr(0, 0, W, H, r, "url(#" + id + ")") + rr(.5, .5, W - 1, H - 1, r - .5, "none", ' stroke="' + A + '" stroke-opacity=".45"');
    var y = 12, hd = o.hd || 30;
    var X = PAD;
    if (o.pic) {
        O += o.pic;
        X = o.px;
    }
    if (kind === "health") {
        var t = spaced(X + 9, y + 21.5, title, { s: 18, c: "#1c0f04" }), w = t.w + 27, g = grad("h", [[0, "#ff9f57"], [1, "#ffc48f"]]);
        O += g.d + pa("M" + X + " " + y + "h" + n1(w) + "l-" + n1(w * .11) + " 30h-" + n1(w * .89) + "z", g.u) + t.s;
        X += w + 6;
    }
    else {
        var t = spaced(X, y + hd / 2 + 6.2, title, { s: 18, c: A });
        O += t.s;
        X += t.w + 8;
    }
    var R = W - PAD;
    var bs = [["Sync", o.sync || { op: "sync" }, { pic: function (x, y) { return at(SYNCP, x, y - 7.5, 15, 15, { c: INK }); }, pw: 15 }]].concat(o.btns || []);
    bs.forEach(function (b) { var w = tw(b[0], 13, 700, F) + 19 + (b[2].pic ? b[2].pw + 5 : 0); R -= w; O += btn(R, y + hd / 2 - 14, w, 28, b[0], { s: 13, c: b[2].c || INK, bg: b[2].bg, pic: b[2].pic, pw: b[2].pw }, b[1]); R -= 6; });
    if (o.sub !== "")
        O += tx(X, y + hd / 2 + 4.5, o.sub == null ? D.upd : o.sub, { s: 12, c: SOFT, m: R - X });
    return y + hd + 6;
}
var h5 = function (x, y, s, c) { return spaced(x, y, s, { s: 13.5, c: c || mix(A, "#cfd6de", .65) }).s; };
var done = function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " HHH" + '">' + O + "</svg>"; };
var fmt = function (x) { x = Math.round(x * 10) / 10; var p = String(x).split("."); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (p[1] ? "." + p[1] : ""); };
var usd = function (x, d) { var a = Math.abs(x).toFixed(d == null ? 2 : d).split("."); return "$" + a[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (a[1] ? "." + a[1] : ""); };
var clock = function (m, short) { m = ((m % 1440) + 1440) % 1440; var h = Math.floor(m / 60), q = m % 60; return (h % 12 || 12) + (q ? ":" + ("0" + q).slice(-2) : "") + (short ? (h < 12 ? "a" : "p") : (h < 12 ? " AM" : " PM")); };
var hm = function (m) { m = Math.round(m); return m < 60 ? m + "m" : Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : ""); };
var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var ymd = function (s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
var isoOf = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
var dayPlus = function (s, n) { var d = ymd(s); d.setDate(d.getDate() + n); return isoOf(d); };
var num = function (x, d) { return typeof x === "number" && isFinite(x) ? x : x != null && x !== "" && isFinite(+x) ? +x : d == null ? 0 : d; };
var shortCls = function (n) {
    var t = String(n || "").trim().toLowerCase().split(/\s+/).filter(Boolean).map(function (x) { return /^(i|ii|iii|iv)$/.test(x) ? x.toUpperCase() : /^(of|and|to|in|for)$/.test(x) ? x : x.charAt(0).toUpperCase() + x.slice(1); }).join(" ");
    return t.replace("Chemical Engrng", "ChemE").replace("Chemical Engineering", "ChemE").replace("Chemistry", "Chem").replace("Thermodynamics", "Thermo").replace("Intro to ", "").replace("Majors ", "");
};
function clsHue(D, name) {
    var cc = (D.w && D.w.cc) || {}, k = COLORS.key(name), s = COLORS.key(shortCls(name));
    if (!k)
        return "#8fa3bf";
    for (var n in cc) {
        var q = COLORS.key(n);
        if (q === k || q === s || COLORS.key(shortCls(n)) === s)
            return isHex(cc[n]) ? cc[n] : "#8fa3bf";
    }
    var h = 0;
    for (var i = 0; i < s.length; i++)
        h = (h * 31 + s.charCodeAt(i)) % 997;
    return COLORS.PALETTE[h % COLORS.PALETTE.length];
}
var pend = function (D, op) { return (D.ph || []).filter(function (e) { return e && e.op === op; }); };
var flame = function (f, cols) { var H = cols || HEAT(f); return '<svg viewBox="0 0 20 26"><path d="M10 25C3 25 1 19 3 14c1.5-3.6 4.5-5 4-10 3.5 2 5.5 5 5.2 8.6C14 10.6 14.6 9 14.4 7c3.6 3.4 4.4 8 3.4 11.6C16.8 22.6 13.8 25 10 25Z" fill="' + H[0] + '"/><path d="M10 25c-3.4 0-5-2.6-4.2-5.4.7-2.2 2.6-3.2 2.6-6 2.6 1.6 3.6 3.6 3.4 5.6 1-.8 1.6-1.8 1.6-3 2 2 2.4 4.4 1.6 6.2C14.2 24.2 12.4 25 10 25Z" fill="' + H[1] + '"/><ellipse cx="10" cy="21.5" rx="1.8" ry="2.4" fill="' + H[2] + '"/></svg>'; };
var TIERS = [[500, 13], [365, 12], [200, 11], [150, 10], [100, 9], [60, 8], [45, 7], [30, 6], [21, 5], [14, 4], [7, 3], [3, 2], [1, 1]];
var tierOf = function (n) { for (var i = 0; i < TIERS.length; i++)
    if (n >= TIERS[i][0])
        return TIERS[i][1]; return 0; };
var VITIC = function (on) { return CK.vit(on); };
function foodBar(x, y, w, k, label, val, b) {
    var s = 24 / 34, BW = w / s, st = { b: b[1], g: b[2], share: b[3], so: b[4], cb: k === "carbs" ? b[1] : 0, fo: k === "fat" ? b[1] : 0, plenty: !!b[5] };
    if (k === "carbs" || k === "fat")
        st.b = 0;
    var X = Math.max(0, Math.min(1, b[0])) * BW, c = b[1] ? ["#ffb35a", "#ff9a3c", "#ff7a3c", "#ff5a3c", "#ff3c3c"][Math.min(4, b[1] - 1)] : b[2] || b[5] ? "#7fe0a0" : SOFT;
    var tg = b[6] > 0 && b[6] < .985 ? ln(b[6] * BW, 4, b[6] * BW, 30, "#e6ebf0", 1.6, ' stroke-dasharray="3 2.4" opacity=".8"') : "";
    return tx(x, y + 12.5, label, { s: 14, w: 700 }) + tx(x + w, y + 12.5, val, { s: 13.5, a: "end", c: c }) + at('<svg viewBox="-4 0 ' + n1(BW + 8) + ' 34">' + HXB[k](BW, X, st).replace(/<path class="hb-up"[^>]* 8 q-3 -4 0 -8[^>]*\/>/g, "") + tg + "</svg>", x - 2.8, y + 16, w + 5.6, 24);
}
function bottle(x, y, w, frac) {
    var f = Math.max(0, Math.min(1, frac)), top = 16, h = 74, Y = top + h * (1 - f), a = grad("h", [[0, "#1a222c"], [.35, "#0c1117"], [1, "#141b23"]]), b = grad("v", [[0, "#b9ecff"], [1, "#3fa9f0"]]), id = "b" + (++UID);
    return at('<svg viewBox="0 0 40 92">' + a.d + b.d + '<defs><clipPath id="' + id + '"><rect x="4" y="16" width="32" height="74" rx="8"/></clipPath></defs>' + rr(12, 3, 16, 10, 3, "#79b8d9") + rr(4, top, 32, h, 8, a.u, ' stroke="#62b9ea" stroke-opacity=".65" stroke-width="1.6"') +
        (f > 0 ? '<g clip-path="url(#' + id + ')">' + rr(4, f < 1 ? Y + 2 : Y, 32, top + h - Y, 0, b.u) + (f < 1 ? pa("M-32 " + n1(Y + 2) + " q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 v4 h-80z", "#d8f5ff", null, 0, ' opacity=".9"') : "") + ci(14, 84, 1.6, "#ffffff", ' opacity=".75"') + ci(25, 86, 1.2, "#ffffff", ' opacity=".75"') + "</g>" : "") +
        rr(8, 22, 3, 58, 1.5, "#ffffff", ' opacity=".22"') + ln(4, 53, 12, 53, "#ffffff", 1, ' opacity=".35"') + "</svg>", x, y, w, w * 2.3);
}
function waterPanel(x, y, w, h, oz, goal, size, flat) {
    var n = Math.max(1, Math.ceil(goal / size)), have = Math.max(n, Math.min(6, Math.ceil(oz / size))), per = flat ? have : have === 4 ? 2 : Math.min(have, 3), lines = Math.ceil(have / per), bw = flat ? Math.min(19, (w - 72) / have) : Math.min(27, (w - 8) / per - 1, (h - 58 - 4 * (lines - 1)) / lines / 2.3), bh = bw * 2.3;
    var s = rr(x + .5, y + .5, w - 1, h - 1, 12, "rgba(79,184,240,.1)", ' stroke="#4fb8f0" stroke-opacity=".3"');
    var hh = bh * lines + 4 * (lines - 1), Y = flat ? y + (h - bh) / 2 : y + (h - hh - 46) / 2;
    for (var i = 0; i < have; i++) {
        var r = Math.floor(i / per), c = Math.min(per, have - r * per);
        s += bottle(flat ? x + 7 + i * (bw + 1) : x + (w - c * bw - (c - 1)) / 2 + (i - r * per) * (bw + 1), Y + r * (bh + 4), bw, (oz - i * size) / size);
    }
    if (flat) {
        var X = x + 7 + have * (bw + 1) + 6;
        return s + tx(X, y + h / 2 + 2, fmt(oz), { s: 19, w: 700, c: "#8fd6ff" }) + tx(X, y + h / 2 + 15, "of " + fmt(goal) + " oz", { s: 11.5, c: "#b4d6ea", m: x + w - X - 3 });
    }
    return s + tx(x + w / 2, Y + hh + 29, fmt(oz), { s: 24, w: 700, a: "middle", c: "#8fd6ff" }) + tx(x + w / 2, Y + hh + 44, "of " + fmt(goal) + " oz", { s: 13, a: "middle", c: "#b4d6ea" });
}
var WZC = ["#ff5a4d", "#ff5a4d", "#ffb14a", "#5cc4f5", "#7fe3c8"], WDROP = '<svg viewBox="0 0 24 24"><path d="M12 2.5c3.6 4.7 6.5 8.2 6.5 12a6.500 6.500 0 0 1-13 0c0-3.800 2.900-7.300 6.500-12z" fill="currentColor"/></svg>';
var WBRAIN = "M42 8c-3-2-7.5 0-7.5 4-1.5 2-1 5 1 6 1 2 4.5 2.5 6.5 1 2 1.5 5.5 1 6.5-1 2-1 2.5-4 1-6 0-4-4.5-6-7.5-4z", WKID = "M35 68c-4-1-6 3-5.5 7s4 6 6 4-.5-3.5-.5-5.5 2-4.5 0-5.5zM49 68c4-1 6 3 5.5 7s-4 6-6 4 .5-3.5.5-5.5-2-4.5 0-5.5z";
function waterFall(h, now) {
    var tank = Math.max(1, num(h.waterTank)), sv = num(h.waterSv), fn = num(h.waterFn), LN = Math.LN2 / 1.5;
    var use = function (L) { return tank / 20 * (sv / tank + (1 - sv / tank) * Math.max(0, Math.min(1, (L - sv) / Math.max(1, fn - sv)))) + Math.max(0, L - tank) * LN; };
    var L = num(h.waterNow), left = (now - num(h.waterAt)) / 36e5;
    if (!(left > 0))
        return L;
    left = Math.min(left, 24);
    var k = Math.max(.3, Math.min(1.5, num(h.waterUse) / use(L)));
    while (left > 0) {
        var t = Math.min(.25, left);
        L = Math.max(0, L - k * use(L) * t);
        left -= t;
    }
    return L;
}
function waterLevel(h, oz, all, now, wait) {
    if (h.waterNow != null && num(h.waterTank) > 0) {
        var goal_1 = num(h.waterTank), net_1 = Math.round(waterFall(h, now) + num(wait)), sv_1 = num(h.waterSv), fn_1 = num(h.waterFn), met = oz >= all, z_1 = met || net_1 >= goal_1 ? 4 : net_1 >= fn_1 ? 3 : net_1 >= sv_1 ? 2 : 1, go = function (v) { return fmt(Math.ceil(v)) + " oz to "; };
        return { lost: num(h.waterL), goal: goal_1, net: net_1, sv: sv_1, fn: fn_1, two: Math.max(sv_1, Math.min(fn_1, 2 * fn_1 - goal_1)), z: z_1, c: WZC[z_1], t: fmt(net_1), end: "full",
            name: ["", "Below survival", "Below functional", "Functional", met ? "Goal met" : "Full for now"][z_1],
            what: ["", "Can be too little for your kidneys", "Focus and mood can slip", "Focus and energy hold up", met ? "Covered today" : "You still use it up until bed"][z_1],
            next: met ? "" : z_1 === 1 ? go(sv_1 - net_1) + "survival" : z_1 === 2 ? go(fn_1 - net_1) + "functional" : go(all - oz) + "go" };
    }
    var lost = num(h.waterL), goal = Math.max(1, all - lost), net = Math.round((oz - lost) * 10) / 10, sv = num(h.waterSv), fn = num(h.waterFn), z = net >= goal ? 4 : net >= fn ? 3 : net >= sv ? 2 : net >= 0 ? 1 : 0, to = function (v) { return fmt(Math.ceil(v - net)) + " oz to "; };
    return { lost: lost, goal: goal, net: net, sv: sv, fn: fn, two: Math.max(sv, Math.min(fn, 2 * fn - goal)), z: z, c: WZC[z], t: (net < 0 ? "−" : "") + fmt(Math.abs(net)),
        name: ["Below zero", "Below survival", "Below functional", "Functional", "Goal met"][z],
        what: ["More taken away than you drank", "Can be too little for your kidneys", "Focus and mood can slip", "Focus and energy hold up", "Covered today"][z],
        next: z < 2 ? to(sv) + "survival" : z === 2 ? to(fn) + "functional" : z === 3 ? to(goal) + "goal" : "" };
}
function waterBody(x, y, h, L) {
    var f = Math.max(0, Math.min(1, L.net / L.goal)), Y = n1(160 - 156 * f), id = "w" + (++UID), line = function (v, c) { var q = n1(160 - 156 * v / L.goal); return ln(10, q, 74, q, c, 2.2, ' stroke-dasharray="6 4"'); };
    var og = function (v, a, b) { var ok = L.net >= v, c = ok ? "#7fe3c8" : L.z === 2 ? "#ffb14a" : "#ff5a4d", e = ok ? "#e6fff8" : L.z === 2 ? "#fff0d0" : "#ffd0c8"; return (b ? pa(b, "none", c, 4, ' stroke-linecap="round"') : "") + pa(a, "none", c, 6, ' stroke-linejoin="round" opacity=".35"') + pa(a, c, e, 1.6, ' stroke-linejoin="round"'); };
    return at('<svg viewBox="0 0 84 164"><defs><clipPath id="' + id + '"><path d="' + WBD + '"/></clipPath></defs>' + pa(WBD, "rgba(255,255,255,.07)") +
        (f > 0 ? '<g clip-path="url(#' + id + ')">' + rr(0, +Y, 84, 164, 0, L.c, ' opacity=".5"') + (f < 1 ? pa("M-4 " + Y + "q7 -4 14 0t14 0 14 0 14 0 14 0 14 0 14 0v5h-98z", L.c, null, 0, ' opacity=".85"') : "") + "</g>" : "") +
        pa(WBD, "none", mix(L.c, "#ffffff", .7), 2) + line(L.sv, L.net >= L.sv ? "#7fe3c8" : "#ff8a7d") + line(L.fn, L.net >= L.fn ? "#7fe3c8" : "#ffc46a") +
        og(L.fn, WBRAIN) +
        og(L.two, "M45 46c-2-3-7-2-7 2 0 4 5 6 7 9 2-3 7-5 7-9 0-4-5-5-7-2z", "M17 50c-2 5-3 11-3.5 16M67 50c2 5 3 11 3.5 16M33 101c-1.5 8-1.5 14 0 21M51 101c1.5 8 1.5 14 0 21") +
        og(L.sv, WKID) + "</svg>", x, y, h * 84 / 164, h);
}
function tf(x, y, t, o, min) { var z = o.s; while (z > min && tw(t, z, o.w || 400, F) > o.m)
    z -= .25; return tx(x, y, t, Object.assign({}, o, { s: z })); }
var waterNext = function (L, m, w) { return tw(L.next, 11, w, F) <= m ? L.next : L.next.replace(/ to .*/, " to go"); };
function waterNum(x, y, w, s, L) {
    var g = "/ " + fmt(L.goal) + " oz", gs = Math.min(13, s * .68), gw = tw(g, gs, 400, F) + 4;
    while (s > 13 && tw(L.t, s, 700, F) + gw > w)
        s -= .5;
    return tx(x, y, L.t, { s: s, w: 700, c: mix(L.c, "#ffffff", .82) }) + tx(x + tw(L.t, s, 700, F) + 4, y, g, { s: gs, c: SOFT });
}
function waterLevelPanel(x, y, w, h, L, flat) {
    var soft = mix(L.c, "#ffffff", .7), taken = "−" + fmt(L.lost) + " oz taken";
    var s = rr(x + .5, y + .5, w - 1, h - 1, 12, alpha(L.c, .12), ' stroke="' + L.c + '" stroke-opacity=".5"');
    if (flat) {
        var tall = h > 110, fh_1 = Math.min(h - 12, 80), X_1 = x + 7 + fh_1 * 84 / 164 + 6, m_1 = x + w - X_1 - 5, lh_1 = tall ? 13.8 : 14.5;
        s += waterBody(x + 7, y + (h - fh_1) / 2, fh_1, L);
        var R_1 = (tw(L.name, 11.5, 700, F) <= m_1 ? [L.name] : wrap(L.name, m_1, 12.5, 700, 2)).map(function (t) { return [t, { s: 12.5, w: 700, c: soft }]; });
        if (tall)
            wrap(L.what, m_1, 11.5, 400, 3).forEach(function (t) { return R_1.push([t, { s: 11.5, c: INK }]); });
        if (L.lost)
            R_1.push([taken, { s: 12, w: 700, c: "#ff8a7d" }]);
        if (L.next)
            R_1.push([waterNext(L, m_1, 700), { s: 12, w: 700, c: "#9fdcff" }]);
        while (R_1.length > 1 && 24 + R_1.length * lh_1 > h)
            R_1.splice(tall && R_1.length > 3 ? R_1.length - 3 : R_1.length - 1, 1);
        var Y_1 = y + (h - 20 - R_1.length * lh_1) / 2 + 17;
        s += waterNum(X_1, Y_1, m_1, 19, L);
        Y_1 += 1;
        R_1.forEach(function (r) { Y_1 += lh_1; r[1].m = m_1; s += tf(X_1, Y_1, r[0], r[1], 11); });
        return s;
    }
    var IW = w - 12, X = x + 6, small = h < 200, name = wrap(L.name, IW, 13.5, 700, small ? 1 : 2), what = wrap(L.what, IW, 12, 400, small ? 1 : 2), room = h - 9 - (L.lost ? 20 : 3) - 24 - name.length * 15 - what.length * 13.5 - (L.next ? 16 : 0) - 4, fh = Math.min(room, (w - 60) * 164 / 84), fw = fh * 84 / 164;
    var Y = y + 7 + (room - fh) / 2;
    s += waterBody(X + 2, Y, fh, L);
    var V = [[L.goal, "#9fdcff"], [L.fn, "#ffc46a"], [L.sv, "#ff8a7d"]], q = V.map(function (v) { return Y + fh * (160 - 156 * v[0] / L.goal) / 164 + (v[0] === L.goal ? 4 : 0); });
    for (var i = 1; i < 3; i++)
        if (q[i] < q[i - 1] + 15)
            q[i] = q[i - 1] + 15;
    V.forEach(function (v, i) {
        var on = L.net >= v[0], c = on ? "#7fe3c8" : v[1], lx = X + fw + 6;
        s += tx(lx, q[i] + 4.5, fmt(v[0]), { s: 13.5, w: 700, c: c });
        var nx = lx + tw(fmt(v[0]), 13.5, 700, F) + 4;
        s += on ? pa("M" + n1(nx) + " " + n1(q[i]) + "l3 3 5.500-6", "none", c, 2, ' stroke-linecap="round" stroke-linejoin="round"') : i ? at('<svg viewBox="' + (i === 1 ? "32 6 20 15" : "28 66 28 15") + '">' + pa(i === 1 ? WBRAIN : WKID, c) + "</svg>", nx, q[i] - 5.5, i === 1 ? 15 : 18, i === 1 ? 11 : 10) : tw(L.end || "goal", 11, 400, F) <= x + w - 3 - nx ? tx(nx, q[i] + 4, L.end || "goal", { s: 11, c: SOFT }) : "";
    });
    Y += fh + 2;
    if (L.lost) {
        s += rr(X, Y, IW, 17, 8.5, "rgba(255,90,77,.2)", ' stroke="#ff5a4d" stroke-opacity=".5"');
        var tl = tw(taken, 12, 700, F), tx0 = X + (IW - tl - 13) / 2;
        s += at(WDROP, tx0, Y + 3, 10, 11, { c: "#ff8a7d" }) + tx(tx0 + 13, Y + 12.8, taken, { s: 12, w: 700, c: "#ff9d92" });
        Y += 18;
    }
    Y += 22;
    s += waterNum(X, Y, IW, 22, L);
    Y += 2;
    name.forEach(function (t) { Y += 15; s += tx(X, Y, t, { s: 13.5, w: 700, c: soft }); });
    what.forEach(function (t) { Y += 13.5; s += tx(X, Y, t, { s: 12, c: INK }); });
    if (L.next)
        s += tf(X, Y + 15.5, waterNext(L, IW, 700), { s: 12, w: 700, c: "#9fdcff", m: IW }, 11);
    return s;
}
var scoreCol = function (s) { return s >= 4 ? "#6fd39b" : s >= 1 ? "#46c79a" : s === 0 ? GREY : s >= -2 ? "#F0A040" : s >= -4 ? "#F0835C" : "#F07070"; };
var SCORE = { 7: "crown", 6: "star", 5: "star", 4: "flower", 3: "flower", 2: "plant", 1: "sprout", "-1": "wilt", "-2": "wilt", "-3": "warn", "-4": "warn", "-5": "warn", "-6": "fire", "-7": "skull" };
var FOODPIC = { sat: "f", fat: "f" };
function foodRow(x) {
    var g = grad("h", [[0, "#ff9f57", .17], [1, "#ffffff", .06]]), mk = /^n-/.test(x.mk || "") ? "mix" : FOODPIC[x.mk] || x.mk;
    var s = g.d + rr(0, 0, IN, 47, 11, g.u), R = IN - 5;
    s += at(MK[mk] || MK.mix, 10, 10, 27, 27);
    if (!x.wait) {
        s += rr(R - 34, 5, 34, 37, 10, alpha(A, .18)) + PLUS(R - 17, 23.5, 6.5, A);
        hit(R - 38, 0, 43, 47, { op: "food", again: x.name, kcal: x.kcal, p: x.p, c: x.c, f: x.f }, "Add " + x.name + " again");
    }
    R -= x.wait ? 2 : 40;
    if (x.kcal >= 0) {
        var t = fmt(x.kcal);
        s += tx(R, 30, t, { s: 17, w: 700, c: "#ffb37a", a: "end" });
        R -= tw(t, 17, 700, F) + 7;
    }
    if (x.score != null) {
        var t = (x.score > 0 ? "+" : x.score < 0 ? "−" : "") + Math.abs(x.score), i = SCORE[x.score], w = tw(t, 13, 700, F) + (i ? 15 : 0) + 11, c = scoreCol(x.score);
        s += rr(R - w, 13, w, 21, 7, alpha(c, .2)) + (i ? at('<svg viewBox="0 0 16 16">' + RIC[i] + "</svg>", R - w + 5, 17, 13, 13, { c: c }) : "") + tx(R - 6, 28, t, { s: 13, w: 700, c: c, a: "end" });
        R -= w + 6;
    }
    var m = R - 46;
    s += tx(45, 20, x.name, { s: 14, w: 700, m: m });
    var X = 45;
    var put = function (t, o) { if (X + tw(t, o.s, o.w || 400, F) > 45 + m)
        return; s += tx(X, 37, t, o); X += tw(t, o.s, o.w || 400, F) + 6; };
    if (x.sub)
        put(fit(x.sub, m, 12.2), { s: 12.2, c: SOFT });
    if (x.p >= 0) {
        put("P " + fmt(x.p), { s: 12.2, w: 700, c: "#6B9CEC" });
        put("C " + fmt(x.c), { s: 12.2, w: 700, c: "#E8BD34" });
        put("F " + fmt(x.f), { s: 12.2, w: 700, c: "#EE77AE" });
    }
    return s;
}
function streakBtn(x, y, w, h, o) {
    var t = tierOf(o.n), c = t ? FIREC[t] : ["#39424d", "#6b7480", "#9aa4b1"], sh = t ? mix(c[0], "#05070c", .22) : null;
    var s = rr(x, y, w, h, 11, t ? mix(c[0], "#0b0f16", o.smo ? .12 : .3) : "rgba(255,255,255,.08)");
    if (t)
        s += clip(x, y, w, h, 11, at('<svg viewBox="0 0 200 100">' + (o.smo ? smoulderHTML(t) : fireHTML(t)) + "</svg>", x - 2, y + h * (o.smo ? -.3 : .12), w + 4, h * (o.smo ? 1.3 : .88), { flat: 1 }));
    s += rr(x + .75, y + .75, w - 1.5, h - 1.5, 10.5, "none", ' stroke="' + (o.on ? "#46d3b5" : o.smo ? mix(c[1], "#3a3634", .5) : c[1]) + '" stroke-width="1.5"');
    var ix = o.tight ? 25 : 36;
    s += o.tight ? at(o.ic, x + 4, y + h / 2 - 9.5, 19, 19) : at(o.ic, x + 7, y + h / 2 - 12, 24, 24);
    var T = function (Y, v, q) { return (sh ? '<g stroke="' + sh + '" stroke-width="3" stroke-linejoin="round" opacity=".85">' + tx(x + ix, Y, v, Object.assign({}, q, { c: sh })) + "</g>" : "") + tx(x + ix, Y, v, q); }, m = w - ix - 4 - (o.on ? 15 : 0);
    s += T(y + h / 2 - 2.5, o.top || daysOf(o.n || 0, o.tight && (o.n > 99 || o.on || !o.left)), { s: 14.5, w: 700, c: "#fff", m: m }) + T(y + h / 2 + 12, o.label, { s: 11.5, w: 500, c: "#fff", m: w - ix - (o.tight ? 2 : 4) });
    if (o.on)
        s += ci(x + w - 12, y + 12, 7.5, "#46d3b5") + pa("M" + n1(x + w - 15.5) + " " + (y + 12) + "l2.6 2.6 4.6-5", "none", "#04211b", 2, ' stroke-linecap="round" stroke-linejoin="round"');
    else if (o.n && !o.left)
        s += ci(x + w - 12, y + 12, 7.5, "#ffd23a") + tx(x + w - 12, y + 16.3, "!", { s: 12, w: 900, c: "#2b1f00", a: "middle" });
    hit(x, y, w, h, o.act, o.say);
    return s;
}
var daysOf = function (n, short) { return n + (short ? " d" : n === 1 ? " day" : " days"); };
function suppTile(x, y, w, h, o) {
    var t = tierOf(o.n), c = t ? FIREC[t] : ["#39424d", "#6b7480", "#9aa4b1"], sh = t ? mix(c[0], "#05070c", .22) : null, X = x + w / 2;
    var s = rr(x, y, w, h, 11, t ? mix(c[0], "#0b0f16", o.smo ? .12 : .3) : "rgba(255,255,255,.08)");
    if (t)
        s += clip(x, y, w, h, 11, at('<svg viewBox="0 0 200 100">' + (o.smo ? smoulderHTML(t) : fireHTML(t)) + "</svg>", x - 2, y + h * (o.smo ? -.2 : .3), w + 4, h * (o.smo ? 1.2 : .7), { flat: 1 }));
    s += rr(x + .75, y + .75, w - 1.5, h - 1.5, 10.5, "none", ' stroke="' + (o.on ? "#46d3b5" : o.smo ? mix(c[1], "#3a3634", .5) : c[1]) + '" stroke-width="1.5"') + at(o.ic, X - 11 - (o.on || (o.n && !o.left) ? 5 : 0), y + 4, 22, 22);
    var T = function (Y, v, q) { q.a = "middle"; q.m = w - 3; return (sh ? '<g stroke="' + sh + '" stroke-width="3" stroke-linejoin="round" opacity=".85">' + tx(X, Y, v, Object.assign({}, q, { c: sh })) + "</g>" : "") + tx(X, Y, v, q); };
    s += T(y + 37.5, daysOf(o.n, o.n > 99), { s: 12.3, w: 700, c: "#fff" }) + T(y + 49.5, o.label, { s: 11, w: 500, c: "#fff" });
    if (o.on)
        s += ci(x + w - 9.5, y + 9.5, 6.5, "#46d3b5") + pa("M" + n1(x + w - 12.6) + " " + (y + 9.6) + "l2.3 2.3 4-4.4", "none", "#04211b", 1.8, ' stroke-linecap="round" stroke-linejoin="round"');
    else if (o.n && !o.left)
        s += ci(x + w - 9.5, y + 9.5, 6.5, "#ffd23a") + tx(x + w - 9.5, y + 13.4, "!", { s: 11, w: 900, c: "#2b1f00", a: "middle" });
    hit(x, y, w, h, o.act, o.say);
    return s;
}
function splitParts(total, lines, share) {
    var pr = lines.map(function (l) { return l.p != null && isFinite(+l.p) && +l.p >= 0 ? +l.p : null; }), known = pr.filter(function (v) { return v != null; }), sum = known.reduce(function (a, v) { return a + v; }, 0), avg = known.length && sum > 0 ? sum / known.length : 1;
    var w = pr.map(function (v) { return sum > 0 ? (v == null ? avg : v) : 1; }), all = w.reduce(function (a, v) { return a + v; }, 0), mine = all > 0 ? w.reduce(function (a, v, i) { return a + v * share[i]; }, 0) / all : 1, food = Math.round(total * mine * 100) / 100;
    return { food: food, gift: Math.round((total - food) * 100) / 100 };
}
var WHO = [["Mine", 1, "#46d3b5", "#04211b"], ["Half", .5, "#ffd166", "#2b1f00"], ["Theirs", 0, "#ff8fc4", "#34081f"]];
function shareRow(name, sub, v, w, actOf) {
    var cur = v === 1 ? 0 : v === 0 ? 2 : 1, bw = [47, 43, 55], R = w - 145;
    var s = rr(0, 2, 4, 40, 2, WHO[cur][2]), X = R;
    s += tx(12, 19, name, { s: 14, w: 700, m: R - 20 }) + tx(12, 35, sub, { s: 12.5, c: SOFT, m: R - 20 });
    s += rr(R + .5, 2.5, 144, 39, 10, "none", ' stroke="#ffffff" stroke-opacity=".25"');
    WHO.forEach(function (q, i) { if (i === cur)
        s += rr(X + 1, 3, bw[i] - 2, 38, 9, q[2]);
    else if (i && i - 1 !== cur)
        s += ln(X, 6, X, 38, "#ffffff", 1, ' opacity=".18"'); s += tx(X + bw[i] / 2, 26.8, q[0], { s: 13, w: 700, a: "middle", c: i === cur ? q[3] : "#d3d8df" }); hit(X, 0, bw[i], 44, actOf(q[1]), q[0] + ": " + name); X += bw[i]; });
    return s;
}
function row(h, f, gap) { var o = O, t = HITS; HITS = []; var s = f(), r = { h: h + (gap == null ? 5 : gap), s: s, hits: HITS }; O = o; HITS = t; return r; }
function health(D) {
    begin("health");
    var w = D.w || {}, h = w.h || {}, H = D.H;
    var y = frame("health", D, "HEALTH");
    var gone = {};
    pend(D, "ask").forEach(function (e) { return gone[e.ask] = 1; });
    var asks = (h.asks || []).filter(function (a) { return a && !gone[a.id]; }), rc = asks.filter(function (a) { return a.k === "r"; })[0], q = asks.filter(function (a) { return a.k !== "r"; })[0], a = asks[0];
    if (a && a.k === "r")
        return receipt(D, a, y, asks.length);
    var T = { cal: [num(h.kcal), num(h.kcalT)], p: [num(h.p), num(h.pT)], c: [num(h.c), num(h.cT)], f: [num(h.f), num(h.fT)], na: [num(h.na), num(h.naL, 2300)], caf: [num(h.caf), num(h.cafL, 400)] }, B = h.bars || {}, add = { cal: 0, p: 0, c: 0, f: 0 };
    pend(D, "food").forEach(function (e) { if (e.kcal != null) {
        add.cal += num(e.kcal);
        add.p += num(e.p);
        add.c += num(e.c);
        add.f += num(e.f);
    } });
    var bar = function (k) {
        var t = T[k], b = (B[k] || []).slice(), none = !b.length;
        if (none)
            b.push(0, 0, 0, 0, 0, 0, 1);
        if (add[k])
            t[0] += add[k];
        if ((none || add[k]) && t[1] > 0) {
            var end = Math.max(t[0], t[1]);
            b[0] = t[0] / end;
            b[6] = t[1] / end;
        }
        if (none)
            b[2] = b[0] >= .9 && b[6] >= .95 ? 1 : 0;
        return b;
    };
    var oz = num(h.water), wait = 0;
    pend(D, "water").forEach(function (e) { oz += num(e.oz); wait += num(e.oz); });
    var goal = num(h.waterG, 100) || 100, size = num(h.bottle, 40) || 40;
    var bars = [["cal", "calories", "Calories", ""], ["p", "protein", "Protein", " g"], ["c", "carbs", "Carbs", " g"], ["f", "fat", "Fat", " g"]].concat(h.na == null ? [] : [["na", "sodium", "Sodium", " mg"]], [["caf", "caffeine", "Caffeine", " mg"]]).map(function (k) { var b = bar(k[0]), t = T[k[0]]; return { k: k[1], l: k[2], v: fmt(Math.round(t[0])) + (t[1] > 0 ? " / " + fmt(Math.round(t[1])) : "") + k[3], b: b }; });
    var foot = 108, need = q ? 168 : 0;
    var nb = q ? 2 : bars.length;
    if (nb === 6 && H - PAD - foot - y - nb * 44 - 30 < 96) {
        bars.splice(4, 1);
        nb = 5;
    }
    while (nb > 2 && H - PAD - foot - y - nb * 44 - 30 - need < 52)
        nb--;
    var flat = nb < 4, L = h.waterL == null || !num(h.waterSv) ? null : waterLevel(h, oz, goal, num(D.now.ts), wait), ww = L ? (flat ? 148 : 114) : flat ? 128 : 90, bw = IN - 12 - ww;
    for (var i = 0; i < nb; i++)
        O += foodBar(PAD, y + i * 44, bw, bars[i].k, bars[i].l, bars[i].v, bars[i].b);
    O += L ? waterLevelPanel(W - PAD - ww, y, ww, nb * 44 - 6, L, flat) : waterPanel(W - PAD - ww, y, ww, nb * 44 - 6, oz, goal, size, flat);
    y += nb * 44;
    if (q)
        y = question(D, q, y, asks.length);
    var left = T.cal[1] > 0 ? (T.cal[0] < T.cal[1] ? fmt(Math.round(T.cal[1] - T.cal[0])) + " kcal" + (T.p[1] > T.p[0] ? ", " + fmt(Math.round(T.p[1] - T.p[0])) + " g protein" : "") + " left" : T.p[1] > T.p[0] ? fmt(Math.round(T.p[1] - T.p[0])) + " g protein left" : "Calorie goal reached") : "";
    y += 18;
    O += h5(PAD, y, "TODAY’S FOOD") + tx(W - PAD, y, left, { s: 13, c: SOFT, a: "end", m: 200 });
    y += 7;
    var rows = [], today = {};
    pend(D, "photo").forEach(function () { return rows.push(row(47, function () { return foodRow({ name: "Photo", kcal: -1, p: -1, sub: "read when the Tracker opens", mk: "mix", wait: 1 }); })); });
    pend(D, "food").forEach(function (e) { return rows.push(row(47, function () { return foodRow({ name: String(e.text || ""), kcal: e.kcal != null ? num(e.kcal) : -1, p: e.kcal != null ? num(e.p) : -1, c: num(e.c), f: num(e.f), sub: "waiting to sync", mk: "mix", wait: 1 }); })); });
    var ap = function (s) { return /^\d{1,2}:\d{2}$/.test(s || "") ? clock(+s.split(":")[0] * 60 + +s.split(":")[1], 1) : ""; };
    (h.foods || []).slice().reverse().forEach(function (x) { today[String(x[0]).toLowerCase()] = 1; rows.push(row(47, function () { return foodRow({ name: x[0], kcal: num(x[1], -1), sub: ap(x[2]) || x[6], p: num(x[3], -1), c: num(x[4]), f: num(x[5]), score: typeof x[8] === "number" ? x[8] : null, mk: x[9] || "mix" }); })); });
    if (!rows.length)
        rows.push(row(24, function () { return tx(4, 16, "Nothing logged yet today", { s: 13.5, c: GREY }); }));
    var cm = (h.common || []).filter(function (x) { return !today[String(x[0]).toLowerCase()]; });
    if (cm.length) {
        rows.push(row(20, function () { return h5(0, 14, "YOU EAT THESE A LOT"); }, 2));
        cm.forEach(function (x) { return rows.push(row(47, function () { return foodRow({ name: x[0], kcal: num(x[1], -1), sub: x[7] >= 2 ? x[7] + "×" : x[5], p: num(x[2], -1), c: num(x[3]), f: num(x[4]), score: typeof x[6] === "number" ? x[6] : null, mk: x[8] || "mix" }); })); });
    }
    var list = { x: PAD, y: y, w: IN, h: Math.max(40, H - PAD - foot - y), rows: rows };
    var Y = H - PAD - 102, X = PAD;
    [[.25, "+¼"], [.5, "+½"], [1, "+1"]].forEach(function (b) { O += btn(X, Y, 53, 40, b[1], { bg: "rgba(91,179,240,.16)", bd: "rgba(91,179,240,.36)", c: "#8fd0f8", s: 14.5, pw: 12, pic: function (px, py) { return bottle(px, py - 14, 12, b[0]); } }, { op: "water", oz: Math.round(size * b[0] * 10) / 10 }, "Add " + fmt(size * b[0]) + " oz of water"); X += 58; });
    O += btn(X, Y, 104, 40, "Food", { bg: A, c: "#12161b", s: 14.5, pw: 12, pic: function (px, py) { return PLUS(px + 6, py, 5.5, "#12161b", 2.2); } }, { open: "food" }, "Add food");
    X += 109;
    O += btn(X, Y, W - PAD - X, 40, "", { bg: alpha(A, .18), bd: alpha(A, .4), pic: cam(A), pw: 22 }, { open: "food", camera: 1 }, "Photo of food or a receipt");
    var smo = function (k, on) { return !on && (h.sm || []).indexOf(k) >= 0; };
    Y += 46;
    var last = function (k) { var l = pend(D, "supps").filter(function (e) { return (!e.which && k !== "fb" && k !== "crm") || e.which === k || (e.which === "vit" && (k === "mv" || k === "vd")) || (k === "crm" && e.which === "cr5"); }); return l.length ? l[l.length - 1] : null; };
    var n0 = h.cr == 1, pc = last("cr"), nt = pc ? pc.on !== false : n0, a0 = h.crA == 1, pm = last("crm"), am = pm ? pm.on !== false : a0, any = am || nt, v0 = h.vit == 1, pv = last("vit"), v1 = pv ? pv.on !== false : v0;
    var bump = function (n, was, now) { return Math.max(0, num(n) + (now && !was ? 1 : was && !now ? -1 : 0)); }, all = bump(h.crT == null ? h.crS : h.crT, a0 || n0, any), cl = any ? 1 : num(h.crL, 1);
    var apart = h.vd != null, vw = apart ? 156 : 98, cx = PAD + vw + 5, cw = IN - vw - 5, bw2 = (cw - 5) / 2, vn = bump(h.vitS, v0, v1);
    if (apart)
        [["mv", "Centrum", "Centrum Men", v0, h.vitS, h.vitL], ["vd", "Vit D", "Vitamin D gummies", h.vd == 1, h.vdS, h.vdL], ["fb", "Fiber", "Fiber gummies", h.fb == 1, h.fbS, h.fbL]].forEach(function (b, i) {
            var p = last(b[0]), on = p ? p.on !== false : b[3], n = bump(b[4], b[3], on);
            O += suppTile(PAD + i * 53, Y, 50, 56, { n: n, on: on, smo: smo(b[0], on), left: b[5] == null ? 1 : num(b[5]), label: b[1], ic: CK[b[0]](true), act: { op: "supps", which: b[0], on: !on }, say: b[2] + ", " + n + "-day streak" });
        });
    else
        O += streakBtn(PAD, Y, vw, 56, { n: vn, on: v1, smo: smo("mv", v1), left: h.vitL == null ? 1 : h.vitL, label: "Vitamins", ic: VITIC(true), act: { op: "supps", which: "vit", on: !v1 }, say: "Vitamins, " + vn + "-day streak" });
    var t = tierOf(all), cold = smo("crT", any), fc = t ? FIREC[t] : ["#39424d", "#6b7480", "#9aa4b1"], lab = !all ? "Creatine streak" : all + (cl <= 0 ? "-day creatine · tonight" : "-day creatine streak");
    O += (cold ? at(flame(0, [mix(fc[0], "#2a2422", .5), fc[0], fc[1]]), cx + 2, Y + 6, 9, 8) + pa("M" + n1(cx + 6.5) + " " + n1(Y + 5) + "c-3-2 2.5-3-.5-6", "none", "#b4bcc6", 1.3, ' stroke-linecap="round" opacity=".7"') : at(flame(0, [fc[0], fc[1], fc[2] || "#ffffff"]), cx + 1, Y, 11, 14)) + tx(cx + 16, Y + 11.5, lab, { s: 12.5, w: 700, c: t ? mix(fc[2] || fc[1], "#ffffff", .45) : SOFT, m: cw - 18 });
    [["crm", "5 g", "Morning", am, "Morning creatine, 5 grams, with brushing"], ["cr", (num(h.crG, 10) || 10) + " g", "Night", nt, "Night creatine, 10 grams, with brushing"]].forEach(function (b, i) {
        O += streakBtn(cx + i * (bw2 + 5), Y + 17, bw2, 39, { n: all, top: b[1], on: b[3], smo: cold, left: cl, label: b[2], tight: apart, ic: CK.cr(true), act: { op: "supps", which: b[0], on: !b[3] }, say: b[4] });
    });
    return { svg: done(), hits: HITS, list: list };
}
function question(D, a, y, n) {
    var L = wrap(a.q || "What is this?", IN - 24, 16, 700, 2), op = (a.o || []).slice(0, 4), rowsN = Math.ceil(op.length / 2), h = 22 + L.length * 19 + 10 + rowsN * 50 + 34, g = grad("d", [[0, "#ffd166", .2], [1, "#ffd166", .07]]);
    y += 2;
    O += g.d + rr(PAD + .5, y + .5, IN - 1, h - 1, 14, g.u, ' stroke="#ffd166"');
    var Y = y + 24;
    L.forEach(function (t) { O += tx(PAD + 12, Y, t, { s: 16, w: 700 }); Y += 19; });
    O += tx(PAD + 12, Y - 1, (a.g ? "From your photo (" + a.g + "). " : "From your photo. ") + "Not logged yet." + (n > 1 ? " " + (n - 1) + " more after this." : ""), { s: 13, c: SOFT, m: IN - 24 });
    Y += 8;
    op.forEach(function (o, i) { var one = op.length % 2 && i === op.length - 1, w = one ? IN - 24 : (IN - 30) / 2, X = PAD + 12 + (i % 2) * (w + 6); O += rr(X + .5, Y + .5, w - 1, 43, 11, "rgba(255,255,255,.13)", ' stroke="#ffffff" stroke-opacity=".24"') + tx(X + w / 2, Y + (o[1] != null ? 19 : 27), o[0], { s: 14.5, w: 700, a: "middle", m: w - 12 }) + (o[1] != null ? tx(X + w / 2, Y + 35, fmt(o[1]) + " kcal", { s: 12.5, a: "middle", c: SOFT }) : ""); hit(X, Y, w, 44, { op: "ask", ask: a.id, pick: i, label: o[0] }, o[0]); if (i % 2 || one)
        Y += 50; });
    if (op.length && op.length % 2 === 0) { }
    var cw = (IN - 12) / 3;
    [["Type an answer", { open: "ask", ask: a.id, q: a.q }], ["Use best guess", { op: "ask", ask: a.id, guess: 1 }], ["Don’t log it", { op: "ask", ask: a.id, drop: 1 }]].forEach(function (t, i) { var X = PAD + 6 + i * cw; O += tx(X + cw / 2, Y + 20, t[0], { s: 13.5, w: 700, c: "#ffd166", a: "middle", m: cw - 6 }); hit(X, Y - 4, cw, 38, t[1], t[0]); });
    return y + h + 2;
}
function payRow(x, y, w, act, hi) {
    var c = [["My card", "Self"], ["Mom", "Mom"], ["Dad", "Dad"], ["Cash", "Cash"]], bw = (w - 15) / 4;
    c.forEach(function (p, i) { var on = hi ? hi === p[1] : i === 0; O += btn(x + i * (bw + 5), y, bw, 42, p[0], { s: 14, bg: on ? A : "rgba(255,255,255,.12)", c: on ? "#12161b" : INK }, act(p[1]), "Save, paid with " + p[0]); });
}
function receipt(D, a, y, n) {
    var ui = ((D.ui || {}).ask || {})[a.id] || {}, lines = (a.i || []).map(function (x) { return ({ n: x[0], p: x[1], k: x[2], q: x[3], o: x[4] }); }), sh = lines.map(function (l, i) { return ui.sh && ui.sh[i] != null ? +ui.sh[i] : 1; }), pk = ui.pk || {}, H = D.H, B = H - PAD + 2;
    var g = grad("d", [[0, "#ffd166", .2], [1, "#ffd166", .07]]);
    O += g.d + rr(PAD + .5, y + .5, IN - 1, B - y - 1, 14, g.u, ' stroke="#ffd166"');
    O += tx(PAD + 12, y + 24, (a.s || "Receipt") + (num(a.t) ? " · " + usd(a.t) : ""), { s: 16, w: 700, m: IN - 24 - (n > 1 ? 60 : 0) }) + (n > 1 ? tx(W - PAD - 12, y + 24, "1 of " + n, { s: 12.5, c: "#ffd166", a: "end" }) : "") + tx(PAD + 12, y + 41, "Tap whose each item was. Only yours counts as food.", { s: 12.5, c: SOFT, m: IN - 18 });
    var rows = lines.map(function (l, i) {
        var ask = l.o && l.o.length && sh[i] > 0;
        return row(ask ? 94 : 44, function () {
            var s = shareRow(l.n, [l.p != null ? usd(l.p) : "", sh[i] ? fmt(Math.round(l.k * sh[i])) + " kcal" : "0 kcal"].filter(Boolean).join(" · "), sh[i], IN - 20, function (v) { return ({ op: "askset", ask: a.id, i: i, v: v, n: lines.length }); });
            if (ask) {
                s += tx(12, 58, l.q, { s: 12.5, c: "#ffd166", m: IN - 40 });
                var bw_1 = (IN - 32 - 5 * (l.o.length - 1)) / l.o.length;
                l.o.forEach(function (t, j) { var on = pk[i] === j; s += btn(12 + j * (bw_1 + 5), 64, bw_1, 28, t, { s: 12.5, r: 8, bg: on ? "#ffd166" : "rgba(255,255,255,.12)", c: on ? "#2b1f00" : INK }, { op: "askset", ask: a.id, i: i, pk: j, n: lines.length }, t); });
            }
            return s;
        }, 8);
    });
    var P = splitParts(num(a.t), lines, sh), money = num(a.t) > 0, fy = B - (money ? 152 : 58);
    var list = { x: PAD + 10, y: y + 50, w: IN - 20, h: Math.max(40, fy - y - 54), rows: rows, rw: IN - 20 };
    if (money) {
        O += ic("MI_Food", PAD + 12, fy + 2, 24) + tx(PAD + 41, fy + 19, "Food", { s: 14.5 }) + tx(PAD + 78, fy + 19, usd(P.food), { s: 15, w: 700 }) + ic("MI_Gifts", PAD + 162, fy + 2, 24) + tx(PAD + 191, fy + 19, "Gifts", { s: 14.5 }) + tx(PAD + 228, fy + 19, usd(P.gift), { s: 15, w: 700 });
        O += tx(PAD + 12, fy + 42, "Tax and tip are split the same way.", { s: 12.5, c: SOFT }) + h5(PAD + 12, fy + 62, "TAP HOW YOU PAID TO SAVE", "#ffd166");
        payRow(PAD + 10, fy + 69, IN - 20, function (c) { return ({ op: "ask", ask: a.id, pay: c, send: 1 }); }, a.p && a.p !== "skip" ? a.p : "");
    }
    else
        O += btn(PAD + 10, fy + 2, IN - 20, 42 - 8, "Save my part", { bg: A, c: "#12161b", s: 14 }, { op: "ask", ask: a.id, pay: "skip", send: 1 });
    var Y = B - 20;
    [["Don’t add to Money", { op: "ask", ask: a.id, pay: "skip", send: 1 }], ["Don’t log it", { op: "ask", ask: a.id, drop: 1 }]].forEach(function (t, i) { if (!money && !i)
        return; var c = PAD + IN * (i ? .75 : .25); O += tx(c, Y + 4, t[0], { s: 13.5, w: 700, c: "#ffd166", a: "middle" }); hit(c - 74, Y - 18, 148, 36, t[1], t[0]); });
    return { svg: done(), hits: HITS, list: list };
}
var BANK = '<svg viewBox="0 0 64 64"><path d="M6 24L32 8l26 16z" fill="#f2c14e" stroke="#6a4a0a" stroke-width="1.5"/><rect x="8" y="24" width="48" height="4" fill="#d9a82e"/>' + [14, 24, 34, 44].map(function (x) { return '<rect x="' + x + '" y="29" width="6" height="20" fill="#e8c46a" stroke="#6a4a0a"/>'; }).join("") + '<rect x="6" y="50" width="52" height="6" rx="1" fill="#d9a82e" stroke="#6a4a0a"/><circle cx="32" cy="18" r="4" fill="#fff3c4"/><text x="32" y="20.5" font-size="6" text-anchor="middle" fill="#6a4a0a" font-family="monospace" font-weight="700">$</text></svg>';
var PIGP = "M10 34c0-12 10-19 22-19s20 6 22 13l5 1v9l-5 2c-2 4-5 7-9 9v6h-7v-4H26v4h-7v-6c-6-3-9-8-9-14z";
var PIG = function (p) { var y = n1(46 - 30 * Math.max(0, Math.min(1, p))), id = "pg" + (++UID); return '<svg viewBox="0 0 64 64"><defs><clipPath id="' + id + '"><path d="' + PIGP + '"/></clipPath></defs><path d="' + PIGP + '" fill="#ff9ec4" stroke="#7a2a4a" stroke-width="1.6"/><g clip-path="url(#' + id + ')"><rect x="0" y="' + y + '" width="64" height="64" fill="#f2c14e" opacity=".92"/><path d="M0 ' + y + ' q8 -2.5 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#fff3c4" stroke-width="1.2"/></g><path d="M18 17l-3-7 9 4" fill="#ff7aaa" stroke="#7a2a4a" stroke-width="1.4"/><circle cx="44" cy="27" r="1.8" fill="#3a1020"/><ellipse cx="57" cy="33.5" rx="2.6" ry="3.6" fill="#ff7aaa" stroke="#7a2a4a"/><rect x="26" y="14" width="10" height="2.4" rx="1.2" fill="#3a1020"/><circle cx="31" cy="8" r="4.5" fill="#f2c14e" stroke="#6a4a0a"/></svg>'; };
var CARD = function (c) { return '<svg viewBox="0 0 34 22"><rect x=".5" y=".5" width="33" height="21" rx="3" fill="' + c + '" stroke="#1a1204"/><rect x="0" y="5" width="34" height="3.5" fill="#1a1204" opacity=".7"/><rect x="4" y="12" width="7" height="5" rx="1" fill="#fff3c4" opacity=".85"/><path d="M15 15h12" stroke="#1a1204" stroke-width="1.2" opacity=".5"/></svg>'; };
function gauge(x, y, w, bal, min, buf) {
    var top = Math.max(bal * 1.15, min * 3, 1), X = function (v) { return Math.max(0, Math.min(300, v / top * 300)); };
    var o = rr(X(min), 4, X(min + buf) - X(min), 22, 0, "#f2a65a", ' fill-opacity=".2"');
    for (var i = 0; i < 27; i++) {
        var q = 6 + i * 11;
        if (q > X(bal))
            break;
        o += '<ellipse cx="' + q + '" cy="21" rx="5" ry="2" fill="#a8791a"/><ellipse cx="' + q + '" cy="19" rx="5" ry="2" fill="#f2c14e" stroke="#6a4a0a" stroke-width=".6"/>' + (i % 3 === 0 ? '<ellipse cx="' + q + '" cy="16" rx="5" ry="2" fill="#ffd76a" stroke="#6a4a0a" stroke-width=".6"/>' : "");
    }
    return at('<svg viewBox="0 8 300 18">' + o + ln(X(min), 9, X(min), 26, "#ff7a6a", 2.4) + "</svg>", x, y, w, w * 18 / 300);
}
function effect(k, dir, type, card, amt) {
    amt = Math.abs(amt);
    if (k === "savings")
        return type === "To savings" ? amt : type === "From savings" ? -amt : 0;
    if (k === "cash") {
        if (type === "ATM withdrawal")
            return amt;
        if (type === "Cash deposit")
            return -amt;
        if (dir === "move")
            return 0;
        return card === "Cash" ? (dir === "in" ? amt : -amt) : 0;
    }
    if (type === "To savings" || type === "ATM withdrawal")
        return -amt;
    if (type === "From savings" || type === "Cash deposit")
        return amt;
    if (dir === "move")
        return 0;
    if (dir === "in")
        return card === "Cash" ? 0 : amt;
    return card === "Self" ? -amt : 0;
}
var tri = function (x, y, up, c, s) { s = s || 4; return pa(up ? "M" + n1(x) + " " + n1(y + s * .8) + "h" + s * 2 + "l-" + s + "-" + n1(s * 1.6) + "z" : "M" + n1(x) + " " + n1(y - s * .8) + "h" + s * 2 + "l-" + s + " " + n1(s * 1.6) + "z", c); };
function change(x, y, v, s) { if (v == null || Math.abs(v) < .005)
    return ""; var t = usd(v), c = v > 0 ? "#7fe0a0" : "#ff9a8a"; return tx(x, y, t, { s: s, w: 700, f: FM, c: c, a: "end" }) + tri(x - tw(t, s, 700, FM) - 13, y - s * .34, v > 0, c); }
var torn = function (x, y, w, c) { var d = "M" + x + " " + y + "h" + n1(w) + "v10"; var n = Math.max(1, Math.floor(w / 12)), q = w / n / 2; for (var i = 0; i < n; i++)
    d += "l-" + n1(q) + " 3.4l-" + n1(q) + " -3.4"; return pa(d + "z", c); };
function moneyView(D) {
    begin("money");
    var m = (D.w || {}).m || {}, H = D.H;
    var y = frame("money", D, "MONEY");
    var P = pend(D, "money"), acc = {};
    (m.acc || []).forEach(function (a) { return acc[a.k] = a; });
    var SP = { Food: 1, Supplies: 1, Gifts: 1, Fun: 1, Bill: 1 };
    (m.cats || []).forEach(function (c) { return SP[c] = 1; });
    var spent = num(m.spent);
    var by = { Mom: 0, Dad: 0, Cash: 0 };
    P.forEach(function (e) { if (e.dir === "out" && SP[e.type]) {
        spent += num(e.amount);
        if (by[e.card] != null)
            by[e.card] += num(e.amount);
    } });
    var pe = function (k) { return P.reduce(function (s, e) { return s + effect(k, e.dir, e.type || "", e.card || "", num(e.amount)); }, 0); }, lab = function (x, y, t) { return h5(x, y, t, "#e6cf95"); }, BIG = "#fff3cf";
    var ck = acc.checking, sv = acc.savings, cs = acc.cash, tight = H < 440;
    if (ck) {
        var has = ck.bal != null, p = pe("checking"), bal = num(ck.bal) + p, min = num(ck.min), room = bal - min, c = !has || room > num(ck.buffer) ? BIG : room < 0 ? "#ff8a7a" : "#ffb35a";
        O += at(BANK, PAD + 1, y + 12, 46, 46) + lab(PAD + 59, y + 11, "CHECKING") + (has && ck.chg != null ? change(W - PAD, y + 11.5, num(ck.chg) + p, 14) : "");
        O += tx(PAD + 59, y + 37, has ? (p ? "≈" : "") + (bal < 0 ? "−" : "") + usd(bal) : "Not set", { s: 24, w: 700, f: FM, c: c, m: IN - 60 });
        if (has)
            O += gauge(PAD + 59, y + 42, IN - 59, bal, min, num(ck.buffer)) + tx(PAD + 59, y + 72, room < 0 ? usd(room) + " below your " + usd(min, 0) + " minimum" : usd(room, 0) + " above your " + usd(min, 0) + " minimum", { s: 13, c: "#d8cdae", m: IN - 60 });
        y += 80;
    }
    if (!tight || H > 380) {
        var bw_2 = (IN - 8) / 2, cd_1 = m.cardSpend || {};
        [["Mom", "#ff8fc4"], ["Dad", "#6e9fea"]].forEach(function (q, i) { var X = PAD + i * (bw_2 + 8), v = num((cd_1[q[0]] || [])[0]) + by[q[0]]; O += rr(X, y, bw_2, 34, 9, "rgba(242,193,78,.1)") + at(CARD(q[1]), X + 9, y + 7, 30, 20) + tx(X + 47, y + 22, q[0], { s: 14 }) + tx(X + bw_2 - 9, y + 22, usd(v, 0), { s: 14.5, w: 700, f: FM, a: "end", c: BIG }); });
        y += 42;
    }
    if (sv || cs) {
        var X2 = PAD + 178;
        if (sv) {
            var bal = num(sv.bal) + pe("savings"), g = num(sv.goal), f = g > 0 ? bal / g : 0;
            O += at(PIG(f), PAD + 3, y + 3, 42, 42) + lab(PAD + 54, y + 12, "SAVINGS") + (g > 0 ? tx(X2 - 12, y + 12.5, Math.round(f * 100) + "%", { s: 14, w: 700, f: FM, c: "#7fe0a0", a: "end" }) : "") + tx(PAD + 54, y + 33, sv.bal == null ? "–" : usd(bal, 0), { s: 19, w: 700, f: FM, c: BIG, m: 114 }) + tx(PAD + 54, y + 48, g > 0 ? "of " + usd(g, 0) : "", { s: 13, c: "#d8cdae" });
        }
        if (cs) {
            var bal = num(cs.bal) + pe("cash"), sp = num(cs.spent) + by.Cash;
            O += at(WALLET(bal <= 0 ? 0 : bal < 20 ? 1 : bal < 60 ? 2 : bal < 120 ? 3 : 5), X2 + 4, y + 3, 42, 42) + lab(X2 + 54, y + 12, "CASH") + tx(X2 + 54, y + 33, cs.bal == null ? "–" : (bal < 0 ? "−" : "") + usd(bal, 0), { s: 19, w: 700, f: FM, c: bal < 0 ? "#ff8a7a" : BIG, m: W - PAD - X2 - 54 }) + tx(X2 + 54, y + 48, usd(sp, 0) + " spent", { s: 13, c: "#d8cdae" });
        }
        y += 57;
    }
    var prev = num(m.spentPrev), mx = Math.max(spent, prev, 1), tears = !tight, rh = tears ? 70 : 32, pm = m.prevMonth ? MON[+String(m.prevMonth).slice(5, 7) - 1].slice(0, 3) : "Last";
    O += rr(PAD, y, IN, rh, 11, "rgba(242,193,78,.09)") + lab(PAD + 11, y + 21, "SPENT THIS MONTH") + tx(W - PAD - 11, y + 22.5, usd(spent), { s: 19, w: 700, f: FM, a: "end", c: BIG });
    if (tears) {
        var tw1 = IN - 22 - 36;
        O += tx(PAD + 11, y + 43, "Now", { s: 12.5, c: "#d8cdae" }) + torn(PAD + 47, y + 33, Math.max(8, spent / mx * tw1), "#f2c14e") + tx(PAD + 11, y + 60, pm, { s: 12.5, c: "#d8cdae" }) + torn(PAD + 47, y + 50, Math.max(8, prev / mx * tw1), "#8a7748");
    }
    y += rh + 5;
    var rows = [], rec = function (t, src, sub, v, wait) { return row(42, function () { var a = (v > 0 ? "+" : "−") + usd(v), aw = tw(a, 15, 700, FM); return ic(GFX["MI_" + t] ? "MI_" + t : v > 0 ? "MI_Other income" : "MI_Supplies", 2, 7, 28) + tx(41, 19, src, { s: 14.5, w: 700, m: IN - 49 - aw }) + tx(41, 34, sub, { s: 12.8, c: wait ? "#ffd98a" : "#c9bfa2", m: IN - 49 - aw }) + tx(IN, 26, a, { s: 15, w: 700, f: FM, a: "end", c: v > 0 ? "#7fe0a0" : BIG }) + ln(0, 41.5, IN, 41.5, "#f2c14e", 1, ' stroke-opacity=".3" stroke-dasharray="3 3"'); }, 0); };
    P.forEach(function (e) { return rows.push(rec(e.type, e.source || e.type || "Entry", "waiting to sync", (e.dir === "in" ? 1 : -1) * num(e.amount), 1)); });
    (m.feed || []).forEach(function (x) { return rows.push(rec(x[3], x[1] || x[3], [x[4] === "To savings" || x[4] === "From savings" ? "Savings" : x[4], x[0]].filter(Boolean).join(" · "), num(x[2]))); });
    if (!rows.length)
        rows.push(row(30, function () { return tx(4, 20, "No entries yet", { s: 13.5, c: GREY }); }));
    var Y = H - PAD - 40, bw = (IN - 62) / 2;
    O += btn(PAD, Y, bw, 40, "− Spent", { bg: A, c: "#12161b", s: 14.5 }, { open: "money", dir: "out" }, "Add something you spent") + btn(PAD + bw + 6, Y, bw, 40, "+ Got", { bg: alpha(A, .18), bd: alpha(A, .4), c: A, s: 14.5 }, { open: "money", dir: "in" }, "Add money you got") + btn(W - PAD - 50, Y, 50, 40, "", { bg: alpha(A, .18), bd: alpha(A, .4), pic: cam(A), pw: 22 }, { open: "money", dir: "out", camera: 1 }, "Photo of a receipt");
    return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: Math.max(42, Y - 8 - y), rows: rows } };
}
var n2 = function (v) { return Math.round(v * 100) / 100; };
function left(D, due) {
    var p = String(due || "").replace(" ", "T").split("T");
    if (p.length < 2)
        return ["", 1, "#8fa3bf", 1e9];
    var q = p[1].split(":"), mn = Math.round((ymd(p[0]) - ymd(D.iso)) / 864e5) * 1440 + +q[0] * 60 + +q[1] - D.min, hr = mn / 60, d = hr / 24;
    if (mn < 0)
        return ["late", 0, "#c22b2b", mn];
    var K = [[0, .04], [10, .12], [20, .25], [48, .42], [72, .55], [120, .75], [168, .88], [336, 1]];
    var f = 1;
    for (var i = 1; i < K.length; i++)
        if (hr <= K[i][0]) {
            f = K[i - 1][1] + (hr - K[i - 1][0]) / (K[i][0] - K[i - 1][0]) * (K[i][1] - K[i - 1][1]);
            break;
        }
    return [mn < 60 ? mn + "m" : hr < 36 ? Math.round(hr) + "h" : Math.round(d) + "d", f, hr < 12 ? "#e23b3b" : hr < 36 ? "#e88a1a" : d < 3 ? "#c79a08" : d < 7 ? "#3f9a50" : "#3a78c9", mn];
}
var dueWhen = function (D, due) { var p = String(due || "").replace(" ", "T").split("T"); if (p.length < 2)
    return ""; var q = p[1].split(":"), m = +q[0] * 60 + +q[1], n = Math.round((ymd(p[0]) - ymd(D.iso)) / 864e5), t = clock(m, 1), d = ymd(p[0]); return n === 0 ? (m >= 1020 ? "tonight " : "today ") + t.replace(/p$/, m >= 1020 ? "" : "p") : n === 1 ? "tmrw " + t : n > 1 && n < 7 ? DOW[d.getDay()] + " " + t : DOW[d.getDay()] + " " + (d.getMonth() + 1) + "/" + d.getDate(); };
function ringArc(x, y, r, f, c, bg, w) {
    var o = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + bg + '" stroke-width="' + w + '"/>';
    if (f <= 0)
        return o;
    if (f >= .995)
        return o + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>';
    var a = f * 2 * Math.PI;
    return o + '<path d="M' + x + " " + (y - r) + "A" + r + " " + r + " 0 " + (f > .5 ? 1 : 0) + " 1 " + n2(x + r * Math.sin(a)) + " " + n2(y - r * Math.cos(a)) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>';
}
function paper(D, x) {
    var c = clsHue(D, x[2]), k = COLORS.kindOf({ title: x[1], kind: x[4] === "e" && !/quiz/i.test(x[1]) ? "exam" : "" }), dk = k === "exam", L = left(D, x[3]), g = dk ? grad("h", [[0, "#1f3f86"], [1, "#12244f"]]) : null, bg = dk ? g.u : mix(c, "#f6f1e3", .22), ink = dk ? "#ffffff" : "#1d2433", h = 56;
    var s = (dk ? g.d : "") + rr(0, 0, IN, h, 9, bg);
    if (!dk)
        for (var i = 1; i < 4; i++)
            s += ln(7, i * 16 - .5, IN, i * 16 - .5, "#506eaa", 1, ' stroke-opacity=".15"');
    s = clip(0, 0, IN, h, 9, s + rr(0, 0, 7, h, 0, c));
    var y = h / 2;
    s += at(COLORS.svg(COLORS.SYMBOL[k] || "pencil").replace(dk ? 'fill="none"' : "\u0000", 'fill="#ffd23a"'), 16, y - 9, 18, 18, { c: dk ? "#ffd23a" : "#4a5468" });
    s += ringArc(268, y, 13, L[1], dk ? "#8fb8ff" : L[2], dk ? "#0b1838" : "rgba(0,0,0,.15)", 4) + tx(IN - 10, y + 6, L[0], { s: 17, w: 700, a: "end", c: L[3] < 0 ? "#c22b2b" : ink });
    s += tx(43, y - 5, x[1], { s: 15.2, w: 700, c: ink, m: 204 });
    var n = fit(shortCls(x[2]), 108, 12.5, 700), w = tw(n, 12.5, 700, F) + 12, st = x[5] === "doing" ? (dk || x[4] === "e" ? "studying" : "started") : x[5] === "ready" ? "ready" : "";
    s += rr(43, y + 2, w, 17, 8.5, c) + tx(49, y + 15, n, { s: 12.5, w: 700, c: "#10151f" }) + tx(43 + w + 5, y + 15, dueWhen(D, x[3]) + (st ? " · " + st : ""), { s: 12.8, c: dk ? "#d5def2" : "#3d4658", m: 249 - 43 - w - 5 });
    return s;
}
function schoolView(D) {
    begin("school");
    var w = D.w || {}, g = w.g, H = D.H;
    var y = frame("school", D, "SCHOOL");
    var cls = ((g || {}).cls || []).slice(0, H < 400 ? 3 : 7), n = cls.length, fin = cls.filter(function (c) { return c[3]; }).length;
    if (g) {
        var lh_2 = n > 5 ? 17.5 : 20.5, h = Math.max(78, n * lh_2 + 16);
        O += rr(PAD, y, IN, h, 11, "rgba(143,184,255,.1)") + tx(PAD + 13, y + h / 2 + 2, g.gpa == null ? "–" : num(g.gpa).toFixed(2), { s: 36, w: 700, c: "#f2f6ff" }) + tx(PAD + 13, y + h / 2 + 18, fin && fin === n ? "GPA" : "est. GPA", { s: 13, c: SOFT }) + tx(PAD + 13, y + h / 2 + 33, fin ? (fin === n ? "all final" : fin + " of " + n + " final") : g.cgpa != null ? "cum. " + num(g.cgpa).toFixed(2) : "", { s: 13, c: SOFT });
        var Y_2 = y + (h - n * lh_2) / 2 + lh_2 / 2 + 5;
        var X_2 = PAD + 117;
        cls.forEach(function (c) { var hue = clsHue(D, c[0]), pc = c[2] != null && !c[3] ? Math.round(c[2]) + "%" : ""; O += ci(X_2 + 5, Y_2 - 5, 5.5, hue) + tx(X_2 + 18, Y_2, shortCls(c[0]), { s: 14, m: 102 }) + tx(X_2 + 126, Y_2, c[1] || "–", { s: 14.5, w: 700, c: mix(hue, "#ffffff", .8) }) + (c[3] ? spaced(X_2 + 160, Y_2 - .5, "FINAL", { s: 12, f: F, c: "#6fe0a0", sp: .03 }).s : tx(X_2 + 160, Y_2, pc, { s: 13, c: SOFT })); Y_2 += lh_2; });
        y += h + 5;
    }
    else {
        O += tx(PAD, y + 16, "Open Grades in the Tracker once to show them here.", { s: 13, c: SOFT, m: IN });
        y += 26;
    }
    var a = (w.a || []).slice().sort(function (p, q) { return String(p[3]) < String(q[3]) ? -1 : 1; });
    O += h5(PAD, y + 14, "DUE SOON") + (a.length ? tx(W - PAD, y + 14, a.length + (a.length === 1 ? " item" : " items"), { s: 13, c: SOFT, a: "end" }) : "");
    y += 21;
    var rows = a.slice(0, 40).map(function (x) { return row(56, function () { return paper(D, x); }, 6); });
    if (!rows.length)
        rows.push(row(60, function () { return rr(0, 0, IN, 54, 9, "rgba(143,184,255,.1)") + tx(IN / 2, 32, "Nothing due. Nice.", { s: 14.5, a: "middle", c: "#cfe0ff" }); }));
    return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: Math.max(60, H - PAD + 4 - y), rows: rows } };
}
var CATC = { class: "#6e9fea", exam: "#6e9fea", study: "#b59cff", research: "#5ec2c9", work: "#E77E66", fitness: "#74C35E", club: "#EE77AE", meal: "#EDB04E", routine: "#C9AE7A", sleep: "#8A94A8", travel: "#8E97A5", due: "#9C93FF", other: "#8B95A7" };
var HEARTP = "M8 14S1.5 9.8 1.5 5.4A3.4 3.4 0 0 1 8 3.6a3.4 3.4 0 0 1 6.5 1.8C14.5 9.8 8 14 8 14z";
var heart = function (x, y, s, c) { return at('<svg viewBox="0 0 16 16"><path d="' + HEARTP + '" fill="' + (c || "#ff8fc4") + '"/></svg>', x, y, s, s); };
var SUN = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="#ffd667" opacity=".25"/><circle cx="40" cy="40" r="20" fill="#ffd667"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (i) { return '<path d="M40 10V2" transform="rotate(' + i + ' 40 40)" stroke="#ffd667" stroke-width="4" stroke-linecap="round"/>'; }).join("") + "</svg>";
var NAMES = ["AARIAN", "MIRANDA"];
var names = function (x, w, gap, y) { var a = spaced(x + 2, y, NAMES[0], { s: 13, c: "#8fb8ff" }), b = spaced(x + w + gap + 2, y, NAMES[1], { s: 13, c: "#ff9ecb" }); return a.s + b.s + heart(x + w + gap + b.w + 8, y - 10.5, 12); };
var arrow = function (x, y, dir) { return pa(dir < 0 ? "M" + (x + 4) + " " + (y - 6) + "l-6 6 6 6" : "M" + (x - 4) + " " + (y - 6) + "l6 6-6 6", "none", A, 2.4, ' stroke-linecap="round" stroke-linejoin="round"'); };
function stepper(y, title, prev, next, mid, say) {
    O += rr(PAD, y, 44, 28, 9, "rgba(255,255,255,.07)") + rr(W - PAD - 44, y, 44, 28, 9, "rgba(255,255,255,.07)") + arrow(PAD + 22, y + 14, -1) + arrow(W - PAD - 22, y + 14, 1) + spaced(W / 2, y + 19, title, { s: 15, c: INK, a: "middle", sp: .04 }).s;
    hit(PAD, y - 3, 50, 34, prev, "Previous " + say);
    hit(W - PAD - 50, y - 3, 50, 34, next, "Next " + say);
    if (mid)
        hit(PAD + 60, y - 3, IN - 120, 34, mid, title);
}
function lanes(list) {
    var ev = (list || []).filter(Boolean).map(function (r) { var s = num(r[0]); var e = num(r[1]); if (e <= s)
        e = Math.min(1440, e + 1440); return { s: s, e: e, t: String(r[2] || ""), k: r[3] || "other", both: r[4] == 1, p: r[5] || "", c: isHex(r[6]) ? r[6] : CATC[r[3]] || CATC.other, lane: 0, n: 1 }; }).sort(function (a, b) { return a.s - b.s || b.e - a.e; });
    var g = [], end = -1;
    var fin = function () { var ends = []; g.forEach(function (e) { var i = 0; while (i < ends.length && ends[i] > e.s)
        i++; ends[i] = e.e; e.lane = i; }); g.forEach(function (e) { e.n = Math.max(1, ends.length); }); };
    ev.forEach(function (e) { if (e.s >= end && g.length) {
        fin();
        g = [];
    } g.push(e); end = Math.max(end, e.e); });
    fin();
    return ev;
}
function scheduleView(D) {
    begin("schedule");
    var s = (D.w || {}).s || {}, H = D.H;
    var y = frame("schedule", D, "SCHEDULE");
    var days = [s].concat(s.days || []), off = Math.max(0, Math.min(days.length - 1, num((D.ui || {}).day))), day = days[off] || {}, iso = day.date || dayPlus(D.iso, off), d = ymd(iso), diff = Math.round((d - ymd(D.iso)) / 864e5), n = days.length;
    stepper(y, (diff === 0 ? "TODAY" : diff === 1 ? "TOMORROW" : DOW[d.getDay()].toUpperCase()) + " · " + (diff === 0 || diff === 1 ? DOW[d.getDay()].toUpperCase() + " " : "") + (d.getMonth() + 1) + "/" + d.getDate(), { op: "day", to: (off - 1 + n) % n }, { op: "day", to: (off + 1) % n }, { op: "day", to: 0 }, "day");
    y += 33;
    var gx = 48, gap = 6, cw = (IN - gx - 2 * gap) / 2, x1 = PAD + gx + gap, x2 = x1 + cw + gap;
    O += names(x1, cw, gap, y + 11);
    y += 16;
    var h = H - PAD - y, p = h / 1440, now = diff === 0 ? D.min : -1, Y = function (m) { return y + m * p; };
    var sky = grad("v", [[0, "#0c0a2c"], [.22, "#1a1650"], [.29, "#8a5a8e"], [.33, "#f0a878"], [.41, "#6db4f0"], [.62, "#4f9be8"], [.7, "#f0945c"], [.76, "#6a3f86"], [.86, "#14103c"], [1, "#0c0a2c"]]);
    O += sky.d + rr(PAD, y, gx, h, 8, sky.u) + [[8, .03], [30, .07], [18, .13], [38, .17], [12, .9], [34, .94], [22, .97]].map(function (q) { return ci(PAD + q[0], y + h * q[1], .9, "#ffffff", ' opacity=".8"'); }).join("") + ic("moon", PAD + 13, y + 9, 20);
    var sunAt = now >= 390 && now <= 1170 ? now : now < 0 ? 780 : 0, step = h < 260 ? 360 : 180;
    if (sunAt)
        O += at(SUN, PAD + 2, Y(sunAt) - 14, 28, 28);
    for (var m = step; m < 1440; m += step)
        if (now < 0 || Math.abs(m - now) > 26)
            O += ln(PAD + gx + 2, Y(m), W - PAD, Y(m), "#ffffff", 1, ' stroke-opacity=".09"') + '<g stroke="#0a0820" stroke-width="2.6" stroke-linejoin="round" opacity=".75">' + tx(PAD + gx - 5, Y(m) + 4.5, clock(m, 1), { s: 12.5, w: 500, a: "end", c: "#0a0820" }) + "</g>" + tx(PAD + gx - 5, Y(m) + 4.5, clock(m, 1), { s: 12.5, w: 500, a: "end", c: "#fff" });
    if (now >= 0)
        O += ln(PAD + 2, Y(now), W - PAD, Y(now), "#ff5aa0", 2.4);
    [[day.me, x1], [day.mi, x2]].forEach(function (q) { return lanes(q[0]).forEach(function (e) {
        var lw = cw / e.n, X = q[1] + e.lane * lw, w = lw - (e.n > 1 ? 1.5 : 0), top = Y(e.s) + .7, hh = Math.max(5, (e.e - e.s) * p - 1.4), past = now >= 0 && e.e <= now, cur = now >= e.s && now < e.e, g = grad("h", [[0, e.c, .56], [1, e.c, .28]]), sm = hh < 18;
        var b = g.d + rr(X, top, w, hh, Math.min(6, hh / 2), g.u) + (cur ? rr(X + .75, top + .75, w - 1.5, hh - 1.5, 5.5, "none", ' stroke="#ffffff" stroke-width="1.5"') : "");
        if (hh >= 10.5) {
            var is = sm ? 11 : 15, ty_1 = sm ? top + hh / 2 + 4.3 : top + 15.5, thin_1 = w < 92;
            var x0_1 = X + 4;
            if (!thin_1) {
                b += kindIc(e.k, x0_1, sm ? top + hh / 2 - is / 2 : top + 3.5, is);
                x0_1 += is + 3;
            }
            if (e.both) {
                b += heart(x0_1, ty_1 - 9, 10, "#ff9ecb");
                x0_1 += 12;
            }
            var t = thin_1 && hh >= 30 && !e.both ? wrap(e.t, w - 7, 12.5, 500, Math.min(3, Math.floor((hh - 3) / 13.5))) : [e.t], fs_1 = sm ? 11.8 : thin_1 ? 12.5 : 13.5;
            t.forEach(function (q, i) { b += tx(x0_1, ty_1 + i * 13.5 - (thin_1 && !sm ? 1.5 : 0), q, { s: fs_1, w: 500, c: "#fff", m: X + w - 3 - x0_1 }); });
            var y2 = ty_1 + (t.length - 1) * 13.5 + 14;
            if (y2 < top + hh - 2)
                b += tx(X + 5, y2, clock(e.s, 1) + "–" + clock(e.e, 1) + (e.p && !thin_1 ? " · " + e.p : ""), { s: thin_1 ? 11.2 : 11.8, c: "#dcd6f5", m: w - 8 });
        }
        O += past ? '<g opacity=".62">' + b + "</g>" : b;
    }); });
    if (!(day.me || []).length && !(day.mi || []).length)
        O += tx((x1 + W - PAD) / 2, y + h / 2, "Nothing planned", { s: 14, a: "middle", c: SOFT });
    if (now >= 0) {
        var t = clock(now).replace(/ .M/, ""), w = tw(t, 12, 700, F) + 10;
        O += rr(PAD + gx - w + 2, Y(now) - 8, w, 16, 8, "#ff5aa0") + tx(PAD + gx - w / 2 + 2, Y(now) + 4.3, t, { s: 12, w: 700, c: "#2a0716", a: "middle" });
    }
    return { svg: done(), hits: HITS, list: null };
}
var starry = function (x, y, w, h) { return [[.12, .3], [.33, .12], [.58, .34], [.71, .1], [.86, .24], [.46, .22], [.22, .5], [.93, .5]].map(function (q, i) { return ci(x + q[0] * w, y + 30 + q[1] * (h - 34), i % 3 ? .8 : 1.2, "#ffffff", ' opacity=".75"'); }).join(""); };
var dayL = function (iso) { return "SMTWTFS".charAt(ymd(iso).getDay()); };
var hmAt = function (t) { var q = String(t || "").split(":"); return q.length < 2 ? "" : clock(+q[0] * 60 + +q[1]); };
function sleepView(D) {
    begin("sleep");
    var s = (D.w || {}).s || {}, sl = s.sl || {}, st = s.st || {}, H = D.H;
    var y = frame("sleep", D, "SLEEP & STUDY");
    var room = H - PAD - y - 2 * 40 - 18, h1 = Math.round(Math.max(64, room * .46)), h2 = room - h1;
    var ps = pend(D, "sleep"), lp = ps[ps.length - 1], bed = lp ? lp.do === "bed" : !!sl.open, sk = grad("v", [[0, "#120d3a"], [1, "#241b62"]]), L = sl.last, wk = (sl.wk || []).slice(-7);
    O += sk.d + rr(PAD, y, IN, h1, 12, sk.u) + starry(PAD, y, IN, h1);
    var t1 = bed ? "In bed since " + (lp ? hmAt(lp.hm) : sl.open) : L ? hm(L[0]) + " last night" : "No sleep logged yet", avg = sl.avg != null && !bed ? "avg " + hm(sl.avg) : "";
    O += tx(PAD + 11, y + 22, t1, { s: 16, w: 700, m: IN - 30 - tw(avg, 13) }) + tx(W - PAD - 11, y + 22, avg, { s: 13, c: "#d6ceff", a: "end" });
    var ah = h1 - 26 - 17 - 16;
    if (ah >= 22 && wk.length) {
        var mw_1 = 44, bw_3 = (IN - 22 - mw_1) / wk.length, base_1 = y + h1 - 19, top_1 = Math.max(600, Math.max.apply(null, wk.map(function (q) { return num(q[1]); })));
        O += ic("moon", PAD + 13, y + 36, 36);
        var yy = base_1 - 480 / top_1 * ah;
        O += ln(PAD + 11 + mw_1, yy, W - PAD - 11, yy, "#cfc6ff", 1.2, ' stroke-dasharray="4 3" opacity=".75"');
        wk.forEach(function (q, i) {
            var m = num(q[1]), bh = m / top_1 * ah, X = PAD + 11 + mw_1 + i * bw_3 + bw_3 * .08, w = bw_3 * .84, sh = m < 420, g = grad("v", sh ? [[0, "#a34e74"], [1, "#5e2b56"]] : [[0, "#4a43a0"], [1, "#2b2570"]]), last = i === wk.length - 1;
            if (m > 0) {
                O += g.d + rr(X, base_1 - bh, w, bh, 2.5, g.u, ' stroke="#cfc6ff" stroke-opacity=".3"');
                for (var r = 0; r < Math.floor((bh - 5) / 11); r++)
                    for (var k = 0; k < 3; k++)
                        O += rr(X + w * (.17 + k * .27), base_1 - bh + 5 + r * 11, w * .13, 4.5, .8, (i * 5 + r * 3 + k * 7) % 4 ? "#ffe08a" : "#6f66b8", sh ? ' opacity=".7"' : "");
                var v = (m / 60).toFixed(1), vw = tw(v, 12) + 6;
                O += rr(X + w / 2 - vw / 2, base_1 - bh - 15, vw, 14, 3, "#191348") + tx(X + w / 2, base_1 - bh - 4, v, { s: 12, a: "middle", c: "#e9e4ff" });
            }
            O += tx(X + w / 2, y + h1 - 5, dayL(q[0]), { s: 13, w: last ? 700 : 400, a: "middle", c: last ? "#fff" : "#d6ceff" });
        });
        O += ln(PAD + 11 + mw_1, base_1 + .5, W - PAD - 11, base_1 + .5, "#cfc6ff", 1, ' opacity=".35"');
    }
    else if (L && !bed)
        O += tx(PAD + 11, y + 42, "Asleep " + L[1] + ", up " + L[2], { s: 13, c: "#d6ceff" });
    y += h1 + 6;
    O += btn(PAD, y, IN, 40, bed ? "Woke up" : "Going to bed", { s: 14.5, bg: bed ? "#ffd667" : "rgba(255,255,255,.1)", c: bed ? "#2b1f00" : "#dcd5ff", pw: 18, pic: function (px, py) { return bed ? at(SUN.split("#ffd667").join("#8a5a00"), px - 2, py - 11, 22, 22) : kindIc("sleep", px, py - 9, 18, "#cfc6ff"); } }, { op: "sleep", do: bed ? "wake" : "bed" });
    y += 46;
    var pt = pend(D, "study"), lt = pt[pt.length - 1], on = lt ? lt.do === "start" : !!st.open;
    O += sk.d.replace(/id="[^"]+"/, 'id="sk2"') + rr(PAD, y, IN, h2, 12, "url(#sk2)") + starry(PAD, y, IN, h2 * .7);
    var wkT = hm(num(st.week)) + " this week", t2 = on ? "Studying" + (st.what && !lt ? " " + st.what : "") + (lt ? " since " + hmAt(lt.hm) : st.open ? " since " + st.open : "") : hm(num(st.today)) + " today";
    O += tx(PAD + 11, y + 22, t2, { s: 16, w: 700, m: IN - 32 - tw(wkT, 13) }) + tx(W - PAD - 11, y + 22, wkT, { s: 13, c: "#d6ceff", a: "end" });
    var cl = (st.cls2 || (st.cls || []).map(function (c) { return [c[0], c[1], clsHue(D, c[0])]; })).slice(0, h2 > 170 ? 4 : 2);
    var ly = y + 40;
    cl.forEach(function (c, i) { var X = PAD + 11 + (i % 2) * (IN - 22) / 2, v = hm(num(c[1])); O += rr(X, ly - 10, 10, 10, 3, c[2]) + tx(X + 16, ly, shortCls(c[0]), { s: 13, m: (IN - 22) / 2 - 26 - tw(v, 13, 700) }) + tx(X + 20 + Math.min(tw(shortCls(c[0]), 13), (IN - 22) / 2 - 26 - tw(v, 13, 700)), ly, v, { s: 13, w: 700, c: "#e9e4ff" }); if (i % 2 || i === cl.length - 1)
        ly += 18; });
    var days = (st.days || []).slice(-7), pw = h2 > 130 ? 74 : 0, base = y + h2 - 21, dh = base - ly - 2;
    if (days.length && dh > 14) {
        var bw_4 = (IN - 22 - pw - 4) / days.length, mx_1 = Math.max.apply(null, [90].concat(days.map(function (q) { return num(q[1]); })));
        days.forEach(function (q, i) {
            var X = PAD + 11 + i * bw_4 + 1.5, w = bw_4 - 3;
            var Y = base;
            var parts = (st.dcls && st.dcls[i]) || (num(q[1]) > 0 ? [["#3ec2ac", num(q[1])]] : []);
            parts.forEach(function (p, si) { var ph = p[1] / mx_1 * dh, n = Math.max(1, Math.round(ph / 11)), bh = ph / n; for (var k = 0; k < n; k++) {
                var r = (i * 13 + si * 7 + k * 5) % 9, w2 = w * (84 + r * 2) / 100, sh = mix(p[0], "#0a0820", .62 + (r % 4) * .09);
                Y -= bh;
                O += rr(X + (w - w2) / 2 + (r % 3 - 1) * w * .03, Y + .7, w2, Math.max(1.5, bh - 1.4), 1.6, sh) + rr(X + (w - w2) / 2 + (r % 3 - 1) * w * .03 + w2 * .12, Y + .7, 1.6, Math.max(1.5, bh - 1.4), 0, "#ffffff", ' opacity=".35"');
            } });
            var f = st.foc ? st.foc[i] : null, last = i === days.length - 1, dl = dayL(q[0]), fw = f ? 5 + f * 1.3 : 0, lw = tw(dl, 13, last ? 700 : 400);
            O += tx(X + w / 2 - fw / 2, y + h2 - 6, dl, { s: 13, w: last ? 700 : 400, a: "middle", c: last ? "#fff" : "#d6ceff" }) + (f ? at(flame(f), X + w / 2 - fw / 2 + lw / 2 + 1, y + h2 - 6 - fw * 1.25, fw + 1.5, (fw + 1.5) * 1.3) : "");
        });
        O += ln(PAD + 11, base + .5, W - PAD - 15 - pw, base + .5, "#c79a6a", 2);
        if (pw) {
            var ph = Math.min(pw * 140 / 120, h2 - 30);
            O += at(PLANT(Math.max(0, Math.min(20, Math.floor(num(st.fh, num(st.week) / 60))))), W - PAD - 9 - pw, y + h2 - ph - 4, pw, ph);
        }
    }
    y += h2 + 6;
    O += btn(PAD, y, IN, 40, on ? "Done studying" : "Start studying", { s: 14.5, bg: on ? "#46d3b5" : A, c: "#12161b", pw: 12, pic: function (px, py) { return on ? rr(px, py - 6, 12, 12, 2, "#12161b") : pa("M" + n1(px) + " " + n1(py - 7) + "l11 7-11 7z", "#12161b"); } }, { open: on ? "study" : "studystart" });
    return { svg: done(), hits: HITS, list: null };
}
var SECS = [["money", "MONEY", "#f2c14e"], ["school", "SCHOOL", "#6e9fea"], ["schedule", "SCHEDULE", "#a78bf0"], ["health", "HEALTH", "#46d3b5"], ["note", "NOTES", "#ee77ae"]], SHOW = 3;
var IBDEF = { money: ["card", "#f2c14e", "purchase"], school: ["cap", "#6e9fea", "school"], schedule: ["cal", "#a78bf0", "event"], health: ["food", "#46d3b5", "food"], note: ["mail", "#ee77ae", "note"] };
var shortDates = function (t) { return String(t).replace(/(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/g, function (m, y, mo, d, h, mi) { return +mo + "/" + +d + (h != null && h !== "" ? " " + clock(+h * 60 + +mi, 1) : ""); }).replace(/–(\d\d):(\d\d)/g, function (m, h, mi) { return "–" + clock(+h * 60 + +mi, 1); }); };
function mail(D, r, rows) {
    var key = r[0], sec = String(r[1]).replace("_update", ""), df = IBDEF[sec] || IBDEF.note, icon = r[7] || df[0], c = isHex(r[8]) ? r[8] : df[1], lab = String(r[9] || df[2]).toUpperCase(), note = r[1] === "note", money = r[6] == 1, can = money && r[10] != null, sp = can ? ((D.ui || {}).split || {})[key] : null;
    var parts = shortDates(r[2]).split(" · "), from = String(r[4] || ""), title = parts[0] + (sec === "school" && parts.length > 2 && /^due/.test(parts[2]) ? ", " + parts[2] : ""), rest = parts.slice(1).filter(function (p, i) { return !(sec === "school" && i === 1 && /^due/.test(p)); }), sub = rest.concat(from ? [from.split(" · ").pop()] : []).join(" · ");
    var lines = sp ? (r[10].length ? r[10].map(function (l) { return ({ n: l[0], p: l[1] }); }) : [{ n: "The whole receipt", p: num(r[12]) }]) : [], base = { op: "sug", key: key, label: parts[0] }, B = function (x) { return Object.assign({}, base, x); }, h = money && !sp ? 98 : 60;
    var card = function (H, top, bot) { var g = grad("h", [[0, c, .16], [1, "#ffffff", .05]]); return g.d + clip(0, 0, IN, H, top && bot ? 13 : .1, rr(0, top ? 0 : -20, IN, H + (top ? 0 : 20) + (bot ? 0 : 20), 13, g.u)); };
    rows.push(row(h, function () {
        var s = card(h, 1, !sp), R = IN - 8;
        s += rr(8.5, 10.5, 39, 39, 12, mix(c, "#100810", .24), ' stroke="' + c + '" stroke-opacity=".6"') + inboxIc(icon, 17, 19, 22, c);
        s += btn(R - 34, 12, 34, 36, "", { bg: "rgba(255,255,255,.09)", pic: function (x, y) { return note ? pa("M" + n1(x - 1) + " " + n1(y) + "l4 4 7-8", "none", INK, 2.2, ' stroke-linecap="round" stroke-linejoin="round"') : pa("M" + n1(x) + " " + n1(y - 4.5) + "l9 9m0-9l-9 9", "none", "#c9b4c0", 2, ' stroke-linecap="round"'); }, pw: 9 }, B({ do: "skip" }), note ? "OK, clear this" : "Skip");
        R -= 40;
        if (!money && !note) {
            var t = r[5] == 1 ? "Apply" : "Add", w = tw(t, 14, 700) + 24;
            s += btn(R - w, 12, w, 36, t, { bg: A, c: "#2a0716", s: 14 }, B({ do: "add" }));
            R -= w + 6;
        }
        var m = R - 57;
        s += tx(56, 20, lab, { s: 12, w: 700, c: mix(c, "#ffffff", .78), m: m }) + tx(56, 36.5, title, { s: 14.8, w: 700, m: m }) + tx(56, 52, sub, { s: 12.8, c: "#c9b4c0", m: m });
        if (money && !sp) {
            var cs = [["Checking", "Self"], ["Mom", "Mom"], ["Dad", "Dad"], ["Cash", "Cash"]], tot_1 = IN - 16 - 5 * (can ? 4 : 3), ws_1 = can ? [.27, .18, .17, .18, .2] : [.31, .23, .23, .23];
            var X_3 = 8;
            cs.forEach(function (q, i) { var w = tot_1 * ws_1[i]; s += btn(X_3, 59, w, 32, q[0], { s: 13.5, bg: i ? "rgba(255,255,255,.1)" : A, c: i ? INK : "#2a0716", r: 9 }, B({ do: "add", card: q[1] }), "Add to " + q[0]); X_3 += w + 5; });
            if (can)
                s += btn(X_3, 59, tot_1 * ws_1[4], 32, "Split", { s: 13.5, bg: "rgba(255,209,102,.16)", bd: "#ffd166", c: "#ffd166", r: 9 }, { op: "ibsplit", key: key, n: r[10].length || 1, on: 1 }, "Split this receipt");
        }
        return s;
    }, sp ? 0 : 6));
    if (!sp)
        return;
    var sh = lines.map(function (l, i) { return sp[i] != null ? +sp[i] : r[11] && r[11].length === lines.length ? +r[11][i] : 1; }), P = splitParts(num(r[12]), lines, sh);
    lines.forEach(function (l, i) { return rows.push(row(50, function () { return card(50) + '<g transform="translate(10 2)">' + shareRow(l.n, l.p != null ? usd(l.p) : "no price", sh[i], IN - 20, function (v) { return ({ op: "ibsplit", key: key, i: i, v: v, n: lines.length }); }) + "</g>"; }, 0)); });
    rows.slice(-lines.length).forEach(function (r2) { return r2.hits.forEach(function (t) { t[0] += 10; t[1] += 2; }); });
    rows.push(row(104, function () {
        var s = card(104, 0, 1) + ic("MI_Food", 10, 2, 22) + tx(37, 18, "Food", { s: 14 }) + tx(72, 18, usd(P.food), { s: 14.5, w: 700 }) + ic("MI_Gifts", 148, 2, 22) + tx(175, 18, "Gifts", { s: 14 }) + tx(210, 18, usd(P.gift), { s: 14.5, w: 700 });
        s += h5(10, 42, "TAP HOW YOU PAID TO SAVE", "#ffd166") + tx(IN - 10, 42, "Don’t split", { s: 13, w: 700, c: "#ffd166", a: "end" });
        hit(IN - 90, 26, 90, 24, { op: "ibsplit", key: key, on: 0 }, "Don't split");
        var bw = (IN - 31) / 4;
        [["Checking", "Self"], ["Mom", "Mom"], ["Dad", "Dad"], ["Cash", "Cash"]].forEach(function (q, i) { s += btn(8 + i * (bw + 5), 54, bw, 40, q[0], { s: 14, bg: i ? "rgba(255,255,255,.12)" : A, c: i ? INK : "#2a0716" }, B({ do: "add", card: q[1], shares: sh }), "Save, paid with " + q[0]); });
        return s;
    }));
}
function inboxView(D) {
    begin("inbox");
    var ui = D.ui || {}, gone = ui.gone || {}, all = ((D.w || {}).i || []).filter(function (r) { return r && !gone[r[0]]; }), n = all.length, arm = ui.arm || "";
    var y = frame("inbox", D, "INBOX" + (n ? " · " + n : ""), { hd: 48, pic: at(GFX.mailbox.replace(">7<", ">" + (n > 99 ? "99" : n) + "<"), PAD - 4, 10, 54, 50), px: PAD + 55, sub: "", btns: n ? [[arm === "all" ? "Clear " + n + "?" : "Clear all", { op: "ibclear", sec: "all" }, arm === "all" ? { bg: "#e24b4a", c: "#fff" } : { c: "#e9c9d8" }]] : [] });
    var rows = [];
    SECS.forEach(function (q) {
        var l = all.filter(function (r) { var s = String(r[1]).replace("_update", ""); return s === q[0] || (q[0] === "note" && !IBDEF[s]); });
        if (!l.length)
            return;
        var t = arm === q[0] ? "Clear " + l.length + "?" : "Clear", open = (ui.open || []).indexOf(q[0]) >= 0;
        rows.push(row(26, function () { return h5(2, 18, q[1] + " · " + l.length, mix(q[2], "#ffffff", .8)) + btn(IN - tw(t, 12.5, 700) - 20, 2, tw(t, 12.5, 700) + 20, 22, t, { s: 12.5, r: 8, bg: arm === q[0] ? "#e24b4a" : "rgba(255,255,255,.07)", c: arm === q[0] ? "#fff" : "#c9b4c0" }, { op: "ibclear", sec: q[0], keys: JSON.stringify(l.map(function (r) { return r[0]; })) }, "Clear all in " + q[1].toLowerCase()); }, 4));
        (open ? l : l.slice(0, SHOW)).forEach(function (r) { return mail(D, r, rows); });
        if (l.length > SHOW)
            rows.push(row(28, function () { return btn(IN / 2 - 60, 0, 120, 26, open ? "Show less" : "+ " + (l.length - SHOW) + " more", { s: 13, bg: "rgba(255,255,255,.07)", c: "#e9c9d8" }, { op: "ibmore", sec: q[0] }); }));
    });
    if (!n)
        rows.push(row(90, function () { return rr(0, 10, IN, 70, 13, "rgba(255,143,196,.08)") + tx(IN / 2, 42, "All clear", { s: 16, w: 700, a: "middle" }) + tx(IN / 2, 61, "New emails show here after a sync.", { s: 13, a: "middle", c: "#c9b4c0" }); }));
    return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: D.H - PAD + 4 - y, rows: rows } };
}
var guessKind = function (D, t) { var s = String(t).toLowerCase(); return /\bexam\b|midterm|\bfinal\b|quiz/.test(s) ? "exam" : /gym|workout|\brun\b|lift|yoga|practice|game/.test(s) ? "fitness" : /lunch|dinner|breakfast|brunch|coffee/.test(s) ? "meal" : /\bwork\b|shift|job|interview/.test(s) ? "work" : /study|homework|review/.test(s) ? "study" : /research/.test(s) ? "research" : /club|meeting|party|birthday|concert/.test(s) ? "club" : /flight|drive|train|bus|trip/.test(s) ? "travel" : COLORS.matchClass(t, ((D.w || {}).cl || [])) ? "class" : /\bdue\b/.test(s) ? "due" : "other"; };
var evCell = function (x, w, k, c, t, sub, both) { var X = x + 33; return rr(x, 0, w, 42, 8, alpha(c, .24)) + kindIc(k, x + 8, 12, 18, mix(c, "#ffffff", .75)) + (both ? heart(X, 8.5, 11, "#ff9ecb") : "") + tx(X + (both ? 14 : 0), 18, t, { s: 14, w: 700, m: w - 38 - (both ? 14 : 0) }) + tx(X, 34, sub, { s: 12.3, c: "#cfc8ea", m: w - 38 }); };
function calendarView(D) {
    begin("calendar");
    var C = (D.x || {}).cal || {}, ui = D.ui || {}, H = D.H;
    var y = frame("calendar", D, "CALENDAR", { sub: "" });
    var mon = num(ui.mon), t0 = ymd(D.iso), first = new Date(t0.getFullYear(), t0.getMonth() + mon, 1, 12), sel = ui.sel || "";
    stepper(y, MON[first.getMonth()] + " " + first.getFullYear(), { op: "calmon", to: mon - 1 }, { op: "calmon", to: mon + 1 }, { op: "calmon", to: 0 }, "month");
    y += 35;
    var cw = IN / 7, dim = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12).getDate(), wks = Math.ceil((first.getDay() + dim) / 7), ch = H < 420 ? 25 : 32;
    "SMTWTFS".split("").forEach(function (d, i) { O += tx(PAD + (i + .5) * cw, y + 9, d, { s: 12.5, a: "middle", c: "#b8b0d6" }); });
    y += 14;
    var ev = C.ev || [], on = function (iso) { return ev.filter(function (e) { return e.d0 <= iso && iso < e.d1; }); };
    var _loop_3 = function (i) {
        var d = new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay() + i, 12), iso = isoOf(d), X = PAD + (i % 7) * cw, Y = y + Math.floor(i / 7) * ch, inM = d.getMonth() === first.getMonth(), td = iso === D.iso, sl = iso === sel, here = on(iso);
        if (td || sl)
            O += rr(X + cw / 2 - 17, Y, 34, ch - 2, 9, td ? "#ffb84f" : "none", sl ? ' stroke="#ffffff" stroke-width="2"' : "");
        O += tx(X + cw / 2, Y + (ch > 28 ? 16.5 : 15), d.getDate(), { s: 14.5, w: td || sl ? 700 : 400, a: "middle", c: td ? "#241400" : !inM ? "#625c7d" : iso < D.iso ? "#a9a2c6" : INK });
        var cs = [];
        if (inM)
            here.forEach(function (e) { if (cs.length < 3 && cs.indexOf(e.c) < 0)
                cs.push(e.c); });
        cs.forEach(function (c, j) { O += ci(X + cw / 2 + (j - (cs.length - 1) / 2) * 7.5, Y + ch - 8, 2.6, td ? mix(c, "#241400", .45) : c); });
        hit(X, Y, cw, ch, { op: "calday", to: sl ? "" : iso }, MON[d.getMonth()] + " " + d.getDate() + (here.length ? ", " + here.length + (here.length === 1 ? " event" : " events") : ""));
    };
    for (var i = 0; i < wks * 7; i++) {
        _loop_3(i);
    }
    y += wks * ch + 2;
    var colw = (IN - 6) / 2;
    O += names(PAD, colw, 6, y + 12);
    if (sel)
        O += btn(W - PAD - 62, y - 2, 62, 20, "All days", { s: 12, r: 7 }, { op: "calday", to: "" }, "Show all days");
    y += 18;
    var s = (D.w || {}).s || {}, mi = {};
    if (s.date)
        mi[s.date] = s.mi;
    (s.days || []).forEach(function (d) { mi[d.date] = d.mi; });
    var list = [];
    if (sel)
        list.push(sel);
    else {
        var a = mon === 0 ? D.iso : isoOf(first), n = mon === 0 ? Math.max(15, dim - t0.getDate() + 1) : dim;
        for (var i = 0; i < n; i++)
            list.push(dayPlus(a, i));
    }
    var rows = [], cl = (D.w || {}).cl || [];
    list.forEach(function (iso) {
        var now = !sel && iso === D.iso, me = on(iso).filter(function (e) { return !(now && e.end != null && e.end < num((D.now || {}).ts)); }).map(function (e) { var q = COLORS.matchClass(e.t, cl); return { k: guessKind(D, e.t), c: q ? clsHue(D, q) : e.c, t: e.t, s: (e.all ? "all day" : (e.d0 === iso ? clock(e.s, 1) : "…") + "–" + (dayPlus(e.d1, -1) === iso ? clock(e.e, 1) : "…")) + (e.p ? " · " + e.p : "") }; });
        var her = (mi[iso] || []).filter(function (e) { return e && e[3] !== "sleep" && !(now && (e[1] > e[0] ? e[1] : e[1] + 1440) <= D.min); }).map(function (e) { return ({ k: e[3], c: isHex(e[6]) ? e[6] : CATC[e[3]] || "#ee77ae", t: e[2], both: e[4] == 1, s: clock(e[0], 1) + "–" + clock(e[1], 1) + (e[5] ? " · " + e[5] : "") }); });
        if (!me.length && !her.length && !sel)
            return;
        var d = ymd(iso), df = Math.round((d - t0) / 864e5), lab = (df === 0 ? "TODAY · " : df === 1 ? "TOMORROW · " : "") + DOW[d.getDay()].toUpperCase() + " " + (d.getMonth() + 1) + "/" + d.getDate();
        rows.push(row(20, function () { return h5(2, 14, lab, df === 0 ? "#ffb84f" : null); }, 2));
        var n = Math.max(1, me.length, her.length), none = function (x) { return rr(x, 0, colw, 42, 8, "rgba(255,255,255,.04)") + tx(x + 12, 26, "Nothing", { s: 13, c: "#9a93b8" }); };
        var _loop_4 = function (i) {
            rows.push(row(42, function () { return (me[i] ? evCell(0, colw, me[i].k, me[i].c, me[i].t, me[i].s) : i ? "" : none(0)) + (her[i] ? evCell(colw + 6, colw, her[i].k, her[i].c, her[i].t, her[i].s, her[i].both) : i || !mi[iso] ? "" : none(colw + 6)); }));
        };
        for (var i = 0; i < n; i++) {
            _loop_4(i);
        }
    });
    if (C.ok === false)
        rows.unshift(row(46, function () { return rr(0, 0, IN, 44, 10, "rgba(255,184,79,.14)") + tx(12, 19, "Open Tracker Widgets and tap Allow calendar", { s: 13.3, w: 700, m: IN - 20 }) + tx(12, 35, "to see your own events here.", { s: 13, c: SOFT }); }));
    else if (!rows.length)
        rows.push(row(40, function () { return tx(4, 22, mon ? "Nothing this month." : "Nothing in the next two weeks.", { s: 14, c: SOFT }); }));
    return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: Math.max(44, H - PAD + 4 - y), rows: rows } };
}
var CLD = function (c, st) { return '<path d="M8 19a5 5 0 0 1 0-10 7 7 0 0 1 13.4-1.4A5.8 5.8 0 0 1 22 19z" fill="' + (c || "#dfe6f2") + '" stroke="' + (st || "#8e9bb3") + '"/>'; };
var RAY = function (x, y, r) { return ci(x, y, r * 1.55, "#ffd667", ' opacity=".25"') + ci(x, y, r, "#ffd667") + [0, 60, 120, 180, 240, 300].map(function (a) { return '<path d="M' + x + " " + n1(y - r * 1.35) + "v-" + n1(r * .45) + '" transform="rotate(' + a + " " + x + " " + y + ')" stroke="#ffd667" stroke-width="1.6" stroke-linecap="round"/>'; }).join(""); };
var MOONP = function (x, y, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="#fff3c4"/></g>'; };
var drops = function (c, n) { return [10, 15.5, 21, 12.8, 18.4].slice(0, n).map(function (x, i) { return '<path d="M' + x + " " + (i > 2 ? 24.6 : 21) + 'l-1.4 3.4" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round"/>'; }).join(""); };
var flakes = function () { return [10, 16, 22, 13, 19].map(function (x, i) { return ci(x, i > 2 ? 27 : 23, 1.3, "#ffffff"); }).join(""); };
function wxIs(code, day) {
    var sun = RAY(15, 15, 7.5), mn = MOONP(3, 3, 1), part = (day ? RAY(20, 9, 5.5) : MOONP(11, 0, .75)) + '<g transform="translate(0 3)">' + CLD() + "</g>", g = CLD("#b9c4d6", "#7b889f");
    if (code === 0)
        return ["Clear", day ? sun : mn];
    if (code === 1)
        return ["Mostly clear", day ? sun : mn];
    if (code === 2)
        return ["Partly cloudy", part];
    if (code === 3)
        return ["Cloudy", '<g transform="translate(0 3)">' + CLD() + "</g>"];
    if (code === 45 || code === 48)
        return ["Fog", [8, 13, 18, 23].map(function (y, i) { return '<path d="M' + (4 + i % 2 * 3) + " " + y + 'h20" stroke="#cdd6e4" stroke-width="2.4" stroke-linecap="round"/>'; }).join("")];
    if (code >= 51 && code <= 57)
        return ["Drizzle", CLD() + drops("#7cc8ff", 2)];
    if (code === 66 || code === 67)
        return ["Freezing rain", g + drops("#bfe8ff", 3)];
    if (code >= 61 && code <= 65)
        return [code === 65 ? "Heavy rain" : "Rain", g + drops("#5bb8ff", code === 61 ? 3 : 5)];
    if (code >= 71 && code <= 77)
        return ["Snow", CLD() + flakes()];
    if (code >= 80 && code <= 82)
        return ["Showers", g + drops("#5bb8ff", 4)];
    if (code === 85 || code === 86)
        return ["Snow showers", CLD() + flakes()];
    if (code >= 95)
        return ["Thunderstorms", g + '<path d="M16 17l-5 7h4l-2 5 7-8h-4l2-4z" fill="#ffd23a" stroke="#6a4a0a" stroke-width=".6"/>'];
    return ["", CLD()];
}
var wxAt = function (code, day, x, y, s) { return at('<svg viewBox="0 0 30 30">' + wxIs(code, day)[1] + "</svg>", x, y, s, s); };
var isWet = function (c) { return c >= 51 && c <= 67 || c >= 80 && c <= 82 || c >= 95; }, isSnow = function (c) { return c >= 71 && c <= 77 || c === 85 || c === 86; };
function wxTips(o) {
    var h = o.hourly, cur = o.current, hp = h.precipitation_probability || [], ha = h.apparent_temperature || [], today = String(h.time[0]).slice(0, 10), hr = function (t) { var q = +String(t).slice(11, 13); return (q % 12 || 12) + (q < 12 ? " AM" : " PM"); }, c = num(cur.weather_code);
    var rain = "";
    if (isWet(c) || isSnow(c)) {
        var stop = -1;
        for (var i = 1; i < h.time.length && String(h.time[i]).slice(0, 10) === today; i++)
            if (num(hp[i]) < 30) {
                stop = i;
                break;
            }
        rain = (isSnow(c) ? "Snow" : "Rain") + " now" + (stop > 0 ? ", easing by about " + hr(h.time[stop]) : "");
    }
    else
        for (var i = 1; i < h.time.length && String(h.time[i]).slice(0, 10) === today; i++)
            if (num(hp[i]) >= 50) {
                rain = (isSnow(num((h.weather_code || [])[i])) ? "Snow" : "Rain") + " likely from about " + hr(h.time[i]) + " (" + num(hp[i]) + "%)";
                break;
            }
    var feel = num(cur.apparent_temperature);
    var mn = feel, at0 = 0, wet = 0;
    for (var i = 0; i < Math.min(12, h.time.length); i++) {
        var f = num(ha[i], feel);
        if (f < mn) {
            mn = f;
            at0 = i;
        }
        wet = Math.max(wet, num(hp[i]));
    }
    var um = wet >= 50, base = mn < 25 ? "Heavy coat, hat" + (um ? ", gloves" : " and gloves") : mn < 40 ? "Warm jacket" : mn < 55 ? "Light jacket or hoodie" : mn < 70 ? "Long sleeves" : "T-shirt weather";
    return [base + (um ? " and umbrella" : ""), at0 >= 2 && feel - mn >= 3 ? "feels " + Math.round(mn) + "° by " + hr(h.time[at0]) : "", rain];
}
var COAT = '<svg viewBox="0 0 24 24"><path d="M8 3l4 3 4-3 5 4-2 5-2-1v10H7V11l-2 1-2-5z" fill="#8fd0ff" stroke="#1b4a6a" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 6v15M9.5 14h1M9.5 17h1" stroke="#1b4a6a" stroke-width="1.2" fill="none"/></svg>';
var DROP = '<svg viewBox="0 0 20 24"><path d="M10 2c-4 6-7 9-7 13a7 7 0 0 0 14 0c0-4-3-7-7-13z" fill="#6cc3ff"/></svg>';
var atMin = function (t) { return +String(t).slice(11, 13) * 60 + +String(t).slice(14, 16); };
function weatherView(D) {
    begin("weather");
    var X = (D.x || {}).wx || {}, o = X.o, H = D.H;
    var y = frame("weather", D, "WEATHER", { sub: (X.place ? X.place + (X.ago ? " · " : "") : "") + (X.ago || "") });
    if (!o || !o.current) {
        O += tx(PAD, y + 24, "Getting the weather. Tap Sync if it doesn’t show up.", { s: 14, c: SOFT, m: IN });
        return { svg: done(), hits: HITS, list: null };
    }
    var c = o.current, d = o.daily, h = o.hourly, day = num(c.is_day, 1) === 1, is = wxIs(num(c.weather_code), day), temp = Math.round(num(c.temperature_2m)) + "°", hw = wxTips(o), pr = num((d.precipitation_probability_max || [])[0]), LT = "#c3d6e8";
    O += (num(c.weather_code) < 2 ? (day ? at(SUN, PAD - 2, y + 4, 74, 74) : at(GFX.moon, PAD + 2, y + 8, 64, 64)) : wxAt(num(c.weather_code), day, PAD, y + 4, 72)) + tx(PAD + 78, y + 59, temp, { s: 54, c: "#f2f8ff" });
    var x2 = PAD + 86 + tw(temp, 54), m2 = W - PAD - x2;
    O += tx(x2, y + 25, is[0], { s: 16, w: 700, m: m2 }) + tx(x2, y + 43, "feels like " + Math.round(num(c.apparent_temperature)) + "°", { s: 13.5, c: LT, m: m2 }) + tx(x2, y + 60, "H " + Math.round(num(d.temperature_2m_max[0])) + "° · L " + Math.round(num(d.temperature_2m_min[0])) + "°", { s: 13.5, c: LT, m: m2 }) + tx(x2, y + 77, "wind " + Math.round(num(c.wind_speed_10m)) + " mph" + (pr > 0 ? " · rain " + pr + "%" : ""), { s: 13.5, c: LT, m: m2 });
    y += 86;
    var one = !hw[1] || tw(hw[0] + ", " + hw[1], 14, 700, F) <= IN - 48, L2 = [[hw[0] + (one && hw[1] ? ", " + hw[1] : ""), { s: 14, w: 700, m: IN - 48 }]];
    if (!one)
        L2.push([hw[1].charAt(0).toUpperCase() + hw[1].slice(1), { s: 13.5, c: LT }]);
    if (hw[2])
        L2.push([hw[2], { s: 13.5, c: "#a9dcff", m: IN - 48 }, 1]);
    var wh = 16 + L2.length * 18.5;
    O += rr(PAD, y, IN, wh, 10, "rgba(143,208,255,.12)") + at(COAT, PAD + 9, y + 6, 22, 22);
    L2.forEach(function (q, i) { var Y = y + 22 + i * 18.5; O += tx(PAD + 39, Y, q[0], q[1]) + (q[2] ? at(DROP, PAD + 13, Y - 13, 14, 17) : ""); });
    y += wh + 4;
    var nD = Math.max(0, d.time.length - 1);
    if (H - PAD - y > 150) {
        O += h5(PAD, y + 14, "NEXT HOURS") + tx(W - PAD, y + 14, d.sunrise && d.sunset ? "sun " + clock(atMin(d.sunrise[0]), 1) + "–" + clock(atMin(d.sunset[0]), 1) : "", { s: 13, c: LT, a: "end" });
        y += 21;
        O += rr(PAD, y, IN, 82, 10, "rgba(143,208,255,.1)");
        var n = 7, cw = IN / n;
        for (var i = 0; i < n && i * 2 < h.time.length; i++) {
            var j = i * 2, cx = PAD + (i + .5) * cw, p = num((h.precipitation_probability || [])[j]);
            O += tx(cx, y + 16, i ? clock(atMin(h.time[j]), 1) : "Now", { s: 13, a: "middle", c: LT }) + wxAt(num(h.weather_code[j]), num((h.is_day || [])[j], 1) === 1, cx - 14, y + 20, 28) + tx(cx, y + 63, Math.round(num(h.temperature_2m[j])) + "°", { s: 14.5, w: 700, a: "middle" }) + (p >= 15 ? tx(cx, y + 77, p + "%", { s: 12, a: "middle", c: "#7cc8ff" }) : "");
        }
        y += 86;
    }
    O += h5(PAD, y + 14, "NEXT DAYS");
    y += 20;
    var k = Math.max(1, Math.min(nD, Math.floor((H - PAD + 2 - y) / 27))), rh = Math.min(36, (H - PAD + 2 - y) / k);
    var lo = 999, hi = -999;
    for (var i = 1; i <= k; i++) {
        lo = Math.min(lo, num(d.temperature_2m_min[i]));
        hi = Math.max(hi, num(d.temperature_2m_max[i]));
    }
    var _loop_5 = function (i) {
        var cy = y + (i - .5) * rh, a = num(d.temperature_2m_min[i]), b = num(d.temperature_2m_max[i]), bx = PAD + 152, bw = IN - 152 - 36, q = function (v) { return bx + (v - lo) / Math.max(1, hi - lo) * bw; }, p = num((d.precipitation_probability_max || [])[i]), g = grad("h", [[0, "#6cc3ff"], [1, "#ffc15a"]]);
        O += tx(PAD, cy + 5, i === 1 ? "Tmrw" : DOW[ymd(d.time[i]).getDay()], { s: 14.5, w: 700 }) + wxAt(num(d.weather_code[i]), true, PAD + 42, cy - 13, 26) + (p >= 20 ? tx(PAD + 74, cy + 4.8, p + "%", { s: 12.5, c: "#7cc8ff" }) : "") + tx(bx - 8, cy + 5, Math.round(a) + "°", { s: 14, a: "end", c: LT }) + rr(bx, cy - 3.5, bw, 7, 3.5, "#22364d") + g.d + rr(q(a), cy - 3.5, Math.max(7, q(b) - q(a)), 7, 3.5, g.u) + tx(W - PAD, cy + 5, Math.round(b) + "°", { s: 14, w: 700, a: "end" });
    };
    for (var i = 1; i <= k && i <= nD; i++) {
        _loop_5(i);
    }
    return { svg: done(), hits: HITS, list: null };
}
function cells(x, y, w, f, over) { var s = ""; var on = f * 12; for (var i = 0; i < 12; i++)
    s += rr(5 + i * 24.5, 8, 22, 18, 3, i + 1 <= on + .001 ? (over ? "#f07070" : "#b29cf5") : i < on ? (over ? "#a34848" : "#6a5ba0") : "#262236"); return at('<svg viewBox="0 0 309 34">' + rr(1, 4, 300, 26, 6, "#17151f", ' stroke="#5a5570" stroke-width="1.5"') + rr(302, 11, 6, 12, 2, "#5a5570") + s + "</svg>", x, y, w, w * 34 / 309); }
function weekBars(y, h, days, line, lab, cf) {
    var n = days.length, bw = IN / Math.max(1, n), mx = Math.max.apply(null, [line * 1.1].concat(days.map(function (d) { return num(d[1]); }))) || 1, base = y + h - 19, ah = h - 19 - 16, ly = base - line / mx * ah;
    O += ln(PAD, ly, W - PAD, ly, "#cfc6ff", 1.2, ' stroke-dasharray="4 3" opacity=".7"');
    days.forEach(function (d, i) { var v = num(d[1]), X = PAD + i * bw + bw * .12, w = bw * .76, bh = v / mx * ah, last = i === n - 1, t = v > 0 ? lab(v) : "", w2 = tw(t, 12) + 6; if (bh > 0)
        O += rr(X, base - Math.max(2, bh), w, Math.max(2, bh), 4, cf(v), last ? "" : ' opacity=".68"'); if (t)
        O += rr(X + w / 2 - w2 / 2, base - bh - 15, w2, 14, 3, "#21202f") + tx(X + w / 2, base - bh - 4, t, { s: 12, a: "middle", c: "#dcd6f5" }); O += tx(X + w / 2, y + h - 5, dayL(d[0]), { s: 13, w: last ? 700 : 400, a: "middle", c: last ? "#fff" : "#b8b0d6" }); });
}
var durMs = function (ms) { var m = Math.round(ms / 60000); return m < 60 ? m + "m" : Math.floor(m / 60) + "h " + m % 60 + "m"; };
function screenView(D) {
    begin("screen");
    var S = (D.x || {}).sc || {}, bt = S.mode === "batt", H = D.H, b = S.batt || {};
    var y = frame("screen", D, bt ? "BATTERY" : "SCREEN TIME", { sub: "", btns: [[bt ? "Screen" : "Battery", { op: "scmode", to: bt ? "" : "batt" }, {}]] });
    var say = function (a, b2) { O += rr(PAD, y + 4, IN, 58, 11, "rgba(185,165,255,.12)") + tx(PAD + 12, y + 27, a, { s: 14.5, w: 700, m: IN - 24 }) + tx(PAD + 12, y + 46, b2, { s: 13, c: SOFT, m: IN - 24 }); return { svg: done(), hits: HITS, list: null }; };
    if (!bt && S.ok === false)
        return say("Open Tracker Widgets, tap Allow screen time", "It stays on your phone.");
    if (bt && b.ok === false)
        return say("Battery by app needs a one-time permission", "The app’s README has the computer command.");
    var f, big, of, dv, dt, sub, days, line, lab, apps;
    if (bt) {
        f = num(b.pct) / 100;
        big = Math.round(num(b.pct)) + "%";
        of = "of a charge";
        dv = b.y != null ? num(b.pct) - b.y : null;
        dt = dv == null ? "" : Math.abs(dv) < 1 ? "same as yesterday" : Math.round(Math.abs(dv)) + "% vs yesterday";
        sub = [b.now, b.since ? "counting since " + b.since : ""].filter(Boolean).join(" · ");
        days = b.days || [];
        line = 100;
        lab = function (v) { return Math.round(v) + "%"; };
        apps = b.apps || [];
    }
    else {
        var lim = num(S.lim, 240) * 6e4, tot = num(S.total);
        f = tot / lim;
        big = durMs(tot);
        of = "of " + durMs(lim).replace(" 0m", "");
        dv = S.y ? tot - S.y : null;
        dt = dv == null ? "" : Math.abs(dv) < 6e4 ? "same as yesterday" : durMs(Math.abs(dv)) + " vs yesterday";
        sub = tot <= lim ? durMs(lim - tot) + " left today" : durMs(tot - lim) + " over your limit";
        days = S.days || [];
        line = num(S.lim, 240);
        lab = function (v) { return (v / 60).toFixed(1); };
        apps = S.apps || [];
    }
    O += tx(PAD, y + 38, big, { s: 40, w: 700, c: "#f3efff" }) + tx(PAD + tw(big, 40, 700) + 8, y + 38, of, { s: 14, c: "#b8b0d6" });
    var same = dt.slice(0, 4) === "same", dc = !dt || same ? SOFT : dv > 0 ? "#f2a65a" : "#6fd39b";
    if (dt)
        O += tx(W - PAD, y + 38, dt, { s: 13, w: 700, a: "end", c: dc }) + (same ? "" : tri(W - PAD - tw(dt, 13, 700) - 12, y + 33.5, dv > 0, dc));
    y += 48;
    O += cells(PAD, y, IN, Math.min(1, f), f > 1);
    y += 37;
    O += tx(PAD, y + 13, sub, { s: 13.5, c: !bt && f > 1 ? "#f07070" : SOFT, m: IN });
    y += 20;
    if (H - PAD - y > 190 && days.length) {
        var h = Math.min(104, (H - PAD - y) * .36);
        weekBars(y, h, days, line, lab, function (v) { return v > line ? "#f07070" : "#a78bf0"; });
        y += h + 4;
    }
    O += h5(PAD, y + 14, "TODAY BY APP");
    y += 22;
    var top = apps.length ? Math.max(.1, num(apps[0][2])) : 1, rows = apps.map(function (a) { var v = num(a[2]), t = bt ? (v < 10 ? v.toFixed(1) : Math.round(v)) + "%" : durMs(v), r = row(40, function () { return rr(2, 3, 30, 30, 8, "rgba(255,255,255,.08)") + tx(42, 16, a[1], { s: 14.5, m: IN - 50 - tw(t, 14, 700) }) + tx(IN, 16, t, { s: 14, w: 700, a: "end", c: "#e9e4ff" }) + rr(42, 23, IN - 42, 6, 3, "#2a2838") + rr(42, 23, Math.max(5, v / top * (IN - 42)), 6, 3, "#a78bf0"); }, 2); r.ic = [a[0], 2, 3, 30]; return r; });
    if (!rows.length)
        rows.push(row(30, function () { return tx(2, 18, bt ? "Counting starts now. Check back in a little while." : "Nothing over a minute yet today.", { s: 13.5, c: SOFT, m: IN }); }));
    return { svg: done(), hits: HITS, list: { x: PAD, y: y, w: IN, h: Math.max(40, H - PAD + 4 - y), rows: rows } };
}
function draw(kind, json) {
    UID = 0;
    var D = JSON.parse(json);
    D.now = D.now || {};
    D.min = num(D.now.min);
    D.iso = D.now.iso || "";
    D.H = Math.max(180, num(D.H, 520));
    var r = VIEWS[kind](D);
    r.svg = r.svg.replace("HHH", n1(D.H));
    r.h = D.H;
    if (r.list)
        r.list.rows = r.list.rows.map(function (q) { return ({ h: q.h, hits: q.hits, ic: q.ic, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n1(r.list.w) + " " + n1(q.h) + '">' + q.s + "</svg>" }); });
    return JSON.stringify(r);
}
var VIEWS = { health: health, money: moneyView, school: schoolView, schedule: scheduleView, sleep: sleepView, inbox: inboxView, calendar: calendarView, weather: weatherView, screen: screenView };
