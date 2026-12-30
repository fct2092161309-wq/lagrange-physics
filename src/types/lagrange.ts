export type UniverseId = 'portal' | 'planet-a' | 'planet-b';
export type PhysicsSemanticRole =
  | 'force'
  | 'kinematics'
  | 'acceleration'
  | 'field'
  | 'energy'
  | 'neutral';

export type DomainLaneId =
  | 'mechanics-action'
  | 'field-em-optics'
  | 'thermo-stat'
  | 'relativity-gravity'
  | 'quantum-frontier';

export type EraId =
  | 'ancient'
  | 'scientific-rev'
  | 'classical-gold'
  | 'relativity-quantum'
  | 'modern-frontier';

export type TextbookStage = 'all' | 'junior' | 'senior';

export type TextbookVersionId =
  | 'all'
  | 'junior-pep'       // 初中人教版
  | 'junior-hk'        // 初中沪科版
  | 'junior-sk'        // 初中苏科版
  | 'junior-bnu'       // 初中北师大版
  | 'junior-jk'        // 初中教科版
  | 'junior-hy'        // 初中沪粤版
  | 'senior-pep2019'   // 高中人教版(2019)
  | 'senior-lk'        // 高中鲁科版
  | 'senior-yj'        // 高中粤教版
  | 'senior-hk'        // 高中沪科版
  | 'senior-jk';       // 高中教科版

export type LabModelId =
  | 'projectile-gravity'
  | 'harmonic-pendulum'
  | 'em-induction-rod'
  | 'gravity-well-3d'
  | 'hydrogen-orbital-3d'
  | 'em-wave-3d'
  | 'binary-gw-3d'
  | 'least-action-path'
  | 'double-slit-quantum'
  | 'inclined-plane'
  | 'block-plank'
  | 'conveyor-belt'
  | 'connected-springs'
  | 'vertical-circle'
  | 'orbital-transfer'
  | 'elastic-collision'
  | 'electric-deflection'
  | 'magnetic-bounded'
  | 'transformer-ac'
  | 'wave-vibration-dual'
  | 'convex-lens'
  | 'dynamic-circuit'
  | 'buoyancy-level'
  | 'pulley-lever'
  | 'ohms-power'
  | 'liquid-pressure'
  // 补齐初中 6 大经典考试模型
  | 'plane-mirror-refraction'
  | 'lever-min-force'
  | 'heat-engine-capacity'
  | 'electromagnet-solenoid'
  | 'home-circuit-safety'
  | 'phase-change-curve'
  // 补齐高中 10 大经典压轴模型
  | 'chase-encounter'
  | 'vehicle-startup'
  | 'boat-recoil'
  | 'binary-star-orbit'
  | 'point-charge-field'
  | 'velocity-selector-cyclotron'
  | 'double-rod-induction'
  | 'ideal-gas-piston'
  | 'total-reflection-prism'
  | 'photoelectric-bohr'
  // 初中课本必做学生实验（6 个）
  | 'exp-density-measure'
  | 'exp-friction-factors'
  | 'exp-volt-ampere-resistance'
  | 'exp-joule-heating'
  | 'exp-sound-vacuum-bell'
  | 'exp-newton-first-slope'
  // 高中课本必做学生实验（8 个）
  | 'exp-ticker-tape-accel'
  | 'exp-newton-second-cart'
  | 'exp-force-parallelogram'
  | 'exp-hooke-spring'
  | 'exp-metal-resistivity'
  | 'exp-battery-emf-internal'
  | 'exp-glass-refraction'
  | 'exp-young-double-slit-measure';

export interface TextbookVersionMeta {
  id: TextbookVersionId;
  label: string;
  shortLabel: string;
  stage: TextbookStage;
  regionHint: string;
}

export interface TextbookMapping {
  included: boolean;
  book?: string;           // 如 "必修二 第五章" / "八年级下册 第十章"
  requirement?: 'core' | 'elective' | 'extension' | 'omitted';
  notationDiff?: string;   // 如 "本版电动势记作 ε，人教版记作 E"
  note?: string;
}

export interface SymbolDefinition {
  key: string;             // 与 KaTeX \htmlData{sym=KEY} 及画布矢量 key 一致
  latex: string;           // 显示用 LaTeX，如 "v_0"
  name: string;            // 中文名，如 "初速度"
  unit: string;            // SI 单位，如 "m/s"
  vectorType: 'vector' | 'scalar' | 'constant';
  role: PhysicsSemanticRole;
  signConvention: string;  // 正负号约定
  examPitfall?: string;    // 考场易错雷区（就地挂靠在符号上）
  canvasTargetHint: string;// 对应画布上的可视化实体
}

export interface FormulaDerivationStep {
  id: string;
  title: string;           // 如 "求轨道半径 r"
  latex: string;           // 支持 \htmlData{sym=...}
  condition: string;       // 适用前提，如 "仅限匀强磁场、不计重力"
  cueWords: string[];      // 题眼触发词，如 ["求半径", "最大速度"]
  explanation: string;     // 一步讲清为何这样变形
  parentId?: string;       // 供全屏变形树展示层级关系
}

export interface CausalTrendRule {
  paramKey: string;        // 哪个输入滑块变化
  effects: Record<string, 'up' | 'down' | 'invariant'>; // 对公式中哪些符号产生正/反/不变影响
  summary: (direction: 'up' | 'down') => string;        // 简明一句话因果
}

export interface LivingFormulaSpec {
  id: string;
  name: string;
  primaryLatex: string;    // 带 \htmlData{sym=KEY}{\htmlClass{sym-ROLE}{...}} 标记的主公式
  conditionBadge: string;  // 适用条件徽章
  symbols: SymbolDefinition[];
  derivationChain: FormulaDerivationStep[];
  causalRules: CausalTrendRule[];
}

export interface LabParamOption {
  value: number;
  label: string;
}

export interface LabParamSpec {
  key: string;
  label: string;
  symbolKey?: string;      // 关联活公式中的符号 key
  role: PhysicsSemanticRole;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit: string;
  digits?: number;
  options?: LabParamOption[];
}

export interface VariantProblem {
  id: string;
  title: string;
  sourceTag: string;       // 如 "高考经典变式" / "中考高频压轴"
  prompt: string;
  options: string[];
  correctIndex: number;
  solution: string;
  canvasPreset: Record<string, number>; // 点击「装入画布」自动填入的参数
  presetLabel: string;     // 如 "v₀=15 m/s, h=20 m, g=10 m/s²"
}

export interface HistoricalFigure {
  id: string;
  name: string;
  enName: string;
  years: string;
  era: EraId;
  domain: DomainLaneId;
  oneLiner: string;
  biography: string;
  quote: string;
  monogram: string;        // 统一双调版画肖像徽记字符/符号
  portraitSeed: number;    // 生成一致的 SVG 几何版画纹理
  relatedAtomIds: string[];
}

export interface HistoricalEvent {
  id: string;
  year: number;
  yearLabel: string;
  title: string;
  era: EraId;
  domain: DomainLaneId;
  summary: string;
  figureIds: string[];
  atomId?: string;
}

export interface LimitingCaseSpec {
  title: string;           // 如 "低速弱场极限 (c → ∞)"
  parameterLabel: string;  // 如 "光速倒数 1/c"
  fromEquation: string;    // 高阶方程 KaTeX
  toEquation: string;      // 退化后的经典方程 KaTeX
  explanation: string;
}

export interface PlanetAContent {
  l0WonderCaption: string; // L0 亲子奇观：一句话零公式大白话 + 可触玩引导
  l0PlayPrompt: string;    // L0 引导语，如 "拖一拖速度条，看小球划出不同弧线"
  l1StoryTitle: string;
  l1Narrative: string;     // L1 故事直觉（含历史发现与生活联结）
  l2University: string;    // L2 大学进阶讲解
  l2Equations: { label: string; latex: string; note: string }[];
  l2Sidenotes: { id: string; title: string; body: string; figureId?: string }[];
  limitingCase?: LimitingCaseSpec;
  l3Frontier: string;      // L3 作用量/规范对称/2024-2026 前沿注记
  l3References: { citation: string; year: string; insight: string }[];
}

export interface PlanetBContent {
  stage: 'junior' | 'senior';
  /** 是否为课本必做学生实验（用于星球 B 目录分组筛选） */
  isExperiment?: boolean;
  moduleName: string;      // 如 "必修二 · 抛体运动"
  modelTypeTag: string;    // 如 "经典高频模型"
  plainSummary: string;    // 一句话通俗破题
  livingFormula: LivingFormulaSpec;
  methods: { step: string; title: string; detail: string }[];  // 三步破题通法
  pitfalls: { id: string; symbolKey?: string; title: string; detail: string }[]; // 雷区汇总
  variants: VariantProblem[]; // 含「装入画布」参数的真题变式
  versionMatrix: Partial<Record<Exclude<TextbookVersionId, 'all'>, TextbookMapping>>;
  defaultBookSummary: string;
}

/**
 * 统一「知识原子」：星球 A 与星球 B 共享的最小知识单元，支持双星罗盘虫洞互链。
 */
export interface KnowledgeAtom {
  id: string;
  code: string;
  title: string;
  enTitle: string;
  era: EraId;
  domain: DomainLaneId;
  year: number;
  yearLabel: string;
  figureIds: string[];
  labId: LabModelId;
  labKind: '2d' | '3d';
  params: LabParamSpec[];
  prerequisites: string[];
  leadsTo: string[];
  planetA: PlanetAContent;
  planetB?: PlanetBContent; // 纯大学前沿原子可无 B 面，点击罗盘自动跳 B 首页或最接近关联原子
  wormholeBId?: string;     // 若自身无 B 面，指定虫洞关联的 B 原子
}

export interface LabRuntimeProps {
  labId: LabModelId;
  params: Record<string, number>;
  onParamChange?: (key: string, value: number) => void;
  highlightedSymbol: string | null;
  onHoverSymbol?: (sym: string | null) => void;
  surface: 'dark-window' | 'light-board';
  isPlaying: boolean;
  resetSignal: number;
  active: boolean;          // 由 IntersectionObserver 驱动，实现同屏单画布休眠
  compact?: boolean;
}
