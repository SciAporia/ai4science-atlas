import { Minus, Pause, Play, Plus, RotateCcw, SkipForward } from 'lucide-react';
import type { RefObject } from 'react';
import type { Language } from '../lib/atlas-types';

type Layout = 'organic' | 'helix';
type Props = {
  lang: Language;
  layout: Layout;
  setLayout: (layout: Layout) => void;
  playing: boolean;
  held: boolean;
  ready: boolean;
  range: RefObject<HTMLInputElement | null>;
  onSeek: (progress: number) => void;
  onPlay: () => void;
  onFinish: () => void;
  onCamera: (action: string) => void;
};
export default function FigureDock({ lang, layout, setLayout, playing, held, ready, range, onSeek, onPlay, onFinish, onCamera }: Props) {
  const zh = lang === 'zh';
  const action = playing ? (zh ? '暂停生长' : 'Pause growth') : held ? (zh ? '继续生长' : 'Resume growth') : (zh ? '回放生长' : 'Replay growth');
  return <div className="figure-dock">
    <div className="figure-layout" aria-label={zh ? '树形' : 'Tree layout'}>
      <button aria-pressed={layout === 'organic'} onClick={() => setLayout('organic')}>{zh ? '树形' : 'Arbor'}</button>
      <button aria-pressed={layout === 'helix'} onClick={() => setLayout('helix')}>{zh ? '螺旋' : 'Helix'}</button>
    </div>
    {layout === 'organic' && <div className="growth-transport">
      <button aria-label={action} title={action} onClick={onPlay} disabled={!ready}>{playing ? <Pause size={13}/> : <Play size={13}/>}</button>
      <label htmlFor="growth-position">{zh ? '生长' : 'Growth'}</label>
      <input id="growth-position" type="range" min="0" max="100" step="1" defaultValue="100" ref={range}
        disabled={!ready} aria-label={zh ? '树的生长进度' : 'Tree growth progress'} onChange={e => onSeek(Number(e.currentTarget.value) / 100)}/>
      <button aria-label={zh ? '跳过生长' : 'Skip growth'} title={zh ? '跳至完整树形' : 'Show the full tree'}
        disabled={!playing && !held} onClick={onFinish}><SkipForward size={13}/></button>
    </div>}
    <div className="figure-camera">
      {([{ action:'out', label:zh ? '缩小' : 'Zoom out', Icon:Minus }, { action:'in', label:zh ? '放大' : 'Zoom in', Icon:Plus }, { action:'reset', label:zh ? '复位视角' : 'Reset camera', Icon:RotateCcw }]).map(({action,label,Icon}) =>
        <button key={action} aria-label={label} title={label} onClick={() => onCamera(action)}><Icon size={14}/></button>
      )}
    </div>
  </div>;
}
