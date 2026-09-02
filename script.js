(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector(".mobile-menu");
  const year = document.getElementById("year");

  if (year) year.textContent = new Date().getFullYear();

  const savedTheme = localStorage.getItem("rancy-theme");
  root.dataset.theme = savedTheme || "dark";

  themeButton?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("rancy-theme", next);
  });

  menuButton?.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  mobileMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
    });
  });

  // ============================================================
  // Reveal animations
  // ============================================================

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    document
      .querySelectorAll(".reveal")
      .forEach((el) => el.classList.add("visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    document
      .querySelectorAll(".reveal")
      .forEach((el) => observer.observe(el));
  }

  // ============================================================
  // Interactive research map
  // ============================================================

  const map = document.querySelector("[data-research-map]");
  const panel = map?.querySelector(".research-map-panel");

  const mapData = {
    core: {
      title: "Reliable AI under uncertainty",
      body:
        "The recurring question across my work: how do we make models robust, interpretable and dependable when data, environments and decisions are uncertain?",
      link: "#research",
      cta: "Explore selected research"
    },

    foundation: {
      title: "Foundation models for event sequences",
      body:
        "Representation learning for structured financial events, temporal behaviour and downstream decisions where uncertainty must be carried through rather than hidden.",
      link: "#projects",
      cta: "See foundation-model work"
    },

    vision: {
      title: "Trustworthy computer vision",
      body:
        "Deepfake detection, explainability, manipulation detection and provenance all ask whether visual evidence can still be trusted when generative models become stronger.",
      link:
        "https://www.techrxiv.org/doi/full/10.36227/techrxiv.174918233.32766378/v1",
      cta: "Read the deepfake paper"
    },

    medical: {
      title: "Medical AI under domain shift",
      body:
        "MRI segmentation work explores what happens when models leave benchmark conditions and encounter lower-resource imaging domains, distribution shift and limited data.",
      link: "https://arxiv.org/abs/2501.04734",
      cta: "Read the MRI paper"
    },

    finance: {
      title: "Financial machine learning",
      body:
        "Covariance estimation, portfolio optimisation, derivatives and time series keep uncertainty explicit: risk is not merely noise around a prediction but part of the object being modelled.",
      link: "#research",
      cta: "Explore finance research"
    },

    scientific: {
      title: "Scientific machine learning",
      body:
        "PINNs and DeepONets let neural networks interact directly with governing equations, connecting my earlier numerical option-pricing work with modern operator learning.",
      link: "#projects",
      cta: "See scientific-ML projects"
    },

    governance: {
      title: "AI safety & governance",
      body:
        "Evaluation, robustness, oversight and governance provide the systems-level frame: not only whether a model works, but whether organisations can understand and manage its risks.",
      link: "#about",
      cta: "See the broader research thread"
    }
  };

  function activateNode(node) {
    if (!map || !panel || !node) return;

    map.classList.add("active");

    map
      .querySelectorAll(".research-node")
      .forEach((n) => n.classList.remove("is-active"));

    node.classList.add("is-active");

    const item = mapData[node.dataset.mapKey];

    if (!item) return;

    const title = panel.querySelector("h3");
    const body = panel.querySelector("p:not(.map-panel-label)");
    const link = panel.querySelector("a");

    if (title) {
      title.textContent = item.title;
    }

    if (body) {
      body.textContent = item.body;
    }

    if (!link) return;

    link.href = item.link;

    link.innerHTML = `
      ${item.cta}
      <span>${item.link.startsWith("http") ? "↗" : "↘"}</span>
    `;

    if (item.link.startsWith("http")) {
      link.target = "_blank";
      link.rel = "noreferrer";
    } else {
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  }

  map?.querySelectorAll(".research-node").forEach((node) => {
    node.addEventListener("mouseenter", () => activateNode(node));
    node.addEventListener("focus", () => activateNode(node));
    node.addEventListener("click", () => activateNode(node));
  });

  // ============================================================
  // Command palette
  // ============================================================

  const palette = document.getElementById("command-palette");
  const commandTrigger = document.querySelector(".command-trigger");
  const commandSearch = document.getElementById("command-search");

  const commandItems = [
    ...document.querySelectorAll("[data-command-item]")
  ];

  const commandEmpty = document.querySelector(".command-empty");

  function openPalette() {
    if (!palette) return;

    palette.classList.add("open");
    palette.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    setTimeout(() => {
      commandSearch?.focus();
    }, 0);
  }

  function closePalette() {
    if (!palette) return;

    palette.classList.remove("open");
    palette.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    if (commandSearch) {
      commandSearch.value = "";
    }

    commandItems.forEach((item) => {
      item.hidden = false;
    });

    if (commandEmpty) {
      commandEmpty.hidden = true;
    }
  }

  function filterCommands() {
    const q = (commandSearch?.value || "")
      .trim()
      .toLowerCase();

    let visible = 0;

    commandItems.forEach((item) => {
      const haystack = `
        ${item.textContent}
        ${item.dataset.search || ""}
      `.toLowerCase();

      const show = haystack.includes(q);

      item.hidden = !show;

      if (show) {
        visible++;
      }
    });

    if (commandEmpty) {
      commandEmpty.hidden = visible > 0;
    }
  }

  commandTrigger?.addEventListener(
    "click",
    openPalette
  );

  document
    .querySelectorAll("[data-command-close]")
    .forEach((el) => {
      el.addEventListener(
        "click",
        closePalette
      );
    });

  commandSearch?.addEventListener(
    "input",
    filterCommands
  );

  commandItems.forEach((item) => {
    item.addEventListener(
      "click",
      closePalette
    );
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    // CMD + K on macOS
    // CTRL + K on Windows/Linux
    if (
      (event.metaKey || event.ctrlKey) &&
      key === "k"
    ) {
      event.preventDefault();

      if (palette?.classList.contains("open")) {
        closePalette();
      } else {
        openPalette();
      }
    }

    // Escape closes palette
    if (
      event.key === "Escape" &&
      palette?.classList.contains("open")
    ) {
      closePalette();
    }
  });
})();