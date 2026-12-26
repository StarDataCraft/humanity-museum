# Adding content

## A level that uses an existing engine

1. Add one entry to `src/content/meta.ts`: gallery, region, entities, style, skill, engine, colours and place.
2. Add its words to `src/locales/en/exp/`. TypeScript lists any field you miss.
3. Add a picture to `src/art/ExpArt.tsx`.
4. Run `npm test`, `npm run e2e` and `npm run docs`.

Optional words: `goal1` replaces the goal in part 1 of a level, and `h1_3` replaces hint 3 in part 1.

## A new engine

Put the rules in `src/levels/logic.ts`, with a test that proves every variation can be solved. Then write a component that receives `PlayProps`:

- `hint` runs from 0 to 5. At 3, highlight. At 4, complete part of the work. At 5, complete it and call `done()`.
- Call `miss()` when a try does not work, and say something useful about why.
- Call `phase(part, round)` when a new part begins, so that help starts afresh.
- Everything must work by tapping. Never add a timer.

Register the component in `src/levels/index.ts`.

## A culture, state or movement

Add it to `src/content/entities.ts` and choose the right `kind`. A people, a state, a language, a religion and an art movement are not interchangeable.

## An artistic tradition

Add a full entry to `src/content/styles.ts`, including care taken and accuracy. A style belongs to its own experience and is never used as decoration elsewhere.

## Before publishing any cultural content

- [ ] Two reliable sources, looked up. Set `checked: true` only then.
- [ ] Every note labelled as fact, interpretation, uncertain, myth, belief, fiction, reconstruction or simplified.
- [ ] No sacred, ceremonial or restricted imagery or knowledge without written permission.
- [ ] Living traditions described in the present tense.
- [ ] Read by someone from, or close to, the tradition.

## A language

1. Copy `src/locales/en` to `src/locales/<code>` and translate it.
2. Register it in `src/core/i18n.ts`. Set `dir: 'rtl'` where needed. Missing strings fall back to English.
3. Bundle a font locally if the script needs one.
4. Check the layout with "Layout test (right to left)" in Settings.
