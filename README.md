# Lauftraining — Website für Laufcoaching & Laufwissen

Statische Multi-Page-Website (reines HTML, CSS und JavaScript — ohne Build-Schritt) für den Auftritt als zertifizierte Lauftrainerin, veröffentlicht über **GitHub Pages**:

**Live-Website:** https://kaempfea.github.io/lauftraining/

## Seitenstruktur

### Startseite
- **`index.html`** — Hero, **Über mich** (direkt an Position 2), 7-Kapitel-Übersicht (*Laufwissen*), Coaching-Angebote, FAQ und Kontakt

### Laufwissen (7 Unterseiten)
1. **`einstieg.html`** — Einstieg ins Laufen & Ausrüstung (Schuhe, +10-°C-Kleidungsregel, Puls vs. Körpergefühl, interaktive Start-Checkliste)
2. **`laufgrundlagen.html`** — Laufgrundlagen & Technik (Körperhaltung, Fußaufsatz, Armarbeit, Atmung, Untergrund & 5-Minuten-Lauf-ABC)
3. **`trainingsaufbau.html`** — Trainingsaufbau (80/20-Prinzip, 4 Bausteine, interaktive Beispielwochen 3×/4×/5×, 3+1-Steigerung)
4. **`pace-rechner.html`** — Interaktiver Pace- & Trainingszonen-Rechner
5. **`kraft-praevention.html`** — Kraft, Mobilität & Verletzungsprävention (15-Minuten-Routine, Mobilität, Lauf-Ampel)
6. **`ernaehrung-regeneration.html`** — Ernährung & Regeneration (Timing rund um den Lauf, 4 Regenerations-Säulen)
7. **`wettkampf.html`** — Wettkampf-Vorbereitung für 5 km, 10 km & Halbmarathon (Distanz-Umschalter, Tapering-Zeitstrahl, interaktive Race-Day-Checkliste)

## Gemeinsame Dateien
- `styles.css` – Zentrales Editorial-Designsystem & Responsive-Layout
- `script.js` – Dropdown-Navigation, mobiles Menü, Wochenplan- & Wettkampf-Umschalter, Pace-Rechner, Technik-Akkordeon, interaktive Checklisten & Formular-Validierung
- `assets/images/` – Fotos (`hero-runner.jpg`, `running-technique.jpg`, `coach-portrait.jpg`)
- `.nojekyll` – Direkte Auslieferung auf GitHub Pages ohne Jekyll-Build