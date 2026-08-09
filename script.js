(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector(".mobile-menu");
  const year = document.getElementById("year");

  if (year) year.textContent = new Date().getFullYear();

  const savedTheme = localStorage.getItem("rancy-theme");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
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

  // Reveal animations
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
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
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }

  // Interactive research map
  const map = document.querySelector("[data-research-map]");
  const panel = map?.querySelector(".research-map-panel");
  const mapData = {
    core: {
      title: "Reliable AI under uncertainty",
      body: "The recurring question across my work: how do we make models robust, interpretable and dependable when data, environments and decisions are uncertain?",
      link: "#research",
      cta: "Explore selected research"
    },
    foundation: {
      title: "Foundation models for event sequences",
      body: "Representation learning for structured financial events, temporal behaviour and downstream decisions where uncertainty must be carried through rather than hidden.",
      link: "#projects",
      cta: "See foundation-model work"
    },
    vision: {
      title: "Trustworthy computer vision",
      body: "Deepfake detection, explainability, manipulation detection and provenance all ask whether visual evidence can still be trusted when generative models become stronger.",
      link: "https://www.techrxiv.org/doi/full/10.36227/techrxiv.174918233.32766378/v1",
      cta: "Read the deepfake paper"
    },
    medical: {
      title: "Medical AI under domain shift",
      body: "MRI segmentation work explores what happens when models leave benchmark conditions and encounter lower-resource imaging domains, distribution shift and limited data.",
      link: "https://arxiv.org/abs/2501.04734",
      cta: "Read the MRI paper"
    },
    finance: {
      title: "Financial machine learning",
      body: "Covariance estimation, portfolio optimisation, derivatives and time series keep uncertainty explicit: risk is not merely noise around a prediction but part of the object being modelled.",
      link: "#research",
      cta: "Explore finance research"
    },
    scientific: {
      title: "Scientific machine learning",
      body: "PINNs and DeepONets let neural networks interact directly with governing equations, connecting my earlier numerical option-pricing work with modern operator learning.",
      link: "#projects",
      cta: "See scientific-ML projects"
    },
    governance: {
      title: "AI safety & governance",
      body: "Evaluation, robustness, oversight and governance provide the systems-level frame: not only whether a model works, but whether organisations can understand and manage its risks.",
      link: "#about",
      cta: "See the broader research thread"
    }
  };

  function activateNode(node) {
    if (!map || !panel || !node) return;
    map.classList.add("active");
    map.querySelectorAll(".research-node").forEach((n) => n.classList.remove("is-active"));
    node.classList.add("is-active");

    const item = mapData[node.dataset.mapKey];
    if (!item) return;
    panel.querySelector("h3").textContent = item.title;
    panel.querySelector("p:not(.map-panel-label)").textContent = item.body;
    const link = panel.querySelector("a");
    link.href = item.link;
    link.innerHTML = `${item.cta} <span>${item.link.startsWith("http") ? "↗" : "↘"}</span>`;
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

  // Command palette
  const palette = document.getElementById("command-palette");
  const commandTrigger = document.querySelector(".command-trigger");
  const commandSearch = document.getElementById("command-search");
  const commandItems = [...document.querySelectorAll("[data-command-item]")];
  const commandEmpty = document.querySelector(".command-empty");

  function openPalette() {
    if (!palette) return;
    palette.classList.add("open");
    palette.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => commandSearch?.focus(), 0);
  }

  function closePalette() {
    if (!palette) return;
    palette.classList.remove("open");
    palette.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (commandSearch) commandSearch.value = "";
    commandItems.forEach((item) => item.hidden = false);
    if (commandEmpty) commandEmpty.hidden = true;
  }

  function filterCommands() {
    const q = (commandSearch?.value || "").trim().toLowerCase();
    let visible = 0;
    commandItems.forEach((item) => {
      const haystack = `${item.textContent} ${item.dataset.search || ""}`.toLowerCase();
      const show = haystack.includes(q);
      item.hidden = !show;
      if (show) visible++;
    });
    if (commandEmpty) commandEmpty.hidden = visible > 0;
  }

  commandTrigger?.addEventListener("click", openPalette);
  document.querySelectorAll("[data-command-close]").forEach((el) => el.addEventListener("click", closePalette));
  commandSearch?.addEventListener("input", filterCommands);
  commandItems.forEach((item) => item.addEventListener("click", closePalette));

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === "k") {
      event.preventDefault();
      palette?.classList.contains("open") ? closePalette() : openPalette();
    }
    if (event.key === "Escape" && palette?.classList.contains("open")) {
      closePalette();
    }
  });

  // Interactive Black–Scholes option-pricing exhibit
  const optionInputs = {
    spot: document.getElementById("spot"),
    strike: document.getElementById("strike"),
    vol: document.getElementById("vol"),
    time: document.getElementById("time"),
    rate: document.getElementById("rate")
  };

  function normalCDF(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    let p = 1 - d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x >= 0 ? p : 1 - p;
  }

  function bsCall(S, K, r, sigma, T) {
    if (T <= 0 || sigma <= 0) return Math.max(S - K, 0);
    const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
    const d2 = d1 - sigma * Math.sqrt(T);
    return S * normalCDF(d1) - K * Math.exp(-r * T) * normalCDF(d2);
  }

  function updateOptionLab() {
    if (!optionInputs.spot) return;
    const S = +optionInputs.spot.value;
    const K = +optionInputs.strike.value;
    const sigma = +optionInputs.vol.value / 100;
    const T = +optionInputs.time.value / 10;
    const r = +optionInputs.rate.value / 100;

    document.getElementById("spot-output").textContent = S.toFixed(0);
    document.getElementById("strike-output").textContent = K.toFixed(0);
    document.getElementById("vol-output").textContent = `${(sigma * 100).toFixed(0)}%`;
    document.getElementById("time-output").textContent = `${T.toFixed(1)} yr`;
    document.getElementById("rate-output").textContent = `${(r * 100).toFixed(1)}%`;

    const price = bsCall(S, K, r, sigma, T);
    document.getElementById("option-price").textContent = `$${price.toFixed(2)}`;

    const path = document.getElementById("option-curve");
    const point = document.getElementById("option-point");
    if (!path || !point) return;

    const minS = Math.max(10, S * .55);
    const maxS = S * 1.45;
    const values = [];
    let maxP = 1;
    for (let i = 0; i <= 60; i++) {
      const s = minS + (maxS - minS) * i / 60;
      const p = bsCall(s, K, r, sigma, T);
      maxP = Math.max(maxP, p);
      values.push([s, p]);
    }
    const x = s => (s - minS) / (maxS - minS) * 500;
    const y = p => 145 - (p / maxP) * 125;
    path.setAttribute("d", values.map((v, i) => `${i ? "L" : "M"} ${x(v[0]).toFixed(1)} ${y(v[1]).toFixed(1)}`).join(" "));
    point.setAttribute("cx", x(S).toFixed(1));
    point.setAttribute("cy", y(price).toFixed(1));
  }

  Object.values(optionInputs).forEach((input) => input?.addEventListener("input", updateOptionLab));
  updateOptionLab();

})();
