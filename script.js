const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Password gate: accepts "190426" or formatted variants like "19 04 26", "19.04.26"
const passwordForm = document.getElementById('passwordForm');
const passwordInput = document.getElementById('sitePassword');
const gateError = document.getElementById('gateError');
const passwordGate = document.getElementById('passwordGate');
const gateCard = passwordGate.querySelector('.gate-card');
const backgroundMusic = document.getElementById('backgroundMusic');
const musicToggle = document.getElementById('musicToggle');
const musicLabel = document.getElementById('musicLabel');
const heroVideo = document.getElementById('heroVideo');
if (heroVideo && !reduceMotion) heroVideo.play().catch(() => {});

passwordInput.focus();

passwordForm.addEventListener('submit', async event => {
  event.preventDefault();
  const digits = passwordInput.value.replace(/\D/g, '');
  if (digits !== '190426') {
    gateError.textContent = 'Bu tarih olmadı, bir daha dene. ♡';
    gateCard.classList.remove('shake');
    void gateCard.offsetWidth;
    gateCard.classList.add('shake');
    passwordInput.value = '';
    passwordInput.focus();
    return;
  }
  gateError.textContent = '';
  if (heroVideo && !reduceMotion) heroVideo.play().catch(() => {});
  if (!reduceMotion) {
    passwordGate.classList.add('gate-unlocking');
    const rect = gateCard.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const glyphs = ['✦', '✧', '✦'];
    for (let i = 0; i < 24; i++) {
      const sp = document.createElement('span');
      sp.className = 'gate-spark';
      sp.textContent = glyphs[i % glyphs.length];
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const dist = 95 + Math.random() * 125;
      sp.style.left = `${cx}px`;
      sp.style.top = `${cy}px`;
      sp.style.fontSize = `${12 + Math.random() * 10}px`;
      sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      sp.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      document.body.appendChild(sp);
      window.setTimeout(() => sp.remove(), 1000);
    }
    window.setTimeout(() => {
      passwordGate.classList.add('gate-leaving');
      document.body.classList.remove('site-locked');
    }, 220);
    window.setTimeout(() => passwordGate.remove(), 950);
  } else {
    passwordGate.classList.add('gate-leaving');
    document.body.classList.remove('site-locked');
    window.setTimeout(() => passwordGate.remove(), 500);
  }
  try {
    await backgroundMusic.play();
    musicToggle.setAttribute('aria-pressed', 'true');
    musicToggle.classList.add('playing');
    musicLabel.textContent = 'Müziği durdur';
  } catch {
    musicLabel.textContent = 'Müziği başlat';
    musicToggle.classList.remove('playing');
  }
});

// Sections arrive gently instead of jumping into view.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll('.section-pad, .tl-item, .anilar-card, .date-inner, .section-heading, .flower-intro, .video-copy, .video-wrap, .letter-heading').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// Personal photos open in a quiet, full-screen view.
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
document.querySelectorAll('.photo-tile').forEach(tile => tile.addEventListener('click', () => {
  lightboxImage.src = tile.dataset.full;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}));
function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  lightboxImage.src = '';
  document.body.classList.remove('modal-open');
}
document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

// Flowers bloom on touch/click; the bouquet button opens them together.
const flowers = [...document.querySelectorAll('.flower-card')];
const flowerNote = document.getElementById('flowerNote');
const flowerMessage = document.getElementById('flowerMessage');
const flowerMessageTitle = document.getElementById('flowerMessageTitle');
const flowerMessageText = document.getElementById('flowerMessageText');
const secretProgress = document.getElementById('secretProgress');
const secretOpen = document.getElementById('secretOpen');
const secretLetter = document.getElementById('secretLetter');
function updateSecret() {
  const read = flowers.filter(f => f.classList.contains('read')).length;
  if (read >= flowers.length) {
    secretProgress.textContent = 'Altısını da okudun. Sana bir şey bıraktım.';
    secretOpen.disabled = false;
  } else {
    secretProgress.textContent = `Altı çiçeği de açınca bir sürpriz var… (${read}/${flowers.length})`;
  }
}
function showFlower(flower) {
  flower.classList.add('bloomed', 'read');
  flowerMessageTitle.textContent = flower.querySelector('strong').textContent;
  flowerMessageText.textContent = flower.dataset.msg;
  flowerMessage.classList.remove('show');
  void flowerMessage.offsetWidth;
  flowerMessage.classList.add('show');
  flowerNote.textContent = '';
  updateSecret();
}
flowers.forEach(flower => flower.addEventListener('click', () => showFlower(flower)));
document.getElementById('bloomAll').addEventListener('click', () => {
  flowers.forEach(f => f.classList.add('bloomed'));
  flowerNote.textContent = 'Şimdi tek tek dokunup notları oku.';
});
secretOpen.addEventListener('click', () => {
  secretLetter.classList.add('show');
  secretOpen.style.display = 'none';
  secretLetter.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
});

// Videos: pause background music and any other video while watching.
const videos = [...document.querySelectorAll('.memory-video')];
const videoSection = document.getElementById('videos');
let resumeMusicAfterVideo = false;
videos.forEach(video => {
  video.addEventListener('play', () => {
    if (videoSection) videoSection.classList.add('watching');
    videos.forEach(other => {
      if (other !== video && !other.paused) other.pause();
    });
    if (!backgroundMusic.paused) {
      resumeMusicAfterVideo = true;
      backgroundMusic.pause();
      musicToggle.setAttribute('aria-pressed', 'false');
      musicToggle.classList.remove('playing');
      musicLabel.textContent = 'Müziği başlat';
    }
  });
  const maybeResumeMusic = async () => {
    const anyPlaying = videos.some(v => !v.paused && !v.ended);
    if (!anyPlaying && videoSection) videoSection.classList.remove('watching');
    if (!anyPlaying && resumeMusicAfterVideo) {
      resumeMusicAfterVideo = false;
      try {
        await backgroundMusic.play();
        musicToggle.setAttribute('aria-pressed', 'true');
        musicToggle.classList.add('playing');
        musicLabel.textContent = 'Müziği durdur';
      } catch {
        // Ignore if autoplay blocked
      }
    }
  };
  video.addEventListener('ended', maybeResumeMusic);
  video.addEventListener('pause', maybeResumeMusic);
});

// Envelope opens the personal letter.
const envelope = document.getElementById('envelope');
const letter = document.getElementById('letterContent');
const envelopeHint = document.getElementById('envelopeHint');
envelope.addEventListener('click', () => {
  const opened = envelope.classList.toggle('open');
  envelope.setAttribute('aria-expanded', String(opened));
  if (opened) {
    letter.classList.add('show');
    letter.setAttribute('aria-hidden', 'false');
    envelopeHint.textContent = 'Sana, benden…';
    window.setTimeout(() => letter.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' }), 350);
  } else {
    letter.classList.remove('show');
    letter.setAttribute('aria-hidden', 'true');
    envelopeHint.textContent = 'Mektubu açmak için dokun.';
  }
});

// Background melody toggle.
musicToggle.addEventListener('click', async () => {
  resumeMusicAfterVideo = false;
  if (backgroundMusic.paused) {
    try {
      await backgroundMusic.play();
      musicToggle.setAttribute('aria-pressed', 'true');
      musicLabel.textContent = 'Müziği durdur';
      musicToggle.classList.add('playing');
    } catch {
      musicLabel.textContent = 'Müzik açılamadı';
    }
  } else {
    backgroundMusic.pause();
    musicToggle.setAttribute('aria-pressed', 'false');
    musicLabel.textContent = 'Müziği başlat';
    musicToggle.classList.remove('playing');
  }
});

// Optional warm lights for a more festive evening look.
const lightsToggle = document.getElementById('lightsToggle');
lightsToggle.addEventListener('click', () => {
  const active = document.body.classList.toggle('lights-on');
  lightsToggle.setAttribute('aria-pressed', String(active));
  lightsToggle.querySelector('span').textContent = active ? 'Işıkları kapat' : 'Işıklar';
});

// Small, restrained snowfall; disabled for reduced-motion users.
if (!reduceMotion) {
  const snow = document.querySelector('.snow');
  for (let i = 0; i < 36; i++) {
    const flake = document.createElement('i');
    flake.className = 'flake';
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${9 + Math.random() * 14}s`;
    flake.style.animationDelay = `${-Math.random() * 20}s`;
    flake.style.opacity = `${0.2 + Math.random() * 0.55}`;
    flake.style.setProperty('--drift', `${-35 + Math.random() * 70}px`);
    snow.appendChild(flake);
  }
}


// ===== v6: stars, fairy lights, sparkles =====
(function atmosphere() {
  const stars = document.getElementById('stars');
  for (let i = 0; i < 46; i++) {
    const s = document.createElement('i');
    s.className = 'star';
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 90}%`;
    s.style.animationDelay = `${-Math.random() * 3}s`;
    s.style.animationDuration = `${2.4 + Math.random() * 3}s`;
    stars.appendChild(s);
  }
  const lights = document.getElementById('fairyLights');
  const colors = ['#f5d27a', '#ff8fa6', '#9ad0f5', '#fff1c4', '#f5d27a'];
  const count = Math.max(14, Math.round(window.innerWidth / 46));
  for (let i = 0; i < count; i++) {
    const b = document.createElement('i');
    b.className = 'bulb';
    const x = (i + 0.5) / count * 100;
    b.style.left = `${x}%`;
    b.style.top = `${8 + Math.abs(Math.sin(i * 0.9)) * 22}px`;
    b.style.setProperty('--c', colors[i % colors.length]);
    b.style.setProperty('--d', `${-Math.random() * 2.6}s`);
    lights.appendChild(b);
  }
  if (!reduceMotion && window.matchMedia('(hover:hover)').matches) {
    let last = 0;
    window.addEventListener('pointermove', e => {
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      const sp = document.createElement('span');
      sp.className = 'sparkle';
      sp.textContent = '✦';
      sp.style.left = `${e.clientX + (Math.random() * 10 - 5)}px`;
      sp.style.top = `${e.clientY + (Math.random() * 10 - 5)}px`;
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 900);
    });
  }
})();

// ===== counters: birlikte geçen süre + gece yarısı havai fişek =====
(function counters() {
  const target = new Date(2027, 0, 1, 0, 0, 0);
  const since = new Date(2026, 3, 19, 0, 0, 0);
  const tg = document.getElementById('together');
  const pad = n => String(n).padStart(2, '0');
  function fill(root, ms) {
    const t = Math.max(0, Math.floor(ms / 1000));
    const v = { d: Math.floor(t / 86400), h: pad(Math.floor(t % 86400 / 3600)), m: pad(Math.floor(t % 3600 / 60)), s: pad(t % 60) };
    root.querySelectorAll('b').forEach(b => { b.textContent = v[b.dataset.u]; });
  }
  let celebrated = false;
  function celebrate() {
    if (celebrated) return;
    celebrated = true;
    document.body.classList.add('new-year');
    window.launchFireworks && window.launchFireworks();
  }
  function tick() {
    const now = new Date();
    if (now >= target) celebrate();
    fill(tg, now - since);
  }
  tick();
  setInterval(tick, 1000);
  if (location.hash === '#kutla') celebrate();
})();
// ===== v6: fireworks =====
(function fireworks() {
  const canvas = document.getElementById('fireworks');
  const ctx = canvas.getContext('2d');
  let parts = [], running = false, endAt = 0;
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  function burst() {
    const x = innerWidth * (0.15 + Math.random() * 0.7), y = innerHeight * (0.15 + Math.random() * 0.4);
    const hue = [42, 345, 200, 48][Math.floor(Math.random() * 4)];
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 4;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, hue });
    }
  }
  function frame(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (t < endAt && Math.random() < 0.06) burst();
    parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.99; p.life -= 0.012; });
    parts = parts.filter(p => p.life > 0);
    parts.forEach(p => { ctx.fillStyle = `hsla(${p.hue},95%,68%,${p.life})`; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 7); ctx.fill(); });
    if (t < endAt || parts.length) requestAnimationFrame(frame); else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }
  const banner = document.getElementById('fireworksBanner');
  let bannerTimer = null;
  window.launchFireworks = () => {
    if (banner) {
      banner.classList.add('show');
      banner.setAttribute('aria-hidden', 'false');
      if (bannerTimer) window.clearTimeout(bannerTimer);
      bannerTimer = window.setTimeout(() => {
        banner.classList.remove('show');
        banner.setAttribute('aria-hidden', 'true');
      }, 5500);
    }
    if (reduceMotion) return;
    endAt = performance.now() + 12000;
    burst(); burst();
    if (!running) { running = true; requestAnimationFrame(frame); }
  };
})();

// ===== v6: christmas tree =====
(function tree() {
  const stage = document.getElementById('treeStage');
  const bulbs = document.getElementById('treeBulbs');
  const colors = ['#f5d27a', '#ff8fa6', '#9ad0f5', '#fff1c4'];
  // Light string zigzag across tree tiers (percent coordinates inside the stage).
  const rows = [[44, 22, 56], [41, 31, 59], [33, 40, 67], [38, 49, 62], [28, 58, 72], [18, 66, 82], [22, 78, 78], [14, 86, 86]];
  let n = 0;
  rows.forEach(([l, y, r], ri) => {
    const cnt = 3 + ri;
    for (let i = 0; i < cnt; i++) {
      const b = document.createElement('i');
      b.className = 'tbulb';
      b.style.left = `${l + (r - l) * (cnt === 1 ? .5 : i / (cnt - 1))}%`;
      b.style.top = `${y + (i % 2 ? 1.2 : -1.2)}%`;
      b.style.setProperty('--c', colors[n % colors.length]);
      b.style.setProperty('--d', `${-Math.random() * 2.2}s`);
      bulbs.appendChild(b);
      n++;
    }
  });
  const lightBtn = document.getElementById('treeLights');
  function setLit(on) {
    stage.classList.toggle('lit', on);
    lightBtn.firstChild.textContent = on ? 'Işıkları söndür ' : 'Işıkları yak ';
  }
  lightBtn.addEventListener('click', () => setLit(!stage.classList.contains('lit')));
  const noteBox = document.getElementById('treeNote');
  const title = document.getElementById('treeNoteTitle');
  const text = document.getElementById('treeNoteText');
  const orns = [...document.querySelectorAll('.ornament')];
  orns.forEach(o => o.addEventListener('click', () => {
    if (!stage.classList.contains('lit')) setLit(true);
    orns.forEach(x => x.classList.remove('on'));
    o.classList.add('on', 'seen');
    title.textContent = o.dataset.title;
    text.textContent = o.dataset.msg;
    noteBox.classList.remove('pop'); void noteBox.offsetWidth; noteBox.classList.add('pop');
  }));
})();


// ===== gizli mektup: 2027 dilek gökyüzü (seçenek A: tamamen gizli) =====
(function wishSky() {
  const sky = document.getElementById('wishSky');
  const bg = document.getElementById('wishBgStars');
  const svg = document.getElementById('wishConstellation');
  const layer = document.getElementById('wishStarLayer');
  const bubbleAuthor = document.getElementById('wishBubbleAuthor');
  const bubbleText = document.getElementById('wishBubbleText');
  const form = document.getElementById('wishForm');
  const input = document.getElementById('wishInput');
  const reply = document.getElementById('wishReply');
  if (!sky || !bg || !svg || !layer || !form || !input) return;

  const STORAGE_KEY = 'defne_2027_wishes_v1';
  const FIRAT_STAR = {
    author: "Fırat'ın yıldızı",
    text: "Nice birlikte yıllara güzelim benim. Seni çooook seviyorum ve hep seveceğim. İyi ki varsın, iyi ki benimsin.",
    x: 34,
    y: 31,
    kind: 'firat'
  };
  const SLOTS = [
    [66, 28], [50, 17], [20, 44], [80, 43],
    [48, 41], [24, 21], [76, 19], [36, 51], [64, 50]
  ];

  // Ambient twinkling dots
  for (let i = 0; i < 28; i++) {
    const dot = document.createElement('i');
    dot.className = 'wish-bg-dot';
    dot.style.left = `${4 + Math.random() * 92}%`;
    dot.style.top = `${4 + Math.random() * 68}%`;
    dot.style.animationDelay = `${-Math.random() * 3.2}s`;
    dot.style.animationDuration = `${2.4 + Math.random() * 2.8}s`;
    bg.appendChild(dot);
  }

  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors in strict privacy modes
    }
  }

  function nextSlot(index) {
    if (index < SLOTS.length) return SLOTS[index];
    const x = 15 + ((index * 37) % 71);
    const y = 16 + ((index * 19) % 37);
    return [x, y];
  }

  const saved = loadWishes();
  let selectedIdx = 0;

  function updateBubble(star) {
    bubbleAuthor.textContent = star.author;
    bubbleText.textContent = star.text;
  }

  function renderStars(activeIndex) {
    const all = [
      FIRAT_STAR,
      ...saved.map((w, i) => ({
        author: saved.length === 1 ? "Defne'nin dileği" : `Defne'nin dileği #${i + 1}`,
        text: w.text,
        x: w.x,
        y: w.y,
        kind: 'defne'
      }))
    ];
    selectedIdx = Math.max(0, Math.min(activeIndex, all.length - 1));

    svg.innerHTML = '';
    for (let i = 0; i < all.length - 1; i++) {
      const a = all[i];
      const b = all[i + 1];
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', a.x);
      line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x);
      line.setAttribute('y2', b.y);
      svg.appendChild(line);
    }

    layer.innerHTML = '';
    all.forEach((star, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `wish-star ${star.kind}${idx === selectedIdx ? ' selected' : ''}`;
      btn.style.left = `${star.x}%`;
      btn.style.top = `${star.y}%`;
      btn.setAttribute('aria-label', star.author);
      btn.textContent = '✦';
      if (idx === 0 || (saved.length > 0 && idx === all.length - 1)) {
        const lbl = document.createElement('span');
        lbl.className = 'wish-star-label';
        lbl.textContent = idx === 0 ? 'Fırat' : 'Defne';
        btn.appendChild(lbl);
      }
      btn.addEventListener('click', () => {
        selectedIdx = idx;
        layer.querySelectorAll('.wish-star').forEach((el, j) => {
          el.classList.toggle('selected', j === idx);
        });
        updateBubble(star);
      });
      layer.appendChild(btn);
    });

    updateBubble(all[selectedIdx]);
  }

  renderStars(0);
  if (saved.length > 0) {
    reply.textContent = 'Dileklerin burada parlıyor. İstersen yeni bir yıldız daha bırakabilirsin.';
  }

  let animating = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (animating) return;
    const text = input.value.trim();
    if (!text) return;

    const [tx, ty] = nextSlot(saved.length);
    saved.push({ text, x: tx, y: ty });
    saveWishes(saved);
    input.value = '';

    const newIdx = saved.length; // index in `all` (0 is Fırat)
    const finish = () => {
      renderStars(newIdx);
      reply.textContent = 'Ne dilediysen hepsi gerçek olsun ömrüm. Elimden gelen her şeyi yapacağım.';
      animating = false;
    };

    if (reduceMotion) {
      finish();
      return;
    }

    animating = true;
    const orb = document.createElement('span');
    orb.className = 'wish-rising';
    orb.style.left = '50%';
    orb.style.top = '88%';
    sky.appendChild(orb);
    void orb.offsetWidth;
    orb.style.left = `${tx}%`;
    orb.style.top = `${ty}%`;

    window.setTimeout(() => {
      orb.style.opacity = '0';
      finish();
      window.setTimeout(() => orb.remove(), 320);
    }, 950);
  });
})();


// ===== v8: kapanis 2027 kutla butonu =====
const celebrateBtn = document.getElementById('celebrateBtn');
if (celebrateBtn) {
  celebrateBtn.addEventListener('click', () => {
    document.body.classList.add('new-year');
    if (window.launchFireworks) window.launchFireworks();
    celebrateBtn.innerHTML = 'Mutlu yıllar 2027 <span>♡</span>';
  });
}
