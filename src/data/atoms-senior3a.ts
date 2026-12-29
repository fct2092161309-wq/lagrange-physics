import type { KnowledgeAtom } from '../types/lagrange';
import { symTex } from '../lib/semantic';

/* ------------------------------------------------------------------ *
 * 《拉格朗日 · LAGRANGE》高中五大高频压轴模型（第二批 · senior3）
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
 * 原子 1：追及与相遇 · 共速临界与防撞最小间距
 * Canvas 参数：vA / vB / aA / x0（符号键：vA / vB / a / x0）
 * onHoverSymbol：vA | vB | a | dx
 * ================================================================== */

const CHASE_ENCOUNTER_ATOM: KnowledgeAtom = {
  id: 'chase-encounter',
  code: 'LAG-SR-12',
  title: '追及与相遇：共速临界与防撞最小间距',
  enTitle: 'Pursuit & Encounter: Equal-Speed Critical Gap',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1638,
  yearLabel: '1638',
  figureIds: ['galileo', 'newton', 'lagrange'],
  labId: 'chase-encounter',
  labKind: '2d',
  params: [
    {
      key: 'vA',
      label: '后车 A 初速度 v_A',
      symbolKey: 'vA',
      role: 'kinematics',
      min: 4,
      max: 30,
      step: 0.5,
      defaultValue: 12,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'vB',
      label: '前车 B 速度 v_B',
      symbolKey: 'vB',
      role: 'kinematics',
      min: 2,
      max: 25,
      step: 0.5,
      defaultValue: 8,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'aA',
      label: '后车 A 刹车加速度 a',
      symbolKey: 'a',
      role: 'acceleration',
      min: 0.5,
      max: 6,
      step: 0.1,
      defaultValue: 2,
      unit: 'm/s²',
      digits: 1
    },
    {
      key: 'x0',
      label: '初始间距 x_0',
      symbolKey: 'x0',
      role: 'neutral',
      min: 2,
      max: 40,
      step: 0.5,
      defaultValue: 10,
      unit: 'm',
      digits: 1
    }
  ],
  prerequisites: ['kinematics-graph', 'newton-laws', 'relative-motion'],
  leadsTo: ['block-plank', 'conveyor-belt', 'boat-recoil'],
  planetA: {
    l0WonderCaption:
      '后车踩下刹车，前车却匀速往前开——两车速度相等的那一瞬间，距离最近。拖一拖 x₀ 标尺，看两车是在这一刻「擦肩」还是相撞。',
    l0PlayPrompt:
      '直接拖动画布上的 x₀ 标尺，看下方 v-t 图像里两条速度线之间的阴影面积怎样决定最小间距与防撞临界。',
    l1StoryTitle: '伽利略的 v-t 图像与「共速」这一刻',
    l1Narrative:
      '伽利略在 1638 年用斜面实验确立了匀变速直线运动的规律，而「用图像说话」后来成为高中运动学最锋利的工具。追及问题真正的主角不是位置，而是相对速度：后车以 v_A 追前车 v_B，同时以 a 匀减速，当 v_A−at=v_B 时相对速度为零，两车距离达到极值——若此前没有相撞，这就是最小间距。v-t 图中两条速度线所夹的面积就是后车相对前车「多走」的距离，它与初始间距 x₀ 的比较，直接给出安全、恰好临界或相撞三种结局。现实中的自动紧急制动（AEB）、列车区间闭塞与高速公路车距模型，都用同一个共速判据来保证安全。',
    l2University:
      '设后车 A 位于 x_A=0、初速度 v_A，以大小 a 匀减速；前车 B 位于 x_B=x₀、以 v_B 匀速，且 v_A>v_B（否则 A 追不上 B，间距单调增大）。相对位移 r(t)=x_B(t)−x_A(t)=x₀+(v_B−v_A)t+½at²，相对速度 v_rel(t)=v_A−v_B−at。令 v_rel=0 得共速时刻 t_共=(v_A−v_B)/a，此时相对位移最小：Δx_min=x₀−(v_A−v_B)²/(2a)。当且仅当 x₀≥x_临=(v_A−v_B)²/(2a) 时两车不发生碰撞；若 x₀=x_临 则恰好在共速瞬间接触（临界防撞条件）；若 x₀<x_临，则在共速之前相撞，碰撞时刻由 ½at²−(v_A−v_B)t+x₀=0 的较小根给出：t_撞=[(v_A−v_B)−√((v_A−v_B)²−2ax₀)]/a。注意若 A 先停下仍未共速的情形（v_A>v_B 时共速必然先于停止），以及 v_A≤v_B 时不存在逼近过程。v-t 图中两曲线所夹面积恰为 (v_A−v_B)²/(2a)，即逼近位移，这是图像法解追及题的几何本质；反应时间内的位移通常在建模时并入 x₀ 或 v_A 的初态处理。',
    l2Equations: [
      {
        label: '相对速度与相对位移',
        latex: 'r(t)=x_0+(v_B-v_A)t+\\tfrac{1}{2}at^{2},\\qquad v_{\\text{rel}}(t)=v_A-v_B-at',
        note: '以 B 为参考系，A 相对 B 做初速 v_A−v_B、加速度 −a 的匀变速运动。'
      },
      {
        label: '共速条件与最小间距',
        latex: 'v_A-at_{\\text{共}}=v_B\\ \\Rightarrow\\ t_{\\text{共}}=\\frac{v_A-v_B}{a},\\qquad \\Delta x_{\\min}=x_0-\\frac{(v_A-v_B)^2}{2a}',
        note: '共速时相对速度为零，距离取极值；必须验证该时刻前未相撞。'
      },
      {
        label: '防撞临界条件',
        latex: 'x_{\\text{临}}=\\frac{(v_A-v_B)^2}{2a},\\qquad x_0\\ge x_{\\text{临}}\\ \\Longleftrightarrow\\ \\text{不相撞}',
        note: '临界间距只由相对初速与刹车加速度决定，与两车各自质量无关。'
      },
      {
        label: '相撞时刻（x₀<x临）',
        latex: '\\tfrac{1}{2}at_{\\text{撞}}^{2}-(v_A-v_B)t_{\\text{撞}}+x_0=0\\ \\Rightarrow\\ t_{\\text{撞}}=\\frac{(v_A-v_B)-\\sqrt{(v_A-v_B)^2-2ax_0}}{a}',
        note: '取较小正根；若判别式非正，说明两车不会相遇或恰好临界接触。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-chase-galileo',
        title: 'v-t 图像的面积就是位移',
        body: '伽利略开创的匀变速运动研究后来被图像化为「速度线下的面积等于位移」。两车速度线之间的面积正是后车相对前车多走的距离，一眼即可判断安全余量。',
        figureId: 'galileo'
      },
      {
        id: 'sn-chase-newton',
        title: '为什么共速时刻最关键',
        body: '在共速之前 v_A>v_B，间距不断缩小；共速之后由于 A 继续减速，v_A<v_B，间距反而增大。因此共速瞬间是间距的极小值点，这正是导数 v_rel=0 的物理含义。',
        figureId: 'newton'
      },
      {
        id: 'sn-chase-lagrange',
        title: '相对坐标与约化描述',
        body: '把参考系搬到 B 车上，问题化成单个物体在相对坐标 r 中的匀减速运动，初始 r=x₀、相对初速 v_A−v_B、相对加速度 −a——拉格朗日式的坐标选择让临界条件一步可得。',
        figureId: 'lagrange'
      }
    ],
    limitingCase: {
      title: '相对初速趋零极限：v_A→v_B，临界间距退化为零',
      parameterLabel: '相对初速度 v_A−v_B→0',
      fromEquation: 'x_{\\text{临}}=\\frac{(v_A-v_B)^2}{2a},\\qquad \\Delta x_{\\min}=x_0-\\frac{(v_A-v_B)^2}{2a}',
      toEquation: 'x_{\\text{临}}\\to 0,\\qquad \\Delta x_{\\min}\\to x_0',
      explanation:
        '当两车初速度相同（v_A→v_B⁺）时，相对速度趋于零，后车几乎不再逼近前车，防撞临界间距趋于 0，任意正间距都安全；反之若刹车加速度 a→0⁺，x_临→∞，任何有限间距都无法避免相撞，这正是「不刹车一定追尾」的数学表达。'
    },
    l3Frontier:
      '追及与相遇模型在现代交通与自动驾驶中演化为「安全距离与跟驰动力学」：毫米波雷达与摄像头估计相对距离、相对速度，AEB 系统在碰撞时间 TTC=x/Δv 低于阈值时触发制动，其最坏情况边界正是 x_临=(v_A−v_B)²/(2a) 的变体（还要计入反应延迟与制动建立时间）。在控制理论中，这类问题被表述为控制障碍函数（CBF）约束下的安全集前向不变性：只要初始状态位于安全集内且制动能力足够，就能保证间距始终非负。2024—2026 年智能网联汽车（V2X）协同自适应巡航（CACC）进一步把前车加速度通过车车通信提前告知后车，使排队车辆的制动波传播更平稳，大幅压缩安全车距而不降低通行效率。',
    l3References: [
      {
        citation: 'Galileo Galilei, Discourses and Mathematical Demonstrations Relating to Two New Sciences',
        year: '1638',
        insight: '确立匀变速直线运动规律，为 v-t 图像面积法与追及运动学奠定基础。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '提出运动定律与相对运动描述，使参考系变换与相对加速度分析成为可能。'
      },
      {
        citation: 'ISO 15622:2018, Intelligent transport systems — Adaptive Cruise Control',
        year: '2018',
        insight: '把共速安全距离与碰撞时间模型工程化，成为自动驾驶纵向控制的基础规范。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第一册 · 匀变速直线运动与牛顿运动定律',
    modelTypeTag: '追及相遇 · 共速临界模型',
    plainSummary:
      '后车 A 以 v_A 匀减速 a 追前方匀速 v_B 的 B 车：先令相对速度 v_A−at=v_B 求共速时刻 t_共；共速时距离最近，临界防撞间距 x_临=(v_A−v_B)²/(2a)；比较 x₀ 与 x_临即可判断安全、恰好临界或相撞。',
    livingFormula: {
      id: 'lf-chase-encounter',
      name: '追及相遇与防撞临界活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('vA', 'kinematics', 'v_A')} - ${symTex('a', 'acceleration', 'a')}${symTex('tEqual', 'kinematics', 't_{\\text{共}}')} &= ${symTex('vB', 'kinematics', 'v_B')}\\ \\Rightarrow\\ ${symTex('tEqual', 'kinematics', 't_{\\text{共}}')} = \\frac{${symTex('vA', 'kinematics', 'v_A')} - ${symTex('vB', 'kinematics', 'v_B')}}{${symTex('a', 'acceleration', 'a')}}\\\\[3pt]`,
        `${symTex('dx', 'neutral', '\\Delta x_{\\min}')} &= ${symTex('x0', 'neutral', 'x_0')} - \\frac{(${symTex('vA', 'kinematics', 'v_A')} - ${symTex('vB', 'kinematics', 'v_B')})^2}{2${symTex('a', 'acceleration', 'a')}}\\\\[3pt]`,
        `${symTex('xCrit', 'neutral', 'x_{\\text{临}}')} &= \\frac{(${symTex('vA', 'kinematics', 'v_A')} - ${symTex('vB', 'kinematics', 'v_B')})^2}{2${symTex('a', 'acceleration', 'a')}}\\\\[3pt]`,
        `\\text{安全：}${symTex('x0', 'neutral', 'x_0')} &\\ge ${symTex('xCrit', 'neutral', 'x_{\\text{临}}')},\\qquad \\text{相撞：}${symTex('x0', 'neutral', 'x_0')} < ${symTex('xCrit', 'neutral', 'x_{\\text{临}}')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '同一直线同向行驶 · B 车匀速 · A 车以 a 匀减速刹车 · v_A>v_B 时才有逼近过程',
      symbols: [
        {
          key: 'vA',
          latex: 'v_A',
          name: '后车 A 初速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿运动方向为正',
          examPitfall: 'v_A 是刹车瞬间的初速度；若题目给了反应时间，反应时间内的匀速位移要先算出并入初始间距。',
          canvasTargetHint: '后车 A 车体、速度箭头与顶部 vA 读数'
        },
        {
          key: 'vB',
          latex: 'v_B',
          name: '前车 B 速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿运动方向为正，全程恒定',
          examPitfall: 'B 车匀速，不是匀加速；当 v_B≥v_A 时后车永远追不上，不存在最小间距取在共速点的情形。',
          canvasTargetHint: '前车 B 车体、vB 水平虚线与顶部 vB 读数'
        },
        {
          key: 'a',
          latex: 'a',
          name: '后车 A 刹车加速度大小',
          unit: 'm/s²',
          vectorType: 'scalar',
          role: 'acceleration',
          signConvention: '取加速度大小 a>0，方向与速度相反',
          examPitfall: '列相对运动方程时 a 前是 +½at²（相对位移增大项），不要误写成 −½at² 导致共速时刻算错。',
          canvasTargetHint: 'A 车旁反向加速度箭头 a 与顶部 a 读数'
        },
        {
          key: 'x0',
          latex: 'x_0',
          name: '初始间距',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 't=0 时 A 车车头到 B 车车尾的距离',
          examPitfall: 'x₀ 不是两车坐标原点之差，而是相对距离；拖动画布标尺时注意它直接决定安全余量。',
          canvasTargetHint: '画布上方可拖动的 x₀ 双向标尺'
        },
        {
          key: 'dx',
          latex: '\\Delta x_{\\min}',
          name: '共速时最小间距',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '两车间距最小正值；相撞时取 0',
          examPitfall: '直接套 Δx_min=x₀−(v_A−v_B)²/(2a) 可能得到负值，说明已经提前相撞，此时答案应为 0 并改求碰撞时刻。',
          canvasTargetHint: '顶部 Δx_min 读数与 v-t 图中两曲线间阴影面积'
        },
        {
          key: 'tEqual',
          latex: 't_{\\text{共}}',
          name: '共速时刻',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '从 A 开始刹车计时，需 t_共≥0',
          examPitfall: '只有 v_A>v_B 时共速时刻才为正；共速后 A 继续减速，两车间距重新增大。',
          canvasTargetHint: 'v-t 图像上 vA 与 vB 交点及时间游标'
        },
        {
          key: 'xCrit',
          latex: 'x_{\\text{临}}',
          name: '防撞临界间距',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '恰好不相撞时的最小初始间距',
          examPitfall: 'x临 只与 v_A、v_B、a 有关，与两车质量、重力加速度无关，不要多代 m 或 g。',
          canvasTargetHint: '顶部 x临 读数、标尺临界提示与安全 / 碰撞状态'
        }
      ],
      derivationChain: [
        {
          id: 'chase-step-1',
          title: '写相对速度与相对位移',
          latex: `${symTex('vA', 'kinematics', 'v_A')} - ${symTex('a', 'acceleration', 'a')}t - ${symTex('vB', 'kinematics', 'v_B')} = v_{\\text{rel}}(t)`,
          condition: '以 B 车为参考系，A 车做初速 v_A−v_B、加速度 −a 的匀变速运动',
          cueWords: ['追及', '刹车', '相对速度'],
          explanation: '把 B 车当作静止参考系，两车问题降为单个物体的匀减速直线运动，间距变化即为相对位移。'
        },
        {
          id: 'chase-step-2',
          parentId: 'chase-step-1',
          title: '令相对速度为零求共速时刻',
          latex: `${symTex('tEqual', 'kinematics', 't_{\\text{共}}')} = \\frac{${symTex('vA', 'kinematics', 'v_A')} - ${symTex('vB', 'kinematics', 'v_B')}}{${symTex('a', 'acceleration', 'a')}}`,
          condition: 'v_A>v_B，A 车持续以 a 匀减速直至共速',
          cueWords: ['共速', '距离最近', '最小时刻'],
          explanation: '共速前 A 比 B 快、间距缩小；共速后 A 比 B 慢、间距增大，因此共速时刻对应间距极小值。'
        },
        {
          id: 'chase-step-3',
          parentId: 'chase-step-2',
          title: '用 v-t 面积求逼近位移',
          latex: `\\Delta x_{\\text{逼近}} = \\frac{(${symTex('vA', 'kinematics', 'v_A')} - ${symTex('vB', 'kinematics', 'v_B')})^2}{2${symTex('a', 'acceleration', 'a')}} = ${symTex('xCrit', 'neutral', 'x_{\\text{临}}')}`,
          condition: 'v-t 图中 v_A 曲线与 v_B 水平线在 0~t_共 间围成的三角形面积',
          cueWords: ['临界间距', '面积', '最大逼近'],
          explanation: '三角形底为 t_共、高为 v_A−v_B，面积恰好等于相对逼近位移，也就是防撞所需的最小初始间距。'
        },
        {
          id: 'chase-step-4',
          parentId: 'chase-step-3',
          title: '比较 x₀ 得最小间距或判碰撞',
          latex: `${symTex('dx', 'neutral', '\\Delta x_{\\min}')} = ${symTex('x0', 'neutral', 'x_0')} - ${symTex('xCrit', 'neutral', 'x_{\\text{临}}')}`,
          condition: 'x₀≥x临 时共速瞬间尚未相撞；否则在共速前已经相撞',
          cueWords: ['最小间距', '是否相撞', '安全距离'],
          explanation: '初始间距扣除最大逼近位移即为共速时的剩余间距；若结果为负，说明逼近位移大于 x₀，必然相撞。'
        },
        {
          id: 'chase-step-5',
          parentId: 'chase-step-4',
          title: '相撞时求碰撞时刻',
          latex: `\\tfrac{1}{2}${symTex('a', 'acceleration', 'a')}t^{2} - (${symTex('vA', 'kinematics', 'v_A')} - ${symTex('vB', 'kinematics', 'v_B')})t + ${symTex('x0', 'neutral', 'x_0')} = 0`,
          condition: 'x₀<x临，取方程较小正根 t_撞<t_共',
          cueWords: ['碰撞时间', '相撞', '求 t'],
          explanation: '令相对位移 r(t)=0 得二次方程，小根是第一次追上的时刻，另一根在共速后无物理意义。'
        }
      ],
      causalRules: [
        {
          paramKey: 'vA',
          effects: {
            vA: 'up',
            tEqual: 'up',
            xCrit: 'up',
            dx: 'down',
            vB: 'invariant',
            a: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'vA 增大：相对初速 vA−vB 增大，共速时刻推迟，临界间距 x临 按平方增大；安全情形下最小间距 dx 减小，更易相撞。'
              : 'vA 减小：相对初速减小，t共 提前，x临 按平方减小，最小间距 dx 增大，行车更安全。'
        },
        {
          paramKey: 'vB',
          effects: {
            vB: 'up',
            tEqual: 'down',
            xCrit: 'down',
            dx: 'up',
            vA: 'invariant',
            a: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'vB 增大：前车跑得更快，相对初速 vA−vB 减小，t共 提前、x临 减小、最小间距 dx 增大；当 vB≥vA 时不再有逼近过程。'
              : 'vB 减小：前车更慢，相对初速增大，t共 推迟、x临 增大、dx 减小，相撞风险上升。'
        },
        {
          paramKey: 'aA',
          effects: {
            a: 'up',
            tEqual: 'down',
            xCrit: 'down',
            dx: 'up',
            vA: 'invariant',
            vB: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '刹车加速度 a 增大：共速更快到来，t共 减小，临界间距 x临 按反比减小，最小间距 dx 增大，防撞能力增强。'
              : '刹车加速度 a 减小：刹得更慢，t共 推迟、x临 增大、dx 减小，容易追尾。'
        },
        {
          paramKey: 'x0',
          effects: {
            x0: 'up',
            dx: 'up',
            xCrit: 'invariant',
            tEqual: 'invariant',
            vA: 'invariant',
            vB: 'invariant',
            a: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '初始间距 x0 增大：共速时刻与临界间距不变，但最小间距 dx 等量增大；超过 x临 后由相撞转为安全。'
              : '初始间距 x0 减小：最小间距 dx 减小；低于 x临 时将在共速前相撞。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '定对象与判能否追上',
        detail: '明确后车 A（匀减速 a）与前车 B（匀速 v_B）；先比较 v_A 与 v_B：若 v_A≤v_B 则追不上，最小间距就是 x₀；若 v_A>v_B 才存在共速极值点。'
      },
      {
        step: '02',
        title: '抓共速求 t共 与临界间距',
        detail: '令 v_A−at=v_B 得 t_共=(v_A−v_B)/a；用 v-t 面积或相对运动公式得最大逼近位移 x_临=(v_A−v_B)²/(2a)。'
      },
      {
        step: '03',
        title: '比较 x₀ 定结局',
        detail: 'x₀>x_临 安全，Δx_min=x₀−x_临；x₀=x_临 恰好临界接触；x₀<x_临 则在共速前相撞，解 ½at²−(v_A−v_B)t+x₀=0 的小根求 t_撞。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-chase-1',
        symbolKey: 'xCrit',
        title: '把共速时刻当成相撞时刻',
        detail: '只有恰好临界（x₀=x_临）时共速点才是接触点；x₀<x_临 时相撞发生在共速之前，必须解二次方程求 t_撞<t_共。'
      },
      {
        id: 'pf-chase-2',
        symbolKey: 'dx',
        title: '最小间距算出负值仍直接作答',
        detail: 'Δx_min=x₀−x_临 为负表示已经相撞，物理上的最小间距应取 0，并应转而求碰撞时刻与碰撞位置。'
      },
      {
        id: 'pf-chase-3',
        symbolKey: 'vB',
        title: '忽略 v_A≤v_B 的追不上情形',
        detail: '若前车速度不小于后车，共速时刻为负或无意义，间距单调增大，最小间距在 t=0 取得，不能机械套用共速公式。'
      },
      {
        id: 'pf-chase-4',
        symbolKey: 'a',
        title: '相对加速度符号写反',
        detail: 'A 减速时相对位移 r(t)=x₀+(v_B−v_A)t+½at²，二次项为正；若写成 −½at²，共速点会变成极大值，结论完全相反。'
      }
    ],
    variants: [
      {
        id: 'var-chase-safe',
        title: '变式 1：刹车追及的最小间距与防撞判断',
        sourceTag: '高考高频压轴',
        prompt:
          '后车 A 以 v_A=15 m/s 行驶，前方 x₀=10 m 处前车 B 以 v_B=10 m/s 同向匀速行驶。A 车司机立即以 a=2.5 m/s² 匀减速刹车。求两车共速时刻、共速时最小间距，并判断是否相撞。',
        options: [
          't共=2 s，Δx_min=5 m，不相撞',
          't共=2 s，Δx_min=−2.5 m，相撞',
          't共=1 s，Δx_min=5 m，不相撞',
          't共=2 s，Δx_min=5 m，但共速后会相撞'
        ],
        correctIndex: 0,
        solution:
          '相对初速 v_A−v_B=5 m/s，共速时刻 t_共=(15−10)/2.5=2 s；最大逼近位移 x_临=(5²)/(2×2.5)=5 m；因 x₀=10 m>5 m，不相撞，最小间距 Δx_min=10−5=5 m。共速后 A 继续减速，v_A<v_B，间距重新增大。',
        canvasPreset: { vA: 15, vB: 10, aA: 2.5, x0: 10 },
        presetLabel: 'vA=15 m/s, vB=10 m/s, a=2.5 m/s², x0=10 m'
      },
      {
        id: 'var-chase-critical',
        title: '变式 2：恰好不相撞的临界间距',
        sourceTag: '临界防撞压轴',
        prompt:
          '后车 A 以 v_A=16 m/s 追前方匀速行驶的 B 车，B 车速度 v_B=10 m/s。A 车以 a=3 m/s² 匀减速，若要两车恰好不相撞，初始间距 x₀ 应为多大？此时共速时间是多少？',
        options: [
          'x₀=6 m，t共=2 s',
          'x₀=12 m，t共=2 s',
          'x₀=6 m，t共=1 s',
          'x₀=36 m，t共=6 s'
        ],
        correctIndex: 0,
        solution:
          '临界条件 x_临=(v_A−v_B)²/(2a)=(16−10)²/(2×3)=36/6=6 m；共速时刻 t_共=(16−10)/3=2 s。此时两车恰在共速瞬间接触，Δx_min=0，之后 B 车速度大于 A 车，间距重新拉开。',
        canvasPreset: { vA: 16, vB: 10, aA: 3, x0: 6 },
        presetLabel: 'vA=16 m/s, vB=10 m/s, a=3 m/s², x0=6 m'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第一册 第二章 匀变速直线运动的研究、第四章 运动和力的关系',
        requirement: 'core',
        note: '人教版在匀变速直线运动章用 v-t 图像求位移，追及相遇作为图像与运动学公式综合应用的典型压轴模型。'
      },
      'senior-lk': {
        included: true,
        book: '必修第一册 第2章 匀变速直线运动规律、第5章 牛顿运动定律',
        requirement: 'core',
        note: '鲁科版在匀变速运动章强调用相对运动与图像法处理追及，临界间距与刹车安全距离在章末综合题高频出现。'
      },
      'senior-yj': {
        included: true,
        book: '必修第一册 第2章 匀变速直线运动、第4章 牛顿运动定律',
        requirement: 'core',
        note: '粤教版以「速度相等是距离极值条件」为方法主线，追及相遇常与反应时间、刹车距离结合考查。'
      },
      'senior-hk': {
        included: true,
        book: '必修第一册 第2章 匀变速直线运动、第4章 牛顿运动定律',
        requirement: 'core',
        note: '沪科教版在图像章明确训练两车 v-t 图线与面积差，追及临界作为图像法应用与生活情境题呈现。'
      },
      'senior-jk': {
        included: true,
        book: '必修第一册 第2章 匀变速直线运动规律、第4章 运动和力的关系',
        requirement: 'core',
        note: '教科版以情境探究引出相对速度与临界距离，追及相遇作为匀变速运动规律的综合应用与拓展。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第一册第二、四章；五套高中教材均在必修第一册系统学习匀变速运动与牛顿定律，追及相遇属高频综合模型'
  }
};

/* ================================================================== *
 * 原子 2：机车两种启动（恒功率 / 恒加速度）
 * Canvas 参数：P / f / m / mode（符号键：P / f / m / mode）
 * onHoverSymbol：P | F | f | v | vm
 * ================================================================== */

const VEHICLE_STARTUP_ATOM: KnowledgeAtom = {
  id: 'vehicle-startup',
  code: 'LAG-SR-13',
  title: '机车两种启动：恒功率与恒加速度',
  enTitle: 'Locomotive Startup: Constant Power vs Constant Acceleration',
  era: 'classical-gold',
  domain: 'mechanics-action',
  year: 1829,
  yearLabel: '1829',
  figureIds: ['newton', 'lagrange', 'noether'],
  labId: 'vehicle-startup',
  labKind: '2d',
  params: [
    {
      key: 'P',
      label: '额定功率 P',
      symbolKey: 'P',
      role: 'energy',
      min: 10000,
      max: 200000,
      step: 5000,
      defaultValue: 60000,
      unit: 'W',
      digits: 0
    },
    {
      key: 'f',
      label: '阻力 f',
      symbolKey: 'f',
      role: 'force',
      min: 300,
      max: 8000,
      step: 100,
      defaultValue: 2000,
      unit: 'N',
      digits: 0
    },
    {
      key: 'm',
      label: '机车质量 m',
      symbolKey: 'm',
      role: 'neutral',
      min: 600,
      max: 8000,
      step: 100,
      defaultValue: 2000,
      unit: 'kg',
      digits: 0
    },
    {
      key: 'mode',
      label: '启动方式 mode（0 恒功率 / 1 恒加速度）',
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
  prerequisites: ['newton-laws', 'power', 'work-energy'],
  leadsTo: ['conveyor-belt', 'block-plank', 'chase-encounter'],
  planetA: {
    l0WonderCaption:
      '火车头有两种「踩油门」的方式：一直保持额定功率，力会随速度增大慢慢变小；或者先保持恒定加速度，等功率涨到额定值再切恒功率——两条 v-t 曲线最后都奔向同一个最大速度 P/f。',
    l0PlayPrompt:
      '切换 mode，再拖一拖额定功率 P、阻力 f 与质量 m，观察左下方 v-t 曲线与右下方 F-v 曲线上的转折点 v₁ 和渐近线 vm。',
    l1StoryTitle: '从「火箭号」到功率方程：为什么启动曲线有折点',
    l1Narrative:
      '1829 年斯蒂芬森的「火箭号」机车在利物浦—曼彻斯特铁路比赛中获胜，开启了铁路牵引动力时代。工程师很快发现：机车能输出的功率有上限 P，而牵引力 F 与速度 v 受 P=Fv 的约束——低速时牵引力大、高速时牵引力被迫减小。若一开始就保持额定功率，牵引力 F=P/v 在 v→0 时趋于无穷，实际无法实现；因此真实机车常先以恒定加速度启动：牵引力恒为 F=f+ma，功率随速度线性增大，直到达到额定功率 P 的瞬间（速度 v₁=P/F）才转入恒功率阶段，此后 F=P/v 递减、加速度减小，速度渐近于最大值 vm=P/f。这段「先直线后曲线」的 v-t 图，正是中国高中物理最经典的机车启动压轴模型。',
    l2University:
      '机车额定功率为 P、恒定阻力为 f、质量为 m。恒功率启动时：P=Fv，F=P/v，由牛顿第二定律 ma=P/v−f，即 v dv/dt=(P−fv)/m。令 x=fv/P∈[0,1)，可积分得 t=(m/f)[−x−ln(1−x)]，v-t 曲线在原点切线竖直、随 t 增大渐近于 vm=P/f；位移关系可由能量式 Pt−fx=½mv² 联立得到。F-v 图像为双曲线 F=P/v 与阻力水平线 F=f 的交点给出 vm。恒加速度启动时：先保持 a 恒定（画布取 a=2 m/s²），牵引力 F=f+ma 恒定，功率 P_实=Fv 线性增大；当 P_实 达到额定功率 P 时速度为转折点 v₁=P/(f+ma)，此后必须转入恒功率阶段，否则功率超限。恒功率阶段满足 m dv/dt=P/v−f，速度渐近于同一个 vm=P/f。无论哪种启动方式，达到最大速度的判据都是 F=f（a=0），因此 vm=P/f 与启动方式、质量 m 无关（质量只影响加速快慢与匀加速段牵引力）。若把机车视为可变质量系统（如火箭），则需用动量定理/变质量动力学修正，中学阶段按定质量模型处理。',
    l2Equations: [
      {
        label: '功率—牵引力—速度关系',
        latex: 'P=Fv,\\qquad F=\\frac{P}{v},\\qquad a=\\frac{F-f}{m}=\\frac{P/v-f}{m}',
        note: '恒功率段任一瞬时都满足；v→0 时 F 理论上趋于无穷，故实际启动不能从 v=0 全程恒功率。'
      },
      {
        label: '最大速度由阻力平衡决定',
        latex: 'a=0\\ \\Rightarrow\\ F=f\\ \\Rightarrow\\ v_m=\\frac{P}{f}',
        note: '最大速度与质量 m 和启动方式无关；恒功率段 v-t 曲线以 vm 为水平渐近线。'
      },
      {
        label: '恒加速度启动的转折点',
        latex: 'F=f+ma,\\qquad v_1=\\frac{P}{F}=\\frac{P}{f+ma},\\qquad t_1=\\frac{v_1}{a}',
        note: '匀加速段功率 P实=Fv 线性增大，到达额定功率 P 时速度为 v1，之后转入恒功率段。'
      },
      {
        label: '恒功率启动的时间—速度关系',
        latex: 'x=\\frac{fv}{P},\\qquad t=\\frac{m}{f}\\bigl[-x-\\ln(1-x)\\bigr],\\qquad x\\in[0,1)',
        note: '对 m dv/dt=P/v−f 积分所得；当 x→1（v→vm）时 t→∞，说明理论上永远无法精确达到 vm。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-vehicle-newton',
        title: '牛顿第二定律的瞬时性',
        body: '牵引力与阻力共同决定瞬时加速度；功率一定时速度增大使牵引力减小，加速度随之减小，但速度仍在增加——这就是 v-t 曲线越来越平缓却始终上升的原因。',
        figureId: 'newton'
      },
      {
        id: 'sn-vehicle-lagrange',
        title: '用能量与广义坐标看启动过程',
        body: '恒功率阶段可对全过程列动能定理 Pt−fx=½mv²−0；把位移 x 作为广义坐标，功率约束给出速度与牵引力的耦合关系，与拉格朗日力学中的约束系统思想一致。',
        figureId: 'lagrange'
      },
      {
        id: 'sn-vehicle-noether',
        title: '对称性与守恒量：能量收支',
        body: '时间平移对称对应能量守恒：机车输出电能/化学能 Pt 一部分转化为动能 ½mv²，一部分被阻力耗散为 fx；达到 vm 后动能不再增加，输入功率全部用于克服阻力。',
        figureId: 'noether'
      }
    ],
    limitingCase: {
      title: '阻力趋零极限：f→0，最大速度发散而加速度趋零',
      parameterLabel: '阻力 f→0⁺',
      fromEquation: 'v_m=\\frac{P}{f},\\qquad a=\\frac{P/v-f}{m}',
      toEquation: 'v_m\\to\\infty,\\qquad a=\\frac{P}{mv}\\to 0',
      explanation:
        '当阻力 f→0 时，平衡条件 F=f 只能被 v→∞ 满足，理论最大速度发散；恒功率阶段加速度 a=P/(mv) 随速度增大趋于 0，但速度不封顶，速度随 √t 增长。现实中阻力（滚动阻力、空气阻力）随速度增大，真正极限速度由更复杂的阻力模型决定。'
    },
    l3Frontier:
      '机车启动模型在电动车时代对应「电机外特性 + 电池放电倍率」的功率管理：低速区电机输出恒转矩（近似恒加速度），达到基速后进入恒功率弱磁区；电池在高 SOC 下可短时超额定功率输出，但受温度与 C-rate 限制。2024—2026 年新能源汽车热管理与能量回收研究正把牵引—制动一体化的最优控制写进整车控制器（VCU），在赛道与能耗测试中寻找「最短时间 / 最低能耗」两条 Pareto 前沿，其动力学内核仍是 P=Fv 与 F=f+ma 这对约束。理解 vm=P/f 与转折速度 v₁=P/F，是读懂所有电机功率—转矩曲线与列车牵引计算的第一步。',
    l3References: [
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '给出力与加速度的瞬时关系 F=ma，是机车牵引—阻力—加速度分析的基础。'
      },
      {
        citation: 'William Rankine, A Manual of Applied Mechanics',
        year: '1858',
        insight: '系统阐述功率、牵引力与速度的工程关系，使 P=Fv 成为机车牵引计算的核心。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '时间平移对称对应能量守恒，为恒功率启动的能量收支与动能定理提供对称性视角。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第二册 · 机械能守恒定律 / 必修第一册 · 牛顿运动定律',
    modelTypeTag: '机车启动 · 功率—牵引力—速度模型',
    plainSummary:
      '两种启动都受 P=Fv 与 F−f=ma 约束：恒功率启动 F=P/v 递减，v-t 渐近于 vm=P/f；恒加速度启动先保持 F=f+ma 恒定、功率线性增大，到 v₁=P/F 达额定功率后转入恒功率段，最终仍渐近于同一个 vm=P/f。',
    livingFormula: {
      id: 'lf-vehicle-startup',
      name: '机车两种启动活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('mode', 'neutral', '\\mathrm{mode}')}=0:\\quad ${symTex('vm', 'kinematics', 'v_m')} &= \\frac{${symTex('P', 'energy', 'P')}}{${symTex('f', 'force', 'f')}},\\qquad ${symTex('F', 'force', 'F')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('v', 'kinematics', 'v')}},\\qquad ${symTex('a', 'acceleration', 'a')} = \\frac{${symTex('F', 'force', 'F')} - ${symTex('f', 'force', 'f')}}{${symTex('m', 'neutral', 'm')}}\\\\[3pt]`,
        `${symTex('mode', 'neutral', '\\mathrm{mode}')}=1:\\quad ${symTex('F', 'force', 'F')} &= ${symTex('f', 'force', 'f')} + ${symTex('m', 'neutral', 'm')}${symTex('a', 'acceleration', 'a')},\\qquad ${symTex('v1', 'kinematics', 'v_1')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('F', 'force', 'F')}},\\qquad ${symTex('vm', 'kinematics', 'v_m')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('f', 'force', 'f')}}\\\\[3pt]`,
        `${symTex('P', 'energy', 'P')} &= ${symTex('F', 'force', 'F')}${symTex('v', 'kinematics', 'v')}\\le ${symTex('P', 'energy', 'P')}_{\\text{额}},\\qquad ${symTex('a', 'acceleration', 'a')}\\to 0\\ \\Rightarrow\\ ${symTex('v', 'kinematics', 'v')}\\to ${symTex('vm', 'kinematics', 'v_m')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '额定功率 P 恒定 · 阻力 f 恒定 · 机车质量 m 恒定 · 画布匀加速段固定取 a=2 m/s²',
      symbols: [
        {
          key: 'P',
          latex: 'P',
          name: '额定功率',
          unit: 'W',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '机车可长期输出的最大功率，恒为正',
          examPitfall: '恒功率段功率保持 P 不变；匀加速段实际功率 P_实=Fv 从 0 线性增大到 P，不能一开始就写 P=Fv。',
          canvasTargetHint: '顶部 P 读数与下方 F-v 图像上的 F=P/v 双曲线'
        },
        {
          key: 'F',
          latex: 'F',
          name: '牵引力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '与运动方向相同为正',
          examPitfall: '匀加速段 F=f+ma 恒定；恒功率段 F=P/v 随 v 增大而减小，不能全程把 F 当成常量。',
          canvasTargetHint: 'F-v 图像实线曲线、F 标注与顶部 F 读数'
        },
        {
          key: 'f',
          latex: 'f',
          name: '恒定阻力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '与运动方向相反，大小恒定',
          examPitfall: '阻力 f 不随速度变化（中学模型）；最大速度 vm=P/f 由 F=f 得到，不要误写成 vm=P/(f+ma)。',
          canvasTargetHint: 'F-v 图像 f 水平虚线与顶部 f 读数'
        },
        {
          key: 'm',
          latex: 'm',
          name: '机车质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: '质量只影响加速度大小和匀加速段牵引力 F=f+ma，不改变最终最大速度 vm=P/f。',
          canvasTargetHint: '顶部质量参数与 v-t 曲线到达渐近线的快慢'
        },
        {
          key: 'mode',
          latex: '\\mathrm{mode}',
          name: '启动方式参数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=恒功率启动；1=恒加速度启动（画布 a=2 m/s²）',
          examPitfall: '两种方式 v-t 图像不同：恒功率启动全程为渐近曲线；恒加速度启动先直线后曲线，并在 v1 处出现转折。',
          canvasTargetHint: '启动方式切换控件、阶段徽标与两条 v-t 曲线'
        },
        {
          key: 'v',
          latex: 'v',
          name: '瞬时速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿运动方向为正',
          examPitfall: '恒功率段 v 可无限接近 vm 但不会超过 vm；v-t 曲线在 vm 处变平，不能画成穿过渐近线。',
          canvasTargetHint: '流线车体、v-t 图像游标与顶部 v 读数'
        },
        {
          key: 'v1',
          latex: 'v_1',
          name: '恒加速度段末速度（转折速度）',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '匀加速阶段结束、功率刚达到 P 时的速度',
          examPitfall: 'v1=P/F=P/(f+ma)，是转折点速度而不是最大速度；只有 mode=1 时存在 v1。',
          canvasTargetHint: '双图上的 v1 转折点标记与 F-v 图像拐角'
        },
        {
          key: 'vm',
          latex: 'v_m',
          name: '最大速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '达到 F=f、a=0 时的极限速度',
          examPitfall: 'vm=P/f，对两种启动方式都相同；恒功率段只是渐近达到，理论上需要无限长时间。',
          canvasTargetHint: '两图上的 vm 渐近线 / 竖虚线及顶部 vm 读数'
        },
        {
          key: 'a',
          latex: 'a',
          name: '加速度',
          unit: 'm/s²',
          vectorType: 'vector',
          role: 'acceleration',
          signConvention: '沿运动方向为正；匀加速段画布固定 a=2 m/s²',
          examPitfall: '恒功率段 a=(P/v−f)/m 随 v 增大而减小；匀加速段 a 恒定，转折后逐渐趋于 0。',
          canvasTargetHint: '阶段徽标与顶部 a / v-t 曲线斜率'
        }
      ],
      derivationChain: [
        {
          id: 'veh-step-1',
          title: '恒功率段的牵引力与加速度',
          latex: `${symTex('F', 'force', 'F')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('v', 'kinematics', 'v')}},\\qquad ${symTex('a', 'acceleration', 'a')} = \\frac{${symTex('F', 'force', 'F')} - ${symTex('f', 'force', 'f')}}{${symTex('m', 'neutral', 'm')}}`,
          condition: 'mode=0 恒功率启动，功率保持额定值 P',
          cueWords: ['恒功率', '牵引力', 'F=P/v'],
          explanation: '由 P=Fv 得牵引力 F=P/v，速度越大牵引力越小，再由牛顿第二定律求瞬时加速度。'
        },
        {
          id: 'veh-step-2',
          parentId: 'veh-step-1',
          title: '由 a=0 求最大速度 vm',
          latex: `${symTex('F', 'force', 'F')} = ${symTex('f', 'force', 'f')}\\ \\Rightarrow\\ ${symTex('vm', 'kinematics', 'v_m')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('f', 'force', 'f')}}`,
          condition: '速度达到最大时加速度为零，牵引力与阻力平衡',
          cueWords: ['最大速度', '收尾速度', 'a=0'],
          explanation: '当 F 降到与阻力 f 相等时净力为零，速度不再增加，此时由 P=f·vm 得 vm=P/f。'
        },
        {
          id: 'veh-step-3',
          title: '恒加速度段的牵引力与功率增长',
          latex: `${symTex('F', 'force', 'F')} = ${symTex('f', 'force', 'f')} + ${symTex('m', 'neutral', 'm')}${symTex('a', 'acceleration', 'a')},\\qquad ${symTex('P', 'energy', 'P')}_{\\text{实}} = ${symTex('F', 'force', 'F')}${symTex('v', 'kinematics', 'v')}`,
          condition: 'mode=1 匀加速启动，加速度 a 保持恒定（画布 a=2 m/s²）',
          cueWords: ['匀加速启动', '恒定牵引力', '功率增大'],
          explanation: '匀加速要求牵引力恒定 F=f+ma；速度均匀增大时实际功率 Fv 线性增大，直至达到额定功率 P。'
        },
        {
          id: 'veh-step-4',
          parentId: 'veh-step-3',
          title: '求转折点速度 v1',
          latex: `${symTex('P', 'energy', 'P')}_{\\text{实}} = ${symTex('P', 'energy', 'P')}\\ \\Rightarrow\\ ${symTex('v1', 'kinematics', 'v_1')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('F', 'force', 'F')}} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('f', 'force', 'f')} + ${symTex('m', 'neutral', 'm')}${symTex('a', 'acceleration', 'a')}}`,
          condition: '匀加速段结束、功率恰好达到额定功率 P 的瞬间',
          cueWords: ['转折点', 'v1', '功率达到额定'],
          explanation: '功率达到额定值后不能再保持 F 恒定，否则功率会超过 P；因此必须以 v1 为转折转入恒功率段。'
        },
        {
          id: 'veh-step-5',
          parentId: 'veh-step-4',
          title: '恒功率段渐近到同一 vm',
          latex: `${symTex('v1', 'kinematics', 'v_1')} < ${symTex('vm', 'kinematics', 'v_m')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('f', 'force', 'f')}},\\qquad ${symTex('a', 'acceleration', 'a')} = \\frac{${symTex('P', 'energy', 'P')}/${symTex('v', 'kinematics', 'v')} - ${symTex('f', 'force', 'f')}}{${symTex('m', 'neutral', 'm')}}\\to 0`,
          condition: '转折后转入恒功率段，F=P/v 逐渐减小到 f',
          cueWords: ['渐近线', '两段衔接', '最终速度'],
          explanation: '转折后与恒功率启动遵循同一微分方程，速度从 v1 继续上升并渐近于 vm=P/f，加速度趋于 0。'
        }
      ],
      causalRules: [
        {
          paramKey: 'P',
          effects: {
            P: 'up',
            vm: 'up',
            v1: 'up',
            F: 'up',
            a: 'up',
            f: 'invariant',
            m: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '额定功率 P 增大：最大速度 vm=P/f 与转折速度 v1=P/F 均增大，同一速度下牵引力 F=P/v 与加速度 a 增大，启动更快。'
              : '额定功率 P 减小：vm、v1、牵引力与加速度都按比例减小，加速变慢、极限速度降低。'
        },
        {
          paramKey: 'f',
          effects: {
            f: 'up',
            vm: 'down',
            v1: 'down',
            F: 'up',
            a: 'down',
            P: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '阻力 f 增大：最大速度 vm=P/f 减小，恒加速度段所需牵引力 F=f+ma 增大而转折速度 v1=P/F 减小，同速度下加速度减小。'
              : '阻力 f 减小：vm 增大、v1 增大，所需牵引力减小，加速度与加速性能提升。'
        },
        {
          paramKey: 'm',
          effects: {
            m: 'up',
            F: 'up',
            v1: 'down',
            vm: 'invariant',
            P: 'invariant',
            f: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '质量 m 增大：最终最大速度 vm=P/f 不变；恒加速度段需更大牵引力 F=f+ma，使转折速度 v1=P/F 减小；恒功率段加速度 a=(P/v−f)/m 减小、加速更慢。'
              : '质量 m 减小：vm 不变；恒加速度段所需牵引力减小、转折速度 v1 增大；恒功率段加速度增大，启动更快。'
        },
        {
          paramKey: 'mode',
          effects: {
            mode: 'up',
            F: 'up',
            a: 'up',
            v1: 'up'
          },
          summary: (direction) =>
            direction === 'up'
              ? '启动方式由 0 切到 1（恒功率→恒加速度）：先出现牵引力 F=f+ma 与加速度 a 恒定的匀加速段，v-t 图先直线后曲线，F-v 图多出水平段并在 v1=P/F 处出现拐角。'
              : '启动方式由 1 切到 0（恒加速度→恒功率）：取消匀加速阶段与转折点 v1，v-t 曲线从原点起即为渐近曲线，F-v 图像全程为 F=P/v 双曲线。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先分清启动方式与阶段',
        detail: '读题判断是恒功率启动（全程 F=P/v）还是恒加速度启动（先 F=f+ma 恒定，功率达到 P 后转恒功率段），在图上标出分段点。'
      },
      {
        step: '02',
        title: '两个核心方程列式',
        detail: '始终抓住 P=Fv（或 P实=Fv）与 F−f=ma；恒加速度段用 F=f+ma 和 v1=P/F；恒功率段用 F=P/v 与 a=(P/v−f)/m。'
      },
      {
        step: '03',
        title: '抓住两个关键速度收尾',
        detail: '转折速度 v1=P/(f+ma) 是阶段分界；最大速度 vm=P/f 由 a=0（F=f）决定，再结合动能定理 Pt−fx=ΔEk 或运动学公式求位移、时间。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-veh-1',
        symbolKey: 'vm',
        title: '把转折速度 v1 当成最大速度',
        detail: 'v1=P/(f+ma) 只是匀加速阶段结束时的速度；之后还有恒功率段把速度继续提升到 vm=P/f，两者不能混用。'
      },
      {
        id: 'pf-veh-2',
        symbolKey: 'f',
        title: '误以为最大速度与质量有关',
        detail: '最大速度由 F=f（a=0）与 P=Fv 得 vm=P/f，与质量 m 无关；质量只影响匀加速段牵引力 F=f+ma 和加速快慢。'
      },
      {
        id: 'pf-veh-3',
        symbolKey: 'P',
        title: '匀加速段把实际功率直接写成额定功率',
        detail: '匀加速阶段实际功率 P实=Fv 随速度线性增长，只有到达 v1 时才等于额定功率 P；此阶段不能列 P=Fv 求牵引力。'
      },
      {
        id: 'pf-veh-4',
        symbolKey: 'v',
        title: '认为恒功率段速度可以达到 vm 后继续增加',
        detail: '恒功率段 v-t 曲线以 vm=P/f 为水平渐近线，速度只能无限接近而不会超过；认为 v 穿过渐近线是典型图像错误。'
      }
    ],
    variants: [
      {
        id: 'var-veh-constpower',
        title: '变式 1：恒功率启动的最大速度',
        sourceTag: '必修二高频基础',
        prompt:
          '质量 m=2000 kg 的机车以额定功率 P=60 kW 恒定功率启动，行驶中受到恒定阻力 f=2000 N。求机车能达到的最大速度 vm，以及达到最大速度时的加速度。',
        options: [
          'vm=30 m/s，达到最大速度后 a=0',
          'vm=20 m/s，达到最大速度后 a=0',
          'vm=30 m/s，达到最大速度后 a=2 m/s²',
          'vm=40 m/s，达到最大速度后 a=0'
        ],
        correctIndex: 0,
        solution:
          '速度最大时加速度为零，牵引力与阻力平衡 F=f=2000 N；由 P=Fv 得 vm=P/f=60000/2000=30 m/s，此时 a=(F−f)/m=0。质量 m 只影响加速过程，不影响最大速度。',
        canvasPreset: { P: 60000, f: 2000, m: 2000, mode: 0 },
        presetLabel: 'P=60 kW, f=2000 N, m=2000 kg, mode=0 恒功率'
      },
      {
        id: 'var-veh-constaccel',
        title: '变式 2：恒加速度启动的转折点',
        sourceTag: '机车启动压轴',
        prompt:
          '质量 m=2000 kg 的机车以 P=80 kW 的额定功率启动，阻力 f=2000 N。若先以 a=2 m/s² 匀加速启动，求匀加速阶段的牵引力 F、功率达到额定值时的转折速度 v1 以及最终最大速度 vm。',
        options: [
          'F=6000 N，v1≈13.3 m/s，vm=40 m/s',
          'F=4000 N，v1=20 m/s，vm=40 m/s',
          'F=6000 N，v1=40 m/s，vm=13.3 m/s',
          'F=8000 N，v1=10 m/s，vm=40 m/s'
        ],
        correctIndex: 0,
        solution:
          '匀加速段牵引力 F=f+ma=2000+2000×2=6000 N；功率达到额定值 P=Fv1 得 v1=P/F=80000/6000≈13.3 m/s；之后转入恒功率段，最终由 F=f 得 vm=P/f=80000/2000=40 m/s。',
        canvasPreset: { P: 80000, f: 2000, m: 2000, mode: 1 },
        presetLabel: 'P=80 kW, f=2000 N, m=2000 kg, mode=1 恒加速度'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第二册 第八章 机械能守恒定律（功率）；必修第一册 第四章 运动和力的关系',
        requirement: 'core',
        note: '人教版在功率一节给出 P=Fv 与机车启动的两种典型过程，是必修二功率综合压轴题的标准模型。'
      },
      'senior-lk': {
        included: true,
        book: '必修第二册 第1章 功和机械能；必修第一册 第5章 牛顿运动定律',
        requirement: 'core',
        note: '鲁科版把机车启动放在功率与牛顿定律综合处，强调 v-t 图与 F-v 图的分段转折点。'
      },
      'senior-yj': {
        included: true,
        book: '必修第二册 第4章 机械能及其守恒定律；必修第一册 第4章 牛顿运动定律',
        requirement: 'core',
        note: '粤教版以「额定功率—实际功率—最大速度」为主线，常结合动能定理考查启动位移。'
      },
      'senior-hk': {
        included: true,
        book: '必修第二册 第4章 机械能；必修第一册 第4章 牛顿运动定律',
        requirement: 'core',
        note: '沪科教版在功率章用双图像突出 vm=P/f 与转折速度 v1 的几何意义，重视过程分析。'
      },
      'senior-jk': {
        included: true,
        book: '必修第二册 第4章 机械能及其守恒定律；必修第一册 第4章 运动和力的关系',
        requirement: 'core',
        note: '教科版以交通工具启动情境探究功率约束，恒加速度与恒功率启动作为综合应用与拓展。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第二册第八章（功率）与必修第一册第四章；五套高中教材均覆盖两种机车启动模型，属功率与牛顿定律交汇的高频压轴'
  }
};

/* ================================================================== *
 * 原子 3：人船模型与反冲
 * Canvas 参数：m1 / m2 / L
 * onHoverSymbol：m1 | m2 | x1 | x2
 * ================================================================== */

const BOAT_RECOIL_ATOM: KnowledgeAtom = {
  id: 'boat-recoil',
  code: 'LAG-SR-14',
  title: '人船模型与反冲：质心不动与位移分配',
  enTitle: 'Person–Boat Recoil Model: Stationary Center of Mass',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1687,
  yearLabel: '1687',
  figureIds: ['archimedes', 'newton', 'lagrange'],
  labId: 'boat-recoil',
  labKind: '2d',
  params: [
    {
      key: 'm1',
      label: '人质量 m₁',
      symbolKey: 'm1',
      role: 'neutral',
      min: 20,
      max: 120,
      step: 1,
      defaultValue: 60,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'm2',
      label: '船质量 m₂',
      symbolKey: 'm2',
      role: 'neutral',
      min: 40,
      max: 300,
      step: 5,
      defaultValue: 120,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'L',
      label: '人相对船位移 L',
      symbolKey: 'L',
      role: 'neutral',
      min: 1.5,
      max: 8,
      step: 0.1,
      defaultValue: 4,
      unit: 'm',
      digits: 1
    }
  ],
  prerequisites: ['momentum', 'momentum-conservation', 'center-of-mass'],
  leadsTo: ['elastic-collision', 'block-plank', 'binary-star-orbit'],
  planetA: {
    l0WonderCaption:
      '人往船头走，船却悄悄往后退——水面那么滑，整个「人＋船」的重心却像被一根看不见的光轴钉在水面上，一动不动。',
    l0PlayPrompt:
      '直接拖动甲板上的小人来回走，看质心静止光轴始终不偏，x₁ 与 x₂ 怎样按质量反比分配，m₁x₁ 始终等于 m₂x₂。',
    l1StoryTitle: '从阿基米德的浮船到「质心不动」',
    l1Narrative:
      '人船模型是动量守恒最优雅的入门题：系统初态静止，水平方向不受外力，因此系统总动量始终为零、系统质心位置保持不变。人在船上从船尾走到船头，人相对船向前走了船长 L，船却向后退了一段；人向前走的对地位移 x₁ 与船后退的对地位移 x₂ 之间满足 m₁x₁=m₂x₂，且 x₁+x₂=L。质量大的一方位移小——这解释了为什么大船几乎不动、小船后退明显，也解释了火箭喷气、火炮反冲、冰面上两人互推后各自后退的共同规律。古人利用浮力造船，阿基米德建立浮力定律；而牛顿第三定律与动量守恒把「人—船—水」系统抽象成一条质心守恒律，成为以后处理二体问题、双星轨道乃至粒子碰撞的统一起点。',
    l2University:
      '设人质量 m₁、船质量 m₂、船长 L，初始静止于静水，忽略水的阻力。系统水平方向合外力为零，动量守恒：m₁v₁−m₂v₂=0（v₁、v₂ 为对地速度大小，方向相反），任意时刻 m₁v₁=m₂v₂。对时间积分或直接由质心定义：x_C=(m₁x₁−m₂x₂)/(m₁+m₂)=常数（相对初始位置），故 m₁x₁=m₂x₂。人沿船从一端走到另一端时，人相对船的位移为 L，几何关系为 x₁+x₂=L，联立得 x₁=m₂L/(m₁+m₂)、x₂=m₁L/(m₁+m₂)；注意人越轻（m₁ 越小）反而对地位移 x₁ 越大。若人走到一半停下，上述关系对任意时刻的位移同样成立（s 为相对位移），船也同步停下。系统动能来自人的生物能：Q=½m₁v₁²+½m₂v₂²，等于内力做功；若人在船上加速/减速，水的阻力与船的惯性力共同作用使质心仍严格静止（无外力时）。若船受水的阻力不可忽略，则需对系统用动量定理加入冲量项，质心会缓慢漂移。',
    l2Equations: [
      {
        label: '系统水平动量守恒',
        latex: 'm_1v_1-m_2v_2=0\\ \\Rightarrow\\ m_1v_1=m_2v_2',
        note: '初态静止、水平方向无外力（忽略水的阻力）；速度均为对地速度，方向相反。'
      },
      {
        label: '质心静止与位移关系',
        latex: 'm_1x_1=m_2x_2,\\qquad \\Delta x_C=\\frac{m_1x_1-m_2x_2}{m_1+m_2}=0',
        note: '对速度关系积分即得位移关系；任意中间时刻都成立，不只是走完全程。'
      },
      {
        label: '人船相对位移几何约束',
        latex: 'x_1+x_2=L\\ \\Rightarrow\\ x_1=\\frac{m_2L}{m_1+m_2},\\qquad x_2=\\frac{m_1L}{m_1+m_2}',
        note: 'L 为人相对船走过的距离（如船长）；人对地位移与质量成反比。'
      },
      {
        label: '反冲能量来源',
        latex: 'Q=\\tfrac{1}{2}m_1v_1^{2}+\\tfrac{1}{2}m_2v_2^{2}',
        note: '系统总动量为零但动能不为零，这部分动能由人做功（生物能）或内部能源提供。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-boat-archimedes',
        title: '浮力让船「几乎无阻力」',
        body: '阿基米德浮力定律说明船漂浮时竖直方向重力与浮力平衡；水平方向若忽略水阻，人与船之间的内力就成为唯一水平作用，系统动量守恒成立。',
        figureId: 'archimedes'
      },
      {
        id: 'sn-boat-newton',
        title: '反冲来自牛顿第三定律',
        body: '人脚蹬船板给船向后的力，船板同时给人向前的力，这对作用力与反作用力使人与船获得相反的速度；质量小的人获得更大速度。',
        figureId: 'newton'
      },
      {
        id: 'sn-boat-lagrange',
        title: '质心坐标：二体问题的第一个约化',
        body: '将系统坐标拆分为质心坐标 X_C 与相对坐标 r，无外力时 X_C 做匀速运动（初始静止则不动）；人船模型正是约化质量思想在中学阶段的雏形。',
        figureId: 'lagrange'
      }
    ],
    limitingCase: {
      title: '船质量远大于人极限：m₂→∞，船退化为固定平台',
      parameterLabel: '船质量 m₂→∞',
      fromEquation: 'x_1=\\frac{m_2L}{m_1+m_2},\\qquad x_2=\\frac{m_1L}{m_1+m_2}',
      toEquation: 'x_1\\to L,\\qquad x_2\\to 0',
      explanation:
        '当船的质量远大于人时，船几乎纹丝不动（x₂→0），人相对船走过的距离几乎全部变成人对地的位移（x₁→L），人船模型退化为「人在固定平台上行走」；反之若人质量远大于船（m₁≫m₂），则 x₁→0、x₂→L，小船被踩得大幅后退，这正是轻舟上壮汉一步能让船退很远的反冲现象。'
    },
    l3Frontier:
      '人船模型背后是「无外力系统质心不动」这一普遍原理，它在航天推进中直接体现为冷气推力器与电推进的动量守恒设计：航天器每次喷射工质，整器质心保持惯性运动，姿态与轨道控制都按 m₁v₁=m₂v₂ 精确配平。在微纳尺度，光镊操纵微球、离子阱中协同冷却离子晶体也遵循同样的质心—相对坐标分离；2024—2026 年软体机器人与可变形无人船研究还把「内部质量块移动改变整体位姿」写进控制算法，用质心不变的约束实现无旋推进与水下静音机动。掌握 m₁x₁=m₂x₂ 与 x₁+x₂=L，正是理解这些真实推进系统的第一块基石。',
    l3References: [
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '第三定律给出作用与反作用的成对性，是人船反冲与动量守恒的力学基础。'
      },
      {
        citation: 'Joseph-Louis Lagrange, Mécanique analytique',
        year: '1788',
        insight: '系统化广义坐标与质心方法，为两体问题约化为质心运动加相对运动提供框架。'
      },
      {
        citation: 'Emmy Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '空间平移对称对应动量守恒，从对称性高度解释无外力系统总动量不变的根源。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '选择性必修第一册 · 动量守恒定律',
    modelTypeTag: '人船反冲 · 质心静止模型',
    plainSummary:
      '系统水平方向无外力且初态静止，则总动量恒为零、系统质心不动：m₁x₁=m₂x₂；又因人相对船走过船长 L，几何上 x₁+x₂=L，联立得 x₁=m₂L/(m₁+m₂)、x₂=m₁L/(m₁+m₂)——人对地位移与质量成反比。',
    livingFormula: {
      id: 'lf-boat-recoil',
      name: '人船模型与反冲活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('m1', 'neutral', 'm_1')}${symTex('x1', 'kinematics', 'x_1')} &= ${symTex('m2', 'neutral', 'm_2')}${symTex('x2', 'kinematics', 'x_2')}\\\\[3pt]`,
        `${symTex('x1', 'kinematics', 'x_1')} + ${symTex('x2', 'kinematics', 'x_2')} &= ${symTex('L', 'neutral', 'L')}\\\\[3pt]`,
        `${symTex('x1', 'kinematics', 'x_1')} &= \\frac{${symTex('m2', 'neutral', 'm_2')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')} + ${symTex('m2', 'neutral', 'm_2')}},\\qquad ${symTex('x2', 'kinematics', 'x_2')} = \\frac{${symTex('m1', 'neutral', 'm_1')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')} + ${symTex('m2', 'neutral', 'm_2')}}\\\\[3pt]`,
        `${symTex('m1', 'neutral', 'm_1')}${symTex('v1', 'kinematics', 'v_1')} &= ${symTex('m2', 'neutral', 'm_2')}${symTex('v2', 'kinematics', 'v_2')}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '水平方向合外力为零（忽略水阻）· 系统初态静止 · 人相对船位移为 L · 人与船视为质点模型',
      symbols: [
        {
          key: 'm1',
          latex: 'm_1',
          name: '人质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: 'm₁ 是人的质量，不是船的质量；x₁ 与 x₂ 的分配比例要用对方质量做分子（x₁∝m₂）。',
          canvasTargetHint: '甲板上小人的 m1 标签、顶部读数与角色命中区'
        },
        {
          key: 'm2',
          latex: 'm_2',
          name: '船质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正',
          examPitfall: '不要把船和水的总质量混入系统；人船模型中系统只包含人与船。',
          canvasTargetHint: '金属船体 m2 标签、顶部读数与船体命中区'
        },
        {
          key: 'L',
          latex: 'L',
          name: '人相对船位移',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '人相对船从船尾走到船头的距离（通常取船长）',
          examPitfall: 'L 是相对位移不是人对地位移；x₁+x₂=L 才成立，不能写成 x₁+x₂ 等于别的量。',
          canvasTargetHint: '船体长度、顶部 L 读数与全程位移预测'
        },
        {
          key: 'x1',
          latex: 'x_1',
          name: '人对地位移',
          unit: 'm',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿人前进方向为正，与船位移方向相反',
          examPitfall: '人对地位移不是船长 L，而是 m₂L/(m₁+m₂)；只有船固定不动（m₂→∞）时才趋于 L。',
          canvasTargetHint: '画布中蓝色 x₁ 双向尺寸线与顶部 x₁ 读数'
        },
        {
          key: 'x2',
          latex: 'x_2',
          name: '船对地位移',
          unit: 'm',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿船后退方向为正（与人位移反向），大小取正',
          examPitfall: '船位移方向与人相反、大小为 m₁L/(m₁+m₂)；不少人误写成 x₂=m₂L/(m₁+m₂)。',
          canvasTargetHint: '画布中青色 x₂ 双向尺寸线与顶部 x₂ 读数'
        },
        {
          key: 'v1',
          latex: 'v_1',
          name: '人对地速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿人前进方向为正',
          examPitfall: '任意时刻 m₁v₁=m₂v₂ 成立；但 v₁ 不是人相对船的速度，相对速度应为 v₁+v₂。',
          canvasTargetHint: '小人移动速度与动量平衡读数面板'
        },
        {
          key: 'v2',
          latex: 'v_2',
          name: '船对地速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '沿船后退方向为正，与人速度反向',
          examPitfall: '船速大小 v₂=m₁v₁/m₂，质量大的船速度很小；这是反冲现象中「重者慢、轻者快」的体现。',
          canvasTargetHint: '船体反冲运动与动量平衡读数面板'
        }
      ],
      derivationChain: [
        {
          id: 'boat-step-1',
          title: '系统动量守恒',
          latex: `${symTex('m1', 'neutral', 'm_1')}${symTex('v1', 'kinematics', 'v_1')} - ${symTex('m2', 'neutral', 'm_2')}${symTex('v2', 'kinematics', 'v_2')} = 0`,
          condition: '水平方向无外力（忽略水阻），系统初态静止',
          cueWords: ['反冲', '人船', '动量守恒'],
          explanation: '人与船之间的作用力是内力，系统总动量始终为零，人与船速度方向相反、动量大小相等。'
        },
        {
          id: 'boat-step-2',
          parentId: 'boat-step-1',
          title: '积分得位移关系与质心不动',
          latex: `${symTex('m1', 'neutral', 'm_1')}${symTex('x1', 'kinematics', 'x_1')} = ${symTex('m2', 'neutral', 'm_2')}${symTex('x2', 'kinematics', 'x_2')}`,
          condition: '对任意时间区间动量关系积分，初态位移均为零',
          cueWords: ['质心不动', '位移分配', 'm1x1=m2x2'],
          explanation: '由 m₁v₁=m₂v₂ 对时间累积，或直接由系统质心位置不变，即得位移乘积相等。'
        },
        {
          id: 'boat-step-3',
          parentId: 'boat-step-2',
          title: '写人船相对位移几何约束',
          latex: `${symTex('x1', 'kinematics', 'x_1')} + ${symTex('x2', 'kinematics', 'x_2')} = ${symTex('L', 'neutral', 'L')}`,
          condition: '人从船一端走到另一端，相对船走过船长 L',
          cueWords: ['船长', '相对位移', '几何关系'],
          explanation: '人对地向前走 x₁、船对地向后退 x₂，两者之和恰为人相对船走过的距离 L。'
        },
        {
          id: 'boat-step-4',
          parentId: 'boat-step-3',
          title: '联立解出 x1、x2',
          latex: `${symTex('x1', 'kinematics', 'x_1')} = \\frac{${symTex('m2', 'neutral', 'm_2')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')}},\\qquad ${symTex('x2', 'kinematics', 'x_2')} = \\frac{${symTex('m1', 'neutral', 'm_1')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')}}`,
          condition: 'm₁+m₂ 为系统总质量；比例关系 x₁:x₂=m₂:m₁',
          cueWords: ['求位移', '质量反比'],
          explanation: '把 x₂=L−x₁ 代入 m₁x₁=m₂x₂ 解一元一次方程，得到位移与对方质量成正比、与总质量成反比。'
        },
        {
          id: 'boat-step-5',
          parentId: 'boat-step-4',
          title: '任意中间时刻同样成立',
          latex: `${symTex('m1', 'neutral', 'm_1')}${symTex('x1', 'kinematics', 'x_1')} = ${symTex('m2', 'neutral', 'm_2')}${symTex('x2', 'kinematics', 'x_2')} = \\frac{${symTex('m1', 'neutral', 'm_1')}${symTex('m2', 'neutral', 'm_2')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')}}`,
          condition: '人走到任意相对位置 sL（0≤s≤1）时同样适用',
          cueWords: ['中间时刻', '停下来', '任意位置'],
          explanation: '动量守恒每时每刻成立，位移分配比例恒定；人停下时船也同时停下，关系仍满足。'
        }
      ],
      causalRules: [
        {
          paramKey: 'm1',
          effects: {
            m1: 'up',
            x1: 'down',
            x2: 'up',
            L: 'invariant',
            m2: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '人质量 m1 增大：总质量增大使 x1=m2L/(m1+m2) 减小、船后退位移 x2=m1L/(m1+m2) 增大；人对地的位移反而更小（但动量乘积 m1x1 仍等于 m2x2）。'
              : '人质量 m1 减小：人变轻，x1 增大、x2 减小，人几乎走完全程而船微退，趋近固定平台极限。'
        },
        {
          paramKey: 'm2',
          effects: {
            m2: 'up',
            x1: 'up',
            x2: 'down',
            L: 'invariant',
            m1: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '船质量 m2 增大：船更「稳」，后退位移 x2 减小，人对地位移 x1 增大并趋近 L。'
              : '船质量 m2 减小：轻舟易退，x2 增大、x1 减小，反冲更明显。'
        },
        {
          paramKey: 'L',
          effects: {
            L: 'up',
            x1: 'up',
            x2: 'up',
            m1: 'invariant',
            m2: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '相对位移 L 增大：x1 与 x2 按同一比例增大，但两者之比 x1:x2=m2:m1 保持不变。'
              : '相对位移 L 减小：x1、x2 同比例减小，质心仍保持静止。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '判动量守恒与质心不动',
        detail: '确认系统初态静止、水平方向合外力为零（忽略水阻/地面摩擦），写出 m₁v₁=m₂v₂ 与任意时刻 m₁x₁=m₂x₂。'
      },
      {
        step: '02',
        title: '找相对位移几何关系',
        detail: '根据人相对船走过船长 L（或相对位移 L），列 x₁+x₂=L；注意方向相反、位移大小相加。'
      },
      {
        step: '03',
        title: '按质量反比分配位移',
        detail: '解出 x₁=m₂L/(m₁+m₂)、x₂=m₁L/(m₁+m₂)；若求质量或船长则反解，若中途停下则把 L 换成当前相对位移 sL。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-boat-1',
        symbolKey: 'x1',
        title: '把船长 L 直接当成人的对地位移',
        detail: '人对地位移 x₁=m₂L/(m₁+m₂)，只有船质量远大于人时才近似等于 L；船会后退，人与船的位移之和才是 L。'
      },
      {
        id: 'pf-boat-2',
        symbolKey: 'x2',
        title: '位移分配比例写反',
        detail: 'x₁:x₂=m₂:m₁ 与质量成反比；轻的人位移大、重的船位移小。记成 x₂=m₂L/(总质量) 会导致结果荒谬（船比人还重却退得更多）。'
      },
      {
        id: 'pf-boat-3',
        symbolKey: 'm1',
        title: '把船质量与水的质量混进系统',
        detail: '人船模型的系统只含人与船，水只提供浮力与（可忽略的）阻力；若水阻力不可忽略则动量不守恒，需另用动量定理。'
      },
      {
        id: 'pf-boat-4',
        symbolKey: 'L',
        title: '忽略方向与矢量符号',
        detail: '动量守恒是矢量式：人与船速度方向相反，m₁v₁−m₂v₂=0；写位移关系时也要注意一正一负，大小相加等于 L。'
      }
    ],
    variants: [
      {
        id: 'var-boat-basic',
        title: '变式 1：人从船尾走到船头的位移分配',
        sourceTag: '动量守恒高频',
        prompt:
          '质量为 m₁=60 kg 的人站在质量为 m₂=120 kg、长为 L=4 m 的静止小船船尾，忽略水的阻力。人从船尾走到船头停下，求人对地位移 x₁ 和船对地位移 x₂。',
        options: [
          'x₁≈2.67 m，x₂≈1.33 m',
          'x₁≈1.33 m，x₂≈2.67 m',
          'x₁=4 m，x₂=0 m',
          'x₁≈2 m，x₂=2 m'
        ],
        correctIndex: 0,
        solution:
          '由 m₁x₁=m₂x₂ 与 x₁+x₂=L=4 m 得 x₁=m₂L/(m₁+m₂)=120×4/180=8/3≈2.67 m，x₂=m₁L/(m₁+m₂)=60×4/180=4/3≈1.33 m。验证：m₁x₁=60×2.67=160，m₂x₂=120×1.33=160，质心不动。',
        canvasPreset: { m1: 60, m2: 120, L: 4 },
        presetLabel: 'm1=60 kg, m2=120 kg, L=4 m'
      },
      {
        id: 'var-boat-light',
        title: '变式 2：轻人重船的极限情形',
        sourceTag: '人船模型变式',
        prompt:
          '质量为 m₁=50 kg 的人站在质量为 m₂=200 kg、长为 L=6 m 的静止小船上，从船尾走到船头，忽略水阻。求人对地位移与船后退位移。',
        options: [
          '人对地位移 4.8 m，船后退 1.2 m',
          '人对地位移 1.2 m，船后退 4.8 m',
          '人对地位移 6 m，船后退 0 m',
          '人对地位移 3 m，船后退 3 m'
        ],
        correctIndex: 0,
        solution:
          'x₁=m₂L/(m₁+m₂)=200×6/250=4.8 m；x₂=m₁L/(m₁+m₂)=50×6/250=1.2 m；验证 m₁x₁=50×4.8=240 kg·m，m₂x₂=200×1.2=240 kg·m，且 x₁+x₂=6 m=L。',
        canvasPreset: { m1: 50, m2: 200, L: 6 },
        presetLabel: 'm1=50 kg, m2=200 kg, L=6 m'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '选择性必修第一册 第一章 动量守恒定律（反冲现象）',
        requirement: 'core',
        note: '人教版在动量守恒定律章以「人船模型」与反冲现象呈现质心不动与位移分配，是动量守恒的经典应用。'
      },
      'senior-lk': {
        included: true,
        book: '选择性必修第一册 第1章 动量及其守恒定律',
        requirement: 'core',
        note: '鲁科版在动量守恒应用中专门讨论反冲与人船模型，强调任意时刻位移关系。'
      },
      'senior-yj': {
        included: true,
        book: '选择性必修第一册 第1章 动量',
        requirement: 'core',
        note: '粤教版以「系统质心位置不变」统摄人船、反冲与爆炸模型，注重位移分配比例推导。'
      },
      'senior-hk': {
        included: true,
        book: '选择性必修第一册 第1章 动量',
        requirement: 'core',
        note: '沪科教版通过人船情境引出动量守恒与质心静止，配合反冲火箭实例训练建模。'
      },
      'senior-jk': {
        included: true,
        book: '选择性必修第一册 第1章 动量守恒定律',
        requirement: 'core',
        note: '教科版在动量守恒章末设置人船反冲综合题，强调相对位移与对地位移的区分。'
      }
    },
    defaultBookSummary:
      '高中人教版选择性必修第一册第一章；五套高中教材均在动量守恒章节覆盖人船模型与反冲现象，属常考小综合模型'
  }
};

/* ================================================================== *
 * 原子 4：双星系统天体模型
 * Canvas 参数：m1 / m2 / L
 * onHoverSymbol：m1 | m2 | r1 | r2 | T
 * ================================================================== */

const BINARY_STAR_ATOM: KnowledgeAtom = {
  id: 'binary-star-orbit',
  code: 'LAG-SR-15',
  title: '双星系统：同周期共质心圆周运动',
  enTitle: 'Binary Star System: Co-orbital Motion about the Barycenter',
  era: 'classical-gold',
  domain: 'relativity-gravity',
  year: 1804,
  yearLabel: '1804',
  figureIds: ['kepler', 'newton', 'einstein'],
  labId: 'binary-star-orbit',
  labKind: '2d',
  params: [
    {
      key: 'm1',
      label: '恒星 1 质量 m₁',
      symbolKey: 'm1',
      role: 'neutral',
      min: 0.5,
      max: 20,
      step: 0.5,
      defaultValue: 4,
      unit: '×10³⁰ kg',
      digits: 1
    },
    {
      key: 'm2',
      label: '恒星 2 质量 m₂',
      symbolKey: 'm2',
      role: 'neutral',
      min: 0.5,
      max: 20,
      step: 0.5,
      defaultValue: 2,
      unit: '×10³⁰ kg',
      digits: 1
    },
    {
      key: 'L',
      label: '双星间距 L',
      symbolKey: 'L',
      role: 'neutral',
      min: 0.8,
      max: 8,
      step: 0.1,
      defaultValue: 3,
      unit: '×10¹¹ m',
      digits: 1
    }
  ],
  prerequisites: ['circular-motion', 'gravitation', 'kepler-laws'],
  leadsTo: ['orbital-transfer', 'binary-gw-3d', 'double-slit-quantum'],
  planetA: {
    l0WonderCaption:
      '两颗恒星被同一根看不见的引力绳牵着，绕着它们之间的空点 O 跳双人舞——质量大的星步子小，质量小的星步子大，但永远面对面、绕一圈花的时间完全相同。',
    l0PlayPrompt:
      '拖一拖 m₁、m₂、L，看轨道半径 r₁、r₂ 与周期 T 怎么变，注意两星始终分居质心 O 两侧、r₁:r₂=m₂:m₁。',
    l1StoryTitle: '从开普勒椭圆到赫歇尔的「双星」',
    l1Narrative:
      '1609—1619 年开普勒根据第谷的观测总结出行星运动三定律，1687 年牛顿用万有引力定律统一解释了行星绕日运动。1804 年威廉·赫歇尔系统发现并编目大量双星，后来人们确认其中许多是彼此绕转的物理双星：它们不是一颗绕另一颗转，而是两颗都绕共同质心 O 做同周期圆周运动。由于引力是内力、系统无外力，双星质心静止或匀速直线运动；而万有引力大小相等，因此轨道半径反比于质量——重星靠近质心、轻星在外侧。这个模型是万有引力定律与圆周运动规律最凝练的交汇，也是今天利用双谱食双星测定恒星质量、用引力波探测双致密星并合的物理起点。',
    l2University:
      '设两星质量 m₁、m₂，间距 L，绕共同质心 O 做匀速圆周运动，共用角速度 ω、周期 T。万有引力为彼此提供向心力：Gm₁m₂/L²=m₁ω²r₁=m₂ω²r₂，两式相除得 m₁r₁=m₂r₂，即 r₁:r₂=m₂:m₁；结合几何约束 r₁+r₂=L 得 r₁=m₂L/(m₁+m₂)、r₂=m₁L/(m₁+m₂)。将 r₁ 代入得 ω²=G(m₁+m₂)/L³，周期 T=2π/ω=2π√[L³/(G(m₁+m₂))]。这与开普勒第三定律形式一致：把 m₁+m₂ 换成中心天体质量即得行星绕日公式。注意两星间距 L 不是任一星的轨道半径；且两星向心加速度、线速度大小不同（v₁=ωr₁、v₂=ωr₂，反比于质量），但角速度与周期相同。用约化质量表述：两体相对运动等效为约化质量 μ=m₁m₂/(m₁+m₂) 在中心势 −Gm₁m₂/L 中运动。若考虑广义相对论，双星辐射引力波会使轨道缓慢收缩、周期变化（Hulse–Taylor 脉冲双星是首个间接证据）；椭圆轨道双星还可用开普勒第三定律的推广形式 a³/T²=G(m₁+m₂)/(4π²)。',
    l2Equations: [
      {
        label: '共同的向心力与半径反比',
        latex: '\\frac{Gm_1m_2}{L^{2}}=m_1\\omega^{2}r_1=m_2\\omega^{2}r_2\\ \\Rightarrow\\ m_1r_1=m_2r_2',
        note: '引力是相互作用力，两星向心力大小相等；角速度 ω 相同是「同周期」的数学体现。'
      },
      {
        label: '半径与间距的分配',
        latex: 'r_1=\\frac{m_2L}{m_1+m_2},\\qquad r_2=\\frac{m_1L}{m_1+m_2},\\qquad r_1+r_2=L',
        note: '质量大的恒星轨道半径小；间距 L 必须在两星之间分配，不能对任一颗星直接代 L。'
      },
      {
        label: '角速度与周期',
        latex: '\\omega=\\sqrt{\\frac{G(m_1+m_2)}{L^{3}}},\\qquad T=\\frac{2\\pi}{\\omega}=2\\pi\\sqrt{\\frac{L^{3}}{G(m_1+m_2)}}',
        note: '周期只依赖总质量 m₁+m₂ 与间距 L；若质量比改变但总质量不变，周期不变而半径重新分配。'
      },
      {
        label: '线速度与引力波损失（拓展）',
        latex: 'v_1=\\omega r_1=\\frac{m_2}{m_1+m_2}\\sqrt{\\frac{G(m_1+m_2)}{L}},\\qquad \\dot E_{\\rm GW}=-\\frac{32}{5}\\frac{G^{4}}{c^{5}}\\frac{m_1^{2}m_2^{2}(m_1+m_2)}{L^{5}}',
        note: '两星线速度也反比于质量；广义相对论下系统辐射引力波导致轨道缓慢衰减（中学仅作拓展了解）。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-binary-kepler',
        title: '开普勒第三定律的推广',
        body: '行星绕太阳时中心天体质量远大于行星，r≈L；双星模型中必须用总质量 m₁+m₂ 替代中心天体质量，公式 a³/T²=G(m₁+m₂)/(4π²) 才普适。',
        figureId: 'kepler'
      },
      {
        id: 'sn-binary-newton',
        title: '万有引力提供向心力的双向性',
        body: '牛顿第三定律保证两星受到的引力大小相等、方向相反，因此两星向心力大小相同；但质量不同导致向心加速度与轨道半径不同。',
        figureId: 'newton'
      },
      {
        id: 'sn-binary-einstein',
        title: '从双星到引力波',
        body: '爱因斯坦广义相对论预言加速运动的质量会辐射引力波；1974 年 Hulse–Taylor 脉冲双星轨道周期衰减与预言吻合，2015 年 LIGO 直接探测到双黑洞并合引力波。',
        figureId: 'einstein'
      }
    ],
    limitingCase: {
      title: '一星极重极限：m₁≫m₂，退化为行星绕固定恒星',
      parameterLabel: 'm₁≫m₂（中心天体极限）',
      fromEquation: 'r_1=\\frac{m_2L}{m_1+m_2},\\quad r_2=\\frac{m_1L}{m_1+m_2},\\quad T=2\\pi\\sqrt{\\frac{L^3}{G(m_1+m_2)}}',
      toEquation: 'r_1\\to 0,\\quad r_2\\to L,\\quad T\\to 2\\pi\\sqrt{\\frac{L^3}{Gm_1}}',
      explanation:
        '当 m₁ 远大于 m₂ 时，质心 O 几乎落在 m₁ 中心：r₁→0（重星几乎不动），r₂→L（轻星以间距 L 绕重星公转），周期公式退化为开普勒第三定律 T=2π√(L³/(Gm₁))，即中学常见的「行星绕中心天体」模型。反之质量相近时两星轨道半径相近，质心位于两星连线的中点附近。'
    },
    l3Frontier:
      '双星系统是当代天体物理最重要的「引力实验室」。2024—2026 年，LIGO–Virgo–KAGRA 观测网持续更新双中子星/双黑洞并合事件目录，通过引力波「啁啾」信号反演质量与轨道演化；Gaia 空间望远镜则用天体测量法精确测定数千万颗双星的轨道与视差，结合双谱食双星可把恒星质量—半径关系标定到百分之一量级。另外，带行星的环双星系统（如开普勒-16b）在双星「两个太阳」的潮汐与进动环境中形成独特气候与轨道动力学；脉冲双星测时还被用于检验广义相对论强场效应与寻找纳赫兹引力波背景。双星模型中「同周期、共质心、半径反比于质量」的三条结论，正是通向这些前沿研究的最简洁入口。',
    l3References: [
      {
        citation: 'Johannes Kepler, Astronomia nova / Harmonices Mundi',
        year: '1609',
        insight: '提出行星运动定律，第三定律为双星周期—间距关系提供经验原型。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '万有引力定律与运动定律统一解释开普勒定律，奠定双星动力学基础。'
      },
      {
        citation: 'B. P. Abbott et al. (LIGO Scientific Collaboration and Virgo Collaboration), Observation of Gravitational Waves from a Binary Black Hole Merger',
        year: '2016',
        insight: '首次直接探测双黑洞并合引力波，证实双致密星轨道演化的广义相对论预言。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第二册 · 万有引力与宇宙航行',
    modelTypeTag: '双星系统 · 共质心圆周运动模型',
    plainSummary:
      '两颗星绕共同质心 O 做同周期圆周运动，彼此万有引力提供向心力：Gm₁m₂/L²=m₁ω²r₁=m₂ω²r₂，故 r₁:r₂=m₂:m₁ 且 r₁+r₂=L；周期 T=2π√(L³/(G(m₁+m₂)))，间距 L 不能直接当成某一颗星的轨道半径。',
    livingFormula: {
      id: 'lf-binary-star',
      name: '双星系统活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('r1', 'kinematics', 'r_1')} &= \\frac{${symTex('m2', 'neutral', 'm_2')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')}},\\qquad ${symTex('r2', 'kinematics', 'r_2')} = \\frac{${symTex('m1', 'neutral', 'm_1')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')}},\\qquad ${symTex('r1', 'kinematics', 'r_1')}+${symTex('r2', 'kinematics', 'r_2')}=${symTex('L', 'neutral', 'L')}\\\\[3pt]`,
        `${symTex('m1', 'neutral', 'm_1')}${symTex('r1', 'kinematics', 'r_1')} &= ${symTex('m2', 'neutral', 'm_2')}${symTex('r2', 'kinematics', 'r_2')}\\\\[3pt]`,
        `\\frac{${symTex('G', 'neutral', 'G')}${symTex('m1', 'neutral', 'm_1')}${symTex('m2', 'neutral', 'm_2')}}{${symTex('L', 'neutral', 'L')}^{2}} &= ${symTex('m1', 'neutral', 'm_1')}${symTex('omega', 'kinematics', '\\omega')}^{2}${symTex('r1', 'kinematics', 'r_1')} = ${symTex('m2', 'neutral', 'm_2')}${symTex('omega', 'kinematics', '\\omega')}^{2}${symTex('r2', 'kinematics', 'r_2')}\\\\[3pt]`,
        `${symTex('T', 'kinematics', 'T')} &= \\frac{2\\pi}{${symTex('omega', 'kinematics', '\\omega')}} = 2\\pi\\sqrt{\\frac{${symTex('L', 'neutral', 'L')}^{3}}{${symTex('G', 'neutral', 'G')}(${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})}}`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '双星仅受彼此万有引力 · 忽略其他天体与自转 · 绕共同质心做匀速圆周运动 · 两星周期与角速度相同',
      symbols: [
        {
          key: 'm1',
          latex: 'm_1',
          name: '恒星 1 质量',
          unit: '×10³⁰ kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正，画布以 10³⁰ kg 为单位',
          examPitfall: 'm₁ 与 m₂ 在向心力方程中地位对称，但轨道半径要交叉分配：r₁ 与 m₁ 成反比、与 m₂ 成正比。',
          canvasTargetHint: '恒星 1 质量标签 m1、顶部读数与发光星体命中区'
        },
        {
          key: 'm2',
          latex: 'm_2',
          name: '恒星 2 质量',
          unit: '×10³⁰ kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '质量恒正，画布以 10³⁰ kg 为单位',
          examPitfall: '双星周期公式里是总质量 m₁+m₂，不是单颗星质量；求周期时不要漏加。',
          canvasTargetHint: '恒星 2 质量标签 m2、顶部读数与发光星体命中区'
        },
        {
          key: 'L',
          latex: 'L',
          name: '双星间距',
          unit: '×10¹¹ m',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '两星中心间距离，恒正',
          examPitfall: 'L 是两星间距而非轨道半径；向心力公式用 L，求 r₁、r₂ 时必须按质量反比分配 L。',
          canvasTargetHint: '双星间引力连线、r1/r2 尺寸线与顶部 L 读数'
        },
        {
          key: 'r1',
          latex: 'r_1',
          name: '恒星 1 轨道半径',
          unit: '×10¹¹ m',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '恒星 1 到质心 O 的距离',
          examPitfall: 'r₁=m₂L/(m₁+m₂)，质量更大的星半径更小；不要写成 r₁=m₁L/(m₁+m₂)。',
          canvasTargetHint: '质心 O 到恒星 1 的 r1 尺寸线、标签与顶部读数'
        },
        {
          key: 'r2',
          latex: 'r_2',
          name: '恒星 2 轨道半径',
          unit: '×10¹¹ m',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '恒星 2 到质心 O 的距离',
          examPitfall: 'r₁+r₂=L 必须同时满足；两星角速度相同但线速度 v=ωr 不同。',
          canvasTargetHint: '质心 O 到恒星 2 的 r2 尺寸线、标签与顶部读数'
        },
        {
          key: 'T',
          latex: 'T',
          name: '双星公转周期',
          unit: 'd（天）',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '两星相同，T=2π/ω',
          examPitfall: '周期只由总质量与间距决定；若把 L 误当某星半径代入 T=2π√(r³/(GM)) 会得到错误结果。',
          canvasTargetHint: '顶部 T 周期读数与双星同步绕转动画'
        },
        {
          key: 'G',
          latex: 'G',
          name: '万有引力常量',
          unit: 'N·m²/kg²',
          vectorType: 'constant',
          role: 'neutral',
          signConvention: 'G≈6.674×10⁻¹¹ N·m²/kg²',
          examPitfall: '代入时注意画布质量单位是 10³⁰ kg、长度单位是 10¹¹ m，需要换算为国际单位或统一用比例式。',
          canvasTargetHint: '引力连线与万有引力方程'
        },
        {
          key: 'omega',
          latex: '\\omega',
          name: '公转角速度',
          unit: 'rad/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '两星绕质心同向同角速度转动',
          examPitfall: '两星角速度相等（同周期），不能认为质量大的星角速度更小；线速度才不同。',
          canvasTargetHint: '双星轨道圆环、尾迹与同步旋转动画'
        }
      ],
      derivationChain: [
        {
          id: 'bin-step-1',
          title: '万有引力提供两星向心力',
          latex: `\\frac{${symTex('G', 'neutral', 'G')}${symTex('m1', 'neutral', 'm_1')}${symTex('m2', 'neutral', 'm_2')}}{${symTex('L', 'neutral', 'L')}^{2}} = ${symTex('m1', 'neutral', 'm_1')}${symTex('omega', 'kinematics', '\\omega')}^{2}${symTex('r1', 'kinematics', 'r_1')} = ${symTex('m2', 'neutral', 'm_2')}${symTex('omega', 'kinematics', '\\omega')}^{2}${symTex('r2', 'kinematics', 'r_2')}`,
          condition: '两星绕共同质心做匀速圆周运动，引力沿两星连线',
          cueWords: ['双星', '向心力', '万有引力'],
          explanation: '两星彼此引力大小相等，各自作为向心力；因为同周期，角速度 ω 相同。'
        },
        {
          id: 'bin-step-2',
          parentId: 'bin-step-1',
          title: '半径反比于质量',
          latex: `${symTex('m1', 'neutral', 'm_1')}${symTex('r1', 'kinematics', 'r_1')} = ${symTex('m2', 'neutral', 'm_2')}${symTex('r2', 'kinematics', 'r_2')}\\ \\Rightarrow\\ \\frac{${symTex('r1', 'kinematics', 'r_1')}}{${symTex('r2', 'kinematics', 'r_2')}} = \\frac{${symTex('m2', 'neutral', 'm_2')}}{${symTex('m1', 'neutral', 'm_1')}}`,
          condition: 'ω²≠0，两边约去公共角速度平方',
          cueWords: ['半径反比', '质量大半径小', 'r1/r2'],
          explanation: '向心力大小相等，质量越大所需向心加速度越小，因此轨道半径越小。'
        },
        {
          id: 'bin-step-3',
          parentId: 'bin-step-2',
          title: '结合间距求各自半径',
          latex: `${symTex('r1', 'kinematics', 'r_1')}+${symTex('r2', 'kinematics', 'r_2')} = ${symTex('L', 'neutral', 'L')}\\ \\Rightarrow\\ ${symTex('r1', 'kinematics', 'r_1')}=\\frac{${symTex('m2', 'neutral', 'm_2')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')}},\\ ${symTex('r2', 'kinematics', 'r_2')}=\\frac{${symTex('m1', 'neutral', 'm_1')}${symTex('L', 'neutral', 'L')}}{${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')}}`,
          condition: '质心位于两星连线上，两星分居质心两侧，r₁+r₂=L',
          cueWords: ['求半径', '分居两侧', '总质量'],
          explanation: '联立比例式与几何和式，按总质量分配 L，分子取对方质量。'
        },
        {
          id: 'bin-step-4',
          parentId: 'bin-step-3',
          title: '求角速度 ω',
          latex: `${symTex('omega', 'kinematics', '\\omega')}^{2} = \\frac{${symTex('G', 'neutral', 'G')}(${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})}{${symTex('L', 'neutral', 'L')}^{3}}`,
          condition: '将 r₁=m₂L/(m₁+m₂) 代入万有引力向心力方程',
          cueWords: ['角速度', 'ω 多大'],
          explanation: '代入后质量比消去，只剩总质量与间距 L 的三次方，说明 ω 只由总质量与间距决定。'
        },
        {
          id: 'bin-step-5',
          parentId: 'bin-step-4',
          title: '周期公式与开普勒推广',
          latex: `${symTex('T', 'kinematics', 'T')} = 2\\pi\\sqrt{\\frac{${symTex('L', 'neutral', 'L')}^{3}}{${symTex('G', 'neutral', 'G')}(${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})}},\\qquad \\frac{${symTex('L', 'neutral', 'L')}^{3}}{${symTex('T', 'kinematics', 'T')}^{2}} = \\frac{${symTex('G', 'neutral', 'G')}(${symTex('m1', 'neutral', 'm_1')}+${symTex('m2', 'neutral', 'm_2')})}{4\\pi^{2}}`,
          condition: '两星做匀速圆周运动，T=2π/ω',
          cueWords: ['周期', 'T 多大', '开普勒第三定律'],
          explanation: 'T=2π/ω 直接得周期；与行星绕日公式对比可知中心天体质量被总质量替代。'
        }
      ],
      causalRules: [
        {
          paramKey: 'm1',
          effects: {
            m1: 'up',
            r1: 'down',
            r2: 'up',
            T: 'down',
            omega: 'up',
            L: 'invariant',
            m2: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm1 增大：总质量增大使 ω 增大、周期 T 减小；质心向恒星 1 靠近，r1 减小、r2 增大（半径反比于质量）。'
              : 'm1 减小：总质量减小使 ω 减小、T 增大；质心向恒星 2 移动，r1 增大、r2 减小。'
        },
        {
          paramKey: 'm2',
          effects: {
            m2: 'up',
            r1: 'up',
            r2: 'down',
            T: 'down',
            omega: 'up',
            L: 'invariant',
            m1: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? 'm2 增大：总质量增大使 T 减小、ω 增大；质心向恒星 2 靠近，r2 减小、r1 增大。'
              : 'm2 减小：总质量减小使 T 增大、ω 减小；r2 增大、r1 减小。'
        },
        {
          paramKey: 'L',
          effects: {
            L: 'up',
            r1: 'up',
            r2: 'up',
            T: 'up',
            omega: 'down',
            m1: 'invariant',
            m2: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '间距 L 增大：r1、r2 按比例增大，周期 T 按 L^{3/2} 增大，角速度 ω 减小，两星公转变慢。'
              : '间距 L 减小：r1、r2 同比例减小，T 按 L^{3/2} 减小，ω 增大，公转变快。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '认准共同质心与同周期',
        detail: '双星绕共同质心 O 转动，ω、T 相同；引力大小为 Gm₁m₂/L²，分别等于 m₁ω²r₁ 与 m₂ω²r₂。'
      },
      {
        step: '02',
        title: '先分配半径再求周期',
        detail: '由 m₁r₁=m₂r₂ 与 r₁+r₂=L 得 r₁=m₂L/(m₁+m₂)、r₂=m₁L/(m₁+m₂)；再代 ω²=G(m₁+m₂)/L³ 或 T=2π√(L³/(G(m₁+m₂)))。'
      },
      {
        step: '03',
        title: '区分间距、半径与总质量',
        detail: '向心力公式用 L，向心加速度用各自半径 r₁、r₂；周期只依赖总质量与 L，与质量如何分配无关（总质量不变时）。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-bin-1',
        symbolKey: 'L',
        title: '把双星间距 L 当成某颗星的轨道半径',
        detail: '两星分居质心两侧，r₁+r₂=L；只有 m₂≫m₁ 时 r₁ 才近似为 L，一般情况必须按质量反比分配。'
      },
      {
        id: 'pf-bin-2',
        symbolKey: 'r1',
        title: '半径分配与质量成正比',
        detail: '由 m₁r₁=m₂r₂ 知 r₁ 与 m₂ 成正比、与 m₁ 成反比；重星半径小、轻星半径大，写反是最常见失分点。'
      },
      {
        id: 'pf-bin-3',
        symbolKey: 'T',
        title: '周期公式漏掉总质量或误用单星质量',
        detail: 'T=2π√(L³/(G(m₁+m₂)))，分母是两星质量之和；若误用 m₁ 或 m₂ 单个质量会得到错误周期。'
      },
      {
        id: 'pf-bin-4',
        symbolKey: 'omega',
        title: '认为两星角速度不同',
        detail: '双星保持连线过质心、面对面同步转动，角速度与周期必然相同；不同的是轨道半径与线速度（v=ωr）。'
      }
    ],
    variants: [
      {
        id: 'var-bin-basic',
        title: '变式 1：双星半径分配与周期',
        sourceTag: '万有引力高频压轴',
        prompt:
          '双星系统中恒星 1 质量 m₁=4×10³⁰ kg，恒星 2 质量 m₂=2×10³⁰ kg，两星间距 L=3×10¹¹ m，取 G=6.674×10⁻¹¹ N·m²/kg²。求两星轨道半径 r₁、r₂ 及公转周期 T（结果换算为天）。',
        options: [
          'r₁=1.0×10¹¹ m，r₂=2.0×10¹¹ m，T≈597 天',
          'r₁=2.0×10¹¹ m，r₂=1.0×10¹¹ m，T≈597 天',
          'r₁=1.0×10¹¹ m，r₂=2.0×10¹¹ m，T≈301 天',
          'r₁=1.0×10¹¹ m，r₂=2.0×10¹¹ m，T≈1492 天'
        ],
        correctIndex: 0,
        solution:
          '由 r₁:r₂=m₂:m₁=2:4=1:2 且 r₁+r₂=L=3×10¹¹ m 得 r₁=1.0×10¹¹ m、r₂=2.0×10¹¹ m。总质量 M=6×10³⁰ kg；T=2π√(L³/(GM))，L³=2.7×10³⁴ m³，GM=4.0044×10²⁰，T≈5.16×10⁷ s≈597 天。',
        canvasPreset: { m1: 4, m2: 2, L: 3 },
        presetLabel: 'm1=4×10³⁰ kg, m2=2×10³⁰ kg, L=3×10¹¹ m'
      },
      {
        id: 'var-bin-massratio',
        title: '变式 2：质量比改变后的半径与周期',
        sourceTag: '双星模型变式',
        prompt:
          '另一双星系统 m₁=6×10³⁰ kg、m₂=2×10³⁰ kg，间距 L=4×10¹¹ m。求 r₁、r₂ 与公转周期 T（G=6.674×10⁻¹¹ N·m²/kg²，结果换算为天）。',
        options: [
          'r₁=1.0×10¹¹ m，r₂=3.0×10¹¹ m，T≈796 天',
          'r₁=3.0×10¹¹ m，r₂=1.0×10¹¹ m，T≈796 天',
          'r₁=1.0×10¹¹ m，r₂=3.0×10¹¹ m，T≈1130 天',
          'r₁=2.0×10¹¹ m，r₂=2.0×10¹¹ m，T≈796 天'
        ],
        correctIndex: 0,
        solution:
          'r₁=r₂=m₂:m₁=2:6=1:3，总和 4×10¹¹ m，故 r₁=1.0×10¹¹ m、r₂=3.0×10¹¹ m。总质量 8×10³⁰ kg；L³=6.4×10³⁴ m³，GM=5.3392×10²⁰，T=2π√(6.4×10³⁴/5.3392×10²⁰)≈6.88×10⁷ s≈796 天。',
        canvasPreset: { m1: 6, m2: 2, L: 4 },
        presetLabel: 'm1=6×10³⁰ kg, m2=2×10³⁰ kg, L=4×10¹¹ m'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第二册 第七章 万有引力与宇宙航行',
        requirement: 'core',
        note: '人教版在万有引力定律的应用中设专题讨论双星系统，强调共同质心、同周期与半径反比于质量。'
      },
      'senior-lk': {
        included: true,
        book: '必修第二册 第4章 万有引力定律及航天',
        requirement: 'core',
        note: '鲁科版把双星作为万有引力与圆周运动综合的拓展模型，常与开普勒第三定律对比。'
      },
      'senior-yj': {
        included: true,
        book: '必修第二册 第3章 万有引力定律',
        requirement: 'core',
        note: '粤教版在万有引力应用中安排双星专题，重视 r1+r2=L 的几何分配。'
      },
      'senior-hk': {
        included: true,
        book: '必修第二册 第4章 万有引力与航天',
        requirement: 'core',
        note: '沪科教版以多星系统对比（双星、三星）突出共同质心与周期关系。'
      },
      'senior-jk': {
        included: true,
        book: '必修第二册 第4章 万有引力与航天',
        requirement: 'core',
        note: '教科版在万有引力与宇宙航行章末设置双星综合题，训练用总质量替代中心天体质量。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第二册第七章；五套高中教材均在万有引力与航天部分覆盖双星模型，属引力与圆周运动交汇的高频压轴'
  }
};

/* ================================================================== *
 * 原子 5：等量同种 / 异种点电荷的电场与电势
 * Canvas 参数：q / d / sameSign（0 异种 / 1 同种）
 * onHoverSymbol：q | E | phi | r
 * ================================================================== */

const POINT_CHARGE_FIELD_ATOM: KnowledgeAtom = {
  id: 'point-charge-field',
  code: 'LAG-SR-16',
  title: '等量同种与异种点电荷的电场与电势',
  enTitle: 'Equal Point Charges: Field Lines, Potential & Superposition',
  era: 'scientific-rev',
  domain: 'field-em-optics',
  year: 1785,
  yearLabel: '1785',
  figureIds: ['newton', 'faraday', 'maxwell'],
  labId: 'point-charge-field',
  labKind: '2d',
  params: [
    {
      key: 'q',
      label: '电荷量绝对值 q',
      symbolKey: 'q',
      role: 'field',
      min: 0.5,
      max: 20,
      step: 0.5,
      defaultValue: 5,
      unit: 'nC',
      digits: 1
    },
    {
      key: 'd',
      label: '两点电荷间距 d',
      symbolKey: 'd',
      role: 'neutral',
      min: 0.4,
      max: 4,
      step: 0.1,
      defaultValue: 1.4,
      unit: 'm',
      digits: 1
    },
    {
      key: 'sameSign',
      label: '电荷组合 sameSign（0 异种 / 1 同种）',
      symbolKey: 'sameSign',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['coulomb-law', 'electric-field', 'superposition'],
  leadsTo: ['electric-deflection', 'magnetic-bounded', 'em-induction-rod'],
  planetA: {
    l0WonderCaption:
      '两个电荷的电场像两团会互相「挤压」或「牵手」的发光线；画布上拖动一颗试探电荷，左上角的场强 E 与电势 φ 会立刻告诉你它此刻置身于怎样的电力山川。',
    l0PlayPrompt:
      '切换异种 / 同种电荷，拖动试探电荷到处走，观察发光场线、等势虚线与下方连线 / 中垂线分布曲线怎样同步变化。',
    l1StoryTitle: '从库仑扭秤到法拉第的力线',
    l1Narrative:
      '1785 年库仑用扭秤测出电荷间作用力与电荷量乘积成正比、与距离平方成反比，使电学第一次拥有像万有引力一样精确的平方反比律。19 世纪法拉第用「力线」图像描述电荷周围的电场，麦克斯韦进一步把它写成方程：场线不是数学装饰，而是真实空间的矢量场。对于两个等量点电荷，异种时场线从正电荷出发终止于负电荷，连线中点场强叠加最大、电势恰为零，中垂线本身是一条等势线（φ=0）；同种时场线互相排斥背离，连线中点场强因对称抵消为零，电势却最高（正电荷情形），中垂线上场强沿中垂线向外、电势随距离单调降低。这一对「异种牵手、同种排斥」的对称图景，是理解电容器、静电屏蔽、电偶极子与分子极性的起点。',
    l2University:
      '真空中点电荷电场 E=kq/r²（方向沿径向，正电荷向外），电势 φ=kq/r（取无穷远为零），k=1/(4πε₀)≈9.0×10⁹ N·m²/C²；多个点电荷满足矢量叠加 E=ΣE_i 与标量叠加 φ=Σφ_i。设两点电荷位于 (±d/2,0)，电荷量绝对值 q，异种时左 +q、右 −q，同种时均为 +q。在连线 y=0 上，异种情形 E_x=kq/(x+d/2)²+kq/(x−d/2)²（两方向相同），中点 E=8kq/d²、φ=0；同种情形中点 E=0、φ=4kq/d。在中垂线 x=0 上：同种 φ=2kq/√(r²+d²/4)，场强沿中垂线向外 E_⊥=2kqr/(r²+d²/4)^{3/2}（r 为到中点距离，r=0 时 E=0）；异种 φ≡0，场强平行于连线指向负电荷，大小 E_∥=kqd/(r²+d²/4)^{3/2}，中点最大 E=8kq/d²。等势面与电场线处处垂直，E=−∇φ；二维截面上等势线用 Marching Squares 数值追踪可见——异种为过中点的圆族与中垂直线，同种为包围两电荷的水滴/哑铃状闭合曲线，其中 φ=2kq/(d/2)=4kq/d 的临界等势线呈「8」字形自交于中点（鞍点）。远场处，同种电荷总电荷 2q 等效于单个 2q 点电荷（φ∝1/r 衰减），异种电荷总电荷为零、退化为电偶极子（φ∝d cosθ/r² 衰减更快）。',
    l2Equations: [
      {
        label: '点电荷场强与电势',
        latex: 'E=\\frac{kq}{r^{2}},\\qquad \\varphi=\\frac{kq}{r},\\qquad k=\\frac{1}{4\\pi\\varepsilon_0}\\approx 9.0\\times10^{9}\\ \\mathrm{N\\cdot m^{2}/C^{2}}',
        note: '取无穷远电势为零；正电荷周围电势为正、负电荷周围电势为负，场强方向沿径向。'
      },
      {
        label: '矢量与标量叠加',
        latex: '\\vec E=\\vec E_1+\\vec E_2=\\frac{kq}{r_1^{2}}\\hat r_1+\\frac{kq_2}{r_2^{2}}\\hat r_2,\\qquad \\varphi=\\frac{kq_1}{r_1}+\\frac{kq_2}{r_2}',
        note: '场强按平行四边形定则矢量相加，电势按正负号代数相加；两者都满足独立作用原理。'
      },
      {
        label: '连线中点与中垂线分布',
        latex: 'E_{\\text{异,中}}=\\frac{8kq}{d^{2}},\\ \\varphi_{\\text{异,中}}=0;\\qquad E_{\\text{同,中}}=0,\\ \\varphi_{\\text{同,中}}=\\frac{4kq}{d}',
        note: '异种中垂线是 φ=0 等势线；同种中垂线上 E⊥=2kqr/(r²+d²/4)^{3/2}，r=0 处为零。'
      },
      {
        label: '电势与场强的关系',
        latex: '\\vec E=-\\nabla\\varphi,\\qquad U_{AB}=\\varphi_A-\\varphi_B=\\int_A^B \\vec E\\cdot d\\vec l',
        note: '电场线垂直于等势面且由高电势指向低电势；沿场线方向电势降低。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-charge-newton',
        title: '平方反比的传承',
        body: '牛顿万有引力与库仑定律都遵循 1/r²：一个是质量在引力场中，一个是电荷在静电场中；平方反比来源于三维空间通量的几何性质。',
        figureId: 'newton'
      },
      {
        id: 'sn-charge-faraday',
        title: '法拉第力线与等势面',
        body: '法拉第用铁屑显化场线，提出「力线」具有张力和斥力；现代教材则用场线密度表示 E 大小，用等势面与场线正交来几何化电势。',
        figureId: 'faraday'
      },
      {
        id: 'sn-charge-maxwell',
        title: '麦克斯韦方程组的静电场极限',
        body: '高斯定理 ∇·E=ρ/ε₀ 与无旋条件 ∇×E=0 描述了静电场；对点电荷积分即得 E=kq/r²，说明库仑定律与高斯定理等价。',
        figureId: 'maxwell'
      }
    ],
    limitingCase: {
      title: '远场极限：r≫d 时同种等效 2q，异种退化为电偶极子',
      parameterLabel: '观测距离 r≫d',
      fromEquation: '\\varphi_{\\text{同}}=\\frac{2kq}{\\sqrt{r^{2}+d^{2}/4}}\\approx\\frac{2kq}{r},\\qquad \\varphi_{\\text{异}}=\\frac{kq}{r_1}-\\frac{kq}{r_2}\\approx\\frac{kqd\\cos\\theta}{r^{2}}',
      toEquation: '\\varphi_{\\text{同}}\\propto\\frac{1}{r},\\qquad \\varphi_{\\text{异}}\\propto\\frac{d\\cos\\theta}{r^{2}}',
      explanation:
        '当观测点远大于两电荷间距时：同种电荷的总电荷为 2q，无穷远处电场与电势近似一个电荷量 2q 的点电荷（电势按 1/r 衰减）；异种电荷总电荷为零，1/r 项抵消，最低阶为电偶极子项，电势按 d/r² 衰减、场强按 1/r³ 衰减。这就是为何含等量正负电荷的分子（极性分子）远处几乎不显电性却能在近处产生强电场。'
    },
    l3Frontier:
      '等量点电荷的场—势叠加是静电学、分子物理与量子器件的共同骨架。2024—2026 年，离子阱与光镊中的单个离子/中性原子被用作量子比特：通过精细调节电极电压生成可控的等势阱与电场分布，让离子在「同种电荷相互排斥」的平衡中稳定悬浮，并用激光冷却到微开尔文温区。在原子力显微镜（AFM）与开尔文探针力显微镜（KPFM）中，探针针尖附近的静电力来源于类似点电荷—偶极子的场分布，可分辨单个分子偶极取向；而量子电动力学（QED）进一步指出，真空中的点电荷电场会因虚粒子对产生而随距离发生对数修正（Uehling 势），在极小尺度偏离库仑平方反比。掌握连线中点与中垂线的场势公式，是走向这些精确测量与量子操控的第一步。',
    l3References: [
      {
        citation: 'Charles-Augustin de Coulomb, Premier mémoire sur l’électricité et le magnétisme',
        year: '1785',
        insight: '扭秤实验确立电荷间平方反比定律，为点电荷场强公式 E=kq/r² 奠定实验基础。'
      },
      {
        citation: 'Michael Faraday, Experimental Researches in Electricity',
        year: '1839',
        insight: '提出力线与场的思想，使电场从超距作用变为可描绘的空间结构。'
      },
      {
        citation: 'James Clerk Maxwell, A Dynamical Theory of the Electromagnetic Field',
        year: '1865',
        insight: '建立电磁场方程组，静电场高斯定理与无旋条件统一了库仑定律与场线—等势图像。'
      }
    ]
  },
  planetB: {
    stage: 'senior',
    moduleName: '必修第三册 · 静电场及其应用 / 静电场中的能量',
    modelTypeTag: '等量点电荷 · 电场线—等势面叠加模型',
    plainSummary:
      '等量两点电荷：场强矢量叠加、电势代数叠加。异种电荷场线由 +q 指向 −q，连线中点 E=8kq/d²、φ=0，中垂线是 φ=0 等势线；同种电荷场线互相排斥，连线中点 E=0、φ=4kq/d，中垂线上场强沿中垂线向外、电势随 r 增大而降低。',
    livingFormula: {
      id: 'lf-point-charge-field',
      name: '等量点电荷电场与电势活公式',
      primaryLatex: [
        '\\begin{aligned}',
        `${symTex('phi', 'energy', '\\varphi')} &= \\frac{${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('r1', 'kinematics', 'r_1')}} + \\bigl(2${symTex('sameSign', 'neutral', '\\mathrm{sameSign}')}-1\\bigr)\\frac{${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('r2', 'kinematics', 'r_2')}}\\\\[3pt]`,
        `${symTex('E', 'field', 'E')} &= \\frac{${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('r', 'kinematics', 'r')}^{2}},\\qquad ${symTex('E', 'field', 'E')}_{\\perp}=\\frac{2${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}${symTex('r', 'kinematics', 'r')}}{\\bigl(${symTex('r', 'kinematics', 'r')}^{2}+${symTex('d', 'neutral', 'd')}^{2}/4\\bigr)^{3/2}}\\ (\\text{同种})\\\\[3pt]`,
        `\\text{中点：}\\ ${symTex('E', 'field', 'E')}_{\\text{同}}=0,\\ ${symTex('phi', 'energy', '\\varphi')}_{\\text{同}}=\\frac{4${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('d', 'neutral', 'd')}};\\quad ${symTex('E', 'field', 'E')}_{\\text{异}}=\\frac{8${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('d', 'neutral', 'd')}^{2}},\\ ${symTex('phi', 'energy', '\\varphi')}_{\\text{异}}=0`,
        '\\end{aligned}'
      ].join('\n'),
      conditionBadge: '真空静电场 · 两点电荷电荷量绝对值均为 q · 试探电荷足够小 · 取无穷远电势为零 · 画布 q 以 nC 计',
      symbols: [
        {
          key: 'q',
          latex: 'q',
          name: '点电荷电荷量绝对值',
          unit: 'nC',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '正电荷取正、负电荷取负；符号 q 表示绝对值，异种时右电荷为 −q',
          examPitfall: '叠加时正负号由电荷自身决定：电势是标量可直接带符号相加，场强必须先算大小再按矢量方向合成。',
          canvasTargetHint: '两个点电荷 +q / −q 标注、光晕与顶部 q 读数'
        },
        {
          key: 'd',
          latex: 'd',
          name: '两点电荷间距',
          unit: 'm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '两电荷中心距离，恒正',
          examPitfall: '中点公式中的距离是 d/2 不是 d；E=8kq/d² 与 φ=4kq/d 易漏平方或代错 d。',
          canvasTargetHint: '两电荷连线间距、顶部 d 读数与中垂线对称轴'
        },
        {
          key: 'sameSign',
          latex: '\\mathrm{sameSign}',
          name: '电荷组合参数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=等量异种（左 +q、右 −q）；1=等量同种正电荷（均为 +q）',
          examPitfall: '切换同种/异种会彻底改变场线拓扑与中点场势：异种中点 E 最大 φ=0，同种中点 E=0 φ 最大。',
          canvasTargetHint: '同种 / 异种切换控件、场线拓扑与等势虚线'
        },
        {
          key: 'k',
          latex: 'k',
          name: '静电力常量',
          unit: 'N·m²/C²',
          vectorType: 'constant',
          role: 'neutral',
          signConvention: 'k=1/(4πε₀)≈9.0×10⁹ N·m²/C²',
          examPitfall: '画布 q 用 nC 时 kq=9×q_nC V·m，代入前注意 10⁻⁹ 换算，不要直接把 nC 当 C。',
          canvasTargetHint: '场线强度与 E、φ 数值读数'
        },
        {
          key: 'r1',
          latex: 'r_1',
          name: '场点到正电荷距离',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '场点到左侧 +q 的直线距离，恒正',
          examPitfall: '一般场点必须同时用 r₁、r₂ 两个距离叠加，不能只用中点到电荷的 d/2。',
          canvasTargetHint: '场线积分起点与试探电荷位置'
        },
        {
          key: 'r2',
          latex: 'r_2',
          name: '场点到右电荷距离',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '场点到右侧电荷（异种时为 −q）的直线距离，恒正',
          examPitfall: '异种时右电荷为负，电势项与场强项都要带负号；同种时两项同号但方向相反抵消。',
          canvasTargetHint: '场线积分起点与试探电荷位置'
        },
        {
          key: 'r',
          latex: 'r',
          name: '场点到中点 O 的距离',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '画布试探电荷到两电荷连线中点 O 的距离，恒正',
          examPitfall: '中垂线分布公式里的 r 是中点到场点的距离；不要把 r 与单电荷距离 r₁、r₂ 混用。',
          canvasTargetHint: '试探电荷到 O 的 r 虚线、标签与顶部 r 读数'
        },
        {
          key: 'E',
          latex: 'E',
          name: '电场强度',
          unit: 'N/C（或 V/m）',
          vectorType: 'vector',
          role: 'field',
          signConvention: '方向为正试探电荷受力方向；大小取非负',
          examPitfall: '场强是矢量：同种电荷中点 E=0，异种电荷中点 E 最大且方向由 +q 指向 −q，不能只看大小。',
          canvasTargetHint: '发光场线、试探电荷处橙色 E 矢量与顶部 E 读数'
        },
        {
          key: 'phi',
          latex: '\\varphi',
          name: '电势',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '取无穷远为零；正电荷周围为正，负电荷周围为负',
          examPitfall: '电势是标量，可以正负抵消：异种电荷中垂线 φ=0、连线中点 φ=0；同种正电荷中点 φ 最大。',
          canvasTargetHint: '紫色等势虚线、试探电荷读数与顶部 φ 读数'
        }
      ],
      derivationChain: [
        {
          id: 'charge-step-1',
          title: '单点电荷的场强与电势',
          latex: `${symTex('E', 'field', 'E')} = \\frac{${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('r', 'kinematics', 'r')}^{2}},\\qquad ${symTex('phi', 'energy', '\\varphi')} = \\frac{${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('r', 'kinematics', 'r')}}`,
          condition: '真空中静止点电荷，取无穷远电势为零',
          cueWords: ['点电荷', '场强公式', '电势公式'],
          explanation: '库仑定律结合场强定义得 E=kq/r²，沿径向积分得 φ=kq/r；正电荷 E 向外、电势为正。'
        },
        {
          id: 'charge-step-2',
          parentId: 'charge-step-1',
          title: '两个点电荷叠加',
          latex: `${symTex('E', 'field', 'E')} = \\vec E_1 + \\vec E_2,\\qquad ${symTex('phi', 'energy', '\\varphi')} = \\frac{${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('r1', 'kinematics', 'r_1')}} + \\bigl(2${symTex('sameSign', 'neutral', '\\mathrm{sameSign}')}-1\\bigr)\\frac{${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('r2', 'kinematics', 'r_2')}}`,
          condition: '同一场点分别求两电荷贡献，场强矢量叠加、电势代数叠加',
          cueWords: ['叠加原理', '矢量合成', '代数和'],
          explanation: '场强按平行四边形合成，电势直接带电荷正负相加；sameSign=1 取 +1，=0 取 −1。'
        },
        {
          id: 'charge-step-3',
          parentId: 'charge-step-2',
          title: '连线中点的特殊值',
          latex: `${symTex('E', 'field', 'E')}_{\\text{异}}=\\frac{8${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('d', 'neutral', 'd')}^{2}},\\quad ${symTex('phi', 'energy', '\\varphi')}_{\\text{异}}=0;\\qquad ${symTex('E', 'field', 'E')}_{\\text{同}}=0,\\quad ${symTex('phi', 'energy', '\\varphi')}_{\\text{同}}=\\frac{4${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{${symTex('d', 'neutral', 'd')}}`,
          condition: '场点取两电荷连线中点，到两电荷距离均为 d/2',
          cueWords: ['连线中点', '中点场强', '中点电势'],
          explanation: '异种时两电荷在中点产生的场强同向叠加、电势正负抵消；同种时场强反向抵消为零、电势同号加倍。'
        },
        {
          id: 'charge-step-4',
          parentId: 'charge-step-2',
          title: '中垂线上的分布',
          latex: `${symTex('phi', 'energy', '\\varphi')}_{\\text{同}} = \\frac{2${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}}{\\sqrt{${symTex('r', 'kinematics', 'r')}^{2}+${symTex('d', 'neutral', 'd')}^{2}/4}},\\qquad ${symTex('E', 'field', 'E')}_{\\perp} = \\frac{2${symTex('k', 'neutral', 'k')}${symTex('q', 'field', 'q')}${symTex('r', 'kinematics', 'r')}}{\\bigl(${symTex('r', 'kinematics', 'r')}^{2}+${symTex('d', 'neutral', 'd')}^{2}/4\\bigr)^{3/2}}`,
          condition: '场点位于两电荷中垂线上，到中点距离为 r',
          cueWords: ['中垂线', '对称性', '场强变化'],
          explanation: '同种电荷在中垂线上水平分量抵消，合场强沿中垂线向外；异种电荷中垂线上电势恒为零，合场强平行于连线。'
        },
        {
          id: 'charge-step-5',
          parentId: 'charge-step-4',
          title: '场线与等势线正交',
          latex: `${symTex('E', 'field', 'E')} = -\\nabla${symTex('phi', 'energy', '\\varphi')},\\qquad \\text{沿场线方向 }${symTex('phi', 'energy', '\\varphi')}\\text{ 降低}`,
          condition: '静电场无旋、等势面与电场线处处垂直',
          cueWords: ['等势面', '电势降低', '场线方向'],
          explanation: '场强方向指向电势下降最快的方向；画布中等势虚线与场线正交，等势线密集处场强更大。'
        }
      ],
      causalRules: [
        {
          paramKey: 'q',
          effects: {
            q: 'up',
            E: 'up',
            phi: 'up',
            r: 'invariant',
            r1: 'invariant',
            r2: 'invariant',
            d: 'invariant',
            sameSign: 'invariant',
            k: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '电荷量绝对值 q 增大：场强 E 与电势 φ 都按正比增大（异种负电势也变得更负），场线更密、等势线数值整体放大，几何形状不变。'
              : '电荷量 q 减小：E 与 φ 同比例减小，电场与电势的几何图样保持相似。'
        },
        {
          paramKey: 'd',
          effects: {
            d: 'up',
            E: 'down',
            phi: 'down',
            q: 'invariant',
            k: 'invariant',
            r: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '间距 d 增大：连线中点 E异=8kq/d² 与 φ同=4kq/d 都减小，场线在中部变稀疏；在固定中垂线位置 r 上，异种场强随 d 先增后减的耦合需按完整公式判断，中学常考中点与远场趋势。'
              : '间距 d 减小：两电荷靠拢，中点附近场强与电势显著增大，远场更快退化为单个 2q 或电偶极子模型。'
        },
        {
          paramKey: 'sameSign',
          effects: {
            sameSign: 'up',
            E: 'down',
            phi: 'up',
            q: 'invariant',
            d: 'invariant',
            r: 'invariant'
          },
          summary: (direction) =>
            direction === 'up'
              ? '组合由异种切为同种（0→1）：连线中点场强由 8kq/d² 降为 0，电势由 0 升为 4kq/d；中垂线由 φ=0 等势线变为电势随 r 递减的曲线，场线由「+ 到 −」变为互相排斥向外发散。'
              : '组合由同种切为异种（1→0）：中点场强升为最大 8kq/d²、电势降为 0；一条中垂线成为 φ=0 等势线，场线贯通正负电荷。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先叠加场强与电势的标矢性',
        detail: '场强是矢量：分别求 E₁=kq/r₁²、E₂=kq₂/r₂² 后按方向合成；电势是标量：φ=kq/r₁±kq/r₂ 直接代数相加，记得负电荷取负号。'
      },
      {
        step: '02',
        title: '抓对称点：连线中点与中垂线',
        detail: '中点等距 d/2：异种 E=8kq/d²、φ=0；同种 E=0、φ=4kq/d。中垂线上同种 E⊥=2kqr/(r²+d²/4)^{3/2}、φ=2kq/√(r²+d²/4)；异种 φ=0 且 E 平行连线。'
      },
      {
        step: '03',
        title: '用场线—等势图判断方向与大小',
        detail: '场线密处 E 大、等势线密处 E 大；沿场线方向电势降低；场线与等势面处处垂直。画布拖动试探电荷可实时核对 E 矢量方向与 φ 正负。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-charge-1',
        symbolKey: 'E',
        title: '把场强当标量直接相加',
        detail: '同种电荷连线中点两分场强等大反向，合场强为零；异种电荷中点两分场强同向叠加为 8kq/d²。只算大小相加会两者都错。'
      },
      {
        id: 'pf-charge-2',
        symbolKey: 'phi',
        title: '忘记电势是标量带正负号',
        detail: '负电荷周围电势为负；异种电荷中垂线上正负电势精确抵消 φ=0，但场强并不为零，方向由 +q 指向 −q。'
      },
      {
        id: 'pf-charge-3',
        symbolKey: 'd',
        title: '中点公式把 d/2 误写成 d',
        detail: '中点到每个电荷距离是 d/2，点电荷场强分母为 (d/2)²；合成后 E异=8kq/d²、E同=0；电势 φ同=4kq/d。'
      },
      {
        id: 'pf-charge-4',
        symbolKey: 'r',
        title: '混淆中垂线距离 r 与到电荷距离 r₁、r₂',
        detail: '中垂线上 r 是场点到中点 O 的距离；到每个电荷距离是 √(r²+d²/4)，不能把 r 直接代入单点电荷场强公式。'
      }
    ],
    variants: [
      {
        id: 'var-charge-opposite',
        title: '变式 1：等量异种电荷连线中点的场强与电势',
        sourceTag: '静电场高频',
        prompt:
          '真空中有两个等量异种点电荷，电荷量绝对值 q=5 nC，间距 d=1.4 m，左侧为 +q、右侧为 −q，取 k=9.0×10⁹ N·m²/C²、无穷远电势为零。求两电荷连线中点的电场强度大小、方向与电势。',
        options: [
          'E≈184 N/C，方向由 +q 指向 −q；φ=0 V',
          'E=0 N/C；φ=0 V',
          'E≈92 N/C，方向由 +q 指向 −q；φ=0 V',
          'E≈184 N/C，方向由 −q 指向 +q；φ=64 V'
        ],
        correctIndex: 0,
        solution:
          '中点到每个电荷距离 d/2=0.7 m，kq=9.0×10⁹×5×10⁻⁹=45 V·m；每个电荷在中点产生的场强大小 45/0.7²≈91.8 N/C，方向均从 +q 指向 −q（向右），叠加 E≈183.7 N/C≈184 N/C；电势 φ=kq/(d/2)−kq/(d/2)=0 V。',
        canvasPreset: { q: 5, d: 1.4, sameSign: 0 },
        presetLabel: 'q=5 nC, d=1.4 m, 等量异种'
      },
      {
        id: 'var-charge-same',
        title: '变式 2：等量同种电荷连线中点的场强与电势',
        sourceTag: '电势叠加压轴',
        prompt:
          '真空中有两个等量同种正点电荷，电荷量 q=4 nC，间距 d=2 m，取 k=9.0×10⁹ N·m²/C²、无穷远电势为零。求连线中点的电场强度与电势。',
        options: [
          'E=0 N/C，φ=72 V',
          'E=0 N/C，φ=36 V',
          'E=36 N/C，φ=72 V',
          'E=0 N/C，φ=144 V'
        ],
        correctIndex: 0,
        solution:
          '中点到两电荷距离均为 d/2=1 m，kq=9×10⁹×4×10⁻⁹=36 V·m；两正电荷在中点产生的场强等大反向，合场强 E=0；电势为标量同号相加：φ=kq/1+kq/1=72 V。',
        canvasPreset: { q: 4, d: 2, sameSign: 1 },
        presetLabel: 'q=4 nC, d=2 m, 等量同种'
      }
    ],
    versionMatrix: {
      'senior-pep2019': {
        included: true,
        book: '必修第三册 第9章 静电场及其应用、第10章 静电场中的能量',
        requirement: 'core',
        note: '人教版在电场强度与电势两章分别用等量同种/异种点电荷图示场线与等势面，是高频图像与计算模型。'
      },
      'senior-lk': {
        included: true,
        book: '必修第三册 第1章 静电场',
        requirement: 'core',
        note: '鲁科版以点电荷电场叠加与等势面探究为主线，常结合试探电荷受力与电势能考查。'
      },
      'senior-yj': {
        included: true,
        book: '必修第三册 第1章 静电场的描述、第2章 静电场的能量',
        requirement: 'core',
        note: '粤教版强调场的叠加原理与对称性分析，点电荷连线/中垂线分布为典型压轴情境。'
      },
      'senior-hk': {
        included: true,
        book: '必修第三册 第1章 电荷与电场',
        requirement: 'core',
        note: '沪科教版通过场线模拟与等势线描绘帮助建立空间场图景，重视中垂线对称结论。'
      },
      'senior-jk': {
        included: true,
        book: '必修第三册 第1章 静电场',
        requirement: 'core',
        note: '教科版在静电场章用等量点电荷模型训练矢量叠加与标量叠加的区别。'
      }
    },
    defaultBookSummary:
      '高中人教版必修第三册第九、十章；五套高中教材均在必修第三册静电场部分覆盖等量同种 / 异种点电荷的场强与电势分布'
  }
};

export const SENIOR3A_ATOMS: KnowledgeAtom[] = [
  CHASE_ENCOUNTER_ATOM,
  VEHICLE_STARTUP_ATOM,
  BOAT_RECOIL_ATOM,
  BINARY_STAR_ATOM,
  POINT_CHARGE_FIELD_ATOM
];

export default SENIOR3A_ATOMS;
