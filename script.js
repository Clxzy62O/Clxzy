
"use strict";

// =========================================================
// CLXZY PORTFOLIO
// Edit your work items in the WORK_ITEMS array.
// Paths are relative to this HTML file.
// =========================================================

const DISCORD_USER_ID = "1158839945071431760";
const LANYARD_API = `https://api.lanyard.rest/v1/users/1158839945071431760`;

const WORK_ITEMS = [
  // UI DESIGN
  { src: "Photos/1.png", title: "Main HUD", category: "ui", type: "image", hue: 205, ratio: "4 / 5" },
  { src: "Photos/3.png", title: "Inventory UI", category: "ui", type: "image", hue: 205, ratio: "4 / 5" },
  { src: "Photos/4.png", title: "UI Concept 04", category: "ui", type: "image", hue: 265, ratio: "4 / 5" },
  { src: "Photos/5.png", title: "UI Concept 05", category: "ui", type: "image", hue: 265, ratio: "4 / 5" },
  { src: "Photos/6.png", title: "UI Concept 06", category: "ui", type: "image", hue: 225, ratio: "4 / 5" },
  { src: "Photos/7.png", title: "UI Concept 07", category: "ui", type: "image", hue: 225, ratio: "4 / 5" },
  { src: "Photos/8.png", title: "UI Concept 08", category: "ui", type: "image", hue: 205, ratio: "4 / 5" },
  { src: "Photos/9.png", title: "UI Concept 09", category: "ui", type: "image", hue: 265, ratio: "4 / 5" },
  { src: "Photos/10.png", title: "UI Concept 10", category: "ui", type: "image", hue: 245, ratio: "4 / 5" },
  { src: "Photos/11.png", title: "UI Concept 11", category: "ui", type: "image", hue: 225, ratio: "4 / 5" },
  { src: "Photos/12.png", title: "UI Concept 12", category: "ui", type: "image", hue: 245, ratio: "4 / 5" },

  // VFX
  { src: "Videos/1.mp4", title: "Rapid Slashes", category: "vfx", type: "video", hue: 350, ratio: "16 / 9" },
  { src: "Videos/2.mp4", title: "Soft Red Aura", category: "vfx", type: "video", hue: 350, ratio: "16 / 9" },

  // MODELING
  { src: "Photos/Dagger.png", title: "Dagger", category: "modeling", type: "image", hue: 32, ratio: "4 / 3" },
  { src: "Photos/UnnamedSword.png", title: "Unnamed Sword", category: "modeling", type: "image", hue: 32, ratio: "4 / 3" },
  { src: "Photos/AxeVariants.png", title: "Axe Variants", category: "modeling", type: "image", hue: 32, ratio: "4 / 3" },

  // ANIMATION
  { src: "Videos/ApeIdle.mp4", title: "Frozen Ape — Idle", category: "animation", type: "video", hue: 155, ratio: "4 / 3" },
  { src: "Videos/ApeRun.mp4", title: "Frozen Ape — Run", category: "animation", type: "video", hue: 155, ratio: "4 / 3" },
  { src: "Videos/DragonIdle.mp4", title: "Dragon — Idle", category: "animation", type: "video", hue: 155, ratio: "4 / 3" },
  { src: "Videos/DragonFly.mp4", title: "Dragon — Flight", category: "animation", type: "video", hue: 155, ratio: "4 / 3" }
];

// GFX
{
    src: "Photos/clxzygfx",
    title: "My Personal GFX.",
    category: "gfx",
    type: "image",
    hue: 275,
    ratio: "16 / 9"
},

const CATEGORIES = {
  ui: { label: "UI Design", className: "ui" },
  vfx: { label: "VFX", className: "vfx" },
  modeling: { label: "Modeling", className: "modeling" },
  animation: { label: "Animation", className: "animation" }
};

// =========================================================
// DOM ELEMENTS
// =========================================================

const mainNav = document.getElementById("main-nav");
const mainIndicator = document.getElementById("main-indicator");
const panels = [...document.querySelectorAll("[data-panel]")];
const navButtons = [...document.querySelectorAll("[data-tab]")];

const subNav = document.getElementById("sub-nav");
const categoryButtons = [...document.querySelectorAll("[data-subtab]")];
const categoryIndicator = document.getElementById("category-indicator");

const workGrid = document.getElementById("photos-grid");
const workCount = document.getElementById("work-count");
const emptyState = document.getElementById("empty-state");

const lightbox = document.getElementById("lightbox");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxCategory = document.getElementById("lightbox-category");
const lightboxMedia = document.getElementById("lightbox-media");
const lightboxCounter = document.getElementById("lightbox-counter");
const lightboxClose = document.getElementById("lightbox-close");

const cursorGlow = document.getElementById("cursor-glow");
const backTop = document.getElementById("back-top");

// =========================================================
// STATE
// =========================================================

let activePanel = "home";
let activeCategory = "ui";
let lastFocusedElement = null;
let revealObserver = null;

// =========================================================
// HELPERS
// =========================================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

function getCategoryLabel(category) {
  return CATEGORIES[category]?.label || "Project";
}

function getCategoryClass(category) {
  return CATEGORIES[category]?.className || "";
}

function getWorkItems(category) {
  return WORK_ITEMS.filter(item => item.category === category);
}

function formatCount(number) {
  return String(number).padStart(2, "0");
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// =========================================================
// MAIN NAVIGATION
// =========================================================

function moveMainIndicator() {
  if (!mainNav || !mainIndicator) return;

  const activeButton = mainNav.querySelector(
    `.nav-link[data-tab="${activePanel}"]`
  );

  if (!activeButton) {
    mainIndicator.style.width = "0px";
    return;
  }

  const navRect = mainNav.getBoundingClientRect();
  const buttonRect = activeButton.getBoundingClientRect();

  mainIndicator.style.width = `${buttonRect.width * 0.45}px`;
  mainIndicator.style.transform =
    `translateX(${buttonRect.left - navRect.left + buttonRect.width * 0.275}px)`;
}

function switchPanel(panelName) {
  const target = document.querySelector(`[data-panel="${panelName}"]`);
  if (!target) return;

  activePanel = panelName;

  panels.forEach(panel => {
    const isActive = panel.dataset.panel === panelName;
    panel.classList.toggle("active", isActive);
    panel.setAttribute("aria-hidden", String(!isActive));
  });

  document.querySelectorAll(".nav-link[data-tab]").forEach(button => {
    const isActive = button.dataset.tab === panelName;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-current", isActive ? "page" : "false");
  });

  moveMainIndicator();

  if (panelName === "work") {
    renderCategory(activeCategory, false);
  }

  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? "auto" : "smooth"
  });

  observeReveals(target);
}

navButtons.forEach(button => {
  button.addEventListener("click", event => {
    const tab = event.currentTarget.dataset.tab;
    if (!tab) return;

    event.preventDefault();
    switchPanel(tab);
  });
});

window.addEventListener("resize", () => {
  moveMainIndicator();
  moveCategoryIndicator();
});

// =========================================================
// CATEGORY NAVIGATION
// =========================================================

function moveCategoryIndicator() {
  if (!subNav || !categoryIndicator) return;

  const activeButton = subNav.querySelector(
    `[data-subtab="${activeCategory}"]`
  );

  if (!activeButton) return;

  const navRect = subNav.getBoundingClientRect();
  const buttonRect = activeButton.getBoundingClientRect();

  categoryIndicator.style.width = `${buttonRect.width}px`;
  categoryIndicator.style.transform =
    `translateX(${buttonRect.left - navRect.left}px)`;
}

function setActiveCategory(category) {
  if (!CATEGORIES[category]) return;

  activeCategory = category;

  categoryButtons.forEach(button => {
    const isActive = button.dataset.subtab === category;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  moveCategoryIndicator();
}

categoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    setActiveCategory(button.dataset.subtab);
    renderCategory(button.dataset.subtab);
  });
});

if (subNav) {
  subNav.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    if (!categoryButtons.length) return;

    event.preventDefault();

    const currentIndex = categoryButtons.findIndex(
      button => button.dataset.subtab === activeCategory
    );

    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (currentIndex + direction + categoryButtons.length) %
      categoryButtons.length;

    const nextButton = categoryButtons[nextIndex];
    setActiveCategory(nextButton.dataset.subtab);
    renderCategory(nextButton.dataset.subtab);
    nextButton.focus();
  });
}

// =========================================================
// GALLERY TILES
// =========================================================

const OPEN_ICON = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9"></path>
  </svg>
`;

const PLAY_ICON = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m8 5 12 7-12 7V5Z"></path>
  </svg>
`;

function showMediaError(container, message = "Preview unavailable — check the file path") {
  if (!container) return;

  container.classList.add("media-error");

  let messageElement = container.querySelector(".media-error-message");

  if (!messageElement) {
    messageElement = document.createElement("span");
    messageElement.className = "media-error-message";
    container.appendChild(messageElement);
  }

  messageElement.textContent = message;
}

function buildWorkTile(item, index) {
  const tile = document.createElement("article");

  tile.className = "work-tile";
  tile.tabIndex = 0;
  tile.setAttribute("role", "button");
  tile.setAttribute("aria-label", `Preview ${item.title}`);
  tile.style.transitionDelay = `${Math.min(index * 45, 270)}ms`;

  const media = document.createElement("div");
  media.className = "tile-media";
  media.style.setProperty("--tile-hue", String(Number(item.hue) || 260));
  media.style.setProperty("--tile-ratio", item.ratio || "4 / 3");

  if (item.type === "video") {
    const video = document.createElement("video");

    video.src = item.src;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = "auto";
    video.tabIndex = -1;
    video.setAttribute("aria-hidden", "true");
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    // Use autoplay to show an actual moving preview.
    // If autoplay is blocked, the poster frame still appears.
    video.addEventListener("loadeddata", () => {
      video.play().catch(() => {
        // The user can still open the full video preview.
      });
    });

    video.addEventListener("error", () => {
      video.style.display = "none";
      showMediaError(media);
    });

    media.appendChild(video);

    const playBadge = document.createElement("span");
    playBadge.className = "tile-play";
    playBadge.innerHTML = PLAY_ICON;
    media.appendChild(playBadge);
  } else {
    const image = document.createElement("img");

    image.src = item.src;
    image.alt = item.title;
    image.loading = "lazy";
    image.decoding = "async";

    image.addEventListener("error", () => {
      image.style.display = "none";
      showMediaError(media);
    });

    media.appendChild(image);
  }

  const overlay = document.createElement("div");
  overlay.className = "tile-overlay";

  const openIcon = document.createElement("span");
  openIcon.className = "tile-open-icon";
  openIcon.innerHTML = OPEN_ICON;
  overlay.appendChild(openIcon);
  media.appendChild(overlay);

  const info = document.createElement("div");
  info.className = "tile-info";

  const title = document.createElement("h3");
  title.className = "tile-title";
  title.textContent = item.title;

  const category = document.createElement("span");
  category.className = `tile-category ${getCategoryClass(item.category)}`;
  category.textContent = getCategoryLabel(item.category);

  info.append(title, category);
  tile.append(media, info);

  tile.addEventListener("click", () => openLightbox(item));

  tile.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(item);
    }
  });

  return tile;
}

// =========================================================
// RENDER CATEGORY
// =========================================================

function renderCategory(category, animate = true) {
  if (!workGrid || !CATEGORIES[category]) return;

  setActiveCategory(category);

  const items = getWorkItems(category);

  workGrid.classList.remove("in");
  workGrid.replaceChildren();

  if (workCount) {
    workCount.textContent = formatCount(items.length);
  }

  if (emptyState) {
    emptyState.hidden = items.length !== 0;
  }

  workGrid.hidden = items.length === 0;

  items.forEach((item, index) => {
    workGrid.appendChild(buildWorkTile(item, index));
  });

  if (animate) {
    void workGrid.offsetHeight;

    requestAnimationFrame(() => {
      workGrid.classList.add("in");
    });
  } else {
    workGrid.classList.add("in");
  }

  moveCategoryIndicator();
}

// =========================================================
// LIGHTBOX
// =========================================================

function openLightbox(item) {
  if (!lightbox || !lightboxMedia) return;

  lastFocusedElement = document.activeElement;

  if (lightboxTitle) lightboxTitle.textContent = item.title;

  if (lightboxCategory) {
    lightboxCategory.textContent =
      getCategoryLabel(item.category).toUpperCase();
  }

  if (lightboxCounter) {
    lightboxCounter.textContent =
      `${getCategoryLabel(item.category).toUpperCase()} / PREVIEW`;
  }

  lightboxMedia.replaceChildren();

  if (item.type === "video") {
    const video = document.createElement("video");

    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = item.src;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("aria-label", item.title);

    video.addEventListener("error", () => {
      showMediaError(
        lightboxMedia,
        "This video could not be played. Check the file path and video format."
      );
    }, { once: true });

    video.addEventListener("canplay", () => {
      video.play().catch(() => {
        // Autoplay may be blocked. The native controls remain available.
      });
    }, { once: true });

    lightboxMedia.appendChild(video);
    video.load();
  } else {
    const image = document.createElement("img");

    image.src = item.src;
    image.alt = item.title;

    image.addEventListener("error", () => {
      showMediaError(lightboxMedia, "This image could not be loaded. Check the file path.");
    }, { once: true });

    lightboxMedia.appendChild(image);
  }

  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  if (lightboxClose) lightboxClose.focus();
}

function closeLightbox() {
  if (!lightbox || !lightbox.classList.contains("open")) return;

  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  const video = lightboxMedia?.querySelector("video");

  if (video) {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  lightboxMedia?.replaceChildren();

  if (lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
  }
}

if (lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
}

if (lightbox) {
  lightbox.querySelectorAll("[data-close-lightbox]").forEach(element => {
    element.addEventListener("click", closeLightbox);
  });
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeLightbox();
    return;
  }

  if (event.key === "Tab" && lightbox?.classList.contains("open")) {
    const focusable = [
      ...lightbox.querySelectorAll(
        "button, a, video[controls], [tabindex]:not([tabindex='-1'])"
      )
    ].filter(element => !element.hasAttribute("disabled"));

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// =========================================================
// REVEAL ANIMATIONS
// =========================================================

function setupRevealObserver() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(element => {
      element.classList.add("visible");
    });
    return;
  }

  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: "0px 0px -25px 0px"
  });

  observeReveals(document);
}

function observeReveals(root) {
  if (!root) return;

  if (!revealObserver) {
    root.querySelectorAll?.(".reveal").forEach(element => {
      element.classList.add("visible");
    });
    return;
  }

  root.querySelectorAll?.(".reveal:not(.visible)").forEach(element => {
    revealObserver.observe(element);
  });
}

// =========================================================
// CURSOR GLOW
// =========================================================

if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", event => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

// =========================================================
// BACK TO TOP
// =========================================================

if (backTop) {
  backTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth"
    });
  });
}

// =========================================================
// DISCORD PROFILE — LANYARD
// =========================================================

function setDiscordStatus(status, label) {
  const statusElement = document.getElementById("discord-status");
  const indicator = document.getElementById("discord-status-indicator");

  if (statusElement) statusElement.textContent = label;

  if (indicator) {
    indicator.className = `discord-status-indicator ${status}`;
  }
}

function setDiscordFallback(message) {
  setDiscordStatus("offline", "Status unavailable");

  const activity = document.getElementById("discord-activity-text");
  const detail = document.getElementById("discord-activity-detail");

  if (activity) activity.textContent = message;
  if (detail) {
    detail.textContent = "Make sure Lanyard is tracking your Discord account.";
  }
}

async function updateDiscordProfile() {
  const username = document.getElementById("discord-username");
  const handle = document.getElementById("discord-handle");
  const avatar = document.getElementById("discord-avatar");
  const activityText = document.getElementById("discord-activity-text");
  const activityDetail = document.getElementById("discord-activity-detail");

  if (!username || !handle || !avatar || !activityText || !activityDetail) {
    return;
  }

  try {
    const response = await fetch(LANYARD_API, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Lanyard returned HTTP ${response.status}`);
    }

    const result = await response.json();

    if (!result.success || !result.data?.discord_user) {
      throw new Error("Discord presence is unavailable.");
    }

    const data = result.data;
    const user = data.discord_user;

    username.textContent = user.global_name || user.username || "Clxzy";
    handle.textContent = `@${user.username || "unknown"}`;

    if (user.avatar) {
      const extension = user.avatar.startsWith("a_") ? "gif" : "png";
      avatar.src =
        `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${extension}?size=256`;
    } else {
      const defaultAvatar = Number(user.discriminator || 0) % 5;
      avatar.src =
        `https://cdn.discordapp.com/embed/avatars/${defaultAvatar}.png`;
    }

    avatar.onerror = () => {
      avatar.onerror = null;
      avatar.src = `https://api.lanyard.rest/${DISCORD_USER_ID}.png`;
    };

    const status = data.discord_status || "offline";
    const statusLabels = {
      online: "Online",
      idle: "Idle",
      dnd: "Do Not Disturb",
      offline: "Offline"
    };

    setDiscordStatus(status, statusLabels[status] || "Offline");

    if (data.listening_to_spotify && data.spotify) {
      activityText.textContent = `Listening to ${data.spotify.song}`;
      activityDetail.textContent = data.spotify.artist
        ? `by ${data.spotify.artist}`
        : "Listening on Spotify";
    } else {
      const activity = (data.activities || []).find(item =>
        item.type !== 4 &&
        item.type !== 2 &&
        item.name &&
        item.name !== "Custom Status"
      );

      if (activity) {
        activityText.textContent = activity.name;
        activityDetail.textContent =
          activity.details || activity.state || "Active on Discord";
      } else {
        activityText.textContent = "No activity right now";
        activityDetail.textContent =
          status === "offline"
            ? "Currently offline"
            : "No activity is being shared";
      }
    }
  } catch (error) {
    console.error("Discord profile could not be loaded:", error);
    setDiscordFallback("Unable to load live presence");
  }
}

// =========================================================
// INITIALIZE
// =========================================================

function initializePortfolio() {
  panels.forEach(panel => {
    panel.setAttribute(
      "aria-hidden",
      String(!panel.classList.contains("active"))
    );
  });

  renderCategory("ui", false);
  setupRevealObserver();
  updateDiscordProfile();

  // Refresh live Discord status once per minute.
  window.setInterval(updateDiscordProfile, 60000);

  requestAnimationFrame(() => {
    moveMainIndicator();
    moveCategoryIndicator();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePortfolio);
} else {
  initializePortfolio();
}
