// Opening sequence, background music, countdown, scroll reveals and guestbook.
// Plain DOM code: no framework, works on old and new mobile browsers.

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------------- Background music ---------------- */
// Browsers only allow sound after the guest taps something, so the music starts with the seal tap.
// "Muted" pauses the song (saves data and battery); unmuting continues where it stopped.
// Returns the function that starts it; call it inside the tap handler itself, or iOS refuses.
function setupMusic(): () => void {
  const music = document.getElementById('bg-music') as HTMLAudioElement | null;
  const button = document.getElementById('sound-toggle') as HTMLButtonElement | null;
  if (!music || !button) return () => {};

  let started = false;
  let muted = false;
  const play = () => music.play().catch(() => setMuted(true)); // blocked or failed: show it as muted
  const setMuted = (value: boolean) => {
    muted = value;
    button.classList.toggle('is-muted', value);
    button.setAttribute('aria-pressed', String(value));
    button.setAttribute('aria-label', value ? 'تشغيل الصوت' : 'كتم الصوت');
    if (value) music.pause();
  };

  button.addEventListener('click', () => {
    setMuted(!muted);
    if (!muted) play();
  });
  // Stop when the guest switches app or locks the phone; carry on when they come back.
  document.addEventListener('visibilitychange', () => {
    if (!started || muted) return;
    if (document.hidden) music.pause();
    else play();
  });

  return () => {
    if (started) return;
    started = true;
    button.hidden = false;
    play();
  };
}

/* ---------------- Scroll hint ---------------- */
// Once the curtains are open, the embroidered arrow at the bottom says "there is more below".
// It leaves as soon as the guest scrolls and never comes back. A tap scrolls to the party details.
// Returns the function that shows it.
function setupScrollHint(): () => void {
  const hint = document.getElementById('scroll-hint') as HTMLButtonElement | null;
  const target = document.querySelector<HTMLElement>('.scroll-target');
  if (!hint) return () => {};

  let done = false;
  function hide() {
    if (done) return;
    done = true;
    window.removeEventListener('scroll', onScroll);
    hint!.classList.remove('is-shown');
    window.setTimeout(() => { hint!.hidden = true; }, 600); // after the fade-out
  }
  function onScroll() {
    if (window.scrollY > 40) hide();
  }

  hint.addEventListener('click', () => {
    hide();
    const top = target ? target.getBoundingClientRect().top + window.scrollY : window.innerHeight * 0.85;
    window.scrollTo({ top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  });

  return () => {
    // Not needed if the guest is already scrolling, or if everything fits on the screen.
    if (done || window.scrollY > 40) return;
    if (document.documentElement.scrollHeight <= window.innerHeight + 40) return;
    hint.hidden = false;
    // Two frames so the browser draws it invisible first, then fades it in.
    requestAnimationFrame(() => requestAnimationFrame(() => hint.classList.add('is-shown')));
    window.addEventListener('scroll', onScroll, { passive: true });
  };
}

/* ---------------- Opening: seal -> doors -> curtains ---------------- */
function setupOpening(onOpen: () => void, onOpened: () => void) {
  const cover = document.getElementById('cover');
  const seal = document.getElementById('seal');
  if (!cover || !seal) return;

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    onOpen(); // the music: must start right here, inside the tap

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
    // The curtains have finished opening (they started at doorsTime - 500).
    window.setTimeout(onOpened, doorsTime - 500 + curtainsTime);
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

/* ---------------- Guestbook (shared through Firebase Firestore) ---------------- */
// Firestore's REST API: plain fetch, no SDK, no login. Its security rules decide who may read and add.
// Each wish is a document with the same fields the first (Framer) version wrote: name, message, createdAt.
type Entry = { id: string; name: string; msg: string; createdAt: string };
type FirestoreDoc = {
  name: string;
  fields?: {
    name?: { stringValue?: string };
    message?: { stringValue?: string };
    createdAt?: { timestampValue?: string };
  };
};

const toEntry = (doc: FirestoreDoc): Entry => ({
  id: doc.name,
  name: doc.fields?.name?.stringValue || '',
  msg: doc.fields?.message?.stringValue || '',
  createdAt: doc.fields?.createdAt?.timestampValue || '',
});
const time = (e: Entry) => Date.parse(e.createdAt) || 0;
const newestFirst = (a: Entry, b: Entry) => time(b) - time(a);

const formatDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  try { return d.toLocaleDateString('ar-EG'); } catch { return d.toLocaleDateString(); }
};

// Firestore throws back { error: { message } } on refusals (e.g. security rules); treat those as failures.
async function firestore(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(data.error?.message || `HTTP ${res.status}`);
  return data;
}

// All wishes, newest first. Firestore hands lists back in pages, so follow nextPageToken to the end.
async function loadWishes(url: string): Promise<Entry[]> {
  const all: Entry[] = [];
  let pageToken = '';
  do {
    const data = await firestore(`${url}?pageSize=300${pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : ''}`);
    (data.documents || []).forEach((doc: FirestoreDoc) => all.push(toEntry(doc)));
    pageToken = data.nextPageToken || '';
  } while (pageToken);
  return all.sort(newestFirst);
}

async function addWish(url: string, name: string, msg: string): Promise<Entry> {
  const doc = await firestore(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        name: { stringValue: name },
        message: { stringValue: msg },
        createdAt: { timestampValue: new Date().toISOString() },
      },
    }),
  });
  return toEntry(doc);
}

function setupGuestbook() {
  const form = document.getElementById('gb-form') as HTMLFormElement | null;
  const list = document.getElementById('gb-list');
  const empty = document.getElementById('gb-empty');
  const status = document.getElementById('gb-status');
  const button = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  const url = list?.dataset.url;
  if (!form || !list || !empty || !status || !button || !url) return;

  let entries: Entry[] = [];
  const emptyText = empty.textContent;
  let statusTimer = 0;
  const say = (text: string, clearAfterMs = 0) => {
    window.clearTimeout(statusTimer);
    status.textContent = text;
    if (clearAfterMs) statusTimer = window.setTimeout(() => { status.textContent = ''; }, clearAfterMs);
  };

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
    date.textContent = formatDate(e.createdAt);
    head.append(name, date);
    const msg = document.createElement('p');
    msg.className = 'gb-card__msg';
    msg.textContent = e.msg;
    li.append(head, msg);
    return li;
  };

  // The list has a fixed height (.gb-list in global.css) and scrolls when the wishes overflow it.
  // These two classes only drive the soft fade at the bottom that says "there is more below".
  const updateFade = () => {
    list.classList.toggle('is-scrollable', list.scrollHeight > list.clientHeight + 1);
    list.classList.toggle('is-at-end', list.scrollTop + list.clientHeight >= list.scrollHeight - 2);
  };
  list.addEventListener('scroll', updateFade, { passive: true });
  // Overflow can change when the screen width changes (everything scales) or the Arabic font arrives.
  window.addEventListener('resize', updateFade);
  document.fonts?.ready.then(updateFade);

  const render = () => {
    list.querySelectorAll('.gb-card').forEach((n) => n.remove());
    empty.hidden = entries.length > 0;
    entries.forEach((e) => list.appendChild(card(e)));
    updateFade();
  };

  // Load everyone's wishes. A wish sent before this finishes is kept, not overwritten.
  empty.textContent = 'جاري تحميل التهاني…';
  loadWishes(url)
    .then((loaded) => {
      const known = new Set(loaded.map((e) => e.id));
      entries = [...entries.filter((e) => !known.has(e.id)), ...loaded].sort(newestFirst);
      empty.textContent = emptyText;
      render();
    })
    .catch((err) => {
      console.error('Guestbook load failed:', err);
      empty.textContent = 'تعذر تحميل التهاني، حاول تحديث الصفحة';
    });

  let sending = false;
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (sending) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const msg = String(data.get('msg') || '').trim();
    if (!name || !msg) {
      say('الرجاء كتابة الاسم والتهنئة');
      const missing = form.elements.namedItem(name ? 'msg' : 'name') as HTMLElement | null;
      if (missing) missing.focus();
      return;
    }
    sending = true;
    button.disabled = true;
    const label = button.textContent;
    button.textContent = 'جاري الإرسال…';
    say('');
    try {
      entries = [await addWish(url, name, msg), ...entries];
      render();
      list.scrollTop = 0; // their new wish is at the top: make sure they see it
      form.reset();
      say('شكراً لك! تم إرسال تهنئتك', 3500);
    } catch (err) {
      // Keep what they typed so they can simply try again.
      console.error('Guestbook send failed:', err);
      say('لم يتم الإرسال، تأكد من اتصالك بالإنترنت وحاول مرة أخرى');
    } finally {
      sending = false;
      button.disabled = false;
      button.textContent = label;
    }
  });
}

setupOpening(setupMusic(), setupScrollHint());
setupCountdown();
setupGuestbook();
