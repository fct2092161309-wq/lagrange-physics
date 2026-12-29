import type { HistoricalFigure } from '../types/lagrange';

/**
 * 物理史人物谱系（24 位）：古代自然哲思 → 科学革命 → 场论热统黄金 → 相对论量子 → 当代前沿。
 * 覆盖 5 时代 × 5 泳道；relatedAtomIds 指向竖切标杆原子与高阶原子（least-action-path / gravity-well-3d /
 * hydrogen-orbital-3d / em-wave-3d / binary-gw-3d / double-slit-quantum）。
 * 消费端以 ATOMS.find(...).filter(Boolean) 解析，高阶原子在索引接入前 gracefully 过滤，不产生悬空崩溃。
 * monogram 取双调版画徽记字符（24 字互不重复）；portraitSeed 101–124 生成一致 SVG 几何版画纹理。
 */
export const FIGURES: HistoricalFigure[] = [
  {
    id: 'mozi',
    name: '墨子',
    enName: 'Mozi',
    years: '约前468—前376',
    era: 'ancient',
    domain: 'mechanics-action',
    oneLiner: '《墨经》以「力，形之所以奋也」给出中国最早的运动与受力观察。',
    biography:
      '战国时期思想家与工匠传统的集大成者。《墨经》中记录了杠杆平衡、小孔成像、浮力与「端」等自然观察，把生产经验提升为可讨论的命题，是中国古代物理学与光学的重要源头。',
    quote: '「力，形之所以奋也。」——《墨子·经上》',
    monogram: '墨',
    portraitSeed: 101,
    relatedAtomIds: ['projectile-gravity', 'double-slit-quantum']
  },
  {
    id: 'aristotle',
    name: '亚里士多德',
    enName: 'Aristotle',
    years: '前384—前322',
    era: 'ancient',
    domain: 'mechanics-action',
    oneLiner: '以自然运动/受迫运动与四元素说建立统治近两千年的自然哲学框架。',
    biography:
      '古希腊哲学家，逍遥学派创始人。《物理学》《天论》把运动归于推动者与元素本性，主张重物下落更快、地心同心球宇宙；其目的论自然观虽被伽利略—牛顿革命推翻，却首次把自然变化系统化为可论证的学问，是力学史绕不开的起点与对照。',
    quote: '「凡运动的事物，必被某物推动。」——《物理学》卷七（转述）',
    monogram: '亚',
    portraitSeed: 113,
    relatedAtomIds: ['projectile-gravity']
  },
  {
    id: 'archimedes',
    name: '阿基米德',
    enName: 'Archimedes',
    years: '前287—前212',
    era: 'ancient',
    domain: 'mechanics-action',
    oneLiner: '以杠杆、浮力与重心研究奠定静力学基础，并留下「Eureka!」的传说。',
    biography:
      '古希腊叙拉古数学家、力学家。著有《论平面图形的平衡》《论浮体》等，把几何证明与机械经验结合；螺旋提水器、杠杆与浮力原理成为后世力学和工程的传统母题。',
    quote: '「给我一个支点，我就能撬动地球。」——帕普斯《数学汇编》记述',
    monogram: '阿',
    portraitSeed: 102,
    relatedAtomIds: ['projectile-gravity']
  },
  {
    id: 'alhazen',
    name: '海什木',
    enName: 'Ibn al-Haytham (Alhazen)',
    years: '965—1040',
    era: 'ancient',
    domain: 'field-em-optics',
    oneLiner: '《光学之书》以暗箱与实验确立「光入眼而成像」，开创实验光学。',
    biography:
      '阿拉伯—伊斯兰黄金时代的博学者，生于巴士拉、活跃于开罗。《光学之书》驳斥发射说，论证视觉来自物体反射光进入眼睛，系统研究小孔成像、反射与折射，强调受控实验与数学论证，被誉为「第一位真正的科学家」，其方法经拉丁译本影响培根与近代光学。',
    quote: '「追求真理的人应当成为他所读到的一切的敌人。」——《对托勒密的质疑》',
    monogram: '海',
    portraitSeed: 114,
    relatedAtomIds: ['double-slit-quantum']
  },
  {
    id: 'galileo',
    name: '伽利略',
    enName: 'Galileo Galilei',
    years: '1564—1642',
    era: 'scientific-rev',
    domain: 'mechanics-action',
    oneLiner: '用斜面实验与数学分解研究落体、惯性和抛体，开启实验物理。',
    biography:
      '意大利天文学家、物理学家。通过斜面与摆的研究确立匀加速落体与运动合成思想；1638 年《关于两门新科学的对话》系统讨论落体、惯性、抛体与单摆，为牛顿力学铺路。',
    quote: '「自然之书是用数学语言写成的。」——《试金者》1623',
    monogram: '伽',
    portraitSeed: 103,
    relatedAtomIds: ['projectile-gravity', 'harmonic-pendulum', 'least-action-path']
  },
  {
    id: 'kepler',
    name: '开普勒',
    enName: 'Johannes Kepler',
    years: '1571—1630',
    era: 'scientific-rev',
    domain: 'relativity-gravity',
    oneLiner: '以第谷观测数据归纳行星运动三定律，把天体运动写成精确数学。',
    biography:
      '德国天文学家、数学家。继承第谷·布拉赫的高精度火星观测，1609 年《新天文学》提出椭圆轨道与面积定律，1619 年《世界的和谐》给出周期定律 T²∝a³；打破匀速圆周的传统，为牛顿万有引力与后世轨道力学提供关键经验基础。',
    quote: '「我只不过是在追随上帝的思绪。」——转述',
    monogram: '开',
    portraitSeed: 115,
    relatedAtomIds: ['gravity-well-3d', 'binary-gw-3d']
  },
  {
    id: 'huygens',
    name: '惠更斯',
    enName: 'Christiaan Huygens',
    years: '1629—1695',
    era: 'scientific-rev',
    domain: 'field-em-optics',
    oneLiner: '发明摆钟并提出光的波动说与惠更斯原理，连接力学与光学。',
    biography:
      '荷兰物理学家、天文学家。1656 年发明摆钟并著《摆钟论》(1673) 给出单摆周期与向心力理论；1690 年《光论》以波前子波叠加解释反射、折射与双折射，确立光的波动说，发现土卫六与土星环结构，是牛顿同时代最重要的力学家与光学家之一。',
    quote: '「光是一种在介质中传播的波。」——《光论》1690（教学转述）',
    monogram: '惠',
    portraitSeed: 116,
    relatedAtomIds: ['harmonic-pendulum', 'em-wave-3d']
  },
  {
    id: 'newton',
    name: '牛顿',
    enName: 'Isaac Newton',
    years: '1643—1727',
    era: 'scientific-rev',
    domain: 'mechanics-action',
    oneLiner: '以三大运动定律与万有引力定律完成天地运动的统一。',
    biography:
      '英国物理学家、数学家。1687 年《自然哲学的数学原理》提出惯性、加速度与作用反作用定律，并用万有引力解释行星、潮汐与抛体，建立经典力学的公理化体系。',
    quote: '「如果我看得更远，那是因为站在巨人的肩膀上。」——1676 年致胡克信',
    monogram: '牛',
    portraitSeed: 104,
    relatedAtomIds: ['projectile-gravity', 'harmonic-pendulum', 'gravity-well-3d']
  },
  {
    id: 'euler',
    name: '欧拉',
    enName: 'Leonhard Euler',
    years: '1707—1783',
    era: 'scientific-rev',
    domain: 'mechanics-action',
    oneLiner: '以分析方法和极大极小法则把牛顿力学改写为可计算的方程体系。',
    biography:
      '瑞士数学家、物理学家，史上最多产的数学家之一。1736 年《力学》首次用分析（微积分）系统表述质点动力学；1744 年《寻求某种极大或极小性质的曲线的方法》发展变分法并阐述最小作用量思想，给出欧拉—拉格朗日方程的先声，在刚体转动、流体与天体力学上均有奠基工作。',
    quote: '「宇宙是最完美的构造，故其中发生的任何事情，无不遵循某种极大或极小法则。」——《方法》1744（译文）',
    monogram: '欧',
    portraitSeed: 117,
    relatedAtomIds: ['least-action-path', 'projectile-gravity']
  },
  {
    id: 'lagrange',
    name: '拉格朗日',
    enName: 'Joseph-Louis Lagrange',
    years: '1736—1813',
    era: 'scientific-rev',
    domain: 'mechanics-action',
    oneLiner: '用广义坐标与变分原理写下《分析力学》，「本书没有图」。',
    biography:
      '意大利法国数学家、力学家。1788 年《分析力学》以虚功原理和变分方法统一约束系统力学，把几何化的牛顿力学改写为纯分析方程，直接影响哈密顿力学、诺特定理与现代场论。',
    quote: '「本书没有图。」——《分析力学》序（1788）',
    monogram: '拉',
    portraitSeed: 105,
    relatedAtomIds: ['least-action-path', 'harmonic-pendulum', 'projectile-gravity']
  },
  {
    id: 'carnot',
    name: '卡诺',
    enName: 'Sadi Carnot',
    years: '1796—1832',
    era: 'classical-gold',
    domain: 'thermo-stat',
    oneLiner: '以卡诺循环给出热机效率上限，埋下热力学第二定律的种子。',
    biography:
      '法国物理学家、军事工程师。1824 年《关于火的动力》提出理想卡诺循环，论证热机效率只取决于高低温热源温度而与工质无关，给出可逆机效率上限；虽仍用热质说语言，却为克劳修斯与开尔文建立热力学第二定律与熵概念铺平道路，英年早逝于霍乱。',
    quote: '「热是运动的动力。」——《关于火的动力》1824',
    monogram: '卡',
    portraitSeed: 118,
    relatedAtomIds: []
  },
  {
    id: 'faraday',
    name: '法拉第',
    enName: 'Michael Faraday',
    years: '1791—1867',
    era: 'classical-gold',
    domain: 'field-em-optics',
    oneLiner: '以电磁感应实验与「场线」思想把电、磁和化学变化联系起来。',
    biography:
      '英国物理学家、化学家。1831 年发现电磁感应，提出力线/场线图景；电解定律、磁光效应等实验工作把电与磁从静态现象推进到动态过程，为麦克斯韦场论提供实验基础。',
    quote: '「只要符合自然规律，没有什么奇妙到不真实。」——法拉第日记/书信',
    monogram: '法',
    portraitSeed: 106,
    relatedAtomIds: ['em-induction-rod', 'em-wave-3d']
  },
  {
    id: 'maxwell',
    name: '麦克斯韦',
    enName: 'James Clerk Maxwell',
    years: '1831—1879',
    era: 'classical-gold',
    domain: 'field-em-optics',
    oneLiner: '以麦克斯韦方程组统一电、磁与光，预言电磁波。',
    biography:
      '苏格兰物理学家、数学家。1865 年《电磁场的动力学理论》用场方程概括电磁感应与位移电流，推出电磁波传播速度等于光速，把光学纳入电磁理论，并开启统计物理的分子速率分布研究。',
    quote: '「光就是同一介质中引起电和磁现象的横向振动。」——1862 年论文',
    monogram: '麦',
    portraitSeed: 107,
    relatedAtomIds: ['em-induction-rod', 'em-wave-3d']
  },
  {
    id: 'boltzmann',
    name: '玻尔兹曼',
    enName: 'Ludwig Boltzmann',
    years: '1844—1906',
    era: 'classical-gold',
    domain: 'thermo-stat',
    oneLiner: '以 S = k log W 把熵与微观状态数联系起来，奠定统计力学。',
    biography:
      '奥地利物理学家。提出分子运动论与统计熵公式，用原子论解释热力学第二定律与不可逆性；其思想经 20 世纪统计物理与量子统计发展，成为连接微观概率与宏观热现象的核心桥梁。',
    quote: '「S = k log W。」——1877 年论文（亦刻于维也纳玻尔兹曼墓碑）',
    monogram: '曼',
    portraitSeed: 108,
    relatedAtomIds: []
  },
  {
    id: 'planck',
    name: '普朗克',
    enName: 'Max Planck',
    years: '1858—1947',
    era: 'relativity-quantum',
    domain: 'thermo-stat',
    oneLiner: '1900 年以能量子 ε=hν 解释黑体辐射，揭开量子论序幕。',
    biography:
      '德国物理学家。为拟合黑体辐射谱，1900 年 12 月 14 日提出谐振子能量只能取 hν 的整数倍，引入普朗克常数 h，被视为量子论诞生日；其工作把统计力学与辐射理论结合，直接启发爱因斯坦光量子与玻尔原子模型，1918 年获诺贝尔物理学奖。',
    quote: '「新科学真理不是靠说服反对者取胜，而是因为反对者终将死去。」——《科学自传》1948',
    monogram: '普',
    portraitSeed: 119,
    relatedAtomIds: ['em-wave-3d', 'double-slit-quantum']
  },
  {
    id: 'einstein',
    name: '爱因斯坦',
    enName: 'Albert Einstein',
    years: '1879—1955',
    era: 'relativity-quantum',
    domain: 'relativity-gravity',
    oneLiner: '1905 年建构狭义相对论，1915 年用广义相对论把引力解释为时空弯曲。',
    biography:
      '德裔物理学家。1905 年提出光量子假说、布朗运动理论与狭义相对论；1915 年建立广义相对论场方程，预言光线偏折、引力红移与引力波，深刻改变时间、空间、物质与能量的观念。',
    quote: '「想象比知识更重要。」——1929 年访谈',
    monogram: '爱',
    portraitSeed: 109,
    relatedAtomIds: ['gravity-well-3d', 'binary-gw-3d', 'double-slit-quantum', 'projectile-gravity']
  },
  {
    id: 'noether',
    name: '诺特',
    enName: 'Emmy Noether',
    years: '1882—1935',
    era: 'relativity-quantum',
    domain: 'mechanics-action',
    oneLiner: '1918 年证明诺特定理：连续对称性对应守恒律。',
    biography:
      '德国数学家。在变分法与抽象代数领域作出奠基性工作；诺特定理揭示时间平移、空间平移与转动对称性分别对应能量、动量与角动量守恒，并把对称性提升为现代场论与规范理论的核心语言。',
    quote: '「对称性蕴含守恒律。」——诺特定理（1918）教学转述',
    monogram: '诺',
    portraitSeed: 111,
    relatedAtomIds: ['least-action-path', 'harmonic-pendulum', 'em-induction-rod']
  },
  {
    id: 'bohr',
    name: '玻尔',
    enName: 'Niels Bohr',
    years: '1885—1962',
    era: 'relativity-quantum',
    domain: 'quantum-frontier',
    oneLiner: '1913 年提出氢原子量子化模型，把光谱与能级跃迁联系起来。',
    biography:
      '丹麦物理学家。提出定态假设、角动量量子化与频率条件，成功解释氢原子光谱；随后推动哥本哈根学派对量子力学诠释与互补原理的讨论，是现代原子物理与量子理论的重要奠基者。',
    quote: '「物理学不是要说明自然是什么，而是要说明我们能对自然说什么。」——转述',
    monogram: '玻',
    portraitSeed: 110,
    relatedAtomIds: ['hydrogen-orbital-3d', 'harmonic-pendulum']
  },
  {
    id: 'heisenberg',
    name: '海森堡',
    enName: 'Werner Heisenberg',
    years: '1901—1976',
    era: 'relativity-quantum',
    domain: 'quantum-frontier',
    oneLiner: '1925 年创立矩阵力学，1927 年提出不确定性原理。',
    biography:
      '德国物理学家。1925 年在黑尔戈兰岛以可观测量跃迁振幅创立矩阵力学，与玻恩、约当完善；1927 年提出不确定性关系 ΔxΔp≥ħ/2，揭示共轭量不可同时精确测定，是哥本哈根诠释的核心，1932 年获诺贝尔物理学奖。',
    quote: '「我们观察到的不是自然本身，而是自然在我们提问方式下呈现的样子。」——《物理学与哲学》1958',
    monogram: '森',
    portraitSeed: 120,
    relatedAtomIds: ['double-slit-quantum', 'hydrogen-orbital-3d']
  },
  {
    id: 'schrodinger',
    name: '薛定谔',
    enName: 'Erwin Schrödinger',
    years: '1887—1961',
    era: 'relativity-quantum',
    domain: 'quantum-frontier',
    oneLiner: '1926 年建立波动力学方程，用波函数描述量子态。',
    biography:
      '奥地利物理学家。1926 年发表系列论文建立波动力学，给出薛定谔方程并解出氢原子能级，证明与矩阵力学等价；1935 年提出「薛定谔猫」思想实验质疑宏观叠加，著《生命是什么》(1944) 以负熵概念启发分子生物学，1933 年获诺贝尔物理学奖。',
    quote: '「生命以负熵为食。」——《生命是什么》1944（概述转述）',
    monogram: '薛',
    portraitSeed: 121,
    relatedAtomIds: ['hydrogen-orbital-3d', 'double-slit-quantum']
  },
  {
    id: 'dirac',
    name: '狄拉克',
    enName: 'Paul Dirac',
    years: '1902—1984',
    era: 'relativity-quantum',
    domain: 'quantum-frontier',
    oneLiner: '1928 年写下相对论性电子方程，预言反物质与自旋。',
    biography:
      '英国理论物理学家。1928 年提出狄拉克方程，把量子力学与狭义相对论结合，自然导出电子自旋并预言正电子（1932 年被安德森证实）；建立变换理论与量子力学公理表述，发展量子电动力学与费米—狄拉克统计，1933 年与薛定谔共享诺贝尔物理学奖。',
    quote: '「大部分物理和全部化学的数学基础已经具备。」——1929 年论文',
    monogram: '狄',
    portraitSeed: 122,
    relatedAtomIds: ['hydrogen-orbital-3d', 'em-wave-3d']
  },
  {
    id: 'feynman',
    name: '费曼',
    enName: 'Richard Feynman',
    years: '1918—1988',
    era: 'modern-frontier',
    domain: 'quantum-frontier',
    oneLiner: '以路径积分与费曼图改写量子力学与量子电动力学。',
    biography:
      '美国物理学家。1948 年提出路径积分表述，把量子跃迁振幅写成对所有路径的作用量加权求和；与施温格、朝永振一郎共同发展重整化量子电动力学，并留下影响深远的物理教学与科学传播作品。',
    quote: '「我想我可以有把握地说，没有人真正理解量子力学。」——《物理定律的本性》1965',
    monogram: '费',
    portraitSeed: 112,
    relatedAtomIds: ['least-action-path', 'double-slit-quantum', 'em-wave-3d']
  },
  {
    id: 'yang',
    name: '杨振宁',
    enName: 'Chen-Ning Yang',
    years: '1922—2025',
    era: 'modern-frontier',
    domain: 'field-em-optics',
    oneLiner: '1954 年与米尔斯提出非阿贝尔规范场，奠定标准模型骨架。',
    biography:
      '中国理论物理学家。1954 年与米尔斯把电磁 U(1) 规范对称推广到非阿贝尔 SU(2)，创立杨—米尔斯理论，成为弱电统一与量子色动力学的数学骨架；1956 年与李政道提出弱相互作用宇称不守恒（1957 年获诺贝尔物理学奖），在统计力学杨—巴克斯特方程与凝聚态规范场亦有奠基贡献。',
    quote: '「我为我的中国血统和背景而自豪，也献身于现代科学这一人类文明的一部分。」——1957 诺贝尔奖晚宴致辞（译文）',
    monogram: '杨',
    portraitSeed: 123,
    relatedAtomIds: ['em-wave-3d', 'least-action-path']
  },
  {
    id: 'higgs',
    name: '希格斯',
    enName: 'Peter Higgs',
    years: '1929—2024',
    era: 'modern-frontier',
    domain: 'quantum-frontier',
    oneLiner: '1964 年提出希格斯机制，解释基本粒子如何获得质量。',
    biography:
      '英国理论物理学家。1964 年独立提出自发对称性破缺的标量场机制（希格斯机制），预言希格斯玻色子，使规范玻色子与费米子在不破坏规范对称的前提下获得质量；2012 年 CERN 大型强子对撞机发现该粒子，2013 年与恩格勒共享诺贝尔物理学奖，2024 年 4 月 8 日逝世。',
    quote: '「发现希格斯玻色子非常令人满足。」——2013 年前后访谈（转述）',
    monogram: '希',
    portraitSeed: 124,
    relatedAtomIds: ['em-wave-3d']
  }
];
