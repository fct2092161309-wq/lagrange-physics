import type { HistoricalEvent } from '../types/lagrange';

/**
 * 30 个古今物理史里程碑：公元前《墨经》/浮力 → 2024–2026 量子纠错/聚变点火/JWST。
 * 覆盖 5 时代 × 5 泳道（古代与相对论量子时代填满五泳道，其余按史实分布）；
 * 每个 figureId 均可在 FIGURES 解析，atomId 指向竖切标杆原子或高阶原子。
 * 高阶 atomId 在索引接入 ADVANCED_ATOMS 前由 getAtomById 优雅回退，消费端 filter(Boolean) 不崩溃。
 * 前沿条目口径：同行评议/官方任务为准，厂商发布另行标注（见 docs/physics-history-atlas.md §6）。
 */
export const EVENTS: HistoricalEvent[] = [
  {
    id: 'evt-mozi-optics',
    year: -400,
    yearLabel: '约公元前 4 世纪',
    title: '《墨经》记录小孔成像与光的直线传播',
    era: 'ancient',
    domain: 'field-em-optics',
    summary:
      '《墨经》以暗室内倒立像说明光沿直线传播与小孔成像，是中国古代光学经验的系统记录。',
    figureIds: ['mozi'],
    atomId: 'double-slit-quantum'
  },
  {
    id: 'evt-mozi-atom',
    year: -400,
    yearLabel: '约公元前 4 世纪',
    title: '《墨经》提出「端」的原子式见解',
    era: 'ancient',
    domain: 'quantum-frontier',
    summary:
      '《墨经》把不可再分的最小单位称为「端」，体现古代对物质连续与间断的早期思辨。',
    figureIds: ['mozi']
  },
  {
    id: 'evt-aristotle-cosmos',
    year: -350,
    yearLabel: '约公元前 4 世纪',
    title: '亚里士多德《天论》建立地心同心球宇宙',
    era: 'ancient',
    domain: 'relativity-gravity',
    summary:
      '亚里士多德区分月上永恒圆周运动与月下生灭直线运动，以地心同心球体系解释天象，统治西方宇宙论近两千年，直到哥白尼—伽利略—牛顿革命。',
    figureIds: ['aristotle']
  },
  {
    id: 'evt-aristotle-elements',
    year: -350,
    yearLabel: '约公元前 4 世纪',
    title: '亚里士多德四元素与冷热干湿性质说',
    era: 'ancient',
    domain: 'thermo-stat',
    summary:
      '以土、水、气、火四元素及其冷、热、干、湿本性解释物态变化与热现象，是古代热学的思辨框架，后为分子运动论与统计力学取代。',
    figureIds: ['aristotle']
  },
  {
    id: 'evt-archimedes-lever',
    year: -250,
    yearLabel: '约公元前 3 世纪',
    title: '阿基米德建立杠杆平衡与浮力原理',
    era: 'ancient',
    domain: 'mechanics-action',
    summary:
      '《论平面图形的平衡》《论浮体》以几何证明研究杠杆、重心与浮力，为静力学奠基。',
    figureIds: ['archimedes'],
    atomId: 'projectile-gravity'
  },
  {
    id: 'evt-alhazen-optics',
    year: 1021,
    yearLabel: '约 1021',
    title: '海什木《光学之书》确立实验光学',
    era: 'ancient',
    domain: 'field-em-optics',
    summary:
      '海什木以暗箱与受控实验论证视觉来自物体反射光入眼，系统研究反射、折射与小孔成像，把光学从思辨推进为实验+数学的学问，影响近代科学方法。',
    figureIds: ['alhazen'],
    atomId: 'double-slit-quantum'
  },
  {
    id: 'evt-galileo-pendulum',
    year: 1583,
    yearLabel: '1583',
    title: '伽利略发现摆的等时性',
    era: 'scientific-rev',
    domain: 'mechanics-action',
    summary:
      '传说伽利略以比萨教堂吊灯观察摆动，发现小角摆动周期与振幅近似无关，后发展为摆钟与单摆测重力加速度。',
    figureIds: ['galileo'],
    atomId: 'harmonic-pendulum'
  },
  {
    id: 'evt-kepler-laws',
    year: 1609,
    yearLabel: '1609 / 1619',
    title: '开普勒发表行星运动三定律',
    era: 'scientific-rev',
    domain: 'relativity-gravity',
    summary:
      '基于第谷的高精度火星观测，1609 年《新天文学》提出椭圆轨道与面积定律，1619 年《世界的和谐》给出周期定律 T²∝a³，为牛顿万有引力奠定经验基础。',
    figureIds: ['kepler'],
    atomId: 'gravity-well-3d'
  },
  {
    id: 'evt-galileo-projectile',
    year: 1638,
    yearLabel: '1638',
    title: '伽利略《两门新科学》系统研究落体与抛体',
    era: 'scientific-rev',
    domain: 'mechanics-action',
    summary:
      '伽利略用斜面实验确立匀加速落体规律，并以水平匀速与竖直自由落体的合成说明抛体轨迹是抛物线。',
    figureIds: ['galileo'],
    atomId: 'projectile-gravity'
  },
  {
    id: 'evt-newton-principia',
    year: 1687,
    yearLabel: '1687',
    title: '牛顿《自然哲学的数学原理》出版',
    era: 'scientific-rev',
    domain: 'relativity-gravity',
    summary:
      '三大运动定律与万有引力定律统一地面落体与天体运动，并证明抛体轨迹在平方反比引力下可成为轨道。',
    figureIds: ['newton'],
    atomId: 'projectile-gravity'
  },
  {
    id: 'evt-huygens-wave',
    year: 1690,
    yearLabel: '1690',
    title: '惠更斯《光论》提出光的波动说',
    era: 'scientific-rev',
    domain: 'field-em-optics',
    summary:
      '惠更斯以波前子波叠加原理解释反射、折射与方解石双折射，确立光的波动说；其摆钟工作 (1673) 同时把单摆周期理论用于精密计时。',
    figureIds: ['huygens'],
    atomId: 'em-wave-3d'
  },
  {
    id: 'evt-lagrange-analytique',
    year: 1788,
    yearLabel: '1788',
    title: '拉格朗日《分析力学》出版',
    era: 'scientific-rev',
    domain: 'mechanics-action',
    summary:
      '以广义坐标与变分原理统一约束系统力学，「本书没有图」，把牛顿力学改写为纯分析方程，经欧拉—拉格朗日方程直通哈密顿力学与现代场论。',
    figureIds: ['lagrange', 'euler'],
    atomId: 'least-action-path'
  },
  {
    id: 'evt-carnot-cycle',
    year: 1824,
    yearLabel: '1824',
    title: '卡诺《关于火的动力》提出卡诺循环',
    era: 'classical-gold',
    domain: 'thermo-stat',
    summary:
      '卡诺论证理想热机效率只取决于高低温热源温度而与工质无关，给出可逆机效率上限，为热力学第二定律与熵概念埋下种子。',
    figureIds: ['carnot']
  },
  {
    id: 'evt-faraday-induction',
    year: 1831,
    yearLabel: '1831',
    title: '法拉第发现电磁感应',
    era: 'classical-gold',
    domain: 'field-em-optics',
    summary:
      '法拉第通过磁铁与线圈的相对运动发现感应电流，提出「场线」图像，并开启单杆切割磁感线与发电机原理。',
    figureIds: ['faraday'],
    atomId: 'em-induction-rod'
  },
  {
    id: 'evt-maxwell-em-field',
    year: 1865,
    yearLabel: '1865',
    title: '麦克斯韦建立电磁场方程组并预言电磁波',
    era: 'classical-gold',
    domain: 'field-em-optics',
    summary:
      '《电磁场的动力学理论》以场方程统一电、磁与光，预言电磁波以光速传播，推动场论与相对论的诞生。',
    figureIds: ['maxwell'],
    atomId: 'em-induction-rod'
  },
  {
    id: 'evt-boltzmann-entropy',
    year: 1877,
    yearLabel: '1877',
    title: '玻尔兹曼提出统计熵公式 S = k log W',
    era: 'classical-gold',
    domain: 'thermo-stat',
    summary:
      '把熵解释为微观状态数的对数，以概率与统计说明热力学第二定律的微观基础。',
    figureIds: ['boltzmann']
  },
  {
    id: 'evt-planck-quantum',
    year: 1900,
    yearLabel: '1900-12-14',
    title: '普朗克能量子假说解释黑体辐射',
    era: 'relativity-quantum',
    domain: 'thermo-stat',
    summary:
      '为拟合黑体辐射谱，普朗克假设谐振子能量只能取 ε=hν 的整数倍，引入普朗克常数 h，12 月 14 日报告被视为量子论诞生日。',
    figureIds: ['planck'],
    atomId: 'double-slit-quantum'
  },
  {
    id: 'evt-einstein-photon',
    year: 1905,
    yearLabel: '1905',
    title: '爱因斯坦光量子假说解释光电效应',
    era: 'relativity-quantum',
    domain: 'field-em-optics',
    summary:
      '爱因斯坦把普朗克能量子推广为光本身的一份份量子 E=hν，成功解释光电效应，揭示光的波粒二象性，为量子光学与光子学奠基。',
    figureIds: ['einstein', 'planck'],
    atomId: 'double-slit-quantum'
  },
  {
    id: 'evt-bohr-atom',
    year: 1913,
    yearLabel: '1913',
    title: '玻尔提出氢原子量子化模型',
    era: 'relativity-quantum',
    domain: 'quantum-frontier',
    summary:
      '引入定态、角动量量子化与跃迁频率条件，成功解释氢原子光谱，成为旧量子论到量子力学的关键过渡。',
    figureIds: ['bohr'],
    atomId: 'hydrogen-orbital-3d'
  },
  {
    id: 'evt-einstein-gr',
    year: 1915,
    yearLabel: '1915',
    title: '爱因斯坦完成广义相对论场方程',
    era: 'relativity-quantum',
    domain: 'relativity-gravity',
    summary:
      '把引力理解为弯曲时空中的测地运动，预言光线偏折、引力红移与引力波，完成从牛顿引力到场论引力的跃迁。',
    figureIds: ['einstein'],
    atomId: 'gravity-well-3d'
  },
  {
    id: 'evt-noether-theorem',
    year: 1918,
    yearLabel: '1918',
    title: '诺特证明对称性与守恒律的对应定理',
    era: 'relativity-quantum',
    domain: 'mechanics-action',
    summary:
      '诺特定理指出作用量的连续对称性对应守恒量：时间平移对应能量、空间平移对应动量、转动对应角动量。',
    figureIds: ['noether'],
    atomId: 'least-action-path'
  },
  {
    id: 'evt-quantum-mechanics',
    year: 1926,
    yearLabel: '1925—1928',
    title: '矩阵力学、波动力学与狄拉克方程：量子力学确立',
    era: 'relativity-quantum',
    domain: 'quantum-frontier',
    summary:
      '1925 年海森堡创立矩阵力学，1926 年薛定谔建立波动力学并经玻恩概率解释与矩阵力学等价，1927 年不确定性原理提出，1928 年狄拉克方程统一量子与狭义相对论并预言反物质。',
    figureIds: ['heisenberg', 'schrodinger', 'dirac', 'bohr'],
    atomId: 'hydrogen-orbital-3d'
  },
  {
    id: 'evt-yang-mills',
    year: 1954,
    yearLabel: '1954',
    title: '杨振宁与米尔斯提出非阿贝尔规范场论',
    era: 'modern-frontier',
    domain: 'field-em-optics',
    summary:
      '把电磁 U(1) 规范对称推广到非阿贝尔 SU(2)，创立杨—米尔斯理论，成为弱电统一与量子色动力学的数学骨架，奠定标准模型。',
    figureIds: ['yang'],
    atomId: 'em-wave-3d'
  },
  {
    id: 'evt-feynman-qed',
    year: 1965,
    yearLabel: '1965',
    title: '费曼、施温格与朝永振一郎因量子电动力学获诺贝尔物理学奖',
    era: 'modern-frontier',
    domain: 'quantum-frontier',
    summary:
      '路径积分与费曼图提供重整化量子电动力学的直观计算语言，标准模型与量子场论自此走向成熟。',
    figureIds: ['feynman'],
    atomId: 'em-wave-3d'
  },
  {
    id: 'evt-higgs-discovery',
    year: 2012,
    yearLabel: '2012-07-04',
    title: 'CERN 大型强子对撞机发现希格斯玻色子',
    era: 'modern-frontier',
    domain: 'quantum-frontier',
    summary:
      'ATLAS 与 CMS 实验发现质量约 125 GeV 的希格斯玻色子，验证 1964 年希格斯机制，补全标准模型最后一块拼图；2013 年希格斯与恩格勒获诺贝尔物理学奖。',
    figureIds: ['higgs']
  },
  {
    id: 'evt-ligo-gw150914',
    year: 2015,
    yearLabel: '2015-09-14',
    title: 'LIGO 首次直接探测引力波 GW150914',
    era: 'modern-frontier',
    domain: 'relativity-gravity',
    summary:
      'LIGO 双台站捕捉到双黑洞并合产生的时空涟漪，直接验证爱因斯坦广义相对论百年前的引力波预言。',
    figureIds: ['einstein'],
    atomId: 'binary-gw-3d'
  },
  {
    id: 'evt-stat-physics-ai',
    year: 2024,
    yearLabel: '2024-10-08',
    title: '统计物理启发的神经网络获诺贝尔物理学奖',
    era: 'modern-frontier',
    domain: 'thermo-stat',
    summary:
      '霍普菲尔德网络与玻尔兹曼机把统计物理的能量、概率分布与涌现思想带入机器学习，2024 年诺贝尔物理学奖肯定其交叉影响。',
    figureIds: ['boltzmann']
  },
  {
    id: 'evt-qec-willow',
    year: 2024,
    yearLabel: '2024-12-09',
    title: 'Google Willow 表面码量子纠错低于阈值',
    era: 'modern-frontier',
    domain: 'quantum-frontier',
    summary:
      'Willow 105 量子比特芯片在 distance-7 表面码下实现逻辑错误率随码距指数抑制，标志量子纠错「从有害变为有益」的阈值突破（Nature 2024），仍非通用容错量子计算。',
    figureIds: ['feynman'],
    atomId: 'double-slit-quantum'
  },
  {
    id: 'evt-fusion-record',
    year: 2025,
    yearLabel: '2025',
    title: '受控聚变：NIF 8.6 MJ 输出与 EAST 1066 秒长脉冲',
    era: 'modern-frontier',
    domain: 'thermo-stat',
    summary:
      '2025-04-07 美国 NIF 以 2.08 MJ 激光获得 8.6 MJ 聚变能（科学增益约 4.1，继 2022-12-05 首次点火后再次突破）；2025-01-20 中国 EAST 实现 1 亿摄氏度、1066 秒高约束模等离子体。均为科学/运行纪录，非工程发电增益。',
    figureIds: ['einstein']
  },
  {
    id: 'evt-jwst-momz14',
    year: 2026,
    yearLabel: '2026-01-28',
    title: 'JWST 确认 MoM-z14：红移 z=14.44 的早期星系',
    era: 'modern-frontier',
    domain: 'relativity-gravity',
    summary:
      'NASA/ESA/CSA 詹姆斯·韦布空间望远镜光谱确认 MoM-z14（z=14.44，大爆炸后约 2.8 亿年），为截至 2026-01 确认的最远星系之一，其亮度与氮丰度挑战早期星系形成模型。',
    figureIds: ['einstein'],
    atomId: 'gravity-well-3d'
  }
];
