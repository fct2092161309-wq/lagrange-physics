import type { KnowledgeAtom } from '../types/lagrange';
import { symTex } from '../lib/semantic';

/* ------------------------------------------------------------------ *
 * 《拉格朗日 · LAGRANGE》11 个中国全版本高中物理高频压轴模型
 * 双宇宙知识原子库（星球 A · 童年奇观 / 星球 B · 课标刷题）。
 *
 * 约定：
 * - 每条 params.key 与 src/components/labs/senior/、senior2/ 中对应
 *   Canvas 实验的 params 读取键一一对应；
 * - livingFormula.symbols 覆盖全部 param symbolKey 与 Canvas 的
 *   onHoverSymbol 符号键，确保 KaTeX 与 Canvas 双向高亮严格对齐；
 * - 所有活公式符号统一用 symTex(key, role, latex) 打标。
 * ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ *
 * 原子 1：斜面受力正交分解与自锁临界
 * Canvas 参数：m / theta / mu / g
 * onHoverSymbol：G / N / f / theta / a
 * ------------------------------------------------------------------ */

const INCLINED_PLANE_ATOM: KnowledgeAtom = {
  id: 'inclined-plane',
  code: 'LAG-SR-01',
  title: '斜面受力正交分解与自锁临界',
  enTitle: 'Inclined Plane: Orthogonal Decomposition & Self-Locking',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1638,
  yearLabel: '1638',
  figureIds: ['galileo', 'newton', 'lagrange'],
  labId: 'inclined-plane',
  labKind: '2d',
  params: [
    {
      key: 'm',
      label: '滑块质量 m',
      symbolKey: 'm',
      role: 'neutral',
      min: 0.2,
      max: 50,
      step: 0.1,
      defaultValue: 2,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'theta',
      label: '斜面倾角 θ',
      symbolKey: 'theta',
      role: 'neutral',
      min: 5,
      max: 80,
      step: 1,
      defaultValue: 30,
      unit: '°',
      digits: 0
    },
    {
      key: 'mu',
      label: '动摩擦因数 μ',
      symbolKey: 'mu',
      role: 'neutral',
      min: 0,
      max: 1.5,
      step: 0.01,
      defaultValue: 0.3,
      unit: '无量纲',
      digits: 2
    },
    {
      key: 'g',
      label: '重力加速度 g',
      symbolKey: 'g',
      role: 'acceleration',
      min: 1,
      max: 30,
      step: 0.1,
      defaultValue: 10,
      unit: 'm/s²',
      digits: 1
    }
  ],
  prerequisites: ['newton-laws', 'force-decomposition', 'friction'],
  leadsTo: ['block-plank', 'conveyor-belt', 'connected-springs'],
  planetA: {
    l0WonderCaption:
      '把木板慢慢抬高，小车先纹丝不动，到了某个角度突然往下滑——重力被斜面拆成两股：一股沿面往下拉，一股把物体压在面上，而摩擦力正好顶住前者。',
    l0PlayPrompt: '拖一拖倾角 θ 和摩擦因数 μ，看滑块什么时候保持自锁、什么时候开始下滑。',
    l1StoryTitle: '伽利略的斜面与「自锁」的秘密',
    l1Narrative:
      '伽利略在 1638 年《关于两门新科学的对话》里，用斜面把重力「稀释」成可测量的缓慢加速运动：倾角越小，沿面分力越小，滑块越难启动。后来达·芬奇、阿蒙顿与库仑系统研究摩擦，人们才发现：只要斜面倾角的正切不超过摩擦因数，无论物体多重，它都会停在那里不动，这就是「自锁」。今天的盘山公路、传送带倾角、登高斜梯和机械夹爪，都在利用或规避同一个临界判据 tanθ = μ。',
    l2University:
      '以沿斜面下滑方向为 x 轴、垂直斜面向外为 y 轴建立正交坐标系。滑块受重力 G=mg、支持力 N 与摩擦力 f；重力分解为沿面的 G_x=mg sinθ 与垂直面的 G_y=mg cosθ。垂直方向无加速度时 N=G_y=mg cosθ。若接触面最大静摩擦因数近似等于动摩擦因数 μ，则当 G_x≤μN 即 tanθ≤μ 时滑块可保持静止（自锁），此时静摩擦力 f=G_x 随 θ 变化而未达最大值；当 tanθ>μ 时滑块下滑，滑动摩擦 f=μN=μmg cosθ，由牛顿第二定律得 a=g(sinθ−μcosθ)。若滑块上滑，摩擦沿面向下，则 a=g(sinθ+μcosθ)。若斜面体可动，还需把斜面体纳入系统，用整体法或隔离法联立水平动量/牛顿方程，不能直接套固定斜面结论。',
    l2Equations: [
      {
        label: '重力正交分解与支持力',
        latex: 'G_x=mg\\sin\\theta,\\qquad G_y=mg\\cos\\theta,\\qquad N=mg\\cos\\theta',
        note: '无外力垂直于斜面时，支持力才等于重力垂直斜面分量。'
      },
      {
        label: '下滑加速度与自锁临界',
        latex: 'a=g(\\sin\\theta-\\mu\\cos\\theta),\\qquad \\tan\\theta\\le\\mu\\ \\Longleftrightarrow\\ a=0',
        note: '自锁判据只由 θ 与 μ 决定，与质量 m、g 无关。'
      },
      {
        label: '上滑减速与滑动摩擦',
        latex: 'f=\\mu mg\\cos\\theta,\\qquad a_{\\text{上滑}}=g(\\sin\\theta+\\mu\\cos\\theta)',
        note: '上滑时摩擦力与运动方向相反，加速度比下滑更大。'
      },
      {
        label: '沿斜面下滑的能量关系',
        latex: 'mgL\\sin\\theta=\\tfrac{1}{2}mv^{2}+\\mu mgL\\cos\\theta',
        note: 'L 为沿斜面位移；重力势能减少量一部分变动能、一部分变摩擦热。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-inclined-galileo',
        title: '斜面是伽利略的「慢动作重力」',
        body: '伽利略用不同倾角的斜面测小球下滑距离与时间，发现位移与时间平方成正比，从而绕开自由落体过快难以计时的困难。',
        figureId: 'galileo'
      },
      {
        id: 'sn-inclined-newton',
        title: '正交分解为何总能解出未知力',
        body: '牛顿第二定律是矢量方程；选沿斜面与垂直斜面两轴后，垂直方向加速度为零，可直接得 N，沿面方向只剩重力分量与摩擦，于是 a 一步可求。',
        figureId: 'newton'
      },
      {
        id: 'sn-inclined-lagrange',
        title: '约束力与拉格朗日乘子',
        body: '在分析力学中，斜面约束用广义坐标沿面位置 s 即可描述，支持力 N 对应约束的拉格朗日乘子；自锁则对应静摩擦锥内部的可实现平衡区间。',
        figureId: 'lagrange'
      }
    ],
    limitingCase: {
      title: '光滑斜面极限：μ → 0，自锁角退化为 0',
      parameterLabel: '动摩擦因数 μ → 0',
      fromEquation: 'a=g(\\sin\\theta-\\mu\\cos\\theta),\\quad \\theta_{\\text{自锁}}=\\arctan\\mu',
      toEquation: 'a=g\\sin\\theta,\\qquad N=mg\\cos\\theta',
      explanation:
        '当接触面趋于光滑时，自锁角 arctanμ→0，任何倾角下重力沿面分量都无法被摩擦平衡，滑块必然下滑，加速度退化为理想光滑斜面的 g sinθ；反之当 μ→∞ 时 arctanμ→90°，斜面在 0°–90° 内均自锁，滑块只能靠外力推动。'
    },
    l3Frontier:
      '斜面自锁本质是「约束 + 非光滑摩擦」的力学：支持力 N 由约束乘法子给出，而静摩擦在摩擦锥内可任意取值，使系统呈现集合值动力学与黏滑（stick–slip）行为。现代摩擦学把库仑定律推进到纳米尺度，发现石墨烯/二硫化钼界面可出现超润滑（superlubricity），而 2024—2026 年软体机器人、仿生抓取与地质断层滑动研究，都在用「摩擦锥 + 自锁角」控制接触稳定与突然失稳。理解 tanθ≤μ，是从中学斜面题走向机器人接触力学与地震断层动力学的最小入口。',
    l3References: [
      {
        citation: 'Galileo Galilei, Discourses and Mathematical Demonstrations Relating to Two New Sciences',
        year: '1638',
        insight: '用斜面实验把重力加速「稀释」为可测量的匀变速运动，奠定斜面动力学模型。'
      },
      {
        citation: 'Guillaume Amontons, De la résistance causée dans les machines',
        year: '1699',
        insight: '提出摩擦力与正压力成正比、与接触面积无关的早期摩擦定律。'
      },
      {
        citation: 'Charles-Augustin de Coulomb, Théorie des machines simples',
        year: '1781',
        insight: '系统区分静摩擦与动摩擦并给出 f=μN 的工程表述，成为自锁判据的实验基础。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第一册 · 相互作用与牛顿运动定律',
    modelTypeTag: '斜面动力学 · 临界自锁模型',
    plainSummary:
      '斜面上先把重力按「沿斜面」和「垂直斜面」拆开：N=mg cosθ、Gx=mg sinθ；比较 tanθ 与 μ 判自锁——tanθ≤μ 时静止且 a=0，tanθ>μ 时沿面下滑且 a=g(sinθ−μcosθ)。',
    livingFormula: {
      id: 'lf-inclined-plane',
      name: '斜面正交分解与自锁活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('G', 'force', 'G')} &= ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')},\\qquad ${symTex('Gx', 'force', 'G_x')} = ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}\\sin${symTex('theta', 'neutral', '\\theta')},\\qquad ${symTex('Gy', 'force', 'G_y')} = ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}\\cos${symTex('theta', 'neutral', '\\theta')}\\\\[3pt]`,
        `${symTex('N', 'force', 'N')} &= ${symTex('Gy', 'force', 'G_y')} = ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}\\cos${symTex('theta', 'neutral', '\\theta')},\\qquad ${symTex('f', 'force', 'f')} \\le ${symTex('mu', 'neutral', '\\mu')}${symTex('N', 'force', 'N')}\\\\[3pt]`,
        `\\tan${symTex('theta', 'neutral', '\\theta')} &\\le ${symTex('mu', 'neutral', '\\mu')}\\ \\Rightarrow\\ ${symTex('a', 'acceleration', 'a')} = 0,\\quad ${symTex('f', 'force', 'f')} = ${symTex('Gx', 'force', 'G_x')}\\\\[3pt]`,
        `\\tan${symTex('theta', 'neutral', '\\theta')} &> ${symTex('mu', 'neutral', '\\mu')}\\ \\Rightarrow\\ ${symTex('a', 'acceleration', 'a')} = ${symTex('g', 'acceleration', 'g')}\\big(\\sin${symTex('theta', 'neutral', '\\theta')} - ${symTex('mu', 'neutral', '\\mu')}\\cos${symTex('theta', 'neutral', '\\theta')}\\big),\\quad ${symTex('f', 'force', 'f')} = ${symTex('mu', 'neutral', '\\mu')}${symTex('N', 'force', 'N')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '匀强重力场 · 无额外外力 · 接触面粗糙 · 滑块视为质点',
      symbols: [
        {
          key: 'm',
          latex: 'm',
          name: '滑块质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: '质量 m 会影响 G、N、f 的大小，但理想斜面自锁判据 tanθ≤μ 与 m 无关。',
          canvasTargetHint: '滑块参数与质量滑块'
        },
        {
          key: 'theta',
          latex: '\\theta',
          name: '斜面倾角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '斜面与水平面夹角，0°<θ<90°',
          examPitfall: '重力沿斜面分量是 mg sinθ、垂直分量是 mg cosθ，不要拆反；θ 不是速度或位移偏角。',
          canvasTargetHint: '斜面底角 θ 圆弧与参数滑块'
        },
        {
          key: 'mu',
          latex: '\\mu',
          name: '动摩擦因数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '取接触面动摩擦因数，μ≥0；临界自锁按最大静摩擦≈μN 处理',
          examPitfall: '静摩擦不等于 μN，自锁时为 f=G_x≤μN；有相对滑动时才用 f=μN。',
          canvasTargetHint: '接触面摩擦因数标签 μ 与参数滑块'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力加速度',
          unit: 'm/s²',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '竖直向下为正',
          examPitfall: '题目给 g=10 时不要代 9.8；斜面加速度公式中的 g 与重力加速度一致。',
          canvasTargetHint: '滑块上竖直向下的重力矢量 G'
        },
        {
          key: 'G',
          latex: 'G',
          name: '滑块重力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向下为正',
          examPitfall: 'G=mg 与支持力 N=mg cosθ 不同，不能把两者混写为相等。',
          canvasTargetHint: '滑块中心竖直向下的重力矢量 G'
        },
        {
          key: 'N',
          latex: 'N',
          name: '斜面支持力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '垂直斜面指向滑块（垂直斜面向上）',
          examPitfall: 'N=mg cosθ 只在垂直斜面方向无其他外力时成立，有外力时要加其垂直分量。',
          canvasTargetHint: '垂直斜面向上指向滑块的支持力矢量 N'
        },
        {
          key: 'f',
          latex: 'f',
          name: '摩擦力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '方向与相对运动或相对运动趋势相反；下滑时沿斜面向上',
          examPitfall: '自锁时 f 是静摩擦，取 f=G_x 而非 μN；滑动时才取 f=μN。',
          canvasTargetHint: '沿斜面方向的摩擦力矢量 f（自锁时标 f=0/静摩擦）'
        },
        {
          key: 'Gx',
          latex: 'G_x',
          name: '重力沿斜面分力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿斜面向下为正',
          examPitfall: 'G_x=mg sinθ 是重力分量而非独立力，受力分析时不能与重力同时画成两个真实力。',
          canvasTargetHint: '沿斜面向下的虚线分力矢量 Gx'
        },
        {
          key: 'Gy',
          latex: 'G_y',
          name: '重力垂直斜面分力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '垂直斜面向下为正',
          examPitfall: 'G_y=mg cosθ 与支持力 N 平衡；不能写成 mg sinθ。',
          canvasTargetHint: '垂直斜面向下的虚线分力矢量 Gy'
        },
        {
          key: 'a',
          latex: 'a',
          name: '沿斜面加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '沿斜面向下为正；自锁时 a=0',
          examPitfall: '自锁判据先比较 tanθ 与 μ，再决定 a=0 还是 a=g(sinθ−μcosθ)。',
          canvasTargetHint: '沿斜面向下的加速度矢量 a 与 a=0 标记'
        }
      ],
      derivationChain: [
        {
          id: 'inc-step-1',
          title: '写重力与两轴方向',
          latex: `${symTex('G', 'force', 'G')} = ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}`,
          condition: '匀强重力场，滑块视为质点，不计空气浮力等次要力',
          cueWords: ['受力分析', '重力', '选对象'],
          explanation: '先确定研究对象并画重力，方向竖直向下；随后选沿斜面与垂直斜面为坐标轴。'
        },
        {
          id: 'inc-step-2',
          parentId: 'inc-step-1',
          title: '正交分解重力',
          latex: `${symTex('Gx', 'force', 'G_x')} = ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}\\sin${symTex('theta', 'neutral', '\\theta')},\\qquad ${symTex('Gy', 'force', 'G_y')} = ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}\\cos${symTex('theta', 'neutral', '\\theta')}`,
          condition: '坐标轴沿斜面与垂直斜面，θ 为斜面倾角',
          cueWords: ['正交分解', '重力分量', '沿斜面'],
          explanation: '重力与垂直斜面方向夹角为 θ，故沿面分量为 mg sinθ、垂直面分量为 mg cosθ。'
        },
        {
          id: 'inc-step-3',
          parentId: 'inc-step-2',
          title: '垂直方向求支持力',
          latex: `${symTex('N', 'force', 'N')} = ${symTex('Gy', 'force', 'G_y')} = ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}\\cos${symTex('theta', 'neutral', '\\theta')}`,
          condition: '垂直斜面方向无其他外力且无加速度',
          cueWords: ['支持力', '垂直方向', 'N 多大'],
          explanation: '垂直斜面方向合力为零，支持力与重力垂直分量平衡。'
        },
        {
          id: 'inc-step-4',
          parentId: 'inc-step-3',
          title: '判断自锁临界',
          latex: `\\tan${symTex('theta', 'neutral', '\\theta')} \\le ${symTex('mu', 'neutral', '\\mu')}\\ \\Rightarrow\\ ${symTex('a', 'acceleration', 'a')} = 0,\\quad ${symTex('f', 'force', 'f')} = ${symTex('Gx', 'force', 'G_x')} \\le ${symTex('mu', 'neutral', '\\mu')}${symTex('N', 'force', 'N')}`,
          condition: '最大静摩擦近似等于 μN，滑块初速为零且不受沿面外力',
          cueWords: ['自锁', '恰好不滑', '临界角', 'tanθ=μ'],
          explanation: '只要重力沿面分量不超过最大静摩擦，滑块就能静止；临界角 θ_lock=arctanμ。'
        },
        {
          id: 'inc-step-5',
          parentId: 'inc-step-4',
          title: '下滑时求加速度',
          latex: `${symTex('a', 'acceleration', 'a')} = ${symTex('g', 'acceleration', 'g')}\\big(\\sin${symTex('theta', 'neutral', '\\theta')} - ${symTex('mu', 'neutral', '\\mu')}\\cos${symTex('theta', 'neutral', '\\theta')}\\big),\\qquad ${symTex('f', 'force', 'f')} = ${symTex('mu', 'neutral', '\\mu')}${symTex('N', 'force', 'N')}`,
          condition: 'tanθ>μ，滑块相对斜面下滑，滑动摩擦沿斜面向上',
          cueWords: ['求加速度', '下滑', 'μ 不是静摩擦'],
          explanation: '沿斜面列牛顿第二定律：mg sinθ−μmg cosθ=ma，解出 a。'
        }
      ],
      causalRules: [
        {
          paramKey: 'm',
          effects: {
            m: 'up',
            G: 'up',
            Gx: 'up',
            Gy: 'up',
            N: 'up',
            f: 'up',
            a: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm 增大：G、Gx、Gy、N 与滑动摩擦力 f 同比例增大，但下滑加速度 a 中质量消去，保持不变。'
              : 'm 减小：G、Gx、Gy、N 与 f 同比例减小，下滑加速度 a 保持不变。'
        },
        {
          paramKey: 'theta',
          effects: {
            theta: 'up',
            G: 'invariant',
            Gx: 'up',
            Gy: 'down',
            N: 'down',
            f: 'down',
            a: 'up'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'θ 增大：Gx=mg sinθ 变大、N=mg cosθ 变小；滑动时 f=μN 变小而 a=g(sinθ−μcosθ) 变大，超过自锁角后开始下滑；自锁区内 f=Gx 随 θ 增大。'
              : 'θ 减小：Gx 变小、N 变大；滑动时 a 变小，当 tanθ≤μ 时进入自锁区，a 降为 0。'
        },
        {
          paramKey: 'mu',
          effects: {
            mu: 'up',
            G: 'invariant',
            Gx: 'invariant',
            Gy: 'invariant',
            N: 'invariant',
            f: 'up',
            a: 'down'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'μ 增大：支持力与重力分量不变，滑动摩擦 f=μN 增大、下滑加速度 a 减小；达到 tanθ≤μ 后滑块自锁，a 降为 0。'
              : 'μ 减小：滑动摩擦 f 减小、下滑加速度 a 增大；自锁解除后滑块下滑。'
        },
        {
          paramKey: 'g',
          effects: {
            g: 'up',
            G: 'up',
            Gx: 'up',
            Gy: 'up',
            N: 'up',
            f: 'up',
            a: 'up'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'g 增大：G、Gx、Gy、N 与滑动摩擦力 f 都增大，下滑加速度 a 也按比例增大；自锁判据 tanθ≤μ 不受影响。'
              : 'g 减小：G、Gx、Gy、N、f 与下滑加速度 a 都减小；自锁判据仍不变。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '建轴与正交分解',
        detail: '选沿斜面与垂直斜面两轴，把重力拆成 Gx=mg sinθ、Gy=mg cosθ；垂直方向无其他外力时 N=Gy=mg cosθ。'
      },
      {
        step: '02',
        title: '先判自锁再定摩擦',
        detail: '比较 tanθ 与 μ：tanθ≤μ 时静止（或恰好自锁），静摩擦 f=Gx 且 a=0；tanθ>μ 时相对滑动，滑动摩擦 f=μN。'
      },
      {
        step: '03',
        title: '沿面列牛顿第二定律',
        detail: '下滑时 mg sinθ−μmg cosθ=ma 得 a=g(sinθ−μcosθ)；上滑时摩擦反向，a=g(sinθ+μcosθ)，再用运动学或能量收尾。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-inc-1',
        symbolKey: 'N',
        title: '把支持力直接写成 mg',
        detail: '斜面上 N=mg cosθ 而不是 mg；有外力或斜面体运动时，还要在垂直斜面方向列完整方程。'
      },
      {
        id: 'pf-inc-2',
        symbolKey: 'f',
        title: '自锁时仍用 f=μN 求静摩擦',
        detail: '自锁时静摩擦由平衡条件给出 f=Gx=mg sinθ≤μN；只有发生相对滑动时才用 f=μN。'
      },
      {
        id: 'pf-inc-3',
        symbolKey: 'theta',
        title: '分解角拆反 sin 与 cos',
        detail: 'θ 是斜面与水平面的夹角，重力沿斜面分量是 mg sinθ、垂直斜面分量是 mg cosθ；画图确认角度再写。'
      },
      {
        id: 'pf-inc-4',
        symbolKey: 'a',
        title: '忽略「斜面体也可动」的情境',
        detail: '若地面光滑且斜面体可动，滑块下滑时斜面体会反冲，系统水平动量守恒或需整体/隔离联立，不能直接套固定斜面加速度公式。'
      }
    ],
    variants: [
      {
        id: 'var-inc-slide',
        title: '变式 1：常规斜面下滑与摩擦力',
        sourceTag: '必修一高频基础',
        prompt:
          '质量 m=2 kg 的滑块从倾角 θ=30° 的固定斜面由静止下滑，动摩擦因数 μ=0.30，取 g=10 m/s²。求滑块所受支持力、摩擦力与下滑加速度。',
        options: [
          'N≈17.3 N，f≈5.2 N，a≈2.40 m/s²',
          'N=20 N，f=6 N，a=2.4 m/s²',
          'N≈17.3 N，f=10 N，a=5.0 m/s²',
          'N≈10 N，f≈5.2 N，a≈2.40 m/s²'
        ],
        correctIndex: 0,
        solution:
          'N=mg cosθ=2×10×cos30°≈17.3 N；因 tan30°≈0.577>μ=0.30，滑块下滑，f=μN≈0.30×17.3≈5.2 N；a=g(sinθ−μcosθ)=10×(0.5−0.30×0.866)≈2.40 m/s²。',
        canvasPreset: { m: 2, theta: 30, mu: 0.3, g: 10 },
        presetLabel: 'm=2 kg, θ=30°, μ=0.30, g=10 m/s²'
      },
      {
        id: 'var-inc-lock',
        title: '变式 2：自锁临界判断',
        sourceTag: '临界自锁压轴',
        prompt:
          '质量 m=5 kg 的滑块放在倾角 θ=30° 的固定斜面上，动摩擦因数 μ=0.60，取 g=10 m/s²。判断滑块状态并求其受到的摩擦力。',
        options: [
          '保持静止，静摩擦力 f=25 N',
          '保持静止，静摩擦力 f≈43.3 N',
          '沿斜面下滑，滑动摩擦力 f=25 N',
          '沿斜面下滑，a≈0.20 m/s²'
        ],
        correctIndex: 0,
        solution:
          'tan30°≈0.577≤μ=0.60，满足自锁条件，滑块保持静止且 a=0；沿斜面平衡得静摩擦力 f=mg sinθ=5×10×0.5=25 N，小于最大静摩擦 μmg cosθ≈52.0 N。',
        canvasPreset: { m: 5, theta: 30, mu: 0.6, g: 10 },
        presetLabel: 'm=5 kg, θ=30°, μ=0.60, g=10 m/s²'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第三章 相互作用、第四章 运动和力的关系',
        requirement: 'core',
        note: '先学力的合成与分解、共点力平衡，再用牛顿第二定律处理斜面加速与自锁临界。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第3章 相互作用、第5章 牛顿运动定律',
        requirement: 'core',
        note: '鲁科版牛顿定律章序较人教后移一节，正交分解置于相互作用章，斜面模型贯穿两章。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第3章 相互作用、第4章 牛顿运动定律',
        requirement: 'core',
        note: '粤教版在相互作用章强调受力分析步骤，斜面自锁作为牛顿定律应用与临界问题处理。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第3章 相互作用、第4章 牛顿运动定律',
        requirement: 'core',
        note: '沪科教版以「受力分析—正交分解—牛顿第二定律」主线呈现，斜面与整体隔离法结合高频。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第3章 相互作用、第4章 牛顿运动定律',
        requirement: 'core',
        note: '教科版在牛顿定律章以情境探究引出斜面正交分解，临界自锁作为拓展与压轴模型。'
      }
    },
    defaultBookSummary: '高中人教版必修第一册第三、四章；五套教材均在必修第一册系统学习，鲁科版牛顿定律后移至第5章'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 2：木块-木板板块模型与 v-t 划痕
 * Canvas 参数：v0 / m1 / m2 / mu1 / mu2
 * onHoverSymbol：v0 / f / a1 / a2 / dx
 * ------------------------------------------------------------------ */

const BLOCK_PLANK_ATOM: KnowledgeAtom = {
  id: 'block-plank',
  code: 'LAG-SR-02',
  title: '木块-木板板块模型与v-t划痕',
  enTitle: 'Block-on-Plank Model & Relative Slip Scratch',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1781,
  yearLabel: '1781',
  figureIds: ['newton', 'lagrange', 'noether'],
  labId: 'block-plank',
  labKind: '2d',
  params: [
    {
      key: 'v0',
      label: '滑块初速度 v₀',
      symbolKey: 'v0',
      role: 'kinematics',
      min: 0.5,
      max: 30,
      step: 0.5,
      defaultValue: 8,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'm1',
      label: '滑块质量 m₁',
      symbolKey: 'm1',
      role: 'neutral',
      min: 0.1,
      max: 20,
      step: 0.1,
      defaultValue: 1,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'm2',
      label: '木板质量 m₂',
      symbolKey: 'm2',
      role: 'neutral',
      min: 0.1,
      max: 40,
      step: 0.1,
      defaultValue: 2,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'mu1',
      label: '块板间动摩擦因数 μ₁',
      symbolKey: 'mu1',
      role: 'neutral',
      min: 0.01,
      max: 1.5,
      step: 0.01,
      defaultValue: 0.4,
      unit: '无量纲',
      digits: 2
    },
    {
      key: 'mu2',
      label: '板地间动摩擦因数 μ₂',
      symbolKey: 'mu2',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 0.01,
      defaultValue: 0.1,
      unit: '无量纲',
      digits: 2
    }
  ],
  prerequisites: ['newton-laws', 'friction', 'kinematics-graph'],
  leadsTo: ['conveyor-belt', 'elastic-collision'],
  planetA: {
    l0WonderCaption:
      '木块在木板上猛地一滑，木板被摩擦力带着一起往前跑；两块木头互相拽着，直到速度相同——v-t 图中两条线之间夹出的面积，就是木块在板上留下的划痕长度。',
    l0PlayPrompt: '拖一拖 v₀ 和两个摩擦因数，看 v-t 两条线什么时候合拢、阴影划痕变长还是变短。',
    l1StoryTitle: '从摩擦定律到板块压轴：两条 v-t 线之间的面积',
    l1Narrative:
      '库仑在 1781 年系统给出滑动摩擦力 f=μN 的规律，但「板块模型」真正成为独立题型，是因为它同时考三件事：摩擦方向由相对运动决定、隔离法求各自加速度、以及 v-t 图像中两条速度线所夹面积等于相对位移。子弹打木块、滑块滑上长木板、地铁制动时货物在车厢地板上打滑，背后都是同一组方程；而摩擦热 Q=fΔx_rel 中的位移必须是相对位移，这正是板块题最容易失分的地方。',
    l2University:
      '设滑块 m₁ 以初速度 v₀ 滑上静止木板 m₂，块板间动摩擦因数 μ₁、板地间 μ₂。相对滑动时块板间摩擦力大小为 f=μ₁m₁g；滑块减速度大小 a₁=f/m₁=μ₁g，木板若能被带动则 a₂=[f−μ₂(m₁+m₂)g]/m₂，若 f≤μ₂(m₁+m₂)g 则木板保持静止（地面静摩擦平衡块对板的摩擦）。当两者达到共同速度后，还要重新检查所需静摩擦是否超过最大静摩擦，不能默认「共速就一定一起走」。相对坐标 r=x₁−x₂ 满足 r¨=−(a₁+a₂)（在 a₂>0 时），首次 r˙=0 对应共速，划痕深度 Δx_rel=v₀²/[2(a₁+a₂)]，摩擦热 Q=fΔx_rel。若地面光滑 μ₂=0，系统水平动量守恒，共速 v=m₁v₀/(m₁+m₂)，且 Q=½m₁v₀²−½(m₁+m₂)v²=½·m₁m₂/(m₁+m₂)v₀²，与约化质量公式一致。',
    l2Equations: [
      {
        label: '块板摩擦与各自加速度',
        latex: 'f=\\mu_1 m_1 g,\\qquad a_1=\\mu_1 g,\\qquad a_2=\\frac{\\mu_1 m_1 g-\\mu_2(m_1+m_2)g}{m_2}',
        note: 'a₂≤0 时木板被地面静摩擦锁住不动，取 a₂=0。'
      },
      {
        label: '共速时间与相对划痕',
        latex: 't_{\\text{共}}=\\frac{v_0}{a_1+a_2},\\qquad \\Delta x_{\\text{rel}}=\\frac{v_0^{2}}{2(a_1+a_2)}',
        note: 'Δx_rel 是 v-t 图中两条速度线之间的面积，也是相对划痕长度。'
      },
      {
        label: '摩擦生热与滑出条件',
        latex: 'Q=f\\,\\Delta x_{\\text{rel}},\\qquad \\Delta x_{\\text{rel}}\\le L_{\\text{板}}',
        note: 'L板 为木板长度；Δx_rel>L板 时滑块会从木板上滑出。'
      },
      {
        label: '地面光滑时的动量与能量',
        latex: 'm_1v_0=(m_1+m_2)v_{\\text{共}},\\qquad Q=\\frac{m_1m_2}{2(m_1+m_2)}v_0^{2}',
        note: '仅地面光滑时才可对系统用动量守恒；有地面摩擦必须用动量定理或隔离法。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-block-newton',
        title: '摩擦方向由「相对」决定',
        body: '滑块相对木板向前，滑块受摩擦力向后、木板受滑块摩擦力向前；地面对木板的摩擦又向后。受力分析时必须先判相对速度方向，再画每一对摩擦力。',
        figureId: 'newton'
      },
      {
        id: 'sn-block-lagrange',
        title: '相对坐标与约化质量',
        body: '把两体问题写成质心运动与相对运动之和，相对坐标 r=x₁−x₂ 的有效质量是约化质量 μ=m₁m₂/(m₁+m₂)，地面光滑时摩擦热 Q=½μv₀² 一步可得。',
        figureId: 'lagrange'
      },
      {
        id: 'sn-block-noether',
        title: '动量守恒与能量耗散并不矛盾',
        body: '地面光滑时水平方向平移对称对应动量守恒，但摩擦把宏观机械能转化为内能，机械能不守恒；诺特定理并不禁止这种耗散，只是能量仍以热的形式留在系统内。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '光滑地面极限：μ₂ → 0，板块系统动量守恒',
      parameterLabel: '板地间动摩擦因数 μ₂ → 0',
      fromEquation: 'a_2=\\frac{\\mu_1m_1g-\\mu_2(m_1+m_2)g}{m_2},\\qquad \\Delta x_{\\text{rel}}=\\frac{v_0^{2}}{2(a_1+a_2)}',
      toEquation: 'v_{\\text{共}}=\\frac{m_1v_0}{m_1+m_2},\\qquad Q=\\frac{m_1m_2}{2(m_1+m_2)}v_0^{2}',
      explanation:
        '当板地摩擦趋于零时，水平方向合外力为零，系统动量守恒，共速只由质量比决定；摩擦热等于初动能减去共速动能，可由相对位移 Q=fΔx_rel 与能量差两条路互验。反之若 μ₂ 足够大使得 μ₂(m₁+m₂)g≥μ₁m₁g，木板被地面锁住，板块问题退化为「滑块在固定长木板上减速」，Δx_rel 就是滑块对地滑行距离。'
    },
    l3Frontier:
      '板块模型是最简单的「非光滑接触 + 两体耦合」系统：摩擦力在相对速度过零时切换方向，数学上属于分段光滑动力系统，可能出现黏滑振荡、滞回与不确定平衡。现代摩擦学与地震力学用速率-状态摩擦律描述断层黏滑，机器人抓取与灵巧手操作则在 2024—2026 年借助触觉传感与摩擦锥控制实现稳定滑动；颗粒流、刹车片与轮胎牵引力的研究，也都在更高精度上重写「f=μN」这张中学受力图。',
    l3References: [
      {
        citation: 'Charles-Augustin de Coulomb, Théorie des machines simples',
        year: '1781',
        insight: '给出静摩擦与动摩擦的实验规律，为板块模型的摩擦力计算提供基础。'
      },
      {
        citation: 'Joseph-Louis Lagrange, Mécanique analytique',
        year: '1788',
        insight: '以广义坐标与约束观念处理多体系统，是相对坐标与约化质量方法的理论源头。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '把空间平移对称性与动量守恒联系起来，解释光滑地面板块系统的动量守恒。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第一册 · 牛顿运动定律；选择性必修第一册 · 动量守恒',
    modelTypeTag: '板块模型 · v-t 划痕压轴',
    plainSummary:
      '板块题先判相对滑动方向，隔离求各自加速度：滑块减速 a₁=μ₁g，木板看地面摩擦是否被带动 a₂=[μ₁m₁g−μ₂(m₁+m₂)g]/m₂；再用 v-t 面积差求相对划痕 Δx_rel，摩擦热 Q=fΔx_rel。',
    livingFormula: {
      id: 'lf-block-plank',
      name: '板块模型与 v-t 划痕活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('f', 'force', 'f')} &= ${symTex('mu1', 'neutral', '\\mu_1')}${symTex('m1', 'neutral', 'm_1')}${symTex('g', 'acceleration', 'g')},\\qquad ${symTex('a1', 'acceleration', 'a_1')} = \\frac{${symTex('f', 'force', 'f')}}{${symTex('m1', 'neutral', 'm_1')}} = ${symTex('mu1', 'neutral', '\\mu_1')}${symTex('g', 'acceleration', 'g')}\\\\[3pt]`,
        `${symTex('a2', 'acceleration', 'a_2')} &= \\frac{${symTex('f', 'force', 'f')} - ${symTex('mu2', 'neutral', '\\mu_2')}(${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})${symTex('g', 'acceleration', 'g')}}{${symTex('m2', 'neutral', 'm_2')}}\\quad (${symTex('a2', 'acceleration', 'a_2')}>0)\\\\[3pt]`,
        `${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')} &= \\frac{${symTex('v0', 'kinematics', 'v_0')}^{2}}{2\\big(${symTex('a1', 'acceleration', 'a_1')}+${symTex('a2', 'acceleration', 'a_2')}\\big)},\\qquad ${symTex('Q', 'energy', 'Q')} = ${symTex('f', 'force', 'f')}\\,${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '地面水平 · 块板间相对滑动 · g=10 m/s²（画布示值）· 木板足够长时不滑出',
      symbols: [
        {
          key: 'v0',
          latex: 'v_0',
          name: '滑块初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿滑块初速度方向为正，木板初速度为 0',
          examPitfall: 'v₀ 是滑块初速度，不是共速；共速要由 v₀−a₁t 或动量/加速度联立求。',
          canvasTargetHint: '滑块右侧 v₀ 箭头与参数滑块'
        },
        {
          key: 'm1',
          latex: 'm_1',
          name: '滑块质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: 'm₁ 变化会改变块板间摩擦力 f=μ₁m₁g，但不动 μ₁ 时滑块减速度 a₁=μ₁g 不变。',
          canvasTargetHint: '滑块本体与质量参数滑块'
        },
        {
          key: 'm2',
          latex: 'm_2',
          name: '木板质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: '地面摩擦力用总质量 (m₁+m₂)g 算正压力，不要漏掉滑块质量。',
          canvasTargetHint: '木板本体与质量参数滑块'
        },
        {
          key: 'mu1',
          latex: '\\mu_1',
          name: '块板间动摩擦因数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '取块板接触面动摩擦因数，μ₁≥0',
          examPitfall: '块板间正压力是 m₁g；不要把地面摩擦的正压力 (m₁+m₂)g 混进来。',
          canvasTargetHint: '块板接触面摩擦标注与参数滑块'
        },
        {
          key: 'mu2',
          latex: '\\mu_2',
          name: '板地间动摩擦因数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '取木板与地面间动摩擦因数，μ₂≥0；μ₂=0 表示光滑地面',
          examPitfall: '地面光滑时 μ₂=0，系统动量守恒；地面粗糙时不能对系统直接用动量守恒。',
          canvasTargetHint: '木板与地面接触面摩擦标注与参数滑块'
        },
        {
          key: 'f',
          latex: 'f',
          name: '块板间滑动摩擦力大小',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '取大小 f=μ₁m₁g；滑块受向后、木板受向前（一对作用反作用）',
          examPitfall: '画布上 f 同时高亮滑块与木板两侧摩擦力；两者等大反向，不是同一个力作用在同一物体上。',
          canvasTargetHint: '滑块与木板上的成对摩擦力矢量 f / f′'
        },
        {
          key: 'a1',
          latex: 'a_1',
          name: '滑块减速加速度大小',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '取大小 a₁=μ₁g，方向与 v₀ 相反（画布箭头向左）',
          examPitfall: 'a₁=μ₁g 与滑块质量无关；求共速时用速度方程 v₁=v₀−a₁t。',
          canvasTargetHint: '滑块上方 a₁ 加速度矢量'
        },
        {
          key: 'a2',
          latex: 'a_2',
          name: '木板加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '沿 v₀ 方向为正；f≤地面最大静摩擦时 a₂=0',
          examPitfall: '必须先算 a₂ 是否为正（木板能否被带动）；a₂=0 时木板静止，不能用 (m₁+m₂) 共速动量式。',
          canvasTargetHint: '木板下方 a₂ 加速度矢量与 a₂=0 标记'
        },
        {
          key: 'dx',
          latex: '\\Delta x_{\\text{rel}}',
          name: '相对位移（划痕长度）',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '取绝对值，等于滑块位移减木板位移；也是 v-t 图中两线间面积',
          examPitfall: '摩擦生热必须用相对位移 Δx_rel，不是滑块对地位移；判断滑出用 Δx_rel 与板长 L 比较。',
          canvasTargetHint: 'v-t 图中 v₁ 与 v₂ 之间的阴影面积 Δx'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力加速度',
          unit: 'm/s²',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '竖直向下，画布取 g=10 m/s²',
          examPitfall: '题目给 10 或 9.8 要按题统一；画布示值固定 g=10。',
          canvasTargetHint: '隐含重力场（画布以 g=10 计算）'
        },
        {
          key: 'Q',
          latex: 'Q',
          name: '摩擦生热',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'Q=fΔx_rel>0，恒为吸热/耗散量',
          examPitfall: 'Q=fΔx_rel 只算相对滑动产生的热；用能量守恒检验时别忘了地面摩擦也可能生热。',
          canvasTargetHint: 'v-t 阴影面积与能量耗散读数'
        }
      ],
      derivationChain: [
        {
          id: 'bp-step-1',
          title: '判相对滑动并求块板摩擦',
          latex: `${symTex('f', 'force', 'f')} = ${symTex('mu1', 'neutral', '\\mu_1')}${symTex('m1', 'neutral', 'm_1')}${symTex('g', 'acceleration', 'g')}`,
          condition: '滑块与木板间存在相对滑动，接触面滑动摩擦 f=μ₁N₁，N₁=m₁g',
          cueWords: ['板块模型', '求摩擦力', '相对滑动'],
          explanation: '滑块相对木板向前滑，块板间摩擦力大小为 μ₁m₁g，对滑块向后、对木板向前。'
        },
        {
          id: 'bp-step-2',
          parentId: 'bp-step-1',
          title: '隔离滑块求减速度',
          latex: `${symTex('a1', 'acceleration', 'a_1')} = \\frac{${symTex('f', 'force', 'f')}}{${symTex('m1', 'neutral', 'm_1')}} = ${symTex('mu1', 'neutral', '\\mu_1')}${symTex('g', 'acceleration', 'g')}`,
          condition: '滑块水平方向只受块板间滑动摩擦力（地面摩擦不直接作用在滑块上）',
          cueWords: ['滑块加速度', '减速', '隔离法'],
          explanation: '滑块减速度大小 a₁=f/m₁=μ₁g，与质量 m₁ 无关。'
        },
        {
          id: 'bp-step-3',
          parentId: 'bp-step-1',
          title: '隔离木板求加速度',
          latex: `${symTex('a2', 'acceleration', 'a_2')} = \\frac{${symTex('f', 'force', 'f')} - ${symTex('mu2', 'neutral', '\\mu_2')}(${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})${symTex('g', 'acceleration', 'g')}}{${symTex('m2', 'neutral', 'm_2')}}`,
          condition: '木板受滑块向前摩擦 f 与地面向后摩擦 μ₂(m₁+m₂)g；若结果≤0 则木板不动 a₂=0',
          cueWords: ['木板加速度', '地面摩擦', '是否被带动'],
          explanation: '先用隔离法比较 f 与地面最大静摩擦，再决定木板是加速还是保持静止。'
        },
        {
          id: 'bp-step-4',
          parentId: 'bp-step-2',
          title: '共速与 v-t 面积求划痕',
          latex: `${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')} = \\frac{${symTex('v0', 'kinematics', 'v_0')}^{2}}{2\\big(${symTex('a1', 'acceleration', 'a_1')}+${symTex('a2', 'acceleration', 'a_2')}\\big)}`,
          condition: '滑动过程中 a₁、a₂ 恒定，首次共速前可用匀变速 v-t 面积差',
          cueWords: ['划痕', '相对位移', 'v-t 图面积', '共速'],
          explanation: 'v-t 图中滑块速度线在木板上方，两线夹角到共速点闭合，所夹三角形面积就是相对位移。'
        },
        {
          id: 'bp-step-5',
          parentId: 'bp-step-4',
          title: '摩擦生热与滑出检验',
          latex: `${symTex('Q', 'energy', 'Q')} = ${symTex('f', 'force', 'f')}\\,${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')},\\qquad ${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')} \\le L_{\\text{板}}`,
          condition: '只计块板相对滑动生热；L板 为木板长度，超过则滑块滑出',
          cueWords: ['摩擦生热', '热量', '是否滑出', '板长至少多少'],
          explanation: '相对滑动距离 Δx_rel 既是生热公式中的位移，也是判断滑块不滑出木板的最小板长条件。'
        }
      ],
      causalRules: [
        {
          paramKey: 'v0',
          effects: {
            v0: 'up',
            f: 'invariant',
            a1: 'invariant',
            a2: 'invariant',
            dx: 'up',
            Q: 'up',
            g: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'v₀ 增大：块板摩擦与两体加速度都不变，共速时间变长，v-t 阴影划痕 Δx 与摩擦热 Q 都增大。'
              : 'v₀ 减小：共速时间变短，相对划痕 Δx 与摩擦热 Q 都减小，f、a₁、a₂ 不变。'
        },
        {
          paramKey: 'm1',
          effects: {
            m1: 'up',
            f: 'up',
            a1: 'invariant',
            a2: 'up',
            dx: 'down',
            Q: 'up',
            g: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm₁ 增大：块板摩擦 f=μ₁m₁g 增大，滑块减速 a₁=μ₁g 不变，木板加速度 a₂ 增大，相对划痕 Δx 变短但摩擦热 Q 反而增大。'
              : 'm₁ 减小：f 减小、a₂ 减小，相对划痕 Δx 变长，Q 减小，a₁ 不变。'
        },
        {
          paramKey: 'm2',
          effects: {
            m2: 'up',
            f: 'invariant',
            a1: 'invariant',
            a2: 'down',
            dx: 'up',
            Q: 'up',
            g: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm₂ 增大：块板摩擦 f 与 a₁ 不变，木板更重更难被带动，a₂ 减小，共速推迟，相对划痕 Δx 与 Q 增大。'
              : 'm₂ 减小：木板更易被带动，a₂ 增大，相对划痕 Δx 与 Q 减小。'
        },
        {
          paramKey: 'mu1',
          effects: {
            mu1: 'up',
            f: 'up',
            a1: 'up',
            a2: 'up',
            dx: 'down',
            Q: 'down',
            g: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'μ₁ 增大：块板摩擦 f、a₁ 与 a₂ 都增大，共速更快，相对划痕 Δx 显著变短；因 Δx∝1/μ₁ 降得比 f 增得快，Q=fΔx 通常减小。'
              : 'μ₁ 减小：f、a₁、a₂ 减小，共速推迟，Δx 变长；Q 在滑动区间通常增大（若木板被地面锁住，Q 趋于初动能全部耗散）。'
        },
        {
          paramKey: 'mu2',
          effects: {
            mu2: 'up',
            f: 'invariant',
            a1: 'invariant',
            a2: 'down',
            dx: 'up',
            Q: 'up',
            g: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'μ₂ 增大：块板间 f 与 a₁ 不变，地面阻力增大使木板 a₂ 减小，共速推迟，相对划痕 Δx 与 Q 增大；μ₂ 过大时 a₂ 降为 0。'
              : 'μ₂ 减小：木板 a₂ 增大，相对划痕 Δx 与 Q 减小；μ₂=0 时系统动量守恒。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '判相对方向与隔离求加速度',
        detail: '先判滑块相对木板向哪滑，画出成对摩擦力：滑块受向后 μ₁m₁g，木板受向前 f 与地面向后 μ₂(m₁+m₂)g；分别隔离求 a₁=μ₁g 与 a₂（注意 a₂ 可能为 0）。'
      },
      {
        step: '02',
        title: 'v-t 图或运动学求共速与划痕',
        detail: '由 v₁=v₀−a₁t、v₂=a₂t 相等求共速时刻，v-t 两线所夹面积就是相对位移 Δx_rel=v₀²/[2(a₁+a₂)]；滑出条件 Δx_rel≤L。'
      },
      {
        step: '03',
        title: '摩擦生热与守恒检验',
        detail: 'Q=fΔx_rel；地面光滑时用动量守恒求共速、用能量差校核 Q；地面粗糙时只能用动量定理或分段能量，共速后还要检查静摩擦是否足以一起运动。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-bp-1',
        symbolKey: 'dx',
        title: '摩擦生热误用对地位移',
        detail: 'Q=fΔx_rel 中的 Δx_rel 是滑块相对木板的位移（v-t 图两条速度线之间的面积），不是滑块对地位移，也不是木板对地位移。'
      },
      {
        id: 'pf-bp-2',
        symbolKey: 'mu2',
        title: '漏掉地面摩擦或误用动量守恒',
        detail: '木板还受地面摩擦 μ₂(m₁+m₂)g；只有 μ₂=0（或地面光滑）时系统水平动量才守恒，有地面摩擦必须隔离/用动量定理。'
      },
      {
        id: 'pf-bp-3',
        symbolKey: 'a2',
        title: '不检查木板是否被带动',
        detail: '若 μ₁m₁g≤μ₂(m₁+m₂)g，木板被地面静摩擦锁住，a₂=0；此时不能直接把共速写成动量守恒的 m₁v₀/(m₁+m₂)。'
      },
      {
        id: 'pf-bp-4',
        symbolKey: 'f',
        title: '一对摩擦力在受力图中画成同一方向',
        detail: '滑块受的摩擦力与木板受的摩擦力是一对作用力与反作用力，等大反向：滑块向后、木板向前，画反会导致加速度全错。'
      }
    ],
    variants: [
      {
        id: 'var-bp-ground-rough',
        title: '变式 1：粗糙地面上的板块 v-t 划痕',
        sourceTag: '板块压轴经典',
        prompt:
          '质量 m₁=1 kg 的滑块以 v₀=8 m/s 滑上静止在粗糙水平面上的木板，木板质量 m₂=2 kg；块板间 μ₁=0.40，板地间 μ₂=0.10，取 g=10 m/s²。求两体加速度、相对划痕长度与摩擦生热。',
        options: [
          'a₁=4 m/s²、a₂=0.5 m/s²，Δx≈7.11 m，Q≈28.4 J',
          'a₁=4 m/s²、a₂=1 m/s²，Δx≈6.40 m，Q≈25.6 J',
          'a₁=4 m/s²、a₂=0.5 m/s²，Δx≈1.78 m，Q≈7.11 J',
          'a₁=4 m/s²、a₂=0，Δx≈8.00 m，Q≈32.0 J'
        ],
        correctIndex: 0,
        solution:
          'f=μ₁m₁g=4 N；地面最大摩擦 μ₂(m₁+m₂)g=3 N<f，木板被带动：a₁=f/m₁=4 m/s²，a₂=(4−3)/2=0.5 m/s²；共速时间 t=8/4.5≈1.78 s，相对划痕 Δx=v₀²/[2(a₁+a₂)]=64/9≈7.11 m；Q=fΔx=4×64/9≈28.4 J。',
        canvasPreset: { v0: 8, m1: 1, m2: 2, mu1: 0.4, mu2: 0.1 },
        presetLabel: 'v₀=8 m/s, m₁=1 kg, m₂=2 kg, μ₁=0.40, μ₂=0.10'
      },
      {
        id: 'var-bp-ground-smooth',
        title: '变式 2：光滑地面与动量守恒校核',
        sourceTag: '动量能量综合变式',
        prompt:
          '质量 m₁=2 kg 的滑块以 v₀=6 m/s 滑上静止在光滑水平面上的木板，木板质量 m₂=3 kg，块板间 μ₁=0.50，取 g=10 m/s²。求相对划痕与摩擦生热。',
        options: [
          'Δx=2.16 m，Q=21.6 J',
          'Δx=2.16 m，Q=36.0 J',
          'Δx=1.20 m，Q=12.0 J',
          'Δx=3.60 m，Q=36.0 J'
        ],
        correctIndex: 0,
        solution:
          '地面光滑：f=μ₁m₁g=10 N，a₁=5 m/s²，a₂=f/m₂=10/3 m/s²；动量守恒得共速 v=m₁v₀/(m₁+m₂)=12/5=2.4 m/s；相对划痕 Δx=v₀²/[2(a₁+a₂)]=36/[2×(5+10/3)]=2.16 m；Q=fΔx=10×2.16=21.6 J，也等于 ½m₁v₀²−½(m₁+m₂)v²=36−14.4=21.6 J。',
        canvasPreset: { v0: 6, m1: 2, m2: 3, mu1: 0.5, mu2: 0 },
        presetLabel: 'v₀=6 m/s, m₁=2 kg, m₂=3 kg, μ₁=0.50, μ₂=0（光滑地面）'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第四章 运动和力的关系；选择性必修第一册 第一章 动量守恒定律',
        requirement: 'core',
        note: '板块的受力与运动在必修1牛顿定律章；涉及摩擦生热、动量守恒的综合压轴在选必1动量章收束。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第5章 牛顿运动定律；选择性必修第一册 第1章 动量及其守恒定律',
        requirement: 'core',
        note: '鲁科版把板块划痕与摩擦生热常放在动量守恒单元作为综合应用，必修1先建立隔离法基础。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第4章 牛顿运动定律；选择性必修第一册 第1章 动量守恒定律',
        requirement: 'core',
        note: '粤教版以「牛顿定律 + 动量」两段衔接，板块模型常与 v-t 图像、相对位移一起考查。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第4章 牛顿运动定律；选择性必修第一册 第1章 动量守恒定律',
        requirement: 'core',
        note: '沪科教版强调隔离法与整体法切换，板块摩擦生热在动量/能量单元做综合训练。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第4章 牛顿运动定律；选择性必修第一册 第1章 动量守恒定律',
        requirement: 'core',
        note: '教科版由情境探究建立摩擦力方向判断，再在选必1动量单元处理板块相对位移与能量损失。'
      }
    },
    defaultBookSummary: '高中人教版必修第一册第四章（受力与加速度）+ 选择性必修第一册第一章（动量与摩擦生热）；五套教材均分两段完成'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 3：传送带模型与摩擦生热
 * Canvas 参数：vBelt / v0 / mu / theta
 * onHoverSymbol：vBelt / v0 / f / Q / mu
 * ------------------------------------------------------------------ */

const CONVEYOR_BELT_ATOM: KnowledgeAtom = {
  id: 'conveyor-belt',
  code: 'LAG-SR-03',
  title: '传送带模型与摩擦生热',
  enTitle: 'Conveyor Belt Model & Frictional Heat',
  era: 'classical-gold',
  domain: 'mechanics-action',
  year: 1868,
  yearLabel: '1868',
  figureIds: ['newton', 'lagrange', 'noether'],
  labId: 'conveyor-belt',
  labKind: '2d',
  params: [
    {
      key: 'vBelt',
      label: '传送带速度 v带',
      symbolKey: 'vBelt',
      role: 'kinematics',
      min: 0.2,
      max: 20,
      step: 0.1,
      defaultValue: 4,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'v0',
      label: '物块初速度 v₀',
      symbolKey: 'v0',
      role: 'kinematics',
      min: 0,
      max: 20,
      step: 0.1,
      defaultValue: 0,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'mu',
      label: '物块与带间动摩擦因数 μ',
      symbolKey: 'mu',
      role: 'neutral',
      min: 0.02,
      max: 1.5,
      step: 0.01,
      defaultValue: 0.4,
      unit: '无量纲',
      digits: 2
    },
    {
      key: 'theta',
      label: '传送带倾角 θ',
      symbolKey: 'theta',
      role: 'neutral',
      min: 0,
      max: 40,
      step: 1,
      defaultValue: 0,
      unit: '°',
      digits: 0
    }
  ],
  prerequisites: ['newton-laws', 'friction', 'work-energy'],
  leadsTo: ['block-plank', 'connected-springs'],
  planetA: {
    l0WonderCaption:
      '传送带一直匀速转动，物块刚放上去时被摩擦力拖着追它；在两速度相同之前，物块相对皮带滑过一段路——这段相对路程乘以摩擦力，就是电机额外付出的热量。',
    l0PlayPrompt: '拖一拖带速 v带、初速 v₀、倾角 θ 与摩擦因数 μ，看物块先加速追带、共速后能否被带上去。',
    l1StoryTitle: '从流水线到倾斜传送带：摩擦方向为何会「翻脸」',
    l1Narrative:
      '19 世纪工业流水线让传送带成为基础机械，也留下了经典的力学难题：物块相对皮带向后滑时受向前摩擦，一旦物块速度超过带速，相对方向反转，摩擦力立刻反向。倾斜传送带还要多问一句：共速以后靠静摩擦能不能被带上去？比较 tanθ 与 μ 就知道。传送带与板块模型最大的区别在于「带速由电机维持」，带本身不参与动量守恒，判断能量时还要额外计入电机做功。',
    l2University:
      '皮带匀速运动，物块相对皮带的速度决定滑动摩擦方向：相对皮带向后则摩擦向前，相对向前则摩擦向后。物块在倾角 θ 的传送带上、以 v₀<v带追带时，沿带方向受滑动摩擦 μmg cosθ 向上与重力分量 mg sinθ 向下，加速度 a=g(μ cosθ−sinθ)；当 θ=0 时退化为 a=μg。追至共速所需时间 t=(v带−v₀)/a（若 a>0），相对位移 Δx_rel=|x物−x带|=(v带−v₀)²/(2a)，摩擦热 Q=fΔx_rel=½m(v带−v₀)²·[μcosθ/(μcosθ−sinθ)]。共速后若 tanθ≤μ，静摩擦可平衡重力分量，物块随带上行（水平带则无相对滑动匀速）；若 tanθ>μ，静摩擦不足，物块继续相对带下滑，此时摩擦向上、加速度仍为 a=g(μcosθ−sinθ)<0，共速只是瞬时。能量上电机做功 W电=ΔEk+ΔEp+Q，摩擦热用相对位移、动能与势能用对地位移。',
    l2Equations: [
      {
        label: '滑动摩擦与沿带加速度',
        latex: 'f=\\mu mg\\cos\\theta,\\qquad a=g(\\mu\\cos\\theta-\\sin\\theta)',
        note: '追带阶段（v₀<v带）摩擦沿带向上；水平带 θ=0 时 a=μg。'
      },
      {
        label: '追带共速时间与相对划痕',
        latex: 't=\\frac{v_{\\text{带}}-v_0}{a},\\qquad \\Delta x_{\\text{rel}}=\\frac{(v_{\\text{带}}-v_0)^{2}}{2a}',
        note: 'Δx_rel 是物块相对皮带的路程，不是物块对地位移；反向追带时取绝对值。'
      },
      {
        label: '摩擦生热与共速后判据',
        latex: 'Q=f\\,\\Delta x_{\\text{rel}},\\qquad \\text{共速后随带条件：}\\ \\tan\\theta\\le\\mu',
        note: '倾斜带共速后不一定一起走；μ<tanθ 时物块会继续下滑。'
      },
      {
        label: '电机能量守恒',
        latex: 'W_{\\text{电}}=\\Delta E_k+\\Delta E_p+Q',
        note: '水平带 ΔEp=0；电机需同时补足物块动能与摩擦热。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-belt-newton',
        title: '摩擦力方向随相对速度改写',
        body: '物块速度小于带速时相对带向后滑，摩擦向前推物块；物块速度大于带速时相对带向前滑，摩擦反向阻碍物块。皮带速度恒定，变化的只是物块速度。',
        figureId: 'newton'
      },
      {
        id: 'sn-belt-lagrange',
        title: '为什么不能对传送带用动量守恒',
        body: '电机对传送带持续做功以维持带速，传送带系统不是孤立系统；对物块而言可用牛顿定律与动能定理，对整个「物块+带+电机」系统则用能量守恒。',
        figureId: 'lagrange'
      },
      {
        id: 'sn-belt-noether',
        title: '摩擦热是能量守恒的必然产物',
        body: '相对滑动时一对滑动摩擦力做功之和等于 −fΔx_rel，机械能减少量 Q=fΔx_rel 转化为内能；这并不违背能量守恒，而是把耗散项明确计入。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '水平传送带极限：θ → 0，a → μg 与恒定生热公式',
      parameterLabel: '倾角 θ → 0（水平带）',
      fromEquation: 'a=g(\\mu\\cos\\theta-\\sin\\theta),\\qquad Q=\\frac{\\mu\\cos\\theta}{\\mu\\cos\\theta-\\sin\\theta}\\cdot\\tfrac{1}{2}m(v_{\\text{带}}-v_0)^{2}',
      toEquation: 'a=\\mu g,\\qquad \\Delta x_{\\text{rel}}=\\frac{(v_{\\text{带}}-v_0)^{2}}{2\\mu g},\\qquad Q=\\tfrac{1}{2}m(v_{\\text{带}}-v_0)^{2}',
      explanation:
        '当传送带水平时，重力沿带分量为零，追带加速度退化为 μg；相对位移与摩擦因数成反比，而 Q=fΔx_rel 中 μ 恰好消去，摩擦热只由质量与相对初末速度决定。反过来若 θ 增大到 μ≤tanθ，共速后静摩擦无法平衡重力分量，物块无法随带上行。'
    },
    l3Frontier:
      '传送带是摩擦驱动与非惯性参考系的教学入口，也是工程中接触传动的原型：带传动、摩擦轮、磁悬浮/气浮传送与柔体输送线都涉及相对滑移与能量耗散。2024—2026 年的智能工厂用视觉与力传感实时估计物料相对皮带速度，防止打滑与堆料；摩擦纳米发电机（TENG）则反过来利用相对滑动把机械能转成电能。中学里的「分阶段求共速、比较 μ 与 tanθ」，对应的正是工程上接触状态的切换判据。',
    l3References: [
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '力与加速度的定量关系是分析物块在传送带上分阶段运动的基础。'
      },
      {
        citation: 'Charles-Augustin de Coulomb, Théorie des machines simples',
        year: '1781',
        insight: '给出滑动摩擦力 f=μN 的规律，使传送带与斜面摩擦问题可定量求解。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '能量守恒的对称性根源，为含摩擦耗散系统的能量账本提供守恒框架。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第一册 · 牛顿运动定律；必修第二册 · 机械能守恒定律',
    modelTypeTag: '传送带模型 · 摩擦生热压轴',
    plainSummary:
      '先判物块相对皮带的速度方向定摩擦方向，求加速度 a=g(μcosθ−sinθ)（水平带 a=μg）；再求追带共速时间与相对位移 Δx_rel，摩擦热 Q=fΔx_rel；倾角带共速后还要判 tanθ≤μ 才能随带上行。',
    livingFormula: {
      id: 'lf-conveyor-belt',
      name: '传送带模型与摩擦生热活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('f', 'force', 'f')} &= ${symTex('mu', 'neutral', '\\mu')}${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}\\cos${symTex('theta', 'neutral', '\\theta')},\\qquad ${symTex('a', 'acceleration', 'a')} = ${symTex('g', 'acceleration', 'g')}\\big(${symTex('mu', 'neutral', '\\mu')}\\cos${symTex('theta', 'neutral', '\\theta')} - \\sin${symTex('theta', 'neutral', '\\theta')}\\big)\\\\[3pt]`,
        `${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')} &= \\frac{\\big(${symTex('vBelt', 'kinematics', 'v_{\\text{带}}')} - ${symTex('v0', 'kinematics', 'v_0')}\\big)^{2}}{2${symTex('a', 'acceleration', 'a')}},\\qquad ${symTex('Q', 'energy', 'Q')} = ${symTex('f', 'force', 'f')}\\,${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')}\\\\[3pt]`,
        `&\\text{共速后随带条件：}\\quad \\tan${symTex('theta', 'neutral', '\\theta')} \\le ${symTex('mu', 'neutral', '\\mu')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '传送带匀速 · 物块初速低于带速追带阶段 · 水平或倾角上行带 · g=10 m/s²（画布示值）',
      symbols: [
        {
          key: 'vBelt',
          latex: 'v_{\\text{带}}',
          name: '传送带速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿皮带运动方向为正，由电机维持恒定',
          examPitfall: '带速恒定不代表物块做匀速运动；物块在追带阶段做匀加速，摩擦方向由相对速度决定。',
          canvasTargetHint: '皮带下方 v带 速度箭头与参数滑块'
        },
        {
          key: 'v0',
          latex: 'v_0',
          name: '物块初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿带运动方向为正；v₀=0 表示轻放',
          examPitfall: 'v₀ 与 v带 大小关系决定初始摩擦方向；v₀>v带 时物块先减速，摩擦反向。',
          canvasTargetHint: '物块初速度虚影箭头与参数滑块'
        },
        {
          key: 'mu',
          latex: '\\mu',
          name: '物块与带间动摩擦因数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '取物块与皮带接触面动摩擦因数，μ≥0',
          examPitfall: '正压力 N=mg cosθ，不是 mg；倾斜带摩擦 f=μmg cosθ。',
          canvasTargetHint: '皮带表面 μ 标签与参数滑块'
        },
        {
          key: 'theta',
          latex: '\\theta',
          name: '传送带倾角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '皮带与水平面夹角，水平带 θ=0',
          examPitfall: '共速后要比较 tanθ 与 μ：tanθ≤μ 才能随带一起运动，否则继续下滑。',
          canvasTargetHint: '皮带倾斜角与参数滑块'
        },
        {
          key: 'f',
          latex: 'f',
          name: '滑动摩擦力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '方向与物块相对皮带运动方向相反；追带阶段沿带向上',
          examPitfall: '摩擦方向不是固定沿带向上：物块超速后相对带向前，摩擦立刻反向。',
          canvasTargetHint: '物块上的摩擦力矢量 f'
        },
        {
          key: 'Q',
          latex: 'Q',
          name: '摩擦生热',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'Q=fΔx_rel>0，相对滑动阶段累计生热',
          examPitfall: 'Q 用相对位移 Δx_rel，不是物块对地位移；电机做功还需另加动能与势能变化。',
          canvasTargetHint: 'HUD 中 Q=fΔx 读数与划痕带'
        },
        {
          key: 'a',
          latex: 'a',
          name: '沿带加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '沿带运动方向为正；追带阶段 a=g(μcosθ−sinθ)',
          examPitfall: '若 g(μcosθ−sinθ)≤0，物块无法追带反而下滑；要先算 a 的正负再谈共速。',
          canvasTargetHint: '物块加速度矢量 a'
        },
        {
          key: 'dx',
          latex: '\\Delta x_{\\text{rel}}',
          name: '相对位移（划痕长度）',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '取绝对值，等于物块对地位移与皮带对地位移之差',
          examPitfall: '划痕/生热用相对位移；求物块对地位移用 x=v₀t+½at²。',
          canvasTargetHint: '皮带表面的划痕带与 HUD Δx 读数'
        },
        {
          key: 'm',
          latex: 'm',
          name: '物块质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正；画布示值取 m=1 kg',
          examPitfall: '画布固定 m=1 kg 仅作示值，计算题要按题目给定质量代入 f、Q 与动能。',
          canvasTargetHint: '物块本体（画布以 m=1 kg 示值计算）'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力加速度',
          unit: 'm/s²',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '竖直向下，画布取 g=10 m/s²',
          examPitfall: '重力沿带分量是 mg sinθ，垂直分量是 mg cosθ，不要代错。',
          canvasTargetHint: '隐含重力场（画布以 g=10 计算）'
        }
      ],
      derivationChain: [
        {
          id: 'cv-step-1',
          title: '判相对方向并求滑动摩擦',
          latex: `${symTex('f', 'force', 'f')} = ${symTex('mu', 'neutral', '\\mu')}${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')}\\cos${symTex('theta', 'neutral', '\\theta')}`,
          condition: '物块与皮带间有相对滑动，正压力 N=mg cosθ',
          cueWords: ['传送带', '摩擦力', '相对滑动'],
          explanation: '先比较 v₀ 与 v带 判物块相对皮带向哪滑，再定摩擦方向；追带阶段摩擦沿带向上，大小 f=μmg cosθ。'
        },
        {
          id: 'cv-step-2',
          parentId: 'cv-step-1',
          title: '沿带列牛顿第二定律',
          latex: `${symTex('a', 'acceleration', 'a')} = ${symTex('g', 'acceleration', 'g')}\\big(${symTex('mu', 'neutral', '\\mu')}\\cos${symTex('theta', 'neutral', '\\theta')} - \\sin${symTex('theta', 'neutral', '\\theta')}\\big)`,
          condition: '追带阶段（物块比带慢）；重力沿带分量 mg sinθ 向下',
          cueWords: ['加速度', '追带', '倾斜传送带'],
          explanation: '沿带方向：μmg cosθ−mg sinθ=ma，质量消去；水平带 θ=0 时 a=μg。'
        },
        {
          id: 'cv-step-3',
          parentId: 'cv-step-2',
          title: '求共速时间与相对划痕',
          latex: `${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')} = \\frac{\\big(${symTex('vBelt', 'kinematics', 'v_{\\text{带}}')} - ${symTex('v0', 'kinematics', 'v_0')}\\big)^{2}}{2${symTex('a', 'acceleration', 'a')}}`,
          condition: 'a>0 且物块在追上带速前未离开传送带',
          cueWords: ['共速', '划痕', '相对位移', '追及'],
          explanation: '以皮带为参考系，物块初相对速度 v₀−v带、加速度 a，相对位移大小就是 (v带−v₀)²/(2a)。'
        },
        {
          id: 'cv-step-4',
          parentId: 'cv-step-3',
          title: '求摩擦生热',
          latex: `${symTex('Q', 'energy', 'Q')} = ${symTex('f', 'force', 'f')}\\,${symTex('dx', 'kinematics', '\\Delta x_{\\text{rel}}')}`,
          condition: '相对滑动阶段；皮带速度恒定，电机同时补充动能与热量',
          cueWords: ['摩擦生热', '热量 Q', '电机多耗'],
          explanation: '相对滑动一对摩擦力做功之和的绝对值等于 fΔx_rel，全部转化为内能。'
        },
        {
          id: 'cv-step-5',
          parentId: 'cv-step-3',
          title: '判共速后能否随带一起运动',
          latex: `\\tan${symTex('theta', 'neutral', '\\theta')} \\le ${symTex('mu', 'neutral', '\\mu')}\\ \\Rightarrow\\ ${symTex('a', 'acceleration', 'a')} = 0\\ (\\text{随带匀速/上行})`,
          condition: '共速之后，若倾斜带需静摩擦平衡 mg sinθ；水平带自然随带',
          cueWords: ['能否一起运动', '共速后', 'μ 与 tanθ'],
          explanation: '共速后所需静摩擦为 mg sinθ，最大静摩擦 μg cosθ；比较 tanθ 与 μ 即可判断随带上行还是继续下滑。'
        }
      ],
      causalRules: [
        {
          paramKey: 'vBelt',
          effects: {
            vBelt: 'up',
            v0: 'invariant',
            f: 'invariant',
            a: 'invariant',
            dx: 'up',
            Q: 'up',
            mu: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'v带 增大：滑动摩擦 f 与追带加速度 a 不变，但速度差变大，相对划痕 Δx 与摩擦热 Q 都增大。'
              : 'v带 减小：速度差变小，相对划痕 Δx 与 Q 都减小，f 与 a 不变。'
        },
        {
          paramKey: 'v0',
          effects: {
            v0: 'up',
            vBelt: 'invariant',
            f: 'invariant',
            a: 'invariant',
            dx: 'down',
            Q: 'down',
            mu: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'v₀ 增大：物块更接近带速，速度差减小，相对划痕 Δx 与 Q 减小；f 与 a 不变（仍处于追带阶段）。'
              : 'v₀ 减小：速度差增大，相对划痕 Δx 与 Q 增大，f 与 a 不变。'
        },
        {
          paramKey: 'mu',
          effects: {
            mu: 'up',
            f: 'up',
            a: 'up',
            dx: 'down',
            Q: 'invariant',
            vBelt: 'invariant',
            v0: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'μ 增大：f=μmg cosθ 增大、追带加速度 a 增大，共速更快、相对划痕 Δx 减小；水平带 Q=½m(v带−v₀)² 与 μ 无关（保持不变），倾斜带 Q 随 μ 增大而减小。'
              : 'μ 减小：f 与 a 减小，相对划痕 Δx 变长；水平带 Q 仍为 ½m(v带−v₀)² 不变，倾斜带 Q 变大。'
        },
        {
          paramKey: 'theta',
          effects: {
            theta: 'up',
            f: 'down',
            a: 'down',
            dx: 'up',
            Q: 'up',
            mu: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'θ 增大：f=μmg cosθ 变小、重力沿带分量增大，追带加速度 a 变小，相对划痕 Δx 变长，摩擦热 Q 增大；接近 μ≤tanθ 时共速后无法随带上行。'
              : 'θ 减小：f 与 a 增大，相对划痕 Δx 与 Q 减小；θ=0 退化为水平带。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '判相对方向定摩擦力',
        detail: '比较 v₀ 与 v带 大小，确定物块相对皮带的滑动方向，从而画出摩擦力方向；倾斜带正压力 N=mg cosθ，滑动摩擦 f=μmg cosθ。'
      },
      {
        step: '02',
        title: '分段求加速度与共速',
        detail: '追带阶段 a=g(μcosθ−sinθ)（水平带 a=μg），求 t=(v带−v₀)/a 与相对位移 Δx_rel=(v带−v₀)²/(2a)；若 a≤0 则物块不会追带。'
      },
      {
        step: '03',
        title: '判共速后行为与能量账',
        detail: '倾斜带比较 tanθ 与 μ 判断能否随带上行；摩擦热 Q=fΔx_rel，电机做功 W电=ΔEk+ΔEp+Q，注意各段用对地位移或相对位移。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-cv-1',
        symbolKey: 'f',
        title: '把摩擦力方向当成一成不变',
        detail: '物块速度一旦超过带速，相对皮带方向反转，摩擦力也立刻反向；要按相对速度分段判断。'
      },
      {
        id: 'pf-cv-2',
        symbolKey: 'theta',
        title: '共速后默认物块与带一起运动',
        detail: '水平带共速后可以一起匀速；倾斜带必须比较 tanθ 与 μ，tanθ>μ 时物块会继续相对带下滑，共速只是瞬时。'
      },
      {
        id: 'pf-cv-3',
        symbolKey: 'dx',
        title: '摩擦生热误用对地位移',
        detail: 'Q=fΔx_rel 中的 Δx_rel 是物块相对皮带的划痕长度，不是物块对地位移，也不是皮带对地位移。'
      },
      {
        id: 'pf-cv-4',
        symbolKey: 'a',
        title: '倾斜带误用 N=mg 或漏掉重力分量',
        detail: '倾斜带 N=mg cosθ、滑动摩擦 μmg cosθ，沿带加速度 a=g(μcosθ−sinθ)；水平带才退化为 a=μg。'
      }
    ],
    variants: [
      {
        id: 'var-cv-horizontal',
        title: '变式 1：水平传送带轻放追带',
        sourceTag: '传送带基础高频',
        prompt:
          '水平传送带以 v带=4 m/s 匀速运动，将质量 m=1 kg 的物块轻放（v₀=0）在皮带上，物块与带间 μ=0.40，取 g=10 m/s²。求追带加速度、相对划痕长度与摩擦生热。',
        options: [
          'a=4 m/s²，Δx=2.0 m，Q=8.0 J',
          'a=4 m/s²，Δx=4.0 m，Q=16 J',
          'a=4 m/s²，Δx=2.0 m，Q=16 J',
          'a=2 m/s²，Δx=4.0 m，Q=8.0 J'
        ],
        correctIndex: 0,
        solution:
          '水平带 θ=0：a=μg=4 m/s²；共速时间 t=v带/a=1 s；物块对地位移 x物=½at²=2 m，皮带位移 x带=v带t=4 m，相对划痕 Δx=4−2=2 m；f=μmg=4 N，Q=fΔx=4×2=8 J（也等于 ½mv带²=8 J）。',
        canvasPreset: { vBelt: 4, v0: 0, mu: 0.4, theta: 0 },
        presetLabel: 'v带=4 m/s, v₀=0, μ=0.40, θ=0°'
      },
      {
        id: 'var-cv-incline',
        title: '变式 2：倾斜传送带共速与生热',
        sourceTag: '倾斜带压轴',
        prompt:
          '倾角 θ=15° 的传送带以 v带=4 m/s 向上匀速运行，将质量 m=1 kg 的物块轻放在底端（v₀=0），物块与带间 μ=0.50，取 g=10 m/s²。求追带阶段加速度、相对划痕与摩擦生热，并判断共速后能否随带上行。',
        options: [
          '能随带上行；a≈2.24 m/s²，Δx≈3.57 m，Q≈17.2 J',
          '不能随带上行；a≈2.24 m/s²，Δx≈3.57 m，Q≈17.2 J',
          '能随带上行；a≈5.0 m/s²，Δx≈1.60 m，Q≈9.6 J',
          '能随带上行；a≈2.24 m/s²，Δx≈7.14 m，Q≈34.4 J'
        ],
        correctIndex: 0,
        solution:
          'f=μmg cos15°≈0.50×10×0.966≈4.83 N；沿带加速度 a=g(μcos15°−sin15°)≈10×(0.483−0.259)≈2.24 m/s²；相对划痕 Δx=v带²/(2a)≈16/4.48≈3.57 m；Q=fΔx≈4.83×3.57≈17.2 J。共速后 tan15°≈0.268<μ=0.50，静摩擦足够，物块随带上行。',
        canvasPreset: { vBelt: 4, v0: 0, mu: 0.5, theta: 15 },
        presetLabel: 'v带=4 m/s, v₀=0, μ=0.50, θ=15°'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第四章 运动和力的关系；必修第二册 第八章 机械能守恒定律',
        requirement: 'core',
        note: '必修1用牛顿定律分析追带分段，必修2在机械能守恒章处理摩擦生热与电机做功。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第5章 牛顿运动定律；必修第二册 第1章 功和机械能',
        requirement: 'core',
        note: '鲁科版在「功和机械能」章强调相对位移与摩擦热，传送带作为能量综合典型情境。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第4章 牛顿运动定律；必修第二册 第4章 机械能及其守恒定律',
        requirement: 'core',
        note: '粤教版把传送带分段运动放在牛顿定律章，能量核算与摩擦热放在机械能章。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第4章 牛顿运动定律；必修第二册 第1章 功和机械能',
        requirement: 'core',
        note: '沪科教版重视倾斜传送带共速判据 μ 与 tanθ 的比较，并联系电机能量守恒。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第4章 牛顿运动定律；必修第二册 第4章 机械能及其守恒定律',
        requirement: 'core',
        note: '教科版以生活情境引入传送带，在机械能章以相对位移求摩擦热并校核能量。'
      }
    },
    defaultBookSummary: '高中人教版必修第一册第四章（动力学）+ 必修第二册第八章（能量）；五套教材均跨必修1、必修2两段学习'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 4：连接体与轻绳/轻弹簧瞬时突变
 * Canvas 参数：m1 / m2 / k / cut
 * onHoverSymbol：Fsp / T / G1 / G2 / a1
 * ------------------------------------------------------------------ */

const CONNECTED_SPRINGS_ATOM: KnowledgeAtom = {
  id: 'connected-springs',
  code: 'LAG-SR-04',
  title: '连接体与轻绳/轻弹簧瞬时突变',
  enTitle: 'Connected Bodies: Instantaneous Change of Strings & Springs',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1678,
  yearLabel: '1678',
  figureIds: ['galileo', 'newton', 'lagrange'],
  labId: 'connected-springs',
  labKind: '2d',
  params: [
    {
      key: 'm1',
      label: '物块 1 质量 m₁',
      symbolKey: 'm1',
      role: 'neutral',
      min: 0.5,
      max: 20,
      step: 0.1,
      defaultValue: 2,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'm2',
      label: '物块 2 质量 m₂',
      symbolKey: 'm2',
      role: 'neutral',
      min: 0.5,
      max: 20,
      step: 0.1,
      defaultValue: 3,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'k',
      label: '弹簧劲度系数 k',
      symbolKey: 'k',
      role: 'neutral',
      min: 20,
      max: 2000,
      step: 10,
      defaultValue: 200,
      unit: 'N/m',
      digits: 0
    },
    {
      key: 'cut',
      label: '剪断方式 cut（0 未剪 / 1 剪轻绳 / 2 剪弹簧）',
      symbolKey: 'cut',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['newton-laws', 'hooks-law', 'constraint-force'],
  leadsTo: ['conveyor-belt', 'elastic-collision'],
  planetA: {
    l0WonderCaption:
      '剪断细绳的瞬间，绳的拉力立刻归零，可弹簧还保持着原来的伸长——所以弹簧上方的物块猛地被弹起，下方物块则直接自由下落。',
    l0PlayPrompt: '切换 cut 的三种状态，看剪断轻绳与剪断弹簧后，两物块的瞬时加速度怎么突然改变。',
    l1StoryTitle: '胡克定律与「瞬时性」：为什么弹簧的反应慢半拍',
    l1Narrative:
      '1678 年胡克发表弹性定律「伸长与受力成正比」，让弹簧成为可计算的力学元件。但中学力学里，弹簧与细绳有一个关键区别：轻弹簧的形变不能在一瞬间改变，剪断瞬间弹簧弹力保持原值；而轻绳（轻杆）质量可忽略，张力由约束瞬时调整，剪断后立刻消失。这个「瞬时性」问题把整体法与隔离法、受力分析、牛顿第二定律揉在一起，是高考必修一动力学的高频压轴；而在真实世界中，弹簧里的弹性波以有限速度传播，突变并非真正无耗时。',
    l2University:
      '分析剪断瞬间的关键是区分「可突变约束力」与「连续内力」：轻绳、轻杆质量为零，其张力由约束条件代数决定，约束解除时张力可瞬间变为零或新值；轻弹簧质量为零时两端弹力相等且形变 x 是状态量，剪断瞬间形变来不及改变，因此 F=kx 保持剪断前的数值。设天花板—弹簧—物块1(m₁)—轻绳—物块2(m₂) 竖直悬挂静止，则剪断前整体平衡得弹簧弹力 F_sp=(m₁+m₂)g，对物块2 得绳张力 T=m₂g，弹簧伸长 x=F_sp/k，弹性势能 E_p=F_sp²/(2k)。竖直向下为正、取向上为正时：剪断轻绳，T→0，F_sp 不变，物块1 受向上 F_sp 与向下 m₁g，a₁=F_sp/m₁−g=m₂g/m₁（向上），物块2 只受重力 a₂=−g；剪断弹簧，弹簧约束解除 F_sp→0，同时 T→0，两物块均只受重力 a₁=a₂=−g。若从微观看，真实弹簧有质量，剪断后形变以纵波速度 c=√(k/ρ_线) 传播，只有经过 L/c 的短时间后弹力才逐段释放，理想轻弹簧模型忽略了这个时间尺度。',
    l2Equations: [
      {
        label: '剪断前的平衡内力',
        latex: 'F_{\\text{sp}}=(m_1+m_2)g,\\qquad T=m_2g,\\qquad x=\\frac{F_{\\text{sp}}}{k}',
        note: '整体法求弹簧弹力，隔离物块2 求绳张力；轻弹簧伸长 x=F/k。'
      },
      {
        label: '剪断轻绳瞬间',
        latex: 'T=0,\\quad F_{\\text{sp}}=(m_1+m_2)g,\\qquad a_1=\\frac{m_2g}{m_1}\\ (\\text{向上}),\\quad a_2=g\\ (\\text{向下})',
        note: '绳张力可突变，弹簧弹力保持原值；物块1 向上加速。'
      },
      {
        label: '剪断弹簧瞬间',
        latex: 'F_{\\text{sp}}=0,\\quad T=0,\\qquad a_1=a_2=g\\ (\\text{均向下})',
        note: '弹簧被剪断后两端约束同时解除，两物块都只受重力。'
      },
      {
        label: '弹簧弹性势能',
        latex: 'E_p=\\frac{1}{2}kx^{2}=\\frac{F_{\\text{sp}}^{2}}{2k}',
        note: '剪断前储存的弹性势能可用于校核瞬时受力或后续能量过程。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-cs-galileo',
        title: '从斜面到连接体：先把对象分清楚',
        body: '伽利略式的受力分解传统提醒我们：剪断后必须分别对物块1、物块2重画受力图，不能把剪断前的整体加速度直接沿用。',
        figureId: 'galileo'
      },
      {
        id: 'sn-cs-newton',
        title: '牛顿第二定律的瞬时性',
        body: 'F=ma 是瞬时关系：加速度由该瞬间合力决定。剪断瞬间弹簧弹力连续而绳张力突变，导致两物块加速度在同一瞬间各自跳变。',
        figureId: 'newton'
      },
      {
        id: 'sn-cs-lagrange',
        title: '约束与广义坐标的视角',
        body: '在拉格朗日力学里，弹簧伸长 x 是独立坐标（有势能 ½kx²），绳长约束则使两物块坐标捆绑；解除绳约束会改变自由度，所以瞬时加速度必须重算。',
        figureId: 'lagrange'
      }
    ],
    limitingCase: {
      title: '理想轻弹簧极限：剪断后 0⁺ 时刻弹力连续',
      parameterLabel: '剪断后时间 Δt → 0⁺（忽略弹簧纵波传播时间）',
      fromEquation: 'F_{\\text{sp}}(t)=k\\,x(t),\\qquad \\frac{\\partial^{2}x}{\\partial t^{2}}\\sim \\frac{k}{\\rho_{\\ell}}',
      toEquation: 'F_{\\text{sp}}(0^{+})=F_{\\text{sp}}(0^{-})=(m_1+m_2)g',
      explanation:
        '真实弹簧有质量，剪断后形变以有限波速在弹簧内传播；当弹簧线密度趋于零或观察时间远小于波传播时间时，整个弹簧瞬间仍保持原伸长，弹力在 0⁺ 时刻连续，这就是中学「弹簧弹力不能突变」模型的适用条件。若弹簧质量不可忽略，剪断后靠近剪断端会先失去张力并产生纵波，不能简单认为全簧弹力不变。'
    },
    l3Frontier:
      '连接体瞬时突变问题本质是「约束动力学 + 波传播时间尺度」：当约束以快于系统弛豫的速度解除，惯性使某些状态量（形变、速度）来不及改变，而约束反力可跳变。现代工程中，串联弹性执行器（SEA）、超材料弹簧、可展开航天机构与仿生肌腱都在设计「弹性储能 + 瞬时释放」；2024—2026 年机器人冲击防护与软体抓手研究，常借这类欠阻尼弹簧-质量模型预测突然断缆或脱钩时的峰值加速度。',
    l3References: [
      {
        citation: 'Robert Hooke, De Potentia Restitutiva',
        year: '1678',
        insight: '提出弹性体的伸长与受力成正比（胡克定律），为弹簧弹力 F=kx 奠基。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '牛顿第二定律的瞬时性，是分析剪断瞬间加速度跳变的核心依据。'
      },
      {
        citation: 'Joseph-Louis Lagrange, Mécanique analytique',
        year: '1788',
        insight: '用约束与广义坐标统一处理连接体系统，解释解除约束后自由度变化与重新受力。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第一册 · 相互作用与牛顿运动定律',
    modelTypeTag: '连接体瞬时性 · 弹簧突变压轴',
    plainSummary:
      '剪断瞬间先分清谁能突变：轻绳张力立刻变 0，轻弹簧形变来不及变、弹力保持剪断前数值；再分别隔离 m₁、m₂ 列牛顿第二定律求瞬时加速度。',
    livingFormula: {
      id: 'lf-connected-springs',
      name: '连接体与弹簧突变活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `\\text{剪断前：}\\quad ${symTex('Fsp', 'force', 'F_{\\text{sp}}')} = (${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})${symTex('g', 'acceleration', 'g')},\\quad ${symTex('T', 'force', 'T')} = ${symTex('m2', 'neutral', 'm_2')}${symTex('g', 'acceleration', 'g')}\\\\[2pt]`,
        `${symTex('G1', 'force', 'G_1')} = ${symTex('m1', 'neutral', 'm_1')}${symTex('g', 'acceleration', 'g')},\\quad ${symTex('G2', 'force', 'G_2')} = ${symTex('m2', 'neutral', 'm_2')}${symTex('g', 'acceleration', 'g')},\\quad ${symTex('x', 'kinematics', 'x')} = \\frac{${symTex('Fsp', 'force', 'F_{\\text{sp}}')}}{${symTex('k', 'neutral', 'k')}}\\\\[3pt]`,
        `${symTex('cut', 'neutral', '\\mathrm{cut}')}=1:\\quad ${symTex('T', 'force', 'T')}=0,\\ ${symTex('Fsp', 'force', 'F_{\\text{sp}}')}=(\\text{保持}),\\quad ${symTex('a1', 'acceleration', 'a_1')} = \\frac{${symTex('Fsp', 'force', 'F_{\\text{sp}}')}}{${symTex('m1', 'neutral', 'm_1')}} - ${symTex('g', 'acceleration', 'g')} = \\frac{${symTex('m2', 'neutral', 'm_2')}}{${symTex('m1', 'neutral', 'm_1')}}${symTex('g', 'acceleration', 'g')},\\quad ${symTex('a2', 'acceleration', 'a_2')} = -${symTex('g', 'acceleration', 'g')}\\\\[3pt]`,
        `${symTex('cut', 'neutral', '\\mathrm{cut}')}=2:\\quad ${symTex('Fsp', 'force', 'F_{\\text{sp}}')}=0,\\ ${symTex('T', 'force', 'T')}=0,\\quad ${symTex('a1', 'acceleration', 'a_1')} = ${symTex('a2', 'acceleration', 'a_2')} = -${symTex('g', 'acceleration', 'g')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '轻绳/轻弹簧质量不计 · 竖直悬挂静止初始状态 · 取向上为正 · g=10 m/s²（画布示值）',
      symbols: [
        {
          key: 'm1',
          latex: 'm_1',
          name: '物块 1 质量（上方）',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: '剪断轻绳瞬间，a₁ 用弹簧弹力 (m₁+m₂)g 除以 m₁ 再减 g，不要漏掉自身重力。',
          canvasTargetHint: '上方物块 m₁ 标注与质量滑块'
        },
        {
          key: 'm2',
          latex: 'm_2',
          name: '物块 2 质量（下方）',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: '剪断前绳张力只等于下方物块重力 m₂g；剪断后绳张力为 0，别再用 m₂g。',
          canvasTargetHint: '下方物块 m₂ 标注与质量滑块'
        },
        {
          key: 'k',
          latex: 'k',
          name: '弹簧劲度系数',
          unit: 'N/m',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'k>0；轻弹簧伸长 x=F/k',
          examPitfall: 'k 只影响形变 x 与弹性势能，不影响剪断瞬间加速度（理想轻弹簧弹力由平衡决定）。',
          canvasTargetHint: '弹簧元件与劲度系数滑块'
        },
        {
          key: 'cut',
          latex: '\\mathrm{cut}',
          name: '剪断方式参数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=未剪；1=剪轻绳；2=剪弹簧（画布离散状态）',
          examPitfall: '剪绳与剪弹簧的瞬时结果完全相反：剪绳弹簧弹力保留，剪弹簧弹力归零。',
          canvasTargetHint: '剪断方式切换控件与状态标签'
        },
        {
          key: 'Fsp',
          latex: 'F_{\\text{sp}}',
          name: '弹簧弹力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿弹簧轴线，对物块1 向上；剪断瞬间（剪绳）保持原值',
          examPitfall: '弹簧弹力由形变决定，剪断瞬间不能突变；但剪断弹簧本身时弹簧已断开，弹力归零。',
          canvasTargetHint: '弹簧元件上的 F_sp 标注与命中区'
        },
        {
          key: 'T',
          latex: 'T',
          name: '轻绳张力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿绳轴线，对物块2 向上；剪断后立刻为 0',
          examPitfall: '轻绳只能拉不能推，剪断后张力骤零，不可当作弹簧一样保持。',
          canvasTargetHint: '连接轻绳与 T 标注命中区'
        },
        {
          key: 'G1',
          latex: 'G_1',
          name: '物块 1 重力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向下',
          examPitfall: '物块1 剪断瞬间仍受重力 m₁g，列式时不要忽略。',
          canvasTargetHint: '物块1 上的重力矢量 G₁'
        },
        {
          key: 'G2',
          latex: 'G_2',
          name: '物块 2 重力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向下',
          examPitfall: '剪断后物块2 只受重力，做自由落体，a₂=g 向下。',
          canvasTargetHint: '物块2 上的重力矢量 G₂'
        },
        {
          key: 'a1',
          latex: 'a_1',
          name: '物块 1 瞬时加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '竖直向上为正；剪绳时 a₁=m₂g/m₁>0，剪弹簧时 a₁=−g',
          examPitfall: 'a₁ 的方向与大小要随 cut 重算：剪绳瞬间向上，剪弹簧瞬间向下。',
          canvasTargetHint: '物块1 上瞬时加速度 a₁ 矢量与读数'
        },
        {
          key: 'a2',
          latex: 'a_2',
          name: '物块 2 瞬时加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '竖直向上为正；剪断后 a₂=−g（向下）',
          examPitfall: '物块2 剪断后只受重力，与 m₂、k 无关，加速度恒为 g 向下。',
          canvasTargetHint: '物块2 上瞬时加速度 a₂ 读数'
        },
        {
          key: 'x',
          latex: 'x',
          name: '弹簧伸长量',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '伸长取正，x=F_sp/k',
          examPitfall: '剪断前伸长由总重力决定；k 越大伸长越小、弹性势能越小。',
          canvasTargetHint: '弹簧伸长虚线标记'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力加速度',
          unit: 'm/s²',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '竖直向下；画布取 g=10 m/s²',
          examPitfall: '画布 g=10 为示值，题目给 9.8 时需按题统一。',
          canvasTargetHint: '隐含重力场（画布以 g=10 计算）'
        }
      ],
      derivationChain: [
        {
          id: 'cs-step-1',
          title: '剪断前整体平衡求弹簧弹力',
          latex: `${symTex('Fsp', 'force', 'F_{\\text{sp}}')} = (${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})${symTex('g', 'acceleration', 'g')},\\qquad ${symTex('x', 'kinematics', 'x')} = \\frac{${symTex('Fsp', 'force', 'F_{\\text{sp}}')}}{${symTex('k', 'neutral', 'k')}}`,
          condition: '剪断前系统静止，整体只受弹簧拉力与总重力',
          cueWords: ['剪断前', '弹簧弹力', '伸长量'],
          explanation: '把 m₁、m₂ 看成一个整体，弹簧弹力等于总重力；再由胡克定律求伸长 x。'
        },
        {
          id: 'cs-step-2',
          parentId: 'cs-step-1',
          title: '隔离下方物块求绳张力',
          latex: `${symTex('T', 'force', 'T')} = ${symTex('G2', 'force', 'G_2')} = ${symTex('m2', 'neutral', 'm_2')}${symTex('g', 'acceleration', 'g')},\\qquad ${symTex('G1', 'force', 'G_1')} = ${symTex('m1', 'neutral', 'm_1')}${symTex('g', 'acceleration', 'g')}`,
          condition: '物块2 剪断前静止，只受重力 G₂ 与绳张力 T',
          cueWords: ['绳张力', '隔离 m₂', '静止'],
          explanation: '隔离下方物块，二力平衡给出 T=m₂g；上方物块重力为 G₁=m₁g。'
        },
        {
          id: 'cs-step-3',
          parentId: 'cs-step-2',
          title: '剪断轻绳瞬间：绳张力突变、弹簧弹力保留',
          latex: `${symTex('T', 'force', 'T')} \\to 0,\\qquad ${symTex('Fsp', 'force', 'F_{\\text{sp}}')} = (${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})${symTex('g', 'acceleration', 'g')}`,
          condition: 'cut=1；剪断瞬间弹簧形变来不及改变，轻绳约束解除张力立刻为零',
          cueWords: ['剪轻绳', '瞬时', '弹簧不突变'],
          explanation: '这是「弹簧弹力不能突变而绳张力可以突变」的核心区别：剪绳后弹簧仍以原弹力拉上方物块。'
        },
        {
          id: 'cs-step-4',
          parentId: 'cs-step-3',
          title: '隔离求剪绳后瞬时加速度',
          latex: `${symTex('a1', 'acceleration', 'a_1')} = \\frac{${symTex('Fsp', 'force', 'F_{\\text{sp}}')} - ${symTex('G1', 'force', 'G_1')}}{${symTex('m1', 'neutral', 'm_1')}} = \\frac{${symTex('m2', 'neutral', 'm_2')}}{${symTex('m1', 'neutral', 'm_1')}}${symTex('g', 'acceleration', 'g')}\\ (\\text{向上}),\\qquad ${symTex('a2', 'acceleration', 'a_2')} = -${symTex('g', 'acceleration', 'g')}`,
          condition: '取向上为正；物块1 受向上弹簧弹力与向下重力，物块2 只受重力',
          cueWords: ['剪绳加速度', 'a₁', 'a₂', '方向'],
          explanation: '物块1 合力向上为 F_sp−m₁g=m₂g，故 a₁=m₂g/m₁；物块2 只受重力，a₂=−g。'
        },
        {
          id: 'cs-step-5',
          parentId: 'cs-step-3',
          title: '剪断弹簧瞬间：两端约束同时解除',
          latex: `${symTex('Fsp', 'force', 'F_{\\text{sp}}')}=0,\\quad ${symTex('T', 'force', 'T')}=0,\\qquad ${symTex('a1', 'acceleration', 'a_1')}=${symTex('a2', 'acceleration', 'a_2')}=-${symTex('g', 'acceleration', 'g')}`,
          condition: 'cut=2；弹簧被剪断，弹力与绳张力都归零',
          cueWords: ['剪弹簧', '自由落体', 'a=g'],
          explanation: '弹簧一旦被剪断就失去约束，两物块都只受重力，瞬时加速度均等于 g 向下。'
        }
      ],
      causalRules: [
        {
          paramKey: 'm1',
          effects: {
            m1: 'up',
            G1: 'up',
            Fsp: 'up',
            x: 'up',
            T: 'invariant',
            G2: 'invariant',
            a1: 'down',
            a2: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm₁ 增大：G₁、总重力 F_sp 与弹簧伸长 x 增大；绳张力 T=m₂g 不变；剪绳后 a₁=m₂g/m₁ 反而减小，a₂ 仍为 g 向下。'
              : 'm₁ 减小：G₁、F_sp 与 x 减小；剪绳后 a₁=m₂g/m₁ 增大，T 与 a₂ 不变。'
        },
        {
          paramKey: 'm2',
          effects: {
            m2: 'up',
            G2: 'up',
            Fsp: 'up',
            T: 'up',
            x: 'up',
            a1: 'up',
            G1: 'invariant',
            a2: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm₂ 增大：G₂、绳张力 T、弹簧弹力 F_sp 与伸长 x 都增大；剪绳后 a₁=m₂g/m₁ 增大，a₂ 仍为 g 向下。'
              : 'm₂ 减小：G₂、T、F_sp 与 x 减小；剪绳后 a₁ 减小，a₂ 不变。'
        },
        {
          paramKey: 'k',
          effects: {
            k: 'up',
            x: 'down',
            Fsp: 'invariant',
            T: 'invariant',
            a1: 'invariant',
            a2: 'invariant',
            G1: 'invariant',
            G2: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'k 增大：弹簧更硬，平衡伸长 x=F_sp/k 变小；剪断前弹力 F_sp 与张力 T 由重力平衡决定，不变；剪断后瞬时加速度也不变（理想轻弹簧）。'
              : 'k 减小：弹簧更软，伸长 x 变大；F_sp、T 与瞬时加速度不变。'
        },
        {
          paramKey: 'cut',
          effects: {
            cut: 'up',
            T: 'down',
            Fsp: 'down',
            a1: 'down',
            a2: 'down'
          },
          summary: (direction) =>
            direction === 'up'
              ? '切到剪断状态（cut 0→1→2）：绳张力立即降为 0；剪绳时弹簧弹力保持、a₁ 向上 m₂g/m₁、a₂ 向下 g；继续切到剪弹簧时 F_sp 也降为 0，两物块都向下 g。'
              : '切回未剪/初态：恢复由弹簧与轻绳共同悬挂的静止状态，T=m₂g、F_sp=(m₁+m₂)g、a₁=a₂=0。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先定剪断前内力',
        detail: '整体法求弹簧弹力 F_sp=(m₁+m₂)g，隔离下方物块求绳张力 T=m₂g；必要时由 x=F_sp/k 求伸长与弹性势能。'
      },
      {
        step: '02',
        title: '按「能否突变」重画受力',
        detail: '剪断瞬间：轻绳张力立刻变为 0；轻弹簧形变来不及变，弹力保持原值（除非剪的是弹簧本身，此时弹力归零）。对每个物块分别画新受力图。'
      },
      {
        step: '03',
        title: '隔离列牛顿第二定律',
        detail: '取向上为正：剪绳时上方物块 a₁=F_sp/m₁−g=m₂g/m₁（向上）、下方物块 a₂=−g；剪弹簧时两物块 a₁=a₂=−g。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-cs-1',
        symbolKey: 'Fsp',
        title: '以为剪断瞬间弹簧弹力也立刻消失',
        detail: '轻弹簧形变不能瞬间改变，剪断轻绳瞬间 F_sp 保持 (m₁+m₂)g；只有剪断弹簧本身时弹簧才失去连接、弹力归零。'
      },
      {
        id: 'pf-cs-2',
        symbolKey: 'T',
        title: '剪断后仍沿用原绳张力',
        detail: '轻绳张力由约束决定，剪断后立刻为 0，不能再用 T=m₂g；下方物块随后做自由落体。'
      },
      {
        id: 'pf-cs-3',
        symbolKey: 'a1',
        title: '漏掉物块自身重力或方向搞反',
        detail: '剪绳瞬间上方物块受向上弹簧弹力 (m₁+m₂)g 与向下重力 m₁g，a₁=(F_sp−m₁g)/m₁=m₂g/m₁ 向上；方向必须由合力方向说明。'
      },
      {
        id: 'pf-cs-4',
        symbolKey: 'cut',
        title: '把剪绳与剪弹簧混为一谈',
        detail: '剪轻绳：弹簧弹力保留、上方物块向上加速；剪弹簧：弹簧与绳约束同时解除、两物块都向下 g。审题先看 cut 是哪一种。'
      }
    ],
    variants: [
      {
        id: 'var-cs-cut-string',
        title: '变式 1：剪断轻绳瞬间的加速度',
        sourceTag: '瞬时性经典题',
        prompt:
          '天花板下用轻弹簧悬挂质量 m₁=2 kg 的物块1，物块1 下用轻绳悬挂质量 m₂=3 kg 的物块2，系统静止，弹簧劲度系数 k=200 N/m，取 g=10 m/s²。剪断轻绳瞬间，求两物块加速度与绳张力。',
        options: [
          'a₁=15 m/s² 向上，a₂=10 m/s² 向下，绳张力瞬间为 0',
          'a₁=10 m/s² 向上，a₂=10 m/s² 向下，绳张力瞬间为 0',
          'a₁=15 m/s² 向下，a₂=10 m/s² 向上，绳张力瞬间为 0',
          'a₁=15 m/s² 向上，a₂=10 m/s² 向下，绳张力仍为 30 N'
        ],
        correctIndex: 0,
        solution:
          '剪断前整体平衡：F_sp=(m₁+m₂)g=50 N；隔离 m₂ 得 T=m₂g=30 N。剪断轻绳瞬间 T=0，弹簧形变不变、F_sp 仍为 50 N；对 m₁：a₁=(F_sp−m₁g)/m₁=(50−20)/2=15 m/s² 向上；对 m₂：只受重力，a₂=10 m/s² 向下。',
        canvasPreset: { m1: 2, m2: 3, k: 200, cut: 1 },
        presetLabel: 'm₁=2 kg, m₂=3 kg, k=200 N/m, cut=1（剪轻绳）'
      },
      {
        id: 'var-cs-cut-spring',
        title: '变式 2：剪断弹簧瞬间与弹性势能',
        sourceTag: '弹簧突变变式',
        prompt:
          '同上装置，取 m₁=1 kg、m₂=2 kg、k=100 N/m，系统静止，g=10 m/s²。求剪断前弹簧伸长量与弹性势能；剪断弹簧瞬间两物块加速度。',
        options: [
          '剪断前 x=0.30 m、Ep=4.5 J；剪断后 a₁=a₂=10 m/s² 向下',
          '剪断前 x=0.30 m、Ep=9.0 J；剪断后 a₁=a₂=10 m/s² 向下',
          '剪断前 x=0.10 m、Ep=4.5 J；剪断后 a₁=10 m/s² 向上、a₂=10 m/s² 向下',
          '剪断前 x=0.30 m、Ep=4.5 J；剪断后 a₁=20 m/s² 向上、a₂=10 m/s² 向下'
        ],
        correctIndex: 0,
        solution:
          '剪断前 F_sp=(1+2)×10=30 N，x=F_sp/k=30/100=0.30 m，Ep=F_sp²/(2k)=900/200=4.5 J。剪断弹簧瞬间弹簧连接解除，F_sp=0、T=0，两物块都只受重力，a₁=a₂=10 m/s² 向下（自由落体）。',
        canvasPreset: { m1: 1, m2: 2, k: 100, cut: 2 },
        presetLabel: 'm₁=1 kg, m₂=2 kg, k=100 N/m, cut=2（剪弹簧）'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第三章 相互作用、第四章 运动和力的关系',
        requirement: 'core',
        note: '胡克定律在相互作用章，整体法/隔离法与瞬时加速度在牛顿定律章；弹簧连接体的动量能量综合在选必1第1章延伸。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第3章 相互作用、第5章 牛顿运动定律',
        requirement: 'core',
        note: '鲁科版把轻绳/轻弹簧瞬时突变放在牛顿定律章作为典型方法探究，强调剪断前后重画受力图。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第3章 相互作用、第4章 牛顿运动定律',
        requirement: 'core',
        note: '粤教版以连接体整体隔离为线索，弹簧瞬时性是牛顿第二定律应用的高频压轴。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第3章 相互作用、第4章 牛顿运动定律',
        requirement: 'core',
        note: '沪科教版重视「轻绳可突变、弹簧不可突变」的模型条件辨析，常与超重失重情境并列。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第3章 相互作用、第4章 牛顿运动定律',
        requirement: 'core',
        note: '教科版由探究弹力与形变关系引入胡克定律，再在牛顿定律章处理剪绳/剪弹簧突变。'
      }
    },
    defaultBookSummary: '高中人教版必修第一册第三、四章；五套教材均在必修第一册学习胡克定律与牛顿第二定律瞬时性'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 5：竖直圆周轻绳 vs 轻杆最高点临界
 * Canvas 参数：v0 / R / g / mode
 * onHoverSymbol：v / R / T / G / Fn
 * ------------------------------------------------------------------ */

const VERTICAL_CIRCLE_ATOM: KnowledgeAtom = {
  id: 'vertical-circle',
  code: 'LAG-SR-05',
  title: '竖直圆周轻绳 vs 轻杆最高点临界',
  enTitle: 'Vertical Circular Motion: Light String vs Light Rod',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1687,
  yearLabel: '1687',
  figureIds: ['galileo', 'newton', 'noether'],
  labId: 'vertical-circle',
  labKind: '2d',
  params: [
    {
      key: 'v0',
      label: '最低点初速度 v₀',
      symbolKey: 'v0',
      role: 'kinematics',
      min: 0,
      max: 40,
      step: 0.1,
      defaultValue: 8,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'R',
      label: '圆周半径 R',
      symbolKey: 'R',
      role: 'field',
      min: 0.2,
      max: 5,
      step: 0.05,
      defaultValue: 0.8,
      unit: 'm',
      digits: 2
    },
    {
      key: 'g',
      label: '重力加速度 g',
      symbolKey: 'g',
      role: 'acceleration',
      min: 1,
      max: 30,
      step: 0.1,
      defaultValue: 10,
      unit: 'm/s²',
      digits: 1
    },
    {
      key: 'mode',
      label: '约束模式 mode（0 轻绳 / 1 轻杆）',
      symbolKey: 'mode',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['circular-motion', 'centripetal-force', 'mechanical-energy'],
  leadsTo: ['orbital-transfer', 'magnetic-bounded'],
  planetA: {
    l0WonderCaption:
      '小球在竖直圆轨道里转圈，到最高点时重力帮它拐弯：轻绳只能拉，所以速度不能太小；轻杆还能托，所以慢到几乎停住也能过顶。',
    l0PlayPrompt: '切换轻绳/轻杆，拖一拖初速度 v₀ 与半径 R，看小球是过顶、摆回还是脱轨。',
    l1StoryTitle: '从牛顿的圆周运动到过山车顶点',
    l1Narrative:
      '1687 年牛顿在《原理》中研究圆周运动与向心力，说明物体要转弯必须有指向圆心的合力。竖直圆周把这个道理推到了临界：最高点重力与轨道弹力都沿半径方向，轻绳只能提供拉力，拉力最小为零时重力恰好提供向心力，于是 v_min=√(gR)；轻杆既能拉也能推，最高点速度可以为零。游乐园过山车在回环顶点靠重力「贴轨」，而杂技演员用长杆连接小球做竖直圆周，杆的支撑能力让临界速度完全不同。',
    l2University:
      '设小球质量 m、轻绳或轻杆长 R，在竖直平面内做圆周运动。以最低点为势能零点，机械能守恒：½mv₀²=½mv²+mgR(1−cosφ)，φ 为从最低点转过的圆心角。最高点 φ=π，v_top²=v₀²−4gR。最高点沿半径指向圆心：mg+T=mv_top²/R，其中 T 为杆/绳弹力（正号表示拉力指向圆心）。轻绳只能拉，要求 T≥0，临界 T=0 给出 v_top,min=√(gR)，代回能量得 v₀,min=√(5gR)；轻杆可提供支持力（T 可负），要求仅 v_top≥0（杆不松弛脱轨），临界 v_top=0，得 v₀,min=2√(gR)。一般位置 φ 处 T=m(v²/R+g cosφ)（cosφ 以最低点为零点偏角；在最高点 cosφ=−1），当绳模型中 T=0 且 v 仍为正时绳松弛，小球转为斜抛/自由落体，这是「脱轨」的物理原因。',
    l2Equations: [
      {
        label: '最高点向心力方程',
        latex: 'mg+T=m\\frac{v_{\\text{顶}}^{2}}{R},\\qquad F_n=m\\frac{v^{2}}{R}',
        note: 'T 正为拉力（绳/杆指向圆心），T 负为杆的支持力。'
      },
      {
        label: '轻绳最高点临界',
        latex: 'T=0\\ \\Rightarrow\\ v_{\\text{顶,min}}=\\sqrt{gR},\\qquad v_{0,\\min}=\\sqrt{5gR}',
        note: '轻绳只能拉，过顶条件 T≥0；v₀超过临界才可能完成整圆。'
      },
      {
        label: '轻杆最高点临界',
        latex: 'v_{\\text{顶,min}}=0,\\qquad v_{0,\\min}=2\\sqrt{gR}',
        note: '轻杆可提供支持力，过顶只需 v顶≥0（重力也由杆支持平衡）。'
      },
      {
        label: '能量守恒联系最低点与最高点',
        latex: '\\tfrac{1}{2}mv_0^{2}=\\tfrac{1}{2}mv_{\\text{顶}}^{2}+mg(2R)',
        note: '只有重力做功（绳/杆弹力垂直速度不做功），机械能守恒。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-vc-galileo',
        title: '从摆到整圆：能量决定能否到顶',
        body: '伽利略研究摆时已注意到高度与速度的交换；竖直圆周不过是把摆线换成了整圆约束，最低点速度决定最高点剩余动能。',
        figureId: 'galileo'
      },
      {
        id: 'sn-vc-newton',
        title: '向心力不是新的力',
        body: '牛顿指出向心力是合力的效果：最高点向心力由重力与杆/绳弹力共同提供，受力分析只画重力与弹力，不能再多画一个「向心力」。',
        figureId: 'newton'
      },
      {
        id: 'sn-vc-noether',
        title: '约束力不做功与机械能守恒',
        body: '轻绳拉力与轻杆支持力始终沿半径、垂直于速度，不做功；系统时间平移对称对应机械能守恒，这正是能量法的依据。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '失重极限：g → 0 时轻绳与轻杆临界差异消失',
      parameterLabel: '重力加速度 g / (v₀²/R) → 0',
      fromEquation: 'v_{0,\\min}=\\sqrt{5gR}\\ (\\text{绳}),\\qquad v_{0,\\min}=2\\sqrt{gR}\\ (\\text{杆})',
      toEquation: 'v_{0,\\min}\\to 0,\\qquad T=\\frac{mv^{2}}{R}',
      explanation:
        '当重力相对惯性离心效应可忽略（g→0，如太空失重环境）时，重力不再在最高点提供向心力，绳与杆的临界初速度都趋于零，维持圆周运动的唯一径向力是拉力 T=mv²/R。反之当 R→0 时临界速度也趋于零，但向心加速度 v²/R 可能很大，需注意模型尺度与相对论/材料强度限制。'
    },
    l3Frontier:
      '竖直圆周的临界问题属于单向约束（unilateral constraint）动力学：绳的张力不能为负，杆的弹力可正可负，导致系统在临界点发生约束切换（绷紧—松弛）并可能转入抛体。现代工程里，过山车回环设计用这一判据控制顶点加速度与乘客过载，离心机与洗衣机脱水、微重力下中国空间站的圆周运动演示则反过来利用或检验约束；2024—2026 年可重复使用火箭回收、系绳航天器（tether）与刚柔耦合机构，都在研究张紧—松弛切换时的动力学稳定性。',
    l3References: [
      {
        citation: 'Galileo Galilei, Discourses and Mathematical Demonstrations Relating to Two New Sciences',
        year: '1638',
        insight: '研究摆与落体能量转化，为竖直圆周中速度与高度关系提供基础。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '提出向心力与圆周运动规律，是最高点临界方程的来源。'
      },
      {
        citation: 'Christiaan Huygens, Horologium Oscillatorium',
        year: '1673',
        insight: '系统分析圆周运动的向心加速度与摆的几何约束，推动约束力理论发展。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第二册 · 圆周运动与机械能守恒定律',
    modelTypeTag: '竖直圆周 · 最高点临界压轴',
    plainSummary:
      '最高点列向心力方程：mg+T=mv²/R；轻绳只能拉，临界 T=0 得 v顶=√(gR)、最低点 v₀=√(5gR)；轻杆能支撑，临界 v顶=0、最低点 v₀=2√(gR)；再结合能量守恒求某点速度与弹力。',
    livingFormula: {
      id: 'lf-vertical-circle',
      name: '竖直圆周轻绳/轻杆临界活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('G', 'force', 'G')} &= ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')},\\qquad ${symTex('Fn', 'acceleration', 'F_n')} = ${symTex('m', 'neutral', 'm')}\\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('R', 'field', 'R')}}\\\\[2pt]`,
        `${symTex('v', 'kinematics', 'v')}^{2} &= ${symTex('v0', 'kinematics', 'v_0')}^{2} - 4${symTex('g', 'acceleration', 'g')}${symTex('R', 'field', 'R')}\\quad (\\text{最高点})\\\\[2pt]`,
        `${symTex('T', 'force', 'T')} &= ${symTex('m', 'neutral', 'm')}\\left(\\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('R', 'field', 'R')}} - ${symTex('g', 'acceleration', 'g')}\\right)\\\\[2pt]`,
        `${symTex('mode', 'neutral', '\\mathrm{mode}')}=0\\ (\\text{轻绳}):\\quad ${symTex('T', 'force', 'T')}\\ge 0 \\Rightarrow ${symTex('v', 'kinematics', 'v')}_{\\text{顶}}\\ge\\sqrt{${symTex('g', 'acceleration', 'g')}${symTex('R', 'field', 'R')}},\\quad ${symTex('v0', 'kinematics', 'v_0')}\\ge\\sqrt{5${symTex('g', 'acceleration', 'g')}${symTex('R', 'field', 'R')}}\\\\[2pt]`,
        `${symTex('mode', 'neutral', '\\mathrm{mode}')}=1\\ (\\text{轻杆}):\\quad ${symTex('v', 'kinematics', 'v')}_{\\text{顶}}\\ge 0 \\Rightarrow ${symTex('v0', 'kinematics', 'v_0')}\\ge 2\\sqrt{${symTex('g', 'acceleration', 'g')}${symTex('R', 'field', 'R')}}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '竖直平面圆周 · 轻绳/轻杆不可伸长 · 忽略阻力 · 画布示值 m=1 kg',
      symbols: [
        {
          key: 'v0',
          latex: 'v_0',
          name: '最低点初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿最低点切线方向，取大小 v₀≥0',
          examPitfall: 'v₀ 是最低点速度，不是最高点速度；过顶临界要用能量换算 v₀,min=√(5gR) 或 2√(gR)。',
          canvasTargetHint: '最低点初速度与参数滑块'
        },
        {
          key: 'R',
          latex: 'R',
          name: '圆周半径（绳长/杆长）',
          unit: 'm',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '圆心到小球球心的距离，R>0',
          examPitfall: '绳长/杆长是半径 R，不是直径；能量变化高度差是 2R。',
          canvasTargetHint: '圆心到小球的虚线半径 R'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力加速度',
          unit: 'm/s²',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '竖直向下为正',
          examPitfall: 'g 增大，临界速度 √(5gR) 与 2√(gR) 都增大；不要固定用 10 而不看题。',
          canvasTargetHint: '小球上的重力矢量 G 与重力场'
        },
        {
          key: 'mode',
          latex: '\\mathrm{mode}',
          name: '约束模式',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=轻绳（只能拉）；1=轻杆（可拉可撑，画布离散切换）',
          examPitfall: '轻绳最高点拉力不能为负，轻杆可以；两者临界初速度不同，审题先看约束类型。',
          canvasTargetHint: '轨道约束样式（细绳/粗杆）与模式切换'
        },
        {
          key: 'v',
          latex: 'v',
          name: '某点瞬时速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿圆周切线方向，取大小 v≥0',
          examPitfall: 'v 与位置有关，最高点由 v²=v₀²−4gR 给出；不要以为全程速度不变。',
          canvasTargetHint: '小球切线速度矢量 v'
        },
        {
          key: 'T',
          latex: 'T',
          name: '绳拉力/杆弹力（径向）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿半径指向圆心为正（拉力）；轻杆 T<0 表示向外支持力',
          examPitfall: '最高点 T=m(v²/R−g)：轻绳要求 T≥0；轻杆 T 可为负但 v²/R≥0，不能把负 T 当成绳。',
          canvasTargetHint: '沿半径的 T 矢量（杆可为反向支持）'
        },
        {
          key: 'G',
          latex: 'G',
          name: '小球重力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向下',
          examPitfall: '最高点重力指向圆心，参与提供向心力；最低点重力背离圆心，方向不同。',
          canvasTargetHint: '小球上竖直向下的重力矢量 G'
        },
        {
          key: 'Fn',
          latex: 'F_n',
          name: '向心力（径向合力）',
          unit: 'N',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '始终指向圆心，大小 mv²/R',
          examPitfall: '向心力是效果力，不是额外受力；受力分析只画 G 与 T，再由合力提供 Fn。',
          canvasTargetHint: '指向圆心的向心力矢量 Fn'
        },
        {
          key: 'm',
          latex: 'm',
          name: '小球质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正；画布示值 m=1 kg',
          examPitfall: '临界速度 v=√(gR) 与质量无关，但拉力/向心力大小与 m 成正比。',
          canvasTargetHint: '小球本体（画布以 m=1 kg 示值）'
        }
      ],
      derivationChain: [
        {
          id: 'vc-step-1',
          title: '最高点列向心力方程',
          latex: `${symTex('G', 'force', 'G')} + ${symTex('T', 'force', 'T')} = ${symTex('Fn', 'acceleration', 'F_n')} = ${symTex('m', 'neutral', 'm')}\\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('R', 'field', 'R')}}`,
          condition: '最高点重力与绳/杆弹力都沿半径指向圆心（T 正为拉力）',
          cueWords: ['最高点', '临界', '向心力方程'],
          explanation: '沿半径指向圆心列牛顿第二定律：mg+T=mv²/R；这是竖直圆周临界的总方程。'
        },
        {
          id: 'vc-step-2',
          parentId: 'vc-step-1',
          title: '轻绳临界：拉力恰好为零',
          latex: `${symTex('T', 'force', 'T')}=0\\ \\Rightarrow\\ ${symTex('G', 'force', 'G')} = ${symTex('m', 'neutral', 'm')}${symTex('g', 'acceleration', 'g')} = ${symTex('m', 'neutral', 'm')}\\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('R', 'field', 'R')}}\\ \\Rightarrow\\ ${symTex('v', 'kinematics', 'v')}_{\\min}=\\sqrt{${symTex('g', 'acceleration', 'g')}${symTex('R', 'field', 'R')}}`,
          condition: '轻绳只能拉不能推，最高点最小拉力为 0',
          cueWords: ['绳临界', '恰好过顶', '√(gR)'],
          explanation: '当绳拉力降为 0 时重力恰好提供全部向心力，得到最高点最小速度 √(gR)。'
        },
        {
          id: 'vc-step-3',
          parentId: 'vc-step-1',
          title: '能量守恒联系最低点速度',
          latex: `${symTex('v', 'kinematics', 'v')}^{2} = ${symTex('v0', 'kinematics', 'v_0')}^{2} - 4${symTex('g', 'acceleration', 'g')}${symTex('R', 'field', 'R')}`,
          condition: '绳/杆弹力不做功，只有重力做功，机械能守恒',
          cueWords: ['最低点速度', '能量守恒', '高度差 2R'],
          explanation: '从最低点到最高点上升 2R：½mv₀²=½mv²+mg·2R，整理得 v²=v₀²−4gR。'
        },
        {
          id: 'vc-step-4',
          parentId: 'vc-step-2',
          title: '轻绳最小初速度',
          latex: `${symTex('v0', 'kinematics', 'v_0')}_{\\min}=\\sqrt{5${symTex('g', 'acceleration', 'g')}${symTex('R', 'field', 'R')}}`,
          condition: '把 v顶²=gR 代入能量式 v₀²=v顶²+4gR',
          cueWords: ['绳最小初速度', '√(5gR)', '能否过顶'],
          explanation: '联立能量与临界条件：v₀²=gR+4gR=5gR，故绳模型最低点至少需要 √(5gR)。'
        },
        {
          id: 'vc-step-5',
          parentId: 'vc-step-1',
          title: '轻杆临界与一般位置弹力',
          latex: `${symTex('mode', 'neutral', '\\mathrm{mode}')}=1:\\ ${symTex('v', 'kinematics', 'v')}_{\\text{顶}}\\ge 0 \\Rightarrow ${symTex('v0', 'kinematics', 'v_0')}_{\\min}=2\\sqrt{${symTex('g', 'acceleration', 'g')}${symTex('R', 'field', 'R')}},\\qquad ${symTex('T', 'force', 'T')}=${symTex('m', 'neutral', 'm')}\\left(\\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('R', 'field', 'R')}}-${symTex('g', 'acceleration', 'g')}\\right)`,
          condition: '轻杆可提供支持力（T 可负）；最高点 T=m(v²/R−g)',
          cueWords: ['杆临界', '支持力', 'T 为负'],
          explanation: '轻杆能托住小球，最高点速度可降到 0，故 v₀,min=2√(gR)；此时 T=−mg 表示杆提供向上支持力。'
        }
      ],
      causalRules: [
        {
          paramKey: 'v0',
          effects: {
            v0: 'up',
            v: 'up',
            T: 'up',
            Fn: 'up',
            G: 'invariant',
            R: 'invariant',
            mode: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'v₀ 增大：同一位置速度 v 更大，向心力 Fn=mv²/R 与径向弹力 T 都增大，重力 G 不变；更容易满足过顶临界。'
              : 'v₀ 减小：同一位置 v、Fn 与 T 都减小；低于临界值时轻绳会在过顶前松弛脱轨，轻杆可能摆回。'
        },
        {
          paramKey: 'R',
          effects: {
            R: 'up',
            v: 'down',
            T: 'down',
            Fn: 'down',
            G: 'invariant',
            v0: 'invariant',
            g: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'R 增大：到同一角度上升高度增加，速度 v 减小，向心力 Fn 与顶部弹力 T 减小；但临界初速度 √(5gR) 或 2√(gR) 反而增大。'
              : 'R 减小：同一角度 v、Fn 与 T 增大；临界初速度减小，更容易过顶。'
        },
        {
          paramKey: 'g',
          effects: {
            g: 'up',
            G: 'up',
            v: 'down',
            T: 'down',
            Fn: 'down',
            v0: 'invariant',
            R: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'g 增大：重力 G 增大，同一初速度下到高点剩余速度 v 减小，Fn 与顶部 T 减小；临界初速度增大，过顶更难。'
              : 'g 减小：G 减小，v、Fn 与 T 增大；临界初速度减小，过顶更容易，趋近失重极限。'
        },
        {
          paramKey: 'mode',
          effects: {
            mode: 'up',
            T: 'down',
            v: 'invariant',
            Fn: 'invariant',
            G: 'invariant',
            R: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '切换为轻杆：最高点允许 v≥0，顶部弹力可降为支持力（T 变负），临界初速度由 √(5gR) 降为 2√(gR)。'
              : '切换为轻绳：绳不能推，最高点必须 T≥0，v顶≥√(gR)，临界初速度升为 √(5gR)，速度不足会松弛脱轨。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '分清约束与临界条件',
        detail: '轻绳只能拉：最高点临界 T=0，v顶=√(gR)、v₀=√(5gR)；轻杆可推可拉：最高点临界 v顶=0、v₀=2√(gR)。先看 mode/约束再列式。'
      },
      {
        step: '02',
        title: '最高点向心力方程',
        detail: '沿半径指向圆心列 mg+T=mv²/R；重力在最高点指向圆心、最低点背离圆心，注意各点重力径向分量的正负。'
      },
      {
        step: '03',
        title: '能量守恒求任意点速度',
        detail: '弹力不做功，½mv₀²=½mv²+mgΔh；把任意点速度代入向心力方程求 T 或 Fn，再判绳是否松弛/杆是否支撑。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-vc-1',
        symbolKey: 'T',
        title: '轻绳临界与轻杆临界混用',
        detail: '轻绳只能拉，最高点要求 T≥0 得 v顶≥√(gR)；轻杆可支撑，v顶≥0 即可。把杆当绳会用错临界初速度。'
      },
      {
        id: 'pf-vc-2',
        symbolKey: 'v0',
        title: '把最高点最小速度当成最低点初速度',
        detail: '最高点临界 v顶=√(gR)，由能量要换算成最低点 v₀=√(5gR)；杆模型最低点 v₀=2√(gR)，不要漏掉 2R 的高度差。'
      },
      {
        id: 'pf-vc-3',
        symbolKey: 'Fn',
        title: '把向心力当成受力分析中的真实力',
        detail: '向心力是径向合力效果，受力图只画重力与绳/杆弹力；最高点 mg+T=mv²/R，最低点 T−mg=mv²/R。'
      },
      {
        id: 'pf-vc-4',
        symbolKey: 'mode',
        title: '忽略脱轨后的运动过程',
        detail: '轻绳未达最高点就可能 T=0 松弛脱轨，随后小球做斜抛或自由落体；判断能否完成整圈不能只算「v顶²>0」。'
      }
    ],
    variants: [
      {
        id: 'var-vc-string',
        title: '变式 1：轻绳模型过顶与最高点拉力',
        sourceTag: '竖直圆周高频',
        prompt:
          '质量 m=1 kg 的小球用长 R=0.8 m 的轻绳系于 O 点，在竖直平面内做圆周运动，最低点初速度 v₀=8 m/s，取 g=10 m/s²。判断能否通过最高点，并求最高点绳拉力。',
        options: [
          '能通过最高点；v顶≈5.66 m/s，T顶=30 N',
          '不能通过最高点，会在到顶前松弛脱轨',
          '恰好通过最高点；v顶=√(gR)≈2.83 m/s，T顶=0',
          '能通过最高点；v顶≈5.66 m/s，T顶=20 N'
        ],
        correctIndex: 0,
        solution:
          '轻绳临界 v₀,min=√(5gR)=√(5×10×0.8)=√40≈6.32 m/s；v₀=8 m/s>6.32 m/s，能通过最高点。v顶²=v₀²−4gR=64−32=32，v顶≈5.66 m/s；T顶=m(v顶²/R−g)=1×(32/0.8−10)=30 N>0，绳绷紧。',
        canvasPreset: { v0: 8, R: 0.8, g: 10, mode: 0 },
        presetLabel: 'v₀=8 m/s, R=0.8 m, g=10 m/s², mode=0（轻绳）'
      },
      {
        id: 'var-vc-rod',
        title: '变式 2：轻杆模型最高点支持力',
        sourceTag: '轻杆临界变式',
        prompt:
          '质量 m=1 kg 的小球固定在长 R=0.8 m 的轻杆一端，绕 O 点在竖直平面内转动，最低点初速度 v₀=6 m/s，取 g=10 m/s²。判断能否通过最高点，并求最高点杆对小球的作用力。',
        options: [
          '能通过最高点；v顶=2 m/s，杆提供 5 N 向上支持力（T=−5 N）',
          '不能通过最高点，会在到顶前摆回',
          '恰好到顶；v顶=0，杆提供 10 N 向上支持力',
          '能通过最高点；v顶=2 m/s，杆提供 5 N 向下拉力（T=5 N）'
        ],
        correctIndex: 0,
        solution:
          '轻杆临界 v₀,min=2√(gR)=2√8≈5.66 m/s；v₀=6 m/s>5.66 m/s，能过顶。v顶²=v₀²−4gR=36−32=4，v顶=2 m/s；最高点 T=m(v顶²/R−g)=1×(4/0.8−10)=5−10=−5 N，负号表示杆对小球提供 5 N 向上支持力。',
        canvasPreset: { v0: 6, R: 0.8, g: 10, mode: 1 },
        presetLabel: 'v₀=6 m/s, R=0.8 m, g=10 m/s², mode=1（轻杆）'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第二册 第六章 圆周运动、第八章 机械能守恒定律',
        requirement: 'core',
        note: '圆周运动章建立向心力方程，机械能章提供最低点—最高点速度换算；轻绳/轻杆临界是高频压轴。'
      },
      'senior-lk': {
        included: true,
        book: '必修第二册 第3章 圆周运动、第1章 功和机械能',
        requirement: 'core',
        note: '鲁科版圆周运动章强调向心力来源分析，机械能章与竖直圆周多过程综合。'
      },
      'senior-yj': {
        included: true,
        book: '必修第二册 第2章 圆周运动、第4章 机械能及其守恒定律',
        requirement: 'core',
        note: '粤教版把竖直圆周放在圆周运动章，临界速度与能量衔接在机械能章完成。'
      },
      'senior-hk': {
        included: true,
        book: '必修第二册 第3章 圆周运动、第1章 功和机械能',
        requirement: 'core',
        note: '沪科教版重视轻绳/轻杆约束差异与脱轨过程分析，常配 v-t/受力图情境。'
      },
      'senior-jk': {
        included: true,
        book: '必修第二册 第2章 圆周运动、第4章 机械能及其守恒定律',
        requirement: 'core',
        note: '教科版「圆周运动与人类文明」为选学拓展，但最高点临界与能量结合仍属必学高频模型。'
      }
    },
    defaultBookSummary: '高中人教版必修第二册第六章（圆周运动）+ 第八章（机械能守恒）；五套教材均在必修第二册学习'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 6：万有引力与霍曼卫星变轨
 * Canvas 参数：r1 / r2 / M / stage
 * onHoverSymbol：G / M / r / v / T
 * ------------------------------------------------------------------ */

const ORBITAL_TRANSFER_ATOM: KnowledgeAtom = {
  id: 'orbital-transfer',
  code: 'LAG-SR-06',
  title: '万有引力与霍曼卫星变轨',
  enTitle: 'Gravitation & Hohmann Orbital Transfer',
  era: 'relativity-quantum',
  domain: 'relativity-gravity',
  year: 1925,
  yearLabel: '1925',
  figureIds: ['newton', 'einstein', 'noether'],
  labId: 'orbital-transfer',
  labKind: '2d',
  params: [
    {
      key: 'r1',
      label: '内轨（近地圆）半径 r₁（×10⁶ m）',
      symbolKey: 'r1',
      role: 'neutral',
      min: 3,
      max: 30,
      step: 0.1,
      defaultValue: 6.8,
      unit: '×10⁶ m',
      digits: 1
    },
    {
      key: 'r2',
      label: '外轨（高轨圆）半径 r₂（×10⁶ m）',
      symbolKey: 'r2',
      role: 'neutral',
      min: 3,
      max: 100,
      step: 0.1,
      defaultValue: 42.2,
      unit: '×10⁶ m',
      digits: 1
    },
    {
      key: 'M',
      label: '中心天体质量 M（×10²⁴ kg）',
      symbolKey: 'M',
      role: 'neutral',
      min: 0.2,
      max: 50,
      step: 0.01,
      defaultValue: 5.97,
      unit: '×10²⁴ kg',
      digits: 2
    },
    {
      key: 'stage',
      label: '变轨模式 stage（0 全程变轨 / 1 转移椭圆 / 2 高轨圆）',
      symbolKey: 'stage',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['circular-motion', 'kepler-laws', 'gravitation'],
  leadsTo: ['magnetic-bounded', 'vertical-circle'],
  planetA: {
    l0WonderCaption:
      '卫星在低轨道上点一次火，就沿椭圆爬到高处；到了高轨道再点一次火，椭圆就变圆——两次小点火，就能把卫星搬到更高的家。',
    l0PlayPrompt: '切换近地圆、转移椭圆、高轨圆，拖一拖半径 r₁、r₂ 与中心天体质量 M，看 v、T 怎么变。',
    l1StoryTitle: '从牛顿大炮到霍曼变轨与嫦娥返回',
    l1Narrative:
      '牛顿在《原理》里设想：从高山水平抛出石头，速度足够大时它下落的弧线与地球曲率相合，就变成绕地卫星。1925 年德国工程师霍曼提出用一条与内外圆轨道相切的椭圆连接两条圆轨道，这就是霍曼转移轨道，至今仍是化学推进卫星变轨最省燃料的基本方案之一。中国探月工程中嫦娥五号、嫦娥六号的轨道修正与月地返回，也都在用万有引力、变轨点速度突变与能量账本这套语言。记住一句口诀：高轨低速大周期，但变轨瞬间要先加速再爬升。',
    l2University:
      '中心天体质量 M，环绕天体质量 m≪M 时，引力提供向心力：GMm/r²=mv²/r=mω²r=m(4π²/T²)r。约去 m 得环绕速度 v=√(GM/r)、角速度 ω=√(GM/r³)、周期 T=2π√(r³/(GM))，可见 r 越大 v、ω 越小而 T 越大，即「高轨低速大周期」。霍曼转移用半长轴 a=(r₁+r₂)/2、离心率 e=(r₂−r₁)/(r₂+r₁) 的椭圆，内轨圆速度 v₁=√(GM/r₁)，转移椭圆近地点速度 v_p=√(GM(2/r₁−1/a))，第一次点火 Δv₁=v_p−v₁>0；远地点转移速度 v_a=√(GM(2/r₂−1/a))，外轨圆速度 v₂=√(GM/r₂)，第二次点火 Δv₂=v₂−v_a>0。变轨点速度关系：同一位置椭圆速度大于圆轨道速度（加速做离心运动），但到达高轨圆轨道后圆速度反而小于低轨圆速度；高轨机械能大于低轨，因为发动机做了正功。实际工程还需考虑有限推力段的损失、轨道倾角改变、摄动与多次修正。',
    l2Equations: [
      {
        label: '万有引力提供向心力',
        latex: '\\frac{GMm}{r^{2}}=m\\frac{v^{2}}{r}=m\\omega^{2}r=m\\left(\\frac{2\\pi}{T}\\right)^{2}r',
        note: '仅适用于圆轨道；m 约去，环绕运动与卫星质量无关。'
      },
      {
        label: '环绕速度、角速度与周期',
        latex: 'v=\\sqrt{\\frac{GM}{r}},\\qquad \\omega=\\sqrt{\\frac{GM}{r^{3}}},\\qquad T=2\\pi\\sqrt{\\frac{r^{3}}{GM}}',
        note: 'r 越大，v、ω 越小，T 越大：高轨低速大周期。'
      },
      {
        label: '霍曼转移半长轴与活力公式',
        latex: 'a=\\frac{r_1+r_2}{2},\\qquad v=\\sqrt{GM\\left(\\frac{2}{r}-\\frac{1}{a}\\right)}',
        note: '转移椭圆在近地点与远地点分别与内外圆相切；活力公式对椭圆与圆都成立。'
      },
      {
        label: '两次点火速度增量',
        latex: '\\Delta v_1=\\sqrt{GM\\left(\\frac{2}{r_1}-\\frac{1}{a}\\right)}-\\sqrt{\\frac{GM}{r_1}},\\qquad \\Delta v_2=\\sqrt{\\frac{GM}{r_2}}-\\sqrt{GM\\left(\\frac{2}{r_2}-\\frac{1}{a}\\right)}',
        note: '两次点火都沿运动方向加速；内轨加速进椭圆，外轨再加速圆化。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-orb-newton',
        title: '牛顿大炮：抛体变成轨道',
        body: '牛顿设想水平抛出物体，速度越大落点越远；当速度达到第一宇宙速度 v=√(GM/R)，物体下落的曲率与地面曲率一致，就一直「落不到地面」，成为近地圆轨道。',
        figureId: 'newton'
      },
      {
        id: 'sn-orb-einstein',
        title: '从牛顿引力到弯曲时空',
        body: '爱因斯坦广义相对论把卫星运动解释为弯曲时空中的测地线；牛顿万有引力是弱场低速极限。水星近日点进动、GPS 时钟校正与引力波探测都显示相对论修正的必要性。',
        figureId: 'einstein'
      },
      {
        id: 'sn-orb-noether',
        title: '机械能为何不是守恒给变轨',
        body: '变轨是发动机对卫星做正功的过程，卫星机械能增加；能量守恒依然成立，只是把推进剂化学能/内能计入「卫星+推进剂」系统。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '近圆极限：r₂ → r₁ 时霍曼椭圆退化为圆轨道',
      parameterLabel: '外轨与内轨半径之比 r₂/r₁ → 1',
      fromEquation: 'a=\\frac{r_1+r_2}{2},\\qquad \\Delta v_1=\\sqrt{GM\\left(\\frac{2}{r_1}-\\frac{1}{a}\\right)}-\\sqrt{\\frac{GM}{r_1}}',
      toEquation: 'a\\to r_1,\\qquad \\Delta v_1\\to 0,\\qquad v\\to\\sqrt{\\frac{GM}{r_1}}',
      explanation:
        '当两圆轨道半径趋于相等时，转移椭圆半长轴趋于 r₁、偏心率趋于零，两次点火速度增量都趋于零，霍曼转移自然退化为原圆轨道自身的环绕运动。反之当 r₂≫r₁ 时转移轨道偏心率趋近 1，所需 Δv₁ 趋近逃逸速度方向，说明高轨转移代价显著增大。'
    },
    l3Frontier:
      '霍曼转移是二体问题里最省燃料的脉冲变轨原型，但现代航天常需在有限推力、摄动与时间约束下优化：低推力电推进用螺旋轨道缓慢抬升，深空任务用引力弹弓与共振借力；NASA 的 DART、ESA 的 Hera 与 2024—2026 年中国天问、嫦娥系列任务，都在做自主导航、轨道修正与月地返回窗口设计。更广义地说，变轨优化是作用量/最优控制问题：在给定推力与燃料预算下寻找使总 Δv 或飞行时间最小的控制律；拉格朗日点、晕轨道与低能转移则展示三体引力场中「不走霍曼也能到」的新路径。',
    l3References: [
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '万有引力定律与「牛顿大炮」思想实验，确立卫星环绕与轨道运动的力学基础。'
      },
      {
        citation: 'Walter Hohmann, Die Erreichbarkeit der Himmelskörper',
        year: '1925',
        insight: '提出用一条与两圆轨道相切的椭圆实现最省燃料的双脉冲转移，即霍曼转移轨道。'
      },
      {
        citation: 'Konstantin Tsiolkovsky, Исследование мировых пространств реактивными приборами',
        year: '1903',
        insight: '建立火箭推进的速度增量与多级火箭理论，使轨道变轨工程成为可能。'
      },
      {
        citation: '中国探月工程：嫦娥六号月背采样返回任务',
        year: '2024',
        insight: '多次近月制动、月地转移与半弹道跳跃再入体现变轨与再入走廊的工程实践。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第二册 · 万有引力与航天',
    modelTypeTag: '卫星变轨 · 双脉冲压轴',
    plainSummary:
      '先记环绕三件套：v=√(GM/r)、ω=√(GM/r³)、T=2π√(r³/(GM))；变轨用「同一点先加速做离心、到高轨再加速圆化」——高轨低速大周期，但变轨点马上加速后速度比原轨道大。',
    livingFormula: {
      id: 'lf-orbital-transfer',
      name: '万有引力与霍曼变轨活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r', 'neutral', 'r')}^{2}} &= \\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('r', 'neutral', 'r')}},\\qquad ${symTex('v', 'kinematics', 'v')} = \\sqrt{\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r', 'neutral', 'r')}}},\\qquad ${symTex('omega', 'kinematics', '\\omega')} = \\sqrt{\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r', 'neutral', 'r')}^{3}}}\\\\[3pt]`,
        `${symTex('T', 'kinematics', 'T')} &= 2\\pi\\sqrt{\\frac{${symTex('r', 'neutral', 'r')}^{3}}{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}},\\qquad ${symTex('stage', 'neutral', '\\mathrm{stage}')}=0:\\ ${symTex('r', 'neutral', 'r')}=${symTex('r1', 'neutral', 'r_1')},\\quad ${symTex('stage', 'neutral', '\\mathrm{stage}')}=2:\\ ${symTex('r', 'neutral', 'r')}=${symTex('r2', 'neutral', 'r_2')}\\\\[3pt]`,
        `${symTex('stage', 'neutral', '\\mathrm{stage}')}=1:\\quad ${symTex('a', 'neutral', 'a')}&=\\frac{${symTex('r1', 'neutral', 'r_1')}+${symTex('r2', 'neutral', 'r_2')}}{2},\\qquad ${symTex('dv1', 'kinematics', '\\Delta v_1')} = \\sqrt{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}\\left(\\frac{2}{${symTex('r1', 'neutral', 'r_1')}}-\\frac{1}{${symTex('a', 'neutral', 'a')}}\\right)} - \\sqrt{\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r1', 'neutral', 'r_1')}}}\\\\[2pt]`,
        `${symTex('dv2', 'kinematics', '\\Delta v_2')} &= \\sqrt{\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r2', 'neutral', 'r_2')}}} - \\sqrt{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}\\left(\\frac{2}{${symTex('r2', 'neutral', 'r_2')}}-\\frac{1}{${symTex('a', 'neutral', 'a')}}\\right)}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '二体圆轨道/霍曼椭圆 · 中心天体 M≫卫星质量 · 画布 r₁、r₂ 以 10⁶ m 计，M 以 10²⁴ kg 计',
      symbols: [
        {
          key: 'r1',
          latex: 'r_1',
          name: '内轨（近地圆）半径',
          unit: '×10⁶ m',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '天体中心到内轨的半径，画布数值单位为 10⁶ m；公式中换算为 m',
          examPitfall: 'r₁ 是轨道半径，不是距地面高度；近地卫星 r₁≈R天体，r=R+h。',
          canvasTargetHint: '内圈圆轨道半径与参数滑块'
        },
        {
          key: 'r2',
          latex: 'r_2',
          name: '外轨（高轨圆）半径',
          unit: '×10⁶ m',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '中心天体到外轨的半径，画布数值单位为 10⁶ m；须满足 r₂>r₁',
          examPitfall: '画布会把 r₂ 强制不小于 1.12r₁；计算题要按题给 r₂ 直接用。',
          canvasTargetHint: '外圈圆轨道半径与参数滑块'
        },
        {
          key: 'M',
          latex: 'M',
          name: '中心天体质量',
          unit: '×10²⁴ kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '位于圆心的中心天体质量，画布数值单位为 10²⁴ kg',
          examPitfall: '万有引力公式中的 M 是中心天体质量；求环绕卫星质量不能用 v、T 直接求出。',
          canvasTargetHint: '中心天体本体与质量参数滑块'
        },
        {
          key: 'stage',
          latex: '\\mathrm{stage}',
          name: '变轨阶段',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=近地圆轨道；1=霍曼转移椭圆；2=高轨圆轨道（画布离散切换）',
          examPitfall: '同一星体在不同 stage 的轨道半径不同，v、T、ω 必须按当前 stage 取 r。',
          canvasTargetHint: '阶段切换控件与当前轨道高亮'
        },
        {
          key: 'G',
          latex: 'G',
          name: '引力常量',
          unit: 'N·m²/kg²',
          vectorType: 'constant',
          role: 'field',
          signConvention: 'G=6.674×10⁻¹¹ N·m²/kg²（题给或常量）',
          examPitfall: '画布取 G=6.674×10⁻¹¹；不同题目可能让用 6.67×10⁻¹¹，按题统一。',
          canvasTargetHint: '万有引力公式中的 G 与矢量 G 标注'
        },
        {
          key: 'r',
          latex: 'r',
          name: '当前轨道半径',
          unit: '×10⁶ m',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '当前所在圆/椭圆位置的半径；stage0 取 r₁，stage2 取 r₂，stage1 随椭圆变化',
          examPitfall: '椭圆转移过程中 r 随时间变化，v 也随时间变化；不能把转移椭圆当圆轨道直接用 v=√(GM/r) 算全程。',
          canvasTargetHint: '中心天体到卫星的实时半径虚线 r'
        },
        {
          key: 'v',
          latex: 'v',
          name: '轨道线速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿轨道切线方向，取大小；圆轨道为恒值，转移椭圆随 r 变化',
          examPitfall: '高轨圆速度更小；但在变轨点加速后进入椭圆瞬间速度比原圆轨道大，不能笼统说「高轨速度大」。',
          canvasTargetHint: '卫星实时速度矢量 v'
        },
        {
          key: 'T',
          latex: 'T',
          name: '运行周期',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '完成一周的时间，恒正；椭圆周期由半长轴 a 决定',
          examPitfall: '转移椭圆周期 T=2π√(a³/(GM))，用半长轴 a=(r₁+r₂)/2，不是用 r₁ 或 r₂。',
          canvasTargetHint: 'HUD 中实时周期 T 读数'
        },
        {
          key: 'omega',
          latex: '\\omega',
          name: '角速度',
          unit: 'rad/s',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'ω=√(GM/r³)，取正值',
          examPitfall: 'ω 与 T 满足 ω=2π/T；高轨 r 大则 ω 小。',
          canvasTargetHint: '卫星绕行角速度与周期读数'
        },
        {
          key: 'a',
          latex: 'a',
          name: '转移椭圆半长轴',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'a=(r₁+r₂)/2，取正值',
          examPitfall: '转移椭圆周期与转移时间必须用半长轴 a，不能用 r₁ 或 r₂ 代替。',
          canvasTargetHint: '转移椭圆长轴与半长轴几何标记'
        },
        {
          key: 'dv1',
          latex: '\\Delta v_1',
          name: '第一次点火速度增量',
          unit: 'm/s',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '沿运动方向加速取正，Δv₁>0',
          examPitfall: 'Δv₁ 是转移椭圆近地点速度与内轨圆速度之差，不是内外圆轨道速度之差。',
          canvasTargetHint: '近地点第一次点火 Δv₁ 标记'
        },
        {
          key: 'dv2',
          latex: '\\Delta v_2',
          name: '第二次点火速度增量',
          unit: 'm/s',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '沿运动方向加速取正，Δv₂>0',
          examPitfall: 'Δv₂ 是外轨圆速度与转移椭圆远地点速度之差，远地点需再次加速圆化。',
          canvasTargetHint: '远地点第二次点火 Δv₂ 标记'
        }
      ],
      derivationChain: [
        {
          id: 'orb-step-1',
          title: '万有引力提供向心力',
          latex: `${symTex('G', 'field', 'G')}\\frac{${symTex('M', 'neutral', 'M')}}{${symTex('r', 'neutral', 'r')}^{2}} = \\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('r', 'neutral', 'r')}}`,
          condition: '圆轨道、中心天体质量 M≫卫星质量、忽略其他天体摄动',
          cueWords: ['万有引力', '向心力', '环绕速度'],
          explanation: '把万有引力等于向心力，卫星质量约去，得到环绕速度与轨道半径的关系。'
        },
        {
          id: 'orb-step-2',
          parentId: 'orb-step-1',
          title: '解出 v、ω、T',
          latex: `${symTex('v', 'kinematics', 'v')} = \\sqrt{\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r', 'neutral', 'r')}}},\\qquad ${symTex('omega', 'kinematics', '\\omega')} = \\sqrt{\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r', 'neutral', 'r')}^{3}}},\\qquad ${symTex('T', 'kinematics', 'T')} = 2\\pi\\sqrt{\\frac{${symTex('r', 'neutral', 'r')}^{3}}{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}}`,
          condition: '同一中心天体、圆轨道；r 指轨道半径而非高度',
          cueWords: ['求周期', '求线速度', '高轨低速大周期'],
          explanation: 'r 越大，v 与 ω 越小、T 越大；三者都由 GM 与 r 唯一决定。'
        },
        {
          id: 'orb-step-3',
          parentId: 'orb-step-2',
          title: '比较内轨与转移椭圆近地点',
          latex: `${symTex('v', 'kinematics', 'v')}_{p} = \\sqrt{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}\\left(\\frac{2}{${symTex('r1', 'neutral', 'r_1')}}-\\frac{1}{${symTex('a', 'neutral', 'a')}}\\right)},\\qquad ${symTex('dv1', 'kinematics', '\\Delta v_1')} = ${symTex('v', 'kinematics', 'v')}_{p} - \\sqrt{\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r1', 'neutral', 'r_1')}}}`,
          condition: '霍曼转移椭圆半长轴 a=(r₁+r₂)/2，近地点与内轨相切',
          cueWords: ['第一次点火', 'Δv₁', '离心运动'],
          explanation: '同一点内轨半径 r₁ 不变，加速使速度超过圆轨道速度，引力不足提供所需向心力，卫星做离心运动进入椭圆。'
        },
        {
          id: 'orb-step-4',
          parentId: 'orb-step-3',
          title: '远地点圆化第二次点火',
          latex: `${symTex('dv2', 'kinematics', '\\Delta v_2')} = \\sqrt{\\frac{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}{${symTex('r2', 'neutral', 'r_2')}}} - \\sqrt{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}\\left(\\frac{2}{${symTex('r2', 'neutral', 'r_2')}}-\\frac{1}{${symTex('a', 'neutral', 'a')}}\\right)}`,
          condition: '转移椭圆远地点与外轨圆相切，远地点半径 r₂',
          cueWords: ['第二次点火', 'Δv₂', '圆化'],
          explanation: '到达远地点时椭圆速度小于高轨圆速度，再沿运动方向加速一次即可圆化。'
        },
        {
          id: 'orb-step-5',
          parentId: 'orb-step-4',
          title: '转移时间与能量结论',
          latex: `${symTex('T', 'kinematics', 'T')}_{\\text{转}} = 2\\pi\\sqrt{\\frac{${symTex('a', 'neutral', 'a')}^{3}}{${symTex('G', 'field', 'G')}${symTex('M', 'neutral', 'M')}}} = \\frac{1}{2}\\left(${symTex('T', 'kinematics', 'T')}_1 + ${symTex('T', 'kinematics', 'T')}_2\\right)`,
          condition: '转移椭圆周期由半长轴 a 定；转移时间为其一半（近地点到远地点）',
          cueWords: ['转移时间', '机械能', '高轨能量大'],
          explanation: '高轨机械能更大但动能更小（势能增加更多）；变轨需要发动机做正功。'
        }
      ],
      causalRules: [
        {
          paramKey: 'r1',
          effects: {
            r1: 'up',
            r: 'up',
            v: 'down',
            T: 'up',
            omega: 'down',
            M: 'invariant',
            G: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'r₁ 增大：近地圆半径变大（转移椭圆半长轴也随之增大），当前轨道线速度 v 减小、周期 T 增大、角速度 ω 减小；M 与 G 不变。'
              : 'r₁ 减小：近地圆半径变小，v 增大、T 减小、ω 增大。'
        },
        {
          paramKey: 'r2',
          effects: {
            r2: 'up',
            r: 'up',
            v: 'down',
            T: 'up',
            omega: 'down',
            M: 'invariant',
            G: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'r₂ 增大：高轨圆与转移椭圆远地点半径变大，v 减小、T 增大、ω 减小；这正是「高轨低速大周期」。'
              : 'r₂ 减小：高轨半径变小，v 增大、T 减小、ω 增大。'
        },
        {
          paramKey: 'M',
          effects: {
            M: 'up',
            G: 'invariant',
            v: 'up',
            T: 'down',
            omega: 'up',
            r: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'M 增大：中心天体引力更强，同半径处 v=√(GM/r) 与 ω 都增大，周期 T 减小；G 与轨道半径不变。'
              : 'M 减小：引力变弱，v 与 ω 减小、T 增大。'
        },
        {
          paramKey: 'stage',
          effects: {
            stage: 'up',
            r: 'up',
            v: 'down',
            T: 'up',
            omega: 'down',
            G: 'invariant',
            M: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'stage 由近地圆（0→转移椭圆→2 高轨圆）推进：轨道半径 r 变大，线速度 v 与角速度 ω 变小，周期 T 变大——高轨低速大周期。'
              : 'stage 向近地退回：r 变小，v 与 ω 变大，T 变小。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先列引力供向心求三量',
        detail: 'GMm/r²=mv²/r=mω²r=m(4π²/T²)r，约去 m 得 v=√(GM/r)、ω=√(GM/r³)、T=2π√(r³/(GM))；r 用轨道半径，不用高度。'
      },
      {
        step: '02',
        title: '同点比较定变轨方向',
        detail: '变轨点同 r 先比速度：加速则所需向心力增大、引力不足，做离心运动抬轨；减速则做向心运动降轨。椭圆转移用半长轴 a=(r₁+r₂)/2 与活力公式。'
      },
      {
        step: '03',
        title: '两圆速度与能量收尾',
        detail: '圆轨道高轨低速大周期；转移椭圆近地点加速 Δv₁、远地点加速 Δv₂ 圆化；高轨机械能更大，需发动机做正功，同步卫星 T=24 h 且在赤道平面。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-orb-1',
        symbolKey: 'r',
        title: '把高度当成轨道半径',
        detail: '万有引力公式中的 r 是球心到球心的轨道半径 r=R天体+h；近地卫星 r≈R天体，不能直接用高度 h 代入。'
      },
      {
        id: 'pf-orb-2',
        symbolKey: 'v',
        title: '变轨点速度比较说反',
        detail: '低轨圆速度大；在变轨点点火加速后瞬间速度变大进入椭圆，但到达高轨圆后圆速度反而小。不能笼统说「高轨速度大」。'
      },
      {
        id: 'pf-orb-3',
        symbolKey: 'T',
        title: '转移周期误用 r₁ 或 r₂',
        detail: '霍曼转移椭圆的周期要用半长轴 a=(r₁+r₂)/2 算 T=2π√(a³/(GM))，转移时间为半个周期；不能直接代某个圆轨道半径。'
      },
      {
        id: 'pf-orb-4',
        symbolKey: 'M',
        title: '中心天体质量与环绕天体质量混淆',
        detail: 'GM=gR² 与 v、T 公式里的 M 是中心天体质量；求环绕卫星质量需要其卫星或双星关系，不能由环绕速度直接求。'
      }
    ],
    variants: [
      {
        id: 'var-orb-low',
        title: '变式 1：近地圆轨道的速度与周期',
        sourceTag: '万有引力基础高频',
        prompt:
          '取地球质量 M=5.97×10²⁴ kg，引力常量 G=6.674×10⁻¹¹ N·m²/kg²。卫星在半径 r₁=6.8×10⁶ m 的近地圆轨道运行，求线速度与周期（结果取合理近似）。',
        options: [
          'v≈7.65 km/s，T≈1.55 h，ω≈1.13×10⁻³ rad/s',
          'v≈3.07 km/s，T≈24.0 h，ω≈7.28×10⁻⁵ rad/s',
          'v≈11.2 km/s，T≈1.55 h，ω≈1.13×10⁻³ rad/s',
          'v≈7.65 km/s，T≈24.0 h，ω≈1.13×10⁻³ rad/s'
        ],
        correctIndex: 0,
        solution:
          'GM=6.674×10⁻¹¹×5.97×10²⁴≈3.984×10¹⁴；v=√(GM/r₁)=√(3.984×10¹⁴/6.8×10⁶)≈7.65×10³ m/s≈7.65 km/s；T=2π√(r₁³/(GM))≈2π√((6.8×10⁶)³/(3.984×10¹⁴))≈5.58×10³ s≈1.55 h；ω=v/r₁≈1.13×10⁻³ rad/s。',
        canvasPreset: { r1: 6.8, r2: 42.2, M: 5.97, stage: 0 },
        presetLabel: 'r₁=6.8×10⁶ m, r₂=42.2×10⁶ m, M=5.97×10²⁴ kg, stage=0（近地圆）'
      },
      {
        id: 'var-orb-high',
        title: '变式 2：高轨圆轨道的「低速大周期」',
        sourceTag: '变轨压轴变式',
        prompt:
          '同上中心天体 M=5.97×10²⁴ kg、G=6.674×10⁻¹¹ N·m²/kg²。卫星进入半径 r₂=4.22×10⁷ m 的高轨圆轨道，求线速度与周期，并与近地圆轨道比较。',
        options: [
          'v≈3.07 km/s，T≈24.0 h，比近地圆速度小、周期大',
          'v≈7.65 km/s，T≈1.55 h，比近地圆速度大、周期小',
          'v≈3.07 km/s，T≈1.55 h，比近地圆速度小、周期小',
          'v≈11.2 km/s，T≈24.0 h，比近地圆速度大、周期大'
        ],
        correctIndex: 0,
        solution:
          'v₂=√(GM/r₂)=√(3.984×10¹⁴/4.22×10⁷)≈3.07×10³ m/s≈3.07 km/s；T₂=2π√(r₂³/(GM))≈8.63×10⁴ s≈23.97 h≈24.0 h；与近地圆相比半径更大，故 v 更小、T 更大（高轨低速大周期）。',
        canvasPreset: { r1: 6.8, r2: 42.2, M: 5.97, stage: 2 },
        presetLabel: 'r₁=6.8×10⁶ m, r₂=42.2×10⁶ m, M=5.97×10²⁴ kg, stage=2（高轨圆）'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第二册 第七章 万有引力与宇宙航行',
        requirement: 'core',
        note: '从行星运动与万有引力定律到宇宙速度、卫星变轨与人造卫星，是必修2压轴主线。'
      },
      'senior-lk': {
        included: true,
        book: '必修第二册 第4章 万有引力定律及航天',
        requirement: 'core',
        note: '鲁科版以航天情境串起万有引力、宇宙速度与变轨，强调「高轨低速大周期」的图像判断。'
      },
      'senior-yj': {
        included: true,
        book: '必修第二册 第3章 万有引力定律',
        requirement: 'core',
        note: '粤教版在万有引力章结合我国航天成就设置卫星变轨与同步卫星综合题。'
      },
      'senior-hk': {
        included: true,
        book: '必修第二册 第4章 万有引力与航天',
        requirement: 'core',
        note: '沪科教版通过卫星发射与变轨过程分析环绕速度、周期与能量变化。'
      },
      'senior-jk': {
        included: true,
        book: '必修第二册 第3章 万有引力定律（「太空探索」选学）',
        requirement: 'core',
        note: '教科版「太空探索」标为选学拓展，但万有引力、宇宙速度与卫星变轨仍为核心考点。'
      }
    },
    defaultBookSummary: '高中人教版必修第二册第七章；五套教材均在必修第二册学习万有引力与航天，教科版「太空探索」为选学'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 7：弹性/完全非弹性碰撞与动量能量
 * Canvas 参数：m1 / m2 / v1 / e
 * onHoverSymbol：m1 / m2 / v1 / p / Ek
 * ------------------------------------------------------------------ */

const ELASTIC_COLLISION_ATOM: KnowledgeAtom = {
  id: 'elastic-collision',
  code: 'LAG-SR-07',
  title: '弹性/完全非弹性碰撞与动量能量',
  enTitle: 'Elastic & Perfectly Inelastic Collisions: Momentum and Energy',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1668,
  yearLabel: '1668',
  figureIds: ['galileo', 'newton', 'lagrange', 'noether'],
  labId: 'elastic-collision',
  labKind: '2d',
  params: [
    {
      key: 'm1',
      label: '入射小球质量 m₁',
      symbolKey: 'm1',
      role: 'neutral',
      min: 0.2,
      max: 10,
      step: 0.1,
      defaultValue: 1,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'm2',
      label: '被碰小球质量 m₂',
      symbolKey: 'm2',
      role: 'neutral',
      min: 0.2,
      max: 10,
      step: 0.1,
      defaultValue: 2,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'v1',
      label: '入射小球初速度 v₁',
      symbolKey: 'v1',
      role: 'kinematics',
      min: 0.5,
      max: 20,
      step: 0.1,
      defaultValue: 4,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'e',
      label: '恢复系数 e（0 完全非弹性 … 1 弹性）',
      symbolKey: 'e',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 0.01,
      defaultValue: 1,
      unit: '无量纲',
      digits: 2
    }
  ],
  prerequisites: ['momentum', 'kinetic-energy', 'momentum-conservation'],
  leadsTo: ['block-plank', 'connected-springs'],
  planetA: {
    l0WonderCaption:
      '两个小球撞在一起，动量总和永远对得上账；弹性碰撞像完美弹开的弹簧，动能一点不损失；完全非弹性碰撞则两球粘在一起，动能损失最大。',
    l0PlayPrompt: '拖一拖两球质量与恢复系数 e，看碰后两球速度、总动量条和动能损失条怎么变化。',
    l1StoryTitle: '1668 年的碰撞论战：动量守恒与动能去哪儿了',
    l1Narrative:
      '1668 年英国皇家学会提出「碰撞问题」，沃利斯、雷恩与惠更斯各自给出答案：惠更斯发现弹性碰撞中相对速度反向且大小不变，这才是「弹性」的准确含义；牛顿后来用三大定律统一了碰撞与动量变化。动量是矢量，碰撞瞬间内力远大于外力时系统动量守恒；但动能不一定守恒：弹性碰撞动能守恒，非弹性碰撞部分机械能转化为内能、声能与形变能，完全非弹性碰撞（碰后共速）损失最大。恢复系数 e 正是把「弹性程度」写成一个 0 到 1 的数字。',
    l2University:
      '一维两体碰撞且被碰球初速 v₂=0 时，动量守恒 m₁v₁=m₁v₁′+m₂v₂′，恢复系数定义 e=(v₂′−v₁′)/v₁（0≤e≤1）。联立得 v₁′=(m₁−e m₂)/(m₁+m₂)v₁，v₂′=(1+e)m₁/(m₁+m₂)v₁。e=1 为弹性碰撞：v₁′=(m₁−m₂)/(m₁+m₂)v₁，v₂′=2m₁/(m₁+m₂)v₁，动能守恒；e=0 为完全非弹性碰撞：v₁′=v₂′=m₁v₁/(m₁+m₂)，动能损失最大 ΔE=½m₁v₁²−½(m₁+m₂)v共²=½·m₁m₂/(m₁+m₂)v₁²。一般 e 时动能损失 ΔE=½μ(1−e²)v₁²，其中约化质量 μ=m₁m₂/(m₁+m₂)。在质心系中弹性碰撞只是两体动量反向，完全非弹性碰撞则两体静止；3D 碰撞还需给定散射角或使用动量矢量守恒与能量方程。碰撞可行性检验：碰后不能相互穿透（同向时 v₁′≤v₂′）、动能不能增加、e∈[0,1]。',
    l2Equations: [
      {
        label: '动量守恒与恢复系数',
        latex: 'm_1v_1=m_1v_1^{\\prime}+m_2v_2^{\\prime},\\qquad e=\\frac{v_2^{\\prime}-v_1^{\\prime}}{v_1}',
        note: '仅当碰撞瞬间系统合外力可忽略时动量守恒；e 描述相对速度恢复程度。'
      },
      {
        label: '一维碰撞碰后速度（v₂=0）',
        latex: 'v_1^{\\prime}=\\frac{m_1-em_2}{m_1+m_2}v_1,\\qquad v_2^{\\prime}=\\frac{(1+e)m_1}{m_1+m_2}v_1',
        note: 'e=1 得弹性碰撞公式；e=0 得完全非弹性共速。'
      },
      {
        label: '动能损失与约化质量',
        latex: '\\Delta E_k=\\frac{1}{2}\\mu(1-e^{2})v_1^{2},\\qquad \\mu=\\frac{m_1m_2}{m_1+m_2}',
        note: 'e=1 时 ΔEk=0；e=0 时损失最大；碰后动能不可能增加。'
      },
      {
        label: '弹性正碰的速度交换特例',
        latex: 'v_1^{\\prime}\\big|_{e=1}=\\frac{m_1-m_2}{m_1+m_2}v_1,\\quad v_2^{\\prime}\\big|_{e=1}=\\frac{2m_1}{m_1+m_2}v_1',
        note: '等质量弹性正碰发生速度交换：m₁=m₂ 时 v₁′=0、v₂′=v₁。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-ec-galileo',
        title: '从伽利略的相对性到碰撞',
        body: '伽利略指出物理规律在不同惯性系中形式相同；碰撞问题里相对速度才是恢复系数的核心，这为后来惠更斯的碰撞理论铺路。',
        figureId: 'galileo'
      },
      {
        id: 'sn-ec-newton',
        title: '动量守恒来自作用反作用',
        body: '碰撞瞬间两球间作用力与反作用力等大反向、作用时间相同，冲量等大反向，系统总动量不变；这是牛顿第三定律的直接推论。',
        figureId: 'newton'
      },
      {
        id: 'sn-ec-noether',
        title: '平移对称性对应动量守恒',
        body: '诺特定理说明空间平移对称性对应动量守恒，时间平移对称性对应能量守恒；碰撞中能量守恒仍成立，只是部分机械能转化为内能。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '等质量弹性极限：m₁ → m₂ 且 e → 1 时速度交换',
      parameterLabel: 'm₁ = m₂ 且 e = 1',
      fromEquation: 'v_1^{\\prime}=\\frac{m_1-em_2}{m_1+m_2}v_1,\\qquad v_2^{\\prime}=\\frac{(1+e)m_1}{m_1+m_2}v_1',
      toEquation: 'v_1^{\\prime}=0,\\qquad v_2^{\\prime}=v_1',
      explanation:
        '当两球质量相等且碰撞完全弹性时，碰后入射球停下、被碰球以原速度前进，称为速度交换；台球定杆、中子减速剂中的氢核碰撞都近似利用这一极限。若 e=0，则两球粘在一起以 v₁/2 共速运动，动能损失一半。'
    },
    l3Frontier:
      '碰撞模型是现代物理的通用语言：粒子对撞机用高能碰撞重建新粒子，冷原子实验用超冷原子碰撞研究量子散射长度与费什巴赫共振，颗粒气体与液滴碰撞则涉及耗散与非弹性塌缩。2024—2026 年的量子模拟、行星撞击成核与航天器微流星体防护研究，都在用「动量守恒 + 能量/恢复系数」或更底层的 S 矩阵描述碰撞；中学的一维弹性/完全非弹性公式，是这些高阶理论的非相对论、低能极限。',
    l3References: [
      {
        citation: 'John Wallis, Mechanica sive De Motu',
        year: '1669',
        insight: '最早系统阐述碰撞中的动量守恒与相对速度规律之一。'
      },
      {
        citation: 'Christiaan Huygens, De Motu Corporum ex Percussione',
        year: '1669',
        insight: '以相对速度反向给出弹性碰撞的正确定律，发现等质量球速度交换。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '用运动定律与动量观点统一碰撞研究，为恢复系数与碰撞理论奠定基础。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '空间平移对称性对应动量守恒，时间平移对称性对应能量守恒，为碰撞守恒律提供对称性解释。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第一册 · 动量守恒定律',
    modelTypeTag: '一维碰撞 · 动量能量压轴',
    plainSummary:
      '先规定正方向、判动量守恒，再写动量方程与恢复系数（或动能方程）：v₁′=[(m₁−e m₂)/(m₁+m₂)]v₁、v₂′=(1+e)m₁v₁/(m₁+m₂)；动能损失 ΔEk=½μ(1−e²)v₁²，e=1 弹性、e=0 共速损失最大。',
    livingFormula: {
      id: 'lf-elastic-collision',
      name: '弹性/完全非弹性碰撞活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('p', 'energy', 'p')} &= ${symTex('m1', 'neutral', 'm_1')}${symTex('v1', 'kinematics', 'v_1')},\\qquad ${symTex('Ek', 'energy', 'E_k')} = \\frac{1}{2}${symTex('m1', 'neutral', 'm_1')}${symTex('v1', 'kinematics', 'v_1')}^{2}\\\\[2pt]`,
        `${symTex('v1f', 'kinematics', 'v_1^{\\prime}')} &= \\frac{${symTex('m1', 'neutral', 'm_1')} - ${symTex('e', 'neutral', 'e')}${symTex('m2', 'neutral', 'm_2')}}{${symTex('m1', 'neutral', 'm_1')} + ${symTex('m2', 'neutral', 'm_2')}}${symTex('v1', 'kinematics', 'v_1')},\\qquad ${symTex('v2f', 'kinematics', 'v_2^{\\prime}')} = \\frac{(1+${symTex('e', 'neutral', 'e')})${symTex('m1', 'neutral', 'm_1')}}{${symTex('m1', 'neutral', 'm_1')} + ${symTex('m2', 'neutral', 'm_2')}}${symTex('v1', 'kinematics', 'v_1')}\\\\[2pt]`,
        `${symTex('dEk', 'energy', '\\Delta E_k')} &= \\frac{1}{2}\\frac{${symTex('m1', 'neutral', 'm_1')}${symTex('m2', 'neutral', 'm_2')}}{${symTex('m1', 'neutral', 'm_1')} + ${symTex('m2', 'neutral', 'm_2')}}(1-${symTex('e', 'neutral', 'e')}^{2})${symTex('v1', 'kinematics', 'v_1')}^{2}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '一维正碰 · 被碰球初速度为零 · 碰撞瞬间内力远大于外力 · 0≤e≤1',
      symbols: [
        {
          key: 'm1',
          latex: 'm_1',
          name: '入射小球质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: 'm₁ 变化会同时改变碰后两球速度与约化质量，不能只改动量不改能量。',
          canvasTargetHint: '左侧入射球 m₁ 与质量滑块'
        },
        {
          key: 'm2',
          latex: 'm_2',
          name: '被碰小球质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正；画布初始静止 v₂=0',
          examPitfall: 'm₂ 增大时入射球可能反弹（v₁′<0），答案要带负号说明方向。',
          canvasTargetHint: '右侧被碰球 m₂ 与质量滑块'
        },
        {
          key: 'v1',
          latex: 'v_1',
          name: '入射球初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '向右为正；被碰球初速度 v₂=0',
          examPitfall: '公式只适用于 v₂=0；若被碰球也有初速，必须用一般动量+能量/恢复系数联立。',
          canvasTargetHint: '入射球速度矢量 v₁ 与参数滑块'
        },
        {
          key: 'e',
          latex: 'e',
          name: '恢复系数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0≤e≤1；e=1 完全弹性，e=0 完全非弹性，中间为一般非弹性',
          examPitfall: 'e>1 不允许（能量会增加）；e=0 才是碰后共速，e=1 才是动能守恒。',
          canvasTargetHint: '恢复系数滑块与 e 读数'
        },
        {
          key: 'p',
          latex: 'p',
          name: '系统总动量（碰前）',
          unit: 'kg·m/s',
          vectorType: 'vector',
          role: 'energy',
          signConvention: '以 v₁ 方向为正；碰前后总动量相等',
          examPitfall: '动量是矢量，反向速度带负号；p=m₁v₁ 不能把动能或标量速度相加。',
          canvasTargetHint: '动量守恒对比条（碰前/碰后）'
        },
        {
          key: 'Ek',
          latex: 'E_k',
          name: '碰前系统动能',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'Ek=½m₁v₁²，恒正',
          examPitfall: '动能是标量，反向速度平方仍为正；碰后动能 Ek′≤Ek，不能增加。',
          canvasTargetHint: '动能与热损失堆叠条（碰前）'
        },
        {
          key: 'v1f',
          latex: 'v_1^{\\prime}',
          name: '入射球碰后速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '向右为正；负值表示反弹',
          examPitfall: 'v₁′=(m₁−e m₂)/(m₁+m₂)v₁，m₁<e m₂ 时为负（反弹）；不要丢负号。',
          canvasTargetHint: '碰撞后左侧球速度矢量 v₁′'
        },
        {
          key: 'v2f',
          latex: 'v_2^{\\prime}',
          name: '被碰球碰后速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '向右为正；被碰球碰后总沿 v₁ 方向',
          examPitfall: 'v₂′=(1+e)m₁/(m₁+m₂)v₁，恒正；完全非弹性时与 v₁′相等。',
          canvasTargetHint: '碰撞后右侧球速度矢量 v₂′'
        },
        {
          key: 'dEk',
          latex: '\\Delta E_k',
          name: '碰撞动能损失',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'ΔEk=Ek碰前−Ek碰后≥0，转化为内能/声能等',
          examPitfall: '弹性碰撞 ΔEk=0；完全非弹性 ΔEk=½μv₁² 最大；不能把动量守恒当成动能守恒。',
          canvasTargetHint: '能量条中红色热损失段 ΔEk'
        }
      ],
      derivationChain: [
        {
          id: 'ec-step-1',
          title: '写碰前动量与动能',
          latex: `${symTex('p', 'energy', 'p')} = ${symTex('m1', 'neutral', 'm_1')}${symTex('v1', 'kinematics', 'v_1')},\\qquad ${symTex('Ek', 'energy', 'E_k')} = \\frac{1}{2}${symTex('m1', 'neutral', 'm_1')}${symTex('v1', 'kinematics', 'v_1')}^{2}`,
          condition: '被碰球初速度为零，规定 v₁ 方向为正',
          cueWords: ['碰前动量', '碰前动能', '正方向'],
          explanation: '先选系统、定正方向，写出碰前总动量与总动能；动量是矢量、动能是标量。'
        },
        {
          id: 'ec-step-2',
          parentId: 'ec-step-1',
          title: '列动量守恒与恢复系数',
          latex: `${symTex('m1', 'neutral', 'm_1')}${symTex('v1', 'kinematics', 'v_1')} = ${symTex('m1', 'neutral', 'm_1')}${symTex('v1f', 'kinematics', 'v_1^{\\prime}')} + ${symTex('m2', 'neutral', 'm_2')}${symTex('v2f', 'kinematics', 'v_2^{\\prime}')},\\qquad ${symTex('e', 'neutral', 'e')} = \\frac{${symTex('v2f', 'kinematics', 'v_2^{\\prime}')} - ${symTex('v1f', 'kinematics', 'v_1^{\\prime}')}}{${symTex('v1', 'kinematics', 'v_1')}}`,
          condition: '碰撞瞬间系统内力远大于外力；e 由材料与碰撞类型决定，0≤e≤1',
          cueWords: ['动量守恒', '恢复系数', '弹性碰撞'],
          explanation: '动量方程与恢复系数定义联立，正好解出两个未知碰后速度。'
        },
        {
          id: 'ec-step-3',
          parentId: 'ec-step-2',
          title: '解出入射球碰后速度',
          latex: `${symTex('v1f', 'kinematics', 'v_1^{\\prime}')} = \\frac{${symTex('m1', 'neutral', 'm_1')} - ${symTex('e', 'neutral', 'e')}${symTex('m2', 'neutral', 'm_2')}}{${symTex('m1', 'neutral', 'm_1')} + ${symTex('m2', 'neutral', 'm_2')}}${symTex('v1', 'kinematics', 'v_1')}`,
          condition: '由动量守恒与 e 定义联立消去 v₂′',
          cueWords: ['碰后速度', 'v₁′', '反弹'],
          explanation: '把 v₂′=v₁′+ev₁ 代入动量方程整理即得；m₁<e m₂ 时 v₁′为负表示反弹。'
        },
        {
          id: 'ec-step-4',
          parentId: 'ec-step-2',
          title: '解出被碰球碰后速度',
          latex: `${symTex('v2f', 'kinematics', 'v_2^{\\prime}')} = \\frac{(1+${symTex('e', 'neutral', 'e')})${symTex('m1', 'neutral', 'm_1')}}{${symTex('m1', 'neutral', 'm_1')} + ${symTex('m2', 'neutral', 'm_2')}}${symTex('v1', 'kinematics', 'v_1')}`,
          condition: '同样由动量与恢复系数联立；完全弹性取 e=1，完全非弹性取 e=0',
          cueWords: ['被碰球速度', 'v₂′', '共速'],
          explanation: 'e=1 时 v₂′=2m₁v₁/(m₁+m₂)；e=0 时 v₂′=m₁v₁/(m₁+m₂)=v₁′。'
        },
        {
          id: 'ec-step-5',
          parentId: 'ec-step-3',
          title: '求动能损失并检验可行性',
          latex: `${symTex('dEk', 'energy', '\\Delta E_k')} = \\frac{1}{2}\\frac{${symTex('m1', 'neutral', 'm_1')}${symTex('m2', 'neutral', 'm_2')}}{${symTex('m1', 'neutral', 'm_1')} + ${symTex('m2', 'neutral', 'm_2')}}(1-${symTex('e', 'neutral', 'e')}^{2})${symTex('v1', 'kinematics', 'v_1')}^{2},\\qquad ${symTex('v1f', 'kinematics', 'v_1^{\\prime}')}\\le ${symTex('v2f', 'kinematics', 'v_2^{\\prime}')}`,
          condition: '碰后同向时不能相互穿透；动能不能增加；e∈[0,1]',
          cueWords: ['动能损失', '摩擦生热', '可行性检验'],
          explanation: '用碰前动能减碰后动能校核 ΔEk；若算得碰后动能变大或 v₁′>v₂′（同向）则数据不合理。'
        }
      ],
      causalRules: [
        {
          paramKey: 'm1',
          effects: {
            m1: 'up',
            v1: 'invariant',
            e: 'invariant',
            p: 'up',
            Ek: 'up',
            v1f: 'up',
            v2f: 'up',
            dEk: 'up'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm₁ 增大：碰前动量 p 与动能 Ek 增大，碰后 v₁′、v₂′ 都增大，约化质量增大使动能损失 ΔEk 也增大。'
              : 'm₁ 减小：p 与 Ek 减小，v₁′、v₂′ 与 ΔEk 都减小；v₁ 与 e 不变。'
        },
        {
          paramKey: 'm2',
          effects: {
            m2: 'up',
            m1: 'invariant',
            v1: 'invariant',
            e: 'invariant',
            p: 'invariant',
            Ek: 'invariant',
            v1f: 'down',
            v2f: 'down',
            dEk: 'up'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm₂ 增大：碰前 p、Ek 不变；碰后 v₁′ 与 v₂′ 都减小（更容易反弹），约化质量增大使动能损失 ΔEk 增大。'
              : 'm₂ 减小：碰后 v₁′、v₂′ 增大，ΔEk 减小；p、Ek 不变。'
        },
        {
          paramKey: 'v1',
          effects: {
            v1: 'up',
            m1: 'invariant',
            m2: 'invariant',
            e: 'invariant',
            p: 'up',
            Ek: 'up',
            v1f: 'up',
            v2f: 'up',
            dEk: 'up'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'v₁ 增大：碰前 p 与 Ek 增大，碰后 v₁′、v₂′ 与 ΔEk 都按比例增大；质量与 e 不变。'
              : 'v₁ 减小：p、Ek、v₁′、v₂′ 与 ΔEk 都减小。'
        },
        {
          paramKey: 'e',
          effects: {
            e: 'up',
            p: 'invariant',
            Ek: 'invariant',
            v1f: 'down',
            v2f: 'up',
            dEk: 'down'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'e 增大（更接近弹性）：碰前 p、Ek 不变；v₁′ 减小（更易反弹）、v₂′ 增大，动能损失 ΔEk=½μ(1−e²)v₁² 减小，e=1 时为 0。'
              : 'e 减小（更接近完全非弹性）：v₁′ 增大、v₂′ 减小，ΔEk 增大；e=0 时两球共速、损失最大。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '选系统定正方向判守恒',
        detail: '碰撞瞬间内力远大于外力时系统动量守恒；先规定正方向，反向速度带负号。被碰球静止（v₂=0）可直接套本活公式，否则列一般动量方程。'
      },
      {
        step: '02',
        title: '联立动量与恢复系数/能量',
        detail: '动量守恒 + 恢复系数 e=(v₂′−v₁′)/v₁（或弹性碰撞动能守恒）联立求 v₁′、v₂′；e=1 弹性、e=0 共速完全非弹性。'
      },
      {
        step: '03',
        title: '算动能损失并检验可行性',
        detail: 'ΔEk=½μ(1−e²)v₁² 或 Ek前−Ek后；检验 v₁′≤v₂′（同向）、Ek′≤Ek、0≤e≤1；反冲/爆炸不能套弹性碰撞公式（动能来自化学能等）。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-ec-1',
        symbolKey: 'v1',
        title: '一维符号与方向丢失',
        detail: '先规定正方向；反向速度必须带负号，碰后反弹 v₁′<0 要说明方向；只写速率会丢信息。'
      },
      {
        id: 'pf-ec-2',
        symbolKey: 'e',
        title: '把「共速」当弹性碰撞',
        detail: '碰后共速是 e=0 的完全非弹性碰撞，动能损失最大；弹性碰撞 e=1 动能守恒，两者不能混。'
      },
      {
        id: 'pf-ec-3',
        symbolKey: 'Ek',
        title: '把弹性碰撞公式套到被碰球有初速的情境',
        detail: 'v₁′=(m₁−m₂)/(m₁+m₂)v₁ 只适用于 v₂=0 的弹性碰撞；一般情况要用动量+能量或恢复系数联立。'
      },
      {
        id: 'pf-ec-4',
        symbolKey: 'dEk',
        title: '以为动量守恒就动能守恒',
        detail: '非弹性碰撞动量仍守恒但动能减少（转化为内能等）；爆炸/反冲动能可增加，来源是化学能/势能，不能套碰撞损失公式。'
      }
    ],
    variants: [
      {
        id: 'var-ec-elastic',
        title: '变式 1：弹性碰撞与反弹判断',
        sourceTag: '动量守恒基础高频',
        prompt:
          '质量 m₁=1 kg 的小球以 v₁=4 m/s 向右与静止的质量 m₂=2 kg 小球发生一维弹性正碰（e=1）。求碰后两球速度与动能损失。',
        options: [
          'v₁′=−4/3 m/s（反弹），v₂′=8/3 m/s，ΔEk=0',
          'v₁′=4/3 m/s，v₂′=8/3 m/s，ΔEk=0',
          'v₁′=0，v₂′=4 m/s，ΔEk=0',
          'v₁′=v₂′=4/3 m/s，ΔEk=8/3 J'
        ],
        correctIndex: 0,
        solution:
          'p=1×4=4 kg·m/s，Ek=½×1×16=8 J；e=1：v₁′=(1−2)/(1+2)×4=−4/3 m/s（负号表示反弹），v₂′=(2×1)/(1+2)×4=8/3 m/s；弹性碰撞动能守恒，ΔEk=0，可验证 ½×1×(4/3)²+½×2×(8/3)²=8 J。',
        canvasPreset: { m1: 1, m2: 2, v1: 4, e: 1 },
        presetLabel: 'm₁=1 kg, m₂=2 kg, v₁=4 m/s, e=1（弹性）'
      },
      {
        id: 'var-ec-inelastic',
        title: '变式 2：完全非弹性碰撞与最大动能损失',
        sourceTag: '完全非弹性压轴',
        prompt:
          '质量 m₁=2 kg 的小球以 v₁=5 m/s 向右与静止的质量 m₂=3 kg 小球发生一维完全非弹性碰撞（e=0）。求碰后共同速度与系统动能损失。',
        options: [
          'v共=2 m/s，ΔEk=15 J',
          'v共=2 m/s，ΔEk=25 J',
          'v共=5/3 m/s，ΔEk=15 J',
          'v共=2 m/s，ΔEk=0'
        ],
        correctIndex: 0,
        solution:
          '动量守恒：m₁v₁=(m₁+m₂)v共，v共=2×5/5=2 m/s；碰前 Ek=½×2×25=25 J，碰后 Ek′=½×5×4=10 J，ΔEk=25−10=15 J（也等于 ½·m₁m₂/(m₁+m₂)·v₁²=½×6/5×25=15 J）。',
        canvasPreset: { m1: 2, m2: 3, v1: 5, e: 0 },
        presetLabel: 'm₁=2 kg, m₂=3 kg, v₁=5 m/s, e=0（完全非弹性）'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第一册 第一章 动量守恒定律',
        requirement: 'core',
        note: '含「验证动量守恒定律」学生必做实验；弹性/非弹性碰撞与恢复系数在高频压轴中综合考查。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第一册 第1章 动量及其守恒定律',
        requirement: 'core',
        note: '鲁科版通过碰撞实验与一维定量分析建立动量守恒，恢复系数常作拓展情境出现。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第一册 第1章 动量守恒定律',
        requirement: 'core',
        note: '粤教版把一维碰撞分类（弹性、非弹性、完全非弹性）与动量实验紧密结合。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第一册 第1章 动量',
        requirement: 'core',
        note: '沪科教版强调动量定理与守恒定律的实验探究，碰撞能量损失与反冲情境并重。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第一册 第1章 动量守恒定律',
        requirement: 'core',
        note: '教科版以碰撞实验引入动量概念，再讨论弹性/非弹性碰撞与动量守恒条件。'
      }
    },
    defaultBookSummary: '高中人教版选择性必修第一册第一章；五套教材均在选择性必修第一册第1章学习动量与碰撞'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 8：匀强电场类平抛与示波器偏转
 * Canvas 参数：U / d / L / v0
 * onHoverSymbol：E / U / v0 / y / q
 * ------------------------------------------------------------------ */

const ELECTRIC_DEFLECTION_ATOM: KnowledgeAtom = {
  id: 'electric-deflection',
  code: 'LAG-SR-08',
  title: '匀强电场类平抛与示波器偏转',
  enTitle: 'Charged Particle Deflection in a Uniform Electric Field',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1897,
  yearLabel: '1897',
  figureIds: ['faraday', 'maxwell', 'einstein'],
  labId: 'electric-deflection',
  labKind: '2d',
  params: [
    {
      key: 'U',
      label: '偏转极板电压 U',
      symbolKey: 'U',
      role: 'energy',
      min: 20,
      max: 1000,
      step: 5,
      defaultValue: 200,
      unit: 'V',
      digits: 0
    },
    {
      key: 'd',
      label: '极板间距 d',
      symbolKey: 'd',
      role: 'neutral',
      min: 0.004,
      max: 0.08,
      step: 0.001,
      defaultValue: 0.02,
      unit: 'm',
      digits: 3
    },
    {
      key: 'L',
      label: '极板长度 L',
      symbolKey: 'L',
      role: 'neutral',
      min: 0.02,
      max: 0.4,
      step: 0.005,
      defaultValue: 0.12,
      unit: 'm',
      digits: 3
    },
    {
      key: 'v0',
      label: '粒子进入电场初速度 v₀',
      symbolKey: 'v0',
      role: 'kinematics',
      min: 50000,
      max: 5000000,
      step: 50000,
      defaultValue: 1000000,
      unit: 'm/s',
      digits: 0
    }
  ],
  prerequisites: ['electric-field', 'electric-force', 'projectile-motion'],
  leadsTo: ['magnetic-bounded', 'orbital-transfer'],
  planetA: {
    l0WonderCaption:
      '带电粒子水平飞进两块平行板，竖直方向被电场力一直往下推，水平方向却匀速前进——它画出的正是一条「类平抛」抛物线。',
    l0PlayPrompt: '拖一拖电压 U、板间距 d、板长 L 与初速度 v₀，看粒子轨迹是穿出电场还是打在极板上。',
    l1StoryTitle: '从阴极射线到示波管：汤姆孙如何「看见」电子',
    l1Narrative:
      '1897 年 J.J. 汤姆孙让阴极射线穿过平行板电场与磁场，通过偏转量测出粒子的荷质比，从而发现电子。电场中的类平抛模型正是这一实验的定量核心：平行板间 E=U/d 近似匀强，电场力 qE 使粒子在垂直板方向做匀加速运动，而沿板方向不受力、做匀速直线运动。后来的示波管用两对偏转极板分别在水平与竖直方向扫描，把电压信号变成屏幕上的波形——示波器的偏转灵敏度，就是由 y=qUL²/(2mdv₀²) 与 tanφ=qUL/(mdv₀²) 决定的。',
    l2University:
      '平行板间（忽略边缘效应）匀强电场 E=U/d。带电粒子（电荷量 q、质量 m）以初速度 v₀ 沿板中线垂直进入电场：沿板方向不受力，t=L/v₀；垂直板方向受电场力 qE，加速度 a=qE/m=qU/(md)。偏转位移 y=½at²=qUL²/(2mdv₀²)，出射竖直分速度 v_y=at=qUL/(mdv₀)，速度偏角 tanφ=v_y/v₀=qUL/(mdv₀²)。粒子不打板条件为 y≤d/2（以中线入射）；先求 y 再与 d/2 比较。若粒子先经加速电压 U₁ 由静止加速，则 qU₁=½mv₀² → v₀²=2qU₁/m，代入得 y=U₂L²/(4U₁d)、tanφ=U₂L/(2U₁d)，与 q/m 无关，这是示波管偏转的关键。出电场后粒子做匀速直线运动，反向延长轨迹过极板中点（等效从 L/2 处射出），到距极板右端 D 的屏上总偏移 Y=y+D tanφ=(qUL/(2mdv₀²))(L/2+D)。若考虑重力，电子/质子通常忽略重力，带电油滴/小球常需计入；若 v 接近光速需用相对论动量，交变电压则需按粒子通过时间与周期关系分段/积分。',
    l2Equations: [
      {
        label: '匀强电场与加速度',
        latex: 'E=\\frac{U}{d},\\qquad a=\\frac{qE}{m}=\\frac{qU}{md}',
        note: 'E=U/d 仅适用于平行板间匀强电场；忽略边缘效应。'
      },
      {
        label: '类平抛偏转位移',
        latex: 't=\\frac{L}{v_0},\\qquad y=\\frac{1}{2}at^{2}=\\frac{qUL^{2}}{2mdv_0^{2}}',
        note: '水平匀速、竖直匀加速；粒子不打板需 y≤d/2（以中线入射）。'
      },
      {
        label: '出射偏转角与打板判定',
        latex: '\\tan\\varphi=\\frac{v_y}{v_0}=\\frac{qUL}{mdv_0^{2}},\\qquad y<\\frac{d}{2}',
        note: 'tanα=2tanθ 的类平抛关系同样适用；φ 是速度偏角不是位移偏角。'
      },
      {
        label: '先加速后偏转（示波管）',
        latex: 'qU_1=\\tfrac{1}{2}mv_0^{2},\\quad y=\\frac{U_2L^{2}}{4U_1d},\\quad \\tan\\varphi=\\frac{U_2L}{2U_1d}',
        note: '仅当粒子从静止经 U₁ 加速后再进入偏转电场时成立，结果与 q、m 无关。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-ed-faraday',
        title: '电场力的来源是电场',
        body: '法拉第的场观念说明电荷不是超距作用，而是处在电场中受力 F=qE；平行板间场强大致均匀，使带电粒子运动成为恒定加速度问题。',
        figureId: 'faraday'
      },
      {
        id: 'sn-ed-maxwell',
        title: '从静电场到电子束器件',
        body: '麦克斯韦方程组统一电磁场后，人们能精确设计电极形状控制电子束偏转、聚焦；示波管、电子显微镜与加速器都依赖带电粒子在电磁场中的受控运动。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-ed-einstein',
        title: '高速时的相对论修正',
        body: '当电子速度接近光速（如加速电压达几十 kV 以上），牛顿力学 a=qE/m 不再准确，需用相对论动量与能量；中学示波管电子速度通常远小于 c。',
        figureId: 'einstein'
      }
    ],
    limitingCase: {
      title: '非相对论低速极限：v₀/c → 0 退回牛顿类平抛公式',
      parameterLabel: 'v₀ / c → 0（且忽略边缘场与重力）',
      fromEquation: '\\frac{d\\mathbf p}{dt}=q\\mathbf E,\\qquad \\mathbf p=\\gamma m\\mathbf v',
      toEquation: 'y=\\frac{qUL^{2}}{2mdv_0^{2}},\\qquad a=\\frac{qU}{md}',
      explanation:
        '当粒子速度远小于光速时洛伦兹因子 γ≈1，相对论动量方程退化为 ma=qE，加速度恒定，于是得到中学类平抛公式。若加速电压很高使 v₀ 接近 c，质量随速度增大，偏转量会比牛顿计算值更小；此外若板间距与板长可比，边缘电场不可忽略，E=U/d 的匀强近似失效。'
    },
    l3Frontier:
      '带电粒子在电磁场中的受控偏转是现代科学仪器的共同基础：电子显微镜与电子束光刻用静电/磁透镜聚焦电子束，示波器与粒子加速器用偏转腔操纵束流，2024—2026 年超快电子衍射与阿秒电子脉冲压缩技术则把类平抛/偏转模型推进到相对论与强场 regime。中国空间站与地面实验室中的微重力带电颗粒操控、质谱仪离子飞行时间分析，也都在用 qE/m 与 y∝q/m 的分离原理。',
    l3References: [
      {
        citation: 'J. J. Thomson, Cathode Rays',
        year: '1897',
        insight: '通过电场与磁场偏转阴极射线测定电子荷质比，发现电子。'
      },
      {
        citation: 'James Clerk Maxwell, A Dynamical Theory of the Electromagnetic Field',
        year: '1865',
        insight: '建立电磁场方程，为电场力与带电粒子束控制提供理论框架。'
      },
      {
        citation: 'Albert Einstein, Zur Elektrodynamik bewegter Körper',
        year: '1905',
        insight: '狭义相对论修正高速带电粒子的动量与能量关系。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第三册 · 静电场及其能量',
    modelTypeTag: '电场类平抛 · 示波管偏转压轴',
    plainSummary:
      '平行板间 E=U/d，粒子水平匀速 t=L/v₀、竖直匀加速 a=qU/(md)：偏转 y=½at²=qUL²/(2mdv₀²)，出射偏角 tanφ=qUL/(mdv₀²)；先判 y 是否超过 d/2（打板），再算示波管偏移。',
    livingFormula: {
      id: 'lf-electric-deflection',
      name: '匀强电场类平抛与示波器偏转活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('E', 'field', 'E')} &= \\frac{${symTex('U', 'energy', 'U')}}{${symTex('d', 'neutral', 'd')}},\\qquad ${symTex('a', 'acceleration', 'a')} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('E', 'field', 'E')}}{${symTex('m', 'neutral', 'm')}} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('U', 'energy', 'U')}}{${symTex('m', 'neutral', 'm')}${symTex('d', 'neutral', 'd')}}\\\\[2pt]`,
        `${symTex('t', 'kinematics', 't')} &= \\frac{${symTex('L', 'neutral', 'L')}}{${symTex('v0', 'kinematics', 'v_0')}},\\qquad ${symTex('y', 'kinematics', 'y')} = \\frac{1}{2}${symTex('a', 'acceleration', 'a')}${symTex('t', 'kinematics', 't')}^{2} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('U', 'energy', 'U')}${symTex('L', 'neutral', 'L')}^{2}}{2${symTex('m', 'neutral', 'm')}${symTex('d', 'neutral', 'd')}${symTex('v0', 'kinematics', 'v_0')}^{2}}\\\\[2pt]`,
        `${symTex('vy', 'kinematics', 'v_y')} &= ${symTex('a', 'acceleration', 'a')}${symTex('t', 'kinematics', 't')} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('U', 'energy', 'U')}${symTex('L', 'neutral', 'L')}}{${symTex('m', 'neutral', 'm')}${symTex('d', 'neutral', 'd')}${symTex('v0', 'kinematics', 'v_0')}},\\qquad \\tan${symTex('phi', 'kinematics', '\\varphi')} = \\frac{${symTex('vy', 'kinematics', 'v_y')}}{${symTex('v0', 'kinematics', 'v_0')}}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '平行板匀强电场（忽略边缘效应）· 初速度垂直电场线 · 粒子 +e、m=1.67×10⁻²⁷ kg（画布示值）· 忽略重力',
      symbols: [
        {
          key: 'U',
          latex: 'U',
          name: '偏转极板电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '两极板电势差绝对值，U>0',
          examPitfall: 'U 是偏转电压；若粒子先由 U₁ 加速再进入偏转电压 U₂，联立式 y=U₂L²/(4U₁d) 不要混用。',
          canvasTargetHint: '平行板电压标签 U 与参数滑块'
        },
        {
          key: 'd',
          latex: 'd',
          name: '极板间距',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '两平行板间距离，d>0',
          examPitfall: '打板条件是偏转 y 与 d/2 比较（中线入射），不是与 d 比较；L 是板长不是 d。',
          canvasTargetHint: '两平行板间距标尺 d 与参数滑块'
        },
        {
          key: 'L',
          latex: 'L',
          name: '极板长度',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '粒子沿初速度方向穿过电场的板长，L>0',
          examPitfall: 't=L/v₀ 中的 L 是板长；若粒子打板，出电场时间要由 y=d/2 反求，不能用 L/v₀。',
          canvasTargetHint: '极板长度标尺 L 与参数滑块'
        },
        {
          key: 'v0',
          latex: 'v_0',
          name: '入射初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿板方向垂直电场线，取大小 v₀>0',
          examPitfall: 'v₀ 是进入偏转电场的速度；若由静止经 U₁ 加速，要先用 qU₁=½mv₀² 求 v₀。',
          canvasTargetHint: '粒子水平入射速度矢量 v₀ 与参数滑块'
        },
        {
          key: 'E',
          latex: 'E',
          name: '匀强电场强度',
          unit: 'V/m',
          vectorType: 'vector',
          role: 'field',
          signConvention: '方向由正极板指向负极板，大小 E=U/d',
          examPitfall: 'E=U/d 只适用于匀强电场；E 与电动势同字符，看单位 V/m 与 V 区分。',
          canvasTargetHint: '极板间匀强电场线与 E 标注'
        },
        {
          key: 'y',
          latex: 'y',
          name: '垂直极板偏转位移',
          unit: 'm',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿电场力方向为正；正电荷向下偏，负电荷向上偏',
          examPitfall: 'y 是出射（或打板）时的竖直偏移；速度偏角 tanφ 不等于位移偏角 y/L，类平抛 tanφ=2tanθ。',
          canvasTargetHint: '轨迹末端偏转位移标尺 y'
        },
        {
          key: 'q',
          latex: 'q',
          name: '粒子电荷量',
          unit: 'C',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '取电荷量大小 q>0（画布以元电荷 +e 示值）；方向由电性决定',
          examPitfall: '电子/质子电荷量大小均为 e=1.6×10⁻¹⁹ C；负电荷受力与电场反向，轨迹偏转方向相反。',
          canvasTargetHint: '粒子电荷标记 q 与电性符号'
        },
        {
          key: 'm',
          latex: 'm',
          name: '粒子质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正；画布以质子质量 1.67×10⁻²⁷ kg 示值',
          examPitfall: '电子/质子/α 粒子通常忽略重力；带电油滴/小球需计重力并给 m。',
          canvasTargetHint: '粒子本体（画布以质子质量示值）'
        },
        {
          key: 'a',
          latex: 'a',
          name: '垂直极板加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '沿电场力方向为正，a=qE/m 恒定',
          examPitfall: 'a 由电场力产生，与重力无关（忽略重力时）；水平方向加速度为零。',
          canvasTargetHint: '竖直方向加速度矢量 a 与标注'
        },
        {
          key: 't',
          latex: 't',
          name: '电场中运动时间',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '从进入电场到穿出（或打板）的时间',
          examPitfall: 't=L/v₀ 只在粒子穿出电场时成立；若打板，t需由 y=d/2 反求。',
          canvasTargetHint: '粒子运动进度与时间读数'
        },
        {
          key: 'vy',
          latex: 'v_y',
          name: '出射竖直分速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿电场力方向为正，v_y=at',
          examPitfall: '出射合速度 v=√(v₀²+v_y²)，不能写成 v₀+v_y；偏角 tanφ=v_y/v₀。',
          canvasTargetHint: '出射速度分解与竖直分量箭头 vy'
        },
        {
          key: 'phi',
          latex: '\\varphi',
          name: '出射速度偏转角',
          unit: '°',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '出射合速度与水平初速度方向的夹角，tanφ=v_y/v₀',
          examPitfall: 'φ 是速度偏角，位移偏角 θ 满足 tanφ=2tanθ，二者不能混用。',
          canvasTargetHint: '出射速度方向角弧与偏转角读数'
        }
      ],
      derivationChain: [
        {
          id: 'ed-step-1',
          title: '由电压求匀强电场',
          latex: `${symTex('E', 'field', 'E')} = \\frac{${symTex('U', 'energy', 'U')}}{${symTex('d', 'neutral', 'd')}},\\qquad ${symTex('a', 'acceleration', 'a')} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('E', 'field', 'E')}}{${symTex('m', 'neutral', 'm')}}`,
          condition: '平行板间忽略边缘效应，电场视为匀强；粒子电荷量 q、质量 m',
          cueWords: ['匀强电场', 'E=U/d', '电场力'],
          explanation: 'U=Ed 得 E=U/d；电场力 F=qE 提供恒定加速度 a=qE/m，方向垂直极板。'
        },
        {
          id: 'ed-step-2',
          parentId: 'ed-step-1',
          title: '水平匀速求电场中时间',
          latex: `${symTex('t', 'kinematics', 't')} = \\frac{${symTex('L', 'neutral', 'L')}}{${symTex('v0', 'kinematics', 'v_0')}}`,
          condition: '粒子沿板方向不受力（忽略重力/初速度垂直电场线），穿出电场时用板长 L',
          cueWords: ['类平抛', '运动时间', '板长 L'],
          explanation: '水平方向匀速直线运动，时间由板长与初速度决定，是连接两方向分解的桥梁。'
        },
        {
          id: 'ed-step-3',
          parentId: 'ed-step-2',
          title: '竖直匀加速求偏转位移',
          latex: `${symTex('y', 'kinematics', 'y')} = \\frac{1}{2}${symTex('a', 'acceleration', 'a')}${symTex('t', 'kinematics', 't')}^{2} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('U', 'energy', 'U')}${symTex('L', 'neutral', 'L')}^{2}}{2${symTex('m', 'neutral', 'm')}${symTex('d', 'neutral', 'd')}${symTex('v0', 'kinematics', 'v_0')}^{2}}`,
          condition: '竖直初速度为零，加速度恒定；未打板时取 t=L/v₀',
          cueWords: ['偏转位移', 'y', '示波器'],
          explanation: '把 a=qU/(md) 与 t=L/v₀ 代入 y=½at²，得到偏转位移表达式。'
        },
        {
          id: 'ed-step-4',
          parentId: 'ed-step-3',
          title: '求竖直分速度与出射偏角',
          latex: `${symTex('vy', 'kinematics', 'v_y')} = ${symTex('a', 'acceleration', 'a')}${symTex('t', 'kinematics', 't')},\\qquad \\tan${symTex('phi', 'kinematics', '\\varphi')} = \\frac{${symTex('vy', 'kinematics', 'v_y')}}{${symTex('v0', 'kinematics', 'v_0')}} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('U', 'energy', 'U')}${symTex('L', 'neutral', 'L')}}{${symTex('m', 'neutral', 'm')}${symTex('d', 'neutral', 'd')}${symTex('v0', 'kinematics', 'v_0')}^{2}}`,
          condition: '穿出电场或到达打板点；φ 为速度与水平方向夹角',
          cueWords: ['偏转角', 'tanφ', '出射速度'],
          explanation: '竖直分速度 v_y=at，与水平 v₀ 合成得偏转角；类平抛有 tanφ=2tanθ（θ 为位移偏角）。'
        },
        {
          id: 'ed-step-5',
          parentId: 'ed-step-3',
          title: '打板判定与示波管联立',
          latex: `${symTex('y', 'kinematics', 'y')} \\le \\frac{${symTex('d', 'neutral', 'd')}}{2}\\ (\\text{不打板}),\\qquad \\text{先加速后偏转可消去 }${symTex('v0', 'kinematics', 'v_0')}^{2}`,
          condition: '粒子从板中线入射；右侧式子适用于先由 U₁ 加速（qU₁=½mv₀²）后由 U₂ 偏转',
          cueWords: ['是否打板', '示波管', '先加速后偏转'],
          explanation: '先把 y 与 d/2 比较判断是否打板；若粒子先加速后偏转，消去 v₀² 后偏转量与 q/m 无关。'
        }
      ],
      causalRules: [
        {
          paramKey: 'U',
          effects: {
            U: 'up',
            E: 'up',
            a: 'up',
            y: 'up',
            vy: 'up',
            t: 'invariant',
            v0: 'invariant',
            L: 'invariant',
            d: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'U 增大：E=U/d、a=qU/(md) 增大，偏转位移 y 与出射竖直分速度 vy 都增大，越容易打板；t=L/v₀ 不变。'
              : 'U 减小：E、a、y、vy 减小，更易穿出电场；t 不变。'
        },
        {
          paramKey: 'd',
          effects: {
            d: 'up',
            E: 'down',
            a: 'down',
            y: 'down',
            vy: 'down',
            t: 'invariant',
            U: 'invariant',
            L: 'invariant',
            v0: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'd 增大：电场 E=U/d 减小、加速度 a 减小，偏转 y 与 vy 减小；同时打板阈值 d/2 变大，更不易打板。'
              : 'd 减小：E、a 增大，偏转 y 与 vy 增大，且 d/2 变小，更容易打板。'
        },
        {
          paramKey: 'L',
          effects: {
            L: 'up',
            t: 'up',
            y: 'up',
            vy: 'up',
            E: 'invariant',
            a: 'invariant',
            U: 'invariant',
            d: 'invariant',
            v0: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'L 增大：粒子在电场中时间 t=L/v₀ 变长，竖直偏转 y 与出射 vy 都增大；E 与 a 不变。'
              : 'L 减小：t 变短，y 与 vy 减小；E 与 a 不变。'
        },
        {
          paramKey: 'v0',
          effects: {
            v0: 'up',
            t: 'down',
            y: 'down',
            vy: 'down',
            E: 'invariant',
            a: 'invariant',
            U: 'invariant',
            d: 'invariant',
            L: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'v₀ 增大：穿过电场时间 t=L/v₀ 变短，偏转 y∝1/v₀² 与 vy∝1/v₀ 都减小，更易穿出；E 与 a 不变。'
              : 'v₀ 减小：t 变长，y 与 vy 增大，更容易打板；E 与 a 不变。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '建类平抛两方向方程',
        detail: '平行板间 E=U/d、a=qE/m=qU/(md)；沿板方向匀速 x=v₀t，垂直板方向初速为零匀加速 y=½at²。'
      },
      {
        step: '02',
        title: '先求时间再判打板',
        detail: '穿过电场用 t=L/v₀ 求 y；若 y≥d/2（中线入射）则粒子打板，实际时间由 y=d/2 反求 t=√(d/a)，出射条件下用穿出偏转量。'
      },
      {
        step: '03',
        title: '求偏转角与示波管偏移',
        detail: 'vy=at、tanφ=vy/v₀；出电场后沿直线到屏，反向延长过极板中点，Y=y+D tanφ；若先加速后偏转用 y=U₂L²/(4U₁d)。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-ed-1',
        symbolKey: 'd',
        title: '把板间距 d 与板长 L 混用',
        detail: 't=L/v₀ 用板长 L，E=U/d 与打板阈值 d/2 用板间距 d；两量不可互换。'
      },
      {
        id: 'pf-ed-2',
        symbolKey: 'y',
        title: '不先判打板就套穿出公式',
        detail: '先算 y 并与 d/2 比较；若已打板，就不能再用 t=L/v₀ 与 y=qUL²/(2mdv₀²) 作为穿出结果。'
      },
      {
        id: 'pf-ed-3',
        symbolKey: 'E',
        title: '在非匀强电场仍用 E=U/d',
        detail: 'E=U/d 只适用于平行板匀强电场；边缘场或点电荷电场不能直接用，需用场强叠加/积分或动能定理 W=qU。'
      },
      {
        id: 'pf-ed-4',
        symbolKey: 'vy',
        title: '位移偏角与速度偏角混淆',
        detail: 'y/L 是位移偏角、v_y/v₀ 是速度偏角，类平抛满足 tanφ=2tanθ；求屏上亮点要用速度方向延伸，不要用位移方向。'
      }
    ],
    variants: [
      {
        id: 'var-ed-exit',
        title: '变式 1：穿出电场的偏转位移与偏角',
        sourceTag: '带电粒子偏转高频',
        prompt:
          '质子（q=1.6×10⁻¹⁹ C、m=1.67×10⁻²⁷ kg）以 v₀=1.0×10⁶ m/s 沿中线垂直进入平行板匀强电场，板长 L=0.12 m、板间距 d=0.02 m、电压 U=200 V。忽略重力，求偏转位移 y、速度偏角 tanφ，并判断是否打板。',
        options: [
          'y≈6.90 mm<d/2=10 mm，穿出；tanφ≈0.115',
          'y≈13.8 mm>d/2=10 mm，打板',
          'y≈6.90 mm<d/2=10 mm，穿出；tanφ≈0.230',
          'y≈3.45 mm<d/2=10 mm，穿出；tanφ≈0.0575'
        ],
        correctIndex: 0,
        solution:
          'E=U/d=200/0.02=1.0×10⁴ V/m；a=qE/m=1.6×10⁻¹⁹×1.0×10⁴/1.67×10⁻²⁷≈9.58×10¹¹ m/s²；t=L/v₀=0.12/1.0×10⁶=1.2×10⁻⁷ s；y=½at²≈0.5×9.58×10¹¹×1.44×10⁻¹⁴≈6.90×10⁻³ m=6.90 mm<10 mm，穿出；vy=at≈1.15×10⁵ m/s，tanφ=vy/v₀≈0.115。',
        canvasPreset: { U: 200, d: 0.02, L: 0.12, v0: 1000000 },
        presetLabel: 'U=200 V, d=0.02 m, L=0.12 m, v₀=1.0×10⁶ m/s'
      },
      {
        id: 'var-ed-hit',
        title: '变式 2：电压加倍后的打板判定',
        sourceTag: '示波管打板压轴',
        prompt:
          '同上质子（q=1.6×10⁻¹⁹ C、m=1.67×10⁻²⁷ kg），保持 d=0.02 m、L=0.12 m、v₀=1.0×10⁶ m/s，将电压调为 U=400 V。忽略重力，判断粒子是否打在极板上，并求按穿出公式计算的偏转位移。',
        options: [
          '打板；y≈13.8 mm>d/2=10 mm',
          '穿出；y≈13.8 mm<d/2=20 mm',
          '打板；y≈6.90 mm<d/2=10 mm',
          '穿出；y≈27.6 mm，tanφ≈0.46'
        ],
        correctIndex: 0,
        solution:
          'U 加倍使 E=2.0×10⁴ V/m、a≈1.916×10¹² m/s²，t=1.2×10⁻⁷ s；y=½at²≈0.5×1.916×10¹²×1.44×10⁻¹⁴≈1.38×10⁻² m=13.8 mm。由于 y>d/2=10 mm，粒子在穿出前已打在极板上，实际轨迹不能按 t=L/v₀ 继续计算。',
        canvasPreset: { U: 400, d: 0.02, L: 0.12, v0: 1000000 },
        presetLabel: 'U=400 V, d=0.02 m, L=0.12 m, v₀=1.0×10⁶ m/s'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第三册 第9章 静电场及其应用、第10章 静电场中的能量',
        requirement: 'core',
        note: '先学 E=U/d、电容器与电场力，再在带电粒子在电场中的运动一节建立类平抛与示波管模型。'
      },
      'senior-lk': {
        included: true,
        book: '必修第三册 第1章 静电场及其应用、第2章 静电场中的能量',
        requirement: 'core',
        note: '鲁科版在静电场能量章强调加速与偏转两类电场作用，示波管作为综合应用情境。'
      },
      'senior-yj': {
        included: true,
        book: '必修第三册 第1章 静电场的描述、第2章 静电场中的能量',
        requirement: 'core',
        note: '粤教版由电场描述与电场力出发，结合示波管/带电粒子运动设置压轴计算。'
      },
      'senior-hk': {
        included: true,
        book: '必修第三册 第1章 静电场、第2章 静电场中的能量',
        requirement: 'core',
        note: '沪科教版重视类平抛分解与偏转打板条件，实验情境与示波器联系紧密。'
      },
      'senior-jk': {
        included: true,
        book: '必修第三册 第1章 静电场',
        requirement: 'core',
        note: '教科版把静电场概念与带电粒子在电场中的运动合并在第1章，类平抛仍为高频考点。'
      }
    },
    defaultBookSummary: '高中人教版必修第三册第九、十章；五套教材均在必修第三册学习静电场与带电粒子偏转'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 9：有界匀强磁场圆周与放缩圆临界
 * Canvas 参数：B / v / qm / width
 * onHoverSymbol：B / v / r / F / T
 * ------------------------------------------------------------------ */

const MAGNETIC_BOUNDED_ATOM: KnowledgeAtom = {
  id: 'magnetic-bounded',
  code: 'LAG-SR-09',
  title: '有界匀强磁场圆周与放缩圆临界',
  enTitle: 'Charged Particle in a Bounded Uniform Magnetic Field',
  era: 'relativity-quantum',
  domain: 'field-em-optics',
  year: 1931,
  yearLabel: '1931',
  figureIds: ['faraday', 'maxwell', 'einstein'],
  labId: 'magnetic-bounded',
  labKind: '2d',
  params: [
    {
      key: 'B',
      label: '磁感应强度 B',
      symbolKey: 'B',
      role: 'field',
      min: 0.05,
      max: 3,
      step: 0.01,
      defaultValue: 0.5,
      unit: 'T',
      digits: 2
    },
    {
      key: 'v',
      label: '粒子入射速度 v',
      symbolKey: 'v',
      role: 'kinematics',
      min: 50000,
      max: 5000000,
      step: 10000,
      defaultValue: 1200000,
      unit: 'm/s',
      digits: 0
    },
    {
      key: 'qm',
      label: '粒子比荷 q/m',
      symbolKey: 'qm',
      role: 'neutral',
      min: 10000000,
      max: 500000000,
      step: 1000000,
      defaultValue: 100000000,
      unit: 'C/kg',
      digits: 0
    },
    {
      key: 'width',
      label: '有界磁场宽度 d',
      symbolKey: 'width',
      role: 'neutral',
      min: 0.005,
      max: 0.5,
      step: 0.005,
      defaultValue: 0.02,
      unit: 'm',
      digits: 3
    }
  ],
  prerequisites: ['magnetic-field', 'lorentz-force', 'circular-motion'],
  leadsTo: ['electric-deflection', 'transformer-ac'],
  planetA: {
    l0WonderCaption:
      '带电粒子钻进一块有界磁场，洛伦兹力让它拐弯画圆；速度越大圆越大，圆半径超过磁场宽度，它就从另一边穿出去。',
    l0PlayPrompt: '拖一拖磁感应强度 B、速度 v、比荷 q/m 与磁场宽度 d，看轨迹半径是大于、等于还是小于磁场宽度。',
    l1StoryTitle: '从洛伦兹力到回旋加速器与有界磁场压轴',
    l1Narrative:
      '洛伦兹在 19 世纪末把磁场对运动电荷的力写成 F=qvB（速度垂直磁场），后来劳伦斯在 1931 年据此造出回旋加速器：带电粒子在磁场中做圆周运动，周期 T=2πm/(qB) 与速度无关，因而可以用固定频率的高频电场反复加速。高考的「有界匀强磁场」模型则把磁场限制在一条宽 d 的带状或圆形区域内，研究粒子是穿出右边界还是从左边界返回；临界条件往往是轨迹与边界相切，或半径 r 恰好等于磁场宽度。',
    l2University:
      '带电粒子质量 m、电荷量 q、比荷 q/m=qm，以速度 v 垂直进入匀强磁场 B，洛伦兹力 F=qvB 始终垂直速度、不做功，粒子做匀速圆周运动：qvB=mv²/r → r=mv/(qB)=v/((q/m)B)，周期 T=2πm/(qB)=2π/((q/m)B)，与 v、r 无关。粒子从左侧垂直边界射入宽度为 d 的磁场带，忽略重力：若 r≥d，粒子能穿出右边界（r=d 时轨迹恰好与右边界相切于一点，是临界）；若 r<d，粒子未到右边界就转弯 180° 从同侧左边界返回（或沿半圆返回原点）。一般场区还需求圆心（过入射点作 v 的垂线，指向由电荷正负与右手/左手定则决定）、圆心角 θ 与弦长 L=2r sin(θ/2)，运动时间 t=θT/(2π)，偏转角等于圆心角。放缩圆：同入射方向、不同速率 v，圆心都在同一条垂线上，r∝v，临界半径由几何边界确定；旋转圆：同速率 v、不同入射方向，半径相同，圆心在以入射点为圆心、半径 r 的圆上，需扫过方向找极值。洛伦兹力不做功故动能不变；当 v 接近 c 时需相对论动量 p=γmv，中学模型限非相对论低速。',
    l2Equations: [
      {
        label: '轨道半径与回旋周期',
        latex: 'qvB=m\\frac{v^{2}}{r}\\ \\Rightarrow\\ r=\\frac{mv}{qB}=\\frac{v}{(q/m)B},\\qquad T=\\frac{2\\pi m}{qB}=\\frac{2\\pi}{(q/m)B}',
        note: 'T 与速度、半径无关，是回旋加速器固定频率加速的原理。'
      },
      {
        label: '洛伦兹力与向心关系',
        latex: 'F=qvB=m\\frac{v^{2}}{r},\\qquad F\\perp v',
        note: '洛伦兹力永远垂直速度，不做功，只改变速度方向不改变大小。'
      },
      {
        label: '有界磁场穿出临界',
        latex: 'r\\ge d\\ (\\text{从右边界穿出}),\\qquad r<d\\ (\\text{从左边界返回})',
        note: '粒子垂直左边界入射、磁场带宽 d；r=d 为轨迹与右边界相切的临界。'
      },
      {
        label: '圆心角与磁场中运动时间',
        latex: 'L=2r\\sin\\frac{\\theta}{2},\\qquad t=\\frac{\\theta}{2\\pi}T=\\frac{\\theta m}{qB}',
        note: 'θ 用弧度；轨迹偏转角等于对应圆心角；时间只由圆心角与比荷/磁场决定。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-mb-faraday',
        title: '磁场对运动电荷的力',
        body: '法拉第的场与电流受力研究揭示磁场对电流（本质是运动电荷）有作用力；洛伦兹将其写成 qv×B，速度方向与磁场方向的夹角决定力的大小。',
        figureId: 'faraday'
      },
      {
        id: 'sn-mb-maxwell',
        title: '为什么回旋周期与速度无关',
        body: '质量与电荷固定时，速度越大半径越大，但走一圈周长增加的比例与速率增加相同，所以周期 T=2πm/(qB) 不变；这正是回旋加速器能用固定频率加速的关键。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-mb-einstein',
        title: '高速回旋加速器的相对论极限',
        body: '当粒子速度接近光速，质量/动量相对论增长，回旋频率下降，固定频率加速会失谐；现代同步回旋加速器需同步调频，这是相对论效应在工程中的直接体现。',
        figureId: 'einstein'
      }
    ],
    limitingCase: {
      title: '无界磁场极限：d → ∞ 时轨迹成为闭合圆周',
      parameterLabel: '磁场宽度 d → ∞（或 r/d → 0）',
      fromEquation: 'r=\\frac{v}{(q/m)B},\\qquad r\\ge d\\ (\\text{穿出判据})',
      toEquation: 'r=\\frac{v}{(q/m)B},\\qquad \\text{轨迹为闭合圆周，无边界穿出}',
      explanation:
        '当磁场区域无穷宽（或粒子轨道半径远小于磁场尺度）时，右边界不再存在，粒子在磁场中做完整匀速圆周运动，运动时间等于周期 T=2π/(qm B)，不会出现穿出/返回的临界问题。反之当 d→0 时，任何有限半径的粒子都近似直线穿出，磁场偏转趋于零。'
    },
    l3Frontier:
      '有界磁场中的圆周与放缩圆问题，是带电粒子束操控几何学的入门：回旋加速器、质谱仪、磁约束聚变（托卡马克、仿星器）与正电子发射断层扫描（PET）都依赖磁场对带电粒子的偏转与聚焦。2024—2026 年缪子 g−2 实验、量子霍尔边缘态与冷原子人工规范场研究，则把「有界势/磁场中的回旋轨道」推进到量子与相对论层面；中学生手绘圆心、找临界相切的基本功，正是这些高端装置设计的几何直觉。',
    l3References: [
      {
        citation: 'Hendrik Antoon Lorentz, La théorie électromagnétique de Maxwell et son application aux corps mouvants',
        year: '1892',
        insight: '给出运动电荷在电磁场中受洛伦兹力的经典表达式，为带电粒子圆周运动奠基。'
      },
      {
        citation: 'J. J. Thomson, Cathode Rays',
        year: '1897',
        insight: '用电磁偏转测定电子荷质比，验证带电粒子在磁场中的偏转规律。'
      },
      {
        citation: 'Ernest O. Lawrence, Method and Apparatus for the Acceleration of Ions',
        year: '1931',
        insight: '提出回旋加速器原理并实现加速，利用回旋周期与速度无关这一特点。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第二册 · 磁场',
    modelTypeTag: '有界磁场 · 放缩圆临界压轴',
    plainSummary:
      '洛伦兹力提供向心力：r=mv/(qB)=v/[(q/m)B]，周期 T=2πm/(qB)=2π/[(q/m)B] 与速度无关；粒子垂直左边界进入宽度 d 的磁场，r≥d 从右边界穿出、r<d 从左边界返回，临界 r=d 相切。',
    livingFormula: {
      id: 'lf-magnetic-bounded',
      name: '有界磁场圆周与放缩圆活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('r', 'neutral', 'r')} &= \\frac{${symTex('v', 'kinematics', 'v')}}{${symTex('qm', 'neutral', 'q/m')}${symTex('B', 'field', 'B')}},\\qquad ${symTex('T', 'kinematics', 'T')} = \\frac{2\\pi}{${symTex('qm', 'neutral', 'q/m')}${symTex('B', 'field', 'B')}}\\\\[2pt]`,
        `${symTex('F', 'force', 'F')} &= ${symTex('qm', 'neutral', 'q/m')}${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}${symTex('B', 'field', 'B')} = ${symTex('m', 'neutral', 'm')}\\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('r', 'neutral', 'r')}}\\\\[2pt]`,
        `${symTex('r', 'neutral', 'r')} &\\ge ${symTex('width', 'neutral', 'd')}\\ \\Rightarrow\\ \\text{从右边界穿出},\\qquad ${symTex('r', 'neutral', 'r')} < ${symTex('width', 'neutral', 'd')}\\ \\Rightarrow\\ \\text{从左边界返回}`,
        `&\\text{圆心角与运动时间：}\\quad ${symTex('t', 'kinematics', 't')} = \\frac{${symTex('theta', 'kinematics', '\\theta')}}{2\\pi}${symTex('T', 'kinematics', 'T')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '匀强磁场 · 速度垂直磁场且垂直左边界入射 · 忽略重力 · 画布取 q/m 与 d',
      symbols: [
        {
          key: 'B',
          latex: 'B',
          name: '磁感应强度',
          unit: 'T',
          vectorType: 'vector',
          role: 'field',
          signConvention: '取磁场大小 B>0；方向由 ×/· 或右手定则判断',
          examPitfall: 'B 增大使半径 r 与周期 T 都减小，但洛伦兹力 F=qvB 增大；方向用左手定则（正电荷）判。',
          canvasTargetHint: '磁场区 × 符号阵列与 B 参数滑块'
        },
        {
          key: 'v',
          latex: 'v',
          name: '粒子入射速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '垂直左边界射入磁场，取大小 v>0',
          examPitfall: '洛伦兹力不做功，v 大小在磁场中不变；v 只改变半径 r，不改变周期 T。',
          canvasTargetHint: '入射点速度矢量 v 与参数滑块'
        },
        {
          key: 'qm',
          latex: 'q/m',
          name: '粒子比荷',
          unit: 'C/kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '取电荷量与质量之比的大小 q/m>0；电性决定偏转方向',
          examPitfall: '比荷增大使半径 r=v/[(q/m)B] 减小、周期 T 减小；不要把 q/m 当成电荷量 q。',
          canvasTargetHint: '粒子比荷 q/m 标签与参数滑块'
        },
        {
          key: 'width',
          latex: 'd',
          name: '有界磁场宽度',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '左右边界之间的垂直距离 d>0',
          examPitfall: '穿出判据是 r 与 d 比较；若粒子斜射入或磁场为圆形边界，临界条件不再是简单 r≥d。',
          canvasTargetHint: '磁场带宽度 d 标尺与参数滑块'
        },
        {
          key: 'r',
          latex: 'r',
          name: '圆周轨道半径',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'r=mv/(qB)=v/[(q/m)B]>0，圆心在洛伦兹力方向',
          examPitfall: '圆心找错：圆心在过入射点且垂直于 v 的直线上，指向由电荷正负与磁场方向共同决定。',
          canvasTargetHint: '圆心 O 到粒子的虚线半径 r'
        },
        {
          key: 'F',
          latex: 'F',
          name: '洛伦兹力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '始终垂直于 v 并指向圆心；大小 F=qvB=mv²/r',
          examPitfall: '洛伦兹力不做功，不能用它改变动能；受力分析时它提供向心力而不是额外画一个「向心力」。',
          canvasTargetHint: '指向圆心的洛伦兹力矢量 F'
        },
        {
          key: 'T',
          latex: 'T',
          name: '回旋周期',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'T=2πm/(qB)，与 v、r 无关',
          examPitfall: '周期与速度无关，但运动时间 t=θT/(2π) 由圆心角 θ 决定；不要认为速度大时间就长。',
          canvasTargetHint: 'HUD 中回旋周期 T 读数'
        },
        {
          key: 'm',
          latex: 'm',
          name: '粒子质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正；F=qvB 中 q=(q/m)m',
          examPitfall: '比荷固定时质量增大会同比例增大电荷量，F=qvB 增大但 r、T 不变；本题以比荷参数为准。',
          canvasTargetHint: '粒子本体（画布以比荷参数示值）'
        },
        {
          key: 'theta',
          latex: '\\theta',
          name: '圆心角（速度偏转角）',
          unit: 'rad',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '轨迹对应圆心角，取弧度；偏转角等于圆心角',
          examPitfall: 't=θT/(2π) 中 θ 必须用弧度；用度要除以 360°，且圆心角不是弦切角。',
          canvasTargetHint: '轨迹圆弧对应的圆心角扇形标记'
        },
        {
          key: 't',
          latex: 't',
          name: '磁场中运动时间',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '从入射到出射（或返回边界）的时间，t=θT/(2π)',
          examPitfall: '运动时间由圆心角决定，不是由速度大小决定；v 改变只改变 r，不改变同圆心角下的时间。',
          canvasTargetHint: '粒子在磁场区运动时间读数'
        }
      ],
      derivationChain: [
        {
          id: 'mb-step-1',
          title: '洛伦兹力提供向心力',
          latex: `${symTex('F', 'force', 'F')} = ${symTex('qm', 'neutral', 'q/m')}${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}${symTex('B', 'field', 'B')} = ${symTex('m', 'neutral', 'm')}\\frac{${symTex('v', 'kinematics', 'v')}^{2}}{${symTex('r', 'neutral', 'r')}}`,
          condition: '匀强磁场、速度垂直磁场、忽略重力与其他电场',
          cueWords: ['洛伦兹力', '向心力', '圆周运动'],
          explanation: '洛伦兹力垂直速度提供向心力，质量 m 约去后得到半径与比荷、磁场的关系。'
        },
        {
          id: 'mb-step-2',
          parentId: 'mb-step-1',
          title: '求轨道半径',
          latex: `${symTex('r', 'neutral', 'r')} = \\frac{${symTex('v', 'kinematics', 'v')}}{${symTex('qm', 'neutral', 'q/m')}${symTex('B', 'field', 'B')}}`,
          condition: '比荷以 q/m 形式代入；速度 v 垂直 B',
          cueWords: ['轨道半径', 'r=mv/qB', '放缩圆'],
          explanation: 'r 与 v 成正比：同方向不同速率时圆心共线、半径按 v 缩放，即「放缩圆」。'
        },
        {
          id: 'mb-step-3',
          parentId: 'mb-step-2',
          title: '求回旋周期与圆心角时间',
          latex: `${symTex('T', 'kinematics', 'T')} = \\frac{2\\pi}{${symTex('qm', 'neutral', 'q/m')}${symTex('B', 'field', 'B')}},\\qquad ${symTex('t', 'kinematics', 't')} = \\frac{${symTex('theta', 'kinematics', '\\theta')}}{2\\pi}${symTex('T', 'kinematics', 'T')}`,
          condition: '匀速圆周运动；θ 用弧度，偏转角等于圆心角',
          cueWords: ['周期', '运动时间', '圆心角'],
          explanation: 'T 由比荷与磁场决定，与速度无关；磁场中时间由圆心角 θ 决定。'
        },
        {
          id: 'mb-step-4',
          parentId: 'mb-step-2',
          title: '判有界磁场穿出临界',
          latex: `${symTex('r', 'neutral', 'r')} \\ge ${symTex('width', 'neutral', 'd')}\\ (\\text{右边界穿出}),\\qquad ${symTex('r', 'neutral', 'r')} = ${symTex('width', 'neutral', 'd')}\\ (\\text{相切临界})`,
          condition: '粒子垂直左边界入射、磁场带宽度 d；方向与电性决定轨迹向上或向下弯曲',
          cueWords: ['有界磁场', '穿出', '临界相切', '放缩圆'],
          explanation: '把半径 r 与磁场宽度 d 比较：r 越大越容易穿出；r=d 时轨迹与右边界相切，是临界状态。'
        },
        {
          id: 'mb-step-5',
          parentId: 'mb-step-4',
          title: '几何定圆心角与出射点',
          latex: `\\text{圆心在过入射点且垂直 }${symTex('v', 'kinematics', 'v')}\\text{ 的直线上},\\qquad \\sin\\frac{${symTex('theta', 'kinematics', '\\theta')}}{2} = \\frac{${symTex('width', 'neutral', 'd')}}{2${symTex('r', 'neutral', 'r')}}\\ (\\text{临界几何})`,
          condition: '由边界交点、弦长与半径作几何三角形；复杂边界先画轨迹再找圆心角',
          cueWords: ['几何关系', '弦长', '偏转角', '出射点'],
          explanation: '有界磁场题难在几何：先定圆心与半径，再连出入射/出射点作半径，用弦长、边界距离解三角形求圆心角。'
        }
      ],
      causalRules: [
        {
          paramKey: 'B',
          effects: {
            B: 'up',
            v: 'invariant',
            qm: 'invariant',
            r: 'down',
            T: 'down',
            F: 'up',
            width: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'B 增大：洛伦兹力 F=qvB 增大，轨道半径 r=v/[(q/m)B] 与周期 T 都减小；速度 v 与磁场宽度 d 不变，更难穿出。'
              : 'B 减小：F 减小，半径 r 与周期 T 增大；更容易穿出右边界。'
        },
        {
          paramKey: 'v',
          effects: {
            v: 'up',
            B: 'invariant',
            qm: 'invariant',
            r: 'up',
            T: 'invariant',
            F: 'up',
            width: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'v 增大：半径 r 与洛伦兹力 F 都增大，但周期 T=2π/[(q/m)B] 与速度无关，保持不变；r 增大后更容易穿出。'
              : 'v 减小：r 与 F 减小，T 不变；r<d 时粒子将从左边界返回。'
        },
        {
          paramKey: 'qm',
          effects: {
            qm: 'up',
            B: 'invariant',
            v: 'invariant',
            r: 'down',
            T: 'down',
            F: 'up',
            width: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '比荷 q/m 增大：同等速度与磁场下洛伦兹力 F 增大，半径 r 与周期 T 都减小，轨迹更弯、更难穿出。'
              : '比荷 q/m 减小：F 减小，r 与 T 增大，轨迹更平直、更容易穿出。'
        },
        {
          paramKey: 'width',
          effects: {
            width: 'up',
            B: 'invariant',
            v: 'invariant',
            qm: 'invariant',
            r: 'invariant',
            T: 'invariant',
            F: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '磁场宽度 d 增大：半径 r、周期 T、洛伦兹力 F 都不变，但穿出条件 r≥d 更难满足，同一粒子可能从左边界返回。'
              : '磁场宽度 d 减小：r、T、F 不变，粒子更容易穿出右边界。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '定圆心与半径',
        detail: '过入射点作 v 的垂线，由电性与磁场方向用左手定则确定洛伦兹力方向即圆心方向；r=mv/(qB)=v/[(q/m)B]，周期 T=2π/[(q/m)B]。'
      },
      {
        step: '02',
        title: '画轨迹找边界临界',
        detail: '垂直边界入射时比较 r 与磁场宽度 d：r≥d 穿出右边界、r<d 从左边界返回；临界是轨迹与右边界相切（r=d）或过边界端点。放缩圆同方向不同 v，圆心共线。'
      },
      {
        step: '03',
        title: '几何求圆心角与时间',
        detail: '连入射点、出射点与圆心作半径三角形，由弦长/边界距离求圆心角 θ（弧度），偏转角=圆心角，运动时间 t=θT/(2π)；洛伦兹力不做功，v 大小不变。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-mb-1',
        symbolKey: 'r',
        title: '圆心方向与偏转方向判错',
        detail: '正电荷用左手定则（四指速度、掌心磁场、拇指洛伦兹力），负电荷受力反向；圆心在洛伦兹力方向，不能凭感觉画圆。'
      },
      {
        id: 'pf-mb-2',
        symbolKey: 'T',
        title: '以为速度越大周期越长',
        detail: 'T=2πm/(qB) 与速度、半径无关；速度变大只改变半径，磁场中运动时间由圆心角 θ 决定（t=θT/(2π)）。'
      },
      {
        id: 'pf-mb-3',
        symbolKey: 'width',
        title: '把穿出条件与几何临界混淆',
        detail: '垂直边界入射的带状磁场有 r≥d；斜射入、圆形/三角形磁场需按边界相切、过端点、最大弦长等几何条件列式，不能一律套 r≥d。'
      },
      {
        id: 'pf-mb-4',
        symbolKey: 'qm',
        title: '比荷、电荷量与质量混用',
        detail: 'r=mv/(qB) 与 T=2πm/(qB) 中用 q/m；题目给 q、m 时先求比荷，不要把 q/m 当电荷量代入 qvB。'
      }
    ],
    variants: [
      {
        id: 'var-mb-pass',
        title: '变式 1：半径大于磁场宽度穿出右边界',
        sourceTag: '有界磁场高频',
        prompt:
          '比荷 q/m=1.0×10⁸ C/kg 的粒子以 v=1.2×10⁶ m/s 垂直左边界射入宽度 d=0.02 m 的匀强磁场，磁感应强度 B=0.50 T，忽略重力。求轨道半径、回旋周期，并判断能否穿出右边界。',
        options: [
          'r=24 mm>d=20 mm，能从右边界穿出；T≈1.26×10⁻⁷ s',
          'r=24 mm>d=20 mm，不能穿出，从左边界返回；T≈1.26×10⁻⁷ s',
          'r=12 mm<d=20 mm，从左边界返回；T≈6.28×10⁻⁸ s',
          'r=24 mm>d=20 mm，穿出；T≈2.51×10⁻⁷ s'
        ],
        correctIndex: 0,
        solution:
          'r=v/[(q/m)B]=1.2×10⁶/(1.0×10⁸×0.50)=0.024 m=24 mm；r/d=1.2>1，穿过右边界；T=2π/[(q/m)B]=2π/(5.0×10⁷)≈1.26×10⁻⁷ s。',
        canvasPreset: { B: 0.5, v: 1200000, qm: 100000000, width: 0.02 },
        presetLabel: 'B=0.50 T, v=1.2×10⁶ m/s, q/m=1.0×10⁸ C/kg, d=0.02 m'
      },
      {
        id: 'var-mb-critical',
        title: '变式 2：恰好与右边界相切的临界半径',
        sourceTag: '放缩圆临界压轴',
        prompt:
          '同上粒子 q/m=1.0×10⁸ C/kg，磁场宽度 d=0.02 m，B=0.50 T。若要使粒子轨迹恰好与右边界相切（临界穿出），入射速度应为多大？',
        options: [
          'r=d=20 mm，v=1.0×10⁶ m/s',
          'r=d=20 mm，v=1.2×10⁶ m/s',
          'r=d/2=10 mm，v=5.0×10⁵ m/s',
          'r=2d=40 mm，v=2.0×10⁶ m/s'
        ],
        correctIndex: 0,
        solution:
          '临界时 r=d=0.02 m，由 r=v/[(q/m)B] 得 v=r(q/m)B=0.02×1.0×10⁸×0.50=1.0×10⁶ m/s；此时轨迹与右边界相切，粒子刚好不越过右边界（临界穿出）。',
        canvasPreset: { B: 0.5, v: 1000000, qm: 100000000, width: 0.02 },
        presetLabel: 'B=0.50 T, v=1.0×10⁶ m/s, q/m=1.0×10⁸ C/kg, d=0.02 m（临界相切）'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第二册 第一章 安培力与洛伦兹力',
        requirement: 'core',
        note: '洛伦兹力与带电粒子在匀强磁场中的圆周运动在第一章；有界磁场放缩圆/旋转圆是高考高频压轴。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第二册 第1章 安培力与洛伦兹力',
        requirement: 'core',
        note: '鲁科版重视洛伦兹力方向的左手定则与圆周运动几何，常配质谱仪/回旋加速器情境。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第二册 第1章 磁场',
        requirement: 'core',
        note: '粤教版把磁场对电流与运动电荷的作用放在第1章，有界磁场临界是几何法压轴。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第二册 第1章 磁场',
        requirement: 'core',
        note: '沪科教版强调粒子在磁场中的几何轨迹与边界临界，回旋加速器作为应用拓展。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第二册 第1章 磁场',
        requirement: 'core',
        note: '教科版由洛伦兹力实验导入，再处理带电粒子在磁场中的圆周运动与有界临界。'
      }
    },
    defaultBookSummary: '高中人教版选择性必修第二册第一章；五套教材均在选择性必修第二册第1章学习带电粒子在磁场中的圆周运动'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 10：理想变压器「先副后原」动态分析
 * Canvas 参数：U1 / n1 / n2 / R
 * onHoverSymbol：U1 / U2 / I1 / I2 / n1 / n2
 * ------------------------------------------------------------------ */

const TRANSFORMER_AC_ATOM: KnowledgeAtom = {
  id: 'transformer-ac',
  code: 'LAG-SR-10',
  title: '理想变压器「先副后原」动态分析',
  enTitle: 'Ideal Transformer: Secondary-First Dynamic Analysis',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1888,
  yearLabel: '1888',
  figureIds: ['faraday', 'maxwell', 'noether'],
  labId: 'transformer-ac',
  labKind: '2d',
  params: [
    {
      key: 'U1',
      label: '原线圈输入电压 U₁',
      symbolKey: 'U1',
      role: 'energy',
      min: 5,
      max: 1000,
      step: 1,
      defaultValue: 220,
      unit: 'V',
      digits: 0
    },
    {
      key: 'n1',
      label: '原线圈匝数 n₁',
      symbolKey: 'n1',
      role: 'neutral',
      min: 50,
      max: 5000,
      step: 10,
      defaultValue: 1000,
      unit: '匝',
      digits: 0
    },
    {
      key: 'n2',
      label: '副线圈匝数 n₂',
      symbolKey: 'n2',
      role: 'neutral',
      min: 50,
      max: 5000,
      step: 10,
      defaultValue: 200,
      unit: '匝',
      digits: 0
    },
    {
      key: 'R',
      label: '负载电阻 R',
      symbolKey: 'R',
      role: 'neutral',
      min: 0.5,
      max: 500,
      step: 0.5,
      defaultValue: 10,
      unit: 'Ω',
      digits: 1
    }
  ],
  prerequisites: ['electromagnetic-induction', 'alternating-current', 'ohm-law'],
  leadsTo: ['electromagnetic-wave', 'dynamic-circuit'],
  planetA: {
    l0WonderCaption:
      '变压器不创造电，它只按匝数比「换电压」：原线圈 1000 匝、副线圈 200 匝，220 V 进去就变成 44 V 出来；但能量不会凭空多出来。',
    l0PlayPrompt: '拖一拖输入电压 U₁、匝数 n₁/n₂ 与负载电阻 R，看 U₂、I₂、I₁ 按什么顺序跟着变。',
    l1StoryTitle: '从法拉第电磁感应到交流电网的升降压',
    l1Narrative:
      '1831 年法拉第发现电磁感应：线圈中磁通量变化会产生感应电动势。1880 年代特斯拉与西屋公司发展交流发电、输电与变压器技术，使远距离高压输电成为可能：输送功率一定时电压越高电流越小，线路损耗 ΔP=I²R线 越小。理想变压器没有漏磁、没有铜损铁损，原、副线圈每匝电压相等，因此 U₁/n₁=U₂/n₂；能量守恒给出 P₁=P₂，单副线圈时电流比 I₁/I₂=n₂/n₁。分析动态电路要牢记「先副后原」：输入电压与匝数比先决定副线圈电压 U₂，负载 R 再决定 I₂=U₂/R，最后由功率/电流比决定原线圈 I₁。',
    l2University:
      '理想变压器模型假设：铁芯无漏磁（全部磁通同时穿过原副线圈）、线圈电阻为零（无铜损）、铁芯无涡流与磁滞（无铁损）。由法拉第定律，每匝感应电动势相等，故 U₁/n₁=U₂/n₂（电表读有效值）。忽略损耗时输入功率等于输出功率：U₁I₁=U₂I₂，对单副线圈得 I₁/I₂=n₂/n₁；多副线圈时 U₁/n₁=U₂/n₂=U₃/n₃=…，P₁=P₂+P₃+…，安匝平衡 n₁I₁=n₂I₂+n₃I₃+…。从原边看进去的等效电阻 R_eq=(n₁/n₂)²R负载：匝比不变时负载减小（并联更多用电器）使 I₂增大、I₁增大、P₁增大，而 U₂不变。动态分析顺序固定：U₁、n₁、n₂ 决定 U₂→ 负载 R 决定 I₂→ 由 I₁=(n₂/n₁)I₂ 或功率相等定 I₁→ 原边功率 P₁=P₂。变压器不改变交流电频率与相位关系；真实变压器存在励磁电流、漏感、铁损与温升，效率 η=P₂/P₁<1。远距离输电：P送=U送I，ΔU=IR线，ΔP=I²R线=(P送/U送)²R线，用户功率 P用=P送−ΔP；高压直流输电（HVDC）在超长距离与海底电缆中可减少容性充电电流与线损。',
    l2Equations: [
      {
        label: '理想变压器电压比与电流比',
        latex: '\\frac{U_1}{U_2}=\\frac{n_1}{n_2},\\qquad \\frac{I_1}{I_2}=\\frac{n_2}{n_1}\\ (\\text{单副线圈})',
        note: '电压比等于匝数比；电流比等于匝数反比，只对单副线圈且理想变压器成立。'
      },
      {
        label: '功率守恒与负载决定电流',
        latex: 'P_1=P_2,\\qquad U_1I_1=U_2I_2,\\qquad I_2=\\frac{U_2}{R}',
        note: 'U₁ 与匝比决定 U₂；负载 R 决定 I₂；不是 I₂ 反向决定 U₂。'
      },
      {
        label: '原边等效电阻',
        latex: 'R_{\\text{eq}}=\\left(\\frac{n_1}{n_2}\\right)^{2}R',
        note: '从原边看负载被「变比平方」折算；负载减小则原边等效电阻减小、I₁增大。'
      },
      {
        label: '远距离输电损耗',
        latex: '\\Delta P=I^{2}R_{\\text{线}}=\\left(\\frac{P_{\\text{送}}}{U_{\\text{送}}}\\right)^{2}R_{\\text{线}}',
        note: '输送功率一定时，提高输送电压可显著降低线损；不能用 ΔP=U²/R线 直接代输送电压。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-tr-faraday',
        title: '变压器依赖「变化的磁通」',
        body: '法拉第电磁感应是变压器的基础：原线圈交流电产生变化磁通，副线圈因磁通变化感应出同频率交流电压；通以恒定直流电时副线圈无感应电动势。',
        figureId: 'faraday'
      },
      {
        id: 'sn-tr-maxwell',
        title: '为什么每匝电压相等',
        body: '理想铁芯把磁通几乎全部约束在闭合回路中，同一时刻穿过每匝的磁通变化率相同，所以每匝感应电动势相等，电压与匝数成正比。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-tr-noether',
        title: '功率守恒是能量守恒的体现',
        body: '理想变压器不储存也不消耗净能量，输入功率等于输出功率；能量守恒来自时间平移对称性，而真实损耗把部分电能转为内能。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '理想化极限：漏磁与损耗 → 0 时 U₁/U₂=n₁/n₂ 且 P₁=P₂',
      parameterLabel: '漏磁通 Φ_leak → 0、铜损/铁损 → 0',
      fromEquation: 'U_1=E_1+I_1r_1,\\quad U_2=E_2-I_2r_2,\\quad \\Phi_1=\\Phi_m+\\Phi_{\\text{leak}},\\quad \\eta=\\frac{P_2}{P_1}<1',
      toEquation: '\\frac{U_1}{U_2}=\\frac{n_1}{n_2},\\qquad P_1=P_2,\\qquad \\frac{I_1}{I_2}=\\frac{n_2}{n_1}',
      explanation:
        '真实变压器有线圈电阻、漏感、铁芯涡流与磁滞损耗，原副边电压关系被内阻压降与漏磁修正，效率 η<1。当这些损耗相对负载功率可忽略时，退化为理想变压器：每匝电压相等、输入功率等于输出功率、单副线圈电流与匝数反比；空载时理想变压器原边电流为零，而真实变压器仍有励磁电流。'
    },
    l3Frontier:
      '理想变压器是麦克斯韦电磁场与电路理论的工程接口：现代电网用特高压交流/直流输电压低线损，2024—2026 年新能源并网、AI 数据中心供电与电动汽车超充站广泛采用固态变压器（电力电子高频变压器）与宽禁带器件，实现更高功率密度与双向潮流控制；无线充电则利用松耦合变压器原理隔空传能。理解「先副后原」的因果链与匝比平方等效电阻，是从中学交变电流题走向电力系统与电力电子分析的第一步。',
    l3References: [
      {
        citation: 'Michael Faraday, Experimental Researches in Electricity, Series I–II',
        year: '1831',
        insight: '发现电磁感应，为变压器原副线圈通过变化磁通传递能量奠定实验基础。'
      },
      {
        citation: 'James Clerk Maxwell, A Dynamical Theory of the Electromagnetic Field',
        year: '1865',
        insight: '建立电磁场方程，说明变化磁场与感应电场的统一联系。'
      },
      {
        citation: 'Nikola Tesla, A New System of Alternate Current Motors and Transformers',
        year: '1888',
        insight: '推动交流电机与变压器系统发展，促成交流高压输电工程化。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第二册 · 交变电流',
    modelTypeTag: '理想变压器 · 先副后原动态压轴',
    plainSummary:
      '先由输入电压与匝数比定副边：U₂=(n₂/n₁)U₁；再由负载定副边电流：I₂=U₂/R；最后回原边：I₁=(n₂/n₁)I₂、P₁=P₂=U₂I₂。口诀「先副后原」，别把 I₂ 当成 U₂ 的原因。',
    livingFormula: {
      id: 'lf-transformer-ac',
      name: '理想变压器「先副后原」活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('U1', 'energy', 'U_1')} &= \\frac{${symTex('n1', 'neutral', 'n_1')}}{${symTex('n2', 'neutral', 'n_2')}}${symTex('U2', 'energy', 'U_2')},\\qquad ${symTex('U2', 'energy', 'U_2')} = \\frac{${symTex('n2', 'neutral', 'n_2')}}{${symTex('n1', 'neutral', 'n_1')}}${symTex('U1', 'energy', 'U_1')}\\\\[2pt]`,
        `${symTex('I2', 'field', 'I_2')} &= \\frac{${symTex('U2', 'energy', 'U_2')}}{${symTex('R', 'neutral', 'R')}},\\qquad ${symTex('I1', 'field', 'I_1')} = \\frac{${symTex('n2', 'neutral', 'n_2')}}{${symTex('n1', 'neutral', 'n_1')}}${symTex('I2', 'field', 'I_2')} = \\left(\\frac{${symTex('n2', 'neutral', 'n_2')}}{${symTex('n1', 'neutral', 'n_1')}}\\right)^{2}\\frac{${symTex('U1', 'energy', 'U_1')}}{${symTex('R', 'neutral', 'R')}}\\\\[2pt]`,
        `${symTex('P', 'energy', 'P')} &= ${symTex('U1', 'energy', 'U_1')}${symTex('I1', 'field', 'I_1')} = ${symTex('U2', 'energy', 'U_2')}${symTex('I2', 'field', 'I_2')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '理想变压器（无漏磁、无铜损铁损）· 单副线圈 · 电表读有效值 · 频率不变',
      symbols: [
        {
          key: 'U1',
          latex: 'U_1',
          name: '原线圈输入电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '有效值，由电源决定；U₁>0',
          examPitfall: '变压器公式用有效值；峰值要除以 √2。U₁ 不变时负载变化不会改变 U₂。',
          canvasTargetHint: '交流电源与原边电压标签 U₁'
        },
        {
          key: 'n1',
          latex: 'n_1',
          name: '原线圈匝数',
          unit: '匝',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '匝数正整数',
          examPitfall: '升压还是降压看 n₂ 与 n₁ 大小；n₁ 增大时 U₂ 减小（降压更明显）。',
          canvasTargetHint: '左侧原线圈匝数标注 n₁ 与参数滑块'
        },
        {
          key: 'n2',
          latex: 'n_2',
          name: '副线圈匝数',
          unit: '匝',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '匝数正整数',
          examPitfall: '多副线圈时不能用简单电流反比，要用 n₁I₁=n₂I₂+n₃I₃+…。',
          canvasTargetHint: '右侧副线圈匝数标注 n₂ 与参数滑块'
        },
        {
          key: 'R',
          latex: 'R',
          name: '负载电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '副线圈所接负载电阻，R>0；负载增大通常指电阻减小（并联用电器增多）',
          examPitfall: '「负载增大」表示功率增大、电阻减小，不要理解成电阻变大；R 减小时 I₂、I₁、P 都增大。',
          canvasTargetHint: '右侧负载电阻符号与阻值滑块'
        },
        {
          key: 'U2',
          latex: 'U_2',
          name: '副线圈输出电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '有效值，U₂=(n₂/n₁)U₁',
          examPitfall: 'U₂ 只由 U₁ 与匝数比决定，负载 R 变化时 U₂ 不变（理想变压器）；「先副后原」第一环。',
          canvasTargetHint: '副边电压标签 U₂ 与波形幅值'
        },
        {
          key: 'I1',
          latex: 'I_1',
          name: '原线圈电流',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '有效值，与输入功率关系 P=U₁I₁',
          examPitfall: 'I₁ 由副边功率决定，不是输入电压直接决定；单副线圈时 I₁/I₂=n₂/n₁。',
          canvasTargetHint: '原边电流箭头 I₁ 与读数'
        },
        {
          key: 'I2',
          latex: 'I_2',
          name: '副线圈电流',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '有效值，I₂=U₂/R，由负载决定',
          examPitfall: '负载电阻减小 → I₂ 增大 → I₁ 增大；过程中 U₂ 不变，别写成 I₂ 决定 U₂。',
          canvasTargetHint: '副边电流箭头 I₂ 与读数'
        },
        {
          key: 'P',
          latex: 'P',
          name: '变压器传输功率',
          unit: 'W',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '理想变压器 P₁=P₂=P，P>0',
          examPitfall: '理想变压器输入功率等于输出功率；实际变压器有损耗效率小于 1，P₁>P₂。',
          canvasTargetHint: '交流波形区 P 读数与能量标签'
        }
      ],
      derivationChain: [
        {
          id: 'tr-step-1',
          title: '电压比由匝数比决定',
          latex: `${symTex('U1', 'energy', 'U_1')} = \\frac{${symTex('n1', 'neutral', 'n_1')}}{${symTex('n2', 'neutral', 'n_2')}}${symTex('U2', 'energy', 'U_2')},\\qquad ${symTex('U2', 'energy', 'U_2')} = \\frac{${symTex('n2', 'neutral', 'n_2')}}{${symTex('n1', 'neutral', 'n_1')}}${symTex('U1', 'energy', 'U_1')}`,
          condition: '理想变压器、无漏磁，每匝磁通变化率相同；电表读有效值',
          cueWords: ['电压比', '匝数比', '先副边'],
          explanation: '「先副后原」第一步：固定 U₁ 与匝数比后，副边电压 U₂ 立刻确定，与负载无关。'
        },
        {
          id: 'tr-step-2',
          parentId: 'tr-step-1',
          title: '负载决定副边电流',
          latex: `${symTex('I2', 'field', 'I_2')} = \\frac{${symTex('U2', 'energy', 'U_2')}}{${symTex('R', 'neutral', 'R')}}`,
          condition: '理想变压器副边接纯电阻负载 R；R 包括负载与副边导线（忽略内阻）',
          cueWords: ['负载电流', 'I₂=U₂/R', '动态分析'],
          explanation: '第二步：U₂ 不变时，R 减小使 I₂ 增大；负载决定的是电流而不是电压。'
        },
        {
          id: 'tr-step-3',
          parentId: 'tr-step-2',
          title: '功率守恒回原边电流',
          latex: `${symTex('I1', 'field', 'I_1')} = \\frac{${symTex('n2', 'neutral', 'n_2')}}{${symTex('n1', 'neutral', 'n_1')}}${symTex('I2', 'field', 'I_2')},\\qquad ${symTex('P', 'energy', 'P')} = ${symTex('U1', 'energy', 'U_1')}${symTex('I1', 'field', 'I_1')} = ${symTex('U2', 'energy', 'U_2')}${symTex('I2', 'field', 'I_2')}`,
          condition: '理想变压器无损耗；单副线圈；安匝平衡 n₁I₁=n₂I₂ 与 P₁=P₂ 等价',
          cueWords: ['原边电流', '功率相等', 'I₁/I₂'],
          explanation: '第三步：由功率相等或安匝平衡求 I₁，再得输入功率；整个链条是 U₁→U₂→I₂→I₁。'
        },
        {
          id: 'tr-step-4',
          parentId: 'tr-step-3',
          title: '合并得等效电阻',
          latex: `${symTex('I1', 'field', 'I_1')} = \\left(\\frac{${symTex('n2', 'neutral', 'n_2')}}{${symTex('n1', 'neutral', 'n_1')}}\\right)^{2}\\frac{${symTex('U1', 'energy', 'U_1')}}{${symTex('R', 'neutral', 'R')}},\\qquad R_{\\text{eq}}=\\left(\\frac{${symTex('n1', 'neutral', 'n_1')}}{${symTex('n2', 'neutral', 'n_2')}}\\right)^{2}${symTex('R', 'neutral', 'R')}`,
          condition: '把副边负载折算到原边；理想变压器纯电阻负载',
          cueWords: ['等效电阻', '折算', '原边看进去'],
          explanation: '把 I₂=U₂/R 与电压比、电流比合并，可得从原边看进去的等效电阻 (n₁/n₂)²R。'
        },
        {
          id: 'tr-step-5',
          parentId: 'tr-step-1',
          title: '远距离输电损耗',
          latex: `\\Delta ${symTex('P', 'energy', 'P')} = ${symTex('I1', 'field', 'I_1')}^{2}R_{\\text{线}},\\qquad \\Delta U = ${symTex('I1', 'field', 'I_1')}R_{\\text{线}}\\quad (\\text{输送功率一定})`,
          condition: '理想变压器升压后远距离输送，输电线电阻 R线；用高压减小输送电流',
          cueWords: ['远距离输电', '线损', 'ΔP=I²R线'],
          explanation: '输送功率 P送=U送I一定时，升压使 I 减小，线损 ΔP=I²R线 按电流平方减小；注意公式中的电流是输电线电流。'
        }
      ],
      causalRules: [
        {
          paramKey: 'U1',
          effects: {
            U1: 'up',
            U2: 'up',
            I2: 'up',
            I1: 'up',
            P: 'up',
            n1: 'invariant',
            n2: 'invariant',
            R: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'U₁ 增大：按匝比 U₂ 同比例增大；负载 R 不变使 I₂ 增大，回原边 I₁ 增大，传输功率 P=U₂I₂ 增大。'
              : 'U₁ 减小：U₂、I₂、I₁、P 都按比例减小；匝数与 R 不变。'
        },
        {
          paramKey: 'n1',
          effects: {
            n1: 'up',
            U1: 'invariant',
            U2: 'down',
            I2: 'down',
            I1: 'down',
            P: 'down',
            n2: 'invariant',
            R: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'n₁ 增大：匝比 n₂/n₁ 减小，副边电压 U₂ 减小；I₂=U₂/R 减小，回原边 I₁ 减小、P 减小（更接近降压）。'
              : 'n₁ 减小：n₂/n₁ 增大，U₂、I₂、I₁、P 都增大（更接近升压）。'
        },
        {
          paramKey: 'n2',
          effects: {
            n2: 'up',
            U1: 'invariant',
            U2: 'up',
            I2: 'up',
            I1: 'up',
            P: 'up',
            n1: 'invariant',
            R: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'n₂ 增大：匝比 n₂/n₁ 增大，U₂ 增大；I₂=U₂/R 增大，回原边 I₁ 增大、P 增大（升压更明显）。'
              : 'n₂ 减小：U₂、I₂、I₁、P 都减小（降压更明显）。'
        },
        {
          paramKey: 'R',
          effects: {
            R: 'up',
            U1: 'invariant',
            n1: 'invariant',
            n2: 'invariant',
            U2: 'invariant',
            I2: 'down',
            I1: 'down',
            P: 'down'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'R 增大（负载减小）：U₁ 与匝数比不变，U₂ 不变；I₂=U₂/R 减小，回原边 I₁ 减小、P=U₂I₂ 减小。'
              : 'R 减小（负载增大）：U₂ 不变，I₂ 增大，I₁ 与 P 随之增大；这是「先副后原」动态分析的核心。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先定副边电压',
        detail: '理想变压器 U₁/U₂=n₁/n₂，由输入电压与匝数比先求 U₂；负载变化不改变 U₂（只要 U₁、匝数不变）。'
      },
      {
        step: '02',
        title: '负载决定副边电流与原边电流',
        detail: '由 I₂=U₂/R 求副边电流；再用单副线圈时 I₁/I₂=n₂/n₁（或 P₁=P₂）求原边电流 I₁=n₂U₁/(n₁R)。'
      },
      {
        step: '03',
        title: '功率/损耗与多副边收尾',
        detail: 'P=U₂I₂=U₁I₁；多副线圈用 n₁I₁=n₂I₂+n₃I₃+… 与 P₁=P₂+P₃+…；远距离输电用 ΔP=I²R线 与 ΔU=IR线，升压降流减损。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-tr-1',
        symbolKey: 'U2',
        title: '因果顺序颠倒：以为 I₂ 决定 U₂',
        detail: '是 U₁ 与匝数比决定 U₂，负载 R 决定 I₂，再由功率/电流比决定 I₁；负载变化时 U₂ 不变（理想变压器）。'
      },
      {
        id: 'pf-tr-2',
        symbolKey: 'I1',
        title: '多副线圈仍用简单反比',
        detail: '单副线圈 I₁/I₂=n₂/n₁；多副线圈必须用安匝平衡 n₁I₁=n₂I₂+n₃I₃+… 与 P₁=P₂+P₃+…。'
      },
      {
        id: 'pf-tr-3',
        symbolKey: 'R',
        title: '把「负载增大」误当成电阻增大',
        detail: '日常与命题中「负载增大」常指并联用电器增多、总电阻减小、功率增大；R 减小时 I₂、I₁、P 都变大，而 U₂ 不变。'
      },
      {
        id: 'pf-tr-4',
        symbolKey: 'P',
        title: '输电线损用 ΔP=U²/R线',
        detail: '线损必须用 ΔP=I²R线，其中 I 是输电线电流 I=P送/U送；U 不能直接代输送电压或用户电压，否则公式用错。'
      }
    ],
    variants: [
      {
        id: 'var-tr-basic',
        title: '变式 1：理想变压器基本变比',
        sourceTag: '交变电流高频基础',
        prompt:
          '理想变压器原线圈匝数 n₁=1000、副线圈匝数 n₂=200，原线圈输入电压 U₁=220 V，副线圈接 R=10 Ω 的纯电阻负载。求副边电压 U₂、副边电流 I₂、原边电流 I₁ 与传输功率 P。',
        options: [
          'U₂=44 V，I₂=4.4 A，I₁=0.88 A，P=193.6 W',
          'U₂=1100 V，I₂=110 A，I₁=22 A，P=121 kW',
          'U₂=44 V，I₂=4.4 A，I₁=4.4 A，P=193.6 W',
          'U₂=44 V，I₂=0.22 A，I₁=0.88 A，P=9.68 W'
        ],
        correctIndex: 0,
        solution:
          'U₂=(n₂/n₁)U₁=(200/1000)×220=44 V；I₂=U₂/R=44/10=4.4 A；I₁=(n₂/n₁)I₂=0.2×4.4=0.88 A；P=U₂I₂=44×4.4=193.6 W（也等于 U₁I₁=220×0.88）。',
        canvasPreset: { U1: 220, n1: 1000, n2: 200, R: 10 },
        presetLabel: 'U₁=220 V, n₁=1000 匝, n₂=200 匝, R=10 Ω'
      },
      {
        id: 'var-tr-load',
        title: '变式 2：负载减半的「先副后原」动态分析',
        sourceTag: '变压器动态压轴',
        prompt:
          '理想变压器原线圈 U₁=220 V、n₁=1000 匝，副线圈 n₂=500 匝。负载电阻由 R=20 Ω 减半为 R=10 Ω。关于变化后的状态，下列正确的是：',
        options: [
          'U₂ 仍为 110 V；I₂ 由 5.5 A 增至 11 A，I₁ 由 2.75 A 增至 5.5 A，P 由 605 W 增至 1210 W',
          'U₂ 由 110 V 降为 55 V；I₂ 仍为 5.5 A，I₁ 仍为 2.75 A，P 不变',
          'U₂ 仍为 110 V；I₂ 减半为 2.75 A，I₁ 减半为 1.375 A，P 减半',
          'I₂ 增大到 11 A 使 U₂ 增大为 220 V，I₁ 变为 11 A'
        ],
        correctIndex: 0,
        solution:
          '先副后原：U₂=(n₂/n₁)U₁=(500/1000)×220=110 V，由 U₁ 与匝比决定，与 R 无关，故减半负载后 U₂ 不变；R=20 Ω 时 I₂=110/20=5.5 A、I₁=0.5×5.5=2.75 A、P=110×5.5=605 W；R=10 Ω 时 I₂=110/10=11 A、I₁=0.5×11=5.5 A、P=110×11=1210 W。',
        canvasPreset: { U1: 220, n1: 1000, n2: 500, R: 10 },
        presetLabel: 'U₁=220 V, n₁=1000 匝, n₂=500 匝, R=10 Ω（负载减半后）'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第二册 第三章 交变电流',
        requirement: 'core',
        note: '含「探究变压器原、副线圈电压与匝数的关系」学生必做实验；理想变压器动态与远距离输电是高频压轴。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第二册 第3章 交变电流与远距离输电',
        requirement: 'core',
        note: '鲁科版把交变电流、变压器与远距离输电串成工程主线，强调等效电阻与线损计算。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第二册 第3章 交变电流',
        requirement: 'core',
        note: '粤教版以「先副后原」动态分析为重点，结合变压器匝数比实验与输电损耗情境。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第二册 第3章 交变电流',
        requirement: 'core',
        note: '沪科教版重视理想变压器条件、有效值与远距离高压输电的能量账本。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第二册 第3章 交变电流',
        requirement: 'core',
        note: '教科版由变压器实验归纳电压比，再讨论负载动态与多副线圈电流关系。'
      }
    },
    defaultBookSummary: '高中人教版选择性必修第二册第三章；五套教材均在选择性必修第二册第3章学习交变电流与变压器'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 11：简谐波波形图与振动图像双图联动
 * Canvas 参数：A / lambda / T / xP
 * onHoverSymbol：A / lambda / T / v / y
 * ------------------------------------------------------------------ */

const WAVE_VIBRATION_DUAL_ATOM: KnowledgeAtom = {
  id: 'wave-vibration-dual',
  code: 'LAG-SR-11',
  title: '简谐波波形图与振动图像双图联动',
  enTitle: 'Harmonic Wave Profile & Vibration Graph: Dual-Graph Linking',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1822,
  yearLabel: '1822',
  figureIds: ['newton', 'lagrange', 'noether'],
  labId: 'wave-vibration-dual',
  labKind: '2d',
  params: [
    {
      key: 'A',
      label: '振幅 A',
      symbolKey: 'A',
      role: 'neutral',
      min: 0.5,
      max: 5,
      step: 0.1,
      defaultValue: 2,
      unit: 'cm',
      digits: 1
    },
    {
      key: 'lambda',
      label: '波长 λ',
      symbolKey: 'lambda',
      role: 'neutral',
      min: 0.5,
      max: 5,
      step: 0.1,
      defaultValue: 2,
      unit: 'm',
      digits: 1
    },
    {
      key: 'T',
      label: '波的周期 T',
      symbolKey: 'T',
      role: 'kinematics',
      min: 0.5,
      max: 5,
      step: 0.1,
      defaultValue: 2,
      unit: 's',
      digits: 1
    },
    {
      key: 'xP',
      label: '质点 P 的位置 x_P',
      symbolKey: 'xP',
      role: 'neutral',
      min: 0,
      max: 5,
      step: 0.1,
      defaultValue: 1.2,
      unit: 'm',
      digits: 1
    }
  ],
  prerequisites: ['harmonic-motion', 'mechanical-wave', 'wave-speed'],
  leadsTo: ['electromagnetic-wave', 'double-slit-quantum'],
  planetA: {
    l0WonderCaption:
      '同一列波，左边看的是「某一时刻整条波的形状」，右边看的是「某一个质点随时间的上下抖动」——两张图横轴不同，却讲着同一件事。',
    l0PlayPrompt: '拖一拖振幅 A、波长 λ、周期 T 与质点 P 的位置 x_P，看左栏波形上 P 的上下运动如何同步画进右栏振动图。',
    l1StoryTitle: '从傅里叶的波形分解到「波形图 vs 振动图」',
    l1Narrative:
      '1822 年傅里叶在《热的解析理论》中提出用正弦/余弦级数分解复杂周期运动，为波动分析提供了通用语言。机械波传播时，介质中各质点只在自己平衡位置附近振动，并不随波迁移；把某一时刻各质点的位移画出来就是波形图 y–x（横轴是位置），把某一质点各时刻的位移画出来就是振动图 y–t（横轴是时间）。两张图看似相似，读法完全不同：波形图给出波长 λ 与同一时刻的空间分布，振动图给出周期 T 与同一质点的历史；波速 v=λ/T 把两把尺子联系起来。高考常把两图并排，考传播方向判断、质点振动方向、多解与相位推算。',
    l2University:
      '一列沿 x 正方向传播的简谐横波可写为 y(x,t)=A sin(kx−ωt+φ₀)，其中波数 k=2π/λ、角频率 ω=2π/T=2πf，波速 v=ω/k=λ/T=λf。波形图是固定 t=t₀ 时的 y–x 曲线（空间快照），相邻同相点间距为 λ；振动图是固定 x=x₀ 时的 y–t 曲线（时间记录），相邻同相时刻间距为 T。质点振动速度 v_y=∂y/∂t=−Aω cos(kx−ωt+φ₀)，与波形斜率 ∂y/∂x=A k cos(...) 满足 v_y=−v·(∂y/∂x)，这正是「上下坡法/同侧法」的数学表达：波向右传时，波形上坡段质点向下运动、下坡段向上运动（视符号约定）。相位差 Δφ=2πΔx/λ=ωΔt=2πΔt/T；波传播距离 Δx 用时 Δt=Δx/v。若传播方向未知，Δx=nλ+Δx₀ 或 Δt=nT+Δt₀ 出现多解；两图互推要先看横轴判图种、读 A/λ/T、定传播方向或初相，再写振动/波动方程。简谐波是线性波动方程 ∂²y/∂t²=v²∂²y/∂x² 的基本解，任意复杂波形可由傅里叶叠加；色散介质中不同波长波速不同，波包以群速度传播。',
    l2Equations: [
      {
        label: '波速、频率与角频率',
        latex: 'v=\\frac{\\lambda}{T}=\\lambda f,\\qquad f=\\frac{1}{T},\\qquad \\omega=\\frac{2\\pi}{T}',
        note: '频率 f 由波源决定，波速由介质决定；进入不同介质时 f 不变、λ 与 v 改变。'
      },
      {
        label: '右行简谐波函数',
        latex: 'y(x,t)=A\\sin\\!\\left(\\frac{2\\pi x}{\\lambda}-\\frac{2\\pi t}{T}+\\varphi_0\\right)',
        note: '沿 x 正方向传播取负号；相位「空间项−时间项」表示波形向右平移。'
      },
      {
        label: '质点 P 的振动方程',
        latex: 'y_P(t)=A\\sin\\!\\left(\\frac{2\\pi x_P}{\\lambda}-\\frac{2\\pi t}{T}+\\varphi_0\\right)',
        note: '波形图取固定 t 看各 x；振动图取固定 x_P 看各 t。'
      },
      {
        label: '相位差与多解',
        latex: '\\Delta\\varphi=\\frac{2\\pi\\Delta x}{\\lambda}=\\frac{2\\pi\\Delta t}{T},\\qquad \\Delta x=n\\lambda+\\Delta x_0\\ (\\text{方向未知})',
        note: '传播方向未知时注意双向与 n 取整数带来的多解；相位差对应空间距离与时间延迟。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-wv-newton',
        title: '质点不随波迁移',
        body: '牛顿力学的惯性观念提醒我们：机械波传播的是振动形式和能量，介质质点只在平衡位置附近振动，不会跟着波跑。波形图不是「质点走过的路径」。',
        figureId: 'newton'
      },
      {
        id: 'sn-wv-lagrange',
        title: '波动方程来自连续介质的拉格朗日量',
        body: '把弦分成许多小段，用相邻张力提供回复力，连续极限下得到波动方程 ∂²y/∂t²=v²∂²y/∂x²；简谐波是该线性方程的正弦解。',
        figureId: 'lagrange'
      },
      {
        id: 'sn-wv-noether',
        title: '周期性与能量传播',
        body: '时间平移对称对应能量守恒，空间平移对称对应动量守恒；波传播时能量随波形输运，而质点平均位移为零。相位与对称性也是现代波动物理（如引力波）的核心语言。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '无色散极限：ω(k) 退化为正比关系 v=ω/k=常数',
      parameterLabel: '色散关系 d²ω/dk² → 0（或 v 与 λ 无关）',
      fromEquation: '\\omega=\\omega(k),\\qquad v_p=\\frac{\\omega}{k},\\qquad v_g=\\frac{d\\omega}{dk}',
      toEquation: '\\omega=ck,\\qquad v_p=v_g=\\frac{\\lambda}{T}=c',
      explanation:
        '当介质无色散（如理想轻绳小振幅横波近似）时，波速与波长无关，相速度等于群速度，任意波形在传播中保持形状不变，简谐波的 v=λ/T 可直接用于整个波包。若介质有色散，不同波长分量波速不同，波包会变形，群速度才是能量传播速度，中学单频公式只描述其中一个单色分量。'
    },
    l3Frontier:
      '简谐波叠加与双图相位分析是波动物理的通用语法：从声波/地震波成像、声学超表面到引力波探测器 LIGO/Virgo 的啁啾信号分析，都在用「频率—波长—相位—群速度」描述。2024—2026 年量子传感与原子干涉仪利用物质波相位差测量引力与转动，量子成像与波前整形则通过调控多波长分量实现超分辨。中国空间站与地面引力波探测计划也在推进空间激光干涉测距；中学先分清「波形图 y–x」与「振动图 y–t」，正是读懂一切波信号的起点。',
    l3References: [
      {
        citation: 'Joseph Fourier, Théorie analytique de la chaleur',
        year: '1822',
        insight: '提出傅里叶级数与热传导方程，为周期振动与波动分解提供数学基础。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '力学定律与惯性观念为分析介质质点的受迫振动与波传播提供基础。'
      },
      {
        citation: 'James Clerk Maxwell, A Dynamical Theory of the Electromagnetic Field',
        year: '1865',
        insight: '用波动方程统一电磁波，展示波速、波长与频率关系的普遍性。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '对称性与守恒律的对应，为波的能量、动量与相位分析提供理论框架。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第一册 · 机械振动与机械波',
    modelTypeTag: '机械波双图 · 波形/振动联动压轴',
    plainSummary:
      '先看横轴判图种：y–x 是波形图（同一时刻各质点，读 λ），y–t 是振动图（同一质点各时刻，读 T）；由 v=λ/T=λf 求波速，再用相位差 Δφ=2πΔx/λ 或平移法判断质点振动方向与多解。',
    livingFormula: {
      id: 'lf-wave-vibration-dual',
      name: '机械波双图联动活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('v', 'kinematics', 'v')} &= \\frac{${symTex('lambda', 'neutral', '\\lambda')}}{${symTex('T', 'kinematics', 'T')}} = ${symTex('lambda', 'neutral', '\\lambda')}${symTex('f', 'kinematics', 'f')},\\qquad ${symTex('f', 'kinematics', 'f')} = \\frac{1}{${symTex('T', 'kinematics', 'T')}},\\qquad ${symTex('omega', 'kinematics', '\\omega')} = \\frac{2\\pi}{${symTex('T', 'kinematics', 'T')}}\\\\[3pt]`,
        `${symTex('y', 'energy', 'y')} &= ${symTex('A', 'neutral', 'A')}\\sin\\!\\left(\\frac{2\\pi ${symTex('xP', 'neutral', 'x_P')}}{${symTex('lambda', 'neutral', '\\lambda')}} - \\frac{2\\pi ${symTex('t', 'kinematics', 't')}}{${symTex('T', 'kinematics', 'T')}}\\right)\\\\[2pt]`,
        `&\\text{波形图：固定 }${symTex('t', 'kinematics', 't')}\\text{，横轴为位置，读 }${symTex('lambda', 'neutral', '\\lambda')};\\quad \\text{振动图：固定 }${symTex('xP', 'neutral', 'x_P')}\\text{，横轴为时间，读 }${symTex('T', 'kinematics', 'T')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '简谐横波沿 x 正向传播 · 波形图 y–x 与振动图 y–t 同步联动 · 端点 A 取 cm、λ 取 m',
      symbols: [
        {
          key: 'A',
          latex: 'A',
          name: '振幅',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质点偏离平衡位置的最大距离，A>0',
          examPitfall: '振幅是位移最大值，不是路程；从波形图或振动图纵轴最大值读 A。',
          canvasTargetHint: '左栏振幅双箭头 A 与参数滑块'
        },
        {
          key: 'lambda',
          latex: '\\lambda',
          name: '波长',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '相邻两个同相振动质点间的距离，λ>0',
          examPitfall: '波形图上相邻波峰/波谷间距是 λ，不是一个完整波形的路程；波形图横轴读 λ。',
          canvasTargetHint: '左栏波长双箭头 λ 与参数滑块'
        },
        {
          key: 'T',
          latex: 'T',
          name: '波的周期',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '一个完整振动周期，T>0',
          examPitfall: '振动图横轴读 T；波形图横轴是 x，不能从波形图直接读 T。',
          canvasTargetHint: '右栏周期双箭头 T 与参数滑块'
        },
        {
          key: 'xP',
          latex: 'x_P',
          name: '质点 P 的位置',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '沿波传播方向的位置坐标，画布限制在 0≤x_P≤λ',
          examPitfall: '质点 P 不随波迁移；x_P 是它在平衡位置的位置坐标，不是它走过的路程。',
          canvasTargetHint: '左栏质点 P 标记与位置滑块'
        },
        {
          key: 'v',
          latex: 'v',
          name: '波速',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿波传播方向（画布向右为正）',
          examPitfall: 'v 是波形平移速度，不是质点振动速度；质点振动速度随时间变化且与 v 无关。',
          canvasTargetHint: '左栏波速箭头 v 与读数'
        },
        {
          key: 'y',
          latex: 'y',
          name: '质点 P 的位移',
          unit: 'cm',
          vectorType: 'vector',
          role: 'energy',
          signConvention: '相对平衡位置向上为正；波形图与振动图共用纵轴',
          examPitfall: '同一时刻波形图上 P 的 y 与振动图当前时刻的 y 必须一致，可用虚线联动核对。',
          canvasTargetHint: '质点 P 位移与右栏振动曲线当前点 y'
        },
        {
          key: 't',
          latex: 't',
          name: '时间',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '从 t=0 开始计时，取正值',
          examPitfall: '波形图是某一时刻的空间快照，振动图是同一质点随时间的记录，不要混用横轴。',
          canvasTargetHint: '画布时间进度与右栏 t/s 轴'
        },
        {
          key: 'f',
          latex: 'f',
          name: '频率',
          unit: 'Hz',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'f=1/T，由波源决定',
          examPitfall: '波进入不同介质时频率不变，波速与波长改变；不能说频率随波速变化。',
          canvasTargetHint: '与周期联动的频率读数'
        },
        {
          key: 'omega',
          latex: '\\omega',
          name: '角频率',
          unit: 'rad/s',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'ω=2π/T，取正值',
          examPitfall: 'ω 是相位变化率，不是质点振动速度；质点速度 v_y=−Aω cos(kx−ωt)。',
          canvasTargetHint: '振动相位弧与右栏周期读数'
        }
      ],
      derivationChain: [
        {
          id: 'wv-step-1',
          title: '看横轴分辨两张图',
          latex: `\\text{波形图：}${symTex('y', 'energy', 'y')}\\text{–位置轴}\\ (\\text{固定 }${symTex('t', 'kinematics', 't')})\\quad\\Longrightarrow\\quad \\text{读 }${symTex('A', 'neutral', 'A')},\\ ${symTex('lambda', 'neutral', '\\lambda')}`,
          condition: 'y–x 图横轴为位置 x，表示同一时刻各质点位移；y–t 图横轴为时间 t，表示同一质点',
          cueWords: ['波形图', '振动图', '读图第一步'],
          explanation: '先看横轴单位：x 轴读波长 λ，t 轴读周期 T；这是双图题防错第一关。'
        },
        {
          id: 'wv-step-2',
          parentId: 'wv-step-1',
          title: '由两图读 λ 与 T 求波速',
          latex: `${symTex('v', 'kinematics', 'v')} = \\frac{${symTex('lambda', 'neutral', '\\lambda')}}{${symTex('T', 'kinematics', 'T')}} = \\frac{${symTex('lambda', 'neutral', '\\lambda')}}{${symTex('T', 'kinematics', 'T')}},\\qquad ${symTex('f', 'kinematics', 'f')} = \\frac{1}{${symTex('T', 'kinematics', 'T')}},\\qquad ${symTex('omega', 'kinematics', '\\omega')} = \\frac{2\\pi}{${symTex('T', 'kinematics', 'T')}}`,
          condition: '波速由介质决定，λ 与 T 分别从波形图和振动图读出',
          cueWords: ['求波速', 'v=λ/T', '频率'],
          explanation: '波形图给 λ、振动图给 T 或由波形平移给 Δx/Δt，用 v=λ/T 求波速。'
        },
        {
          id: 'wv-step-3',
          parentId: 'wv-step-2',
          title: '判传播方向与质点振动方向',
          latex: `${symTex('y', 'energy', 'y')} = ${symTex('A', 'neutral', 'A')}\\sin\\!\\left(\\frac{2\\pi ${symTex('xP', 'neutral', 'x_P')}}{${symTex('lambda', 'neutral', '\\lambda')}} - \\frac{2\\pi ${symTex('t', 'kinematics', 't')}}{${symTex('T', 'kinematics', 'T')}}\\right)`,
          condition: '简谐横波沿 x 正向传播时相位取 x/λ−t/T；波逆向取 x/λ+t/T',
          cueWords: ['传播方向', '点振动方向', '上下坡法', '同侧法'],
          explanation: '用上下坡法/波形平移法：波形向右平移时，上坡段质点向下、下坡段质点向上；或代入相位符号判断。'
        },
        {
          id: 'wv-step-4',
          parentId: 'wv-step-3',
          title: '两图联动定质点 P 的相位',
          latex: `${symTex('y', 'energy', 'y')}_P = ${symTex('A', 'neutral', 'A')}\\sin\\!\\left(\\frac{2\\pi ${symTex('xP', 'neutral', 'x_P')}}{${symTex('lambda', 'neutral', '\\lambda')}} - \\frac{2\\pi ${symTex('t', 'kinematics', 't')}}{${symTex('T', 'kinematics', 'T')}}\\right)`,
          condition: '左栏波形图给出 P 在 t 时刻的当前位置，右栏振动图给出 P 在不同 t 的位移曲线',
          cueWords: ['振动方程', 'y-t 图', '相位'],
          explanation: '把 x=x_P 代入波动方程即得 P 的振动方程；在 t=0 时可求初位移与振动方向。'
        },
        {
          id: 'wv-step-5',
          parentId: 'wv-step-4',
          title: '相位差与传播多解',
          latex: `\\Delta\\varphi = \\frac{2\\pi\\Delta x}{${symTex('lambda', 'neutral', '\\lambda')}} = \\frac{2\\pi\\Delta t}{${symTex('T', 'kinematics', 'T')}},\\qquad \\Delta x = n${symTex('lambda', 'neutral', '\\lambda')} + \\Delta x_0`,
          condition: '方向未知或多周期传播时 n 取整数；同相 Δφ=2πk，反相 Δφ=(2k+1)π',
          cueWords: ['多解', '相位差', '传播时间'],
          explanation: '两质点距离 Δx 对应相位差 2πΔx/λ；方向未知时波形可能来自两侧，n 取整数产生多解。'
        }
      ],
      causalRules: [
        {
          paramKey: 'A',
          effects: {
            A: 'up',
            y: 'up',
            v: 'invariant',
            lambda: 'invariant',
            T: 'invariant',
            f: 'invariant',
            omega: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'A 增大：波形图与振动图的纵轴峰值 y 增大，但波长 λ、周期 T、频率 f、波速 v 与角频率 ω 都不变。'
              : 'A 减小：质点最大位移 y 减小，v、λ、T、f、ω 不变。'
        },
        {
          paramKey: 'lambda',
          effects: {
            lambda: 'up',
            v: 'up',
            A: 'invariant',
            T: 'invariant',
            f: 'invariant',
            omega: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'λ 增大（T 不变）：波速 v=λ/T 增大，波形图被拉长；振幅、周期、频率与角频率不变，质点 P 的同相相位位置改变。'
              : 'λ 减小：波速 v=λ/T 减小，波形图被压缩；T、f、ω、A 不变。'
        },
        {
          paramKey: 'T',
          effects: {
            T: 'up',
            v: 'down',
            f: 'down',
            omega: 'down',
            A: 'invariant',
            lambda: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'T 增大（λ 不变）：波速 v=λ/T 减小，频率 f 与角频率 ω 减小，振动图被拉长；λ 与 A 不变。'
              : 'T 减小：v、f、ω 增大，振动图被压缩；λ 与 A 不变。'
        },
        {
          paramKey: 'xP',
          effects: {
            xP: 'up',
            A: 'invariant',
            lambda: 'invariant',
            T: 'invariant',
            v: 'invariant',
            f: 'invariant',
            omega: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'x_P 增大：质点 P 沿 x 轴右移，其初相与当前位移 y 按 2πx_P/λ 周期变化（非单调），需从波形图/振动图重新读相位；A、λ、T、v、f、ω 不变。'
              : 'x_P 减小：P 左移，相位与位移 y 按同一周期关系变化，波形与波速参数不变。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先看横轴判图种',
        detail: 'y–x 图横轴是位置，读波长 λ 与同一时刻各质点位移；y–t 图横轴是时间，读周期 T 与同一质点位移历史。两张图纵轴都读振幅 A，不要混横轴。'
      },
      {
        step: '02',
        title: 'v=λ/T 联两图',
        detail: '由 v=λ/T=λf 与 ω=2π/T 把空间图与时间图联系起来；同相点 Δx=λ、同相时刻 Δt=T，反相差 λ/2 或 T/2。'
      },
      {
        step: '03',
        title: '判方向写方程析多解',
        detail: '用上下坡法/波形平移判断质点振动方向或波传播方向；写 y=A sin(2πx/λ±2πt/T+φ₀)，方向未知时用 Δx=nλ+Δx₀ 或 Δt=nT+Δt₀ 讨论多解。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-wv-1',
        symbolKey: 'lambda',
        title: '把波形图横轴当成时间',
        detail: '波形图 y–x 横轴是位置，一个完整波形宽度是波长 λ；振动图 y–t 横轴才是时间，一个完整周期宽度是 T。'
      },
      {
        id: 'pf-wv-2',
        symbolKey: 'xP',
        title: '以为质点随波迁移',
        detail: '机械波传播振动形式与能量，质点 P 只在平衡位置附近上下振动，不随波向前移动；x_P 是其平衡位置坐标。'
      },
      {
        id: 'pf-wv-3',
        symbolKey: 'v',
        title: '把波速当成质点振动速度',
        detail: '波速 v=λ/T 是波形平移速度，由介质决定；质点振动速度随时间变化，最大值 v_max=Aω，二者不是一回事。'
      },
      {
        id: 'pf-wv-4',
        symbolKey: 'T',
        title: '传播方向未知漏多解',
        detail: '只知道波形与两点距离而未给传播方向时，Δx=nλ+Δx₀ 与双向传播会产生多解；先判方向再列式，或明确讨论 n 取整数。'
      }
    ],
    variants: [
      {
        id: 'var-wv-crest',
        title: '变式 1：由双图求波速与 P 点初位移',
        sourceTag: '机械波双图高频',
        prompt:
          '一列简谐横波沿 x 轴正方向传播，振幅 A=2 cm、波长 λ=2 m、周期 T=2 s。质点 P 位于 x_P=0.5 m 处，t=0 时波形如图 y=A sin(2π(x/λ−t/T))。求波速、频率，以及 t=0 时 P 的位移。',
        options: [
          'v=1 m/s，f=0.5 Hz；t=0 时 y_P=2 cm（波峰）',
          'v=1 m/s，f=0.5 Hz；t=0 时 y_P=0 cm',
          'v=2 m/s，f=1 Hz；t=0 时 y_P=2 cm',
          'v=1 m/s，f=2 Hz；t=0 时 y_P=2 cm'
        ],
        correctIndex: 0,
        solution:
          'v=λ/T=2/2=1 m/s；f=1/T=0.5 Hz；ω=2π/T=π rad/s。t=0 时 y_P=A sin(2πx_P/λ)=2×sin(2π×0.5/2)=2×sin(π/2)=2 cm，处于波峰。',
        canvasPreset: { A: 2, lambda: 2, T: 2, xP: 0.5 },
        presetLabel: 'A=2 cm, λ=2 m, T=2 s, x_P=0.5 m'
      },
      {
        id: 'var-wv-phase',
        title: '变式 2：不同波长周期下的 P 点位移',
        sourceTag: '双图联动变式',
        prompt:
          '一列沿 x 轴正方向传播的简谐横波，振幅 A=4 cm、波长 λ=4 m、周期 T=2 s，质点 P 位于 x_P=0.5 m 处。求波速与 t=0 时 P 的位移 y_P。',
        options: [
          'v=2 m/s，y_P=2√2 cm≈2.83 cm',
          'v=2 m/s，y_P=4 cm',
          'v=0.5 m/s，y_P=2.83 cm',
          'v=2 m/s，y_P=0 cm'
        ],
        correctIndex: 0,
        solution:
          'v=λ/T=4/2=2 m/s；f=0.5 Hz；ω=2π/T=π rad/s。t=0 时 y_P=A sin(2πx_P/λ)=4×sin(2π×0.5/4)=4×sin(π/4)=4×√2/2≈2.83 cm。',
        canvasPreset: { A: 4, lambda: 4, T: 2, xP: 0.5 },
        presetLabel: 'A=4 cm, λ=4 m, T=2 s, x_P=0.5 m'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第一册 第二章 机械振动、第三章 机械波',
        requirement: 'core',
        note: '振动图在机械振动章、波形图在机械波章；双图联动与波的多解是高考高频压轴。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第一册 第2章 机械振动、第3章 机械波',
        requirement: 'core',
        note: '鲁科版在机械波章更显性讨论波的反射/折射与惠更斯原理，双图题强调传播方向判断。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第一册 第2章 机械振动、第3章 机械波',
        requirement: 'core',
        note: '粤教版以振动图像与波动图像互推为主线，注意 sin/cos 初相与周期多解。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第一册 第2章 机械振动、第3章 机械波（含惠更斯原理）',
        requirement: 'core',
        note: '沪科教版在机械波章包含惠更斯原理，双图联动与波的传播方向判定同样为重点。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第一册 第2章 机械振动、第3章 机械波',
        requirement: 'core',
        note: '教科版由实验与图像认识机械波，波形图/振动图辨析与多解讨论是必考能力。'
      }
    },
    defaultBookSummary: '高中人教版选择性必修第一册第二、三章；五套教材均在选择性必修第一册学习机械振动与机械波'
  }
};

export const SENIOR_ATOMS: KnowledgeAtom[] = [
  INCLINED_PLANE_ATOM,
  BLOCK_PLANK_ATOM,
  CONVEYOR_BELT_ATOM,
  CONNECTED_SPRINGS_ATOM,
  VERTICAL_CIRCLE_ATOM,
  ORBITAL_TRANSFER_ATOM,
  ELASTIC_COLLISION_ATOM,
  ELECTRIC_DEFLECTION_ATOM,
  MAGNETIC_BOUNDED_ATOM,
  TRANSFORMER_AC_ATOM,
  WAVE_VIBRATION_DUAL_ATOM
];
