# Lauftraining — Website für Laufcoaching & Trainingsgrundlagen

Statisches Website-Grundgerüst (reines HTML, CSS und JavaScript — ohne Build-Schritt) für den Auftritt als zertifizierte Lauftrainerin, direkt bereit für **GitHub Pages**.

## Enthaltene Sektionen

- **Hero & Schnelleinstieg**: Klare Positionierung, Kernprinzipien (`80/20`, `3+1`) und direkte Sprungmarken
- **Trainingsaufbau (`#trainingsaufbau`)**: 80/20-Prinzip, die 4 Bausteine einer Laufwoche, interaktiver Wochenplan-Umschalter (*Einsteiger*, *Fortgeschritten*, *Halbmarathon*) und 3+1-Steigerungsrhythmus
- **Laufgrundlagen (`#laufgrundlagen`)**: Interaktiver Technik-Leitfaden (Körperhaltung, Fußaufsatz & Schrittfrequenz, Armarbeit, Atmung, Schuhe/Untergrund) sowie 5-Minuten-Lauf-ABC
- **Pace- & Trainingszonen-Rechner (`#pace-rechner`)**: Berechnet aus Distanz und Ziel-/Referenzzeit die Durchschnitts-Pace, Geschwindigkeit und 5 Trainingsbereiche
- **Angebote (`#angebote`)**: Starter-Struktur für Lauf-Check, 1:1-Trainingsplanung und Laufkurse/Workshops
- **Über mich (`#ueber-mich`)**: Persönlicher Vorstellungsbereich mit Zitat, Porträt und Qualifikationen
- **Häufige Fragen (`#faq`)**: Aufklappbare Antworten auf typische Fragen von Einsteigerinnen und Hobbyläufern
- **Kontakt (`#kontakt`)**: Kontaktbereich mit statischem Formular (Client-Validierung & `mailto:`-Vorbereitung)

## Mit GitHub Pages veröffentlichen

1. Änderungen auf `main` committen und pushen.
2. Im GitHub-Repository unter **Settings → Pages** öffnen.
3. Bei **Build and deployment → Source** die Option **Deploy from a branch** wählen.
4. Als Branch **`main`** und Ordner **`/ (root)`** auswählen und auf **Save** klicken.
5. Nach 1–2 Minuten ist die Website unter `https://kaempfea.github.io/lauftraining/` erreichbar.

## Später einfach personalisieren

- **Eigenes Foto & Laufbilder**: Bilder unter `assets/images/` (`hero-runner.jpg`, `running-technique.jpg`, `coach-portrait.jpg`) gegen eigene Fotos austauschen.
- **Name, Bio & Qualifikationen**: Im Abschnitt `#ueber-mich` in `index.html` anpassen.
- **E-Mail-Adresse & Formular**: `hallo@beispiel-lauftraining.de` in `index.html` und `script.js` ersetzen (oder später z. B. Formspree anbinden).
- **Impressum & Datenschutz**: Vor öffentlicher Bewerbung entsprechende Unterseiten ergänzen und im Footer verlinken.