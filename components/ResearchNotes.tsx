import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import editions from '../data/editions.json';
import branchNotes from '../data/branch-notes.json';
import { nodes } from '../lib/atlas';
import type { KnowledgeNode, Language } from '../lib/atlas-types';
import { domains } from '../lib/domains';
import { topics } from '../lib/topics';
import { evidenceKinds, evidencePaths } from '../lib/evidence-paths';

const papersById = new Map(nodes.map(paper => [paper.id, paper]));
const domainById = new Map(domains.map(domain => [domain.id, domain]));
const latest = editions.editions[0];
const cadence = editions.cadenceMonths.join('–');

type NotesProps = {
  lang: Language;
  surveyUrl: string;
  onPaper: (paper: KnowledgeNode) => void;
  onDomain: (id: string) => void;
  onMethods: () => void;
};

export default function ResearchNotes({ lang, surveyUrl, onPaper, onDomain, onMethods }: NotesProps) {
  const [openEdition, setOpenEdition] = useState<string | null>(null);
  const zh = lang === 'zh';
  const dateFormat = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

  function paperRows(ids: string[]) {
    return <ul className="edition-papers">{ids.map(id => {
      const paper = papersById.get(id)!;
      const domain = domainById.get(paper.domain)!;
      return <li key={id}><button onClick={() => onPaper(paper)} title={paper.title}>
        <span className="notes-domain-dot" style={{backgroundColor: domain.color}} />
        <span className="edition-paper-name">{paper.short}</span>
        <span className="edition-field">{zh ? domain.name : domain.en}</span>
        <ArrowUpRight size={14} aria-hidden="true" />
      </button></li>;
    })}</ul>;
  }

  return <section className="research-notes" id="research" aria-label={zh ? '图谱附录' : 'Atlas notes'}>
    <div className="notes-columns">
      <section className="edition-register" aria-labelledby="edition-title">
        <h2 id="edition-title">{zh ? '更新记录' : 'Edition history'}</h2>
        <p className="notes-intro">{zh ? `我们计划每 ${cadence} 个月增补文献、校订来源。` : `We plan to add papers and revise source notes every ${cadence} months.`}</p>
        {editions.editions.map((edition, index) => {
          const date = <time dateTime={edition.date}>{dateFormat.format(new Date(edition.date))}</time>;
          const count = <span className="edition-count">{zh ? `收录 ${edition.nodeIds.length} 篇` : `${edition.nodeIds.length} papers`}</span>;
          if (index === 0) return <article key={edition.date} className="latest-entry">
            <h3>{date}{count}</h3><p>{edition.note[lang]}</p>
            {paperRows(edition.nodeIds.slice(0, 3))}
            {edition.nodeIds.length > 3 && <details className="more-papers"><summary>
              {zh ? `本期其余 ${edition.nodeIds.length - 3} 篇` : `${edition.nodeIds.length - 3} more in this edition`}
              <ChevronDown size={14} aria-hidden="true" />
            </summary>{paperRows(edition.nodeIds.slice(3))}</details>}
            {edition.addedTopics && <details className="edition-topics"><summary>
              {zh ? `本期新增的 ${edition.addedTopics.length} 个专题` : `${edition.addedTopics.length} new research topics`}<ChevronDown size={14} aria-hidden="true" />
            </summary>{topics.filter(topic => edition.addedTopics?.includes(topic.id)).map(topic => <section key={topic.id}>
              <h4>{topic.name[lang]}</h4><p>{topic.note[lang]}</p>{paperRows(topic.nodeIds)}
            </section>)}</details>}
          </article>;
          return <details key={edition.date} name="past-editions" className="past-edition" onToggle={event => {
            if (event.currentTarget.open) setOpenEdition(edition.date);
          }}><summary>{date}{count}<ChevronDown size={14} aria-hidden="true" /></summary>
            <p>{edition.note[lang]}</p>{openEdition === edition.date && paperRows(edition.nodeIds)}
          </details>;
        })}
      </section>
      <section className="evidence-reader" aria-labelledby="evidence-title">
        <h2 id="evidence-title">{zh ? '五类证据' : 'Reading the evidence'}</h2>
        <p className="notes-intro">{zh ? '综述表 1 区分五类研究主张。展开条目可查看相应的检验和论文。' : 'Table 1 distinguishes five claims about a research system. Each calls for a different comparison.'}</p>
        <div className="evidence-list">{evidencePaths.map(path => <details key={path.id}>
          <summary><span><strong>{path.label[lang]}</strong><small>{path.question[lang]}</small></span><ChevronDown size={15} aria-hidden="true" /></summary>
          <div className="evidence-reading"><p>{path.comparison[lang]}</p>
            <ul>{path.cases.map(example => {
              const paper = papersById.get(example.nodeId)!;
              return <li key={paper.id}><div className="case-heading">
                <button onClick={() => onPaper(paper)}>{paper.short}<ArrowUpRight size={13} aria-hidden="true" /></button>
                <span>{evidenceKinds[example.kind][lang]}</span></div>
                <p>{example.reading[lang]} <a href={`${surveyUrl}#page=${example.page}`} target="_blank" rel="noreferrer" aria-label={`${zh ? '综述' : 'Survey'} §${example.section}`}>§{example.section}</a></p>
              </li>;
            })}</ul>
          </div>
        </details>)}</div>
        <a className="notes-text-link" href={surveyUrl+'#page=9'} target="_blank" rel="noreferrer">{zh ? '阅读综述表 1' : 'Read Table 1 in the survey'}<ArrowUpRight size={14} aria-hidden="true" /></a>
      </section>
    </div>
    <details className="field-notes"><summary><span>{zh ? '分支札记' : 'Notes by branch'}</span><ChevronDown size={17} aria-hidden="true" /></summary>
      <div>{branchNotes.map(note => {
        const domain = domainById.get(note.domain)!;
        return <article key={domain.id}><h3><span className="notes-domain-dot" style={{backgroundColor:domain.color}} />{zh ? domain.name : domain.en}</h3>
          <p>{note[lang]}</p><button className="notes-text-link" onClick={() => onDomain(domain.id)}>{zh ? '查看领域年表' : 'View chronology'}<ArrowRight size={13} aria-hidden="true" /></button>
        </article>;
      })}</div>
    </details>
    <footer className="notes-footer"><span>Arbor</span><time dateTime={latest.date}>{dateFormat.format(new Date(latest.date))}</time>
      <button className="notes-text-link" onClick={onMethods}>{zh ? '资料与方法' : 'Sources & methods'}<ArrowUpRight size={13} aria-hidden="true" /></button>
    </footer>
  </section>;
}
