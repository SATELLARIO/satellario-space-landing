# SATELLARIO — Space Landing Page

Marketing landing page for **SATELLARIO**, a space-tech venture providing real-time global GNSS jamming and spoofing detection through a constellation of edge-AI-powered PocketQube satellites.

## Live Site

**[satellario.space](https://satellario.space)**

Deployed via GitHub Pages from the `master` branch root.

## Contents

```
index.html     — Page markup: six scroll-driven parallax scenes + contact dialogs
styles.css     — Layout, type, witness marks, responsive rules
app.js         — Parallax engine (all state is a pure function of scroll progress)
privacy.html   — Privacy notice (EN / IT)
assets/layers/ — Photographic layers per scene (scene / mid / near, 3840 px webp)
assets/fonts/  — Space Grotesk + Space Mono (self-hosted woff2)
assets/logo/   — Logo and favicons
assets/og/     — Social preview image
```

## Scenes

1. **Cover** — Lake Como, a SATELLARIO node on the mast
2. **Harbour** — "Your receiver can be lied to."
3. **Ship bridge** — "The screen looks fine. The position is wrong."
4. **Rooftop node** — "Terabytes in, one line of evidence out."
5. **Night sky** — "Ground first. Orbit when it adds coverage."
6. **Finale** — Host a pilot node / Partner or invest

## Technology

- Plain HTML / CSS / JavaScript, no build step, no third-party requests
- Fixed stage over a 900vh scroll track; scenes change with camera-tilt transitions
- Three parallax planes per scene plus pointer parallax on fine pointers
- Gold corner-bracket "witness marks" pinned to objects in the photos
- Honours `prefers-reduced-motion` (crossfades instead of camera moves)
- Screen-reader copy of the whole story in a visually hidden `<main>`
- QA helpers: `?p=0.5&screenshot` renders a fixed scroll position

## Responsive Design

At ≤ 760 px the copy goes full-width and left-aligned, witness marks and the secondary header button are hidden, and the sample event record is shown inline. Marks are also hidden below 560 px viewport height.

## Brand

| Token | Hex | Usage |
|---|---|---|
| Prussian Blue | `#112F56` | Authority, depth |
| Sky Blue | `#2F6DD0` | Signal, interaction (Calcio Lecco) |
| Amber | `#B7791F` | Alerts, highlights |
| White | `#FAFBFC` | Clarity, space |

## Contact

[access@satellario.space](mailto:access@satellario.space)

---

© 2026 SATELLARIO · Signal Integrity from Orbit
