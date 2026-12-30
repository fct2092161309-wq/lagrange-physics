import type { KnowledgeAtom } from '../types/lagrange';
import { symTex } from '../lib/semantic';

/* ------------------------------------------------------------------ *
 * 《拉格朗日 · LAGRANGE》初中物理 6 个课本必做学生实验
 * 双宇宙知识原子库（星球 B · 中考实验探究）
 *
 * 约定：
 * - 每条 atom 的 id 与 labId 一致，params.key 与
 *   src/components/labs/exp-junior/ 中对应 Canvas 实验读取的 params 键一一对应；
 * - livingFormula.symbols[].key 覆盖全部 param.symbolKey 与 Canvas 悬停符号键；
 * - 所有活公式符号统一用 symTex(key, role, latex) 打标；
 * - versionMatrix 覆盖全国在用 6 套初中教材。
 * ------------------------------------------------------------------ */

const densityPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('m', 'neutral', 'm')} &= ${symTex('rho', 'energy', '\\rho')}\\,${symTex('V', 'kinematics', 'V')}\\\\[4pt]`,
  `${symTex('V', 'kinematics', 'V')} &= ${symTex('Vd', 'kinematics', 'V_{\\text{排}}')} = V_2 - ${symTex('V0', 'kinematics', 'V_0')}\\\\[4pt]`,
  `${symTex('err', 'neutral', '\\mathrm{readErr}')} = 0/1/2 &\\Rightarrow \\Delta V = 0,\\,+2,\\,-2\\ \\mathrm{mL}\\\\[2pt]`,
  `\\text{平视：}${symTex('V', 'kinematics', 'V')} = ${symTex('Vd', 'kinematics', 'V_{\\text{排}}')};\\qquad \\text{俯视/仰视按末读数视差修正}\\\\[4pt]`,
  `${symTex('rho', 'energy', '\\rho')} = \\frac{${symTex('m', 'neutral', 'm')}}{${symTex('V', 'kinematics', 'V')}} = \\frac{${symTex('m', 'neutral', 'm')}}{${symTex('Vd', 'kinematics', 'V_{\\text{排}}')} + \\Delta V}`,
  '\\end{aligned}'
].join('\n');

const frictionPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('N', 'force', 'N')} &= ${symTex('m', 'neutral', 'm')}\\,${symTex('g', 'acceleration', 'g')}\\\\[4pt]`,
  `${symTex('f', 'force', 'f')} &= ${symTex('mu', 'neutral', '\\mu')}\\,${symTex('N', 'force', 'N')} = ${symTex('mu', 'neutral', '\\mu')}\\,${symTex('m', 'neutral', 'm')}\\,${symTex('g', 'acceleration', 'g')}\\\\[4pt]`,
  `${symTex('setup', 'neutral', '\\mathrm{setup}')} = 0:\\ \\text{拉木块，测力计示数} = ${symTex('f', 'force', 'f')}\\\\[2pt]`,
  `${symTex('setup', 'neutral', '\\mathrm{setup}')} = 1:\\ \\text{拉木板，木块相对静止，示数仍} = ${symTex('f', 'force', 'f')}\\\\[4pt]`,
  `\\text{控制变量：}${symTex('m', 'neutral', 'm')}\\uparrow\\Rightarrow ${symTex('N', 'force', 'N')}\\uparrow,\\ ${symTex('f', 'force', 'f')}\\uparrow;\\quad ${symTex('mu', 'neutral', '\\mu')}\\uparrow\\Rightarrow ${symTex('f', 'force', 'f')}\\uparrow`,
  '\\end{aligned}'
].join('\n');

const voltPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('I', 'field', 'I')} &= \\frac{${symTex('U', 'energy', 'U')}}{${symTex('Rs', 'neutral', 'R_{\\text{滑}}')} + ${symTex('R', 'neutral', 'R_x')}}\\\\[4pt]`,
  `${symTex('Ux', 'energy', 'U_x')} &= ${symTex('I', 'field', 'I')}\\,${symTex('R', 'neutral', 'R_x')},\\qquad ${symTex('R', 'neutral', 'R_x')} = \\frac{${symTex('Ux', 'energy', 'U_x')}}{${symTex('I', 'field', 'I')}}\\\\[4pt]`,
  `${symTex('target', 'neutral', '\\mathrm{target}')} = 0:\\ ${symTex('R', 'neutral', 'R_x')} = 10\\,\\Omega\\ (\\text{定值电阻})\\\\[2pt]`,
  `${symTex('target', 'neutral', '\\mathrm{target}')} = 1:\\ ${symTex('R', 'neutral', 'R_x')}(T)\\uparrow\\ (\\text{灯丝温度升高})\\\\[4pt]`,
  `\\text{伏安法：移动滑片改变}${symTex('Rs', 'neutral', 'R_{\\text{滑}}')}\\text{，多次测量求平均值}`,
  '\\end{aligned}'
].join('\n');

/* ------------------------------------------------------------------ *
 * 原子 1：天平 + 量筒测固体密度
 * Canvas 参数：mass / vol0 / volAdd / readErr
 * onHoverSymbol：m / V0 / Vd / err / V / rho
 * ------------------------------------------------------------------ */

const DENSITY_ATOM: KnowledgeAtom = {
  id: 'exp-density-measure',
  code: 'LAG-EXP-J01',
  title: '天平与量筒测固体密度',
  enTitle: 'Measuring Solid Density with a Balance and Graduated Cylinder',
  era: 'ancient',
  domain: 'mechanics-action',
  year: -250,
  yearLabel: '约前 3 世纪',
  figureIds: ['archimedes', 'mozi', 'galileo'],
  labId: 'exp-density-measure',
  labKind: '2d',
  params: [
    {
      key: 'mass',
      label: '物体质量 m',
      symbolKey: 'm',
      role: 'neutral',
      min: 20,
      max: 200,
      step: 1,
      defaultValue: 54,
      unit: 'g',
      digits: 1
    },
    {
      key: 'vol0',
      label: '量筒初读数 V₀',
      symbolKey: 'V0',
      role: 'kinematics',
      min: 20,
      max: 60,
      step: 1,
      defaultValue: 40,
      unit: 'mL',
      digits: 1
    },
    {
      key: 'volAdd',
      label: '物体排开水体积 Vd',
      symbolKey: 'Vd',
      role: 'kinematics',
      min: 10,
      max: 80,
      step: 1,
      defaultValue: 20,
      unit: 'mL',
      digits: 1
    },
    {
      key: 'readErr',
      label: '读数视线 readErr（0 平视 / 1 俯视 / 2 仰视）',
      symbolKey: 'err',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 0,
      unit: '0平视/1俯视/2仰视',
      digits: 0,
      options: [
        { value: 0, label: '平视' },
        { value: 1, label: '俯视' },
        { value: 2, label: '仰视' }
      ]
    }
  ],
  prerequisites: ['mass-measurement', 'volume-measurement'],
  leadsTo: ['density-application', 'buoyancy-level'],
  planetA: {
    l0WonderCaption:
      '同样大小的铁块和木块，铁块更「压手」；把一块金属放进量筒，水面升高多少，就能算出它的体积——质量与体积的比值，就是物质的「身份证」。',
    l0PlayPrompt:
      '拖一拖质量 m、量筒初读数 V₀、物体体积 Vd 和读数视线 readErr，看天平与量筒读数怎样变化，比较测量密度与真实密度。',
    l1StoryTitle: '从阿基米德测王冠到密度定义',
    l1Narrative:
      '相传叙拉古国王让阿基米德鉴别金匠打造的王冠是否掺假。他在浴缸中看到水溢出，想到用排水体积比较同质量物体的体积。这个故事经古罗马建筑师维特鲁威记录，成为密度测量的经典起源；真正把密度作为物质属性的系统研究，则随着天平、量筒和近代化学实验发展起来。今天，密度测量广泛用于材料鉴别、矿产勘探、食品检测和航天器轻量化设计。',
    l2University:
      '密度是物质单位体积的质量，定义式 ρ=m/V，国际单位 kg/m³，常用 g/cm³，且 1 g/cm³=1000 kg/m³。用天平测质量、用量筒排水法测体积时，V=V₂−V₁；若物体不吸水、不溶于水且完全浸没，排开水的体积等于物体体积。量筒视线应与凹液面最低处相平：俯视时末读数偏大，仰视时末读数偏小，从而给体积和密度带来系统误差。测量结果的不确定度可近似由相对误差传递估计：Δρ/ρ≈Δm/m+ΔV/V。对不规则固体还可使用溢出法、静水力学称重法或密度梯度柱；对粉体需考虑颗粒间隙与闭孔。',
    l2Equations: [
      {
        label: '密度定义式',
        latex: '\\rho=\\frac{m}{V},\\qquad 1\\,\\mathrm{g/cm^3}=10^3\\,\\mathrm{kg/m^3}',
        note: '密度是物质的一种特性，与质量和体积的多少无关（同种物质同状态下）。'
      },
      {
        label: '排水法测体积',
        latex: 'V=V_2-V_1,\\qquad V_{\\text{物}}=V_{\\text{排}}',
        note: '适用于不吸水、不溶于水且能完全浸没的固体；先测质量后测体积可避免物体沾水。'
      },
      {
        label: '量筒读数视差',
        latex: '\\Delta V=0\\ (\\text{平视}),\\quad +2\\ \\mathrm{mL}\\ (\\text{俯视}),\\quad -2\\ \\mathrm{mL}\\ (\\text{仰视})',
        note: '本实验模型中视差按末读数 ±2 mL 计；平视时视线与凹液面最低处相平。'
      },
      {
        label: '误差传递估计',
        latex: '\\rho=\\frac{m}{V},\\qquad \\frac{\\Delta\\rho}{\\rho}\\approx\\frac{\\Delta m}{m}+\\frac{\\Delta V}{V}',
        note: '质量或体积读数偏大时，密度测量值相应偏小或偏大。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-density-archimedes',
        title: '阿基米德与王冠之谜',
        body: '维特鲁威在《建筑十书》中记载，阿基米德通过比较王冠与等质量纯金的排水体积来判断是否掺假。故事虽有传说色彩，却抓住了密度测量的核心：同质量下体积不同，密度就不同。',
        figureId: 'archimedes'
      },
      {
        id: 'sn-density-mozi',
        title: '《墨经》中的量度与实验传统',
        body: '《墨经》讨论「端」「体」等空间与物体观念，重视从工匠实践中提炼可检验的命题。中国古代度量衡与粮谷换算中的比例思想，也为物质计量提供了早期基础。',
        figureId: 'mozi'
      },
      {
        id: 'sn-density-galileo',
        title: '从定性观察到定量测量',
        body: '伽利略强调用测量和数学关系研究自然。密度测量把「谁更重」的日常感受转化为质量与体积的比值，使物质鉴别从经验判断走向定量实验。',
        figureId: 'galileo'
      }
    ],
    limitingCase: {
      title: '完全浸没、不吸水且平视读数：V=V排，测量密度无系统误差',
      parameterLabel: '读数误差 err=0 且物体完全浸没',
      fromEquation: '\\rho_{\\text{测}}=\\frac{m}{V_{\\text{排}}+\\Delta V},\\quad \\Delta V=0,+2,-2\\,\\mathrm{mL}',
      toEquation: '\\Delta V=0\\Rightarrow \\rho_{\\text{测}}=\\frac{m}{V_{\\text{排}}}=\\rho_{\\text{真}}',
      explanation:
        '当视线平视、物体完全浸没且不吸水时，量筒测得的排水体积等于物体真实体积，密度测量值与真实值相等；若俯视读数偏大，则体积偏大、密度测量值偏小，仰视反之。'
    },
    l3Frontier:
      '2024—2026 年，密度测量正与微流控、X 射线微米 CT、共振传感和机器学习反演结合：微流控芯片可在纳升级液滴中测定溶液密度变化，CT 可无损重构增材制造零件的孔隙率，MEMS 谐振器通过频率漂移检测微量质量与密度。超轻气凝胶、高熵合金和电池电极涂层的密度均匀性，直接影响航天热防护、储能安全与轻量化结构设计；计量学则通过静水力学称重与光学干涉把密度测量不确定度推进到 10⁻⁶ 量级。',
    l3References: [
      {
        citation: 'Archimedes, De corporibus fluitantibus（《论浮体》）',
        year: '约前 250',
        insight: '系统讨论浮体平衡与排水体积，为密度与排水法测量奠定静力学基础。'
      },
      {
        citation: 'Vitruvius, De Architectura, Book IX（王冠排水故事）',
        year: '约前 25',
        insight: '记录阿基米德用排水体积鉴别王冠掺假的经典故事，影响后世实验传统。'
      },
      {
        citation: 'BIPM, The International System of Units (SI Brochure, 9th ed.)',
        year: '2019',
        insight: '给出质量、长度与导出量密度的现代国际单位制框架与计量溯源。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    isExperiment: true,
    moduleName: '八年级上册 · 质量与密度（测量物质的密度）',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '测固体密度就三步：天平测质量 m，量筒排水法测体积 V=V₂−V₁，再用 ρ=m/V 计算。读数时视线要与凹液面最低处相平：俯视末读数偏大、测量密度偏小，仰视末读数偏小、测量密度偏大。',
    livingFormula: {
      id: 'lf-exp-density-measure',
      name: '天平量筒测密度活公式',
      primaryLatex: densityPrimaryLatex,
      conditionBadge: '物体完全浸没且不吸水 · 平视读数 err=0 时无系统误差',
      symbols: [
        {
          key: 'm',
          latex: 'm',
          name: '物体质量',
          unit: 'g',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '天平平衡时砝码总质量加游码示数，取正值',
          examPitfall: '天平使用前要调平、游码归零；左物右码，被测物体不能超过最大称量。',
          canvasTargetHint: '左盘待测物块与天平下方的质量读数 m'
        },
        {
          key: 'V0',
          latex: 'V_0',
          name: '量筒初读数',
          unit: 'mL',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '放入物体前量筒中水的体积，取正值',
          examPitfall: '加水要适量：能浸没物体且放入后不超过量筒量程，读数时视线平视凹液面最低处。',
          canvasTargetHint: '量筒左侧初读数参考线与 V₀ 标签'
        },
        {
          key: 'Vd',
          latex: 'V_{\\text{排}}',
          name: '排水体积（物体体积）',
          unit: 'mL',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'V排=V₂−V₀；物体完全浸没时等于物体体积',
          examPitfall: '物体必须完全浸没且不吸水；若物体漂浮需用针压法或悬锤法使其浸没。',
          canvasTargetHint: '量筒内沉底物块与 Vd 标签'
        },
        {
          key: 'err',
          latex: '\\mathrm{readErr}',
          name: '读数视线误差档位',
          unit: '0平视/1俯视/2仰视',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=平视（ΔV=0）；1=俯视（末读数偏大 2 mL）；2=仰视（末读数偏小 2 mL）',
          examPitfall: '俯视量筒读数偏大、仰视读数偏小；测量液体体积时俯视偏大，测量排水体积时末读数偏大导致密度偏小。',
          canvasTargetHint: '量筒右侧眼睛图标与视线虚线'
        },
        {
          key: 'V',
          latex: 'V',
          name: '测量体积',
          unit: 'mL',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'V=Vd+ΔV，其中 ΔV 由 readErr 决定',
          examPitfall: '计算密度前要把体积单位换算成立方厘米：1 mL=1 cm³；俯视/仰视误差不要漏掉。',
          canvasTargetHint: '底部测量体积 V 读数与量筒末读数线'
        },
        {
          key: 'rho',
          latex: '\\rho',
          name: '密度',
          unit: 'g/cm³',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'ρ=m/V，取正值；1 g/cm³=1000 kg/m³',
          examPitfall: '密度是物质特性，不能写成「密度与质量成正比、与体积成反比」；同种物质同状态下密度不变。',
          canvasTargetHint: '底部 ρ测 与 ρ真 结果读数'
        }
      ],
      derivationChain: [
        {
          id: 'exp-density-step-1',
          title: '用天平测出物体质量 m',
          latex: `${symTex('m', 'neutral', 'm')} = m_{\\text{物}} = m_{\\text{砝码}} + m_{\\text{游码}}`,
          condition: '天平放在水平桌面上，游码归零、横梁调平；左盘放物体、右盘放砝码',
          cueWords: ['测质量', '天平平衡', '左物右码'],
          explanation: '调节平衡螺母使指针指在分度盘中央，再按由大到小顺序加砝码并移动游码，使天平重新平衡。'
        },
        {
          id: 'exp-density-step-2',
          parentId: 'exp-density-step-1',
          title: '量筒排水法测物体体积 Vd',
          latex: `${symTex('Vd', 'kinematics', 'V_{\\text{排}}')} = V_2 - ${symTex('V0', 'kinematics', 'V_0')}`,
          condition: '量筒内水适量且能完全浸没物体，物体不吸水、不溶于水，放入后水面不超过量程',
          cueWords: ['排水法', '初读数', '末读数'],
          explanation: '先读放入物体前水的体积 V₀，再读完全浸没后的总体积 V₂，两次读数之差就是物体体积。'
        },
        {
          id: 'exp-density-step-3',
          parentId: 'exp-density-step-2',
          title: '处理视线视差得到测量体积 V',
          latex: `${symTex('V', 'kinematics', 'V')} = ${symTex('Vd', 'kinematics', 'V_{\\text{排}}')} + \\Delta V,\\qquad ${symTex('err', 'neutral', '\\mathrm{readErr}')} = 0/1/2`,
          condition: '平视 ΔV=0；俯视末读数偏大 ΔV=+2 mL；仰视末读数偏小 ΔV=−2 mL（本实验模型）',
          cueWords: ['俯视', '仰视', '视线误差'],
          explanation: '读数时视线应与凹液面最低处相平；俯视使末读数偏大、仰视使末读数偏小，需要按视线方向修正体积。'
        },
        {
          id: 'exp-density-step-4',
          parentId: 'exp-density-step-3',
          title: '代入密度公式并比较真实值',
          latex: `${symTex('rho', 'energy', '\\rho')} = \\frac{${symTex('m', 'neutral', 'm')}}{${symTex('V', 'kinematics', 'V')}},\\qquad \\rho_{\\text{真}} = \\frac{${symTex('m', 'neutral', 'm')}}{${symTex('Vd', 'kinematics', 'V_{\\text{排}}')}}`,
          condition: '质量单位 g、体积单位 cm³（mL）时，密度单位为 g/cm³',
          cueWords: ['求密度', '误差偏大偏小', '物质鉴别'],
          explanation: '用测得的质量除以修正后的体积得到测量密度；平视时它等于真实密度，俯视时体积偏大、密度偏小。'
        }
      ],
      causalRules: [
        {
          paramKey: 'mass',
          effects: { m: 'up', rho: 'up', V: 'invariant', Vd: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '质量 m 增大：体积不变时，密度 ρ=m/V 成正比例增大，天平读数变大。'
              : '质量 m 减小：体积不变时，密度测量值随质量减小而减小。'
        },
        {
          paramKey: 'vol0',
          effects: { V0: 'up', V: 'invariant', Vd: 'invariant', rho: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '初读数 V₀ 增大：只要物体仍完全浸没，排水体积 Vd 与密度 ρ 都不变，量筒起始液面升高。'
              : '初读数 V₀ 减小：排水体积 Vd 与密度 ρ 不变，要注意水面不能低于物体或超过量程。'
        },
        {
          paramKey: 'volAdd',
          effects: { Vd: 'up', V: 'up', rho: 'down', m: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '物体体积 Vd 增大：末读数升高，测得密度 ρ=m/V 减小；天平质量读数不变。'
              : '物体体积 Vd 减小：排水体积与测量体积减小，密度测量值增大。'
        },
        {
          paramKey: 'readErr',
          effects: { err: 'up', V: 'up', rho: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? 'readErr 在 0/1/2 间切换：0→1 俯视末读数偏大、V 偏大、ρ 偏小；1→2 转为仰视，V 偏小、ρ 偏大。'
              : 'readErr 反向切换：由仰视回到平视时，末读数视差消失，测量密度回到真实值。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先调天平，测质量 m',
        detail: '天平放水平台、游码归零、调平衡螺母使指针居中；左盘放物体，右盘按由大到小加砝码并移动游码，读数 m=砝码总质量+游码示数。'
      },
      {
        step: '02',
        title: '再用量筒排水法测体积 V',
        detail: '量筒加适量水读 V₀（视线平视凹液面最低处）；用细线系住物体缓慢完全浸没，读 V₂；物体体积 V=V₂−V₀。注意不吸水、不漂浮、无气泡。'
      },
      {
        step: '03',
        title: '计算密度并判断误差',
        detail: '用 ρ=m/V 计算，单位换算 1 mL=1 cm³、1 g/cm³=1000 kg/m³。俯视末读数偏大则密度偏小，仰视末读数偏小则密度偏大；先测质量后测体积可减小沾水误差。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-density-1',
        symbolKey: 'm',
        title: '天平未调平或物码放反、游码未归零',
        detail: '使用前必须把游码移到零刻度并调平衡螺母；称量时左物右码。若物码放反且使用游码，会使测量质量偏小（或按实际读数错误计算）。'
      },
      {
        id: 'pf-density-2',
        symbolKey: 'err',
        title: '量筒读数俯视/仰视判断反了',
        detail: '俯视量筒时视线从上往下斜看，读数偏大；仰视时读数偏小。测排水体积时末读数偏大会使 V 偏大、ρ 偏小，末读数偏小则 V 偏小、ρ 偏大。'
      },
      {
        id: 'pf-density-3',
        symbolKey: 'Vd',
        title: '物体未完全浸没、吸水或表面带气泡',
        detail: '物体漂浮、露出水面或表面附着气泡都会使排水体积偏小；吸水材料会吸入水使测得体积偏小；应先测质量后测体积并用细线缓慢放入。'
      }
    ],
    variants: [
      {
        id: 'var-density-aluminum',
        title: '变式 1：天平量筒测金属块密度',
        sourceTag: '中考密度测量基础高频',
        prompt:
          '用天平测得金属块质量为 54 g，量筒中水的初读数为 40 mL，放入金属块完全浸没后水面升至 60 mL，读数时视线平视。该金属块的密度是（  ）',
        options: [
          '2.7 g/cm³，可能是铝',
          '2.7 kg/m³，可能是铝',
          '1.35 g/cm³，可能是铝',
          '3.9 g/cm³，可能是铁'
        ],
        correctIndex: 0,
        solution:
          '排水体积 V=60−40=20 mL=20 cm³；ρ=m/V=54 g÷20 cm³=2.7 g/cm³=2.7×10³ kg/m³，接近铝的密度。',
        canvasPreset: { mass: 54, vol0: 40, volAdd: 20, readErr: 0 },
        presetLabel: 'm=54 g, V₀=40 mL, Vd=20 mL, readErr=0（平视）'
      },
      {
        id: 'var-density-lookdown',
        title: '变式 2：俯视读数对密度测量的影响',
        sourceTag: '中考实验误差分析变式',
        prompt:
          '仍用质量 54 g、初读数 40 mL、体积 20 cm³ 的金属块，但读数时俯视量筒末液面。按本实验模型（末读数偏大 2 mL），测量结果与真实值相比（  ）',
        options: [
          '偏小，约 2.45 g/cm³',
          '偏大，约 2.45 g/cm³',
          '不变，仍为 2.70 g/cm³',
          '偏小，约 2.35 g/cm³'
        ],
        correctIndex: 0,
        solution:
          '俯视末读数偏大 2 mL，测得 V=20+2=22 cm³；ρ测=54÷22≈2.45 g/cm³，小于真实值 2.70 g/cm³，故测量结果偏小。',
        canvasPreset: { mass: 54, vol0: 40, volAdd: 20, readErr: 1 },
        presetLabel: 'm=54 g, V₀=40 mL, Vd=20 mL, readErr=1（俯视）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级上册 第六章 质量与密度（测量物质的密度）',
        requirement: 'core',
        note: '人教版八上第六章安排质量、密度及测量物质的密度实验，天平与量筒的规范操作和误差分析是必考重点。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第5章 质量与密度（测量物质的密度）',
        requirement: 'core',
        note: '沪科版八全第5章通过天平、量筒测密度实验建立密度概念，重视排水法与实验步骤顺序。'
      },
      'junior-sk': {
        included: true,
        book: '八年级下册 第6章 物质的物理属性（测量物质的密度）',
        requirement: 'core',
        note: '苏科版八下第6章把密度作为物质属性，测固体和液体密度均为必做学生实验。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级上册 第2章 物质世界的尺度、质量和密度',
        requirement: 'core',
        note: '北师大版八上第2章集中讲尺度、质量与密度，天平量筒测密度及误差讨论是核心实验。'
      },
      'junior-jk': {
        included: true,
        book: '八年级上册 第6章 质量与密度（测量固体和液体的密度）',
        requirement: 'core',
        note: '教科版八上第6章以探究实验串联质量、体积和密度测量，常考排水法与视线误差。'
      },
      'junior-hy': {
        included: true,
        book: '八年级上册 第5章 我们周围的物质（测量物质的密度）',
        requirement: 'core',
        note: '沪粤版八上第5章讲质量、密度与物质鉴别，天平量筒测密度是必做实验与高频考点。'
      }
    },
    defaultBookSummary: '初中人教版八年级上册第六章质量与密度；其余五套均在八年级上册/全一册质量与密度章，天平量筒测密度与误差分析均为必做实验'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 2：探究滑动摩擦力的大小与哪些因素有关
 * Canvas 参数：mass / surfaceType / setup
 * onHoverSymbol：m / mu / N / f / setup
 * ------------------------------------------------------------------ */

const FRICTION_ATOM: KnowledgeAtom = {
  id: 'exp-friction-factors',
  code: 'LAG-EXP-J02',
  title: '探究滑动摩擦力大小的影响因素',
  enTitle: 'Exploring Factors Affecting Sliding Friction',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1699,
  yearLabel: '1699',
  figureIds: ['galileo', 'newton', 'euler'],
  labId: 'exp-friction-factors',
  labKind: '2d',
  params: [
    {
      key: 'mass',
      label: '木块质量 m',
      symbolKey: 'm',
      role: 'neutral',
      min: 1,
      max: 5,
      step: 1,
      defaultValue: 2,
      unit: 'kg',
      digits: 1
    },
    {
      key: 'surfaceType',
      label: '接触面材质 surfaceType（0 木板 / 1 棉布 / 2 毛巾）',
      symbolKey: 'mu',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 0,
      unit: '0木板/1棉布/2毛巾',
      digits: 0,
      options: [
        { value: 0, label: '木板' },
        { value: 1, label: '棉布' },
        { value: 2, label: '毛巾' }
      ]
    },
    {
      key: 'setup',
      label: '实验操作 setup（0 拉木块 / 1 拉木板）',
      symbolKey: 'setup',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0拉木块/1拉木板',
      digits: 0,
      options: [
        { value: 0, label: '拉木块' },
        { value: 1, label: '拉木板' }
      ]
    }
  ],
  prerequisites: ['force-measurement', 'newton-first-law'],
  leadsTo: ['friction-application', 'two-force-balance'],
  planetA: {
    l0WonderCaption:
      '推一个很重的箱子，越重越费力；在毛巾上拖箱子，比在光滑木板上更费劲。滑动摩擦力究竟跟什么有关？为什么拉木板也能测出木块受到的摩擦力？',
    l0PlayPrompt:
      '拖一拖质量 m、切换木板/棉布/毛巾和拉木块/拉木板方式，观察测力计示数 f 与压力 N 怎样变化，比较两种操作。',
    l1StoryTitle: '从伽利略的摩擦观察到阿蒙顿—库仑定律',
    l1Narrative:
      '伽利略在研究斜面与运动时已经注意到摩擦会阻碍物体运动，并设想没有摩擦时物体会一直运动下去。1699 年法国物理学家阿蒙顿通过实验提出滑动摩擦力与正压力成正比、与接触面积无关的规律；1785 年库仑进一步区分静摩擦与动摩擦，系统研究表面材料与粗糙程度的影响。「控制变量法」也在这些实验中被广泛采用：分别改变压力、接触面粗糙程度，保持其他条件不变，才能得出可靠结论。工程中的轴承、轮胎花纹、刹车片和润滑剂，都是对摩擦规律的直接应用。',
    l2University:
      '在初中阶段，滑动摩擦力大小用 f=μN 表示，其中 μ 为动摩擦因数，N 为两接触面间的正压力；水平面上物体自由放置时 N=mg（g 取 10 N/kg）。实验中用弹簧测力计水平匀速拉木块，木块处于平衡状态，拉力与滑动摩擦力二力平衡，因此示数等于摩擦力。拉木板方案中，木块被测力计固定、相对地面静止，长木板从其下方滑过，木块仍受滑动摩擦力且与测力计拉力平衡，示数同样等于摩擦力；由于不需要匀速拉动木板，操作更稳定。微观上，摩擦来自真实接触微凸体的黏着与犁沟，实际接触面积随正压力增大；经典阿蒙顿—库仑定律在宏观尺度近似成立，但在纳米摩擦、超润滑与高速/高温条件下会出现速度、温度与表面化学相关的复杂行为。',
    l2Equations: [
      {
        label: '滑动摩擦力',
        latex: 'f=\\mu N',
        note: 'μ 为动摩擦因数，由接触面材料和粗糙程度决定；f 与接触面积、匀速拉动速度无关。'
      },
      {
        label: '水平面正压力',
        latex: 'N=mg\\quad(\\text{水平面上不受其他竖直力})',
        note: '初中计算常取 g=10 N/kg；若物体还受竖直方向拉力，N 会减小。'
      },
      {
        label: '匀速拉动二力平衡',
        latex: 'F_{\\text{拉}}=f=\\mu mg',
        note: '用弹簧测力计水平匀速拉木块时，拉力与滑动摩擦力大小相等、方向相反。'
      },
      {
        label: '拉木板方案',
        latex: 'f=\\mu N=F_{\\text{示}}\\quad(\\text{木块相对地面静止})',
        note: '木板无需匀速，木块相对地面静止时弹簧测力计示数仍等于滑动摩擦力。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-friction-galileo',
        title: '伽利略与无摩擦理想实验',
        body: '伽利略从斜面小车实验推想：如果阻力和摩擦完全消失，物体将保持匀速直线运动。这一理想化推理直接启发了牛顿第一定律。',
        figureId: 'galileo'
      },
      {
        id: 'sn-friction-newton',
        title: '牛顿力学中的摩擦力',
        body: '牛顿在《原理》中把力与运动变化联系起来，摩擦力作为接触面间的相互作用，与支持力、拉力一起参与物体平衡与运动分析。',
        figureId: 'newton'
      },
      {
        id: 'sn-friction-euler',
        title: '欧拉与工程摩擦分析',
        body: '欧拉等数学家把摩擦与绳索绕柱、机械效率等问题联系起来，推动摩擦力从经验现象走向可计算的力学模型。',
        figureId: 'euler'
      }
    ],
    limitingCase: {
      title: '接触面理想光滑（μ→0）时，滑动摩擦力 f→0',
      parameterLabel: '动摩擦因数 μ→0 或正压力 N→0',
      fromEquation: 'f=\\mu N=\\mu mg',
      toEquation: '\\mu\\to 0\\ \\Rightarrow\\ f\\to 0;\\qquad N\\to 0\\ \\Rightarrow\\ f\\to 0',
      explanation:
        '若接触面绝对光滑或正压力为零，滑动摩擦力趋近于零，物体在水平方向不受摩擦阻力；实际接触面 μ 总大于零，所以物体最终会停下。'
    },
    l3Frontier:
      '2024—2026 年，摩擦学研究正从宏观定律走向纳米与智能表面：石墨烯、二硫化钼等二维材料可实现超润滑（摩擦系数低至 10⁻³ 量级并具有结构超润滑现象），激光微织构、仿生鳞片和智能润滑涂层被用于降低发动机与风电齿轮箱损耗；摩擦纳米发电机（TENG）则反过来利用接触起电与相对滑动回收机械能。与此同时，轮胎—路面摩擦、锂电池极片压实摩擦和增材制造铺粉摩擦的跨尺度建模，仍是机器人、新能源汽车与高端装备的关键课题。',
    l3References: [
      {
        citation: 'Guillaume Amontons, De la résistance causée dans les machines',
        year: '1699',
        insight: '通过实验提出滑动摩擦力与正压力成正比、与接触面积关系不大的早期规律。'
      },
      {
        citation: 'Charles-Augustin de Coulomb, Théorie des machines simples',
        year: '1785',
        insight: '系统区分静摩擦与动摩擦，研究表面材料、粗糙度与摩擦力的关系。'
      },
      {
        citation: 'Galileo Galilei, Discorsi e dimostrazioni matematiche（《关于两门新科学的对话》）',
        year: '1638',
        insight: '以斜面实验和理想化推理讨论阻力与惯性，为摩擦力实验与牛顿第一定律铺路。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    isExperiment: true,
    moduleName: '八年级下册 · 运动和力（探究滑动摩擦力）',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '滑动摩擦力用「匀速拉木块」测：木块平衡时测力计示数等于摩擦力。控制变量得 f=μN：压力越大、接触面越粗糙，摩擦力越大；拉木板时木块相对地面静止，示数仍等于摩擦力。',
    livingFormula: {
      id: 'lf-exp-friction-factors',
      name: '滑动摩擦力影响因素活公式',
      primaryLatex: frictionPrimaryLatex,
      conditionBadge: '水平接触面 · 匀速拉木块或固定木块拉木板 · 忽略空气阻力',
      symbols: [
        {
          key: 'm',
          latex: 'm',
          name: '木块质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '木块质量取正值，g 取 10 N/kg 时 N=10m',
          examPitfall: '压力不等于质量；说「压力」时单位是 N，说「质量」时单位是 kg，不能写成 f=μmg 后把 m 当压力。',
          canvasTargetHint: '木块上的 m 标签与质量读数'
        },
        {
          key: 'mu',
          latex: '\\mu',
          name: '动摩擦因数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '由接触面材料与粗糙程度决定：木板 0.30、棉布 0.45、毛巾 0.60（本实验模型）',
          examPitfall: '接触面越粗糙 μ 越大，但 μ 不是「越重越大」；f 与接触面积、拉动速度无关。',
          canvasTargetHint: '接触面材质纹理与 μ 读数标签'
        },
        {
          key: 'N',
          latex: 'N',
          name: '正压力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '水平面上 N=mg，方向垂直接触面向上（对接触面的压力大小相等）',
          examPitfall: '滑动摩擦力 f=μN 中的 N 是正压力；若物体还受竖直向上拉力，N 小于 mg，摩擦力也会减小。',
          canvasTargetHint: '木块上方的 N 箭头与 HUD 中的 N=mg'
        },
        {
          key: 'f',
          latex: 'f',
          name: '滑动摩擦力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '方向与相对滑动方向相反，大小 f=μN；匀速拉动时等于测力计示数',
          examPitfall: '拉木块时拉力与摩擦力是一对平衡力，不是相互作用力；拉木板时木块受到的滑动摩擦力方向与木板运动方向相同。',
          canvasTargetHint: '木块上的 f 箭头与弹簧测力计示数'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力与质量比',
          unit: 'N/kg',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '初中实验取 g=10 N/kg（精确值约 9.8 N/kg）',
          examPitfall: '题目给出的 g 不同时以题目为准；计算 N=mg 时不要把 g 漏乘。',
          canvasTargetHint: '底部 HUD 的 N=mg 计算式'
        },
        {
          key: 'setup',
          latex: '\\mathrm{setup}',
          name: '实验操作方式',
          unit: '0拉木块/1拉木板',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=弹簧测力计拉木块，木块相对木板滑动；1=拉木板，木块被测力计固定而相对地面静止',
          examPitfall: '拉木板方案中木板不需要匀速，但木块必须相对地面静止；两种方案测力计示数都等于滑动摩擦力（理想情况下）。',
          canvasTargetHint: '顶部操作徽章与测力计/木板运动方向'
        }
      ],
      derivationChain: [
        {
          id: 'exp-friction-step-1',
          title: '水平面上求正压力 N',
          latex: `${symTex('N', 'force', 'N')} = ${symTex('m', 'neutral', 'm')}\\,${symTex('g', 'acceleration', 'g')}`,
          condition: '木块放在水平接触面上，竖直方向只受重力与支持力，无其他竖直力',
          cueWords: ['正压力', '水平面', 'N=mg'],
          explanation: '竖直方向平衡，支持力等于重力 mg；木块对接触面的压力与支持力大小相等，因此 N=mg。'
        },
        {
          id: 'exp-friction-step-2',
          parentId: 'exp-friction-step-1',
          title: '由控制变量法写出 f=μN',
          latex: `${symTex('f', 'force', 'f')} = ${symTex('mu', 'neutral', '\\mu')}\\,${symTex('N', 'force', 'N')} = ${symTex('mu', 'neutral', '\\mu')}\\,${symTex('m', 'neutral', 'm')}\\,${symTex('g', 'acceleration', 'g')}`,
          condition: '滑动摩擦；接触面材质与粗糙程度确定，μ 由材料决定',
          cueWords: ['滑动摩擦力', '粗糙程度', '压力越大'],
          explanation: '实验表明滑动摩擦力与正压力成正比、与接触面粗糙程度有关，比例系数为动摩擦因数 μ。'
        },
        {
          id: 'exp-friction-step-3',
          parentId: 'exp-friction-step-2',
          title: '拉木块：匀速时二力平衡',
          latex: `${symTex('setup', 'neutral', '\\mathrm{setup}')}=0:\\quad F_{\\text{拉}} = ${symTex('f', 'force', 'f')}`,
          condition: '弹簧测力计水平匀速拉木块，木块做匀速直线运动',
          cueWords: ['匀速拉动', '测力计示数', '二力平衡'],
          explanation: '木块在水平方向受拉力和滑动摩擦力，匀速直线运动时二力平衡，示数等于摩擦力大小。'
        },
        {
          id: 'exp-friction-step-4',
          parentId: 'exp-friction-step-2',
          title: '拉木板：木块相对地面静止',
          latex: `${symTex('setup', 'neutral', '\\mathrm{setup}')}=1:\\quad F_{\\text{示}} = ${symTex('f', 'force', 'f')} = ${symTex('mu', 'neutral', '\\mu')}${symTex('N', 'force', 'N')}`,
          condition: '木板被拉动，木块被测力计固定且相对地面静止（可不用匀速拉木板）',
          cueWords: ['拉木板', '木块静止', '示数不变'],
          explanation: '木板相对木块滑动，木块受到滑动摩擦力；木块静止，测力计拉力与摩擦力平衡，所以示数仍等于滑动摩擦力。'
        }
      ],
      causalRules: [
        {
          paramKey: 'mass',
          effects: { m: 'up', N: 'up', f: 'up', mu: 'invariant', setup: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '质量 m 增大：N=mg 增大，滑动摩擦力 f=μN 成正比增大，测力计示数变大。'
              : '质量 m 减小：正压力 N 减小，滑动摩擦力 f 随之减小。'
        },
        {
          paramKey: 'surfaceType',
          effects: { mu: 'up', f: 'up', N: 'invariant', m: 'invariant', setup: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '接触面由木板→棉布→毛巾变粗糙：μ 增大，正压力不变时 f=μN 增大。'
              : '接触面变光滑：μ 减小，滑动摩擦力 f 随之减小。'
        },
        {
          paramKey: 'setup',
          effects: { setup: 'up', f: 'invariant', N: 'invariant', mu: 'invariant', m: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '操作由拉木块改为拉木板：木块相对地面静止，理想情况下测力计示数仍等于同一滑动摩擦力 f。'
              : '操作由拉木板改为拉木块：匀速拉动时测力计示数仍等于滑动摩擦力，但需要控制匀速。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '用匀速拉动把「测摩擦」转成「测拉力」',
        detail: '弹簧测力计调零后水平拉木块，使木块做匀速直线运动；木块水平方向二力平衡，测力计示数等于滑动摩擦力。也可用拉木板方案让木块相对地面静止。'
      },
      {
        step: '02',
        title: '控制变量：先变压力，再变粗糙程度',
        detail: '保持接触面不变，在木块上加砝码改变压力，记录 f；再保持质量不变，换木板、棉布、毛巾改变接触面粗糙程度，记录 f；注意接触面积和速度保持不变。'
      },
      {
        step: '03',
        title: '画图归纳 f=μN 并解释实验结论',
        detail: '以 N 为横轴、f 为纵轴描点，图线近似过原点的直线，斜率即 μ；结论是压力越大、接触面越粗糙，滑动摩擦力越大，与接触面积和速度无关。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-friction-1',
        symbolKey: 'f',
        title: '把拉力当成摩擦力，或认为拉力越大摩擦力越大',
        detail: '只有匀速直线拉动时拉力才等于滑动摩擦力；加速拉木块时拉力大于摩擦力，但滑动摩擦力大小仍由 μ 和 N 决定，不随拉力增大而增大。'
      },
      {
        id: 'pf-friction-2',
        symbolKey: 'N',
        title: '把质量当作压力，或忽略竖直方向其他力',
        detail: '压力是力，单位 N；质量单位 kg。水平面上 N=mg（g 取 10 N/kg），若物体还受竖直向上的拉力，N=mg−F，摩擦力也会相应减小。'
      },
      {
        id: 'pf-friction-3',
        symbolKey: 'setup',
        title: '拉木板方案中误以为拉力必须匀速或木块受静摩擦',
        detail: '拉木板时只要木块相对地面静止，木块与木板之间发生相对滑动，木块受的是滑动摩擦力；木板不必匀速拉动，测力计示数仍等于滑动摩擦力。'
      }
    ],
    variants: [
      {
        id: 'var-friction-towel',
        title: '变式 1：毛巾面上拉木块',
        sourceTag: '中考滑动摩擦力基础高频',
        prompt:
          '质量 m=3 kg 的木块放在水平毛巾面上，用弹簧测力计水平匀速拉动，g 取 10 N/kg，毛巾面动摩擦因数 μ=0.60。此时弹簧测力计示数为（  ）',
        options: [
          '18 N',
          '3 N',
          '30 N',
          '0.6 N'
        ],
        correctIndex: 0,
        solution:
          '水平面正压力 N=mg=3×10=30 N；匀速拉动时拉力等于滑动摩擦力 f=μN=0.60×30=18 N。',
        canvasPreset: { mass: 3, surfaceType: 2, setup: 0 },
        presetLabel: 'm=3 kg, surfaceType=2（毛巾）, setup=0（拉木块）'
      },
      {
        id: 'var-friction-board',
        title: '变式 2：拉木板时测力计示数',
        sourceTag: '中考实验方案对比变式',
        prompt:
          '质量 m=2 kg 的木块放在水平木板上，μ=0.30，g 取 10 N/kg。若改用拉木板方案：弹簧测力计左端固定，右端拉住木块，快速拉动下方木板，木块相对地面静止。测力计示数约为（  ）',
        options: [
          '6 N，与匀速拉木块时相同',
          '0 N，因为木块没有运动',
          '20 N，等于木块重力',
          '随木板速度增大而不断增大'
        ],
        correctIndex: 0,
        solution:
          '木块相对地面静止，竖直方向 N=mg=20 N；木板相对木块滑动，木块受滑动摩擦力 f=μN=0.30×20=6 N；木块水平方向受力平衡，测力计示数等于摩擦力 6 N，与拉木板速度无关。',
        canvasPreset: { mass: 2, surfaceType: 0, setup: 1 },
        presetLabel: 'm=2 kg, surfaceType=0（木板）, setup=1（拉木板）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级下册 第八章 运动和力（第3节 摩擦力）',
        requirement: 'core',
        note: '人教版八下第八章探究滑动摩擦力大小与压力、接触面粗糙程度的关系，是必做实验与高频考点。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第6章 熟悉而陌生的力（摩擦力）',
        requirement: 'core',
        note: '沪科版八全第6章讲力的作用效果与摩擦力，控制变量探究滑动摩擦力为必做实验。'
      },
      'junior-sk': {
        included: true,
        book: '八年级下册 第8章 力（摩擦力）',
        requirement: 'core',
        note: '苏科版八下第8章通过弹簧测力计匀速拉木块探究影响滑动摩擦力的因素。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级下册 第7章 运动和力（摩擦力）',
        requirement: 'core',
        note: '北师大版八下第7章把摩擦力与二力平衡、牛顿第一定律联系，重视实验设计与误差分析。'
      },
      'junior-jk': {
        included: true,
        book: '八年级下册 第7章 力（摩擦力）',
        requirement: 'core',
        note: '教科版八下第7章探究滑动摩擦力，常考拉木板改进方案与测力计示数判断。'
      },
      'junior-hy': {
        included: true,
        book: '八年级下册 第6章 力和机械（探究滑动摩擦力）',
        requirement: 'core',
        note: '沪粤版八下第6章在重力、摩擦力等知识点中安排探究滑动摩擦力实验，强调控制变量。'
      }
    },
    defaultBookSummary: '初中人教版八年级下册第八章运动和力；其余五套均在八年级上册/下册力学与运动和力章，探究滑动摩擦力为必做实验'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 3：伏安法测电阻 / 小灯泡电阻
 * Canvas 参数：U / Rslide / target
 * onHoverSymbol：U / Rs / I / Ux / R / target
 * ------------------------------------------------------------------ */

const VOLT_AMPERE_ATOM: KnowledgeAtom = {
  id: 'exp-volt-ampere-resistance',
  code: 'LAG-EXP-J03',
  title: '伏安法测电阻与小灯泡电阻',
  enTitle: 'Measuring Resistance by the Voltmeter–Ammeter Method',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1827,
  yearLabel: '1827',
  figureIds: ['faraday', 'maxwell', 'euler'],
  labId: 'exp-volt-ampere-resistance',
  labKind: '2d',
  params: [
    {
      key: 'U',
      label: '电源电压 U',
      symbolKey: 'U',
      role: 'energy',
      min: 1.5,
      max: 6,
      step: 0.1,
      defaultValue: 3,
      unit: 'V',
      digits: 1
    },
    {
      key: 'Rslide',
      label: '滑动变阻器接入电阻 Rslide',
      symbolKey: 'Rs',
      role: 'neutral',
      min: 2,
      max: 40,
      step: 0.5,
      defaultValue: 10,
      unit: 'Ω',
      digits: 1
    },
    {
      key: 'target',
      label: '待测元件 target（0 定值电阻 / 1 小灯泡）',
      symbolKey: 'target',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0定值电阻/1小灯泡',
      digits: 0,
      options: [
        { value: 0, label: '定值电阻' },
        { value: 1, label: '小灯泡' }
      ]
    }
  ],
  prerequisites: ['ohms-law', 'series-parallel-circuit'],
  leadsTo: ['ohms-power', 'dynamic-circuit'],
  planetA: {
    l0WonderCaption:
      '把电压表和电流表接进电路，读出待测电阻两端的电压 U 和通过它的电流 I，用 R=U/I 就能算出电阻。可为什么测小灯泡时，算出的电阻每次都不一样？',
    l0PlayPrompt:
      '拖动电源电压 U、滑动变阻器电阻 Rslide，切换定值电阻 / 小灯泡，观察电流表、电压表示数和右侧 U–I 图像上的工作点怎样移动。',
    l1StoryTitle: '从欧姆定律到伏安法测电阻',
    l1Narrative:
      '1827 年德国物理学家欧姆发表《伽伐尼电路的研究》，通过实验确立电流与电压成正比、与电阻成反比的关系。1841 年惠斯通等人把电桥与检流计用于精密测电阻，随后电流表、电压表和滑动变阻器的普及，使「伏安法」成为实验室最基础的测电阻方法。伏安法用电压表并联测电压、电流表串联测电流，再由 R=U/I 计算；对定值电阻，多次测量取平均值可减小误差；对小灯泡，灯丝温度随电压升高而升高，电阻明显增大，U–I 图像不再是直线。',
    l2University:
      '伏安法测电阻的理论基础是欧姆定律 I = U/R。电流表内接时，电压表测得 Uₓ + Uₐ，计算值 R测 = Rₓ + Rₐ，适合测大电阻；电流表外接时，电流表测得 Iₓ + Iᵥ，计算值 R测 = RₓRᵥ/(Rₓ + Rᵥ)，适合测小电阻。滑动变阻器采用分压式或限流式接法可改变待测元件电压，实现多次测量。对金属丝，常温附近电阻随温度近似线性变化；对小灯泡，钨丝电阻随温度升高可增大数倍，其 U–I 曲线弯曲，伏安特性是非线性的，且不能简单用不同电压下电阻的平均值代表额定电阻。测量时还要注意电表量程选择、正负接线柱、试触法以及电表内阻带来的系统误差。',
    l2Equations: [
      {
        label: '欧姆定律',
        latex: 'I=\\frac{U}{R},\\qquad R=\\frac{U}{I}',
        note: '同一段导体、同一状态下，电流与电压成正比、与电阻成反比；R 是导体本身的性质。'
      },
      {
        label: '滑动变阻器分压',
        latex: 'I=\\frac{U}{R_{\\text{滑}}+R_x},\\qquad U_x=IR_x',
        note: '滑动变阻器与待测元件串联，接入电阻越大，电路电流和待测元件电压越小。'
      },
      {
        label: '定值电阻伏安特性',
        latex: 'I=\\frac{1}{R_x}U\\quad(\\text{过原点的直线})',
        note: '定值电阻阻值不随 U、I 改变，U–I 图像是过原点的倾斜直线，斜率为 1/R。'
      },
      {
        label: '小灯泡灯丝电阻',
        latex: 'R_{\\text{灯}}(T)\\uparrow\\ \\text{当}\\ U\\uparrow,\\ T\\uparrow',
        note: '灯丝温度升高，电阻增大，U–I 曲线向下弯曲（斜率逐渐减小），属于非线性元件。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-volt-faraday',
        title: '法拉第与电磁实验传统',
        body: '法拉第以严谨的实验设计研究电与磁的相互作用，强调可重复测量与物理图像，推动了电磁学实验仪器与定量方法的发展。',
        figureId: 'faraday'
      },
      {
        id: 'sn-volt-maxwell',
        title: '麦克斯韦与电路量的统一',
        body: '麦克斯韦把电、磁与光统一在方程组中，让人们认识到电压、电流与电阻并非孤立读数，而是同一电磁场理论的不同侧面。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-volt-euler',
        title: '欧拉与网络分析思想',
        body: '欧拉在图论与网络中的分析方法启发了后来的电路网络、节点电压与回路电流思想，使复杂电路可以用系统化方程处理。',
        figureId: 'euler'
      }
    ],
    limitingCase: {
      title: '滑动变阻器接入电阻 R滑→0 时，电流达到最大 I=U/Rx',
      parameterLabel: '滑动变阻器阻值 R滑→0（滑片移到最小阻值端）',
      fromEquation: 'I=\\frac{U}{R_{\\text{滑}}+R_x},\\qquad U_x=IR_x',
      toEquation: 'R_{\\text{滑}}\\to 0\\Rightarrow I\\to \\frac{U}{R_x},\\quad U_x\\to U',
      explanation:
        '滑片移到最小阻值端时，滑动变阻器分压趋近于零，待测元件两端电压接近电源电压、电流最大；实验操作必须从最大阻值端开始，防止电流过大烧坏电表或灯泡。'
    },
    l3Frontier:
      '2024—2026 年，电阻测量与校准正走向量子基准与片上集成：量子霍尔电阻标准为欧姆提供高稳定度溯源，数字采样万用表与精密电流比较仪把测量不确定度推进到 10⁻⁷ 量级；在芯片上，四端法（开尔文接法）与片上校准电阻被用于先进封装、功率器件和电池内阻监测。二维材料、氧化物半导体和阻变存储器（RRAM）的阻值随电压/温度/缺陷演化，需要用伏安扫描结合脉冲测试与机器学习建模，以区分真实阻变与接触、热效应等伪影。',
    l3References: [
      {
        citation: 'Georg Simon Ohm, Die galvanische Kette, mathematisch bearbeitet',
        year: '1827',
        insight: '系统提出电流、电压与电阻的定量关系，奠定伏安法测电阻的理论基础。'
      },
      {
        citation: 'Charles Wheatstone, An Account of Several New Instruments and Processes for Determining the Constants of a Voltaic Circuit',
        year: '1843',
        insight: '推动电桥与精密电阻测量仪器发展，影响实验电学测量方法。'
      },
      {
        citation: 'BIPM, The International System of Units (SI Brochure, 9th ed.)',
        year: '2019',
        insight: '用普朗克常数与基本电荷重新定义单位制，电阻计量通过量子霍尔效应溯源。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    isExperiment: true,
    moduleName: '九年级全一册 · 欧姆定律（电阻的测量）',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '伏安法测电阻：电压表并联在待测元件两端测 Ux，电流表串联测 I，用 Rx=Ux/I 计算；移动滑动变阻器多次测量，定值电阻求平均值，小灯泡的电阻随温度升高而增大，U–I 图像是弯曲线。',
    livingFormula: {
      id: 'lf-exp-volt-ampere-resistance',
      name: '伏安法测电阻活公式',
      primaryLatex: voltPrimaryLatex,
      conditionBadge: '电压表并联、电流表串联 · 电表正负接线柱正确 · 小灯泡灯丝电阻随温度变化',
      symbols: [
        {
          key: 'U',
          latex: 'U',
          name: '电源电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '电源两端电压，取正值；本实验范围 1.5~6 V',
          examPitfall: '电源电压不是待测元件两端电压；滑动变阻器会分压，Ux 小于 U。连接电路时开关必须断开。',
          canvasTargetHint: '底部电池符号与 U 读数'
        },
        {
          key: 'Rs',
          latex: 'R_{\\text{滑}}',
          name: '滑动变阻器接入电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '接入电路的电阻丝长度对应的阻值，取正值；实验起始应调到最大',
          examPitfall: '滑动变阻器要「一上一下」接入；闭合开关前滑片移到阻值最大端，防止电流过大。',
          canvasTargetHint: '电路底部的滑动变阻器符号与 R滑 标签'
        },
        {
          key: 'I',
          latex: 'I',
          name: '电路电流',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '串联电路中各处电流相等；电流表串联接入，取正值',
          examPitfall: '电流表要串联、正进负出、选合适量程；不能把电流表直接接在电源两端。',
          canvasTargetHint: '电流表表盘、指针与 I 读数'
        },
        {
          key: 'Ux',
          latex: 'U_x',
          name: '待测元件两端电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '电压表并联在待测元件两端，取正值；定值电阻 Ux=IRx，小灯泡按伏安特性确定',
          examPitfall: '电压表要与待测元件并联，正负接线柱不要接反；小灯泡电压不能超过额定电压太多。',
          canvasTargetHint: '电压表表盘、指针与 Ux 读数'
        },
        {
          key: 'R',
          latex: 'R_x',
          name: '待测电阻 / 灯丝电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'Rx=Ux/I；定值电阻约 10 Ω 不变，小灯泡灯丝电阻随温度升高而增大',
          examPitfall: '不能用多次测量的灯泡电阻求平均值作为额定电阻；灯丝电阻随温度变化不是定值。',
          canvasTargetHint: '待测电阻/小灯泡元件、U–I 曲线与 Rx 结果'
        },
        {
          key: 'target',
          latex: '\\mathrm{target}',
          name: '待测元件类型',
          unit: '0定值电阻/1小灯泡',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=10 Ω 定值电阻（线性元件）；1=额定 2.5 V 0.3 A 小灯泡（非线性元件）',
          examPitfall: '定值电阻 U–I 是过原点直线；小灯泡 U–I 曲线向下弯曲，温度越高电阻越大。',
          canvasTargetHint: '顶部模式徽章与元件外形切换'
        }
      ],
      derivationChain: [
        {
          id: 'exp-volt-step-1',
          title: '由串联电路求电流 I',
          latex: `${symTex('I', 'field', 'I')} = \\frac{${symTex('U', 'energy', 'U')}}{${symTex('Rs', 'neutral', 'R_{\\text{滑}}')} + ${symTex('R', 'neutral', 'R_x')}}`,
          condition: '电源、滑动变阻器与待测元件串联；电压表并联在待测元件两端（理想电表）',
          cueWords: ['串联', '滑动变阻器', '电流'],
          explanation: '串联电路总电阻等于各部分电阻之和，电源电压除以总电阻得到电流；电流表串联测出该电流。'
        },
        {
          id: 'exp-volt-step-2',
          parentId: 'exp-volt-step-1',
          title: '求待测元件两端电压 Ux',
          latex: `${symTex('Ux', 'energy', 'U_x')} = ${symTex('I', 'field', 'I')}\\,${symTex('R', 'neutral', 'R_x')}`,
          condition: '定值电阻遵循欧姆定律；小灯泡按 U–I 伏安特性曲线确定工作点',
          cueWords: ['电压表并联', 'Ux=IRx', '工作点'],
          explanation: '电流通过待测元件产生电压降，电压表并联在其两端读出 Ux；对小灯泡需结合非线性伏安特性求解。'
        },
        {
          id: 'exp-volt-step-3',
          parentId: 'exp-volt-step-2',
          title: '伏安法计算待测电阻',
          latex: `${symTex('R', 'neutral', 'R_x')} = \\frac{${symTex('Ux', 'energy', 'U_x')}}{${symTex('I', 'field', 'I')}}`,
          condition: '待测元件两端电压与通过它的电流在同一状态下测量；多次测量取平均值（定值电阻）',
          cueWords: ['伏安法', '求电阻', '多次测量'],
          explanation: '电压表测 Ux、电流表测 I，由 R=U/I 算出电阻；移动滑片改变电压，可进行多次测量减小偶然误差。'
        },
        {
          id: 'exp-volt-step-4',
          parentId: 'exp-volt-step-3',
          title: '区分定值电阻与小灯泡的 U–I 特性',
          latex: `${symTex('target', 'neutral', '\\mathrm{target}')}=0:\\ ${symTex('R', 'neutral', 'R_x')}\\ \\text{不变};\\qquad ${symTex('target', 'neutral', '\\mathrm{target}')}=1:\\ ${symTex('R', 'neutral', 'R_x')}(T)\\uparrow`,
          condition: '小灯泡灯丝电阻随温度升高明显增大；定值电阻阻值基本不随温度与电压改变',
          cueWords: ['U–I 图像', '灯丝电阻', '非线性'],
          explanation: '定值电阻的 U–I 图像是过原点直线；小灯泡因灯丝温度升高，电阻增大，曲线向下弯曲，阻值不能用平均值代替。'
        }
      ],
      causalRules: [
        {
          paramKey: 'U',
          effects: { U: 'up', I: 'up', Ux: 'up', Rs: 'invariant', R: 'invariant', target: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '电源电压 U 增大：电路电流 I 与待测元件电压 Ux 都增大，工作点在 U–I 图像上向右上方移动（定值电阻 R 不变）。'
              : '电源电压 U 减小：电流 I 与 Ux 同时减小，工作点向左下方移动。'
        },
        {
          paramKey: 'Rslide',
          effects: { Rs: 'up', I: 'down', Ux: 'down', U: 'invariant', R: 'invariant', target: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '滑动变阻器接入电阻 R滑 增大：串联总电阻增大，电流 I 减小，待测元件分得电压 Ux 减小。'
              : '滑动变阻器接入电阻 R滑 减小：电流 I 增大，待测元件两端电压 Ux 增大，接近电源电压。'
        },
        {
          paramKey: 'target',
          effects: { target: 'up', I: 'down', Ux: 'down', R: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'target 由定值电阻切换为小灯泡：灯丝电阻随温度升高而增大，U–I 曲线变为向下弯曲的非线性曲线，同条件下电流略小、电阻变大。'
              : 'target 由小灯泡切换回定值电阻：U–I 关系恢复为过原点直线，阻值恒为 10 Ω。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '按电路图连接：电压表并联、电流表串联',
        detail: '开关断开，滑动变阻器调到最大阻值；电流表串联在干路，电压表并联在待测元件两端，正负接线柱不要接反，选择合适量程并试触。'
      },
      {
        step: '02',
        title: '移动滑片多次测量并记录 Ux、I',
        detail: '闭合开关，缓慢移动滑片改变待测元件电压，记录多组 Ux 与 I；定值电阻测 3 组以上求平均值，小灯泡观察不同电压下电阻变化，不把不同状态阻值求平均。'
      },
      {
        step: '03',
        title: '计算 Rx 并画出 U–I 图像',
        detail: '用 Rx=Ux/I 计算每组电阻；在 U–I 坐标系描点。定值电阻图线为过原点直线，小灯泡图线向下弯曲，说明灯丝电阻随温度升高而增大。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-volt-1',
        symbolKey: 'Ux',
        title: '电压表与电流表位置接反或量程选错',
        detail: '电压表必须并联在待测元件两端，电流表必须串联；电压表并联测电源电压会读不到元件电压，电流表并联会短路。量程选择应先试触，示数不超过小量程时用小量程提高精度。'
      },
      {
        id: 'pf-volt-2',
        symbolKey: 'R',
        title: '把小灯泡不同电压下的电阻求平均值',
        detail: '小灯泡灯丝电阻随温度升高而增大，不同电压对应不同温度与电阻，不能求平均值作为其电阻；定值电阻才可多次测量求平均值减小偶然误差。'
      },
      {
        id: 'pf-volt-3',
        symbolKey: 'Rs',
        title: '闭合开关前滑动变阻器未调到最大阻值',
        detail: '闭合开关前滑片应放在阻值最大端，防止电路中电流过大烧坏灯泡或电表；实验结束后先断开开关再拆电路。'
      }
    ],
    variants: [
      {
        id: 'var-volt-fixed',
        title: '变式 1：定值电阻的电流与电压',
        sourceTag: '中考伏安法基础高频',
        prompt:
          '电源电压 U=3 V，滑动变阻器接入电阻 R滑=10 Ω，待测定值电阻 Rx=10 Ω，电压表并联在 Rx 两端。电路中电流表和电压表示数分别为（  ）',
        options: [
          'I=0.15 A，Ux=1.5 V，Rx=10 Ω',
          'I=0.30 A，Ux=3.0 V，Rx=10 Ω',
          'I=0.15 A，Ux=3.0 V，Rx=10 Ω',
          'I=0.30 A，Ux=1.5 V，Rx=5 Ω'
        ],
        correctIndex: 0,
        solution:
          '串联总电阻 R总=R滑+Rx=10+10=20 Ω；I=U/R总=3÷20=0.15 A；Ux=IRx=0.15×10=1.5 V；Rx=Ux/I=10 Ω。',
        canvasPreset: { U: 3, Rslide: 10, target: 0 },
        presetLabel: 'U=3 V, Rslide=10 Ω, target=0（定值电阻）'
      },
      {
        id: 'var-volt-lamp',
        title: '变式 2：小灯泡非线性伏安特性',
        sourceTag: '中考灯丝电阻变化变式',
        prompt:
          '保持小灯泡接入，调节电源电压 U=6 V、滑动变阻器接入电阻 R滑=2 Ω。已知小灯泡额定 2.5 V、0.3 A，灯丝电阻随温度升高而增大。工作时电流表和电压表示数最接近（  ）',
        options: [
          'Ux≈5.0 V，I≈0.50 A，灯丝电阻约 10 Ω，比低温时大',
          'Ux=6.0 V，I=0.60 A，灯丝电阻恒为 10 Ω',
          'Ux=2.5 V，I=0.30 A，灯丝电阻恒为 8.3 Ω',
          'Ux≈1.0 V，I≈0.20 A，灯丝电阻约 5 Ω'
        ],
        correctIndex: 0,
        solution:
          '按小灯泡伏安特性 U–I 曲线与串联关系 U=Ux+IR滑联立，工作点约 Ux≈5.0 V、I≈0.50 A；此时 Rx=Ux/I≈10 Ω，灯丝温度高，电阻大于额定工作时的 8.3 Ω。',
        canvasPreset: { U: 6, Rslide: 2, target: 1 },
        presetLabel: 'U=6 V, Rslide=2 Ω, target=1（小灯泡）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '九年级全一册 第十七章 欧姆定律（第3节 电阻的测量）',
        requirement: 'core',
        note: '人教版九全第十七章安排伏安法测电阻实验，涵盖定值电阻与小灯泡电阻的测量与图像分析。'
      },
      'junior-hk': {
        included: true,
        book: '九年级全一册 第15章 探究电路（电阻的测量）',
        requirement: 'core',
        note: '沪科版九全第15章讲欧姆定律与伏安法测电阻，重点考查电路连接、滑动变阻器与误差。'
      },
      'junior-sk': {
        included: true,
        book: '九年级上册 第14章 欧姆定律（电阻的测量）',
        requirement: 'core',
        note: '苏科版九上第14章以伏安法测电阻为核心实验，强调多次测量与 U–I 图像。'
      },
      'junior-bnu': {
        included: true,
        book: '九年级全一册 第12章 欧姆定律（电阻的测量）',
        requirement: 'core',
        note: '北师大版九全第12章通过伏安法测电阻建立欧姆定律应用，常考小灯泡电阻温度效应。'
      },
      'junior-jk': {
        included: true,
        book: '九年级上册 第5章 欧姆定律（电阻的测量）',
        requirement: 'core',
        note: '教科版九上第5章安排伏安法测电阻实验，注重电路设计与电表读数规范。'
      },
      'junior-hy': {
        included: true,
        book: '九年级上册 第14章 探究欧姆定律（电阻的测量）',
        requirement: 'core',
        note: '沪粤版九上第14章讲欧姆定律与伏安法测电阻，小灯泡非线性伏安特性是高频考点。'
      }
    },
    defaultBookSummary: '初中人教版九年级全一册第十七章欧姆定律；其余五套均在九年级欧姆定律/探究电路章，伏安法测电阻为必做实验'
  }
};

const joulePrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('Q', 'energy', 'Q')} &= ${symTex('I', 'field', 'I')}^2 ${symTex('R', 'neutral', 'R')} ${symTex('t', 'kinematics', 't')}\\\\[4pt]`,
  `${symTex('mode', 'neutral', '\\mathrm{mode}')} = 0:\\quad ${symTex('Q1', 'energy', 'Q_1')} : ${symTex('Q2', 'energy', 'Q_2')} &= ${symTex('R1', 'neutral', 'R_1')} : ${symTex('R2', 'neutral', 'R_2')}\\\\[2pt]`,
  `${symTex('mode', 'neutral', '\\mathrm{mode}')} = 1:\\quad ${symTex('Q1', 'energy', 'Q_1')} : ${symTex('Q2', 'energy', 'Q_2')} &= ${symTex('R2', 'neutral', 'R_2')} : ${symTex('R1', 'neutral', 'R_1')}\\\\[2pt]`,
  `\\qquad ${symTex('mode', 'neutral', '\\mathrm{mode}')} = 1:\\ I_1 : I_2 = ${symTex('R2', 'neutral', 'R_2')} : ${symTex('R1', 'neutral', 'R_1')}\\\\[4pt]`,
  `\\text{串联电流相同比电阻；并联电压相同比电流（同一导体 }${symTex('Q', 'energy', 'Q')}\\propto ${symTex('I', 'field', 'I')}^2\\text{）}`,
  '\\end{aligned}'
].join('\n');

const soundPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('mode', 'neutral', '\\mathrm{mode}')} = 0:\\quad &\\text{声音传播需要介质，真空不能传声}\\\\[2pt]`,
  `&${symTex('air', 'neutral', '\\mathrm{airPct}')}\\downarrow\\Rightarrow \\text{听到的铃声变弱；} ${symTex('air', 'neutral', '\\mathrm{airPct}')}=0\\ \\text{时铃仍在振动}\\\\[4pt]`,
  `${symTex('mode', 'neutral', '\\mathrm{mode}')} = 1:\\quad &${symTex('f', 'field', 'f')}\\propto \\frac{1}{${symTex('L', 'kinematics', 'L')}^2},\\qquad ${symTex('A', 'energy', 'A')}\\propto ${symTex('pluck', 'neutral', '\\mathrm{pluck}')}\\\\[4pt]`,
  `&${symTex('L', 'kinematics', 'L')}\\uparrow\\Rightarrow ${symTex('f', 'field', 'f')}\\downarrow\\ (\\text{音调降低});\\qquad ${symTex('pluck', 'neutral', '\\mathrm{pluck}')}\\uparrow\\Rightarrow ${symTex('A', 'energy', 'A')}\\uparrow\\ (\\text{响度增大})`,
  '\\end{aligned}'
].join('\n');

const newtonSlopePrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('mu', 'neutral', '\\mu')} > 0:\\quad ${symTex('v', 'kinematics', 'v')} &= \\sqrt{2g\\,${symTex('h', 'neutral', 'h')}},\\qquad ${symTex('s', 'kinematics', 's')} = \\frac{${symTex('v', 'kinematics', 'v')}^2}{2${symTex('mu', 'neutral', '\\mu')}g} = \\frac{${symTex('h', 'neutral', 'h')}}{${symTex('mu', 'neutral', '\\mu')}}\\\\[4pt]`,
  `${symTex('t', 'kinematics', 't')} &= \\frac{${symTex('v', 'kinematics', 'v')}}{${symTex('mu', 'neutral', '\\mu')}g},\\qquad ${symTex('a', 'acceleration', 'a')} = ${symTex('mu', 'neutral', '\\mu')}g\\ (\\text{减速})\\\\[4pt]`,
  `${symTex('mu', 'neutral', '\\mu')} = 0:\\quad ${symTex('a', 'acceleration', 'a')} = 0,\\ ${symTex('v', 'kinematics', 'v')}\\ \\text{不变},\\ ${symTex('s', 'kinematics', 's')}\\to\\infty\\ (\\text{匀速直线运动})\\\\[4pt]`,
  `\\text{控制变量：同一 }${symTex('h', 'neutral', 'h')}\\text{ 释放，改变接触面 }${symTex('mu', 'neutral', '\\mu')}\\Rightarrow \\text{阻力越小，滑行越远}`,
  '\\end{aligned}'
].join('\n');

/* ------------------------------------------------------------------ *
 * 原子 4：焦耳定律 U 形管实验
 * Canvas 参数：I / R1 / R2 / mode
 * onHoverSymbol：I / R1 / R2 / Q1 / Q2 / t / mode
 * ------------------------------------------------------------------ */

const JOULE_ATOM: KnowledgeAtom = {
  id: 'exp-joule-heating',
  code: 'LAG-EXP-J04',
  title: '探究电流产生的热量（焦耳定律 U 形管实验）',
  enTitle: 'Joule\'s Law: Heat Produced by Electric Current',
  era: 'classical-gold',
  domain: 'thermo-stat',
  year: 1840,
  yearLabel: '1840',
  figureIds: ['faraday', 'maxwell', 'boltzmann'],
  labId: 'exp-joule-heating',
  labKind: '2d',
  params: [
    {
      key: 'I',
      label: '电流 I',
      symbolKey: 'I',
      role: 'field',
      min: 0.5,
      max: 2.5,
      step: 0.1,
      defaultValue: 1.5,
      unit: 'A',
      digits: 1
    },
    {
      key: 'R1',
      label: '左盒电阻 R1',
      symbolKey: 'R1',
      role: 'neutral',
      min: 5,
      max: 20,
      step: 1,
      defaultValue: 5,
      unit: 'Ω',
      digits: 0
    },
    {
      key: 'R2',
      label: '右盒电阻 R2',
      symbolKey: 'R2',
      role: 'neutral',
      min: 5,
      max: 20,
      step: 1,
      defaultValue: 10,
      unit: 'Ω',
      digits: 0
    },
    {
      key: 'mode',
      label: '连接方式 mode（0 串联比 R / 1 并联比 I）',
      symbolKey: 'mode',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0串联比R/1并联比I',
      digits: 0,
      options: [
        { value: 0, label: '串联比 R' },
        { value: 1, label: '并联比 I' }
      ]
    }
  ],
  prerequisites: ['electric-work-power', 'series-parallel-circuit'],
  leadsTo: ['home-circuit-safety', 'ohms-power'],
  planetA: {
    l0WonderCaption:
      '电暖器、电饭锅接通电源会发热，可为什么同样的电流，电阻大的发热丝更烫？把电阻丝装进密闭盒子，用 U 形管液面高度差把「看不见的热量」变成「看得见的液面差」。',
    l0PlayPrompt:
      '拖动电流 I、左右电阻 R1/R2，切换串联 / 并联模式，观察两个 U 形管液面高度差怎样随电阻、电流和通电时间变化。',
    l1StoryTitle: '从焦耳实验到能量守恒',
    l1Narrative:
      '1840 年，英国物理学家詹姆斯·普雷斯科特·焦耳通过电流加热金属丝的实验发现：电流通过导体产生的热量与电流的平方、电阻和通电时间成正比。他还设计桨叶搅拌水的实验，精确测定热功当量，证明机械功、电能与内能可以相互转化，为能量守恒定律提供了关键实验证据。初中教材用两个密闭空气盒与 U 形管压强计做焦耳定律实验：盒内电阻丝发热使空气膨胀，U 形管液面出现高度差，高度差越大表示产生热量越多。',
    l2University:
      '焦耳定律的数学表达为 Q=I²Rt，适用于纯电阻与非纯电阻电路中电能转化为内能的部分。对于纯电阻元件，欧姆定律成立，Q=UIt=I²Rt=U²t/R；对电动机等非纯电阻元件，电功 W=UIt 大于内能 Q，不能直接把 UIt 全算作热量。串联电路中电流相同，各电阻产生热量与阻值成正比 Q1/Q2=R1/R2；并联电路中电压相同，各支路产生热量与阻值成反比 Q1/Q2=R2/R1，同时支路电流与阻值成反比。U 形管压强计中，密闭空气近似等容，温度升高使压强增大，液面高度差与气体压强变化近似成正比，从而与电阻丝产生的热量近似成正比。实验中需保持两盒空气初温、密封性和液柱基线一致，以减小系统误差。',
    l2Equations: [
      {
        label: '焦耳定律',
        latex: 'Q=I^2Rt',
        note: 'Q 为电流产生的热量（J），I 为电流（A），R 为电阻（Ω），t 为通电时间（s）。'
      },
      {
        label: '串联比电阻',
        latex: 'I_1=I_2=I,\\qquad \\frac{Q_1}{Q_2}=\\frac{R_1}{R_2}',
        note: '串联电路中电流处处相等，通电时间相同时，电阻越大产生热量越多。'
      },
      {
        label: '并联比电流',
        latex: 'U_1=U_2=U,\\qquad I_1:I_2=R_2:R_1,\\qquad \\frac{Q_1}{Q_2}=\\frac{R_2}{R_1}',
        note: '并联支路电压相同，电阻越小支路电流越大，产生热量反而越多。'
      },
      {
        label: 'U 形管液面差',
        latex: '\\Delta h\\propto \\Delta p\\propto Q',
        note: '密闭空气受热膨胀使 U 形管液面出现高度差，高度差越大表示电阻丝放热越多。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-joule-faraday',
        title: '法拉第的电磁实验传统',
        body: '法拉第用系统的实验研究电与磁、电与化学的转化，强调现象之间的定量联系，为焦耳等物理学家研究电热转化提供了实验电学基础。',
        figureId: 'faraday'
      },
      {
        id: 'sn-joule-maxwell',
        title: '麦克斯韦与能量转化图景',
        body: '麦克斯韦的电磁理论把电、磁、光统一起来，使电流做功与场能变化成为同一物理图景的一部分，也为后来电路能量分析奠定基础。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-joule-boltzmann',
        title: '玻尔兹曼与分子热运动',
        body: '玻尔兹曼把温度与分子平均动能联系起来：电阻丝发热本质上是电场对自由电子做功，电子与晶格碰撞把定向运动能量转化为无规则热运动。',
        figureId: 'boltzmann'
      }
    ],
    limitingCase: {
      title: '电流 I→0 或通电时间 t→0 时，产生的热量 Q→0',
      parameterLabel: '电流 I→0 或通电时间 t→0',
      fromEquation: 'Q=I^2Rt',
      toEquation: 'I\\to 0\\ \\text{或}\\ t\\to 0\\ \\Rightarrow\\ Q\\to 0,\\quad \\Delta h\\to 0',
      explanation:
        '没有电流或通电时间极短时，电阻丝几乎不发热，U 形管两侧液面保持相平；这也说明焦耳定律中电流的平方与通电时间缺一不可。'
    },
    l3Frontier:
      '2024—2026 年，焦耳热控制在新能源与微电子中变得尤为关键：锂电池快充与大电流放电时，内阻焦耳热会引发温升与热失控，需要电—热耦合模型、浸没式冷却和智能电池管理系统协同抑制；功率器件与二维材料器件中，脉冲焦耳热既可能损伤沟道，也被用于快速退火与相变存储。电热催化、焦耳热膜海水淡化、电热除冰与可穿戴加热器，则把 I²R 发热作为主动调控手段；前沿研究通过瞬态热反射、红外热成像与多物理场仿真，把焦耳热从「副产品」变成可设计的局部热源。',
    l3References: [
      {
        citation: 'James Prescott Joule, On the Production of Heat by Voltaic Electricity',
        year: '1840',
        insight: '通过实验确立电流产生的热量与电流平方、电阻和通电时间的定量关系。'
      },
      {
        citation: 'James Prescott Joule, The Mechanical Equivalent of Heat',
        year: '1849',
        insight: '用桨叶搅拌水等实验测定热功当量，为能量守恒与转化定律提供实验支撑。'
      },
      {
        citation: 'BIPM, The International System of Units (SI Brochure, 9th ed.)',
        year: '2019',
        insight: '给出焦耳、瓦特等电热单位的现代定义与导出关系。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    isExperiment: true,
    moduleName: '九年级全一册 · 电功率（焦耳定律）',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '焦耳定律 Q=I²Rt：电流通过导体产生的热量与电流的平方、电阻和通电时间成正比。串联时电流相同，用 Q1/Q2=R1/R2 比较电阻；并联时电压相同，用 Q1/Q2=R2/R1（支路电流与电阻成反比）比较电流，U 形管液面高度差显示热量多少。',
    livingFormula: {
      id: 'lf-exp-joule-heating',
      name: '焦耳定律 U 形管活公式',
      primaryLatex: joulePrimaryLatex,
      conditionBadge: '通电时间 t 相同 · 串联电流相同 / 并联电压相同 · 密闭空气盒与 U 形管液面差反映热量',
      symbols: [
        {
          key: 'I',
          latex: 'I',
          name: '电流',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '通过电阻丝的电流，取正值；串联时各处电流相同，并联时为干路总电流',
          examPitfall: 'Q=I²Rt 中电流要平方；电流变为原来 2 倍、电阻不变时，热量变为原来 4 倍。',
          canvasTargetHint: '底部电流读数 I 与电路示意'
        },
        {
          key: 'R1',
          latex: 'R_1',
          name: '左盒电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '左密闭盒内电阻丝阻值，取正值（5~20 Ω）',
          examPitfall: '串联时 Q1/Q2=R1/R2；并联时 Q1/Q2=R2/R1，不要张冠李戴。',
          canvasTargetHint: '左侧密封盒内电阻丝与 R1 标签'
        },
        {
          key: 'R2',
          latex: 'R_2',
          name: '右盒电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '右密闭盒内电阻丝阻值，取正值（5~20 Ω）',
          examPitfall: '若两电阻串联且 R2 更大，右盒 U 形管液面差更大；若并联且 R2 更大，右盒发热反而更少。',
          canvasTargetHint: '右侧密封盒内电阻丝与 R2 标签'
        },
        {
          key: 'Q',
          latex: 'Q',
          name: '产生热量',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '电流通过电阻丝产生的热量，取正值，Q=I²Rt',
          examPitfall: '只有在纯电阻电路中才有 Q=W=UIt=U²t/R；电动机等非纯电阻用电器不能直接用 UIt 算热量。',
          canvasTargetHint: 'U 形管液面差与底部 Q1/Q2 比值'
        },
        {
          key: 'Q1',
          latex: 'Q_1',
          name: '左盒产生热量',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '左盒电阻丝在时间 t 内产生的热量，Q1=I1²R1t',
          examPitfall: 'U 形管高度差越大表示产生热量越多，不能把液面差直接当成温度值。',
          canvasTargetHint: '左侧 U 形管液面高度差 Δh1 与 Q1 标签'
        },
        {
          key: 'Q2',
          latex: 'Q_2',
          name: '右盒产生热量',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '右盒电阻丝在时间 t 内产生的热量，Q2=I2²R2t',
          examPitfall: '串联时两盒电流相同，Q 与 R 成正比；并联时两盒电压相同，Q 与 R 成反比。',
          canvasTargetHint: '右侧 U 形管液面高度差 Δh2 与 Q2 标签'
        },
        {
          key: 't',
          latex: 't',
          name: '通电时间',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '两电阻丝同时通电的时间，取正值；动画中液面高度随时间逐渐上升',
          examPitfall: '比较热量时必须控制通电时间相同；Q 与 t 成正比，时间加倍热量也加倍。',
          canvasTargetHint: '顶部通电时间 t 读数与液面逐渐上升动画'
        },
        {
          key: 'mode',
          latex: '\\mathrm{mode}',
          name: '连接方式',
          unit: '0串联比R/1并联比I',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=两盒电阻串联，电流相同，比较电阻；1=两盒电阻并联，电压相同，比较支路电流',
          examPitfall: '串联电流相同比电阻；并联电压相同，支路电流与电阻成反比，Q1/Q2=R2/R1。',
          canvasTargetHint: '顶部连接方式徽章与底部串联/并联小电路'
        }
      ],
      derivationChain: [
        {
          id: 'exp-joule-step-1',
          title: '写出焦耳定律 Q=I²Rt',
          latex: `${symTex('Q', 'energy', 'Q')} = ${symTex('I', 'field', 'I')}^2 ${symTex('R', 'neutral', 'R')} ${symTex('t', 'kinematics', 't')}`,
          condition: '电流通过电阻丝发热；通电时间相同，Q 与 I²、R 成正比',
          cueWords: ['焦耳定律', '电流平方', '通电时间'],
          explanation: '实验表明电流越大、电阻越大、通电时间越长，电阻丝产生的热量越多，且热量与电流的平方成正比。'
        },
        {
          id: 'exp-joule-step-2',
          parentId: 'exp-joule-step-1',
          title: '串联：电流相同，比电阻',
          latex: `${symTex('mode', 'neutral', '\\mathrm{mode}')}=0:\\quad I_1=I_2=${symTex('I', 'field', 'I')},\\qquad \\frac{${symTex('Q1', 'energy', 'Q_1')}}{${symTex('Q2', 'energy', 'Q_2')}} = \\frac{${symTex('R1', 'neutral', 'R_1')}}{${symTex('R2', 'neutral', 'R_2')}}`,
          condition: '两电阻丝串联在同一电路中，通电时间相同（t 相同）',
          cueWords: ['串联', '电流相同', '比电阻'],
          explanation: '串联电路电流处处相等，Q=I²Rt 中 I²t 相同，所以热量之比等于电阻之比，电阻大的盒液面差大。'
        },
        {
          id: 'exp-joule-step-3',
          parentId: 'exp-joule-step-1',
          title: '并联：电压相同，比电流',
          latex: `${symTex('mode', 'neutral', '\\mathrm{mode}')}=1:\\quad I_1:I_2=${symTex('R2', 'neutral', 'R_2')}:${symTex('R1', 'neutral', 'R_1')},\\qquad \\frac{${symTex('Q1', 'energy', 'Q_1')}}{${symTex('Q2', 'energy', 'Q_2')}}=\\frac{${symTex('R2', 'neutral', 'R_2')}}{${symTex('R1', 'neutral', 'R_1')}}`,
          condition: '两电阻丝并联在同一电源两端，电压相同、通电时间相同',
          cueWords: ['并联', '电压相同', '比电流'],
          explanation: '并联支路电压相同，由 I=U/R 知电流与电阻成反比；再由 Q=I²Rt 得 Q 与电阻成反比，电流大的支路发热更多。'
        },
        {
          id: 'exp-joule-step-4',
          parentId: 'exp-joule-step-2',
          title: '用 U 形管液面高度差比较热量',
          latex: `\\Delta h_1 \\propto ${symTex('Q1', 'energy', 'Q_1')},\\qquad \\Delta h_2 \\propto ${symTex('Q2', 'energy', 'Q_2')},\\qquad \\frac{\\Delta h_1}{\\Delta h_2}\\approx\\frac{${symTex('Q1', 'energy', 'Q_1')}}{${symTex('Q2', 'energy', 'Q_2')}}`,
          condition: '两密闭空气盒密封良好、初温相同、U 形管液柱初始相平，空气体积近似不变',
          cueWords: ['U 形管', '液面高度差', '转换法'],
          explanation: '电阻丝放热使盒内空气受热膨胀、压强增大，U 形管两臂液面出现高度差；高度差越大说明放热越多，这是转换法的应用。'
        }
      ],
      causalRules: [
        {
          paramKey: 'I',
          effects: { I: 'up', Q: 'up', Q1: 'up', Q2: 'up', R1: 'invariant', R2: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '电流 I 增大：Q=I²Rt 中热量随电流平方增大，两盒 U 形管液面差都增大，比值 Q1:Q2 不变（同一模式）。'
              : '电流 I 减小：两盒产生热量随 I² 减小，U 形管液面差都减小。'
        },
        {
          paramKey: 'R1',
          effects: { R1: 'up', Q1: 'up', Q2: 'invariant', I: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '串联模式 R1 增大：电流相同，左盒发热 Q1 增大、右盒 Q2 不变，Q1/Q2=R1/R2 变大；并联时支路电流分配会随 R1 改变。'
              : '串联模式 R1 减小：左盒发热减小，左右液面差之比向 R2 一侧偏移。'
        },
        {
          paramKey: 'R2',
          effects: { R2: 'up', Q2: 'up', Q1: 'invariant', I: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '串联模式 R2 增大：电流相同，右盒发热 Q2 增大、左盒 Q1 不变，Q1/Q2=R1/R2 变小；并联时支路电流分配会随 R2 改变。'
              : '串联模式 R2 减小：右盒发热减小，Q1/Q2 比值变大。'
        },
        {
          paramKey: 'mode',
          effects: { mode: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'mode 0→1：由串联改为并联，电流相同变成电压相同；热量比由 R1/R2 变为 R2/R1，液面差大小关系对调。'
              : 'mode 1→0：由并联改回串联，电压相同变成电流相同，热量比恢复为 R1/R2。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '认清转换法：液面差显示热量',
        detail: '两个密闭盒内电阻丝通电发热，盒内空气受热膨胀使 U 形管液面出现高度差；高度差越大表示电阻丝产生热量越多，注意两盒初温、密封性和初始液面要相同。'
      },
      {
        step: '02',
        title: '串联比电阻：控制电流相同',
        detail: '两盒电阻丝串联，电流相同、通电时间相同，Q=I²Rt 中 I²t 相同，所以 Q1:Q2=R1:R2；电阻越大，对应 U 形管液面差越大。'
      },
      {
        step: '03',
        title: '并联比电流：控制电压相同',
        detail: '两盒电阻丝并联，电压相同、通电时间相同，支路电流与电阻成反比，I1:I2=R2:R1；由 Q=I²Rt 得 Q1:Q2=R2:R1，电阻小的支路电流大、发热多。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-joule-1',
        symbolKey: 'Q',
        title: '把 Q=I²Rt 记成 Q=IRt 或漏掉电流平方',
        detail: '焦耳定律中热量与电流的平方成正比；电流变为 2 倍、电阻不变时，热量变为 4 倍。只有在纯电阻电路中才能写成 Q=UIt=U²t/R。'
      },
      {
        id: 'pf-joule-2',
        symbolKey: 'mode',
        title: '串联、并联热量比值记反',
        detail: '串联电流相同，Q 与 R 成正比（Q1/Q2=R1/R2）；并联电压相同，Q 与 R 成反比（Q1/Q2=R2/R1）。还可通过“电阻小、并联电流大”检验。'
      },
      {
        id: 'pf-joule-3',
        symbolKey: 't',
        title: '比较热量时没有控制通电时间相同',
        detail: 'U 形管液面差随时间持续增大，必须在相同通电时间内比较；实验中两电阻丝同时通电、同时读数，并保持两盒空气初温与密封性一致。'
      }
    ],
    variants: [
      {
        id: 'var-joule-series',
        title: '变式 1：串联电路中热量之比',
        sourceTag: '中考焦耳定律基础高频',
        prompt:
          '两个密闭盒内电阻丝 R1=5 Ω、R2=10 Ω 串联接入电路，通过它们的电流为 1.5 A，通电时间相同。两盒中电阻丝产生热量之比 Q1:Q2 为（  ）',
        options: [
          '1:2',
          '2:1',
          '1:4',
          '4:1'
        ],
        correctIndex: 0,
        solution:
          '串联电流相同、通电时间相同，Q1:Q2=I²R1t:I²R2t=R1:R2=5:10=1:2，右盒 U 形管液面差更大。',
        canvasPreset: { I: 1.5, R1: 5, R2: 10, mode: 0 },
        presetLabel: 'I=1.5 A, R1=5 Ω, R2=10 Ω, mode=0（串联比 R）'
      },
      {
        id: 'var-joule-parallel',
        title: '变式 2：并联电路中电流与热量之比',
        sourceTag: '中考焦耳定律并联变式',
        prompt:
          '将 R1=5 Ω、R2=15 Ω 两个电阻并联，干路总电流 I=2 A，通电时间相同。两支路电流 I1:I2 与产生热量 Q1:Q2 分别为（  ）',
        options: [
          'I1:I2=3:1，Q1:Q2=3:1',
          'I1:I2=1:3，Q1:Q2=1:3',
          'I1:I2=3:1，Q1:Q2=1:3',
          'I1:I2=1:1，Q1:Q2=1:1'
        ],
        correctIndex: 0,
        solution:
          '并联电压相同，支路电流与电阻成反比：I1:I2=R2:R1=15:5=3:1；干路 I=2 A 时 I1=1.5 A、I2=0.5 A。Q1:Q2=I1²R1:I2²R2=(1.5²×5):(0.5²×15)=11.25:3.75=3:1=R2:R1。',
        canvasPreset: { I: 2, R1: 5, R2: 15, mode: 1 },
        presetLabel: 'I=2 A, R1=5 Ω, R2=15 Ω, mode=1（并联比 I）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '九年级全一册 第十八章 电功率（第4节 焦耳定律）',
        requirement: 'core',
        note: '人教版九全第十八章用 U 形管实验探究焦耳定律，串联比电阻、并联比电流与 Q=I²Rt 是必做实验与高频考点。'
      },
      'junior-hk': {
        included: true,
        book: '九年级全一册 第16章 电流做功与电功率（焦耳定律）',
        requirement: 'core',
        note: '沪科版九全第16章讲电功、电功率与焦耳定律，U 形管探究实验与纯电阻电路计算是重点。'
      },
      'junior-sk': {
        included: true,
        book: '九年级下册 第15章 电功和电热（焦耳定律）',
        requirement: 'core',
        note: '苏科版九下第15章安排焦耳定律实验，注重控制变量与 U 形管液面高度差转换法。'
      },
      'junior-bnu': {
        included: true,
        book: '九年级全一册 第13章 电功和电功率（焦耳定律）',
        requirement: 'core',
        note: '北师大版九全第13章通过实验探究电流产生热量与电阻、电流、时间的关系。'
      },
      'junior-jk': {
        included: true,
        book: '九年级上册 第6章 电功率（焦耳定律）',
        requirement: 'core',
        note: '教科版九上第6章讲电热与焦耳定律，串联并联热量比及生活电热应用常考。'
      },
      'junior-hy': {
        included: true,
        book: '九年级上册 第15章 电能与电功率（焦耳定律）',
        requirement: 'core',
        note: '沪粤版九上第15章安排焦耳定律探究实验，强调电流平方与通电时间对热量的影响。'
      }
    },
    defaultBookSummary: '初中人教版九年级全一册第十八章电功率；其余五套均在九年级电功率/电热章，焦耳定律 U 形管实验为必做实验'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 5：真空罩中的闹铃 + 钢尺振动与示波器
 * Canvas 参数：airPct / rulerLen / pluck / mode
 * onHoverSymbol：air / mode / L / pluck / f / A
 * ------------------------------------------------------------------ */

const SOUND_ATOM: KnowledgeAtom = {
  id: 'exp-sound-vacuum-bell',
  code: 'LAG-EXP-J05',
  title: '声音的传播与钢尺振动（真空罩 + 示波器）',
  enTitle: 'Sound Propagation in a Vacuum and Steel Ruler Vibration',
  era: 'scientific-rev',
  domain: 'field-em-optics',
  year: 1654,
  yearLabel: '1654',
  figureIds: ['galileo', 'huygens', 'newton'],
  labId: 'exp-sound-vacuum-bell',
  labKind: '2d',
  params: [
    {
      key: 'airPct',
      label: '空气含量 airPct',
      symbolKey: 'air',
      role: 'neutral',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 100,
      unit: '%',
      digits: 0
    },
    {
      key: 'rulerLen',
      label: '钢尺伸出长度 rulerLen',
      symbolKey: 'L',
      role: 'kinematics',
      min: 6,
      max: 20,
      step: 1,
      defaultValue: 10,
      unit: 'cm',
      digits: 1
    },
    {
      key: 'pluck',
      label: '拨动力 pluck',
      symbolKey: 'pluck',
      role: 'neutral',
      min: 1,
      max: 5,
      step: 1,
      defaultValue: 3,
      unit: '级',
      digits: 0
    },
    {
      key: 'mode',
      label: '实验模式 mode（0 真空罩 / 1 钢尺示波器）',
      symbolKey: 'mode',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0真空罩/1钢尺示波器',
      digits: 0,
      options: [
        { value: 0, label: '真空罩' },
        { value: 1, label: '钢尺示波器' }
      ]
    }
  ],
  prerequisites: ['sound-production', 'sound-propagation'],
  leadsTo: ['noise-control', 'wave-vibration-dual'],
  planetA: {
    l0WonderCaption:
      '闹铃在玻璃罩里响个不停，用抽气泵把空气抽走，铃声越来越小，最后几乎听不见——但铃锤还在动。声音到底靠什么传到我们耳朵里？',
    l0PlayPrompt:
      '拖动空气含量 airPct，观察真空罩中铃声强弱与波纹变化；切换到钢尺示波器模式，改变钢尺长度 rulerLen 和拨动力 pluck，看频率与振幅怎样变化。',
    l1StoryTitle: '从格里克真空泵到玻意耳「真空中的铃声」',
    l1Narrative:
      '1654 年，德国物理学家奥托·冯·格里克在雷根斯堡演示马德堡半球实验，向世人展示了大气压与真空的力量。随后英国科学家罗伯特·玻意耳利用改进的真空泵，把闹铃或钟放在玻璃罩内，抽走空气后观察到铃声明显减弱甚至听不见，而铃仍可看见在振动。这个实验说明声音的传播需要介质，真空不能传声。后来伽利略、惠更斯、牛顿等人从不同角度研究振动、波与声速，逐渐建立起声音是机械波的认识。',
    l2University:
      '声音是由物体振动产生的机械波，在气体中通常是纵波，传播需要介质（固体、液体、气体）；真空中没有介质，声波无法传播。声速由介质性质决定：c=√(B/ρ)（流体）或 √(E/ρ)（固体），常温空气中约 340 m/s，水中约 1500 m/s，钢铁中约 5000 m/s。人耳可闻频率约 20 Hz~20000 Hz，音调由频率决定，响度由振幅和传播条件决定，音色由波形频谱决定。钢尺一端固定、另一端伸出桌边振动，近似悬臂梁，其基频 f∝1/L²（L 为伸出长度），伸出越短频率越高、音调越高；拨动力越大，振幅越大，响度越大。示波器把声音或振动信号转化为电压随时间的波形，可直接比较频率与振幅。',
    l2Equations: [
      {
        label: '声音的产生与传播',
        latex: '\\text{声源振动}\\Rightarrow \\text{介质（固/液/气）}\\Rightarrow \\text{接收}',
        note: '真空不能传声；月球上没有空气，宇航员必须借助无线电通话。'
      },
      {
        label: '声速',
        latex: 'v_{\\text{声}}=\\sqrt{\\frac{B}{\\rho}}\\quad(\\text{流体}),\\qquad v_{\\text{声}}=\\sqrt{\\frac{E}{\\rho}}\\quad(\\text{固体})',
        note: '声速与介质种类和温度有关；一般固体>液体>气体，常温空气中约 340 m/s。'
      },
      {
        label: '钢尺振动频率',
        latex: 'f\\propto\\frac{1}{L^2}',
        note: '钢尺伸出桌面越短，振动越快，频率越高，音调越高；与拨动力大小基本无关。'
      },
      {
        label: '响度与振幅',
        latex: 'A\\propto F_{\\text{拨}},\\qquad \\text{响度随振幅增大而增大}',
        note: '拨动力越大，钢尺振幅越大，响度越大；示波器波形上下幅度越大。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-sound-galileo',
        title: '伽利略与振动、声音的早期研究',
        body: '伽利略研究单摆与物体振动，注意到振动快慢与声音高低之间的联系，为后来频率与音调关系的建立提供了早期观察。',
        figureId: 'galileo'
      },
      {
        id: 'sn-sound-huygens',
        title: '惠更斯的波动说',
        body: '惠更斯提出波前与子波传播的图像，解释波如何向前传播，为理解声波、光波等波动现象奠定了波动理论的基础。',
        figureId: 'huygens'
      },
      {
        id: 'sn-sound-newton',
        title: '牛顿与声速的力学计算',
        body: '牛顿曾从力学角度估算声速，虽然后来需要引入绝热过程修正，但把声速与介质弹性联系起来的思想影响深远。',
        figureId: 'newton'
      }
    ],
    limitingCase: {
      title: '空气含量 airPct→0（真空）时，铃声强度趋近于零',
      parameterLabel: '玻璃罩内空气含量 airPct→0',
      fromEquation: '\\text{听到的铃声强度}\\propto \\mathrm{airPct},\\qquad \\mathrm{airPct}\\in[0,100]\\%',
      toEquation: '\\mathrm{airPct}\\to 0\\Rightarrow \\text{听不到铃声；但铃锤仍在振动}',
      explanation:
        '抽气使罩内空气越来越稀薄，传播声音的介质减少，铃声逐渐减弱；airPct=0 时形成真空，声音不能传播，但闹铃仍在振动，说明「听不到」不等于「不振动」。'
    },
    l3Frontier:
      '2024—2026 年，声学工程正与超材料、微机电和人工智能结合：声学超表面与声子晶体可实现对声波的定向反射、吸收与隔振，用于安静舱室、通风降噪与超声成像；MEMS 谐振器与光力学器件在芯片尺度研究极弱振动与声子输运，把「振动—信号」转换推进到单声子探测前沿。真空环境中的声学隔离、航天器结构声振耦合、声悬浮无容器制造以及基于机器学习的声纹识别与故障诊断，都是当前声学与振动研究的热点。',
    l3References: [
      {
        citation: 'Robert Boyle, New Experiments Physico-Mechanical, Touching the Spring of the Air',
        year: '1660',
        insight: '记述利用真空泵研究空气性质与真空中声音传播的经典实验，支持声音传播需要介质的结论。'
      },
      {
        citation: 'Christiaan Huygens, Traité de la lumière（《光论》）',
        year: '1690',
        insight: '提出波前子波传播理论，为波动现象的统一理解奠定基础。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '建立力学与波动传播的数学框架，影响后续声速与振动研究。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    isExperiment: true,
    moduleName: '八年级上册 · 声现象（声音的产生与传播、声音的特性）',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '真空罩抽气实验：空气越少铃声越弱，真空不能传声，但闹铃仍在振动；钢尺实验：伸出越短振动越快、频率越高、音调越高，拨动力越大振幅越大、响度越大，示波器波形越「高」。',
    livingFormula: {
      id: 'lf-exp-sound-vacuum-bell',
      name: '真空传声与钢尺振动活公式',
      primaryLatex: soundPrimaryLatex,
      conditionBadge: 'mode=0 真空罩抽气实验 · mode=1 钢尺一端固定振动与示波器',
      symbols: [
        {
          key: 'air',
          latex: '\\mathrm{airPct}',
          name: '罩内空气含量',
          unit: '%',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=真空，100=正常空气；空气含量越低，听到的铃声越弱',
          examPitfall: '真空罩实验采用理想实验+推理：抽气时铃声减弱，但不能把「听不到」说成「振动停止」；真空不能传声。',
          canvasTargetHint: '真空罩内空气分子数量、抽气泵压力表与空气含量读数'
        },
        {
          key: 'mode',
          latex: '\\mathrm{mode}',
          name: '实验模式',
          unit: '0真空罩/1钢尺示波器',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=真空罩中的闹铃；1=钢尺振动与示波器波形',
          examPitfall: '两个实验研究目的不同：真空罩研究声音传播需要介质；钢尺研究音调与频率、响度与振幅的关系。',
          canvasTargetHint: '顶部模式切换与对应实验装置'
        },
        {
          key: 'L',
          latex: 'L',
          name: '钢尺伸出长度',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '钢尺伸出桌面边缘的长度，取正值（6~20 cm）',
          examPitfall: '伸出长度越短，振动越快、频率越高、音调越高；不要误认为伸出越长音调越高。',
          canvasTargetHint: '钢尺伸出桌面的长度与 L 标签'
        },
        {
          key: 'pluck',
          latex: '\\mathrm{pluck}',
          name: '拨动力等级',
          unit: '级',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '1~5 级，等级越大拨动力越大、钢尺振幅越大',
          examPitfall: '拨动力只改变振幅和响度，不改变钢尺振动的频率和音调（同一把钢尺、同一伸出长度）。',
          canvasTargetHint: '钢尺拨动箭头与拨动力标签'
        },
        {
          key: 'f',
          latex: 'f',
          name: '振动频率',
          unit: 'Hz',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '声源每秒振动次数，取正值；钢尺实验中 f∝1/L²',
          examPitfall: '频率决定音调；示波器波形的疏密反映频率，同一屏幕内波形越密频率越高。',
          canvasTargetHint: '示波器波形疏密与 f 读数'
        },
        {
          key: 'A',
          latex: 'A',
          name: '振动振幅',
          unit: 'px（示意）',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '钢尺偏离平衡位置的最大距离，示意大小与 pluck 成正比',
          examPitfall: '振幅决定响度；示波器波形上下幅度越大表示振幅越大、响度越大。',
          canvasTargetHint: '示波器波形上下幅度与 A∝pluck 读数'
        }
      ],
      derivationChain: [
        {
          id: 'exp-sound-step-1',
          title: '声音由物体振动产生',
          latex: `${symTex('mode', 'neutral', '\\mathrm{mode}')}:\\quad \\text{声源（闹铃/钢尺）振动}\\Rightarrow \\text{声音}`,
          condition: '任何发声物体都在振动；真空罩中闹铃仍在振动，只是听不到声音',
          cueWords: ['声源', '振动', '发声'],
          explanation: '一切正在发声的物体都在振动；振动停止，发声也停止。真空罩中铃声消失不能说明铃不振动。'
        },
        {
          id: 'exp-sound-step-2',
          parentId: 'exp-sound-step-1',
          title: '声音传播需要介质，真空不能传声',
          latex: `${symTex('air', 'neutral', '\\mathrm{airPct}')}\\downarrow\\Rightarrow \\text{听到的铃声变弱};\\qquad ${symTex('air', 'neutral', '\\mathrm{airPct}')}=0\\Rightarrow \\text{真空不能传声}`,
          condition: 'mode=0 真空罩实验；罩内空气逐渐被抽出，声源持续振动',
          cueWords: ['真空罩', '抽气', '介质'],
          explanation: '空气是传声介质，空气越稀薄传声能力越弱；抽成真空后声音无法向外传播，但闹铃仍在振动。'
        },
        {
          id: 'exp-sound-step-3',
          parentId: 'exp-sound-step-1',
          title: '钢尺伸出越短，频率越高、音调越高',
          latex: `${symTex('f', 'field', 'f')}\\propto\\frac{1}{${symTex('L', 'kinematics', 'L')}^2},\\qquad ${symTex('L', 'kinematics', 'L')}\\uparrow\\Rightarrow ${symTex('f', 'field', 'f')}\\downarrow`,
          condition: 'mode=1 钢尺一端压在桌边固定，拨动伸出桌面部分；保持拨动力相同',
          cueWords: ['钢尺', '伸出长度', '音调', '频率'],
          explanation: '钢尺伸出越短，越难弯曲、振动越快，频率越高，人耳听到的音调越高；示波器上波形变密。'
        },
        {
          id: 'exp-sound-step-4',
          parentId: 'exp-sound-step-3',
          title: '拨动力越大，振幅越大、响度越大',
          latex: `${symTex('A', 'energy', 'A')}\\propto ${symTex('pluck', 'neutral', '\\mathrm{pluck}')},\\qquad \\text{响度随 }${symTex('A', 'energy', 'A')}\\text{ 增大而增大}`,
          condition: 'mode=1 同一钢尺、同一伸出长度下，只改变拨动力大小',
          cueWords: ['拨动力', '振幅', '响度', '示波器'],
          explanation: '拨动力越大，钢尺偏离平衡位置的最大距离（振幅）越大，响度越大，示波器波形上下幅度越大，但频率不变。'
        }
      ],
      causalRules: [
        {
          paramKey: 'airPct',
          effects: { air: 'up', mode: 'invariant', f: 'invariant', A: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '空气含量 airPct 升高：介质增多，听到的铃声变强；闹铃振动频率与振幅本身不变。'
              : '空气含量 airPct 降低：传声介质减少，铃声变弱；airPct=0 时真空不能传声，但铃仍在振动。'
        },
        {
          paramKey: 'rulerLen',
          effects: { L: 'up', f: 'down', A: 'invariant', mode: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '钢尺伸出长度 L 增大：振动变慢，频率 f 降低，音调降低；拨动力不变时振幅基本不变。'
              : '钢尺伸出长度 L 减小：振动加快，频率 f 升高，音调升高，示波器波形变密。'
        },
        {
          paramKey: 'pluck',
          effects: { pluck: 'up', A: 'up', f: 'invariant', L: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '拨动力 pluck 增大：钢尺振幅 A 增大，响度增大，示波器波形上下变高；频率和音调不变。'
              : '拨动力 pluck 减小：振幅 A 减小，响度减小，示波器波形变矮；频率和音调不变。'
        },
        {
          paramKey: 'mode',
          effects: { mode: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'mode 0→1：由真空罩抽气实验切换为钢尺振动与示波器实验，观察对象从「传播介质」变为「频率、振幅与波形」。'
              : 'mode 1→0：由钢尺示波器切回真空罩实验，观察空气含量对传声强弱的影响。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '真空罩实验：抽气—听声—看振动',
        detail: '把闹铃放入玻璃罩密封，接通抽气泵逐渐抽出空气，听铃声强弱变化并观察铃锤仍在振动；推理得出声音传播需要介质、真空不能传声。'
      },
      {
        step: '02',
        title: '钢尺实验：控制拨动力，改变伸出长度',
        detail: '钢尺一端紧压桌边，保持拨动力相同，改变伸出桌面长度 L，听音调高低并看示波器波形疏密；伸出越短，频率越高、音调越高。'
      },
      {
        step: '03',
        title: '钢尺实验：控制伸出长度，改变拨动力',
        detail: '保持钢尺伸出长度不变，用不同大小的力拨动钢尺，观察振幅和响度变化以及示波器波形高度；拨动力越大，振幅越大、响度越大，频率不变。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-sound-1',
        symbolKey: 'air',
        title: '认为真空罩中铃声消失是因为铃停止振动',
        detail: '抽气过程中闹铃仍在振动，只是空气介质减少、声音无法传播；真空不能传声，不能推出「振动停止」。'
      },
      {
        id: 'pf-sound-2',
        symbolKey: 'L',
        title: '把钢尺伸出长度与音调的关系记反',
        detail: '钢尺伸出越短，振动越快、频率越高、音调越高；伸出越长，振动越慢、音调越低。示波器波形越密表示频率越高。'
      },
      {
        id: 'pf-sound-3',
        symbolKey: 'pluck',
        title: '认为拨动力越大音调越高',
        detail: '拨动力只改变振幅和响度，不改变频率和音调；示波器波形变高表示振幅变大，波形疏密才反映频率。'
      }
    ],
    variants: [
      {
        id: 'var-sound-vacuum',
        title: '变式 1：真空罩抽气实验的结论',
        sourceTag: '中考声现象基础高频',
        prompt:
          '把正在响铃的闹钟放在玻璃罩内，逐渐抽出罩内空气，铃声越来越小；再让空气逐渐进入罩内，铃声又变大。关于该实验，下列说法正确的是（  ）',
        options: [
          '声音传播需要介质，真空不能传声；抽气时闹钟仍在振动',
          '抽气时闹钟振动停止，所以听不到铃声',
          '声音在真空中传播速度比空气中更快',
          '只要闹钟振动，无论有无介质都能听到铃声'
        ],
        correctIndex: 0,
        solution:
          '抽气使罩内空气介质减少，铃声减弱，说明声音传播需要介质；真空不能传声。实验中可观察闹钟仍在振动，故 A 正确。',
        canvasPreset: { airPct: 0, rulerLen: 10, pluck: 3, mode: 0 },
        presetLabel: 'airPct=0（真空）, rulerLen=10 cm, pluck=3, mode=0（真空罩）'
      },
      {
        id: 'var-sound-ruler',
        title: '变式 2：钢尺伸出长度与音调、响度',
        sourceTag: '中考声音特性变式',
        prompt:
          '用同一把钢尺探究声音特性：第一次伸出桌面 20 cm，用 3 级力拨动；第二次伸出桌面 6 cm，仍用 3 级力拨动。两次声音相比（  ）',
        options: [
          '第二次音调更高，两次响度基本相同',
          '第二次音调更低，响度更大',
          '第二次音调更高，响度明显更大',
          '两次音调和响度都相同'
        ],
        correctIndex: 0,
        solution:
          '钢尺伸出越短，振动频率越高，音调越高；两次拨动力相同，振幅基本相同，响度基本相同。频率由伸出长度决定，与拨动力无关。',
        canvasPreset: { airPct: 100, rulerLen: 6, pluck: 3, mode: 1 },
        presetLabel: 'airPct=100%, rulerLen=6 cm, pluck=3, mode=1（钢尺示波器）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级上册 第二章 声现象（声音的产生与传播、声音的特性）',
        requirement: 'core',
        note: '人教版八上第二章通过真空罩实验探究声音传播需要介质，用钢尺与示波器研究音调、响度与频率、振幅。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第3章 声的世界（声音的产生与传播、乐音的特性）',
        requirement: 'core',
        note: '沪科版八全第3章讲声音的产生、传播与特性，真空罩和钢尺示波器实验是必做实验。'
      },
      'junior-sk': {
        included: true,
        book: '八年级上册 第1章 声现象（声音的产生与传播、声音的特性）',
        requirement: 'core',
        note: '苏科版八上第1章安排真空罩闹铃与钢尺振动实验，重点理解介质传声、频率与振幅。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级上册 第4章 声现象（声音的产生与传播、乐音）',
        requirement: 'core',
        note: '北师大版八上第4章通过实验探究声音传播条件及音调、响度的影响因素。'
      },
      'junior-jk': {
        included: true,
        book: '八年级上册 第3章 声（声音的产生与传播、声音的特性）',
        requirement: 'core',
        note: '教科版八上第3章以实验探究声音的产生、传播和特性，真空罩与钢尺实验为必做内容。'
      },
      'junior-hy': {
        included: true,
        book: '八年级上册 第2章 声音与环境（声音的产生与传播、乐音与噪声）',
        requirement: 'core',
        note: '沪粤版八上第2章通过真空罩与钢尺实验研究传声介质、音调与响度，实验探究题高频。'
      }
    },
    defaultBookSummary: '初中人教版八年级上册第二章声现象；其余五套均在八年级上册/全一册声现象章，真空罩与钢尺振动为必做实验'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 6：探究阻力对物体运动的影响（斜面小车）
 * Canvas 参数：releaseH / surfaceType
 * onHoverSymbol：h / mu / s / v / t
 * ------------------------------------------------------------------ */

const NEWTON_SLOPE_ATOM: KnowledgeAtom = {
  id: 'exp-newton-first-slope',
  code: 'LAG-EXP-J06',
  title: '斜面小车探究阻力对物体运动的影响',
  enTitle: 'Galileo\'s Inclined Plane: How Friction Affects Motion',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1638,
  yearLabel: '1638',
  figureIds: ['galileo', 'newton', 'euler'],
  labId: 'exp-newton-first-slope',
  labKind: '2d',
  params: [
    {
      key: 'releaseH',
      label: '释放高度 releaseH',
      symbolKey: 'h',
      role: 'neutral',
      min: 10,
      max: 40,
      step: 1,
      defaultValue: 20,
      unit: 'cm',
      digits: 1
    },
    {
      key: 'surfaceType',
      label: '接触面材质 surfaceType（0 毛巾 / 1 棉布 / 2 木板 / 3 理想光滑）',
      symbolKey: 'mu',
      role: 'neutral',
      min: 0,
      max: 3,
      step: 1,
      defaultValue: 2,
      unit: '0毛巾/1棉布/2木板/3理想光滑',
      digits: 0,
      options: [
        { value: 0, label: '毛巾' },
        { value: 1, label: '棉布' },
        { value: 2, label: '木板' },
        { value: 3, label: '理想光滑' }
      ]
    }
  ],
  prerequisites: ['incline-motion', 'friction-factors'],
  leadsTo: ['newton-first-law', 'inertia-application'],
  planetA: {
    l0WonderCaption:
      '让小车从同一斜面的同一高度滑下，毛巾上很快就停，木板上滑得远得多。如果接触面绝对光滑、一点阻力也没有，小车会停在哪里？',
    l0PlayPrompt:
      '拖动释放高度 releaseH、切换毛巾/棉布/木板/理想光滑，看小车滑下斜面后在水平面上滑行的距离，比较阻力大小对运动的影响。',
    l1StoryTitle: '伽利略斜面理想实验与牛顿第一定律',
    l1Narrative:
      '1638 年，伽利略在《关于两门新科学的对话》中设计了著名的斜面实验：小球从斜面某一高度滚下，再滚上另一斜面，若没有摩擦，它将上升到几乎相同的高度；当另一斜面放平后，小球将永远运动下去。伽利略用「理想实验」把实验事实与逻辑推理结合，指出物体运动并不需要力来维持，力是改变物体运动状态的原因。后来牛顿在《自然哲学的数学原理》中总结出牛顿第一定律：一切物体在没有受到外力作用时，总保持静止状态或匀速直线运动状态。',
    l2University:
      '在初中的斜面小车实验中，让小车从同一斜面的同一高度由静止释放，是为了保证小车到达水平面时初速度相同，这里运用了控制变量法。小车在水平面上只受阻力作用而减速，由动能定理或能量守恒：mgh=μmgs，得滑行距离 s=h/μ。接触面越光滑，μ 越小，s 越大；理想光滑时 μ=0，阻力为零，小车速度不再改变，将做匀速直线运动。这一实验不能直接消除摩擦，而是在可靠事实基础上进行科学推理，得出牛顿第一定律。牛顿第一定律不是实验定律，而是理想化定律；物体保持原有运动状态的性质叫惯性，质量是惯性大小的唯一量度。',
    l2Equations: [
      {
        label: '释放高度与到达底端速度',
        latex: 'mgh=\\frac{1}{2}mv^2\\ \\Rightarrow\\ v=\\sqrt{2gh}',
        note: '同一斜面同一高度静止释放，小车到达水平面的初速度相同，与小车质量无关。'
      },
      {
        label: '水平面阻力做功与滑行距离',
        latex: '\\frac{1}{2}mv^2=\\mu mgs\\ \\Rightarrow\\ s=\\frac{h}{\\mu}',
        note: '同一释放高度下，动摩擦因数 μ 越小，滑行距离 s 越大。'
      },
      {
        label: '匀减速运动时间',
        latex: 'a=\\mu g,\\qquad t=\\frac{v}{\\mu g}',
        note: '阻力使小车做匀减速直线运动；μ 越小，减速度越小，滑行时间越长。'
      },
      {
        label: '理想光滑极限',
        latex: '\\mu\\to 0\\Rightarrow a\\to 0,\\ v\\ \\text{不变},\\ s\\to\\infty',
        note: '不受阻力时小车保持匀速直线运动，这是牛顿第一定律的理想化推理基础。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-slope-galileo',
        title: '伽利略的斜面理想实验',
        body: '伽利略发现小球沿光滑斜面滚下再滚上另一斜面时，几乎能回到相同高度；减小第二个斜面倾角，小球需要走更远才能达到同样高度；当斜面变为水平时，小球将一直运动下去。这一推理打破了「力是维持运动的原因」的旧观念。',
        figureId: 'galileo'
      },
      {
        id: 'sn-slope-newton',
        title: '牛顿第一定律的建立',
        body: '牛顿在伽利略、笛卡尔等人研究基础上，在《原理》中提出惯性定律：一切物体在没有受到外力作用时，总保持静止或匀速直线运动状态。',
        figureId: 'newton'
      },
      {
        id: 'sn-slope-euler',
        title: '欧拉与刚体运动方程',
        body: '欧拉把牛顿运动定律推广到刚体与连续介质，建立系统的力学方程，使惯性、力与运动状态变化的关系可以用精确数学描述。',
        figureId: 'euler'
      }
    ],
    limitingCase: {
      title: '理想光滑 μ=0 时，小车不受阻力，将永远做匀速直线运动',
      parameterLabel: '接触面动摩擦因数 μ→0（理想光滑）',
      fromEquation: 's=\\frac{h}{\\mu},\\qquad v=\\sqrt{2gh}',
      toEquation: '\\mu\\to 0\\Rightarrow s\\to\\infty,\\quad v=\\text{常量},\\quad a=0',
      explanation:
        '当水平面绝对光滑、阻力为零时，小车到达底端后将保持速度不变，做匀速直线运动，永远不会停下。这说明物体的运动不需要力来维持，力是改变运动状态的原因。'
    },
    l3Frontier:
      '2024—2026 年，惯性导航与微机电加速度计继续利用牛顿第一定律估计载体运动状态，但在深空探测、超高速飞行和量子精密测量中需要处理相对论与量子效应；无摩擦/超滑表面、磁悬浮与气垫导轨让「接近理想光滑」的实验成为可能。与此同时，空间碎片与卫星轨道衰减研究需要精确建模高层大气阻力，纳米尺度摩擦与卡西米尔力则让「阻力从何而来」在微观层面不断被重新审视。',
    l3References: [
      {
        citation: 'Galileo Galilei, Discorsi e dimostrazioni matematiche intorno a due nuove scienze（《关于两门新科学的对话》）',
        year: '1638',
        insight: '通过斜面实验和理想化推理提出惯性思想，指出力不是维持运动的原因。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica（《自然哲学的数学原理》）',
        year: '1687',
        insight: '系统提出牛顿运动定律，第一定律明确物体在不受外力时保持静止或匀速直线运动。'
      },
      {
        citation: 'Leonhard Euler, Mechanica sive motus scientia analytice exposita',
        year: '1736',
        insight: '将力学规律系统化、分析化，推动惯性定律在刚体与连续介质中的应用。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    isExperiment: true,
    moduleName: '八年级下册 · 运动和力（牛顿第一定律）',
    modelTypeTag: '课本必做实验',
    plainSummary:
      '同一小车从同一斜面同一高度静止释放，到达水平面速度相同；水平面越光滑，阻力越小，小车滑行越远。推理：若阻力为零，小车速度不变，将永远做匀速直线运动——牛顿第一定律。',
    livingFormula: {
      id: 'lf-exp-newton-first-slope',
      name: '斜面小车阻力实验活公式',
      primaryLatex: newtonSlopePrimaryLatex,
      conditionBadge: '同一小车从同一斜面同一高度由静止释放 · 水平面阻力使小车减速 · 理想光滑为推理极限',
      symbols: [
        {
          key: 'h',
          latex: 'h',
          name: '释放高度',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '小车在斜面上由静止释放时距水平面的竖直高度，取正值',
          examPitfall: '实验必须让小车从同一高度由静止释放，才能保证到达水平面时速度相同；不能从不同高度释放来比较阻力影响。',
          canvasTargetHint: '斜面左侧高度尺寸线 h=…cm'
        },
        {
          key: 'mu',
          latex: '\\mu',
          name: '动摩擦因数',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '毛巾 0.50、棉布 0.35、木板 0.20、理想光滑 0（本实验模型）',
          examPitfall: '阻力越小 μ 越小，小车滑行越远；理想光滑 μ=0 是推理极限，实际实验无法完全消除摩擦。',
          canvasTargetHint: '接触面材质纹理与顶部接触面标签'
        },
        {
          key: 'v',
          latex: 'v',
          name: '小车速度',
          unit: 'm/s',
          vectorType: 'vector',
          role: 'kinematics',
          signConvention: '到达水平面时 v=√(2gh)，沿运动方向为正；水平面上受阻力做匀减速运动',
          examPitfall: 'v 由释放高度 h 决定，与小车质量无关；水平面上阻力只改变速度大小，不改变惯性大小。',
          canvasTargetHint: '小车速度箭头与 HUD 中的 v底'
        },
        {
          key: 's',
          latex: 's',
          name: '水平滑行距离',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '小车在水平面上从斜面底端到停止位置的距离，s=h/μ；理想光滑 s→∞',
          examPitfall: '滑行距离越大说明阻力越小，但不能直接说「速度越大」；同一高度释放时到达底端速度相同。',
          canvasTargetHint: '水平面各材质停止位置参考线与 s 读数'
        },
        {
          key: 't',
          latex: 't',
          name: '水平滑行时间',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '小车在水平面上减速到停止所用时间，t=v/(μg)；理想光滑时 t→∞',
          examPitfall: 't 是水平面减速时间，不是斜面下滑时间；阻力越小，减速时间越长。',
          canvasTargetHint: '底部 HUD 中的 t停'
        },
        {
          key: 'a',
          latex: 'a',
          name: '水平面减速度大小',
          unit: 'm/s²',
          vectorType: 'scalar',
          role: 'acceleration',
          signConvention: '阻力产生与运动方向相反的加速度，大小 a=μg；理想光滑 a=0',
          examPitfall: '减速度由 μ 决定，不是由速度决定；μ=0 时 a=0，速度保持不变。',
          canvasTargetHint: 'HUD 中 s=h/μ 与减速公式'
        }
      ],
      derivationChain: [
        {
          id: 'exp-slope-step-1',
          title: '同一高度释放，保证底端速度相同',
          latex: `${symTex('v', 'kinematics', 'v')} = \\sqrt{2g\\,${symTex('h', 'neutral', 'h')}}`,
          condition: '同一斜面、同一小车从同一高度 h 由静止释放，斜面摩擦忽略',
          cueWords: ['同一高度', '由静止释放', '控制变量'],
          explanation: '重力势能 mgh 转化为动能 ½mv²，质量约去，底端速度只由高度 h 决定；因此必须控制同一释放高度。'
        },
        {
          id: 'exp-slope-step-2',
          parentId: 'exp-slope-step-1',
          title: '水平面阻力做负功使小车停下',
          latex: `\\frac{1}{2}m${symTex('v', 'kinematics', 'v')}^2 = \\mu mg\\,${symTex('s', 'kinematics', 's')}`,
          condition: '小车滑上水平面后只受重力、支持力和滑动摩擦力，竖直方向平衡，水平方向受阻力',
          cueWords: ['阻力', '滑行距离', '做功'],
          explanation: '动能定理：水平面摩擦力做负功等于动能变化量，摩擦力 μmg 乘以滑行距离 s 等于小车初动能。'
        },
        {
          id: 'exp-slope-step-3',
          parentId: 'exp-slope-step-2',
          title: '消去质量和速度得 s=h/μ',
          latex: `${symTex('s', 'kinematics', 's')} = \\frac{${symTex('h', 'neutral', 'h')}}{${symTex('mu', 'neutral', '\\mu')}},\\qquad ${symTex('a', 'acceleration', 'a')} = ${symTex('mu', 'neutral', '\\mu')}g,\\qquad ${symTex('t', 'kinematics', 't')} = \\frac{${symTex('v', 'kinematics', 'v')}}{${symTex('mu', 'neutral', '\\mu')}g}`,
          condition: '同一释放高度 h；水平面动摩擦因数 μ>0；g 取 10 N/kg 或 9.8 N/kg 不影响比例关系',
          cueWords: ['s=h/μ', '阻力越小滑得越远', '减速'],
          explanation: '把 v²=2gh 代入 ½mv²=μmgs，消去 m 和 g，得到 s=h/μ；μ 越小，滑行距离 s 越大、减速时间越长。'
        },
        {
          id: 'exp-slope-step-4',
          parentId: 'exp-slope-step-3',
          title: '理想光滑极限推出牛顿第一定律',
          latex: `${symTex('mu', 'neutral', '\\mu')}\\to 0\\Rightarrow ${symTex('a', 'acceleration', 'a')}=0,\\ ${symTex('v', 'kinematics', 'v')}\\ \\text{不变},\\ ${symTex('s', 'kinematics', 's')}\\to\\infty`,
          condition: '在实验事实（阻力越小滑行越远）基础上进行科学推理：设水平面绝对光滑、阻力为零',
          cueWords: ['理想实验', '牛顿第一定律', '匀速直线运动'],
          explanation: '阻力越小，小车滑行越远；合理外推到阻力为零时，小车速度不再减小，将永远做匀速直线运动，说明运动不需要力来维持。'
        }
      ],
      causalRules: [
        {
          paramKey: 'releaseH',
          effects: { h: 'up', v: 'up', s: 'up', t: 'up', mu: 'invariant', a: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '释放高度 h 增大：到达底端速度 v 增大，同一接触面上滑行距离 s=h/μ 与减速时间 t 都增大。'
              : '释放高度 h 减小：底端速度减小，滑行距离和减速时间都减小；接触面摩擦因数 μ 不变。'
        },
        {
          paramKey: 'surfaceType',
          effects: { mu: 'down', s: 'up', t: 'up', a: 'down', v: 'invariant', h: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '接触面由毛巾→棉布→木板→理想光滑变光滑：μ 减小，滑行距离 s=h/μ 增大、减速时间变长；理想光滑 μ=0 时 v 不变、s→∞。'
              : '接触面变粗糙：μ 增大，阻力增大，小车滑行距离变短、更快停下。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '控制变量：同一高度由静止释放',
        detail: '让同一小车从同一斜面的同一高度由静止滑下，保证小车到达水平面时速度相同；分别铺毛巾、棉布、木板，改变水平面阻力大小。'
      },
      {
        step: '02',
        title: '比较滑行距离，归纳阻力影响',
        detail: '观察小车在不同水平面上的停止位置：毛巾上最近，棉布上次之，木板上最远；接触面越光滑、阻力越小，小车速度减小得越慢，滑行距离越远。'
      },
      {
        step: '03',
        title: '科学推理得出牛顿第一定律',
        detail: '在实验事实基础上推理：若水平面绝对光滑、阻力为零，小车速度不再改变，将永远做匀速直线运动。物体不受外力时保持静止或匀速直线运动状态。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-slope-1',
        symbolKey: 'h',
        title: '小车从不同高度释放，或斜面倾角不同',
        detail: '必须让同一小车从同一斜面的同一高度由静止释放，才能保证到达底端速度相同；若高度不同，速度不同，无法比较阻力对滑行距离的影响。'
      },
      {
        id: 'pf-slope-2',
        symbolKey: 'mu',
        title: '把「阻力越小滑得越远」误说成「速度越大」',
        detail: '同一高度释放时，到达水平面的速度相同；阻力越小只是速度减小得越慢、滑行时间越长、距离越远。理想光滑是推理极限，不是实际实验能直接达到的条件。'
      },
      {
        id: 'pf-slope-3',
        symbolKey: 's',
        title: '把牛顿第一定律当成直接实验定律',
        detail: '牛顿第一定律是在斜面小车实验事实基础上通过科学推理概括出来的，不能由实验直接验证；物体保持原有运动状态的性质是惯性，惯性大小只由质量决定，与速度无关。'
      }
    ],
    variants: [
      {
        id: 'var-slope-height',
        title: '变式 1：释放高度改变后滑行距离',
        sourceTag: '中考斜面小车实验高频',
        prompt:
          '在探究阻力对物体运动影响的实验中，小车从 h=20 cm 高处由静止释放，在水平木板面上滑行 100 cm 后停下。若接触面不变，把释放高度改为 30 cm，小车在木板面上滑行距离约为（  ）',
        options: [
          '150 cm',
          '100 cm',
          '75 cm',
          '条件不足，无法判断'
        ],
        correctIndex: 0,
        solution:
          '同一接触面 μ 不变，由 s=h/μ 可知滑行距离与释放高度成正比；h 由 20 cm 变为 30 cm，s 变为原来的 1.5 倍，即 150 cm。',
        canvasPreset: { releaseH: 20, surfaceType: 2 },
        presetLabel: 'releaseH=20 cm, surfaceType=2（木板）'
      },
      {
        id: 'var-slope-ideal',
        title: '变式 2：理想光滑水平面上的运动',
        sourceTag: '中考牛顿第一定律推理变式',
        prompt:
          '若水平面绝对光滑、小车运动时不受任何阻力，小车从斜面滑到水平面后将（  ）',
        options: [
          '保持到达水平面时的速度做匀速直线运动，永不停止',
          '速度逐渐减小，最后停在水平面上',
          '立即停止运动，因为不再受推力',
          '做加速运动，因为重力继续作用'
        ],
        correctIndex: 0,
        solution:
          '水平面光滑时水平方向不受力，竖直方向重力与支持力平衡，合力为零；由牛顿第一定律，小车保持原有速度做匀速直线运动，永不停止。',
        canvasPreset: { releaseH: 20, surfaceType: 3 },
        presetLabel: 'releaseH=20 cm, surfaceType=3（理想光滑）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级下册 第八章 运动和力（第1节 牛顿第一定律）',
        requirement: 'core',
        note: '人教版八下第八章通过斜面小车探究阻力对物体运动的影响，并推理得出牛顿第一定律，是必做实验。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第7章 力与运动（科学探究：牛顿第一定律）',
        requirement: 'core',
        note: '沪科版八全第7章安排斜面小车实验探究阻力影响，强调控制变量与理想实验推理。'
      },
      'junior-sk': {
        included: true,
        book: '八年级下册 第9章 力与运动（牛顿第一定律）',
        requirement: 'core',
        note: '苏科版八下第9章通过斜面小车实验认识惯性，理解力是改变运动状态的原因。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级下册 第7章 运动和力（牛顿第一定律）',
        requirement: 'core',
        note: '北师大版八下第7章以斜面小车实验探究阻力对运动的影响，并建立惯性概念。'
      },
      'junior-jk': {
        included: true,
        book: '八年级下册 第8章 力与运动（牛顿第一定律）',
        requirement: 'core',
        note: '教科版八下第8章安排斜面小车实验，常考同一高度释放、滑行距离比较与理想推理。'
      },
      'junior-hy': {
        included: true,
        book: '八年级下册 第7章 运动和力（牛顿第一定律）',
        requirement: 'core',
        note: '沪粤版八下第7章通过斜面小车实验探究阻力对运动的影响，注重实验推理与惯性应用。'
      }
    },
    defaultBookSummary: '初中人教版八年级下册第八章运动和力；其余五套均在八年级力与运动/运动和力章，斜面小车探究阻力影响为必做实验'
  }
};

export const EXP_JUNIOR_ATOMS: KnowledgeAtom[] = [
  DENSITY_ATOM,
  FRICTION_ATOM,
  VOLT_AMPERE_ATOM,
  JOULE_ATOM,
  SOUND_ATOM,
  NEWTON_SLOPE_ATOM
];

export default EXP_JUNIOR_ATOMS;
