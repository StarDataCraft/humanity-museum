import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ExperienceMeta, Tier } from '../core/types';
import { fill, t, textOf } from '../core/i18n';
import { go } from '../core/router';
import { recordDone, update, useStore } from '../core/store';
import { helpFor, suggestTier } from '../core/adaptive';
import { STAGES, hintStart, hintStep } from '../core/hints';
import { newId, put } from '../core/db';
import { finish, soft } from '../core/audio';
import { speak, stop } from '../core/speech';
import { engines } from '../levels';
import { experiences } from '../content/meta';
import { Framed, Icon, Listen, Page, SpeechBar, themeVars } from './parts';

export function Play({ meta }: { meta: ExperienceMeta }) {
  const s = useStore(), tx = textOf(meta.id), done = s.progress[meta.id];
  const suggested = suggestTier(s.settings.mode, helpFor(s.help, meta.skill));
  const [tier, setTier] = useState<Tier>(suggested), [view, setView] = useState<'intro'|'play'|'meaning'>('intro'), [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 9000));
  useEffect(() => { scrollTo(0, 0); return stop; }, [view, seed]);
  const start = () => { setSeed(x => x + 1); setView('play'); };
  if (view === 'play') return <Run key={seed + ':' + tier} meta={meta} tier={tier} seed={seed} onDone={() => setView('meaning')} onRestart={start} />;
  if (view === 'meaning') return <Meaning meta={meta} onAgain={start} />;
  return <Page title={tx.title} back={'gallery-' + meta.gallery} theme={meta.theme} read={`${tx.title}. ${tx.setting}. ${tx.context} ${tx.premise} ${tx.objective}`}>
    <Framed id={meta.id} sketch={!done} />
    <p className="where">{tx.setting}</p><p>{tx.context}</p><p className="premise">{tx.premise}</p>
    <fieldset className="tiers"><legend>{t('how')}</legend>{([0, 1, 2] as Tier[]).map(i => <label key={i} className={tier === i ? 'on' : ''}><input type="radio" name="tier" checked={tier === i} onChange={() => setTier(i)} /><span><strong>{t(`t${i}` as 't0')}</strong><small>{[tx.simplified, t('t1note'), tx.advanced][i]}{i === suggested && suggested !== s.settings.mode ? ` · ${t('suggested')}` : ''}</small></span></label>)}</fieldset>
    <button type="button" className="go" onClick={start}>{done ? t('againBegin') : t('begin')}</button>
  </Page>;
}

function Run({ meta, tier, seed, onDone, onRestart }: { meta: ExperienceMeta; tier: Tier; seed: number; onDone: () => void; onRestart: () => void }) {
  const tx = textOf(meta.id), Engine = engines[meta.engine], settings = useStore().settings;
  const [h, setH] = useState(hintStart), [msg, setMsg] = useState<{ text: string; kind: 'say'|'miss'|'good'|'help'|'done' }>({ text: '', kind: 'say' }), [solved, setSolved] = useState(false), [n, setN] = useState(0);
  const L = useCallback((k: string, v?: Record<string, string|number>) => { const x = tx.labels[k]; if (x === undefined) { console.error('missing label', meta.id, k); return '??' + k; } return fill(x, v); }, [meta.id]);
  const [part, setPart] = useState(0), where = useRef('0:0'), used = useRef(0);
  const phase = (p: number, r = 0) => { const k = p + ':' + r; if (k === where.current) return; where.current = k; setPart(p); setH(o => ({ ...o, stage: 0, misses: 0, offered: false })); };
  const show = (text: string, kind: typeof msg.kind) => { setMsg({ text, kind }); setN(i => i + 1); };
  const nice = useMemo(() => t('nice').split('|'), []);
  const done = (text?: string) => {
    if (solved) return; setSolved(true); finish(); show(text ?? tx.success, 'done');
    recordDone(meta.id, meta.skill, tier, Math.max(used.current, h.stage));
  };
  const help = () => { const x = hintStep(h, 'ask'); setH(x); used.current = Math.max(used.current, x.stage); soft(); if (!solved) show(tx.labels[`h${part}_${x.stage}`] ?? tx.hints[x.stage - 1], 'help'); };
  const offering = h.offered && settings.offerHelp && !solved;
  const goal = tx.labels['goal' + part] ?? tx.objective;
  const read = () => speak([goal, ...[...document.querySelectorAll('.play main .ask, .play main .claim, .play main .tale, .play main blockquote, .play main .case p, .play main .readout, .play main .beside p')].map(e => e.textContent ?? ''), msg.text].join('. ').replace(/\.\.+|([!?])\./g, (m, p) => p ?? '.'));
  return <div className="play" style={themeVars(meta.theme)} data-skill={meta.skill} data-solved={solved ? '1' : '0'}><SpeechBar />
    <header className="top"><button type="button" className="backbtn" onClick={() => go('gallery-' + meta.gallery)}><Icon n="back" />{t('leave')}</button><h1>{tx.title}</h1></header>
    <main><div className="goal"><p>{goal}</p><button type="button" className="listen small" onClick={read} aria-label={t('listen')}><Icon n="listen" /></button></div>
      <Engine phase={phase} tier={tier} seed={seed} hint={h.stage} solved={solved} L={L} say={x => show(x, 'say')}
        miss={x => { show(x ?? t('look'), 'miss'); setH(o => hintStep(o, 'miss')); }}
        good={x => { show(x ?? nice[n % nice.length], 'good'); setH(o => hintStep(o, 'good')); }} done={done}
        keep={(svg, title) => { if (svg) void put('creations', { id: newId(), exp: meta.id, title, svg, made: new Date().toISOString() }).catch(() => undefined); }} /></main>
    <footer className="dock">
      <div className={`msg ${msg.kind}${msg.text ? '' : ' none'}`} role="status" aria-live="polite" key={n}>{msg.kind === 'help' && <small>{t('stage', { n: h.stage })}</small>}{msg.text && <p>{msg.text}</p>}</div>
      {solved ? <div className="dockrow"><button type="button" className="act" onClick={() => speak(msg.text)}><Icon n="listen" />{t('listen')}</button><button type="button" className="go" onClick={onDone}>{t('wellDone')}</button></div>
        : offering ? <div className="dockrow"><span>{t('offer')}</span><button type="button" className="act strong" onClick={help}>{t('yes')}</button><button type="button" className="act" onClick={() => setH(o => hintStep(o, 'later'))}>{t('notNow')}</button></div>
        : <div className="dockrow"><button type="button" className="act help" onClick={help} disabled={h.stage >= STAGES}><Icon n="help" />{h.stage ? t('helpNext') : t('help')}</button><button type="button" className="act" onClick={onRestart} aria-label={t('restart')}><Icon n="again" /></button>{msg.text && <button type="button" className="act" onClick={() => speak(msg.text)} aria-label={t('listen')}><Icon n="listen" /></button>}</div>}
    </footer></div>;
}

export function Notes({ id }: { id: string }) {
  const tx = textOf(id);
  return <><dl className="notes">{tx.notes.map(([k, x]) => <div key={x}><dt className={'n-' + k}>{t(`n.${k}`)}</dt><dd>{x}</dd></div>)}</dl>
    <details><summary>{t('sources')}</summary><ul className="sources">{tx.sources.map(x => <li key={x.name}>{x.url ? <a href={x.url} target="_blank" rel="noopener noreferrer">{x.name}</a> : x.name}<small>{x.checked ? t('checked') : t('unchecked')}</small></li>)}</ul></details></>;
}
function Meaning({ meta, onAgain }: { meta: ExperienceMeta; onAgain: () => void }) {
  const s = useStore(), tx = textOf(meta.id), [words, setWords] = useState(s.progress[meta.id]?.reflection ?? ''), [kept, setKept] = useState(false);
  const i = experiences.findIndex(e => e.id === meta.id), rest = [...experiences.slice(i + 1), ...experiences.slice(0, i)], next = rest.find(e => !s.progress[e.id]) ?? rest[0];
  const keep = () => { update(o => ({ ...o, progress: { ...o.progress, [meta.id]: { ...o.progress[meta.id], reflection: words } } })); setKept(true); };
  return <Page title={tx.reward} back={'gallery-' + meta.gallery} theme={meta.theme} read={`${t('added')}. ${tx.reward}. ${tx.rewardNote} ${tx.explanation} ${tx.reflection}`}>
    <p className="where">{t('added')}</p><Framed id={meta.id} /><p className="premise">{tx.rewardNote}</p>
    <h2>{t('whatItMeans')}</h2><p>{tx.explanation}</p><Notes id={meta.id} />
    <section className="reflect"><h2>{t('reflect')}</h2><p>{tx.reflection}</p><textarea rows={3} aria-label={tx.reflection} placeholder={t('reflectPlace')} value={words} onChange={e => { setWords(e.target.value); setKept(false); }} />{words.trim() && <button type="button" className="act" onClick={keep} disabled={kept}>{kept ? t('kept') : t('keepWords')}</button>}</section>
    <button type="button" className="go" onClick={() => go('play-' + next.id)}>{t('next')}</button><p className="nextname">{textOf(next.id).title}</p>
    <div className="acts"><button type="button" className="act" onClick={onAgain}>{t('playAgain')}</button><button type="button" className="act" onClick={() => go('')}>{t('toMuseum')}</button></div></Page>;
}
