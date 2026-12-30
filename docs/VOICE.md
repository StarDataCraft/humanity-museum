# Reading aloud

Many phones, above all inside WeChat, cannot read Chinese aloud by themselves. So every Chinese sentence has a small recording in `public/voice/`. Its file name is made from the sentence, so a changed sentence never plays an old recording: it falls back to the voice of the device until a new one is made.

After changing Chinese words:

```
npx vite-node scripts/voice-list.ts > list.txt
python3 scripts/voice-make.py list.txt recordings     # only makes what is missing
node scripts/voice-index.mjs list.txt recordings
npm test
```

`python3 e2e/voices.py` presses Listen everywhere and lists what is still silent. Family names typed by players have no recording.
