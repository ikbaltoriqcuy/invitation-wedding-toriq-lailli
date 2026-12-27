// ===== Detail pernikahan — ubah di sini =====
const CONFIG = {
  couple: 'Toriq & Laili',
  // Akad Nikah: 07:00 WIB & Resepsi: 18:00 – Selesai, Senin 11 Januari 2027
  weddingDate: '2027-01-11T07:00:00+07:00',
  eventEnd: '2027-01-11T21:00:00+07:00',
  // Titik lokasi utama (Resepsi — Rumah Mempelai Laki-Laki) untuk peta & kalender
  mapQuery: '-7.6437061,112.8818423',
  calendarDetails:
    'Akad Nikah: 07.00 WIB (Rumah Mempelai Wanita, Jl. Jenderal Gatot Subroto, Sebani, Gadingrejo, Kota Pasuruan) | Resepsi: 18:00 – Selesai WIB (Rumah Mempelai Laki-Laki, Jl. Gatot Subroto, Kel. Petahunan, Kec. Gadingrejo, Kota Pasuruan, RT.04 RW.02 Gg.2 Samping Bidan)',
  // Lagu latar; tanpa file ini, browser memainkan melodi kotak musik lembut.
  musicSrc: '/music/song.webm',
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Nama tamu dari URL: /{nama-tamu} atau ?to={nama-tamu} ("-" diganti spasi) -----
const guest = (function () {
  const formatGuest = (raw) =>
    raw
      .replace(/[-_+]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const query = new URLSearchParams(location.search).get('to');
  if (query) return formatGuest(query);

  const rawPath = location.pathname.replace(/^\/+|\/+$/g, '');
  if (!rawPath || /\.html$/i.test(rawPath)) return '';

  try {
    return formatGuest(decodeURIComponent(rawPath));
  } catch {
    return formatGuest(rawPath);
  }
})();

if (guest) {
  const safeGuest = guest.slice(0, 60);
  const el = $('#guest-name');
  if (el) {
    el.textContent = safeGuest;
    el.hidden = false;
  }
  const nameInput = $('#wish-name');
  if (nameInput && !nameInput.value) {
    nameInput.value = safeGuest;
  }
}

// ----- Floating champagne & sage petals on cover visual -----
(function petals() {
  if (reduceMotion) return;
  const layer = $('.petals');
  if (!layer) return;
  const colors = ['#EEDBB8', '#DFC492', '#F7EFE0', '#B5C7BA'];
  for (let i = 0; i < 14; i++) {
    const size = 10 + Math.random() * 10;
    const petal = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    petal.setAttribute('class', 'petal');
    petal.setAttribute('viewBox', '0 0 20 20');
    petal.setAttribute('width', size);
    petal.setAttribute('height', size);
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${13 + Math.random() * 10}s`;
    petal.style.animationDelay = `${Math.random() * 11}s`;
    petal.innerHTML = `<path d="M10 1C14.2 5.2 14.8 11.2 10 19C5.2 11.2 5.8 5.2 10 1Z" fill="${colors[i % colors.length]}" fill-opacity=".8"/>`;
    layer.appendChild(petal);
  }
})();

// ----- Scroll reveal & desktop/mobile nav active state -----
(function revealAndNav() {
  const items = $$('.reveal');
  const sections = $$('.section, .footer');
  const navLinks = $$('[data-nav]');
  const trackedSections = ['couple', 'ayat', 'date', 'wishes', 'gift']
    .map((id) => document.getElementById(id))
    .filter((el) => el && !el.hidden);

  if (!('IntersectionObserver' in window) || reduceMotion) {
    items.forEach((el) => el.classList.add('is-visible'));
    sections.forEach((el) => el.classList.add('in-view'));
  } else {
    const sectionIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            sectionIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    sections.forEach((el) => sectionIo.observe(el));

    const itemIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            itemIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    items.forEach((el) => itemIo.observe(el));
  }

  if ('IntersectionObserver' in window && trackedSections.length && navLinks.length) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.nav === id);
      });
    };

    const navIo = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0, 0.25, 0.5] }
    );
    trackedSections.forEach((sec) => navIo.observe(sec));
    setActive('couple');
  }
})();

// ----- Live countdown -----
(function countdown() {
  const target = new Date(CONFIG.weddingDate).getTime();
  const box = $('#countdown');
  if (!box) return;
  const units = Object.fromEntries($$('[data-unit]', box).map((el) => [el.dataset.unit, el]));
  const pad = (n) => String(n).padStart(2, '0');

  function tick() {
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;
    const s = Math.floor(diff / 1000) % 60;
    units.days.textContent = d;
    units.hours.textContent = pad(h);
    units.minutes.textContent = pad(m);
    units.seconds.textContent = pad(s);
    box.setAttribute('aria-label', `${d} hari, ${h} jam, dan ${m} menit menuju hari pernikahan`);
  }
  tick();
  setInterval(tick, 1000);
})();

// ----- Maps, Dual-Venue Map Switcher & Google Calendar links -----
(function linksAndMap() {
  const mapsUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const embedUrl = (q) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=17&output=embed`;

  $$('.maps-link').forEach((a) => {
    a.href = mapsUrl(a.dataset.query || CONFIG.mapQuery);
  });

  const embed = $('#map-embed');
  const mapTitle = $('#map-title');
  const mapAddress = $('#map-address');
  const mapOpenBtn = $('#map-open-btn');
  const tabs = $$('.map-tab');

  function selectVenue(query, title, address) {
    if (embed) embed.src = embedUrl(query);
    if (mapTitle && title) mapTitle.textContent = title;
    if (mapAddress && address) mapAddress.textContent = address;
    if (mapOpenBtn) {
      mapOpenBtn.dataset.query = query;
      mapOpenBtn.href = mapsUrl(query);
    }
  }

  selectVenue(CONFIG.mapQuery);

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      selectVenue(tab.dataset.mapQuery, tab.dataset.mapTitle, tab.dataset.mapAddress);
    });
  });

  const toGcal = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Pernikahan ${CONFIG.couple}`,
    dates: `${toGcal(CONFIG.weddingDate)}/${toGcal(CONFIG.eventEnd)}`,
    details: CONFIG.calendarDetails,
    location: CONFIG.mapQuery,
  });
  $$('.calendar-link').forEach((a) => {
    a.href = `https://calendar.google.com/calendar/render?${params}`;
  });
})();

// ----- Background music (with gentle Web Audio fallback) -----
const music = (function () {
  const btn = $('#music-toggle');
  let playing = false;
  let audio = null;
  let useSynth = false;
  let ctx = null;
  let master = null;
  let loop = null;
  let bar = 0;

  const chords = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 329.63],
  ];

  function note(freq, t, dur, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function playBar() {
    const ch = chords[bar++ % chords.length];
    const t0 = ctx.currentTime + 0.05;
    [0, 1, 2, 3, 2, 1, 2, 3].forEach((n, i) => note(ch[n] * 2, t0 + i * 0.3, 1.4, 0.16));
    note(ch[0] / 2, t0, 2.4, 0.2);
  }

  function startSynth() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = ctx || new Ctx();
    if (!master) {
      master = ctx.createGain();
      master.gain.value = 0.2;
      master.connect(ctx.destination);
    }
    ctx.resume();
    playBar();
    loop = setInterval(playBar, 2400);
  }

  function stopSynth() {
    clearInterval(loop);
    if (ctx) ctx.suspend();
  }

  async function start() {
    if (!useSynth) {
      audio = audio || Object.assign(new Audio(CONFIG.musicSrc), { loop: true, volume: 0.6 });
      try {
        await audio.play();
      } catch {
        useSynth = true;
      }
    }
    if (useSynth) startSynth();
  }

  function stop() {
    if (audio) audio.pause();
    stopSynth();
  }

  function set(on) {
    if (on === playing) return;
    playing = on;
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Jeda musik latar' : 'Putar musik latar');
    if (on) start();
    else stop();
  }

  btn.addEventListener('click', () => set(!playing));
  return { play: () => set(true) };
})();

// ----- Full-screen split cover & opening transition -----
(function cover() {
  const root = document.documentElement;
  if (root.classList.contains('locked')) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }

  const hero = $('#home');
  const couple = $('#couple');
  let opening = false;

  $('#open-invitation').addEventListener('click', (e) => {
    e.preventDefault();
    music.play();

    if (!root.classList.contains('locked')) {
      couple.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (reduceMotion) {
      root.classList.remove('locked');
      couple.scrollIntoView();
      return;
    }
    if (opening) return;
    opening = true;

    root.classList.add('opening');
    hero.classList.add('is-leaving');

    setTimeout(() => {
      hero.classList.remove('is-leaving');
      root.classList.remove('locked');
      window.scrollTo({ top: couple.offsetTop, behavior: 'instant' });
      opening = false;
      setTimeout(() => root.classList.remove('opening'), 1000);
    }, 1450);
  });
})();

// ----- Toast notification -----
const toast = (function () {
  const el = $('#toast');
  let timer;
  return (text) => {
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('show'), 2300);
  };
})();

// ----- Copy bank number buttons -----
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

$$('.copy-btn').forEach((btn) => {
  const label = $('span', btn);
  btn.addEventListener('click', async () => {
    const ok = await copyText(btn.dataset.copy);
    label.textContent = ok ? btn.dataset.done : 'Gagal menyalin';
    toast(ok ? 'Nomor rekening BCA berhasil disalin!' : 'Tidak bisa menyalin — silakan salin secara manual');
    setTimeout(() => {
      label.textContent = btn.dataset.label;
    }, 2000);
  });
});

// ----- Wishes & RSVP (automatically inactive while #wishes is hidden) -----
(function wishes() {
  const section = $('#wishes');
  if (!section || section.hidden) return;

  const STORAGE_KEY = 'toriq_laili_wishes_v1';
  const form = $('#wish-form');
  const list = $('#wish-list');
  const errorEl = $('#form-error');
  const successEl = $('#form-success');
  const submitBtn = $('button[type="submit"]', form);
  const badge = { Hadir: 'badge-yes', 'Masih Ragu': 'badge-maybe', 'Tidak Hadir': 'badge-no' };
  let items = [];
  let useLocalFallback = false;

  const readLocal = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  };
  const saveLocal = (data) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  };

  function card(w) {
    const el = document.createElement('article');
    el.className = 'wish';
    el.innerHTML = `<div class="wish-top"><span class="avatar"></span><span class="wish-who"><strong></strong></span><span class="badge"></span></div><p></p>`;
    $('.avatar', el).textContent = (w.name || '?').charAt(0).toUpperCase();
    $('.wish-who strong', el).textContent = w.name;
    const b = $('.badge', el);
    b.textContent = w.attendance;
    b.classList.add(badge[w.attendance] || 'badge-maybe');
    $('p', el).textContent = w.message;
    return el;
  }

  function render() {
    list.replaceChildren(...items.map(card));
    const count = (a) => items.filter((w) => w.attendance === a).length;
    $('#wish-count').textContent = items.length;
    $('#wish-tally').textContent = `${count('Hadir')} hadir · ${count('Masih Ragu')} masih ragu · ${count('Tidak Hadir')} tidak hadir`;
  }

  async function load() {
    try {
      const res = await fetch('/api/wishes');
      if (!res.ok) throw new Error('API unavailable');
      items = await res.json();
    } catch {
      useLocalFallback = true;
      items = readLocal();
    }
    render();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const wish = {
      name: String(data.get('name') || '').trim(),
      attendance: String(data.get('attendance') || 'Hadir'),
      message: String(data.get('message') || '').trim(),
    };
    if (!wish.name || !wish.message) {
      errorEl.textContent = 'Mohon isi nama dan ucapan Anda.';
      errorEl.hidden = false;
      return;
    }
    submitBtn.disabled = true;
    try {
      if (!useLocalFallback) {
        const res = await fetch('/api/wishes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(wish),
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || 'Terjadi kesalahan.');
        items.unshift(body);
      } else {
        items.unshift({ ...wish, createdAt: new Date().toISOString() });
        saveLocal(items);
      }
      render();
      form.reset();
      successEl.hidden = false;
    } catch (err) {
      errorEl.textContent = err.message || 'Ucapan gagal dikirim.';
      errorEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
    }
  });

  load();
})();
