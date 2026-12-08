import { ArrowUpRight } from 'lucide-react';
import type { Domain, KnowledgeNode, Language } from '../lib/atlas-types';
import { landmarkNotes } from '../lib/landmarks';

const openingSelection = ['alphafold2', 'alphatensor', 'graphcast'];

type Props = {
  lang: Language;
  domain?: Domain;
  domains: Domain[];
  visible: KnowledgeNode[];
  onSelect: (id: string) => void;
  onIndex: () => void;
  onMethod: () => void;
};

export default function ReadingGuide({ lang, domain, domains, visible, onSelect, onIndex, onMethod }: Props) {
  const zh = lang === 'zh';
  const curated = domain
    ? visible.filter(p => p.domain === domain.id && landmarkNotes[p.id]).sort((a, b) => a.year - b.year)
    : openingSelection.flatMap(id => visible.filter(p => p.id === id));
  const papers = curated.length ? curated.slice(0, 3) : visible.slice(0, 3);
  return <div className="reading-guide">
    <div className="guide-works">
      <h2>{curated.length ? (zh ? '论文选读' : 'Selected papers') : (zh ? '检索结果' : 'Matching papers')}</h2>
      {domain && <p className="guide-domain">{zh ? domain.name : domain.en}</p>}
      <ol>{papers.map(p => {
        const field = domains.find(d => d.id === p.domain)!;
        return <li key={p.id}>
          <button onClick={() => onSelect(p.id)} style={{'--field': field.color} as React.CSSProperties}>
            <span className="guide-meta"><i/>{p.year}<span> / </span>{zh ? field.name : field.en}</span>
            <strong>{p.short}<ArrowUpRight size={15}/></strong>
            {landmarkNotes[p.id] && <span className="guide-note">{landmarkNotes[p.id][lang]}</span>}
          </button>
        </li>;
      })}</ol>
      {!papers.length && <p>{zh ? '当前条件下没有论文。' : 'No papers match these filters.'}</p>}
      <button className="margin-link" onClick={onIndex}>{zh ? '打开论文索引' : 'Open paper index'}<ArrowUpRight size={14}/></button>
    </div>
    <div className="figure-key">
      <h3>{zh ? '图例' : 'Figure key'}</h3>
      <dl>
        <div><dt><i className="key-height">↑</i>{zh ? '高度' : 'Height'}</dt><dd>{zh ? '发表年份' : 'Publication year'}</dd></div>
        <div><dt><i className="key-colours"/>{zh ? '颜色' : 'Colour'}</dt><dd>{zh ? '主研究领域' : 'Primary discipline'}</dd></div>
        <div><dt><i className="key-sizes"/>{zh ? '球径' : 'Size'}</dt><dd>{zh ? '编辑评分' : 'Editorial score'}</dd></div>
      </dl>
      <button className="margin-link" onClick={onMethod}>{zh ? '编辑方法' : 'Editorial method'}<ArrowUpRight size={14}/></button>
    </div>
  </div>;
}
