// =========================================================
// Work content — edit these two arrays once you have real
// files. Paths are relative, matching a "Photos" and a
// "Videos" folder placed next to this page.
// =========================================================
const PHOTOS = [
  { src: 'Photos/1.png', title: 'MainHUD', hue: 205, ar: '4/5' },
  { src: 'Photos/3.png', title: 'Inventory UI', hue: 205, ar: '4/5' },
  { src: 'Photos/4.png', title: 'Inventory Slot Template', hue: 205, ar: '4/5' },
  { src: 'Photos/5.png', title: 'Codes UI (1)', hue: 205, ar: '4/5' },
  { src: 'Photos/6.png', title: 'Codes UI (2)', hue: 205, ar: '4/5' },
  { src: 'Photos/7.png', title: 'Rivals Styled HUD', hue: 205, ar: '4/5' },
  { src: 'Photos/8.png', title: 'Main Menu Buttons', hue: 205, ar: '4/5' },
  { src: 'Photos/9.png', title: 'Health/Stamina UI', hue: 205, ar: '4/5' },
  { src: 'Photos/10.png', title: 'Items Shop UI', hue: 205, ar: '4/5' },
  { src: 'Photos/11.png', title: 'Health UI', hue: 205, ar: '4/5' },
  { src: 'Photos/12.png', title: 'ScoreBoard UI', hue: 205, ar: '4/5' },
    { src: 'Photos/Dagger.png', title: 'Dagger Model', hue: 205, ar: '4/5' },
     { src: 'Photos/UnnamedSword.png', title: 'Sword Model', hue: 205, ar: '4/5' },
  { src: 'Photos/AxeVariants.png', title: 'War Axe & Normal Axe Model.', hue: 205, ar: '4/5' },
  { src: 'Photos/ApeIdle.png', title: 'Ape Idle Animation', hue: 205, ar: '4/5' },
  { src: 'Photos/ApeRun.png', title: 'Ape Running Animation', hue: 205, ar: '4/5' },
  { src: 'Photos/DragonIdle.png', title: 'Dragon Idle Animation', hue: 205, ar: '4/5' },
  { src: 'Photos/DragonFly.png', title: 'Dragon Fly Animation', hue: 205, ar: '4/5' },
];

const CLIPS = [
  { src: 'Videos/1.mp4', title: 'Rapid Slashes', hue: 25 },
  { src: 'Videos/2.mp4', title: 'Soft Red Aura', hue: 25 },
];

const EYE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5v14l11-7-11-7Z"/></svg>';

function escapeHtml(str){
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPhotoTile(item){
  const tile = document.createElement('div');
  tile.className = 'tile photo';
  tile.style.setProperty('--hue', item.hue);
  tile.style.setProperty('--ar', item.ar);
  tile.tabIndex = 0;
  tile.setAttribute('role', 'button');
  tile.setAttribute('aria-label', 'View ' + item.title);
  tile.innerHTML =
    '<div class="placeholder-fill"></div>' +
    '<img src="' + item.src + '" alt="' + escapeHtml(item.title) + '" loading="lazy" onerror="this.remove()">' +
    '<div class="scrim"></div>' +
    '<span class="tile-label">' + escapeHtml(item.title) + '</span>' +
    '<span class="tile-action">' + EYE_ICON + '</span>';
  const open = () => openLightbox('image', item);
  tile.addEventListener('click', open);
  tile.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  return tile;
}

function buildClipTile(item){
  const tile = document.createElement('div');
  tile.className = 'tile clip';
  tile.style.setProperty('--hue', item.hue);
  tile.tabIndex = 0;
  tile.setAttribute('role', 'button');
  tile.setAttribute('aria-label', 'Play ' + item.title);
  tile.innerHTML =
    '<div class="placeholder-fill"></div>' +
    '<video class="tile-thumb" src="' + item.src + '" muted playsinline preload="metadata" aria-hidden="true"></video>' +
    '<div class="scrim"></div>' +
    '<span class="tile-label">' + escapeHtml(item.title) + '</span>' +
    '<span class="tile-action">' + PLAY_ICON + '</span>';

  // The thumbnail is grabbed straight from the video itself (no separate
  // poster file needed). Nudging currentTime just past 0 forces the
  // browser to paint a real frame instead of leaving it black.
  const thumbVideo = tile.querySelector('.tile-thumb');
  thumbVideo.addEventListener('loadedmetadata', () => {
    try { thumbVideo.currentTime = Math.min(0.05, (thumbVideo.duration || 1) / 2); } catch (e) { /* ignore */ }
  });
  thumbVideo.addEventListener('error', () => thumbVideo.remove());

  const open = () => openLightbox('video', item);
  tile.addEventListener('click', open);
  tile.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  return tile;
}

const photosGrid = document.getElementById('photos-grid');
const clipsGrid = document.getElementById('clips-grid');
PHOTOS.forEach(item => photosGrid.appendChild(buildPhotoTile(item)));
CLIPS.forEach(item => clipsGrid.appendChild(buildClipTile(item)));

function revealGrid(gridEl){
  if (!gridEl) return;
  gridEl.classList.remove('in');
  void gridEl.offsetWidth;
  const tiles = gridEl.querySelectorAll('.tile');
  tiles.forEach((t, i) => { t.style.transitionDelay = (i * 0.07) + 's'; });
  requestAnimationFrame(() => requestAnimationFrame(() => gridEl.classList.add('in')));
}

// ---------- Lightbox ----------
const lightbox = document.getElementById('lightbox');
const lightboxMedia = document.getElementById('lightbox-media');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
let lastFocused = null;

function openLightbox(type, item){
  lastFocused = document.activeElement;
  lightboxMedia.innerHTML = type === 'image'
    ? '<img src="' + item.src + '" alt="' + escapeHtml(item.title) + '">'
    : '<video src="' + item.src + '" controls playsinline></video>';
  lightboxCaption.textContent = item.title;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.documentElement.style.overflow = 'hidden';
  lightboxClose.focus();
}

function closeLightbox(){
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.documentElement.style.overflow = '';
  setTimeout(() => {
    const video = lightboxMedia.querySelector('video');
    if (video) video.pause();
    lightboxMedia.innerHTML = '';
  }, 400);
  if (lastFocused) lastFocused.focus();
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
});

// ---------- Tab system ----------
function moveIndicator(navEl){
  const indicator = navEl.querySelector('.tab-indicator');
  const activeTab = navEl.querySelector('.tab[aria-selected="true"]');
  if (!indicator || !activeTab) return;
  indicator.style.width = activeTab.offsetWidth + 'px';
  indicator.style.transform = 'translateX(' + activeTab.offsetLeft + 'px)';
}

const mainNav = document.getElementById('main-nav');
const subNav = document.getElementById('sub-nav');
const panelHome = document.getElementById('panel-home');
const panelWork = document.getElementById('panel-work');
const panelContact = document.getElementById('panel-contact');
const panelMusic = document.getElementById('panel-music'); // null until a music panel exists
const subpanelPhotos = document.getElementById('subpanel-photos');
const subpanelClips = document.getElementById('subpanel-clips');

// Panels are looked up by name so adding/removing a top-level tab
// doesn't require rewriting the switch logic.
const panels = { home: panelHome, work: panelWork, contact: panelContact, music: panelMusic };

let activePanel = 'home';
let activeSubpanel = 'photos';

function setTabState(navEl, dataAttr, value){
  navEl.querySelectorAll('.tab').forEach(tab => {
    const isActive = tab.dataset[dataAttr] === value;
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    tab.tabIndex = isActive ? 0 : -1;
  });
  moveIndicator(navEl);
}

function switchPanel(name){
  if (name === activePanel || !panels[name]) return;
  const current = panels[activePanel];
  const next = panels[name];

  setTabState(mainNav, 'tab', name);
  current.classList.add('fade-out');

  setTimeout(() => {
    current.hidden = true;
    current.style.display = 'none';
    current.classList.remove('fade-out');

    next.hidden = false;
    next.style.display = 'block';
    next.classList.add('fade-in-start');
    void next.offsetWidth;
    next.classList.remove('fade-in-start');

    activePanel = name;
    resetScroll();

    if (name === 'work') {
      // The sub-nav was hidden when it was first measured, so size its
      // indicator now that it's actually visible.
      moveIndicator(subNav);
      const visibleGrid = activeSubpanel === 'photos' ? photosGrid : clipsGrid;
      revealGrid(visibleGrid);
    }

    if (name === 'contact') {
      loadDiscordProfile();
    }
  }, 380);
}

function switchSubpanel(name){
  if (name === activeSubpanel) return;
  const current = activeSubpanel === 'photos' ? subpanelPhotos : subpanelClips;
  const next = name === 'photos' ? subpanelPhotos : subpanelClips;

  setTabState(subNav, 'subtab', name);
  current.classList.add('fade-out');

  setTimeout(() => {
    current.hidden = true;
    current.style.display = 'none';
    current.classList.remove('fade-out');

    next.hidden = false;
    next.style.display = 'block';
    next.classList.add('fade-in-start');
    void next.offsetWidth;
    next.classList.remove('fade-in-start');

    activeSubpanel = name;
    requestAnimationFrame(sizeSpacer);

    const grid = name === 'photos' ? photosGrid : clipsGrid;
    revealGrid(grid);
  }, 320);
}

mainNav.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => switchPanel(tab.dataset.tab));
});
subNav.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => switchSubpanel(tab.dataset.subtab));
});

function arrowNav(navEl, onSelect, attr){
  navEl.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const tabs = Array.from(navEl.querySelectorAll('.tab'));
    const currentIndex = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + dir + tabs.length) % tabs.length;
    tabs[nextIndex].focus();
    onSelect(tabs[nextIndex].dataset[attr]);
    e.preventDefault();
  });
}
arrowNav(mainNav, switchPanel, 'tab');
arrowNav(subNav, switchSubpanel, 'subtab');

// ---------- Headline: split into words for the staggered reveal ----------
function splitWords(root){
  if (!root) return;
  const label = root.textContent.replace(/\s+/g, ' ').trim();
  let index = 0;

  (function walk(node){
    Array.from(node.childNodes).forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const word = document.createElement('span');
          word.className = 'word';
          const inner = document.createElement('span');
          inner.className = 'word-inner';
          inner.style.setProperty('--i', index++);
          inner.textContent = part;
          word.appendChild(inner);
          frag.appendChild(word);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        walk(child);
      }
    });
  })(root);

  root.setAttribute('aria-label', label);
  root.classList.add('split');
}
splitWords(document.getElementById('headline'));

// ---------- Load-in ----------
// Once an element's entrance animation finishes, mark it .done so the CSS
// releases the animation. Without this, the animation's final transform
// would override hover/tilt transforms forever.
document.querySelectorAll('[data-reveal]').forEach(el => {
  el.addEventListener('animationend', (e) => {
    if (e.target === el) el.classList.add('done');
  });
});

requestAnimationFrame(() => {
  document.body.classList.add('ready');
});

function positionIndicators(){
  moveIndicator(mainNav);
  moveIndicator(subNav);
}
window.addEventListener('load', positionIndicators);
window.addEventListener('resize', positionIndicators);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(positionIndicators);
}
requestAnimationFrame(positionIndicators);

// ---------- Smooth scrolling + scroll-linked effects + cursor spotlight ----------
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const smoothContent = document.getElementById('smooth-content');
const scrollSpacer = document.getElementById('scroll-spacer');
const progressBar = document.getElementById('scroll-progress');
const ambientEl = document.getElementById('ambient');
const scrollCue = document.getElementById('scroll-cue');
const cursorGlow = document.getElementById('cursor-glow');

let scrollCurrent = window.scrollY;
let scrollTarget = window.scrollY;
let lastSy = -1;

// cursor spotlight position (lerped each frame)
let glowX = window.innerWidth / 2;
let glowY = window.innerHeight / 2;
let glowTargetX = glowX;
let glowTargetY = glowY;

function sizeSpacer(){
  scrollSpacer.style.height = smoothContent.getBoundingClientRect().height + 'px';
}

function resetScroll(){
  window.scrollTo(0, 0);
  scrollCurrent = 0;
  scrollTarget = 0;
  smoothContent.style.transform = 'translate3d(0,0,0)';
  requestAnimationFrame(sizeSpacer);
}

if (prefersReducedMotion) {
  document.documentElement.classList.add('no-smooth');
} else {
  sizeSpacer();
  window.addEventListener('resize', sizeSpacer);
  window.addEventListener('load', sizeSpacer);
  setTimeout(sizeSpacer, 400);
}

if (!prefersReducedMotion && finePointer && cursorGlow) {
  window.addEventListener('mousemove', (e) => {
    glowTargetX = e.clientX;
    glowTargetY = e.clientY;
    cursorGlow.classList.add('on');
  }, { passive: true });
  document.addEventListener('mouseleave', () => cursorGlow.classList.remove('on'));
}

function frame(){
  scrollTarget = window.scrollY;

  if (prefersReducedMotion) {
    scrollCurrent = scrollTarget;
  } else {
    scrollCurrent += (scrollTarget - scrollCurrent) * 0.09;
    if (Math.abs(scrollTarget - scrollCurrent) < 0.05) scrollCurrent = scrollTarget;
    smoothContent.style.transform = 'translate3d(0,' + (-scrollCurrent) + 'px,0)';
  }

  // scroll progress bar
  if (progressBar) {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, scrollCurrent / max));
    progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }

  // ambient parallax + fading scroll cue
  if (!prefersReducedMotion && Math.abs(scrollCurrent - lastSy) > 0.1) {
    lastSy = scrollCurrent;
    if (ambientEl) ambientEl.style.setProperty('--sy', scrollCurrent.toFixed(1));
    if (scrollCue && scrollCue.classList.contains('done')) {
      scrollCue.style.opacity = Math.max(0, 1 - scrollCurrent / 180).toFixed(3);
    }
  }

  // cursor spotlight
  if (cursorGlow && !prefersReducedMotion && finePointer) {
    glowX += (glowTargetX - glowX) * 0.12;
    glowY += (glowTargetY - glowY) * 0.12;
    cursorGlow.style.transform = 'translate3d(' + glowX.toFixed(1) + 'px,' + glowY.toFixed(1) + 'px,0)';
  }

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- Elapsed time on the home cards ----------
function formatElapsed(startStr){
  const start = new Date(startStr + 'T00:00:00');
  const now = new Date();
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) months -= 1;
  if (months < 0) months = 0;
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  const parts = [];
  if (years > 0) parts.push(years + (years === 1 ? ' year' : ' years'));
  if (remMonths > 0 || years === 0) parts.push(remMonths + (remMonths === 1 ? ' month' : ' months'));
  return parts.join(', ');
}
document.querySelectorAll('[data-since]').forEach(el => {
  el.textContent = formatElapsed(el.getAttribute('data-since')) + ' in';
});

// ---------- Scroll-triggered reveal for the "now" section ----------
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting){
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
document.querySelectorAll('.now [data-inview]').forEach((el, i) => {
  el.style.transitionDelay = (i * 0.12) + 's';
  io.observe(el);
});

// ---------- 3D tilt + cursor-following sheen on the home cards ----------
document.querySelectorAll('.card').forEach(card => {
  const glare = document.createElement('div');
  glare.className = 'glare';
  card.insertBefore(glare, card.firstChild);

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    card.style.setProperty('--mx', (px * 100) + '%');
    card.style.setProperty('--my', (py * 100) + '%');

    if (!prefersReducedMotion && finePointer) {
      card.style.setProperty('--rx', ((0.5 - py) * 10).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((px - 0.5) * 12).toFixed(2) + 'deg');
    }
  });

  card.addEventListener('mouseleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
});

// =========================================================
// Discord profile widget (Contact tab)
// Pulls live presence — avatar, name, online status, custom
// status and current activity — from the public Lanyard API:
// https://api.lanyard.rest/v1/users/:id
//
// Note: this only surfaces what Discord itself broadcasts
// through presence (avatar, username, status, activities).
// Discord doesn't expose "About Me" bio text through any
// public API, so that can't be pulled in automatically.
// =========================================================
const DISCORD_USER_ID = '1158839945071431760';

const STATUS_LABEL = { online: 'Online', idle: 'Idle', dnd: 'Do Not Disturb', offline: 'Offline' };
const STATUS_COLOR = { online: '#3ba55c', idle: '#faa61a', dnd: '#ed4245', offline: '#747f8d' };

function discordAvatarUrl(user, size){
  size = size || 256;
  if (!user) return '';
  if (user.avatar) {
    const ext = user.avatar.indexOf('a_') === 0 ? 'gif' : 'png';
    return 'https://cdn.discordapp.com/avatars/' + user.id + '/' + user.avatar + '.' + ext + '?size=' + size;
  }
  // Fallback to Discord's default avatar set when no custom avatar is set.
  let fallbackIndex = 0;
  try {
    if (user.discriminator && user.discriminator !== '0') {
      fallbackIndex = Number(user.discriminator) % 5;
    } else {
      fallbackIndex = Number(BigInt(user.id) >> 22n) % 6;
    }
  } catch (e) {
    fallbackIndex = 0;
  }
  return 'https://cdn.discordapp.com/embed/avatars/' + fallbackIndex + '.png';
}

function renderDiscordProfile(data){
  const user = data.discord_user || {};
  const avatarEl = document.getElementById('discord-avatar');
  const nameEl = document.getElementById('discord-name');
  const handleEl = document.getElementById('discord-handle');
  const dotEl = document.getElementById('discord-status-dot');
  const statusTextEl = document.getElementById('discord-status-text');
  const customStatusEl = document.getElementById('discord-custom-status');
  const activityEl = document.getElementById('discord-activity');

  if (avatarEl) {
    const url = discordAvatarUrl(user);
    if (url) avatarEl.src = url;
  }
  if (nameEl) nameEl.textContent = user.global_name || user.username || 'sheluvclxzy';
  if (handleEl) handleEl.textContent = '@' + (user.username || 'sheluvclxzy');

  const status = data.discord_status || 'offline';
  if (dotEl) dotEl.style.background = STATUS_COLOR[status] || STATUS_COLOR.offline;
  if (statusTextEl) statusTextEl.textContent = STATUS_LABEL[status] || 'Offline';

  const activities = data.activities || [];
  const customStatus = activities.find(a => a.type === 4);
  if (customStatusEl) {
    if (customStatus && (customStatus.state || customStatus.emoji)) {
      let emojiHtml = '';
      if (customStatus.emoji) {
        emojiHtml = customStatus.emoji.id
          ? '<img class="status-emoji" src="https://cdn.discordapp.com/emojis/' + encodeURIComponent(customStatus.emoji.id) + '.' + (customStatus.emoji.animated ? 'gif' : 'png') + '" alt="">'
          : escapeHtml(customStatus.emoji.name);
      }
      customStatusEl.innerHTML = emojiHtml + ' ' + escapeHtml(customStatus.state || '');
      customStatusEl.style.display = 'flex';
    } else {
      customStatusEl.style.display = 'none';
      customStatusEl.innerHTML = '';
    }
  }

  if (activityEl) {
    if (data.listening_to_spotify && data.spotify) {
      activityEl.innerHTML =
        '<span class="activity-kind">Listening to Spotify</span>' +
        '<span class="activity-detail">' + escapeHtml(data.spotify.song) + ' — ' + escapeHtml(data.spotify.artist) + '</span>';
      activityEl.style.display = 'flex';
    } else {
      const game = activities.find(a => a.type === 0);
      if (game) {
        activityEl.innerHTML =
          '<span class="activity-kind">Playing</span>' +
          '<span class="activity-detail">' + escapeHtml(game.name) + (game.details ? ' — ' + escapeHtml(game.details) : '') + '</span>';
        activityEl.style.display = 'flex';
      } else {
        activityEl.style.display = 'none';
        activityEl.innerHTML = '';
      }
    }
  }
}

function loadDiscordProfile(){
  const card = document.getElementById('discord-card');
  const statusTextEl = document.getElementById('discord-status-text');
  if (!card) return;

  fetch('https://api.lanyard.rest/v1/users/' + DISCORD_USER_ID)
    .then(res => res.json())
    .then(json => {
      if (!json.success) throw new Error('Lanyard: user not found');
      renderDiscordProfile(json.data);
      card.classList.remove('discord-card--error');
    })
    .catch(() => {
      card.classList.add('discord-card--error');
      if (statusTextEl) statusTextEl.textContent = 'Presence unavailable right now.';
    });
}

const copyDiscordIdBtn = document.getElementById('copy-discord-id');
if (copyDiscordIdBtn) {
  copyDiscordIdBtn.addEventListener('click', () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(DISCORD_USER_ID).then(() => {
        const original = copyDiscordIdBtn.textContent;
        copyDiscordIdBtn.textContent = 'Copied!';
        setTimeout(() => { copyDiscordIdBtn.textContent = original; }, 1500);
      });
    }
  });
}

// Load once on page load so it's already populated if Contact is reached
// via a deep link or the browser back button, then refresh periodically.
loadDiscordProfile();
setInterval(loadDiscordProfile, 30000);
