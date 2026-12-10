import React,{useState,useEffect,useMemo,useRef,useCallback} from 'react';
import {Search,ArrowUpRight,ArrowRight,ArrowLeft,X,MoveUpRight,SlidersHorizontal,Download,Play,Pause,ChevronRight,ChevronLeft,Network,GitBranch,Clock,Grid2X2,BookOpen,Info,Globe,List,Leaf,Sun,Moon,Orbit,Expand,Shrink,Link2,Eye,EyeOff} from 'lucide-react';
import FigureDock from '../components/FigureDock';
import ReadingGuide from '../components/ReadingGuide';
import KnowledgeTree, {type GrowthControls} from '../components/KnowledgeTree';
import {nodes,relationships,MIN_YEAR,MAX_YEAR,YEARS,SURVEY_COUNT,RESEARCH_COUNT} from '../lib/atlas';
import researchReview from '../data/research-review.json';
import editionLog from '../data/editions.json';
import { citationFor, citationLink, citationSnapshot } from '../lib/citations';
const [latestEdition] = editionLog.editions;
import {domains} from '../lib/domains';
import {importance,KnowledgeNode,Language,Theme} from '../lib/atlas-types';
import { methodNotes } from '../lib/design-plan';
import ResearchNotes from '../components/ResearchNotes';
import '../components/research-notes.css';
const SURVEY_URL=import.meta.env.BASE_URL+'current-survey.pdf';
const R6_URL=import.meta.env.BASE_URL+'source-survey.pdf';
const mapParams = new URLSearchParams(window.location.search);
const linkedDomain = domains.find(d => d.id === mapParams.get('domain'))?.id ?? null;
const linkedPaper = nodes.find(p => p.id === mapParams.get('paper') &&
  (!linkedDomain || p.domain === linkedDomain || p.secondaryDomains.includes(linkedDomain)))?.id ?? null;
const typeEn:Record<string,string>={'模型':'Model','闭环系统':'Closed-loop system','方法':'Method','基准':'Benchmark','智能体':'Agent','实验':'Experiment'};
const sectionIcons=[GitBranch,Network,MoveUpRight,Leaf,Globe,Clock,Grid2X2,SlidersHorizontal,Network];
const countsByYear = YEARS.map(year => nodes.filter(n => n.year === year).length);
const peakYearCount = Math.max(...countsByYear);
const fieldCounts = new Map(domains.map(d => [d.id, nodes.filter(p => p.domain === d.id || p.secondaryDomains.includes(d.id)).length]));
function scrollToReading() {
  const panel=document.querySelector<HTMLElement>('.detail-sidebar');
  panel?.focus({preventScroll:true});
  panel?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
function Glyph(){return <svg width="31" height="36" viewBox="0 0 31 36" fill="none" aria-hidden="true"><path d="M15.5 33V6m0 17L4 14m11.5 2L26 6m-10.5 6L8 5m7.5 24L26 20M8 35l7.5-2 7.5 2" stroke="currentColor" strokeWidth="1.15"/><circle cx="4" cy="14" r="2.4" stroke="currentColor"/><circle cx="26" cy="6" r="2.4" stroke="currentColor"/><circle cx="8" cy="5" r="2" stroke="currentColor"/><circle cx="26" cy="20" r="2" stroke="currentColor"/></svg>}
export default function Atlas(){
const [lang,setLang]=useState<Language>('en');const [theme,setTheme]=useState<Theme>('light');const [themeReady,setThemeReady]=useState(false);const t=(zh:string,en:string)=>lang==='zh'?zh:en;
const [treeLayout,setTreeLayout]=useState<'organic'|'helix'>('organic');const [growing,setGrowing]=useState(false);
const [tree,setTree]=useState<GrowthControls|null>(null);
const [treeGrowing,setTreeGrowing]=useState(false);
const introPlayed=useRef(false);
const growthRange=useRef<HTMLInputElement>(null);
const growthPosition=useRef(1);
const [growthHeld,setGrowthHeld]=useState(false);
const showGrowthPosition=useCallback((fraction:number)=>{
  growthPosition.current=fraction;
  if(growthRange.current){
    const percent=Math.round(fraction*100);
    growthRange.current.value=String(percent);
    growthRange.current.style.setProperty('--grown',percent+'%');
  }
  if(fraction===1)setGrowthHeld(false);
},[]);
const [mode,setMode]=useState<'tree'|'timeline'|'domains'>('tree');
const [domain,setDomain]=useState<string|null>(linkedDomain); const [selected,setSelected]=useState<string|null>(linkedPaper);
const [query,setQuery]=useState('');const [start,setStart]=useState(MIN_YEAR);const [end,setEnd]=useState(MAX_YEAR);
const [origin,setOrigin]=useState<'all'|'survey'|'research'>('all');const [autoRotate,setAutoRotate]=useState(()=>!linkedPaper&&!linkedDomain&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches);const [showLabels,setShowLabels]=useState(true);const [showRelations,setShowRelations]=useState(false);const [immersive,setImmersive]=useState(false);
const [minimum,setMinimum]=useState(0);const [type,setType]=useState('all');const [filterOpen,setFilterOpen]=useState(false);
const [method,setMethod]=useState(false);const [indexOpen,setIndexOpen]=useState(false);const [hovered,setHovered]=useState<string|null>(null);
const [reset,setReset]=useState(0);const [story,setStory]=useState(false);const [step,setStep]=useState(0);const [playing,setPlaying]=useState(false);const [copied,setCopied]=useState(false);
const modalRef=useRef<HTMLDivElement>(null); const stageRef=useRef<HTMLDivElement>(null);
useEffect(()=>{if(window.location.hash==='#method')setMethod(true);if(window.location.hash==='#papers')setIndexOpen(true);setThemeReady(true)},[]);
useEffect(()=>{document.documentElement.lang=lang==='zh'?'zh-CN':'en'},[lang]);
useEffect(()=>{document.documentElement.dataset.theme=theme},[theme,themeReady]);
useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setImmersive(false);setGrowing(false);if(!method&&!indexOpen){setSelected(null);setStory(false);setPlaying(false)}}if((e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLTextAreaElement))){e.preventDefault();document.querySelector<HTMLInputElement>('.search-wrap input')?.focus()}};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[method,indexOpen]);
useEffect(()=>{if(!method&&!indexOpen)return; const previous=document.activeElement as HTMLElement;const panel=modalRef.current;panel?.focus();const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMethod(false);setIndexOpen(false)}if(e.key==='Tab'&&panel){const fs=Array.from(panel.querySelectorAll<HTMLElement>('button,a,input,select,[tabindex="0"]'));const first=fs[0],last=fs[fs.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);previous?.focus()}},[method,indexOpen]);
const visible=useMemo(()=>nodes.filter(n=>(!domain||n.domain===domain||n.secondaryDomains.includes(domain))&&(origin==='all'||(n.source.origin||'survey')===origin)&&n.year>=start&&n.year<=end&&importance(n)>=minimum&&(type==='all'||n.type===type)&&(!query||[n.short,n.title,n.authors,n.summary,n.summaryEn,n.domain,...n.keywords,domains.find(d=>d.id===n.domain)?.name,domains.find(d=>d.id===n.domain)?.en].join(' ').toLowerCase().includes(query.toLowerCase()))),[domain,start,end,minimum,type,query,origin]);
const visibleIds=useMemo(()=>visible.map(n=>n.id),[visible]);const current=nodes.find(n=>n.id===selected);const active=domains.find(d=>d.id===domain);const hover=nodes.find(n=>n.id===hovered);
useEffect(()=>{if(selected&&!visibleIds.includes(selected))setSelected(null)},[visibleIds,selected]);
const storyNodes=useMemo(()=>{const list=nodes.filter(n=>!domain||n.domain===domain).sort((a,b)=>a.year-b.year||importance(b)-importance(a));if(list.length<=5)return list;const picks=[list[0],...list.filter(n=>n.year>list[0].year).sort((a,b)=>importance(b)-importance(a)).slice(0,3),list[list.length-1]];return Array.from(new Map(picks.map(n=>[n.id,n])).values()).sort((a,b)=>a.year-b.year)},[domain]);
useEffect(()=>{if(story&&storyNodes[step])setSelected(storyNodes[step].id)},[story,step,storyNodes]);
useEffect(()=>{if(!playing||!story)return;const id=setInterval(()=>setStep(s=>{if(s>=storyNodes.length-1){setPlaying(false);return s}return s+1}),10000);return()=>clearInterval(id)},[playing,story,storyNodes.length]);
const chooseDomain=(id:string|null)=>{if(id)setAutoRotate(false);setDomain(id);setSelected(null);setStory(false);setPlaying(false);setStep(0)};
const selectNode=useCallback((id:string, openNote=true)=>{
  setAutoRotate(false);setSelected(id);setPlaying(false);setStory(false);setHovered(null);
  if(openNote && innerWidth<981 && !document.querySelector('.workspace.immersive'))requestAnimationFrame(scrollToReading);
},[]);
useEffect(()=>{ document.querySelector('.detail-sidebar')?.scrollTo({top:0}); },[selected]);
const resetFilters=()=>{setGrowing(false);setStart(MIN_YEAR);setEnd(MAX_YEAR);setMinimum(0);setType('all');setQuery('');setOrigin('all')};
const beginStory=()=>{resetFilters();setMode('tree');setStep(0);setStory(true);setPlaying(true)};
useEffect(()=>{if(!growing)return;const timer=setInterval(()=>setEnd(y=>{if(y>=MAX_YEAR){setGrowing(false);return y;}return y+1}),700);return()=>clearInterval(timer)},[growing]);
useEffect(() => {
  if (!tree || !stageRef.current || introPlayed.current) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || treeLayout !== 'organic' ||
      domain || selected || story || method || indexOpen || growing || visible.length !== nodes.length) {
    introPlayed.current = true;
    return;
  }
  const stage = stageRef.current;
  const play = () => { introPlayed.current = true; tree.grow(); };
  const rect = stage.getBoundingClientRect();
  if (rect.top < innerHeight - Math.min(80, rect.height / 4) && rect.bottom > 0) {
    play();
    return;
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !introPlayed.current) { observer.disconnect(); play(); }
  }, { threshold: .15 });
  observer.observe(stage);
  return () => observer.disconnect();
}, [tree, treeLayout, domain, selected, story, method, indexOpen, growing, visible.length]);

function seekGrowth(fraction:number) {
  introPlayed.current=true;
  setGrowing(false);setStory(false);setPlaying(false);
  tree?.seekGrowth(fraction);
  setGrowthHeld(fraction<1);
}
function playGrowth() {
  if(treeGrowing){seekGrowth(growthPosition.current);return}
  introPlayed.current=true;
  setGrowing(false);setStory(false);setPlaying(false);
  if(growthHeld)tree?.resumeGrowth();else tree?.grow();
  setGrowthHeld(false);
}
function toggleYears() {
  introPlayed.current = true;
  tree?.finishGrowth();
  if (growing) { setGrowing(false); return; }
  setStory(false);
  setPlaying(false);
  setStart(MIN_YEAR);
  setEnd(MIN_YEAR);
  setGrowing(true);
}
const camera=(action:string)=>window.dispatchEvent(new CustomEvent('arbor-camera',{detail:{action}}));
const currentCitation=current ? citationFor(current.id) : undefined;
const exportData=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({title:'ARBOR · AI for Science',version:'3.0',source:'Recursive Self-Improvement for Science: A Survey and primary-source research additions',surveyLiteratureUpdate:'2026-12-03',r6SurveyCutoff:'2026-11-02',researchCheckedAt:researchReview.checkedAt,edition:latestEdition.date,citations:{source:citationSnapshot.source,asOf:citationSnapshot.asOf,records:Object.fromEntries(visible.map(n=>[n.id,citationFor(n.id)]))},yearConvention:'Year of the cited publication version; online/issue differences are explicit in source.yearNote; not necessarily first disclosure',selectionScope:'Purposive cross-domain atlas, not an exhaustive systematic review',scoreMethod:'Editorial: 0.5 representativeness + 0.3 method + 0.2 evidence (1–5). Not citation counts.',connectionMeaning:'Branch membership and explicitly labeled thematic comparisons; not proven citation or causal inheritance.',domains,nodes:visible,relationships:relationships.filter(r=>visibleIds.includes(r.source)&&visibleIds.includes(r.target))},null,2)],{type:'application/json'}));a.download='arbor-knowledge-graph.json';a.click();URL.revokeObjectURL(a.href)};
const exportResearch=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(researchReview,null,2)],{type:'application/json'}));a.download='arbor-research-review.json';a.click();URL.revokeObjectURL(a.href)};
const nodeName=(n:KnowledgeNode)=>n.short;
const yearGroups=Array.from(new Set(visible.map(n=>n.year))).sort((a,b)=>b-a);
const figurePaper=hover||current;
const selectedDomain=domains.find(d=>d.id===current?.domain);
const adjacent=current?nodes.filter(n=>n.domain===current.domain&&n.id!==current.id).sort((a,b)=>Math.abs(a.year-current.year)-Math.abs(b.year-current.year)).slice(0,2):[];
const related=current?relationships.filter(r=>r.source===current.id||r.target===current.id):[];
const orderedVisible=[...visible].sort((a,b)=>a.year-b.year||a.short.localeCompare(b.short));const selectedPosition=orderedVisible.findIndex(n=>n.id===selected);
return <main className="app-shell" data-theme={theme}>
<header className="atlas-mast">
  <a className="atlas-signature" href="#atlas" onClick={()=>{chooseDomain(null);setMode('tree');resetFilters();setReset(s=>s+1)}}><Glyph/><span>Arbor</span></a>
  <nav aria-label={t('主导航','Main navigation')}>
    <button onClick={()=>setIndexOpen(true)}>{t('论文索引','Papers')}</button>
    <a href="#research">{t('更新记录','Updates')}</a>
    <button onClick={()=>setMethod(true)}>{t('编辑方法','Method')}</button>
  </nav>
  <div className="mast-utilities">
    <a className="survey-anchor" href={SURVEY_URL} target="_blank" rel="noreferrer"><span>{t('阅读综述','Read the survey')}</span><span className="survey-short">{t('综述','Survey')}</span><ArrowUpRight size={14}/></a>
    <div className="mast-language" aria-label="Language"><button aria-pressed={lang==='zh'} onClick={()=>setLang('zh')}>中</button><span>/</span><button aria-pressed={lang==='en'} onClick={()=>setLang('en')}>EN</button></div>
    <button className="mast-theme" aria-label={theme==='light'?t('切换暗色模式','Switch to dark mode'):t('切换亮色模式','Switch to light mode')} onClick={()=>setTheme(v=>v==='light'?'dark':'light')}>{theme==='light'?<Moon size={16}/>:<Sun size={16}/>}</button>
  </div>
</header>
<section className="atlas-title" id="atlas">
  <div><h1>{lang==='en'?<>AI <em>for</em> Science</>:'科学智能研究图谱'}</h1>
  <p>{t('《面向科学研究的递归自我改进》综述配套文献图谱。','A literature atlas for ')}{lang==='en'&&<cite>Recursive Self-Improvement for Science.</cite>}</p></div>
  <div className="atlas-imprint"><span>{MIN_YEAR}<i/> {MAX_YEAR}</span><small>{nodes.length} {t('篇论文','papers')}<b>·</b>{domains.length} {t('个研究分支','branches')}</small></div>
</section>
<div className={'workspace '+(immersive?'immersive':'')}>
<aside className="branch-sidebar atlas-branches">
  <h2>{t('研究分支','Branches')}</h2>
  <div className="mobile-discipline"><label htmlFor="field-select">{t('研究分支','Branch')}</label><select id="field-select" value={domain||''} onChange={e=>chooseDomain(e.target.value||null)}>
    <option value="">{t('全部领域','All disciplines')}</option>{domains.map(d=><option key={d.id} value={d.id}>{lang==='zh'?d.name:d.en}</option>)}</select>
    <button className="mobile-tool" aria-label={t('论文导读','Reading tour')} title={t('论文导读','Reading tour')} onClick={beginStory}><BookOpen size={15}/></button>
    <button className="mobile-tool" aria-label={t('导出图谱','Export graph')} title={t('导出图谱','Export graph')} onClick={exportData}><Download size={15}/></button>
  </div>
  <div className="branch-register">
    <button className="register-row all-fields" aria-pressed={!domain} onClick={()=>chooseDomain(null)}><Network size={13}/><span>{t('全部领域','All disciplines')}</span><small>{nodes.length}</small></button>
    {domains.map((d,i)=><React.Fragment key={d.id}>{(i===0||i===7)&&<h3>{i===0?t('科学领域','Disciplines'):t('跨领域','Cross-cutting')}</h3>}
      <button className="register-row" style={{'--field':d.color} as React.CSSProperties} aria-pressed={domain===d.id} onClick={()=>chooseDomain(d.id)}>
        <i/><span>{lang==='zh'?d.name:d.en}</span><small>{fieldCounts.get(d.id)}</small>
      </button></React.Fragment>)}
  </div>
  <div className="branch-foot"><button className="margin-link" onClick={beginStory}><BookOpen size={14}/>{t('论文导读','Reading tour')}</button>
  <button className="margin-link" onClick={exportData}><Download size={13}/>{t('导出图谱','Export graph')}</button></div>
</aside>
<section className="explorer"><div className="explorer-toolbar"><div className="mode-switch" role="tablist" aria-label={t('可视化模式','Visualization mode')}>{([{id:'tree',zh:'知识树',en:'Tree',icon:GitBranch},{id:'timeline',zh:'时间线',en:'Timeline',icon:Clock},{id:'domains',zh:'领域图',en:'Domains',icon:Grid2X2}] as const).map(m=><button key={m.id} role="tab" aria-selected={mode===m.id} className={mode===m.id?'selected':''} onClick={()=>setMode(m.id)}><m.icon size={13}/>{t(m.zh,m.en)}</button>)}</div><div className="search-wrap"><Search size={14}/><input aria-label={t('搜索论文、作者或关键词','Search papers, authors or keywords')} placeholder={t('论文、作者、关键词…','Papers, authors, keywords…')} value={query} onChange={e=>{setQuery(e.target.value);setGrowing(false);setStory(false);setPlaying(false)}}/>{query&&<button aria-label={t('清空搜索','Clear search')} onClick={()=>setQuery('')}><X size={13}/></button>}</div><button className="icon-button paper-index-toggle" aria-label={t('打开论文索引','Open paper index')} title={t('论文索引','Paper index')} onClick={()=>setIndexOpen(true)}><List size={15}/></button><button className={'icon-button filter-toggle '+(filterOpen?'selected':'')} title={t('筛选','Filters')} aria-label={t('打开筛选','Open filters')} aria-expanded={filterOpen} onClick={()=>setFilterOpen(!filterOpen)}><SlidersHorizontal size={15}/>{(minimum>0||type!=='all'||origin!=='all')&&<i/>}</button></div>
{filterOpen&&<div className="filter-panel"><label>{t('重要度','Importance')}<select aria-label={t('重要度','Importance')} value={minimum} onChange={e=>{setMinimum(+e.target.value);setStory(false);setPlaying(false)}}><option value="0">{t('全部分值','All scores')}</option><option value="3">≥ 3.0 / 5</option><option value="4">≥ 4.0 / 5</option><option value="4.5">≥ 4.5 / 5</option></select></label><label>{t('工作类型','Work type')}<select aria-label={t('工作类型','Work type')} value={type} onChange={e=>{setType(e.target.value);setStory(false);setPlaying(false)}}><option value="all">{t('全部类型','All types')}</option>{Object.entries(typeEn).map(([zh,en])=><option key={zh} value={zh}>{t(zh,en)}</option>)}</select></label><label>{t('资料来源','Provenance')}<select aria-label={t('资料来源','Provenance')} value={origin} onChange={e=>{setOrigin(e.target.value as 'all'|'survey'|'research');setStory(false);setPlaying(false)}}><option value="all">{t('全部来源','All sources')}</option><option value="survey">{t('综述条目','Survey works')}</option><option value="research">{t('新增调研','Research additions')}</option></select></label><button className="text-button" onClick={resetFilters}>{t('重置筛选','Reset filters')}</button><small>{t('球径按编辑评分绘制，满分 5 分。','Orb size follows the five-point editorial score.')}</small></div>}
<div className="plot-heading">
  <span>{active?(lang==='zh'?active.name:active.en):t('全部领域','All disciplines')}</span>
  {mode==='tree'&&<small className="plot-hint">{t('拖动旋转 · 滚轮或双指缩放','Drag to orbit · Scroll or pinch to zoom')}</small>}
  <span>{visible.length} {t('篇论文','papers')}</span>
</div>
<div className={'stage '+(mode!=='tree'?'is-flat':'')} ref={stageRef}>
{mode==='tree'&&<><KnowledgeTree onReady={setTree} onGrowth={setTreeGrowing} onGrowthProgress={showGrowthPosition} nodes={nodes} domains={domains} activeDomain={domain} selectedId={selected} visibleIds={visibleIds} onSelect={id=>selectNode(id,false)} onHover={setHovered} resetKey={reset} lang={lang} theme={theme} layout={treeLayout} autoRotate={autoRotate} showLabels={showLabels} showRelations={showRelations} relationships={relationships} onDomainSelect={chooseDomain}/><div className="view-tools" aria-label={t('视图工具','View tools')}><button className={autoRotate?'active':''} aria-pressed={autoRotate} title={t('自动旋转','Auto orbit')} aria-label={t('自动旋转','Auto orbit')} onClick={()=>setAutoRotate(v=>!v)}><Orbit size={15}/></button><button className={showLabels?'active':''} aria-pressed={showLabels} title={t('论文标签','Paper labels')} aria-label={t('论文标签','Paper labels')} onClick={()=>setShowLabels(v=>!v)}>{showLabels?<Eye size={15}/>:<EyeOff size={15}/>}</button><button className={showRelations?'active':''} aria-pressed={showRelations} title={t('所选节点的主题关联','Selected node thematic links')} aria-label={t('所选节点的主题关联','Selected node thematic links')} onClick={()=>setShowRelations(v=>!v)}><Link2 size={15}/></button><span/><button title={immersive?t('退出沉浸模式','Exit immersive view'):t('沉浸模式','Immersive view')} aria-label={immersive?t('退出沉浸模式','Exit immersive view'):t('沉浸模式','Immersive view')} onClick={()=>setImmersive(v=>!v)}>{immersive?<Shrink size={15}/>:<Expand size={15}/>}</button></div>{figurePaper&&!story&&<div className="paper-readout" style={{'--field':domains.find(d=>d.id===figurePaper.domain)?.color} as React.CSSProperties}>
  <i/><span>{figurePaper.year}</span><b>{figurePaper.short}</b>
  {current&&(!hover||current.id===hover.id)&&<button onClick={scrollToReading}>{t('阅读','Read note')}<ArrowRight size={12}/></button>}
</div>}</>}
{mode==='timeline'&&<div className="timeline-view"><div className="flat-heading"><h2>{t('发表时间线','Publication timeline')}</h2><p>{t('按所引版本的发表年份排列。','Papers by year of the cited version.')}</p></div>{yearGroups.map(year=><div className="year-group" key={year}><strong>{year}</strong><div>{visible.filter(n=>n.year===year).map(n=><button key={n.id} className={'timeline-node '+(selected===n.id?'active':'')} onClick={()=>selectNode(n.id)}><span style={{background:domains.find(d=>d.id===n.domain)?.color}}/><div><b>{n.short}</b><small>{lang==='zh'?n.summary:n.summaryEn}</small></div><ArrowUpRight size={15}/></button>)}</div></div>)}</div>}
{mode==='domains'&&<div className="domain-map"><div className="flat-heading"><h2>{t('研究领域','Research fields')}</h2><p>{t('七个科学领域，两个跨领域发现层。','Seven scientific domains. Two cross-cutting discovery layers.')}</p></div><div className="domain-cards">{domains.map((d,i)=>{const Icon=sectionIcons[i];const count=visible.filter(n=>n.domain===d.id||n.secondaryDomains.includes(d.id)).length;return <button key={d.id} onClick={()=>{chooseDomain(d.id);setMode('tree')}} style={{'--branch-color':d.color} as React.CSSProperties}><div><Icon size={23}/><span>{String(i+1).padStart(2,'0')}</span></div><h3>{lang==='zh'?d.name:d.en}</h3><p>{lang==='zh'?d.description:d.descriptionEn}</p><small>{count} {t('项匹配工作','matching works')}<ArrowRight size={14}/></small></button>})}</div></div>}
{visible.length===0&&mode!=='domains'&&<div className="empty-state"><Search size={28}/><h3>{t('没有匹配的论文','No matching papers')}</h3><p>{t('尝试扩大年份范围，或清除关键词和筛选。','Try a wider year range or clear your search and filters.')}</p><button className="primary" onClick={resetFilters}>{t('清除筛选','Clear filters')}<ArrowRight size={14}/></button></div>}
{story&&storyNodes.length>0&&<div className="story-bar"><button className="story-play" onClick={()=>setPlaying(!playing)} aria-label={playing?t('暂停故事','Pause story'):t('播放故事','Play story')}>{playing?<Pause size={15}/>:<Play size={15}/>}</button><div><small>{t('论文导读','Reading tour')} · {step+1} / {storyNodes.length}</small><b>{storyNodes[step]?.year} — {storyNodes[step]?.short}</b></div><div className="story-progress">{storyNodes.map((n,i)=><button aria-label={n.short} title={n.short} className={i===step?'active':''} key={n.id} onClick={()=>{setStep(i);setPlaying(false)}}/>)}</div><button aria-label={t('上一步','Previous')} disabled={step===0} onClick={()=>{setStep(s=>s-1);setPlaying(false)}}><ChevronLeft size={15}/></button><button aria-label={t('下一步','Next')} disabled={step>=storyNodes.length-1} onClick={()=>{setStep(s=>s+1);setPlaying(false)}}><ChevronRight size={15}/></button><button aria-label={t('结束故事','End story')} onClick={()=>{setStory(false);setPlaying(false)}}><X size={14}/></button></div>}
</div>
{mode==='tree'&&<FigureDock lang={lang} layout={treeLayout} setLayout={setTreeLayout} ready={!!tree&&!!visible.length}
  playing={treeGrowing} held={growthHeld} range={growthRange} onSeek={seekGrowth} onPlay={playGrowth}
  onFinish={()=>tree?.finishGrowth()} onCamera={camera}/>}
<div className="time-control"><div className="time-control-heading"><span><Clock size={12}/>{t('发表年份','Publication years')}</span><div><label><span className="sr-only">{t('起始年份','Start year')}</span><select value={start} onChange={e=>{setStart(Math.min(+e.target.value,end));setGrowing(false);setStory(false);setPlaying(false)}}>{YEARS.map(y=><option value={y} key={y}>{y}</option>)}</select></label><span>—</span><label><span className="sr-only">{t('结束年份','End year')}</span><select value={end} onChange={e=>{setEnd(Math.max(+e.target.value,start));setGrowing(false);setStory(false);setPlaying(false)}}>{YEARS.map(y=><option value={y} key={y}>{y}</option>)}</select></label><button className="year-play" aria-pressed={growing} aria-label={growing?t('暂停年份播放','Pause years'):t('按年播放','Play by year')} title={growing?t('暂停年份播放','Pause years'):t('按年播放','Play by year')} onClick={toggleYears}>{growing?<Pause size={12}/>:<Play size={12}/>}</button><button onClick={()=>{setGrowing(false);setStart(MIN_YEAR);setEnd(MAX_YEAR)}}>{t('全部时间','All time')}</button></div></div><div className="histogram" aria-hidden="true">{YEARS.map((y,i)=><span key={y} className={y>=start&&y<=end?'active':''} style={{height:Math.max(3,25*countsByYear[i]/peakYearCount)+'px'}}/>)}</div><div className="range-track"><input type="range" min={MIN_YEAR} max={MAX_YEAR} value={start} aria-label={t('起始年份滑块','Start year slider')} onChange={e=>{setStart(Math.min(+e.target.value,end));setGrowing(false);setStory(false);setPlaying(false)}}/><input type="range" min={MIN_YEAR} max={MAX_YEAR} value={end} aria-label={t('结束年份滑块','End year slider')} onChange={e=>{setEnd(Math.max(+e.target.value,start));setGrowing(false);setStory(false);setPlaying(false)}}/></div><div className="year-labels">{Array.from({length:5},(_,i)=>Math.round(MIN_YEAR+(MAX_YEAR-MIN_YEAR)*i/4)).map(y=><span key={y}>{y}</span>)}</div></div>
</section>
<aside className="detail-sidebar" tabIndex={-1} aria-label={t('研究详情','Research details')}>
{current?<div className="node-detail" key={current.id}><div className="detail-kicker"><span>RESEARCH NOTE / {String(nodes.findIndex(n=>n.id===current.id)+1).padStart(2,'0')}</span><button aria-label={t('关闭详情','Close details')} onClick={()=>{setSelected(null);setStory(false);setPlaying(false)}}><X size={15}/></button></div><div className="node-domain" style={{color:selectedDomain?.color}}><i style={{background:selectedDomain?.color}}/>{lang==='zh'?selectedDomain?.name:selectedDomain?.en}<span>{current.year}</span></div><h2>{nodeName(current)}</h2><p className="paper-title" lang="en">{current.title}</p><p className="authors">{current.authors}</p>{current.url&&<a className="margin-link paper-original" href={current.url} target="_blank" rel="noreferrer">{t('查看原始论文','Open original paper')}<ArrowUpRight size={15}/></a>}<span className={'source-badge '+(current.source.origin||'survey')}>{current.source.origin==='research'?t('新增调研 · 一手来源','RESEARCH ADDITION · PRIMARY SOURCE'):t('综述收录','SURVEY RECORD')}</span><div className="paper-tags"><span>{t(current.type,typeEn[current.type]||current.type)}</span>{current.secondaryDomains.map(id=><button key={id} onClick={()=>chooseDomain(id)}>{lang==='zh'?domains.find(d=>d.id===id)?.name:domains.find(d=>d.id===id)?.en}<ArrowUpRight size={10}/></button>)}</div><section><h4>{t('核心贡献','THE CONTRIBUTION')}</h4><p>{lang==='zh'?current.summary:current.summaryEn}</p></section><section><h4>{t('什么被保留下来','WHAT IS RETAINED')}</h4><p>{lang==='zh'?current.retained:current.retainedEn}</p></section><section className="evidence-box"><h4><Info size={12}/>{t('证据边界','EVIDENCE BOUNDARY')}</h4><p>{lang==='zh'?current.caveat:current.caveatEn}</p></section><section className="impact-section"><h4>{t('编辑重要度','EDITORIAL IMPORTANCE')}<b>{importance(current).toFixed(1)}<small> / 5</small></b></h4>{[['representativeness','代表性','Representativeness'],['method','方法价值','Method value'],['evidence','证据讨论价值','Evidence relevance']].map(([key,zh,en])=><div className="score-row" key={key}><span>{t(zh,en)}</span><div><i style={{width:current.scores[key as keyof typeof current.scores]*20+'%'}}/></div><small>{current.scores[key as keyof typeof current.scores]}</small></div>)}<p className="score-explain">{lang==='zh'?current.scoreReason:current.scoreReasonEn}</p><button className="text-button" onClick={()=>setMethod(true)}>{t('评分方法','Scoring method')}<ArrowUpRight size={11}/></button></section><section><h4>{t('继续探索','EXPLORE CONNECTIONS')}</h4><small className="relation-note">{t('同一分支中发表时间相近的工作。','Published around the same time in this branch.')}</small>{adjacent.map(n=><button className="relation-link" key={n.id} onClick={()=>{setDomain(n.domain);resetFilters();selectNode(n.id)}}><span>{n.year}</span>{n.short}<ArrowUpRight size={12}/></button>)}{related.slice(0,5).map((r,i)=>{const n=nodes.find(n=>n.id===(r.source===current.id?r.target:r.source));return n&&<button className="relation-link thematic" key={i} title={lang==='zh'?r.reason:r.reasonEn||r.reason} onClick={()=>{setDomain(null);resetFilters();selectNode(n.id)}}><span>⋯</span>{n.short}<small>{lang==='zh'?r.label:r.labelEn||'Thematic comparison'}</small><p className="related-reason">{lang==='zh'?r.reason:r.reasonEn}</p></button>})}</section><div className="source-note"><span>{current.source.origin==='research'?t('一手资料核查','PRIMARY-SOURCE CHECK'):t('综述定位','SURVEY SOURCE')}</span>{current.source.currentSurveyPage&&<a href={SURVEY_URL+'#page='+current.source.currentSurveyPage} target="_blank" rel="noreferrer">{t('现稿','Current survey')} · §{current.source.currentSurveySection} · {t('第','p. ')}{current.source.currentSurveyPage}{t('页','')}<ArrowUpRight size={13}/></a>}{current.source.page&&<a href={R6_URL+'#page='+current.source.page} target="_blank" rel="noreferrer">{t('历史版 R6','Archive R6')} · §{current.source.section} · {t('第','p. ')}{current.source.page}{t('页','')}<ArrowUpRight size={13}/></a>}{!current.source.page&&current.source.file&&<small className="manuscript-locator">{t('原稿定位','Manuscript locator')}: {current.source.section} · {current.source.file} · {current.source.bibkey}</small>}<small>{current.source.reference}{current.source.publicationType?' · '+t(({journal:'期刊',conference:'会议',preprint:'预印本',project:'项目'} as Record<string,string>)[current.source.publicationType],current.source.publicationType):''}</small>{current.source.firstPostedAt&&<small>{t('首次公开','First posted')} {current.source.firstPostedAt}</small>}{current.source.versionAt&&<small>{t('所引版本','Cited version')} {current.source.versionAt}</small>}{current.source.checkedAt&&<small>{t('核查日期','Checked')} {current.source.checkedAt}</small>}{current.source.yearNote&&<small>{lang==='zh'?current.source.yearNote:current.source.yearNoteEn}</small>}{currentCitation&&<a href={citationLink(currentCitation)} target="_blank" rel="noreferrer">{t('OpenAlex 被引 '+currentCitation.count.toLocaleString('zh-CN')+' 次',currentCitation.count.toLocaleString('en-US')+' OpenAlex citations')} · {citationSnapshot.asOf}<ArrowUpRight size={12}/></a>}</div>{current.source.sources&&<div className="source-list">{current.source.sources.map((src,i)=><a href={src.url} key={i} target="_blank" rel="noreferrer"><span>{src.title}</span><ArrowUpRight size={12}/></a>)}</div>}<div className="node-pager"><button disabled={selectedPosition<=0} onClick={()=>selectNode(orderedVisible[selectedPosition-1].id)}><ArrowLeft size={13}/>{t('前一项','Previous')}</button><span>{selectedPosition+1} / {visible.length}</span><button disabled={selectedPosition<0||selectedPosition>=orderedVisible.length-1} onClick={()=>selectNode(orderedVisible[selectedPosition+1].id)}>{t('后一项','Next')}<ArrowRight size={13}/></button></div></div>:
<ReadingGuide lang={lang} domain={active} domains={domains} visible={visible}
  onSelect={id=>{setMode('tree');selectNode(id,false);if(innerWidth<981)requestAnimationFrame(()=>stageRef.current?.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}))}}
  onIndex={()=>setIndexOpen(true)} onMethod={()=>setMethod(true)}/>}
</aside>
</div>
<ResearchNotes lang={lang} surveyUrl={SURVEY_URL}
  onPaper={paper => {
    resetFilters(); chooseDomain(paper.domain); setMode('tree'); selectNode(paper.id, false);
    requestAnimationFrame(scrollToReading);
  }}
  onDomain={id => {
    resetFilters(); chooseDomain(id); setMode('timeline');
    requestAnimationFrame(() => document.querySelector('.explorer')?.scrollIntoView({
      block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    }));
  }}
  onMethods={() => setMethod(true)}
/>
{(method || indexOpen) && <div className="modal-backdrop" onClick={event => {
  if (event.target === event.currentTarget) { setMethod(false); setIndexOpen(false); }
}}>
  <div className="content-modal catalogue-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex={-1} ref={modalRef}>
    <div className="modal-heading"><h2 id="dialog-title">{method ? t('资料与方法', 'Sources & methods') : t('论文索引', 'Paper index')}</h2>
      <button aria-label={t('关闭', 'Close')} onClick={() => { setMethod(false); setIndexOpen(false); }}><X size={21}/></button>
    </div>
    {method ? <>
      <p className="modal-intro">{t(`图谱收录综述中的 ${SURVEY_COUNT} 篇文献，并补入 ${RESEARCH_COUNT} 篇相关研究。`, `The atlas includes ${SURVEY_COUNT} works from the survey and ${RESEARCH_COUNT} further papers from the editors’ literature review.`)}</p>
      <dl className="source-methods">{methodNotes.map(section => <div key={section.title.en}>
        <dt>{section.title[lang]}</dt><dd>{section.body[lang]}</dd>
      </div>)}
        <div><dt>{t('节点大小与引用量', 'Node size and citations')}</dt><dd>{t('节点大小按编辑评分绘制，代表性占 50%，方法贡献占 30%，证据占 20%。引用量取自 OpenAlex，可在论文详情查看计数和对应记录。', 'Node size follows an editorial score weighted by representativeness (50%), method contribution (30%) and evidence (20%). Paper details include the citation count and its OpenAlex record.')} <span>{t('引用数据日期', 'Citation snapshot')} <time dateTime={citationSnapshot.asOf}>{citationSnapshot.asOf}</time>.</span></dd></div>
      </dl>
      <div className="method-actions">
        <a href={SURVEY_URL} target="_blank" rel="noreferrer">{t('综述现稿', 'Current survey')}<ArrowUpRight size={14}/></a>
        <a href={R6_URL} target="_blank" rel="noreferrer">{t('R6 历史稿', 'R6 manuscript')}<ArrowUpRight size={14}/></a>
        <button onClick={() => { resetFilters(); chooseDomain(null); setOrigin('research'); setMethod(false); setIndexOpen(true); }}>{t('增补文献', 'Additional papers')}<ArrowRight size={14}/></button>
        <button onClick={exportData}>{t('图谱 JSON', 'Atlas JSON')}<Download size={14}/></button>
        <button onClick={exportResearch}>{t('调研记录 JSON', 'Research log JSON')}<Download size={14}/></button>
      </div>
    </> : <>
      <p className="modal-intro">{visible.length === 0
        ? t('当前条件下没有论文。可返回图谱调整筛选。', 'No papers match the current filters. Adjust them in the atlas.')
        : t(`当前筛选下共 ${visible.length} 篇，按发表时间倒序排列。`, `${visible.length} ${visible.length === 1 ? 'paper' : 'papers'} in this selection, newest first.`)}</p>
      <div className="paper-index">{[...visible].sort((a,b) => b.year-a.year || a.short.localeCompare(b.short)).map(paper =>
        <button key={paper.id} onClick={() => { setIndexOpen(false); setMode('tree'); selectNode(paper.id, false); requestAnimationFrame(scrollToReading); }}>
          <span className="index-year">{paper.year}</span>
          <div><b>{paper.short}</b>{paper.short !== paper.title && <p>{paper.title}</p>}<small>{paper.authors}</small>
            <span className="index-origin">{paper.source.origin === 'research' ? t('增补文献', 'Literature addition') : t('综述收录', 'Survey record')}</span>
          </div><ArrowUpRight size={16}/>
        </button>)}</div>
    </>}
  </div>
</div>}
</main>
}
