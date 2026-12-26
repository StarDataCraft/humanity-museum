# 人间旧物：这是什么？ / Humanity: What is this?

**Play it / 开始玩:** https://stardatacraft.github.io/humanity-museum/

## What it is for

A family gets curious about a strange old thing, and ends up talking about their own.

1. Something real lies under a cloth. Lift it and guess.
2. Turn it over, look closer, and try it out. Change your guess if you like. Up to four people can guess.
3. The answer is told.
4. **Your turn.** Photograph something odd from home, invent two untrue answers, and pass the phone. When they have guessed, tell the story, and keep it.

Museum objects and family objects stand side by side in one cabinet. There is no score, clock, account, advertising or tracking. It is a game, not a medical product.

If a new idea does not make people curious or start them talking, it does not belong here.

## The five objects

Snow goggles, a Marshall Islands stick chart, an incense clock, a khipu, and a Roman dodecahedron, which nobody can explain. Sources are linked in the game.

An earlier version had 24 separate activities. It worked, but it was not fun, so it was put away. It is still in the first commit.

## Work on it

Node 20 or later.

```
npm install
npm run dev
npm test
npm run build      # finished site in dist/
```

Full playthrough (Python with Playwright): `npm run build && npm run preview`, then `npm run e2e`.

Every push to `main` tests and publishes the site. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

| What | Where |
|---|---|
| Object facts and rules | `src/game/objects.ts` |
| Drawings | `src/game/Art.tsx` |
| Trying things out | `src/game/Tries.tsx` |
| A round, from cloth to answer | `src/game/Round.tsx` |
| Your turn | `src/game/Mine.tsx` |
| Words, English and Chinese | `src/words/` |

To add an object, see [docs/ADDING_OBJECTS.md](docs/ADDING_OBJECTS.md).

## Known limits

- Everybody plays on one phone. Family far away cannot guess yet.
- Photographs and stories live in one browser on one device. Settings has a backup.
- Tested in Chromium at phone size. Not yet tested on real phones, in WeChat, or with a screen reader.

Drawings and sounds are original. Fonts are under the SIL Open Font License (`LICENSES/`).
