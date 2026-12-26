/* MOON premium interaction layer — progressive enhancement, no extra libraries. */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const app = document.getElementById("app");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = reducedMotionQuery.matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const THEME_KEY = "moon-theme";
  const safeStore = {
    get(key) { try { return window.localStorage.getItem(key); } catch (_) { return null; } },
    set(key, value) { try { window.localStorage.setItem(key, value); } catch (_) {} }
  };
  let commandOpen = false;
  let revealObserver = null;
  let cursorRing = null;
  let cursorDot = null;
  let lastDrop = { x: 0, y: 0, time: 0 };
  let scrollTicking = false;
  let themeTransitioning = false;
  let cursorTargetX = 0;
  let cursorTargetY = 0;
  let cursorX = 0;
  let cursorY = 0;
  let cursorFrame = null;
  let cursorHasMoved = false;
  let paletteStudioOpen = false;
  let activePalette = "moon";
  let paletteTransitioning = false;
  let languageTransitioning = false;
  let activeTextTarget = null;
  let paletteReturnFocus = null;
  let commandReturnFocus = null;
  let enhancementFrame = null;

  reducedMotionQuery.addEventListener?.("change", (event) => {
    reducedMotion = event.matches;
    if (!reducedMotion) return;
    document.querySelectorAll(".moon-coffee-spill").forEach((overlay) => overlay.remove());
    root.classList.remove("moon-theme-changing", "moon-language-changing");
    themeTransitioning = false;
    paletteTransitioning = false;
    languageTransitioning = false;
  });
  const PALETTE_KEY = "moon-palette";
  const GLASS_KEY = "moon-glass-morphism";
  let glassEnabled = true;
  let glassTransitionTimer = 0;
  function applyGlass(enabled, persist) {
    const next = Boolean(enabled);
    const animate = Boolean(persist && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (animate) {
      root.classList.add("moon-glass-animating");
      window.clearTimeout(glassTransitionTimer);
    }
    glassEnabled = next;
    root.classList.toggle("moon-glass-enabled", glassEnabled);
    root.classList.toggle("moon-glass-disabled", !glassEnabled);
    root.dataset.moonGlass = glassEnabled ? "on" : "off";
    if (persist) safeStore.set(GLASS_KEY, glassEnabled ? "on" : "off");
    const control = document.querySelector("[data-moon-glass-toggle]");
    if (control) {
      control.setAttribute("aria-pressed", String(glassEnabled));
      control.classList.toggle("is-on", glassEnabled);
      const label = control.querySelector("[data-moon-glass-state]");
      if (label) label.textContent = glassEnabled ? "ON" : "OFF";
    }
    if (animate) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        glassTransitionTimer = window.setTimeout(() => root.classList.remove("moon-glass-animating"), 520);
      }));
    }
  }
  const PALETTES = [
    { id: "moon", name: "Moonlight", note: "Linen · copper · warm ivory" },
    { id: "espresso", name: "Espresso", note: "Coffee · caramel · cocoa" },
    { id: "matcha", name: "Matcha", note: "Sage · oat · olive" },
    { id: "rosewood", name: "Rosewood", note: "Dusty rose · clay · cream" },
    { id: "blue-hour", name: "Blue Hour", note: "Ink blue · mist · silver" }
  ];

  function currentTheme() {
    return body.classList.contains("moon-dark");
  }

  function applyTheme(isDark, persist) {
    body.classList.toggle("moon-dark", Boolean(isDark));
    root.dataset.moonTheme = isDark ? "dark" : "light";
    document.querySelectorAll("[data-moon-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", String(Boolean(isDark)));
      button.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      const icon = button.querySelector(".moon-theme-icon");
      const label = button.querySelector(".moon-theme-label");
      if (icon) icon.textContent = isDark ? "☼" : "☾";
      if (label) label.textContent = isDark ? "DAY MODE" : "NIGHT MODE";
    });
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const colour = window.getComputedStyle(body).getPropertyValue("--paper").trim();
      themeMeta.setAttribute("content", colour || (isDark ? "#171a17" : "#f6f3ed"));
    }
    if (persist) safeStore.set(THEME_KEY, isDark ? "dark" : "light");
  }

  function createThemeToggle() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "moon-theme-toggle";
    button.setAttribute("data-moon-theme-toggle", "");
    button.setAttribute("aria-pressed", String(currentTheme()));
    button.innerHTML = '<span class="moon-theme-icon" aria-hidden="true">☾</span><span class="moon-theme-label">NIGHT MODE</span>';
    return button;
  }

  function addThemeControls() {
    const publicHeader = document.querySelector(".header-right");
    if (publicHeader && !publicHeader.querySelector("[data-moon-theme-toggle]")) {
      const toggle = createThemeToggle();
      const mobile = publicHeader.querySelector(".mobile-toggle");
      if (mobile) publicHeader.insertBefore(toggle, mobile);
      else publicHeader.appendChild(toggle);
    }
    addPaletteTrigger(publicHeader);

    const adminUser = document.querySelector(".admin-user");
    if (adminUser && !adminUser.querySelector("[data-moon-theme-toggle]")) {
      const toggle = createThemeToggle();
      const signOut = adminUser.querySelector('[data-action="sign-out"]');
      if (signOut) adminUser.insertBefore(toggle, signOut);
      else adminUser.appendChild(toggle);
    }
    addPaletteTrigger(adminUser);

    const loginCard = document.querySelector(".login-form-card");
    if (loginCard && !loginCard.querySelector("[data-moon-theme-toggle]")) {
      loginCard.insertBefore(createThemeToggle(), loginCard.firstChild);
    }
    addPaletteTrigger(loginCard);
  }

  function addProgressBar() {
    if (document.querySelector(".moon-reading-progress")) return;
    const track = document.createElement("div");
    track.className = "moon-reading-progress";
    track.setAttribute("aria-hidden", "true");
    track.innerHTML = '<span class="moon-reading-progress-fill"></span>';
    body.appendChild(track);
  }

  function addCursor() {
    if (!finePointer || reducedMotion || document.querySelector(".moon-cursor-orbit")) return;
    cursorRing = document.createElement("span");
    cursorRing.className = "moon-cursor-orbit";
    cursorRing.dataset.kind = "default";
    cursorRing.dataset.label = "";
    cursorRing.setAttribute("aria-hidden", "true");
    cursorDot = document.createElement("span");
    cursorDot.className = "moon-cursor-dot";
    cursorDot.setAttribute("aria-hidden", "true");
    body.append(cursorRing, cursorDot);
    body.classList.add("moon-fine-pointer");
  }

  function addBackToTop() {
    if (window.matchMedia("(max-width: 760px)").matches) return;
    if (document.querySelector(".moon-back-top")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "moon-back-top";
    button.setAttribute("aria-label", "Back to top");
    button.title = "Back to top";
    button.innerHTML = '<span aria-hidden="true">↑</span>';
    button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));
    body.appendChild(button);
  }

  function addAdminUtility() {
    const content = document.querySelector(".admin-content");
    if (!content || content.querySelector(".moon-admin-utility")) return;
    const utility = document.createElement("div");
    utility.className = "moon-admin-utility";
    utility.innerHTML = '<div class="moon-admin-status"><span class="moon-live-dot"></span><span>MOON CONTROL</span><i></i><span>Content workspace</span></div><button type="button" data-moon-open-command class="moon-shortcut" aria-haspopup="dialog" aria-controls="moon-command-dialog">⌘ K <span>Quick jump</span></button>';
    content.insertBefore(utility, content.firstChild);

    const quick = document.createElement("div");
    quick.className = "moon-admin-quick-actions";
    quick.innerHTML = '<span class="moon-quick-label">QUICK CREATE</span><button type="button" data-action="new-item">＋ Menu item</button><button type="button" data-action="new-offer">＋ Offer</button><button type="button" data-action="new-promo-code">＋ Discount code</button><a href="/" target="_blank" rel="noopener noreferrer">View public site ↗</a>';
    utility.insertAdjacentElement("afterend", quick);
  }

  function setupRevealObserver() {
    if (!("IntersectionObserver" in window)) return;
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("moon-revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    }
    const selectors = ".page-hero,.section-head,.product-card,.offer-card,.promo-code-card,.story-grid,.visit-band,.admin-card,.metric-card,.admin-welcome,.login-form-card,.empty-state";
    document.querySelectorAll(selectors).forEach((element, index) => {
      if (element.dataset.moonReveal) return;
      element.dataset.moonReveal = "1";
      element.classList.add("moon-reveal");
      const parent = element.parentElement;
      if (parent && (parent.classList.contains("product-grid") || parent.classList.contains("offer-grid") || parent.classList.contains("admin-metrics"))) {
        element.style.setProperty("--moon-reveal-delay", ((index % 5) * 55) + "ms");
      }
      if (reducedMotion) element.classList.add("moon-revealed");
      else revealObserver.observe(element);
    });
  }

  function setupInteractionTargets() {
    document.querySelectorAll(".button,.header-cta,.admin-nav button,.mobile-admin-head button").forEach((element) => {
      element.classList.add("moon-magnetic");
    });
    document.querySelectorAll(".product-card,.offer-card,.promo-code-card,.metric-card,.hero-visual").forEach((element) => {
      element.classList.add("moon-tilt");
    });
    document.querySelectorAll(".site-header,.admin-topbar").forEach((element) => element.classList.add("moon-glass"));
  }

  const INTERACTIVE_COPY = "h1,h2,h3,p,.eyebrow,.main-nav a,.header-cta,.text-link,.footer-col a,.admin-nav button,.admin-table td,.button,.moon-breadcrumb";
  function setupInteractiveCopy() {
    const pendingSelectors = INTERACTIVE_COPY.split(",")
      .map((selector) => selector.trim() + ":not(.moon-interactive-copy)")
      .join(",");
    document.querySelectorAll(pendingSelectors).forEach((element) => {
      if (element.closest(".moon-brew-cup,.moon-cup-loader,svg,code,pre,.product-card")) return;
      element.classList.add("moon-interactive-copy");
    });
  }

  function syncEnhancements() {
    const admin=document.querySelector(".admin-shell,.login-screen");
    if(admin){
      commandOpen=false;
      paletteStudioOpen=false;
      document.querySelectorAll(".moon-command-overlay,.moon-palette-overlay,.moon-reading-progress,.moon-back-top,.moon-cursor-orbit,.moon-cursor-dot,.moon-cursor-drop,.moon-admin-utility").forEach(element=>element.remove());
      document.querySelectorAll(".moon-interactive-copy,.moon-reveal,.moon-magnetic,.moon-tilt,.moon-tilt-active,.moon-glass,.moon-text-hot").forEach(element=>{
        element.classList.remove("moon-interactive-copy","moon-reveal","moon-revealed","moon-magnetic","moon-tilt","moon-tilt-active","moon-glass","moon-text-hot");
        ["--moon-copy-x","--moon-mx","--moon-my","--moon-rx","--moon-ry"].forEach(property=>element.style.removeProperty(property));
      });
      body.classList.remove("moon-cursor-hot","moon-text-cursor","moon-theme-changing");
      return;
    }
    addThemeControls();
    addProgressBar();
    addBackToTop();
    addCursor();
    addAdminUtility();
    setupRevealObserver();
    setupInteractionTargets();
    setupInteractiveCopy();
    applyTheme(currentTheme(), false);
    if (typeof window.MOON_LOCALIZE === "function") window.MOON_LOCALIZE(document.body);
    updateScrollUI();
  }

  let lastScrollY = 0;
  function updateScrollUI() {
    const currentScrollY = window.scrollY;
    const scrollDelta = currentScrollY - lastScrollY;
    if (window.innerWidth <= 760) {
      if (currentScrollY > 120 && scrollDelta > 3) body.classList.add("moon-header-hidden");
      else if (scrollDelta < -3 || currentScrollY < 70) body.classList.remove("moon-header-hidden");
    } else body.classList.remove("moon-header-hidden");
    lastScrollY = currentScrollY;
    const documentHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / documentHeight));
    const fill = document.querySelector(".moon-reading-progress-fill");
    if (fill) fill.style.transform = "scaleX(" + progress + ")";
    const backTop = document.querySelector(".moon-back-top");
    if (backTop) backTop.classList.toggle("is-visible", window.scrollY > 550);
    scrollTicking = false;
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollUI);
  }


  function addDrinkScatter(overlay, originX, originY, count = 30) {
    const span = Math.hypot(window.innerWidth, window.innerHeight) * 0.62;
    for (let i = 0; i < count; i++) {
      const angle = ((i / count) * Math.PI * 2) + (i % 3) * 0.11;
      const ring = 0.34 + (((i * 7) % 13) / 12) * 0.66;
      const distance = span * ring;
      const drop = document.createElement("i");
      drop.className = "moon-spill-drop scatter-drop drop-" + ((i % 10) + 1);
      drop.style.setProperty("--dx", Math.round(Math.cos(angle) * distance) + "px");
      drop.style.setProperty("--dy", Math.round(Math.sin(angle) * distance) + "px");
      drop.style.setProperty("--rot", Math.round(((i * 47) % 260) - 130) + "deg");
      drop.style.setProperty("--scale", (0.42 + ((i * 3) % 8) * 0.12).toFixed(2));
      drop.style.setProperty("--delay", ((i % 6) * 0.018).toFixed(3) + "s");
      drop.style.setProperty("--drop-x", originX + "px");
      drop.style.setProperty("--drop-y", originY + "px");
      overlay.appendChild(drop);
    }
  }

  function spillThemeTransition(button, x, y) {
    if (themeTransitioning || paletteTransitioning || languageTransitioning) return;
    const targetDark = !currentTheme();
    if (reducedMotion) {
      applyTheme(targetDark, true);
      return;
    }
    const rect = button ? button.getBoundingClientRect() : { left: x, top: y, width: 0, height: 0 };
    const originX = Number.isFinite(x) ? x : rect.left + rect.width / 2;
    const originY = Number.isFinite(y) ? y : rect.top + rect.height / 2;
    const overlay = document.createElement("div");
    overlay.className = "moon-coffee-spill " + (targetDark ? "to-dark" : "to-light");
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.setProperty("--spill-x", originX + "px");
    overlay.style.setProperty("--spill-y", originY + "px");
    const ripple = document.createElement("span");
    ripple.className = "moon-spill-ripple";
    overlay.appendChild(ripple);
    addDrinkScatter(overlay, originX, originY, 30);
    themeTransitioning = true;
    root.classList.add("moon-theme-changing");
    body.appendChild(overlay);
    window.requestAnimationFrame(() => overlay.classList.add("is-spilling"));
    window.setTimeout(() => applyTheme(targetDark, true), 460);
    window.setTimeout(() => overlay.classList.add("is-fading"), 940);
    window.setTimeout(() => {
      overlay.remove();
      root.classList.remove("moon-theme-changing");
      themeTransitioning = false;
    }, 1360);
  }

  function drinkLanguageTransition(button, onReveal, kind = "language") {
    if (typeof onReveal !== "function" || languageTransitioning || themeTransitioning || paletteTransitioning) return;
    if (reducedMotion) {
      onReveal();
      return;
    }
    const rect = button ? button.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const overlay = document.createElement("div");
    overlay.className = "moon-coffee-spill moon-language-transition to-language";
    overlay.dataset.transitionKind = kind;
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.setProperty("--spill-x", x + "px");
    overlay.style.setProperty("--spill-y", y + "px");
    const ripple = document.createElement("span");
    ripple.className = "moon-spill-ripple";
    overlay.appendChild(ripple);
    addDrinkScatter(overlay, x, y, finePointer ? 26 : 12);
    languageTransitioning = true;
    root.classList.add("moon-language-changing");
    body.appendChild(overlay);
    window.requestAnimationFrame(() => overlay.classList.add("is-spilling"));
    window.setTimeout(() => {
      onReveal();
      if (typeof window.MOON_LOCALIZE === "function") window.MOON_LOCALIZE(document.body);
    }, 340);
    window.setTimeout(() => overlay.classList.add("is-fading"), 700);
    window.setTimeout(() => {
      overlay.remove();
      root.classList.remove("moon-language-changing");
      languageTransitioning = false;
    }, 1080);
  }
  window.MOON_DRINK_TRANSITION = drinkLanguageTransition;

  function createPaletteTrigger() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "moon-palette-trigger";
    button.setAttribute("data-moon-open-palettes", "");
    button.setAttribute("aria-label", "Open theme studio");
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "moon-palette-dialog");
    button.innerHTML = '<span class="moon-palette-trigger-art" aria-hidden="true"><i></i><i></i><i></i></span><span class="moon-palette-trigger-label">THEMES</span>';
    return button;
  }

  function addPaletteTrigger(container) {
    if (!container || container.querySelector("[data-moon-open-palettes]")) return;
    const toggle = container.querySelector("[data-moon-theme-toggle]");
    if (toggle) toggle.insertAdjacentElement("afterend", createPaletteTrigger());
  }

  function createPaletteStudio() {
    if (document.querySelector(".moon-palette-overlay")) return;
    const overlay = document.createElement("div");
    overlay.className = "moon-palette-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = '<section id="moon-palette-dialog" class="moon-palette-dialog" role="dialog" aria-modal="true" aria-labelledby="moon-palette-title" tabindex="-1"><div class="moon-palette-topline"><span class="moon-palette-kicker">MOON / APPEARANCE STUDIO</span><button type="button" class="moon-palette-close" aria-label="Close theme studio">×</button></div><div class="moon-palette-title-row"><div><h2 id="moon-palette-title">Set the <em>mood.</em></h2><p>Choose a colour story, then switch between day and night. Your preference is saved on this device.</p></div><span class="moon-palette-moon" aria-hidden="true">◐</span></div><div class="moon-palette-presets" role="group" aria-label="Colour palette presets"></div><div class="moon-palette-mode-row"><span>LIGHTING</span><div class="moon-palette-mode" role="group" aria-label="Light or dark appearance"><button type="button" data-moon-mode="light">☼ <span>Day</span></button><button type="button" data-moon-mode="dark">☾ <span>Night</span></button></div></div><div class="moon-palette-glass-row"><div><strong>GLASS MORPHISM</strong><small>Soft translucent surfaces, tuned to your theme.</small></div><button type="button" class="moon-glass-toggle" data-moon-glass-toggle aria-pressed="true"><i></i><span data-moon-glass-state>ON</span></button></div><div class="moon-palette-foot"><span>PERSONALISE YOUR MOON</span><span>LOCAL PREFERENCE · NO ACCOUNT NEEDED</span></div></section>';
    body.appendChild(overlay);
    addChristmasControls(overlay);
    overlay.addEventListener("click", (event) => {
      const glassToggle = event.target.closest("[data-moon-glass-toggle]");
      if (glassToggle) { applyGlass(!glassEnabled, true); return; }
      if (event.target === overlay || event.target.closest(".moon-palette-close")) closePaletteStudio();
    });
    overlay.querySelector(".moon-palette-presets").addEventListener("click", (event) => {
      const choice = event.target.closest("[data-moon-palette-choice]");
      if (!choice) return;
      const palette = choice.dataset.moonPaletteChoice;
      closePaletteStudio();
      paletteTransition(palette, choice);
    });
    overlay.querySelector(".moon-palette-mode").addEventListener("click", (event) => {
      const button = event.target.closest("[data-moon-mode]");
      if (!button) return;
      const targetDark = button.dataset.moonMode === "dark";
      closePaletteStudio();
      if (targetDark !== currentTheme()) spillThemeTransition(button, window.innerWidth * 0.5, window.innerHeight * 0.35);
    });
  }

  function addChristmasControls(overlay) {
    let prefs = { on: true, level: "medium", golems: true, play: true, frost: true, intro: true, calm: false };
    try { Object.assign(prefs, JSON.parse(localStorage.getItem("moon-xmas-prefs"))); } catch {}
    const box = document.createElement("div");
    box.className = "moon-xmas-settings";
    const chip = (key, value, en, arabic) => `<button type="button" data-k="${key}" data-v="${value}"><span lang="en">${en}</span><span lang="ar">${arabic}</span></button>`;
    box.innerHTML = `<strong><span lang="en">CHRISTMAS</span><span lang="ar">الكريسماس</span></strong><div>${chip("on", "", "Christmas mode", "وضع الكريسماس")}</div><div data-sub>${chip("level", "low", "Low snow", "ثلج خفيف")}${chip("level", "medium", "Medium", "متوسط")}${chip("level", "high", "High", "كثيف")}</div><div data-sub>${chip("golems", "", "Snowmen", "رجل الثلج")}${chip("play", "", "Snowball play", "كرات الثلج")}${chip("frost", "", "Frost", "الصقيع")}${chip("intro", "", "Icy intro", "مقدمة مثلجة")}${chip("calm", "", "Calm motion", "حركة هادئة")}<button type="button" data-tour><span lang="en">How to play</span><span lang="ar">إزاي تلعب</span></button></div>`;
    const paint = () => {
      box.querySelectorAll("button[data-k]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v ? prefs[b.dataset.k] === b.dataset.v : prefs[b.dataset.k])));
      box.querySelectorAll("[data-sub]").forEach((row) => { row.hidden = !prefs.on; });
    };
    box.addEventListener("click", (event) => {
      const b = event.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-tour")) { overlay.querySelector(".moon-palette-close").click(); window.dispatchEvent(new Event("moon-xmas-tour")); return; }
      prefs[b.dataset.k] = b.dataset.v || !prefs[b.dataset.k];
      window.dispatchEvent(new CustomEvent("moon-xmas-prefs", { detail: prefs }));
      paint();
    });
    paint();
    const dialog = overlay.querySelector(".moon-palette-dialog");
    dialog.insertBefore(box, dialog.lastElementChild);
  }

  function renderPaletteStudio() {
    const overlay = document.querySelector(".moon-palette-overlay");
    if (!overlay) return;
    const choices = overlay.querySelector(".moon-palette-presets");
    choices.innerHTML = "";
    PALETTES.forEach((palette) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "moon-palette-option" + (activePalette === palette.id ? " is-selected" : "");
      button.dataset.moonPaletteChoice = palette.id;
      button.setAttribute("aria-pressed", String(activePalette === palette.id));
      const preview = document.createElement("span");
      preview.className = "moon-palette-preview palette-" + palette.id;
      preview.setAttribute("aria-hidden", "true");
      preview.innerHTML = "<i></i><i></i><i></i>";
      const name = document.createElement("span");
      name.className = "moon-palette-name";
      name.textContent = palette.name;
      const note = document.createElement("small");
      note.textContent = palette.note;
      const check = document.createElement("span");
      check.className = "moon-palette-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";
      button.append(preview, name, note, check);
      choices.appendChild(button);
    });
    const glassToggle = overlay.querySelector("[data-moon-glass-toggle]");
    if (glassToggle) {
      glassToggle.setAttribute("aria-pressed", String(glassEnabled));
      glassToggle.classList.toggle("is-on", glassEnabled);
      const label = glassToggle.querySelector("[data-moon-glass-state]");
      if (label) label.textContent = glassEnabled ? "ON" : "OFF";
    }
    overlay.querySelectorAll("[data-moon-mode]").forEach((button) => {
      const selected = button.dataset.moonMode === (currentTheme() ? "dark" : "light");
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    document.querySelectorAll("[data-moon-open-palettes]").forEach((button) => {
      button.setAttribute("aria-expanded", String(paletteStudioOpen));
      const name = PALETTES.find((item) => item.id === activePalette)?.name || "Moonlight";
      button.setAttribute("aria-label", "Open theme studio. Current palette: " + name);
    });
  }

  function openPaletteStudio() {
    const returnTarget = commandOpen ? commandReturnFocus : document.activeElement;
    if (commandOpen) closeCommandPalette({ restoreFocus: false });
    createPaletteStudio();
    const overlay = document.querySelector(".moon-palette-overlay");
    if (!overlay) return;
    paletteReturnFocus = returnTarget instanceof HTMLElement ? returnTarget : null;
    renderPaletteStudio();
    paletteStudioOpen = true;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(() => overlay.querySelector(".moon-palette-dialog")?.focus());
  }

  function closePaletteStudio(options = {}) {
    const overlay = document.querySelector(".moon-palette-overlay");
    if (!overlay) return;
    const restoreFocus = options.restoreFocus !== false;
    const returnTarget = paletteReturnFocus;
    paletteReturnFocus = null;
    paletteStudioOpen = false;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    renderPaletteStudio();
    if (restoreFocus && returnTarget?.isConnected) {
      window.requestAnimationFrame(() => {
        try { returnTarget.focus({ preventScroll: true }); }
        catch (_) { returnTarget.focus(); }
      });
    }
  }

  function applyPalette(palette, persist) {
    const valid = PALETTES.some((item) => item.id === palette);
    activePalette = valid ? palette : "moon";
    body.dataset.moonPalette = activePalette;
    root.dataset.moonPalette = activePalette;
    if (persist) safeStore.set(PALETTE_KEY, activePalette);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const colour = window.getComputedStyle(body).getPropertyValue("--paper").trim();
      themeMeta.setAttribute("content", colour || (currentTheme() ? "#171a17" : "#f6f3ed"));
    }
    renderPaletteStudio();
  }

  function paletteTransition(palette, button) {
    if (themeTransitioning || paletteTransitioning || languageTransitioning || !PALETTES.some((item) => item.id === palette)) return;
    if (palette === activePalette) {
      applyPalette(palette, true);
      return;
    }
    if (reducedMotion) {
      applyPalette(palette, true);
      return;
    }
    const rect = button ? button.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const overlay = document.createElement("div");
    overlay.className = "moon-coffee-spill to-palette";
    overlay.dataset.palette = palette;
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.setProperty("--spill-x", x + "px");
    overlay.style.setProperty("--spill-y", y + "px");
    const ripple = document.createElement("span");
    ripple.className = "moon-spill-ripple";
    overlay.appendChild(ripple);
    addDrinkScatter(overlay, x, y, 30);
    themeTransitioning = true;
    paletteTransitioning = true;
    root.classList.add("moon-theme-changing");
    body.appendChild(overlay);
    window.requestAnimationFrame(() => overlay.classList.add("is-spilling"));
    window.setTimeout(() => applyPalette(palette, true), 460);
    window.setTimeout(() => overlay.classList.add("is-fading"), 940);
    window.setTimeout(() => {
      overlay.remove();
      root.classList.remove("moon-theme-changing");
      themeTransitioning = false;
      paletteTransitioning = false;
    }, 1360);
  }

  function createCommandPalette() {
    if (document.querySelector(".moon-command-overlay")) return;
    const overlay = document.createElement("div");
    overlay.className = "moon-command-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = '<section id="moon-command-dialog" class="moon-command-dialog" role="dialog" aria-modal="true" aria-labelledby="moon-command-title" tabindex="-1"><div class="moon-command-heading"><div><span class="eyebrow">QUICK NAVIGATION</span><h2 id="moon-command-title">Where to, <em>moonlighter?</em></h2></div><button type="button" class="moon-command-close" aria-label="Close shortcuts">×</button></div><label class="moon-command-search"><span aria-hidden="true">⌕</span><input type="search" autocomplete="off" placeholder="Search pages or admin tools…" aria-label="Search navigation"><kbd>ESC</kbd></label><div class="moon-command-results" role="listbox" aria-label="Navigation results"></div><div class="moon-command-footer"><span><kbd>↑</kbd><kbd>↓</kbd> Browse</span><span><kbd>ENTER</kbd> Open destination</span><span>MOON CONTROL + PUBLIC SITE</span></div></section>';
    body.appendChild(overlay);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay || event.target.closest(".moon-command-close")) closeCommandPalette();
    });
    overlay.querySelector("input").addEventListener("input", renderCommandOptions);
    overlay.querySelector("input").addEventListener("keydown", onCommandKeydown);
  }

  function commandItems() {
    const publicItems = [
      ["Home", "Homepage", "/", "⌂"],
      ["Menu", "Coffee, drinks and food", "/menu", "☕"],
      ["Offers", "Seasonal promotions and codes", "/offers", "✳"],
      ["Our story", "About MOON Café", "/about", "◐"],
      ["Visit", "Location, opening hours and contact", "/visit", "↗"],
      ["MOON Control", "Private staff sign-in", "/moon-control", "⌘"]
    ];
    const adminItems = [
      ["Overview", "Control centre", "/moon-control", "⌂"],
      ["Menu management", "Items, prices, sizes and categories", "/moon-control/menu", "☕"],
      ["Offers & promotions", "Publish and schedule offers", "/moon-control/offers", "✳"],
      ["Discount codes", "Create and manage codes", "/moon-control/codes", "%"],
      ["Brand & appearance", "Logo, colour palette and identity", "/moon-control/branding", "◐"],
      ["Pages & content", "Homepage, café details and copy", "/moon-control/content", "✎"],
      ["First-visit tour", "Edit the introduction", "/moon-control/tour", "⌁"],
      ["Access & activity", "Staff roles and audit history", "/moon-control/access", "♙"],
      ["Public website", "Open the customer-facing site", "/", "↗"]
    ];
    return document.querySelector(".admin-shell") ? adminItems : publicItems;
  }

  function renderCommandOptions() {
    const overlay = document.querySelector(".moon-command-overlay");
    if (!overlay) return;
    const input = overlay.querySelector("input");
    const list = overlay.querySelector(".moon-command-results");
    const query = (input.value || "").trim().toLowerCase();
    const items = commandItems().filter((item) => item[0].toLowerCase().includes(query) || item[1].toLowerCase().includes(query) || item[2].toLowerCase().includes(query));
    list.innerHTML = "";
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "moon-command-empty";
      empty.textContent = "No matches. Try another word.";
      list.appendChild(empty);
      return;
    }
    items.forEach((item, index) => {
      const link = document.createElement("a");
      link.href = item[2];
      link.className = "moon-command-option" + (index === 0 ? " is-active" : "");
      link.setAttribute("role", "option");
      link.setAttribute("aria-selected", String(index === 0));
      link.dataset.commandIndex = String(index);
      const icon = document.createElement("span");
      icon.className = "moon-command-icon";
      icon.textContent = item[3];
      const copy = document.createElement("span");
      copy.className = "moon-command-copy";
      const title = document.createElement("strong");
      title.textContent = item[0];
      const detail = document.createElement("small");
      detail.textContent = item[1];
      copy.append(title, detail);
      const arrow = document.createElement("span");
      arrow.className = "moon-command-arrow";
      arrow.textContent = "↗";
      link.append(icon, copy, arrow);
      list.appendChild(link);
    });
    list.querySelector(".moon-command-option")?.scrollIntoView({ block: "nearest" });
  }

  function openCommandPalette() {
    const returnTarget = paletteStudioOpen ? paletteReturnFocus : document.activeElement;
    if (paletteStudioOpen) closePaletteStudio({ restoreFocus: false });
    createCommandPalette();
    const overlay = document.querySelector(".moon-command-overlay");
    if (!overlay) return;
    commandReturnFocus = returnTarget instanceof HTMLElement ? returnTarget : null;
    commandOpen = true;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    const input = overlay.querySelector("input");
    input.value = "";
    renderCommandOptions();
    window.requestAnimationFrame(() => input.focus());
  }

  function closeCommandPalette(options = {}) {
    const overlay = document.querySelector(".moon-command-overlay");
    if (!overlay) return;
    const restoreFocus = options.restoreFocus !== false;
    const returnTarget = commandReturnFocus;
    commandReturnFocus = null;
    commandOpen = false;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    if (restoreFocus && returnTarget?.isConnected) {
      window.requestAnimationFrame(() => {
        try { returnTarget.focus({ preventScroll: true }); }
        catch (_) { returnTarget.focus(); }
      });
    }
  }

  function onCommandKeydown(event) {
    const list = document.querySelector(".moon-command-results");
    const options = list ? Array.from(list.querySelectorAll(".moon-command-option")) : [];
    const activeIndex = options.findIndex((item) => item.classList.contains("is-active"));
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!options.length) return;
      const next = event.key === "ArrowDown" ? (activeIndex + 1) % options.length : (activeIndex - 1 + options.length) % options.length;
      options.forEach((item, index) => {
        item.classList.toggle("is-active", index === next);
        item.setAttribute("aria-selected", String(index === next));
      });
      options[next].scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && options.length) {
      event.preventDefault();
      options[Math.max(0, activeIndex)].click();
    } else if (event.key === "Escape") {
      closeCommandPalette();
    }
  }

  function spawnCursorDrop(x, y) {
    const now = Date.now();
    const dx = x - lastDrop.x;
    const dy = y - lastDrop.y;
    if (now - lastDrop.time < 55 || Math.hypot(dx, dy) < 66) return;
    lastDrop = { x: x, y: y, time: now };
    const drop = document.createElement("span");
    drop.className = "moon-cursor-drop";
    drop.style.left = x + "px";
    drop.style.top = y + "px";
    body.appendChild(drop);
    window.setTimeout(() => drop.remove(), 650);
  }

  function addKeyboardHints() {
    document.querySelectorAll(".header-cta:not([data-moon-hinted]),.admin-nav button:not([data-moon-hinted])").forEach((element) => {
      element.dataset.moonHinted = "1";
      element.setAttribute("data-moon-interactive", "");
    });
  }

  document.addEventListener("click", (event) => {
    const skipLoader = event.target.closest("[data-moon-skip-loader]");
    if (skipLoader) {
      event.preventDefault();
      if (typeof window.MOON_SKIP_INTRO === "function") window.MOON_SKIP_INTRO();
      else document.documentElement.dataset.moonSkipIntro = "1";
      return;
    }
    if (event.target.closest("[data-moon-print-menu]")) {
      event.preventDefault();
      window.print();
      return;
    }
    const themeButton = event.target.closest("[data-moon-theme-toggle]");
    if (themeButton) {
      event.preventDefault();
      const rect = themeButton.getBoundingClientRect();
      spillThemeTransition(themeButton, rect.left + rect.width / 2, rect.top + rect.height / 2);
      return;
    }
    if (event.target.closest("[data-moon-open-palettes]")) {
      event.preventDefault();
      if (paletteStudioOpen) closePaletteStudio();
      else openPaletteStudio();
      return;
    }
    if (event.target.closest("[data-moon-open-command]")) {
      event.preventDefault();
      openCommandPalette();
      return;
    }
  });

  document.addEventListener("click", (event) => {
    if (commandOpen && event.target.closest(".moon-command-option")) closeCommandPalette({ restoreFocus: false });
  });

  document.addEventListener("pointerover", (event) => {
    const element = event.target.closest?.(".moon-interactive-copy");
    if (element) element.classList.add("is-copy-active");
  }, { passive: true });

  document.addEventListener("pointerout", (event) => {
    const element = event.target.closest?.(".moon-interactive-copy");
    if (!element || (event.relatedTarget && element.contains(event.relatedTarget))) return;
    element.classList.remove("is-copy-active");
  }, { passive: true });

  let copyPointerFrame = null;
  let pendingCopyPointer = null;
  document.addEventListener("pointermove", (event) => {
    if (!finePointer) return;
    const element = event.target.closest?.(".moon-interactive-copy");
    if (!element) return;
    pendingCopyPointer = { element, x: event.clientX, y: event.clientY };
    if (copyPointerFrame !== null) return;
    copyPointerFrame = window.requestAnimationFrame(() => {
      copyPointerFrame = null;
      const point = pendingCopyPointer;
      pendingCopyPointer = null;
      if (!point || !point.element.isConnected || !point.element.matches(":hover")) return;
      const rect = point.element.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((point.x - rect.left) / Math.max(1, rect.width)) * 100));
      point.element.style.setProperty("--moon-copy-x", x.toFixed(1) + "%");
    });
  }, { passive: true });

  document.addEventListener("keydown", (event) => {
    if(document.querySelector(".admin-shell,.login-screen"))return;
    if (event.key === "Tab" && (paletteStudioOpen || commandOpen)) {
      const dialog = document.querySelector(paletteStudioOpen ? ".moon-palette-dialog" : ".moon-command-dialog");
      const focusable = dialog ? Array.from(dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'))
        .filter((element) => !element.hidden && element.getClientRects().length) : [];
      if (!dialog || !focusable.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (commandOpen) closeCommandPalette();
      else openCommandPalette();
    } else if (event.key === "Escape" && paletteStudioOpen) {
      closePaletteStudio();
    } else if (event.key === "Escape" && commandOpen) {
      closeCommandPalette();
    } else if (event.key === "/" && !commandOpen && !paletteStudioOpen && !/input|textarea|select/i.test(event.target.tagName) && !event.target.isContentEditable) {
      event.preventDefault();
      openCommandPalette();
    }
  });

  function animateCursorRing() {
    cursorFrame = null;
    if (!cursorRing || !cursorHasMoved) return;
    cursorX += (cursorTargetX - cursorX) * 0.17;
    cursorY += (cursorTargetY - cursorY) * 0.17;
    const dx = cursorTargetX - cursorX;
    const dy = cursorTargetY - cursorY;
    if (Math.abs(dx) + Math.abs(dy) < 0.55) {
      cursorX = cursorTargetX;
      cursorY = cursorTargetY;
    }
    cursorRing.style.transform = "translate3d(" + cursorX + "px," + cursorY + "px,0)";
    if (Math.abs(cursorTargetX - cursorX) + Math.abs(cursorTargetY - cursorY) >= 0.55) {
      cursorFrame = window.requestAnimationFrame(animateCursorRing);
    }
  }

  function spawnCursorRipple(x, y) {
    const ripple = document.createElement("span");
    ripple.className = "moon-cursor-ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.left = x + "px";
    ripple.style.top = y + "px";
    body.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 560);
  }

  document.addEventListener("pointerdown", (event) => {
    if (!finePointer || reducedMotion || event.pointerType === "touch" || document.querySelector(".admin-shell,.login-screen")) return;
    spawnCursorRipple(event.clientX, event.clientY);
  }, { passive: true });

  function processCursorPointerMove(event) {
    if (!finePointer || reducedMotion || event.pointerType === "touch" || document.querySelector(".admin-shell,.login-screen")) return;
    if (cursorRing) {
      if (!cursorHasMoved) {
        cursorX = cursorTargetX = event.clientX;
        cursorY = cursorTargetY = event.clientY;
        cursorHasMoved = true;
        cursorRing.style.transform = "translate3d(" + cursorX + "px," + cursorY + "px,0)";
      } else {
        cursorTargetX = event.clientX;
        cursorTargetY = event.clientY;
        if (!cursorFrame) cursorFrame = window.requestAnimationFrame(animateCursorRing);
      }
    }
    if (cursorDot) cursorDot.style.transform = "translate3d(" + event.clientX + "px," + event.clientY + "px,0)";

    const viewTarget = event.target.closest(".product-card,.offer-card,.promo-code-card,.hero-visual");
    const themeTarget = event.target.closest("[data-moon-theme-toggle],[data-moon-open-palettes]");
    const hot = event.target.closest("a,button,input,select,textarea,[role='button']");
    const textTarget = hot ? null : event.target.closest("h1,h2,h3,p,.eyebrow,.hero-note,.quote-block p,.visit-meta span,.detail-row strong,.footer-col p,.footer-bottom span,.moon-menu-paper-intro span,.moon-menu-edition,.moon-menu-brand strong,.moon-menu-paper-footer span,li,label,blockquote");
    if (activeTextTarget && activeTextTarget !== textTarget) activeTextTarget.classList.remove("moon-text-hot");
    activeTextTarget = textTarget;
    if (activeTextTarget) activeTextTarget.classList.add("moon-text-hot");
    body.classList.toggle("moon-text-cursor", Boolean(textTarget));
    body.classList.toggle("moon-cursor-hot", Boolean(hot || textTarget));
    if (cursorRing) {
      if (themeTarget) {
        cursorRing.dataset.kind = "theme";
        cursorRing.dataset.label = "THEME";
      } else if (textTarget) {
        cursorRing.dataset.kind = "read";
        cursorRing.dataset.label = "READ";
      } else if (viewTarget) {
        cursorRing.dataset.kind = "view";
        cursorRing.dataset.label = "VIEW";
      } else if (hot) {
        cursorRing.dataset.kind = "interactive";
        cursorRing.dataset.label = event.target.closest("a") ? "OPEN" : "TAP";
      } else {
        cursorRing.dataset.kind = "default";
        cursorRing.dataset.label = "";
      }
    }
    spawnCursorDrop(event.clientX, event.clientY);

    const magnetic = event.target.closest(".moon-magnetic");
    if (magnetic) {
      const rect = magnetic.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) / Math.max(1, rect.width / 2);
      const y = (event.clientY - rect.top - rect.height / 2) / Math.max(1, rect.height / 2);
      magnetic.style.setProperty("--moon-mx", (x * 4.5).toFixed(2) + "px");
      magnetic.style.setProperty("--moon-my", (y * 4.5).toFixed(2) + "px");
    }

    const tilt = event.target.closest(".moon-tilt");
    if (tilt) {
      const rect = tilt.getBoundingClientRect();
      const rx = ((event.clientY - rect.top) / Math.max(1, rect.height) - .5) * -3;
      const ry = ((event.clientX - rect.left) / Math.max(1, rect.width) - .5) * 3.5;
      tilt.style.setProperty("--moon-rx", rx.toFixed(2) + "deg");
      tilt.style.setProperty("--moon-ry", ry.toFixed(2) + "deg");
      tilt.classList.add("moon-tilt-active");
    }
  }

  let cursorInteractionFrame = null;
  let pendingCursorInteraction = null;
  document.addEventListener("pointermove", (event) => {
    if (!finePointer || reducedMotion || event.pointerType === "touch") return;
    pendingCursorInteraction = {
      target: event.target,
      clientX: event.clientX,
      clientY: event.clientY,
      pointerType: event.pointerType
    };
    if (cursorInteractionFrame !== null) return;
    cursorInteractionFrame = window.requestAnimationFrame(() => {
      cursorInteractionFrame = null;
      const point = pendingCursorInteraction;
      pendingCursorInteraction = null;
      if (!point || !point.target?.isConnected) return;
      processCursorPointerMove(point);
    });
  }, { passive: true });

  document.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) {
      body.classList.remove("moon-cursor-hot", "moon-text-cursor");
      if (activeTextTarget) activeTextTarget.classList.remove("moon-text-hot");
      activeTextTarget = null;
    } else if (activeTextTarget && !activeTextTarget.contains(event.relatedTarget)) {
      activeTextTarget.classList.remove("moon-text-hot");
      activeTextTarget = null;
      body.classList.remove("moon-text-cursor");
    }
    const previous = event.target.closest(".moon-magnetic,.moon-tilt");
    if (!previous || previous.contains(event.relatedTarget)) return;
    previous.style.removeProperty("--moon-mx");
    previous.style.removeProperty("--moon-my");
    previous.style.removeProperty("--moon-rx");
    previous.style.removeProperty("--moon-ry");
    previous.classList.remove("moon-tilt-active");
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("blur", () => body.classList.remove("moon-cursor-hot"));
  function scheduleSyncEnhancements() {
    if (enhancementFrame !== null) return;
    enhancementFrame = window.requestAnimationFrame(() => {
      enhancementFrame = null;
      syncEnhancements();
    });
  }

  if (app && "MutationObserver" in window) {
    const observer = new MutationObserver(scheduleSyncEnhancements);
    observer.observe(app, { childList: true, subtree: true });
  }

  const savedTheme = safeStore.get(THEME_KEY);
  applyTheme(savedTheme === "dark", false);
  activePalette = safeStore.get(PALETTE_KEY) || "moon";
  applyPalette(activePalette, false);
  applyGlass(safeStore.get(GLASS_KEY) !== "off", false);
  createCommandPalette();
  createPaletteStudio();
  syncEnhancements();
})();