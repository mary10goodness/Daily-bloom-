"use strict";

(function () {
  const content = window.BLOOM_CONTENT;
  const STORAGE_KEY = "daily-bloom:saved";
  const MAX_SAVED = 200;
  const MAX_ITEM_LENGTH = 500;

  const el = {
    date: document.getElementById("date"),
    tabs: Array.from(document.querySelectorAll(".tab")),
    cardView: document.getElementById("card-view"),
    savedView: document.getElementById("saved-view"),
    label: document.getElementById("label"),
    text: document.getElementById("text"),
    btnNew: document.getElementById("btn-new"),
    btnSave: document.getElementById("btn-save"),
    btnShare: document.getElementById("btn-share"),
    btnToday: document.getElementById("btn-today"),
    savedList: document.getElementById("saved-list"),
    savedEmpty: document.getElementById("saved-empty"),
    toast: document.getElementById("toast")
  };

  const state = {
    view: "affirmation",
    current: "",
    isToday: true,
    dayKey: ""
  };

  // ---------- Daily selection ----------
  // Number of whole days since epoch in the user's local time zone.
  function localDayNumber(d) {
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  function todaysItem(kind) {
    const list = kind === "post" ? content.posts : content.affirmations;
    // Different stride per list so pairings vary day to day.
    const stride = kind === "post" ? 7 : 11;
    const idx = (localDayNumber(new Date()) * stride) % list.length;
    return list[idx];
  }

  function randomItem(kind, exclude) {
    const list = kind === "post" ? content.posts : content.affirmations;
    if (list.length < 2) return list[0];
    let item;
    do {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      item = list[buf[0] % list.length];
    } while (item === exclude);
    return item;
  }

  // ---------- Saved items (local only, validated on read) ----------
  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((s) => typeof s === "string" && s.length > 0 && s.length <= MAX_ITEM_LENGTH)
        .slice(0, MAX_SAVED);
    } catch (_) {
      return [];
    }
  }

  function storeSaved(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
      return true;
    } catch (_) {
      showToast("Couldn't save on this device");
      return false;
    }
  }

  function isSaved(text) {
    return loadSaved().includes(text);
  }

  function toggleSave(text) {
    const list = loadSaved();
    const i = list.indexOf(text);
    if (i >= 0) {
      list.splice(i, 1);
      if (storeSaved(list)) showToast("Removed");
    } else {
      list.unshift(text);
      if (storeSaved(list)) showToast("Saved ♡");
    }
  }

  // ---------- Rendering (textContent only: never innerHTML) ----------
  function renderDate() {
    const now = new Date();
    el.date.textContent = now.toLocaleDateString(undefined, {
      weekday: "long", month: "long", day: "numeric"
    });
    state.dayKey = now.toDateString();
  }

  function renderCard() {
    const isPost = state.view === "post";
    el.label.textContent = state.isToday
      ? (isPost ? "Today's uplifting post" : "Today's affirmation")
      : "A little extra sunshine";
    el.text.textContent = state.current;
    el.text.classList.toggle("post", isPost);
    // Restart the bloom animation.
    el.text.style.animation = "none";
    void el.text.offsetWidth;
    el.text.style.animation = "";
    el.btnToday.hidden = state.isToday;
    updateSaveButton();
  }

  function updateSaveButton() {
    const saved = isSaved(state.current);
    el.btnSave.setAttribute("aria-pressed", String(saved));
    el.btnSave.textContent = saved ? "♥ Saved" : "♡ Save";
  }

  function renderSaved() {
    const list = loadSaved();
    el.savedList.replaceChildren();
    el.savedEmpty.hidden = list.length > 0;
    list.forEach((text) => {
      const li = document.createElement("li");
      li.className = "saved-item";
      const p = document.createElement("p");
      p.textContent = text;
      const btn = document.createElement("button");
      btn.className = "remove";
      btn.type = "button";
      btn.setAttribute("aria-label", "Remove from saved");
      btn.textContent = "✕";
      btn.addEventListener("click", () => {
        toggleSave(text);
        renderSaved();
      });
      li.append(p, btn);
      el.savedList.append(li);
    });
  }

  function setView(view) {
    state.view = view;
    el.tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.view === view)));
    const showSaved = view === "saved";
    el.cardView.hidden = showSaved;
    el.savedView.hidden = !showSaved;
    if (showSaved) {
      renderSaved();
    } else {
      state.current = todaysItem(view);
      state.isToday = true;
      renderCard();
    }
  }

  // ---------- Share ----------
  async function share(text) {
    const message = text + "\n\n— Daily Bloom \u{1F338}";
    if (navigator.share) {
      try {
        await navigator.share({ text: message });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(message);
      showToast("Copied to clipboard");
    } catch (_) {
      showToast("Sharing isn't available here");
    }
  }

  let toastTimer;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 1800);
  }

  // ---------- Events ----------
  el.tabs.forEach((t) => t.addEventListener("click", () => setView(t.dataset.view)));

  el.btnNew.addEventListener("click", () => {
    state.current = randomItem(state.view, state.current);
    state.isToday = false;
    renderCard();
  });

  el.btnToday.addEventListener("click", () => setView(state.view));

  el.btnSave.addEventListener("click", () => {
    toggleSave(state.current);
    updateSaveButton();
  });

  el.btnShare.addEventListener("click", () => share(state.current));

  // When the app is reopened on a new day, show the new day's content.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && new Date().toDateString() !== state.dayKey) {
      renderDate();
      if (state.view !== "saved") setView(state.view);
    }
  });

  // ---------- Start ----------
  renderDate();
  setView("affirmation");

  // Offline support: only register on secure origins.
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* app still works online */ });
  }
})();
