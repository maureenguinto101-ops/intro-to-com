(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  
  var SAFE_COUNT = 12;
  var QUESTIONS = [
    ['Refers to all printed forms of communication that convey information, news, entertainment, or advertisements to the public. It remains influential in education, advertising, and community engagement.', 'Print Media'],
    ['Printed publications issued daily, weekly, or monthly, providing news, information, features, and advertisements.', 'Newspaper'],
    ['Newspapers that focus on serious journalism and national issues.', 'Broadsheet'],
    ['Newspapers that use shorter and often sensationalized stories and are popular among mass audiences.', 'Tabloids'],
    ['Periodical publications released weekly, monthly, or quarterly, containing more in-depth articles, interviews, and photographs.', 'Magazine'],
    ['Books used in schools and educational institutions.', 'Textbook'],
    ['Books containing imaginary stories and characters.', 'Fiction'],
    ['Printed works bound together that cover fiction, nonfiction, educational, or professional subjects.', 'Book'],
    ['Books used to find specific information, such as dictionaries and encyclopedias.', 'Reference Book'],
    ['A machine used to reproduce written materials in large quantities, making books and other printed materials faster and cheaper to produce.', 'Printing Press'],
    ['The period before the invention of the printing press, when communication and records were primarily created by hand.', 'Pre-print Era'],
    ['An early writing system from Mesopotamia that used wedge-shaped marks pressed into clay tablets.', 'Cuneiform'],
    ['The German inventor credited with developing the movable-type printing press in Europe around 1450.', 'Johannes Gutenburg'],
    ['A communication technology and mass medium that uses wireless signals to transmit audio content, including news, music, entertainment, and public announcements.', 'Radio'],
    ['A device used to transmit or receive electromagnetic signals.', 'Antenna'],
    ['A serialized dramatic program that follows continuing stories and characters.', 'Soap Opera'],
    ['A person who selects, introduces, and plays recorded music or other audio content for a radio audience.', 'DJ'],
    ['A communication technology that transmits sound and moving images to audiences. It provides news, entertainment, advertising, and other forms of information.', 'Television'],
    ['A form of digital communication that uses written words and text to exchange information.', 'Text-based Communication']
  ];
  var QUESTIONS = [
    ['Digital communication through social networking platforms that allow users to create, share, and interact with content.', 'Social Media Communication'],
    ['A collection of online productivity and collaboration tools.', 'Google Workspace'],
    ['A system of interconnected web pages and online resources accessed through the internet.', 'World Wide Web (WWW)'],
    ['An online space where people communicate by exchanging messages, usually in real time.', 'Chatroom'],
    ['Communication in which messages can be sent and received at different times. Participants do not need to be online simultaneously.', 'Asynchronous Communication (Time-Delayed Communication)'],
    ['Digital communication that primarily uses written text.', 'Text-Based CMC'],
    ['Indigenous precolonial Filipino writing script', 'Baybayin'],
    ['First Philippine newspaper.', 'Del Superior Govierno (1811)'],
    ['Publication used by Filipino reformists.', 'La Solidaridad (1889-1895)'],
    ['Social networking platform that became dominant in the Philippines.', 'Facebook'],
    ['Precursor of the modern internet.', 'ARPANET'],
    ['Influential Filipino-language magazine.', 'Liwayway (1922)'],
    ['Considered the first radio station in the Philippines.', 'KZKZ (1922)'],
    ['First printed book in the Philippines', 'Doctrina Christiana (1593)'],
    ['A Scottish inventor who demonstrated an early live television transmission in 1926 using mechanical television technology.', 'John Logie Baird'],
    ['An on-demand audio program, usually organized into episodes and focused on particular topics or interests. The module describes podcasts as a form of modern or digital radio.', 'Podcast'],
    ['The practice of gathering, investigating, writing, and reporting news and information.', 'Journalism'],
    ['The name used for small, independent, and underground publications that resisted censorship during Martial Law in the Philippines.', 'Mosquito Press'],
    ['A machine that produces complete lines of type for printing.', 'Linotype Machine']
  ];
  var ITEMS = [], i;
  for (i = 0; i < QUESTIONS.length || i < QUESTIONS.length; i++) {
    if (QUESTIONS[i]) ITEMS.push({ kind: 'question', q: QUESTIONS[i][0], a: QUESTIONS[i][1] });
    if (QUESTIONS[i]) ITEMS.push({ kind: 'question', q: QUESTIONS[i][0], a: QUESTIONS[i][1] });
  }
  function shuffle(arr) {
    for (var k = arr.length - 1; k > 0; k--) { var m = Math.floor(Math.random() * (k + 1)), t = arr[k]; arr[k] = arr[m]; arr[m] = t; }
    return arr;
  }
  var BOARD = [];
  function buildBoard() {
    var pool = shuffle(ITEMS.slice()).slice(0, 50 - SAFE_COUNT);
    while (pool.length < 50) pool.push({ safe: true });
    shuffle(pool);
    BOARD = [null].concat(pool);
  }
  buildBoard();

  /* ================= pixel helpers ================= */
  function rnd(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mul(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function k(v) { return Math.max(0, Math.min(255, Math.round(v * f))); }
    return 'rgb(' + k(r) + ',' + k(g) + ',' + k(b) + ')';
  }
  function rect(x, a, b, w, h, c) { x.fillStyle = c; x.fillRect(a, b, w, h); }

  function stoneTile(base, joint, seed) {
    var S = 32, c = mk(S, S), x = c.getContext('2d'), r = rnd(seed), a, b;
    for (b = 0; b < S; b++) for (a = 0; a < S; a++) { x.fillStyle = mul(base, 1 + (r() - 0.5) * 0.14); x.fillRect(a, b, 1, 1); }
    x.fillStyle = joint;
    for (b = 0; b < S; b += 8) x.fillRect(0, b, S, 1);
    for (b = 0; b < 4; b++) { var off = (b % 2) ? 8 : 0; for (a = off; a < S; a += 16) x.fillRect(a, b * 8, 1, 8); }
    return c.toDataURL();
  }
  var root = document.documentElement;
  root.style.setProperty('--stone-tex', 'url("' + stoneTile('#808a94', 'rgba(0,0,0,0.16)', 3) + '")');
  root.style.setProperty('--card-tex', 'url("' + stoneTile('#8d8d8d', 'rgba(0,0,0,0.2)', 11) + '")');

  /* ---------- TNT crate ---------- */
  function glyph(x, gx, gy, rows, col) {
    rows.forEach(function (row, j) { for (var k = 0; k < row.length; k++) if (row[k] === '#') { x.fillStyle = col; x.fillRect(gx + k, gy + j, 1, 1); } });
  }
  function drawTNT(c) {
    c.width = 16; c.height = 16;
    var x = c.getContext('2d');
    rect(x, 0, 0, 16, 16, '#5a1210');
    rect(x, 1, 1, 14, 14, '#d23a2e');
    rect(x, 1, 1, 14, 1, '#ee5a4a');
    rect(x, 1, 14, 14, 1, '#a82a20');
    rect(x, 1, 1, 1, 14, '#e24c3e');
    [5, 10].forEach(function (px) { rect(x, px, 2, 1, 3, '#9c241c'); rect(x, px, 12, 1, 2, '#9c241c'); });
    rect(x, 7, 2, 2, 2, '#2a1414');
    rect(x, 1, 5, 14, 7, '#ececec');
    rect(x, 1, 5, 14, 1, '#b8b8b8');
    rect(x, 1, 11, 14, 1, '#a0a0a0');
    var T = ['###', '.#.', '.#.', '.#.', '.#.'], N = ['#..#', '##.#', '#.##', '#..#', '#..#'];
    glyph(x, 2, 6, T, '#3a3a3a'); glyph(x, 6, 6, N, '#3a3a3a'); glyph(x, 11, 6, T, '#3a3a3a');
  }

  /* ---------- sprites for the scenery (original characters) ---------- */
  function spriteBot() {
    var c = mk(14, 22), x = c.getContext('2d');
    rect(x, 6, 0, 2, 2, '#ffd43b'); rect(x, 6, 2, 2, 2, '#6b6b6b');
    rect(x, 0, 4, 14, 11, '#2b5a1c'); rect(x, 1, 5, 12, 9, '#6cc24a'); rect(x, 1, 5, 12, 1, '#8fdc6a'); rect(x, 1, 13, 12, 1, '#4a9a32');
    rect(x, 3, 7, 3, 3, '#fff'); rect(x, 8, 7, 3, 3, '#fff'); rect(x, 4, 8, 2, 2, '#1b1b1b'); rect(x, 9, 8, 2, 2, '#1b1b1b');
    rect(x, 5, 11, 4, 1, '#1b1b1b'); rect(x, 4, 10, 1, 1, '#1b1b1b'); rect(x, 9, 10, 1, 1, '#1b1b1b');
    rect(x, 2, 15, 10, 6, '#2b5a1c'); rect(x, 3, 15, 8, 5, '#3f8f2a');
    rect(x, 3, 20, 3, 2, '#2b5a1c'); rect(x, 8, 20, 3, 2, '#2b5a1c');
    return c;
  }
  function spriteArcher() {
    var c = mk(16, 22), x = c.getContext('2d');
    rect(x, 2, 0, 10, 9, '#2a1f55'); rect(x, 3, 1, 8, 7, '#8a6fd1'); rect(x, 3, 3, 8, 2, '#ffe066');
    rect(x, 3, 9, 8, 8, '#5a4aa0'); rect(x, 3, 17, 3, 5, '#3a2f70'); rect(x, 8, 17, 3, 5, '#3a2f70');
    rect(x, 10, 10, 4, 2, '#5a4aa0');
    rect(x, 14, 3, 1, 14, '#8b5a2b'); rect(x, 13, 3, 1, 1, '#8b5a2b'); rect(x, 13, 16, 1, 1, '#8b5a2b'); rect(x, 13, 4, 1, 12, '#dddddd');
    return c;
  }
  function spriteHero() {
    var c = mk(16, 26), x = c.getContext('2d');
    rect(x, 2, 0, 8, 4, '#e8c13a'); rect(x, 2, 3, 8, 7, '#e0a878');
    rect(x, 3, 6, 2, 2, '#2a2a2a'); rect(x, 7, 6, 2, 2, '#2a2a2a'); rect(x, 4, 9, 4, 1, '#a8643a');
    rect(x, 0, 10, 12, 9, '#c0392b'); rect(x, 0, 17, 2, 2, '#e0a878'); rect(x, 10, 17, 2, 2, '#e0a878');
    rect(x, 2, 19, 8, 7, '#2f5d3a'); rect(x, 6, 20, 1, 6, '#1d3a24'); rect(x, 2, 25, 4, 1, '#222'); rect(x, 6, 25, 4, 1, '#222');
    rect(x, 12, 3, 2, 11, '#5ff0e0'); rect(x, 12, 3, 1, 11, '#c6fff8'); rect(x, 11, 14, 4, 1, '#6b4a26'); rect(x, 12, 15, 2, 3, '#4a3018');
    return c;
  }
  function spriteChick() {
    var c = mk(10, 10), x = c.getContext('2d');
    rect(x, 0, 2, 9, 7, '#ffd43b'); rect(x, 6, 1, 2, 1, '#e63946'); rect(x, 2, 5, 3, 2, '#f0b400');
    rect(x, 6, 3, 1, 1, '#222'); rect(x, 9, 4, 1, 2, '#f08a24'); rect(x, 2, 9, 1, 1, '#f08a24'); rect(x, 5, 9, 1, 1, '#f08a24');
    return c;
  }

  /* ---------- scenery ---------- */
  var scene = document.getElementById('scene');
  function leaves(x, x0, y0, w, h, r) {
    var cols = ['#3f8f2a', '#4fa534', '#2f7a20', '#5fb83a'];
    for (var j = 0; j < h; j++) for (var i2 = 0; i2 < w; i2++) {
      var c = r() < 0.1 ? '#256a18' : cols[Math.floor(r() * 4)];
      x.fillStyle = c; x.fillRect(x0 + i2, y0 + j, 1, 1);
    }
  }
  function cliff(x, x0, x1, top, h, r) {
    var gr = ['#62b13a', '#58a332', '#6bba41'], di = ['#8a5a2c', '#7c5025', '#966232'], st = ['#8a8a8a', '#7d7d7d', '#979797'];
    for (var a = x0; a < x1; a++) for (var y = top; y < h; y++) {
      var d = y - top, c;
      if (d === 0) c = '#7ed348'; else if (d < 3) c = gr[Math.floor(r() * 3)]; else if (d < 15) c = di[Math.floor(r() * 3)]; else c = st[Math.floor(r() * 3)];
      if (d >= 3 && ((a - x0) % 8 === 7 || d % 8 === 7)) c = mul(c, 0.85);
      x.fillStyle = c; x.fillRect(a, y, 1, 1);
    }
  }
  var x; /* scene context, assigned in drawScene */
  function cloud(cx, cy, w, h) {
    rect(x, cx, cy, w, h, '#f4f8fc');
    rect(x, cx + 3, cy - 2, Math.floor(w * 0.5), 2, '#f4f8fc');
    rect(x, cx, cy + h - 1, w, 1, '#d4e0ec');
  }
  function drawScene() {
    var W = window.innerWidth, H = window.innerHeight, P = W < 560 ? 3 : 4;
    var w = Math.ceil(W / P), h = Math.ceil(H / P), r = rnd(5), a, b, c;
    scene.width = w; scene.height = h; scene.style.width = (w * P) + 'px'; scene.style.height = (h * P) + 'px';
    x = scene.getContext('2d');
    x.clearRect(0, 0, w, h);

    /* distant hills */
    var steps = [], bi;
    for (bi = 0; bi < Math.ceil(w / 6) + 1; bi++) steps[bi] = Math.floor(r() * 12);
    var hc = ['#7d93a8', '#8aa0b4', '#6f879c'];
    for (a = 0; a < w; a++) {
      var ht = Math.floor(h * 0.62) - steps[Math.floor(a / 6)];
      for (b = ht; b < h; b++) { x.fillStyle = hc[Math.floor(r() * 3)]; x.fillRect(a, b, 1, 1); }
    }
    /* clouds */
    cloud(Math.floor(w * 0.08), Math.floor(h * 0.1), 26, 7);
    cloud(Math.floor(w * 0.72), Math.floor(h * 0.07), 24, 6);
    cloud(Math.floor(w * 0.5), Math.floor(h * 0.03), 18, 5);
    if (W >= 900) { cloud(Math.floor(w * 0.84), Math.floor(h * 0.17), 18, 5); cloud(Math.floor(w * 0.18), Math.floor(h * 0.22), 14, 5); }
    /* ground */
    var gy = h - 16;
    cliff(x, 0, w, gy, h, r);

    if (W >= 1000) {
      var wl = Math.floor(w * 0.15), top1 = Math.floor(h * 0.47), top2 = top1 + 16, tx;
      /* left tree */
      rect(x, 4, 12, 5, top1 - 12, '#6b4a26'); rect(x, 4, 12, 1, top1 - 12, '#4a3018');
      leaves(x, 0, 0, 28, 14, r); leaves(x, 6, 12, 16, 6, r);
      /* left cliff + lower ledge + waterfall */
      cliff(x, 0, wl, top1, h, r);
      cliff(x, wl, wl + 12, top2, h, r);
      var wfX = wl + 12, wfC = ['#3a6fe0', '#4f86ee', '#6ea0ff'];
      for (a = 0; a < 7; a++) for (b = top2 + 2; b < gy + 3; b++) {
        x.fillStyle = (b + a * 3) % 9 === 0 ? '#e8f2ff' : wfC[Math.floor(r() * 3)];
        x.fillRect(wfX + a, b, 1, 1);
      }
      /* bot on the ledge */
      x.drawImage(spriteBot(), Math.floor(wl * 0.55), top1 - 22);

      /* right side */
      var wr = Math.floor(w * 0.17), x0 = w - wr, topR = Math.floor(h * 0.58), topT = Math.floor(h * 0.3);
      cliff(x, x0, w, topR, h, r);
      cliff(x, x0 + 40, w, topT, h, r);
      /* mine entrance */
      var ex = x0 + 4, ey = topR - 24;
      rect(x, ex, ey, 28, 24, '#15100c');
      rect(x, ex + 3, ey + 3, 22, 21, '#0b0806');
      rect(x, ex + 10, ey + 14, 8, 10, '#3a2410');
      rect(x, ex + 12, ey + 16, 4, 6, '#e8a020');
      rect(x, ex, ey, 4, 24, '#8a5a2c'); rect(x, ex + 24, ey, 4, 24, '#8a5a2c'); rect(x, ex - 3, ey - 4, 34, 4, '#7c5025');
      rect(x, ex - 3, ey - 4, 34, 1, '#a8703a');
      /* lantern */
      rect(x, ex - 8, ey - 2, 1, 6, '#8a8a8a'); rect(x, ex - 11, ey + 4, 7, 8, '#2a2a2a'); rect(x, ex - 10, ey + 5, 5, 6, '#ffcf4a'); rect(x, ex - 9, ey + 6, 3, 3, '#fff3b0');
      /* right tree */
      rect(x, w - 9, 12, 5, topT - 12, '#6b4a26'); rect(x, w - 9, 12, 1, topT - 12, '#4a3018');
      leaves(x, w - 30, 0, 30, 14, r); leaves(x, w - 20, 12, 16, 6, r);
      /* archer on the high ledge */
      x.drawImage(spriteArcher(), x0 + 50, topT - 22);

      /* foreground characters (drawn larger for depth) */
      var hero = spriteHero(); x.drawImage(hero, 6, h - 28 * 2 + 2, hero.width * 2, hero.height * 2);
      var chick = spriteChick(); x.drawImage(chick, w - 30, h - 22, chick.width * 2, chick.height * 2);
    }
  }
  drawScene();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawScene, 120); });

  /* ================= board ================= */
  [].slice.call(document.querySelectorAll('.tnt-art')).forEach(drawTNT);

  var grid = document.getElementById('grid'), cells = [], countEl = document.getElementById('count');
  for (i = 1; i <= 50; i++) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'cell'; b.dataset.n = String(i); b.setAttribute('aria-label', 'Box ' + i);
    var cv = document.createElement('canvas'); drawTNT(cv); cv.setAttribute('aria-hidden', 'true');
    b.style.setProperty('--d', (-Math.random() * 4).toFixed(2) + 's');
    b.style.setProperty('--t', (2.8 + Math.random() * 1.6).toFixed(2) + 's');
    var nm = document.createElement('span'); nm.className = 'num'; nm.textContent = String(i);
    b.appendChild(cv); b.appendChild(nm);
    grid.appendChild(b); cells.push(b);
  }
  function updateCount() {
    var n = cells.filter(function (c) { return c.classList.contains('done'); }).length;
    countEl.textContent = 'Opened ' + n + ' of 50';
  }

  /* ================= popup ================= */
  var modal = document.getElementById('modal'), dialog = document.getElementById('dialog'),
      mTitle = document.getElementById('mTitle'), mBody = document.getElementById('mBody'),
      mMid = document.getElementById('mMid'), mAction = document.getElementById('mAction'),
      mAnswer = document.getElementById('mAnswer'), mAnsText = document.getElementById('mAnsText'),
      mClose = document.getElementById('mClose'), last = null;

  function openBox(n, cell) {
    var d = BOARD[n];
    last = cell;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    mAnswer.hidden = true; mMid.hidden = false;
    if (d.safe) {
      dialog.dataset.kind = 'safe';
      mTitle.textContent = 'Safe!';
      mBody.textContent = 'No bomb in box #' + n + '. Well done!';
      mAction.textContent = 'Continue'; mAction.dataset.mode = 'close';
    } else {
      dialog.dataset.kind = 'ask';
      mTitle.textContent = (d.kind === 'definition' ? 'Definition' : 'Question') + ' #' + n;
      mBody.textContent = d.q;
      mAnsText.textContent = d.a;
      mAction.textContent = 'Show Answer'; mAction.dataset.mode = 'answer';
    }
    cell.classList.add('done', d.safe ? 'safe' : 'ask');
    updateCount();
    mAction.focus();
  }
  function closeModal(restore) {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (restore !== false && last) last.focus();
  }

  grid.addEventListener('click', function (e) {
    var cell = e.target.closest('.cell');
    if (!cell) return;
    var n = parseInt(cell.dataset.n, 10);
    if (reduced) { openBox(n, cell); return; }
    cell.classList.add('boom');
    setTimeout(function () { cell.classList.remove('boom'); openBox(n, cell); }, 320);
  });
  mAction.addEventListener('click', function () {
    if (mAction.dataset.mode === 'close') { closeModal(); return; }
    mMid.hidden = true; mAnswer.hidden = false; mClose.focus();
  });
  mClose.addEventListener('click', function () { closeModal(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'Tab') {
      var f = [mClose]; if (!mMid.hidden) f.push(mAction);
      var idx = f.indexOf(document.activeElement);
      if (e.shiftKey) { f[(idx <= 0 ? f.length : idx) - 1].focus(); } else { f[(idx + 1) % f.length].focus(); }
      e.preventDefault();
    }
  });
  document.getElementById('reset').addEventListener('click', function () {
    cells.forEach(function (c) { c.classList.remove('done', 'safe', 'ask'); });
    buildBoard();
    updateCount();
    if (!modal.hidden) closeModal(false);
  });
})();
