import type { KnowledgeAtom } from '../types/lagrange';
import { symTex } from '../lib/semantic';

/* ------------------------------------------------------------------ *
 * 3 个双宇宙标杆知识原子的活公式（所有物理符号统一用 symTex 打标，
 * 使 KaTeX 节点 data-sym 与 Canvas 矢量 key 双向高亮）。
 * ------------------------------------------------------------------ */

const projectilePrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('t', 'kinematics', 't')} &= \\sqrt{\\frac{2${symTex('h', 'neutral', 'h')}}{${symTex('g', 'acceleration', 'g')}}},\\qquad ${symTex('x', 'kinematics', 'x')} = ${symTex('v0', 'kinematics', 'v_0')}${symTex('t', 'kinematics', 't')} = ${symTex('v0', 'kinematics', 'v_0')}\\sqrt{\\frac{2${symTex('h', 'neutral', 'h')}}{${symTex('g', 'acceleration', 'g')}}}\\\\[4pt]`,
  `${symTex('vy', 'kinematics', 'v_y')} &= ${symTex('g', 'acceleration', 'g')}${symTex('t', 'kinematics', 't')},\\qquad ${symTex('v', 'kinematics', 'v')} = \\sqrt{${symTex('v0', 'kinematics', 'v_0')}^{2}+2${symTex('g', 'acceleration', 'g')}${symTex('h', 'neutral', 'h')}}`,
  '\\end{aligned}'
].join('\n');

const pendulumPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('T', 'kinematics', 'T')} &= 2\\pi\\sqrt{\\frac{${symTex('L', 'neutral', 'L')}}{${symTex('g', 'acceleration', 'g')}}},\\qquad ${symTex('omega', 'kinematics', '\\omega')} = \\frac{2\\pi}{${symTex('T', 'kinematics', 'T')}} = \\sqrt{\\frac{${symTex('g', 'acceleration', 'g')}}{${symTex('L', 'neutral', 'L')}}}\\\\[4pt]`,
  `${symTex('x', 'kinematics', 'x')} &= ${symTex('A', 'kinematics', 'A')}\\cos\\!\\big(${symTex('omega', 'kinematics', '\\omega')}${symTex('t', 'kinematics', 't')}\\big)`,
  '\\end{aligned}'
].join('\n');

const emRodPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('E', 'energy', 'E')} &= ${symTex('B', 'field', 'B')}\\,${symTex('L', 'neutral', 'L')}\\,${symTex('v', 'kinematics', 'v')}\\\\[2pt]`,
  `${symTex('I', 'field', 'I')} &= \\frac{${symTex('E', 'energy', 'E')}}{${symTex('R', 'neutral', 'R')}},\\qquad ${symTex('F', 'force', 'F')} = \\frac{${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}${symTex('v', 'kinematics', 'v')}}{${symTex('R', 'neutral', 'R')}},\\qquad ${symTex('P', 'energy', 'P')} = \\frac{${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('R', 'neutral', 'R')}}\\\\[2pt]`,
  `${symTex('vm', 'kinematics', 'v_m')} &= \\frac{${symTex('F0', 'force', 'F_0')}${symTex('R', 'neutral', 'R')}}{${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}}`,
  '\\end{aligned}'
].join('\n');

/* ------------------------------------------------------------------ *
 * 原子 1：平抛与引力抛体
 * ------------------------------------------------------------------ */

const PROJECTILE_ATOM: KnowledgeAtom = {
  id: 'projectile-gravity',
  code: 'LAG-MECH-01',
  title: '平抛与引力抛体',
  enTitle: 'Projectile Motion & Gravitational Throw',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1638,
  yearLabel: '1638',
  figureIds: ['galileo', 'newton', 'mozi', 'noether'],
  labId: 'projectile-gravity',
  labKind: '2d',
  params: [
    {
      key: 'v0',
      label: '水平初速度 v₀',
      symbolKey: 'v0',
      role: 'kinematics',
      min: 5,
      max: 30,
      step: 1,
      defaultValue: 15,
      unit: 'm/s',
      digits: 0
    },
    {
      key: 'h',
      label: '抛出高度 h',
      symbolKey: 'h',
      role: 'neutral',
      min: 5,
      max: 80,
      step: 1,
      defaultValue: 20,
      unit: 'm',
      digits: 0
    },
    {
      key: 'g',
      label: '重力加速度 g',
      symbolKey: 'g',
      role: 'acceleration',
      min: 1.6,
      max: 20,
      step: 0.1,
      defaultValue: 10,
      unit: 'm/s²',
      digits: 1
    }
  ],
  prerequisites: ['uniform-motion', 'free-fall', 'motion-composition'],
  leadsTo: ['circular-motion', 'gravitation'],
  planetA: {
    l0WonderCaption:
      '轻轻推出一颗小球，它却画出一道弧线——原来「水平前进」和「竖直下落」可以互不打扰地同时发生。',
    l0PlayPrompt: '拖一拖初速度 v₀ 和高度 h，看小球的落点怎么移动。',
    l1StoryTitle: '从伽利略的抛体到牛顿的月亮',
    l1Narrative:
      '1638 年，伽利略在《关于两门新科学的对话》中把抛体运动拆成两件互不干扰的事：水平方向匀速前进，竖直方向自由下落。二者叠加，轨迹就是一条抛物线。近半个世纪后，牛顿在《原理》中进一步指出：若把石头抛得足够快，它下落的弧线会与地球曲率相合，于是「落地」变成「绕地」。同一套引力抛体语言，既描述操场上的铅球，也描述月球与嫦娥返回器的再入轨迹。',
    l2University:
      '在匀强引力场近似下，以抛出点为原点、水平向右为 x 轴、竖直向下为 y 轴，有 x=v₀t、y=½gt²。消去 t 得轨迹 y=(g/2v₀²)x²，是抛物线；飞行时间 t=√(2h/g) 只由竖直高度与 g 决定，水平射程 x_max=v₀√(2h/g) 才与 v₀ 成正比。落地速度由机械能守恒或分量合成给出 v=√(v₀²+2gh)，方向 tanθ=v_y/v₀。从分析力学看，这是均匀势场 V=mg y 下的欧拉—拉格朗日方程；从广义相对论看，自由落体是弯曲时空中的测地线，平抛抛物线只是弱场低速、小射程下的局部近似。',
    l2Equations: [
      {
        label: '水平与竖直分运动',
        latex: 'x=v_0 t,\\qquad y=\\tfrac{1}{2}gt^{2}',
        note: '两方向独立：水平匀速、竖直匀加速。'
      },
      {
        label: '飞行时间与水平射程',
        latex: 't=\\sqrt{\\frac{2h}{g}},\\qquad x_{\\max}=v_0\\sqrt{\\frac{2h}{g}}',
        note: '时间只由 h、g 决定；射程再乘上 v₀。'
      },
      {
        label: '轨迹方程与落地速度',
        latex: 'y=\\frac{g}{2v_0^{2}}x^{2},\\qquad v=\\sqrt{v_0^{2}+2gh}',
        note: '轨迹是抛物线；落地速度必须做矢量合成。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-proj-galileo',
        title: '伽利略的「运动合成」',
        body: '伽利略用斜面「稀释重力」测匀加速规律，再设想物体同时参与水平匀速与竖直加速运动，首次把曲线运动化归为直线运动。',
        figureId: 'galileo'
      },
      {
        id: 'sn-proj-newton',
        title: '牛顿的方位思考：从抛体到轨道',
        body: '《原理》中的「牛顿炮」思想实验说明：抛体落地只是速度不够大；当水平速度与地球曲率匹配，抛体就变成环绕轨道。',
        figureId: 'newton'
      },
      {
        id: 'sn-proj-noether',
        title: '为什么时间与能量守恒能登场',
        body: '把高度写成重力势能 mg h，平抛中的机械能守恒正是引力场时间平移对称性的体现（诺特定理）。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '球面极限退化：球面引力 → 平直重力场抛物线',
      parameterLabel: '射程与地球半径之比 x / R_E → 0',
      fromEquation: '\\ddot{\\mathbf r}=-\\frac{GM}{r^{3}}\\mathbf r',
      toEquation: 'y=\\frac{g}{2v_0^{2}}x^{2},\\qquad g=\\frac{GM}{R_E^{2}}',
      explanation:
        '当水平射程远小于地球半径时，引力方向近似保持竖直向下、大小近似常量 g=GM/R_E²，球面中心引力问题局部退化为匀强重力场中的平抛抛物线；若射程可与地球半径相比，就必须回到中心力场/轨道方程，不能再用平面抛物线。'
    },
    l3Frontier:
      '平抛是作用量原理在均匀引力场中的最简解：拉格朗日量 L=½m(ẋ²+ẏ²)−mgy 给出匀速水平与匀加速竖直。更深处，等效原理把「引力」局域地消去为自由落体惯性系，而广义相对论把天体运动写成时空度规下的测地线；牛顿抛体只是弱场、低速、小射程的极限。2024 年嫦娥六号月背采样返回采用半弹道跳跃式再入，2024—2026 年可重复使用火箭的垂直回收制导，都是引力场中抛体/轨道动力学在工程边界上的延伸。',
    l3References: [
      {
        citation: 'Galileo Galilei, Discourses and Mathematical Demonstrations Relating to Two New Sciences',
        year: '1638',
        insight: '以斜面实验与运动合成确立落体与抛体的数学描述。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '万有引力与运动定律把地面抛体与天体轨道纳入同一框架。'
      },
      {
        citation: '中国探月工程：嫦娥六号月背采样返回任务',
        year: '2024',
        insight: '半弹道跳跃式再入体现引力抛体与再入走廊控制的工程极限。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修二 · 抛体运动',
    modelTypeTag: '经典高频模型',
    plainSummary:
      '平抛就是「水平匀速 + 竖直自由落体」两件事同时发生、互不干扰：先用高度 h 求出落地时间 t，再用 v₀ 乘时间得水平射程。',
    livingFormula: {
      id: 'lf-projectile-gravity',
      name: '平抛运动活公式',
      primaryLatex: projectilePrimaryLatex,
      conditionBadge: '不计空气阻力 · 匀强重力场 · 初速度水平',
      symbols: [
        {
          key: 'v0',
          latex: 'v_0',
          name: '水平初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿水平抛出方向为正，本题取向右为正',
          examPitfall: '平抛初速度只有水平分量，不能把 v₀ 当成落地合速度。',
          canvasTargetHint: '小球初速度箭头与参数滑块'
        },
        {
          key: 'h',
          latex: 'h',
          name: '抛出点高度',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '抛出点到落地点的竖直高度差，h>0',
          examPitfall: 'h 是竖直高度差，不是轨迹长度；时间公式只用 h。',
          canvasTargetHint: '抛出点与地面的竖直高度标尺'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力加速度',
          unit: 'm/s²',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '竖直向下为正；未注明时按题目取 10 或 9.8 m/s²',
          examPitfall: '不同星球/高度 g 不同，题目给 10 时不要代 9.8。',
          canvasTargetHint: '竖直向下的重力矢量 g'
        },
        {
          key: 't',
          latex: 't',
          name: '运动时间',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '从抛出到落地（或球心落至地面）的总时间',
          examPitfall: 't=√(2h/g) 只由 h、g 决定，与 v₀ 无关。',
          canvasTargetHint: '轨迹进度与落地时刻标记'
        },
        {
          key: 'x',
          latex: 'x',
          name: '水平位移（射程）',
          unit: 'm',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿初速度方向为正，落点在抛出点正前方',
          examPitfall: '求水平距离时不要混入竖直高度 h。',
          canvasTargetHint: '地面水平射程双箭头标尺'
        },
        {
          key: 'vy',
          latex: 'v_y',
          name: '落地竖直分速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '竖直向下为正',
          examPitfall: '落地合速度不是 v_y，需与 v₀ 矢量合成。',
          canvasTargetHint: '小球竖直速度分量箭头'
        },
        {
          key: 'v',
          latex: 'v',
          name: '落地合速度大小',
          unit: 'm/s',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '速度大小非负',
          examPitfall: 'v=√(v₀²+2gh)，不能错写成 v₀+gt。',
          canvasTargetHint: '速度合成三角与合速度矢量'
        }
      ],
      derivationChain: [
        {
          id: 'proj-step-1',
          title: '竖直方向求飞行时间',
          latex: `${symTex('t', 'kinematics', 't')}=\\sqrt{\\frac{2${symTex('h', 'neutral', 'h')}}{${symTex('g', 'acceleration', 'g')}}}`,
          condition: '初速度水平（竖直初速为 0）、不计空气阻力、g 视为常量',
          cueWords: ['求时间', '落地时间', '飞行时间'],
          explanation: '竖直方向是自由落体，高度 h 决定一切，与水平初速度无关。'
        },
        {
          id: 'proj-step-2',
          parentId: 'proj-step-1',
          title: '水平方向求射程',
          latex: `${symTex('x', 'kinematics', 'x')}=${symTex('v0', 'kinematics', 'v_0')}${symTex('t', 'kinematics', 't')}=${symTex('v0', 'kinematics', 'v_0')}\\sqrt{\\frac{2${symTex('h', 'neutral', 'h')}}{${symTex('g', 'acceleration', 'g')}}}`,
          condition: '水平方向不受力，做匀速直线运动',
          cueWords: ['求射程', '水平距离', '落点位置'],
          explanation: '把第一步得到的时间代入水平匀速运动 x=v₀t。'
        },
        {
          id: 'proj-step-3',
          parentId: 'proj-step-1',
          title: '求落地竖直分速度',
          latex: `${symTex('vy', 'kinematics', 'v_y')}=${symTex('g', 'acceleration', 'g')}${symTex('t', 'kinematics', 't')}=\\sqrt{2${symTex('g', 'acceleration', 'g')}${symTex('h', 'neutral', 'h')}}`,
          condition: '竖直方向匀加速，初速度为 0',
          cueWords: ['落地速度', '竖直分速度', '末速度'],
          explanation: '由 v_y=gt 或 v_y²=2gh 求竖直分量。'
        },
        {
          id: 'proj-step-4',
          parentId: 'proj-step-2',
          title: '合成落地速度',
          latex: `${symTex('v', 'kinematics', 'v')}=\\sqrt{${symTex('v0', 'kinematics', 'v_0')}^{2}+${symTex('vy', 'kinematics', 'v_y')}^{2}}=\\sqrt{${symTex('v0', 'kinematics', 'v_0')}^{2}+2${symTex('g', 'acceleration', 'g')}${symTex('h', 'neutral', 'h')}}`,
          condition: '速度矢量合成；方向 tanθ=v_y/v₀',
          cueWords: ['合速度', '速度大小', '与水平方向夹角'],
          explanation: '水平分速度仍是 v₀，竖直分速度为 v_y，二者垂直合成。'
        },
        {
          id: 'proj-step-5',
          parentId: 'proj-step-2',
          title: '消去时间得轨迹方程',
          latex: `y=\\frac{${symTex('g', 'acceleration', 'g')}}{2${symTex('v0', 'kinematics', 'v_0')}^{2}}x^{2}`,
          condition: '以抛出点为原点、水平为 x 轴、竖直向下为 y 轴',
          cueWords: ['轨迹方程', '抛物线', '证明轨迹'],
          explanation: '由 x=v₀t 得 t=x/v₀，代入 y=½gt² 即得抛物线。'
        }
      ],
      causalRules: [
        {
          paramKey: 'v0',
          effects: { v0: 'up', x: 'up', t: 'invariant', vy: 'invariant', v: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'v₀ 增大：水平射程 x 变长，飞行时间 t 与竖直分速度不变，落地合速度 v 变大。'
              : 'v₀ 减小：水平射程 x 变短，飞行时间 t 与竖直分速度不变，落地合速度 v 变小。'
        },
        {
          paramKey: 'h',
          effects: { h: 'up', t: 'up', x: 'up', vy: 'up', v: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'h 增大：飞行时间 t 变长、射程 x 变远，落地竖直分速度 v_y 与合速度 v 都变大。'
              : 'h 减小：飞行时间 t 变短、射程 x 变近，落地竖直分速度 v_y 与合速度 v 都变小。'
        },
        {
          paramKey: 'g',
          effects: { g: 'up', t: 'down', x: 'down', vy: 'up', v: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'g 增大：下落更快，飞行时间 t 变短、射程 x 变近，但落地竖直分速度与合速度变大。'
              : 'g 减小：下落变慢，飞行时间 t 变长、射程 x 变远，落地竖直分速度与合速度变小。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '拆分方向',
        detail: '水平方向不受力做匀速直线运动 x=v₀t；竖直方向只受重力做自由落体运动 y=½gt²，两方向独立。'
      },
      {
        step: '02',
        title: '先定时间',
        detail: '由 h=½gt² 求总时间 t=√(2h/g)，这是连接水平与竖直两个方向的桥梁。'
      },
      {
        step: '03',
        title: '再合成求量',
        detail: '射程 x=v₀t，落地竖直速度 v_y=gt，合速度 v=√(v₀²+v_y²)，方向 tanθ=v_y/v₀。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-proj-1',
        symbolKey: 't',
        title: '误把 v₀ 当成落地速度或让 v₀ 影响时间',
        detail: '平抛初速度只有水平分量；飞行时间由高度 h 和 g 唯一决定，与 v₀ 无关。'
      },
      {
        id: 'pf-proj-2',
        symbolKey: 'h',
        title: '高度 h 与轨迹长度混淆',
        detail: '时间公式中的 h 是抛出点与落地点的高度差，不是小球实际走过的弧长。'
      },
      {
        id: 'pf-proj-3',
        symbolKey: 'g',
        title: 'g 的方向与取值不稳定',
        detail: '建立向下为正的坐标系后竖直位移和速度均取正；不同星球、不同高度要换用对应 g。'
      }
    ],
    variants: [
      {
        id: 'var-proj-building',
        title: '变式 1：从高楼水平抛出的落地速度',
        sourceTag: '高一衔接高频',
        prompt:
          '小球从 h=20 m 高处以 v₀=15 m/s 水平抛出，取 g=10 m/s²，不计空气阻力。求落地时间、水平射程和落地速度大小。',
        options: [
          't=2 s，x=30 m，v=25 m/s',
          't=2 s，x=30 m，v=20 m/s',
          't=4 s，x=60 m，v=25 m/s',
          't=2 s，x=15 m，v=25 m/s'
        ],
        correctIndex: 0,
        solution:
          't=√(2h/g)=√(2×20/10)=2 s；x=v₀t=15×2=30 m；v=√(v₀²+2gh)=√(225+400)=25 m/s。',
        canvasPreset: { v0: 15, h: 20, g: 10 },
        presetLabel: 'v₀=15 m/s, h=20 m, g=10 m/s²'
      },
      {
        id: 'var-proj-moon',
        title: '变式 2：月球表面平抛',
        sourceTag: '跨情境变式',
        prompt:
          '在月球表面（g=1.6 m/s²）从 h=20 m 处以 v₀=10 m/s 水平抛出一物，不计月面起伏与空气阻力。求落月时间与水平射程。',
        options: ['t=5 s，x=50 m', 't=2 s，x=20 m', 't=5 s，x=10 m', 't=3.54 s，x=35.4 m'],
        correctIndex: 0,
        solution: 't=√(2h/g)=√(40/1.6)=5 s；x=v₀t=10×5=50 m。',
        canvasPreset: { v0: 10, h: 20, g: 1.6 },
        presetLabel: 'v₀=10 m/s, h=20 m, g=1.6 m/s²'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: false,
        requirement: 'omitted',
        note: '初中只定性认识机械运动与速度，平抛的定量分解在高中必修二。'
      },
      'junior-hk': {
        included: false,
        requirement: 'omitted',
        note: '初中沪科版未单列平抛定量，可作运动合成拓展阅读。'
      },
      'junior-sk': {
        included: false,
        requirement: 'omitted',
        note: '初中苏科版未单列平抛定量，高中必修二系统学习。'
      },
      'junior-bnu': {
        included: false,
        requirement: 'omitted',
        note: '初中北师大版强调运动与力定性，平抛属高中必修二内容。'
      },
      'junior-jk': {
        included: false,
        requirement: 'omitted',
        note: '初中教科版未单列平抛定量，先在高中必修一掌握匀变速运动。'
      },
      'junior-hy': {
        included: false,
        requirement: 'omitted',
        note: '初中沪粤版未单列平抛定量，运动合成与分解在高中展开。'
      },
      'senior-pep2019': {
        included: true,
        book: '必修第二册 第五章 抛体运动',
        requirement: 'core',
        note: '先学运动的合成与分解，再以平抛为必做实验模型。'
      },
      'senior-lk': {
        included: true,
        book: '必修第二册 第2章 抛体运动',
        requirement: 'core',
        note: '平抛为核心，斜抛作为拓展情境。'
      },
      'senior-yj': {
        included: true,
        book: '必修第二册 第1章 抛体运动',
        requirement: 'core',
        note: '以分运动独立性为主线，常与斜面/圆周情境结合。'
      },
      'senior-hk': {
        included: true,
        book: '必修第二册 第2章 抛体运动',
        requirement: 'core',
        note: '重视实验探究平抛运动特点。'
      },
      'senior-jk': {
        included: true,
        book: '必修第二册 第1章 抛体运动',
        requirement: 'core',
        note: '斜抛标为选学，平抛为必学与实验重点。'
      }
    },
    defaultBookSummary: '高中人教版必修第二册第五章；初中阶段仅作运动合成与匀速运动的定性铺垫'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 2：简谐振动与单摆
 * ------------------------------------------------------------------ */

const PENDULUM_ATOM: KnowledgeAtom = {
  id: 'harmonic-pendulum',
  code: 'LAG-MECH-02',
  title: '简谐振动与单摆',
  enTitle: 'Simple Harmonic Motion & Pendulum',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1638,
  yearLabel: '1638',
  figureIds: ['galileo', 'newton', 'lagrange', 'noether'],
  labId: 'harmonic-pendulum',
  labKind: '2d',
  params: [
    {
      key: 'A',
      label: '振幅角 A',
      symbolKey: 'A',
      role: 'kinematics',
      min: 2,
      max: 20,
      step: 1,
      defaultValue: 8,
      unit: '°',
      digits: 0
    },
    {
      key: 'L',
      label: '摆长 L',
      symbolKey: 'L',
      role: 'neutral',
      min: 0.2,
      max: 3,
      step: 0.05,
      defaultValue: 1,
      unit: 'm',
      digits: 2
    },
    {
      key: 'g',
      label: '重力加速度 g',
      symbolKey: 'g',
      role: 'acceleration',
      min: 1.6,
      max: 20,
      step: 0.1,
      defaultValue: 9.8,
      unit: 'm/s²',
      digits: 1
    }
  ],
  prerequisites: ['newton-laws', 'restoring-force', 'hookes-law'],
  leadsTo: ['wave-vibration-dual', 'resonance'],
  planetA: {
    l0WonderCaption:
      '摆动的小球不管摆得高还是低，小角下往返一次的时间几乎一样——这就是摆钟能够计时的秘密。',
    l0PlayPrompt: '拖一拖摆长 L，看摆锤晃得更慢还是更快。',
    l1StoryTitle: '伽利略的摆与「等时性」',
    l1Narrative:
      '传说 1583 年伽利略在比萨教堂观察吊灯摆动，发现小角摆动无论幅度大小，往返一次的时间几乎相同。后来惠更斯把摆用于摆钟，物理学家又用单摆测量当地重力加速度。为什么周期与振幅无关？因为小角下回复力与位移成正比，正弦形状的轨迹在时间上采样为余弦——这正是「简谐」二字的意义。',
    l2University:
      '简谐运动由线性回复力 F=−kx 定义，微分方程为 ẍ+ω²x=0，解为 x=A cos(ωt+φ)，ω=√(k/m)。单摆沿切向的回复力为 −mg sinθ；当最大摆角 θ_max 很小（sinθ≈θ）时，化为 F≈−(mg/L)x，等效劲度 k=mg/L，于是 ω=√(g/L)、T=2π√(L/g)。周期只依赖摆长与当地重力加速度，与振幅、摆球质量无关；大角时 sinθ<θ，实际周期会随振幅增大而变长，需要椭圆积分修正。',
    l2Equations: [
      {
        label: '简谐运动微分方程与位移',
        latex: '\\ddot{x}+\\omega^{2}x=0,\\qquad x=A\\cos(\\omega t+\\varphi)',
        note: '回复力与位移成正比且反向；ω 由系统本身决定。'
      },
      {
        label: '单摆周期（小角）',
        latex: 'T=2\\pi\\sqrt{\\frac{L}{g}}',
        note: '只与摆长 L 和当地 g 有关，与振幅 A、质量 m 无关。'
      },
      {
        label: '单摆回复力与等效劲度',
        latex: 'F=-\\frac{mg}{L}x,\\qquad k=\\frac{mg}{L}',
        note: '仅当 θ≲5°（约 0.1 rad）时 sinθ≈θ 成立。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-pend-galileo',
        title: '等时性不是「任意振幅都严格成立」',
        body: '伽利略观察到的等时性是小角近似；摆角越大，周期越长。中学题目默认小角，若题目给出大角则不能直接套 T=2π√(L/g)。',
        figureId: 'galileo'
      },
      {
        id: 'sn-pend-lagrange',
        title: '拉格朗日量与谐振子',
        body: '把摆角 θ 看作广义坐标，小角拉格朗日量 L=½mL²θ̇²−½mgLθ²，直接给出简谐方程与 ω=√(g/L)。',
        figureId: 'lagrange'
      },
      {
        id: 'sn-pend-noether',
        title: '时间平移对称性与能量守恒',
        body: '单摆的拉格朗日量不显含时间，按诺特定理对应能量守恒；动能与势能不断交换但总和不变。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '小角极限：非线性单摆 → 简谐振动',
      parameterLabel: '最大摆角 A（rad），sinθ ≈ θ',
      fromEquation: '\\ddot{\\theta}+\\frac{g}{L}\\sin\\theta=0',
      toEquation: '\\ddot{\\theta}+\\frac{g}{L}\\theta=0,\\qquad T=2\\pi\\sqrt{\\frac{L}{g}}',
      explanation:
        '当最大摆角 A 足够小时（通常 A≤5° 或约 0.1 rad），泰勒展开 sinθ=θ−θ³/6+… 中高阶项可忽略，非线性方程线性化为简谐方程，周期与振幅无关；当 A 增大到 20° 以上时，θ³ 项不可忽略，周期随振幅增大而变长。'
    },
    l3Frontier:
      '谐振子是经典力学与量子场论共同的「原子模型」：经典单摆的小角极限是一条二次势阱，量子化后得到等间距能级 E_n=(n+½)ħω，成为量子光学、超导量子比特与引力波探测器悬挂隔振的公共语言。诺特定理把时间平移对称性对应到能量守恒，而拉格朗日/哈密顿力学则把单摆纳入作用量框架。2024—2026 年的精密测量与量子传感（如光晶格钟、超导电路量子比特）仍在不断检验与利用这些谐振子原理。',
    l3References: [
      {
        citation: 'Galileo Galilei, Discourses and Mathematical Demonstrations Relating to Two New Sciences',
        year: '1638',
        insight: '记录摆的等时性观察与斜面实验方法。'
      },
      {
        citation: 'Christiaan Huygens, Horologium Oscillatorium',
        year: '1673',
        insight: '把摆的几何与周期理论用于精密摆钟，并讨论单摆周期与摆长的关系。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '时间平移对称性对应能量守恒，为谐振子作用量表述提供对称性根据。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第一册 · 机械振动',
    modelTypeTag: '简谐模型 · 实验高频',
    plainSummary:
      '单摆周期只记 T=2π√(L/g)：摆长越长摆得越慢，重力加速度越大摆得越快；小角近似下，摆球多重、摆角多大都不影响周期。',
    livingFormula: {
      id: 'lf-harmonic-pendulum',
      name: '单摆周期活公式',
      primaryLatex: pendulumPrimaryLatex,
      conditionBadge: '小角近似 θ≤5° · 细线不可伸长 · 摆球视为质点',
      symbols: [
        {
          key: 'A',
          latex: 'A',
          name: '振幅（最大摆角）',
          unit: '°',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '取摆角绝对值，小角范围 2°–20°（理想简谐约 ≤5°）',
          examPitfall: '小角下单摆周期 T 与振幅 A 无关，不要把 A 代进周期公式。',
          canvasTargetHint: '最大摆角扇区与振幅弧线'
        },
        {
          key: 'L',
          latex: 'L',
          name: '摆长（悬点到摆球球心）',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '沿悬线方向长度，L>0',
          examPitfall: '摆长 = 细线长 + 摆球半径，不能只量线长。',
          canvasTargetHint: '悬点到摆锤球心的摆线长度'
        },
        {
          key: 'g',
          latex: 'g',
          name: '当地重力加速度',
          unit: 'm/s²',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '竖直向下为正',
          examPitfall: '单摆测 g 用 g=4π²L/T²；不同星球、海拔的 g 不同。',
          canvasTargetHint: '摆锤上竖直向下的重力矢量'
        },
        {
          key: 'T',
          latex: 'T',
          name: '周期',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '完成一次全振动的时间，恒正',
          examPitfall: '一次全振动是「同向过平衡位置到下一次同向过平衡位置」，不是半个周期。',
          canvasTargetHint: '底部周期时间轴与完整往复标记'
        },
        {
          key: 'omega',
          latex: '\\omega',
          name: '角频率',
          unit: 'rad/s',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'ω=2π/T，取正值',
          examPitfall: 'ω 是相位变化率，不是摆锤瞬时角速度。',
          canvasTargetHint: '悬点相位角弧线'
        },
        {
          key: 't',
          latex: 't',
          name: '时间',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '从最大摆角处释放时 t=0',
          examPitfall: '若从平衡位置开始计时，初相应取 π/2，表达式要换 sin 或加相位。',
          canvasTargetHint: '画布时间读数与相位进度'
        },
        {
          key: 'x',
          latex: 'x',
          name: '摆锤切向位移',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '相对平衡位置向右为正',
          examPitfall: 'x 是相对平衡位置的位移，不是摆长 L；小角时 x≈Lθ。',
          canvasTargetHint: '平衡虚线与摆锤之间的切向位移箭头'
        }
      ],
      derivationChain: [
        {
          id: 'pend-step-1',
          title: '写出切向回复力',
          latex: `${symTex('F', 'force', 'F')} = -m${symTex('g', 'acceleration', 'g')}\\sin\\theta`,
          condition: '摆球视为质点、悬线不可伸长、忽略阻力',
          cueWords: ['回复力', '切向受力', '为什么是简谐'],
          explanation: '重力沿切向的分量提供回复力，方向总指向平衡位置。'
        },
        {
          id: 'pend-step-2',
          parentId: 'pend-step-1',
          title: '小角近似化为线性回复力',
          latex: `${symTex('F', 'force', 'F')} \\approx -\\frac{m${symTex('g', 'acceleration', 'g')}}{${symTex('L', 'neutral', 'L')}}${symTex('x', 'kinematics', 'x')},\\qquad k=\\frac{m${symTex('g', 'acceleration', 'g')}}{${symTex('L', 'neutral', 'L')}}`,
          condition: 'θ≤5° 时 sinθ≈θ≈x/L',
          cueWords: ['小角近似', '等效劲度', '简谐条件'],
          explanation: '回复力与切向位移 x 成正比且反向，等效劲度 k=mg/L。'
        },
        {
          id: 'pend-step-3',
          parentId: 'pend-step-2',
          title: '代入简谐周期通式',
          latex: `${symTex('T', 'kinematics', 'T')}=2\\pi\\sqrt{\\frac{m}{k}}=2\\pi\\sqrt{\\frac{${symTex('L', 'neutral', 'L')}}{${symTex('g', 'acceleration', 'g')}}}`,
          condition: '简谐周期通式 T=2π√(m/k)',
          cueWords: ['求周期', '周期公式', '摆钟'],
          explanation: '质量 m 恰好消去，周期只含摆长 L 与重力加速度 g。'
        },
        {
          id: 'pend-step-4',
          parentId: 'pend-step-3',
          title: '变形求重力加速度（实验）',
          latex: `${symTex('g', 'acceleration', 'g')}=\\frac{4\\pi^{2}${symTex('L', 'neutral', 'L')}}{${symTex('T', 'kinematics', 'T')}^{2}}`,
          condition: '用 30–50 次全振动测平均周期，L 量到摆球球心',
          cueWords: ['测重力加速度', '实验题', 'T 平方'],
          explanation: '把周期公式平方后反解 g，是「用单摆测重力加速度」的实验原理。'
        },
        {
          id: 'pend-step-5',
          parentId: 'pend-step-3',
          title: '变形求摆长',
          latex: `${symTex('L', 'neutral', 'L')}=\\frac{${symTex('g', 'acceleration', 'g')}${symTex('T', 'kinematics', 'T')}^{2}}{4\\pi^{2}}`,
          condition: '已知 g 和目标周期 T（如秒摆 T=2 s）',
          cueWords: ['求摆长', '秒摆', '改装摆钟'],
          explanation: '摆长与周期平方成正比，T 翻倍则 L 变 4 倍。'
        }
      ],
      causalRules: [
        {
          paramKey: 'A',
          effects: { A: 'up', T: 'invariant', omega: 'invariant', x: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'A 增大：振幅变大，但小角范围内周期 T 与角频率 ω 不变（等时性）。'
              : 'A 减小：振幅变小，但小角范围内周期 T 与角频率 ω 不变（等时性）。'
        },
        {
          paramKey: 'L',
          effects: { L: 'up', T: 'up', omega: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? 'L 增大：摆长变长，周期 T 变长，角频率 ω 变小（摆得更慢）。'
              : 'L 减小：摆长变短，周期 T 变短，角频率 ω 变大（摆得更快）。'
        },
        {
          paramKey: 'g',
          effects: { g: 'up', T: 'down', omega: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'g 增大：重力加速度变大，回复力更强，周期 T 变短，角频率 ω 变大。'
              : 'g 减小：重力加速度变小，回复力变弱，周期 T 变长，角频率 ω 变小。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先判模型',
        detail: '确认是小角摆动（A≲5°）、细线不可伸长、摆球可视为质点；大角摆动不能直接套简谐周期公式。'
      },
      {
        step: '02',
        title: '找对摆长与周期',
        detail: '摆长 L 量到摆球球心（细线长 + 球半径）；测 30–50 次全振动的总时间再除以次数得平均周期 T。'
      },
      {
        step: '03',
        title: '套公式或变形',
        detail: '周期 T=2π√(L/g)；实验测 g 用 g=4π²L/T²；求摆长用 L=gT²/(4π²)。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-pend-1',
        symbolKey: 'T',
        title: '半周期与全周期混淆',
        detail: '摆球从一侧最高点经平衡位置到另一侧最高点只用了 T/2，回到同侧同向才是一个全振动 T。'
      },
      {
        id: 'pf-pend-2',
        symbolKey: 'L',
        title: '摆长漏加摆球半径',
        detail: 'L 是悬点到摆球球心的距离：细线长 + 摆球半径；实验读数还要注意刻度尺与周期计时的误差。'
      },
      {
        id: 'pf-pend-3',
        symbolKey: 'A',
        title: '误以为振幅越大周期越长',
        detail: '小角近似下周期与振幅 A 无关；只有摆角很大时周期才随振幅增大而变长，且不要把 A 代入 T 公式。'
      }
    ],
    variants: [
      {
        id: 'var-pend-period',
        title: '变式 1：基本周期计算',
        sourceTag: '选必一高频基础',
        prompt: '某单摆摆长 L=1.00 m，当地 g=9.8 m/s²，小角摆动。求其周期 T。',
        options: ['2.01 s', '1.00 s', '3.14 s', '4.02 s'],
        correctIndex: 0,
        solution: 'T=2π√(L/g)=2π√(1.00/9.8)≈2.01 s。',
        canvasPreset: { A: 5, L: 1, g: 9.8 },
        presetLabel: 'A=5°, L=1.00 m, g=9.8 m/s²'
      },
      {
        id: 'var-pend-measure-g',
        title: '变式 2：用单摆测重力加速度',
        sourceTag: '实验题变式',
        prompt:
          '用单摆测重力加速度：摆长 L=1.00 m，小角摆动，测得 30 次全振动用时 60.0 s。求周期 T 与重力加速度 g（π²≈9.87）。',
        options: ['T=2.0 s，g≈9.87 m/s²', 'T=2.0 s，g≈9.80 m/s²', 'T=1.0 s，g≈39.5 m/s²', 'T=4.0 s，g≈2.47 m/s²'],
        correctIndex: 0,
        solution: 'T=60.0/30=2.0 s；g=4π²L/T²=4π²×1.00/4≈π²≈9.87 m/s²。',
        canvasPreset: { A: 4, L: 1, g: 9.87 },
        presetLabel: 'A=4°, L=1.00 m, g=9.87 m/s²'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: false,
        requirement: 'omitted',
        note: '初中只定性观察摆动与周期现象，简谐运动与单摆定量在高中选择性必修一。'
      },
      'junior-hk': {
        included: false,
        requirement: 'omitted',
        note: '初中沪科版未要求单摆周期公式，可作「摆的等时性」阅读材料。'
      },
      'junior-sk': {
        included: false,
        requirement: 'omitted',
        note: '初中苏科版未涉及简谐运动定量描述。'
      },
      'junior-bnu': {
        included: false,
        requirement: 'omitted',
        note: '初中北师大版未涉及单摆周期公式，高中选必一系统学习。'
      },
      'junior-jk': {
        included: false,
        requirement: 'omitted',
        note: '初中教科版未涉及简谐运动微分方程与单摆周期。'
      },
      'junior-hy': {
        included: false,
        requirement: 'omitted',
        note: '初中沪粤版未涉及单摆周期定量计算。'
      },
      'senior-pep2019': {
        included: true,
        book: '选择性必修第一册 第二章 机械振动',
        requirement: 'core',
        notationDiff: '本版简谐表达式常用 x=A sin(ωt+φ)；用 cos 表述只差初相 π/2。',
        note: '含「用单摆测量重力加速度」必做实验。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第一册 第2章 机械振动',
        requirement: 'core',
        notationDiff: '简谐表达式 sin/cos 均见，答题按本版图像初态选取。',
        note: '单摆周期与共振、受迫振动连成机械振动主线。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第一册 第2章 机械振动',
        requirement: 'core',
        notationDiff: '常用 sin(ωt+φ) 表示位移，注意初相与计时起点。',
        note: '单摆实验与振动图像是高频考点。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第一册 第2章 机械振动',
        requirement: 'core',
        notationDiff: 'sin 与 cos 表达并存，图像题先看 t=0 位移和速度方向。',
        note: '实验探究单摆周期与摆长关系。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第一册 第2章 机械振动',
        requirement: 'core',
        notationDiff: '本版可采用 sin 或 cos 形式，只差初相 π/2。',
        note: '单摆作为简谐运动与受迫振动的基础模型。'
      }
    },
    defaultBookSummary: '高中人教版选择性必修第一册第二章；初中阶段仅作摆的等时性定性观察'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 3：单杆切割磁感线
 * ------------------------------------------------------------------ */

const EM_ROD_ATOM: KnowledgeAtom = {
  id: 'em-induction-rod',
  code: 'LAG-EM-03',
  title: '单杆切割磁感线',
  enTitle: 'Single Rod Cutting Magnetic Field Lines',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1831,
  yearLabel: '1831',
  figureIds: ['faraday', 'maxwell', 'noether'],
  labId: 'em-induction-rod',
  labKind: '2d',
  params: [
    {
      key: 'B',
      label: '磁感应强度 B',
      symbolKey: 'B',
      role: 'field',
      min: 0.1,
      max: 2,
      step: 0.05,
      defaultValue: 0.5,
      unit: 'T',
      digits: 2
    },
    {
      key: 'L',
      label: '导轨间距 L',
      symbolKey: 'L',
      role: 'neutral',
      min: 0.2,
      max: 2,
      step: 0.05,
      defaultValue: 1,
      unit: 'm',
      digits: 2
    },
    {
      key: 'v',
      label: '金属棒速度 v',
      symbolKey: 'v',
      role: 'kinematics',
      min: 0.5,
      max: 10,
      step: 0.1,
      defaultValue: 2,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'R',
      label: '回路总电阻 R',
      symbolKey: 'R',
      role: 'neutral',
      min: 0.2,
      max: 10,
      step: 0.1,
      defaultValue: 1,
      unit: 'Ω',
      digits: 1
    }
  ],
  prerequisites: ['faraday-law', 'ohm-law', 'ampere-force'],
  leadsTo: ['transformer-ac', 'dynamic-circuit'],
  planetA: {
    l0WonderCaption:
      '一根金属棒在磁场里滑过，竟能点亮小灯泡——变化的磁通量把机械运动变成了电。',
    l0PlayPrompt: '拖一拖速度 v 和磁场 B，看感应电动势、电流和安培力箭头怎么变。',
    l1StoryTitle: '法拉第的磁生电与麦克斯韦的场',
    l1Narrative:
      '1831 年，法拉第发现磁铁与线圈的相对运动会在导线中激起电流，第一次把「磁」变成「电」的持续来源。后来麦克斯韦用变化的磁通量与涡旋电场把这一现象写成场方程，并预言电磁波。中学里的单杆切割模型，是法拉第电磁感应定律在「平动导体、匀强磁场」下最简洁的特例，也是发电机、电磁阻尼与动态电路的共同起点。',
    l2University:
      '动生电动势来自洛伦兹力对导体中自由电荷的非静电力做功：单位电荷沿棒的能量转换 ε=∫(v×B)·dl，当 B、L、v 两两垂直时 ε=BLv。把棒看成内阻为零（或计入总电阻）的电源，闭合回路中 I=ε/R；棒受到安培力 F=BIL=B²L²v/R，方向恒阻碍相对运动（楞次定律）。若恒力 F₀ 拉动，杆加速至安培力与 F₀ 平衡时达到收尾速度 v_m=F₀R/(B²L²)；竖直下落时 F₀=mg。能量上，外力功率在稳定阶段全部转为焦耳热 P=ε²/R=F₀v_m。',
    l2Equations: [
      {
        label: '动生电动势',
        latex: '\\mathcal{E}=\\int(\\mathbf v\\times\\mathbf B)\\cdot d\\mathbf l=BLv',
        note: 'B、L、v 两两垂直时取最大值；不垂直取垂直分量。'
      },
      {
        label: '感应电流与安培力',
        latex: 'I=\\frac{\\mathcal{E}}{R}=\\frac{BLv}{R},\\qquad F=BIL=\\frac{B^{2}L^{2}v}{R}',
        note: '安培力方向由楞次定律判断，总阻碍相对运动。'
      },
      {
        label: '收尾速度与能量转化',
        latex: 'v_m=\\frac{F_0R}{B^{2}L^{2}},\\qquad P_{\\text{电}}=\\frac{B^{2}L^{2}v^{2}}{R}=Fv',
        note: '恒力驱动下 a=0 时达到收尾速度；纯电阻下机械功率转为电功率。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-em-faraday',
        title: '「切割」只是磁通变化的特例',
        body: '法拉第定律的本质是磁通量变化率 ε=−nΔΦ/Δt；单杆平动时 ΔΦ=B·L·Δx，因此 ε=BLv。若磁场也变化，必须同时计入感生电动势。',
        figureId: 'faraday'
      },
      {
        id: 'sn-em-maxwell',
        title: '从涡旋电场到电磁波',
        body: '麦克斯韦把变化的磁场与涡旋电场联系起来，并加入位移电流，使电磁场可以脱离电荷电流以电磁波形式传播。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-em-noether',
        title: '规范对称与电荷守恒',
        body: '电磁场由 U(1) 规范对称性刻画，规范对称性对应电荷守恒；电动势可以写成矢量势 A 的时间导数与标势梯度项的组合。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '准静态极限：完整麦克斯韦方程 → 动生电动势 E=BLv',
      parameterLabel: '系统尺度/频率与光速比 ωL / c → 0',
      fromEquation: '\\nabla\\times\\mathbf E=-\\frac{\\partial\\mathbf B}{\\partial t}',
      toEquation: '\\mathcal{E}=\\oint(\\mathbf v\\times\\mathbf B)\\cdot d\\mathbf l=BLv',
      explanation:
        '在低速准静态近似下忽略位移电流与电磁辐射，对平动导体回路应用磁通量变化率：ΔΦ=B L Δx，dΦ/dt=BLv，取大小即 E=BLv。它也是洛伦兹力非静电力做功的积分结果；当磁场时变、杆高速或回路尺度接近电磁波波长时，必须回到法拉第定律或完整场方程。'
    },
    l3Frontier:
      '单杆切割模型背后是 U(1) 规范对称性与最小耦合：带电粒子在电磁势 (φ,A) 下的拉格朗日量通过协变导数把场与物质耦合，规范对称性对应电荷守恒（诺特定理）。磁通量在超导回路中量子化为 Φ=n·h/(2e)，Aharonov–Bohm 效应说明矢量势本身可观测；这些概念支撑了超导量子比特、SQUID 磁力计与量子精密测量。2024—2026 年的超导量子计算与量子传感，正是这些「场—势—相位」原理的工程延伸。',
    l3References: [
      {
        citation: 'Michael Faraday, Experimental Researches in Electricity, Series I–II',
        year: '1831',
        insight: '发现电磁感应并记录磁生电的实验条件，为发电机原理奠基。'
      },
      {
        citation: 'James Clerk Maxwell, A Dynamical Theory of the Electromagnetic Field',
        year: '1865',
        insight: '场方程统一电磁感应与位移电流，预言电磁波。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: 'U(1) 规范对称性对应电荷守恒，把电动势与规范势的物理意义纳入对称性框架。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第二册 · 电磁感应',
    modelTypeTag: '单杆模型 · 电磁感应压轴',
    plainSummary:
      '单杆垂直切割磁感线时，感应电动势只算 E=BLv；再串上欧姆定律 I=E/R 和安培力 F=BIL，方向用楞次定律「阻碍运动」判断；恒力驱动达到平衡时求收尾速度。',
    livingFormula: {
      id: 'lf-em-induction-rod',
      name: '单杆切割磁感线活公式',
      primaryLatex: emRodPrimaryLatex,
      conditionBadge: '匀强磁场 · B⊥L⊥v · 纯电阻闭合回路',
      symbols: [
        {
          key: 'B',
          latex: 'B',
          name: '磁感应强度',
          unit: 'T',
          vectorType: 'vector',
          role: 'field',
          signConvention: '取垂直于导轨平面的磁场大小；方向用点/叉或右手定则判断',
          examPitfall: 'B、L、v 需两两垂直；不垂直时取有效垂直分量，不能直接代sin/cos。',
          canvasTargetHint: '磁场区域与磁感应强度点叉符号'
        },
        {
          key: 'L',
          latex: 'L',
          name: '导轨间距（有效切割长度）',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '取与 B、v 都垂直的有效长度',
          examPitfall: '有效长度是接入回路的导轨间距，不是金属棒总长；棒斜放时取垂直投影。',
          canvasTargetHint: '两条平行导轨间距与金属棒有效长度'
        },
        {
          key: 'v',
          latex: 'v',
          name: '金属棒平动速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿导轨方向、向右为正；计算电动势大小时取正',
          examPitfall: 'v 是相对磁场的速度；磁场也在运动时先求相对速度。',
          canvasTargetHint: '金属棒速度矢量箭头'
        },
        {
          key: 'R',
          latex: 'R',
          name: '回路总电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '外电阻与杆/导轨内阻之和，纯电阻电路',
          examPitfall: 'R 是闭合回路总电阻，不能只代外电阻；有内阻时用 I=E/(R+r)。',
          canvasTargetHint: '右侧电阻元件与阻值标签'
        },
        {
          key: 'E',
          latex: 'E',
          name: '感应电动势（部分资料记作 ε / ℰ）',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '大小取绝对值；方向由楞次定律/右手定则判断',
          examPitfall: '现行五套高中教材正文均写 E，大学与竞赛资料常写 ε 或 ℰ；同时 E 也常表示电场强度，看单位 V 与 V/m 区分。',
          canvasTargetHint: '金属棒两端电动势标签与极性标记'
        },
        {
          key: 'I',
          latex: 'I',
          name: '感应电流',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '沿闭合回路流动，大小取正；方向由右手定则/楞次定律判断',
          examPitfall: '先判电动势方向，再让电流沿闭合回路流；不要用安培力方向反推电流。',
          canvasTargetHint: '回路电流箭头与沿线流动的电荷点'
        },
        {
          key: 'F',
          latex: 'F',
          name: '安培力（阻力）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '方向与金属棒相对运动方向相反（阻碍相对运动）',
          examPitfall: '安培力不是动力；匀速时外力与安培力平衡，方程中方向相反。',
          canvasTargetHint: '金属棒上的安培力反向矢量箭头'
        },
        {
          key: 'P',
          latex: 'P',
          name: '回路电功率（能量转化率）',
          unit: 'W',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '纯电阻下 P=E²/R=Fv，恒正',
          examPitfall: '匀速阶段外力功率等于电功率；加速阶段还要计入动能增加。',
          canvasTargetHint: '电阻发热标记与能量流读数'
        },
        {
          key: 'vm',
          latex: 'v_m',
          name: '恒力驱动下的收尾速度',
          unit: 'm/s',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '加速度为零时的稳定速度，方向沿恒力',
          examPitfall: '收尾速度对应 a=0 的平衡条件 F₀=B²L²v_m/R，不是任意时刻的 v。',
          canvasTargetHint: '收尾速度虚线刻度与平衡标注'
        },
        {
          key: 'F0',
          latex: 'F_0',
          name: '恒定外力（或重力）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿运动方向为正；竖直下落时 F₀=mg',
          examPitfall: '恒力驱动才有固定收尾速度；撤去外力后杆只会减速到零。',
          canvasTargetHint: '外力驱动箭头与收尾平衡条件标注'
        }
      ],
      derivationChain: [
        {
          id: 'em-step-1',
          title: '切割磁感线求电动势',
          latex: `${symTex('E', 'energy', 'E')}=${symTex('B', 'field', 'B')}${symTex('L', 'neutral', 'L')}${symTex('v', 'kinematics', 'v')}`,
          condition: '匀强磁场、B⊥L⊥v、棒垂直导轨平动',
          cueWords: ['求电动势', '切割磁感线', 'E=BLv'],
          explanation: '回路面积变化率 dS/dt=Lv，因此 dΦ/dt=B L v，感应电动势大小 E=BLv。'
        },
        {
          id: 'em-step-2',
          parentId: 'em-step-1',
          title: '闭合电路欧姆定律求电流',
          latex: `${symTex('I', 'field', 'I')}=\\frac{${symTex('E', 'energy', 'E')}}{${symTex('R', 'neutral', 'R')}}=\\frac{${symTex('B', 'field', 'B')}${symTex('L', 'neutral', 'L')}${symTex('v', 'kinematics', 'v')}}{${symTex('R', 'neutral', 'R')}}`,
          condition: '棒视为电源，R 为回路总电阻，纯电阻电路',
          cueWords: ['求电流', '感应电流', '欧姆定律'],
          explanation: '棒两端电动势除以回路总电阻，方向由楞次定律确定。'
        },
        {
          id: 'em-step-3',
          parentId: 'em-step-2',
          title: '求安培力（阻力）',
          latex: `${symTex('F', 'force', 'F')}=${symTex('B', 'field', 'B')}${symTex('I', 'field', 'I')}${symTex('L', 'neutral', 'L')}=\\frac{${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}${symTex('v', 'kinematics', 'v')}}{${symTex('R', 'neutral', 'R')}}`,
          condition: '棒中电流与磁场、长度垂直；安培力方向阻碍相对运动',
          cueWords: ['求安培力', '阻力', '动态分析'],
          explanation: '安培力与 v 成正比，速度越大阻力越大，因此杆做加速度减小的变速运动。'
        },
        {
          id: 'em-step-4',
          parentId: 'em-step-3',
          title: '平衡条件求收尾速度',
          latex: `${symTex('vm', 'kinematics', 'v_m')}=\\frac{${symTex('F0', 'force', 'F_0')}${symTex('R', 'neutral', 'R')}}{${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}}`,
          condition: '恒力 F₀ 驱动、达到 a=0 的稳定状态；竖直下落 F₀=mg',
          cueWords: ['收尾速度', '最大速度', '稳定速度', '匀速'],
          explanation: '当安培力增大到等于恒力 F₀ 时加速度为零，速度达到稳定值 v_m。'
        },
        {
          id: 'em-step-5',
          parentId: 'em-step-2',
          title: '能量守恒核算电功率',
          latex: `${symTex('P', 'energy', 'P')}=\\frac{${symTex('E', 'energy', 'E')}^{2}}{${symTex('R', 'neutral', 'R')}}=\\frac{${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('R', 'neutral', 'R')}}=${symTex('F', 'force', 'F')}${symTex('v', 'kinematics', 'v')}`,
          condition: '纯电阻、匀速或稳定阶段忽略其他损耗',
          cueWords: ['求热量', '电功率', '能量转化'],
          explanation: '外力克服安培力做功的功率等于回路电功率，也等于焦耳热功率。'
        }
      ],
      causalRules: [
        {
          paramKey: 'B',
          effects: { B: 'up', E: 'up', I: 'up', F: 'up', P: 'up', vm: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? 'B 增大：E∝B、I∝B、F∝B²、P∝B² 都增大，恒力收尾速度 v_m∝1/B² 变小。'
              : 'B 减小：E、I、F、P 都减小，恒力收尾速度 v_m 变大。'
        },
        {
          paramKey: 'L',
          effects: { L: 'up', E: 'up', I: 'up', F: 'up', P: 'up', vm: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? 'L 增大：E∝L、I∝L、F∝L²、P∝L² 都增大，恒力收尾速度 v_m∝1/L² 变小。'
              : 'L 减小：E、I、F、P 都减小，恒力收尾速度 v_m 变大。'
        },
        {
          paramKey: 'v',
          effects: { v: 'up', E: 'up', I: 'up', F: 'up', P: 'up', vm: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'v 增大：E∝v、I∝v、F∝v、P∝v² 增大；收尾速度 v_m 由恒力平衡决定，与当前 v 无关。'
              : 'v 减小：E、I、F、P 都减小；收尾速度 v_m 由恒力平衡决定，与当前 v 无关。'
        },
        {
          paramKey: 'R',
          effects: { R: 'up', E: 'invariant', I: 'down', F: 'down', P: 'down', vm: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'R 增大：电动势 E 不变，电流 I、安培力 F 与电功率 P 减小，恒力收尾速度 v_m 变大。'
              : 'R 减小：电动势 E 不变，电流 I、安培力 F 与电功率 P 增大，恒力收尾速度 v_m 变小。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先判切割',
        detail: '确认匀强磁场且 B、L、v 两两垂直；电动势大小 E=BLv，方向用右手定则或楞次定律判断。'
      },
      {
        step: '02',
        title: '画等效电路',
        detail: '把金属棒看成电源，回路电阻合并为 R总，由 I=E/R总 求电流，安培力 F=BIL 方向阻碍运动。'
      },
      {
        step: '03',
        title: '列力与能量方程',
        detail: '动态问题列牛顿第二定律，收尾时 a=0 得 F₀=B²L²v_m/R；能量问题用 Q=Fx−ΔE_k 或 P=E²/R=Fv 核算。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-em-1',
        symbolKey: 'E',
        title: 'E 与 ε 记号混用，且 E 还可能是电场强度',
        detail:
          '现行五套高中教材正文电动势均写作 E（如 E=BLv、E=nΔΦ/Δt），ε/ℰ 主要见于大学、竞赛或旧资料；同时 E 也常表示电场强度，按单位 V 与 V/m 区分。'
      },
      {
        id: 'pf-em-2',
        symbolKey: 'L',
        title: '有效长度与有效速度取错',
        detail: 'L 是接入回路的导轨间距（有效切割长度），不是金属棒总长；B、L、v 不垂直时取垂直分量。'
      },
      {
        id: 'pf-em-3',
        symbolKey: 'F',
        title: '安培力方向与收尾条件错误',
        detail: '安培力总阻碍相对运动；收尾速度对应 a=0 的平衡 F₀=F安，不是速度为零，也不是安培力为零。'
      },
      {
        id: 'pf-em-4',
        symbolKey: 'R',
        title: '回路总电阻漏算内阻',
        detail: 'R 应包含外电阻与杆、导轨内阻；若题目分内外阻，用 I=E/(R+r)，路端电压 U=E−Ir。'
      }
    ],
    variants: [
      {
        id: 'var-em-basic',
        title: '变式 1：求电动势、电流、安培力与电功率',
        sourceTag: '选必二高频基础',
        prompt:
          '匀强磁场 B=0.5 T 垂直纸面向外，导轨间距 L=1.0 m，金属棒以 v=2.0 m/s 垂直切割磁感线，回路总电阻 R=1.0 Ω。求感应电动势 E、电流 I、安培力 F 与电功率 P。',
        options: [
          'E=1.0 V，I=1.0 A，F=0.5 N，P=1.0 W',
          'E=1.0 V，I=1.0 A，F=1.0 N，P=2.0 W',
          'E=0.5 V，I=0.5 A，F=0.25 N，P=0.25 W',
          'E=2.0 V，I=2.0 A，F=1.0 N，P=4.0 W'
        ],
        correctIndex: 0,
        solution:
          'E=BLv=0.5×1.0×2.0=1.0 V；I=E/R=1.0 A；F=BIL=0.5×1.0×1.0=0.5 N；P=EI=1.0 W（或 Fv=1.0 W）。',
        canvasPreset: { B: 0.5, L: 1, v: 2, R: 1 },
        presetLabel: 'B=0.5 T, L=1.0 m, v=2.0 m/s, R=1.0 Ω'
      },
      {
        id: 'var-em-terminal',
        title: '变式 2：恒力驱动求收尾速度',
        sourceTag: '电磁感应压轴变式',
        prompt:
          '光滑水平导轨间距 L=1.0 m，磁感应强度 B=0.5 T，回路总电阻 R=2.0 Ω。用恒力 F₀=1.0 N 沿导轨拉动金属棒，求金属棒稳定后的收尾速度 v_m。',
        options: ['8 m/s', '4 m/s', '2 m/s', '16 m/s'],
        correctIndex: 0,
        solution:
          '收尾时 a=0，安培力与恒力平衡：F₀=B²L²v_m/R，故 v_m=F₀R/(B²L²)=1.0×2.0/(0.5²×1.0²)=8 m/s。',
        canvasPreset: { B: 0.5, L: 1, v: 8, R: 2 },
        presetLabel: 'B=0.5 T, L=1.0 m, v_m=8 m/s, R=2.0 Ω'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '九年级全一册 第二十章 电与磁',
        requirement: 'core',
        note: '初中只定性要求「闭合电路的一部分导体切割磁感线产生感应电流」，不要求 E=BLv 定量计算。'
      },
      'junior-hk': {
        included: true,
        book: '九年级全一册 第十八章 电与磁',
        requirement: 'core',
        note: '初中沪科版以实验探究感应电流产生条件为主，定量切割公式留到高中选必二。'
      },
      'junior-sk': {
        included: true,
        book: '九年级下册 第16章 电与磁',
        requirement: 'core',
        note: '初中苏科版定性探究感应电流方向与条件，不引入电动势符号 E/ε。'
      },
      'junior-bnu': {
        included: true,
        book: '九年级全一册 第十四章 磁现象',
        requirement: 'core',
        note: '初中北师大版安排电磁感应现象演示与发电机原理，不作定量计算。'
      },
      'junior-jk': {
        included: true,
        book: '九年级上册 第7章 电与磁（部分内容在九年级下册）',
        requirement: 'core',
        note: '初中教科版强调实验探究，切割磁感线只作定性要求。'
      },
      'junior-hy': {
        included: true,
        book: '九年级下册 第16–17章 电与磁、电动机与发电机',
        requirement: 'core',
        note: '初中沪粤版把电磁感应与电动机、发电机分节，只要求定性条件与方向。'
      },
      'senior-pep2019': {
        included: true,
        book: '选择性必修第二册 第二章 电磁感应',
        requirement: 'core',
        notationDiff: '本版正文电动势写作 E（如 E=BLv、E=nΔΦ/Δt）；大学/竞赛资料常记作 ε 或 ℰ。',
        note: '先学楞次定律与法拉第定律，再以单杆切割模型做动态电路与能量综合。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第二册 第2章 电磁感应',
        requirement: 'core',
        notationDiff: '本版电动势正文写作 E；ε/ℰ 多见于竞赛与大学教材，不要与本版 E 混写。',
        note: '重视楞次定律实验探究与导体棒动态分析。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第二册 第2章 电磁感应',
        requirement: 'core',
        notationDiff: '本版电动势正文写作 E；部分教辅用 ε 表示电动势，答题按本版统一。',
        note: '单杆切割与闭合电路综合是常考模型。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第二册 第2章 电磁感应',
        requirement: 'core',
        notationDiff: '本版正文电动势写作 E；大学/竞赛资料常用 ε 或 ℰ，注意 E 也可表示电场强度，按单位区分。',
        note: '强调磁通量变化率本质，切割式是特例。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第二册 第2章 电磁感应',
        requirement: 'core',
        notationDiff: '本版正文电动势写作 E；大学物理常用 ε 或 ℰ，需注意符号对照。',
        note: '包含导体棒收尾速度与能量转化综合问题。'
      }
    },
    defaultBookSummary: '高中人教版选择性必修第二册第二章；初中人教版九年级全一册第二十章仅作定性铺垫'
  }
};

export const VERTICAL_ATOMS: KnowledgeAtom[] = [
  PROJECTILE_ATOM,
  PENDULUM_ATOM,
  EM_ROD_ATOM
];

export default VERTICAL_ATOMS;
