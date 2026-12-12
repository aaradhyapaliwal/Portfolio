/* ------------------------------------------------------------------
   site.js — UI behaviour only.
   The scroll-frame animation lives inline in index.html and is not
   touched here.
   ------------------------------------------------------------------ */
(() => {
  "use strict";

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile nav toggle ---------- */
  const nav = document.querySelector(".nav");
  const toggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("nav-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  if (navLinks) {
    navLinks.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  /* ---------- Active nav link while scrolling ---------- */
  const sections = ["home", "projects", "about", "experience", "skills", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const linkFor = new Map();
  if (navLinks) {
    navLinks.querySelectorAll("a[href^='#']").forEach((a) => {
      linkFor.set(a.getAttribute("href").slice(1), a);
    });
  }

  if ("IntersectionObserver" in window && linkFor.size) {
    const visible = new Set();

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });

        // Prefer the topmost section currently on screen.
        const current = sections.find((s) => visible.has(s.id));
        linkFor.forEach((a) => a.classList.remove("is-active"));
        if (current) {
          const active = linkFor.get(current.id);
          if (active) active.classList.add("is-active");
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll(
    ".project-card, .repo-row, .skill-group, .timeline-item, .edu-card, .stat, .about-copy > *, .designs-copy-col > *"
  );

  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !reduceMotion && revealTargets.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
    );

    // Group by parent so siblings stagger slightly instead of all landing at once.
    const groups = new Map();
    revealTargets.forEach((el) => {
      el.classList.add("reveal");
      const key = el.parentElement;
      const index = (groups.get(key) || 0) + 1;
      groups.set(key, index);
      el.style.transitionDelay = `${Math.min((index - 1) * 70, 420)}ms`;
      revealObserver.observe(el);
    });
  }

  /* ---------- Contact form -> mailto ----------
     No backend on GitHub Pages: the form composes a mailto: link so the
     visitor's own email client sends it. Nothing is stored or collected. */
  const form = document.getElementById("contact-form");
  const note = document.getElementById("form-note");
  const RECIPIENT = "2405250@kiit.ac.in";

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = (document.getElementById("cf-name") || {}).value || "";
      const email = (document.getElementById("cf-email") || {}).value || "";
      const message = (document.getElementById("cf-message") || {}).value || "";

      const subject = `Portfolio enquiry from ${name.trim() || "a visitor"}`;
      const body = `${message.trim()}\n\n—\n${name.trim()}\n${email.trim()}`;

      window.location.href =
        `mailto:${RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (note) {
        note.textContent = "Your email app should now be open with the message drafted.";
      }
    });
  }
})();
