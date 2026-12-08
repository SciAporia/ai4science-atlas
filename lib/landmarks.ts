import type { Language } from "./atlas-types";

// Marginal notes for the numbered works in the branch guide.
export const landmarkNotes: Record<string, Record<Language, string>> = {
  deepsea2015: {
    zh: "从 DNA 序列推测非编码变异对染色质的影响。",
    en: "Predicts how a change in noncoding DNA could affect chromatin.",
  },
  alphafold2: {
    zh: "在 CASP14 盲测中高精度预测蛋白质三维结构。",
    en: "Predicted protein structures with high accuracy in the CASP14 blind assessment.",
  },
  esm3: {
    zh: "按功能要求生成蛋白质，其中一个设计在实验中发出荧光。",
    en: "A protein designed by the model fluoresced in the lab.",
  },
  reinvent: {
    zh: "用奖励函数引导分子生成，让候选分子满足指定目标。",
    en: "Rewarded a molecule generator for meeting a specified design goal.",
  },
  "mobile-chemist": {
    zh: "机器人用 688 次实验找到了活性约为初始配方六倍的光催化剂。",
    en: "A mobile robot ran 688 experiments and found a sixfold gain in photocatalyst activity.",
  },
  molrsi: {
    zh: "把以往的解法与修订记录带入新的预测任务。",
    en: "Reused earlier solutions and revisions to search for better prediction workflows.",
  },
  "materials-project2013": {
    zh: "开放高通量计算得到的材料性质，供后续研究复用。",
    en: "Made computed material properties available for other researchers to reuse.",
  },
  cameo: {
    zh: "根据已有的相和性质估计，决定下一次衍射测量的位置。",
    en: "Used phase and property estimates to choose the next diffraction measurement.",
  },
  m3gnet: {
    zh: "从结构弛豫计算中学习可复用的原子间势。",
    en: "Learned a reusable interatomic potential from calculations of relaxing structures.",
  },
  "battery-lifetime": {
    zh: "从早期充放电曲线预测寿命，在容量明显下降前区分电池。",
    en: "Predicted battery cycle life from early voltage curves, before visible capacity loss.",
  },
  oc20: {
    zh: "以未见过的吸附物和催化剂组合检验性质预测。",
    en: "Tested predictions on previously unseen adsorbate and catalyst combinations.",
  },
  clio: {
    zh: "机器人测量电导率，两天内完成了 42 次配方评价。",
    en: "Linked robotic conductivity measurements to 42 formulation evaluations in two working days.",
  },
  earthexp_kratzert2018: {
    zh: "用循环网络记录流域对先前降雨的响应。",
    en: "Learned how earlier weather conditions influence later catchment runoff.",
  },
  graphcast: {
    zh: "用多尺度图网络生成全球十日天气预报。",
    en: "Generated ten-day global weather forecasts on a multiscale graph.",
  },
  "ocean-adaptive-sampling": {
    zh: "在两个海区的模拟中，用预报分歧选择下一批观测点。",
    en: "In simulations of two ocean regions, forecast disagreement guided the next observations.",
  },
  deepmath: {
    zh: "从 Mizar 定理库中为自动证明器选择相关前提。",
    en: "Selected premises from the Mizar library to guide automated proofs.",
  },
  alphatensor: {
    zh: "把矩阵乘法变成张量分解搜索，所得算法可用代数检验。",
    en: "Searched for matrix multiplication algorithms whose correctness can be checked algebraically.",
  },
  alphageometry: {
    zh: "由模型提出几何辅助构造，再交给符号系统推演。",
    en: "Paired learned auxiliary constructions with symbolic geometry proofs.",
  },
  ext_lagaris1998: {
    zh: "把初始条件或边界条件直接写进神经网络的试探解。",
    en: "Built boundary or initial conditions directly into neural differential-equation solutions.",
  },
  melvin: {
    zh: "保留简单量子实验的解，供更复杂的实验设计复用。",
    en: "Reused solutions to simple quantum experiments when designing more complex ones.",
  },
  "ai-feynman": {
    zh: "利用物理结构从测量数据中恢复解析公式。",
    en: "Used physical structure to recover symbolic formulas from data.",
  },
  "robot-scientist-2004": {
    zh: "机器人用酵母生长实验检验并修订基因功能假设。",
    en: "Tested and revised gene-function hypotheses through robotic yeast growth experiments.",
  },
  rt1: {
    zh: "将视觉观察和语言指令映射为真实机器人的动作。",
    en: "Trained one policy to turn images and language instructions into robot actions.",
  },
  aspire: {
    zh: "复用已验证的程序修复经验，提升未见机器人任务的成功率。",
    en: "A library of verified program repairs improved success on held-out robot tasks.",
  },
  voyager: {
    zh: "将探索经验写成可执行技能，供后来的任务调用。",
    en: "Stored skills as executable programs for later tasks to retrieve.",
  },
  stop: {
    zh: "让程序修改自己的改进过程，再检验其在后续任务中的表现。",
    en: "Tested what happens when a program revises its own improvement procedure.",
  },
  "evidence-tree": {
    zh: "先登记主张，再揭示留出结果，以追踪错误确认。",
    en: "Registered claims before revealing held-out results to track false confirmations.",
  },
};
