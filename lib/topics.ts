import type { Language } from "./atlas-types";

export type Topic = {
  id: string;
  domain: string;
  name: Record<Language, string>;
  note: Record<Language, string>;
  nodeIds: string[];
};

export const topics: Topic[] = [
  {
    id: "ocean-sampling",
    domain: "earth",
    name: { en: "Adaptive ocean sampling", zh: "自适应海洋采样" },
    note: {
      en: "Follow an observation into the choice of the next waypoint. The two studies use different sources of uncertainty to decide where a measurement would help.",
      zh: "追踪一次观测如何影响下一个航点。两项研究用不同的不确定性估计来判断在哪里测量更有价值。",
    },
    nodeIds: ["adaptive-auv", "ocean-adaptive-sampling"],
  },
  {
    id: "physical-laws",
    domain: "physics",
    name: { en: "Discovering physical laws", zh: "发现物理规律" },
    note: {
      en: "Compare what each search starts with, from a supplied library of terms to simulated experiments, and which concepts survive into the next problem.",
      zh: "比较不同搜索方法的起点，从预设的候选项到模拟实验，再看哪些概念可以带入下一个问题。",
    },
    nodeIds: ["sindy", "ai-feynman", "ai-newton"],
  },
  {
    id: "search-procedures",
    domain: "agents",
    name: { en: "Revising search procedures", zh: "修订搜索程序" },
    note: {
      en: "A system can edit its own search code. These studies let readers trace when a revision takes effect and examine how its contribution was tested.",
      zh: "系统可以编辑自身的搜索代码。这些研究记录了修改何时生效，以及研究者如何检验它带来的收益。",
    },
    nodeIds: ["stop", "aide-squared", "organon"],
  },
];
