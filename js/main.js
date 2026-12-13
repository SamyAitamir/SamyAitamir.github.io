/* =============================================================
   main.js — logique du portfolio (JavaScript vanilla, sans dépendance)

   Rôles :
   1. Charger data/projects.json et générer les cartes projets
   2. Générer des filtres par technologie à partir des données
   3. Navigation mobile (burger) + lien actif au scroll
   4. Petites finitions : année du footer, ombre du header, animations
   ============================================================= */

(function () {
  "use strict";

  /* -------------------------------------------------------------
     0. Petits utilitaires
     ------------------------------------------------------------- */

  const $  = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /**
   * Échappe le HTML : les données viennent d'un JSON éditable à la main,
   * on ne fait jamais confiance à une chaîne qu'on injecte via innerHTML.
   */
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  /** N'autorise que les URLs http(s) ou relatives — évite les `javascript:`. */
  function safeUrl(value) {
    const url = String(value ?? "").trim();
    if (!url) return "";
    if (/^(https?:)?\/\//i.test(url)) return url;
    if (/^(mailto:|\/|\.\/|\.\.\/)/i.test(url) || /^[\w.-]+\//.test(url)) return url;
    return "";
  }

  /* -------------------------------------------------------------
     1. PROJETS — chargement du JSON et rendu des cartes
     ------------------------------------------------------------- */

  const grid        = $("#projectsGrid");
  const filtersWrap = $("#projectFilters");

  const DATA_URL = "data/projects.json";

  let allProjects = [];
  let activeFilter = "*"; // "*" = toutes les technologies

  const ICONS = {
    github: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1.5-4-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    demo: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
  };

  /** Construit le HTML d'une carte projet à partir d'un objet du JSON. */
  function renderCard(project, index) {
    const titre        = escapeHtml(project.titre || "Projet sans titre");
    const description  = escapeHtml(project.description || "");
    const technologies = Array.isArray(project.technologies) ? project.technologies : [];
    const image        = safeUrl(project.image);
    const github       = safeUrl(project.lien_github);
    const demo         = safeUrl(project.lien_demo);
    const phare        = project.mis_en_avant === true;
    // Lien principal de la carte entière : la démo si elle existe, sinon le code.
    const principal    = demo || github;

    const badges = technologies
      .map((tech) => `<li class="badge">${escapeHtml(tech)}</li>`)
      .join("");

    const media = image
      ? `<div class="card__media">
           <img class="card__img" src="${escapeHtml(image)}" alt="Aperçu du projet ${titre}" loading="lazy" />
         </div>`
      : "";

    const links = [
      github ? `<a class="card__link" href="${escapeHtml(github)}" target="_blank" rel="noopener noreferrer">${ICONS.github}Code source</a>` : "",
      demo   ? `<a class="card__link card__link--muted" href="${escapeHtml(demo)}" target="_blank" rel="noopener noreferrer">${ICONS.demo}Démo</a>` : ""
    ].join("");

    return `
      <article class="card${phare ? " card--featured" : ""}${principal ? " card--clickable" : ""} reveal" style="--delay:${index * 70}ms">
        ${media}
        <div class="card__body">
          ${project.etiquette ? `<p class="card__flag">${escapeHtml(project.etiquette)}</p>` : ""}
          <h3 class="card__title">${principal
            ? `<a class="card__title-link" href="${escapeHtml(principal)}" target="_blank" rel="noopener noreferrer">${titre}</a>`
            : titre}</h3>
          <p class="card__desc">${description}</p>
          <ul class="card__tech">${badges}</ul>
          ${links ? `<div class="card__links">${links}</div>` : ""}
        </div>
      </article>`;
  }

  /** Affiche la liste (filtrée) des projets dans la grille. */
  function renderProjects() {
    const filtered = activeFilter === "*"
      ? allProjects
      : allProjects.filter((p) =>
          Array.isArray(p.technologies) && p.technologies.includes(activeFilter));

    // Les projets "mis_en_avant" passent en tête ; l'ordre du JSON est conservé sinon.
    const visible = [...filtered].sort((a, b) =>
      (b.mis_en_avant === true) - (a.mis_en_avant === true));

    grid.innerHTML = visible.length
      ? visible.map(renderCard).join("")
      : `<p class="projects__state">Aucun projet ne correspond à ce filtre.</p>`;

    grid.setAttribute("aria-busy", "false");
    observeReveals(grid);
  }

  /** Génère les boutons de filtre à partir des technologies présentes dans le JSON. */
  function renderFilters() {
    const technologies = [...new Set(
      allProjects.flatMap((p) => Array.isArray(p.technologies) ? p.technologies : [])
    )].sort((a, b) => a.localeCompare(b, "fr"));

    // Avec peu de projets, filtrer n'apporte rien : on masque les filtres.
    const MIN_PROJETS_FILTRES = 5;
    if (allProjects.length < MIN_PROJETS_FILTRES || technologies.length < 2) {
      filtersWrap.hidden = true;
      return;
    }

    const buttons = ["*", ...technologies].map((tech) => {
      const label = tech === "*" ? "Tous" : tech;
      const pressed = tech === activeFilter ? "true" : "false";
      return `<button class="filter" type="button" data-filter="${escapeHtml(tech)}" aria-pressed="${pressed}">${escapeHtml(label)}</button>`;
    });

    filtersWrap.innerHTML = buttons.join("");
  }

  filtersWrap?.addEventListener("click", (event) => {
    const button = event.target.closest(".filter");
    if (!button) return;

    activeFilter = button.dataset.filter;
    $$(".filter", filtersWrap).forEach((el) => {
      el.setAttribute("aria-pressed", el === button ? "true" : "false");
    });
    renderProjects();
  });

  /** Message d'erreur lisible (cas le plus fréquent : ouverture en file://). */
  function showLoadError(error) {
    const isFileProtocol = window.location.protocol === "file:";
    grid.setAttribute("aria-busy", "false");
    grid.innerHTML = isFileProtocol
      ? `<p class="projects__state">
           Les projets ne peuvent pas être chargés en ouvrant le fichier directement
           (<code>file://</code>) : le navigateur bloque <code>fetch()</code>.<br />
           Lance un petit serveur local, puis ouvre <code>http://localhost:8000</code> :<br />
           <code>python -m http.server 8000</code>
         </p>`
      : `<p class="projects__state">
           Impossible de charger <code>${escapeHtml(DATA_URL)}</code>.
           Vérifie que le fichier existe et que sa syntaxe JSON est valide.
         </p>`;
    console.error("[portfolio] Chargement des projets impossible :", error);
  }

  async function loadProjects() {
    if (!grid) return;
    try {
      const response = await fetch(DATA_URL, { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Le JSON doit être un tableau de projets.");

      allProjects = data;
      renderFilters();
      renderProjects();
    } catch (error) {
      showLoadError(error);
    }
  }

  /* -------------------------------------------------------------
     2. NAVIGATION
     ------------------------------------------------------------- */

  const header    = $(".site-header");
  const navToggle = $("#navToggle");
  const nav       = $("#primaryNav");

  navToggle?.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  });

  // Referme le menu mobile après un clic sur un lien
  nav?.addEventListener("click", (event) => {
    if (!event.target.closest(".nav__link")) return;
    nav.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });

  // Ombre du header dès qu'on quitte le haut de page
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Lien de navigation actif selon la section visible
  const sections = ["#top", "#apport", "#projets", "#apropos", "#contact"]
    .map((id) => document.querySelector(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        $$(".nav__link").forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    sections.forEach((section) => navObserver.observe(section));
  }

  /* -------------------------------------------------------------
     3. ANIMATIONS D'APPARITION
     ------------------------------------------------------------- */

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealObserver = ("IntersectionObserver" in window && !prefersReducedMotion)
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12 })
    : null;

  function observeReveals(scope = document) {
    $$(".reveal", scope).forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("is-visible");
    });
  }

  /* -------------------------------------------------------------
     4. DIVERS
     ------------------------------------------------------------- */

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  loadProjects();
  observeReveals();
})();
