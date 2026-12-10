import { KEYS, readStorage, writeStorage } from "./storage.js";

let parts = [];
async function loadParts() {
  try {
    const response = await fetch("data/parts.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    parts = await response.json();
    return parts;
  } catch (error) {
    console.error("Failed to load parts:", error);
    const status = document.querySelector("#status");
    if (status) status.textContent = "Could not load the part list. Please refresh the page.";
    return [];
  }
}

function partCard(part) {
  const img = `images/${part.id}.svg`;
  return `<li class="card">
    <img src="${img}" alt="" width="96" height="96" loading="lazy">
    <h3>${part.name}</h3>
    <p>${part.summary}</p>
    <span class="tag">${part.category}</span>
    <div class="card-actions">
      <a class="btn" href="part.html?id=${part.id}">View standards</a>
      <button type="button" class="quick-view" data-id="${part.id}">Quick view</button>
    </div>
  </li>`;
}


function attachImageHandlers(container) {
  container?.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      img.style.display = "none";
    });
  });
}

function showParts() {
  const term = (document.querySelector("#search")?.value || "").trim().toLowerCase();
  const category = document.querySelector("#category")?.value || "all";
  const matches = parts.filter((part) => {
    const inCategory = category === "all" || part.category === category;
    const inSearch = `${part.name} ${part.summary} ${part.gauge}`.toLowerCase().includes(term);
    return inCategory && inSearch;
  });
  const list = document.querySelector("#part-list");
  if (list) {
    list.innerHTML = matches.map(partCard).join("");
    attachImageHandlers(list);
  }
  const status = document.querySelector("#status");
  if (status) {
    status.textContent = matches.length
      ? `${matches.length} of ${parts.length} parts shown`
      : "No parts match. Clear the search or choose All categories.";
  }
  attachQuickViews();
}

function showRecent() {
  const recentIds = readStorage(KEYS.recent, []);
  const recent = recentIds
    .map((id) => parts.find((part) => part.id === id))
    .filter(Boolean);
  const section = document.querySelector("#recent");
  if (!section) return;
  section.hidden = recent.length === 0;
  const list = document.querySelector("#recent-list");
  if (list) {
    list.innerHTML = recent
      .map((part) => `<li><a href="part.html?id=${part.id}">${part.name}</a></li>`)
      .join("");
  }
}

function attachQuickViews() {
  document.querySelectorAll(".quick-view").forEach((btn) => {
    btn.addEventListener("click", () => openQuickView(btn.dataset.id));
  });
}

function openQuickView(id) {
  const part = parts.find((p) => p.id === id);
  if (!part) return;
  const dialog = document.querySelector("#quick-dialog");
  if (!dialog) return;
  dialog.querySelector("#dialog-title").textContent = part.name;
  dialog.querySelector("#dialog-summary").textContent = part.summary;
  dialog.querySelector("#dialog-gauge").textContent = `Sheet gauge: ${part.gauge}`;
  dialog.querySelector("#dialog-category").textContent = `Category: ${part.category}`;
  dialog.querySelector("#dialog-standards").innerHTML = part.standards
    .slice(0, 3)
    .map((s) => `<li>${s}</li>`)
    .join("");
  const fullLink = dialog.querySelector("#dialog-full-link");
  if (fullLink) fullLink.href = `part.html?id=${part.id}`;
  dialog.showModal();
}

function setupHome() {
  const categories = [...new Set(parts.map((part) => part.category))];
  const select = document.querySelector("#category");
  if (select) {
    select.innerHTML = ["all", ...categories]
      .map((name) => `<option value="${name}">${name === "all" ? "All categories" : name}</option>`)
      .join("");
  }
  document.querySelector("#search")?.addEventListener("input", showParts);
  document.querySelector("#category")?.addEventListener("change", showParts);
  showParts();
  showRecent();

  // Close dialog
  document.querySelector("#quick-dialog")?.addEventListener("close", () => {});
  document.querySelector(".dialog-close")?.addEventListener("click", () => {
    document.querySelector("#quick-dialog")?.close();
  });
}

function saveRecent(id) {
  const recent = readStorage(KEYS.recent, []).filter((item) => item !== id);
  writeStorage(KEYS.recent, [id, ...recent].slice(0, 5));
}

function updateProgress(part, saved) {
  const done = saved.length;
  const total = part.checks.length;
  const el = document.querySelector("#progress");
  if (el) el.textContent = `${done} of ${total} quality checks complete`;
}

function setupPart() {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const part = parts.find((p) => p.id === id);
  const main = document.querySelector("main");
  if (!part) {
    main.innerHTML = `<h1>Part not found</h1><p>Choose a part from the <a href="index.html#parts">part list</a>.</p>`;
    return;
  }

  document.title = `${part.name} | JM Part Standards Hub`;
  document.querySelector("#part-name").textContent = part.name;
  document.querySelector("#part-summary").textContent = part.summary;
  document.querySelector("#part-gauge").textContent = `Sheet gauge: ${part.gauge}`;
  document.querySelector("#part-category").textContent = `Category: ${part.category}`;
  document.querySelector("#standards").innerHTML = part.standards.map((rule) => `<li>${rule}</li>`).join("");

  const allChecks = readStorage(KEYS.checks, {});
  const saved = allChecks[part.id] ?? [];
  document.querySelector("#checklist").innerHTML = part.checks
    .map((check, index) => `<li><label><input type="checkbox" value="${index}" ${saved.includes(index) ? "checked" : ""}> ${check}</label></li>`)
    .join("");
  updateProgress(part, saved);

  document.querySelector("#checklist").addEventListener("change", () => {
    const checked = [...document.querySelectorAll("#checklist input:checked")].map((box) => Number(box.value));
    allChecks[part.id] = checked;
    writeStorage(KEYS.checks, allChecks);
    updateProgress(part, checked);
  });

  document.querySelector("#reset")?.addEventListener("click", () => {
    document.querySelectorAll("#checklist input").forEach((box) => { box.checked = false; });
    allChecks[part.id] = [];
    writeStorage(KEYS.checks, allChecks);
    updateProgress(part, []);
  });

  saveRecent(part.id);
}

function setupFeedback() {
  const select = document.querySelector("#part");
  if (select && parts.length) {
    select.insertAdjacentHTML("beforeend", parts.map((part) => `<option value="${part.id}">${part.name}</option>`).join(""));
  }
}

function setupNav() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector("nav ul");
  if (!toggle || !menu) return;
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "✕" : "☰";
  });
}

function setupThanks() {
  const params = new URLSearchParams(location.search);
  const dl = document.querySelector("#submitted");
  if (!dl) return;
  const fields = [
    ["name", "Name"],
    ["email", "Email"],
    ["part", "Part"],
    ["priority", "Priority"],
    ["notes", "Note"]
  ];
  fields.forEach(([key, label]) => {
    const value = params.get(key);
    if (value) {
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      dl.append(dt, dd);
    }
  });
  if (!params.toString()) {
    dl.innerHTML = "<p>No data was submitted. Please use the form.</p>";
  }
}

export async function init() {
  setupNav();
  const form = document.querySelector(".filters");
  if (form) {
    form.addEventListener("submit", (e) => e.preventDefault());
  }
  await loadParts();
  const page = document.body.dataset.page;
  if (page === "home") setupHome();
  if (page === "part") setupPart();
  if (page === "feedback") setupFeedback();
  if (page === "thanks") setupThanks();
}

init();
