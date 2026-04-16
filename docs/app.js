/* ============================================
   CANONIZATION MIRACLES ATLAS — app.js
   ES Module, no build tools
   ============================================ */

/* eslint-disable no-undef */

// ---- Constants ----
const DATA_URL = "./data/canonization-miracles.json";
const VATICAN = [41.9029, 12.4534];

// ---- State ----
const state = {
  saints: [],
  filtered: [],
  selectedId: null,
  activeView: "archive",
  filters: {
    search: "",
    tag: "",
    pope: "",
  },
};

// ---- Utilities ----
function $(sel, ctx = document) {
  return ctx.querySelector(sel);
}
function $$(sel, ctx = document) {
  return Array.from(ctx.querySelectorAll(sel));
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "className") {
      node.className = v;
    } else if (k === "textContent") {
      node.textContent = v;
    } else if (k === "ariaLabel") {
      node.setAttribute("aria-label", v);
    } else {
      node.setAttribute(k, v);
    }
  }
  for (const child of children) {
    if (child == null) continue;
    if (typeof child === "string") {
      node.appendChild(document.createTextNode(child));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

function getCentury(year) {
  return Math.ceil(year / 100) * 100;
}

function formatCentury(c) {
  const labels = {
    1200: "13th Century",
    1300: "14th Century",
    1400: "15th Century",
    1500: "16th Century",
    1600: "17th Century",
    1700: "18th Century",
    1800: "19th Century",
    1900: "20th Century",
    2000: "21st Century",
  };
  return labels[c] || String(c);
}

// ---- Data Loading ----
async function loadData() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error("Failed to load data");
  const raw = await res.json();
  return raw.map((s) => ({
    id: typeof s.id === "string" ? s.id : String(s.id),
    name: typeof s.name === "string" && s.name ? s.name : "Unknown Saint",
    canonized_year:
      typeof s.canonized_year === "number" ? s.canonized_year : 0,
    pope: typeof s.pope === "string" && s.pope ? s.pope : "Unknown Pope",
    location: s.location || null,
    miracle_description:
      typeof s.miracle_description === "string"
        ? s.miracle_description
        : null,
    scientific_note:
      typeof s.scientific_note === "string" ? s.scientific_note : null,
    tags: Array.isArray(s.tags) ? s.tags.filter((t) => typeof t === "string") : [],
  }));
}

// ---- Filters / Search ----
function applyFilters() {
  const { search, tag, pope } = state.filters;
  const q = search.trim().toLowerCase();
  state.filtered = state.saints.filter((s) => {
    if (q && !s.name.toLowerCase().includes(q) && !s.pope.toLowerCase().includes(q)) {
      return false;
    }
    if (tag && !s.tags.includes(tag)) return false;
    if (pope && s.pope !== pope) return false;
    return true;
  });
  renderCurrentView();
  updateFilterStatus();
}

function updateFilterStatus() {
  const statusEl = $("#filter-status");
  if (!statusEl) return;
  const total = state.saints.length;
  const shown = state.filtered.length;
  if (shown === total) {
    statusEl.textContent = "";
  } else {
    statusEl.textContent = `Showing ${shown} of ${total} saints`;
  }
}

function buildFilters() {
  const tags = new Set();
  const popes = new Set();
  for (const s of state.saints) {
    s.tags.forEach((t) => tags.add(t));
    popes.add(s.pope);
  }

  const tagFilters = $("#tag-filters");
  if (tagFilters) {
    tagFilters.textContent = "";
    for (const tag of [...tags].sort()) {
      const btn = el("button", { className: "tag-btn", type: "button" }, tag);
      btn.addEventListener("click", () => {
        state.filters.tag = state.filters.tag === tag ? "" : tag;
        $$(".tag-btn").forEach((b) => {
          b.classList.toggle("active", b.textContent === state.filters.tag);
        });
        applyFilters();
      });
      tagFilters.appendChild(btn);
    }
  }

  const popeFilter = $("#pope-filter");
  if (popeFilter) {
    while (popeFilter.options.length > 1) popeFilter.remove(1);
    for (const pope of [...popes].sort()) {
      const opt = document.createElement("option");
      opt.value = pope;
      opt.textContent = pope;
      popeFilter.appendChild(opt);
    }
  }
}

function setupFilterListeners() {
  const searchInput = $("#search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      applyFilters();
    });
  }

  const popeFilter = $("#pope-filter");
  if (popeFilter) {
    popeFilter.addEventListener("change", (e) => {
      state.filters.pope = e.target.value;
      applyFilters();
    });
  }

  const resetBtn = $("#reset-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.filters = { search: "", tag: "", pope: "" };
      const si = $("#search-input");
      if (si) si.value = "";
      const pf = $("#pope-filter");
      if (pf) pf.value = "";
      $$(".tag-btn").forEach((b) => b.classList.remove("active"));
      applyFilters();
    });
  }
}

// ---- Timeline ----
function renderTimeline() {
  const list = $("#timeline-list");
  if (!list) return;
  list.textContent = "";

  const sorted = [...state.filtered].sort((a, b) => a.canonized_year - b.canonized_year);

  for (const saint of sorted) {
    const li = document.createElement("li");
    li.className = "timeline-item";

    const btn = el(
      "button",
      {
        className: "timeline-btn" + (state.selectedId === saint.id ? " selected" : ""),
        type: "button",
        ariaLabel: `${saint.name}, canonized ${saint.canonized_year}`,
      },
      el("span", { className: "timeline-year", textContent: String(saint.canonized_year) }),
      el("span", { className: "timeline-name", textContent: saint.name }),
      el("span", { className: "timeline-pope", textContent: saint.pope })
    );

    if (saint.tags.length > 0) {
      const tagWrap = el("span", { className: "timeline-tags" });
      for (const tag of saint.tags) {
        tagWrap.appendChild(el("span", { className: "timeline-tag", textContent: tag }));
      }
      btn.appendChild(tagWrap);
    }

    btn.addEventListener("click", () => selectSaint(saint.id));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectSaint(saint.id);
      }
    });

    li.appendChild(btn);
    list.appendChild(li);
  }

  if (sorted.length === 0) {
    const empty = el("li", {}, el("p", { className: "no-results", textContent: "No saints match the current filters." }));
    list.appendChild(empty);
  }
}

// ---- Map ----
let leafletMap = null;
let _mapMarker = null;

function initMap() {
  if (leafletMap) return;
  if (typeof L === "undefined") {
    setTimeout(initMap, 300);
    return;
  }

  leafletMap = L.map("leaflet-map", {
    center: VATICAN,
    zoom: 3,
    zoomControl: true,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '\u00a9 <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
  }).addTo(leafletMap);

  _mapMarker = L.marker(VATICAN)
    .addTo(leafletMap)
    .bindPopup("Vatican City \u2014 Canonizations are proclaimed here")
    .openPopup();

  const countEl = $("#map-saint-count");
  if (countEl) countEl.textContent = String(state.saints.length);
}

// ---- Archive / Cards ----
function renderCards() {
  const grid = $("#card-grid");
  if (!grid) return;
  grid.textContent = "";

  if (state.filtered.length === 0) {
    grid.appendChild(el("p", { className: "no-results", textContent: "No saints match the current filters." }));
    return;
  }

  for (const saint of state.filtered) {
    const card = el(
      "article",
      {
        className: "saint-card" + (state.selectedId === saint.id ? " selected" : ""),
        tabindex: "0",
        role: "listitem",
        ariaLabel: `${saint.name}, canonized ${saint.canonized_year} by ${saint.pope}`,
      }
    );

    card.appendChild(el("div", { className: "card-year", textContent: String(saint.canonized_year) }));
    card.appendChild(el("div", { className: "card-name", textContent: saint.name }));
    card.appendChild(el("div", { className: "card-pope", textContent: saint.pope }));

    if (saint.tags.length > 0) {
      const tagWrap = el("div", { className: "card-tags" });
      for (const tag of saint.tags) {
        tagWrap.appendChild(el("span", { className: "card-tag", textContent: tag }));
      }
      card.appendChild(tagWrap);
    }

    card.addEventListener("click", () => selectSaint(saint.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectSaint(saint.id);
      }
    });

    grid.appendChild(card);
  }
}

// ---- Stats ----
function renderStats() {
  const container = $("#stats-container");
  if (!container) return;
  container.textContent = "";

  const saints = state.saints;

  // By century
  const centuryCounts = {};
  for (const s of saints) {
    const c = formatCentury(getCentury(s.canonized_year));
    centuryCounts[c] = (centuryCounts[c] || 0) + 1;
  }

  // By pope
  const popeCounts = {};
  for (const s of saints) {
    popeCounts[s.pope] = (popeCounts[s.pope] || 0) + 1;
  }

  // By tag
  const tagCounts = {};
  for (const s of saints) {
    for (const t of s.tags) {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    }
  }

  const maxPope = Math.max(...Object.values(popeCounts));
  const maxTag = Math.max(...Object.values(tagCounts));
  const maxCentury = Math.max(...Object.values(centuryCounts));

  function buildPanel(title, entries, maxVal) {
    const panel = el("div", { className: "stat-panel" });
    panel.appendChild(el("h2", { className: "stat-title", textContent: title }));
    const sorted = Object.entries(entries).sort((a, b) => b[1] - a[1]);
    for (const [key, count] of sorted) {
      const row = el("div", { className: "stat-row" });
      row.appendChild(el("span", { className: "stat-key", textContent: key }));
      const barWrap = el("div", { className: "stat-bar-wrap" });
      const bar = el("div", { className: "stat-bar" });
      bar.style.width = `${Math.round((count / maxVal) * 100)}%`;
      barWrap.appendChild(bar);
      row.appendChild(barWrap);
      row.appendChild(el("span", { className: "stat-val", textContent: String(count) }));
      panel.appendChild(row);
    }
    return panel;
  }

  const totalPanel = el("div", { className: "stat-panel" });
  totalPanel.appendChild(el("h2", { className: "stat-title", textContent: "Overview" }));
  const overviewData = [
    ["Total Saints", saints.length],
    ["Unique Popes", Object.keys(popeCounts).length],
    ["Unique Tags", Object.keys(tagCounts).length],
    ["Year Range", `${Math.min(...saints.map((s) => s.canonized_year))}\u2013${Math.max(...saints.map((s) => s.canonized_year))}`],
  ];
  for (const [k, v] of overviewData) {
    const row = el("div", { className: "stat-row" });
    row.appendChild(el("span", { className: "stat-key", textContent: k }));
    row.appendChild(el("span", { className: "stat-val", textContent: String(v) }));
    totalPanel.appendChild(row);
  }
  container.appendChild(totalPanel);
  container.appendChild(buildPanel("By Century", centuryCounts, maxCentury));
  container.appendChild(buildPanel("By Canonizing Pope", popeCounts, maxPope));
  container.appendChild(buildPanel("By Tag", tagCounts, maxTag));
}

// ---- Detail Drawer ----
function openDrawer(saint) {
  const drawer = $("#detail-drawer");
  const backdrop = $("#drawer-backdrop");
  if (!drawer || !backdrop) return;

  const titleEl = $("#drawer-title");
  if (titleEl) titleEl.textContent = saint.name;

  const body = $("#drawer-body");
  if (body) {
    body.textContent = "";

    const fields = [
      ["Canonized Year", String(saint.canonized_year)],
      ["Canonized By", saint.pope],
      ["Miracle Description", saint.miracle_description || "Not recorded in this dataset"],
      ["Scientific Note", saint.scientific_note || "Not recorded in this dataset"],
      ["Location", saint.location ? String(saint.location) : "Not recorded in this dataset"],
    ];

    for (const [label, value] of fields) {
      const fieldEl = el("div", { className: "drawer-field" });
      fieldEl.appendChild(el("span", { className: "drawer-label", textContent: label }));
      const isMuted = value === "Not recorded in this dataset";
      fieldEl.appendChild(
        el("div", {
          className: isMuted ? "drawer-value-muted" : "drawer-value",
          textContent: value,
        })
      );
      body.appendChild(fieldEl);
    }

    if (saint.tags.length > 0) {
      const tagsField = el("div", { className: "drawer-field" });
      tagsField.appendChild(el("span", { className: "drawer-label", textContent: "Tags" }));
      const tagWrap = el("div", { className: "drawer-tags" });
      for (const tag of saint.tags) {
        tagWrap.appendChild(el("span", { className: "drawer-tag", textContent: tag }));
      }
      tagsField.appendChild(tagWrap);
      body.appendChild(tagsField);
    }
  }

  updateDrawerNav(saint);

  drawer.hidden = false;
  drawer.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;

  requestAnimationFrame(() => {
    const closeBtn = $("#drawer-close");
    if (closeBtn) closeBtn.focus();
  });
}

function closeDrawer() {
  const drawer = $("#detail-drawer");
  const backdrop = $("#drawer-backdrop");
  if (!drawer || !backdrop) return;
  drawer.hidden = true;
  drawer.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
  state.selectedId = null;
  updateURLHash(null);
  renderCurrentView();
}

function updateDrawerNav(saint) {
  const list = state.filtered.length > 0 ? state.filtered : state.saints;
  const idx = list.findIndex((s) => s.id === saint.id);
  const prevBtn = $("#drawer-prev");
  const nextBtn = $("#drawer-next");
  if (prevBtn) prevBtn.disabled = idx <= 0;
  if (nextBtn) nextBtn.disabled = idx >= list.length - 1;
}

function setupDrawerListeners() {
  const closeBtn = $("#drawer-close");
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);

  const backdrop = $("#drawer-backdrop");
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  const prevBtn = $("#drawer-prev");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      const list = state.filtered.length > 0 ? state.filtered : state.saints;
      const idx = list.findIndex((s) => s.id === state.selectedId);
      if (idx > 0) selectSaint(list[idx - 1].id);
    });
  }

  const nextBtn = $("#drawer-next");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const list = state.filtered.length > 0 ? state.filtered : state.saints;
      const idx = list.findIndex((s) => s.id === state.selectedId);
      if (idx >= 0 && idx < list.length - 1) selectSaint(list[idx + 1].id);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const drawer = $("#detail-drawer");
      if (drawer && !drawer.hidden) closeDrawer();
    }
  });
}

// ---- Selection ----
function selectSaint(id) {
  if (typeof id !== "string" || !/^[a-z0-9_]+$/.test(id)) return;
  const saint = state.saints.find((s) => s.id === id);
  if (!saint) return;
  state.selectedId = id;
  updateURLHash(id);
  openDrawer(saint);
  renderCurrentView();
}

// ---- View Management ----
function setView(view) {
  const validViews = ["timeline", "map", "archive", "stats"];
  if (!validViews.includes(view)) return;
  state.activeView = view;

  $$(".nav-btn").forEach((btn) => {
    const isActive = btn.dataset.view === view;
    btn.setAttribute("aria-pressed", String(isActive));
  });

  $$(".view").forEach((section) => {
    const id = section.id;
    section.hidden = id !== `view-${view}`;
  });

  if (view === "map") {
    initMap();
    setTimeout(() => {
      if (leafletMap) leafletMap.invalidateSize();
    }, 100);
  }
  if (view === "timeline") renderTimeline();
  if (view === "archive") renderCards();
  if (view === "stats") renderStats();
}

function renderCurrentView() {
  if (state.activeView === "timeline") renderTimeline();
  if (state.activeView === "archive") renderCards();
  if (state.activeView === "stats") renderStats();
}

// ---- URL Hash ----
function updateURLHash(id) {
  history.replaceState(null, "", id ? `#saint-${id}` : "#");
}

function readURLHash() {
  const hash = window.location.hash;
  if (!hash) return;
  const match = hash.match(/^#saint-([a-z0-9_]+)$/);
  if (match) {
    selectSaint(match[1]);
  }
}

// ---- Theme Toggle ----
function setupThemeToggle() {
  const btn = $("#theme-toggle");
  const icon = btn ? btn.querySelector(".theme-icon") : null;

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (icon) icon.textContent = theme === "dark" ? "\u2600\ufe0f" : "\uD83C\uDF19";
    try {
      localStorage.setItem("atlas-theme", theme);
    } catch (_e) {
      // storage not available
    }
  }

  let currentTheme = "dark";
  try {
    const saved = localStorage.getItem("atlas-theme");
    if (saved === "light" || saved === "dark") currentTheme = saved;
  } catch (_e) {
    // storage not available
  }
  applyTheme(currentTheme);

  if (btn) {
    btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }
}

// ---- Nav Setup ----
function setupNav() {
  $$(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });
}

// ---- Hero Count ----
function updateHeroCount() {
  const heroEl = $("#hero-count");
  if (heroEl) heroEl.textContent = `${state.saints.length} canonized saints in the archive`;
}

// ---- Init ----
async function init() {
  setupThemeToggle();
  setupNav();
  setupDrawerListeners();
  setupFilterListeners();

  try {
    state.saints = await loadData();
    state.filtered = [...state.saints];
    buildFilters();
    updateHeroCount();
    setView("archive");
    readURLHash();
  } catch (err) {
    console.error("Failed to load saints data:", err);
    const grid = $("#card-grid");
    if (grid) {
      grid.textContent = "";
      grid.appendChild(el("p", { className: "no-results", textContent: "Failed to load saints data. Please try refreshing the page." }));
    }
  }
}

document.addEventListener("DOMContentLoaded", init);
window.addEventListener("hashchange", readURLHash);
