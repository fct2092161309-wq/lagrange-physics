import type { KnowledgeAtom } from '../types/lagrange';

/* ------------------------------------------------------------------ *
 * 星球 A 高阶知识原子（6 个）：变分 / 广义相对论 / 量子概率云 /
 * 三维电磁波 / 双黑洞引力波 / 量子双缝。
 *
 * 参数键名严格匹配 src/components/labs/advanced/ 对应实验：
 *   least-action-path  → bend / v0 / g
 *   gravity-well-3d    → mass / speed / ecc
 *   hydrogen-orbital-3d→ orbital / slice / spin
 *   em-wave-3d         → wavelength / amplitude / freq / pol
 *   binary-gw-3d       → qRatio / omega / amp
 *   double-slit-quantum→ wavelength / slitD / mode / detector
 *
 * 纯大学前沿原子无 planetB 面，以 wormholeBId 关联星球 B 最接近的标杆模型。
 * 每条含完整 L0–L3、Tufte 边注（l2Sidenotes）、极限退化（limitingCase）
 * 与 2024–2026 前沿参考文献（l3References）。
 * ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ *
 * 原子 4：最小作用量与拉格朗日方程
 * ------------------------------------------------------------------ */

const LEAST_ACTION_ATOM: KnowledgeAtom = {
  id: 'least-action-path',
  code: 'LAG-MECH-04',
  title: '最小作用量与拉格朗日方程',
  enTitle: 'Least Action & the Euler–Lagrange Equation',
  era: 'scientific-rev',
  domain: 'mechanics-action',
  year: 1788,
  yearLabel: '1788',
  figureIds: ['lagrange', 'euler', 'noether', 'feynman'],
  labId: 'least-action-path',
  labKind: '2d',
  params: [
    {
      key: 'bend',
      label: '试探轨弯曲度 b',
      symbolKey: 'S',
      role: 'neutral',
      min: -1,
      max: 1,
      step: 0.005,
      defaultValue: 0.55,
      unit: '—',
      digits: 2
    },
    {
      key: 'v0',
      label: '抛射初速度 v₀',
      symbolKey: 'v0',
      role: 'kinematics',
      min: 4,
      max: 24,
      step: 0.5,
      defaultValue: 12,
      unit: 'm/s',
      digits: 1
    },
    {
      key: 'g',
      label: '重力加速度 g',
      symbolKey: 'g',
      role: 'acceleration',
      min: 1.6,
      max: 24,
      step: 0.1,
      defaultValue: 9.8,
      unit: 'm/s²',
      digits: 1
    }
  ],
  prerequisites: ['projectile-gravity', 'harmonic-pendulum', 'energy-conservation'],
  leadsTo: ['gravity-well-3d', 'double-slit-quantum', 'quantum-field-theory'],
  wormholeBId: 'projectile-gravity',
  planetA: {
    l0WonderCaption:
      '小球从 A 到 B 有无数条走法，大自然偏偏挑中那条「作用量最小」的抛物线——任何偏离都会让作用量变大。',
    l0PlayPrompt: '拖动试探轨中点上下移动，看右下角 S(b) 曲线：真实路径处 δS=0，作用量取极小。',
    l1StoryTitle: '从费马最短时间到拉格朗日「没有图」的力学',
    l1Narrative:
      '1662 年费马提出光走时间最短的路径，把反射与折射统一为一条极值原理。莫佩尔蒂与欧拉把它推广为「最小作用量」：自然以最经济的方式行动。1788 年拉格朗日在《分析力学》中用广义坐标与变分法把整套力学写成纯分析方程，宣称「本书没有图」。哈密顿随后把原理凝练为 δS=0，诺特揭示对称性即守恒律，费曼则在 1948 年把作用量提升为量子振幅的权重。本实验让同端点、同时长的真实轨与试探轨同屏竞技：拖动中点，Simpson 数值积分实时告诉你——自然路径的作用量始终最小。',
    l2University:
      '作用量 S=∫_{t₁}^{t₂} L dt，拉格朗日量 L=T−V。真实运动使 S 取驻值 δS=0，对广义坐标 q 变分得欧拉—拉格朗日方程 d/dt(∂L/∂q̇)−∂L/∂q=0。均匀引力场中取 L=½m(ẋ²+ẏ²)−mgy，方程给出 ẍ=0、ÿ=−g，即平抛抛物线，与 projectile-gravity 原子一致。本实验固定抛射角 50°、质量 m=1，端点 A=(0,0)、B=(R,0)、时长 T=2v₀sinθ/g；试探轨 y_trial=y_true+b·η(t)，η 为两端为零的抛物线形变。对 S(b) 做 Simpson 数值积分得 S(b)=S₀+K·b²（一阶变分为零、二阶变分 K>0），故 b=0 处取极小。悬停 S/T/V/L 可联动高亮作用量、动能、势能与拉格朗日量。',
    l2Equations: [
      {
        label: '作用量与拉格朗日量',
        latex: 'S=\\int_{t_1}^{t_2} L\\,dt,\\qquad L=T-V',
        note: '真实路径使 S 取驻值（保守系统通常为极小）。'
      },
      {
        label: '欧拉—拉格朗日方程',
        latex: '\\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot q}-\\frac{\\partial L}{\\partial q}=0',
        note: '广义坐标 q 的运动方程；约束系统无需画图受力分析。'
      },
      {
        label: '均匀引力场抛体',
        latex: 'L=\\tfrac{1}{2}m(\\dot x^{2}+\\dot y^{2})-mgy\\;\\Rightarrow\\;\\ddot x=0,\\ \\ddot y=-g',
        note: '回到平抛抛物线，与竖切 projectile-gravity 原子一致。'
      },
      {
        label: '试探轨二阶变分',
        latex: 'S(b)=S_0+K b^{2},\\qquad \\delta S\\big|_{b=0}=0,\\ K>0',
        note: 'lab 用 Simpson 数值积分验证 b=0 处作用量极小。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-la-euler',
        title: '欧拉的「极大极小法则」',
        body: '欧拉 1744 年指出宇宙中一切变化都遵循某种极大或极小法则，并发展变分法，为最小作用量原理铺路。',
        figureId: 'euler'
      },
      {
        id: 'sn-la-lagrange',
        title: '「本书没有图」',
        body: '拉格朗日把力学从几何图解改写为纯分析方程，广义坐标让约束自动满足，是分析力学的诞生宣言。',
        figureId: 'lagrange'
      },
      {
        id: 'sn-la-noether',
        title: '对称性 → 守恒律',
        body: '诺特定理：L 不显含时间对应能量守恒，不显含某坐标对应该方向动量守恒。作用量框架统一了守恒律的来源。',
        figureId: 'noether'
      },
      {
        id: 'sn-la-feynman',
        title: '路径积分：作用量的量子化',
        body: '费曼把量子振幅写成对所有路径的 e^{iS/ħ} 求和；经典路径正是 ħ→0 时驻相叠加存活的那一条。',
        figureId: 'feynman'
      }
    ],
    limitingCase: {
      title: '经典极限：路径积分 → 最小作用量轨道',
      parameterLabel: '普朗克常数 ħ → 0（或作用量 S ≫ ħ）',
      fromEquation: '\\mathcal A=\\int \\mathcal D[x(t)]\\,e^{iS[x]/\\hbar}',
      toEquation: '\\delta S=0,\\qquad \\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot q}-\\frac{\\partial L}{\\partial q}=0',
      explanation:
        '当 S≫ħ 时相邻路径相位剧烈振荡而相消，只有 δS=0 的经典路径附近驻相叠加存活，量子路径积分退化为经典最小作用量轨道；这正是本实验「真实轨作用量最小」的量子根据。'
    },
    l3Frontier:
      '作用量原理是现代物理的统一语言：广义相对论来自 Einstein–Hilbert 作用量，标准模型来自规范不变作用量，弦论来自世界面作用量。变分与最优控制如今直接驱动量子工程——变分量子本征求解器 (VQE)、量子纠错脉冲优化、聚变等离子体位形控制都以极值原理为内核。2024 年诺贝尔物理学奖授予 Hopfield 与 Hinton，肯定统计物理能量函数/变分思想对机器学习的奠基作用；2024–2026 年量子纠错与聚变控制的进展，正是「作用量极值」从经典轨道走向量子与工程边界的延伸。',
    l3References: [
      {
        citation: 'Lagrange, Mécanique Analytique',
        year: '1788',
        insight: '广义坐标 + 变分原理统一约束系统力学，「本书没有图」。'
      },
      {
        citation: 'Noether, Invariante Variationsprobleme',
        year: '1918',
        insight: '连续对称性对应守恒律，把作用量提升为现代场论核心。'
      },
      {
        citation: 'Feynman, Space-Time Approach to Non-Relativistic Quantum Mechanics',
        year: '1948',
        insight: '路径积分把作用量写成量子振幅权重，经典轨道为驻相极限。'
      },
      {
        citation: 'Nobel Prize in Physics 2024: Hopfield & Hinton',
        year: '2024',
        insight: '统计物理能量函数与变分思想启发人工神经网络，获诺贝尔物理学奖。'
      },
      {
        citation: 'Peruzzo et al., A variational eigenvalue solver on a photonic quantum processor, Nature Communications',
        year: '2014',
        insight: '变分原理在量子计算中的直接应用（VQE），连接最小作用量与量子工程。'
      }
    ]
  }
};

/* ------------------------------------------------------------------ *
 * 原子 5：广义相对论时空弯曲（引力井 3D）
 * ------------------------------------------------------------------ */

const GRAVITY_WELL_ATOM: KnowledgeAtom = {
  id: 'gravity-well-3d',
  code: 'LAG-GR-05',
  title: '广义相对论时空弯曲',
  enTitle: 'General Relativity & Curved Spacetime',
  era: 'relativity-quantum',
  domain: 'relativity-gravity',
  year: 1915,
  yearLabel: '1915',
  figureIds: ['einstein', 'kepler', 'newton'],
  labId: 'gravity-well-3d',
  labKind: '3d',
  params: [
    {
      key: 'mass',
      label: '中心天体质量 M',
      symbolKey: 'M',
      role: 'neutral',
      min: 0.3,
      max: 3,
      step: 0.05,
      defaultValue: 1.2,
      unit: 'M☉',
      digits: 2
    },
    {
      key: 'speed',
      label: '轨道时间流速',
      symbolKey: 'v',
      role: 'kinematics',
      min: 0.1,
      max: 2.5,
      step: 0.05,
      defaultValue: 0.8,
      unit: '×',
      digits: 2
    },
    {
      key: 'ecc',
      label: '轨道偏心率 e',
      symbolKey: 'e',
      role: 'neutral',
      min: 0,
      max: 0.78,
      step: 0.01,
      defaultValue: 0.35,
      unit: '—',
      digits: 2
    }
  ],
  prerequisites: ['projectile-gravity', 'newton-laws', 'kepler-laws'],
  leadsTo: ['binary-gw-3d', 'black-hole-physics', 'cosmology'],
  wormholeBId: 'orbital-transfer',
  planetA: {
    l0WonderCaption:
      '把时空想象成一张发光的网格：放上质量，网格就凹陷下去；小球沿着凹陷「滚」出轨道，连光线也会拐弯。',
    l0PlayPrompt: '拖动质量 M 看网格凹陷深浅，调偏心率 e 看轨道从圆变扁，旋转视角观察光线偏折与开普勒椭圆。',
    l1StoryTitle: '引力不是力，是时空的几何',
    l1Narrative:
      '牛顿把引力写成超距的力，却坦言「我不做假设」解释其机制。1907 年爱因斯坦的「最快乐思想」——自由下落的人感觉不到自身重量——引出等效原理：引力与加速度局部不可区分。1915 年他完成广义相对论场方程，把引力归结为物质能量弯曲时空、时空引导物质沿测地线运动。惠勒后来概括为「物质告诉时空如何弯曲，时空告诉物质如何运动」。1919 年爱丁顿日全食观测证实光线偏折，爱因斯坦一夜成名。本实验用发光测地线网格、开普勒椭圆轨道与引力透镜光线，把这一几何图景搬到三维。',
    l2University:
      '广义相对论的核心是爱因斯坦场方程 G_μν+Λg_μν=(8πG/c⁴)T_μν：左边是时空曲率（度规 g_μν 及其导数），右边是物质能量动量。自由粒子沿测地线运动 d²x^μ/dτ²+Γ^μ_αβ (dx^α/dτ)(dx^β/dτ)=0。球对称真空解为史瓦西度规，视界半径 r_s=2GM/c²；弱场下光线偏折角 α=4GM/(c²b)。本实验的引力井嵌入高度 y(r)=−k·M·(1/(r+r₀)−1/(R+r₀)) 只是牛顿势的嵌入示意，并非真实时空形状；轨道用开普勒方程 M=E−e·sinE 牛顿迭代解出偏近点角 E，绘制偏心率 e 的椭圆，speed 缩放轨道时间流速。当 GM/(rc²)≪1 且 v≪c，测地线方程退化为牛顿引力。',
    l2Equations: [
      {
        label: '爱因斯坦场方程',
        latex: 'G_{\\mu\\nu}+\\Lambda g_{\\mu\\nu}=\\frac{8\\pi G}{c^{4}}T_{\\mu\\nu}',
        note: '物质能量决定时空曲率；Λ 为宇宙学常数。'
      },
      {
        label: '测地线方程',
        latex: '\\frac{d^{2}x^{\\mu}}{d\\tau^{2}}+\\Gamma^{\\mu}_{\\alpha\\beta}\\frac{dx^{\\alpha}}{d\\tau}\\frac{dx^{\\beta}}{d\\tau}=0',
        note: '自由落体沿弯曲时空的「最直」路径运动。'
      },
      {
        label: '史瓦西半径与光线偏折',
        latex: 'r_s=\\frac{2GM}{c^{2}},\\qquad \\alpha=\\frac{4GM}{c^{2}b}',
        note: '黑洞视界尺度；引力透镜偏折角（b 为碰撞参数）。'
      },
      {
        label: '开普勒方程（lab 轨道）',
        latex: 'M=E-e\\sin E',
        note: 'lab 用牛顿迭代解偏近点角 E，绘制偏心率 e 的椭圆轨道。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-gw-einstein',
        title: '等效原理：引力局部可消去',
        body: '自由下落的局部惯性系中引力消失；广义相对论把引力归结为度规与联络，而非传统意义上的力。',
        figureId: 'einstein'
      },
      {
        id: 'sn-gw-kepler',
        title: '从开普勒椭圆到测地线',
        body: 'lab 的开普勒椭圆轨道是弱场束缚轨道的直观呈现；偏心率 e 决定轨道形状，speed 缩放时间流速。',
        figureId: 'kepler'
      },
      {
        id: 'sn-gw-newton',
        title: '弱场低速回到牛顿',
        body: '当 GM/(rc²)≪1 且 v≪c，测地线方程退化为牛顿引力加速度；引力井网格凹陷只是嵌入示意，不是真实时空形状。',
        figureId: 'newton'
      }
    ],
    limitingCase: {
      title: '弱场低速极限：广义相对论 → 牛顿引力',
      parameterLabel: 'GM/(rc²) → 0 且 v/c → 0',
      fromEquation: '\\frac{d^{2}x^{\\mu}}{d\\tau^{2}}+\\Gamma^{\\mu}_{\\alpha\\beta}\\frac{dx^{\\alpha}}{d\\tau}\\frac{dx^{\\beta}}{d\\tau}=0',
      toEquation: '\\ddot{\\mathbf r}=-\\frac{GM}{r^{3}}\\mathbf r',
      explanation:
        '弱场下 g_00≈−(1+2Φ/c²)，测地线方程时间分量主导，退化为牛顿引力势 Φ=−GM/r 的加速度方程；lab 引力井网格是牛顿势的嵌入图示意，强场（黑洞附近）必须回到完整场方程。'
    },
    l3Frontier:
      '广义相对论已从「验证理论」变为「观测工具」：引力波天文学、黑洞成像与引力透镜宇宙学都建立在弯曲时空之上。2025 年 LIGO–Virgo–KAGRA 的 GW250114 以网络信噪比约 80 成为最清晰的双黑洞并合信号，直接检验霍金面积定理与 Kerr 黑洞性质；2026 年 JWST 确认 MoM-z14（z=14.44，大爆炸后约 2.8 亿年），其亮度挑战早期星系形成模型；NANOGrav 等脉冲星计时阵列 (2023) 给出纳赫兹随机引力波背景证据。时空弯曲正以前所未有的精度被丈量。',
    l3References: [
      {
        citation: 'Einstein, Die Feldgleichungen der Gravitation',
        year: '1915',
        insight: '广义相对论场方程，把引力解释为时空弯曲。'
      },
      {
        citation: 'LIGO–Virgo–KAGRA, GW250114 (DCC P2500421)',
        year: '2025',
        insight: '最清晰双黑洞并合信号（SNR≈80），检验霍金面积定理与 Kerr 性质。'
      },
      {
        citation: 'NASA/ESA/CSA JWST: MoM-z14 (z=14.44)',
        year: '2026',
        insight: '确认大爆炸后约 2.8 亿年星系，早期宇宙亮度/丰度挑战模型。'
      },
      {
        citation: 'EHT Collaboration, M87* / Sgr A* 黑洞照片',
        year: '2019 / 2022',
        insight: '强场引力与黑洞视界直接成像，验证广义相对论强场预言。'
      }
    ]
  }
};

/* ------------------------------------------------------------------ *
 * 原子 6：氢原子量子概率云（3D）
 * ------------------------------------------------------------------ */

const HYDROGEN_ORBITAL_ATOM: KnowledgeAtom = {
  id: 'hydrogen-orbital-3d',
  code: 'LAG-QM-06',
  title: '氢原子量子概率云',
  enTitle: 'Hydrogen Atom Quantum Probability Cloud',
  era: 'relativity-quantum',
  domain: 'quantum-frontier',
  year: 1926,
  yearLabel: '1926',
  figureIds: ['schrodinger', 'bohr', 'heisenberg', 'dirac'],
  labId: 'hydrogen-orbital-3d',
  labKind: '3d',
  params: [
    {
      key: 'orbital',
      label: '轨道态（0=1s,1=2p_z,2=2p_x,3=3d_z²,4=3d_xy）',
      symbolKey: 'orbital',
      role: 'field',
      min: 0,
      max: 4,
      step: 1,
      defaultValue: 1,
      unit: '—',
      digits: 0
    },
    {
      key: 'slice',
      label: '节面切片（0关/1开）',
      symbolKey: 'slice',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0/1',
      digits: 0
    },
    {
      key: 'spin',
      label: '自旋箭头（0关/1开）',
      symbolKey: 'spin',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 1,
      unit: '0/1',
      digits: 0
    }
  ],
  prerequisites: ['bohr-atom', 'wave-particle-duality', 'schrodinger-equation'],
  leadsTo: ['double-slit-quantum', 'quantum-chemistry', 'atomic-physics'],
  wormholeBId: 'em-induction-rod',
  planetA: {
    l0WonderCaption:
      '电子不是绕核转的小球，而是一团「概率云」：云越浓的地方越可能找到电子，不同轨道态长出不同形状的花瓣。',
    l0PlayPrompt: '切换 orbital 看 1s/2p/3d 概率云形状，开 slice 切开节面，开 spin 显示自旋箭头，旋转视角观察三维结构。',
    l1StoryTitle: '从玻尔轨道到薛定谔的概率云',
    l1Narrative:
      '1913 年玻尔把角动量量子化，成功解释氢原子光谱，但电子仍被想成沿固定轨道运行的小球。1924 年德布罗意提出物质波，1926 年薛定谔写下波动方程并解出氢原子：电子不再是轨迹，而是驻波——波函数 ψ 的模方 |ψ|² 给出在空间各点找到电子的概率。玻恩的概率解释让「轨道」(orbital) 彻底取代「轨道线」(orbit)。主量子数 n、角量子数 l、磁量子数 m 决定概率云的形状与节面：1s 球对称，2p 哑铃形，3d 四叶花瓣。本实验用 9000 颗按 |ψ|² 拒绝采样的粒子，把这一量子图景渲染成可旋转的三维概率云。',
    l2University:
      '氢原子由定态薛定谔方程 Ĥψ=Eψ 描述，Ĥ=−(ħ²/2m)∇²−e²/(4πε₀r)。库仑势中心力场下分离变量 ψ_nlm(r,θ,φ)=R_nl(r)·Y_l^m(θ,φ)，量子数 n=1,2,…，l=0,…,n−1，m=−l,…,l。能级 E_n=−13.6 eV/n² 只依赖 n；玻尔半径 a₀=4πε₀ħ²/(me²)≈0.529 Å 设定概率云尺度。概率密度 P(r)=|ψ_nlm|²，节面处 ψ=0（径向节面 n−l−1 个、角向节面 l 个）。lab 用径向 Gamma 分布 × 角向拒绝采样生成 |ψ|² 粒子云，正负相位双色显示；slice 切开节面，spin 箭头为自旋示意（非相对论概率云不含精细结构，自旋由狄拉克方程自然导出）。',
    l2Equations: [
      {
        label: '定态薛定谔方程',
        latex: '\\hat H\\psi=E\\psi,\\qquad \\hat H=-\\frac{\\hbar^{2}}{2m}\\nabla^{2}-\\frac{e^{2}}{4\\pi\\varepsilon_0 r}',
        note: '氢原子库仑势下的本征值问题。'
      },
      {
        label: '波函数分离变量',
        latex: '\\psi_{nlm}(r,\\theta,\\varphi)=R_{nl}(r)\\,Y_{l}^{m}(\\theta,\\varphi)',
        note: '径向 × 球谐；量子数 n,l,m 决定概率云形状。'
      },
      {
        label: '能级与玻尔半径',
        latex: 'E_n=-\\frac{13.6\\,\\text{eV}}{n^{2}},\\qquad a_0=\\frac{4\\pi\\varepsilon_0\\hbar^{2}}{me^{2}}\\approx0.529\\,\\text{Å}',
        note: '能级只依赖 n；a₀ 是概率云的特征尺度。'
      },
      {
        label: '概率密度与节面',
        latex: 'P(\\mathbf r)=|\\psi_{nlm}(\\mathbf r)|^{2}',
        note: 'lab 9000 粒子按 |ψ|² 拒绝采样；节面处 ψ=0，概率为零。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-h-schrodinger',
        title: '波动力学给出概率云',
        body: '薛定谔 1926 年解氢原子，波函数模方即概率密度；轨道不是轨迹而是驻波形状，orbital 取代 orbit。',
        figureId: 'schrodinger'
      },
      {
        id: 'sn-h-bohr',
        title: '从玻尔轨道到量子轨道',
        body: '玻尔 1913 年量子化角动量成功解释光谱，但仍是半经典轨道；量子力学用 n,l,m 与概率云取代确定轨迹。',
        figureId: 'bohr'
      },
      {
        id: 'sn-h-heisenberg',
        title: '为什么没有确定轨迹',
        body: '不确定性原理 ΔxΔp≥ħ/2 禁止电子同时有确定位置与动量，只能用概率云描述其空间分布。',
        figureId: 'heisenberg'
      },
      {
        id: 'sn-h-dirac',
        title: '自旋与相对论修正',
        body: '狄拉克方程自然给出自旋与精细结构；lab 自旋箭头是示意，非相对论概率云本身不含精细结构。',
        figureId: 'dirac'
      }
    ],
    limitingCase: {
      title: '对应原理极限：量子概率云 → 玻尔轨道',
      parameterLabel: '主量子数 n → ∞',
      fromEquation: 'P(\\mathbf r)=|\\psi_{nlm}|^{2},\\qquad E_n=-13.6\\,\\text{eV}/n^{2}',
      toEquation: 'L=n\\hbar,\\qquad r_n=n^{2}a_0',
      explanation:
        '当 n 很大时相邻能级间距趋于连续，概率云峰值逼近经典圆轨道半径（玻尔对应原理）；但低 n 时量子节面与角向分布无经典对应，概率云本质不可还原为轨迹。'
    },
    l3Frontier:
      '氢原子概率云是量子力学最干净的解析解，也是量子化学、原子钟与量子信息的起点。量子比特本质上是可控的二能级「人工原子」，其叠加与纠缠正是概率云图景的工程化。2024 年 Google Willow 实现表面码量子纠错低于阈值，2025 年诺贝尔物理学奖授予 Clarke、Devoret 与 Martinis 表彰宏观电路中的量子隧穿与能量量子化（超导量子比特基础），同年联合国设立「国际量子科学技术年」纪念量子力学诞生 100 周年；2026 年 Quantinuum 离子阱逻辑比特错误率再创新低。从氢原子到量子处理器，概率云正在被逐比特操控。',
    l3References: [
      {
        citation: 'Schrödinger, Quantisierung als Eigenwertproblem',
        year: '1926',
        insight: '波动力学本征值问题解出氢原子能级与波函数。'
      },
      {
        citation: 'Google Quantum AI, Quantum error correction below the surface code threshold, Nature',
        year: '2024',
        insight: 'Willow 表面码低于阈值，量子态操控走向工程化。'
      },
      {
        citation: 'Nobel Prize in Physics 2025: Clarke, Devoret & Martinis',
        year: '2025',
        insight: '宏观电路量子隧穿与能量量子化，超导量子比特基础。'
      },
      {
        citation: 'UNESCO 国际量子科学技术年 (IYQ)',
        year: '2025',
        insight: '量子力学诞生 100 周年，全球量子科学传播与能力建设。'
      }
    ]
  }
};

/* ------------------------------------------------------------------ *
 * 原子 7：麦克斯韦三维电磁波
 * ------------------------------------------------------------------ */

const EM_WAVE_ATOM: KnowledgeAtom = {
  id: 'em-wave-3d',
  code: 'LAG-EM-07',
  title: '麦克斯韦三维电磁波',
  enTitle: 'Maxwell’s Three-Dimensional Electromagnetic Wave',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1865,
  yearLabel: '1865',
  figureIds: ['maxwell', 'faraday', 'einstein', 'yang'],
  labId: 'em-wave-3d',
  labKind: '3d',
  params: [
    {
      key: 'wavelength',
      label: '波长 λ（视觉单位）',
      symbolKey: 'lambda',
      role: 'field',
      min: 1.2,
      max: 6,
      step: 0.1,
      defaultValue: 2.6,
      unit: 'u',
      digits: 1
    },
    {
      key: 'amplitude',
      label: '振幅 A',
      symbolKey: 'A',
      role: 'field',
      min: 0.2,
      max: 1.8,
      step: 0.05,
      defaultValue: 0.9,
      unit: 'u',
      digits: 2
    },
    {
      key: 'freq',
      label: '频率 f（视觉）',
      symbolKey: 'f',
      role: 'field',
      min: 0.1,
      max: 2.5,
      step: 0.05,
      defaultValue: 0.6,
      unit: 'Hz',
      digits: 2
    },
    {
      key: 'pol',
      label: '偏振（0线偏振/1圆偏振）',
      symbolKey: 'pol',
      role: 'field',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0/1',
      digits: 0
    }
  ],
  prerequisites: ['em-induction-rod', 'faraday-law', 'ampere-law'],
  leadsTo: ['double-slit-quantum', 'optics', 'quantum-electrodynamics'],
  wormholeBId: 'em-induction-rod',
  planetA: {
    l0WonderCaption:
      '电场和磁场互相「推着」向前跑：E 上下振荡、B 左右振荡，两者垂直又同步，以光速冲出——这就是光。',
    l0PlayPrompt: '拖波长 λ 看疏密，调振幅 A 看箭头长短，切 pol 在线偏振/圆偏振间切换，旋转视角看 E⊥B⊥传播方向。',
    l1StoryTitle: '法拉第的场线与麦克斯韦的方程',
    l1Narrative:
      '1831 年法拉第发现电磁感应，用「力线」把电磁作用想象为充满空间的场。麦克斯韦把这一图景写成方程，并补上关键一项——位移电流：变化的电场也能激发磁场。于是电场与磁场可以脱离电荷电流，互相激发、以波的形式传播。1865 年他算出这种波的速度恰好等于光速，断言「光就是电磁波」。1887 年赫兹用火花隙实验产生并接收电磁波，证实预言。本实验把 E、B 矢量阵列、包络线与坡印廷传播轴搬到三维，让你亲眼看到横波的正交结构与偏振。',
    l2University:
      '真空麦克斯韦方程组：∇·E=ρ/ε₀、∇·B=0、∇×E=−∂B/∂t、∇×B=μ₀J+μ₀ε₀∂E/∂t。无源区取旋度得波动方程 ∇²E=μ₀ε₀∂²E/∂t²，波速 c=1/√(μ₀ε₀)。平面波解 E=E₀cos(kx−ωt)ŷ、B=B₀cos(kx−ωt)ẑ，满足 E⊥B⊥k、E=cB、ω/k=c。能流由坡印廷矢量 S=E×B/μ₀ 沿传播方向给出。偏振描述 E 矢量端点轨迹：线偏振（pol=0）E 沿固定方向振荡，圆偏振（pol=1）两个正交分量等幅、相位差 π/2，端点画圆。lab 中 B 按 E/c 的视觉比例绘制，S 箭头沿传播轴，wavelength/amplitude/freq 分别控制空间周期、振幅与时间振荡率。',
    l2Equations: [
      {
        label: '麦克斯韦方程组（真空）',
        latex: '\\nabla\\cdot\\mathbf E=\\frac{\\rho}{\\varepsilon_0},\\ \\nabla\\cdot\\mathbf B=0,\\ \\nabla\\times\\mathbf E=-\\frac{\\partial\\mathbf B}{\\partial t},\\ \\nabla\\times\\mathbf B=\\mu_0\\mathbf J+\\mu_0\\varepsilon_0\\frac{\\partial\\mathbf E}{\\partial t}',
        note: '位移电流项让电磁场脱离源以波传播。'
      },
      {
        label: '电磁波动方程与光速',
        latex: '\\nabla^{2}\\mathbf E=\\mu_0\\varepsilon_0\\frac{\\partial^{2}\\mathbf E}{\\partial t^{2}},\\qquad c=\\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}}',
        note: '真空中以光速 c 传播的横波。'
      },
      {
        label: '横波关系与坡印廷矢量',
        latex: '\\mathbf E\\perp\\mathbf B\\perp\\mathbf k,\\quad E=cB,\\quad \\mathbf S=\\frac{1}{\\mu_0}\\mathbf E\\times\\mathbf B',
        note: 'lab 中 B 按 E/c 视觉比例绘制，S 沿传播轴。'
      },
      {
        label: '线偏振与圆偏振',
        latex: '\\mathbf E=E_0\\cos(kx-\\omega t)\\hat y\\ (\\text{线});\\quad \\mathbf E=E_0[\\cos(kx-\\omega t)\\hat y+\\sin(kx-\\omega t)\\hat z]\\ (\\text{圆})',
        note: 'pol=0 线偏振，pol=1 圆偏振（正交分量相位差 π/2）。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-emw-maxwell',
        title: '位移电流：神来之笔',
        body: '麦克斯韦补上 μ₀ε₀∂E/∂t 项，使变化的电场激发磁场，电磁场得以脱离源传播，并推出波速等于光速。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-emw-faraday',
        title: '场线：从超距到近距',
        body: '法拉第的力线图景把电磁作用从超距力改写为充满空间的场，是麦克斯韦方程的物理直觉来源。',
        figureId: 'faraday'
      },
      {
        id: 'sn-emw-einstein',
        title: '光量子与相对论的双重起点',
        body: '爱因斯坦 1905 年既提出光量子（光电效应），又以电磁波速不变建立狭义相对论——经典电磁波同时孕育了量子与相对论。',
        figureId: 'einstein'
      },
      {
        id: 'sn-emw-yang',
        title: '从 U(1) 到非阿贝尔规范场',
        body: '麦克斯韦理论是 U(1) 规范场；杨振宁—米尔斯 1954 年把它推广到非阿贝尔 SU(2)，成为标准模型的骨架。',
        figureId: 'yang'
      }
    ],
    limitingCase: {
      title: '几何光学极限：波动光学 → 光线',
      parameterLabel: '波长 λ → 0（λ ≪ 系统尺度）',
      fromEquation: '\\nabla^{2}\\mathbf E=\\mu_0\\varepsilon_0\\frac{\\partial^{2}\\mathbf E}{\\partial t^{2}}',
      toEquation: '\\delta\\!\\int n\\,ds=0\\quad(\\text{费马原理})',
      explanation:
        '当波长远小于光学系统尺度，衍射可忽略，波动方程的程函 (eikonal) 近似给出光线沿光程极值传播（费马原理），回到几何光学；lab 中把 λ 调小可观察波动性减弱、光线图景浮现。'
    },
    l3Frontier:
      '电磁波理论既是经典场论的巅峰，也是量子光学与规范场论的起点。光子是电磁场的量子，单光子级电磁波操控支撑量子通信与量子计算；阿秒光脉冲让人类「看见」电子动力学。2023 年诺贝尔物理学奖授予 Agostini、Krausz 与 L’Huillier 表彰阿秒光脉冲；2025 年「国际量子科学技术年」聚焦量子光学与光子学前沿；中国「墨子号」星地量子密钥分发持续推进单光子级电磁波的信息承载。从麦克斯韦方程到 U(1) 规范场再到杨—米尔斯理论，电磁波的语言一路通向标准模型。',
    l3References: [
      {
        citation: 'Maxwell, A Dynamical Theory of the Electromagnetic Field',
        year: '1865',
        insight: '场方程统一电、磁与光，预言电磁波以光速传播。'
      },
      {
        citation: 'Hertz, 火花隙电磁波产生与接收实验',
        year: '1887',
        insight: '实验验证麦克斯韦电磁波预言。'
      },
      {
        citation: 'Nobel Prize in Physics 2023: Agostini, Krausz & L’Huillier（阿秒光脉冲）',
        year: '2023',
        insight: '阿秒电磁脉冲观测电子动力学，开启阿秒物理。'
      },
      {
        citation: 'Yang & Mills, Conservation of Isotopic Spin and Isotopic Gauge Invariance',
        year: '1954',
        insight: '非阿贝尔规范场推广麦克斯韦 U(1)，奠定标准模型。'
      },
      {
        citation: 'UNESCO 国际量子科学技术年：量子光学与光子学前沿',
        year: '2025',
        insight: '电磁场量子化（光子）支撑量子通信、量子计算与精密测量。'
      }
    ]
  }
};

/* ------------------------------------------------------------------ *
 * 原子 8：双黑洞引力波与 LIGO（3D）
 * ------------------------------------------------------------------ */

const BINARY_GW_ATOM: KnowledgeAtom = {
  id: 'binary-gw-3d',
  code: 'LAG-GR-08',
  title: '双黑洞引力波与 LIGO',
  enTitle: 'Binary Black Hole Gravitational Waves & LIGO',
  era: 'modern-frontier',
  domain: 'relativity-gravity',
  year: 2015,
  yearLabel: '2015-09-14',
  figureIds: ['einstein', 'kepler', 'newton'],
  labId: 'binary-gw-3d',
  labKind: '3d',
  params: [
    {
      key: 'qRatio',
      label: '质量比 q=m₂/m₁',
      symbolKey: 'q',
      role: 'neutral',
      min: 0.15,
      max: 1,
      step: 0.05,
      defaultValue: 0.6,
      unit: '—',
      digits: 2
    },
    {
      key: 'omega',
      label: '轨道角速度 Ω',
      symbolKey: 'omega',
      role: 'kinematics',
      min: 0.1,
      max: 2.5,
      step: 0.05,
      defaultValue: 0.7,
      unit: 'rad/s',
      digits: 2
    },
    {
      key: 'amp',
      label: '引力波应变幅值 h',
      symbolKey: 'h',
      role: 'field',
      min: 0.05,
      max: 1.6,
      step: 0.05,
      defaultValue: 0.7,
      unit: '×10⁻²¹',
      digits: 2
    }
  ],
  prerequisites: ['gravity-well-3d', 'general-relativity', 'orbital-mechanics'],
  leadsTo: ['multi-messenger-astronomy', 'black-hole-thermodynamics', 'cosmology'],
  wormholeBId: 'orbital-transfer',
  planetA: {
    l0WonderCaption:
      '两个黑洞互相绕转，把时空网格搅出螺旋涟漪——涟漪以光速向外扩散，这就是引力波。LIGO 听到了它。',
    l0PlayPrompt: '调质量比 q 看两黑洞大小与质心位置，调角速度 Ω 看绕转快慢与涟漪频率，调幅值 h 看时空网格起伏强弱。',
    l1StoryTitle: '百年预言：从爱因斯坦到 LIGO 的一声「啁啾」',
    l1Narrative:
      '1916 年爱因斯坦由线性化场方程预言引力波：加速的质量四极矩会激起时空涟漪，以光速传播。但效应极其微弱，爱因斯坦本人一度怀疑其可观测性。1974 年 Hulse 与 Taylor 发现双脉冲星轨道周期衰减，间接证实引力波辐射带走能量（1993 年诺奖）。2015 年 9 月 14 日，LIGO 两台相距 3000 公里的激光干涉仪同时捕捉到 GW150914——两个约 30 倍太阳质量黑洞并合的「啁啾」信号，应变仅约 10⁻²¹。2016 年 2 月 11 日发布会上 David Reitze 宣布「我们探测到了引力波。我们做到了！」，2017 年诺奖授予 Weiss、Barish 与 Thorne。本实验把双黑洞绕转与四极螺旋涟漪搬到三维时空网格。',
    l2University:
      '弱场下度规微扰 h_μν 满足波动方程，远场四极辐射 h_ij≈(2G/c⁴r)·d²Q_ij/dt²，Q_ij 为质量四极矩。双星绕质心做开普勒运动 Ω²=G(m₁+m₂)/a³，引力波频率 f_GW=2f_orb（四极辐射每轨道两周期）。应变量级 h∼10⁻²¹，LIGO 4 km 臂长变化 ΔL=h·L∼10⁻¹⁸ m，仅质子尺度的千分之一，靠激光干涉与法布里—珀罗腔放大测量。质量比 q=m₂/m₁ 决定两黑洞绕质心半径 r₁=q·a/(1+q)、r₂=a/(1+q)。lab 用 retarded time 在时空网格上传播 cos(2φ−2Ωt_ret) 四极螺旋涟漪，qRatio/omega/amp 分别控制质量比、轨道角速度与应变幅值（视觉化）。',
    l2Equations: [
      {
        label: '线性化引力波与四极辐射',
        latex: 'h_{ij}\\simeq\\frac{2G}{c^{4}r}\\frac{d^{2}Q_{ij}}{dt^{2}}',
        note: '引力波由质量四极矩的二阶时间导数产生。'
      },
      {
        label: '双星轨道与引力波频率',
        latex: '\\Omega^{2}=\\frac{G(m_1+m_2)}{a^{3}},\\qquad f_{\\text{GW}}=2f_{\\text{orb}}',
        note: 'Ω 为轨道角速度，四极辐射频率约为轨道频率 2 倍。'
      },
      {
        label: '应变量级与 LIGO 灵敏度',
        latex: 'h\\sim10^{-21},\\qquad \\Delta L=h\\cdot L\\sim10^{-18}\\,\\text{m}',
        note: '4 km 臂长变化仅质子尺度的千分之一。'
      },
      {
        label: '质量比与质心半径',
        latex: 'q=\\frac{m_2}{m_1},\\qquad r_1=\\frac{q}{1+q}a,\\ \\ r_2=\\frac{1}{1+q}a',
        note: 'lab 中 qRatio 决定两黑洞绕质心的半径分配。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-bgw-einstein',
        title: '百年前的预言',
        body: '爱因斯坦 1916 年由线性化场方程预言引力波；2015 年 LIGO 直接探测 GW150914，验证百年预言。',
        figureId: 'einstein'
      },
      {
        id: 'sn-bgw-kepler',
        title: '双星绕转的开普勒基础',
        body: 'inspiral 阶段双黑洞绕质心轨道仍由开普勒定律主导，Ω²a³=G(m₁+m₂)；质量比决定质心位置。',
        figureId: 'kepler'
      },
      {
        id: 'sn-bgw-newton',
        title: '从牛顿轨道到相对论啁啾',
        body: '牛顿引力给出闭合椭圆；GR 中引力波辐射带走能量，轨道收缩、频率上升，形成频率与幅值齐升的啁啾信号。',
        figureId: 'newton'
      }
    ],
    limitingCase: {
      title: '弱场极限：引力波 → 牛顿潮汐力',
      parameterLabel: '应变 h → 0 且源速度 v/c → 0',
      fromEquation: 'h_{ij}\\simeq\\frac{2G}{c^{4}r}\\ddot Q_{ij}',
      toEquation: '\\Delta a_i=-\\partial_i\\partial_j\\Phi\\,\\Delta x^j',
      explanation:
        '当应变 h 极小、源低速时，引力波退化为牛顿潮汐力对测试质量的微扰，LIGO 测量的正是这种潮汐引起的臂长差；强场并合与铃宕阶段需数值相对论求解完整场方程。'
    },
    l3Frontier:
      '引力波已开启多信使天文学：2017 年 GW170817 双中子星并合同时看到引力波与电磁对应体，证实重元素 r-过程合成。2025 年 GW250114 以网络信噪比约 80 成为十年级最清晰黑洞并合信号，直接检验霍金面积定理与 Kerr 黑洞性质；NANOGrav 等脉冲星计时阵列 (2023) 给出纳赫兹随机引力波背景证据，可能来自超大质量双黑洞群体。未来 LISA 空间干涉仪将打开毫赫兹波段。从 LIGO 的「一声啁啾」到引力波背景，时空涟漪正成为丈量宇宙的新感官。',
    l3References: [
      {
        citation: 'Einstein, Näherungsweise Integration der Feldgleichungen der Gravitation',
        year: '1916',
        insight: '由线性化场方程预言引力波。'
      },
      {
        citation: 'LIGO Scientific Collaboration, Observation of Gravitational Waves from a Binary Black Hole Merger (GW150914)',
        year: '2016',
        insight: '首次直接探测双黑洞并合引力波，2017 年诺奖。'
      },
      {
        citation: 'LIGO–Virgo–KAGRA, GW250114: 最清晰黑洞并合信号',
        year: '2025',
        insight: 'SNR≈80，检验霍金面积定理与 Kerr 性质。'
      },
      {
        citation: 'NANOGrav, 15 年脉冲星计时引力波背景证据',
        year: '2023',
        insight: '纳赫兹随机引力波背景，或来自超大质量双黑洞群体。'
      }
    ]
  }
};

/* ------------------------------------------------------------------ *
 * 原子 9：双缝干涉与单光子叠加
 * ------------------------------------------------------------------ */

const DOUBLE_SLIT_ATOM: KnowledgeAtom = {
  id: 'double-slit-quantum',
  code: 'LAG-QM-09',
  title: '双缝干涉与单光子叠加',
  enTitle: 'Double-Slit Interference & Single-Photon Superposition',
  era: 'relativity-quantum',
  domain: 'quantum-frontier',
  year: 1905,
  yearLabel: '1801 / 1905',
  figureIds: ['einstein', 'bohr', 'heisenberg', 'feynman'],
  labId: 'double-slit-quantum',
  labKind: '2d',
  params: [
    {
      key: 'wavelength',
      label: '波长 λ',
      symbolKey: 'lambda',
      role: 'field',
      min: 380,
      max: 750,
      step: 5,
      defaultValue: 550,
      unit: 'nm',
      digits: 0
    },
    {
      key: 'slitD',
      label: '双缝间距 d',
      symbolKey: 'd',
      role: 'neutral',
      min: 2,
      max: 12,
      step: 0.5,
      defaultValue: 6,
      unit: 'μm',
      digits: 1
    },
    {
      key: 'mode',
      label: '模式（0波动/1单光子）',
      symbolKey: 'mode',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0/1',
      digits: 0
    },
    {
      key: 'detector',
      label: '路径探测器（0关/1开）',
      symbolKey: 'detector',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0/1',
      digits: 0
    }
  ],
  prerequisites: ['em-wave-3d', 'wave-particle-duality', 'superposition'],
  leadsTo: ['hydrogen-orbital-3d', 'quantum-information', 'quantum-computing'],
  wormholeBId: 'wave-vibration-dual',
  planetA: {
    l0WonderCaption:
      '一颗一颗光子发射，屏幕上先出现随机亮点，攒够了竟拼出干涉条纹——每颗光子好像「同时穿过两条缝」。可一旦装探测器看它走哪条缝，条纹立刻消失。',
    l0PlayPrompt: '切 mode 到单光子，看亮点逐颗累积成条纹；开 detector，条纹瞬间变成两条亮带。调 λ 和 d 看条纹间距 Δy=λL/d。',
    l1StoryTitle: '量子力学的「唯一奥秘」',
    l1Narrative:
      '1801 年托马斯·杨用双缝干涉证明光是波。1905 年爱因斯坦提出光量子，光又是一份份粒子。波粒二象性在双缝实验中达到极致：把光强降到一次只有一颗光子，长时间累积仍出现干涉条纹——每颗光子似乎同时穿过两条缝、与自己干涉。可一旦在缝后装探测器判断它走哪条缝，干涉条纹立刻消失，只剩两条亮带。玻尔以互补原理概括：波动性与粒子性互斥又互补，取决于实验安排。费曼称双缝是量子力学「唯一的奥秘」，路径积分正是对「所有可能路径」求和。本实验让你逐颗发射光子、开关路径探测器，亲眼看到叠加与退相干。',
    l2University:
      '双缝量子态为两条路径的叠加 ψ=ψ₁+ψ₂，屏上概率 I=|ψ|²=|ψ₁|²+|ψ₂|²+2Re(ψ₁*ψ₂)，交叉项即干涉项。条纹间距 Δy=λL/d（lab 中 L=1 m、d=slitD μm、λ nm），单缝衍射包络 I∝sinc²(πa·sinθ/λ)，缝宽 a=d/4。开启路径探测器使两条路径与探测器纠缠、退相干，干涉项被抹去，I_det=|ψ₁|²+|ψ₂|²（非相干相加），条纹消失。这体现玻尔互补原理与海森堡不确定性：获取路径信息必然扰动相位。lab 波模式绘制惠更斯波前与干涉条纹，光子模式按 |ψ|² 逐颗采样累积，detector 开关瞬间清空累积并破坏干涉。',
    l2Equations: [
      {
        label: '叠加态与干涉概率',
        latex: '\\psi=\\psi_1+\\psi_2,\\qquad I=|\\psi|^{2}=|\\psi_1|^{2}+|\\psi_2|^{2}+2\\mathrm{Re}(\\psi_1^{*}\\psi_2)',
        note: '干涉项是量子叠加的核心；探测路径使其消失。'
      },
      {
        label: '条纹间距',
        latex: '\\Delta y=\\frac{\\lambda L}{d}',
        note: 'lab 中 L=1 m、d=slitD μm、λ nm；Δy 与 λ 正比、与 d 反比。'
      },
      {
        label: '单缝衍射包络',
        latex: 'I(\\theta)\\propto\\mathrm{sinc}^{2}\\!\\Big(\\frac{\\pi a\\sin\\theta}{\\lambda}\\Big),\\quad a=d/4',
        note: 'lab 缝宽 a=d/4，衍射包络调制双缝条纹。'
      },
      {
        label: '路径探测与退相干',
        latex: 'I_{\\text{det}}=|\\psi_1|^{2}+|\\psi_2|^{2}',
        note: '开 detector 后干涉项消失，只剩两缝强度非相干相加。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-ds-feynman',
        title: '「唯一的奥秘」',
        body: '费曼在《费曼物理学讲义》卷 III 开篇以双缝实验概括量子力学全部反直觉之处；路径积分是对所有路径求和。',
        figureId: 'feynman'
      },
      {
        id: 'sn-ds-bohr',
        title: '互补原理',
        body: '玻尔指出波动性与粒子性互斥又互补：实验安排决定显现哪一面，路径探测与干涉条纹不可同时兼得。',
        figureId: 'bohr'
      },
      {
        id: 'sn-ds-heisenberg',
        title: '测量扰动与不确定性',
        body: '获取路径信息必然扰动光子相位，使干涉项退相干消失；这是不确定性原理在双缝中的体现。',
        figureId: 'heisenberg'
      },
      {
        id: 'sn-ds-einstein',
        title: '光量子：波粒二象性的起点',
        body: '爱因斯坦 1905 年光量子假说让光兼具粒子性，与杨 1801 年的波动性共同构成双缝实验的张力。',
        figureId: 'einstein'
      }
    ],
    limitingCase: {
      title: '经典极限：量子叠加 → 经典概率/光线',
      parameterLabel: '路径探测开启（退相干）或波长 λ → 0',
      fromEquation: 'I=|\\psi_1+\\psi_2|^{2}',
      toEquation: 'I=|\\psi_1|^{2}+|\\psi_2|^{2}\\ (\\text{探测});\\quad \\Delta y=\\lambda L/d\\to0\\ (\\lambda\\to0)',
      explanation:
        '开启路径探测器使叠加退相干，干涉项消失，回到经典概率相加；或波长趋于零时条纹间距趋于零、波动性不可分辨，回到几何光学/经典粒子图景。两种极限都抹去量子干涉。'
    },
    l3Frontier:
      '双缝叠加是量子信息的最小单元：量子比特正是「同时穿过两条缝」的可控叠加，纠缠与干涉是量子计算与量子通信的资源。2022 年诺贝尔物理学奖授予 Aspect、Clauser 与 Zeilinger 表彰纠缠光子实验与 Bell 不等式违反；2024 年 Google Willow 实现表面码量子纠错低于阈值，把脆弱叠加态工程化保护；2025 年「国际量子科学技术年」纪念量子力学百年；2026 年 Quantinuum 离子阱逻辑比特错误率再创新低（厂商发布，待独立复现）。从单光子双缝到纠错逻辑比特，叠加原理正被逐比特驾驭。',
    l3References: [
      {
        citation: 'Thomas Young, 双缝干涉实验',
        year: '1801',
        insight: '以干涉条纹证明光的波动性。'
      },
      {
        citation: 'Feynman, The Feynman Lectures on Physics, Vol. III',
        year: '1965',
        insight: '双缝实验是量子力学「唯一的奥秘」，路径积分由此展开。'
      },
      {
        citation: 'Nobel Prize in Physics 2022: Aspect, Clauser & Zeilinger',
        year: '2022',
        insight: '纠缠光子实验与 Bell 不等式违反，量子信息科学奠基。'
      },
      {
        citation: 'Google Quantum AI, Willow 表面码量子纠错低于阈值, Nature',
        year: '2024',
        insight: '叠加/纠缠态的工程化保护，纠错从有害变为有益。'
      },
      {
        citation: 'Quantinuum Helios 纠错逻辑比特（厂商发布，待独立复现）',
        year: '2026',
        insight: '离子阱纠错逻辑比特每轮错误率新纪录。'
      }
    ]
  }
};

export const ADVANCED_ATOMS: KnowledgeAtom[] = [
  LEAST_ACTION_ATOM,
  GRAVITY_WELL_ATOM,
  HYDROGEN_ORBITAL_ATOM,
  EM_WAVE_ATOM,
  BINARY_GW_ATOM,
  DOUBLE_SLIT_ATOM
];

export default ADVANCED_ATOMS;
