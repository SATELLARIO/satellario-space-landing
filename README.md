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
- The scene on screen loads first and alone, the others follow nearest first; a CSS gradient stands in until a photo arrives
- Honours `prefers-reduced-motion` (crossfades instead of camera moves)
- Screen-reader copy of the whole story in a visually hidden `<main>`
- QA helpers: `?p=0.5&screenshot` renders a fixed scroll position

## Responsive Design

The photographs are 16:9 and every scene is a stack of cut-outs, so narrower screens get a recomposed frame rather than a centre crop. At 16:10 and wider nothing below applies.

- **Taller than 16:10**: `--pan` slides each plane so the subject of the photograph stays in frame (`-1` = right edge, `1` = left edge); `--zoom`, `--nudge` and `--rise` fine-tune it per scene in `styles.css`
- **Upright or short screens**: the witness-mark plates hang above or below the brackets instead of beside them
- **Phones, upright** (≤ 760 px): copy full width and left-aligned, foreground cut-outs scaled down, secondary header button hidden
- **Phones, sideways** (≤ 500 px high): compact type and header, safe-area insets for the notch
- **Tablets, upright**: larger type
- Layout uses `svh` / `lvh`, and scroll progress is measured in CSS `vh`, so the collapsing mobile URL bar moves nothing. Rotating the device keeps the current scene
- Marks are hidden in desktop windows 501 to 560 px high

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
