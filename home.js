{
  const root = document.documentElement;
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const L = (tr, en) => root.dataset.l === 'en' ? en : tr;
  const calm = !root.classList.contains('js');
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };
  const IMG = 'img/oyun/';
  const redraw = [];
  const pic = src => Object.assign(new Image(), { src: IMG + src + '.webp', alt: '', draggable: false, decoding: 'sync' });

  /* dil ve ses */
  $('#dil').onclick = () => {
    root.dataset.l = root.lang = L('en', 'tr');
    store.set('dil', root.lang);
    redraw.forEach(f => f());
  };
  let sound = store.get('ses') !== '0', ac;
  const ses = $('#ses');
  ses.setAttribute('aria-pressed', sound);
  ses.onclick = () => { sound = !sound; ses.setAttribute('aria-pressed', sound); store.set('ses', sound ? '1' : '0'); beep([660]); };
  function beep(notes, type = 'triangle', len = .09, slide = 1) {
    if (!sound) return;
    try {
      ac ||= new AudioContext();
      ac.resume();
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * len;
        o.type = type;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
        g.gain.setValueAtTime(.12, t);
        g.gain.exponentialRampToValueAtTime(.001, t + len * 1.6);
        o.connect(g).connect(ac.destination);
        o.start(t); o.stop(t + len * 1.7);
      });
    } catch {}
  }
  const win = () => beep([523, 659, 784, 1047], 'triangle', .11);
  const quack = () => beep([520, 430], 'sawtooth', .08, .6);

  $('#hareket').onclick = () => { store.set('hareket', calm ? '1' : '0'); scrollTo({ top: 0, behavior: 'instant' }); location.reload(); };

  /* geçit töreni */
  const parade = $('.parade');
  parade.onclick = e => {
    const p = e.target.closest('.p');
    if (!p) return;
    p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop');
    if (p.matches('.pd')) quack();
    else if (p.matches('.pv')) beep([392, 392], 'square', .1);
    else beep([988, 1319], 'triangle', .08);
  };
  new IntersectionObserver(([e]) => parade.classList.toggle('off-screen', !e.isIntersecting)).observe(parade);

  function message(box, title, text, button, onClick, img) {
    const m = $('.msg', box), b = document.createElement('b'), s = document.createElement('span'), k = document.createElement('button');
    b.textContent = title; s.textContent = text; k.textContent = button; k.type = 'button';
    k.onclick = () => { m.hidden = true; onClick(); };
    m.replaceChildren(...(img ? [pic(img)] : []), b, s, k);
    m.hidden = false;
    $('.sr', box).textContent = title + ' ' + text;
  }

  /* Van Jam: oyunun 3, 5 ve 6. bölümleri. Sütunlar alttan üste yazılır. */
  {
    const box = $('#vj'), cols = $('.cols', box), tray = $('.tray', box), dock = $('.dock', box), queue = $('.queue', box);
    const LETTERS = 'RBYGPOCK', COLORS = ['#c4202f', '#3a8fd0', '#e8bd2c', '#58a13f', '#6b3596', '#f4621f', '#33a89f', '#d9628f'];
    const NAMES = [['kırmızı', 'red'], ['mavi', 'blue'], ['sarı', 'yellow'], ['yeşil', 'green'], ['mor', 'purple'], ['turuncu', 'orange'], ['turkuaz', 'teal'], ['pembe', 'pink']];
    const LEVELS = [
      { c: ['R R R Y', 'B B B Y', 'G G G Y'], v: 'R3 B3 G3 Y3' },
      { c: ['K K K K K K', 'G G R R R R', 'K R R', 'G G G R R G G', 'K G'], v: 'R4 G4 R4 G4 K4 K4' },
      { c: ['O R G G K R', 'O O O O O', 'B B G R R K O', 'B R R', 'B B B R K', 'B B'], v: 'O4 K3 R4 G3 R3 B4 O3 B4' }
    ];
    let n = 0, s, chain = Promise.resolve(), run = 0, end;
    const runLen = c => { let k = 1; while (k < c.length && c[c.length - 1 - k] === c[c.length - 1]) k++; return c.length ? k : 0; };

    function start() {
      run++; end = null;
      const lv = LEVELS[n];
      s = { c: lv.c.map(x => x.split(' ').map(l => LETTERS.indexOf(l))), q: lv.v.split(' ').map(v => ({ k: LETTERS.indexOf(v[0]), need: +v[1], has: 0 })), d: [], t: Array(5).fill(null) };
      s.d = s.q.splice(0, 3);
      $('.msg', box).hidden = true;
      draw();
    }
    function draw(arrived = -1) {
      $('.lv', box).textContent = L('Bölüm ', 'Level ') + (n + 1) + ' / ' + LEVELS.length;
      cols.replaceChildren(...s.c.map((c, i) => {
        const b = document.createElement('button'), r = runLen(c);
        b.type = 'button';
        b.disabled = !c.length;
        b.setAttribute('aria-label', L('Sütun ', 'Column ') + (i + 1) + (c.length ? ': ' + r + ' ' + L(...NAMES[c.at(-1)]) : ''));
        b.append(...c.map((k, j) => { const im = pic('koli-' + k); if (j >= c.length - r) im.className = 'run'; return im; }));
        b.onclick = () => { const id = run; chain = chain.then(() => id === run && tap(i)); };
        return b;
      }));
      tray.replaceChildren(...s.t.map(k => { const d = document.createElement('div'); if (k !== null) d.append(pic('koli-' + k)); return d; }));
      dock.replaceChildren(...s.d.map((v, i) => {
        const d = document.createElement('div');
        if (!v) return d;
        const p = document.createElement('span');
        p.className = 'need'; p.style.setProperty('--c', COLORS[v.k]);
        for (let j = 0; j < v.need; j++) p.append(Object.assign(document.createElement('i'), { className: j < v.has ? 'f' : '' }));
        d.append(pic('van-' + v.k), p);
        if (i === arrived) d.className = 'in-v';
        return d;
      }));
      queue.replaceChildren(L('Sırada', 'Next'), ...s.q.map(v => pic('van-' + v.k)));
      if (!s.q.length) queue.textContent = '';
    }
    async function fly(k, from, to) {
      if (calm || !from || !to) return;
      const f = pic('koli-' + k), a = from, b = to.getBoundingClientRect();
      f.className = 'fly';
      f.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.width}px`;
      document.body.append(f);
      const x = b.x + b.width / 2 - a.x - a.width / 2, y = b.y + b.height / 2 - a.y - a.height / 2;
      await f.animate([{ transform: 'none' }, { transform: `translate(${x * .5}px,${y * .5 - 30}px) scale(1.1)` }, { transform: `translate(${x}px,${y}px) scale(.6)` }], { duration: 210, easing: 'ease-in' }).finished.catch(() => {});
      f.remove();
    }
    async function depart(i) {
      const el = dock.children[i];
      beep([330, 440, 554], 'triangle', .07);
      if (!calm) await el.animate([{ transform: 'none' }, { transform: 'translateX(-8px)', offset: .25 }, { transform: 'translateX(420%)' }], { duration: 420, easing: 'ease-in' }).finished.catch(() => {});
      s.d[i] = s.q.shift() || null;
      draw(i);
      const v = s.d[i];
      if (!v) return;
      await wait(200);
      for (let j = 0; j < 5 && v.has < v.need; j++) if (s.t[j] === v.k) {
        const from = tray.children[j].firstChild.getBoundingClientRect();
        s.t[j] = null; tray.children[j].replaceChildren();
        await fly(v.k, from, dock.children[i]);
        v.has++; beep([700], 'triangle', .05); draw();
      }
      if (v.has === v.need) await depart(i);
    }
    async function tap(i) {
      const c = s.c[i], r = runLen(c), id = run;
      if (!r || end) return;
      for (let j = 0; j < r; j++) {
        const k = c.at(-1), from = cols.children[i].lastChild.getBoundingClientRect();
        c.pop(); cols.children[i].lastChild.remove();
        const d = s.d.findIndex(v => v && v.k === k && v.has < v.need);
        if (d >= 0) {
          await fly(k, from, dock.children[d]);
          if (id !== run) return;
          s.d[d].has++;
          beep([600 + s.d[d].has * 60], 'triangle', .05);
          draw();
          if (s.d[d].has === s.d[d].need) await depart(d);
        } else {
          const f = s.t.indexOf(null);
          if (f < 0) { finish('lose'); return; }
          await fly(k, from, tray.children[f]);
          if (id !== run) return;
          s.t[f] = k;
          beep([260], 'triangle', .07);
          draw();
          if (!s.t.includes(null)) tray.classList.add('warn'); else tray.classList.remove('warn');
        }
        if (id !== run) return;
      }
      draw();
      if (s.d.every(v => !v)) finish('win');
    }
    function finish(how) {
      if (how) { end = how; how === 'win' ? win() : beep([300, 240, 180], 'triangle', .14); }
      if (!end) return;
      const last = n === LEVELS.length - 1;
      if (end === 'lose') message(box, L('Raf doldu!', 'Shelf full!'), L('Önce kamyoneti hazır olan renkleri yükle.', 'Load the colours whose vans are waiting first.'), L('Tekrar dene', 'Try again'), start);
      else message(box, L('Teslim edildi!', 'Delivered!'), last ? L('Üç bölümü de bitirdin. Oyunda 97 bölüm daha var.', 'You cleared all three. There are 97 more in the game.') : L('Sıradaki bölüm biraz daha zor.', 'The next level is a little harder.'), last ? L('Baştan oyna', 'Play again') : L('Sonraki bölüm', 'Next level'), () => { n = last ? 0 : n + 1; start(); }, 'van-yuz');
    }
    $('.re', box).onclick = start;
    redraw.push(() => { draw(); finish(); });
    start();
  }

  /* Quackbound: oyunun ilk üç göleti, kurallar oyundakiyle aynı */
  {
    const box = $('#qb'), pond = $('.pond', box), W = 5;
    const PONDS = [
      { name: ['İlk kulaç', 'First strokes'], s: 20, nest: 4, r: [15, 6, 12, 8], m: [22, 23, 9], best: 2 },
      { name: ['Kaptan değişimi', 'Captain swap'], s: 15, nest: 2, r: [14, 24, 6, 8, 20], m: [17, 19, 7], best: 3 },
      { name: ['Nilüfer geçidi', 'Lily pass'], s: 8, nest: 4, r: [24, 18, 20, 3], m: [11, 6, 14], best: 5 }
    ];
    const ROCK = '<svg viewBox="0 0 60 60"><ellipse cx="30" cy="46" rx="25" ry="9" fill="#0b2f55" opacity=".25"/><path d="M6 40c0-15 10-27 24-27s24 12 24 27c0 8-48 8-48 0z" fill="#8a97a6"/><path d="M12 32c3-11 9-16 18-16 8 0 14 4 17 11-9 3-24 9-35 5z" fill="#b8c3ce"/><path d="M17 24a13 9 0 1 1 25-3l-12 2z" fill="#6cc04a"/><circle cx="24" cy="18" r="3.500" fill="#ff9cc0"/></svg>';
    const NEST = '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="#b9753a"/><circle cx="30" cy="30" r="26" fill="none" stroke="#e8b26c" stroke-width="5" stroke-dasharray="9 5"/><circle cx="30" cy="30" r="18" fill="#fff3d6"/><path d="M30 42 18.500 30.500a7 7 0 0 1 11.500-7.500 7 7 0 0 1 11.500 7.500z" fill="#ef3b45"/></svg>';
    let n = 0, line, miss, els, moves, past, busy, done, look = 'kaptan', x0, y0;
    const put = (el, p) => el.style.transform = `translate(${p % W * 100}%,${Math.floor(p / W) * 100}%)`;
    const cell = html => { const d = document.createElement('div'); d.innerHTML = html; return d; };
    const labels = () => {
      $('.lv', box).textContent = (n + 1) + '. ' + L(...PONDS[n].name);
      $('.mv', box).textContent = L('Hamle ', 'Moves ') + moves + ' · ' + L('hedef ', 'target ') + PONDS[n].best;
      pond.setAttribute('aria-label', L('Quackbound göleti. Ok tuşlarıyla kaydır, boşlukla kaptanı değiştir.', 'Quackbound pond. Slide with the arrow keys, swap captain with space.'));
      $('.undo', box).disabled = !past.length;
      $('.swap', box).disabled = line.length < 2;
    };
    function dress() {
      line.forEach((p, i) => {
        const el = els.get(p), im = el.firstChild, src = IMG + 'ordek-' + (i ? 'yavru' : look) + '.webp';
        el.classList.toggle('c', !i);
        if (im.getAttribute('src') !== src) im.src = src;
      });
    }
    function start() {
      const p = PONDS[n];
      line = [p.s]; miss = [...p.m]; moves = 0; past = []; busy = done = false;
      $('.msg', box).hidden = true;
      build();
    }
    function build() {
      const p = PONDS[n], add = (h, at) => { const d = cell(h); put(d, at); return d; };
      els = new Map();
      const ducks = [...miss, ...line].map(at => { const d = document.createElement('div'); d.className = 'd'; d.append(pic('ordek-yavru')); put(d, at); els.set(at, d); return d; });
      pond.replaceChildren(...p.r.map(r => add(ROCK, r)), add(NEST, p.nest), ...ducks);
      dress(); labels();
    }
    const won = () => line[0] === PONDS[n].nest && !miss.length;
    async function act(a) {
      if (busy || done) return;
      const before = { line: [...line], miss: [...miss], moves };
      if (a === 4) {
        if (line.length < 2) return;
        line.reverse(); dress(); quack();
        els.get(line[0]).classList.add('pop');
        setTimeout(() => $$('.pop', pond).forEach(e => e.classList.remove('pop')), 320);
      } else {
        const d = [1, -1, -W, W][a], p = PONDS[n];
        let went = false;
        busy = true;
        while (!won()) {
          const q = line[0] + d;
          if (q < 0 || q >= W * W || Math.abs(q % W - line[0] % W) > 1 || p.r.includes(q) || line.includes(q)) break;
          const got = miss.includes(q), old = line, chain = old.map(c => els.get(c));
          went = true;
          if (got) {
            /* yavru öne geçilen karede bekler, sıranın sonuna katılır */
            const baby = els.get(q);
            miss = miss.filter(m => m !== q);
            line = [q, ...old];
            chain.push(baby);
            baby.classList.add('pop');
            beep([660 + line.length * 90], 'triangle', .06);
          } else line = [q, ...old.slice(0, -1)];
          els = new Map([...miss.map(m => [m, els.get(m)]), ...line.map((c, i) => [c, chain[i]])]);
          line.forEach(c => put(els.get(c), c));
          await wait(115);
        }
        busy = false;
        $$('.pop', pond).forEach(e => e.classList.remove('pop'));
        if (!went) { pond.classList.add('no'); setTimeout(() => pond.classList.remove('no'), 220); beep([170], 'triangle', .07); return; }
        dress();
      }
      moves++; past.push(before); labels();
      if (won()) { done = true; win(); await wait(350); end(); }
    }
    function end() {
      if (!done) return;
      const last = n === PONDS.length - 1, b = PONDS[n].best;
      message(box, moves <= b ? L('Kusursuz!', 'Perfect!') : L('Herkes yuvada!', 'Everyone is home!'),
        L(`${moves} hamlede bitirdin.`, `You finished in ${moves} moves.`) + (moves > b ? L(` En kısa yol ${b} hamle.`, ` The shortest way is ${b}.`) : ''),
        last ? L('Baştan oyna', 'Play again') : L('Sonraki gölet', 'Next pond'), () => { n = last ? 0 : n + 1; start(); }, 'ordek-' + look);
    }
    $$('[data-a]', box).forEach(b => b.onclick = () => act(+b.dataset.a));
    $('.undo', box).onclick = () => { if (busy || done || !past.length) return; ({ line, miss, moves } = past.pop()); build(); };
    pond.onkeydown = e => {
      const a = { ArrowRight: 0, ArrowLeft: 1, ArrowUp: 2, ArrowDown: 3, ' ': 4 }[e.key];
      if (a !== undefined) { e.preventDefault(); act(a); }
    };
    pond.onpointerdown = e => { x0 = e.clientX; y0 = e.clientY; pond.setPointerCapture(e.pointerId); };
    pond.onpointerup = e => {
      const x = e.clientX - x0, y = e.clientY - y0;
      if (Math.max(Math.abs(x), Math.abs(y)) < 18) return;
      act(Math.abs(x) > Math.abs(y) ? (x > 0 ? 0 : 1) : (y > 0 ? 3 : 2));
    };
    $$('.caps button').forEach(b => b.onclick = () => {
      look = b.dataset.k;
      $$('.caps button').forEach(o => o.setAttribute('aria-pressed', o === b));
      dress(); quack();
    });
    redraw.push(() => { labels(); end(); });
    start();
  }

  /* Money Stack Tycoon: 20 saniyelik piyasa turu */
  {
    const box = $('#ms'), cv = $('canvas', box), g = cv.getContext('2d'), act = $('.act', box), note = $('.note', box), boss = $('.boss', box);
    const N = 200, SEC = 20;
    let data = [], at = 0, cash = 1000, units = 0, marks = [], state = 'idle', t0, best = +store.get('piyasa') || 0;
    const fmt = v => '$' + Math.round(v).toLocaleString(L('tr-TR', 'en-US'));
    const worth = () => units ? units * data[at] : cash;
    function make() {
      const a = Math.random() * 6, b = Math.random() * 6;
      let w = 0;
      data = Array.from({ length: N }, (_, i) => { w = w * .9 + (Math.random() - .5) * 7; return 100 + 30 * Math.sin(i / 13 + a) + 17 * Math.sin(i / 5.500 + b) + w; });
    }
    function draw() {
      const w = 600, h = 300, X = i => 14 + i / (N - 1) * (w - 28), Y = v => h - 16 - (v - 35) / 130 * (h - 32);
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#ffffff1f'; g.lineWidth = 2;
      for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, h * i / 5); g.lineTo(w, h * i / 5); g.stroke(); }
      g.beginPath();
      for (let i = 0; i <= at; i++) g.lineTo(X(i), Y(data[i]));
      g.strokeStyle = units ? '#4be08a' : '#8fd3ff'; g.lineWidth = 6; g.lineJoin = g.lineCap = 'round'; g.stroke();
      if (at) { g.lineTo(X(at), h); g.lineTo(X(0), h); g.fillStyle = units ? '#4be08a2e' : '#8fd3ff24'; g.fill(); }
      for (const m of [...marks, { i: at, c: '#fff' }]) {
        g.beginPath(); g.arc(X(m.i), Y(data[m.i]), 10, 0, 7); g.fillStyle = m.c; g.fill();
        g.lineWidth = 4; g.strokeStyle = '#0c2a4d'; g.stroke();
      }
      text();
    }
    function text() {
      $('.cash', box).textContent = fmt(worth());
      $('.left', box).textContent = state === 'run' ? Math.ceil(SEC * (1 - at / (N - 1))) + L(' sn', ' s') : best ? L('Rekorun ', 'Your best ') + fmt(best) : '';
      act.textContent = state === 'run' ? (units ? L('Sat', 'Sell') : L('Al', 'Buy')) : state === 'end' ? L('Bir tur daha', 'Play again') : L('Başla', 'Start');
      act.classList.toggle('sell', !!units);
      cv.setAttribute('aria-label', L('Piyasa grafiği', 'Market chart'));
      note.textContent = state === 'idle' ? L('$1.000 ile başlarsın, 20 saniyen var. Çizgi dipteyken al, zirvedeyken sat.', 'You start with $1,000 and have 20 seconds. Buy when the line is low, sell when it is high.')
        : state === 'end' ? (cash >= 1000 ? L(`${fmt(cash - 1000)} kazandın.`, `You made ${fmt(cash - 1000)}.`) : L(`${fmt(1000 - cash)} kaybettin. Dibi beklemeyi dene.`, `You lost ${fmt(1000 - cash)}. Try waiting for the dip.`))
        : '';
    }
    function sell() { cash = units * data[at]; units = 0; marks.push({ i: at, c: '#4be08a' }); }
    function tick(now) {
      if (state !== 'run') return;
      at = Math.min(N - 1, Math.floor((now - t0) / 1000 / SEC * (N - 1)));
      if (at < 0) at = 0;
      if (at === N - 1) {
        if (units) sell();
        state = 'end';
        best = Math.max(best, Math.round(cash)); store.set('piyasa', best);
        if (cash > 1000) { win(); boss.classList.remove('yay'); void boss.offsetWidth; boss.classList.add('yay'); } else beep([300, 220], 'triangle', .14);
      } else requestAnimationFrame(tick);
      draw();
    }
    act.onclick = () => {
      if (state !== 'run') {
        make(); at = 0; cash = 1000; units = 0; marks = []; state = 'run'; t0 = performance.now();
        beep([523, 784]); requestAnimationFrame(tick);
      } else if (units) { const up = data[at] > data[marks.at(-1).i]; sell(); beep(up ? [784, 1047] : [330, 262]); }
      else { units = cash / data[at]; marks.push({ i: at, c: '#ffd95c' }); beep([587]); }
      draw();
    };
    redraw.push(draw);
    make(); at = 70; draw();
  }
}
