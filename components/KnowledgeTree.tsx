import { useEffect, useRef, useState } from 'react';
import type { Domain, KnowledgeNode, Language, Relation, Theme } from '../lib/atlas-types';
import { importance } from '../lib/atlas-types';

export type GrowthControls = {
  grow(): void;
  seekGrowth(fraction: number): void;
  resumeGrowth(): void;
  finishGrowth(): void;
};

type Props = {
  nodes: KnowledgeNode[];
  domains: Domain[];
  visibleIds: string[];
  activeDomain: string | null;
  selectedId: string | null;
  lang: Language;
  theme: Theme;
  layout: 'organic' | 'helix';
  autoRotate: boolean;
  showLabels: boolean;
  showRelations: boolean;
  relationships: Relation[];
  resetKey: number;
  onReady: (controls: GrowthControls | null) => void;
  onGrowth: (playing: boolean) => void;
  onGrowthProgress: (fraction: number) => void;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onDomainSelect: (id: string) => void;
};

type Engine = GrowthControls & {
  setData(papers: unknown[]): void;
  setTheme(theme: Theme): void;
  setLanguage(lang: Language): void;
  setLayout(layout: string): void;
  filter(ids: string[], domain: string | null): void;
  setLabels(show: boolean): void;
  setRelations(links: Relation[], show: boolean): void;
  setAutoRotate(on: boolean): void;
  focusDomain(id: string): void;
  select(id: string | null): void;
  rotate(delta: number): void;
  zoom(delta: number): void;
  reset(): void;
  dispose(): void;
};

const paperTypes: Record<string, string> = {
  '模型': 'model', '方法': 'method', '基准': 'method', '闭环系统': 'experiment', '实验': 'experiment', '智能体': 'agent',
};
const keys: Record<string, string> = { '+': 'in', '=': 'in', '-': 'out', ArrowLeft: 'left', ArrowRight: 'right', Home: 'reset' };

export default function KnowledgeTree(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const [engine, setEngine] = useState<Engine | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const element = host.current!;
    let disposed = false;
    let instance: Engine | undefined;
    const url = new URL(import.meta.env.BASE_URL + 'engine/tree.js?v=reading-motion1', document.baseURI).href;
    import(/* @vite-ignore */ url).then(module => {
      if (disposed) return;
      instance = new module.KnowledgeTree(element, {
        domains: props.domains.map(d => ({ id: d.id, color: d.color, label: { en: d.en, zh: d.name } })),
        onGrowth: (playing: boolean) => latest.current.onGrowth(playing),
        onGrowthProgress: (fraction: number) => latest.current.onGrowthProgress(fraction),
        onSelect: (paper: KnowledgeNode) => latest.current.onSelect(paper.id),
        onHover: (paper: KnowledgeNode | null) => latest.current.onHover(paper?.id ?? null),
        onDomainSelect: (id: string) => latest.current.onDomainSelect(id),
      }) as Engine;
      instance.setData(props.nodes.map(n => ({
        ...n, type: paperTypes[n.type], prominence: importance(n),
        summary: { en: n.summaryEn, zh: n.summary }, caution: { en: n.caveatEn, zh: n.caveat },
      })));
      setEngine(instance);
    }).catch(err => {
      console.error('Atlas renderer failed:', err);
      if (!disposed) setError(true);
    });
    return () => {
      disposed = true;
      instance?.dispose();
      latest.current.onReady(null);
      element.replaceChildren();
    };
  }, [props.nodes, props.domains]);

  useEffect(() => { engine?.setLayout(props.layout); }, [engine, props.layout]);
  useEffect(() => { engine?.setTheme(props.theme); }, [engine, props.theme]);
  useEffect(() => { engine?.setLanguage(props.lang); }, [engine, props.lang]);
  useEffect(() => { engine?.filter(props.visibleIds, props.activeDomain); }, [engine, props.visibleIds, props.activeDomain]);
  useEffect(() => { engine?.setAutoRotate(props.autoRotate); }, [engine, props.autoRotate]);
  useEffect(() => { engine?.setLabels(props.showLabels); }, [engine, props.showLabels]);
  useEffect(() => { engine?.setRelations(props.relationships, props.showRelations); }, [engine, props.relationships, props.showRelations]);
  useEffect(() => { engine?.reset(); }, [engine, props.resetKey]);
  useEffect(() => {
    if (!engine) return;
    engine.select(props.selectedId);
    if (props.selectedId) return;
    if (props.activeDomain) engine.focusDomain(props.activeDomain);
    else engine.reset();
  }, [engine, props.activeDomain, props.selectedId, props.layout]);
  useEffect(() => { if (engine) props.onReady(engine); }, [engine, props.onReady]);

  useEffect(() => {
    if (!engine) return;
    const element = host.current!;
    const move = (action: string) => {
      switch (action) {
        case 'in': engine.zoom(1); break;
        case 'out': engine.zoom(-1); break;
        case 'left': engine.rotate(-.25); break;
        case 'right': engine.rotate(.25); break;
        case 'reset': engine.reset(); break;
      }
    };
    const camera = (e: Event) => move((e as CustomEvent<{action: string}>).detail.action);
    const keyboard = (e: KeyboardEvent) => {
      if (keys[e.key]) { e.preventDefault(); move(keys[e.key]); }
    };
    window.addEventListener('arbor-camera', camera);
    element.addEventListener('keydown', keyboard);
    return () => {
      window.removeEventListener('arbor-camera', camera);
      element.removeEventListener('keydown', keyboard);
    };
  }, [engine]);

  return <div ref={host} className="sculpture-host" tabIndex={0} role="group"
    aria-label={props.lang === 'zh' ? '三维研究图谱。方向键旋转，加减键缩放，Home 键复位。' : 'Research tree. Arrow keys rotate, plus and minus zoom, Home resets.'}>
    {error && <div className="engine-error">{props.lang === 'zh' ? '树形视图加载失败。可在时间线或论文索引中浏览。' : 'The tree could not load. The timeline and paper index are available.'}</div>}
  </div>;
}
