# Choosing and adding an object

An object is worth adding only if all five are true:

- [ ] Most people cannot tell what it is at first glance.
- [ ] There are three other guesses that sound just as sensible.
- [ ] You can discover the use by **doing** something, not by reading.
- [ ] The answer fits in one short sentence and makes people say "really?"
- [ ] It leads to a question about the player's own family.

Then: two reliable sources, looked up. No sacred, ceremonial or restricted objects without the community's permission. Living peoples in the present tense.

To add a hands-on question instead: `src/levels/meta.ts`, a component in `src/levels/`, the question in `src/words/levels/ask.ts` and the words in both languages. The question must make people disagree, and the activity must be how they find out.

Steps for an object: add it to `src/game/objects.ts`, `src/words/en.ts` and `src/words/zh.ts` (TypeScript lists what is missing), draw it in `src/game/Art.tsx`, build its try in `src/game/Tries.tsx`, and run `npm test` and `npm run e2e`.
