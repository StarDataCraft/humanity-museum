# 人间旧物：这是什么？ / Humanity: What is this?

**Play it / 开始玩:** https://stardatacraft.github.io/humanity-museum/

## What it is for

A family gets curious about a strange old thing, and ends up talking about their own.

1. Something real lies under a cloth. Lift it and guess.
2. Turn it over, look closer, and try it out. Change your guess if you like. Up to four people can guess.
3. The answer is told.
4. **Your turn.** Tap and talk: every round ends with a question for the family, answered by voice or in writing. Or photograph something odd from home, invent two untrue answers, and pass the phone. When they have guessed, tell the story, and keep it.

Museum objects and family objects stand side by side in one cabinet. There is no score, clock, account, advertising or tracking. It is a game, not a medical product.

If a new idea does not make people curious or start them talking, it does not belong here.

## Three places

- **Today.** Three small things: lift one cloth, ask someone at home one question, meet one old friend through a keyhole. The next one is always offered at the end of the last. No streaks, nothing to lose.
- **Rooms.** All twenty-nine things in ten rooms, a different one on show every week, and a globe to spin.
- **Our home.** Things you brought, places from memory, letters, every answer the family gave, your collection, and exhibitions you put together yourself: choose, hang, record a guide, cut the ribbon, save it as a file and send it.

"Back" always leads to the place you came from.

## What is under the cloths

**Five strange objects.**
 Snow goggles, a Marshall Islands stick chart, an incense clock, a khipu, and a Roman dodecahedron, which nobody can explain. Sources are linked in the game.

**Twenty-four questions.** Each cloth asks one: *No cement. Will it stand by itself?* You guess, find out with your own hands, and then hear the story. They stand on four shelves:

- How did they make that? Woodblock print, Egyptian painting, rose window, star tiles, Andean weaving, adire, jogakbo, timber brackets
- How did they build it, and get there? Arch, Persian garden, desert caravan, star navigation
- Listen, look, tell. Guqin, bell pattern, shadow puppets, Ananse, early Chinese characters, a Dutch table
- Can that be true? Measuring the Earth, Maya numbers, Indus weights, Great Zimbabwe, the same ship, an island at night

**Six places from memory.** A living room, a table, a school bag, the way home, a corner shop: build one as you remember it, hide one thing that was never there, and pass the phone. Every wrong tap is a true thing with a story. The sixth is a letter, sealed until somebody opens it.

**Ideas for later.** 340 things nobody has made yet, in both languages: turn one over, mark the ones you want, copy or send the list. The pages say plainly that they cannot be played. They live in `src/life/ideas.ts`; an idea that is made leaves the list. Lines marked `!` belong to living traditions, whose people have to be asked first.

**The globe.** Spin it, and see where it stops.

Mistakes are part of the fun: arches fall into the stream, prints come out crooked, and spiders slide down trees.

Each of the twenty-four has three settings, help in five steps that costs nothing, and a question for the family at the end. Three have no right answer.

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
| The 24: guess, do, story | `src/game/Level.tsx`, one activity each in `src/levels/` |
| The 24: words and questions | `src/words/levels/` |
| The three places | `src/game/Cabinet.tsx` |
| Today, rooms, cards, old friends, collection, exhibitions | `src/game/Museum.tsx`, `src/life/catalog.ts`, `src/words/more.ts` |
| Places from memory, letters | `src/game/Scene.tsx`, `src/life/`, `src/words/scenes.ts` |
| Tap and talk | `src/game/Rec.tsx` |
| Reading aloud | `src/core/speech.ts`, `public/voice/`, see [docs/VOICE.md](docs/VOICE.md) |
| Your turn | `src/game/Mine.tsx` |
| Words, English and Chinese | `src/words/` |

The Chinese text for the 24 was written for this game and has not yet been checked by an outside editor.

To add an object, see [docs/ADDING_OBJECTS.md](docs/ADDING_OBJECTS.md).

## Known limits

- Everybody plays on one phone. Family far away cannot guess yet.
- Photographs and stories live in one browser on one device. Settings has a backup.
- Tested in Chromium at phone size. Not yet tested on real phones, in WeChat, or with a screen reader.

- Recorded Mandarin is made by a computer voice (Kokoro, Apache-2.0). English uses the voice of the device, which WeChat often lacks.

Drawings and sounds are original. Land outlines: Natural Earth, public domain. Fonts are under the SIL Open Font License (`LICENSES/`).
