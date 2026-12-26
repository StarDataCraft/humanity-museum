# Humanity: The Art of Remembering

A calm, accessible museum game for the web. The player restores an unfinished museum through 24 hands-on experiences, then keeps their own memories in a private album.

It is a game, not a medical product. It does not test, measure, prevent or treat anything.

**Play it:** https://stardatacraft.github.io/humanity-museum/

## Run it

Needs Node 20 or later.

```
npm install
npm run dev            # work on it
npm test               # rules, saving, content, contrast
npm run build          # finished site in dist/
npm run build:single   # one self-contained HTML file in dist-single/
npm run docs           # regenerate docs/COMPLETED.md and docs/ROADMAP.md
```

Browser tests need Python with Playwright: `npm run build && npm run preview`, then `npm run e2e`, `npm run e2e:hand` and `python3 e2e/device.py`.

To publish, upload `dist/` to any static host. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Where things are

| Module | File |
|---|---|
| WorldAtlas | `src/ui/Atlas.tsx` |
| GalleryEngine | `src/ui/Home.tsx` |
| LevelEngine | `src/ui/Play.tsx`, `src/levels/index.ts` |
| Level rules (no drawing, fully tested) | `src/levels/logic.ts` |
| CulturalContentRegistry | `src/content/meta.ts`, `src/content/entities.ts` |
| ArtStyleRegistry | `src/content/styles.ts` |
| AssetLicenseRegistry | `src/content/licenses.ts` |
| HintEngine | `src/core/hints.ts` |
| AdaptiveChallengeEngine | `src/core/adaptive.ts` |
| SpeechNarration | `src/core/speech.ts` |
| AccessibilitySettings | `src/ui/Settings.tsx`, `src/styles.css` |
| PersonalMemoryGallery | `src/life/` |
| MuseumCurator | `src/museum/Collection.tsx` |
| SaveAndRestore | `src/core/store.ts`, `src/core/db.ts`, `src/core/backup.ts` |
| LocalizationEngine | `src/core/i18n.ts`, `src/locales/` |

[docs/ADDING_CONTENT.md](docs/ADDING_CONTENT.md) explains how to add a level, a culture or a language.

## What has and has not been tested

Tested automatically, in Chromium at phone size: every level at three settings, all help stages, saving and reloading, backup, largest text, strong contrast, a right-to-left layout, touch target size, overflow, recording with a simulated microphone, and opening without a network.

**Not yet tested:** real iPhones and Android phones, Safari, WeChat's browser, screen readers, microphone recording on a real device, networks in mainland China, and, above all, real players. Use [docs/PLAYTESTING.md](docs/PLAYTESTING.md).

## Known limits

- English only. The structure is ready for other languages, but no translation has been made.
- Narration uses the voice on the device. Quality varies, and some devices have none. The app says so and stays playable.
- Memories live in one browser on one device. Clearing browser data deletes them, so the album offers a book and a backup file.
- Several sources are named but not yet checked line by line. They are marked in the app and listed in `docs/COMPLETED.md`.

## Licences

Drawings and sounds are original to this project. Fonts are under the SIL Open Font License (`LICENSES/`). Land outlines are Natural Earth, public domain.
