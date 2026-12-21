/* =============================================================================
 * main.js — render konten, ganti bahasa, scroll reveal, scrollspy, nav, form.
 * Depends on: PORTFOLIO (assets/data/content.js), PORTFOLIO_THEME (assets/js/theme.js)
 * ============================================================================= */
(function () {
  "use strict";

  /* ------------------------------------------------------------- utilities */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const currentLang = () => (document.documentElement.lang === "id" ? "id" : "en");

  /** Ambil teks sesuai bahasa aktif; fallback ke bahasa lain bila kosong. */
  function t(node) {
    if (node == null) return "";
    if (typeof node === "string") return node;
    return node[currentLang()] || node.id || node.en || "";
  }

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /** Teks dengan penanda **tebal** -> <strong>. HTML di-escape lebih dulu. */
  function rich(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  /** Allow only safe URL schemes (https, http, mailto, tel, or relative paths). */
  function safeUrl(raw) {
    const str = String(raw || "").trim();
    if (!str) return "#";
    if (/^(https?:|mailto:|tel:)/i.test(str)) return str;
    if (/^(\/|\.\/|\.\.\/|#|[a-z0-9_\-./]+$)/i.test(str) && !/^[a-z]+:/i.test(str)) return str;
    return "#";
  }

  const ICONS = {
    github: '<path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.72 1.27 3.38.97.1-.75.4-1.27.73-1.56-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.5 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.7 5.4-5.26 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/>',
    linkedin: '<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14Zm1.78 13.02H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z"/>',
    mail: '<path d="M2 4h20a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm10 7.2 8.5-4.9H3.5l8.5 4.9ZM3 6.7v11.3h18V6.7l-9 5.2-9-5.2Z"/>',
    external: '<path d="M14 3v2h3.6l-9.8 9.8 1.4 1.4L19 6.4V10h2V3h-7ZM5 5h5V3H3v18h18v-7h-2v5H5V5Z"/>'
  };

  const DIAGRAMS = {
    invoice: `<svg viewBox="0 0 280 110" class="case-card__svg" role="img" aria-label="Invoice automation workflow diagram">
      <rect x="8" y="28" width="66" height="48" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
      <text x="41" y="49" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">15–50</text>
      <text x="41" y="65" text-anchor="middle" fill="currentColor" fill-opacity="0.65" font-size="12">Units</text>
      <path d="M78 52 H102" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="3 3"/>
      <rect x="106" y="20" width="76" height="64" rx="6" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <text x="144" y="48" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">Excel + AI</text>
      <text x="144" y="66" text-anchor="middle" fill="currentColor" fill-opacity="0.7" font-size="12">RAB / BOQ</text>
      <path d="M186 52 H208" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
      <rect x="212" y="28" width="60" height="48" rx="6" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.5"/>
      <text x="242" y="49" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">&lt;1d</text>
      <text x="242" y="65" text-anchor="middle" fill="currentColor" fill-opacity="0.7" font-size="12">Cycle</text>
    </svg>`,
    aml: `<svg viewBox="0 0 280 110" class="case-card__svg" role="img" aria-label="Multi-hop AML graph traversal diagram">
      <line x1="48" y1="55" x2="112" y2="28" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>
      <line x1="48" y1="55" x2="112" y2="82" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>
      <line x1="112" y1="28" x2="180" y2="55" stroke="currentColor" stroke-width="1.8"/>
      <line x1="112" y1="82" x2="180" y2="55" stroke="currentColor" stroke-width="1.8"/>
      <line x1="180" y1="55" x2="236" y2="55" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1.8"/>
      <circle cx="48" cy="55" r="14" fill="var(--bg)" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="112" cy="28" r="12" fill="var(--bg)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
      <circle cx="112" cy="82" r="12" fill="var(--bg)" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
      <circle cx="180" cy="55" r="16" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2"/>
      <text x="180" y="59" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">6%</text>
      <text x="236" y="44" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">AML</text>
      <text x="236" y="74" text-anchor="middle" fill="currentColor" fill-opacity="0.65" font-size="12">Alert</text>
    </svg>`,
    mlflow: `<svg viewBox="0 0 280 110" class="case-card__svg" role="img" aria-label="MLflow and Docker pipeline diagram">
      <polyline points="20,84 62,72 104,76 146,48 188,54 230,26 260,30" fill="none" stroke="currentColor" stroke-width="2"/>
      <circle cx="146" cy="48" r="3.5" fill="currentColor"/>
      <circle cx="230" cy="26" r="4" fill="currentColor"/>
      <rect x="20" y="14" width="84" height="24" rx="4" fill="var(--bg)" stroke="currentColor" stroke-opacity="0.4"/>
      <text x="62" y="30" text-anchor="middle" fill="currentColor" font-size="12" font-weight="600">MLflow v2</text>
      <text x="200" y="96" text-anchor="middle" fill="currentColor" fill-opacity="0.65" font-size="12">Docker + Streamlit</text>
    </svg>`
  };

  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.external}</svg>`;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsScrollDriven = typeof CSS !== "undefined" && CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
  const supportsScrollTargetGroup = typeof CSS !== "undefined" && CSS.supports("scroll-target-group: auto");

  /* ------------------------------------------------------------- language */
  function storedLang() {
    try {
      const saved = localStorage.getItem("portfolio-lang");
      if (saved === "id" || saved === "en") return saved;
    } catch (_) {}
    return "en";
  }

  function setLanguage(lang, persist) {
    document.documentElement.lang = lang;
    $$("[data-lang-opt]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.langOpt === lang);
    });
    $$("[data-lang-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", lang === "id" ? "Switch language to English" : "Ganti bahasa ke Indonesia");
    });
    render();
    if (window.PORTFOLIO_THEME && typeof window.PORTFOLIO_THEME.syncLabels === "function") {
      window.PORTFOLIO_THEME.syncLabels();
    }
    if (persist) {
      try { localStorage.setItem("portfolio-lang", lang); } catch (_) {}
    }
  }

  function initLanguage() {
    setLanguage(storedLang(), false);
    $$("[data-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(currentLang() === "id" ? "en" : "id", true));
    });
  }

  /* --------------------------------------------------------------- helpers */
  function socialMarkup(links) {
    return (links || [])
      .map((l) => {
        const href = safeUrl(l.url);
        const external = /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<li><a href="${esc(href)}" title="${esc(l.label)}" aria-label="${esc(l.label)}"${external}>${icon(l.icon)}<span>${esc(l.label)}</span></a></li>`;
      })
      .join("");
  }

  /* --------------------------------------------------------------- render */
  let revealObserver = null;
  let sectionObserver = null;

  function render() {
    const p = PORTFOLIO;
    const ui = p.ui;

    /* -- elemen statis berlabel -- */
    $$("[data-i18n]").forEach((el) => {
      const path = el.dataset.i18n.split(".");
      let val = ui;
      for (const key of path) val = val && val[key];
      const text = t(val);
      if (text) el.textContent = text;
    });

    $$("[data-i18n-placeholder]").forEach((el) => {
      const path = el.dataset.i18nPlaceholder.split(".");
      let val = ui;
      for (const key of path) val = val && val[key];
      const text = t(val);
      if (text) el.setAttribute("placeholder", text);
    });

    /* -- judul section -- */
    $$("[data-section]").forEach((el) => {
      const text = t(p[el.dataset.section]);
      if (text) el.textContent = text;
    });

    /* -- identitas -- */
    $$("[data-brand-initials]").forEach((el) => { el.textContent = p.profile.initials + "."; });
    $$("[data-brand-name]").forEach((el) => { el.textContent = p.profile.name; });
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
    const footerName = $("#footerName");
    if (footerName) footerName.textContent = p.profile.name;

    /* -- hero -- */
    const heroEyebrow = $("#heroEyebrow");
    if (heroEyebrow) heroEyebrow.textContent = t(p.profile.eyebrow);

    const heroHeadline = $("#heroHeadline");
    if (heroHeadline) heroHeadline.textContent = t(p.profile.headline);

    const tagline = $("#heroTagline");
    if (tagline) tagline.textContent = t(p.profile.tagline);

    const location = $("#heroLocation");
    if (location) location.textContent = p.profile.location;

    const heroSocial = $("#heroSocial");
    if (heroSocial) heroSocial.innerHTML = socialMarkup(p.profile.links);

    /* -- stats / highlights -- */
    const statsGrid = $("#statsGrid");
    if (statsGrid) {
      statsGrid.innerHTML = p.about.stats
        .map(
          (s) => `<div class="stat-item">
              <strong class="stat-item__value">${esc(t(s.value))}</strong>
              <p class="stat-item__label">${esc(t(s.label))}</p>
            </div>`
        )
        .join("");
    }

    /* -- projects: Featured Case Studies + Other Projects -- */
    const projectsSub = $("#projectsSub");
    if (projectsSub) projectsSub.textContent = t(p.projectsSub);

    const featured = p.projects.filter((pr) => pr.featured);
    const others = p.projects.filter((pr) => !pr.featured);

    const featuredGrid = $("#featuredProjectsGrid");
    if (featuredGrid) {
      featuredGrid.innerHTML = featured
        .map((pr, i) => {
          const caseLink = (pr.links || []).find((l) => !/^https?:/.test(l.url));
          const titleHtml = caseLink
            ? `<a href="${esc(safeUrl(caseLink.url))}">${esc(pr.title)}</a>`
            : esc(pr.title);
          const diagramHtml = pr.diagram && DIAGRAMS[pr.diagram]
            ? `<div class="case-card__visual">${DIAGRAMS[pr.diagram]}</div>`
            : "";
          return `<article class="case-card reveal">
              ${diagramHtml}
              <div class="case-card__body">
                <div class="case-card__meta">
                  <span class="case-card__index">${String(i + 1).padStart(2, "0")}</span>
                  <span class="case-card__period">${esc(pr.period)}</span>
                </div>
                <h3 class="case-card__title">${titleHtml}</h3>
                <p class="case-card__desc">${rich(t(pr.description))}</p>
                <div class="case-card__footer">
                  <ul class="case-card__stack">${pr.stack.slice(0, 3).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
                  <div class="case-card__links">${(pr.links || [])
                    .map((l) => {
                      const href = safeUrl(l.url);
                      const ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
                      return `<a href="${esc(href)}"${ext}>${esc(l.label)} <span aria-hidden="true">→</span></a>`;
                    })
                    .join("")}</div>
                </div>
              </div>
            </article>`;
        })
        .join("");
    }

    const otherList = $("#otherProjectsList");
    if (otherList) {
      otherList.innerHTML = others
        .map(
          (pr) => `<article class="other-project reveal">
              <div class="other-project__head">
                <h4 class="other-project__title">${esc(pr.title)}</h4>
                <span class="other-project__period">${esc(pr.period)}</span>
              </div>
              <p class="other-project__desc">${rich(t(pr.description))}</p>
              <ul class="other-project__stack">${pr.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
            </article>`
        )
        .join("");
    }

    /* -- about / bio (using replaceChildren instead of innerHTML = "") -- */
    const aboutText = $("#aboutText");
    if (aboutText) {
      const nodes = [];
      const lead = document.createElement("p");
      lead.className = "lead";
      lead.textContent = t(p.about.lead);
      nodes.push(lead);

      (p.about.paragraphs || []).forEach((para) => {
        const el = document.createElement("p");
        el.textContent = t(para);
        nodes.push(el);
      });
      aboutText.replaceChildren(...nodes);
    }

    const aboutEmail = $("#aboutEmail");
    if (aboutEmail) {
      aboutEmail.textContent = t(ui.about.emailMe);
      aboutEmail.href = safeUrl("mailto:" + p.profile.email);
    }

    $$("[data-cv-link]").forEach((cv) => {
      if (window.CV_URL) {
        cv.href = safeUrl(window.CV_URL);
        cv.setAttribute("download", "");
        cv.hidden = false;
      } else {
        cv.hidden = true;
        cv.removeAttribute("href");
      }
    });

    /* -- skills -- */
    const skillsGrid = $("#skillsGrid");
    if (skillsGrid) {
      skillsGrid.innerHTML = p.skills
        .map(
          (g) => `<article class="tool-card reveal">
            <h3>${esc(t(g.group))}</h3>
            <ul class="tool-card__tags">${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
          </article>`
        )
        .join("");
    }

    /* -- experience (balanced 2-column grid) -- */
    const experienceList = $("#experienceList");
    if (experienceList) {
      experienceList.innerHTML = p.experience
        .map(
          (job) => `<article class="exp-box${job.status ? " exp-box--current" : ""} reveal">
              <div class="exp-box__head">
                <h3 class="exp-box__title">${esc(t(job.role))}</h3>
                ${job.status ? `<span class="exp-box__status">${esc(t(job.status))}</span>` : `<span class="exp-box__period-tag">${esc(job.period)}</span>`}
              </div>
              <p class="exp-box__meta">${esc(job.company)} · ${esc(job.location)} · ${esc(job.period)}</p>
              ${job.scope ? `<p class="exp-box__scope">${esc(t(job.scope))}</p>` : ""}
              <ul class="exp-box__list">
                ${job.bullets
                  .map((b) => {
                    const lead = b.lead ? `<strong>${esc(t(b.lead))}</strong>: ` : "";
                    return `<li>${lead}${rich(t(b))}</li>`;
                  })
                  .join("")}
              </ul>
              ${(job.tags || []).length ? `<ul class="exp-box__tags">${job.tags.map((tg) => `<li>${esc(tg)}</li>`).join("")}</ul>` : ""}
            </article>`
        )
        .join("");
    }

    /* -- education -- */
    const educationList = $("#educationList");
    if (educationList) {
      educationList.innerHTML = (p.education || [])
        .map(
          (e) => `<article class="edu-card reveal">
            <p class="edu-card__kicker">${esc(t(p.educationHeading))}</p>
            <h3 class="edu-card__degree">${esc(t(e.degree))}</h3>
            <p class="edu-card__school">${esc(e.school)} · ${esc(e.location)}</p>
            <p class="edu-card__detail">${esc(t(e.detail))}${e.period ? " · " + esc(e.period) : ""}</p>
          </article>`
        )
        .join("");
    }

    /* -- certifications (paired next to education) -- */
    const certificationsList = $("#certificationsList");
    if (certificationsList) {
      certificationsList.innerHTML = `<article class="certs-panel reveal">
          <p class="edu-card__kicker">${esc(t(p.certHeading))}</p>
          <ul class="certs-grid">
            ${p.certifications
              .map(
                (c) => `<li class="cert-item">
                    <strong>${esc(c.name)}</strong>
                    <span>${esc(c.issuer)}${c.year ? " · " + esc(c.year) : ""}</span>
                  </li>`
              )
              .join("")}
          </ul>
        </article>`;
    }

    /* -- contact -- */
    const contactLead = $("#contactLead");
    if (contactLead) contactLead.textContent = t(p.contactLead);

    const contactMail = $("#contactMail");
    if (contactMail) {
      contactMail.textContent = p.profile.email;
      contactMail.href = safeUrl("mailto:" + p.profile.email);
    }

    const contactWa = $("#contactWa");
    if (contactWa) {
      contactWa.textContent = p.profile.phone;
      contactWa.href = safeUrl("https://wa.me/" + p.profile.whatsapp);
    }

    const contactLocation = $("#contactLocation");
    if (contactLocation) contactLocation.textContent = p.profile.location;

    const contactSocial = $("#contactSocial");
    if (contactSocial) contactSocial.innerHTML = socialMarkup(p.profile.links);

    const formNote = $("#formNote");
    if (formNote) {
      formNote.textContent = "";
      formNote.className = "form__note";
    }

    observeReveals();
    observeSections();
  }

  /* ------------------------------------------------------ scroll reveal */
  function observeReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    const items = $$(".reveal:not(.is-visible)");
    if (!items.length) return;

    // Native CSS scroll-driven animations handle reveal when supported.
    if (supportsScrollDriven || prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        let batchIdx = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Math.min(batchIdx * 60, 240);
          batchIdx += 1;
          window.setTimeout(() => entry.target.classList.add("is-visible"), delay);
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );

    items.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------- nav aktif saat di-scroll */
  let scrollendBound = false;

  function syncNativeAriaCurrent() {
    const navLinks = $$('#navMenu a[href^="#"], #desktopNav a[href^="#"]');
    const activeDesktop = $("#desktopNav a:target-current");
    const activeHref = activeDesktop ? activeDesktop.getAttribute("href") : null;
    navLinks.forEach((link) => {
      const isCurrent = Boolean(activeHref && link.getAttribute("href") === activeHref);
      if (isCurrent) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function observeSections() {
    if (sectionObserver) {
      sectionObserver.disconnect();
      sectionObserver = null;
    }

    if (supportsScrollTargetGroup) {
      syncNativeAriaCurrent();
      if (!scrollendBound) {
        document.addEventListener("scrollend", syncNativeAriaCurrent, { passive: true });
        scrollendBound = true;
      }
      return;
    }

    const links = $$('#navMenu a[href^="#"], #desktopNav a[href^="#"]');
    const sectionToLinks = new Map();

    links.forEach((a) => {
      const section = document.querySelector(a.getAttribute("href"));
      if (!section) return;
      if (!sectionToLinks.has(section)) sectionToLinks.set(section, []);
      sectionToLinks.get(section).push(a);
    });

    if (!sectionToLinks.size || !("IntersectionObserver" in window)) return;

    sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => {
            l.classList.remove("is-active");
            l.removeAttribute("aria-current");
          });
          const activeLinks = sectionToLinks.get(entry.target) || [];
          activeLinks.forEach((link) => {
            link.classList.add("is-active");
            link.setAttribute("aria-current", "true");
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sectionToLinks.forEach((_, section) => sectionObserver.observe(section));
  }

  /* ---------------------------------------------------------------- nav */
  function initNav() {
    const bar = $("#topbar");
    const toggle = $("#navToggle");
    const drawer = $("#mobileDrawer");
    if (!bar || !toggle || !drawer) return;

    const onScroll = () => bar.classList.toggle("is-stuck", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const close = () => {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", currentLang() === "id" ? "Buka menu" : "Open menu");
      document.body.classList.remove("nav-open");
    };

    toggle.addEventListener("click", () => {
      const open = !drawer.classList.contains("is-open");
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute(
        "aria-label",
        open
          ? (currentLang() === "id" ? "Tutup menu" : "Close menu")
          : (currentLang() === "id" ? "Buka menu" : "Open menu")
      );
      document.body.classList.toggle("nav-open", open);
    });

    drawer.addEventListener("click", (e) => {
      if (e.target.closest("a")) close();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        close();
        toggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) close();
    });
  }

  /* ------------------------------------------------- form kontak (AJAX) */
  function initContactForm() {
    const form = $("#contactForm");
    const note = $("#formNote");
    const btn = $("#submitBtn");
    if (!form || !note || !btn) return;

    const ui = PORTFOLIO.ui.contact;
    const nameInput = $("#name");
    const emailInput = $("#email");
    const subjectInput = $("#subject");
    const messageInput = $("#message");

    form.addEventListener("input", (e) => {
      if (e.target && e.target.removeAttribute) {
        e.target.removeAttribute("aria-invalid");
      }
      note.textContent = "";
      note.className = "form__note";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = (nameInput ? nameInput.value : "").trim();
      const email = (emailInput ? emailInput.value : "").trim();
      const subject = (subjectInput ? subjectInput.value : "").trim();
      const message = (messageInput ? messageInput.value : "").trim();

      if (!name || !email || !message) {
        if (!name && nameInput) nameInput.setAttribute("aria-invalid", "true");
        if (!email && emailInput) emailInput.setAttribute("aria-invalid", "true");
        if (!message && messageInput) messageInput.setAttribute("aria-invalid", "true");
        note.textContent = t(ui.required || ui.error);
        note.className = "form__note is-error";
        const firstMissing = !name ? nameInput : !email ? emailInput : messageInput;
        if (firstMissing) firstMissing.focus();
        return;
      }

      const emailValid = emailInput
        ? emailInput.checkValidity() && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
        : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

      if (!emailValid) {
        if (emailInput) {
          emailInput.setAttribute("aria-invalid", "true");
          emailInput.focus();
        }
        note.textContent = t(ui.invalidEmail || ui.error);
        note.className = "form__note is-error";
        return;
      }

      const endpoint = (window.FORMSPREE_ENDPOINT || "").trim();

      if (!endpoint || endpoint.startsWith("xxxxxxxx") || !/^https:\/\//i.test(endpoint)) {
        note.textContent = t(ui.fallback);
        note.className = "form__note is-success";
        const mailSubject = subject || (currentLang() === "id" ? "Pesan dari portofolio" : "Message from portfolio");
        window.location.href =
          "mailto:" +
          PORTFOLIO.profile.email +
          "?subject=" +
          encodeURIComponent(mailSubject) +
          "&body=" +
          encodeURIComponent(`${name} <${email}>\n\n${message}`);
        return;
      }

      btn.disabled = true;
      btn.textContent = t(ui.sending);

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form)
        });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        note.textContent = t(ui.success);
        note.className = "form__note is-success";
      } catch (_) {
        note.textContent = t(ui.error);
        note.className = "form__note is-error";
      } finally {
        btn.disabled = false;
        btn.textContent = t(ui.submit);
      }
    });
  }

  /* ----------------------------------------------------------------- init */
  function init() {
    initLanguage();
    initNav();
    initContactForm();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
