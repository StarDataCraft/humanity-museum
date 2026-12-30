// After making recordings: keeps only the ones the words still need, and lists them. node scripts/voice-index.mjs list.txt folder-with-mp3s
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const [, , list, from] = process.argv, want = readFileSync(list, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')[0]).filter(n => existsSync(`${from}/${n}.mp3`)).sort();
mkdirSync('public/voice', { recursive: true }); const keep = new Set(want.map(n => n + '.mp3')); readdirSync('public/voice').filter(f => !keep.has(f)).forEach(f => rmSync('public/voice/' + f));
want.forEach(n => copyFileSync(`${from}/${n}.mp3`, `public/voice/${n}.mp3`)); writeFileSync('src/core/voices.json', JSON.stringify(want)); console.log(want.length + ' recordings');
