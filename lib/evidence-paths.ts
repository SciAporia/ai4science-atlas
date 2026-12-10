import type { Language } from "./atlas-types";

type Copy = Record<Language, string>;
type EvidenceKind = "test" | "trace" | "proposal";

type EvidenceCase = {
  nodeId: string;
  kind: EvidenceKind;
  reading: Copy;
  section: string;
  page: number;
};

export type EvidencePath = {
  id: string;
  label: Copy;
  question: Copy;
  comparison: Copy;
  section: string;
  page: number;
  cases: EvidenceCase[];
};

const wording = (en: string, zh: string): Copy => ({ en, zh });

export const evidenceKinds: Record<EvidenceKind, Copy> = {
  test: wording("Reported test", "已有检验"),
  trace: wording("Traced in the study", "过程记录"),
  proposal: wording("Proposed in the survey", "综述提出的对照"),
};

// Claim names follow Table 1. Case readings point to the current manuscript.
export const evidencePaths: EvidencePath[] = [
  {
    id: "scientific-output",
    label: wording("Scientific output", "科学产出"),
    question: wording(
      "What establishes the result?",
      "什么证据能确认研究结果？",
    ),
    comparison: wording(
      "A proof, a forecast and a material specimen each require a different check. Start with the scientific claim and identify what was actually tested.",
      "证明、预报和材料样品各有相应的检验标准。先明确研究声称得到了什么，再看实际检验的对象。",
    ),
    section: "2.3",
    page: 10,
    cases: [
      {
        nodeId: "alphaproof",
        kind: "test",
        section: "9.2",
        page: 45,
        reading: wording(
          "Lean checked proofs of three non-geometry Olympiad problems. Human formalization connected each original question to the statement being proved.",
          "Lean 核验了三道奥赛非几何题的证明。题目的人工形式化决定了机器实际证明的是哪条命题。",
        ),
      },
      {
        nodeId: "mattergen",
        kind: "test",
        section: "6.2",
        page: 28,
        reading: wording(
          "Indentations on one synthesized pellet gave a maximum inferred bulk modulus of 169 GPa. Independent preparations would test whether the result repeats across samples.",
          "研究者在一块合成样片上做压痕测试，推得的体积模量最高为 169 GPa。跨样品重复性仍需独立制样检验。",
        ),
      },
      {
        nodeId: "aurora",
        kind: "test",
        section: "8.2",
        page: 40,
        reading: wording(
          "Air-quality forecasts were scored against CAMS analyses. Those analyses define the reference behind the reported forecast skill.",
          "空气质量预报以 CAMS 的分析数据为参照评分，因此这里的准确性取决于预报与该参照的一致程度。",
        ),
      },
    ],
  },
  {
    id: "feedback-use",
    label: wording("Feedback use", "反馈的作用"),
    question: wording(
      "Which observation changed the next choice?",
      "哪一条观测改变了下一次选择？",
    ),
    comparison: wording(
      "Follow a measurement into a decision. To estimate its contribution, compare what the same procedure chooses when the available feedback changes.",
      "沿着一条测量记录找到它影响的决策。要估计这条反馈的贡献，可以改变输入的信息，观察同一程序会怎样选择。",
    ),
    section: "2.1",
    page: 7,
    cases: [
      {
        nodeId: "adaptive-auv",
        kind: "trace",
        section: "8.2",
        page: 40,
        reading: wording(
          "Onboard salinity readings updated a coastal field estimate. A fixed criterion used that estimate to select the next waypoint.",
          "艇载盐度读数更新了对海区盐度分布的估计，预先设定的准则再据此选择下一个航点。",
        ),
      },
      {
        nodeId: "battery-optimization",
        kind: "trace",
        section: "2.1",
        page: 7,
        reading: wording(
          "Early cell measurements updated lifetime estimates, changing which charging protocols were tested next. The selection rule itself stayed fixed.",
          "早期电池测量更新了寿命估计，进而改变下一批受测的充电方案。实验期间沿用了同一条选点规则。",
        ),
      },
      {
        nodeId: "a-lab",
        kind: "trace",
        section: "6.2",
        page: 28,
        reading: wording(
          "Observed intermediate phases informed the next synthesis route. The assignment of each phase matters because later recipes depend on that interpretation.",
          "观测到的中间相影响了下一条合成路线。后续配方会用到对物相的判断，因此如何解释衍射结果也影响之后的实验。",
        ),
      },
    ],
  },
  {
    id: "retained-capability",
    label: wording("Retained capability", "保留的方法能力"),
    question: wording(
      "What helps on a fresh task?",
      "什么能在新的研究任务中继续发挥作用？",
    ),
    comparison: wording(
      "Identify exactly what travels between tasks. Then compare later performance with and without it, under the same starting conditions.",
      "指出从一个任务带到另一个任务的具体对象。再从相同条件出发，比较带入或移除它之后的表现。",
    ),
    section: "12",
    page: 63,
    cases: [
      {
        nodeId: "aspire",
        kind: "test",
        section: "11.5",
        page: 61,
        reading: wording(
          "A frozen library of repair guidance was reused on held-out robot-programming tasks. Rebuilding the library would test how reliably the system acquires those repairs.",
          "机器人程序修复经验被存入技能库，冻结后用于留出的新任务。独立重建技能库还能检验这些经验是否容易再次获得。",
        ),
      },
      {
        nodeId: "melvin",
        kind: "test",
        section: "10.4",
        page: 54,
        reading: wording(
          "Optical arrangements found in earlier searches became building blocks for later simulated designs. The measured benefit concerns search in that simulator.",
          "早期搜索找到的光学结构被保存为可复用元件，加快了后续模拟设计。这里检验的是模拟器中的搜索收益。",
        ),
      },
      {
        nodeId: "molrsi",
        kind: "test",
        section: "5.3",
        page: 24,
        reading: wording(
          "Earlier workflow histories improved precision–recall performance on six prediction endpoints. The endpoints drew largely on a shared compound collection.",
          "复用工作流历史后，六个预测终点的精确率–召回率曲线下面积均有提升。这些终点所涉及的化合物集合高度重合。",
        ),
      },
    ],
  },
  {
    id: "improver-gain",
    label: wording("Improver gain", "改进程序的增益"),
    question: wording(
      "Which procedure makes a better researcher?",
      "哪种程序更善于改进研究方法？",
    ),
    comparison: wording(
      "Give two update procedures copies of the same starting researcher and comparable budgets. Measure what each adds on fresh problems.",
      "把同一个初始研究系统分别交给两种更新程序，给予可比的预算，在新问题上评估各自带来的增益。",
    ),
    section: "13.2",
    page: 69,
    cases: [
      {
        nodeId: "aide-squared",
        kind: "test",
        section: "12.1.1",
        page: 65,
        reading: wording(
          "Two improvers revised the same starting agent. With three runs per arm, their mean terminal scores were 0.780 and 0.782. The comparison was inconclusive.",
          "两套改进程序从同一智能体出发，各运行三次，最终平均分分别为 0.780 和 0.782。这一比较尚难判定孰优。",
        ),
      },
      {
        nodeId: "battery-optimization",
        kind: "proposal",
        section: "12",
        page: 63,
        reading: wording(
          "The survey proposes giving earlier and later updaters the same initial battery-lifetime estimator. The published charging campaign provides the setting for this further test.",
          "综述提出，把同一个电池寿命估计器交给前后两代更新程序。已有的充电实验为这项待实施的比较提供了场景。",
        ),
      },
    ],
  },
  {
    id: "recursive-origin",
    label: wording("Recursive origin", "递归作用的来源"),
    question: wording(
      "Which earlier change shaped the next method?",
      "先前的哪项改动影响了下一代方法？",
    ),
    comparison: wording(
      "Trace an earlier system-generated change into later method development. Vary access to that change during development, then compare the resulting procedures from a common start.",
      "追踪系统自身先前的改动如何进入后续方法的开发过程。改变开发时能否使用这项改动，再从同一起点比较产生的两种程序。",
    ),
    section: "13.2.1",
    page: 70,
    cases: [
      {
        nodeId: "sciencebuddy",
        kind: "trace",
        section: "12.1.1",
        page: 65,
        reading: wording(
          "An updated model guided later skill editing. Several components changed together, leaving the contribution of this particular return path unresolved.",
          "更新后的模型参与了后续技能编辑。多个组件同时变化，使这条反馈路径的独立贡献仍有待检验。",
        ),
      },
      {
        nodeId: "organon",
        kind: "trace",
        section: "12.1.1",
        page: 65,
        reading: wording(
          "An AHC026 run records changes to a search procedure being activated and used later. Concurrent edits leave their individual effects open.",
          "一次 AHC026 运行记录了搜索程序的修改被启用并在后续步骤中执行。多项修改同步发生，各自的作用仍待分辨。",
        ),
      },
    ],
  },
];
