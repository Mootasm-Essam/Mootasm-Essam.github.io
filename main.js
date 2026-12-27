{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (tag, props = {}, ...kids) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...kids);
    return el;
  };
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (a, v, b) => Math.max(a, Math.min(v, b));

  // a picture by name, in two sizes; a path is used as it is
  const pic = (name, w) => (name.includes('/') ? name : `photos/${name}${w > 720 ? '' : '-s'}.webp`);
  const img = (name, w, alt = '', lazy = true) => {
    const el = make('img', { alt, decoding: 'async', draggable: false });
    if (lazy) el.loading = 'lazy';
    el.src = pic(name, w);
    return el;
  };
  const icon = d => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    s.append(p);
    return s;
  };
  const byId = id => (id === 'showreel' ? SHOWREEL : WORK.find(p => p.id === id));
  const cover = p => (p.reel ? `reels/${p.id}.jpg` : p.cover);
  const under = p => [p.kind, p.credit, p.year].filter(Boolean).join('. ') + '.';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dlg = $('#show'), inside = $('#inside');

  let still = calm;   // the whole page is paused
  let loud = false;   // the visitor asked for sound

  /* ---------- reels: a few seconds of film, or photos cut to a camera shutter ---------- */
  const reels = new Set();
  // iPhones pause a film that gets its sound outside a press, unless that same element was unmuted once inside one.
  // So every press with the sound on allows the films on the page, and keeps a few allowed ones ready for later.
  const ready = [];
  const allow = v => { v.muted = false; v.muted = true; return v; };
  const screenFor = () => ready.pop() ?? make('video', { muted: true });
  const makeReel = (p, w = 1100, lazy = true) => {
    const box = make('span', { className: 'moving' }, img(cover(p), w, '', lazy), make('i', { className: 'bars' }));
    const r = { p, box, on: false, gain: 0, want: 0, video: null };
    if (p.reel) {
      r.start = () => {
        if (!r.video) {
          const v = r.video = Object.assign(screenFor(), { muted: true, loop: true, playsInline: true, preload: 'auto', src: `reels/${p.id}.mp4`, tabIndex: -1 });
          v.addEventListener('playing', () => box.classList.add('live'), { once: true });
          box.append(v);
        }
        r.video.play().catch(() => {});
      };
      r.stop = () => r.video?.pause();
    } else {
      let shots, at = 0, timer;
      const next = () => {
        const to = (at + 1) % shots.length;
        if (!shots[to].naturalWidth) return; // not here yet: hold the picture
        shots[at].classList.remove('on');
        shots[at = to].classList.add('on');
        if (r.gain > .3) sound.shutter();
      };
      r.start = () => {
        if (!shots) { shots = p.stills.slice(0, 8).map(id => img(id, w, '', false)); box.append(...shots); }
        clearInterval(timer);
        timer = setInterval(next, 6000 / shots.length);
      };
      r.stop = () => clearInterval(timer);
    }
    reels.add(r);
    return r;
  };
  const drop = r => { r.stop(); r.on = false; reels.delete(r); };
  const roll = r => (r.on && !still && !document.hidden && (!dlg.open || r === stage) ? r.start() : r.stop());
  // give a reel's download back, so a film that starts has the whole line; the reel loads again when it is needed
  const rest = r => {
    if (!r.video) return;
    r.stop();
    r.video.removeAttribute('src');
    r.video.load();
    r.video.remove();
    r.video = null;
    r.box.classList.remove('live');
  };

  /* ---------- sound: one reel is heard at a time ---------- */
  const sound = (() => {
    let ac, shut, motor, water, creaks, last = -1;
    const load = async name => ac.decodeAudioData(await (await fetch(`sound/${name}.mp3`, { priority: 'high' })).arrayBuffer());
    return {
      async wake() {
        if (ac) return ac.resume();
        ac = new AudioContext();
        ac.resume(); // iPhones only open the sound if this is asked inside the press itself, before anything is loaded
        const first = Object.assign(ac.createBufferSource(), { buffer: ac.createBuffer(1, 1, 22050) }); // and once something has played in it
        first.connect(ac.destination);
        first.start();
        if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhones: heard with the ring switch on silent too, like the films
        // About: asked for first, so it is there before the visitor is. The water goes round without a gap (tools/sea.py) and starts silent
        load('sea').then(sea => {
          water = ac.createGain();
          water.gain.value = 0;
          const waves = Object.assign(ac.createBufferSource(), { buffer: sea, loop: true, loopStart: .15, loopEnd: 24.15 });
          waves.connect(water).connect(ac.destination);
          waves.start(0, .15);
          return load('rope');
        }).then(rope => { creaks = rope; }).catch(() => {});
        try {
          const [a, b] = await Promise.all([load('shutter'), load('projector')]);
          shut = a;
          motor = ac.createGain();
          motor.gain.value = 0;
          const loop = Object.assign(ac.createBufferSource(), { buffer: b, loop: true });
          loop.connect(motor).connect(ac.destination);
          loop.start();
        } catch { /* the reels still have their own sound */ }
      },
      shutter() {
        if (!shut) return;
        const s = Object.assign(ac.createBufferSource(), { buffer: shut });
        const g = Object.assign(ac.createGain());
        g.gain.value = .55;
        s.connect(g).connect(ac.destination);
        s.start();
      },
      motor(v) { motor?.gain.setTargetAtTime(v, ac.currentTime, .12); },
      sea(v) { water?.gain.setTargetAtTime(v, ac.currentTime, v ? .6 : .25); },
      // a rope takes the strain as the boat leans over; never the same creak twice in a row
      rope() {
        if (!creaks) return;
        last = (last + 1 + Math.floor(Math.random() * 5)) % 6;
        const s = Object.assign(ac.createBufferSource(), { buffer: creaks });
        s.connect(water);
        s.start(0, last * 2.4 + .03, 2.4);
      },
      hush() { ac?.suspend(); },
    };
  })();

  let stage = null, hovered = null; // the reel in the open project; the card under the pointer
  const listen = () => {
    let pick = null;
    if (loud && !still && !document.hidden) {
      if (dlg.open) pick = stage;
      else if (hovered?.on) pick = hovered;
      else {
        let best = innerHeight * .55;
        for (const r of reels) {
          if (!r.on) continue;
          const b = r.box.getBoundingClientRect();
          const far = Math.abs(b.top + b.height / 2 - innerHeight / 2) + Math.abs(b.left + b.width / 2 - innerWidth / 2) * .2;
          if (far < best) { best = far; pick = r; }
        }
      }
    }
    for (const r of reels) {
      r.want = r === pick ? 1 : 0;
      r.box.classList.toggle('heard', r === pick);
    }
  };
  const mix = dt => {
    for (const r of reels) {
      if (r.gain === r.want) continue;
      r.gain = r.want > r.gain ? Math.min(r.want, r.gain + dt / 350) : Math.max(r.want, r.gain - dt / 250);
      if (r.video) {
        r.video.volume = r.gain;
        r.video.muted = r.gain < .02;
        if (r.gain === 1 && r.on && r.video.paused) { r.video.muted = true; r.video.play().catch(() => {}); } // refused: the picture goes on without the sound
      }
    }
  };

  const allowAll = () => {
    for (const r of reels) if (r.video?.muted) allow(r.video);
    const need = [...reels].filter(r => r.p.reel && !r.video).length + 2;
    while (ready.length < need) ready.push(allow(make('video', { muted: true, playsInline: true })));
  };
  addEventListener('click', () => { if (loud) { allowAll(); sound.wake(); } }, true); // a call or a locked screen closes the sound on iPhones: the next press opens it again
  const setSound = on => {
    loud = on;
    if (on) allowAll();
    if (on) sound.wake();
    $$('[data-sound]').forEach(b => {
      b.setAttribute('aria-pressed', on);
      b.replaceChildren(icon(on ? 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11' : 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5'),
        make('span', { textContent: on ? 'Sound on' : 'Sound off' }));
    });
    listen();
  };
  const setStill = on => {
    still = on;
    document.documentElement.classList.toggle('still', on);
    const b = $('[data-motion]');
    b.ariaLabel = on ? 'Play all motion' : 'Pause all motion';
    b.replaceChildren(icon(on ? 'M8 5l11 7-11 7z' : 'M9 6v12M15 6v12'));
    reels.forEach(roll);
    listen();
  };
  $$('[data-sound]').forEach(b => { b.onclick = () => setSound(!loud); });
  $('[data-motion]').onclick = () => setStill(!still);
  document.addEventListener('visibilitychange', () => { reels.forEach(roll); listen(); if (document.hidden) sound.hush(); else if (loud) sound.wake(); });

  /* ---------- the eye: circles turning around it, faster as you scroll ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const lenses = $$('.lens').map((el, k) => {
    const big = el.classList.contains('big');
    const holes = Array.from({ length: 18 }, (_, i) => `<rect x="95.500" y="3" width="9" height="6.500" rx="1.600" transform="rotate(${i * 20} 100 100)"/>`).join('');
    el.insertAdjacentHTML('beforeend', `
      <svg class="ring sprockets" xmlns="${NS}" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99"/><g>${holes}</g></svg>
      ${big ? `<svg class="ring words" xmlns="${NS}" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="c${k}" d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0"/></defs><text><textPath href="#c${k}" textLength="446">Mootasm Essam, director of photography, </textPath></text></svg>` : ''}
      <span class="eye"></span>`);
    $('.eye', el).append(img('about/eye.jpg', 420, '', false));
    return { el, out: $('.sprockets', el), words: $('.words', el), eye: $('.eye', el), seen: true };
  });
  let turn = 0;
  const spin = () => {
    for (const l of lenses) {
      if (!l.seen) continue;
      l.eye.style.transform = `rotate(${turn}deg)`;
      l.out.style.transform = `rotate(${-turn * .6}deg)`;
      if (l.words) l.words.style.transform = `rotate(${turn * .45}deg)`;
    }
  };

  /* ---------- the film that ties the page together ---------- */
  // Each ribbon is a curve, sampled into points, with film frames riding along it.
  const curves = {
    wave: (t, W, H, m) => [-m + (W + 2 * m) * t, H * (.5 + .27 * Math.sin(t * 7.200 + .3))],
    fall: (t, W, H, m) => [W + m - (W + 2 * m) * t, H * (.24 + .52 * t + .17 * Math.sin(t * 7))],
    // in from the left, once round, out to the right
    loop: (t, W, H, m, F) => {
      const r = Math.min(H * .31, W * .3), gap = F * .9, y = H * .5 + r, a = (W - gap) / 2, b = (W + gap) / 2;
      if (t < .3) { const u = 1 - t / .3; return [a - (a + m) * u, y + H * .16 * u * u]; }
      if (t > .7) { const u = (t - .7) / .3; return [b + (W + m - b) * u, y - H * .3 * u * u]; }
      const k = (t - .3) / .4, s = k * 2 * Math.PI;
      return [a + gap * k + r * Math.sin(s), y - r * (1 - Math.cos(s))];
    },
    // comes in over the line, drops down and winds onto the eye
    wind: (t, W, H, m, F, host) => {
      const l = $('.lens', host), cx = l.offsetLeft + l.offsetWidth / 2, cy = l.offsetTop + l.offsetHeight / 2;
      const R = l.offsetWidth / 2 + F * .56, up = host.previousElementSibling.offsetHeight;
      if (t > .62) { const a = (t - .62) / .38 * 2 * Math.PI; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }
      const u = t / .62, v = 1 - u;
      const p = [[-m, -up * .62], [cx * .55, -up * 1.150], [cx + R, -up * .8], [cx + R, cy]];
      const b = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
      return [0, 1].map(i => b.reduce((s, w, j) => s + w * p[j][i], 0));
    },
  };
  const covers = WORK.map(p => pic(cover(p), 400));
  const ribbons = $$('[data-ribbon]').map((host, k) => {
    const svg = document.createElementNS(NS, 'svg'), base = document.createElementNS(NS, 'path');
    svg.append(base);
    const box = make('div', { className: 'ribbon', ariaHidden: 'true' }, svg);
    host.prepend(box);
    const r = { host, box, seen: false, off: 0, cells: [] };
    r.build = () => {
      const W = host.clientWidth, H = host.clientHeight;
      const kind = host.dataset.ribbon, thin = kind === 'wind' || kind === 'loop';
      const F = thin ? clamp(58, W * .072, 116) : clamp(84, W * .108, 176);
      const c = r.c = F * 1.060;
      box.style.setProperty('--f', `${F}px`);
      box.style.setProperty('--c', `${c}px`);
      const raw = Array.from({ length: 701 }, (_, i) => curves[kind](i / 700, W, H, c * 1.3, F, host));
      base.setAttribute('d', 'M' + raw.map(p => p.map(v => v.toFixed(1)).join()).join('L'));
      base.setAttribute('stroke-width', F);
      // walk the curve in equal 4px steps
      const pts = r.pts = [];
      let left = 0;
      for (let i = 1; i < raw.length; i++) {
        const [ax, ay] = raw[i - 1], dx = raw[i][0] - ax, dy = raw[i][1] - ay, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) + (kind === 'fall' ? Math.PI : 0); // film running left still shows its pictures upright
        for (; left < len; left += 4) pts.push([ax + dx * left / len, ay + dy * left / len, ang]);
        left -= len;
      }
      const need = Math.ceil(pts.length * 4 / c) + 1;
      while (r.cells.length < need) {
        const i = r.cells.length;
        const cell = make('div', { className: 'cell' }, make('img', { alt: '', decoding: 'async', src: covers[(i * 5 + k * 9) % covers.length] }));
        box.append(cell);
        r.cells.push(cell);
      }
      r.cells.splice(need).forEach(x => x.remove());
      r.place();
    };
    r.place = () => {
      const n = r.cells.length;
      r.cells.forEach((el, i) => {
        const s = mod(i * r.c + r.off, n * r.c), p = r.pts[Math.floor(s / 4)];
        el.style.visibility = p ? '' : 'hidden';
        if (!p) return;
        el.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) rotate(${p[2].toFixed(4)}rad)`;
        const z = n - Math.floor(s / r.c); // film that arrived first lies underneath
        if (el.z !== z) el.style.zIndex = el.z = z;
      });
    };
    return r;
  });

  /* ---------- hero: the strip runs through the gate, the reel in it fills the screen ---------- */
  const strip = $('#strip'), film = $('#film'), now = $('#now');
  const back = $('#back'), ink = back.getContext('2d', { alpha: false });
  const frames = WORK.filter(p => p.hero).map((p, i) => {
    const r = makeReel(p, 960, false);
    const b = make('button', { type: 'button', ariaLabel: `${p.title}, ${p.kind}` }, r.box);
    b.onclick = () => {
      if (dragged) return;
      const d = mod(i - goal + n / 2, n) - n / 2;
      d ? go(Math.round(d)) : open(p.id, r.box);
    };
    const li = make('li', {}, b);
    film.append(li);
    return { p, r, li };
  });
  const n = frames.length;
  let at = -1, pos = 0, goal = 0, step = 480, held = 0, heroSeen = true, dragged = false, dissolve = 0;

  const setFrame = i => {
    if (i === at) return;
    if (at >= 0) { const o = frames[at]; o.li.classList.remove('on'); o.r.on = false; o.r.stop(); }
    at = i; held = 0; dissolve = 0;
    const { p, r, li } = frames[i];
    li.classList.add('on');
    r.on = heroSeen;
    if (r.video) r.video.currentTime = 0;
    roll(r);
    $('b', now).textContent = p.title;
    $('span', now).textContent = p.kind;
    listen();
  };
  const go = d => { goal = Math.round(goal) + d; setFrame(mod(goal, n)); };
  $('#next').onclick = () => go(1);
  $('#prev').onclick = () => go(-1);
  now.onclick = () => open(frames[at].p.id, frames[at].r.box);
  strip.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); go(d); }
  });
  let grab = null;
  strip.addEventListener('pointerdown', e => { grab = { x: e.clientX, from: goal }; dragged = false; });
  addEventListener('pointermove', e => {
    if (!grab) return;
    const dx = e.clientX - grab.x;
    if (Math.abs(dx) > 6) dragged = true;
    if (dragged) pos = goal = grab.from - dx / step;
  });
  const letGo = () => {
    if (!grab) return;
    grab = null;
    if (dragged) { go(0); setTimeout(() => { dragged = false; }); }
  };
  addEventListener('pointerup', letGo);
  addEventListener('pointercancel', letGo);

  const drawBack = dt => {
    const { r } = frames[at], v = r.video, src = v?.readyState >= 2 ? v : $('img', r.box);
    const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
    if (!sw) return;
    dissolve += dt;
    const k = Math.max(back.width / sw, back.height / sh);
    ink.globalAlpha = Math.min(1, dissolve / 1400 + .06);
    ink.drawImage(src, (back.width - sw * k) / 2, (back.height - sh * k) / 2, sw * k, sh * k);
  };
  const hero = dt => {
    pos += (goal - pos) * (1 - Math.exp(-dt / 240));
    const shift = pos + (calm ? 0 : scrollY * .55 / step), mid = (strip.clientWidth - step) / 2;
    frames.forEach((f, i) => {
      const d = mod(i - shift + n / 2, n) - n / 2;
      f.li.style.transform = `translate3d(${(mid + d * step).toFixed(1)}px,0,0)`;
    });
    drawBack(dt);
    if (!calm) back.style.clipPath = scrollY > 4 ? `ellipse(${100 - scrollY / innerHeight * 30}% ${clamp(0, 100 - scrollY / innerHeight * 112, 100)}% at 50% 50%)` : '';
    if (still || dlg.open || grab || document.body.classList.contains('opening')) return;
    held += dt;
    const v = frames[at].r.video;
    if ((v && v.duration && v.currentTime > v.duration - .3) || held > 11000) go(1);
  };

  /* ---------- work ---------- */
  const grid = $('#grid'), filters = $('#filters'), opened = new Set();
  const count = p => {
    const v = p.videos?.length || 0, s = p.stills?.length || 0;
    return [v && `${v} video${v > 1 ? 's' : ''}`, s && `${s} stills`].filter(Boolean).join(', ');
  };
  const seen = new IntersectionObserver(es => {
    es.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) { $('.lid', target).classList.add('wide'); opened.add(target.id); }
      if (target.reel) { target.reel.on = isIntersecting; roll(target.reel); }
    });
    listen();
  }, { threshold: .2 });
  let cards = [];
  const card = p => {
    const r = makeReel(p);
    const lid = make('figure', { className: 'lid' }, r.box);
    const el = make('button', { type: 'button', className: 'card', id: `card-${p.id}`, reel: r }, lid,
      make('b', { textContent: p.title }), make('small', { textContent: `${p.kind}. ${count(p)}` }));
    if (opened.has(el.id)) lid.classList.add('wide');
    el.style.setProperty('--r', p.r);
    el.onclick = () => open(p.id, lid);
    el.onpointerenter = e => { if (e.pointerType === 'mouse') { hovered = r; listen(); } };
    el.onpointerleave = () => { if (hovered === r) { hovered = null; listen(); } };
    seen.observe(el);
    return el;
  };
  const morph = change => {
    if (!document.startViewTransition || calm || document.hidden) { change(); return Promise.resolve(); }
    const t = document.startViewTransition(change);
    t.ready.catch(() => {});
    return t.finished.catch(() => {});
  };
  const name = on => cards.forEach(c => { c.style.viewTransitionName = on ? c.id : ''; });
  const show = key => {
    $$('button', filters).forEach(b => b.setAttribute('aria-pressed', b.dataset.key === key));
    cards.forEach(c => { seen.unobserve(c); drop(c.reel); });
    hovered = null;
    cards = WORK.filter(p => key === 'all' || p.cats.includes(key)).map(card);
    grid.replaceChildren(...cards);
  };
  // cards that stay glide to their new place
  const glide = key => { name(true); morph(() => { show(key); name(true); }).then(() => name(false)); };
  FILTERS.forEach(([key, text]) => {
    const b = make('button', { type: 'button', textContent: text });
    b.dataset.key = key;
    b.onclick = () => glide(key);
    filters.append(b);
  });
  show('selected');

  // the showreel starts at once: no moving cover first, or its sound would be heard as another version.
  // made and started inside the press itself, because iPhones only give a film its sound there
  $('#play-showreel').onclick = () => open('showreel', null, 0, tape('films/showreel.mp4'));

  /* ---------- events: the reel on the wall, the covers, what is handed over ---------- */
  {
    const p = byId('events'), wall = makeReel(p, 1600), b = make('button', { type: 'button', ariaLabel: 'Play the event reel', reel: wall }, make('span', { className: 'lid' }, wall.box));
    b.id = 'event-wall';
    b.onclick = () => open('events', b);
    $('#wall').append(b, make('span', { className: 'full', ariaHidden: 'true' }, icon('M7 4l13 8-13 8z'), 'Play the event reel'));
    $('.lid', b).style.height = '100%';
    seen.observe(b);

    const halls = HALLS.map(([id, at, title, what, reel]) => {
      const own = byId(id), r = makeReel(own.reel ? { ...own, id: reel } : own, 1100);
      const el = make('button', { type: 'button', className: 'hall' }, r.box, make('span', { className: 'say-hall' }, make('b', { textContent: title }), make('small', { textContent: what })));
      el.r = r;
      el.onclick = () => open(id, el, at);
      return el;
    });
    // one cover is open at a time, and only that one moves
    let wide = null, near = false;
    const widen = el => {
      if (wide && wide !== el) { wide.classList.remove('on'); wide.r.on = false; roll(wide.r); }
      wide = el;
      el.classList.add('on');
      el.r.on = near;
      roll(el.r);
      listen();
    };
    halls.forEach(el => {
      el.onpointerenter = e => { if (e.pointerType === 'mouse') widen(el); };
      el.onfocus = () => widen(el);
    });
    $('#halls').append(...halls);
    new IntersectionObserver(es => { near = es[0].isIntersecting; if (wide) { wide.r.on = near; roll(wide.r); listen(); } }, { threshold: .15 }).observe($('#halls'));
    // on a phone the covers are stacked: the one in the middle of the screen is the open one
    const middle = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && innerWidth <= 760) widen(e.target); }), { rootMargin: '-45% 0px -45% 0px' });
    halls.forEach(el => middle.observe(el));
    widen(halls[0]);

    $('#handed').append(...HANDED.map(([title, line, id, at]) => {
      const x = make('button', { type: 'button' }, make('b', { textContent: title }), make('span', { textContent: line }));
      x.onclick = () => open(id, null, at);
      return make('li', {}, x);
    }));
    $$('[data-to]').forEach(x => { x.onclick = () => $(`#${x.dataset.to}`).scrollIntoView(); });
  }

  /* ---------- street: two negatives pulled past each other ---------- */
  const toStreet = e => open('al-darb-al-ahmar', e.currentTarget);
  const negs = SHEET.map(row => {
    const neg = make('div', { className: 'neg' });
    row.forEach(([id, alt, mark]) => {
      const b = make('button', { type: 'button', onclick: toStreet, tabIndex: -1 }, img(id, 600, alt, false)); // not lazy: they slide in sideways
      if (mark) {
        const ring = icon('M4 13C2.5 7 8 2.8 14 3.2S23 8 21.6 13.4 14.500 21.600 9 20.500 2.600 15 4.800 9.500');
        ring.setAttribute('preserveAspectRatio', 'none');
        ring.setAttribute('aria-hidden', 'true');
        ring.firstChild.setAttribute('pathLength', 1);
        b.append(ring);
      }
      neg.append(b);
    });
    $('#sheet').append(neg);
    return neg;
  });
  PRINTS.forEach(([id, alt]) => {
    const b = make('button', { type: 'button', onclick: toStreet }, make('span', { className: 'lid' }, img(id, 900, alt)));
    $('#prints').append(b);
    seen.observe(b);
  });
  $('[data-open]').onclick = () => open('al-darb-al-ahmar');
  const pull = () => {
    const box = $('#sheet').getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const p = clamp(0, (innerHeight - box.top) / (innerHeight + box.height), 1);
    negs.forEach((g, i) => { g.style.transform = `translate3d(${(-(g.offsetWidth - innerWidth) * (i ? 1 - p : p)).toFixed(1)}px,0,0)`; });
    $('#sheet').classList.toggle('marked', p > .42);
  };

  /* ---------- about ---------- */
  const about = $('#about'), scene = calm ? null : makeScene($('#scene'));
  const sail = dt => {
    const b = about.getBoundingClientRect(), share = clamp(0, (Math.min(b.bottom, innerHeight) - Math.max(b.top, 0)) / innerHeight, 1); // how much of the screen is About
    sound.sea(loud && !still && !dlg.open ? share * (innerWidth <= 760 ? .8 : 1) : 0); // softer on phones, held close: heard on his iPhone, 1.5 was too loud
    if (!scene?.seen) return;
    const leans = scene.draw(dt, clamp(0, -b.top / Math.max(1, b.height - innerHeight), 1));
    if (leans && share > .4) sound.rope();
  };
  // each service opens the work that proves it
  $$('[data-show]').forEach(b => { b.onclick = () => { show(b.dataset.show); $('#work').scrollIntoView(); }; });
  const rise = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .25 });
  $$('.part').forEach(el => rise.observe(el));
  if (!calm) $('#names').append(...$$('#names li').map(li => Object.assign(li.cloneNode(true), { ariaHidden: 'true' }))); // the credits loop

  /* ---------- project view ---------- */
  let current;
  const tape = src => {
    const v = make('video', { src, controls: true, playsInline: true, autoplay: true, preload: 'auto' });
    v.play().catch(() => {}); // the controls are there if the browser says no
    return v;
  };
  const player = (p, first = 0, live = null) => {
    const screen = make('div', { className: 'screen' }), plays = make('div', { className: 'plays' }), box = make('div', { className: 'player' }, screen, plays);
    const out = make('a', { className: 'out', target: '_blank', rel: 'noopener', textContent: 'Watch on Google Drive' });
    const shape = ratio => box.style.setProperty('--ar', ratio);
    const quiet = () => { if (stage) { drop(stage); stage = null; } };
    const film = (src, v = tape(src)) => {
      quiet();
      reels.forEach(rest);
      box.classList.add('running');
      v.title = p.title;
      v.addEventListener('loadedmetadata', () => shape(v.videoWidth / v.videoHeight));
      screen.replaceChildren(v);
      v.focus();
    };
    const drive = (id, label) => {
      quiet();
      reels.forEach(rest);
      box.classList.add('running');
      shape(p.r < 1 ? 9 / 16 : 16 / 9);
      screen.replaceChildren(make('iframe', { src: `https://drive.google.com/file/d/${id}/preview`, allow: 'autoplay; fullscreen', allowFullscreen: true, title: `${p.title}, ${label}` }));
    };
    const load = ([label, name, id], i) => {
      quiet();
      let picture;
      if (p.reel && i === 0) {
        stage = makeReel(p, 1400, false);
        stage.on = true;
        roll(stage);
        picture = stage.box;
        shape(p.r);
      } else {
        picture = img(name, 1600, '', false);
        picture.addEventListener('load', () => shape(picture.naturalWidth / picture.naturalHeight));
        shape(16 / 9);
      }
      const press = (text, act, second) => {
        const b = make('button', { type: 'button', className: second ? 'full whole' : 'full', onclick: act }, make('span', { textContent: text }));
        if (!second) b.prepend(icon('M7 4l13 8-13 8z'));
        return b;
      };
      box.classList.remove('running');
      plays.replaceChildren();
      const main = i === 0;
      if (main && p.cut) plays.append(press(`Short version, ${p.cut}`, () => film(`films/${name}.mp4`)), press(`Full film, ${p.whole}`, () => (id ? drive(id, label) : film(`films/${name}-full.mp4`)), true));
      else plays.append(press(p.videos.length > 1 ? `Play ${label}` : 'Play the film', () => (id ? drive(id, label) : film(`films/${name}.mp4`))));
      screen.replaceChildren(picture);
      out.hidden = !id;
      if (id) out.href = `https://drive.google.com/file/d/${id}/view`;
      listen();
    };
    const parts = [];
    if (p.videos.length > 1) {
      const tabs = make('div', { className: 'tabs', role: 'group', ariaLabel: 'Videos' });
      p.videos.forEach((v, i) => {
        const b = make('button', { type: 'button', textContent: v[0] });
        b.setAttribute('aria-pressed', i === first);
        b.onclick = () => { $$('button', tabs).forEach(t => t.setAttribute('aria-pressed', t === b)); load(v, i); };
        tabs.append(b);
      });
      parts.push(tabs);
    }
    if (live) { shape(p.r); out.hidden = true; film('', live); } else load(p.videos[first], first);
    return [...parts, box, out];
  };
  const peek = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.firstChild.classList.add('wide')), { root: dlg, threshold: .05 });

  function open(id, from, part = 0, live = null) {
    const p = byId(id);
    if (!p) return;
    let target;
    current = p; // before the picture moves, so quick presses on Next are all counted
    const paint = () => {
      if (from) from.style.viewTransitionName = '';
      if (stage) { drop(stage); stage = null; }
      peek.disconnect();
      inside.replaceChildren(
        make('h2', { id: 'show-title', textContent: p.title }),
        make('p', { className: 'credit', textContent: under(p) }),
      );
      if (p.text.replace('.', '') !== p.kind) inside.append(make('p', { textContent: p.text }));
      if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = 'hidden'; }
      reels.forEach(roll);
      if (p.videos) inside.append(...player(p, part, live));
      if (p.music) { // a Creative Commons licence asks for a link to itself
        const [who, rest] = p.music.split('CC BY 4.0');
        inside.append(make('p', { className: 'music' }, who, ...(rest === undefined ? [] : [make('a', { href: 'https://creativecommons.org/licenses/by/4.0/', target: '_blank', rel: 'noopener', textContent: 'CC BY 4.0' }), rest])));
      }
      if (p.stills) {
        const all = p.stills.map((s, i) => make('div', {}, make('span', { className: 'lid' }, img(s, 1200, `${p.title}, still ${i + 1}`, i > 3))));
        inside.append(make('div', { className: 'stills' }, ...all));
        all.forEach(s => peek.observe(s));
        if (!p.videos) all[0].firstChild.classList.add('wide');
      }
      dlg.scrollTop = 0;
      history.replaceState(null, '', `#${p.id}`);
      target = $('.screen, .stills > div', inside);
      if (from) target.style.viewTransitionName = 'frame'; // the picture you pressed grows into the project
      listen();
    };
    if (from) from.style.viewTransitionName = 'frame';
    morph(paint).then(() => { target.style.viewTransitionName = ''; });
  }
  $('#show-next').onclick = () => open(WORK[(WORK.indexOf(current) + 1) % WORK.length].id);
  $('#show-close').onclick = () => dlg.close();
  dlg.addEventListener('close', () => {
    if (stage) { drop(stage); stage = null; }
    inside.replaceChildren(); // also stops the full video
    document.documentElement.style.overflow = '';
    history.replaceState(null, '', location.pathname);
    reels.forEach(roll);
    listen();
  });

  /* ---------- one clock for everything that moves ---------- */
  const measure = () => {
    step = Math.max(1, Math.round((Math.min(innerWidth * .66, innerHeight * .46, 460) + 10) / 24)) * 24;
    film.style.setProperty('--step', `${step}px`);
    const w = innerWidth, h = innerHeight, k = 960 / Math.max(w, h);
    back.width = w * k; back.height = h * k;
    dissolve = 9999;
    ribbons.forEach(r => r.build());
  };
  const near = new IntersectionObserver(es => es.forEach(e => {
    const it = e.target === $('#top') ? null : [...ribbons.map(r => [r.box, r]), ...lenses.map(l => [l.el, l]), [$('#scene'), scene ?? {}]].find(x => x[0] === e.target);
    if (it) it[1].seen = e.isIntersecting;
    else { heroSeen = e.isIntersecting; frames[at].r.on = heroSeen; roll(frames[at].r); listen(); }
  }), { rootMargin: '80px' });
  near.observe($('#top'));
  ribbons.forEach(r => near.observe(r.box));
  lenses.forEach(l => near.observe(l.el));
  near.observe($('#scene'));

  let last = performance.now(), lastY = scrollY, speed = 0, idle;
  const tick = t => {
    const dt = Math.min(t - last, 80), dy = scrollY - lastY;
    last = t; lastY = scrollY;
    if (Math.abs(dy) > 2) document.body.classList.toggle('reading', dy > 0 && scrollY > 200);
    speed += (Math.abs(dy) / Math.max(dt, 1) - speed) * .12; // px per ms, smoothed
    if (heroSeen) hero(dt);
    if (!still) {
      turn += dt * (.045 + Math.min(speed, 6) * .16);
      spin();
      for (const r of ribbons) if (r.seen) { r.off += dt * .038 + dy * .55; r.place(); }
      pull();
      sail(dt);
    } else sail(0); // paused: the boat holds still, but it is there
    mix(dt);
    sound.motor(loud && !still && !dlg.open && ribbons.some(r => r.seen) ? Math.min(.16, speed * .09) : 0);
    requestAnimationFrame(tick);
  };
  addEventListener('scroll', () => {
    clearTimeout(idle);
    idle = setTimeout(listen, 120);
    document.body.classList.toggle('down', scrollY > innerHeight * .3);
  }, { passive: true });
  let sized = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== sized || !matchMedia('(pointer: coarse)').matches) { sized = innerWidth; measure(); } });

  measure();
  setFrame(0);
  setSound(false);
  setStill(calm);
  spin();
  requestAnimationFrame(tick);
  document.fonts?.ready.then(() => ribbons.forEach(r => r.build()));

  /* ---------- the opening ---------- */
  const curtain = $('#open'), eye = $('#enter'), brand = $('#brand');
  const fromLink = () => { const id = location.hash.slice(1); if (byId(id)) open(id); };
  addEventListener('hashchange', fromLink);
  if (calm || location.hash) { curtain.remove(); fromLink(); } else {
    document.body.classList.add('opening');
    const enter = withSound => {
      if (curtain.classList.contains('go')) return;
      clearTimeout(auto);
      ['wheel', 'touchmove', 'keydown'].forEach(e => removeEventListener(e, skip));
      if (withSound) setSound(true);
      const a = eye.getBoundingClientRect(), b = brand.getBoundingClientRect();
      eye.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})`;
      curtain.classList.add('go');
      document.body.classList.remove('opening');
      held = 0;
      setTimeout(() => { curtain.remove(); document.body.classList.add('ready'); }, 1250);
    };
    const skip = e => { if (e.type !== 'keydown' || !['Enter', ' ', 'Tab'].includes(e.key)) enter(false); };
    const auto = setTimeout(enter, 4200, false);
    eye.onclick = () => enter(true);
    ['wheel', 'touchmove', 'keydown'].forEach(e => addEventListener(e, skip, { passive: true }));
  }
  if (!$('#open')) document.body.classList.add('ready');
}
