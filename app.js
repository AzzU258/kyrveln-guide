const STORAGE_KEY = "kyrveln-ky1-progress-v1";
const views = [...document.querySelectorAll("[data-view]")];
const menuButton = document.querySelector("#menu-button");
const chapterMenu = document.querySelector("#chapter-menu");
const progressBar = document.querySelector("#reading-progress-bar");
const stepInputs = [...document.querySelectorAll("[data-step-key]")];

let completedSteps = readProgress();

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return stored && typeof stored === "object" ? stored : {};
  } catch {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completedSteps));
  } catch {
    // The guide still works if storage is unavailable.
  }
}

function routeIdFromHash() {
  const candidate = location.hash.replace("#", "");
  const view = views.find((item) => item.id === candidate);
  return view ? candidate : "home";
}

function showView(routeId, options = {}) {
  const nextView = document.querySelector(`#${CSS.escape(routeId)}[data-view]`);
  if (!nextView) return;

  views.forEach((view) => {
    view.hidden = view !== nextView;
  });

  const isChapter = nextView.dataset.view === "chapter";
  document.body.classList.toggle("is-reading", isChapter);

  if (isChapter) {
    document.title = `${nextView.querySelector("h1")?.textContent.replace(/\.$/, "")} — KYRVELN KY-1`;
  } else {
    document.title = "KYRVELN KY-1 — Sewing Machine Guide";
  }

  updateActiveChapter(routeId);
  updateReadingProgress();

  if (options.scroll !== false) {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
      nextView.setAttribute("tabindex", "-1");
      nextView.focus({ preventScroll: true });
    });
  }
}

function navigate(routeId) {
  if (chapterMenu?.open) chapterMenu.close();
  history.pushState({ routeId }, "", `#${routeId}`);
  showView(routeId);
}

function restoreRoute() {
  const routeId = routeIdFromHash();
  showView(routeId, { scroll: false });

  if (location.hash === "#chapters") {
    requestAnimationFrame(() => {
      document.querySelector("#chapters")?.scrollIntoView({ block: "start" });
    });
  } else if (routeId.startsWith("chapter-")) {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
    });
  }
}

function updateActiveChapter(routeId) {
  document.querySelectorAll("[data-route]").forEach((link) => {
    const targetsChapter = link.dataset.route === routeId && routeId.startsWith("chapter-");
    if (targetsChapter) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function updateChapterProgress() {
  for (let chapter = 1; chapter <= 6; chapter += 1) {
    const status = document.querySelector(`[data-progress-for="${chapter}"]`);
    const steps = stepInputs.filter((input) => input.dataset.stepKey.startsWith(`${chapter}-`));
    if (!status) continue;

    if (!steps.length) {
      status.textContent = "Quick reference";
      continue;
    }

    const complete = steps.filter((input) => input.checked).length;
    status.textContent = complete === steps.length ? "Chapter complete" : `${complete} of ${steps.length} steps checked`;
  }
}

function updateReadingProgress() {
  const activeChapter = views.find(
    (view) => !view.hidden && view.dataset.view === "chapter",
  );
  if (!activeChapter) {
    progressBar?.style.setProperty("--reading-progress", "0%");
    return;
  }

  const chapterNumber = activeChapter.dataset.chapter;
  const steps = stepInputs.filter((input) =>
    input.dataset.stepKey.startsWith(`${chapterNumber}-`),
  );
  const complete = steps.filter((input) => input.checked).length;
  const percent = steps.length ? Math.round((complete / steps.length) * 100) : 0;
  progressBar?.style.setProperty("--reading-progress", `${percent}%`);
}

stepInputs.forEach((input) => {
  input.checked = Boolean(completedSteps[input.dataset.stepKey]);
  input.addEventListener("change", () => {
    if (input.checked) {
      completedSteps[input.dataset.stepKey] = true;
    } else {
      delete completedSteps[input.dataset.stepKey];
    }
    saveProgress();
    updateChapterProgress();
    updateReadingProgress();
  });
});

document.addEventListener("click", (event) => {
  const homeButton = event.target.closest("[data-go-home]");
  if (homeButton) {
    event.preventDefault();
    navigate("home");
    return;
  }

  const routeLink = event.target.closest("[data-route]");
  if (!routeLink) return;

  const routeId = routeLink.dataset.route;
  if (!routeId) return;
  event.preventDefault();
  navigate(routeId);
});

menuButton?.addEventListener("click", () => {
  if (typeof chapterMenu?.showModal === "function") {
    chapterMenu.showModal();
    document.body.classList.add("dialog-open");
  }
});

document.querySelector(".dialog-close")?.addEventListener("click", () => {
  chapterMenu?.close();
});

chapterMenu?.addEventListener("close", () => {
  document.body.classList.remove("dialog-open");
  menuButton?.focus({ preventScroll: true });
});

chapterMenu?.addEventListener("click", (event) => {
  if (event.target === chapterMenu) chapterMenu.close();
});

window.addEventListener("popstate", restoreRoute);
window.addEventListener("hashchange", restoreRoute);

updateChapterProgress();
restoreRoute();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // Offline caching is a progressive enhancement.
    });
  });
}
