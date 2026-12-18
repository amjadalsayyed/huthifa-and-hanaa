// Opening sequence, countdown, scroll reveals and guestbook.
// Plain DOM code: no framework, works on old and new mobile browsers.

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------------- Opening: seal -> doors -> curtains ---------------- */
function setupOpening() {
  const cover = document.getElementById('cover');
  const seal = document.getElementById('seal');
  if (!cover || !seal) return;

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    // Make sure the page underneath starts at the top.
    window.scrollTo(0, 0);
    cover.classList.add('is-opening');

    const doorsTime = reduceMotion.matches ? 1000 : 1900; // seal + door slide
    const curtainsTime = reduceMotion.matches ? 800 : 2200;

    // Curtains start opening while the doors finish moving.
    window.setTimeout(() => root.classList.add('curtains-open'), doorsTime - 500);
    // Hide the cover and let the page scroll.
    window.setTimeout(() => {
      cover.classList.add('is-gone');
      root.classList.remove('is-locked');
    }, doorsTime);
    // Start watching reveals once the curtains are out of the way.
    window.setTimeout(() => startReveals(), doorsTime + curtainsTime - 900);
  };

  seal.addEventListener('click', open);
  // Tapping anywhere on the doors also opens (bigger touch target).
  cover.addEventListener('click', (e) => {
    if (e.target !== seal && !seal.contains(e.target as Node)) open();
  });
}

/* ---------------- Scroll reveals ---------------- */
let revealsStarted = false;
function startReveals() {
  if (revealsStarted) return;
  revealsStarted = true;
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  items.forEach((el) => io.observe(el));
}

/* ---------------- Countdown ---------------- */
function setupCountdown() {
  const box = document.getElementById('countdown');
  if (!box) return;
  const target = new Date(box.dataset.target || '').getTime();
  if (Number.isNaN(target)) return;
  const cells: Record<string, HTMLElement | null> = {
    d: box.querySelector('[data-unit="d"]'),
    h: box.querySelector('[data-unit="h"]'),
    m: box.querySelector('[data-unit="m"]'),
    s: box.querySelector('[data-unit="s"]'),
  };
  const pad = (n: number) => (n < 10 ? '0' + n : String(n));
  const tick = () => {
    let diff = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60);
    const s = diff - m * 60;
    const vals: Record<string, string> = { d: pad(d), h: pad(h), m: pad(m), s: pad(s) };
    for (const k in cells) {
      const el = cells[k];
      if (el && el.textContent !== vals[k]) el.textContent = vals[k];
    }
    box.setAttribute('aria-label', `باقي ${d} يوم و ${h} ساعة و ${m} دقيقة`);
  };
  tick();
  window.setInterval(tick, 1000);
  // Phones pause timers in the background: catch up as soon as the page is visible again.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
}

/* ---------------- Guestbook (saved on this device) ---------------- */
type Entry = { name: string; msg: string; date: string };

function setupGuestbook() {
  const form = document.getElementById('gb-form') as HTMLFormElement | null;
  const list = document.getElementById('gb-list');
  const empty = document.getElementById('gb-empty');
  const status = document.getElementById('gb-status');
  if (!form || !list || !empty || !status) return;
  const key = list.dataset.key || 'guestbook';

  const load = (): Entry[] => {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  };
  const save = (entries: Entry[]) => {
    try { localStorage.setItem(key, JSON.stringify(entries)); } catch { /* private mode: keep in memory only */ }
  };

  let entries = load();

  const card = (e: Entry) => {
    const li = document.createElement('li');
    li.className = 'gb-card';
    const head = document.createElement('div');
    head.className = 'gb-card__head';
    const name = document.createElement('strong');
    name.className = 'gb-card__name';
    name.textContent = e.name;
    const date = document.createElement('span');
    date.className = 'gb-card__date';
    date.textContent = e.date;
    head.append(name, date);
    const msg = document.createElement('p');
    msg.className = 'gb-card__msg';
    msg.textContent = e.msg;
    li.append(head, msg);
    return li;
  };

  const render = () => {
    list.querySelectorAll('.gb-card').forEach((n) => n.remove());
    empty.hidden = entries.length > 0;
    entries.forEach((e) => list.appendChild(card(e)));
  };

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const msg = String(data.get('msg') || '').trim();
    if (!name || !msg) {
      status.textContent = 'الرجاء كتابة الاسم والتهنئة';
      const missing = form.elements.namedItem(name ? 'msg' : 'name') as HTMLElement | null;
      if (missing) missing.focus();
      return;
    }
    let date: string;
    try { date = new Date().toLocaleDateString('ar-EG'); } catch { date = new Date().toLocaleDateString(); }
    entries = [{ name, msg, date }, ...entries];
    save(entries);
    render();
    form.reset();
    status.textContent = 'شكراً لك! تم إرسال تهنئتك';
    window.setTimeout(() => { status.textContent = ''; }, 3500);
  });

  render();
}

setupOpening();
setupCountdown();
setupGuestbook();
