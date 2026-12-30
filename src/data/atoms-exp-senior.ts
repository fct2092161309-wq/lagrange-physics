import type { KnowledgeAtom } from '../types/lagrange';
import { symTex } from '../lib/semantic';

/* ------------------------------------------------------------------ *
 * 《拉格朗日 · LAGRANGE》高中课本必做学生实验（exp-senior · 8 个）
 * 双宇宙知识原子库（星球 A · 童年奇观 / 星球 B · 课标刷题）
 *
 * 约定：
 * - 每条 params.key 与 src/components/labs/exp-senior/ 中对应 Canvas 实验的
 *   params 读取键、量程、默认值一一对应；
 * - livingFormula.symbols 覆盖全部 param symbolKey 与 Canvas 的
 *   onHoverSymbol 符号键，保证 KaTeX 活公式与 Canvas 双向高亮严格对齐；
 * - 所有活公式符号统一用 symTex(key, role, latex) 打标；
 * - planetB.isExperiment=true，modelTypeTag='课本必做实验'。
 * ------------------------------------------------------------------ */

/* ================================================================== *
 * 实验 1：打点纸带测加速度 · 逐差法
 * Canvas 参数：accel / v0 / freq（符号键：a / v0 / freq）
 * onHoverSymbol：a | v0 | freq | T | x | v
 * ================================================================== */

const EXP_TICKER_TAPE_ACCEL_ATOM: KnowledgeAtom = {
  id: 'exp-ticker-tape-accel',
  code: 'LAG-EXP-S01',
  title: '打点纸带测加速度：逐差法',
  enTitle: 'Ticker-Tape Timer: Measuring Acceleration by Successive Differences',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1638,
  yearLabel: '1638',
  figureIds: ['galileo', 'newton'],
  labId: 'exp-ticker-tape-accel',
  labKind: '2d',
  params: [
    {
      key: 'accel',
      label: '加速度 a',
      symbolKey: 'a',
      role: 'acceleration',
      min: 0.5,
      max: 4,
      step: 0.1,
      defaultValue: 2,
      unit: 'm/s²',
      digits: 1
    },
    {
      key: 'v0',
      label: '初速度 v₀',
      symbolKey: 'v0',
      role: 'kinematics',
      min: 0.2,
      max: 1.5,
      step: 0.05,
      defaultValue: 0.5,
      unit: 'm/s',
      digits: 2
    },
    {
      key: 'freq',
      label: '打点频率 freq（0 50Hz / 1 25Hz）',
      symbolKey: 'freq',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['projectile-gravity', 'chase-encounter'],
  leadsTo: ['exp-newton-second-cart', 'vehicle-startup'],
  planetA: {
    l0WonderCaption:
      '打点计时器每秒在纸带上敲 50 下，留下一行小点：小车越跑越快，点与点就越隔越开。量一量这些点之间的距离，不用秒表也能把加速度「读」出来。',
    l0PlayPrompt:
      '拖动加速度与初速度滑块，切换 50Hz / 25Hz 打点频率，观察纸带上的点距怎样变疏变密、下方 v-t 图线的斜率怎样跟着改变。',
    l1StoryTitle: '从伽利略的斜面到打点计时器：给时间打上刻度',
    l1Narrative:
      '1638 年伽利略在《两门新科学》里公布了斜面实验：他让铜球沿刻槽斜面滚下，用水钟计时，发现位移与时间的平方成正比——这是人类第一次精确定量匀加速运动。难题始终在于「时间怎么测准」：自由落体太快，当时的钟不够细。三百年后，打点计时器给出了优雅答案：让交流电驱动振针，每 0.02 s 在运动的纸带上打一个点，时间就被「印」成了等间隔的点列。纸带随小车运动，点距直接记录位移，相邻点距之差 Δs=aT² 把加速度暴露无遗。为了减小测量误差，实验中每 5 个点取一个计数点（T=0.1 s），再用逐差法把六段位移全部用上：a=[(s₄+s₅+s₆)−(s₁+s₂+s₃)]/(9T²)。从伽利略的水钟到振针纸带，再到今天的光电门与视频分析，「把时间离散化、把运动展开成记录」的思想一脉相承。',
    l2University:
      '设计数点时间间隔为 T（50 Hz 电源每 0.02 s 打一点，每 5 个点取一个计数点则 T=0.1 s；25 Hz 时点周期 0.04 s，T=0.2 s）。匀变速直线运动位置 x(t)=v₀t+½at²，第 k 段计数间隔内的位移 s_k=x(kT)−x((k−1)T)=v₀T+aT²(k−½)，故相邻段差 s_{k+1}−s_k=aT² 为常量——这是判断纸带是否匀变速的判据。若只用相邻两段求 a=(s₂−s₁)/T²，偶然误差大且浪费数据；逐差法把六段分成前后两组：s₄−s₁=s₅−s₂=s₆−s₃=3aT²，三式相加得 a=[(s₄+s₅+s₆)−(s₁+s₂+s₃)]/(9T²)，每段数据都被使用，误差被平均。计数点 k 的瞬时速度用「中间时刻速度等于平均速度」：v_k=(s_k+s_{k+1})/(2T)=v₀+akT，以 (kT, v_k) 描点作 v-t 图，拟合直线斜率即 a、纵截距即 v₀，图像法还能直观剔除坏点。注意：s_k/T 只是该段平均速度，等于该段中间时刻的瞬时速度，而不是计数点处的速度；求计数点速度必须用跨相邻两段的 (s_k+s_{k+1})/(2T)。',
    l2Equations: [
      {
        label: '计数间隔位移公式',
        latex: 's_k = v_0T + aT^{2}\\left(k-\\tfrac{1}{2}\\right),\\qquad s_{k+1}-s_k = aT^{2}',
        note: 'T 为计数点间隔（每 5 个打点周期取一个计数点）；相邻段差恒定是匀变速的判据。'
      },
      {
        label: '逐差法求加速度',
        latex: 'a = \\frac{(s_4+s_5+s_6)-(s_1+s_2+s_3)}{9T^{2}}',
        note: '由 s₄−s₁=s₅−s₂=s₆−s₃=3aT² 三式相加得到；六段数据全部参与，误差最小。'
      },
      {
        label: '计数点瞬时速度与 v-t 图',
        latex: 'v_k = \\frac{s_k+s_{k+1}}{2T} = v_0 + akT',
        note: '中间时刻瞬时速度等于该段时间的平均速度；v-t 拟合直线斜率为 a、截距为 v₀。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-tt-galileo',
        title: '伽利略为什么要「冲淡」重力',
        body: '自由落体太快，17 世纪的计时工具跟不上。伽利略用斜面把加速度「稀释」成 g·sinθ，让运动慢到可以用水钟测量，再外推到竖直情形。打点计时器继承了同一思路：不是去追运动，而是让运动自己留下等时的记录。',
        figureId: 'galileo'
      },
      {
        id: 'sn-tt-newton',
        title: '纸带是牛顿第二定律的实验底座',
        body: '牛顿在《原理》中把力与加速度定量联系起来，而加速度必须由运动记录测出。打点纸带提供的 a 正是后续「探究 a 与 F、m 关系」实验的测量基础：先学会读纸带，才能验证 F=ma。',
        figureId: 'newton'
      }
    ],
    limitingCase: {
      title: 'a → 0 极限：匀速运动的纸带',
      parameterLabel: '加速度 a → 0',
      fromEquation: 's_k = v_0T + aT^{2}(k-\\tfrac{1}{2}),\\qquad a=\\frac{(s_4+s_5+s_6)-(s_1+s_2+s_3)}{9T^{2}}',
      toEquation: 's_1=s_2=\\cdots=s_6=v_0T,\\qquad a=0,\\qquad v_k=v_0',
      explanation:
        '当加速度趋于零时，各段位移趋于相等，纸带上的计数点均匀分布，逐差法分子趋于零；v-t 图退化为水平直线，斜率为零、截距即匀速运动的速度 v₀。'
    },
    l3Frontier:
      '纸带计时器的「等时采样」思想在现代实验物理中全面升级：光电门以毫秒级遮光计时测瞬时速度，运动捕捉系统以数百赫兹红外采样重建三维轨迹，手机高速摄影配合视频分析软件（如 Tracker）就能逐帧提取位置—时间数据并拟合加速度。2024—2026 年，基于惯性传感器（IMU）与机器视觉融合的运动分析已进入体育科学、康复医学与自动驾驶测试；而逐差法「分组差分、充分利用数据」的误差抑制思想，与现代最小二乘拟合、卡尔曼滤波一脉相承。读懂一条纸带，就是读懂所有离散采样运动分析的原型。',
    l3References: [
      {
        citation: 'Galileo Galilei, Discorsi e Dimostrazioni Matematiche intorno a due nuove scienze (Two New Sciences)',
        year: '1638',
        insight: '公布斜面实验与匀加速运动定律 s∝t²，确立「实验记录+数学分析」的近代运动研究方法。'
      },
      {
        citation: 'Isaac Newton, Philosophiæ Naturalis Principia Mathematica',
        year: '1687',
        insight: '建立力与加速度的定量关系，使纸带测得的加速度成为检验动力学规律的实验量。'
      },
      {
        citation: '人民教育出版社课程教材研究所, 普通高中教科书·物理必修第一册（实验：研究匀变速直线运动）',
        year: '2019',
        insight: '规范打点计时器操作、计数点选取与逐差法数据处理，是高考实验题的标准范式。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    isExperiment: true,
    moduleName: '必修第一册 · 研究匀变速直线运动',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '打点计时器每 0.02 s（50 Hz）打一个点，每 5 个点取计数点则 T=0.1 s；六段位移用逐差法 a=[(s₄+s₅+s₆)−(s₁+s₂+s₃)]/(9T²)，计数点速度 v_k=(s_k+s_{k+1})/(2T)，v-t 图斜率即加速度。',
    livingFormula: {
      id: 'lf-exp-ticker-tape-accel',
      name: '打点纸带逐差法活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('x', 'neutral', 's_k')} &= ${symTex('v0', 'kinematics', 'v_0')}${symTex('T', 'neutral', 'T')} + ${symTex('a', 'acceleration', 'a')}${symTex('T', 'neutral', 'T')}^{2}\\left(k-\\tfrac{1}{2}\\right)\\\\[3pt]`,
        `${symTex('a', 'acceleration', 'a')} &= \\frac{(${symTex('x', 'neutral', 's_4')}+${symTex('x', 'neutral', 's_5')}+${symTex('x', 'neutral', 's_6')})-(${symTex('x', 'neutral', 's_1')}+${symTex('x', 'neutral', 's_2')}+${symTex('x', 'neutral', 's_3')})}{9${symTex('T', 'neutral', 'T')}^{2}}\\\\[3pt]`,
        `${symTex('v', 'kinematics', 'v_k')} &= \\frac{${symTex('x', 'neutral', 's_k')}+${symTex('x', 'neutral', 's_{k+1}')}}{2${symTex('T', 'neutral', 'T')}} = ${symTex('v0', 'kinematics', 'v_0')} + ${symTex('a', 'acceleration', 'a')}k${symTex('T', 'neutral', 'T')}\\\\[3pt]`,
        `\\text{计数间隔：}${symTex('T', 'neutral', 'T')} = 5/${symTex('freq', 'neutral', 'f')}\\quad(${symTex('freq', 'neutral', 'f')}=50\\,\\mathrm{Hz}\\Rightarrow T=0.1\\,\\mathrm{s})`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '匀变速直线运动 · 交流电源频率稳定 · 每 5 个打点周期取一个计数点 · 纸带与限位孔摩擦尽量小',
      symbols: [
        {
          key: 'a',
          latex: 'a',
          name: '加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '沿纸带运动方向为正；匀加速时 a>0',
          examPitfall: '逐差法分母是 9T² 不是 3T²：s₄−s₁=3aT²，三组相加后除以 3 再除以 3T²。',
          canvasTargetHint: 'v-t 图斜率徽标与右上角 a 读数'
        },
        {
          key: 'v0',
          latex: 'v_0',
          name: '计数点 0 的初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿运动方向为正，是计数点 0 处的瞬时速度而非全程平均速度',
          examPitfall: 'v-t 图纵截距才是 v₀；第一个计数点往往不是运动起点，不能默认 v₀=0。',
          canvasTargetHint: 'v-t 图纵截距徽标与 v0 读数'
        },
        {
          key: 'freq',
          latex: 'f',
          name: '打点频率',
          unit: 'Hz',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=50 Hz（点周期 0.02 s）；1=25 Hz（点周期 0.04 s）',
          examPitfall: '打点周期由电源频率决定，与电压高低无关；频率变小则点周期变大。',
          canvasTargetHint: '打点计时器徽标与频率切换'
        },
        {
          key: 'T',
          latex: 'T',
          name: '计数点时间间隔',
          unit: 's',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '每 5 个打点周期取一个计数点：50 Hz 时 T=0.1 s，25 Hz 时 T=0.2 s',
          examPitfall: 'T 是计数间隔不是打点周期；题目说「每 5 个点取一个计数点」时 T=5×0.02=0.1 s。',
          canvasTargetHint: 'T 读数与计数点标注'
        },
        {
          key: 'x',
          latex: 's_k',
          name: '第 k 段计数间隔位移',
          unit: 'm（画布同时显示 cm）',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 's_k=x(kT)−x((k−1)T)，沿运动方向为正',
          examPitfall: 's_k 是相邻计数点间距离，不是从起点累计的距离；读数要估读到毫米下一位。',
          canvasTargetHint: '纸带下方 s1..s6 段距标注'
        },
        {
          key: 'v',
          latex: 'v_k',
          name: '计数点 k 的瞬时速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: 'v_k=(s_k+s_{k+1})/(2T)，等于 k 到 k+1 段中间时刻的速度',
          examPitfall: 's_k/T 是平均速度不是计数点瞬时速度；求点速度必须跨相邻两段取平均。',
          canvasTargetHint: 'v-t 图数据点与拟合直线'
        }
      ],
      derivationChain: [
        {
          id: 'tt-step-1',
          title: '写出各段位移',
          latex: `${symTex('x', 'neutral', 's_k')} = x(kT)-x((k-1)T) = ${symTex('v0', 'kinematics', 'v_0')}${symTex('T', 'neutral', 'T')} + ${symTex('a', 'acceleration', 'a')}${symTex('T', 'neutral', 'T')}^{2}\\left(k-\\tfrac{1}{2}\\right)`,
          condition: '匀变速直线运动，x(t)=v₀t+½at²，计数间隔 T 恒定',
          cueWords: ['段位移', '计数点', '纸带'],
          explanation: '把位置公式在相邻计数时刻作差，得到第 k 段位移；相邻段差 s_{k+1}−s_k=aT² 恒定。'
        },
        {
          id: 'tt-step-2',
          parentId: 'tt-step-1',
          title: '逐差法：跨三段作差',
          latex: `${symTex('x', 'neutral', 's_4')}-${symTex('x', 'neutral', 's_1')} = ${symTex('x', 'neutral', 's_5')}-${symTex('x', 'neutral', 's_2')} = ${symTex('x', 'neutral', 's_6')}-${symTex('x', 'neutral', 's_3')} = 3${symTex('a', 'acceleration', 'a')}${symTex('T', 'neutral', 'T')}^{2}`,
          condition: '六段位移 s1..s6 均已测出且运动匀变速',
          cueWords: ['逐差法', '分组作差', '减小误差'],
          explanation: '相隔 3 段的两段位移差为 3aT²；三组等式让每段数据都参与运算，避免只用相邻两段的大误差。'
        },
        {
          id: 'tt-step-3',
          parentId: 'tt-step-2',
          title: '解出加速度',
          latex: `${symTex('a', 'acceleration', 'a')} = \\frac{(${symTex('x', 'neutral', 's_4')}+${symTex('x', 'neutral', 's_5')}+${symTex('x', 'neutral', 's_6')})-(${symTex('x', 'neutral', 's_1')}+${symTex('x', 'neutral', 's_2')}+${symTex('x', 'neutral', 's_3')})}{9${symTex('T', 'neutral', 'T')}^{2}}`,
          condition: '三组逐差等式相加后除以 3',
          cueWords: ['求加速度', '9T²', '逐差公式'],
          explanation: '三式相加得 (s₄+s₅+s₆)−(s₁+s₂+s₃)=9aT²，解出 a；这是实验题的标准得分公式。'
        },
        {
          id: 'tt-step-4',
          parentId: 'tt-step-3',
          title: '计数点速度与 v-t 图',
          latex: `${symTex('v', 'kinematics', 'v_k')} = \\frac{${symTex('x', 'neutral', 's_k')}+${symTex('x', 'neutral', 's_{k+1}')}}{2${symTex('T', 'neutral', 'T')}} = ${symTex('v0', 'kinematics', 'v_0')} + ${symTex('a', 'acceleration', 'a')}k${symTex('T', 'neutral', 'T')}`,
          condition: '匀变速运动中，中间时刻瞬时速度等于该段平均速度',
          cueWords: ['瞬时速度', 'v-t 图', '斜率'],
          explanation: '跨相邻两段取平均得计数点速度；描点 (kT, v_k) 拟合直线，斜率即 a、截距即 v₀，与逐差法互相印证。'
        }
      ],
      causalRules: [
        {
          paramKey: 'accel',
          effects: { a: 'up', x: 'up', v: 'up', v0: 'invariant', T: 'invariant', freq: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'a 增大：相邻段差 aT² 增大，纸带点距更快变疏，v-t 图线变陡；逐差法分子按 9T²·Δa 增大。'
              : 'a 减小：点距增长变缓，v-t 图线变平；a→0 时各段位移相等，纸带均匀打点。'
        },
        {
          paramKey: 'freq',
          effects: { freq: 'up', T: 'up', x: 'up', a: 'invariant', v0: 'invariant', v: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'freq 由 0 切到 1（50Hz→25Hz）：点周期 0.02→0.04 s，计数间隔 T 0.1→0.2 s，同一段纸带记录的位移更大，但加速度本身不变。'
              : 'freq 由 1 切到 0（25Hz→50Hz）：打点更密，T 减半，段位移变小，测量相对误差可能增大。'
        },
        {
          paramKey: 'v0',
          effects: { v0: 'up', x: 'up', v: 'up', a: 'invariant', T: 'invariant', freq: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'v₀ 增大：各段位移整体平移增大 v₀ΔT，v-t 图线截距上移但斜率不变——初速度不改变加速度。'
              : 'v₀ 减小：纸带整体点距变密，v-t 截距下移，斜率仍由 a 决定。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先定计数间隔 T',
        detail: '看清电源频率与取点规则：50 Hz 打点周期 0.02 s，「每 5 个点取一个计数点」则 T=0.1 s；25 Hz 时点周期 0.04 s、T=0.2 s。T 错则全盘皆错。'
      },
      {
        step: '02',
        title: '量段距，用逐差法求 a',
        detail: '刻度尺量出 s1..s6（估读到 mm 下一位），代入 a=[(s₄+s₅+s₆)−(s₁+s₂+s₃)]/(9T²)。先验证相邻段差近似相等，确认匀变速后再套公式。'
      },
      {
        step: '03',
        title: '求点速度，作 v-t 图互证',
        detail: 'v_k=(s_k+s_{k+1})/(2T) 求各计数点速度，描点拟合直线：斜率即 a、纵截距即 v₀。图像法可剔除坏点，与逐差法结果对照。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-tt-1',
        symbolKey: 'T',
        title: '把打点周期当计数间隔',
        detail: '题目常说「每 5 个点取一个计数点」，此时 T=5×0.02=0.1 s 而不是 0.02 s；逐差法分母 9T² 中的 T 必须是计数间隔。'
      },
      {
        id: 'pf-tt-2',
        symbolKey: 'a',
        title: '只用相邻两段求加速度',
        detail: 'a=(s₂−s₁)/T² 只用两段数据，偶然误差大；标准做法是六段逐差 a=[(s₄+s₅+s₆)−(s₁+s₂+s₃)]/(9T²)，分母是 9T² 不是 3T²。'
      },
      {
        id: 'pf-tt-3',
        symbolKey: 'v',
        title: '用 s_k/T 冒充计数点瞬时速度',
        detail: 's_k/T 是第 k 段的平均速度，等于该段中间时刻的速度；计数点 k 的速度要用跨段的 (s_k+s_{k+1})/(2T)。'
      }
    ],
    variants: [
      {
        id: 'var-tt-successive',
        title: '变式 1：逐差法求加速度',
        sourceTag: '高考实验高频',
        prompt:
          '50 Hz 打点计时器实验中每 5 个点取一个计数点，测得六段位移 s₁=6.00 cm、s₂=8.00 cm、s₃=10.00 cm、s₄=12.00 cm、s₅=14.00 cm、s₆=16.00 cm。用逐差法求小车加速度。',
        options: ['2.00 m/s²', '1.00 m/s²', '4.00 m/s²', '0.50 m/s²'],
        correctIndex: 0,
        solution:
          'T=5×0.02=0.1 s。a=[(s₄+s₅+s₆)−(s₁+s₂+s₃)]/(9T²)=[(12.00+14.00+16.00)−(6.00+8.00+10.00)]×10⁻²/(9×0.01)=0.18/0.09=2.00 m/s²。相邻段差恒为 2.00 cm=aT²，验证匀变速。',
        canvasPreset: { accel: 2, v0: 0.5, freq: 0 },
        presetLabel: 'a=2.0 m/s², v₀=0.5 m/s, freq=0（50Hz）'
      },
      {
        id: 'var-tt-velocity',
        title: '变式 2：25 Hz 下的点速度与加速度',
        sourceTag: '实验变式 · 频率陷阱',
        prompt:
          '改用 25 Hz 电源，仍每 5 个点取一个计数点，测得 s₃=30.00 cm、s₄=34.00 cm（其余段满足匀变速规律，s₁=22.00 cm、s₂=26.00 cm、s₅=38.00 cm、s₆=42.00 cm）。求计数点 3 的瞬时速度 v₃ 与加速度 a。',
        options: ['v₃=1.60 m/s，a=1.00 m/s²', 'v₃=1.50 m/s，a=1.00 m/s²', 'v₃=1.60 m/s，a=2.00 m/s²', 'v₃=3.20 m/s，a=0.50 m/s²'],
        correctIndex: 0,
        solution:
          '25 Hz 点周期 0.04 s，T=5×0.04=0.2 s。v₃=(s₃+s₄)/(2T)=(0.30+0.34)/0.4=1.60 m/s（s₃/T=1.50 m/s 只是平均速度）。a=[(0.34+0.38+0.42)−(0.22+0.26+0.30)]/(9×0.04)=0.36/0.36=1.00 m/s²。',
        canvasPreset: { accel: 1, v0: 1, freq: 1 },
        presetLabel: 'a=1.0 m/s², v₀=1.0 m/s, freq=1（25Hz）'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第二章 匀变速直线运动的研究（实验：研究匀变速直线运动）',
        requirement: 'core',
        note: '人教版以打点计时器纸带为必修第一个定量实验，逐差法与 v-t 图是高考实验题标准考点。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第2章 匀变速直线运动（实验：研究匀变速直线运动）',
        requirement: 'core',
        note: '鲁科版同样以纸带实验引入匀变速规律，强调计数点选取与数据处理规范。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第二章 匀变速直线运动（实验：研究匀变速直线运动）',
        requirement: 'core',
        note: '粤教版注重纸带点距分析与图像法互证，逐差法为必考数据处理方法。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第二章 匀变速直线运动（学生实验：研究匀变速直线运动）',
        requirement: 'core',
        note: '沪科版以计时工具演进为线索引入纸带实验，强调误差来源与逐差法的优势。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第二章 匀变速直线运动（实验：研究匀变速直线运动）',
        requirement: 'core',
        note: '教科版以探究活动呈现纸带测量，v-t 图拟合与加速度计算是高频考查点。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第一册第二章学生实验；五套高中教材均在匀变速直线运动部分安排打点纸带实验，逐差法与 v-t 图为共同核心'
  }
};

/* ================================================================== *
 * 实验 2：探究加速度与力、质量的关系
 * Canvas 参数：mCart / mWeight / balance（符号键：M / m / balance）
 * onHoverSymbol：M | m | F | a | balance
 * ================================================================== */

const EXP_NEWTON_SECOND_CART_ATOM: KnowledgeAtom = {
  id: 'exp-newton-second-cart',
  code: 'LAG-EXP-S02',
  title: '探究加速度与力、质量的关系',
  enTitle: "Newton's Second Law Cart: How a Depends on F and m",
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1687,
  yearLabel: '1687',
  figureIds: ['newton', 'euler'],
  labId: 'exp-newton-second-cart',
  labKind: '2d',
  params: [
    {
      key: 'mCart',
      label: '小车质量 M',
      symbolKey: 'M',
      role: 'neutral',
      min: 0.2,
      max: 1,
      step: 0.05,
      defaultValue: 0.5,
      unit: 'kg',
      digits: 2
    },
    {
      key: 'mWeight',
      label: '钩码质量 m',
      symbolKey: 'm',
      role: 'neutral',
      min: 0.02,
      max: 0.25,
      step: 0.01,
      defaultValue: 0.1,
      unit: 'kg',
      digits: 2
    },
    {
      key: 'balance',
      label: '平衡摩擦 balance（0 未平衡 / 1 恰好 / 2 过度）',
      symbolKey: 'balance',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 1,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['exp-ticker-tape-accel', 'inclined-plane'],
  leadsTo: ['exp-force-parallelogram', 'block-plank'],
  planetA: {
    l0WonderCaption:
      '一辆小车被细绳跨过滑轮拽着跑：挂的钩码越重，小车提速越猛；小车自己越重，提速越慢。把摩擦力悄悄「垫平」，就能看见 F=ma 干干净净地显形。',
    l0PlayPrompt:
      '拖动钩码质量看 a-F 图上的点怎样移动，切换平衡摩擦的三种状态，观察图线为什么不过原点、为什么末端会向下弯曲。',
    l1StoryTitle: '牛顿的马车与欧拉的公式：把「力改变运动」写成等式',
    l1Narrative:
      '1687 年牛顿在《自然哲学的数学原理》中写下：运动的变化与所加的力成正比。但「力正比于加速度」这层意思，要到 1750 年前后才由欧拉写成今天熟悉的 F=ma 形式。课堂上的小车实验正是这条定律的诞生现场：细绳的拉力让小车加速，钩码重力提供拉力，纸带或光电门测出加速度。实验有三道关卡——第一，摩擦力会偷走一部分力，必须把木板一端垫高，让重力沿斜面的分力恰好抵消摩擦（平衡摩擦）；第二，钩码自己也在加速，绳的拉力其实小于钩码重力，只有钩码质量 m 远小于小车质量 M 时才能近似认为 F=mg；第三，用控制变量法：固定 M 改变 F 作 a-F 图，固定 F 改变 M 作 a-1/M 图。当 m 不再远小于 M，a-F 图末端向下弯曲——那不是定律失效，而是「F=mg」这个近似失效。',
    l2University:
      '设小车质量 M、钩码质量 m，绳与滑轮理想。对整体用牛顿第二定律：mg=(M+m)a，故真实加速度 a=mg/(M+m)，绳拉力 T=Ma=Mmg/(M+m)=mg/(1+m/M)<mg。只有 m≪M 时 T≈mg，才能把钩码重力当作小车所受合外力 F。平衡摩擦：垫高木板使 Mg sinθ=μMg cosθ（tanθ=μ），此后小车合力即绳拉力。未平衡时 a=(mg−μMg)/(M+m)，mg≤μMg 时小车静止，a-F 图在 F 轴上有截距（死区）；过度平衡时重力分力超过摩擦，等效多出下滑力，a-F 图在 a 轴上有正截距。固定 M 时 a=F/(M+F/g)（以 F=mg 代换），F 较小时近似线性 a≈F/M，F 增大后向下弯曲；弯曲的定量判据是 m/M 不可忽略。作 a-1/M 图（固定 F）应得过原点直线，斜率为 F。系统误差来源：滑轮摩擦、绳不水平、纸带阻力、钩码摆动；现代改进用力的传感器直接测绳拉力，摆脱 m≪M 近似。',
    l2Equations: [
      {
        label: '整体法求真实加速度',
        latex: 'mg=(M+m)a\\ \\Rightarrow\\ a=\\frac{mg}{M+m},\\qquad T=\\frac{Mmg}{M+m}',
        note: '钩码与小车一起加速；绳拉力 T 恒小于 mg，差值随 m/M 增大。'
      },
      {
        label: 'm≪M 近似下的实验公式',
        latex: 'm\\ll M:\\quad T\\approx mg=F,\\qquad a\\approx\\frac{F}{M}',
        note: '这是把钩码重力当拉力的前提；不满足时 a-F 图末端向下弯曲。'
      },
      {
        label: '平衡摩擦条件',
        latex: 'Mg\\sin\\theta=\\mu Mg\\cos\\theta\\ \\Rightarrow\\ \\tan\\theta=\\mu',
        note: '与小车质量无关，故改变 M 后无需重新平衡；未平衡图线有 F 轴截距，过度平衡有 a 轴截距。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-ns-newton',
        title: '《原理》里的「运动变化」就是加速度',
        body: '牛顿第二定律原文说「运动的变化正比于外力」，运动量指动量 mv。质量不变时 d(mv)/dt=ma，于是力与加速度成正比。小车实验测量的正是这个比例关系。',
        figureId: 'newton'
      },
      {
        id: 'sn-ns-euler',
        title: '欧拉把定律写成 F=ma',
        body: '欧拉在 1750 年前后将牛顿的几何表述解析化，写成力=质量×加速度的分量方程，使动力学成为可计算的代数。控制变量法作 a-F 与 a-1/M 图，正是这种解析精神的实验版。',
        figureId: 'euler'
      }
    ],
    limitingCase: {
      title: 'm/M → 0 极限：拉力严格等于钩码重力',
      parameterLabel: '钩码与小车质量比 m/M → 0',
      fromEquation: 'a=\\frac{mg}{M+m},\\qquad T=\\frac{mg}{1+m/M}',
      toEquation: 'a\\to\\frac{mg}{M}=\\frac{F}{M},\\qquad T\\to mg',
      explanation:
        '当钩码质量远小于小车质量时，钩码自身加速所需的力可忽略，绳拉力趋于 mg，a-F 图趋于过原点直线 a=F/M；反之 m/M 增大时图线向下弯曲，这是近似失效而非定律失效。'
    },
    l3Frontier:
      '从气垫导轨+光电门到力传感器+位移传感器，牛顿第二定律实验的现代化方向是「直接测力、摆脱近似」：PASCO 等数字化实验系统用力传感器实时测绳拉力，不再要求 m≪M，a-F 图严格线性。2024—2026 年，手机加速度计与视频分析让家庭实验也能验证 F=ma；而在工程侧，同一方程支配着火箭变推力段的质量消减、电动车驱动力分配与机器人关节力控。理解「整体法求真实 a、近似条件 m≪M、平衡摩擦定截距」三件套，是读懂所有动力学实验与误差分析题的钥匙。',
    l3References: [
      {
        citation: 'Isaac Newton, Philosophiæ Naturalis Principia Mathematica, Lex II',
        year: '1687',
        insight: '提出运动变化与外力成正比的定律，为小车实验提供理论原型。'
      },
      {
        citation: 'Leonhard Euler, Découverte d\'un nouveau principe de Mécanique',
        year: '1750',
        insight: '将牛顿定律解析化为 F=ma 分量形式，使控制变量与图像验证成为可能。'
      },
      {
        citation: '人民教育出版社课程教材研究所, 普通高中教科书·物理必修第一册（实验：探究加速度与力、质量的关系）',
        year: '2019',
        insight: '规范平衡摩擦、m≪M 条件与控制变量数据处理，是高考力学实验的核心范式。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    isExperiment: true,
    moduleName: '必修第一册 · 探究加速度与力、质量的关系',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '平衡摩擦后，m≪M 时绳拉力≈mg，a≈F/M；真实 a=mg/(M+m)。a-F 图不过原点看平衡摩擦（未平衡有 F 轴截距、过度有 a 轴截距），末端下弯看 m≪M 是否满足。',
    livingFormula: {
      id: 'lf-exp-newton-second-cart',
      name: '牛二定律小车活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('F', 'force', 'F')} &= ${symTex('m', 'neutral', 'm')}g\\quad(m\\ll M\\text{ 时近似拉力})\\\\[3pt]`,
        `${symTex('a', 'acceleration', 'a')} &= \\frac{${symTex('m', 'neutral', 'm')}g}{${symTex('M', 'neutral', 'M')}+${symTex('m', 'neutral', 'm')}} \\xrightarrow{m\\ll M} \\frac{${symTex('F', 'force', 'F')}}{${symTex('M', 'neutral', 'M')}}\\\\[3pt]`,
        `\\text{平衡摩擦：}${symTex('balance', 'neutral', '\\mathrm{balance}')}=1\\Rightarrow Mg\\sin\\theta=\\mu Mg\\cos\\theta,\\quad ${symTex('a', 'acceleration', 'a')}\\text{-}${symTex('F', 'force', 'F')}\\text{ 图过原点}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '细绳与滑轮理想 · 绳与木板平行 · 恰好平衡摩擦 · m≪M 时才以 mg 为合外力 · g 取 10 m/s²',
      symbols: [
        {
          key: 'M',
          latex: 'M',
          name: '小车（含砝码）质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'M>0；改变 M 后无需重新平衡摩擦（tanθ=μ 与 M 无关）',
          examPitfall: 'a-1/M 图才是直线；a-M 图是双曲线，不能直接由 a-M 图断言反比关系。',
          canvasTargetHint: '小车车体与质量标注 M'
        },
        {
          key: 'm',
          latex: 'm',
          name: '钩码（含盘）质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'm>0；m≪M 是拉力近似 mg 的前提',
          examPitfall: '钩码也在加速，绳拉力 T=Mmg/(M+m)<mg；m 越大近似越差，a-F 图末端下弯。',
          canvasTargetHint: '悬挂钩码与质量标注 m'
        },
        {
          key: 'F',
          latex: 'F',
          name: '小车所受合外力（近似 mg）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿绳方向为正；恰好平衡摩擦后合力即绳拉力',
          examPitfall: 'F=mg 只是近似；未平衡摩擦时合力还要减去 μMg，过度平衡时还要加上多余下滑分力。',
          canvasTargetHint: '细绳拉力标注与 F=mg 读数'
        },
        {
          key: 'a',
          latex: 'a',
          name: '小车加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '沿运动方向为正；a=mg/(M+m) 为真实值',
          examPitfall: 'a-F 图斜率是 1/(M+m) 而非 1/M；只有 m≪M 时才近似为 1/M。',
          canvasTargetHint: '小车加速度读数与 a-F 图工作点'
        },
        {
          key: 'balance',
          latex: '\\mathrm{balance}',
          name: '平衡摩擦状态',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=未平衡；1=恰好平衡；2=过度平衡',
          examPitfall: '未平衡→a-F 图有 F 轴正截距（死区）；过度平衡→a-F 图有 a 轴正截距；看图线截距即可反推状态。',
          canvasTargetHint: '平衡摩擦状态徽标与图线截距'
        }
      ],
      derivationChain: [
        {
          id: 'ns-step-1',
          title: '整体法：钩码重力驱动整体',
          latex: `${symTex('m', 'neutral', 'm')}g = (${symTex('M', 'neutral', 'M')}+${symTex('m', 'neutral', 'm')})${symTex('a', 'acceleration', 'a')}\\ \\Rightarrow\\ ${symTex('a', 'acceleration', 'a')} = \\frac{${symTex('m', 'neutral', 'm')}g}{${symTex('M', 'neutral', 'M')}+${symTex('m', 'neutral', 'm')}}`,
          condition: '绳与滑轮理想、恰好平衡摩擦，钩码与小车加速度大小相同',
          cueWords: ['整体法', '真实加速度', '钩码重力'],
          explanation: '把小车与钩码当整体，外力只有钩码重力 mg（摩擦已被平衡），总质量 M+m，直接解出真实 a。'
        },
        {
          id: 'ns-step-2',
          parentId: 'ns-step-1',
          title: '隔离小车：绳拉力小于 mg',
          latex: `${symTex('F', 'force', 'T')} = ${symTex('M', 'neutral', 'M')}${symTex('a', 'acceleration', 'a')} = \\frac{${symTex('M', 'neutral', 'M')}${symTex('m', 'neutral', 'm')}g}{${symTex('M', 'neutral', 'M')}+${symTex('m', 'neutral', 'm')}} = \\frac{${symTex('m', 'neutral', 'm')}g}{1+${symTex('m', 'neutral', 'm')}/${symTex('M', 'neutral', 'M')}}`,
          condition: '隔离小车分析，绳拉力提供小车合力',
          cueWords: ['绳拉力', '小于重力', '隔离法'],
          explanation: '钩码加速下落需要合力，故绳拉力 T<mg；m/M 越大差得越多，这是系统误差的根源。'
        },
        {
          id: 'ns-step-3',
          parentId: 'ns-step-2',
          title: 'm≪M 近似与实验公式',
          latex: `m\\ll M:\\quad ${symTex('F', 'force', 'F')}\\approx ${symTex('m', 'neutral', 'm')}g,\\qquad ${symTex('a', 'acceleration', 'a')}\\approx\\frac{${symTex('F', 'force', 'F')}}{${symTex('M', 'neutral', 'M')}}`,
          condition: '钩码质量远小于小车质量（通常 m/M<0.1）',
          cueWords: ['远小于', '近似条件', 'a-F 直线'],
          explanation: '此时才能把钩码重力当拉力作 a-F 图；不满足时 a=F/(M+F/g) 向下弯曲。'
        },
        {
          id: 'ns-step-4',
          parentId: 'ns-step-3',
          title: '平衡摩擦决定图线截距',
          latex: `Mg\\sin\\theta=\\mu Mg\\cos\\theta\\ \\Rightarrow\\ \\tan\\theta=\\mu;\\quad \\text{未平衡: }${symTex('a', 'acceleration', 'a')}=\\frac{${symTex('F', 'force', 'F')}-\\mu ${symTex('M', 'neutral', 'M')}g}{${symTex('M', 'neutral', 'M')}+${symTex('m', 'neutral', 'm')}}`,
          condition: '垫高木板一端，不挂钩码时小车能匀速下滑即恰好平衡',
          cueWords: ['平衡摩擦', '截距', '死区'],
          explanation: '恰好平衡时图线过原点；未平衡时 F 需先克服 μMg（F 轴截距）；过度平衡时 F=0 已有加速度（a 轴截距）。'
        }
      ],
      causalRules: [
        {
          paramKey: 'mWeight',
          effects: { m: 'up', F: 'up', a: 'up', M: 'invariant', balance: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'm 增大：拉力 F=mg 增大、a 增大，但 m/M 变大使拉力偏离 mg 更多，a-F 工作点沿下弯曲线移动。'
              : 'm 减小：F 与 a 减小，m≪M 近似更好，a-F 关系更接近线性。'
        },
        {
          paramKey: 'mCart',
          effects: { M: 'up', a: 'down', F: 'invariant', m: 'invariant', balance: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'M 增大：同一拉力下 a 减小（a∝1/(M+m)），a-F 图线斜率变小；平衡摩擦无需重调。'
              : 'M 减小：a 增大，但 m/M 变大，近似条件变差，图线弯曲更明显。'
        },
        {
          paramKey: 'balance',
          effects: { balance: 'up', a: 'up', F: 'invariant', M: 'invariant', m: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'balance 由 0→1→2：未平衡时 a 有死区（F≤μMg 不动），恰好平衡 a=mg/(M+m)，过度平衡再叠加多余下滑力使 a 偏大、图线上移。'
              : 'balance 由 2→1→0：过度平衡的 a 轴正截距消失，回到过原点直线，再退回未平衡的 F 轴截距死区。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先平衡摩擦，再谈拉力',
        detail: '不挂钩码，垫高木板一端让小车拖着纸带匀速下滑（点距均匀）即恰好平衡。此后合力=绳拉力；改变小车质量无需重新平衡（tanθ=μ 与 M 无关）。'
      },
      {
        step: '02',
        title: '控制变量，两组图线',
        detail: '固定 M 改变 m：作 a-F 图，应得过原点直线（m≪M）；固定 m 改变 M：作 a-1/M 图，应得过原点直线。a-M 图是曲线，不能直接下反比结论。'
      },
      {
        step: '03',
        title: '看截距与弯曲，反推误差',
        detail: 'a-F 图有 F 轴截距→未平衡或平衡不足；有 a 轴截距→过度平衡；末端下弯→m 不满足 ≪M。图线形状就是误差诊断书。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-ns-1',
        symbolKey: 'balance',
        title: '忘记平衡摩擦或过度平衡',
        detail: '未平衡时 a-F 图在 F 轴有截距（需先克服摩擦）；垫得过高则 F=0 时已有加速度，图线在 a 轴有正截距。判断口诀：F 轴截距=欠平衡，a 轴截距=过平衡。'
      },
      {
        id: 'pf-ns-2',
        symbolKey: 'F',
        title: '把 mg 当拉力而不查 m≪M',
        detail: '真实拉力 T=Mmg/(M+m)<mg；只有 m≪M 才能近似 F=mg。a-F 图末端向下弯曲正是近似失效的标志，不是牛顿定律失效。'
      },
      {
        id: 'pf-ns-3',
        symbolKey: 'M',
        title: '用 a-M 图断言反比',
        detail: 'a∝1/M 的图像是双曲线，肉眼无法确认；必须改画 a-1/M 图，看过原点直线才能下「加速度与质量成反比」的结论。'
      }
    ],
    variants: [
      {
        id: 'var-ns-real-a',
        title: '变式 1：整体法求真实加速度',
        sourceTag: '高考实验高频',
        prompt:
          '小车质量 M=0.50 kg，钩码质量 m=0.050 kg，已恰好平衡摩擦，g 取 10 m/s²。求小车的真实加速度与绳的拉力，并说明能否把钩码重力当小车合力。',
        options: [
          'a≈0.91 m/s²，T≈0.45 N；m/M=0.1，近似勉强可用',
          'a=1.00 m/s²，T=0.50 N；可以严格把 mg 当合力',
          'a=0.50 m/s²，T=0.25 N；不能近似',
          'a=2.00 m/s²，T=1.00 N；可以严格把 mg 当合力'
        ],
        correctIndex: 0,
        solution:
          '整体法 a=mg/(M+m)=0.5/0.55≈0.909≈0.91 m/s²；隔离小车 T=Ma≈0.455≈0.45 N<mg=0.50 N。m/M=0.1，近似 F≈mg 带来约 9% 系统误差，勉强可用但图线已可见弯曲。',
        canvasPreset: { mCart: 0.5, mWeight: 0.05, balance: 1 },
        presetLabel: 'M=0.50 kg, m=0.050 kg, balance=1 恰好平衡'
      },
      {
        id: 'var-ns-overbalance',
        title: '变式 2：a-F 图有 a 轴截距的诊断',
        sourceTag: '实验误差诊断',
        prompt:
          '某组实验的 a-F 图线不经过原点，而在 a 轴上有约 1 m/s² 的正截距（F=0 时小车已加速）。最可能的原因是？',
        options: [
          '平衡摩擦时木板垫得过高（过度平衡）',
          '没有平衡摩擦',
          '钩码质量太大',
          '小车质量测量偏大'
        ],
        correctIndex: 0,
        solution:
          'F=0（不挂钩码）时小车已有加速度，说明重力沿斜面分力大于摩擦力，即木板倾角过大、过度平衡。未平衡表现为 F 轴截距（死区）；钩码过大表现为图线末端下弯而非截距。画布中把 balance 切到 2 可复现该图线。',
        canvasPreset: { mCart: 0.5, mWeight: 0.1, balance: 2 },
        presetLabel: 'M=0.5 kg, m=0.1 kg, balance=2 过度平衡'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第四章 运动和力的关系（实验：探究加速度与力、质量的关系）',
        requirement: 'core',
        note: '人教版把该实验作为牛顿第二定律的探究基础，平衡摩擦与 m≪M 条件是高考实验题核心设问。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第4章 力与运动（实验：探究加速度与力、质量的关系）',
        requirement: 'core',
        note: '鲁科版以控制变量法为主线，强调 a-1/M 图像处理与误差来源分析。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第四章 牛顿运动定律（实验：探究加速度与力、质量的关系）',
        requirement: 'core',
        note: '粤教版注重图线截距与弯曲的诊断意义，常以图线识别题考查。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第四章 牛顿运动定律（学生实验：探究加速度与力、质量的关系）',
        requirement: 'core',
        note: '沪科版以 DIS 数字化改进为拓展，突出力传感器摆脱 m≪M 近似的优势。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第四章 牛顿运动定律（实验：探究加速度与力、质量的关系）',
        requirement: 'core',
        note: '教科版以探究活动展开，控制变量与图像拟合是高频考点。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第一册第四章学生实验；五套高中教材均以控制变量法探究 a 与 F、m 关系，平衡摩擦与 m≪M 为共同核心'
  }
};

/* ================================================================== *
 * 实验 3：验证力的平行四边形定则
 * Canvas 参数：F1 / F2 / theta（符号键：F1 / F2 / theta）
 * onHoverSymbol：F1 | F2 | theta | F | Fp
 * ================================================================== */

const EXP_FORCE_PARALLELOGRAM_ATOM: KnowledgeAtom = {
  id: 'exp-force-parallelogram',
  code: 'LAG-EXP-S03',
  title: '验证力的平行四边形定则',
  enTitle: 'Verifying the Parallelogram Rule of Forces',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1687,
  yearLabel: '1687',
  figureIds: ['newton', 'lagrange'],
  labId: 'exp-force-parallelogram',
  labKind: '2d',
  params: [
    {
      key: 'F1',
      label: '弹簧秤拉力 F₁',
      symbolKey: 'F1',
      role: 'force',
      min: 2,
      max: 10,
      step: 0.5,
      defaultValue: 6,
      unit: 'N',
      digits: 1
    },
    {
      key: 'F2',
      label: '弹簧秤拉力 F₂',
      symbolKey: 'F2',
      role: 'force',
      min: 2,
      max: 10,
      step: 0.5,
      defaultValue: 8,
      unit: 'N',
      digits: 1
    },
    {
      key: 'theta',
      label: '两力夹角 θ',
      symbolKey: 'theta',
      role: 'neutral',
      min: 30,
      max: 150,
      step: 5,
      defaultValue: 90,
      unit: '°',
      digits: 0
    }
  ],
  prerequisites: ['inclined-plane', 'pulley-lever'],
  leadsTo: ['exp-hooke-spring', 'connected-springs'],
  planetA: {
    l0WonderCaption:
      '两根弹簧秤一起把橡皮筋的结点拉到 O 点，换成一根弹簧秤也能拉到同一个 O 点——一个力干了两个力的活。把两个力当邻边画平行四边形，对角线竟然和那「一个力」几乎重合。',
    l0PlayPrompt:
      '拖动 F₁、F₂ 与夹角 θ，看平行四边形对角线 F 与单秤实测力 F′ 是否始终近似重合，夹角变大时合力怎样变小。',
    l1StoryTitle: '从牛顿的推论到拉格朗日的静力学：力为什么要按几何相加',
    l1Narrative:
      '1687 年牛顿在《原理》的推论 I 中写道：物体同时受两个力作用时，将沿平行四边形的对角线运动。力是矢量，相加不遵守算术而遵守几何——这不是约定，而是「作用效果等效」的实验事实。课堂实验把这件事做得干净利落：先用两根弹簧秤互成角度拉橡皮筋，把结点拉到位置 O，记下两力的大小与方向；再改用一根弹簧秤把结点拉到「同一个 O」，记下这个力 F′。橡皮筋伸长与方向完全相同，说明 F′ 与 F₁、F₂ 共同作用等效。按同一标度作出 F₁、F₂ 的平行四边形，其对角线 F 就是理论合力；比较 F 与 F′，在误差范围内二者重合，定则得证。拉格朗日后来在《分析力学》中把这类静力学平衡问题彻底代数化，而虚功原理告诉我们：等效的根源在于力在相同位移上做相同的功。',
    l2University:
      '设两分力 F₁、F₂ 夹角 θ，余弦定理给出合力大小 F=√(F₁²+F₂²+2F₁F₂cosθ)，方向由 tanα=F₂sinθ/(F₁+F₂cosθ) 确定（α 为合力与 F₁ 的夹角）。θ=0 时 F=F₁+F₂ 最大，θ=180° 时 F=|F₁−F₂| 最小，θ=90° 时 F=√(F₁²+F₂²)。实验采用等效替代法：结点 O 的位置唯一确定橡皮筋的形变状态，两次拉到同一 O 即保证作用效果相同，单秤拉力 F′ 就是实测合力。误差来源：弹簧秤未与木板平行（分力投影失真）、读数视线不垂直、结点位置复现偏差、作图标度不统一、两分力夹角过小或过大（接近 0°/180° 时对角线方向对误差敏感）。规范操作要求夹角 60°–120° 为宜、拉力适当大（减小相对读数误差）、细绳套稍长以便准确记录方向。注意区分：F 是由平行四边形作出的理论值，F′ 是单秤实测值，二者方向与大小的微小差异正是实验误差的体现；作图时 F 用实线对角线、F′ 用带箭头实测线段，不可混用。',
    l2Equations: [
      {
        label: '合力大小（余弦定理）',
        latex: 'F=\\sqrt{F_1^{2}+F_2^{2}+2F_1F_2\\cos\\theta}',
        note: 'θ 为两分力夹角；θ=90° 时退化为勾股定理，θ=120° 且 F₁=F₂ 时 F=F₁。'
      },
      {
        label: '合力方向',
        latex: '\\tan\\alpha=\\frac{F_2\\sin\\theta}{F_1+F_2\\cos\\theta}',
        note: 'α 为合力与 F₁ 的夹角；两分力相等时合力沿角平分线。'
      },
      {
        label: '等效替代判据',
        latex: '\\text{结点同一位置 }O\\ \\Rightarrow\\ \\vec F\\prime \\text{ 与 } (\\vec F_1+\\vec F_2) \\text{ 等效}',
        note: '橡皮筋形变状态相同即作用效果相同，这是实验设计的逻辑核心。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-fp-newton',
        title: '《原理》推论 I：力的平行四边形',
        body: '牛顿把力的合成作为运动定律的直接推论：两个力同时作用时，物体在相同时间内走完平行四边形的对角线。这一定则后来被实验反复检验，成为矢量运算的物理原型。',
        figureId: 'newton'
      },
      {
        id: 'sn-fp-lagrange',
        title: '拉格朗日：等效的深层原因是虚功',
        body: '《分析力学》用虚功原理统一静力学：平衡等价于所有虚位移上合力做功为零。两个力与它们的合力在相同位移上做功相同，因此「等效替代」不仅是几何事实，更是能量记账的一致。',
        figureId: 'lagrange'
      }
    ],
    limitingCase: {
      title: 'θ → 0 极限：共线同向，矢量加法退化为算术加法',
      parameterLabel: '两力夹角 θ → 0°',
      fromEquation: 'F=\\sqrt{F_1^{2}+F_2^{2}+2F_1F_2\\cos\\theta}',
      toEquation: 'F\\to F_1+F_2,\\qquad \\alpha\\to 0',
      explanation:
        '夹角趋于零时 cosθ→1，根号内成为完全平方 (F₁+F₂)²，合力趋于两力之和、方向与分力一致；反之 θ→180° 时 F→|F₁−F₂|。矢量加法在共线极限下退化为带符号的算术加法。'
    },
    l3Frontier:
      '平行四边形定则是所有矢量叠加的起点：电场强度、磁感应强度、速度、动量都按同一几何规则合成。2024—2026 年，机器人多执行器力分配、无人机多旋翼推力矢量合成、结构工程载荷组合，本质都是高维版的「平行四边形」；而等效替代思想在实验物理中演化为零位法与补偿法（电桥、电位差计）——用一个可调标准量把待测量的效果「抵消到零」，精度远超直接比较。理解「等效即同效果、合成即几何加」，是读懂从静力学到现代传感补偿技术的钥匙。',
    l3References: [
      {
        citation: 'Isaac Newton, Philosophiæ Naturalis Principia Mathematica, Corollarium I',
        year: '1687',
        insight: '以推论形式给出力的平行四边形合成法则，奠定矢量叠加的物理基础。'
      },
      {
        citation: 'Joseph-Louis Lagrange, Mécanique Analytique',
        year: '1788',
        insight: '用虚功原理统一静力学平衡问题，揭示等效替代背后的功与能一致性。'
      },
      {
        citation: '人民教育出版社课程教材研究所, 普通高中教科书·物理必修第一册（实验：验证力的平行四边形定则）',
        year: '2019',
        insight: '规范等效替代操作、作图标度与误差分析，是高考力学实验的经典范式。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    isExperiment: true,
    moduleName: '必修第一册 · 验证力的平行四边形定则',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '两秤拉到结点 O，单秤也拉到同一 O → 等效。理论合力 F=√(F₁²+F₂²+2F₁F₂cosθ)（平行四边形对角线），与实测 F′ 在误差内重合即验证定则。',
    livingFormula: {
      id: 'lf-exp-force-parallelogram',
      name: '平行四边形定则活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('F', 'force', 'F')} &= \\sqrt{${symTex('F1', 'force', 'F_1')}^{2}+${symTex('F2', 'force', 'F_2')}^{2}+2${symTex('F1', 'force', 'F_1')}${symTex('F2', 'force', 'F_2')}\\cos${symTex('theta', 'neutral', '\\theta')}}\\\\[3pt]`,
        `\\tan\\alpha &= \\frac{${symTex('F2', 'force', 'F_2')}\\sin${symTex('theta', 'neutral', '\\theta')}}{${symTex('F1', 'force', 'F_1')}+${symTex('F2', 'force', 'F_2')}\\cos${symTex('theta', 'neutral', '\\theta')}}\\\\[3pt]`,
        `\\text{等效替代：结点同一 }O\\ \\Rightarrow\\ ${symTex('Fp', 'force', 'F\\prime')} \\approx ${symTex('F', 'force', 'F')}\\text{（误差范围内重合）}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '共点力 · 弹簧秤与木板平行 · 两次结点拉到同一位置 O · 同一标度作图 · 夹角 60°–120° 为宜',
      symbols: [
        {
          key: 'F1',
          latex: 'F_1',
          name: '分力 1（弹簧秤读数）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿细绳套方向，由结点 O 指向外',
          examPitfall: '记录方向要沿细绳套两点连线，不能只记弹簧秤朝向；读数视线垂直刻度。',
          canvasTargetHint: '右上弹簧秤箭头 F₁ 与读数'
        },
        {
          key: 'F2',
          latex: 'F_2',
          name: '分力 2（弹簧秤读数）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿细绳套方向，由结点 O 指向外',
          examPitfall: '两分力夹角过小或过大都会放大作图误差，60°–120° 为宜。',
          canvasTargetHint: '右下弹簧秤箭头 F₂ 与读数'
        },
        {
          key: 'theta',
          latex: '\\theta',
          name: '两分力夹角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0°<θ<180°；θ 增大合力减小',
          examPitfall: 'θ 是两力方向之间的夹角，不是力与橡皮筋的夹角；作图时量角器中心对结点 O。',
          canvasTargetHint: '结点 O 处夹角弧线与 θ 读数'
        },
        {
          key: 'F',
          latex: 'F',
          name: '理论合力（对角线）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '由平行四边形对角线作出，方向由 O 指向对角',
          examPitfall: 'F 是作图得到的理论值，不是实测值；答题时「F」与「F′」不可互换。',
          canvasTargetHint: '平行四边形对角线实线箭头 F'
        },
        {
          key: 'Fp',
          latex: 'F\\prime',
          name: '实测等效力（单秤拉力）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '单根弹簧秤把结点拉到同一 O 时的拉力，沿橡皮筋方向',
          examPitfall: 'F′ 一定沿橡皮筋 AO 方向；若作出的 F 与 AO 偏差大而 F′ 沿 AO，说明作图或读数有误差。',
          canvasTargetHint: '虚线实测箭头 F′ 与 Δ 读数'
        }
      ],
      derivationChain: [
        {
          id: 'fp-step-1',
          title: '等效替代：同一结点 O',
          latex: `\\text{橡皮筋形变相同}\\ \\Rightarrow\\ ${symTex('Fp', 'force', 'F\\prime')} \\text{ 与 } ${symTex('F1', 'force', 'F_1')}+${symTex('F2', 'force', 'F_2')} \\text{ 作用效果等效}`,
          condition: '两次都把结点拉到同一位置 O，橡皮筋伸长与方向完全相同',
          cueWords: ['等效替代', '同一结点', '作用效果'],
          explanation: '力的作用效果由形变体现；结点位置复现即效果复现，单秤拉力就是两力的实测合力。'
        },
        {
          id: 'fp-step-2',
          parentId: 'fp-step-1',
          title: '余弦定理求理论合力',
          latex: `${symTex('F', 'force', 'F')} = \\sqrt{${symTex('F1', 'force', 'F_1')}^{2}+${symTex('F2', 'force', 'F_2')}^{2}+2${symTex('F1', 'force', 'F_1')}${symTex('F2', 'force', 'F_2')}\\cos${symTex('theta', 'neutral', '\\theta')}}`,
          condition: '按同一标度作平行四边形，对角线即合力',
          cueWords: ['平行四边形', '对角线', '合力大小'],
          explanation: '平行四边形对角线把三角形补全，余弦定理中对角线所对角为 180°−θ，故交叉项取 +2F₁F₂cosθ。'
        },
        {
          id: 'fp-step-3',
          parentId: 'fp-step-2',
          title: '比较 F 与 F′ 得出结论',
          latex: `|${symTex('F', 'force', 'F')}-${symTex('Fp', 'force', 'F\\prime')}| \\le \\Delta_{\\text{误差}}\\ \\Rightarrow\\ \\text{平行四边形定则成立}`,
          condition: '大小与方向在实验误差允许范围内一致',
          cueWords: ['比较', '误差范围', '验证'],
          explanation: '理论对角线 F 与实测 F′ 近似重合即验证；差异来自读数、方向记录与作图误差，而非定则失效。'
        }
      ],
      causalRules: [
        {
          paramKey: 'theta',
          effects: { theta: 'up', F: 'down', F1: 'invariant', F2: 'invariant', Fp: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? 'θ 增大：cosθ 减小，合力 F 减小（θ=180° 时最小为 |F₁−F₂|）；F′ 随之减小，对角线变短。'
              : 'θ 减小：合力增大，θ→0 时 F→F₁+F₂；两力越接近平行，合力越大。'
        },
        {
          paramKey: 'F1',
          effects: { F1: 'up', F: 'up', F2: 'invariant', theta: 'invariant', Fp: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'F₁ 增大：合力 F 增大，合力方向向 F₁ 一侧偏转（α 减小）；平行四边形被拉长。'
              : 'F₁ 减小：合力减小并向 F₂ 一侧偏转；F₁=F₂ 时合力沿角平分线。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '记全「大小+方向+结点」',
        detail: '两秤互成角度拉橡皮筋到 O：记 O 点位置、两读数、两细绳套方向（沿绳套点两个远点）。拉力适当大、夹角 60°–120°、秤与木板平行。'
      },
      {
        step: '02',
        title: '单秤复现同一 O',
        detail: '改一根弹簧秤把结点仍拉到 O，记读数 F′ 与方向。这一步是等效替代的核心：O 点不复现，一切作废。'
      },
      {
        step: '03',
        title: '同一标度作图比较',
        detail: '选统一标度作 F₁、F₂ 邻边平行四边形，对角线为理论 F；再作实测 F′。比较大小与方向：误差内重合即验证。F 实线、F′ 带实测标记，不可混淆。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-fp-1',
        symbolKey: 'Fp',
        title: '混淆理论值 F 与实测值 F′',
        detail: 'F 是平行四边形对角线（理论），F′ 是单秤实测（一定沿橡皮筋方向）。考题问「哪个是实验值」答 F′；F 与 AO 共线而 F′ 不共线才是异常。'
      },
      {
        id: 'pf-fp-2',
        symbolKey: 'theta',
        title: '夹角极端化放大误差',
        detail: 'θ 接近 0° 或 180° 时对角线方向对分力误差极敏感，且合力过小读数相对误差大；规范取 60°–120°，拉力适当大。'
      },
      {
        id: 'pf-fp-3',
        symbolKey: 'F1',
        title: '弹簧秤倾斜、读数视线不正',
        detail: '秤壳与木板不平行时读数是空间力在板面的投影失真；视线不垂直刻度产生视差。二者都会让 F 与 F′ 偏差超出允许范围。'
      }
    ],
    variants: [
      {
        id: 'var-fp-right-angle',
        title: '变式 1：垂直两力的合力',
        sourceTag: '高考实验高频',
        prompt:
          '两弹簧秤拉力 F₁=6.0 N、F₂=8.0 N，夹角 θ=90°。求理论合力 F 的大小；若单秤实测 F′=9.8 N，相对偏差是否可接受（允许 5%）？',
        options: ['F=10.0 N，偏差 2%，可接受', 'F=14.0 N，偏差 30%，不可接受', 'F=2.0 N，偏差 390%，不可接受', 'F=10.0 N，偏差 20%，不可接受'],
        correctIndex: 0,
        solution:
          'θ=90° 时 F=√(6²+8²)=10.0 N。|F′−F|/F=|9.8−10.0|/10.0=2%<5%，在误差允许范围内重合，定则得证。14 N 是算术相加的错误，2 N 是相减的错误。',
        canvasPreset: { F1: 6, F2: 8, theta: 90 },
        presetLabel: 'F₁=6.0 N, F₂=8.0 N, θ=90°'
      },
      {
        id: 'var-fp-120',
        title: '变式 2：120° 等大二力',
        sourceTag: '特殊角速算',
        prompt:
          'F₁=F₂=6.0 N，夹角 θ=120°。合力大小为？',
        options: ['6.0 N', '12.0 N', '10.4 N', '3.0 N'],
        correctIndex: 0,
        solution:
          'F=√(36+36+2×36×cos120°)=√(72−36)=6.0 N。等大二力夹角 120° 时合力等于分力，是常用速算结论；合力沿角平分线。',
        canvasPreset: { F1: 6, F2: 6, theta: 120 },
        presetLabel: 'F₁=F₂=6.0 N, θ=120°'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第三章 相互作用——力（实验：验证力的平行四边形定则）',
        requirement: 'core',
        note: '人教版在力的合成一节安排该实验，等效替代思想与 F/F′ 区分是高考实验题核心。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第3章 相互作用（实验：验证力的平行四边形定则）',
        requirement: 'core',
        note: '鲁科版强调作图规范与误差来源，常以 F-F′ 偏差图设问。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第三章 相互作用（实验：验证力的平行四边形定则）',
        requirement: 'core',
        note: '粤教版注重等效替代的实验逻辑，夹角选择与读数规范为常见考点。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第三章 力与相互作用（学生实验：验证力的平行四边形定则）',
        requirement: 'core',
        note: '沪科版以矢量运算为主线，实验与力的分解互为逆运算对照考查。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第三章 相互作用（实验：验证力的平行四边形定则）',
        requirement: 'core',
        note: '教科版以探究活动展开，作图比较与误差分析是高频设问。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第一册第三章学生实验；五套高中教材均以等效替代法验证平行四边形定则，F 与 F′ 的区分为共同核心'
  }
};

/* ================================================================== *
 * 实验 4：探究胡克定律 · 弹簧弹力与伸长量
 * Canvas 参数：k / hooks / limitMode（符号键：k / n / limitMode）
 * onHoverSymbol：k | n | F | x | limitMode
 * ================================================================== */

const EXP_HOOKE_SPRING_ATOM: KnowledgeAtom = {
  id: 'exp-hooke-spring',
  code: 'LAG-EXP-S04',
  title: '探究胡克定律：弹力与伸长量',
  enTitle: "Hooke's Law: Spring Force vs Extension",
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1678,
  yearLabel: '1678',
  figureIds: ['huygens', 'newton'],
  labId: 'exp-hooke-spring',
  labKind: '2d',
  params: [
    {
      key: 'k',
      label: '劲度系数 k',
      symbolKey: 'k',
      role: 'force',
      min: 20,
      max: 100,
      step: 5,
      defaultValue: 50,
      unit: 'N/m',
      digits: 0
    },
    {
      key: 'hooks',
      label: '钩码个数 n（每个 50 g）',
      symbolKey: 'n',
      role: 'neutral',
      min: 1,
      max: 6,
      step: 1,
      defaultValue: 3,
      unit: '个',
      digits: 0
    },
    {
      key: 'limitMode',
      label: '弹性限度 limitMode（0 弹性内 / 1 超限度）',
      symbolKey: 'limitMode',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['exp-force-parallelogram', 'pulley-lever'],
  leadsTo: ['harmonic-pendulum', 'connected-springs'],
  planetA: {
    l0WonderCaption:
      '弹簧下每多挂一个钩码，就往下多伸一截——而且每截几乎一样长。力与伸长像一对守规矩的舞伴：你进一寸，我进一寸，直到弹簧被拉「过了头」，舞步才乱掉。',
    l0PlayPrompt:
      '逐个增加钩码看 F-x 图上的点排成直线，切换「超限度」模式，观察图线怎样弯曲、卸载后为什么回不到原长。',
    l1StoryTitle: '胡克的「Ut tensio, sic vis」：弹簧里藏着的线性世界',
    l1Narrative:
      '1678 年罗伯特·胡克发表拉丁文口诀「Ut tensio, sic vis」——伸长多少，力就多少。这一定律让他造出弹簧秤与怀表摆轮，也让惠更斯在同一时代把弹簧的恢复力写进振动理论。课堂实验极其朴素：铁架台挂弹簧，旁边立刻度尺，先读原长 L₀；逐个挂上 50 g 钩码，每加一个读一次长度 L，伸长量 x=L−L₀，弹力 F 等于钩码总重力。把 (x, F) 描点，得到一条过原点的直线——斜率就是劲度系数 k，单位 N/m。k 由弹簧的材料、丝径、圈径与圈数决定，与挂多少钩码无关。但线性有边界：超过弹性限度，伸长不再与力成正比，卸载后弹簧回不到原长，留下残余变形。胡克定律的「线性+限度」结构，是理解弹性材料、简谐振动乃至材料力学的第一块基石。',
    l2University:
      '胡克定律 F=kx 中 x 是伸长量（形变量）而非弹簧总长：x=L−L₀。实验用钩码重力提供已知拉力 F=n·m₀g（m₀=50 g，g 取 10 m/s² 时每个 0.5 N），平衡时弹力等于 F。F-x 图线弹性段为过原点直线，斜率 k=ΔF/Δx；用逐差或最小二乘拟合可减小读数误差。注意 k 与弹簧几何的关系：对螺旋弹簧 k=Gd⁴/(8D³N)（G 剪切模量、d 丝径、D 圈径、N 有效圈数），剪半弹簧 k 加倍——串并联弹簧的等效劲度系数满足串联 1/k=Σ1/kᵢ、并联 k=Σkᵢ。超过弹性限度后材料进入塑性区：同样 ΔF 产生更大 Δx，F-x 图线向 x 轴弯曲，卸载沿平行于弹性段的直线返回，留下残余伸长 x_res。弹性势能 Eₚ=½kx² 是 F-x 图线下的面积，这把静力学实验与能量观点接通：简谐振动的回复力 F=−kx 正是胡克定律的动力学版本。',
    l2Equations: [
      {
        label: '胡克定律',
        latex: 'F=kx,\\qquad x=L-L_0',
        note: 'x 是伸长量不是总长；k 由弹簧本身决定，单位 N/m。'
      },
      {
        label: '钩码提供已知拉力',
        latex: 'F=n\\,m_0g\\quad(m_0=50\\,\\mathrm{g},\\ g=10\\,\\mathrm{m/s^2}\\Rightarrow F=0.5n\\ \\mathrm{N})',
        note: '平衡时弹力等于钩码总重力；逐个加载得到多组 (x, F)。'
      },
      {
        label: '图线斜率与弹性势能',
        latex: 'k=\\frac{\\Delta F}{\\Delta x},\\qquad E_p=\\frac{1}{2}kx^{2}=\\text{F-x 图线下面积}',
        note: '弹性段过原点直线；超限度后图线弯曲并出现残余变形。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-hk-huygens',
        title: '惠更斯：弹簧恢复力与等时振动',
        body: '惠更斯研究摆轮游丝时发现恢复力矩与偏角成正比，导出简谐振动周期与振幅无关（等时性）。胡克定律的线性正是等时性的根源：F=−kx 给出 ω=√(k/m)。',
        figureId: 'huygens'
      },
      {
        id: 'sn-hk-newton',
        title: '从弹力到材料力学',
        body: '牛顿时代之后，胡克定律被推广为应力∝应变（杨氏模量），成为材料力学的起点。弹簧实验里的 k，对应到金属丝就是 E·S/L——与测电阻率实验的几何因子异曲同工。',
        figureId: 'newton'
      }
    ],
    limitingCase: {
      title: '超弹性限度：线性失效与残余变形',
      parameterLabel: '载荷超过弹性限度（limitMode=1）',
      fromEquation: 'F=kx\\ (\\text{弹性内}),\\qquad x=\\frac{F}{k}',
      toEquation: 'x>\\frac{F}{k}\\ (\\text{塑性伸长}),\\qquad x_{\\text{res}}>0\\ (\\text{卸载后残余})',
      explanation:
        '弹性限度内卸载沿原路返回、x_res=0；超限度后同样增量力产生更大伸长，F-x 图线偏离直线，卸载线平行于弹性段但不过原点，留下残余变形——胡克定律只在弹性限度内成立。'
    },
    l3Frontier:
      '胡克定律的线性弹性观在 2024—2026 年仍是工程基石：从手机跌落仿真、桥梁风振分析到软体机器人的柔性驱动器设计，有限元软件里的每个弹性单元都在解 F=kx 的高维版本。前沿方向包括超材料（负泊松比、可编程刚度）、介电弹性体人工肌肉与形状记忆合金——它们故意「超出胡克」，用非线性与相变换取大变形与驱动能力。而原子力显微镜悬臂梁的 pN 级力测量，本质仍是一根已标定弹簧：读懂 k，就读懂了从怀表游丝到纳米力学探针的整条力测量谱系。',
    l3References: [
      {
        citation: 'Robert Hooke, De Potentia Restitutiva (Of Spring)',
        year: '1678',
        insight: '提出 Ut tensio, sic vis：弹性力与形变成正比，奠定弹性力学与弹簧计量的基础。'
      },
      {
        citation: 'Christiaan Huygens, Horologium Oscillatorium',
        year: '1673',
        insight: '系统研究摆与恢复力下的等时振动，把线性恢复力与简谐运动周期联系起来。'
      },
      {
        citation: '人民教育出版社课程教材研究所, 普通高中教科书·物理必修第一册（实验：探究弹簧弹力与形变量的关系）',
        year: '2019',
        insight: '规范原长测量、逐次加载与 F-x 图像处理，弹性限度概念为必考边界条件。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    isExperiment: true,
    moduleName: '必修第一册 · 探究弹簧弹力与形变量的关系',
    modelTypeTag: '课本必做实验',
    plainSummary:
      'F=n×0.5 N（50 g 钩码），x=L−L₀；弹性内 F=kx，F-x 图过原点直线斜率即 k；超限度图线弯曲、卸载留残余变形。',
    livingFormula: {
      id: 'lf-exp-hooke-spring',
      name: '胡克定律活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('F', 'force', 'F')} &= ${symTex('n', 'neutral', 'n')}\\,m_0g = 0.5${symTex('n', 'neutral', 'n')}\\ \\mathrm{N}\\\\[3pt]`,
        `${symTex('F', 'force', 'F')} &= ${symTex('k', 'force', 'k')}${symTex('x', 'neutral', 'x')}\\quad(\\text{弹性限度内}),\\qquad ${symTex('x', 'neutral', 'x')} = L-L_0\\\\[3pt]`,
        `${symTex('k', 'force', 'k')} &= \\frac{\\Delta ${symTex('F', 'force', 'F')}}{\\Delta ${symTex('x', 'neutral', 'x')}}\\quad(${symTex('limitMode', 'neutral', '\\mathrm{limitMode}')}=1\\text{ 时图线弯曲、}x_{\\text{res}}>0)`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '弹性限度内 · 竖直悬挂平衡读数 · x 为伸长量 L−L₀ · 刻度尺竖直且视线水平 · g 取 10 m/s²',
      symbols: [
        {
          key: 'k',
          latex: 'k',
          name: '劲度系数',
          unit: 'N/m',
          vectorType: 'scalar',
          role: 'force',
          signConvention: 'k>0，由弹簧材料、丝径、圈径、圈数决定，与载荷无关',
          examPitfall: 'k 是 F-x 图斜率（ΔF/Δx），不是某个点的 F/x 值；剪半弹簧 k 加倍。',
          canvasTargetHint: '弹簧线圈与 k 读数、F-x 拟合直线斜率徽标'
        },
        {
          key: 'n',
          latex: 'n',
          name: '钩码个数',
          unit: '个',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'n=1..6，每个 50 g，提供 F=0.5n N',
          examPitfall: '逐个加载记录多组数据，不能只挂一组就下结论；钩码要等静止再读数。',
          canvasTargetHint: '钩码堆叠与 n 标注'
        },
        {
          key: 'F',
          latex: 'F',
          name: '弹簧弹力（=钩码总重力）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '平衡时弹力大小等于钩码总重力，方向竖直向上',
          examPitfall: 'F 是弹力不是钩码个数；单位换算 50 g→0.05 kg→0.5 N（g=10）。',
          canvasTargetHint: '钩码下方 F 箭头与读数'
        },
        {
          key: 'x',
          latex: 'x',
          name: '伸长量',
          unit: 'm（画布同时显示 cm）',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'x=L−L₀≥0，是形变量不是弹簧总长',
          examPitfall: '把弹簧总长当 x 作图会得到不过原点的直线，横截距即原长——这是高频陷阱。',
          canvasTargetHint: '刻度尺指针与 x 读数'
        },
        {
          key: 'limitMode',
          latex: '\\mathrm{limitMode}',
          name: '弹性限度状态',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=弹性内（线性、可恢复）；1=超限度（弯曲、残余变形）',
          examPitfall: '胡克定律只在弹性限度内成立；超限度后同样 ΔF 产生更大 Δx，卸载不回原长。',
          canvasTargetHint: '弹性限度徽标与 F-x 图弯曲段、残余变形标记'
        }
      ],
      derivationChain: [
        {
          id: 'hk-step-1',
          title: '钩码重力给出已知弹力',
          latex: `${symTex('F', 'force', 'F')} = ${symTex('n', 'neutral', 'n')}\\,m_0g = 0.5${symTex('n', 'neutral', 'n')}\\ \\mathrm{N}`,
          condition: '钩码静止，弹力与总重力平衡；每个钩码 50 g，g=10 m/s²',
          cueWords: ['钩码', '弹力', '平衡'],
          explanation: '二力平衡把「测力」转化为「数钩码」，F 成为精确已知的自变量。'
        },
        {
          id: 'hk-step-2',
          parentId: 'hk-step-1',
          title: '伸长量与胡克定律',
          latex: `${symTex('x', 'neutral', 'x')} = L-L_0,\\qquad ${symTex('F', 'force', 'F')} = ${symTex('k', 'force', 'k')}${symTex('x', 'neutral', 'x')}`,
          condition: '弹性限度内，弹簧竖直悬挂且静止',
          cueWords: ['伸长量', '原长', '线性'],
          explanation: 'x 是形变量；F 与 x 成正比，比例系数 k 即劲度系数，F-x 图应为过原点直线。'
        },
        {
          id: 'hk-step-3',
          parentId: 'hk-step-2',
          title: '图线斜率求 k',
          latex: `${symTex('k', 'force', 'k')} = \\frac{\\Delta ${symTex('F', 'force', 'F')}}{\\Delta ${symTex('x', 'neutral', 'x')}}`,
          condition: '取弹性段两点（或拟合直线），Δx 用 m 作单位',
          cueWords: ['斜率', '劲度系数', '图像处理'],
          explanation: '斜率即 k；用相距较远的两点或拟合可减小读数误差，注意 cm→m 换算。'
        },
        {
          id: 'hk-step-4',
          parentId: 'hk-step-3',
          title: '超限度：偏离线性和残余变形',
          latex: `${symTex('limitMode', 'neutral', '\\mathrm{limitMode}')}=1:\\quad ${symTex('x', 'neutral', 'x')} > \\frac{${symTex('F', 'force', 'F')}}{${symTex('k', 'force', 'k')}},\\qquad x_{\\text{res}}>0`,
          condition: '载荷超过弹性限度，材料进入塑性区',
          cueWords: ['弹性限度', '弯曲', '残余变形'],
          explanation: '超限度后同样增力产生更大伸长，图线向 x 轴弯曲；卸载沿平行弹性段的直线返回，留下残余伸长。'
        }
      ],
      causalRules: [
        {
          paramKey: 'hooks',
          effects: { n: 'up', F: 'up', x: 'up', k: 'invariant', limitMode: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'n 增多：F=0.5n 增大，弹性内 x=F/k 线性增大；超限度模式下 n≥4 后伸长额外增大、图线弯曲。'
              : 'n 减少：F 与 x 减小；弹性内卸载回原长，超限度卸载留残余变形。'
        },
        {
          paramKey: 'k',
          effects: { k: 'up', x: 'down', F: 'invariant', n: 'invariant', limitMode: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'k 增大（弹簧更硬）：同一载荷下伸长 x=F/k 减小，F-x 图线更陡。'
              : 'k 减小（弹簧更软）：同一载荷伸长更大，图线更平缓，更容易触及弹性限度。'
        },
        {
          paramKey: 'limitMode',
          effects: { limitMode: 'up', x: 'up', k: 'invariant', F: 'invariant', n: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '切入超限度：n≥4 的点偏离直线向 x 轴弯曲，卸载出现残余变形标记，胡克定律不再适用。'
              : '回到弹性内：所有点落回过原点直线，卸载回原长，F=kx 严格成立。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先测原长，再逐次加载',
        detail: '弹簧竖直悬挂静止时读 L₀（刻度尺竖直、视线水平）；逐个加 50 g 钩码，每次静止后读 L，算 x=L−L₀，F=0.5n N。'
      },
      {
        step: '02',
        title: '描点作 F-x 图',
        detail: '以 x 为横轴、F 为纵轴描点；弹性内应得过原点直线。用直线拟合（让点均匀分布两侧），不要折线连点。'
      },
      {
        step: '03',
        title: '斜率求 k，检查限度',
        detail: 'k=ΔF/Δx（Δx 换算成 m）。若末端点明显偏离直线，说明超弹性限度，应剔除弯曲段再拟合，并注明限度。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-hk-1',
        symbolKey: 'x',
        title: '把弹簧总长当伸长量',
        detail: 'x=L−L₀ 才是形变量；用总长 L 作横轴，图线不过原点（横截距为 L₀），斜率虽仍是 k 但「过原点」结论错误。'
      },
      {
        id: 'pf-hk-2',
        symbolKey: 'limitMode',
        title: '超限度仍套 F=kx',
        detail: '胡克定律只在弹性限度内成立；图线弯曲段不能参与线性拟合，卸载后弹簧有残余变形，原长已改变。'
      },
      {
        id: 'pf-hk-3',
        symbolKey: 'k',
        title: '单位与斜率计算错误',
        detail: 'k=ΔF/Δx 中 Δx 必须用 m：若 Δx=2 cm、ΔF=1 N，则 k=1/0.02=50 N/m，不是 0.5 N/m；取点要远一些减小相对误差。'
      }
    ],
    variants: [
      {
        id: 'var-hk-linear',
        title: '变式 1：由钩码数求伸长',
        sourceTag: '高考实验高频',
        prompt:
          '弹簧劲度系数 k=50 N/m，挂 3 个 50 g 钩码（g=10 m/s²），求弹力与伸长量；若原长 10.0 cm，此时弹簧总长为？',
        options: ['F=1.5 N，x=3.0 cm，L=13.0 cm', 'F=3.0 N，x=6.0 cm，L=16.0 cm', 'F=1.5 N，x=0.3 cm，L=10.3 cm', 'F=0.15 N，x=0.3 cm，L=10.3 cm'],
        correctIndex: 0,
        solution:
          'F=3×0.05×10=1.5 N；x=F/k=1.5/50=0.03 m=3.0 cm；L=L₀+x=13.0 cm。常见错误是把 50 g 当 0.5 kg 或把 cm 当 m。',
        canvasPreset: { k: 50, hooks: 3, limitMode: 0 },
        presetLabel: 'k=50 N/m, n=3, limitMode=0 弹性内'
      },
      {
        id: 'var-hk-limit',
        title: '变式 2：图线弯曲的诊断',
        sourceTag: '实验误差与限度',
        prompt:
          'F-x 图中前 3 个点在过原点直线上，第 4 个点起明显向 x 轴偏折。正确解释是？',
        options: [
          '载荷超过弹性限度，胡克定律不再适用',
          '弹簧劲度系数随载荷增大而增大',
          '刻度尺读数系统性偏小',
          '钩码质量标注错误'
        ],
        correctIndex: 0,
        solution:
          '弹性限度内 F∝x；超限度后同样 ΔF 产生更大 Δx，图线向 x 轴弯曲，且卸载留残余变形。k 是弹簧属性不随载荷变；读数系统误差会让所有点整体偏移而非末端弯曲。画布切 limitMode=1 可复现。',
        canvasPreset: { k: 40, hooks: 5, limitMode: 1 },
        presetLabel: 'k=40 N/m, n=5, limitMode=1 超限度'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第三章 相互作用——力（实验：探究弹簧弹力与形变量的关系）',
        requirement: 'core',
        note: '人教版在弹力一节安排该实验，F-x 图像与弹性限度是高考实验题核心。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第3章 相互作用（实验：探究弹簧弹力与形变量的关系）',
        requirement: 'core',
        note: '鲁科版强调形变量与原长的区分，图像处理与斜率物理意义为常见考点。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第三章 相互作用（实验：探究弹簧弹力与形变量的关系）',
        requirement: 'core',
        note: '粤教版注重逐次加载规范与弹性限度边界，常以图线弯曲设问。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第三章 力与相互作用（学生实验：探究弹簧弹力与形变量的关系）',
        requirement: 'core',
        note: '沪科版把胡克定律与弹性势能衔接，F-x 图面积即弹性势能为拓展考点。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第三章 相互作用（实验：探究弹簧弹力与形变量的关系）',
        requirement: 'core',
        note: '教科版以探究活动展开，数据拟合与限度判断是高频设问。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第一册第三章学生实验；五套高中教材均探究弹力与形变量关系，F-x 图像斜率与弹性限度为共同核心'
  }
};

/* ================================================================== *
 * 实验 5：测定金属丝的电阻率
 * Canvas 参数：dMm / lengthM / Rx / circuitMode（符号键：d / L / Rx / circuitMode）
 * onHoverSymbol：d | L | Rx | rho | circuitMode | Rm
 * ================================================================== */

const EXP_METAL_RESISTIVITY_ATOM: KnowledgeAtom = {
  id: 'exp-metal-resistivity',
  code: 'LAG-EXP-S05',
  title: '测定金属丝的电阻率',
  enTitle: 'Measuring Metal Resistivity: Micrometer + Volt-Ammeter Method',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1826,
  yearLabel: '1826',
  figureIds: ['faraday', 'maxwell'],
  labId: 'exp-metal-resistivity',
  labKind: '2d',
  params: [
    {
      key: 'dMm',
      label: '金属丝直径 d',
      symbolKey: 'd',
      role: 'neutral',
      min: 0.2,
      max: 1.2,
      step: 0.05,
      defaultValue: 0.4,
      unit: 'mm',
      digits: 2
    },
    {
      key: 'lengthM',
      label: '接入长度 L',
      symbolKey: 'L',
      role: 'neutral',
      min: 0.4,
      max: 1.2,
      step: 0.05,
      defaultValue: 0.8,
      unit: 'm',
      digits: 2
    },
    {
      key: 'Rx',
      label: '金属丝真实电阻 Rₓ',
      symbolKey: 'Rx',
      role: 'neutral',
      min: 5,
      max: 60,
      step: 1,
      defaultValue: 20,
      unit: 'Ω',
      digits: 0
    },
    {
      key: 'circuitMode',
      label: '接法 circuitMode（0 外接 / 1 内接）',
      symbolKey: 'circuitMode',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['ohms-power', 'dynamic-circuit'],
  leadsTo: ['exp-battery-emf-internal', 'transformer-ac'],
  planetA: {
    l0WonderCaption:
      '一根细细的金属丝，电阻却能用伏安法量出来；再用螺旋测微器把它的直径量到千分之一毫米——长度、直径、电阻三个数一凑，材料自己的「电阻指纹」ρ 就显形了。',
    l0PlayPrompt:
      '拖动直径、长度与电阻滑块，切换电流表外接/内接，看底部误差面板里 ρ测 相对 ρ真 偏大还是偏小、偏多少。',
    l1StoryTitle: '欧姆的定律与材料的指纹：电阻率为什么是材料属性',
    l1Narrative:
      '1826 年欧姆发表《直流电路的数学研究》，给出 I=U/R，让电学第一次有了可计算的骨架。但同一种材料做的导线，粗细长短不同电阻就不同——电阻是导体的属性，不是材料的属性。把 R=ρL/S 拆开，ρ 才是材料自己的「电阻指纹」：铜约 1.7×10⁻⁸ Ω·m，康铜约 5×10⁻⁷ Ω·m。课堂实验把三个测量拼起来：螺旋测微器测直径 d（估读到 0.001 mm，多点取平均），米尺测接入电路的有效长度 L，伏安法测电阻 R=U/I，于是 ρ=RS/L=Rπd²/(4L)。伏安法有系统误差：电流表外接时电压表分流，R测偏小；内接时电流表分压，R测偏大。小电阻（几欧到几十欧）远小于电压表内阻，应外接——这正是本实验选外接的理由。从欧姆的定律到今天的四探针法测薄膜电阻率，「几何因子+电测量」的思想一直没变。',
    l2University:
      '电阻定律 R=ρL/S，S=πd²/4，故 ρ=πd²R/(4L)。误差传递：ρ 的相对误差 ≈ R 的相对误差 + 2×d 的相对误差 + L 的相对误差，直径以平方进入，是最敏感量——螺旋测微器精度 0.01 mm、估读到 0.001 mm，且需要在不同位置、不同方向测 3–6 次取平均。伏安法系统误差：外接（电压表直接并联 Rx）时 R测=U/I=Rx·Rv/(Rx+Rv)<Rx，相对误差 ≈−Rx/Rv；内接（电流表串入电压表支路）时 R测=Rx+RA>Rx，相对误差 ≈+RA/Rx。判据：Rx≪√(RA·Rv) 用外接，反之用内接；本实验 Rx 约几欧至几十欧、Rv 数千欧，外接误差远小于内接。注意 L 是两夹子间接入电路的有效长度而非导线总长；通电时间要短、电流要小，避免发热改变 ρ（金属电阻率随温度升高而增大）。现代精密测量用四探针/开尔文接法消除引线电阻，本质是把「电压测量点」移到「电流注入点」内侧，与内接外接的误差分析同源。',
    l2Equations: [
      {
        label: '电阻定律与电阻率',
        latex: 'R=\\rho\\frac{L}{S},\\qquad S=\\frac{\\pi d^{2}}{4}\\ \\Rightarrow\\ \\rho=\\frac{\\pi d^{2}R}{4L}',
        note: 'ρ 是材料属性；d 以平方进入，直径测量是误差最敏感环节。'
      },
      {
        label: '外接法系统误差',
        latex: 'R_{\\text{测}}=\\frac{R_xR_V}{R_x+R_V}<R_x,\\qquad \\frac{\\Delta R}{R_x}\\approx-\\frac{R_x}{R_V}',
        note: '电压表分流使电流读数偏大；Rx≪Rv 时误差可忽略，小电阻首选外接。'
      },
      {
        label: '内接法系统误差',
        latex: 'R_{\\text{测}}=R_x+R_A>R_x,\\qquad \\frac{\\Delta R}{R_x}\\approx\\frac{R_A}{R_x}',
        note: '电流表分压使电压读数偏大；大电阻（Rx≫RA）才用内接。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-mr-faraday',
        title: '法拉第：从电解定律到材料导电观',
        body: '法拉第的电解定律把「通过的电量」与「物质的量」定量挂钩，暗示导电是材料内部载流子的迁移。电阻率 ρ 正是这种微观迁移能力的宏观记账：载流子浓度与迁移率决定 ρ 的大小。',
        figureId: 'faraday'
      },
      {
        id: 'sn-mr-maxwell',
        title: '麦克斯韦：欧姆定律的场论版本',
        body: '欧姆定律的微观形式 J=σE（σ=1/ρ）被麦克斯韦纳入电磁场方程组，成为导电媒质中电流与电场的本构关系。测 ρ 就是在测材料的本构参数。',
        figureId: 'maxwell'
      }
    ],
    limitingCase: {
      title: 'Rv → ∞ 极限：外接法系统误差消失',
      parameterLabel: '电压表内阻 Rv → ∞（理想电压表）',
      fromEquation: 'R_{\\text{测}}=\\frac{R_xR_V}{R_x+R_V},\\qquad \\frac{\\Delta R}{R_x}\\approx-\\frac{R_x}{R_V}',
      toEquation: 'R_{\\text{测}}\\to R_x,\\qquad \\rho_{\\text{测}}\\to\\rho_{\\text{真}}',
      explanation:
        '理想电压表不分流，外接法电流读数即真实电流，系统误差趋于零；实际 Rv 有限，外接永远偏小，只是 Rx≪Rv 时偏得足够少。内接法则在 RA→0 极限下误差消失。'
    },
    l3Frontier:
      '电阻率测量今天是半导体与新材料的质检核心：四探针法测晶圆薄层电阻、范德堡法测任意形状样品、涡流法非接触测金属电导率。2024—2026 年，二维材料（石墨烯、过渡金属硫化物）与拓扑材料的输运测量把 ρ 的测量推进到介观尺度，量子霍尔效应甚至给出电阻的自然基准 h/e²。而高中实验里「外接偏小、内接偏大」的误差方向判断，与精密测量中引线补偿、屏蔽 guarding 的思想一脉相承：先搞清测量回路里谁在分流、谁在分压，才能把系统误差压到噪声以下。',
    l3References: [
      {
        citation: 'Georg Simon Ohm, Die galvanische Kette, mathematisch bearbeitet',
        year: '1826',
        insight: '建立电流、电压、电阻的定量关系，使伏安法测电阻成为可能。'
      },
      {
        citation: 'Michael Faraday, Experimental Researches in Electricity (Series VII)',
        year: '1834',
        insight: '电解定律揭示电量与物质迁移的定量联系，为材料导电的微观图像奠基。'
      },
      {
        citation: '人民教育出版社课程教材研究所, 普通高中教科书·物理必修第三册（实验：测定金属丝的电阻率）',
        year: '2019',
        insight: '规范螺旋测微器读数、有效长度测量与外接法选择，是高考电学实验的经典组合。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    isExperiment: true,
    moduleName: '必修第三册 · 测定金属丝的电阻率',
    modelTypeTag: '课本必做实验',
    plainSummary:
      'ρ=πd²Rx/(4L)：螺旋测微器测 d（估读 0.001 mm）、米尺测有效长度 L、伏安法测 Rx；小电阻用电流表外接（R测偏小），内接则 R测=Rx+RA 偏大。',
    livingFormula: {
      id: 'lf-exp-metal-resistivity',
      name: '电阻率测量活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('rho', 'neutral', '\\rho')} &= \\frac{${symTex('Rx', 'neutral', 'R_x')}\\,\\pi ${symTex('d', 'neutral', 'd')}^{2}}{4${symTex('L', 'neutral', 'L')}}\\\\[3pt]`,
        `${symTex('circuitMode', 'neutral', '\\mathrm{circuitMode}')}=0:\\quad ${symTex('Rm', 'neutral', 'R_{\\text{测}}')} = \\frac{${symTex('Rx', 'neutral', 'R_x')}R_V}{${symTex('Rx', 'neutral', 'R_x')}+R_V} < ${symTex('Rx', 'neutral', 'R_x')}\\\\[3pt]`,
        `${symTex('circuitMode', 'neutral', '\\mathrm{circuitMode}')}=1:\\quad ${symTex('Rm', 'neutral', 'R_{\\text{测}}')} = ${symTex('Rx', 'neutral', 'R_x')}+R_A > ${symTex('Rx', 'neutral', 'R_x')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '温度恒定（通电时间短）· L 为接入电路的有效长度 · d 多点测量取平均 · 画布常量 Rv=3000 Ω、RA=1 Ω',
      symbols: [
        {
          key: 'd',
          latex: 'd',
          name: '金属丝直径',
          unit: 'mm（计算时换算 m）',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'd>0；螺旋测微器读数=固定刻度+可动刻度×0.01 mm，估读一位',
          examPitfall: '半毫米刻线是否露出要看清；d 以平方进入 ρ，直径误差被放大两倍。',
          canvasTargetHint: '顶部螺旋测微器与 d 读数'
        },
        {
          key: 'L',
          latex: 'L',
          name: '接入电路的有效长度',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '两夹子之间的长度，不是导线总长',
          examPitfall: 'L 用米尺测、估读到 mm 下一位；把总长当 L 会使 ρ 偏小。',
          canvasTargetHint: '米尺板上电阻丝长度标注 L'
        },
        {
          key: 'Rx',
          latex: 'R_x',
          name: '金属丝真实电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'Rx>0；伏安法 R=U/I 测得的是含系统误差的 R测',
          examPitfall: 'Rx 约几欧至几十欧 ≪Rv，应外接；误用内接会引入 +RA 的正误差。',
          canvasTargetHint: '电路中的电阻丝与 Rx 标注'
        },
        {
          key: 'rho',
          latex: '\\rho',
          name: '电阻率',
          unit: 'Ω·m',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'ρ>0，材料属性，随温度升高而增大（金属）',
          examPitfall: 'ρ 与导体几何无关；计算时 d 必须换算成 m，结果常为 ×10⁻⁶~10⁻⁸ 量级。',
          canvasTargetHint: '底部 ρ真/ρ测 对比条与公式读数'
        },
        {
          key: 'circuitMode',
          latex: '\\mathrm{circuitMode}',
          name: '电流表接法',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=外接（电压表直接并联 Rx）；1=内接（电流表串入电压表支路）',
          examPitfall: '「外接」指电流表在电压表并联回路之外；外接偏小（分流）、内接偏大（分压），方向不可记反。',
          canvasTargetHint: '接法徽标与电路拓扑切换'
        },
        {
          key: 'Rm',
          latex: 'R_{\\text{测}}',
          name: '伏安法测量电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'R测=U/I；外接 R测=RxRv/(Rx+Rv)，内接 R测=Rx+RA',
          examPitfall: 'ρ测 与 R测 同向偏差：外接 ρ测偏小、内接 ρ测偏大，误差比例与 R 相同。',
          canvasTargetHint: '底部 R测 读数与对比条'
        }
      ],
      derivationChain: [
        {
          id: 'mr-step-1',
          title: '电阻定律解出 ρ',
          latex: `${symTex('Rx', 'neutral', 'R_x')} = ${symTex('rho', 'neutral', '\\rho')}\\frac{${symTex('L', 'neutral', 'L')}}{S}\\ \\Rightarrow\\ ${symTex('rho', 'neutral', '\\rho')} = \\frac{${symTex('Rx', 'neutral', 'R_x')}S}{${symTex('L', 'neutral', 'L')}}`,
          condition: '均匀截面金属丝、温度恒定',
          cueWords: ['电阻定律', '电阻率', '材料属性'],
          explanation: '电阻与长度成正比、与截面成反比，比例系数 ρ 只由材料与温度决定。'
        },
        {
          id: 'mr-step-2',
          parentId: 'mr-step-1',
          title: '代入圆截面',
          latex: `S=\\frac{\\pi ${symTex('d', 'neutral', 'd')}^{2}}{4}\\ \\Rightarrow\\ ${symTex('rho', 'neutral', '\\rho')} = \\frac{\\pi ${symTex('d', 'neutral', 'd')}^{2}${symTex('Rx', 'neutral', 'R_x')}}{4${symTex('L', 'neutral', 'L')}}`,
          condition: 'd 用螺旋测微器多点测量取平均，计算时换算为 m',
          cueWords: ['截面积', '直径平方', '单位换算'],
          explanation: '直径以平方进入，是最敏感量；d=0.400 mm=4.00×10⁻⁴ m，漏换算会差 10⁶ 倍。'
        },
        {
          id: 'mr-step-3',
          parentId: 'mr-step-2',
          title: '伏安法测 Rx 与接法选择',
          latex: `${symTex('Rx', 'neutral', 'R_x')}\\approx\\frac{U}{I};\\quad ${symTex('circuitMode', 'neutral', '\\mathrm{circuitMode}')}=0:\\ ${symTex('Rm', 'neutral', 'R_{\\text{测}}')}=\\frac{${symTex('Rx', 'neutral', 'R_x')}R_V}{${symTex('Rx', 'neutral', 'R_x')}+R_V}`,
          condition: 'Rx≪Rv（小电阻）选外接；Rx≫RA（大电阻）选内接',
          cueWords: ['伏安法', '外接', '分流'],
          explanation: '外接时电压表分流使 I 读数偏大、R测偏小；Rx 只有几十欧而 Rv 数千欧，分流误差约千分之几。'
        },
        {
          id: 'mr-step-4',
          parentId: 'mr-step-3',
          title: '内接误差与 ρ 的偏差传递',
          latex: `${symTex('circuitMode', 'neutral', '\\mathrm{circuitMode}')}=1:\\ ${symTex('Rm', 'neutral', 'R_{\\text{测}}')}=${symTex('Rx', 'neutral', 'R_x')}+R_A,\\qquad \\frac{\\Delta ${symTex('rho', 'neutral', '\\rho')}}{${symTex('rho', 'neutral', '\\rho')}}=\\frac{\\Delta ${symTex('Rm', 'neutral', 'R_{\\text{测}}')}}{${symTex('Rx', 'neutral', 'R_x')}}`,
          condition: '几何量 L、d 测量无系统偏差时',
          cueWords: ['内接', '分压', '误差传递'],
          explanation: '内接时电流表分压使 U 读数偏大、R测偏大 RA；ρ 与 R 成正比，相对偏差同向同比例传递。'
        }
      ],
      causalRules: [
        {
          paramKey: 'dMm',
          effects: { d: 'up', rho: 'up', Rx: 'invariant', L: 'invariant', circuitMode: 'invariant', Rm: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'd 增大：截面 S∝d² 增大，同一 Rx 对应 ρ∝d² 按平方增大——直径是最敏感量。'
              : 'd 减小：ρ 按 d² 减小；细丝直径测量的相对误差更大，需多点多次测量。'
        },
        {
          paramKey: 'lengthM',
          effects: { L: 'up', rho: 'down', d: 'invariant', Rx: 'invariant', circuitMode: 'invariant', Rm: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'L 增大：同一 Rx 摊到更长导线上，ρ=RxS/L 反比减小。'
              : 'L 减小：ρ 反比增大；注意 L 是夹子间有效长度。'
        },
        {
          paramKey: 'circuitMode',
          effects: { circuitMode: 'up', Rm: 'up', rho: 'up', d: 'invariant', L: 'invariant', Rx: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '外接→内接：R测 从 RxRv/(Rx+Rv)（偏小）跳到 Rx+RA（偏大），ρ测 偏差方向由负转正。'
              : '内接→外接：消除 +RA 的分压误差，换来 −Rx/Rv 的分流误差；小电阻外接净误差更小。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '螺旋测微器测 d，多点平均',
        detail: '固定刻度（注意半 mm 线）+可动刻度×0.01 mm，估读到 0.001 mm；在不同位置、不同方向测 3–6 次取平均。d 以平方进入 ρ，是最敏感量。'
      },
      {
        step: '02',
        title: '米尺测有效长度 L，伏安法测 R',
        detail: 'L 是两夹子间接入电路的长度；小电阻选电流表外接，滑动变阻器限流/分压按需，通电时间短、电流小防发热。多组 U、I 用图像斜率求 R。'
      },
      {
        step: '03',
        title: '代入 ρ=πd²R/(4L)，分析误差',
        detail: 'd 换算 m；外接 ρ测偏小（电压表分流）、内接 ρ测偏大（电流表分压）。误差传递：Δρ/ρ≈ΔR/R+2Δd/d+ΔL/L。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-mr-1',
        symbolKey: 'd',
        title: '螺旋测微器漏读半毫米线',
        detail: '固定刻度每格 1 mm、下方半格 0.5 mm；可动刻度边缘过半线则加 0.5 mm。漏读直接差 0.5 mm，且 d 的误差被平方放大。'
      },
      {
        id: 'pf-mr-2',
        symbolKey: 'circuitMode',
        title: '内外接误差方向记反',
        detail: '外接：电压表分流→I 偏大→R测偏小；内接：电流表分压→U 偏大→R测偏大。口诀「外小内大」；小电阻外接、大电阻内接。'
      },
      {
        id: 'pf-mr-3',
        symbolKey: 'L',
        title: '用导线总长当有效长度',
        detail: 'L 必须是接入电路的两夹子间长度；总长偏大使 ρ 偏小。同理 d 未换算成 m 会让结果差 10⁶ 倍。'
      }
    ],
    variants: [
      {
        id: 'var-mr-compute',
        title: '变式 1：三量凑 ρ',
        sourceTag: '高考实验高频',
        prompt:
          '金属丝直径 d=0.400 mm，接入长度 L=0.80 m，伏安法测得 R=20 Ω（外接，误差忽略）。求电阻率 ρ。',
        options: ['3.14×10⁻⁶ Ω·m', '3.14×10⁻⁷ Ω·m', '1.26×10⁻⁶ Ω·m', '3.14×10⁻⁵ Ω·m'],
        correctIndex: 0,
        solution:
          'S=πd²/4=π×(4.00×10⁻⁴)²/4≈1.257×10⁻⁷ m²；ρ=RS/L=20×1.257×10⁻⁷/0.80≈3.14×10⁻⁶ Ω·m。d 未换算 m 会差 10⁶ 倍，漏除 4 会得 1.26×10⁻⁵。',
        canvasPreset: { dMm: 0.4, lengthM: 0.8, Rx: 20, circuitMode: 0 },
        presetLabel: 'd=0.40 mm, L=0.80 m, Rx=20 Ω, 外接'
      },
      {
        id: 'var-mr-internal',
        title: '变式 2：内接法的系统误差',
        sourceTag: '误差分析变式',
        prompt:
          '同上金属丝（Rx=20 Ω），改用电流表内接，RA=1 Ω。R测 为多少？相对误差多大？ρ测 偏大还是偏小？',
        options: ['R测=21 Ω，+5%，ρ测偏大', 'R测=19 Ω，−5%，ρ测偏小', 'R测=20 Ω，0%，无偏差', 'R测=21 Ω，+5%，ρ测偏小'],
        correctIndex: 0,
        solution:
          '内接 R测=Rx+RA=21 Ω，相对误差 +1/20=+5%；ρ∝R，故 ρ测 同向偏大 5%。外接时 R测=20×3000/3020≈19.87 Ω，仅 −0.67%，小电阻外接更优。',
        canvasPreset: { dMm: 0.4, lengthM: 0.8, Rx: 20, circuitMode: 1 },
        presetLabel: 'd=0.40 mm, L=0.80 m, Rx=20 Ω, 内接'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第三册 第十一章 电路及其应用（实验：测定金属丝的电阻率）',
        requirement: 'core',
        note: '人教版把螺旋测微器、伏安法与电阻定律组合为必修电学核心实验，内外接选择是高考高频设问。'
      },
      'senior-lk': {
        included: true,
        book: '必修第三册 第3章 恒定电流（实验：测定金属丝的电阻率）',
        requirement: 'core',
        note: '鲁科版强调误差传递与多点测量，螺旋测微器读数为必考技能。'
      },
      'senior-yj': {
        included: true,
        book: '必修第三册 第三章 恒定电流（实验：测定金属丝的电阻率）',
        requirement: 'core',
        note: '粤教版注重电路设计与接法判断，常以实物连线图考查。'
      },
      'senior-hk': {
        included: true,
        book: '必修第三册 第三章 电路（学生实验：测定金属丝的电阻率）',
        requirement: 'core',
        note: '沪科版把电阻率与材料导电性衔接，误差方向分析为常见考点。'
      },
      'senior-jk': {
        included: true,
        book: '必修第三册 第三章 电路（实验：测定金属丝的电阻率）',
        requirement: 'core',
        note: '教科版以探究活动展开，数据处理与单位换算为高频失分点。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第三册第十一章学生实验；五套高中教材均组合螺旋测微器与伏安法测电阻率，内外接误差分析为共同核心'
  }
};

/* ================================================================== *
 * 实验 6：测电源电动势与内阻
 * Canvas 参数：E / r / Rload / conn（符号键：E / r / R / conn）
 * onHoverSymbol：E | r | R | U | I | conn
 * ================================================================== */

const EXP_BATTERY_EMF_INTERNAL_ATOM: KnowledgeAtom = {
  id: 'exp-battery-emf-internal',
  code: 'LAG-EXP-S06',
  title: '测电源电动势与内阻',
  enTitle: 'Measuring EMF and Internal Resistance: U-I Method',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1800,
  yearLabel: '1800',
  figureIds: ['faraday', 'maxwell'],
  labId: 'exp-battery-emf-internal',
  labKind: '2d',
  params: [
    {
      key: 'E',
      label: '电动势 E',
      symbolKey: 'E',
      role: 'energy',
      min: 1.5,
      max: 6,
      step: 0.1,
      defaultValue: 3,
      unit: 'V',
      digits: 1
    },
    {
      key: 'r',
      label: '内阻 r',
      symbolKey: 'r',
      role: 'neutral',
      min: 0.5,
      max: 4,
      step: 0.1,
      defaultValue: 1,
      unit: 'Ω',
      digits: 1
    },
    {
      key: 'Rload',
      label: '滑动变阻器阻值 R',
      symbolKey: 'R',
      role: 'neutral',
      min: 1,
      max: 20,
      step: 0.5,
      defaultValue: 5,
      unit: 'Ω',
      digits: 1
    },
    {
      key: 'conn',
      label: '接法 conn（0 外接 / 1 内接）',
      symbolKey: 'conn',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['exp-metal-resistivity', 'ohms-power'],
  leadsTo: ['dynamic-circuit', 'transformer-ac'],
  planetA: {
    l0WonderCaption:
      '电池不是理想水源：它内部藏着一个「小电阻」，电流越大，端电压越往下掉。改变外电阻多测几组 U 和 I，画一条 U-I 直线——纵截距是电动势 E，斜率的绝对值是内阻 r。',
    l0PlayPrompt:
      '拖动电动势、内阻与变阻器阻值，看 U-I 图上工作点沿直线滑动；切换外接/内接，比较测量图线与真实图线的截距和斜率差。',
    l1StoryTitle: '伏打的电堆与闭合电路的欧姆定律：电源也有「内耗」',
    l1Narrative:
      '1800 年伏打发明电堆，人类第一次获得持续电流。但人们很快发现：电池接上负载后端电压会下降，电流越大掉得越多——电源内部有电阻。闭合电路欧姆定律 E=U+Ir 把这件事写成等式：电动势 E 是电源把其他形式能转化为电能的本领（单位电荷获得的能量），内阻 r 上的压降 Ir 是「内耗」。实验用伏安法：改变滑动变阻器 R，测多组端电压 U 与电流 I，作 U-I 图得 U=E−Ir——纵截距即 E，斜率绝对值即 r。系统误差来自电表：电压表直接并联电源（外接）时，电压表分流使 E测、r测 都偏小；电流表串入测量支路（内接）时，E测 准确而 r测=r+RA 偏大。由于 r 很小（约 1 Ω）而电压表内阻很大，外接的相对误差远小于内接把 RA 整个加进 r 的误差——所以学生实验通常用外接。一组 U、I 只能列一个方程，多组数据作图才能同时定出 E 与 r，还能剔除坏点。',
    l2University:
      '闭合电路：I=E/(R+r)，U=E−Ir=ER/(R+r)。U-I 图线纵截距 E、斜率 −r；短路电流 I_short=E/r（横截距），输出功率 P=UI=I²R 在 R=r 时最大（P_max=E²/4r）。测量模型：外接（电压表直接并联电源两端）时，电压表读数 U 准确，但电流表读数 I_A=U/R 不含电压表电流 U/Rv；由 E=U+(I_A+U/Rv)r 整理得 U=E·Rv/(Rv+r)−I_A·rRv/(Rv+r)，故 E测=E·Rv/(Rv+r)<E、r测=rRv/(Rv+r)<r，两者同比例偏小，比值 E测/r测=E/r 不变（短路电流测量准确）。内接（电流表串在电压表测量支路内）时 I 准确，U 含电流表压降：U=E−I(r+RA)，故 E测=E、r测=r+RA。r 只有约 1 Ω 而 RA 约 0.5 Ω，内接把 r 测大 50%，故学生实验选外接。数据处理：至少 6 组 U、I，作图拟合让点均匀分布两侧；也可用两组数据解方程 E=U₁+I₁r、E=U₂+I₂r，但图像法抗偶然误差更强。注意通电时间短、读数快，避免电池极化与发热使 E、r 漂移。',
    l2Equations: [
      {
        label: '闭合电路欧姆定律',
        latex: 'E=U+Ir,\\qquad I=\\frac{E}{R+r},\\qquad U=E-Ir',
        note: 'U-I 图线纵截距为 E、斜率为 −r；横截距为短路电流 E/r。'
      },
      {
        label: '外接法测量值',
        latex: 'E_{\\text{测}}=\\frac{ER_V}{R_V+r}<E,\\qquad r_{\\text{测}}=\\frac{rR_V}{R_V+r}<r',
        note: '电压表分流使 E、r 同比例偏小；E测/r测=E/r，短路电流测量准确。'
      },
      {
        label: '内接法测量值',
        latex: 'E_{\\text{测}}=E,\\qquad r_{\\text{测}}=r+R_A>r',
        note: '电流表分压整个计入内阻；r 很小时相对误差巨大，学生实验不采用。'
      },
      {
        label: '最大输出功率',
        latex: 'R=r:\\quad P_{\\max}=\\frac{E^{2}}{4r}',
        note: '外阻等于内阻时输出功率最大，是 U-I 图与功率极值的衔接考点。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-emf-faraday',
        title: '法拉第：电动势是「每库仑的能量」',
        body: '法拉第电磁感应定律 E=−dΦ/dt 把电动势理解为非静电力搬运电荷做功的本领。电池的化学电动势同理：E=W_非/q，与外电路无关，只有端电压 U 随负载变化。',
        figureId: 'faraday'
      },
      {
        id: 'sn-emf-maxwell',
        title: '麦克斯韦：场视角下的内阻压降',
        body: '在导电媒质中 J=σE，电源内部电流同样 obey 欧姆定律，内阻压降 Ir 是内部电场沿电流路径的积分。U-I 直线正是这一本构关系的宏观投影。',
        figureId: 'maxwell'
      }
    ],
    limitingCase: {
      title: 'Rv → ∞ 极限：外接法回到真实图线',
      parameterLabel: '电压表内阻 Rv → ∞（理想电压表）',
      fromEquation: 'E_{\\text{测}}=\\frac{ER_V}{R_V+r},\\qquad r_{\\text{测}}=\\frac{rR_V}{R_V+r}',
      toEquation: 'E_{\\text{测}}\\to E,\\qquad r_{\\text{测}}\\to r',
      explanation:
        '理想电压表不分流，外接法测量图线与真实图线 U=E−Ir 重合；实际 Rv 有限，E、r 同比例偏小约 r/Rv。内接法则在 RA→0 极限下 r测→r。'
    },
    l3Frontier:
      'U-I 法测电源参数今天是电池管理系统（BMS）的基本功：电动汽车与储能电站在线辨识锂电池的等效内阻与开路电压，用递推最小二乘/卡尔曼滤波实时跟踪 SOC 与 SOH。2024—2026 年，电化学阻抗谱（EIS）把「内阻」展开为频率相关的复阻抗，分辨欧姆电阻、电荷转移与扩散过程；而光伏组件、燃料电池的 I-V 曲线扫描仍是出厂质检标准。高中实验里「截距定 E、斜率定 r、电表接法定系统误差」的三件套，正是所有这些现代电源表征的最小原型。',
    l3References: [
      {
        citation: 'Alessandro Volta, On the Electricity Excited by the Mere Contact of Conducting Substances of Different Kinds (Philosophical Transactions)',
        year: '1800',
        insight: '发明伏打电堆，提供首个持续电流源，使端电压与内阻现象成为可研究对象。'
      },
      {
        citation: 'Michael Faraday, Experimental Researches in Electricity',
        year: '1832',
        insight: '确立电动势作为非静电力做功本领的概念，区分电动势与端电压。'
      },
      {
        citation: '人民教育出版社课程教材研究所, 普通高中教科书·物理必修第三册（实验：测定电池的电动势和内阻）',
        year: '2019',
        insight: '规范伏安法多组测量与 U-I 图像处理，接法误差分析为高考电学实验压轴常客。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    isExperiment: true,
    moduleName: '必修第三册 · 测定电池的电动势和内阻',
    modelTypeTag: '课本必做实验',
    plainSummary:
      'U=E−Ir：变 R 测多组 U、I 作图，纵截距 E、斜率绝对值 r。外接（电压表分流）E测、r测 同比例偏小；内接（电流表分压）E测=E、r测=r+RA。',
    livingFormula: {
      id: 'lf-exp-battery-emf-internal',
      name: '电源电动势内阻活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('U', 'field', 'U')} &= ${symTex('E', 'energy', 'E')} - ${symTex('I', 'field', 'I')}${symTex('r', 'neutral', 'r')},\\qquad ${symTex('I', 'field', 'I')} = \\frac{${symTex('E', 'energy', 'E')}}{${symTex('R', 'neutral', 'R')}+${symTex('r', 'neutral', 'r')}}\\\\[3pt]`,
        `${symTex('conn', 'neutral', '\\mathrm{conn}')}=0:\\quad ${symTex('E', 'energy', 'E')}_{\\text{测}} = \\frac{${symTex('E', 'energy', 'E')}R_V}{R_V+${symTex('r', 'neutral', 'r')}},\\quad ${symTex('r', 'neutral', 'r')}_{\\text{测}} = \\frac{${symTex('r', 'neutral', 'r')}R_V}{R_V+${symTex('r', 'neutral', 'r')}}\\\\[3pt]`,
        `${symTex('conn', 'neutral', '\\mathrm{conn}')}=1:\\quad ${symTex('E', 'energy', 'E')}_{\\text{测}} = ${symTex('E', 'energy', 'E')},\\quad ${symTex('r', 'neutral', 'r')}_{\\text{测}} = ${symTex('r', 'neutral', 'r')}+R_A`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '电池 E、r 恒定（通电时间短）· 至少 6 组 U、I · 画布常量 Rv=300 Ω、RA=0.5 Ω · U-I 图像拟合',
      symbols: [
        {
          key: 'E',
          latex: 'E',
          name: '电动势',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'E>0，电源把其他形式能转化为电能的本领，与外电路无关',
          examPitfall: 'E 是 U-I 图纵截距（I=0 外推），不是某次测量的端电压；端电压 U 恒小于 E（放电时）。',
          canvasTargetHint: '电池 E 标注与真实图线纵截距徽标'
        },
        {
          key: 'r',
          latex: 'r',
          name: '内阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'r>0；U-I 图斜率绝对值即 r',
          examPitfall: '斜率是 −r，取绝对值才是内阻；坐标轴标度不同会改变视觉斜率，必须按坐标值计算。',
          canvasTargetHint: '电池 r 标注与图线斜率徽标'
        },
        {
          key: 'R',
          latex: 'R',
          name: '外电阻（滑动变阻器）',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'R>0；改变 R 得到多组 U、I',
          examPitfall: 'R 增大→I 减小→U 增大；R=r 时输出功率最大，不是效率最大。',
          canvasTargetHint: '滑动变阻器与滑片位置'
        },
        {
          key: 'U',
          latex: 'U',
          name: '端电压（电压表读数）',
          unit: 'V',
          vectorType: 'scalar',
          role: 'field',
          signConvention: 'U=E−Ir，随 I 增大线性减小',
          examPitfall: 'U 不是 E；只有断路（I=0）时 U=E。电压表量程选择要覆盖 E。',
          canvasTargetHint: '电压表表盘与 U 读数'
        },
        {
          key: 'I',
          latex: 'I',
          name: '干路电流（电流表读数）',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: 'I=E/(R+r)；外接时不含电压表分流',
          examPitfall: '外接时 I_A=U/R 只是外阻电流，真实干路电流还要加 U/Rv——这正是 E测、r测 偏小的根源。',
          canvasTargetHint: '电流表表盘与 I 读数'
        },
        {
          key: 'conn',
          latex: '\\mathrm{conn}',
          name: '电表接法',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=外接（电压表直接并联电源）；1=内接（电流表串入电压表支路）',
          examPitfall: '外接 E测、r测 同比例偏小但 E测/r测 不变；内接 E测 准、r测 偏大 RA。r 小时外接误差远小于内接。',
          canvasTargetHint: '接法徽标与电路拓扑、测量图线'
        }
      ],
      derivationChain: [
        {
          id: 'emf-step-1',
          title: '闭合电路欧姆定律',
          latex: `${symTex('E', 'energy', 'E')} = ${symTex('U', 'field', 'U')} + ${symTex('I', 'field', 'I')}${symTex('r', 'neutral', 'r')}\\ \\Rightarrow\\ ${symTex('U', 'field', 'U')} = ${symTex('E', 'energy', 'E')} - ${symTex('I', 'field', 'I')}${symTex('r', 'neutral', 'r')}`,
          condition: '电源放电，E、r 恒定',
          cueWords: ['闭合电路', '端电压', 'U-I 直线'],
          explanation: '电动势分配给外电压 U 与内压降 Ir；U 随 I 线性下降，截距 E、斜率 −r。'
        },
        {
          id: 'emf-step-2',
          parentId: 'emf-step-1',
          title: '多组测量定 E 与 r',
          latex: `${symTex('I', 'field', 'I')} = \\frac{${symTex('E', 'energy', 'E')}}{${symTex('R', 'neutral', 'R')}+${symTex('r', 'neutral', 'r')}},\\qquad \\begin{cases}E=U_1+I_1r\\\\E=U_2+I_2r\\end{cases}`,
          condition: '改变 R 测至少 6 组 U、I，图像拟合或两组联立',
          cueWords: ['多组数据', '图像法', '联立'],
          explanation: '一个方程两个未知数，必须多组数据；图像法让点均匀分布两侧，抗偶然误差优于两组联立。'
        },
        {
          id: 'emf-step-3',
          parentId: 'emf-step-2',
          title: '外接法：电压表分流',
          latex: `${symTex('conn', 'neutral', '\\mathrm{conn}')}=0:\\quad ${symTex('E', 'energy', 'E')}_{\\text{测}} = \\frac{${symTex('E', 'energy', 'E')}R_V}{R_V+${symTex('r', 'neutral', 'r')}},\\quad ${symTex('r', 'neutral', 'r')}_{\\text{测}} = \\frac{${symTex('r', 'neutral', 'r')}R_V}{R_V+${symTex('r', 'neutral', 'r')}}`,
          condition: '电压表直接并联电源两端，电流表读数不含 U/Rv',
          cueWords: ['外接', '分流', '同比例偏小'],
          explanation: '由 E=U+(I_A+U/Rv)r 整理成 U=E测−I_A·r测；E、r 同乘 Rv/(Rv+r)<1，比值不变。'
        },
        {
          id: 'emf-step-4',
          parentId: 'emf-step-3',
          title: '内接法：电流表分压',
          latex: `${symTex('conn', 'neutral', '\\mathrm{conn}')}=1:\\quad ${symTex('U', 'field', 'U')} = ${symTex('E', 'energy', 'E')} - ${symTex('I', 'field', 'I')}(${symTex('r', 'neutral', 'r')}+R_A)\\ \\Rightarrow\\ ${symTex('E', 'energy', 'E')}_{\\text{测}}=${symTex('E', 'energy', 'E')},\\ ${symTex('r', 'neutral', 'r')}_{\\text{测}}=${symTex('r', 'neutral', 'r')}+R_A`,
          condition: '电流表串入电压表测量支路，U 含 RA 压降',
          cueWords: ['内接', '分压', 'r 测偏大'],
          explanation: '电流表压降被整个算进内阻；r≈1 Ω 而 RA≈0.5 Ω 时相对误差达 50%，故学生实验用外接。'
        }
      ],
      causalRules: [
        {
          paramKey: 'Rload',
          effects: { R: 'up', I: 'down', U: 'up', E: 'invariant', r: 'invariant', conn: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'R 增大：I=E/(R+r) 减小，U=E−Ir 增大，工作点沿 U-I 直线向左上方滑动。'
              : 'R 减小：I 增大、U 减小，工作点向右下方滑动；R→0 时 U→0、I→E/r（短路）。'
        },
        {
          paramKey: 'r',
          effects: { r: 'up', U: 'down', I: 'down', E: 'invariant', R: 'invariant', conn: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'r 增大：同一 R 下 I 减小、U 减小，U-I 真实图线更陡（斜率绝对值变大）、纵截距不变。'
              : 'r 减小：图线变平，端电压更接近 E；r→0 时 U≡E，电源趋于理想。'
        },
        {
          paramKey: 'conn',
          effects: { conn: 'up', r: 'up', E: 'invariant', U: 'invariant', I: 'invariant', R: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '外接→内接：E测 由偏小变为准确，r测 由偏小变为 r+RA 偏大；测量图线绕纵截距顺时针变陡。'
              : '内接→外接：去掉 RA 的计入，r测 回到略偏小的 rRv/(Rv+r)，E测 也略偏小，但相对误差小得多。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '接电路，选外接',
        detail: '电压表直接并联电源两端（外接），电流表串干路，滑动变阻器限流。r 小（约 1 Ω）而 Rv 大，外接系统误差远小于内接。开关断开时电压表读数≈E。'
      },
      {
        step: '02',
        title: '变 R 测多组 U、I',
        detail: '改变变阻器阻值测至少 6 组 U、I，覆盖较大电流范围；读数快、通电短，防电池极化发热使 E、r 漂移。'
      },
      {
        step: '03',
        title: '作 U-I 图，截距斜率定 E、r',
        detail: '纵轴 U、横轴 I 描点拟合直线：纵截距 E、斜率绝对值 r。坐标起点可不从零开始，但计算斜率必须用坐标差值，不能量几何倾角。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-emf-1',
        symbolKey: 'r',
        title: '把图线几何斜率当内阻',
        detail: 'r=|ΔU/ΔI| 必须按坐标值计算；两轴标度不同或纵轴不从零开始时，视觉倾角与真实斜率无关。纵截距也要按坐标读，不是图上量长度。'
      },
      {
        id: 'pf-emf-2',
        symbolKey: 'conn',
        title: '接法误差方向记反',
        detail: '外接：E测<E、r测<r（同比例偏小，E测/r测=E/r）；内接：E测=E、r测=r+RA。学生实验 r 小，内接会把 RA 整个加进 r，误差巨大。'
      },
      {
        id: 'pf-emf-3',
        symbolKey: 'E',
        title: '用一组数据或端电压冒充 E',
        detail: '一组 U、I 只有一个方程，定不出两个未知数；端电压 U 恒小于 E（放电），只有 I=0 外推截距才是 E。'
      }
    ],
    variants: [
      {
        id: 'var-emf-operating',
        title: '变式 1：工作点计算',
        sourceTag: '高考实验高频',
        prompt:
          '电源 E=3.0 V、r=1.0 Ω，外接电阻 R=5.0 Ω。求电流 I 与端电压 U；若 R 增大到 10 Ω，U 怎样变？',
        options: ['I=0.50 A，U=2.5 V；R 增大 U 增大', 'I=0.60 A，U=3.0 V；R 增大 U 不变', 'I=0.50 A，U=2.5 V；R 增大 U 减小', 'I=3.0 A，U=0 V；R 增大 U 增大'],
        correctIndex: 0,
        solution:
          'I=E/(R+r)=3/6=0.50 A；U=E−Ir=3−0.5=2.5 V。R=10 Ω 时 I=3/11≈0.27 A，U≈2.73 V 增大——外阻越大端电压越接近 E。',
        canvasPreset: { E: 3, r: 1, Rload: 5, conn: 0 },
        presetLabel: 'E=3.0 V, r=1.0 Ω, R=5.0 Ω, 外接'
      },
      {
        id: 'var-emf-internal-error',
        title: '变式 2：内接法误差定量',
        sourceTag: '误差分析变式',
        prompt:
          '内接法（RA=0.5 Ω）测得 U-I 图纵截距 3.0 V、斜率绝对值 1.5 Ω。真实 E 与 r 为？',
        options: ['E=3.0 V，r=1.0 Ω', 'E=2.5 V，r=1.5 Ω', 'E=3.0 V，r=1.5 Ω', 'E=3.5 V，r=1.0 Ω'],
        correctIndex: 0,
        solution:
          '内接 E测=E=3.0 V；r测=r+RA → r=1.5−0.5=1.0 Ω。若误把 r测 当真实值会偏大 50%。画布切 conn=1 可见测量图线比真实图线陡 RA。',
        canvasPreset: { E: 3, r: 1, Rload: 5, conn: 1 },
        presetLabel: 'E=3.0 V, r=1.0 Ω, R=5.0 Ω, 内接'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第三册 第十二章 电能 能量守恒定律（实验：测定电池的电动势和内阻）',
        requirement: 'core',
        note: '人教版以闭合电路欧姆定律为基础安排该实验，U-I 图像与接法误差是高考电学压轴常客。'
      },
      'senior-lk': {
        included: true,
        book: '必修第三册 第4章 闭合电路欧姆定律（实验：测定电池的电动势和内阻）',
        requirement: 'core',
        note: '鲁科版强调多组数据图像拟合与系统误差定量分析。'
      },
      'senior-yj': {
        included: true,
        book: '必修第三册 第四章 闭合电路（实验：测定电池的电动势和内阻）',
        requirement: 'core',
        note: '粤教版注重电路实物连接与图线截距/斜率的物理意义。'
      },
      'senior-hk': {
        included: true,
        book: '必修第三册 第四章 闭合电路（学生实验：测定电池的电动势和内阻）',
        requirement: 'core',
        note: '沪科版把实验与最大输出功率衔接，R=r 时 P_max=E²/4r 为拓展考点。'
      },
      'senior-jk': {
        included: true,
        book: '必修第三册 第四章 闭合电路（实验：测定电池的电动势和内阻）',
        requirement: 'core',
        note: '教科版以探究活动展开，误差方向判断与数据处理为高频设问。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第三册第十二章学生实验；五套高中教材均以伏安法 U-I 图像测 E 与 r，接法误差分析为共同核心'
  }
};

/* ================================================================== *
 * 实验 7：插针法测玻璃折射率
 * Canvas 参数：angleI / nGlass / shape（符号键：theta1 / n / shape）
 * onHoverSymbol：theta1 | theta2 | n | shape | shift | delta
 * ================================================================== */

const EXP_GLASS_REFRACTION_ATOM: KnowledgeAtom = {
  id: 'exp-glass-refraction',
  code: 'LAG-EXP-S07',
  title: '插针法测玻璃折射率',
  enTitle: 'Pin Method: Measuring the Refractive Index of Glass',
  era: 'scientific-rev',
  domain: 'field-em-optics',
  year: 1621,
  yearLabel: '1621',
  figureIds: ['alhazen', 'huygens'],
  labId: 'exp-glass-refraction',
  labKind: '2d',
  params: [
    {
      key: 'angleI',
      label: '入射角 θ₁',
      symbolKey: 'theta1',
      role: 'neutral',
      min: 15,
      max: 75,
      step: 1,
      defaultValue: 45,
      unit: '°',
      digits: 0
    },
    {
      key: 'nGlass',
      label: '玻璃折射率 n',
      symbolKey: 'n',
      role: 'field',
      min: 1.3,
      max: 1.8,
      step: 0.05,
      defaultValue: 1.5,
      unit: '无量纲',
      digits: 2
    },
    {
      key: 'shape',
      label: '玻璃砖形状 shape（0 平行砖 / 1 楔形砖）',
      symbolKey: 'shape',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['plane-mirror-refraction', 'convex-lens'],
  leadsTo: ['total-reflection-prism', 'exp-young-double-slit-measure'],
  planetA: {
    l0WonderCaption:
      '四根大头针就能「抓住」一条光线：先在入射光路上插 P₁、P₂，再隔着玻璃砖看它们的像，插 P₃、P₄ 把像挡住——拔针连线，光在玻璃里拐的弯就现形了，折射率一算便知。',
    l0PlayPrompt:
      '拖动入射角与折射率，看折射光线怎样偏折、侧移怎样变化；切换平行砖/楔形砖，比较出射光线的平行侧移与偏向角。',
    l1StoryTitle: '从伊本·海赛姆的光学 to 斯涅耳的定律：用针尖追踪光',
    l1Narrative:
      '11 世纪伊本·海赛姆（阿尔哈azen）在《光学书》中确立「光沿直线传播、进入眼睛才被看见」的实验传统；1621 年斯涅耳发现折射的正弦比恒定，笛卡尔后来写成 n₁sinθ₁=n₂sinθ₂。课堂实验不用激光也能测折射率：白纸铺玻璃砖，描出边界；在入射侧插 P₁、P₂ 确定入射光线，透过砖看 P₁、P₂ 的像，插 P₃ 挡住两像、再插 P₄ 挡住 P₃ 与两像——四针共线即确定出射光线。移去砖，连 P₁P₂ 交边界于入射点、连 P₃P₄ 交边界于出射点，两点连线即砖内折射光线；量入射角 θ₁ 与折射角 θ₂，n=sinθ₁/sinθ₂。平行砖两次折射后出射光线与入射平行，只发生侧移；楔形砖（三棱镜）则让光线向底边偏折，偏向角 δ=θ₁+θ₂′−A。插针法的精髓是「用共线确定光线」，把不可见的光路变成可测量的几何。',
    l2University:
      '折射定律 n=sinθ₁/sinθ₂（空气折射率≈1）。平行砖：上表面 sinθ₁=n sinθ₂，下表面入射角为 θ₂（内错角），出射角 θ₁′ 满足 n sinθ₂=sinθ₁′，故 θ₁′=θ₁，出射光线平行入射；侧移 d=t·sin(θ₁−θ₂)/cosθ₂（t 砖厚）。楔形砖（顶角 A=30°）：第一面折射 θ₂=asin(sinθ₁/n)，第二面内入射角为 A−θ₂，出射角 θ₂′=asin(n·sin(A−θ₂))，偏向角 δ=θ₁+θ₂′−A；最小偏向角发生在光路对称时，n=sin((A+δ_min)/2)/sin(A/2)，是棱镜测折射率的精密方法。误差控制：针要竖直、间距稍大（减小方向误差）；入射角 30°–60° 为宜——太小则角度相对误差大，太大则反射增强、出射光弱；边界描线要贴紧砖沿；不能把界面当法线。本参数范围内（θ₁≤75°、n≤1.8、A=30°）第二面内入射角恒小于临界角，不会全反射。',
    l2Equations: [
      {
        label: '折射定律',
        latex: 'n=\\frac{\\sin\\theta_1}{\\sin\\theta_2}',
        note: '空气侧角度正弦比即玻璃折射率；θ 均相对法线测量。'
      },
      {
        label: '平行砖侧移',
        latex: 'd=t\\,\\frac{\\sin(\\theta_1-\\theta_2)}{\\cos\\theta_2}',
        note: '出射光线平行入射（θ₁′=θ₁），只平移不偏折；t 为砖厚。'
      },
      {
        label: '楔形砖偏向角',
        latex: '\\delta=\\theta_1+\\theta_2\\prime-A,\\qquad \\theta_2\\prime=\\arcsin\\!\\big(n\\sin(A-\\theta_2)\\big)',
        note: 'A 为顶角；对称光路时 δ 最小，n=sin((A+δ_min)/2)/sin(A/2)。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-gr-alhazen',
        title: '伊本·海赛姆：看见是因为光进眼睛',
        body: '《光学书》推翻「眼睛发出视线」的旧说，确立光沿直线传播进入眼睛的成像观。插针法「挡住像即共线」正是这一传统的操作化：用针尖替眼睛记录光的方向。',
        figureId: 'alhazen'
      },
      {
        id: 'sn-gr-huygens',
        title: '惠更斯原理：折射的波动解释',
        body: '惠更斯把折射解释为波前在介质中速度改变：v₁/v₂=sinθ₁/sinθ₂=n。折射率不仅是几何比值，更是光速之比 n=c/v——这把插针实验与波动光学接通。',
        figureId: 'huygens'
      }
    ],
    limitingCase: {
      title: 'θ₁ → 0 极限：垂直入射不偏折',
      parameterLabel: '入射角 θ₁ → 0°（垂直界面）',
      fromEquation: 'n=\\frac{\\sin\\theta_1}{\\sin\\theta_2},\\qquad d=t\\frac{\\sin(\\theta_1-\\theta_2)}{\\cos\\theta_2}',
      toEquation: '\\theta_2\\to 0,\\qquad d\\to 0,\\qquad \\delta\\to 0',
      explanation:
        '垂直入射时 sinθ₁→0，折射角也趋于零，光线直穿不偏折、侧移消失；但此时角度的微小绝对误差造成巨大相对误差，故实验不取过小入射角。'
    },
    l3Frontier:
      '折射率测量今天是材料表征与传感的核心：阿贝折射仪测液体浓度（糖度、血清蛋白）、椭偏仪测薄膜 n 与厚度、光纤折射率剖面决定导光模式。2024—2026 年，超构表面用亚波长结构「定制」等效折射率实现平面透镜与全息，而表面等离子体共振（SPR）传感器把 n 的微小变化转化为共振角移动，用于免标记生物检测。插针法「共线定光路、正弦比定 n」的几何思想，仍是所有这些精密折射测量的原型。',
    l3References: [
      {
        citation: 'Ibn al-Haytham (Alhazen), Kitāb al-Manāẓir (Book of Optics)',
        year: '1021',
        insight: '确立光直线传播与实验验证传统，为几何光学测量方法奠基。'
      },
      {
        citation: 'Willebrord Snellius, refractio law (unpublished manuscript; published by Descartes 1637)',
        year: '1621',
        insight: '发现折射正弦比恒定，使折射率成为可测材料常数。'
      },
      {
        citation: '人民教育出版社课程教材研究所, 普通高中教科书·物理选择性必修第一册（实验：测定玻璃的折射率）',
        year: '2019',
        insight: '规范插针共线操作与角度测量，是高考光学实验的标准范式。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    isExperiment: true,
    moduleName: '选择性必修第一册 · 测定玻璃的折射率',
    modelTypeTag: '课本必做实验',
    plainSummary:
      'P₁P₂ 定入射光线，隔砖插 P₃P₄ 挡像定出射光线，连线得砖内折射光线；n=sinθ₁/sinθ₂。平行砖出射平行入射只侧移，楔形砖偏向角 δ=θ₁+θ₂′−A。',
    livingFormula: {
      id: 'lf-exp-glass-refraction',
      name: '插针法折射率活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('n', 'field', 'n')} &= \\frac{\\sin ${symTex('theta1', 'neutral', '\\theta_1')}}{\\sin ${symTex('theta2', 'neutral', '\\theta_2')}}\\\\[3pt]`,
        `${symTex('shape', 'neutral', '\\mathrm{shape}')}=0:\\quad ${symTex('shift', 'neutral', 'd')} = t\\,\\frac{\\sin(${symTex('theta1', 'neutral', '\\theta_1')}-${symTex('theta2', 'neutral', '\\theta_2')})}{\\cos ${symTex('theta2', 'neutral', '\\theta_2')}}\\quad(\\text{出射平行入射})\\\\[3pt]`,
        `${symTex('shape', 'neutral', '\\mathrm{shape}')}=1:\\quad ${symTex('delta', 'neutral', '\\delta')} = ${symTex('theta1', 'neutral', '\\theta_1')}+\\theta_2\\prime-A,\\quad \\theta_2\\prime=\\arcsin(${symTex('n', 'field', 'n')}\\sin(A-${symTex('theta2', 'neutral', '\\theta_2')}))`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '空气折射率≈1 · 针竖直且间距稍大 · 入射角 30°–60° 为宜 · θ 相对法线测量 · 画布楔形砖顶角 A=30°',
      symbols: [
        {
          key: 'theta1',
          latex: '\\theta_1',
          name: '入射角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '入射光线与法线夹角，0°–90°',
          examPitfall: '角度相对法线而非界面；入射角过小相对误差大，过大出射光弱，30°–60° 为宜。',
          canvasTargetHint: '入射光线 P₁P₂ 与 θ₁ 角弧'
        },
        {
          key: 'theta2',
          latex: '\\theta_2',
          name: '折射角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '砖内折射光线与法线夹角，sinθ₂=sinθ₁/n',
          examPitfall: '折射光线是入射点与出射点的连线，不是 P₃P₄ 的反向延长；n>1 时 θ₂<θ₁。',
          canvasTargetHint: '砖内折射光线与 θ₂ 角弧'
        },
        {
          key: 'n',
          latex: 'n',
          name: '玻璃折射率',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'field',
          signConvention: 'n=sinθ₁/sinθ₂>1；n=c/v，介质中光速更小',
          examPitfall: 'n 是正弦之比不是角度之比；θ₁/θ₂ 只在近轴小角下近似等于 n。',
          canvasTargetHint: 'n=sinθ₁/sinθ₂ 读数徽章'
        },
        {
          key: 'shape',
          latex: '\\mathrm{shape}',
          name: '玻璃砖形状',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=平行砖（出射平行入射）；1=楔形砖（顶角 A=30°，向底边偏折）',
          examPitfall: '平行砖只侧移不偏折；楔形砖偏向角与顶角、入射角都有关，对称光路时 δ 最小。',
          canvasTargetHint: '形状徽标与砖体轮廓切换'
        },
        {
          key: 'shift',
          latex: 'd',
          name: '平行砖侧移',
          unit: 'mm（画布取 t=30 mm）',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'd=t·sin(θ₁−θ₂)/cosθ₂≥0，出射光线相对入射光线的垂直平移',
          examPitfall: '侧移随 θ₁ 增大而增大、随 n 增大而增大；θ₁=0 时 d=0。',
          canvasTargetHint: '平行砖模式侧移尺寸线（仅 shape=0）'
        },
        {
          key: 'delta',
          latex: '\\delta',
          name: '楔形砖偏向角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'δ=θ₁+θ₂′−A，出射光线相对入射方向的偏转',
          examPitfall: 'δ 不是两次折射角之和；最小偏向角时 n=sin((A+δ_min)/2)/sin(A/2)。',
          canvasTargetHint: '楔形砖模式偏向角弧（仅 shape=1）'
        }
      ],
      derivationChain: [
        {
          id: 'gr-step-1',
          title: '插针共线定光路',
          latex: `P_1P_2\\text{ 定入射},\\quad P_3P_4\\text{ 挡像定出射}\\ \\Rightarrow\\ \\text{入射点-出射点连线即折射光线}`,
          condition: '四针竖直，P₃ 挡 P₁P₂ 像、P₄ 挡 P₃ 与两像',
          cueWords: ['插针', '共线', '挡像'],
          explanation: '光沿直线传播，挡住像即在同一直线上；移砖后连线还原完整光路。'
        },
        {
          id: 'gr-step-2',
          parentId: 'gr-step-1',
          title: '折射定律求 n',
          latex: `${symTex('n', 'field', 'n')} = \\frac{\\sin ${symTex('theta1', 'neutral', '\\theta_1')}}{\\sin ${symTex('theta2', 'neutral', '\\theta_2')}}`,
          condition: '空气折射率≈1，角度相对法线测量',
          cueWords: ['折射率', '正弦比', '量角'],
          explanation: '量出入射角与折射角取正弦比即 n；多组角度测量取平均可减小误差。'
        },
        {
          id: 'gr-step-3',
          parentId: 'gr-step-2',
          title: '平行砖：两次折射抵消偏折',
          latex: `\\sin\\theta_1=${symTex('n', 'field', 'n')}\\sin${symTex('theta2', 'neutral', '\\theta_2')},\\quad ${symTex('n', 'field', 'n')}\\sin${symTex('theta2', 'neutral', '\\theta_2')}=\\sin\\theta_1\\prime\\ \\Rightarrow\\ \\theta_1\\prime=\\theta_1,\\quad ${symTex('shift', 'neutral', 'd')}=t\\frac{\\sin(${symTex('theta1', 'neutral', '\\theta_1')}-${symTex('theta2', 'neutral', '\\theta_2')})}{\\cos${symTex('theta2', 'neutral', '\\theta_2')}}`,
          condition: '上下表面平行，下表面内入射角等于 θ₂（内错角）',
          cueWords: ['平行砖', '侧移', '出射平行'],
          explanation: '两次折射正弦比互逆，出射角等于入射角；光线只平移 d，方向不变。'
        },
        {
          id: 'gr-step-4',
          parentId: 'gr-step-3',
          title: '楔形砖：偏向角',
          latex: `${symTex('delta', 'neutral', '\\delta')} = ${symTex('theta1', 'neutral', '\\theta_1')}+\\theta_2\\prime-A,\\qquad \\theta_2\\prime=\\arcsin(${symTex('n', 'field', 'n')}\\sin(A-${symTex('theta2', 'neutral', '\\theta_2')}))`,
          condition: '顶角 A，第二面内入射角为 A−θ₂（几何关系）',
          cueWords: ['楔形砖', '偏向角', '棱镜'],
          explanation: '两界面法线夹角为 A，几何外角关系给出 δ=θ₁+θ₂′−A；对称光路时 δ 最小，可精密测 n。'
        }
      ],
      causalRules: [
        {
          paramKey: 'angleI',
          effects: { theta1: 'up', theta2: 'up', shift: 'up', delta: 'up', n: 'invariant', shape: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'θ₁ 增大：θ₂=asin(sinθ₁/n) 增大但始终小于 θ₁；平行砖侧移增大，楔形砖偏向角增大（过最小偏向角后）。'
              : 'θ₁ 减小：折射光线靠近法线，侧移与偏向角减小；θ₁→0 时直穿不偏折，但角度相对误差变大。'
        },
        {
          paramKey: 'nGlass',
          effects: { n: 'up', theta2: 'down', shift: 'up', delta: 'up', theta1: 'invariant', shape: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'n 增大：同一 θ₁ 下 θ₂ 减小（偏折更厉害），侧移与偏向角都增大；光速 v=c/n 更小。'
              : 'n 减小：折射光线偏离法线，侧移与偏向角减小；n→1 时玻璃「隐形」，光直穿。'
        },
        {
          paramKey: 'shape',
          effects: { shape: 'up', delta: 'up', shift: 'down', theta1: 'invariant', theta2: 'invariant', n: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '平行砖→楔形砖：出射光线不再平行入射，出现偏向角 δ；侧移概念让位于偏折，光路向底边弯。'
              : '楔形砖→平行砖：第二面把第一面的偏折抵消，出射恢复平行，只剩侧移 d。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '描边界，插 P₁P₂ 定入射',
        detail: '白纸描玻璃砖边界（贴紧砖沿）；入射侧插 P₁、P₂ 竖直且间距稍大，确定入射光线与入射点。入射角取 30°–60°。'
      },
      {
        step: '02',
        title: '隔砖挡像插 P₃P₄',
        detail: '透过砖看 P₁、P₂ 的像，插 P₃ 挡住两像，再插 P₄ 挡住 P₃ 与两像。四针共线即确定出射光线与出射点。'
      },
      {
        step: '03',
        title: '连线量角，正弦比求 n',
        detail: '移砖，连 P₁P₂、P₃P₄ 交边界得入射/出射点，两点连线即折射光线；作法线量 θ₁、θ₂，n=sinθ₁/sinθ₂。改变入射角多测几组取平均。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-gr-1',
        symbolKey: 'theta1',
        title: '把界面当法线量角',
        detail: '入射角、折射角都是光线与法线的夹角；量成与界面的夹角会互余出错，n 算成 cos 比。法线必须垂直界面过入射点。'
      },
      {
        id: 'pf-gr-2',
        symbolKey: 'n',
        title: '用角度比代替正弦比',
        detail: 'n=sinθ₁/sinθ₂ 不是 θ₁/θ₂；只有小角近似下二者才接近。45°/28°≈1.61 而 sin45°/sin28°≈1.51，差别显著。'
      },
      {
        id: 'pf-gr-3',
        symbolKey: 'theta2',
        title: '针不竖直、间距过小',
        detail: '针倾斜或 P₁P₂（P₃P₄）间距太小，方向误差被放大；针要竖直、间距稍大，且不能用手摸光学面、边界描线要贴紧。'
      }
    ],
    variants: [
      {
        id: 'var-gr-compute-n',
        title: '变式 1：由角度求折射率',
        sourceTag: '高考实验高频',
        prompt:
          '插针法测得入射角 θ₁=45°，折射角 θ₂≈28°。求玻璃折射率（sin45°≈0.707，sin28°≈0.469）。',
        options: ['n≈1.51', 'n≈1.61', 'n≈0.66', 'n≈1.20'],
        correctIndex: 0,
        solution:
          'n=sin45°/sin28°≈0.707/0.469≈1.51。1.61 是角度比 45/28 的错误；0.66 是倒数。画布默认 θ₁=45°、n=1.5 时 θ₂≈28.1°，可对照验证。',
        canvasPreset: { angleI: 45, nGlass: 1.5, shape: 0 },
        presetLabel: 'θ₁=45°, n=1.50, 平行砖'
      },
      {
        id: 'var-gr-refraction-angle',
        title: '变式 2：已知 n 求折射角',
        sourceTag: '折射定律速算',
        prompt:
          'n=1.50 的玻璃砖，入射角 θ₁=60°（sin60°≈0.866）。折射角 θ₂ 约为？',
        options: ['35.3°', '40.0°', '30.0°', '45.0°'],
        correctIndex: 0,
        solution:
          'sinθ₂=sin60°/1.5≈0.577，θ₂=arcsin(0.577)≈35.3°。40° 对应 sin=0.643 偏大；30° 对应 0.5 偏小。n>1 时折射角必小于入射角。',
        canvasPreset: { angleI: 60, nGlass: 1.5, shape: 0 },
        presetLabel: 'θ₁=60°, n=1.50, 平行砖'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第一册 第四章 光（实验：测定玻璃的折射率）',
        requirement: 'core',
        note: '人教版在折射定律后安排插针法实验，共线操作与正弦比计算是高考光学实验核心。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第一册 第4章 光的折射与全反射（实验：测定玻璃的折射率）',
        requirement: 'core',
        note: '鲁科版强调光路可逆与误差控制，常以光路图补全设问。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第一册 第四章 光（实验：测定玻璃的折射率）',
        requirement: 'core',
        note: '粤教版注重插针规范与角度测量，平行砖侧移为拓展考点。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第一册 第四章 光（学生实验：测定玻璃的折射率）',
        requirement: 'core',
        note: '沪科版把插针法与棱镜最小偏向角法对照，突出几何光学测量思想。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第一册 第四章 光（实验：测定玻璃的折射率）',
        requirement: 'core',
        note: '教科版以探究活动展开，光路还原与折射率计算为高频设问。'
      }
    },
    defaultBookSummary:
      '高中人教版选择性必修第一册第四章学生实验；五套高中教材均以插针法测玻璃折射率，n=sinθ₁/sinθ₂ 为共同核心'
  }
};

/* ================================================================== *
 * 实验 8：双缝干涉测光波波长
 * Canvas 参数：wavelength / dMm / Lm / fringeN（符号键：lambda / d / L / N）
 * onHoverSymbol：lambda | d | L | N | dx | a
 * ================================================================== */

const EXP_YOUNG_SLIT_MEASURE_ATOM: KnowledgeAtom = {
  id: 'exp-young-double-slit-measure',
  code: 'LAG-EXP-S08',
  title: '双缝干涉测光波波长',
  enTitle: "Young's Double Slit: Measuring Wavelength with a Micrometer Eyepiece",
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1801,
  yearLabel: '1801',
  figureIds: ['huygens', 'einstein'],
  labId: 'exp-young-double-slit-measure',
  labKind: '2d',
  params: [
    {
      key: 'wavelength',
      label: '光波波长 λ',
      symbolKey: 'lambda',
      role: 'field',
      min: 420,
      max: 680,
      step: 10,
      defaultValue: 550,
      unit: 'nm',
      digits: 0
    },
    {
      key: 'dMm',
      label: '双缝间距 d',
      symbolKey: 'd',
      role: 'neutral',
      min: 0.2,
      max: 0.6,
      step: 0.05,
      defaultValue: 0.3,
      unit: 'mm',
      digits: 2
    },
    {
      key: 'Lm',
      label: '缝屏距离 L',
      symbolKey: 'L',
      role: 'neutral',
      min: 0.6,
      max: 1.5,
      step: 0.05,
      defaultValue: 1,
      unit: 'm',
      digits: 2
    },
    {
      key: 'fringeN',
      label: '测量条纹间距数 N',
      symbolKey: 'N',
      role: 'neutral',
      min: 1,
      max: 6,
      step: 1,
      defaultValue: 3,
      unit: '个',
      digits: 0
    }
  ],
  prerequisites: ['exp-glass-refraction', 'wave-vibration-dual'],
  leadsTo: ['double-slit-quantum', 'photoelectric-bohr'],
  planetA: {
    l0WonderCaption:
      '光穿过两条狭缝，在屏上织出明暗相间的条纹——波峰遇波峰变亮，波峰遇波谷变暗。条纹间距 Δx=λL/d 只有几毫米，用测微目镜跨过 N 个间距一量，光的波长就被「放大」着读出来了。',
    l0PlayPrompt:
      '拖动波长看条纹颜色与疏密变化，改变双缝间距与缝屏距离看 Δx 怎样伸缩；观察目镜十字丝从第 1 条扫到第 N+1 条、鼓轮读数怎样累加。',
    l1StoryTitle: '托马斯·杨的判决实验：光是一种波',
    l1Narrative:
      '1801 年托马斯·杨让光通过两条狭缝，屏上出现明暗相间的干涉条纹——微粒说无法解释「光+光=暗」，波动说却一目了然：两列波程差为波长整数倍处加强，半波长奇数倍处抵消。惠更斯的子波原理给了这幅图景数学骨架。条纹间距 Δx=λL/d：波长越长条纹越疏，双缝越近条纹越疏，屏越远条纹越疏。可见光波长只有几百纳米，Δx 也只有毫米量级，直接量一个间距误差太大——实验用测微目镜（带螺旋测微鼓轮的读数显微镜）先对准第 1 条亮纹读 x₁，再转鼓轮对准第 N+1 条读 x₂，a=x₂−x₁ 跨了 N 个间距，Δx=a/N，于是 λ=Δx·d/L。把微小量累积放大再平均，是精密测量的经典智慧。这个实验不仅测出波长，更在 19 世纪初把光的波动说推上王座；而 20 世纪的单光子双缝实验又让它成为量子力学最深刻的谜面。',
    l2University:
      '双缝干涉：屏上 P 点到两缝程差 δ=r₂−r₁≈d·sinθ≈d·x/L（L≫d、近轴），亮纹条件 δ=kλ 给出 x_k=kλL/d，相邻亮纹间距 Δx=λL/d 与级次无关（等间距）。测量链：测微目镜读数 x₁（第 1 条）、x₂（第 N+1 条），a=x₂−x₁=N·Δx，Δx=a/N，λ=Δx·d/L=a·d/(N·L)。误差控制：跨多个间距累积测量把读数误差除以 N；d 由双缝标称值给出（或用显微镜测），L 用米尺测缝到屏距离；单缝与双缝平行、光源单色性要好（滤光片），否则条纹对比度下降。单位链是高频失分点：λ 用 nm（10⁻⁹ m）、d 用 mm（10⁻³ m）、L 用 m、Δx 用 mm，代入前统一成 m。数量级自检：λ=550 nm、d=0.30 mm、L=1.00 m → Δx≈1.83 mm，合理；若算出米级或微米级必是单位错。',
    l2Equations: [
      {
        label: '亮纹位置与条纹间距',
        latex: 'x_k=k\\frac{\\lambda L}{d},\\qquad \\Delta x=\\frac{\\lambda L}{d}',
        note: '近轴、L≫d；条纹等间距，与级次 k 无关。'
      },
      {
        label: '累积测量链',
        latex: 'a=x_2-x_1=N\\Delta x,\\qquad \\Delta x=\\frac{a}{N}',
        note: '跨 N 个间距测量把读数误差平均掉；N 条亮纹之间是 N−1 个间距，注意数清。'
      },
      {
        label: '波长计算',
        latex: '\\lambda=\\frac{\\Delta x\\cdot d}{L}=\\frac{a\\,d}{N\\,L}',
        note: '代入前统一单位：λ(nm)、d(mm)、L(m)、Δx(mm) 都换算成 m。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-ys-huygens',
        title: '惠更斯子波：干涉的几何引擎',
        body: '惠更斯原理把每条缝看作新子波源，屏上亮度由两列子波的相位差决定。Δx=λL/d 正是子波叠加在远场的条纹投影，波动说的定量骨架由此立起。',
        figureId: 'huygens'
      },
      {
        id: 'sn-ys-einstein',
        title: '爱因斯坦：单光子也干涉',
        body: '光电效应让光回到「粒子」，而单光子双缝实验显示：即使一次只发一个光子，长时间累积仍出现干涉条纹——概率波自我干涉。杨氏实验因此成为波粒二象性最深刻的展示。',
        figureId: 'einstein'
      }
    ],
    limitingCase: {
      title: 'd → 0 极限：条纹无限展宽，干涉退化为单缝照明',
      parameterLabel: '双缝间距 d → 0',
      fromEquation: '\\Delta x=\\frac{\\lambda L}{d}',
      toEquation: '\\Delta x\\to\\infty,\\qquad \\text{屏上只剩中央亮区}',
      explanation:
        'd 减小时条纹间距反比增大，视场内条纹越来越少；d→0 时两缝合一，干涉消失，退化为单缝衍射照明。反之 d 增大条纹变密，密到分辨不开时干涉图样抹平。'
    },
    l3Frontier:
      '双缝干涉的测量思想在 2024—2026 年仍是精密计量与量子技术的基石：光栅光谱仪把 Δx=λL/d 推广到千条缝，分辨本领随缝数线性增长；激光干涉引力波天文台（LIGO）用公里级臂长把「条纹移动」推到 10⁻¹⁹ m 量级；量子擦除与延迟选择实验继续用双缝拷问实在性。而高中实验里「累积放大、跨 N 平均」的误差抑制术，与现代锁相放大、长时间积分探测一脉相承——把微小信号放大到可读，再把噪声平均到消失。',
    l3References: [
      {
        citation: 'Thomas Young, The Bakerian Lecture: On the Theory of Light and Colours (Philosophical Transactions)',
        year: '1801',
        insight: '以双缝干涉判决光的波动性，确立干涉条纹与波长的定量关系。'
      },
      {
        citation: 'Christiaan Huygens, Traité de la Lumière',
        year: '1690',
        insight: '子波原理为干涉叠加提供几何引擎，是波动光学的数学起点。'
      },
      {
        citation: '人民教育出版社课程教材研究所, 普通高中教科书·物理选择性必修第一册（实验：用双缝干涉测量光的波长）',
        year: '2019',
        insight: '规范测微目镜读数与跨间距累积测量，Δx=λL/d 与单位链为高考核心。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    isExperiment: true,
    moduleName: '选择性必修第一册 · 用双缝干涉测量光的波长',
    modelTypeTag: '课本必做实验',
    plainSummary:
      'Δx=λL/d；测微目镜跨 N 个间距读 a=x₂−x₁，Δx=a/N，λ=a·d/(N·L)。跨多间距累积测量减小读数误差，单位统一成 m 再代入。',
    livingFormula: {
      id: 'lf-exp-young-double-slit-measure',
      name: '双缝测波长活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('dx', 'field', '\\Delta x')} &= \\frac{${symTex('lambda', 'field', '\\lambda')}${symTex('L', 'neutral', 'L')}}{${symTex('d', 'neutral', 'd')}}\\\\[3pt]`,
        `${symTex('a', 'neutral', 'a')} &= x_2-x_1 = ${symTex('N', 'neutral', 'N')}\\,${symTex('dx', 'field', '\\Delta x')}\\ \\Rightarrow\\ ${symTex('dx', 'field', '\\Delta x')} = \\frac{${symTex('a', 'neutral', 'a')}}{${symTex('N', 'neutral', 'N')}}\\\\[3pt]`,
        `${symTex('lambda', 'field', '\\lambda')} &= \\frac{${symTex('dx', 'field', '\\Delta x')}\\,${symTex('d', 'neutral', 'd')}}{${symTex('L', 'neutral', 'L')}} = \\frac{${symTex('a', 'neutral', 'a')}\\,${symTex('d', 'neutral', 'd')}}{${symTex('N', 'neutral', 'N')}\\,${symTex('L', 'neutral', 'L')}}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '单色光 · 单缝双缝平行 · L≫d 近轴 · 测微目镜跨 N 个间距读数 · 单位统一成 m',
      symbols: [
        {
          key: 'lambda',
          latex: '\\lambda',
          name: '光波波长',
          unit: 'nm（计算换算 m）',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '可见光 420–680 nm；λ 越长条纹越疏、颜色偏红',
          examPitfall: 'λ=Δx·d/L 代入前全部换算 m；550 nm=5.5×10⁻⁷ m，漏换算差 10⁹ 倍。',
          canvasTargetHint: '光源波长徽标与条纹颜色、λ测 读数'
        },
        {
          key: 'd',
          latex: 'd',
          name: '双缝间距',
          unit: 'mm（计算换算 m）',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'd>0，由双缝标称值给出；d 增大条纹变密',
          examPitfall: 'd 是两缝中心距不是缝宽；Δx∝1/d，d 减半条纹间距加倍。',
          canvasTargetHint: '双缝间距标注 d'
        },
        {
          key: 'L',
          latex: 'L',
          name: '缝到屏距离',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'L≫d；L 增大条纹变疏',
          examPitfall: 'L 是双缝到屏（目镜焦面）的距离，不是单缝到双缝的距离。',
          canvasTargetHint: '缝屏距离尺寸线 L'
        },
        {
          key: 'N',
          latex: 'N',
          name: '测量的条纹间距数',
          unit: '个',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '从第 1 条到第 N+1 条亮纹，跨 N 个间距',
          examPitfall: 'N 条亮纹之间只有 N−1 个间距；数间距不是数亮纹，a=N·Δx 的 N 是间距数。',
          canvasTargetHint: '屏上跨度括线与 N 徽标'
        },
        {
          key: 'dx',
          latex: '\\Delta x',
          name: '相邻亮纹间距',
          unit: 'mm（计算换算 m）',
          vectorType: 'scalar',
          role: 'field',
          signConvention: 'Δx=λL/d=a/N，等间距与级次无关',
          examPitfall: 'Δx 是相邻亮纹（或暗纹）中心距；用 a/N 而不是 a/(N+1) 或 a/(N−1)。',
          canvasTargetHint: 'Δx=a/N 读数行'
        },
        {
          key: 'a',
          latex: 'a',
          name: '跨 N 间距的总读数差',
          unit: 'mm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'a=x₂−x₁，x₁、x₂ 为测微目镜两次读数',
          examPitfall: '鼓轮读数=主尺整/半 mm+鼓轮×0.01 mm，估读一位；转鼓轮时避免空程误差（单向旋转）。',
          canvasTargetHint: '目镜鼓轮 x₁/x₂ 与 a 读数区'
        }
      ],
      derivationChain: [
        {
          id: 'ys-step-1',
          title: '程差与亮纹条件',
          latex: `\\delta=r_2-r_1\\approx ${symTex('d', 'neutral', 'd')}\\frac{x}{${symTex('L', 'neutral', 'L')}}=k${symTex('lambda', 'field', '\\lambda')}\\ \\Rightarrow\\ x_k=k\\frac{${symTex('lambda', 'field', '\\lambda')}${symTex('L', 'neutral', 'L')}}{${symTex('d', 'neutral', 'd')}}`,
          condition: 'L≫d、近轴近似 sinθ≈tanθ≈x/L',
          cueWords: ['程差', '亮纹', '加强'],
          explanation: '程差为波长整数倍处两列波同相加强，亮纹位置与级次成正比。'
        },
        {
          id: 'ys-step-2',
          parentId: 'ys-step-1',
          title: '相邻条纹间距',
          latex: `${symTex('dx', 'field', '\\Delta x')} = x_{k+1}-x_k = \\frac{${symTex('lambda', 'field', '\\lambda')}${symTex('L', 'neutral', 'L')}}{${symTex('d', 'neutral', 'd')}}`,
          condition: '等间距，与级次 k 无关',
          cueWords: ['条纹间距', '等间距', 'Δx'],
          explanation: '相邻亮纹位置差恒为 λL/d——波长越长、屏越远、缝越近，条纹越疏。'
        },
        {
          id: 'ys-step-3',
          parentId: 'ys-step-2',
          title: '跨 N 间距累积测量',
          latex: `${symTex('a', 'neutral', 'a')} = x_2-x_1 = ${symTex('N', 'neutral', 'N')}\\,${symTex('dx', 'field', '\\Delta x')}\\ \\Rightarrow\\ ${symTex('dx', 'field', '\\Delta x')} = \\frac{${symTex('a', 'neutral', 'a')}}{${symTex('N', 'neutral', 'N')}}`,
          condition: '目镜十字丝先对准第 1 条读 x₁，再单向转鼓轮对准第 N+1 条读 x₂',
          cueWords: ['累积测量', '鼓轮', '减小误差'],
          explanation: '跨 N 个间距把读数误差除以 N；数清间距数（N+1 条亮纹跨 N 个间距），单向旋转防空程。'
        },
        {
          id: 'ys-step-4',
          parentId: 'ys-step-3',
          title: '解出波长',
          latex: `${symTex('lambda', 'field', '\\lambda')} = \\frac{${symTex('dx', 'field', '\\Delta x')}\\,${symTex('d', 'neutral', 'd')}}{${symTex('L', 'neutral', 'L')}} = \\frac{${symTex('a', 'neutral', 'a')}\\,${symTex('d', 'neutral', 'd')}}{${symTex('N', 'neutral', 'N')}\\,${symTex('L', 'neutral', 'L')}}`,
          condition: 'λ、d、L、Δx 全部换算成 m 再代入，结果换回 nm',
          cueWords: ['波长', '单位换算', '数量级'],
          explanation: 'λ=Δx·d/L；数量级自检：550 nm、0.30 mm、1.00 m → Δx≈1.83 mm，算出米级必是单位错。'
        }
      ],
      causalRules: [
        {
          paramKey: 'wavelength',
          effects: { lambda: 'up', dx: 'up', a: 'up', d: 'invariant', L: 'invariant', N: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'λ 增大：Δx=λL/d 正比增大，条纹变疏、颜色向红端移动；同一 N 下总读数 a 增大。'
              : 'λ 减小：条纹变密、颜色向紫端移动；Δx 与 a 正比减小。'
        },
        {
          paramKey: 'dMm',
          effects: { d: 'up', dx: 'down', a: 'down', lambda: 'invariant', L: 'invariant', N: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'd 增大：Δx∝1/d 减小，条纹变密；密到分辨不开时干涉图样抹平。'
              : 'd 减小：条纹变疏，视场内条纹数减少；d→0 时退化为单缝照明。'
        },
        {
          paramKey: 'Lm',
          effects: { L: 'up', dx: 'up', a: 'up', lambda: 'invariant', d: 'invariant', N: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'L 增大：Δx∝L 增大，条纹变疏（放大效应），但条纹亮度下降。'
              : 'L 减小：条纹变密，读数相对误差增大；L 必须远大于 d 才满足近轴近似。'
        },
        {
          paramKey: 'fringeN',
          effects: { N: 'up', a: 'up', dx: 'invariant', lambda: 'invariant', d: 'invariant', L: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'N 增大：总读数 a=N·Δx 增大，读数误差被除以 N，Δx 与 λ 的测量更准——但 Δx 本身不变。'
              : 'N 减小：累积放大效应减弱，单次读数误差占比增大；N=1 即直接量一个间距，误差最大。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '调光路，看清条纹',
        detail: '光源→滤光片→单缝→双缝→屏（目镜），单缝双缝平行、中心共轴；调出清晰明暗相间条纹。d 用标称值，L 用米尺测双缝到屏距离。'
      },
      {
        step: '02',
        title: '目镜跨 N 间距读数',
        detail: '十字丝对准第 1 条亮纹读 x₁（主尺+鼓轮×0.01 mm，估读一位），单向转鼓轮对准第 N+1 条读 x₂；a=x₂−x₁，Δx=a/N。单向旋转防空程误差。'
      },
      {
        step: '03',
        title: '统一单位算 λ',
        detail: 'λ=Δx·d/L=a·d/(N·L)，全部换算 m 代入，结果换 nm。数量级自检：可见光 λ 必在 400–700 nm，Δx 必在毫米级。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-ys-1',
        symbolKey: 'N',
        title: '数亮纹当数间距',
        detail: 'N 条亮纹之间是 N−1 个间距；本实验从第 1 条到第 N+1 条跨 N 个间距，a=N·Δx。把间距数错一个，λ 直接偏一个比例。'
      },
      {
        id: 'pf-ys-2',
        symbolKey: 'lambda',
        title: '单位链混乱',
        detail: 'λ(nm)=10⁻⁹ m、d(mm)=10⁻³ m、Δx(mm)=10⁻³ m、L(m)；代入前统一 m。常见错误：d 用 mm 直接代入使 λ 差 10³ 倍。'
      },
      {
        id: 'pf-ys-3',
        symbolKey: 'a',
        title: '只量一个间距、鼓轮双向转',
        detail: '单间距读数误差大，应跨多个间距累积；鼓轮反向旋转有空程（螺纹间隙），必须单向逼近读数，否则 x₂−x₁ 失真。'
      }
    ],
    variants: [
      {
        id: 'var-ys-spacing',
        title: '变式 1：条纹间距与累积读数',
        sourceTag: '高考实验高频',
        prompt:
          'λ=550 nm，双缝间距 d=0.30 mm，缝屏距 L=1.00 m。求 Δx；若测微目镜跨 N=3 个间距，总读数差 a 为多少？',
        options: ['Δx≈1.83 mm，a≈5.50 mm', 'Δx≈1.83 mm，a≈1.83 mm', 'Δx≈0.18 mm，a≈0.55 mm', 'Δx≈18.3 mm，a≈55.0 mm'],
        correctIndex: 0,
        solution:
          'Δx=λL/d=5.5×10⁻⁷×1.00/(3.0×10⁻⁴)≈1.83×10⁻³ m=1.83 mm；a=N·Δx=3×1.83≈5.50 mm。0.18 mm 是 d 单位错（当 3 mm），18.3 mm 是 d 当 0.03 mm。',
        canvasPreset: { wavelength: 550, dMm: 0.3, Lm: 1, fringeN: 3 },
        presetLabel: 'λ=550 nm, d=0.30 mm, L=1.00 m, N=3'
      },
      {
        id: 'var-ys-wavelength',
        title: '变式 2：由读数反推波长',
        sourceTag: '数据处理变式',
        prompt:
          'd=0.50 mm、L=1.00 m，目镜跨 N=4 个间距读得 a=4.40 mm。求光波波长并判断颜色区域。',
        options: ['550 nm，绿光', '660 nm，红光', '440 nm，蓝光', '275 nm，紫外'],
        correctIndex: 0,
        solution:
          'Δx=a/N=4.40/4=1.10 mm；λ=Δx·d/L=1.10×10⁻³×5.0×10⁻⁴/1.00=5.5×10⁻⁷ m=550 nm，绿光。660 nm 是漏除 N 的错误（a 当 Δx）。',
        canvasPreset: { wavelength: 550, dMm: 0.5, Lm: 1, fringeN: 4 },
        presetLabel: 'λ=550 nm, d=0.50 mm, L=1.00 m, N=4'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第一册 第四章 光（实验：用双缝干涉测量光的波长）',
        requirement: 'core',
        note: '人教版在光的干涉后安排该实验，Δx=λL/d 与测微目镜读数是高考光学实验核心。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第一册 第5章 光的干涉与衍射（实验：用双缝干涉测量光的波长）',
        requirement: 'core',
        note: '鲁科版强调累积测量与误差分析，单位换算为高频失分点。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第一册 第四章 光（实验：用双缝干涉测量光的波长）',
        requirement: 'core',
        note: '粤教版注重光路调节与条纹计数，常以读数图设问。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第一册 第五章 光的波动性（学生实验：用双缝干涉测量光的波长）',
        requirement: 'core',
        note: '沪科版把实验与波动说历史衔接，突出杨氏实验的判决意义。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第一册 第四章 光（实验：用双缝干涉测量光的波长）',
        requirement: 'core',
        note: '教科版以探究活动展开，Δx 公式推导与数据处理为高频设问。'
      }
    },
    defaultBookSummary:
      '高中人教版选择性必修第一册第四章学生实验；五套高中教材均以双缝干涉测波长，Δx=λL/d 与累积测量为共同核心'
  }
};

export const EXP_SENIOR_ATOMS: KnowledgeAtom[] = [
  EXP_TICKER_TAPE_ACCEL_ATOM,
  EXP_NEWTON_SECOND_CART_ATOM,
  EXP_FORCE_PARALLELOGRAM_ATOM,
  EXP_HOOKE_SPRING_ATOM,
  EXP_METAL_RESISTIVITY_ATOM,
  EXP_BATTERY_EMF_INTERNAL_ATOM,
  EXP_GLASS_REFRACTION_ATOM,
  EXP_YOUNG_SLIT_MEASURE_ATOM
];