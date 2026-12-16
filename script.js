/* ==========================================================================
   Lauftraining — Interactive Behaviors (Vanilla JS)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Menü schließen' : 'Menü öffnen');
    mobileDrawer.classList.toggle('is-open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Section Highlighting in Header Nav
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeHref = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === activeHref);
            });
          }
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );

    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. Subtle Scroll Reveal
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. Sample Training Week Switcher
     ------------------------------------------------------------------------ */
  const WEEK_PLANS = {
    einsteiger: {
      focus: 'Konstanz aufbauen und den Bewegungsapparat sanft anpassen.',
      volume: 'ca. 1,5–2 Std. Laufzeit · 100 % locker',
      days: [
        { day: 'Mo', rest: true, title: 'Ruhetag', detail: 'Alltagsbewegung oder 10 Min. lockere Mobilisation.' },
        { day: 'Di', tag: 'Grundlage', tagClass: 'zone-tag--easy', title: 'Lockerer Lauf', detail: '25–30 Min. im Gesprächstempo (oder Lauf-Geh-Wechsel).' },
        { day: 'Mi', rest: true, tag: 'Kraft', tagClass: 'zone-tag--recover', title: 'Stabi & Mobilität', detail: '15–20 Min. Rumpf, Hüfte und Fußgewölbe kräftigen.' },
        { day: 'Do', tag: 'Technik', tagClass: 'zone-tag--easy', title: 'Dauerlauf + ABC', detail: '30 Min. ruhig, danach 3 lockere Steigerungsläufe.' },
        { day: 'Fr', rest: true, title: 'Ruhetag', detail: 'Regeneration für Sehnen und Muskulatur.' },
        { day: 'Sa', tag: 'Länger', tagClass: 'zone-tag--long', title: 'Wochenend-Lauf', detail: '35–45 Min. sehr entspannt, ohne Blick auf die Pace.' },
        { day: 'So', rest: true, title: 'Aktive Pause', detail: 'Spaziergang, Radfahren oder einfach Beine hochlegen.' },
      ],
    },
    fortgeschritten: {
      focus: 'Stabile aerobe Basis kombiniert mit einem gezielten Qualitätsreiz.',
      volume: 'ca. 3–4 Std. Laufzeit · 80 % locker / 20 % zügig',
      days: [
        { day: 'Mo', rest: true, tag: 'Kraft', tagClass: 'zone-tag--recover', title: 'Rumpf & Hüfte', detail: '20 Min. gezielte Laufkraft & Wadenstabilität.' },
        { day: 'Di', tag: 'Grundlage', tagClass: 'zone-tag--easy', title: 'Dauerlauf GA1', detail: '45 Min. ruhig + 4 kurze Steigerungen zum Abschluss.' },
        { day: 'Mi', rest: true, title: 'Ruhetag', detail: 'Erholung vor der intensiveren Einheit.' },
        { day: 'Do', tag: 'Qualität', tagClass: 'zone-tag--tempo', title: 'Fahrtspiel / Tempo', detail: '15 Min. Einlaufen, 5×3 Min. zügig (2 Min. Trab), 10 Min. Auslaufen.' },
        { day: 'Fr', tag: 'Regeneration', tagClass: 'zone-tag--easy', title: 'Kurzer Lockerlauf', detail: '30–35 Min. betont leicht zum Auslockern.' },
        { day: 'Sa', rest: true, title: 'Ruhetag', detail: 'Leichte Mobilisation und Beine frisch halten.' },
        { day: 'So', tag: 'Ausdauer', tagClass: 'zone-tag--long', title: 'Langer Lauf', detail: '70–90 Min. konstant ruhig im aeroben Bereich.' },
      ],
    },
    halbmarathon: {
      focus: 'Ermüdungsresistenz und Tempogefühl Richtung 21,1 km entwickeln.',
      volume: 'ca. 45–60 km / Woche · klar periodisiert (3+1)',
      days: [
        { day: 'Mo', rest: true, tag: 'Kraft', tagClass: 'zone-tag--recover', title: 'Regeneration & Stabi', detail: 'Laufpause + 20 Min. Rumpf-, Fuß- & Hüftkräftigung.' },
        { day: 'Di', tag: 'Grundlage', tagClass: 'zone-tag--easy', title: 'Dauerlauf + ABC', detail: '50 Min. locker + 10 Min. Lauf-ABC und 4 Steigerungen.' },
        { day: 'Mi', tag: 'Qualität', tagClass: 'zone-tag--tempo', title: 'Schwellentempo', detail: 'Einlaufen, 3×10 Min. im kontrollierten Schwellentempo, Auslaufen.' },
        { day: 'Do', tag: 'Regeneration', tagClass: 'zone-tag--easy', title: 'Erholungslauf', detail: '35–40 Min. sehr ruhig — Puls und Atmung tief halten.' },
        { day: 'Fr', rest: true, title: 'Ruhetag', detail: 'Schlaf, Ernährung und bewusste Erholung priorisieren.' },
        { day: 'Sa', tag: 'Grundlage', tagClass: 'zone-tag--easy', title: 'Ruhiger Dauerlauf', detail: '45–50 Min. lockeres Tempo zur Vorbereitung auf Sonntag.' },
        { day: 'So', tag: 'Ausdauer', tagClass: 'zone-tag--long', title: 'Langer Lauf', detail: '16–20 km entspannt (optional letzte 3 km im Zieltempo).' },
      ],
    },
  };

  const tabButtons = Array.from(document.querySelectorAll('.seg-btn[data-level]'));
  const weekGrid = document.getElementById('week-grid');
  const plannerSummary = document.getElementById('planner-summary');

  function renderWeekPlan(levelKey, triggerId) {
    const plan = WEEK_PLANS[levelKey];
    if (!plan || !weekGrid || !plannerSummary) return;

    weekGrid.setAttribute('aria-labelledby', triggerId);
    weekGrid.innerHTML = plan.days
      .map((item) => {
        const tagHtml = item.tag
          ? `<span class="zone-tag ${item.tagClass}">${item.tag}</span>`
          : '';
        return `
          <div class="day-card${item.rest ? ' day-card--rest' : ''}">
            <span class="day-name">${item.day}</span>
            ${tagHtml}
            <span class="day-title">${item.title}</span>
            <span class="day-detail">${item.detail}</span>
          </div>
        `;
      })
      .join('');

    plannerSummary.innerHTML = `
      <span><strong>Wochenfokus:</strong> ${plan.focus}</span>
      <span><strong>Richtwert:</strong> ${plan.volume}</span>
    `;
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      renderWeekPlan(btn.dataset.level, btn.id);
    });
  });

  /* ------------------------------------------------------------------------
     6. Laufgrundlagen Interactive Accordion
     ------------------------------------------------------------------------ */
  const techTriggers = Array.from(document.querySelectorAll('.technique-trigger'));
  techTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      // Close other items for a calm, focused editorial reading flow
      techTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          const otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Pace & Training Zones Calculator
     ------------------------------------------------------------------------ */
  const distButtons = Array.from(document.querySelectorAll('.pill-btn[data-km]'));
  const hoursInput = document.getElementById('input-hours');
  const minutesInput = document.getElementById('input-minutes');
  const secondsInput = document.getElementById('input-seconds');
  const errorEl = document.getElementById('calc-error');
  const outPace = document.getElementById('out-pace');
  const outSpeed = document.getElementById('out-speed');
  const zonesList = document.getElementById('zones-list');
  const presetButtons = Array.from(document.querySelectorAll('.preset-chip[data-preset-km]'));

  let selectedKm = 10;

  function formatPace(secPerKm) {
    const rounded = Math.round(secPerKm);
    const mins = Math.floor(rounded / 60);
    const secs = rounded % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function updateCalculator() {
    if (!hoursInput || !minutesInput || !secondsInput || !outPace || !outSpeed || !zonesList) {
      return;
    }

    const h = Math.max(0, parseInt(hoursInput.value, 10) || 0);
    const m = Math.max(0, parseInt(minutesInput.value, 10) || 0);
    const s = Math.max(0, parseInt(secondsInput.value, 10) || 0);
    const totalSeconds = h * 3600 + m * 60 + s;

    if (totalSeconds <= 0) {
      if (errorEl) errorEl.textContent = 'Bitte gib eine gültige Ziel- oder Referenzzeit ein.';
      return;
    }

    const paceSecPerKm = totalSeconds / selectedKm;
    if (paceSecPerKm < 150 || paceSecPerKm > 900) {
      if (errorEl) {
        errorEl.textContent =
          'Die berechnete Pace liegt außerhalb des üblichen Laufbereichs (2:30–15:00 min/km). Prüfe Distanz und Zeit.';
      }
      return;
    }

    if (errorEl) errorEl.textContent = '';

    const speedKmh = (3600 / paceSecPerKm).toFixed(1).replace('.', ',');
    outPace.innerHTML = `${formatPace(paceSecPerKm)} <small>min/km</small>`;
    outSpeed.innerHTML = `${speedKmh} <small>km/h</small>`;

    // Normalize any chosen race distance to an equivalent 10 km baseline via Riegel (1.06)
    const eq10kTotalSec = totalSeconds * Math.pow(10 / selectedKm, 1.06);
    const eq10kPace = eq10kTotalSec / 10;

    const zones = [
      {
        title: 'Regenerationslauf',
        feel: 'Sehr locker · Erholung & lockere Beine',
        fast: eq10kPace * 1.18,
        slow: eq10kPace * 1.26,
      },
      {
        title: 'Grundlagenlauf (GA1)',
        feel: 'Entspanntes Gesprächstempo · 80 % deiner Woche',
        fast: eq10kPace * 1.11,
        slow: eq10kPace * 1.18,
      },
      {
        title: 'Langer Lauf',
        feel: 'Gleichmäßig & kontrolliert · Ausdauerbasis',
        fast: eq10kPace * 1.09,
        slow: eq10kPace * 1.16,
      },
      {
        title: 'Schwellentempo / Tempolauf',
        feel: 'Zügig aber kontrolliert · nur kurze Sätze möglich',
        fast: eq10kPace * 1.01,
        slow: eq10kPace * 1.05,
      },
      {
        title: 'Intervalle (VO₂max)',
        feel: 'Fordernd · 2–4 Min. Abschnitte mit Trabpause',
        fast: eq10kPace * 0.94,
        slow: eq10kPace * 0.98,
      },
    ];

    zonesList.innerHTML = zones
      .map(
        (z) => `
        <div class="zone-row">
          <span class="zone-row-title">${z.title}</span>
          <span class="zone-row-feel">${z.feel}</span>
          <span class="zone-row-pace tnum">${formatPace(z.fast)} – ${formatPace(z.slow)} /km</span>
        </div>
      `
      )
      .join('');
  }

  distButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedKm = parseFloat(btn.dataset.km);
      distButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateCalculator();
    });
  });

  [hoursInput, minutesInput, secondsInput].forEach((input) => {
    if (input) {
      input.addEventListener('input', updateCalculator);
    }
  });

  presetButtons.forEach((chip) => {
    chip.addEventListener('click', () => {
      const km = parseFloat(chip.dataset.presetKm);
      selectedKm = km;
      distButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(Math.abs(parseFloat(b.dataset.km) - km) < 0.01));
      });
      if (hoursInput) hoursInput.value = chip.dataset.h;
      if (minutesInput) minutesInput.value = chip.dataset.m;
      if (secondsInput) secondsInput.value = chip.dataset.s;
      updateCalculator();
    });
  });

  // Initial calculation on load
  updateCalculator();

  /* ------------------------------------------------------------------------
     8. Contact Form (Static-Site Friendly Validation + mailto helper)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = contactForm.elements.name.value.trim();
      const email = contactForm.elements.email.value.trim();
      const topic = contactForm.elements.topic.value;
      const message = contactForm.elements.message.value.trim();

      if (!name || !email || !email.includes('@') || !message) {
        formStatus.hidden = false;
        formStatus.style.backgroundColor = 'var(--accent-track-soft)';
        formStatus.style.color = 'var(--accent-track-hover)';
        formStatus.textContent =
          'Bitte fülle deinen Namen, eine gültige E-Mail-Adresse und eine kurze Nachricht aus.';
        return;
      }

      const subject = encodeURIComponent(`Lauftraining-Anfrage: ${topic}`);
      const body = encodeURIComponent(
        `Hallo,\n\nich heiße ${name} (${email}) und melde mich zum Thema „${topic}“:\n\n${message}\n\nViele Grüße\n${name}`
      );
      const mailtoHref = `mailto:hallo@beispiel-lauftraining.de?subject=${subject}&body=${body}`;

      formStatus.hidden = false;
      formStatus.style.backgroundColor = 'var(--accent-sage-soft)';
      formStatus.style.color = 'var(--bg-pine)';
      formStatus.innerHTML = `Vielen Dank, <strong>${name.replace(/[<>&"']/g, '')}</strong>! Deine Nachricht ist vorbereitet. <a href="${mailtoHref}" style="text-decoration:underline;font-weight:600;">Jetzt im E-Mail-Programm öffnen</a>.`;
    });
  }
})();
