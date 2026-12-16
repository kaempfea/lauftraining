/* ==========================================================================
   Lauftraining — Interactive Behaviors (Vanilla JS, Multi-Page Ready)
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
     1b. Theme Toggle (Light / Deep Forest Green Dark Mode)
     ------------------------------------------------------------------------ */
  const THEME_KEY = 'spurwechsel-theme';
  const themeToggle = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Hellen Modus aktivieren' : 'Dunklen Modus (Waldgrün) aktivieren'
      );
      themeToggle.setAttribute(
        'title',
        isDark ? 'Zum hellen Modus wechseln' : 'Zum dunkelgrünen Dark Mode wechseln'
      );
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#14231D' : '#1A2D26');
    }
  }

  function getInitialTheme() {
    const existing = document.documentElement.getAttribute('data-theme');
    if (existing === 'dark' || existing === 'light') return existing;
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {
      /* ignore storage restrictions */
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  applyTheme(getInitialTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (_) {
        /* ignore storage restrictions */
      }
    });
  }

  /* ------------------------------------------------------------------------
     1c. Gentle Forest & Mountain Soundscape (Web Audio API, Click-to-Start)
     ------------------------------------------------------------------------ */
  const soundToggle = document.getElementById('sound-toggle');

  let audioCtx = null;
  let masterGain = null;
  let birdTimer = null;
  let isAudioPlaying = false;

  function updateSoundButton(playing) {
    if (!soundToggle) return;
    soundToggle.setAttribute('aria-pressed', String(playing));
    soundToggle.classList.toggle('is-playing', Boolean(playing));
    soundToggle.setAttribute(
      'aria-label',
      playing ? 'Waldklang stummschalten' : 'Waldklang einschalten'
    );
    soundToggle.setAttribute(
      'title',
      playing ? 'Waldklang aktiv — klicken zum Ausschalten' : 'Sanfte Naturgeräusche abspielen'
    );
  }

  function createPinkNoiseBuffer(ctx, durationSec) {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch += 1) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;

      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.032;
        b6 = white * 0.115926;
      }

      const fadeSamples = Math.min(2048, Math.floor(length / 10));
      for (let i = 0; i < fadeSamples; i += 1) {
        const t = i / fadeSamples;
        data[length - fadeSamples + i] =
          data[length - fadeSamples + i] * (1 - t) + data[i] * t;
      }
    }
    return buffer;
  }

  function scheduleDistantBird(initialDelayMs) {
    if (!audioCtx || !masterGain || !isAudioPlaying) return;
    const delayMs = typeof initialDelayMs === 'number'
      ? initialDelayMs
      : 4500 + Math.random() * 6500;

    birdTimer = window.setTimeout(() => {
      if (!audioCtx || audioCtx.state !== 'running' || !isAudioPlaying) return;

      const now = audioCtx.currentTime;
      const phrase = Math.random() > 0.45 ? [1, 1.14, 0.94] : [1, 0.88];
      const baseFreq = 1850 + Math.random() * 650;

      phrase.forEach((ratio, idx) => {
        const start = now + idx * (0.19 + Math.random() * 0.06);
        const dur = 0.14 + Math.random() * 0.07;

        const osc = audioCtx.createOscillator();
        const env = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * ratio, start);
        osc.frequency.exponentialRampToValueAtTime(
          baseFreq * ratio * (idx % 2 === 0 ? 1.09 : 0.91),
          start + dur
        );

        filter.type = 'lowpass';
        filter.frequency.value = 3200;

        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(0.036, start + dur * 0.35);
        env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        osc.connect(filter);
        filter.connect(env);
        env.connect(masterGain);

        osc.start(start);
        osc.stop(start + dur + 0.03);
      });

      scheduleDistantBird();
    }, delayMs);
  }

  function buildAudioGraph() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    if (audioCtx) return true;

    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);

    const pinkBuffer = createPinkNoiseBuffer(audioCtx, 6);

    // Layer 1: Very soft, warm pine-treetop breeze (lowpass-rounded, zero harsh hiss)
    const windSrc = audioCtx.createBufferSource();
    windSrc.buffer = pinkBuffer;
    windSrc.loop = true;

    const windFilter = audioCtx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 280;
    windFilter.Q.value = 0.95;

    const windLowpass = audioCtx.createBiquadFilter();
    windLowpass.type = 'lowpass';
    windLowpass.frequency.value = 620;

    const windLfo = audioCtx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.value = 0.06;
    const windLfoDepth = audioCtx.createGain();
    windLfoDepth.gain.value = 95;
    windLfo.connect(windLfoDepth);
    windLfoDepth.connect(windFilter.frequency);

    const windGain = audioCtx.createGain();
    windGain.gain.value = 0.34;

    windSrc.connect(windFilter);
    windFilter.connect(windLowpass);
    windLowpass.connect(windGain);
    windGain.connect(masterGain);

    // Layer 2: Barely-there distant mountain brook murmur
    const brookSrc = audioCtx.createBufferSource();
    brookSrc.buffer = pinkBuffer;
    brookSrc.loop = true;

    const brookBand = audioCtx.createBiquadFilter();
    brookBand.type = 'bandpass';
    brookBand.frequency.value = 640;
    brookBand.Q.value = 1.4;

    const brookSoften = audioCtx.createBiquadFilter();
    brookSoften.type = 'lowpass';
    brookSoften.frequency.value = 1150;

    const brookLfo = audioCtx.createOscillator();
    brookLfo.type = 'sine';
    brookLfo.frequency.value = 0.22;
    const brookLfoDepth = audioCtx.createGain();
    brookLfoDepth.gain.value = 70;
    brookLfo.connect(brookLfoDepth);
    brookLfoDepth.connect(brookBand.frequency);

    const brookGain = audioCtx.createGain();
    brookGain.gain.value = 0.1;

    brookSrc.connect(brookBand);
    brookBand.connect(brookSoften);
    brookSoften.connect(brookGain);
    brookGain.connect(masterGain);

    windSrc.start(0);
    windLfo.start(0);
    brookSrc.start(0, 2.3);
    brookLfo.start(0);

    return true;
  }

  function beginFadeIn(fadeSeconds) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.28, now + fadeSeconds);

    isAudioPlaying = true;
    updateSoundButton(true);
    if (birdTimer) window.clearTimeout(birdTimer);
    scheduleDistantBird(1800);
  }

  function startNatureSound() {
    if (!buildAudioGraph() || !audioCtx || !masterGain) return;

    if (audioCtx.state === 'running') {
      beginFadeIn(1.2);
      return;
    }

    try {
      const resumePromise = audioCtx.resume();
      if (resumePromise && typeof resumePromise.then === 'function') {
        resumePromise
          .then(() => {
            if (audioCtx && audioCtx.state === 'running') {
              beginFadeIn(1.2);
            }
          })
          .catch(() => {});
      }
      if (audioCtx.state === 'running') {
        beginFadeIn(1.2);
      }
    } catch (_) {
      /* ignore audio errors */
    }
  }

  function stopNatureSound() {
    isAudioPlaying = false;
    if (birdTimer) {
      window.clearTimeout(birdTimer);
      birdTimer = null;
    }
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      window.setTimeout(() => {
        if (!isAudioPlaying && audioCtx && audioCtx.state === 'running') {
          audioCtx.suspend().catch(() => {});
        }
      }, 400);
    }
    updateSoundButton(false);
  }

  updateSoundButton(false);

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      if (isAudioPlaying) {
        stopNatureSound();
      } else {
        startNatureSound();
      }
    });
  }

  /* ------------------------------------------------------------------------
     1d. Subtle Abstract Header Jogger (left -> right every 4 minutes)
     ------------------------------------------------------------------------ */
  const siteHeader = document.querySelector('.site-header');
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (siteHeader && !prefersReducedMotion) {
    const track = document.createElement('div');
    track.className = 'header-runner-track';
    track.setAttribute('aria-hidden', 'true');
    track.innerHTML = `
      <div class="header-runner" id="header-runner">
        <div class="header-runner-shadow"></div>
        <div class="header-runner-hop">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <g class="runner-body">
              <circle cx="14.2" cy="4.2" r="1.95" fill="currentColor" />
              <path class="runner-arm-b" d="M12.4 7.6 L11.8 10.6 L14.5 10.2" fill="none" stroke="currentColor" stroke-opacity="0.52" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" />
              <path class="runner-leg-b" d="M10.8 12.2 L12.3 15.6 L10.2 19.2" fill="none" stroke="currentColor" stroke-opacity="0.52" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              <line x1="13" y1="6.8" x2="10.8" y2="12.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              <path class="runner-leg-a" d="M10.8 12.2 L12.3 15.6 L10.2 19.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
              <path class="runner-arm-a" d="M12.4 7.6 L11.8 10.6 L14.5 10.2" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
            </g>
          </svg>
        </div>
      </div>
    `;
    siteHeader.appendChild(track);

    const runnerEl = track.querySelector('#header-runner');
    const FOUR_MINUTES_MS = 4 * 60 * 1000;

    const triggerJog = () => {
      if (!runnerEl) return;
      runnerEl.classList.remove('is-running');
      // Force reflow so the CSS animation restarts cleanly from the left edge
      void runnerEl.offsetWidth;
      runnerEl.classList.add('is-running');
    };

    if (runnerEl) {
      runnerEl.addEventListener('animationend', (event) => {
        if (event.animationName === 'header-runner-cross') {
          runnerEl.classList.remove('is-running');
        }
      });

      // Start shortly after page load so visitors see it, then repeat every 4 minutes
      window.setTimeout(() => {
        triggerJog();
        window.setInterval(triggerJog, FOUR_MINUTES_MS);
      }, 2500);
    }
  }

  /* ------------------------------------------------------------------------
     2. Desktop Navigation Dropdown ("Laufwissen")
     ------------------------------------------------------------------------ */
  const dropdownBtn = document.getElementById('nav-dropdown-btn');
  const dropdownMenu = document.getElementById('nav-dropdown-menu');

  function setDropdownOpen(isOpen) {
    if (!dropdownBtn || !dropdownMenu) return;
    dropdownBtn.setAttribute('aria-expanded', String(isOpen));
    dropdownMenu.hidden = !isOpen;
  }

  if (dropdownBtn && dropdownMenu) {
    dropdownBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const expanded = dropdownBtn.getAttribute('aria-expanded') === 'true';
      setDropdownOpen(!expanded);
    });

    document.addEventListener('click', (event) => {
      if (
        !dropdownMenu.hidden &&
        !dropdownMenu.contains(event.target) &&
        !dropdownBtn.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !dropdownMenu.hidden) {
        setDropdownOpen(false);
        dropdownBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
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
     4. Active Section Highlighting in Header Nav (for in-page hash links)
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const startNavLink = navLinks.find((link) => link.getAttribute('aria-current') === 'page');
  const hashNavLinks = navLinks.filter((link) => {
    const href = link.getAttribute('href') || '';
    return href.startsWith('#') && href.length > 1;
  });

  const observedSections = hashNavLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeHref = `#${entry.target.id}`;
            if (startNavLink) startNavLink.classList.remove('is-active');
            hashNavLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === activeHref);
            });
          }
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );

    observedSections.forEach((sec) => navObserver.observe(sec));

    if (startNavLink) {
      window.addEventListener(
        'scroll',
        () => {
          if (window.scrollY < 240) {
            hashNavLinks.forEach((link) => link.classList.remove('is-active'));
            startNavLink.classList.add('is-active');
          }
        },
        { passive: true }
      );
    }
  }

  /* ------------------------------------------------------------------------
     5. Subtle Scroll Reveal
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
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     6. Sample Training Week Switcher (trainingsaufbau.html)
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
        { day: 'Mi', tag: 'Qualität', tagClass: 'zone-tag--tempo', title: 'Schwellenlauf', detail: 'Einlaufen, 3×10 Min. im kontrollierten Schwellentempo, Auslaufen.' },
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
     7. Laufgrundlagen Interactive Accordion (laufgrundlagen.html)
     ------------------------------------------------------------------------ */
  const techTriggers = Array.from(document.querySelectorAll('.technique-trigger'));
  techTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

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
     8. Pace & Training Zones Calculator (pace-rechner.html)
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

  updateCalculator();

  /* ------------------------------------------------------------------------
     9. Interactive Checklists with localStorage Persistence
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-checklist]').forEach((box) => {
    const checkboxes = Array.from(box.querySelectorAll('input[type="checkbox"]'));
    const counter = box.querySelector('[data-checklist-counter]');
    const pageKey = window.location.pathname.split('/').pop() || 'index.html';

    // Restore previously saved state
    checkboxes.forEach((cb) => {
      if (!cb.id) return;
      try {
        const saved = localStorage.getItem(`spurwechsel-check:${pageKey}:${cb.id}`);
        if (saved === '1') cb.checked = true;
      } catch (e) {
        // Ignore storage errors in restricted browsing modes
      }
    });

    // Inject subtle reset button beside the counter
    let resetBtn = null;
    if (counter && counter.parentElement) {
      const wrap = document.createElement('div');
      wrap.className = 'checklist-controls';
      counter.parentElement.insertBefore(wrap, counter);
      wrap.appendChild(counter);

      resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'checklist-reset';
      resetBtn.textContent = 'Zurücksetzen';
      resetBtn.hidden = true;
      wrap.appendChild(resetBtn);

      resetBtn.addEventListener('click', () => {
        checkboxes.forEach((cb) => {
          cb.checked = false;
          if (cb.id) {
            try {
              localStorage.removeItem(`spurwechsel-check:${pageKey}:${cb.id}`);
            } catch (e) {
              // Ignore
            }
          }
        });
        updateChecklist();
      });
    }

    function updateChecklist() {
      let checked = 0;
      checkboxes.forEach((cb) => {
        const label = cb.closest('.checklist-item');
        if (cb.checked) checked += 1;
        if (label) label.classList.toggle('is-checked', cb.checked);
        if (cb.id) {
          try {
            if (cb.checked) {
              localStorage.setItem(`spurwechsel-check:${pageKey}:${cb.id}`, '1');
            } else {
              localStorage.removeItem(`spurwechsel-check:${pageKey}:${cb.id}`);
            }
          } catch (e) {
            // Ignore
          }
        }
      });
      if (counter) {
        counter.textContent = `${checked} / ${checkboxes.length} abgehakt`;
      }
      if (resetBtn) {
        resetBtn.hidden = checked === 0;
      }
    }

    checkboxes.forEach((cb) => cb.addEventListener('change', updateChecklist));
    updateChecklist();
  });

  /* ------------------------------------------------------------------------
     10. Race Distance Switcher (wettkampf.html)
     ------------------------------------------------------------------------ */
  const RACE_GUIDES = {
    '5k': {
      title: '5-km-Wettkampf — Der ideale Einstieg & Tempocheck',
      duration: '6–8 Wochen Vorbereitung (ab ca. 20 Min. durchlaufen)',
      longRun: 'Längster Lauf: 7–8 km im lockeren Tempo',
      keySession: 'Schlüsseleinheit: Fahrtspiel oder 6×2 Min. zügig mit 2 Min. Trabpause',
      taper: 'Tapering: 5–7 Tage vorher Umfang leicht reduzieren, 2 Tage vorher 20 Min. locker + 3 Steigerungen.',
      pacing: 'Pacing-Tipp: Den ersten Kilometer bewusst 5–10 Sekunden langsamer angehen als gefühlt möglich — ab km 3 darfst du Tempo aufnehmen.',
    },
    '10k': {
      title: '10-km-Wettkampf — Balance aus Ausdauer und Rhythmus',
      duration: '8–10 Wochen Vorbereitung (ab 3×/Woche regelmäßig laufen)',
      longRun: 'Längster Lauf: 12–14 km entspannt im Grundlagenbereich',
      keySession: 'Schlüsseleinheit: 3×8–10 Min. im zügigen Schwellentempo mit 3 Min. Trabpause',
      taper: 'Tapering: Letzte 7–10 Tage ca. 30 % weniger Kilometer, kurze spritzige Reize beibehalten.',
      pacing: 'Pacing-Tipp: Gleichmäßige Splits sind Gold wert — Kilometer 1–3 kontrolliert, 4–7 im Rhythmus, 8–10 mutig ins Ziel.',
    },
    hm: {
      title: 'Halbmarathon (21,1 km) — Geduld, Konstanz & Energie',
      duration: '12–16 Wochen Vorbereitung (ab ca. 10 km sicherer Basis)',
      longRun: 'Längster Lauf: 18–20 km etwa 2–3 Wochen vor dem Start',
      keySession: 'Schlüsseleinheit: Langer Lauf + einzelne Abschnitte im geplanten Halbmarathon-Tempo',
      taper: 'Tapering: Letzte 14 Tage Umfang um 25–40 % reduzieren, Schlaf & Kohlenhydrate priorisieren.',
      pacing: 'Pacing-Tipp: Die ersten 10 km sollten sich „fast zu leicht“ anfühlen — das Rennen beginnt gedanklich erst ab Kilometer 15. Verpflegung ab km 5 regelmäßig nutzen!',
    },
    trail: {
      title: 'Erster Trail-Lauf (10–25 km) — Natur, Trittsicherheit & Gelassenheit',
      duration: '8–12 Wochen Vorbereitung (1×/Woche auf Wald-, Schotter- oder Wurzelwegen)',
      longRun: 'Ausdauer & Höhenmeter: Zeit auf den Beinen zählt mehr als Kilometer — zügiges Bergauf-Gehen (Power-Hiking) bewusst üben',
      keySession: 'Schlüsseleinheit: Hügeliges Fahrtspiel auf unebenem Untergrund + lockeres, kurzes Bergab-Laufen für Trittsicherheit',
      taper: 'Letzte Tage & Pflichtausrüstung: Ausschreibung prüfen (oft Trinkbecher, Windjacke oder Handy Pflicht), Profilsohle vorab einlaufen.',
      pacing: 'Pacing-Tipp: Vergiss deine Straßen-Pace! Steuere nach Gefühl und Atmung, gehe steile Rampen frühzeitig zügig hoch und genieße die Trails.',
    },
  };

  const raceTabBtns = Array.from(document.querySelectorAll('.seg-btn[data-race]'));
  const racePanel = document.getElementById('race-guide-panel');

  function renderRaceGuide(key, triggerId) {
    const data = RACE_GUIDES[key];
    if (!data || !racePanel) return;
    racePanel.setAttribute('aria-labelledby', triggerId);
    racePanel.innerHTML = `
      <h3>${data.title}</h3>
      <div class="split-cards" style="margin-top:1.25rem;">
        <div>
          <ul class="editorial-list">
            <li><strong>Vorlaufzeit:</strong> ${data.duration}</li>
            <li><strong>Ausdauer-Basis:</strong> ${data.longRun}</li>
            <li><strong>Qualitätsreiz:</strong> ${data.keySession}</li>
          </ul>
        </div>
        <div>
          <ul class="editorial-list">
            <li><strong>Letzte Tage:</strong> ${data.taper}</li>
            <li><strong>Renn-Strategie:</strong> ${data.pacing}</li>
          </ul>
        </div>
      </div>
    `;
  }

  raceTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      raceTabBtns.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      renderRaceGuide(btn.dataset.race, btn.id);
    });
  });

  /* ------------------------------------------------------------------------
     11. Contact Form (index.html)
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
        formStatus.classList.remove('is-success');
        formStatus.classList.add('is-error');
        formStatus.textContent =
          'Bitte fülle deinen Namen, eine gültige E-Mail-Adresse und eine kurze Nachricht aus.';
        return;
      }

      const subject = encodeURIComponent(`Lauftraining-Anfrage: ${topic}`);
      const body = encodeURIComponent(
        `Hallo,\n\nich heiße ${name} (${email}) und melde mich zum Thema „${topic}“:\n\n${message}\n\nViele Grüße\n${name}`
      );
      const mailtoHref = `mailto:hallo@spurwechsel-laufen.de?subject=${subject}&body=${body}`;

      formStatus.hidden = false;
      formStatus.classList.remove('is-error');
      formStatus.classList.add('is-success');
      formStatus.innerHTML = `Vielen Dank, <strong>${name.replace(/[<>&"']/g, '')}</strong>! Deine Nachricht ist vorbereitet. <a href="${mailtoHref}" style="text-decoration:underline;font-weight:600;">Jetzt im E-Mail-Programm öffnen</a>.`;
    });
  }

  /* ------------------------------------------------------------------------
     12. Interactive Running Psychology Reflection (kopf-motivation.html)
     ------------------------------------------------------------------------ */
  const mindQuiz = document.getElementById('mind-quiz');
  const mindResult = document.getElementById('mind-result');

  if (mindQuiz && mindResult) {
    const state = {
      energy: 'ruhe',
      hurdle: 'alltag',
      numbers: 'druck',
    };

    const ENERGY_INSIGHTS = {
      ruhe: {
        title: 'Du tankst über Ruhe, Natur & Fokus',
        tip: 'Plane mindestens einen Lauf pro Woche bewusst als „Kopf-frei-Runde“ ohne Musik oder Tempo-Ziel — am liebsten auf weichen Wald- oder Parkwegen.',
      },
      gruppe: {
        title: 'Du blühst im Austausch & Miteinander auf',
        tip: 'Verbindlichkeit über Menschen schlägt reine Willenskraft: Ein fester Wochen-Termin mit einer Laufpartnerin oder kleinen Gruppe macht Dranbleiben mühelos.',
      },
      ziel: {
        title: 'Du liebst klare Entwicklung & sichtbare Meilensteine',
        tip: 'Setz dir ein greifbares 8- bis 12-Wochen-Projekt (z. B. erste 5 km durchlaufen, sauberer Laufstil oder erster 10er) — und feiere auch Zwischenschritte wie Konstanz und Technik-Gefühl.',
      },
    };

    const HURDLE_TIPS = {
      alltag: '<strong>Gegen den vollen Alltag (Wenn-Dann-Plan):</strong> Lege feste Mini-Anker statt vager Vorsätze — z. B. „Wenn ich dienstags den Laptop schließe, ziehe ich sofort die bereitgelegten Laufschuhe an und laufe mindestens 15 Minuten.“',
      zweifel: '<strong>Gegen Perfektionismus & Zweifel (10-Minuten-Regel):</strong> Erlaube dir ausdrücklich, nach 10 Minuten umzudrehen, wenn es sich wirklich zäh anfühlt. In 9 von 10 Fällen löst sich die Schwere genau nach Minute 8.',
      tempo: '<strong>Gegen Überforderung (80-%-Gelassenheit):</strong> Wenn Laufen sich jedes Mal wie ein Kampf anfühlt, war meist nicht deine Disziplin zu klein — sondern das Starttempo zu hoch. Gehpausen und langsames Anlaufen sind Profi-Strategie.',
    };

    const NUMBER_TIPS = {
      druck: '<strong>Umgang mit Uhr & Zahlen:</strong> Stell deine Uhr für lockere Läufe auf „nur Zeit“ oder dreh sie testweise nach innen. Verknüpfe Stolz mit deiner Konstanz und deinem Körpergefühl statt mit Pace-Screenshots.',
      kompass: '<strong>Umgang mit Uhr & Zahlen:</strong> Nutze Daten als neugieriges Feedback statt als Bewertung — vergleiche dich nur mit deinem eigenen Verlauf über Monate, nie mit einzelnen Tagesformen anderer.',
    };

    function renderMindResult() {
      const e = ENERGY_INSIGHTS[state.energy];
      const h = HURDLE_TIPS[state.hurdle];
      const n = NUMBER_TIPS[state.numbers];
      mindResult.innerHTML = `
        <span class="eyebrow" style="margin-bottom:0.45rem;">Dein persönlicher Trail-&amp;-Mind-Impuls</span>
        <h3>${e.title}</h3>
        <p>${e.tip}</p>
        <ul class="editorial-list" style="margin-top:1rem;">
          <li>${h}</li>
          <li>${n}</li>
        </ul>
      `;
    }

    mindQuiz.querySelectorAll('.seg-btn[data-mind-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.mindGroup;
        const val = btn.dataset.mindValue;
        state[group] = val;
        mindQuiz
          .querySelectorAll(`.seg-btn[data-mind-group="${group}"]`)
          .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderMindResult();
      });
    });

    renderMindResult();
  }
})();
