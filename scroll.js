/* Kaydırmayla oynayan sahneler. Hareketi azalt açıksa sahneler son hâliyle sabit durur. */
{
  const root = document.documentElement;
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const live = root.classList.contains('js');
  const clamp = v => Math.min(1, Math.max(0, v));
  const part = (p, a, b) => clamp((p - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const out = t => 1 - (1 - t) ** 3;
  const back = t => t <= 0 ? 0 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
  const bounce = t => t < .7 ? (t / .7) ** 2 : 1 - .13 * Math.sin((t - .7) / .3 * Math.PI);
  const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
  let W, H, small;

  /* başlıkları kelimelere ayır */
  $$('.split').forEach(h => $$('.t,.e', h).forEach(s => {
    const words = s.textContent.split(' ');
    s.replaceChildren(...words.flatMap((w, n) => {
      const o = document.createElement('span'), i = document.createElement('i');
      o.className = 'w'; i.textContent = w; i.style.setProperty('--n', n); o.append(i);
      return [o, ' '];
    }));
  }));

  if (live) {
    $$('.sparks i').forEach((e, i) => { e.style.setProperty('--a', i * 36 + 'deg'); e.style.setProperty('--d', 160 + rnd(i) * 260 + 'px'); });
    const groups = ['.copy>p', '.vj', '.qb', '.ms', '.strip img', '.caps button', '.soc a', '.facts li', '.write'];
    groups.forEach(g => $$(g).forEach(e => {
      const n = [...e.parentNode.children].filter(c => c.matches(g) && getComputedStyle(c).display !== 'none').indexOf(e);
      e.classList.add('rise');
      e.style.setProperty('--n', Math.max(0, Math.min(n, 8)));
      if (g === '.strip img') e.style.setProperty('--r', (n % 2 ? 9 : -9) + 'deg');
      if (/vj|qb|ms/.test(g)) e.style.setProperty('--r', '5deg');
    }));
    /* hareket bitince sınıfı kaldır: oyunların kendi geçişleri etkilenmesin */
    const see = new IntersectionObserver(es => es.forEach(({ isIntersecting, target: e }) => {
      if (!isIntersecting) return;
      see.unobserve(e);
      e.classList.add('go');
      if (e.matches('.rise')) setTimeout(() => e.classList.remove('rise', 'go'), 1500);
      if (e.matches('.facts li')) count($('b', e));
    }), { rootMargin: '0px 0px -9% 0px' });
    /* dil değişince görünen resimler de sıraya girsin diye hepsi izlenir */
    $$('.rise,.split:not(h1)').forEach(e => see.observe(e));
    setTimeout(() => $('h1').classList.add('go'), 480);
  }
  function count(b) {
    const n = parseInt(b.textContent), tail = b.textContent.replace(/^\d+/, ''), t0 = performance.now();
    const step = now => { const t = clamp((now - t0) / 1100); b.textContent = Math.round(n * out(t)) + tail; if (t < 1) requestAnimationFrame(step); };
    step(t0);
  }

  /* sahne nesneleri */
  const parcels = Array.from({ length: 18 }, (_, i) => { const im = new Image(); im.src = `img/oyun/koli-${i % 8}.webp`; im.alt = ''; $('.rain').append(im); return im; });
  const coins = Array.from({ length: 22 }, () => $('.coins').appendChild(document.createElement('i')));
  const at = (el, x, y, r = 0, s = 1, sy = s) => el.style.transform = `translate3d(${x}px,${y}px,0) rotate(${r}deg) scale(${s},${sy})`;

  const star = (cx, cy, R, rot) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = rot + i * Math.PI / 5, r = i % 2 ? R * .5 : R;
      d += `${i ? ',' : ''}${(cx + Math.sin(a) * r).toFixed(1)}px ${(cy - Math.cos(a) * r).toFixed(1)}px`;
    }
    return `polygon(${d})`;
  };

  const tilt = $('.tilt'), mark = $('.mark'), heroStage = $('.hero .stage'), intro = $('.intro'), parade = $('.parade'), deco = $('.deco');
  let mx = 0, my = 0, tx = 0, ty = 0, sx, sy;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  const scenes = {
    hero(p, el, now) {
      const z = part(p, .05, 1.35) ** 2;
      tx += (mx - tx) * .08; ty += (my - ty) * .08;
      /* kamera logonun yıldızına yaklaşır */
      tilt.style.transform = `translate(${(W / 2 - sx) * z}px,${(H * .45 - sy) * z + Math.sin(now / 900) * 5}px) rotateX(${-ty * 16}deg) rotateY(${tx * 22}deg) scale(${1 + z * 6})`;
      const q = part(p, 0, .7);
      intro.style.transform = `translateY(${q * H * .35}px)`; intro.style.opacity = 1 - q * 1.2;
      intro.style.visibility = q > .85 ? 'hidden' : '';
      parade.style.transform = `translateY(${q * q * H * .3}px)`;
      deco.children[0].style.transform = `rotate(${now / 240 + p * 60}deg)`;
      deco.children[1].style.transform = `translate(${-tx * 50}px,${-p * H * .3 - ty * 50}px) rotate(${now / 200 + p * 120}deg)`;
      for (let i = 2; i < 5; i++) deco.children[i].style.transform = `translateX(${p * W * (.4 + i * .2) - tx * 30 * i}px)`;
    },
    van(p, el, now) {
      $('.ray', el).style.transform = `rotate(${now / 260 + p * 40}deg)`;
      $$('.cloud', el).forEach((c, i) => at(c, (i % 2 ? 1 : -1) * p * W * (.05 + i * .02) + Math.sin(now / 2600 + i) * 14, -p * H * .05 * (i + 1)));
      at($('.h1', el), 0, (1 - out(part(p, .1, .9))) * H * .4);
      at($('.h2', el), 0, (1 - out(part(p, .2, 1))) * H * .4);
      const t = part(p, .4, .85), b = back(t);
      at($('.title', el), 0, (1 - b) * -H * .2, (1 - b) * -24 + Math.sin(now / 1100) * 1.5, b);
      const w = parcels[0].offsetWidth || 70, slots = small ? 6 : 9;
      parcels.forEach((im, i) => {
        const row = Math.floor(i / slots), col = i % slots, f = part(p, .5 + rnd(i) * .45 + row * .12, .95 + rnd(i) * .45 + row * .12);
        /* yığın iki yanda ve arkada birikir */
        const x = W / 2 + (col - (slots - 1) / 2 + (row % 2 ? .5 : 0)) * w * (small ? 1.02 : 1.25) - w / 2;
        at(im, x, mix(-w * 2 - rnd(i + 9) * 200, H * .8 - w * (.72 + row * .92), bounce(f)), mix(rnd(i) * 500 - 250, (rnd(i + 5) - .5) * 14, out(f)));
      });
      const go = part(p, .95, 1.9), c = $('.convoy', el), x = mix(-c.offsetWidth, W * 1.04, go);
      at(c, x, 0);
      $$('.wheel', c).forEach(e => e.style.transform = `rotate(${x * 1.1}deg)`);
      $$('.pv', c).forEach((v, i) => v.style.transform = `translateY(${Math.sin(x / 26 + i) * 2.5}px)`);
      $('.road', el).style.backgroundPositionX = `0,${-p * 300}px,0`;
    },
    quack(p, el, now) {
      const z = out(part(p, 0, 1.6));
      at($('.sea', el), -tx * 24, (1 - z) * H * .1 - ty * 16, 0, mix(1.55, 1.04, z));
      const b = back(part(p, .45, .9));
      at($('.title', el), 0, (1 - b) * H * .3 + Math.sin(now / 900) * 6, (1 - b) * 20 + Math.sin(now / 1300) * 1.5, b);
      at($('.w1', el), -p * W * .16 + Math.sin(now / 1500) * 20, Math.sin(now / 900) * 6);
      at($('.w2', el), p * W * .1 - W * .05 + Math.cos(now / 1700) * 26, Math.cos(now / 1000) * 6);
      const go = part(p, .55, 1.9), step = small ? 62 : Math.min(130, H * .13), lead = mix(-220, W + step * 6.5, go);
      $$('.line img', el).forEach((d, i) => {
        const x = lead - i * step - (i ? step * .45 : 0), a = x / 115 + now / 700;
        d.style.transform = `translate3d(${x}px,${Math.sin(a) * 15}px,0) rotate(${Math.cos(a) * 8}deg) scaleX(-1)`;
      });
    },
    money(p, el, now) {
      const u = part(p, .15, 1.75), e = u * u * (3 - 2 * u);
      at($('.sky', el), 0, e * H * 2.2);
      $('.stars', el).style.opacity = part(e, .7, 1);
      at($('.stars', el), 0, e * 60);
      at($('.b1', el), 0, e * H * .75);
      at($('.b2', el), 0, e * H * 1.3);
      $$('.cloud', el).forEach((c, i) => at(c, Math.sin(now / 2600 + i) * 14 + (i % 2 ? 40 : -40) * p, mix(-H * (.2 + i * .28), H * (1.1 + i * .16), e)));
      const tw = $('.tower', el);
      at(tw, 0, mix(H * .97, H * .8, out(part(p, .1, .8))));
      $('i', tw).style.backgroundPositionY = `0,${(e * 42 * 40).toFixed(1)}px`;
      const hop = u > 0 && u < 1 ? Math.abs(Math.sin(e * 42)) : 0;
      $('img', tw).style.transform = `translateY(${-hop * 16}px) rotate(${Math.sin(e * 21) * 4}deg)`;
      const b = back(part(p, .4, .85));
      at($('.title', el), 0, (1 - b) * -H * .3, (1 - b) * -14, b);
      const c = $('.count', el), v = 1000 * 10 ** (e * 6);
      c.textContent = '$' + (e === 1 ? 1e9 : Math.floor(v)).toLocaleString(root.lang === 'en' ? 'en-US' : 'tr-TR');
      c.style.opacity = part(p, .5, .7);
      coins.forEach((m, i) => {
        const f = (rnd(i) + p * (1.1 + rnd(i + 3)) + now / 9000) % 1;
        m.style.transform = `translate3d(${rnd(i + 20) * W}px,${f * (H + 120) - 80}px,0) scaleX(${Math.cos(f * 22 + i).toFixed(3)}) scale(${.6 + rnd(i + 7) * .8})`;
        m.style.opacity = part(p, .3, .6);
      });
    }
  };

  const cines = $$('[data-cine]').map(el => ({ el, name: el.dataset.cine, stage: $('.stage', el), iris: $('.iris', el), top: 0, seen: false }));
  function measure() {
    W = root.clientWidth; H = heroStage.offsetHeight; small = matchMedia('(max-width:700px) and (max-aspect-ratio:9/10)').matches;
    cines.forEach(c => { c.top = c.el.getBoundingClientRect().top + scrollY; c.h = c.el.offsetHeight; });
    /* yıldızın sahnedeki yeri, dönüşüm olmadan */
    const ox = mark.offsetLeft + tilt.offsetLeft, oy = mark.offsetTop + tilt.offsetTop;
    sx = ox + tilt.offsetWidth * (small ? .86 : .34); sy = oy + tilt.offsetHeight * (small ? .18 : .24);
  }
  function iris(c, p) {
    const d = Math.hypot(W, H), t = part(p, .02, .72), rot = -.3 + t * 1.5, x = W / 2, y = H * .45;
    if (t >= 1) { c.stage.style.clipPath = 'none'; c.iris.style.visibility = 'hidden'; return; }
    c.iris.style.visibility = '';
    c.iris.style.clipPath = star(x, y, d * 1.35 * part(t, 0, .85) ** 2.1, rot);
    c.stage.style.clipPath = star(x, y, d * 1.35 * part(t, .13, 1) ** 2.1, rot);
  }

  measure();
  if (!live) {
    const still = () => { measure(); cines.forEach(c => scenes[c.name](c.name === 'hero' ? 0 : c.name === 'van' ? 1.35 : 1.3, c.el, 0)); };
    still(); addEventListener('resize', still); addEventListener('load', still);
  } else {
    let s = scrollY, last = s;
    const top = $('.top'), follow = $('.follow .big'), strips = $$('.strip');
    const frame = now => {
      const y = scrollY;
      s += (y - s) * .16;
      if (Math.abs(y - s) < .3 || Math.abs(y - s) > H * 3) s = y;
      for (const c of cines) {
        const on = y > c.top - H && y < c.top + c.h;
        if (!on) continue;
        const p = Math.max(0, (s - c.top) / H);
        if (c.iris) iris(c, p);
        scenes[c.name](p, c.el, now);
      }
      if (Math.abs(y - last) > 6) { top.classList.toggle('hide', y > last && y > 120); last = y; }
      top.classList.toggle('solid', y > H * .5);
      /* görseller kaydırma hızına göre eğilir */
      const skew = Math.max(-7, Math.min(7, (y - s) * .03));
      strips.forEach(e => e.style.setProperty('--sk', skew.toFixed(2) + 'deg'));
      follow.style.transform = `rotate(${s / 9}deg)`;
      requestAnimationFrame(frame);
    };
    addEventListener('resize', measure);
    addEventListener('load', measure);
    new ResizeObserver(measure).observe(document.body);
    requestAnimationFrame(frame);
  }
}
