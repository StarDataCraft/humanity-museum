import { Component, StrictMode, Suspense, lazy, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './levels/play.css';
import { noteHub, useRoute } from './core/router';
import { useSave } from './core/store';
import { thing } from './game/objects';
import { level } from './levels/meta';
import { Level } from './game/Level';
import { Round } from './game/Round';
import { Bring, Guess, Kept } from './game/Mine';
import { OursPage, Prefs, RoomsPage, TodayPage } from './game/Cabinet';
import { Build, Find, Letter, scene } from './game/Scene';
import { Cards, Collection, FamilyWords, Friend, Ideas, Plan, RoomPage, ShowPage, Shows } from './game/Museum';
import { rooms } from './life/catalog';
import { languages } from './game/ui';

const Globe = lazy(() => import('./game/Globe'));
function App() {
  const s = useSave(), r = useRoute(), i = r.indexOf('-'), head = i < 0 ? r : r.slice(0, i), id = i < 0 ? '' : r.slice(i + 1), t = thing(id), l = level(id);
  useEffect(() => { const d = document.documentElement; d.lang = s.lang === 'zh' ? 'zh-Hans' : 'en'; d.dataset.size = String(s.size); d.dataset.contrast = s.contrast ? '1' : '0'; d.dataset.calm = s.calm ? '1' : '0'; const w = languages[s.lang]; document.title = `${w.name}: ${w.ask}`; }, [s.lang, s.size, s.contrast, s.calm]);
  useEffect(() => { noteHub(r); scrollTo(0, 0); }, [r]);
  if (head === 'look' && t) return <Round key={id} t={t} />;
  if (head === 'do' && l) return <Level key={id} l={l} />;
  if (head === 'mine') return id ? <Kept key={id} id={id} /> : <Bring />;
  if (head === 'guess' && id) return <Guess key={id} id={id} />;
  if (head === 'find' && id) return <Find key={id} id={id} />;
  if (head === 'scene') { const d = scene(id); if (d) return d.kind === 'letter' ? <Letter /> : <Build key={id} def={d} />; }
  if (head === 'globe') return <Suspense fallback={<div className="page globepage" />}><Globe /></Suspense>;
  if (head === 'cards') return <Cards key={id} day={id === 'day'} />;
  if (head === 'friend') return <Friend />;
  if (head === 'words') return <FamilyWords />;
  if (head === 'rooms') return <RoomsPage />;
  if (head === 'ours') return <OursPage />;
  if (head === 'room') { const x = rooms.find(y => y.id === id); if (x) return <RoomPage key={id} id={x.id} />; }
  if (head === 'ideas') return <Ideas />;
  if (head === 'collection') return <Collection />;
  if (head === 'shows') return <Shows />;
  if (head === 'show' && id) return <ShowPage key={id} id={id} />;
  if (head === 'plan') return <Plan key={id} id={id} />;
  if (head === 'prefs') return <Prefs />;
  return <TodayPage />;
}
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? <div className="page mine"><main><button type="button" className="btn main wide" onClick={() => { location.hash = ''; location.reload(); }}>↻</button></main></div> : this.props.children; }
}
createRoot(document.getElementById('root')!).render(<StrictMode><Safe><App /></Safe></StrictMode>);
if ('serviceWorker' in navigator && import.meta.env.PROD && window.isSecureContext) navigator.serviceWorker.register('./sw.js').catch(() => undefined);
