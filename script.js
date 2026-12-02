"use strict";

/* =========================================================
   CLXZY PORTFOLIO — SETTINGS
   This is the only part you normally need to edit.
   (Your skills and their start dates live in index.html,
   in the rows marked data-since="YYYY-MM".)
   ========================================================= */

const SETTINGS = {
  // Also used in the Discord links in index.html.
  discordId: "1158839945071431760",

  // false = hide the pictures and show only your experience.
  showWork: true
};

// UI pictures, in the order they appear (left to right, top to bottom).
// Paths are relative to index.html and must match the file name exactly,
// including capital letters. w and h are the picture's size in pixels.
const UI_WORK = [
  { src: "Photos/1.png",  title: "Main HUD",               w: 676, h: 391 },
  { src: "Photos/8.png",  title: "Main menu buttons",      w: 705, h: 592 },
  { src: "Photos/3.png",  title: "Inventory",              w: 685, h: 408 },
  { src: "Photos/5.png",  title: "Violet codes menu",      w: 778, h: 469 },
  { src: "Photos/10.png", title: "Corruption shop",        w: 638, h: 565 },
  { src: "Photos/11.png", title: "Azure health bar",       w: 802, h: 369 },
  { src: "Photos/6.png",  title: "Classic codes menu",     w: 765, h: 490 },
  { src: "Photos/4.png",  title: "Crimson frame",          w: 443, h: 426 },
  { src: "Photos/9.png",  title: "Crimson health bar",     w: 783, h: 321 },
  { src: "Photos/12.png", title: "Match scoreboard",       w: 615, h: 237 },
  { src: "Photos/7.png",  title: "Play button and hotbar", w: 682, h: 107 }
];

// Model pictures.
const MODELS = [
  { src: "Photos/AxeVariants.png",  title: "Axe variants",  w: 533, h: 569 },
  { src: "Photos/Dagger.png",       title: "Dagger",        w: 749, h: 172 },
  { src: "Photos/UnnamedSword.png", title: "Unnamed sword", w: 280, h: 600 }
];

/* =========================================================
   Everything below runs the page.
   ========================================================= */

{
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"];
  const SHORT_MONTHS = MONTHS.map(month => month.slice(0, 3));

  /* ---------- Dates ---------- */

  // "2024-08" -> local date for 1 August 2024
  function parseMonth(value) {
    const match = /^(\d{4})-(\d{1,2})$/.exec(String(value || "").trim());
    if (!match) return null;
    const month = Number(match[2]);
    if (month < 1 || month > 12) return null;
    return new Date(Number(match[1]), month - 1, 1);
  }

  function wholeMonths(from, to) {
    let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
    if (to.getDate() < from.getDate()) months -= 1;
    return Math.max(0, months);
  }

  function plural(count, word) {
    return `${count} ${word}${count === 1 ? "" : "s"}`;
  }

  function describeDuration(months) {
    if (months < 1) return "Under a month";
    const years = Math.floor(months / 12);
    const rest = months % 12;
    if (!years) return plural(rest, "month");
    if (!rest) return plural(years, "year");
    return `${plural(years, "year")}, ${plural(rest, "month")}`;
  }

  /* ---------- Experience timeline ---------- */

  const timeline = $("#timeline");
  const axisTrack = $("#axis-track");
  let axisStart = null;
  let axisEnd = null;
  let yearTicks = [];

  function percentOf(date) {
    const span = axisEnd - axisStart;
    if (span <= 0) return 0;
    return Math.min(100, Math.max(0, ((date - axisStart) / span) * 100));
  }

  function buildTimeline() {
    if (!timeline) return;

    const now = new Date();
    const skills = $$(".skill")
      .map(row => ({ row, start: parseMonth(row.dataset.since) }))
      .filter(skill => skill.start && skill.start <= now);

    if (!skills.length) return;

    axisStart = new Date(Math.min(...skills.map(skill => skill.start)));
    axisEnd = now;

    yearTicks = [];
    for (let year = axisStart.getFullYear() + 1; year <= now.getFullYear(); year += 1) {
      const date = new Date(year, 0, 1);
      if (date > axisStart && date < now) yearTicks.push({ year, pct: percentOf(date) });
    }

    skills.forEach((skill, index) => {
      const { row, start } = skill;
      const duration = row.querySelector(".duration");
      const since = row.querySelector(".since");
      const track = row.querySelector(".track");
      const bar = row.querySelector(".bar");

      if (duration) duration.textContent = describeDuration(wholeMonths(start, now));
      if (since) since.textContent = `Since ${MONTHS[start.getMonth()]} ${start.getFullYear()}`;

      if (bar) {
        bar.style.setProperty("--from", `${percentOf(start)}%`);
        bar.style.setProperty("--i", String(index));
      }

      if (track) {
        track.querySelectorAll(".tick").forEach(tick => tick.remove());
        yearTicks.forEach(tick => {
          const line = document.createElement("i");
          line.className = "tick";
          line.style.left = `${tick.pct}%`;
          track.prepend(line);
        });
      }
    });

    drawAxisLabels();
    timeline.classList.add("built");
  }

  // Year labels above the bars. A label is skipped when it would crowd its neighbour.
  function drawAxisLabels() {
    if (!axisTrack || !axisStart) return;

    const width = axisTrack.clientWidth;
    const endRoom = 64;   // space kept free for "Today"
    const gap = 48;       // smallest distance between two labels
    const labels = [];
    let lastPx = -Infinity;

    const firstTickPx = yearTicks.length ? (yearTicks[0].pct / 100) * width : width;
    if (firstTickPx > 110) {
      labels.push({
        text: `${SHORT_MONTHS[axisStart.getMonth()]} ${axisStart.getFullYear()}`,
        pct: 0,
        kind: "start"
      });
      lastPx = 56;
    }

    yearTicks.forEach(tick => {
      const px = (tick.pct / 100) * width;
      if (px > 24 && width - px > endRoom && px - lastPx >= gap) {
        labels.push({ text: String(tick.year), pct: tick.pct });
        lastPx = px;
      }
    });

    labels.push({ text: "Today", pct: 100, kind: "end" });

    axisTrack.replaceChildren(...labels.map(label => {
      const span = document.createElement("span");
      span.className = `axis-label${label.kind ? ` ${label.kind}` : ""}`;
      span.style.left = `${label.pct}%`;
      span.textContent = label.text;
      return span;
    }));
  }

  function animateTimeline() {
    if (!timeline?.classList.contains("built")) return;
    if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

    timeline.classList.add("ready");

    const timelineObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        timeline.classList.add("in");
        timelineObserver.disconnect();
      }
    }, { threshold: 0.35 });

    timelineObserver.observe(timeline);
  }

  /* ---------- Work pictures ---------- */

  const groups = {
    ui: UI_WORK.map(item => ({ ...item })),
    models: MODELS.map(item => ({ ...item }))
  };

  const uiGrid = $("#ui-grid");
  const modelGrid = $("#model-grid");

  function visibleItems(group) {
    return (groups[group] || []).filter(item => !item.missing);
  }

  function buildTile(item, group) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.setAttribute("aria-label", `View ${item.title} full size`);

    const frame = document.createElement("span");
    frame.className = "tile-frame";

    const image = document.createElement("img");
    image.src = item.src;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    if (item.w && item.h) {
      image.width = item.w;
      image.height = item.h;
    }

    // A picture that can't be found is taken out quietly, so visitors never see a broken tile.
    image.addEventListener("error", () => {
      item.missing = true;
      tile.remove();
      console.warn(`Portfolio picture not found, check the path and capital letters: ${item.src}`);
      if (group === "ui") sizeTiles(true);
      hideEmptyGroups();
    }, { once: true });

    frame.append(image);

    const caption = document.createElement("span");
    caption.className = "tile-cap";
    caption.textContent = item.title;

    tile.append(frame, caption);
    tile.addEventListener("click", () => openViewer(group, item, tile));
    return tile;
  }

  // Masonry: the grid has 2px rows; each tile spans as many rows as its height needs.
  // Tiles stay in list order, so reading, Tab and the viewer all go the same way.
  let lastGridWidth = 0;

  function sizeTiles(force = false) {
    if (!uiGrid || uiGrid.hidden) return;

    const width = uiGrid.clientWidth;
    if (!width || (!force && width === lastGridWidth)) return;
    lastGridWidth = width;

    const columns = width >= 900 ? 3 : width >= 540 ? 2 : 1;
    uiGrid.style.setProperty("--cols", String(columns));

    const tiles = [...uiGrid.children];
    tiles.forEach(tile => { tile.style.gridRowEnd = ""; });
    const heights = tiles.map(tile => tile.getBoundingClientRect().height);
    const gap = 26;
    tiles.forEach((tile, index) => {
      tile.style.gridRowEnd = `span ${Math.ceil((heights[index] + gap) / 2)}`;
    });
  }

  function hideEmptyGroups() {
    if (!visibleItems("models").length) {
      $("#models-title")?.closest(".head")?.remove();
      modelGrid?.remove();
    }
    if (!visibleItems("ui").length && !visibleItems("models").length) {
      hideWork();
    }
  }

  function hideWork() {
    const section = $("#work");
    if (section) section.hidden = true;
    $$("[data-work-link]").forEach(link => { link.hidden = true; });
  }

  function buildWork() {
    if (!SETTINGS.showWork || (!groups.ui.length && !groups.models.length)) {
      hideWork();
      return;
    }

    if (uiGrid) uiGrid.replaceChildren(...groups.ui.map(item => buildTile(item, "ui")));
    if (modelGrid) modelGrid.replaceChildren(...groups.models.map(item => buildTile(item, "models")));

    if (!groups.ui.length) {
      $("#work-title")?.closest(".head")?.remove();
      uiGrid?.remove();
    }
    hideEmptyGroups();

    const section = $("#work");
    if (section) section.hidden = false;
    $$("[data-work-link]").forEach(link => { link.hidden = false; });

    sizeTiles(true);

    if (uiGrid && "ResizeObserver" in window) {
      const gridObserver = new ResizeObserver(() => sizeTiles());
      gridObserver.observe(uiGrid);
    } else {
      window.addEventListener("resize", () => sizeTiles());
    }

    // Captions change height slightly once the web font arrives.
    document.fonts?.ready.then(() => sizeTiles(true));
  }

  /* ---------- Picture viewer ---------- */

  const viewer = $("#viewer");
  const viewerImage = $("#viewer-img");
  const viewerTitle = $("#viewer-title");
  const viewerCount = $("#viewer-count");
  const viewerPrev = $("#viewer-prev");
  const viewerNext = $("#viewer-next");
  let viewerGroup = "ui";
  let viewerIndex = 0;
  let viewerOpener = null;

  function showPicture(index) {
    const items = visibleItems(viewerGroup);
    if (!items.length) {
      closeViewer();
      return;
    }

    viewerIndex = (index + items.length) % items.length;
    const item = items[viewerIndex];

    viewerImage.src = item.src;
    viewerImage.alt = item.title;
    viewerTitle.textContent = item.title;
    viewerCount.textContent = `${viewerIndex + 1} of ${items.length}`;

    const single = items.length < 2;
    viewerPrev.hidden = single;
    viewerNext.hidden = single;
  }

  function openViewer(group, item, opener) {
    if (!viewer || typeof viewer.showModal !== "function") {
      window.open(item.src, "_blank", "noopener");
      return;
    }

    viewerGroup = group;
    viewerOpener = opener || null;
    showPicture(Math.max(0, visibleItems(group).indexOf(item)));
    viewer.showModal();
    $("#viewer-close")?.focus();
  }

  function closeViewer() {
    if (viewer?.open) viewer.close();
  }

  if (viewer) {
    $("#viewer-close")?.addEventListener("click", closeViewer);
    viewerPrev?.addEventListener("click", () => showPicture(viewerIndex - 1));
    viewerNext?.addEventListener("click", () => showPicture(viewerIndex + 1));

    // Click outside the picture box closes it.
    viewer.addEventListener("click", event => {
      if (event.target === viewer) closeViewer();
    });

    viewer.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") { event.preventDefault(); showPicture(viewerIndex - 1); }
      if (event.key === "ArrowRight") { event.preventDefault(); showPicture(viewerIndex + 1); }
    });

    viewer.addEventListener("close", () => {
      viewerImage.removeAttribute("src");
      if (viewerOpener?.isConnected) viewerOpener.focus();
    });
  }

  /* ---------- Top bar ---------- */

  function setupTopBar() {
    const top = $("#top");
    const hero = $("#hero");
    const links = $$(".nav a");

    // The bar is see-through over the top of the hero and turns solid once you scroll.
    if (top) {
      let queued = false;
      const update = () => {
        queued = false;
        top.classList.toggle("solid", window.scrollY > 24);
      };
      window.addEventListener("scroll", () => {
        if (!queued) {
          queued = true;
          requestAnimationFrame(update);
        }
      }, { passive: true });
      update();
    }

    if (!("IntersectionObserver" in window)) return;

    const sections = links
      .map(link => document.getElementById(link.getAttribute("href").slice(1)))
      .filter(Boolean);

    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => {
          link.setAttribute("aria-current", String(link.getAttribute("href") === `#${entry.target.id}`));
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    sections.forEach(section => sectionObserver.observe(section));

    // Clear the highlight when back at the top.
    if (hero) {
      const heroObserver = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio > 0.5) links.forEach(link => link.setAttribute("aria-current", "false"));
      }, { threshold: [0.5] });
      heroObserver.observe(hero);
    }
  }

  /* ---------- Discord live status (Lanyard) ---------- */

  const STATUS_TEXT = {
    online: "Online",
    idle: "Idle",
    dnd: "Do not disturb",
    offline: "Offline"
  };

  let discordLoadedOnce = false;

  async function updateDiscord() {
    const avatar = $("#dc-avatar");
    const dot = $("#dc-dot");
    const name = $("#dc-name");
    const handle = $("#dc-handle");
    const status = $("#dc-status");
    const activity = $("#dc-activity");
    if (!status || !activity) return;

    if (!discordLoadedOnce) {
      status.textContent = "Checking…";
      activity.textContent = "Checking…";
    }

    const controller = "AbortController" in window ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 8000) : 0;

    try {
      const response = await fetch(`https://api.lanyard.rest/v1/users/${SETTINGS.discordId}`, {
        cache: "no-store",
        signal: controller?.signal
      });
      if (!response.ok) throw new Error(`Lanyard answered ${response.status}`);

      const result = await response.json();
      const data = result?.data;
      const user = data?.discord_user;
      if (!result?.success || !user) throw new Error("No Discord data");

      if (name) name.textContent = user.global_name || user.username || "Clxzy";
      if (handle) handle.textContent = user.username ? `@${user.username}` : "On Discord";

      if (avatar && user.avatar) {
        const extension = user.avatar.startsWith("a_") ? "gif" : "png";
        const url = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${extension}?size=160`;
        if (avatar.dataset.remote !== url) {
          avatar.onerror = () => {
            avatar.onerror = null;
            avatar.src = "Photos/clxzygfx.png";
            avatar.style.objectPosition = "";
          };
          avatar.dataset.remote = url;
          avatar.src = url;
          avatar.style.objectPosition = "50% 50%";
        }
      }

      const state = STATUS_TEXT[data.discord_status] ? data.discord_status : "offline";
      if (dot) dot.dataset.status = state;
      status.textContent = STATUS_TEXT[state];

      // Show a game or app first (for example Roblox Studio), then Spotify, then anything else.
      const activities = (data.activities || []).filter(item => item.type !== 4 && item.name);
      const playing = activities.find(item => item.type === 0);
      const other = activities.find(item => item.type !== 2);

      if (playing || (!data.listening_to_spotify && other)) {
        const current = playing || other;
        const detail = current.details || current.state;
        activity.textContent = detail ? `${current.name}: ${detail}` : current.name;
      } else if (data.listening_to_spotify && data.spotify) {
        activity.textContent = `Listening to ${data.spotify.song}${data.spotify.artist ? ` by ${data.spotify.artist}` : ""}`;
      } else {
        activity.textContent = state === "offline" ? "Away right now" : "Nothing shared right now";
      }

      discordLoadedOnce = true;
    } catch (error) {
      if (!discordLoadedOnce) {
        if (dot) dot.dataset.status = "offline";
        status.textContent = "Live status didn't load";
        activity.textContent = "You can still message me on Discord.";
      }
    } finally {
      window.clearTimeout(timer);
    }
  }

  /* ---------- Start ---------- */

  function start() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());

    buildTimeline();
    animateTimeline();
    buildWork();
    setupTopBar();
    updateDiscord();

    // Refresh the Discord card every minute while the page is open.
    window.setInterval(() => {
      if (document.visibilityState === "visible") updateDiscord();
    }, 60000);

    if ("ResizeObserver" in window && axisTrack) {
      const axisObserver = new ResizeObserver(() => drawAxisLabels());
      axisObserver.observe(axisTrack);
    } else {
      window.addEventListener("resize", drawAxisLabels);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
