(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- helpers ---------- */
  function rnd(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mul(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function k(v) { return Math.max(0, Math.min(255, Math.round(v * f))); }
    return 'rgb(' + k(r) + ',' + k(g) + ',' + k(b) + ')';
  }
  function rect(x, a, b, w, h, c) { x.fillStyle = c; x.fillRect(a, b, w, h); }
  function fromMap(map, pal, target) {
    var h = map.length, w = map[0].length, c = target || mk(w, h), x = c.getContext('2d');
    map.forEach(function (row, j) {
      for (var i = 0; i < row.length; i++) { var col = pal[row[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } }
    });
    return c;
  }
  function size(el, s) { el.style.width = el.width * s + 'px'; el.style.height = el.height * s + 'px'; }

  /* ---------- stone textures ---------- */
  function stoneTile(base, joint, seed) {
    var S = 32, c = mk(S, S), x = c.getContext('2d'), r = rnd(seed), i, j;
    for (j = 0; j < S; j++) for (i = 0; i < S; i++) { x.fillStyle = mul(base, 1 + (r() - 0.5) * 0.14); x.fillRect(i, j, 1, 1); }
    x.fillStyle = joint;
    for (j = 0; j < S; j += 8) x.fillRect(0, j, S, 1);
    for (j = 0; j < 4; j++) { var off = (j % 2) ? 8 : 0; for (i = off; i < S; i += 16) x.fillRect(i, j * 8, 1, 8); }
    return c.toDataURL();
  }
  var root = document.documentElement;
  root.style.setProperty('--stone-tex', 'url("' + stoneTile('#7e7e7e', 'rgba(0,0,0,0.14)', 3) + '")');
  root.style.setProperty('--card-tex', 'url("' + stoneTile('#8d8d8d', 'rgba(0,0,0,0.2)', 11) + '")');

  /* ---------- icons ---------- */
  function bookIcon() {
    var c = mk(16, 16), x = c.getContext('2d');
    rect(x, 0, 3, 16, 11, '#5a3a1a');
    rect(x, 0, 13, 16, 1, '#3a220c');
    rect(x, 1, 2, 6, 10, '#f4ead0');
    rect(x, 9, 2, 6, 10, '#f4ead0');
    rect(x, 7, 3, 2, 10, '#8a6a3a');
    [4, 6, 8, 10].forEach(function (y) { rect(x, 2, y, 4, 1, '#b8a47c'); rect(x, 10, y, 4, 1, '#b8a47c'); });
    rect(x, 1, 2, 6, 1, '#fffaf0'); rect(x, 9, 2, 6, 1, '#fffaf0');
    return c;
  }
  function pickaxeIcon() {
    return fromMap([
      '................',
      '....hhhhhhh.....',
      '..hhHHHHHHHhh...',
      '.hHHsssssssHHh..',
      '.hHs..dd...hHh..',
      '.hh..dd......hh.',
      '.h..dd.......h..',
      '...dd...........',
      '..dd............',
      '.dd.............',
      '.dd.............',
      'dd..............',
      'ee..............',
      '................',
      '................',
      '................'
    ], { h: '#5b5b5b', H: '#d2d2d2', s: '#8f8f8f', d: '#9a6532', e: '#5a3716' });
  }
  function diamondIcon() {
    return fromMap([
      '................',
      '................',
      '....bbbbbbbb....',
      '...bCCCCCCCCb...',
      '..bCwwCCCCCCDb..',
      '..bCwCCCCCCCDb..',
      '..bCCCCCCCCCDb..',
      '...bCCCCCCCDb...',
      '...bCCCCCCDDb...',
      '....bCCCCDDb....',
      '.....bCCDDb.....',
      '......bDDb......',
      '.......bb.......',
      '................',
      '................',
      '................'
    ], { b: '#146b72', C: '#4de8d8', w: '#e8fffb', D: '#25b5b0' });
  }
  var ICONS = { book: bookIcon, pickaxe: pickaxeIcon, diamond: diamondIcon };

  /* ---------- grass cube ---------- */
  function drawCube(c) {
    var S = 32, x = c.getContext('2d'), r = rnd(7), px, py, i, j;
    var top = [[16, 1], [30, 8], [16, 15], [2, 8]];
    var left = [[2, 8], [16, 15], [16, 30], [2, 23]];
    var right = [[16, 15], [30, 8], [30, 23], [16, 30]];
    function inside(p, poly) {
      var s = 0;
      for (var k = 0; k < poly.length; k++) {
        var a = poly[k], b = poly[(k + 1) % poly.length];
        var cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
        if (cr === 0) continue;
        var sg = cr > 0 ? 1 : -1;
        if (s && sg !== s) return false;
        s = sg;
      }
      return true;
    }
    var drip = []; for (i = 0; i < S; i++) drip[i] = 3 + Math.floor(r() * 4);
    var topG = ['#6cbf43', '#5fae38', '#74c94a'], dirt = ['#8b5a2b', '#7a4e24', '#9a6532'], grass = ['#62b13a', '#58a332', '#6bba41'];
    var fill = [], solid = [];
    for (j = 0; j < S; j++) { fill[j] = []; solid[j] = []; }
    for (j = 0; j < S; j++) for (i = 0; i < S; i++) {
      var p = [i + 0.5, j + 0.5], col = null;
      if (inside(p, top)) { col = topG[Math.floor(r() * 3)]; }
      else {
        var isL = inside(p, left), isR = !isL && inside(p, right);
        if (isL || isR) {
          var edge = isL ? 8 + (p[0] - 2) * 0.5 : 15 - (p[0] - 16) * 0.5;
          var f = isL ? 0.8 : 0.6;
          var base = (p[1] - edge) < drip[i] ? grass[Math.floor(r() * 3)] : dirt[Math.floor(r() * 3)];
          col = mul(base, f);
        }
      }
      if (col) { fill[j][i] = col; solid[j][i] = true; }
    }
    for (j = 0; j < S; j++) for (i = 0; i < S; i++) {
      if (!solid[j][i]) continue;
      var edgeP = !solid[j - 1] || !solid[j + 1] || !solid[j][i - 1] || !solid[j][i + 1] || !solid[j - 1][i] || !solid[j + 1][i];
      x.fillStyle = edgeP ? '#1d2a12' : fill[j][i];
      x.fillRect(i, j, 1, 1);
    }
  }

  /* ---------- scenery sprites ---------- */
  function drawCloud(c) {
    var x = c.getContext('2d');
    rect(x, 2, 3, 20, 4, '#ececec'); rect(x, 5, 1, 8, 3, '#f6f6f6'); rect(x, 11, 0, 8, 4, '#f6f6f6'); rect(x, 0, 4, 24, 3, '#ececec');
    rect(x, 1, 6, 22, 1, '#c9c9c9');
  }
  function drawMascot(c) {
    var x = c.getContext('2d');
    rect(x, 6, 0, 2, 2, '#ffd43b');
    rect(x, 6, 2, 2, 2, '#6b6b6b');
    rect(x, 0, 4, 14, 11, '#2b5a1c');
    rect(x, 1, 5, 12, 9, '#6cc24a');
    rect(x, 1, 5, 12, 1, '#8fdc6a');
    rect(x, 1, 13, 12, 1, '#4a9a32');
    rect(x, 3, 7, 3, 3, '#ffffff'); rect(x, 8, 7, 3, 3, '#ffffff');
    rect(x, 4, 8, 2, 2, '#1b1b1b'); rect(x, 9, 8, 2, 2, '#1b1b1b');
    rect(x, 5, 11, 4, 1, '#1b1b1b'); rect(x, 4, 10, 1, 1, '#1b1b1b'); rect(x, 9, 10, 1, 1, '#1b1b1b');
    rect(x, 2, 15, 10, 6, '#2b5a1c');
    rect(x, 3, 15, 8, 5, '#3f8f2a');
    rect(x, 3, 20, 3, 2, '#2b5a1c'); rect(x, 8, 20, 3, 2, '#2b5a1c');
  }
  function drawChest(c) {
    var x = c.getContext('2d');
    rect(x, 0, 4, 16, 10, '#7a4a1c');
    rect(x, 0, 0, 16, 5, '#9a6428');
    rect(x, 0, 0, 16, 1, '#b57a36');
    rect(x, 0, 5, 16, 1, '#2a1608');
    rect(x, 0, 9, 16, 1, '#5a3410');
    rect(x, 7, 4, 2, 4, '#cfcfcf'); rect(x, 7, 6, 2, 1, '#8a8a8a');
    rect(x, 0, 0, 1, 14, '#2a1608'); rect(x, 15, 0, 1, 14, '#2a1608'); rect(x, 0, 13, 16, 1, '#2a1608'); rect(x, 0, 0, 16, 1, '#2a1608');
  }
  var FLAME = [
    ['...o....', '..ooy...', '..oyyo..', '.oyyyyo.', '.oyWWyo.', '.oyWWyo.', '..oyyo..', '...oo...'],
    ['....o...', '..ooo...', '..oyyo..', '.oyyyyo.', '.oyWWyo.', '.oyWWyo.', '..oyyo..', '...oo...']
  ];
  function drawTorch(c, frame) {
    var x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    fromMap(FLAME[frame], { o: '#e8590c', y: '#ffb703', W: '#fff3b0' }, mk(8, 8));
    var f = fromMap(FLAME[frame], { o: '#e8590c', y: '#ffb703', W: '#fff3b0' });
    x.drawImage(f, 0, 0);
    rect(x, 3, 8, 1, 12, '#8b5a2b'); rect(x, 4, 8, 1, 12, '#5a3716');
  }

  /* ---------- terrain ---------- */
  function stoneBlock(x, ci, yTop, r) {
    var g = ['#8a8a8a', '#7d7d7d', '#999999'], i, j;
    for (j = 0; j < 8; j++) for (i = 0; i < 8; i++) {
      var col = g[Math.floor(r() * 3)];
      if (i === 7 || j === 7) col = mul(col, 0.8);
      x.fillStyle = col; x.fillRect(ci * 8 + i, yTop + j, 1, 1);
    }
  }
  function drawGround(W, P) {
    var g = document.getElementById('ground');
    var rows = Math.ceil(150 / P), cols = Math.ceil(W / (8 * P)) + 1, w = cols * 8;
    g.width = w; g.height = rows; g.style.width = (w * P) + 'px'; g.style.height = (rows * P) + 'px';
    var x = g.getContext('2d'), r = rnd(42), flat = 14;
    var flatL = (W < 560 ? 150 : 260) / (8 * P), flatR = (W < 560 ? W - 230 : W - 360) / (8 * P);
    var h = [], cur = flat - 4, i, cx, y;
    for (i = 0; i < cols; i++) {
      if (i < flatL || i > flatR) { h[i] = flat; continue; }
      var d = r(); if (d < 0.3) cur -= 2; else if (d > 0.7) cur += 2;
      cur = Math.max(flat - 8, Math.min(flat - 2, cur)); h[i] = cur;
    }
    var grass = ['#62b13a', '#58a332', '#6bba41'], dirt = ['#8a5a2c', '#7c5025', '#966232'];
    for (i = 0; i < cols; i++) {
      var top = rows - h[i];
      for (cx = 0; cx < 8; cx++) for (y = top; y < rows; y++) {
        var dd = y - top, col;
        if (dd === 0) col = ['#7ed348', '#72c63c'][Math.floor(r() * 2)];
        else if (dd < 3) col = grass[Math.floor(r() * 3)];
        else if (dd === 3 && r() < 0.45) col = '#58a332';
        else { col = r() < 0.08 ? '#7a7a7a' : dirt[Math.floor(r() * 3)]; if (cx === 7 || dd % 8 === 7) col = mul(col, 0.86); }
        x.fillStyle = col; x.fillRect(i * 8 + cx, y, 1, 1);
      }
    }
    [[Math.floor(cols * 0.28), 2], [Math.floor(cols * 0.72), 1]].forEach(function (p) {
      var ci = p[0];
      if (ci + 1 >= cols || ci <= flatL || ci + 1 >= flatR) return;
      var t0 = rows - h[ci];
      stoneBlock(x, ci, t0 - 8, r);
      if (p[1] === 2) stoneBlock(x, ci, t0 - 16, r);
      stoneBlock(x, ci + 1, rows - h[ci + 1] - 8, r);
    });
  }

  /* ---------- build ---------- */
  var cube = document.getElementById('cube'); cube.width = 32; cube.height = 32; drawCube(cube);
  var mascot = document.getElementById('mascot'); mascot.width = 14; mascot.height = 22; drawMascot(mascot);
  var chest = document.getElementById('chest'); chest.width = 16; chest.height = 14; drawChest(chest);
  var torch = document.getElementById('torch'); torch.width = 8; torch.height = 20; var frame = 0; drawTorch(torch, frame);
  var clouds = [].slice.call(document.querySelectorAll('.cloud'));
  clouds.forEach(function (c) { c.width = 24; c.height = 7; drawCloud(c); });
  var buttons = [].slice.call(document.querySelectorAll('.module'));
  var icons = buttons.map(function (b) {
    var c = b.querySelector('.icon'), src = ICONS[b.dataset.icon]();
    c.width = 16; c.height = 16; c.getContext('2d').drawImage(src, 0, 0);
    return c;
  });
  buttons.forEach(function (b, k) {
    var r = rnd(100 + k * 17), x = 100, pts = [];
    while (x > 0) { var w = 6 + r() * 5, hh = 50 + r() * 50, x2 = Math.max(0, x - w); pts.push(x.toFixed(1) + '% ' + hh.toFixed(0) + '%'); pts.push(x2.toFixed(1) + '% ' + hh.toFixed(0) + '%'); x = x2; }
    b.style.setProperty('--drip', 'polygon(0 0, 100% 0, ' + pts.join(', ') + ')');
  });

  function layout() {
    var W = window.innerWidth, P = W < 560 ? 3 : 4, small = W < 560;
    size(cube, small ? 3 : 4);
    size(mascot, P + 2); size(chest, P + 2); size(torch, P + 1);
    icons.forEach(function (c) { size(c, small ? 4 : 5); });
    var cs = small ? [5, 6, 4, 4] : [8, 9, 6, 7];
    clouds.forEach(function (c, i) { size(c, cs[i]); });
    root.style.setProperty('--flat', (14 * P) + 'px');
    drawGround(W, P);
  }
  layout();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 120); });

  if (!reduced) setInterval(function () { frame ^= 1; drawTorch(torch, frame); }, 240);

  /* ---------- interaction ---------- */
  var panel = document.getElementById('quest'), qt = document.getElementById('questText'), bar = document.getElementById('xpFill'), timer;
    var LINKS = {
    '6': 'module_6.html',
    '7': 'module_7.html'
  };
  function go(btn) {
    var url = LINKS[btn.dataset.id];
    if (url) setTimeout(function () { window.location.href = url; }, 350);
  }

  function select(btn) {
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    var name = btn.querySelector('.label').textContent;
    panel.hidden = false;
    clearInterval(timer);
    if (reduced) { qt.textContent = name + ' is ready!'; bar.style.width = '100%'; go(btn); return; }
    var pct = 0; qt.textContent = 'Loading ' + name + '...'; bar.style.width = '0%';
    timer = setInterval(function () {
      pct = Math.min(100, pct + 8);
      bar.style.width = pct + '%';
      if (pct >= 100) { clearInterval(timer); qt.textContent = name + ' is ready!'; go(btn); }
    }, 70);
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { select(b); }); });
  document.getElementById('modules').addEventListener('keydown', function (e) {
    var i = buttons.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { buttons[(i + 1) % buttons.length].focus(); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { buttons[(i + buttons.length - 1) % buttons.length].focus(); e.preventDefault(); }
  });
})();
