import { Component, StrictMode, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { setLocale, t } from './core/i18n';
import { go, useRoute } from './core/router';
import { get, recordRevisit, useStore } from './core/store';
import { byId, galleries } from './content/meta';
import type { GalleryId } from './core/types';
import { scenes } from './life/scenes';
import { Play } from './ui/Play'; import { Gallery, Home, Revisit } from './ui/Home'; import { Atlas } from './ui/Atlas'; import { About, Plan, Prefs } from './ui/Settings';
import { Collection, Curate, Exhibit, MadePage, ObjectPage } from './museum/Collection';
import { Album, LifeHome, MemoryPage, Together, Write } from './life/Album'; import { Scene } from './life/Scene';
import { Icon } from './ui/parts';

setLocale(get().settings.locale);
function View({ r }: { r: string }) {
  const i = r.indexOf('-'), head = i < 0 ? r : r.slice(0, i), id = i < 0 ? '' : r.slice(i + 1);
  switch (head) {
    case 'play': if (byId[id]) return <Play key={id} meta={byId[id]} />; break;
    case 'gallery': if (galleries.some(g => g.id === id)) return <Gallery key={id} id={id as GalleryId} />; break;
    case 'revisit': if (byId[id]) return <Revisit key={id} id={id} onDone={() => { recordRevisit(id); go(''); }} />; break;
    case 'atlas': return <Atlas />; case 'collection': return <Collection />;
    case 'object': if (byId[id]) return <ObjectPage key={id} id={id} />; break;
    case 'made': return <MadePage id={id} />; case 'curate': return <Curate key={id} id={id} />; case 'exhibit': return <Exhibit id={id} />;
    case 'life': return <LifeHome />; case 'album': return <Album />; case 'together': return <Together />; case 'memory': return <MemoryPage key={id} id={id} />;
    case 'write': return <Write key={id} prompt={id.startsWith('tq-') ? t(`tq.${+id.slice(3) % 12}` as 'tq.0') : undefined} />;
    case 'scene': if (scenes.some(s => s.id === id)) return <Scene key={id} id={id} />; break;
    case 'prefs': return <Prefs />; case 'plan': return <Plan />; case 'about': return <About />;
  }
  return <Home />;
}
function App() {
  const s = useStore(), r = useRoute(), { textSize, contrast, calm, locale } = s.settings;
  useEffect(() => { const d = document.documentElement; d.dataset.size = String(textSize); d.dataset.contrast = contrast ? '1' : '0'; d.dataset.calm = calm ? '1' : '0'; setLocale(locale); }, [textSize, contrast, calm, locale]);
  setLocale(locale);
  useEffect(() => { scrollTo(0, 0); }, [r]);
  const tab = r.split('-')[0], on = (l: string[]) => (l.includes(tab) ? 'page' as const : undefined), playing = tab === 'play';
  return <><View r={r} />{!playing && s.welcomed && <nav className="tabs" aria-label={t('title')}>
    <button type="button" aria-current={on(['', 'gallery', 'revisit'])} onClick={() => go('')}><Icon n="home" />{t('home')}</button><button type="button" aria-current={on(['atlas'])} onClick={() => go('atlas')}><Icon n="atlas" />{t('atlas')}</button>
    <button type="button" aria-current={on(['collection', 'object', 'made', 'curate', 'exhibit'])} onClick={() => go('collection')}><Icon n="collection" />{t('collection')}</button><button type="button" aria-current={on(['life', 'album', 'scene', 'write', 'memory', 'together'])} onClick={() => go('life')}><Icon n="life" />{t('life')}</button></nav>}</>;
}
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? <div className="page"><main><h1>{t('title')}</h1><p>{t('look')}</p><button type="button" className="go" onClick={() => { location.hash = ''; location.reload(); }}>{t('toMuseum')}</button></main></div> : this.props.children; }
}
createRoot(document.getElementById('root')!).render(<StrictMode><Safe><App /></Safe></StrictMode>);
if ('serviceWorker' in navigator && import.meta.env.PROD && window.isSecureContext && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('./sw.js').catch(() => undefined);
