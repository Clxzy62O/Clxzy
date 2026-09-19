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
];

const CLIPS = [
  { src: 'Videos/1.mp4', title: 'Rapid Slashes', hue: 25 },
  { src: 'Videos/2.mp4', title: 'Soft Red Aura', hue: 25 },
];

const EYE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5v14l11-7-11-7Z"/></svg>';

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
    '<img src="' + item.src + '" alt="' + item.title + '" loading="lazy" onerror="this.remove()">' +
    '<div class="scrim"></div>' +
    '<span class="tile-label">' + item.title + '</span>' +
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
    '<span class="tile-label">' + item.title + '</span>' +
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
  tiles.forEach((t, i) => { t.style.transitionDelay = (i * 0.06) + 's'; });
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
    ? '<img src="' + item.src + '" alt="' + item.title + '">'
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
const panelMusic = document.getElementById('panel-music');
const subpanelPhotos = document.getElementById('subpanel-photos');
const subpanelClips = document.getElementById('subpanel-clips');

// Panels are looked up by name so adding/removing a top-level tab (like
// Contact) doesn't require rewriting the switch logic.
const panels = { home: panelHome, work: panelWork, contact: panelContact, music: panelMusic };

let activePanel = 'home';
let activeSubpanel = 'photos';
let photosRevealed = false;
let clipsRevealed = false;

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
      const visibleGrid = activeSubpanel === 'photos' ? photosGrid : clipsGrid;
      revealGrid(visibleGrid);
      if (activeSubpanel === 'photos') photosRevealed = true; else clipsRevealed = true;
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

// ---------- Load-in ----------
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

// ---------- Smooth scrolling ----------
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const smoothContent = document.getElementById('smooth-content');
const scrollSpacer = document.getElementById('scroll-spacer');
let scrollCurrent = window.scrollY;
let scrollTarget = window.scrollY;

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

  function loop(){
    scrollTarget = window.scrollY;
    scrollCurrent += (scrollTarget - scrollCurrent) * 0.09;
    if (Math.abs(scrollTarget - scrollCurrent) < 0.05) scrollCurrent = scrollTarget;
    smoothContent.style.transform = 'translate3d(0,' + (-scrollCurrent) + 'px,0)';
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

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

// ---------- Cursor-reactive glow on the home cards ----------
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mx', x + '%');
    card.style.setProperty('--my', y + '%');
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
          ? '<img class="status-emoji" src="https://cdn.discordapp.com/emojis/' + customStatus.emoji.id + '.' + (customStatus.emoji.animated ? 'gif' : 'png') + '" alt="">'
          : customStatus.emoji.name;
      }
      customStatusEl.innerHTML = emojiHtml + ' ' + (customStatus.state || '');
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
        '<span class="activity-detail">' + data.spotify.song + ' — ' + data.spotify.artist + '</span>';
      activityEl.style.display = 'flex';
    } else {
      const game = activities.find(a => a.type === 0);
      if (game) {
        activityEl.innerHTML =
          '<span class="activity-kind">Playing</span>' +
          '<span class="activity-detail">' + game.name + (game.details ? ' — ' + game.details : '') + '</span>';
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

const YOUTUBE_API_KEY = 'AIzaSyB4KzxeaZgjGYPJj7-RR-hjrLqhAweHqu0';

/*
  MUSIC WIDGET
  - Uses the YouTube Data API only for searching.
  - Uses the YouTube IFrame API for playback.
  - Prevents duplicate API callbacks.
  - Reuses one player instead of recursively calling playTrack().
  - Logs useful errors in DevTools.
  - Handles player readiness, errors, ended/paused states, and cleanup.
  - Filters search results to embeddable videos, and when a track still
    fails to embed, marks it unplayable right in the results list rather
    than sending the visitor off the portfolio to YouTube.

  IMPORTANT:
  1. Replace the API key above with your own restricted key.
  2. Enable YouTube Data API v3 in Google Cloud.
  3. Restrict the key to YouTube Data API v3 and your website origins.
*/

(function musicWidget() {
  'use strict';

  const searchInput = document.getElementById('music-search-input');
  const searchSpinner = document.getElementById('music-search-spinner');
  const resultsEl = document.getElementById('music-results');
  const emptyEl = document.getElementById('music-empty');

  if (!searchInput || !resultsEl) return;

  const dock = document.getElementById('player-dock');
  const viz = document.getElementById('player-viz');
  const vizCtx = viz ? viz.getContext('2d') : null;
  const artEl = document.getElementById('player-art');
  const titleEl = document.getElementById('player-title');
  const artistEl = document.getElementById('player-artist');
  const playBtn = document.getElementById('player-play-btn');
  const iconPlay = playBtn ? playBtn.querySelector('.icon-play') : null;
  const iconPause = playBtn ? playBtn.querySelector('.icon-pause') : null;
  const closeBtn = document.getElementById('player-close-btn');
  const seekEl = document.getElementById('player-seek');
  const seekFillEl = document.getElementById('player-seek-fill');
  const seekHandleEl = document.getElementById('player-seek-handle');
  const timeCurrentEl = document.getElementById('player-time-current');
  const timeTotalEl = document.getElementById('player-time-total');

  if (!dock || !playBtn || !closeBtn || !seekEl) {
    console.error('[Music] Missing required player HTML elements.');
    return;
  }

  let currentResultEl = null;
  let currentTrack = null;
  let ytPlayer = null;
  let ytReady = false;
  let apiPromise = null;
  let progressInterval = null;
  let loadRequestId = 0;
  let playerGeneration = 0;

  // YT.Player replaces #player-yt-target with an <iframe>, and destroy()
  // removes that iframe WITHOUT restoring the original div. Any later
  // `new YT.Player('player-yt-target', ...)` call then targets an id that
  // no longer exists in the DOM and silently fails. We remember where the
  // div originally lived and recreate it on demand.
  const playerYtTargetInitial = document.getElementById('player-yt-target');
  let playerHostParent = playerYtTargetInitial ? playerYtTargetInitial.parentNode : null;
  let playerHostNextSibling = playerYtTargetInitial ? playerYtTargetInitial.nextSibling : null;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function decodeEntities(str) {
    const el = document.createElement('textarea');
    el.innerHTML = str || '';
    return el.value;
  }

  // Portfolio visitors want the actual music video, not a stage/live
  // recording. These two heuristics run on video titles only (YouTube's
  // API doesn't expose a "live performance" flag directly).
  function isLikelyPerformance(title) {
    return /\b(live|performance|concert|tour|session|acoustic|rehearsal|soundcheck|vevo presents|behind the scenes)\b/i.test(title || '');
  }

  function isLikelyOfficialVideo(title) {
    return /official\s*(music\s*)?video/i.test(title || '');
  }

  // Catches uploads that technically match the search but don't sound
  // like the real track — remixes, sped-up/slowed edits, nightcore, 8D
  // audio, covers, karaoke/instrumental versions, mashups, short TikTok
  // clips, etc.
  function isLikelyAlteredAudio(title) {
    return /\b(sped[\s-]?up|slowed|nightcore|8d\s*audio|reverb|remix|mashup|cover|karaoke|instrumental|extended|tiktok|1\s*hour|bass\s*boosted|amv|fan\s*made|type\s*beat)\b/i.test(title || '');
  }

  function showMessage(message) {
    if (!emptyEl) return;
    emptyEl.classList.remove('hidden');
    emptyEl.textContent = message;
  }

  function setSearching(isSearching) {
    if (searchSpinner) {
      searchSpinner.classList.toggle('spinning', isSearching);
    }
  }

  // ---------- Search ----------
  let searchDebounce = null;
  let searchToken = 0;

  // If the person pastes an actual YouTube link (or just an 11-char video
  // ID), skip search entirely and play that exact video — no filtering,
  // no substitution. This is the guaranteed way to get the real official
  // upload someone specifically picked.
  function extractYouTubeId(input) {
    if (!input) return null;
    const trimmed = input.trim();

    if (/^[\w-]{11}$/.test(trimmed)) return trimmed;

    let url;
    try {
      url = new URL(trimmed);
    } catch (error) {
      return null;
    }

    if (/(^|\.)youtu\.be$/.test(url.hostname)) {
      const id = url.pathname.slice(1).split('/')[0];
      return /^[\w-]{11}$/.test(id) ? id : null;
    }

    if (/(^|\.)youtube\.com$/.test(url.hostname)) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[\w-]{11}$/.test(vParam)) return vParam;

      const pathMatch = url.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/);
      if (pathMatch) return pathMatch[1];
    }

    return null;
  }

  async function playFromDirectLink(videoId) {
    setSearching(true);
    resultsEl.innerHTML = '';
    if (emptyEl) emptyEl.classList.add('hidden');

    try {
      const oembedUrl =
        'https://www.youtube.com/oembed?url=' +
        encodeURIComponent('https://www.youtube.com/watch?v=' + videoId) +
        '&format=json';

      const response = await fetch(oembedUrl);
      if (!response.ok) throw new Error('oEmbed lookup failed: ' + response.status);

      const data = await response.json();

      renderResults(
        [{
          id: { videoId },
          snippet: {
            title: data.title || 'Unknown title',
            channelTitle: data.author_name || 'Unknown channel',
            thumbnails: { medium: { url: data.thumbnail_url || '' } }
          }
        }],
        { skipFilters: true }
      );
    } catch (error) {
      console.error('[Music] Could not load video from link:', error);
      resultsEl.innerHTML = '';
      showMessage('Could not load that link — check the URL and try again.');
    } finally {
      setSearching(false);
    }
  }

  searchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);

    const query = searchInput.value.trim();

    if (!query) {
      resultsEl.innerHTML = '';
      showMessage('Try searching for an artist or track above.');
      setSearching(false);
      return;
    }

    if (extractYouTubeId(query)) {
      resultsEl.innerHTML = '';
      showMessage('Press Enter to load that link.');
      setSearching(false);
      return;
    }

    setSearching(true);
    searchDebounce = setTimeout(() => runSearch(query), 400);
  });

  searchInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;

    event.preventDefault();
    clearTimeout(searchDebounce);

    const query = searchInput.value.trim();
    if (!query) return;

    const directId = extractYouTubeId(query);
    if (directId) {
      playFromDirectLink(directId);
      return;
    }

    runSearch(query);
  });

  async function runSearch(query) {
    if (!YOUTUBE_API_KEY) {
      setSearching(false);
      resultsEl.innerHTML = '';
      showMessage('Add your YouTube Data API key in script.js first.');
      console.error('[Music] Missing YouTube API key.');
      return;
    }

    const token = ++searchToken;
    setSearching(true);

    const url =
      'https://www.googleapis.com/youtube/v3/search' +
      '?part=snippet' +
      '&type=video' +
      '&videoCategoryId=10' +
      '&videoEmbeddable=true' +
      '&maxResults=16' +
      '&q=' + encodeURIComponent(query) +
      '&key=' + encodeURIComponent(YOUTUBE_API_KEY);

    try {
      const response = await fetch(url);

      let json;
      try {
        json = await response.json();
      } catch (parseError) {
        throw new Error('YouTube returned an invalid response.');
      }

      if (token !== searchToken) return;

      if (!response.ok || json.error) {
        const reason =
          json?.error?.errors?.[0]?.reason ||
          json?.error?.status ||
          'unknown_error';

        console.error('[Music] YouTube search error:', {
          httpStatus: response.status,
          reason,
          details: json?.error || json
        });

        resultsEl.innerHTML = '';

        if (reason === 'quotaExceeded') {
          showMessage('YouTube search quota has been exceeded. Try again after the quota resets.');
        } else if (reason === 'keyInvalid') {
          showMessage('Your YouTube API key is invalid.');
        } else if (reason === 'accessNotConfigured') {
          showMessage('Enable YouTube Data API v3 in Google Cloud.');
        } else {
          showMessage('Search failed: ' + reason);
        }

        return;
      }

      renderResults(json.items || []);
    } catch (error) {
      if (token !== searchToken) return;

      console.error('[Music] Search request failed:', error);
      resultsEl.innerHTML = '';
      showMessage('Search failed. Check your connection and the browser console.');
    } finally {
      if (token === searchToken) setSearching(false);
    }
  }

  function renderResults(items, options) {
    options = options || {};
    resultsEl.innerHTML = '';

    const usable = options.skipFilters
      ? items.filter(item => item?.id?.videoId && item?.snippet)
      : items
          .filter(item => item?.id?.videoId && item?.snippet && !isLikelyPerformance(item.snippet.title) && !isLikelyAlteredAudio(item.snippet.title))
          .sort((a, b) => Number(isLikelyOfficialVideo(b.snippet.title)) - Number(isLikelyOfficialVideo(a.snippet.title)));

    if (!usable.length) {
      showMessage('No results for that one — try a different spelling or artist.');
      return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');

    usable.forEach((item, index) => {
      const title = decodeEntities(item.snippet.title);
      const channel = decodeEntities(item.snippet.channelTitle);
      const thumb =
        item.snippet.thumbnails?.medium?.url ||
        item.snippet.thumbnails?.default?.url ||
        '';

      const row = document.createElement('div');
      row.className = 'music-result';
      row.style.animationDelay = (index * 0.035) + 's';
      row.setAttribute('role', 'button');
      row.tabIndex = 0;
      row.setAttribute('aria-label', 'Play ' + title + ' by ' + channel);

      row.innerHTML =
        '<div class="music-result-art">' +
          '<img src="" alt="" loading="lazy">' +
          '<div class="music-result-playing-icon">' +
            '<div class="music-result-bars">' +
              '<span></span><span></span><span></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="music-result-info">' +
          '<div class="music-result-name"></div>' +
          '<div class="music-result-artist"></div>' +
        '</div>' +
        '<div class="music-result-play">' +
          '<svg viewBox="0 0 24 24" fill="currentColor">' +
            '<path d="M8 5v14l11-7-11-7Z"/>' +
          '</svg>' +
        '</div>';

      const image = row.querySelector('.music-result-art img');
      if (image) image.src = thumb;

      row.querySelector('.music-result-name').textContent =
        title || 'Unknown title';

      row.querySelector('.music-result-artist').textContent =
        channel || 'Unknown channel';

      const play = () => {
        if (row.classList.contains('is-unplayable')) return;
        playTrack({
          videoId: item.id.videoId,
          title,
          channel,
          thumb,
          rowEl: row
        });
      };

      row.addEventListener('click', play);
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          play();
        }
      });

      resultsEl.appendChild(row);
    });
  }

  // ---------- YouTube IFrame API loading ----------
  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) {
      return Promise.resolve();
    }

    if (apiPromise) return apiPromise;

    apiPromise = new Promise((resolve, reject) => {
      const previousCallback = window.onYouTubeIframeAPIReady;
      let settled = false;

      const finish = () => {
        if (settled) return;
        settled = true;

        if (window.YT && window.YT.Player) {
          resolve();
        } else {
          reject(new Error('YouTube API loaded without YT.Player.'));
        }
      };

      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousCallback === 'function') {
          try {
            previousCallback();
          } catch (error) {
            console.warn('[Music] Previous YouTube callback failed:', error);
          }
        }

        finish();
      };

      const existingScript = document.getElementById('youtube-iframe-api');

      if (!existingScript) {
        const script = document.createElement('script');
        script.id = 'youtube-iframe-api';
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;

        script.onerror = () => {
          apiPromise = null;
          reject(new Error('Could not load the YouTube IFrame API.'));
        };

        document.head.appendChild(script);
      }

      // If the API is already available by the time this runs.
      if (window.YT && window.YT.Player) finish();

      // Prevent an infinite wait if the API never calls its callback.
      setTimeout(() => {
        if (!settled) {
          apiPromise = null;
          reject(new Error('YouTube IFrame API timed out.'));
        }
      }, 15000);
    });

    return apiPromise;
  }

  // Recreate #player-yt-target if a previous destroy() removed it, using
  // the parent/sibling position captured on load.
  function ensurePlayerContainer() {
    let container = document.getElementById('player-yt-target');

    if (container) {
      if (!playerHostParent) {
        playerHostParent = container.parentNode;
        playerHostNextSibling = container.nextSibling;
      }
      return true;
    }

    if (!playerHostParent) {
      console.error('[Music] Missing #player-yt-target element.');
      showMessage('The music player HTML is missing #player-yt-target.');
      return false;
    }

    container = document.createElement('div');
    container.id = 'player-yt-target';

    if (playerHostNextSibling && playerHostNextSibling.parentNode === playerHostParent) {
      playerHostParent.insertBefore(container, playerHostNextSibling);
    } else {
      playerHostParent.appendChild(container);
    }

    return true;
  }

  function createPlayer(videoId) {
    if (!ensurePlayerContainer()) return;

    ytReady = false;
    const generation = ++playerGeneration;

    ytPlayer = new YT.Player('player-yt-target', {
      videoId,
      playerVars: {
        autoplay: 0,
        controls: 0,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
        disablekb: 1,
        fs: 0,
        // file:// pages have origin "null", which YouTube's postMessage
        // security rejects and silently breaks the player. Only send a
        // real http(s) origin; if testing locally, serve over
        // http://localhost instead of opening the HTML file directly.
        origin: /^https?:$/.test(window.location.protocol) ? window.location.origin : undefined
      },
      events: {
        onReady: (event) => {
          if (generation !== playerGeneration) return;

          ytReady = true;
          console.log('[Music] YouTube player ready.');

          // The user already clicked a track, so start playback now.
          try {
            event.target.playVideo();
          } catch (error) {
            console.error('[Music] Could not start playback:', error);
          }
        },

        onStateChange: onPlayerStateChange,

        onError: (event) => {
          const failedTrack = currentTrack;

          console.error('[Music] YouTube playback error:', {
            code: event.data,
            videoId: failedTrack?.videoId || videoId
          });

          setPlayingUI(false);
          stopProgressPolling();

          const isEmbedBlocked = event.data === 101 || event.data === 150;

          if (isEmbedBlocked && failedTrack) {
            // Don't give up on the first blocked upload — look for a
            // different upload of the same song (cover, lyric video,
            // audio rip, etc. are usually embeddable even when the
            // official music video isn't) and try that instead.
            attemptAlternateVersion(failedTrack);
            return;
          }

          const messages = {
            2: 'YouTube rejected the video ID.',
            5: 'The video cannot be played in the HTML5 player.',
            100: 'This video is unavailable or private.',
            153: 'YouTube could not verify the embedded player request.'
          };

          showMessage(
            messages[event.data] ||
            'YouTube playback failed. Check the browser console.'
          );
        }
      }
    });
  }

  function onPlayerStateChange(event) {
    if (!window.YT || !YT.PlayerState) return;

    switch (event.data) {
      case YT.PlayerState.UNSTARTED:
        break;

      case YT.PlayerState.BUFFERING:
        console.log('[Music] Buffering...');
        break;

      case YT.PlayerState.PLAYING:
        setPlayingUI(true);
        startProgressPolling();
        break;

      case YT.PlayerState.PAUSED:
        setPlayingUI(false);
        stopProgressPolling();
        break;

      case YT.PlayerState.ENDED:
        setPlayingUI(false);
        stopProgressPolling();
        clearCurrentResult();
        break;

      case YT.PlayerState.CUED:
        break;
    }
  }

  // ---------- Playback ----------
  async function playTrack(track) {
    if (!track?.videoId) return;

    const requestId = ++loadRequestId;

    if (currentResultEl && currentResultEl !== track.rowEl) {
      currentResultEl.classList.remove('is-playing');
    }

    currentResultEl = track.rowEl;
    currentResultEl.classList.add('is-playing');
    currentTrack = track;

    if (titleEl) titleEl.textContent = track.title || 'Unknown title';
    if (artistEl) artistEl.textContent = track.channel || 'Unknown channel';
    if (artEl) artEl.src = track.thumb || '';

    dock.hidden = false;
    requestAnimationFrame(() => dock.classList.add('visible'));

    try {
      await loadYouTubeApi();

      if (requestId !== loadRequestId) return;

      if (!ytPlayer) {
        createPlayer(track.videoId);
        return;
      }

      if (!ytReady || typeof ytPlayer.loadVideoById !== 'function') {
        console.warn('[Music] Player is not ready yet. Rebuilding it safely.');

        destroyPlayer();
        createPlayer(track.videoId);
        return;
      }

      // Reuse the same player for subsequent songs.
      ytPlayer.loadVideoById({
        videoId: track.videoId,
        startSeconds: 0
      });

      // Some browsers/embeds need an explicit play call after loading.
      setTimeout(() => {
        if (requestId !== loadRequestId) return;
        if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
          try {
            ytPlayer.playVideo();
          } catch (error) {
            console.warn('[Music] Explicit play call failed:', error);
          }
        }
      }, 150);
    } catch (error) {
      console.error('[Music] Could not load YouTube player:', error);
      setPlayingUI(false);
      showMessage('The music player could not load. Check the browser console.');
    }
  }

  function destroyPlayer() {
    stopProgressPolling();

    if (ytPlayer && typeof ytPlayer.destroy === 'function') {
      try {
        ytPlayer.destroy();
      } catch (error) {
        console.warn('[Music] Player cleanup failed:', error);
      }
    }

    ytPlayer = null;
    ytReady = false;
    playerGeneration++;
  }

  function clearCurrentResult() {
    if (currentResultEl) {
      currentResultEl.classList.remove('is-playing');
      currentResultEl = null;
    }
  }

  function markRowUnplayable(track) {
    const row = track?.rowEl;
    if (!row) return;

    row.classList.remove('is-playing');
    row.classList.add('is-unplayable');
    row.setAttribute('aria-disabled', 'true');

    const nameEl = row.querySelector('.music-result-name');
    if (nameEl && !nameEl.dataset.originalText) {
      nameEl.dataset.originalText = nameEl.textContent;
      nameEl.textContent = nameEl.textContent + ' (unavailable)';
    }

    dock.classList.remove('visible');
    setTimeout(() => { dock.hidden = true; }, 300);
    clearCurrentResult();
  }

  // When a video turns out to be embed-blocked, search for a different
  // upload of the same track (excluding videoIds already tried) and play
  // that instead. Only marks the result unplayable once every embeddable
  // candidate YouTube returns has been exhausted.
  async function attemptAlternateVersion(failedTrack) {
    if (!failedTrack.triedIds) failedTrack.triedIds = [failedTrack.videoId];

    showMessage('That upload is blocked — looking for another version of "' + (failedTrack.title || 'this track') + '"...');

    try {
      const query = [failedTrack.title, failedTrack.channel].filter(Boolean).join(' ');

      const url =
        'https://www.googleapis.com/youtube/v3/search' +
        '?part=snippet' +
        '&type=video' +
        '&videoCategoryId=10' +
        '&videoEmbeddable=true' +
        '&maxResults=10' +
        '&q=' + encodeURIComponent(query) +
        '&key=' + encodeURIComponent(YOUTUBE_API_KEY);

      const response = await fetch(url);
      const json = await response.json();

      if (!response.ok || json.error) {
        console.error('[Music] Alternate-version search failed:', json?.error || json);
        markRowUnplayable(failedTrack);
        showMessage('Couldn\'t find another playable version — try a different track.');
        return;
      }

      const candidates = (json.items || []).filter(
        item =>
          item?.id?.videoId &&
          !failedTrack.triedIds.includes(item.id.videoId) &&
          !isLikelyPerformance(item.snippet?.title) &&
          !isLikelyAlteredAudio(item.snippet?.title)
      );

      candidates.sort(
        (a, b) => Number(isLikelyOfficialVideo(b.snippet?.title)) - Number(isLikelyOfficialVideo(a.snippet?.title))
      );

      const candidate = candidates[0];

      if (!candidate) {
        markRowUnplayable(failedTrack);
        showMessage('No embeddable version of that track was found — try another one from the list.');
        return;
      }

      failedTrack.triedIds.push(candidate.id.videoId);
      failedTrack.videoId = candidate.id.videoId;

      if (emptyEl) emptyEl.classList.add('hidden');
      playTrack(failedTrack);
    } catch (error) {
      console.error('[Music] Alternate-version search request failed:', error);
      markRowUnplayable(failedTrack);
      showMessage('Couldn\'t find another playable version — try a different track.');
    }
  }

  function setPlayingUI(isPlaying) {
    dock.classList.toggle('playing', isPlaying);

    if (iconPlay) iconPlay.hidden = isPlaying;
    if (iconPause) iconPause.hidden = !isPlaying;

    playBtn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');

    if (isPlaying) startAmbientViz();
    else stopAmbientViz();
  }

  playBtn.addEventListener('click', () => {
    if (!ytPlayer || !ytReady || !window.YT) return;

    try {
      const state = ytPlayer.getPlayerState();

      if (state === YT.PlayerState.PLAYING) {
        ytPlayer.pauseVideo();
      } else {
        ytPlayer.playVideo();
      }
    } catch (error) {
      console.error('[Music] Play/pause failed:', error);
    }
  });

  closeBtn.addEventListener('click', () => {
    loadRequestId++;

    if (ytPlayer && typeof ytPlayer.stopVideo === 'function') {
      try {
        ytPlayer.stopVideo();
      } catch (error) {
        console.warn('[Music] Stop failed:', error);
      }
    }

    setPlayingUI(false);
    stopProgressPolling();
    clearCurrentResult();
    currentTrack = null;

    dock.classList.remove('visible');

    setTimeout(() => {
      dock.hidden = true;
    }, 300);
  });

  // ---------- Progress / seeking ----------
  function startProgressPolling() {
    stopProgressPolling();

    progressInterval = setInterval(() => {
      if (!ytPlayer || !ytReady) return;
      if (typeof ytPlayer.getCurrentTime !== 'function') return;

      try {
        const current = ytPlayer.getCurrentTime() || 0;
        const duration = ytPlayer.getDuration() || 0;
        const percent = duration
          ? Math.min(100, Math.max(0, (current / duration) * 100))
          : 0;

        if (seekFillEl) seekFillEl.style.width = percent + '%';
        if (seekHandleEl) seekHandleEl.style.left = percent + '%';

        seekEl.setAttribute('aria-valuenow', String(Math.round(percent)));

        if (timeCurrentEl) timeCurrentEl.textContent = formatTime(current);
        if (timeTotalEl) timeTotalEl.textContent = formatTime(duration);
      } catch (error) {
        console.warn('[Music] Progress polling failed:', error);
      }
    }, 250);
  }

  function stopProgressPolling() {
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
  }

  function seekFromEvent(event) {
    if (!ytPlayer || !ytReady) return;
    if (typeof ytPlayer.getDuration !== 'function') return;

    try {
      const duration = ytPlayer.getDuration();
      if (!duration) return;

      const rect = seekEl.getBoundingClientRect();
      const clientX = event.touches
        ? event.touches[0].clientX
        : event.clientX;

      const ratio = Math.min(
        1,
        Math.max(0, (clientX - rect.left) / rect.width)
      );

      ytPlayer.seekTo(ratio * duration, true);
    } catch (error) {
      console.error('[Music] Seeking failed:', error);
    }
  }

  seekEl.addEventListener('click', seekFromEvent);

  seekEl.addEventListener('keydown', (event) => {
    if (!ytPlayer || !ytReady) return;

    try {
      const duration = ytPlayer.getDuration() || 0;
      const current = ytPlayer.getCurrentTime() || 0;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        ytPlayer.seekTo(Math.min(duration, current + 5), true);
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        ytPlayer.seekTo(Math.max(0, current - 5), true);
      }
    } catch (error) {
      console.error('[Music] Keyboard seeking failed:', error);
    }
  });

  // ---------- Ambient visualizer ----------
  let ambientRaf = null;
  let ambientPhase = 0;

  function resizeViz() {
    if (!viz || !vizCtx) return;

    const rect = viz.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;

    viz.width = Math.max(1, Math.floor(rect.width * ratio));
    viz.height = Math.max(1, Math.floor(rect.height * ratio));
  }

  function startAmbientViz() {
    if (!viz || !vizCtx || ambientRaf) return;

    const barCount = 40;

    function tick() {
      ambientRaf = requestAnimationFrame(tick);

      if (!viz.width || !viz.height) resizeViz();

      vizCtx.clearRect(0, 0, viz.width, viz.height);
      ambientPhase += 0.07;

      const barWidth = viz.width / barCount;

      for (let i = 0; i < barCount; i++) {
        const value =
          ((Math.sin(ambientPhase + i * 0.45) + 1) / 2) * 0.55 +
          Math.random() * 0.12;

        const height = value * viz.height;

        vizCtx.fillStyle =
          i % 2 === 0
            ? 'rgba(143,211,255,' + (0.15 + value * 0.35) + ')'
            : 'rgba(255,176,103,' + (0.15 + value * 0.35) + ')';

        vizCtx.fillRect(
          i * barWidth,
          viz.height - height,
          Math.max(0, barWidth - 1),
          height
        );
      }
    }

    resizeViz();
    tick();
  }

  function stopAmbientViz() {
    if (ambientRaf) {
      cancelAnimationFrame(ambientRaf);
      ambientRaf = null;
    }

    if (viz && vizCtx && viz.width) {
      vizCtx.clearRect(0, 0, viz.width, viz.height);
    }
  }

  window.addEventListener('resize', resizeViz);
  resizeViz();

  window.addEventListener('beforeunload', () => {
    stopProgressPolling();
    stopAmbientViz();
    destroyPlayer();
  });

  console.log('[Music] Music widget initialized.');
})();