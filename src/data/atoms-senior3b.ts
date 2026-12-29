import type { KnowledgeAtom } from '../types/lagrange';
import { symTex } from '../lib/semantic';

/* ------------------------------------------------------------------ *
 * 《拉格朗日 · LAGRANGE》高中五大高频压轴模型（第三批 · senior3b）
 * 双宇宙知识原子库（星球 A · 童年奇观 / 星球 B · 课标刷题）
 *
 * 约定：
 * - 每条 params.key 与 src/components/labs/senior3/ 中对应 Canvas 实验的
 *   params 读取键、量程、默认值一一对应；
 * - livingFormula.symbols 覆盖全部 param symbolKey 与 Canvas 的
 *   onHoverSymbol 符号键，保证 KaTeX 活公式与 Canvas 双向高亮严格对齐；
 * - 所有活公式符号统一用 symTex(key, role, latex) 打标。
 * ------------------------------------------------------------------ */

/* ================================================================== *
 * 原子 1：速度选择器与回旋加速器
 * Canvas 参数：E / B / R / mode（符号键：E / B / R / mode）
 * onHoverSymbol：E | B | v | R | Ek
 * ================================================================== */

const VELOCITY_SELECTOR_CYCLOTRON_ATOM: KnowledgeAtom = {
  id: 'velocity-selector-cyclotron',
  code: 'LAG-SR-17',
  title: '速度选择器与回旋加速器',
  enTitle: 'Velocity Selector & Cyclotron: E/B Filtering and Spiraling Acceleration',
  era: 'relativity-quantum',
  domain: 'field-em-optics',
  year: 1932,
  yearLabel: '1932',
  figureIds: ['faraday', 'maxwell', 'einstein'],
  labId: 'velocity-selector-cyclotron',
  labKind: '2d',
  params: [
    {
      key: 'E',
      label: '电场强度 E',
      symbolKey: 'E',
      role: 'field',
      min: 500,
      max: 5000,
      step: 100,
      defaultValue: 2000,
      unit: 'V/m',
      digits: 0
    },
    {
      key: 'B',
      label: '磁感应强度 B',
      symbolKey: 'B',
      role: 'field',
      min: 0.05,
      max: 0.6,
      step: 0.01,
      defaultValue: 0.2,
      unit: 'T',
      digits: 2
    },
    {
      key: 'R',
      label: 'D 形盒半径 R',
      symbolKey: 'R',
      role: 'neutral',
      min: 0.2,
      max: 1.2,
      step: 0.05,
      defaultValue: 0.6,
      unit: 'm',
      digits: 2
    },
    {
      key: 'mode',
      label: '工作模式 mode（0 选择器 / 1 回旋加速器）',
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
  prerequisites: ['electric-deflection', 'magnetic-bounded', 'em-induction-rod'],
  leadsTo: ['double-rod-induction', 'photoelectric-bohr', 'point-charge-field'],
  planetA: {
    l0WonderCaption:
      '一束带电粒子穿过相互垂直的电场与磁场：速度恰好等于 E/B 的粒子直线穿过，快了偏上、慢了偏下；而在两个 D 形盒里，同样这束粒子被一次次加速，沿着越转越大的螺旋线奔向盒边——半径越大，最终能量越高。',
    l0PlayPrompt:
      '切换 mode 看两种模式：速度选择器里竖向拖动电场手柄改 E，回旋加速器里横向拖动半径手柄改 R，观察粒子束筛选与最大动能 Ekmax 怎样变化。',
    l1StoryTitle: '从阴极射线到回旋加速器：如何把粒子越推越快',
    l1Narrative:
      '1897 年汤姆孙用阴极射线发现电子，并借电场与磁场偏转测出比荷；此后人们意识到，把电场力与洛伦兹力按需要叠加，就能像筛子一样挑选粒子速度：当 qE=qvB 时合力为零，只有 v=E/B 的粒子沿直线通过，这就是速度选择器，质谱仪的前半段正是它。真正的突破发生在 1929—1932 年：劳伦斯想到，带电粒子在匀强磁场中回旋周期 T=2πm/(qB) 与速率无关，于是只要在两 D 形盒缝隙间加同频率交变电场，就能在每次穿越缝隙时给粒子「同步推一把」。1932 年劳伦斯与利文斯顿造出第一台回旋加速器，把质子加速到约 1 MeV；今天医院里的质子治疗回旋加速器、生产医用同位素的回旋加速器，以及同步辐射装置的注入器，都延续着同一思路。',
    l2University:
      '速度选择器：平行金属板间加匀强电场 E（方向由正板指向负板），同时加垂直纸面向里的匀强磁场 B。带正电粒子以速度 v 沿垂直 E、B 的方向射入，电场力 qE 与洛伦兹力 qvB 反向；当 qE=qvB 即 v=E/B 时合力为零，粒子沿直线通过。这个结论与粒子的电荷量、质量、正负电性都无关；若粒子电性反转，两力同时反向仍平衡。若 v<E/B，电场力占优向下偏；v>E/B，洛伦兹力占优向上偏，因而它同时起到「速度筛选」与「方向准直」的作用。质谱仪就是让粒子先经速度选择器，再进入另一偏转磁场按半径 r=mv/(qB′) 分离比荷。\n回旋加速器：两个中空 D 形盒置于垂直纸面的匀强磁场 B 中，盒间窄缝接高频交变电源。粒子在盒内只受洛伦兹力做匀速圆周运动，qvB=mv²/r，故 r=mv/(qB)；周期 T=2πr/v=2πm/(qB)，与速率、半径无关，这是它能用固定频率交变电场持续同步加速的关键（共振条件 f=qB/(2πm)）。粒子每穿过窄缝一次被电场加速一次（获得能量 qU，U 为缝隙电压），速度增大、半径按 r∝√Ek 增大，轨迹呈渐扩螺旋；当半径达到 D 形盒半径 R 时粒子被引出，最大速度 v_m=qBR/m，最大动能 Ekmax=½mv_m²=q²B²R²/(2m)。注意 Ekmax 只由比荷 q/m、B、R 决定，与加速电压 U 无关——U 越大只是加速次数越少、更快达到同一末动能。当粒子速度接近光速时，相对论质量效应使回旋周期随能量增大，固定频率电场会失谐，因此现代高能回旋加速器常采用调频同步回旋加速器（synchrocyclotron）或固定梯度加速器（FFAG）来补偿。',
    l2Equations: [
      {
        label: '速度选择器的平衡条件',
        latex: 'qE=qvB\\ \\Rightarrow\\ v=\\frac{E}{B}',
        note: '仅当电场力与洛伦兹力反向、粒子沿垂直 E 与 B 的方向射入时才成立；筛选结果与 q、m 无关。'
      },
      {
        label: '回旋半径与周期',
        latex: 'qvB=\\frac{mv^{2}}{r}\\ \\Rightarrow\\ r=\\frac{mv}{qB},\\qquad T=\\frac{2\\pi r}{v}=\\frac{2\\pi m}{qB}',
        note: '周期与速率、半径无关，是回旋加速器实现固定频率共振加速的根本原因。'
      },
      {
        label: '共振频率',
        latex: 'f=\\frac{1}{T}=\\frac{qB}{2\\pi m}',
        note: '交变电源频率必须等于粒子在磁场中的回旋频率；比荷越大的粒子回旋频率越高。'
      },
      {
        label: '最大动能',
        latex: 'v_{\\max}=\\frac{qBR}{m},\\qquad E_{k\\max}=\\frac{q^{2}B^{2}R^{2}}{2m}',
        note: '最大动能由 D 形盒半径 R 与磁感应强度 B 决定，与加速电压 U 无关。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-vsc-maxwell',
        title: '洛伦兹力是电磁场的统一产物',
        body: '麦克斯韦方程组把电场与磁场统一为电磁场，运动电荷受到的洛伦兹力 F=q(E+v×B) 正是速度选择器两类力的共同来源。调节 E 与 B 的比例，本质上是在选择电磁场参考系中粒子所受的合力。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-vsc-einstein',
        title: '为什么高能回旋加速器要战胜相对论',
        body: '当粒子动能接近静止能量 mc² 时，相对论质量增大使回旋周期变长，固定频率交变电场会逐渐与粒子「失步」。现代同步回旋加速器通过缓慢降低频率，或采用磁铁梯度设计，来补偿这一相对论效应。',
        figureId: 'einstein'
      },
      {
        id: 'sn-vsc-faraday',
        title: '从法拉第感应到质谱与加速器',
        body: '法拉第发现电磁感应后，人们学会用变化的磁场与电场操控带电粒子。速度选择器与质谱仪把「筛选速度」和「按比荷分离」结合起来，成为发现同位素、分析同位素丰度的核心工具。',
        figureId: 'faraday'
      }
    ],
    limitingCase: {
      title: '非相对论极限 v ≪ c：回旋周期与速率严格无关',
      parameterLabel: '粒子速率 v → 0（非相对论极限）',
      fromEquation: 'T=\\frac{2\\pi m}{qB},\\qquad f=\\frac{qB}{2\\pi m},\\qquad E_{k\\max}=\\frac{q^{2}B^{2}R^{2}}{2m}',
      toEquation: 'm\\approx m_0,\\qquad T\\approx\\frac{2\\pi m_0}{qB},\\qquad f\\text{ 与 }E_k\\text{ 无关}',
      explanation:
        '当粒子速度远小于光速 c 时，相对论质量 m≈m₀ 可视为常量，回旋周期只由比荷与磁场决定，固定频率交变电源即可让粒子每次穿过缝隙都被同步加速；随着速度接近 c，m=γm₀ 随能量增大，周期变长，固定频率加速器失谐，需要频率随能量下调的同步回旋加速器或 FFAG 方案。'
    },
    l3Frontier:
      '回旋加速器在今天已从基础物理装置演化为精密医疗与工业装备：质子治疗用 70–250 MeV 的紧凑型等时性回旋加速器配合能量选择与束流配送，实现肿瘤靶区的布拉格峰剂量雕刻；医用同位素生产用 15–30 MeV 回旋加速器轰击靶材制备 ¹⁸F、⁶⁸Ga、²²⁵Ac 等核素。2024—2026 年，超导磁体让千安匝级线圈产生 2–3 T 甚至更高磁场，使同能量回旋加速器体积大幅缩小；强流回旋加速器用于加速器驱动次临界系统（ADS）、散裂中子源与中微子束；激光等离子体尾波加速和介质激光加速则在与传统射频加速器竞争的赛道上快速发展。理解速度选择器的 v=E/B 与回旋加速器的 Ekmax=q²B²R²/(2m)，是读懂质谱仪、医用加速器和同步辐射注入器的第一块基石。',
    l3References: [
      {
        citation: 'J. J. Thomson, Cathode Rays, Philosophical Magazine',
        year: '1897',
        insight: '发现电子并用电磁场偏转测定比荷，奠定带电粒子在复合场中运动的研究基础。'
      },
      {
        citation: 'E. O. Lawrence & M. S. Livingston, The Production of High Speed Light Ions Without the Use of High Voltages, Physical Review',
        year: '1932',
        insight: '提出并实现回旋加速器原理，利用共振周期加速质子并验证最大动能与半径、磁场的关系。'
      },
      {
        citation: 'IAEA, Cyclotron Based Production of Technetium-99m',
        year: '2020',
        insight: '系统总结医用回旋加速器的靶材、束流与同位素生产规范，体现回旋加速器在现代核医学中的核心地位。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第二册 · 洛伦兹力与现代技术',
    modelTypeTag: '带电粒子在复合场中的运动 · 速度选择器与回旋加速器',
    plainSummary:
      '速度选择器用相互垂直的 E 与 B 平衡：qE=qvB → v=E/B，与电荷量、质量无关；回旋加速器在 D 形盒内只有 B，r=mv/(qB)、T=2πm/(qB)，交变电场频率 f=qB/(2πm)，到达盒边 R 时最大动能 Ekmax=q²B²R²/(2m)。',
    livingFormula: {
      id: 'lf-velocity-selector-cyclotron',
      name: '速度选择器与回旋加速器活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('mode', 'neutral', '\\mathrm{mode}')}=0:\\quad ${symTex('q', 'neutral', 'q')}${symTex('E', 'field', 'E')} &= ${symTex('q', 'neutral', 'q')}${symTex('v', 'kinematics', 'v')}${symTex('B', 'field', 'B')}\\ \\Rightarrow\\ ${symTex('v', 'kinematics', 'v')} = \\frac{${symTex('E', 'field', 'E')}}{${symTex('B', 'field', 'B')}}\\\\[3pt]`,
        `${symTex('mode', 'neutral', '\\mathrm{mode}')}=1:\\quad ${symTex('v', 'kinematics', 'v')}_{m} &= \\frac{${symTex('q', 'neutral', 'q')}${symTex('B', 'field', 'B')}${symTex('R', 'neutral', 'R')}}{${symTex('m', 'neutral', 'm')}},\\qquad ${symTex('T', 'neutral', 'T')} = \\frac{2\\pi ${symTex('m', 'neutral', 'm')}}{${symTex('q', 'neutral', 'q')}${symTex('B', 'field', 'B')}}\\\\[3pt]`,
        `${symTex('Ek', 'energy', 'E_{k\\max}')} &= \\frac{${symTex('q', 'neutral', 'q')}^{2}${symTex('B', 'field', 'B')}^{2}${symTex('R', 'neutral', 'R')}^{2}}{2${symTex('m', 'neutral', 'm')}},\\qquad ${symTex('f', 'neutral', 'f')} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('B', 'field', 'B')}}{2\\pi ${symTex('m', 'neutral', 'm')}}\\\\[3pt]`,
        `\\text{共振：}${symTex('f', 'neutral', 'f')} &\\text{ 与粒子速率、半径无关，}${symTex('Ek', 'energy', 'E_{k\\max}')}\\text{ 与加速电压无关}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '匀强电场与匀强磁场正交 · 粒子沿垂直 E、B 方向射入 · 只计洛伦兹力与电场力、不计重力',
      symbols: [
        {
          key: 'E',
          latex: 'E',
          name: '电场强度',
          unit: 'V/m',
          vectorType: 'vector',
          role: 'field',
          signConvention: '方向由正极板指向负极板；选择器中与 B 垂直',
          examPitfall: '速度选择器里只有 qE=qvB 的粒子沿直线通过，v=E/B 与电荷量、质量、电性都无关；但粒子必须从规定入口方向射入。',
          canvasTargetHint: '平行极板间向下电场箭头、E 读数与竖向拖动手柄'
        },
        {
          key: 'B',
          latex: 'B',
          name: '磁感应强度',
          unit: 'T',
          vectorType: 'vector',
          role: 'field',
          signConvention: '垂直纸面向里为正（画布以 × 表示）',
          examPitfall: '选择器中 E 与 B 必须垂直；回旋加速器中 B 只存在于 D 形盒内，缝隙间是交变电场。',
          canvasTargetHint: '场景中的 × 磁场符号与顶部 B 读数'
        },
        {
          key: 'R',
          latex: 'R',
          name: 'D 形盒半径',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'D 形盒最大回旋半径，R>0',
          examPitfall: '最大动能 Ekmax=q²B²R²/(2m) 由 R 与 B 决定，与加速电压 U 无关；加速电压只影响加速次数。',
          canvasTargetHint: '回旋加速器右侧 R 尺寸标注、R 读数与横向拖动手柄'
        },
        {
          key: 'mode',
          latex: '\\mathrm{mode}',
          name: '工作模式',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=速度选择器；1=回旋加速器',
          examPitfall: '两种模式不要混淆：选择器是 E 与 B 正交叠加的复合场，回旋加速器是盒内磁场 + 缝隙交变电场。',
          canvasTargetHint: '顶部模式徽标与场景切换'
        },
        {
          key: 'v',
          latex: 'v',
          name: '粒子速度 / 筛选速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿粒子射入方向为正；选择器中 v=E/B',
          examPitfall: '选择器只筛选速度大小 v，不筛选比荷；回旋加速器中半径 r=mv/(qB) 随速度增大而增大。',
          canvasTargetHint: '速度选择器中央直线发光粒子束、速率读数与回旋加速器 vmax 读数'
        },
        {
          key: 'Ek',
          latex: 'E_{k\\max}',
          name: '最大动能',
          unit: 'J（画布同时显示 MeV）',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '粒子半径达到 R 时的最大动能，Ekmax≥0',
          examPitfall: 'Ekmax=q²B²R²/(2m)，质量越小的粒子（如电子）在相同 B、R 下最大动能越小，但速度更大；不要漏掉平方。',
          canvasTargetHint: '回旋加速器 Ekmax 读数与右下角读数'
        },
        {
          key: 'q',
          latex: 'q',
          name: '粒子电荷量',
          unit: 'C',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '画布取质子 q=1.6×10⁻¹⁹ C，q>0',
          examPitfall: '比荷 q/m 同时决定回旋半径、周期与最大动能；不同粒子（质子、α 粒子、电子）不能套用同一数值。',
          canvasTargetHint: 'D 形盒中心质子发射源'
        },
        {
          key: 'm',
          latex: 'm',
          name: '粒子质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '画布取质子 m=1.67×10⁻²⁷ kg',
          examPitfall: '回旋周期 T=2πm/(qB) 与速率无关，是固定频率交变电场持续同步加速的前提。',
          canvasTargetHint: 'D 形盒中心质子发射源与最大动能关系'
        },
        {
          key: 'T',
          latex: 'T',
          name: '回旋周期',
          unit: 's',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '粒子在磁场中完成一次匀速圆周运动的时间',
          examPitfall: 'T=2πm/(qB) 与半径、速率无关；交变电场每半个周期改变一次方向，因此电源频率等于回旋频率 f=1/T。',
          canvasTargetHint: 'D 形盒内螺旋轨迹的周期与共振频率提示'
        },
        {
          key: 'f',
          latex: 'f',
          name: '回旋频率（共振频率）',
          unit: 'Hz',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'f=qB/(2πm)，交变电源频率必须等于该频率',
          examPitfall: '缝隙间交变电压每半个周期反向一次，粒子每半周穿过缝隙加速一次；频率不等于回旋频率时无法持续同步加速。',
          canvasTargetHint: 'D 形盒缝隙交变电场与螺旋加速节奏'
        }
      ],
      derivationChain: [
        {
          id: 'vsc-step-1',
          title: '速度选择器：令电场力与洛伦兹力平衡',
          latex: `${symTex('q', 'neutral', 'q')}${symTex('E', 'field', 'E')} = ${symTex('q', 'neutral', 'q')}${symTex('v', 'kinematics', 'v')}${symTex('B', 'field', 'B')}\\ \\Rightarrow\\ ${symTex('v', 'kinematics', 'v')} = \\frac{${symTex('E', 'field', 'E')}}{${symTex('B', 'field', 'B')}}`,
          condition: '匀强 E 与 B 垂直，带正电粒子沿垂直 E、B 的方向射入，且电场力与洛伦兹力反向',
          cueWords: ['速度选择器', '直线通过', '筛选速度'],
          explanation: '粒子沿直线运动要求合力为零，两力大小相等即 qE=qvB，于是筛选速度 v=E/B，与比荷无关。'
        },
        {
          id: 'vsc-step-2',
          parentId: 'vsc-step-1',
          title: '回旋加速器：洛伦兹力提供向心力',
          latex: `${symTex('q', 'neutral', 'q')}${symTex('v', 'kinematics', 'v')}${symTex('B', 'field', 'B')} = \\frac{${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}^{2}}{r}\\ \\Rightarrow\\ r = \\frac{${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}}{${symTex('q', 'neutral', 'q')}${symTex('B', 'field', 'B')}}`,
          condition: 'D 形盒内只有匀强磁场，粒子做匀速圆周运动且不计重力',
          cueWords: ['回旋半径', '盒内圆周运动', '向心力'],
          explanation: '盒内洛伦兹力充当向心力，解出轨道半径 r=mv/(qB)，半径随速率增大而增大。'
        },
        {
          id: 'vsc-step-3',
          parentId: 'vsc-step-2',
          title: '回旋周期与共振频率',
          latex: `${symTex('T', 'neutral', 'T')} = \\frac{2\\pi r}{${symTex('v', 'kinematics', 'v')}} = \\frac{2\\pi ${symTex('m', 'neutral', 'm')}}{${symTex('q', 'neutral', 'q')}${symTex('B', 'field', 'B')}},\\qquad ${symTex('f', 'neutral', 'f')} = \\frac{1}{${symTex('T', 'neutral', 'T')}} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('B', 'field', 'B')}}{2\\pi ${symTex('m', 'neutral', 'm')}}`,
          condition: '粒子速率远小于光速，相对论质量变化可忽略',
          cueWords: ['周期与速率无关', '共振频率', '交变电源频率'],
          explanation: '把 r=mv/(qB) 代入 T=2πr/v，速率恰好消去，说明周期只由比荷与 B 决定，固定频率电场可以持续同步加速。'
        },
        {
          id: 'vsc-step-4',
          parentId: 'vsc-step-3',
          title: '最大速度与最大动能',
          latex: `${symTex('v', 'kinematics', 'v')}_{m} = \\frac{${symTex('q', 'neutral', 'q')}${symTex('B', 'field', 'B')}${symTex('R', 'neutral', 'R')}}{${symTex('m', 'neutral', 'm')}},\\qquad ${symTex('Ek', 'energy', 'E_{k\\max}')} = \\frac{1}{2}${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}_{m}^{2} = \\frac{${symTex('q', 'neutral', 'q')}^{2}${symTex('B', 'field', 'B')}^{2}${symTex('R', 'neutral', 'R')}^{2}}{2${symTex('m', 'neutral', 'm')}}`,
          condition: '粒子轨道半径增大到 D 形盒半径 R 时被引出',
          cueWords: ['最大动能', 'D 形盒半径', 'Ekmax'],
          explanation: '把最大半径 R 代入 r=mv/(qB) 得 v_m=qBR/m，再代入动能公式平方后得到 Ekmax，可见它与加速电压无关。'
        },
        {
          id: 'vsc-step-5',
          parentId: 'vsc-step-4',
          title: '加速电压只决定加速次数',
          latex: `${symTex('Ek', 'energy', 'E_{k\\max}')} = N\\,qU,\\qquad N = \\frac{${symTex('Ek', 'energy', 'E_{k\\max}')}}{qU}`,
          condition: '每次穿过窄缝获得能量 qU（U 为缝隙加速电压），忽略穿越时间与辐射损失',
          cueWords: ['加速次数', '加速电压', '回旋加速器'],
          explanation: '总动能由 q、B、R 决定；增大加速电压 U 只减少所需加速次数 N，缩短加速时间，不改变最终最大动能。'
        }
      ],
      causalRules: [
        {
          paramKey: 'E',
          effects: {
            E: 'up',
            B: 'invariant',
            v: 'up',
            R: 'invariant',
            Ek: 'invariant',
            mode: 'invariant',
            q: 'invariant',
            m: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'E 增大：速度选择器中筛选速度 v=E/B 按比例增大；回旋加速器中 Ekmax 仍由 B、R、比荷决定而不变（E 只影响缝隙加速电场与推进快慢）。'
              : 'E 减小：速度选择器的筛选速度 v=E/B 减小，只有更慢的粒子能直线通过；回旋加速器最大动能不变。'
        },
        {
          paramKey: 'B',
          effects: {
            B: 'up',
            E: 'invariant',
            v: 'down',
            R: 'invariant',
            Ek: 'up',
            T: 'invariant',
            mode: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'B 增大：速度选择器的筛选速度 v=E/B 减小；回旋加速器中半径 r=mv/(qB) 对同速粒子变小，但最大动能 Ekmax∝B² 增大、最大速度 vmax∝B 增大。'
              : 'B 减小：速度选择器可通过更快的粒子；回旋加速器最大动能按 B² 减小。'
        },
        {
          paramKey: 'R',
          effects: {
            R: 'up',
            Ek: 'up',
            E: 'invariant',
            B: 'invariant',
            v: 'up',
            mode: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'R 增大：回旋加速器 D 形盒边界外移，最大速度 vmax=qBR/m 与最大动能 Ekmax 按 R² 增大；速度选择器的 v=E/B 与 Ekmax 无关的结论仍成立。'
              : 'R 减小：粒子更早到达盒边被引出，最大速度与最大动能都减小。'
        },
        {
          paramKey: 'mode',
          effects: {
            mode: 'up',
            E: 'invariant',
            B: 'invariant',
            R: 'invariant',
            v: 'invariant',
            Ek: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'mode 由 0 切到 1（选择器→回旋加速器）：场结构从 E、B 正交的复合场变为 D 形盒内磁场 + 缝隙交变电场，研究对象从直线筛选变为螺旋加速与最大动能。'
              : 'mode 由 1 切到 0（回旋加速器→选择器）：去掉回旋加速结构，改看 qE=qvB 的速度筛选条件 v=E/B。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先辨模型与场结构',
        detail: '看到「直线通过」「筛选速度」就是速度选择器；看到「D 形盒」「最大动能」「加速次数」就是回旋加速器。选择器关键条件是 qE=qvB；回旋加速器盒内只有 B、缝隙间只有交变 E。'
      },
      {
        step: '02',
        title: '写平衡或向心力方程',
        detail: '选择器令 qE=qvB 得 v=E/B，注意与电荷量、质量无关；回旋加速器写 qvB=mv²/r 得 r=mv/(qB)，再求周期 T=2πm/(qB) 与共振频率 f=qB/(2πm)。'
      },
      {
        step: '03',
        title: '用盒边条件求最大动能',
        detail: '到达 D 形盒边缘时 r=R，vmax=qBR/m，Ekmax=½mvmax²=q²B²R²/(2m)。若问加速次数用 Ekmax=NqU；若问时间用加速次数乘半周期（注意缝隙加速时间忽略）。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-vsc-1',
        symbolKey: 'v',
        title: '以为速度选择器会筛选比荷',
        detail: '平衡条件 qE=qvB 中 q 约掉，筛选速度 v=E/B 只与 E、B 有关，与粒子电荷量、质量、电性都无关；粒子电性反转时两力同时反向仍能直线通过。'
      },
      {
        id: 'pf-vsc-2',
        symbolKey: 'Ek',
        title: '把加速电压当成决定最大动能的因素',
        detail: 'Ekmax=q²B²R²/(2m) 只由比荷 q/m、B、R 决定；增大加速电压 U 只减少加速次数 N=Ekmax/(qU) 与加速时间，不改变最终最大动能。'
      },
      {
        id: 'pf-vsc-3',
        symbolKey: 'T',
        title: '认为回旋周期随速度增大而改变',
        detail: '非相对论下 T=2πm/(qB) 与速率、半径都无关；交变电场频率必须等于 f=qB/(2πm)。只有接近光速时相对论质量变化才使周期变大。'
      },
      {
        id: 'pf-vsc-4',
        symbolKey: 'E',
        title: '场方向与受力方向判断错误',
        detail: '速度选择器中电场力 qE 与洛伦兹力 qvB 必须反向；回旋加速器中盒内没有电场，粒子只在穿越窄缝时被电场加速，偏转全靠磁场。'
      }
    ],
    variants: [
      {
        id: 'var-vsc-selector',
        title: '变式 1：速度选择器的筛选速度',
        sourceTag: '复合场高频基础',
        prompt:
          '速度选择器两平行极板间电场强度 E=2000 V/m，同时存在垂直纸面向里的匀强磁场 B=0.20 T。一束质子沿垂直电场与磁场方向射入，求能沿直线通过的粒子速度大小，并说明改变粒子电性后是否仍能直线通过。',
        options: [
          'v=1.0×10⁴ m/s；电性反转后仍能直线通过',
          'v=1.0×10⁴ m/s；电性反转后向下偏转',
          'v=4.0×10³ m/s；电性反转后仍能直线通过',
          'v=4.0×10⁵ m/s；电性反转后不能通过'
        ],
        correctIndex: 0,
        solution:
          '沿直线通过需满足 qE=qvB，解得 v=E/B=2000/0.20=1.0×10⁴ m/s。该条件中电荷量 q 约去，与粒子电性、质量无关；若粒子电性反转，电场力与洛伦兹力同时反向仍相互抵消，只要仍从原入口方向射入就能直线通过。',
        canvasPreset: { E: 2000, B: 0.2, R: 0.6, mode: 0 },
        presetLabel: 'E=2000 V/m, B=0.20 T, mode=0 速度选择器'
      },
      {
        id: 'var-vsc-cyclotron-max',
        title: '变式 2：回旋加速器的最大动能',
        sourceTag: '回旋加速器压轴',
        prompt:
          '用回旋加速器加速质子，D 形盒半径 R=0.80 m，盒内磁感应强度 B=0.50 T。取质子电荷量 q=1.6×10⁻¹⁹ C、质量 m=1.67×10⁻²⁷ kg，求质子到达 D 形盒边缘时的最大速度与最大动能（以 MeV 表示）。',
        options: [
          'vmax≈3.83×10⁷ m/s，Ekmax≈7.65 MeV',
          'vmax≈1.92×10⁷ m/s，Ekmax≈1.91 MeV',
          'vmax≈3.83×10⁷ m/s，Ekmax≈1.91 MeV',
          'vmax≈7.66×10⁷ m/s，Ekmax≈15.3 MeV'
        ],
        correctIndex: 0,
        solution:
          '最大半径 R 处 vmax=qBR/m=(1.6×10⁻¹⁹×0.50×0.80)/(1.67×10⁻²⁷)≈3.83×10⁷ m/s；Ekmax=½mvmax²≈1.23×10⁻¹² J，换算为 MeV：1.23×10⁻¹²/(1.60×10⁻¹³)≈7.65 MeV。也可直接用 Ekmax=q²B²R²/(2m) 计算，与加速电压无关。',
        canvasPreset: { E: 3000, B: 0.5, R: 0.8, mode: 1 },
        presetLabel: 'B=0.50 T, R=0.80 m, mode=1 回旋加速器'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第二册 第一章 安培力与洛伦兹力（质谱仪与回旋加速器）',
        requirement: 'core',
        note: '人教版在洛伦兹力应用一节把速度选择器、质谱仪与回旋加速器并列为现代技术模型，常以复合场与回旋加速器综合压轴。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第二册 第1章 安培力与洛伦兹力',
        requirement: 'core',
        note: '鲁科版先讲洛伦兹力方向与大小，再以回旋加速器说明交变电场与磁场的配合，重点在 D 形盒半径与最大动能关系。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第二册 第1章 磁场',
        requirement: 'core',
        note: '粤教版在磁场章末以质谱仪与回旋加速器为应用压轴，注重 v=E/B 与 Ekmax 的完整推导。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第二册 第1章 磁场',
        requirement: 'core',
        note: '沪科版以复合场中的带电粒子运动为主线，速度选择器与回旋加速器常作综合探究与压轴计算。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第二册 第1章 磁场',
        requirement: 'core',
        note: '教科版以情境探究呈现洛伦兹力的现代应用，回旋周期与最大动能是高频考点。'
      }
    },
    defaultBookSummary:
      '高中人教版选择性必修第二册第一章；五套高中教材均在选择性必修第二册磁场与洛伦兹力部分覆盖速度选择器、质谱仪与回旋加速器'
  }
};

/* ================================================================== *
 * 原子 2：双杆切割磁感线 · 共速与电荷量
 * Canvas 参数：B / L / v0 / R（符号键：B / L / v0 / R）
 * onHoverSymbol：B | L | v | q | Q
 * ================================================================== */

const DOUBLE_ROD_INDUCTION_ATOM: KnowledgeAtom = {
  id: 'double-rod-induction',
  code: 'LAG-SR-18',
  title: '双杆切割磁感线：共速与电荷量',
  enTitle: 'Two Rods Cutting Magnetic Field: Equal-Speed State & Charge Flow',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1831,
  yearLabel: '1831',
  figureIds: ['faraday', 'maxwell', 'noether'],
  labId: 'double-rod-induction',
  labKind: '2d',
  params: [
    {
      key: 'B',
      label: '磁感应强度 B',
      symbolKey: 'B',
      role: 'field',
      min: 0.2,
      max: 1.5,
      step: 0.05,
      defaultValue: 0.8,
      unit: 'T',
      digits: 2
    },
    {
      key: 'L',
      label: '导轨间距 L',
      symbolKey: 'L',
      role: 'neutral',
      min: 0.4,
      max: 1.6,
      step: 0.05,
      defaultValue: 1.2,
      unit: 'm',
      digits: 2
    },
    {
      key: 'v0',
      label: '杆 A 初速度 v₀',
      symbolKey: 'v0',
      role: 'kinematics',
      min: 1,
      max: 8,
      step: 0.2,
      defaultValue: 4,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'R',
      label: '回路总电阻 R',
      symbolKey: 'R',
      role: 'neutral',
      min: 0.5,
      max: 3,
      step: 0.1,
      defaultValue: 1,
      unit: 'Ω',
      digits: 1
    }
  ],
  prerequisites: ['em-induction-rod', 'newton-laws', 'momentum-conservation'],
  leadsTo: ['block-plank', 'velocity-selector-cyclotron', 'elastic-collision'],
  planetA: {
    l0WonderCaption:
      '两根金属杆搁在光滑导轨上：左边的杆猛地向右一冲，磁场立刻在回路里催生感应电流，电流让两杆受到一对等大反向的安培力——左杆被拽慢、右杆被推快，直到两杆以同一个速度一起向右滑行。',
    l0PlayPrompt:
      '拖一拖杆 A 的速度箭头改 v₀、拖动右侧导轨间距标尺改 L，观察下方 v-t 曲线怎样逐渐合拢到共速 v₀/2，以及通过电荷量 q=ΔΦ/R 怎样变化。',
    l1StoryTitle: '法拉第感应与两根杆的「动量守恒」',
    l1Narrative:
      '1831 年法拉第发现电磁感应：只要穿过回路的磁通量发生变化，回路中就会产生感应电流。把两根金属杆放在同一对光滑导轨上，就得到一个面积可变的闭合回路：杆 A 以 v₀ 向右运动，杆 B 静止，两杆间距离变化使磁通量变化，回路产生感应电动势 E=BL(vA−vB) 与感应电流。电流在磁场中受到安培力，对杆 A 向后、对杆 B 向前，且大小相等、方向相反。于是系统水平方向合外力为零，动量守恒！两杆质量相等时，最终必然以共同速度 v₀/2 匀速前进。这个过程既是电磁感应，也是动量守恒与能量转化的综合模型：初动能 ½mv₀² 一部分变成两杆共同动能（共 ¼mv₀²），其余 ¼mv₀² 全部转化为焦耳热；而通过回路的总电荷量 q=ΔΦ/R，恰好等于磁通量变化量除以总电阻，与「单杆电容/电荷量」问题中的 ΔΦ/R 一脉相承。',
    l2University:
      '设两根相同金属杆质量 m=1 kg（画布固定等质量），导轨光滑、电阻不计，回路总电阻 R，匀强磁场 B 垂直导轨平面向里，导轨间距 L。取杆 A 初速度 v₀ 向右，杆 B 初速度 0。设某时刻两杆速度 vA、vB，相对速度 v_rel=vA−vB，回路面积变化率 dS/dt=L(vA−vB)（杆间距缩小），感应电动势 E=BL(vA−vB)，感应电流 I=BL(vA−vB)/R。两杆所受安培力大小均为 F=BIL=B²L²(vA−vB)/R，方向相反。由动量守恒：mvA+mvB=mv₀，故质心速度 v共=v₀/2 恒定；令 v_rel=vA−vB，则 m dv_rel/dt=−2F=−(2B²L²/R)v_rel，解得 v_rel(t)=v₀e^{−t/τ}，时间常数 τ=mR/(2B²L²)。于是 vA(t)=v₀/2·(1+e^{−t/τ})、vB(t)=v₀/2·(1−e^{−t/τ})，两杆 v-t 曲线指数趋近于同一个 v₀/2，永远不会交叉。相对位移 Δx_rel=∫₀^∞(vA−vB)dt=v₀τ=mRv₀/(2B²L²)，它对应 v-t 图中两曲线间的面积。磁通量变化 ΔΦ=BLΔx_rel=mRv₀/(2BL)，通过的总电荷量 q=ΔΦ/R=mv₀/(2BL)（与 R 无关）。总焦耳热 Q=½mv₀²−½(2m)v共²=¼mv₀²，也可由 ∫I²R dt=∫B²L²v_rel²/R dt=B²L²v₀²τ/(2R)=¼mv₀² 验证。若两杆质量不同 m₁、m₂，则用约化质量 μ=m₁m₂/(m₁+m₂) 推广：v共=m₁v₀/(m₁+m₂)，τ=μR/(B²L²)，Δx_rel=μRv₀/(B²L²)，q=μv₀/(BL)，Q=½μv₀²。',
    l2Equations: [
      {
        label: '回路电动势与感应电流',
        latex: '\\Phi=BL(x_B-x_A),\\qquad \\mathcal{E}=BL(v_A-v_B),\\qquad I=\\frac{BL(v_A-v_B)}{R}',
        note: '回路由两杆与两段导轨围成；只有两杆速度不相等时磁通量才变化。'
      },
      {
        label: '等质量双杆的动量守恒与共速',
        latex: 'mv_A+mv_B=mv_0\\ \\Rightarrow\\ v_{\\text{共}}=\\frac{v_0}{2}',
        note: '两杆所受安培力等大反向，系统合外力为零；共速只由动量守恒决定，与 B、L、R 无关。'
      },
      {
        label: '相对速度指数衰减与时间常数',
        latex: 'v_{\\text{rel}}(t)=v_0e^{-t/\\tau},\\qquad \\tau=\\frac{mR}{2B^{2}L^{2}}',
        note: 'B 或 L 越大、R 越小，感应电流与安培力越强，相对速度衰减越快。'
      },
      {
        label: '相对位移、电荷量与焦耳热',
        latex: '\\Delta x_{\\text{rel}}=v_0\\tau=\\frac{mRv_0}{2B^{2}L^{2}},\\qquad q=\\frac{\\Delta\\Phi}{R}=\\frac{mv_0}{2BL},\\qquad Q=\\frac{1}{4}mv_0^{2}',
        note: 'q 与 R 无关；Q 等于系统动能损失，需用能量守恒或 ∫I²R dt 求解。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-dr-faraday',
        title: '感应电流的「阻碍」不是阻止',
        body: '楞次定律说感应电流的磁场要阻碍磁通量变化：杆间距缩小、磁通减少，感应电流就试图「补回」向里的磁通。阻碍只表现为安培力让相对运动减慢，并不能让两杆永远保持原速度差。',
        figureId: 'faraday'
      },
      {
        id: 'sn-dr-maxwell',
        title: '闭合回路与磁通变化率',
        body: '法拉第电磁感应定律写成积分形式 ∮E·dl=−dΦ/dt，对双杆回路就是 BL(vA−vB)=IR。回路电阻 R 只决定电流大小与衰减快慢，却不会改变总电荷量 q=ΔΦ/R 中的磁通变化总量。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-dr-noether',
        title: '平移对称性带来的动量守恒',
        body: '导轨水平且光滑、磁场匀强，系统在水平方向具有平移对称性，因此水平动量守恒，共速为 v₀/2。同时能量并未消失：初动能的一半左右转化为焦耳热，由时间平移对称对应的能量守恒精确记账。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '回路电阻 R→0 极限：瞬时共速，相对位移趋零而电荷量与焦耳热不变',
      parameterLabel: '回路总电阻 R → 0⁺',
      fromEquation: '\\tau=\\frac{mR}{2B^{2}L^{2}},\\quad \\Delta x_{\\text{rel}}=\\frac{mRv_0}{2B^{2}L^{2}},\\quad q=\\frac{mv_0}{2BL},\\quad Q=\\frac{1}{4}mv_0^{2}',
      toEquation: '\\tau\\to 0,\\quad \\Delta x_{\\text{rel}}\\to 0,\\quad q\\to\\frac{mv_0}{2BL},\\quad Q\\to\\frac{1}{4}mv_0^{2}',
      explanation:
        '当回路电阻趋于零时，感应电流极大、安培力极强，两杆在几乎不产生相对位移的瞬间就达到共速；相对位移 Δx_rel∝R→0，但磁通量变化率极大抵消了时间极短，总电荷量 q=mv₀/(2BL) 与总焦耳热 Q=¼mv₀² 仍保持有限且与 R 无关。反之若 R→∞，τ→∞，双杆几乎来不及相互作用，相对位移趋于无穷大，但最终仍会（理论上）趋于共速 v₀/2。'
    },
    l3Frontier:
      '双杆电磁感应模型是「机—电—磁」耦合系统的最小原型：导体运动产生感应电动势，电流又在磁场中产生反作用力，形成速度负反馈。现代工程中，高速列车与过山车采用的涡流制动、电磁弹射与线圈炮、直线感应电机、振动能量采集器以及电磁阻尼悬架，都可看作这类耦合方程在连续介质与多回路上的推广。2024—2026 年，随着超导磁体与高功率密度电力电子发展，电磁弹射与电磁推进系统的瞬态多物理场建模更强调电感梯度、接触电阻与趋肤效应对电流分布的影响；而在微纳尺度，类似双杆的悬浮导线与纳米机械谐振器可通过电磁耦合实现高灵敏质量/力传感。理解「动量守恒定共速、ΔΦ/R 定电荷量、能量守恒定焦耳热」铁三角，是读懂所有电磁阻尼与电磁推进问题的钥匙。',
    l3References: [
      {
        citation: 'Michael Faraday, Experimental Researches in Electricity',
        year: '1832',
        insight: '系统报告电磁感应现象与磁通变化产生感应电流的实验规律，奠定双杆切割磁感线模型基础。'
      },
      {
        citation: 'James Clerk Maxwell, A Dynamical Theory of the Electromagnetic Field',
        year: '1865',
        insight: '给出电磁感应与麦克斯韦方程组的统一表述，说明感应电动势与磁通变化率的定量关系。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '把空间平移与时间平移对称分别联系到动量守恒与能量守恒，为双杆系统提供对称性分析框架。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第二册 · 电磁感应与力学综合',
    modelTypeTag: '双杆切割磁感线 · 动量守恒与电荷量压轴',
    plainSummary:
      '两根等质量杆在光滑导轨上，杆 A 以 v₀ 启动、杆 B 静止：安培力等大反向，系统动量守恒得共速 v共=v₀/2；相对速度按 τ=mR/(2B²L²) 指数衰减，v-t 两条曲线渐近合拢；总电荷量 q=ΔΦ/R=mv₀/(2BL)，总焦耳热 Q=¼mv₀²。',
    livingFormula: {
      id: 'lf-double-rod-induction',
      name: '双杆切割磁感线活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('Phi', 'field', '\\Delta\\Phi')} &= ${symTex('B', 'field', 'B')}${symTex('L', 'neutral', 'L')}\\,${symTex('dx', 'neutral', '\\Delta x_{\\text{rel}}')},\\qquad ${symTex('q', 'field', 'q')} = \\frac{${symTex('Phi', 'field', '\\Delta\\Phi')}}{${symTex('R', 'neutral', 'R')}} = \\frac{${symTex('m', 'neutral', 'm')}${symTex('v0', 'kinematics', 'v_0')}}{2${symTex('B', 'field', 'B')}${symTex('L', 'neutral', 'L')}}\\\\[3pt]`,
        `${symTex('v', 'kinematics', 'v')}_{\\text{共}} &= \\frac{${symTex('v0', 'kinematics', 'v_0')}}{2},\\qquad ${symTex('tau', 'neutral', '\\tau')} = \\frac{${symTex('m', 'neutral', 'm')}${symTex('R', 'neutral', 'R')}}{2${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}},\\qquad ${symTex('dx', 'neutral', '\\Delta x_{\\text{rel}}')} = ${symTex('v0', 'kinematics', 'v_0')}${symTex('tau', 'neutral', '\\tau')}\\\\[3pt]`,
        `${symTex('v', 'kinematics', 'v')}_{\\text{rel}}(t) &= ${symTex('v0', 'kinematics', 'v_0')}e^{-t/${symTex('tau', 'neutral', '\\tau')}},\\qquad ${symTex('Q', 'energy', 'Q')} = \\frac{1}{4}${symTex('m', 'neutral', 'm')}${symTex('v0', 'kinematics', 'v_0')}^{2}\\\\[3pt]`,
        `\\text{动量：}${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}_{A}+${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}_{B} &= ${symTex('m', 'neutral', 'm')}${symTex('v0', 'kinematics', 'v_0')}\\ \\Rightarrow\\ ${symTex('v', 'kinematics', 'v')}_{A}(t)=\\frac{${symTex('v0', 'kinematics', 'v_0')}}{2}(1+e^{-t/${symTex('tau', 'neutral', '\\tau')}}),\\quad ${symTex('v', 'kinematics', 'v')}_{B}(t)=\\frac{${symTex('v0', 'kinematics', 'v_0')}}{2}(1-e^{-t/${symTex('tau', 'neutral', '\\tau')}})`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '水平光滑导轨 · 等质量双杆 m=1 kg（画布固定）· 匀强磁场垂直导轨平面 · 回路总电阻 R 恒定 · 杆不滑出',
      symbols: [
        {
          key: 'B',
          latex: 'B',
          name: '磁感应强度',
          unit: 'T',
          vectorType: 'vector',
          role: 'field',
          signConvention: '垂直导轨平面向里（画布以 × 表示）',
          examPitfall: 'B 增大使感应电流与安培力增大，相对速度衰减更快、相对位移 Δx_rel 更小，但总电荷量 q=mv₀/(2BL) 反而减小。',
          canvasTargetHint: '场景中 × 磁场符号与顶部 B 读数'
        },
        {
          key: 'L',
          latex: 'L',
          name: '导轨间距',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '两平行导轨的垂直距离，L>0',
          examPitfall: 'L 只出现在电动势 E=BLv 与磁通 ΔΦ=BLΔx 中；L 增大时 q 与相对位移都按 1/L² 规律减小。',
          canvasTargetHint: '右侧 L 尺寸标注、拖动手柄与顶部 L 读数'
        },
        {
          key: 'v0',
          latex: 'v_0',
          name: '杆 A 初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿导轨向右为正，杆 B 初速度为 0',
          examPitfall: 'v₀ 是杆 A 的初速度，不是共速；等质量双杆共速为 v₀/2，若质量不等需用动量守恒重新分配。',
          canvasTargetHint: '杆 A 上方速度箭头、拖动手柄与顶部 v0 读数'
        },
        {
          key: 'R',
          latex: 'R',
          name: '回路总电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '两杆与导轨回路的总电阻，R>0',
          examPitfall: '总电荷量 q=ΔΦ/R 只有 ΔΦ 由相对位移决定；R 增大使 τ 增大、Δx_rel 增大，但 q 与总焦耳热 Q 不变。',
          canvasTargetHint: '上轨中部电阻 R 符号与顶部参数滑块'
        },
        {
          key: 'v',
          latex: 'v',
          name: '两杆速度 / 共速',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿导轨向右为正；v共=v₀/2',
          examPitfall: 'v-t 图中 vA 与 vB 两条曲线渐近于同一条水平线 v共=v₀/2，永不相交；两曲线之间的面积才是相对位移。',
          canvasTargetHint: '两杆上方速度箭头、vA/vB 标记与下方 v-t 曲线'
        },
        {
          key: 'q',
          latex: 'q',
          name: '通过回路的总电荷量',
          unit: 'C',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '取绝对值 q=ΔΦ/R，ΔΦ=B L Δx_rel',
          examPitfall: 'ΔΦ 中的 Δx 是两杆相对位移 Δx_rel，不是某一根杆对地位移；q=mv₀/(2BL) 与 R 无关。',
          canvasTargetHint: '顶部 q 读数、v-t 曲线间阴影面积与 ΔΦ 标签'
        },
        {
          key: 'Q',
          latex: 'Q',
          name: '系统总焦耳热',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'Q=初动能−共速总动能，恒为正',
          examPitfall: 'Q=¼mv₀² 由能量守恒得到，与 R、B、L 无关；不能用 q²R 直接作为焦耳热（电流是变化的）。',
          canvasTargetHint: '场景右下 Q 读数与能量耗散提示'
        },
        {
          key: 'Phi',
          latex: '\\Delta\\Phi',
          name: '磁通量变化量',
          unit: 'Wb',
          vectorType: 'scalar',
          role: 'field',
          signConvention: 'ΔΦ=B L Δx_rel，取磁通变化总量绝对值',
          examPitfall: '双杆回路中有效磁通变化对应的位移是相对位移 Δx_rel=v₀τ，不是杆 A 的总位移；ΔΦ 必须与 q=ΔΦ/R 配套使用。',
          canvasTargetHint: '场景左下 ΔΦ 读数与 v-t 两曲线间面积'
        },
        {
          key: 'dx',
          latex: '\\Delta x_{\\text{rel}}',
          name: '两杆相对位移',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'Δx_rel=∫(vA−vB)dt=v₀τ，等于 v-t 图两曲线间面积',
          examPitfall: '相对位移不是杆 A 或杆 B 对地位移；在质心平移取景的画布上表现为两杆间距的缩小量，ΔΦ=B L Δx_rel。',
          canvasTargetHint: 'v-t 图中 vA 与 vB 曲线之间的阴影面积与场景 ΔΦ 读数'
        },
        {
          key: 'm',
          latex: 'm',
          name: '单杆质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '画布固定两杆等质量 m=1 kg',
          examPitfall: '若两杆质量不相等，共速 v=m₁v₀/(m₁+m₂)，且需用约化质量 μ 替换公式中的 m/2。',
          canvasTargetHint: '杆 A、B 金属杆本体（等质量）'
        },
        {
          key: 'tau',
          latex: '\\tau',
          name: '相对速度衰减时间常数',
          unit: 's',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'τ=mR/(2B²L²)，v_rel 衰减到初值 1/e 所需时间',
          examPitfall: 'τ 与 v₀ 无关；v-t 曲线横轴常取 t/τ 归一化后形状对所有参数一致，均从 v₀、0 渐近到 v₀/2。',
          canvasTargetHint: 'v-t 图横轴 t/τ 与顶部 τ 读数'
        }
      ],
      derivationChain: [
        {
          id: 'dr-step-1',
          title: '写回路电动势、电流与安培力',
          latex: `${symTex('B', 'field', 'B')}${symTex('L', 'neutral', 'L')}(${symTex('v', 'kinematics', 'v')}_{A}-${symTex('v', 'kinematics', 'v')}_{B}) = I${symTex('R', 'neutral', 'R')},\\qquad F = ${symTex('B', 'field', 'B')}I${symTex('L', 'neutral', 'L')} = \\frac{${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}(${symTex('v', 'kinematics', 'v')}_{A}-${symTex('v', 'kinematics', 'v')}_{B})}{${symTex('R', 'neutral', 'R')}}`,
          condition: '两杆构成闭合回路，总电阻 R，磁场匀强且垂直导轨平面',
          cueWords: ['双杆', '感应电流', '安培力'],
          explanation: '两杆速度不相等时回路面积变化产生感应电动势，电流 I=BL(vA−vB)/R，安培力 F=BIL 与相对速度成正比。'
        },
        {
          id: 'dr-step-2',
          parentId: 'dr-step-1',
          title: '动量守恒定共速',
          latex: `${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}_{A}+${symTex('m', 'neutral', 'm')}${symTex('v', 'kinematics', 'v')}_{B} = ${symTex('m', 'neutral', 'm')}${symTex('v0', 'kinematics', 'v_0')}\\ \\Rightarrow\\ ${symTex('v', 'kinematics', 'v')}_{\\text{共}} = \\frac{${symTex('v0', 'kinematics', 'v_0')}}{2}`,
          condition: '导轨光滑水平，两杆所受安培力等大反向，系统水平合外力为零',
          cueWords: ['共速', '动量守恒', '最终速度'],
          explanation: '两杆等质量且合外力为零，系统质心速度恒定，最终相对速度为零时两杆以 v₀/2 共速。'
        },
        {
          id: 'dr-step-3',
          parentId: 'dr-step-2',
          title: '列相对速度方程求时间常数',
          latex: `${symTex('m', 'neutral', 'm')}\\frac{d${symTex('v', 'kinematics', 'v')}_{\\text{rel}}}{dt} = -2F = -\\frac{2${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}}{${symTex('R', 'neutral', 'R')}}${symTex('v', 'kinematics', 'v')}_{\\text{rel}}\\ \\Rightarrow\\ ${symTex('tau', 'neutral', '\\tau')} = \\frac{${symTex('m', 'neutral', 'm')}${symTex('R', 'neutral', 'R')}}{2${symTex('B', 'field', 'B')}^{2}${symTex('L', 'neutral', 'L')}^{2}}`,
          condition: '两杆加速度大小相等方向相反，相对速度按指数规律衰减',
          cueWords: ['指数衰减', '时间常数', 'v-t 曲线'],
          explanation: '相对速度满足一阶微分方程，解得 v_rel=v₀e^{−t/τ}，v-t 两条曲线以 τ 为特征时间渐近合拢。'
        },
        {
          id: 'dr-step-4',
          parentId: 'dr-step-3',
          title: '由相对位移求磁通变化与电荷量',
          latex: `${symTex('Phi', 'field', '\\Delta x_{\\text{rel}}')} = \\int_0^\\infty ${symTex('v', 'kinematics', 'v')}_{\\text{rel}}dt = ${symTex('v0', 'kinematics', 'v_0')}${symTex('tau', 'neutral', '\\tau')},\\qquad ${symTex('q', 'field', 'q')} = \\frac{${symTex('B', 'field', 'B')}${symTex('L', 'neutral', 'L')}\\,${symTex('Phi', 'field', '\\Delta x_{\\text{rel}}')}}{${symTex('R', 'neutral', 'R')}} = \\frac{${symTex('m', 'neutral', 'm')}${symTex('v0', 'kinematics', 'v_0')}}{2${symTex('B', 'field', 'B')}${symTex('L', 'neutral', 'L')}}`,
          condition: '取 t→∞ 的极限，总电荷量等于磁通变化总量除以总电阻',
          cueWords: ['电荷量', 'q=ΔΦ/R', '相对位移'],
          explanation: '把 v_rel 积分得相对位移，乘 BL 得磁通变化 ΔΦ，再除以 R 即得总电荷量，R 恰好消去。'
        },
        {
          id: 'dr-step-5',
          parentId: 'dr-step-4',
          title: '能量守恒求总焦耳热',
          latex: `${symTex('Q', 'energy', 'Q')} = \\frac{1}{2}${symTex('m', 'neutral', 'm')}${symTex('v0', 'kinematics', 'v_0')}^{2} - \\frac{1}{2}(2${symTex('m', 'neutral', 'm')})\\left(\\frac{${symTex('v0', 'kinematics', 'v_0')}}{2}\\right)^{2} = \\frac{1}{4}${symTex('m', 'neutral', 'm')}${symTex('v0', 'kinematics', 'v_0')}^{2}`,
          condition: '导轨光滑无摩擦，系统减少的机械能全部转化为回路焦耳热',
          cueWords: ['焦耳热', '能量守恒', '总热量'],
          explanation: '初动能减去共速时两杆总动能即为焦耳热；也可用 ∫I²R dt 积分验证，两法结果一致。'
        }
      ],
      causalRules: [
        {
          paramKey: 'B',
          effects: {
            B: 'up',
            q: 'down',
            Phi: 'down',
            tau: 'down',
            v: 'invariant',
            Q: 'invariant',
            v0: 'invariant',
            L: 'invariant',
            R: 'invariant',
            m: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'B 增大：安培力与感应电流增大，相对速度衰减更快（τ 减小）、相对位移 Δx_rel 减小；总电荷量 q=mv₀/(2BL) 减小，总焦耳热 Q=¼mv₀² 不变，共速仍为 v₀/2。'
              : 'B 减小：τ 增大、相对位移变长，q=mv₀/(2BL) 增大；共速与总焦耳热仍不变。'
        },
        {
          paramKey: 'L',
          effects: {
            L: 'up',
            q: 'down',
            Phi: 'down',
            tau: 'down',
            v: 'invariant',
            Q: 'invariant',
            v0: 'invariant',
            B: 'invariant',
            R: 'invariant',
            m: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'L 增大：导轨间距变宽，相对速度衰减更快、相对位移 Δx_rel 按 1/L² 减小，q 按 1/L 减小；共速 v₀/2 与总焦耳热 Q 不变。'
              : 'L 减小：τ 与 Δx_rel 增大，q 增大；总焦耳热与共速仍不变。'
        },
        {
          paramKey: 'v0',
          effects: {
            v0: 'up',
            v: 'up',
            q: 'up',
            Q: 'up',
            Phi: 'up',
            tau: 'invariant',
            B: 'invariant',
            L: 'invariant',
            R: 'invariant',
            m: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'v₀ 增大：共速 v共=v₀/2 线性增大，总电荷量 q=mv₀/(2BL) 线性增大，相对位移 Δx_rel=v₀τ 线性增大，总焦耳热 Q=¼mv₀² 按平方增大；τ 与 v₀ 无关。'
              : 'v₀ 减小：共速、q、Δx_rel 都线性减小，Q 按平方减小，τ 不变。'
        },
        {
          paramKey: 'R',
          effects: {
            R: 'up',
            tau: 'up',
            Phi: 'up',
            q: 'invariant',
            Q: 'invariant',
            v: 'invariant',
            v0: 'invariant',
            B: 'invariant',
            L: 'invariant',
            m: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'R 增大：感应电流减小、相对速度衰减变慢，τ=mR/(2B²L²) 与相对位移 Δx_rel 均增大；但总电荷量 q=mv₀/(2BL) 与总焦耳热 Q=¼mv₀² 都与 R 无关。'
              : 'R 减小：τ 与相对位移减小，双杆更快达到共速；q 与 Q 仍保持不变。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '判模型：双杆 + 光滑导轨 + 闭合回路',
        detail: '先确认两杆与导轨构成闭合回路，回路总电阻为 R、磁场匀强；写出感应电动势 E=BL(vA−vB) 与电流 I=E/R，判断安培力对两杆等大反向，因此系统水平动量守恒。'
      },
      {
        step: '02',
        title: '动量守恒定共速，微分方程定 τ',
        detail: '等质量时 m vA + m vB = m v₀ 得 v共=v₀/2；相对速度满足 m dv_rel/dt=−2B²L²v_rel/R，时间常数 τ=mR/(2B²L²)，v-t 曲线为 v₀/2(1±e^{−t/τ})。'
      },
      {
        step: '03',
        title: '用面积与能量收尾求 q 和 Q',
        detail: 'v-t 两曲线间面积是相对位移 Δx_rel=v₀τ=mRv₀/(2B²L²)，故 ΔΦ=BLΔx_rel、q=ΔΦ/R=mv₀/(2BL)；总焦耳热由能量守恒得 Q=¼mv₀²，也可用 ∫I²R dt 检验。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-dr-1',
        symbolKey: 'Phi',
        title: '把 ΔΦ 中的位移写成杆的对地位移',
        detail: '双杆回路有效磁通变化由两杆间距变化决定，ΔΦ=B L Δx_rel，其中 Δx_rel 是相对位移（v-t 两曲线间面积），不是杆 A 或杆 B 单独对地位移。'
      },
      {
        id: 'pf-dr-2',
        symbolKey: 'q',
        title: '误以为电荷量与电阻 R 有关',
        detail: 'q=ΔΦ/R，而 Δx_rel=mRv₀/(2B²L²) 中恰好含 R，两者相除消去 R，最终 q=mv₀/(2BL)；改变 R 只改变过程时间与位移，不改变总电荷量。'
      },
      {
        id: 'pf-dr-3',
        symbolKey: 'Q',
        title: '用 q²R 或某杆动能损失求总焦耳热',
        detail: '回路电流随时间变化，总焦耳热必须用能量守恒 Q=½mv₀²−½(2m)v共²=¼mv₀² 或积分 ∫I²R dt；且系统动能损失应减去两杆共速后的总动能，不能只算杆 A 的动能减少。'
      },
      {
        id: 'pf-dr-4',
        symbolKey: 'v',
        title: '认为两杆 v-t 曲线会相交或共速由电磁参数决定',
        detail: '等质量双杆共速只由动量守恒决定：v共=v₀/2，与 B、L、R 无关；v-t 曲线指数渐近同一水平线，不会相交或越过。'
      }
    ],
    variants: [
      {
        id: 'var-dr-standard',
        title: '变式 1：双杆共速、电荷量与焦耳热',
        sourceTag: '双杆电磁感应压轴',
        prompt:
          '两根质量均为 m=1 kg 的金属杆垂直搁在光滑平行导轨上，导轨间距 L=1.2 m，回路总电阻 R=1.0 Ω，匀强磁场 B=0.8 T 垂直导轨平面向里。杆 A 以 v₀=4 m/s 向右运动，杆 B 静止。求两杆最终共速 v共、通过回路的总电荷量 q 与系统总焦耳热 Q。',
        options: [
          'v共=2 m/s，q≈2.08 C，Q=4 J',
          'v共=4 m/s，q≈2.08 C，Q=8 J',
          'v共=2 m/s，q≈1.04 C，Q=4 J',
          'v共=2 m/s，q≈2.08 C，Q=8 J'
        ],
        correctIndex: 0,
        solution:
          '两杆等质量且安培力等大反向，动量守恒：mv₀=2mv共 → v共=2 m/s。总电荷量 q=mv₀/(2BL)=1×4/(2×0.8×1.2)=4/1.92≈2.08 C（与 R 无关）。总焦耳热 Q=½mv₀²−½(2m)v共²=8−4=4 J。相对位移 Δx_rel=mRv₀/(2B²L²)=1×1×4/(2×0.64×1.44)≈2.17 m，对应 ΔΦ=BLΔx_rel≈2.08 Wb，q=ΔΦ/R≈2.08 C 相互印证。',
        canvasPreset: { B: 0.8, L: 1.2, v0: 4, R: 1 },
        presetLabel: 'B=0.80 T, L=1.20 m, v₀=4.0 m/s, R=1.0 Ω'
      },
      {
        id: 'var-dr-longtau',
        title: '变式 2：大电阻强磁场下的双杆过程',
        sourceTag: '电荷量与能量守恒变式',
        prompt:
          '导轨间距 L=1.0 m，磁感应强度 B=0.50 T，两根质量均为 m=1 kg 的金属杆，回路总电阻 R=2.0 Ω。杆 A 以 v₀=6 m/s 启动，杆 B 静止，导轨光滑。求共速 v共、相对速度时间常数 τ、总电荷量 q 与总焦耳热 Q。',
        options: [
          'v共=3 m/s，τ=4 s，q=6 C，Q=9 J',
          'v共=3 m/s，τ=2 s，q=3 C，Q=9 J',
          'v共=6 m/s，τ=4 s，q=6 C，Q=18 J',
          'v共=3 m/s，τ=4 s，q=12 C，Q=9 J'
        ],
        correctIndex: 0,
        solution:
          '等质量双杆动量守恒：v共=v₀/2=3 m/s；时间常数 τ=mR/(2B²L²)=1×2/(2×0.25×1)=4 s；总电荷量 q=mv₀/(2BL)=1×6/(2×0.5×1)=6 C；总焦耳热 Q=¼mv₀²=36/4=9 J。相对位移 Δx_rel=v₀τ=24 m 并不影响 q 与 Q 的最终值。',
        canvasPreset: { B: 0.5, L: 1, v0: 6, R: 2 },
        presetLabel: 'B=0.50 T, L=1.00 m, v₀=6.0 m/s, R=2.0 Ω'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第二册 第二章 电磁感应（专题：电磁感应中的动力学和能量问题）',
        requirement: 'core',
        note: '人教版在电磁感应章末专题用「导轨 + 导体棒」综合牛顿定律、动量守恒与能量守恒，双杆模型是压轴常客。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第二册 第2章 电磁感应',
        requirement: 'core',
        note: '鲁科版强调法拉第定律与楞次定律的微元应用，双杆问题常结合 v-t 图像与 q=ΔΦ/R 考查。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第二册 第2章 电磁感应',
        requirement: 'core',
        note: '粤教版在电磁感应综合应用中突出动量定理与能量守恒，双杆共速与电荷量是高频压轴。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第二册 第2章 电磁感应',
        requirement: 'core',
        note: '沪科版以「电动势—电流—安培力—运动」反馈链为主线，双杆模型常用于综合探究与变式训练。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第二册 第2章 电磁感应',
        requirement: 'core',
        note: '教科版在电磁感应章结合图像与能量转化处理双杆问题，注重 q=ΔΦ/R 与 v-t 面积法的对应。'
      }
    },
    defaultBookSummary:
      '高中人教版选择性必修第二册第二章；五套高中教材均在电磁感应章覆盖导体棒切割与能量动量综合，双杆共速模型为高频压轴'
  }
};

/* ================================================================== *
 * 原子 3：理想气体气缸活塞与 p-V 做功
 * Canvas 参数：T / P / proc（符号键：T / p / proc）
 * onHoverSymbol：p | V | T | W
 * ================================================================== */

const IDEAL_GAS_PISTON_ATOM: KnowledgeAtom = {
  id: 'ideal-gas-piston',
  code: 'LAG-SR-19',
  title: '理想气体气缸活塞与p-V做功',
  enTitle: 'Ideal Gas Piston: Isothermal, Isobaric & Isochoric Processes',
  era: 'classical-gold',
  domain: 'thermo-stat',
  year: 1834,
  yearLabel: '1834',
  figureIds: ['carnot', 'boltzmann', 'maxwell'],
  labId: 'ideal-gas-piston',
  labKind: '2d',
  params: [
    {
      key: 'T',
      label: '初态温度 T₀',
      symbolKey: 'T',
      role: 'energy',
      min: 200,
      max: 600,
      step: 5,
      defaultValue: 300,
      unit: 'K',
      digits: 0
    },
    {
      key: 'P',
      label: '初态压强 p₀',
      symbolKey: 'p',
      role: 'force',
      min: 50,
      max: 200,
      step: 5,
      defaultValue: 100,
      unit: 'kPa',
      digits: 0
    },
    {
      key: 'proc',
      label: '过程类型 proc（0 等温 / 1 等压 / 2 等容）',
      symbolKey: 'proc',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['phase-change-curve', 'heat-engine-capacity', 'kinetic-theory'],
  leadsTo: ['heat-engine-capacity', 'photoelectric-bohr', 'thermo-second-law'],
  planetA: {
    l0WonderCaption:
      '把气缸里的活塞慢慢往外拉，里面的气体分子不停撞击活塞与缸壁；等温拉长时活塞对外做功，p-V 图下方被曲线围出的面积就是这份功——等压时是一个长方形，等容时活塞锁死、面积为零。',
    l0PlayPrompt:
      '直接拖动气缸活塞改变体积 V，切换 proc 看等温双曲线、等压水平线与等容竖直线，观察右侧 p-V 曲线阴影面积 W 与分子碰撞快慢。',
    l1StoryTitle: '从克拉珀龙方程到 p-V 图上的面积',
    l1Narrative:
      '1834 年克拉珀龙把波义耳定律（pV=常量）、盖-吕萨克定律（V/T=常量）与查理定律（p/T=常量）统一成一个简洁的状态方程 pV=nRT，后来人们称它为理想气体状态方程。理想气体模型把分子看作除弹性碰撞外互不作用的质点，压强来自分子撞击容器壁的动量通量，温度正比于分子平均动能。真正让热学从「气体实验定律」升级为「热力学」的，是卡诺在 1824 年提出的热机循环：他证明可逆等温与绝热过程组成的循环效率只由高低温热源决定，而 p-V 图上的闭合曲线面积正是循环净功。对今天的工程师来说，内燃机气缸的压缩—燃烧—膨胀行程、制冷压缩机的等温/绝热压缩、储气罐的等容充放气，都要先在 p-V 图上判断过程类型，再用做功面积与热力学第一定律 ΔU=Q+W 统筹能量。',
    l2University:
      '理想气体状态方程 pV=nRT（n 为物质的量，R=8.314 J·mol⁻¹·K⁻¹，T 为热力学温度）。画布固定 n=1 mol，气体初态由 T₀、p₀ 决定，V₀=nRT₀/p₀（p 以 kPa、V 以 L 计，则 V₀=8.314T₀/p₀ L）。对可逆准静态过程，气体对外做功 W=∫p dV，在 p-V 图上等于过程曲线下方的面积（压缩时为负，即外界对气体做功）。三类基本过程：\n（1）等温过程 T=const：pV=nRT=常量，p-V 曲线为双曲线 p=nRT/V；状态变化内能不变（理想气体内能只由 T 决定），ΔU=0，由热力学第一定律 W=Q=nRT ln(V/V₀)=p₀V₀ ln(V/V₀)。膨胀（V>V₀）气体对外做正功、吸热；压缩则外界做功、放热。\n（2）等压过程 p=const：V/T=const，p-V 曲线为水平线；W=p(V−V₀)=nRΔT，ΔU=nC_VΔT，热量 Q=nC_pΔT（C_p−C_V=R，单原子理想气体 C_V=3R/2、C_p=5R/2）。\n（3）等容过程 V=const：p/T=const，p-V 曲线为竖直线；W=0，外界与气体无体积功交换，由 ΔU=Q 知吸热全部用于增加内能（升温升压），放热全部来自内能减少。\n总之，p-V 图既是三类过程定律的几何化，也是热力学第一定律的记账本：判断过程（等温/等压/等容）、写出 p(V) 或 T(V)、沿路径积分求 W，再用 ΔU=Q+W 补足热量或内能。画布拖动活塞时体积比 λ=V/V₀ 变化：等温时 p=p₀/λ、等压时 T=T₀λ、等容时 p=p₀τ（τ=T/T₀），阴影面积即对应过程的做功 W。',
    l2Equations: [
      {
        label: '理想气体状态方程',
        latex: 'pV=nRT,\\qquad V_0=\\frac{nRT_0}{p_0}',
        note: '画布固定 n=1 mol、R=8.314 J·mol⁻¹·K⁻¹；温度必须用热力学温度 K，不能代摄氏度。'
      },
      {
        label: '等温过程：双曲线与对数功',
        latex: 'pV=\\text{const},\\qquad W=nRT\\ln\\frac{V}{V_0}=p_0V_0\\ln\\frac{V}{V_0},\\qquad \\Delta U=0',
        note: '理想气体内能只与温度有关，等温时 ΔU=0；膨胀对外做正功且吸热，压缩则外界做功并放热。'
      },
      {
        label: '等压过程：水平线与矩形功',
        latex: '\\frac{V}{T}=\\text{const},\\qquad W=p(V-V_0)=nR\\Delta T,\\qquad Q=nC_p\\Delta T',
        note: 'p-V 图上是水平线，曲线下面积是长方形 pΔV；吸热一部分用于对外做功、一部分用于升温。'
      },
      {
        label: '等容过程：竖直线与零体积功',
        latex: '\\frac{p}{T}=\\text{const},\\qquad W=0,\\qquad Q=\\Delta U=nC_V\\Delta T',
        note: '活塞锁死时体积不变，气体不做体积功；升温升压的能量全部来自吸热（Q>0）。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-gas-carnot',
        title: '卡诺循环与 p-V 图面积',
        body: '卡诺在 1824 年指出，可逆热机由两条等温线与两条绝热线围成闭合循环，p-V 图闭合曲线围出的面积就是每个循环的净功，而效率上限只取决于高温热源 T_H 与低温热源 T_C：η=1−T_C/T_H。',
        figureId: 'carnot'
      },
      {
        id: 'sn-gas-boltzmann',
        title: '压强与温度的微观统计意义',
        body: '玻尔兹曼把宏观温度与分子平均平动动能联系起来：理想气体分子平均平动动能与 T 成正比。压强不是「分子推得慢」，而是大量分子频繁撞击器壁的动量通量；温度升高，分子速率与碰撞强度增大。',
        figureId: 'boltzmann'
      },
      {
        id: 'sn-gas-maxwell',
        title: '麦克斯韦速率分布',
        body: '麦克斯韦给出平衡态气体分子速率分布律，说明分子速率并非单一值而是呈统计分布。弹性碰撞让分子能量不断交换却保持平衡分布；画布中分子在气缸内弹性撞壁正是这一微观图景的简化示意。',
        figureId: 'maxwell'
      }
    ],
    limitingCase: {
      title: '体积比趋近 1 极限：V→V₀，过程退化为一点、做功面积 W→0',
      parameterLabel: '体积比 V/V₀ → 1',
      fromEquation: 'W_{\\text{等温}}=nRT\\ln\\frac{V}{V_0},\\qquad W_{\\text{等压}}=p(V-V_0)',
      toEquation: 'V\\to V_0:\\quad W_{\\text{等温}}\\to 0,\\quad W_{\\text{等压}}\\to 0,\\quad p\\to p_0,\\ T\\to T_0',
      explanation:
        '当活塞几乎不动（V→V₀）时，等温过程与等压过程都退化为初态本身，p-V 曲线缩成一个点，曲线下方没有面积，做功 W→0；而等容过程本身就是沿 V=V₀ 的一段竖直线，体积始终不变，无论压强如何变化，体积功始终严格为零（W=0），能量交换全部以热量形式进入内能。'
    },
    l3Frontier:
      '理想气体与 p-V 功是现代热力学与统计物理的起点，今天仍活跃在前沿：微观尺度下，研究者用光镊、单分子马达与胶体粒子研究「随机热力学」，发现单个粒子的做功与热涨落满足 Jarzynski 等式与涨落定理，不能简单套用宏观可逆过程；介观与量子尺度上，2024—2026 年量子热机、量子制冷机与量子电池实验正在探索利用量子相干与压缩态提升功率密度；工程尺度上，超临界二氧化碳循环、氢能储运压缩—膨胀过程与高温热泵的优化，都依赖精确的气体状态方程与变比热计算。理解 pV=nRT、三类基本过程的 p-V 图形与 W=∫p dV，是连接中学热学、工程热力学与统计物理的第一级台阶。',
    l3References: [
      {
        citation: 'Émile Clapeyron, Mémoire sur la puissance motrice de la chaleur',
        year: '1834',
        insight: '将波义耳、盖-吕萨克与查理定律统一为 pV=nRT 形式，并给出 p-V 图上的可逆循环分析。'
      },
      {
        citation: 'Sadi Carnot, Réflexions sur la puissance motrice du feu',
        year: '1824',
        insight: '提出卡诺循环与热机效率上限，说明 p-V 闭合曲线面积对应循环净功。'
      },
      {
        citation: 'Ludwig Boltzmann, Weitere Studien über das Wärmegleichgewicht bei Gasmolekülen',
        year: '1872',
        insight: '建立气体分子动理论与统计分布，阐明压强、温度与分子碰撞的微观联系。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第三册 · 气体、固体和液体 / 热力学定律',
    modelTypeTag: '理想气体状态方程 · p-V 过程与做功压轴',
    plainSummary:
      '理想气体满足 pV=nRT；p-V 图曲线下方面积就是做功 W=∫p dV。等温：pV=const，W=nRT ln(V/V₀)，ΔU=0；等压：V/T=const，W=p(V−V₀)；等容：p/T=const，W=0，Q=ΔU。',
    livingFormula: {
      id: 'lf-ideal-gas-piston',
      name: '理想气体与 p-V 过程活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('p', 'force', 'p')}${symTex('V', 'neutral', 'V')} &= ${symTex('n', 'neutral', 'n')}${symTex('R', 'neutral', 'R')}${symTex('T', 'energy', 'T')},\\qquad ${symTex('V0', 'neutral', 'V_0')} = \\frac{${symTex('n', 'neutral', 'n')}${symTex('R', 'neutral', 'R')}${symTex('T', 'energy', 'T')}_0}{${symTex('p', 'force', 'p')}_0}\\\\[3pt]`,
        `${symTex('proc', 'neutral', '\\mathrm{proc}')}=0:\\quad ${symTex('W', 'energy', 'W')} &= ${symTex('n', 'neutral', 'n')}${symTex('R', 'neutral', 'R')}${symTex('T', 'energy', 'T')}\\ln\\frac{${symTex('V', 'neutral', 'V')}}{${symTex('V0', 'neutral', 'V_0')}},\\qquad \\Delta U = 0\\\\[3pt]`,
        `${symTex('proc', 'neutral', '\\mathrm{proc}')}=1:\\quad ${symTex('W', 'energy', 'W')} &= ${symTex('p', 'force', 'p')}(${symTex('V', 'neutral', 'V')} - ${symTex('V0', 'neutral', 'V_0')}) = ${symTex('n', 'neutral', 'n')}${symTex('R', 'neutral', 'R')}\\Delta ${symTex('T', 'energy', 'T')}\\\\[3pt]`,
        `${symTex('proc', 'neutral', '\\mathrm{proc}')}=2:\\quad ${symTex('W', 'energy', 'W')} &= 0,\\qquad \\frac{${symTex('p', 'force', 'p')}}{${symTex('T', 'energy', 'T')}} = \\text{const},\\qquad Q = \\Delta U\\quad(\\Delta U = Q + ${symTex('W', 'energy', 'W')})`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '一定质量理想气体 n=1 mol（画布固定）· R=8.314 J·mol⁻¹·K⁻¹ · 准静态过程 · 温度用热力学温度 K',
      symbols: [
        {
          key: 'p',
          latex: 'p',
          name: '气体压强',
          unit: 'kPa',
          vectorType: 'scalar',
          role: 'force',
          signConvention: '画布以初态压强 p₀ 为参数起点，过程沿 p-V 曲线变化；压强恒正',
          examPitfall: 'p-V 图中等压过程是水平线、等温过程是双曲线；计算时压强用 Pa 或 kPa 要与体积单位匹配（1 kPa·L = 1 J）。',
          canvasTargetHint: '顶部 p 读数、p-V 图纵轴与气缸上方 p 标签'
        },
        {
          key: 'V',
          latex: 'V',
          name: '气体体积',
          unit: 'L',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'V₀=nRT₀/p₀ 为初态体积，V 为拖动活塞后的体积；压缩 V<V₀、膨胀 V>V₀',
          examPitfall: 'V 与 V₀ 都用同一单位约掉比值；等温做功公式中的体积比 V/V₀ 必须与状态方程初态 V₀ 一致。',
          canvasTargetHint: '气缸下方 V 尺寸标注、V₀ 读数与可拖动活塞'
        },
        {
          key: 'V0',
          latex: 'V_0',
          name: '初态体积',
          unit: 'L',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'V₀=nRT₀/p₀，由初态温度 T₀ 与压强 p₀ 决定',
          examPitfall: 'V₀ 不是常数，它随初态 T₀、p₀ 改变；等温功 W=nRT ln(V/V₀) 与等压功 W=p(V−V₀) 都要以 V₀ 为参考。',
          canvasTargetHint: '气缸下方 V₀ 参考读数与 p-V 图状态 0'
        },
        {
          key: 'T',
          latex: 'T',
          name: '热力学温度',
          unit: 'K',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'T>0，初态温度 T₀ 以 K 计；等压时 T=T₀(V/V₀)，等容时 p/T 恒定',
          examPitfall: '热学方程必须用开尔文温度 K；摄氏度需加 273.15（或按题 273）。等压过程升温才膨胀，等容过程体积不变但 T 随 p 变化。',
          canvasTargetHint: '顶部 T 读数、气缸上方 T 读数与等容调温手柄'
        },
        {
          key: 'W',
          latex: 'W',
          name: '气体对外做功',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '气体膨胀对外做正功 W>0，压缩时 W<0；p-V 曲线上等于曲线下面积',
          examPitfall: '等温 W=nRT ln(V/V₀)、等压 W=pΔV、等容 W=0；热力学第一定律写 ΔU=Q+W 时 W 是外界对气体做功（与气体对外做功差符号），读题先看约定。',
          canvasTargetHint: '顶部 W 读数、p-V 图阴影面积与 W 标注'
        },
        {
          key: 'proc',
          latex: '\\mathrm{proc}',
          name: '过程类型',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=等温；1=等压；2=等容',
          examPitfall: '先判过程再选公式：等温 pV=const、等压 V/T=const、等容 p/T=const；等容过程 W=0，不能用等温或等压做功公式。',
          canvasTargetHint: '顶部过程徽标与 p-V 图虚线路径'
        },
        {
          key: 'n',
          latex: 'n',
          name: '气体物质的量',
          unit: 'mol',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '画布固定 n=1 mol 理想气体',
          examPitfall: '一定质量气体状态方程中 n 不变；打开阀门充气或漏气时 n 改变，不能只用一条 pV/T=const。',
          canvasTargetHint: '顶部标题 n=1 mol 与底部状态参数'
        },
        {
          key: 'R',
          latex: 'R',
          name: '摩尔气体常量',
          unit: 'J·mol⁻¹·K⁻¹',
          vectorType: 'constant',
          role: 'neutral',
          signConvention: 'R=8.314 J·mol⁻¹·K⁻¹',
          examPitfall: '画布取 R=8.314；若题目给 R=8.3 或 8.31 要按题计算，别混用。',
          canvasTargetHint: '左下 V₀ 公式旁的状态参量提示'
        }
      ],
      derivationChain: [
        {
          id: 'gas-step-1',
          title: '写理想气体状态方程与初态体积',
          latex: `${symTex('p', 'force', 'p')}${symTex('V', 'neutral', 'V')} = ${symTex('n', 'neutral', 'n')}${symTex('R', 'neutral', 'R')}${symTex('T', 'energy', 'T')},\\qquad ${symTex('V0', 'neutral', 'V_0')} = \\frac{${symTex('n', 'neutral', 'n')}${symTex('R', 'neutral', 'R')}${symTex('T', 'energy', 'T')}_0}{${symTex('p', 'force', 'p')}_0}`,
          condition: '一定质量理想气体，n 恒定，温度采用热力学温度 K',
          cueWords: ['状态方程', '初态体积', 'pV=nRT'],
          explanation: '由初态温度 T₀ 与压强 p₀ 决定 V₀；之后所有过程都以初态 (p₀,V₀,T₀) 为参考点。'
        },
        {
          id: 'gas-step-2',
          parentId: 'gas-step-1',
          title: '等温过程：pV=const，W=nRT ln(V/V₀)',
          latex: `${symTex('proc', 'neutral', '\\mathrm{proc}')}=0:\\quad ${symTex('p', 'force', 'p')}${symTex('V', 'neutral', 'V')} = ${symTex('p', 'force', 'p')}_0${symTex('V0', 'neutral', 'V_0')},\\qquad ${symTex('W', 'energy', 'W')} = \\int_{${symTex('V0', 'neutral', 'V_0')}}^{${symTex('V', 'neutral', 'V')}}${symTex('p', 'force', 'p')}\\,dV = ${symTex('n', 'neutral', 'n')}${symTex('R', 'neutral', 'R')}${symTex('T', 'energy', 'T')}\\ln\\frac{${symTex('V', 'neutral', 'V')}}{${symTex('V0', 'neutral', 'V_0')}}`,
          condition: '温度保持不变，过程可逆准静态，理想气体内能不变 ΔU=0',
          cueWords: ['等温', '双曲线', 'ln(V/V₀)'],
          explanation: '把 p=nRT/V 代入 W=∫p dV 积分即得对数形式；膨胀时 ln(V/V₀)>0 对外做正功并吸热。'
        },
        {
          id: 'gas-step-3',
          parentId: 'gas-step-1',
          title: '等压过程：V/T=const，W=pΔV',
          latex: `${symTex('proc', 'neutral', '\\mathrm{proc}')}=1:\\quad \\frac{${symTex('V', 'neutral', 'V')}}{${symTex('T', 'energy', 'T')}} = \\frac{${symTex('V0', 'neutral', 'V_0')}}{${symTex('T', 'energy', 'T')}_0},\\qquad ${symTex('W', 'energy', 'W')} = ${symTex('p', 'force', 'p')}(${symTex('V', 'neutral', 'V')} - ${symTex('V0', 'neutral', 'V_0')})`,
          condition: '压强保持不变，p-V 图上为水平线，曲线下面积是矩形',
          cueWords: ['等压', '矩形面积', 'V/T'],
          explanation: '等压时压强可从积分号提出，W=p(V−V₀)；体积增大则 T 按比例升高并对外做正功。'
        },
        {
          id: 'gas-step-4',
          parentId: 'gas-step-1',
          title: '等容过程：p/T=const，W=0',
          latex: `${symTex('proc', 'neutral', '\\mathrm{proc}')}=2:\\quad \\frac{${symTex('p', 'force', 'p')}}{${symTex('T', 'energy', 'T')}} = \\text{const},\\qquad ${symTex('W', 'energy', 'W')} = 0,\\qquad Q = \\Delta U`,
          condition: '体积保持不变（活塞锁死），p-V 图上为竖直线',
          cueWords: ['等容', '竖直', 'W=0'],
          explanation: '体积不变则 dV=0，气体不做体积功；热力学第一定律给出 Q=ΔU，吸热全部转化为内能。'
        },
        {
          id: 'gas-step-5',
          parentId: 'gas-step-2',
          title: '用 ΔU=Q+W 统一记账',
          latex: `\\Delta U = Q + ${symTex('W', 'energy', 'W')},\\qquad ${symTex('W', 'energy', 'W')} = \\int ${symTex('p', 'force', 'p')}\\,d${symTex('V', 'neutral', 'V')}`,
          condition: '准静态过程，W 取外界对气体做功为正的约定时需与气体对外做功加负号',
          cueWords: ['热力学第一定律', '内能', '吸放热'],
          explanation: '理想气体内能只由温度决定；先由 ΔT 判 ΔU 正负，再由过程曲线求对外做功，即可反推吸热或放热。'
        }
      ],
      causalRules: [
        {
          paramKey: 'T',
          effects: {
            T: 'up',
            V: 'up',
            V0: 'up',
            W: 'up',
            p: 'invariant',
            n: 'invariant',
            R: 'invariant',
            proc: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '初态温度 T₀ 增大：由 V₀=nRT₀/p₀ 知初态体积增大，等温与等压过程达到同一体积比时 W 按 T 线性增大（等容过程仍有 W=0）；等温过程温度保持不变、内能不变。'
              : '初态温度 T₀ 减小：初态体积 V₀ 减小，等温/等压做功 W 随 T 减小（等容 W 仍为 0）。'
        },
        {
          paramKey: 'P',
          effects: {
            p: 'up',
            V: 'down',
            V0: 'down',
            W: 'invariant',
            T: 'invariant',
            n: 'invariant',
            R: 'invariant',
            proc: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '初态压强 p₀ 增大：初态体积 V₀=nRT₀/p₀ 减小、p-V 图整体上移变窄；但等温 W=nRT ln(V/V₀) 与等压 W=p(V−V₀)=nRT(λ−1) 在相同体积比下与 p₀ 无关（等容 W=0），故 W 不变。'
              : '初态压强 p₀ 减小：V₀ 增大、p-V 曲线下移变宽，相同体积比下的做功 W 保持不变。'
        },
        {
          paramKey: 'proc',
          effects: {
            proc: 'up',
            W: 'invariant',
            p: 'invariant',
            V: 'invariant',
            T: 'invariant',
            V0: 'invariant',
            n: 'invariant',
            R: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '过程类型由 0→1→2 切换（等温→等压→等容）：p-V 路径分别变为双曲线、水平线、竖直线，做功公式依次为 nRT ln(V/V₀)、pΔV、0；等容过程做功面积严格为零。'
              : '过程类型由 2→1→0 切换（等容→等压→等温）：从竖直零功路径切换为矩形或双曲线路径，同一体积比下等压矩形面积通常大于等温双曲线下面积（膨胀时）。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先定初态与过程类型',
        detail: '由 pV=nRT 求初态 V₀=nRT₀/p₀；读题抓关键词或 p-V 图形状：双曲线=等温、水平线=等压、竖直线=等容。画布中 proc=0/1/2 对应三种路径。'
      },
      {
        step: '02',
        title: '沿 p-V 曲线求做功 W=∫p dV',
        detail: '等温用 W=nRT ln(V/V₀)=p₀V₀ ln(V/V₀)，等压用 W=p(V−V₀)=nRΔT，等容 W=0。p-V 图上曲线下方面积就是气体对外做功，膨胀为正、压缩为负。'
      },
      {
        step: '03',
        title: '用 ΔU=Q+W 与温度变化收尾',
        detail: '理想气体内能只与 T 有关：等温 ΔU=0（Q 与对外做功等值）；等容 W=0 则 Q=ΔU；等压或一般过程先由状态方程求 ΔT 判 ΔU 正负，再列热力学第一定律求吸放热。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-gas-1',
        symbolKey: 'T',
        title: '把摄氏温度直接代入 pV=nRT',
        detail: '状态方程与热力学第一定律中的 T 必须是热力学温度 K（T=t+273.15 或按题 273）；代入摄氏度是热学计算最常见失分点。'
      },
      {
        id: 'pf-gas-2',
        symbolKey: 'W',
        title: '等容过程仍套用等温或等压做功公式',
        detail: '等容过程 V 不变，d V=0，体积功严格为 W=0，吸热全部用于增加内能；不能用 nRT ln(V/V₀) 或 pΔV 计算（此时 ΔV=0 才对）。'
      },
      {
        id: 'pf-gas-3',
        symbolKey: 'V',
        title: '把 V₀ 当作固定值或忽略 V₀=nRT₀/p₀',
        detail: 'V₀ 由初态 T₀、p₀ 决定，改变 T₀ 或 p₀ 时 V₀ 也变；等温做功公式中 V/V₀ 是体积比，W=nRT ln(V/V₀) 只与 T 和体积比有关，与 p₀ 无关。'
      },
      {
        id: 'pf-gas-4',
        symbolKey: 'p',
        title: '热力学第一定律做功符号约定混乱',
        detail: 'ΔU=Q+W 若规定 W 为外界对气体做功，则气体膨胀时 W<0、气体对外做功为正时要写 ΔU=Q−W_out；列式前必须统一符号约定并写清正负。'
      }
    ],
    variants: [
      {
        id: 'var-gas-isothermal',
        title: '变式 1：等温膨胀的做功与内能',
        sourceTag: '热力学定律高频基础',
        prompt:
          '1 mol 理想气体初态温度 T₀=320 K、压强 p₀=100 kPa，经历等温过程膨胀到体积 V=1.5V₀。取 R=8.314 J·mol⁻¹·K⁻¹，求初态体积 V₀、气体对外做的功 W 以及内能变化 ΔU。',
        options: [
          'V₀≈26.6 L，W≈1.08×10³ J，ΔU=0',
          'V₀≈26.6 L，W≈0.66×10³ J，ΔU=0',
          'V₀≈24.9 L，W≈1.08×10³ J，ΔU>0',
          'V₀≈26.6 L，W≈1.08×10³ J，ΔU≈1.08×10³ J'
        ],
        correctIndex: 0,
        solution:
          'V₀=nRT₀/p₀=1×8.314×320/(100×10³) m³≈0.0266 m³=26.6 L。等温过程 W=nRT ln(V/V₀)=8.314×320×ln1.5≈1079 J≈1.08×10³ J；理想气体内能只与温度有关，温度不变故 ΔU=0，由 ΔU=W_out−Q 的反向记账知气体吸热 Q=W≈1.08×10³ J。',
        canvasPreset: { T: 320, P: 100, proc: 0 },
        presetLabel: 'T=320 K, p₀=100 kPa, proc=0 等温膨胀至 1.5V₀'
      },
      {
        id: 'var-gas-isobaric',
        title: '变式 2：等压膨胀的矩形功与末温',
        sourceTag: '等压过程压轴变式',
        prompt:
          '1 mol 理想气体初态 T₀=300 K、压强 p₀=120 kPa，保持压强不变膨胀到体积 V=1.25V₀。取 R=8.314 J·mol⁻¹·K⁻¹，求初态体积 V₀、气体对外做的功 W 与末态温度 T₂。',
        options: [
          'V₀≈20.8 L，W≈624 J，T₂=375 K',
          'V₀≈20.8 L，W≈499 J，T₂=375 K',
          'V₀≈24.9 L，W≈624 J，T₂=300 K',
          'V₀≈20.8 L，W≈624 J，T₂≈240 K'
        ],
        correctIndex: 0,
        solution:
          'V₀=nRT₀/p₀=8.314×300/(120×10³) m³≈0.0208 m³=20.8 L。等压过程 W=p(V−V₀)=p×0.25V₀=120×10³×0.25×0.020785≈623.6 J≈624 J。由 V/T=V₀/T₀ 得 T₂=T₀(V/V₀)=300×1.25=375 K（也可由 nRΔT 验证：W=nR(T₂−T₀)=8.314×75≈623.6 J）。',
        canvasPreset: { T: 300, P: 120, proc: 1 },
        presetLabel: 'T=300 K, p₀=120 kPa, proc=1 等压膨胀至 1.25V₀'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第三册 第二章 气体、固体和液体、第三章 热力学定律',
        requirement: 'core',
        note: '人教版先讲气体实验定律与理想气体状态方程，再在热力学定律章用 p-V 图与 ΔU=Q+W 处理等温、等压、等容过程。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第三册 第2章 气体、液体和固体、第3章 热力学定律',
        requirement: 'core',
        note: '鲁科版强调用分子动理论解释压强与温度，再以 p-V 图面积法计算气体做功，等容与等压对比是高频考点。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第三册 第2章 气体、固体和液体、第3章 热力学定律',
        requirement: 'core',
        note: '粤教版在气体实验定律章用状态方程统一三定律，热力学章结合 p-V 图像与第一定律做综合压轴。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第三册 第2章 气体、固体和液体、第3章 热力学定律',
        requirement: 'core',
        note: '沪科版以「状态参量—过程—能量」为主线，p-V 图做功面积与等温/等压/等容过程常作探究压轴。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第三册 第2章 气体、固体和液体、第3章 热力学定律',
        requirement: 'core',
        note: '教科版通过实验探究气体定律并引入理想气体模型，p-V 图像与热力学第一定律综合应用是压轴常客。'
      }
    },
    defaultBookSummary:
      '高中人教版选择性必修第三册第二、三章；五套高中教材均在气体实验定律与热力学定律部分覆盖理想气体状态方程、p-V 图像与气体做功'
  }
};

/* ================================================================== *
 * 原子 4：全反射与三棱镜色散
 * Canvas 参数：angleI / n / mode（符号键：i / n / mode）
 * onHoverSymbol：i | C | n
 * ================================================================== */

const TOTAL_REFLECTION_PRISM_ATOM: KnowledgeAtom = {
  id: 'total-reflection-prism',
  code: 'LAG-SR-20',
  title: '全反射与三棱镜色散',
  enTitle: 'Total Internal Reflection & Prism Dispersion',
  era: 'scientific-rev',
  domain: 'field-em-optics',
  year: 1666,
  yearLabel: '1666',
  figureIds: ['newton', 'huygens', 'maxwell'],
  labId: 'total-reflection-prism',
  labKind: '2d',
  params: [
    {
      key: 'angleI',
      label: '入射角 i',
      symbolKey: 'i',
      role: 'neutral',
      min: 5,
      max: 85,
      step: 1,
      defaultValue: 48,
      unit: '°',
      digits: 0
    },
    {
      key: 'n',
      label: '介质折射率 n',
      symbolKey: 'n',
      role: 'neutral',
      min: 1.1,
      max: 2.2,
      step: 0.01,
      defaultValue: 1.5,
      unit: '无量纲',
      digits: 2
    },
    {
      key: 'mode',
      label: '模式 mode（0 全反射 / 1 三棱镜色散）',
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
  prerequisites: ['plane-mirror-refraction', 'convex-lens', 'em-wave-3d'],
  leadsTo: ['photoelectric-bohr', 'double-slit-quantum', 'velocity-selector-cyclotron'],
  planetA: {
    l0WonderCaption:
      '光从水里斜射向空气：角度小时还能钻进空气里，角度一超过某个「临界角」，折射光突然消失，整束光被水面原样弹回水里——这就是全反射。再把一束白光送进三棱镜，它会像被拆开的彩虹一样，按红橙黄绿蓝靛紫排着队拐向不同方向。',
    l0PlayPrompt:
      '在全反射模式拖动入射光源改变角度 i，盯着临界角虚线看折射光消失的一瞬间；切到三棱镜模式再拖白光手柄，看出射七色如何随 n 与 i 变化。',
    l1StoryTitle: '牛顿的三棱镜与「临界角」的突变',
    l1Narrative:
      '1666 年，年仅 23 岁的牛顿把太阳光引入暗室，让一束白光穿过三棱镜，在墙上得到一条彩色光带；他据此提出白光由不同颜色组成，且不同颜色折射程度不同——紫光偏折最大、红光最小。同一时期斯涅尔与笛卡尔确立了折射定律，惠更斯用光波 фронт 理论解释折射与反射。十九世纪麦克斯韦进一步指出光就是电磁波，介质折射率 n=√(ε_r μ_r) 随频率变化，因此棱镜对不同颜色呈现不同的 n(λ)，这就是色散。而全反射则发生在光从光密介质射向光疏介质时：当入射角增大到临界角 C，折射角达到 90°，再大一点折射光就完全消失，入射光全部被反射回光密介质。光导纤维、内窥镜、全反射棱镜、钻石的璀璨火彩、海市蜃楼，都源于同一条件。',
    l2University:
      '几何光学的基本定律是折射定律：n₁ sin θ₁ = n₂ sin θ₂（θ₁、θ₂ 均为光线与法线的夹角）。当光从光密介质（折射率 n₁=n）射向光疏介质（n₂≈1 的空气）时，入射角 i 增大则折射角 r 增大；令 r=90° 得临界角 C：sin C = n₂/n₁ = 1/n。因此 C=arcsin(1/n)，n 越大 C 越小（例如 n=1.5 时 C≈41.8°；n=2.0 时 C=30°）。全反射发生的两个必要条件：①光从光密介质射向光疏介质；②入射角 i≥C。当 i=C 时折射光沿界面掠射（r=90°）；当 i>C 时光能全部反射回原介质，折射光消失。从电磁波角度（菲涅尔公式）看，折射光强随 i 接近 C 连续减弱、反射光强连续增强，到达 C 时反射率变为 1，因此「突变」是能量分配连续演化在几何光学近似下的表象。\n三棱镜色散：白光由空气以入射角 i 射入三棱镜（玻璃折射率 n(λ)），在第一个界面上 sin i = n(λ) sin r₁；光在棱镜内射向另一侧界面，再次折射回空气，n(λ) sin i₂ = sin r₂。由于正常色散介质 n(λ) 随波长 λ 增大而减小（紫光波长短、n 大，红光波长长、n 小），紫光每次折射偏折都更大，最终出射时按红→紫展开成连续光谱。三棱镜偏向角 δ=i+r₂−A（A 为顶角），当光路对称（i=i₂）时偏向角最小，称为最小偏向角 δ_min，此时 n=sin((A+δ_min)/2)/sin(A/2)，是分光计测量折射率的标准公式。注意色散不是因为光在玻璃中「跑得快慢不同」导致颜色变化，而是不同频率光在介质中相速度不同、折射率不同。',
    l2Equations: [
      {
        label: '折射定律与临界角',
        latex: 'n_1\\sin\\theta_1 = n_2\\sin\\theta_2,\\qquad \\sin C = \\frac{n_2}{n_1} = \\frac{1}{n}\\quad(n_2\\approx 1)',
        note: '只在光从光密介质射向光疏介质时才有临界角；光从空气射入玻璃时不存在全反射。'
      },
      {
        label: '全反射条件',
        latex: 'n_1>n_2:\\quad i\\ge C=\\arcsin\\frac{1}{n}\\ \\Rightarrow\\ \\text{折射光消失，全部反射}',
        note: 'i=C 时折射光沿界面掠射（r=90°）；i<C 时折射光与部分反射光同时存在。'
      },
      {
        label: '三棱镜两次折射',
        latex: '\\sin i = n(\\lambda)\\sin r_1,\\qquad n(\\lambda)\\sin i_2 = \\sin r_2',
        note: '入、出两个界面分别应用折射定律；光在棱镜内沿直线传播，顶角 A 满足 r₁+i₂=A（经典三棱镜）。'
      },
      {
        label: '色散与最小偏向角',
        latex: 'n_{\\text{紫}}>n_{\\text{红}}\\ \\Rightarrow\\ \\delta_{\\text{紫}}>\\delta_{\\text{红}},\\qquad \\delta_{\\min}:\\ n=\\frac{\\sin\\frac{A+\\delta_{\\min}}{2}}{\\sin\\frac{A}{2}}',
        note: '正常色散介质中紫光折射率最大、偏折最明显；分光计利用最小偏向角测棱镜折射率。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-tr-newton',
        title: '牛顿的判决性实验：白光由七色组成',
        body: '牛顿让色散后的光再经过一个倒置棱镜重新合成白光，证明颜色不是棱镜「染」上去的，而是白光本身包含不同折射能力的成分；这一实验奠定了光的色散研究。',
        figureId: 'newton'
      },
      {
        id: 'sn-tr-huygens',
        title: '惠更斯原理与折射的波前解释',
        body: '惠更斯认为光波波前上的每一点都是次波源，波前在介质中速度不同导致传播方向改变，从而推出折射定律与全反射临界角；这与后来麦克斯韦电磁波理论完全一致。',
        figureId: 'huygens'
      },
      {
        id: 'sn-tr-maxwell',
        title: '光即电磁波：折射率的频率依赖',
        body: '麦克斯韦方程组预言光是一种电磁波，介质折射率由介电常数与磁导率决定。由于介质极化响应随频率变化，不同颜色光对应不同 n，从而产生色散；光导纤维中的全反射也由此获得严格的电磁场描述。',
        figureId: 'maxwell'
      }
    ],
    limitingCase: {
      title: '折射率趋近 1 极限：n→1⁺，临界角 C→90°，全反射条件趋于消失',
      parameterLabel: '介质折射率 n → 1⁺',
      fromEquation: '\\sin C = \\frac{1}{n},\\qquad i\\ge C=\\arcsin\\frac{1}{n}',
      toEquation: 'n\\to 1^+:\\quad \\sin C\\to 1,\\quad C\\to 90^\\circ,\\quad \\text{任意有限入射角均不满足全反射}',
      explanation:
        '当介质折射率趋于 1（与空气/真空几乎无差别）时，1/n→1，临界角 C→90°，而入射角最大只能趋近 90°，因此全反射条件 i≥C 在有限角度内无法满足，介质不再对光形成束缚；反之 n→∞ 时 sinC→0、C→0°，几乎所有斜射光都发生全反射。这也解释了为何光导纤维要用高折射率纤芯（如 n≈1.48）配低折射率包层（如 n≈1.46）来保证大角度范围内全反射。'
    },
    l3Frontier:
      '全反射与色散在当代光子学中仍是核心工具：光纤通信利用纤芯—包层界面的全反射把光约束在微米级波导中传输，2024—2026 年空芯反谐振光纤与超低损耗光子芯片利用反射带隙与超表面实现更低延迟与更低非线性；全反射棱镜与超临界角显微镜用于生物成像；表面等离子体共振（SPR）与衰减全反射（ATR）光谱利用界面倏逝波检测分子结合；超构透镜与色散工程（dispersion engineering）则反过来把「色散」当作设计资源，实现消色差透镜、超连续谱展宽与片上光谱仪。量子光学层面，棱镜与光栅分光仍是冷原子、单光子源与量子通信波分复用系统的基本元件。理解 sinC=1/n、n(λ) 以及两次折射的几何关系，是读懂光纤、棱镜分光计与超表面光学的起点。',
    l3References: [
      {
        citation: 'Willebrord Snellius, Snell\'s Law of Refraction (manuscript)',
        year: '1621',
        insight: '给出折射角与入射角正弦成正比的折射定律，成为全反射临界条件与棱镜追迹的基础。'
      },
      {
        citation: 'Isaac Newton, Opticks',
        year: '1704',
        insight: '系统记录三棱镜色散与白光复合实验，提出不同颜色具有不同折射程度。'
      },
      {
        citation: 'Christiaan Huygens, Traité de la lumière',
        year: '1690',
        insight: '用波前次波原理解释折射与全反射，为波动光学与后续电磁理论奠定基础。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第一册 · 光（全反射与色散）',
    modelTypeTag: '几何光学 · 全反射临界与棱镜色散压轴',
    plainSummary:
      '光从光密介质 n 射向空气：折射定律 n sin i = sin r，令 r=90° 得临界角 sinC=1/n；当 i≥C 时折射光消失发生全反射。三棱镜色散中紫光 n 最大、偏折最大；两次折射分别满足 sin i = n sin r₁ 与 n sin i₂ = sin r₂。',
    livingFormula: {
      id: 'lf-total-reflection-prism',
      name: '全反射与三棱镜色散活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('mode', 'neutral', '\\mathrm{mode}')}=0:\\quad \\sin${symTex('C', 'neutral', 'C')} &= \\frac{1}{${symTex('n', 'neutral', 'n')}},\\qquad ${symTex('n', 'neutral', 'n')}\\sin${symTex('i', 'neutral', 'i')} = \\sin${symTex('r', 'neutral', 'r')}\\\\[3pt]`,
        `${symTex('i', 'neutral', 'i')} &\\ge ${symTex('C', 'neutral', 'C')}\\ \\Rightarrow\\ \\text{折射光消失，全反射；}\\quad ${symTex('i', 'neutral', 'i')} < ${symTex('C', 'neutral', 'C')}\\ \\Rightarrow\\ \\text{折射与部分反射并存}\\\\[3pt]`,
        `${symTex('mode', 'neutral', '\\mathrm{mode}')}=1:\\quad \\sin${symTex('i', 'neutral', 'i')} &= ${symTex('n', 'neutral', 'n')}(\\lambda)\\sin r_1,\\qquad ${symTex('n', 'neutral', 'n')}(\\lambda)\\sin i_2 = \\sin r_2\\\\[3pt]`,
        `${symTex('n', 'neutral', 'n')}_{\\text{紫}} > ${symTex('n', 'neutral', 'n')}_{\\text{红}} &\\Rightarrow\\ \\delta_{\\text{紫}} > \\delta_{\\text{红}},\\qquad \\sin${symTex('C', 'neutral', 'C')} = \\frac{1}{${symTex('n', 'neutral', 'n')}}`
        + '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '几何光学 · 均匀各向同性介质 · 空气折射率取 1.00 · 全反射要求光从光密介质射向光疏介质',
      symbols: [
        {
          key: 'i',
          latex: 'i',
          name: '入射角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '入射光线与法线的夹角，画布范围 5°–85°',
          examPitfall: '入射角是与法线的夹角，不是与界面的夹角！判断全反射时必须比较 i 与临界角 C，且光从光密射向光疏。',
          canvasTargetHint: '入射光拖动手柄、i 角圆弧与顶部 i 读数'
        },
        {
          key: 'C',
          latex: 'C',
          name: '临界角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'sinC=1/n（玻璃→空气），i≥C 时发生全反射',
          examPitfall: '只有光密→光疏才有临界角；n 越大 C 越小，越容易全反射。i 略小于 C 时折射光并未消失，只是接近掠射。',
          canvasTargetHint: '全反射模式中的临界角虚线、C 圆弧与顶部 C 读数'
        },
        {
          key: 'n',
          latex: 'n',
          name: '介质折射率',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'n=c/v>1，画布范围 1.1–2.2；色散中 n 随波长变化',
          examPitfall: 'n 是相对真空（空气近似 1）的折射率；色散中紫光折射率最大、偏折最明显，红光最小。',
          canvasTargetHint: '玻璃/棱镜标签 n、顶部 n 读数与临界角关联'
        },
        {
          key: 'mode',
          latex: '\\mathrm{mode}',
          name: '模式',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=单界面全反射；1=三棱镜色散',
          examPitfall: '全反射模式研究单界面的临界突变；三棱镜模式研究两次折射与色散，二者的入射角定义都在各自界面法线处量取。',
          canvasTargetHint: '顶部模式徽标与场景切换'
        },
        {
          key: 'r',
          latex: 'r',
          name: '折射角',
          unit: '°',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '折射光线与法线的夹角；i→C 时 r→90°，i≥C 时折射光线不存在',
          examPitfall: '全反射时没有折射光，r 无意义，不能继续用 sin r= n sin i 计算（会得到 sin r>1）。',
          canvasTargetHint: '全反射模式中空气中的折射光线与 r 标注'
        }
      ],
      derivationChain: [
        {
          id: 'tr-step-1',
          title: '写出单界面折射定律',
          latex: `${symTex('n', 'neutral', 'n')}\\sin${symTex('i', 'neutral', 'i')} = 1\\cdot\\sin${symTex('r', 'neutral', 'r')}`,
          condition: '光从折射率为 n 的玻璃射向空气（n_air≈1），i、r 分别为入射角与折射角',
          cueWords: ['折射定律', '玻璃到空气', 'sin i'],
          explanation: '光密介质到光疏介质，折射角大于入射角；i 增大时 r 增大得更快。'
        },
        {
          id: 'tr-step-2',
          parentId: 'tr-step-1',
          title: '令折射角为 90° 求临界角',
          latex: `\\sin${symTex('C', 'neutral', 'C')} = \\frac{1}{${symTex('n', 'neutral', 'n')}},\\qquad ${symTex('C', 'neutral', 'C')} = \\arcsin\\frac{1}{${symTex('n', 'neutral', 'n')}}`,
          condition: '折射光恰好沿界面掠射，r=90°，此时入射角定义为临界角 C',
          cueWords: ['临界角', 'r=90°', 'sinC=1/n'],
          explanation: '代入 r=90° 得 n sinC=1，临界角只由介质折射率决定；n 越大临界角越小。'
        },
        {
          id: 'tr-step-3',
          parentId: 'tr-step-2',
          title: '判断全反射及其突变',
          latex: `${symTex('i', 'neutral', 'i')} \\ge ${symTex('C', 'neutral', 'C')}\\ \\Rightarrow\\ \\text{折射光消失，反射光增强};\\qquad ${symTex('i', 'neutral', 'i')} < ${symTex('C', 'neutral', 'C')}\\ \\Rightarrow\\ \\text{折射 + 部分反射}`,
          condition: '光必须从光密介质射向光疏介质；i=C 为临界状态',
          cueWords: ['全反射', '临界', '折射光消失'],
          explanation: '超过临界角后折射定律无实数解，光能全部返回光密介质；能量分配在 i→C 时反射率连续趋于 1。'
        },
        {
          id: 'tr-step-4',
          parentId: 'tr-step-1',
          title: '三棱镜第一次折射',
          latex: `\\sin${symTex('i', 'neutral', 'i')} = ${symTex('n', 'neutral', 'n')}(\\lambda)\\sin r_1`,
          condition: '白光由空气射入折射率为 n(λ) 的棱镜左侧界面',
          cueWords: ['三棱镜', '第一次折射', '白光'],
          explanation: '不同波长对应不同 n(λ)，因此同一入射角下 r₁ 不同：紫光 n 大、r₁ 小，偏折更明显。'
        },
        {
          id: 'tr-step-5',
          parentId: 'tr-step-4',
          title: '第二次折射与色散展开',
          latex: `${symTex('n', 'neutral', 'n')}(\\lambda)\\sin i_2 = \\sin r_2,\\qquad ${symTex('n', 'neutral', 'n')}_{\\text{紫}} > ${symTex('n', 'neutral', 'n')}_{\\text{红}}\\ \\Rightarrow\\ r_{2,\\text{紫}} > r_{2,\\text{红}}`,
          condition: '光从棱镜右侧界面射出（若入射角过大可能在右侧发生全反射，需满足出射条件）',
          cueWords: ['第二次折射', '色散', '紫光偏折最大'],
          explanation: '第二次折射继续放大不同颜色的角度差，出射光按红到紫展开成彩虹光谱；若右侧界面发生全反射则无出射色散。'
        }
      ],
      causalRules: [
        {
          paramKey: 'angleI',
          effects: {
            i: 'up',
            C: 'invariant',
            n: 'invariant',
            r: 'up',
            mode: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '入射角 i 增大：临界角 C 不变（只由 n 决定）；i<C 时折射角 r 随之增大并趋近 90°，折射光变弱、反射光变强；一旦 i≥C 折射光突然消失，发生全反射。三棱镜模式中出射偏折与色散也随之变化，过大时右界面可能全反射。'
              : '入射角 i 减小：折射角 r 减小，折射光增强、反射光减弱；全反射解除后折射光重新出现。'
        },
        {
          paramKey: 'n',
          effects: {
            n: 'up',
            C: 'down',
            r: 'up',
            i: 'invariant',
            mode: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '折射率 n 增大：sinC=1/n 减小，临界角 C 减小，更容易达到全反射；相同入射角下折射光偏折更大（r 增大）。棱镜模式中整体偏折与色散角度增大。'
              : '折射率 n 减小：临界角 C 增大，发生全反射所需的入射角更大；折射光偏折减弱（n→1 时全反射趋于消失）。'
        },
        {
          paramKey: 'mode',
          effects: {
            mode: 'up',
            i: 'invariant',
            C: 'invariant',
            n: 'invariant',
            r: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'mode 由 0 切到 1（全反射→三棱镜色散）：研究对象从单界面玻璃→空气的临界突变，变为白光在棱镜两个界面上的两次折射与按波长展开的彩虹色散；临界角仍由同一 n 决定，可作参考。'
              : 'mode 由 1 切到 0（三棱镜色散→全反射）：回到单界面临界角与 i 与 C 的比较，观察折射光消失的突变。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先判介质方向与界面法线',
        detail: '画图找入射点与法线（垂直于界面），标出 i（光线与法线夹角）。全反射题先确认光是否从光密介质射向光疏介质，若是再求临界角 sinC=n₂/n₁。'
      },
      {
        step: '02',
        title: '抓临界角与全反射突变',
        detail: '由 sinC=1/n（玻璃→空气）求 C；比较 i 与 C：i<C 时折射定律 n sin i = sin r 有解，i=C 时 r=90°，i>C 时折射光消失、全部反射。注意反射光路与入射光关于法线对称。'
      },
      {
        step: '03',
        title: '三棱镜分界面两次折射，色散看 n(λ)',
        detail: '在入射面写 sin i = n sin r₁，由几何关系求棱镜内入射角 i₂（常由顶角 A 得 r₁+i₂=A），再在出射面写 n sin i₂ = sin r₂；若右侧界面发生全反射则先判断出射条件。色散题抓住紫光 n 最大、偏折最大。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-tr-1',
        symbolKey: 'i',
        title: '把入射角画成光线与界面的夹角',
        detail: '折射定律与临界角中的 i 都是光线与法线的夹角；与界面夹角是它的余角，写成 sin 或 cos 时最容易翻车。'
      },
      {
        id: 'pf-tr-2',
        symbolKey: 'C',
        title: '忽略全反射的方向条件',
        detail: '光从空气射入玻璃（光疏→光密）时无论入射角多大都不会发生全反射；只有从光密射向光疏且 i≥C 才可能全反射。'
      },
      {
        id: 'pf-tr-3',
        symbolKey: 'r',
        title: '全反射后仍用折射定律算折射角',
        detail: 'i≥C 时 n sin i>1，折射定律无实数解，此时折射光不存在；应改用反射定律（反射角等于入射角）分析光路。'
      },
      {
        id: 'pf-tr-4',
        symbolKey: 'n',
        title: '色散方向记反或误以为红光偏折最大',
        detail: '正常色散介质中 n 随波长增大而减小：紫光波长短、n 大，每次折射偏折更大；红光 n 最小、偏折最小。棱镜光谱从偏折小到大的顺序是红橙黄绿蓝靛紫。'
      }
    ],
    variants: [
      {
        id: 'var-tr-critical',
        title: '变式 1：临界角与全反射判断',
        sourceTag: '全反射高频基础',
        prompt:
          '一束单色光从折射率 n=1.50 的玻璃射向空气，入射角 i=45°。已知空气折射率近似为 1.00，求临界角 C（保留一位小数），并判断此时是否发生全反射以及折射光的状态。',
        options: [
          'C≈41.8°，i=45°>C，发生全反射，折射光消失',
          'C≈41.8°，i=45°>C，折射光沿界面掠射',
          'C≈33.7°，i=45°>C，发生全反射且反射角小于 45°',
          'C≈48.6°，i=45°<C，不会发生全反射'
        ],
        correctIndex: 0,
        solution:
          '由 sinC=1/n=1/1.50≈0.667 得 C=arcsin(0.667)≈41.8°。入射角 i=45°>C，满足光密→光疏且 i≥C 两个条件，发生全反射：折射光完全消失，入射光能量全部返回玻璃，反射角等于入射角 45°。若 i 恰好等于 C，则折射光沿界面掠射（r=90°）；本题 i 严格大于 C。',
        canvasPreset: { angleI: 45, n: 1.5, mode: 0 },
        presetLabel: 'i=45°, n=1.50, mode=0 全反射'
      },
      {
        id: 'var-tr-prism',
        title: '变式 2：三棱镜色散与偏折顺序',
        sourceTag: '色散压轴变式',
        prompt:
          '一束白光以入射角 i=48° 射入折射率约为 n=1.50 的玻璃三棱镜，光从另一侧射出后形成彩色光带。下列说法正确的是（ ）',
        options: [
          '紫光在玻璃中的折射率最大，偏折最明显，出射后偏折角最大',
          '红光在玻璃中的折射率最大，所以红光偏折最明显',
          '所有色光在玻璃中折射率相同，色散是棱镜染色造成的',
          '紫光在玻璃中传播速度最大，因此偏折最小'
        ],
        correctIndex: 0,
        solution:
          '正常色散介质中，折射率 n(λ) 随波长增大而减小：紫光波长短、n 最大；红光波长长、n 最小。由折射定律 sin i=n sin r₁ 与 n sin i₂=sin r₂ 可知，n 越大每次折射偏折越明显，因此紫光出射偏折最大、红光最小；色散来自不同颜色光在介质中折射率不同（相速度不同），并非棱镜染色。在玻璃中紫光 n 大、速度 v=c/n 反而最小。',
        canvasPreset: { angleI: 48, n: 1.5, mode: 1 },
        presetLabel: 'i=48°, n=1.50, mode=1 三棱镜色散'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第一册 第四章 光（全反射与色散）',
        requirement: 'core',
        note: '人教版在光的折射与全反射一节给出临界角与光导纤维应用，棱镜色散作为光的色散现象与折射定律综合应用。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第一册 第4章 光的折射和全反射',
        requirement: 'core',
        note: '鲁科版以「折射定律—全反射—色散」顺序推进，强调临界角计算与光路作图规范。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第一册 第4章 光',
        requirement: 'core',
        note: '粤教版在光学章把全反射条件、棱镜与色散放在几何光学应用专题中，注重临界突变与光导纤维情境。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第一册 第4章 光',
        requirement: 'core',
        note: '沪科版以光路探究为主线，全反射与色散常与透镜成像、棱镜偏折综合考查。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第一册 第4章 光及其应用',
        requirement: 'core',
        note: '教科版通过棱镜与全反射棱镜情境引出临界角与色散，注重实验现象与折射定律的对应。'
      }
    },
    defaultBookSummary:
      '高中人教版选择性必修第一册第四章；五套高中教材均在几何光学部分覆盖折射定律、全反射临界角与棱镜色散'
  }
};

/* ================================================================== *
 * 原子 5：光电效应与玻尔能级
 * Canvas 参数：nu / W0 / nLevel（符号键：nu / W0 / nLevel）
 * onHoverSymbol：h | nu | W0 | Uc | E
 * ================================================================== */

const PHOTOELECTRIC_BOHR_ATOM: KnowledgeAtom = {
  id: 'photoelectric-bohr',
  code: 'LAG-SR-21',
  title: '光电效应与玻尔能级',
  enTitle: 'Photoelectric Effect & Bohr Energy Levels',
  era: 'relativity-quantum',
  domain: 'quantum-frontier',
  year: 1913,
  yearLabel: '1913',
  figureIds: ['einstein', 'planck', 'bohr'],
  labId: 'photoelectric-bohr',
  labKind: '2d',
  params: [
    {
      key: 'nu',
      label: '入射光频率 ν',
      symbolKey: 'nu',
      role: 'energy',
      min: 4,
      max: 20,
      step: 0.1,
      defaultValue: 7.5,
      unit: '×10¹⁴ Hz',
      digits: 1
    },
    {
      key: 'W0',
      label: '金属逸出功 W₀',
      symbolKey: 'W0',
      role: 'energy',
      min: 1.5,
      max: 5.5,
      step: 0.05,
      defaultValue: 2,
      unit: 'eV',
      digits: 2
    },
    {
      key: 'nLevel',
      label: '激发能级 n',
      symbolKey: 'nLevel',
      role: 'neutral',
      min: 2,
      max: 5,
      step: 1,
      defaultValue: 3,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['em-wave-3d', 'double-slit-quantum', 'hydrogen-orbital-3d'],
  leadsTo: ['hydrogen-orbital-3d', 'double-slit-quantum', 'total-reflection-prism'],
  planetA: {
    l0WonderCaption:
      '一束紫光打在金属板上，电子立刻被打出来；换更暗的同色光，只是打出的电子变少，并不会让电子「更快」。把电压反向拧到某个值，光电子刚好全被挡回——这就是遏止电压。另一边，氢原子里的电子只能待在一条条分立的能级上，往下跳一级就吐出一个特定颜色的光子。',
    l0PlayPrompt:
      '拖动频率 ν 与逸出功 W₀ 观察左侧 I-U 曲线与遏止电压 Uc 怎样移动；点击右侧任意能级，看电子跃迁发出对应波长的光子并在光谱色带上点亮一条谱线。',
    l1StoryTitle: '从赫兹的火花到玻尔的氢原子',
    l1Narrative:
      '1887 年赫兹在研究电磁波时偶然发现：紫外光照射金属电极更容易产生电火花，这就是光电效应的最早观察。实验却带来一个经典物理无法解释的怪现象：能否打出电子只取决于光的频率，与光强无关；而且电子逸出几乎是瞬时的。1905 年爱因斯坦借用普朗克 1900 年提出的能量量子假说：光由能量 hν 的光子组成，电子吸收一个光子，需先克服金属逸出功 W₀，剩余部分变为最大初动能 Ekmax=hν−W₀；当 hν<W₀ 时光强再大也没有光电子。1913 年玻尔把量子观念引入原子模型：氢原子电子只能在满足角动量量子化的分立圆轨道上运动，能级 E_n=−13.6/n² eV；电子从高能级跃迁到低能级时，发射的能量恰好为 ΔE=E_m−E_n 的光子。玻尔模型成功解释了氢原子光谱的巴耳末系（可见光区 656 nm、486 nm、434 nm 等）与里德伯公式，成为旧量子论走向现代量子力学的关键一步。',
    l2University:
      '光电效应：金属中电子吸收光子能量 hν，一部分用于克服金属表面逸出功 W₀（不同金属不同），其余变为光电子最大初动能 Ekmax；由动能定理，反向遏止电压 Uc 满足 eUc=Ekmax。于是爱因斯坦光电效应方程 hν=W₀+Ekmax=W₀+eUc，遏止电压 Uc=(hν−W₀)/e，与光强无关；临界（截止）频率 ν₀=W₀/h，对应最长波长 λ₀=hc/W₀。当 ν≤ν₀ 时无论光强多大都无光电子；当 ν>ν₀ 时，光强增大使单位时间逸出的光电子数（饱和光电流）增大，而遏止电压不变。I-U 曲线在 U=−Uc 处电流为零，随正向电压增大趋于饱和光电流；曲线形状反映光电子初动能分布，但截止点只由 Uc 决定。\n玻尔氢原子模型基于三个假设：①定态假设：电子只能在一系列分立的、不辐射电磁波的定态轨道上运动；②频率条件（跃迁假设）：电子从能量 E_n 的定态跃迁到 E_m 的定态时吸收或辐射光子，hν=|E_n−E_m|；③角动量量子化：L=nℏ。由库仑力提供向心力与量子化条件可推出轨道半径 r_n=n²a₀（a₀≈0.0529 nm）与能级 E_n=E₁/n²=−13.6 eV/n²（E₁=−13.6 eV 为基态）。电离能即把电子从基态移到无穷远所需能量 13.6 eV。向下跃迁到 n=2 的谱线系为巴耳末系：3→2 发射 ΔE=13.6(1/4−1/9)≈1.89 eV，λ=hc/ΔE≈656 nm（Hα 红）；4→2 约 2.55 eV、486 nm；5→2 约 2.86 eV、434 nm；6→2 约 3.02 eV、410 nm。2→1 发射 10.2 eV、122 nm，属紫外莱曼系。用里德伯公式 1/λ=R_H(1/m²−1/n²)（R_H≈1.097×10⁷ m⁻¹）可统一计算所有线系。需注意玻尔模型只适用于单电子体系（H、He⁺、Li²⁺），无法解释塞曼效应精细结构、多电子原子与化学键，这些要由量子力学波函数与薛定谔方程处理。',
    l2Equations: [
      {
        label: '爱因斯坦光电效应方程',
        latex: 'h\\nu = W_0 + E_{k\\max} = W_0 + eU_c',
        note: '一个电子吸收一个光子；能否发生光电效应取决于 hν 是否大于 W₀，与光强无关。'
      },
      {
        label: '临界频率与遏止电压',
        latex: '\\nu_0=\\frac{W_0}{h},\\qquad U_c=\\frac{h\\nu-W_0}{e},\\qquad E_{k\\max}=eU_c',
        note: 'ν≤ν₀ 时无光电子，Uc=0；ν>ν₀ 时 Uc 只与 ν 和 W₀ 有关，与光强无关。'
      },
      {
        label: '玻尔氢原子能级',
        latex: 'E_n=\\frac{E_1}{n^2}=-\\frac{13.6\\,\\mathrm{eV}}{n^2},\\qquad r_n=n^2a_0',
        note: 'n=1 为基态 E₁=−13.6 eV；n 越大能量越接近 0（负值绝对值越小），电离能为 13.6 eV。'
      },
      {
        label: '跃迁频率与波长',
        latex: 'h\\nu=E_m-E_n=13.6\\left(\\frac{1}{n^2}-\\frac{1}{m^2}\\right)\\mathrm{eV},\\qquad \\lambda=\\frac{hc}{\\Delta E}=\\frac{1240}{\\Delta E/\\mathrm{eV}}\\,\\mathrm{nm}',
        note: '向下跃迁辐射光子，向上跃迁吸收光子；3→2 约 1.89 eV、656 nm（巴耳末系可见红光）。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-pb-einstein',
        title: '光量子：爱因斯坦 1905 年的一步飞跃',
        body: '爱因斯坦提出光不仅在发射与吸收时量子化，在传播过程中也以光子形式存在，每个光子能量 hν。光电效应方程首次把光量子概念用于解释实验规律，爱因斯坦因此获得 1921 年诺贝尔物理学奖。',
        figureId: 'einstein'
      },
      {
        id: 'sn-pb-planck',
        title: '普朗克常量与能量子的诞生',
        body: '1900 年普朗克为解释黑体辐射提出能量子假设 E=hν，引入普朗克常量 h。虽然普朗克本人起初对量子的物理意义十分谨慎，但正是 h 连接了频率与能量，成为量子力学的基石常数。',
        figureId: 'planck'
      },
      {
        id: 'sn-pb-bohr',
        title: '玻尔模型与光谱的指纹',
        body: '玻尔把氢原子发光解释为能级间跃迁，成功预言巴耳末系的频率分布；每种原子都有独特的能级结构，因此发射光谱成为识别元素与天体成分的「指纹」。',
        figureId: 'bohr'
      }
    ],
    limitingCase: {
      title: '阈值极限：ν→ν₀⁺，Ekmax→0、Uc→0，光电效应处于临界开关',
      parameterLabel: '入射光频率 ν → ν₀ = W₀/h',
      fromEquation: 'h\\nu = W_0 + E_{k\\max},\\qquad U_c = \\frac{h\\nu - W_0}{e}',
      toEquation: '\\nu\\to\\nu_0^+:\\quad E_{k\\max}\\to 0,\\quad U_c\\to 0,\\quad I_{\\text{sat}}\\to 0\\ (\\nu\\le\\nu_0\\text{ 时无光电子})',
      explanation:
        '当入射光频率趋近截止频率 ν₀=W₀/h 时，光子能量恰好等于逸出功，逸出的光电子最大初动能趋于 0，遏止电压 Uc 也趋于 0；低于 ν₀ 时光强再大也只增加光子数，单个光子能量不足以克服逸出功，因此完全没有光电流。反之 ν 很大时 Ekmax≈hν 几乎全部转化为电子动能，W₀ 相对可忽略。'
    },
    l3Frontier:
      '光电效应与能级跃迁在当代量子科技中处处可见：光电倍增管、光电二极管与 CMOS 图像传感器利用内/外光电效应把光信号转为电信号，是粒子物理探测、天文观测与手机摄影的核心；同步辐射与自由电子激光中的光电子能谱（UPS/XPS/ARPES）直接测量材料能带与电子关联；2022 年诺贝尔物理学奖授予阿秒光脉冲实验，2023 年获奖者进一步把阿秒计量用于追踪光电离过程中电子逸出的时间延迟，让「光电效应发生得多快」成为可测量课题。玻尔能级思想则发展为原子钟、里德伯原子量子模拟与精密氢光谱（质子半径之谜），2024—2026 年光晶格钟、量子计算离子阱与量子精密测量都依赖对分立能级与跃迁频率的精确操控。理解 hν=W₀+Ekmax、Uc=(hν−W₀)/e 与 E_n=−13.6/n² eV，是迈入量子物理与光电子技术的第一道门槛。',
    l3References: [
      {
        citation: 'Max Planck, Über das Gesetz der Energieverteilung im Normalspectrum',
        year: '1900',
        insight: '提出能量子假说与普朗克常量 h，为光电效应方程与玻尔能级量子化提供基础常数。'
      },
      {
        citation: 'Albert Einstein, Über einen die Erzeugung und Verwandlung des Lichtes betreffenden heuristischen Gesichtspunkt',
        year: '1905',
        insight: '提出光量子概念并创立光电效应方程 hν=W₀+Ekmax，成功解释频率阈值与遏止电压。'
      },
      {
        citation: 'Niels Bohr, On the Constitution of Atoms and Molecules',
        year: '1913',
        insight: '提出氢原子定态与跃迁假设，用 E_n=−13.6/n² eV 解释氢原子光谱线系。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第三册 · 原子结构与波粒二象性',
    modelTypeTag: '光电效应方程 · 玻尔能级跃迁压轴',
    plainSummary:
      '光电效应：一个电子吸收一个光子 hν，克服逸出功 W₀ 后最大初动能 Ekmax=hν−W₀=eUc；ν≤W₀/h 无光电子，Uc 与光强无关。玻尔氢原子：E_n=−13.6/n² eV，跃迁满足 hν=E_m−E_n，巴耳末系（3→2 等）落在可见光区。',
    livingFormula: {
      id: 'lf-photoelectric-bohr',
      name: '光电效应与玻尔能级活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('E', 'energy', 'E')} = ${symTex('h', 'neutral', 'h')}${symTex('nu', 'energy', '\\nu')} &= ${symTex('W0', 'energy', 'W_0')} + ${symTex('Ek', 'energy', 'E_{k\\max}')},\\qquad ${symTex('Ek', 'energy', 'E_{k\\max}')} = ${symTex('e', 'neutral', 'e')}${symTex('Uc', 'energy', 'U_c')}\\\\[3pt]`,
        `${symTex('nu', 'energy', '\\nu')} &\\le \\frac{${symTex('W0', 'energy', 'W_0')}}{${symTex('h', 'neutral', 'h')}}\\ \\text{无光电子},\\qquad ${symTex('Uc', 'energy', 'U_c')} = \\frac{${symTex('h', 'neutral', 'h')}${symTex('nu', 'energy', '\\nu')} - ${symTex('W0', 'energy', 'W_0')}}{${symTex('e', 'neutral', 'e')}}\\\\[3pt]`,
        `${symTex('En', 'energy', 'E_n')} = -\\frac{13.6\\,\\mathrm{eV}}{${symTex('nLevel', 'neutral', 'n')}^{2}} &,\\qquad ${symTex('dE', 'energy', '\\Delta E')} = ${symTex('En', 'energy', 'E_m')} - ${symTex('En', 'energy', 'E_n')} = ${symTex('h', 'neutral', 'h')}${symTex('nu', 'energy', '\\nu')}_{\\text{跃迁}}\\\\[3pt]`,
        `${symTex('lambda', 'energy', '\\lambda')} &= \\frac{hc}{${symTex('dE', 'energy', '\\Delta E')}} = \\frac{1240}{${symTex('dE', 'energy', '\\Delta E')}/\\mathrm{eV}}\\,\\mathrm{nm},\\qquad ${symTex('nLevel', 'neutral', 'n')}=2,3,4,5\\ (\\text{画布点击能级})`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '金属表面光电效应（一个电子吸收一个光子）· 氢原子单电子玻尔模型 Eₙ=−13.6/n² eV · 画布 h=4.136×10⁻¹⁵ eV·s',
      symbols: [
        {
          key: 'h',
          latex: 'h',
          name: '普朗克常量',
          unit: 'eV·s',
          vectorType: 'constant',
          role: 'neutral',
          signConvention: 'h=6.626×10⁻³⁴ J·s=4.136×10⁻¹⁵ eV·s',
          examPitfall: '用 eV 计算时取 h=4.136×10⁻¹⁵ eV·s 最方便：ν 以 10¹⁴ Hz 计时 hν≈0.4136ν eV；不要与 J·s 数值混代。',
          canvasTargetHint: '顶部 h 读数与左侧 E=hν 公式'
        },
        {
          key: 'nu',
          latex: '\\nu',
          name: '入射光频率',
          unit: '×10¹⁴ Hz',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '画布以 10¹⁴ Hz 为单位；ν 越大单个光子能量越高',
          examPitfall: '能否发生光电效应取决于频率 ν 是否超过截止频率 ν₀=W₀/h，与光强无关；光强只影响饱和光电流大小。',
          canvasTargetHint: '顶部 ν 读数、i-U 曲线上方光波与频率滑块'
        },
        {
          key: 'W0',
          latex: 'W_0',
          name: '金属逸出功',
          unit: 'eV',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '电子从金属表面逸出所需最小能量，W₀>0',
          examPitfall: 'W₀ 由金属材料决定，不是最大初动能；不同金属 W₀ 不同，同频率光照射不同金属 Ekmax 不同。',
          canvasTargetHint: '顶部 W₀ 读数与阈值提示'
        },
        {
          key: 'Uc',
          latex: 'U_c',
          name: '遏止电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '反向电压大小，eUc=Ekmax；ν≤ν₀ 时 Uc=0',
          examPitfall: 'Uc=(hν−W₀)/e 只由频率与逸出功决定，与光强无关；I-U 曲线在 U=−Uc 处电流为零。',
          canvasTargetHint: '左侧 I-U 曲线截止竖虚线、Uc 读数与顶部状态'
        },
        {
          key: 'E',
          latex: 'E',
          name: '光子能量',
          unit: 'eV',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'E=hν，单个光子的能量',
          examPitfall: '光强增大是单位时间光子数增多，不是单个光子能量增大；E=hν 与介质无关。',
          canvasTargetHint: '左侧 E=hν 读数与右侧能级跃迁能量'
        },
        {
          key: 'Ek',
          latex: 'E_{k\\max}',
          name: '光电子最大初动能',
          unit: 'eV',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'Ekmax=hν−W₀≥0；恰从表面逸出的电子动能最大',
          examPitfall: '光电子动能是分布，Ekmax 对应从表面直接逸出的电子；eUc=Ekmax 中单位 eV 与 V 数值对应。',
          canvasTargetHint: '左侧 I-U 曲线截止点与顶部 Ekmax 读数'
        },
        {
          key: 'e',
          latex: 'e',
          name: '元电荷',
          unit: 'C（1.6×10⁻¹⁹）',
          vectorType: 'constant',
          role: 'neutral',
          signConvention: 'e=1.6×10⁻¹⁹ C，1 eV = 1 e·V',
          examPitfall: 'Ek 用 eV、Uc 用 V 时数值可直接相等；若用焦耳则需乘 1.6×10⁻¹⁹ 换算。',
          canvasTargetHint: 'Uc 公式与左侧电压轴'
        },
        {
          key: 'nLevel',
          latex: 'n',
          name: '激发能级量子数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'n=1 基态，n=2,3,4,5 激发态；画布 nLevel 取 2–5 并支持点击切换',
          examPitfall: 'n 越大能量越接近 0（负值绝对值越小），不是能量越高为负得越多；跃迁只发生在分立能级之间。',
          canvasTargetHint: '右侧玻尔能级线与可点击能级命中区'
        },
        {
          key: 'En',
          latex: 'E_n',
          name: '氢原子能级能量',
          unit: 'eV',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'Eₙ=−13.6/n² eV，基态 E₁=−13.6 eV，n→∞ 时 E→0',
          examPitfall: '能级为负值；电离能是 0−E₁=13.6 eV；向下跃迁才辐射光子，向上跃迁要吸收能量。',
          canvasTargetHint: '右侧五条能级横线及 -13.60 eV 等标注'
        },
        {
          key: 'dE',
          latex: '\\Delta E',
          name: '跃迁能量',
          unit: 'eV',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '向下跃迁辐射 ΔE=E_upper−E_lower>0；向上吸收同样大小能量',
          examPitfall: '巴耳末系是跃迁到 n=2：3→2 约 1.89 eV（656 nm），4→2 约 2.55 eV（486 nm），5→2 约 2.86 eV（434 nm）。',
          canvasTargetHint: '右侧跃迁箭头 ΔE 标注与光子波包'
        },
        {
          key: 'lambda',
          latex: '\\lambda',
          name: '辐射波长',
          unit: 'nm',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'λ=hc/ΔE=1240/ΔE(eV) nm；能量越大波长越短',
          examPitfall: '可见光约 380–780 nm；2→1 的 122 nm 属紫外，不在可见光谱带内。',
          canvasTargetHint: '右下方光谱色带、静态谱线与当前谱线标记'
        }
      ],
      derivationChain: [
        {
          id: 'pb-step-1',
          title: '单光子能量与爱因斯坦光电效应方程',
          latex: `${symTex('E', 'energy', 'E')} = ${symTex('h', 'neutral', 'h')}${symTex('nu', 'energy', '\\nu')} = ${symTex('W0', 'energy', 'W_0')} + ${symTex('Ek', 'energy', 'E_{k\\max}')}`,
          condition: '光照射金属表面，一个电子吸收一个光子，忽略多次吸收与表面势垒细节',
          cueWords: ['光电效应', '光子', '逸出功'],
          explanation: '光子能量一部分用于克服逸出功 W₀，剩余变为电子最大初动能；若 hν<W₀ 则电子无法逸出。'
        },
        {
          id: 'pb-step-2',
          parentId: 'pb-step-1',
          title: '遏止电压与截止频率',
          latex: `${symTex('Ek', 'energy', 'E_{k\\max}')} = ${symTex('e', 'neutral', 'e')}${symTex('Uc', 'energy', 'U_c')},\\qquad ${symTex('Uc', 'energy', 'U_c')} = \\frac{${symTex('h', 'neutral', 'h')}${symTex('nu', 'energy', '\\nu')} - ${symTex('W0', 'energy', 'W_0')}}{${symTex('e', 'neutral', 'e')}},\\qquad ${symTex('nu', 'energy', '\\nu')}_0 = \\frac{${symTex('W0', 'energy', 'W_0')}}{${symTex('h', 'neutral', 'h')}}`,
          condition: '反向电压对电子做负功恰好等于最大初动能时，光电流降为零',
          cueWords: ['遏止电压', '截止频率', 'I-U 曲线'],
          explanation: '由动能定理 eUc=Ekmax，联立光电效应方程得 Uc 与频率线性关系；令 Ekmax=0 即得截止频率 ν₀。'
        },
        {
          id: 'pb-step-3',
          parentId: 'pb-step-1',
          title: '玻尔氢原子能级公式',
          latex: `${symTex('En', 'energy', 'E_n')} = -\\frac{13.6\\,\\mathrm{eV}}{${symTex('nLevel', 'neutral', 'n')}^{2}}`,
          condition: '单电子氢原子（或类氢离子），非相对论玻尔模型，n=1,2,3,…',
          cueWords: ['能级', '基态', '玻尔模型'],
          explanation: '库仑力提供向心力并结合角动量量子化，推出能级与 n² 成反比且为负值，基态 −13.6 eV。'
        },
        {
          id: 'pb-step-4',
          parentId: 'pb-step-3',
          title: '能级跃迁与光子频率',
          latex: `${symTex('dE', 'energy', '\\Delta E')} = ${symTex('En', 'energy', 'E_m')} - ${symTex('En', 'energy', 'E_n')} = ${symTex('h', 'neutral', 'h')}${symTex('nu', 'energy', '\\nu')}_{\\text{跃迁}}`,
          condition: '电子在 m、n 两定态之间跃迁，向下辐射、向上吸收能量为 ΔE 的光子',
          cueWords: ['跃迁', '发射光子', '吸收光子'],
          explanation: '光子能量严格等于两能级能量差；巴耳末系是从 n≥3 跃迁到 n=2 发出的可见光系列。'
        },
        {
          id: 'pb-step-5',
          parentId: 'pb-step-4',
          title: '跃迁波长与光谱色带',
          latex: `${symTex('lambda', 'energy', '\\lambda')} = \\frac{hc}{${symTex('dE', 'energy', '\\Delta E')}} = \\frac{1240}{${symTex('dE', 'energy', '\\Delta E')}/\\mathrm{eV}}\\,\\mathrm{nm}`,
          condition: '真空中光速 c=3.0×10⁸ m/s，hc≈1240 eV·nm',
          cueWords: ['波长', '光谱', '巴耳末系'],
          explanation: '把 ΔE(eV) 代入 hc/ΔE 得波长 nm：3→2 得 656 nm 红光，4→2 得 486 nm，5→2 得 434 nm。'
        }
      ],
      causalRules: [
        {
          paramKey: 'nu',
          effects: {
            nu: 'up',
            E: 'up',
            Ek: 'up',
            Uc: 'up',
            h: 'invariant',
            W0: 'invariant',
            nLevel: 'invariant',
            En: 'invariant',
            dE: 'invariant',
            lambda: 'invariant',
            e: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '入射光频率 ν 增大：光子能量 E=hν 增大，光电子最大初动能 Ekmax 与遏止电压 Uc 线性增大；只要超过截止频率 ν₀ 就有光电子，与光强无关。右侧玻尔能级与跃迁谱线由 nLevel 决定，不受入射光频率影响。'
              : '入射光频率 ν 减小：E、Ekmax、Uc 减小；当 ν≤ν₀=W₀/h 时光电子消失，I-U 曲线变为零电流直线。'
        },
        {
          paramKey: 'W0',
          effects: {
            W0: 'up',
            Ek: 'down',
            Uc: 'down',
            E: 'invariant',
            nu: 'invariant',
            h: 'invariant',
            nLevel: 'invariant',
            En: 'invariant',
            dE: 'invariant',
            lambda: 'invariant',
            e: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '金属逸出功 W₀ 增大：截止频率 ν₀=W₀/h 升高，同一频率下 Ekmax=hν−W₀ 减小、遏止电压 Uc 减小；当 W₀≥hν 时不再发生光电效应。'
              : '金属逸出功 W₀ 减小：电子更容易逸出，Ekmax 与 Uc 增大，截止频率降低。'
        },
        {
          paramKey: 'nLevel',
          effects: {
            nLevel: 'up',
            En: 'up',
            dE: 'up',
            lambda: 'down',
            E: 'invariant',
            nu: 'invariant',
            W0: 'invariant',
            h: 'invariant',
            Ek: 'invariant',
            Uc: 'invariant',
            e: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '激发能级 n 增大：Eₙ=−13.6/n² eV 负值绝对值减小（能量升高，效应标注为 up），向 n=2（或 n=2→1）跃迁的能级差 ΔE 增大，辐射光子波长 λ 减小：3→2 为 656 nm 红光，4→2 为 486 nm，5→2 为 434 nm。'
              : '激发能级 n 减小：Eₙ 更负（能量降低），跃迁能级差 ΔE 减小、辐射波长 λ 变长；n=2 时为 2→1 的 122 nm 紫外莱曼线。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '抓光电效应方程与截止条件',
        detail: '先判能否发生光电效应：比较 hν 与 W₀（或 ν 与 ν₀=W₀/h）。能发生则列 hν=W₀+Ekmax，再由 eUc=Ekmax 求遏止电压；注意 ν、W₀ 用 eV 时 Ekmax 与 Uc 数值直接对应。'
      },
      {
        step: '02',
        title: '用 I-U 曲线读遏止电压与光强',
        detail: 'I-U 曲线与横轴交点 U=−Uc 只由频率与金属决定，与光强无关；光强增大只抬高饱和光电流平台。正向电压足够大时电流饱和，反向电压达到 −Uc 时电流恰为零。'
      },
      {
        step: '03',
        title: '玻尔能级差定跃迁光子',
        detail: '用 Eₙ=−13.6/n² eV 求两能级能量，ΔE=E_upper−E_lower 即光子能量；再由 λ=1240/ΔE(eV) nm 求波长并判断可见/紫外/红外。巴耳末系对应跃迁到 n=2（3→2 为 656 nm 红光）。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-pb-1',
        symbolKey: 'nu',
        title: '认为增大光强就能让电子动能更大',
        detail: '光电效应能否发生及 Ekmax 只由入射光频率 ν 与逸出功 W₀ 决定；光强增大只增加单位时间光子数，使饱和光电流增大，不改变遏止电压 Uc。'
      },
      {
        id: 'pf-pb-2',
        symbolKey: 'Ek',
        title: '把 Uc 与入射光频率的关系当成与光强有关',
        detail: 'Uc=(hν−W₀)/e，与光强无关；I-U 曲线在反向电压 −Uc 处截止，不同光强下曲线截止点相同、饱和平台高度不同。'
      },
      {
        id: 'pf-pb-3',
        symbolKey: 'lambda',
        title: '玻尔跃迁波长算错或把巴耳末系与莱曼系混淆',
        detail: '巴耳末系是跃迁到 n=2，落在可见光区（656、486、434 nm 等）；2→1 是 122 nm 紫外（莱曼系）；不要忘记 ΔE 用 eV 时 λ(nm)=1240/ΔE(eV)。'
      },
      {
        id: 'pf-pb-4',
        symbolKey: 'En',
        title: '能级负号与电离能概念混淆',
        detail: 'Eₙ=−13.6/n² eV 为负，n 越大越接近 0；电离能是 0−E₁=13.6 eV，而不是 E₁ 的绝对值再取负；跃迁辐射能量用两能级之差而不是绝对值相加。'
      }
    ],
    variants: [
      {
        id: 'var-pb-photo',
        title: '变式 1：光电效应方程与遏止电压',
        sourceTag: '光电效应高频基础',
        prompt:
          '用频率 ν=8.0×10¹⁴ Hz 的紫光照射逸出功 W₀=2.00 eV 的金属钾。取 h=4.136×10⁻¹⁵ eV·s，求入射光子能量、光电子最大初动能 Ekmax 与遏止电压 Uc。',
        options: [
          'E≈3.31 eV，Ekmax≈1.31 eV，Uc≈1.31 V',
          'E≈3.31 eV，Ekmax≈3.31 eV，Uc≈3.31 V',
          'E≈3.31 eV，Ekmax≈1.31 eV，Uc≈2.31 V',
          'ν 低于截止频率，不能发生光电效应'
        ],
        correctIndex: 0,
        solution:
          '光速真空中 hν=4.136×10⁻¹⁵×8.0×10¹⁴≈3.309 eV≈3.31 eV。Ekmax=hν−W₀≈3.309−2.00=1.309 eV≈1.31 eV。遏止电压满足 eUc=Ekmax，故 Uc≈1.31 V。截止频率 ν₀=W₀/h≈4.84×10¹⁴ Hz<8.0×10¹⁴ Hz，能发生光电效应。',
        canvasPreset: { nu: 8, W0: 2, nLevel: 3 },
        presetLabel: 'ν=8.0×10¹⁴ Hz, W₀=2.00 eV, n=3'
      },
      {
        id: 'var-pb-bohr',
        title: '变式 2：光电效应与巴耳末跃迁综合',
        sourceTag: '光电+玻尔综合压轴',
        prompt:
          '用频率 ν=7.0×10¹⁴ Hz 的光照射逸出功 W₀=2.50 eV 的金属，同时氢原子处于 n=4 激发态并向 n=2 能级跃迁。取 h=4.136×10⁻¹⁵ eV·s，求光电子最大初动能与遏止电压、以及氢原子辐射光子的能量与波长（保留合理有效数字）。',
        options: [
          'Ekmax≈0.40 eV，Uc≈0.40 V；4→2 辐射 ΔE≈2.55 eV，λ≈486 nm',
          'Ekmax≈2.90 eV，Uc≈2.90 V；4→2 辐射 ΔE≈2.55 eV，λ≈656 nm',
          'Ekmax≈0.40 eV，Uc≈0.40 V；4→2 辐射 ΔE≈10.2 eV，λ≈122 nm',
          'ν<ν₀ 不发生光电效应；4→2 辐射 ΔE≈2.55 eV，λ≈486 nm'
        ],
        correctIndex: 0,
        solution:
          'hν=4.136×10⁻¹⁵×7.0×10¹⁴≈2.895 eV；Ekmax=hν−W₀≈2.895−2.50=0.395 eV≈0.40 eV，Uc=Ekmax/e≈0.40 V（ν₀=W₀/h≈6.04×10¹⁴ Hz<7.0×10¹⁴ Hz，能发生光电效应）。氢原子 4→2 跃迁：ΔE=13.6(1/2²−1/4²)=13.6×0.1875=2.55 eV；λ=1240/2.55≈486 nm，位于可见光蓝绿区（Hβ），不是 3→2 的 656 nm。',
        canvasPreset: { nu: 7, W0: 2.5, nLevel: 4 },
        presetLabel: 'ν=7.0×10¹⁴ Hz, W₀=2.50 eV, n=4 跃迁'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第三册 第四章 原子结构和波粒二象性（光电效应、氢原子光谱与玻尔模型）',
        requirement: 'core',
        note: '人教版先讲能量量子化与光电效应方程，再介绍氢原子光谱与玻尔能级模型，两者常在同一章综合考查。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第三册 第4章 原子结构、第5章 波粒二象性',
        requirement: 'core',
        note: '鲁科版在原子结构章突出玻尔能级与光谱跃迁，在波粒二象性章系统推导光电效应方程与 I-U 曲线。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第三册 第4章 原子结构、第5章 波粒二象性',
        requirement: 'core',
        note: '粤教版强调光电效应实验规律与光子说、玻尔能级公式与巴耳末系计算，常结合图像与能级图压轴。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第三册 第4章 波粒二象性、第5章 原子结构',
        requirement: 'core',
        note: '沪科版以光电效应实验探究引入光子说，再用玻尔模型解释氢原子光谱，注重截止频率与能级跃迁对应。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第三册 第4章 波粒二象性、第5章 原子结构',
        requirement: 'core',
        note: '教科版通过 I-U 图像与光谱实验资料建立光电效应方程与能级跃迁概念，综合计算与图像识别是高频考点。'
      }
    },
    defaultBookSummary:
      '高中人教版选择性必修第三册第四章；五套高中教材均在波粒二象性与原子结构部分覆盖光电效应方程、I-U 图像、玻尔能级与氢原子光谱'
  }
};

export const SENIOR3B_ATOMS: KnowledgeAtom[] = [
  VELOCITY_SELECTOR_CYCLOTRON_ATOM,
  DOUBLE_ROD_INDUCTION_ATOM,
  IDEAL_GAS_PISTON_ATOM,
  TOTAL_REFLECTION_PRISM_ATOM,
  PHOTOELECTRIC_BOHR_ATOM
];

export default SENIOR3B_ATOMS;
