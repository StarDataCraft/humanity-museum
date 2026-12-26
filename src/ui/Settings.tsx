import { useEffect, useState } from 'react';
import { locales, plannedLocales, t } from '../core/i18n';
import { go } from '../core/router';
import { fresh, setSetting, storageWorks, update, useStore, type Settings as S } from '../core/store';
import { clear, persistent } from '../core/db';
import { speak, useSpeech, voices } from '../core/speech';
import type { Tier } from '../core/types';
import { experiences, galleries } from '../content/meta';
import { roadmap } from '../content/roadmap';
import { assets } from '../content/licenses';
import { styles } from '../content/styles';
import { scenes } from '../life/scenes';
import { Dial } from './kit';
import { Ask, Page } from './parts';
import { textOf } from '../core/i18n';

const Toggle = ({ k, label }: { k: 'contrast'|'calm'|'sound'|'offerHelp'; label: string }) => { const v = useStore().settings[k]; return <button type="button" role="switch" aria-checked={v} className={`act line${v ? ' on' : ''}`} onClick={() => setSetting(k, !v)}><span>{label}</span><span>{v ? t('on') : t('off')}</span></button>; };
export function Prefs() {
  const s = useStore().settings, [ask, setAsk] = useState(false), sp = useSpeech(), [vs, setVs] = useState(voices());
  useEffect(() => { const i = setInterval(() => setVs(voices()), 800); return () => clearInterval(i); }, []); void sp;
  return <Page title={t('prefs')}><h2>{t('textSize')}</h2><div className="regionpick sizes">{([0, 1, 2, 3] as S['textSize'][]).map(i => <button key={i} type="button" className={s.textSize === i ? 'on' : ''} aria-pressed={s.textSize === i} onClick={() => setSetting('textSize', i)}>{t(`size${i}` as 'size0')}</button>)}</div>
    <div className="list"><Toggle k="contrast" label={t('contrast')} /><Toggle k="calm" label={t('calm')} /><Toggle k="sound" label={t('sound')} /><Toggle k="offerHelp" label={t('offerHelp')} /></div>
    <h2>{t('mode')}</h2><div className="list">{([0, 1, 2] as Tier[]).map(i => <button key={i} type="button" className={`act line${s.mode === i ? ' on' : ''}`} aria-pressed={s.mode === i} onClick={() => setSetting('mode', i)}>{t(`t${i}` as 't0')}</button>)}</div><p>{t('modeNote')}</p>
    <h2>{t('reading')}</h2><Dial label={t('rate')} value={s.rate} min={.5} max={1.5} step={.1} show={t('rateVal', { n: s.rate.toFixed(1) })} onChange={v => setSetting('rate', +v.toFixed(1))} />
    {vs.length ? <label className="field"><span>{t('voice')}</span><select id="voice" value={s.voice} onChange={e => setSetting('voice', e.target.value)}><option value="">{t('anyVoice')}</option>{vs.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}</select></label> : <p>{t('noVoice')}</p>}<button type="button" className="act" onClick={() => speak(t('tagline'))}>{t('testVoice')}</button>
    <h2>{t('language')}</h2><div className="list">{Object.values(locales).map(l => <button key={l.code} type="button" className={`act line${s.locale === l.code ? ' on' : ''}`} onClick={() => setSetting('locale', l.code)}>{l.name}</button>)}</div><p>{t('langSoon', { list: plannedLocales.join(', ') })}</p>
    <h2>{t('data')}</h2><p>{storageWorks && persistent ? t('dataText') : t('notPersistent')}</p>{ask ? <Ask text={t('sureErase')} yes={t('eraseYes')} no={t('cancel')} onNo={() => setAsk(false)} onYes={() => { void Promise.all([clear('memories'), clear('creations')]).then(() => { update(() => fresh()); go(''); }); }} /> : <button type="button" className="act" onClick={() => setAsk(true)}>{t('erase')}</button>}</Page>;
}
export function Plan() {
  return <Page title={t('plan')} read={t('planText', { n: experiences.length, m: roadmap.length })}><p className="lead">{t('planText', { n: experiences.length, m: roadmap.length })}</p>
    <h2>{t('openNow')}</h2>{galleries.map(g => <section key={g.id}><h3>{t(`g.${g.id}`)}</h3><ul className="plainlist">{experiences.filter(e => e.gallery === g.id).map(e => <li key={e.id}><button type="button" className="link" onClick={() => go('play-' + e.id)}>{textOf(e.id).title}</button></li>)}</ul><details className="planned"><summary>{t('plannedCount', { n: roadmap.filter(r => r.gallery === g.id).length })}</summary><ul>{roadmap.filter(r => r.gallery === g.id).map(p => <li key={p.title}>{p.title}{p.consult && <small> {t('needsGuidance')}</small>}</li>)}</ul></details></section>)}
    <h3>{t('lifeTitle')}</h3><ul className="plainlist">{scenes.map(x => <li key={x.id}><button type="button" className="link" onClick={() => go('scene-' + x.id)}>{t(`sc.${x.id}` as 'sc.room')}</button></li>)}</ul></Page>;
}
export function About() {
  return <Page title={t('about')} read={`${t('aboutText')} ${t('certaintyText')} ${t('respectText')}`}><p className="lead">{t('aboutText')}</p><h2>{t('certainty')}</h2><p>{t('certaintyText')}</p><h2>{t('respect')}</h2><p>{t('respectText')}</p>
    <h2>{t('styles')}</h2>{styles.map(x => <details key={x.id} className="planned"><summary>{x.name}</summary><p>{x.context}. {x.origin}.</p><dl className="facts"><dt>{t('stylePeriod')}</dt><dd>{x.period}</dd><dt>{t('styleMaterials')}</dt><dd>{x.materials.join(', ')}</dd><dt>{t('styleTech')}</dt><dd>{x.techniques.join(', ')}</dd><dt>{t('styleCare')}</dt><dd>{x.sensitivities}</dd><dt>{t('styleTruth')}</dt><dd>{x.accuracy}</dd></dl><div className="pal">{x.palette.map(c => <i key={c} style={{ background: c }} />)}</div></details>)}
    <h2>{t('licences')}</h2><ul className="sources">{assets.map(a => <li key={a.asset}>{a.asset}<small>{a.source}. {a.licence}.</small></li>)}</ul></Page>;
}
