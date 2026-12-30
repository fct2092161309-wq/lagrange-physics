import type { KnowledgeAtom } from '../types/lagrange';
import { symTex } from '../lib/semantic';

/* ------------------------------------------------------------------ *
 * 《拉格朗日 · LAGRANGE》初中物理 6 大高频经典考试模型（第二批）
 * 双宇宙知识原子库（星球 A · 童年奇观 / 星球 B · 中考刷题）
 *
 * 约定：
 * - 每条 params.key 与 src/components/labs/junior2/ 中对应 Canvas 实验读取的
 *   params 键一一对应：
 *   angleI/n2/mode、G/L2/L1/alpha、m1/T1/m2/T2/cRatio、I/N/core、
 *   loadCount/fault、power/pressure/substance；
 * - livingFormula.symbols[].key 覆盖全部 param.symbolKey 与 Canvas 的
 *   onHoverSymbol 符号键：
 *   i/r/n/d、F1/L1/F2/L2、Q/c/m/dT/eta、I/N/B、U/I/P、T/t/Q/p；
 * - 所有活公式符号统一用 symTex(key, role, latex) 打标；
 * - versionMatrix 覆盖全国在用 6 套初中教材。
 * ------------------------------------------------------------------ */

const planeMirrorPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('mode', 'neutral', '\\mathrm{mode}')} = 0:\\quad ${symTex('r', 'kinematics', 'r')} &= ${symTex('i', 'kinematics', 'i')},\\qquad d_{\\text{物}} = d_{\\text{像}} = ${symTex('d', 'energy', 'd')},\\quad \\text{等大正立虚像}\\\\[4pt]`,
  `${symTex('mode', 'neutral', '\\mathrm{mode}')} = 1:\\quad \\frac{\\sin ${symTex('i', 'kinematics', 'i')}}{\\sin ${symTex('r', 'kinematics', 'r')}} &= ${symTex('n', 'field', 'n')},\\qquad ${symTex('d', 'energy', 'd')}_{\\text{视}} = \\frac{${symTex('d', 'energy', 'd')}}{${symTex('n', 'field', 'n')}}\\quad(\\text{池水变浅})\\\\[4pt]`,
  `${symTex('r', 'kinematics', 'r')} &= \\arcsin\\!\\left(\\frac{\\sin ${symTex('i', 'kinematics', 'i')}}{${symTex('n', 'field', 'n')}}\\right),\\qquad ${symTex('n', 'field', 'n')} > 1 \\Rightarrow ${symTex('r', 'kinematics', 'r')} < ${symTex('i', 'kinematics', 'i')}\\\\[4pt]`,
  `${symTex('d', 'energy', 'd')}_{\\text{像}} &= ${symTex('d', 'energy', 'd')}_{\\text{物}},\\qquad \\text{平面镜虚像不能用光屏承接}`,
  '\\end{aligned}'
].join('\n');

const leverPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('F1', 'force', 'F_1')}\\,${symTex('L1', 'kinematics', 'L_1')}\\sin ${symTex('alpha', 'kinematics', '\\alpha')} &= ${symTex('F2', 'force', 'F_2')}\\,${symTex('L2', 'kinematics', 'L_2')} = ${symTex('G', 'force', 'G')}\\,${symTex('L2', 'kinematics', 'L_2')}\\\\[4pt]`,
  `${symTex('F1', 'force', 'F_1')} &= \\frac{${symTex('G', 'force', 'G')}\\,${symTex('L2', 'kinematics', 'L_2')}}{${symTex('L1', 'kinematics', 'L_1')}\\sin ${symTex('alpha', 'kinematics', '\\alpha')}}\\\\[4pt]`,
  `${symTex('alpha', 'kinematics', '\\alpha')} = 90^\\circ \\Rightarrow ${symTex('Fmin', 'energy', 'F_{\\min}')} &= \\frac{${symTex('G', 'force', 'G')}\\,${symTex('L2', 'kinematics', 'L_2')}}{${symTex('L1', 'kinematics', 'L_1')}}\\quad(\\text{垂线力臂最大})\\\\[4pt]`,
  `${symTex('F1', 'force', 'F_1')} > ${symTex('Fmin', 'energy', 'F_{\\min}')}\\ \\ (${symTex('alpha', 'kinematics', '\\alpha')} \\ne 90^\\circ)`,
  '\\end{aligned}'
].join('\n');

const heatEnginePrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('Q', 'energy', 'Q')}_{\\text{吸}} &= ${symTex('c', 'neutral', 'c_2')}\\,${symTex('m', 'neutral', 'm_2')}\\left(${symTex('Teq', 'energy', 'T_{\\text{平衡}}')} - ${symTex('T2', 'kinematics', 'T_2')}\\right) = ${symTex('c', 'neutral', 'c_1')}\\,${symTex('m1', 'neutral', 'm_1')}\\left(${symTex('T1', 'kinematics', 'T_1')} - ${symTex('Teq', 'energy', 'T_{\\text{平衡}}')}\\right) = ${symTex('Q', 'energy', 'Q')}_{\\text{放}}\\\\[4pt]`,
  `${symTex('Teq', 'energy', 'T_{\\text{平衡}}')} &= \\frac{${symTex('c', 'neutral', 'c_1')}${symTex('m1', 'neutral', 'm_1')}${symTex('T1', 'kinematics', 'T_1')} + ${symTex('c', 'neutral', 'c_2')}${symTex('m2', 'neutral', 'm_2')}${symTex('T2', 'kinematics', 'T_2')}}{${symTex('c', 'neutral', 'c_1')}${symTex('m1', 'neutral', 'm_1')} + ${symTex('c', 'neutral', 'c_2')}${symTex('m2', 'neutral', 'm_2')}},\\qquad ${symTex('cRatio', 'neutral', '\\mathrm{cRatio}')} = \\frac{${symTex('c', 'neutral', 'c_1')}}{${symTex('c', 'neutral', 'c_2')}}\\\\[4pt]`,
  `${symTex('Q', 'energy', 'Q')} &= ${symTex('c', 'neutral', 'c')}\\,${symTex('m', 'neutral', 'm')}\\,${symTex('dT', 'kinematics', '\\Delta T')},\\qquad ${symTex('eta', 'energy', '\\eta')} = \\frac{W_{\\text{有}}}{${symTex('Q', 'energy', 'Q')}_{\\text{放}}}\\times 100\\% < 100\\%`,
  '\\end{aligned}'
].join('\n');

const solenoidPrimaryLatex = [
  '\\begin{aligned}',
  `&\\text{安培定则：右手握螺线管，四指沿电流方向，拇指指向 N 极}\\\\[4pt]`,
  `${symTex('B', 'field', 'B')} &\\propto \\frac{${symTex('N', 'neutral', 'N')}\\,${symTex('I', 'kinematics', 'I')}}{L}\\\\[4pt]`,
  `${symTex('core', 'neutral', '\\mathrm{core}')} = 1&\\ (\\text{铁芯}):\\ ${symTex('B', 'field', 'B')}\\ \\text{显著增强};\\qquad ${symTex('core', 'neutral', '\\mathrm{core}')} = 0\\ (\\text{空心}):\\ ${symTex('B', 'field', 'B')}\\ \\text{较弱}\\\\[4pt]`,
  `${symTex('I', 'kinematics', 'I')}\\uparrow\\ \\text{或}\\ ${symTex('N', 'neutral', 'N')}\\uparrow\\ &\\Rightarrow\\ ${symTex('B', 'field', 'B')}\\uparrow\\quad(\\text{电磁铁磁性增强})`,
  '\\end{aligned}'
].join('\n');

const homeCircuitPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('U', 'energy', 'U')} &= 220\\,\\text{V},\\qquad ${symTex('P', 'energy', 'P')} = ${symTex('loadCount', 'neutral', '\\mathrm{loadCount}')}\\times P_{\\text{灯}},\\qquad ${symTex('I', 'field', 'I')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('U', 'energy', 'U')}}\\\\[4pt]`,
  `${symTex('fault', 'neutral', '\\mathrm{fault}')} = 0:\\quad ${symTex('I', 'field', 'I')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('U', 'energy', 'U')}},\\ \\text{灯亮；测火线亮、测零线灭}\\\\[4pt]`,
  `${symTex('fault', 'neutral', '\\mathrm{fault}')} = 1:\\quad ${symTex('I', 'field', 'I')} = 0,\\ ${symTex('P', 'energy', 'P')} = 0,\\ \\text{零线断：测火线与零线氖管都亮}\\\\[2pt]`,
  `${symTex('fault', 'neutral', '\\mathrm{fault}')} = 2:\\quad ${symTex('I', 'field', 'I')} = \\frac{${symTex('U', 'energy', 'U')}}{R_{\\text{短}}}\\ \\text{极大，灯灭，空开跳闸}`,
  '\\end{aligned}'
].join('\n');

const phaseChangePrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('Q', 'energy', 'Q')} &= ${symTex('power', 'energy', 'P')}\\,${symTex('t', 'kinematics', 't')},\\qquad Q_{\\text{升温}} = c m \\Delta T,\\qquad Q_{\\text{相变}} = m L\\ (${symTex('T', 'kinematics', 'T')}\\ \\text{不变})\\\\[4pt]`,
  `\\text{晶体熔化：}${symTex('T', 'kinematics', 'T')} = T_{\\text{熔}}\\ \\text{不变，固液共存，持续吸热}\\\\[4pt]`,
  `${symTex('p', 'force', 'p')}\\uparrow\\ \\Rightarrow\\ T_{\\text{沸}}\\uparrow,\\qquad ${symTex('substance', 'neutral', '\\mathrm{substance}')} = 0/1\\ \\Rightarrow\\ T_{\\text{熔}} = 0^\\circ\\text{C}/48^\\circ\\text{C}\\\\[4pt]`,
  `\\text{液体沸腾条件：达到沸点且继续吸热；沸腾时吸热但温度保持沸点不变}`,
  '\\end{aligned}'
].join('\n');

/* ------------------------------------------------------------------ *
 * 原子 7：平面镜成像与光的反射、折射
 * Canvas 参数：angleI / n2 / mode
 * onHoverSymbol：i / r / n / d
 * ------------------------------------------------------------------ */

const PLANE_MIRROR_ATOM: KnowledgeAtom = {
  id: 'plane-mirror-refraction',
  code: 'LAG-JR-07',
  title: '平面镜成像与光的反射、折射',
  enTitle: 'Plane Mirror Imaging, Reflection & Refraction',
  era: 'scientific-rev',
  domain: 'field-em-optics',
  year: 1021,
  yearLabel: '1021',
  figureIds: ['mozi', 'alhazen', 'huygens', 'kepler'],
  labId: 'plane-mirror-refraction',
  labKind: '2d',
  params: [
    {
      key: 'angleI',
      label: '入射角 i',
      symbolKey: 'i',
      role: 'kinematics',
      min: 5,
      max: 80,
      step: 1,
      defaultValue: 45,
      unit: '°',
      digits: 0
    },
    {
      key: 'n2',
      label: '水的折射率 n',
      symbolKey: 'n',
      role: 'field',
      min: 1,
      max: 2.5,
      step: 0.01,
      defaultValue: 1.33,
      unit: '无量纲',
      digits: 2
    },
    {
      key: 'mode',
      label: '模式 mode（0 平面镜 / 1 折射）',
      symbolKey: 'mode',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0平面镜/1折射',
      digits: 0
    }
  ],
  prerequisites: ['light-propagation', 'reflection-law'],
  leadsTo: ['convex-lens', 'total-reflection-prism'],
  planetA: {
    l0WonderCaption:
      '站在镜子前，镜中的「你」和你一模一样、离镜面一样远；低头看游泳池，池底却比实际浅了一截——同样一束光，碰到镜面会拐回来，钻进水里却会折一下。',
    l0PlayPrompt: '拖一拖入射角 i 与折射率 n，切换平面镜 / 折射模式，看虚像等大等距、光路与泳池视深怎样变化。',
    l1StoryTitle: '从《墨经》铜镜到斯涅尔折射定律',
    l1Narrative:
      '中国古代很早用铜镜照面，《墨经》已经讨论光的直线传播与小孔成像，北宋沈括《梦溪笔谈》记载用凹面镜汇聚阳光取火。古希腊欧几里得《反射光学》给出反射角等于入射角。11 世纪海什木在《光学之书》中用受控实验研究反射与折射，指出光进入人眼成像。1621 年荷兰数学家斯涅尔发现入射角与折射角的正弦之比为常数，笛卡尔在 1637 年《屈光学》中给出了推导与望远镜应用。今天的光纤通信、显微镜、眼镜和泳池「变浅」错觉，都建立在这两条定律之上。',
    l2University:
      '光在两种各向同性介质界面满足反射定律与折射定律：入射光线、法线和折射光线共面，反射角等于入射角，且 n1 sinθ1 = n2 sinθ2（Snell 定律），其中 n 为介质相对真空的折射率。平面镜成像可由反射定律作图得到：物点发出的光经镜面反射后的反向延长线交于镜后一点，形成与物关于镜面对称、等大正立的虚像，物距等于像距，虚像不能用光屏承接。从空气俯视水中物体时，水底反射光由水射入空气会偏离法线（n水>n空气），人眼按直线反向延长视线，看到的是比实际位置浅的虚像；近轴近似下视深 d′ = d/n。更严格地，反射与折射定律可由费马最短时间原理或麦克斯韦边界条件（电场切向分量连续、磁场切向分量连续）导出；当光从光密介质射向光疏介质且入射角超过临界角 sinC = n2/n1 时发生全反射，这正是光纤通信的基础。',
    l2Equations: [
      {
        label: '反射定律',
        latex: 'r=i,\\qquad \\text{入射光线、反射光线、法线共面}',
        note: '反射时光路可逆；平面镜成像遵循对称规律。'
      },
      {
        label: '折射定律（斯涅尔定律）',
        latex: 'n_1\\sin i=n_2\\sin r,\\qquad \\frac{\\sin i}{\\sin r}=\\frac{n_2}{n_1}',
        note: '光从空气斜射入水或玻璃（n>1）时，折射角小于入射角。'
      },
      {
        label: '平面镜成像',
        latex: "d_{\\text{像}}=d_{\\text{物}},\\qquad h'=h,\\qquad \\text{正立等大虚像}",
        note: '像与物关于镜面对称，像不能用光屏承接。'
      },
      {
        label: '视深与全反射',
        latex: "d'=\\frac{d}{n}\\ (\\text{近轴俯视}),\\qquad \\sin C=\\frac{n_2}{n_1}",
        note: '视深小于实际深度；光密到光疏且入射角大于临界角发生全反射。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-pm-mozi',
        title: '《墨经》光学与铜镜',
        body: '《墨经》记录光的直线传播、小孔成像与平面镜反射现象；古代铜镜打磨后成像清晰，是人们对反射定律最早的系统观察之一。',
        figureId: 'mozi'
      },
      {
        id: 'sn-pm-alhazen',
        title: '海什木的暗箱与折射实验',
        body: '海什木以受控实验研究光在空气与水中的传播，明确「看见物体」是光由物体进入眼睛，而不是眼睛发光，奠定了实验光学方法。',
        figureId: 'alhazen'
      },
      {
        id: 'sn-pm-huygens',
        title: '波前原理与折射定律',
        body: '惠更斯用次级波前解释反射与折射，导出正弦比等于波速比，把几何光学与波动理论联系起来，推动望远镜与透镜设计。',
        figureId: 'huygens'
      }
    ],
    limitingCase: {
      title: 'n→1 或垂直入射 i→0：光线不偏折，视深等于实际深度',
      parameterLabel: '折射率差 n→1 或入射角 i→0',
      fromEquation: '\\frac{\\sin i}{\\sin r}=n,\\qquad d_{\\text{视}}=\\frac{d}{n}',
      toEquation: 'n\\to 1\\ \\Rightarrow\\ r\\to i,\\ d_{\\text{视}}\\to d;\\qquad i\\to 0\\ \\Rightarrow\\ r\\to 0',
      explanation:
        '当两介质折射率接近（n→1）或光垂直界面入射（i=0）时，折射角等于入射角，光路不发生偏折，池底视深就等于实际深度；这也说明「变浅」只在斜射、存在明显折射率差时显著。'
    },
    l3Frontier:
      '反射与折射定律的严格处理要结合麦克斯韦方程组的边界条件与菲涅耳公式，反射率、透射率随入射角与偏振变化。2024—2026 年超构表面（metalens）用亚波长人工微结构同时调控相位与偏振，实现超薄聚焦与多波段成像；变换光学与负折射率超材料可设计隐身衣、平面透镜与波导耦合器；集成光子学中，微环与光栅耦合器依靠全内反射把光长时间约束在芯片上，是数据中心光互连与量子信息芯片的核心结构。',
    l3References: [
      {
        citation: '《墨子·经下》《经说下》：景到，在午有端，与景长，说在端',
        year: '0300 BC',
        insight: '记录光的直线传播与小孔成像，是中国古代光学实验的重要文献。'
      },
      {
        citation: 'Ibn al-Haytham, Kitab al-Manazir (Book of Optics)',
        year: '1021',
        insight: '以暗箱与受控实验研究反射、折射和视觉成像，确立实验光学传统。'
      },
      {
        citation: 'Willebrord Snellius / René Descartes, Dioptrique',
        year: '1621 / 1637',
        insight: '确立正弦折射定律并用于望远镜与透镜设计。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '八年级上册 · 光现象（反射、平面镜成像与折射）',
    modelTypeTag: '中考高频模型 · 平面镜与折射',
    plainSummary:
      '平面镜成像抓「对称」：物与像关于镜面对称，等大、等距、正立虚像，反射角 r=入射角 i；折射抓「法线」：光从空气斜射入水或玻璃，折射角小于入射角，满足 sin i / sin r = n；从上方看池底变浅，视深 d′=d/n。',
    livingFormula: {
      id: 'lf-plane-mirror-refraction',
      name: '平面镜成像与反射折射活公式',
      primaryLatex: planeMirrorPrimaryLatex,
      conditionBadge: 'mode=0 平面镜成像 · mode=1 空气→水/玻璃折射（n>1）',
      symbols: [
        {
          key: 'i',
          latex: 'i',
          name: '入射角',
          unit: '°',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '入射光线与法线的夹角，取正值 0°<i<90°',
          examPitfall: '入射角是入射光线与法线的夹角，不是与镜面或水面的夹角；反射时反射角等于入射角。',
          canvasTargetHint: '法线与入射光之间的 i 角弧'
        },
        {
          key: 'r',
          latex: 'r',
          name: '反射角 / 折射角',
          unit: '°',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '平面镜模式 r=i（反射角）；折射模式 r 为折射角，sin i/sin r=n',
          examPitfall: '反射时 r=i 可直接用；折射时切不可写成 r=i，必须用 sin i/sin r=n 计算。',
          canvasTargetHint: '反射角/折射角弧线与 r 标签'
        },
        {
          key: 'n',
          latex: 'n',
          name: '折射率',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'field',
          signConvention: 'n=n2/n1，光从空气射入水或玻璃时 n>1',
          examPitfall: '水的折射率约 1.33、玻璃约 1.5；n 越大光线偏折越明显、池底看起来越浅。',
          canvasTargetHint: '界面旁 n=1.33 读数与折射光偏折程度'
        },
        {
          key: 'd',
          latex: 'd',
          name: '物像距离 / 水池深度',
          unit: 'm',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '平面镜模式 d 为物（像）到镜面的距离，d物=d像；折射模式 d 为实际水深，视深为 d/n',
          examPitfall: '平面镜成等大等距虚像，走近镜面时像也同步靠近、大小不变；泳池变浅是视深 d/n 而不是水真的变浅。',
          canvasTargetHint: '平面镜 d=d′ 双箭头与泳池实际深度 d、视深 d/n 标尺'
        },
        {
          key: 'mode',
          latex: '\\mathrm{mode}',
          name: '模式',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=平面镜成像与反射；1=空气→水折射与泳池变浅',
          examPitfall: '平面镜成的是虚像，不能用光屏承接；折射作图要标法线、箭头和角。',
          canvasTargetHint: '顶部模式结论与平面镜/水界面场景切换'
        }
      ],
      derivationChain: [
        {
          id: 'pm-step-1',
          title: '反射定律与平面镜成像对称',
          latex: `${symTex('r', 'kinematics', 'r')} = ${symTex('i', 'kinematics', 'i')},\\qquad d_{\\text{像}} = ${symTex('d', 'energy', 'd')}_{\\text{物}},\\qquad \\text{等大正立虚像}`,
          condition: '镜面反射；平面镜成像中物与像关于镜面对称，像不能用光屏承接',
          cueWords: ['平面镜成像', '等大等距', '虚像'],
          explanation: '入射光线、反射光线与法线共面，反射角等于入射角；反射光反向延长线交于镜后对称点，形成等大等距正立虚像。'
        },
        {
          id: 'pm-step-2',
          title: '由折射定律列正弦比',
          latex: `\\frac{\\sin ${symTex('i', 'kinematics', 'i')}}{\\sin ${symTex('r', 'kinematics', 'r')}} = ${symTex('n', 'field', 'n')}`,
          condition: '光从空气斜射入水或玻璃，n 为该介质相对空气的折射率（n>1）',
          cueWords: ['折射角', 'sin i / sin r', '折射定律'],
          explanation: '折射光线、入射光线和法线共面，入射角与折射角的正弦之比等于介质折射率 n。'
        },
        {
          id: 'pm-step-3',
          parentId: 'pm-step-2',
          title: '求折射角 r 并比较大小',
          latex: `${symTex('r', 'kinematics', 'r')} = \\arcsin\\!\\left(\\frac{\\sin ${symTex('i', 'kinematics', 'i')}}{${symTex('n', 'field', 'n')}}\\right),\\qquad ${symTex('n', 'field', 'n')} > 1 \\Rightarrow ${symTex('r', 'kinematics', 'r')} < ${symTex('i', 'kinematics', 'i')}`,
          condition: '空气→水/玻璃；n>1，入射角 i 已知且在 0°~90° 之间',
          cueWords: ['求折射角', '折射光线偏折', 'r 多大'],
          explanation: '先由 sin r = sin i / n 求正弦值，再取反正弦得折射角；n>1 时折射角总小于入射角。'
        },
        {
          id: 'pm-step-4',
          parentId: 'pm-step-2',
          title: '池水变浅：视深 d′=d/n',
          latex: `${symTex('d', 'energy', 'd')}_{\\text{视}} = \\frac{${symTex('d', 'energy', 'd')}}{${symTex('n', 'field', 'n')}}`,
          condition: '从水面上方近竖直方向（近轴）观察水中物体；n 为水的折射率',
          cueWords: ['池水变浅', '视深', '叉鱼', '水中筷子'],
          explanation: '池底反射光从水射入空气时偏离法线，人眼反向延长视线看到的虚像位置比实际浅，视深约为实际深度的 1/n。'
        }
      ],
      causalRules: [
        {
          paramKey: 'angleI',
          effects: { i: 'up', r: 'up', n: 'invariant', d: 'invariant', mode: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '入射角 i 增大：反射角 r=i 同步增大；折射时折射角 r 也增大（sin r=sin i/n），但仍小于 i。'
              : '入射角 i 减小：反射角同步减小；折射角 r 也减小，光路逐渐靠近法线。'
        },
        {
          paramKey: 'n2',
          effects: { n: 'up', r: 'down', i: 'invariant', d: 'invariant', mode: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '折射率 n 增大：同一入射角 i 下 sin r=sin i/n 减小，折射角 r 变小（光线更靠近法线）；水池视深 d/n 更浅。'
              : '折射率 n 减小：折射角 r 增大，光线偏折变弱；n→1 时 r→i，视深趋近实际深度 d。'
        },
        {
          paramKey: 'mode',
          effects: { mode: 'up', i: 'invariant', n: 'invariant', d: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'mode 0→1：由平面镜成像切换为空气→水折射，标题图变为界面法线与折射光路，并标出池底实际深度 d 与视深 d/n。'
              : 'mode 1→0：由折射切换回平面镜成像，显示等大等距正立虚像与反射角 r=i。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先找法线，认清入射角与反射角',
        detail: '法线垂直于镜面（或水面）；入射角是入射光线与法线的夹角，不是与镜面的夹角。平面镜成像先用对称法找像点，物像连线垂直镜面且到镜面距离相等。'
      },
      {
        step: '02',
        title: '折射题先写 sin i / sin r = n',
        detail: '光从空气斜射入水、玻璃时 n>1，折射角小于入射角；已知 i 求 r 用 sin r = sin i / n，已知 r 求 i 用 sin i = n sin r，注意角度与正弦值的换算。'
      },
      {
        step: '03',
        title: '用「视深 d/n」解释生活现象',
        detail: '池水变浅、叉鱼要瞄准看到的鱼下方、插入水中的筷子向上弯折，都是光由水射入空气发生折射、人眼反向延长视线形成虚像的结果；平面镜成像则始终等大等距。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-pm-1',
        symbolKey: 'i',
        title: '把入射角当成与镜面的夹角',
        detail: '入射角是入射光线与法线的夹角；光线与镜面成 30° 时，入射角是 60°，反射角也是 60°。'
      },
      {
        id: 'pf-pm-2',
        symbolKey: 'r',
        title: '折射时误写成反射角等于折射角',
        detail: '反射时 r=i；折射时必须用 sin i/sin r=n，空气→水时折射角小于入射角，只有垂直入射时折射角才等于 0°。'
      },
      {
        id: 'pf-pm-3',
        symbolKey: 'd',
        title: '以为走近镜面像变大，或把池水视深当实际水深',
        detail: '平面镜成等大虚像，像的大小与距离无关；池水看起来变浅是视深 d/n 的视觉效应，实际深度仍是 d，叉鱼要瞄准看到的鱼的下方。'
      },
      {
        id: 'pf-pm-4',
        symbolKey: 'mode',
        title: '虚像与实像混淆、作图漏标法线箭头',
        detail: '平面镜成虚像不能用光屏承接、像与物分居镜面两侧；作图必须画法线（虚线）、光线箭头和角标，折射光线与入射光线分居法线两侧。'
      }
    ],
    variants: [
      {
        id: 'var-pm-distance',
        title: '变式 1：平面镜前走近后的像距',
        sourceTag: '中考基础高频',
        prompt:
          '小丽站在平面镜前 2 m 处，向镜面走近 0.5 m 后停下。关于她的像，下列说法正确的是（  ）',
        options: [
          '像离镜面 1.5 m，像与人相距 3 m，像的大小不变',
          '像离镜面 1.0 m，像与人相距 2 m，像变小',
          '像离镜面 2.5 m，像与人相距 4 m，像变大',
          '像离镜面 1.5 m，像与人相距 1.5 m，像变大'
        ],
        correctIndex: 0,
        solution:
          '走动后物距 d=2−0.5=1.5 m；平面镜成像等距，像距也为 1.5 m，像与人距离 1.5+1.5=3 m；平面镜成等大虚像，大小不变。',
        canvasPreset: { angleI: 45, n2: 1.33, mode: 0 },
        presetLabel: 'mode=0（平面镜），i=45°，n=1.33'
      },
      {
        id: 'var-pm-refraction',
        title: '变式 2：折射角与泳池视深',
        sourceTag: '中考折射综合变式',
        prompt:
          '一束光从空气以入射角 i=45° 射入水中，水的折射率 n=1.33，水池实际水深 d=1.5 m。下列判断正确的是（  ）',
        options: [
          '折射角约为 32.1°，从水面上方看到池底的视深约为 1.13 m',
          '折射角为 45°，视深为 1.5 m',
          '折射角约为 32.1°，视深约为 2.0 m',
          '折射角约为 58.0°，视深约为 1.13 m'
        ],
        correctIndex: 0,
        solution:
          '由 sin r=sin45°/1.33≈0.5316 得 r≈32.1°；视深 d′=d/n=1.5/1.33≈1.13 m，比实际浅。',
        canvasPreset: { angleI: 45, n2: 1.33, mode: 1 },
        presetLabel: 'mode=1（折射），i=45°，n=1.33'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级上册 第四章 光现象（光的反射、平面镜成像、光的折射）',
        requirement: 'core',
        note: '人教版把光的反射、平面镜成像和光的折射都放在第四章，平面镜成像实验与折射作图是必考重点。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第3章 光的世界（反射、平面镜成像与折射）',
        requirement: 'core',
        note: '沪科版先用光沿直线传播引入，再集中讲反射与折射，平面镜成像规律与折射角比较是高频题。'
      },
      'junior-sk': {
        included: true,
        book: '八年级上册 第3章 光现象（平面镜成像与光的折射）',
        requirement: 'core',
        note: '苏科版八上第3章安排光的反射、平面镜成像和折射，注重实验探究与光路作图。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级上册 第4章 光现象（光的反射与折射）',
        requirement: 'core',
        note: '北师大版八上第4章把反射、平面镜成像与折射连续编排，强调法线、入射角与反射角。'
      },
      'junior-jk': {
        included: true,
        book: '八年级上册 第4章 在光的世界里（反射、平面镜成像与折射）',
        requirement: 'core',
        note: '教科版八上第4章以光现象主题整合反射、平面镜与折射，实验与生活情境题较多。'
      },
      'junior-hy': {
        included: true,
        book: '八年级上册 第3章 光和眼镜（光的反射、平面镜成像与折射）',
        requirement: 'core',
        note: '沪粤版把光现象与透镜合为第3章，平面镜成像与池水变浅等折射现象是中考常见情境。'
      }
    },
    defaultBookSummary: '初中人教版八年级上册第四章；其余五套均在八年级上册/全一册光现象章，平面镜成像与折射作图均为核心'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 8：杠杆动态平衡与最小动力
 * Canvas 参数：G / L2 / L1 / alpha
 * onHoverSymbol：F1 / L1 / F2 / L2
 * ------------------------------------------------------------------ */

const LEVER_ATOM: KnowledgeAtom = {
  id: 'lever-min-force',
  code: 'LAG-JR-08',
  title: '杠杆动态平衡与最小动力',
  enTitle: 'Lever Equilibrium & Minimum Effort',
  era: 'ancient',
  domain: 'mechanics-action',
  year: -250,
  yearLabel: '约前 3 世纪',
  figureIds: ['archimedes', 'aristotle', 'euler'],
  labId: 'lever-min-force',
  labKind: '2d',
  params: [
    {
      key: 'G',
      label: '物重（阻力）G',
      symbolKey: 'G',
      role: 'force',
      min: 0.5,
      max: 20,
      step: 0.5,
      defaultValue: 4,
      unit: 'N',
      digits: 1
    },
    {
      key: 'L2',
      label: '阻力臂 L₂',
      symbolKey: 'L2',
      role: 'kinematics',
      min: 0.1,
      max: 2,
      step: 0.05,
      defaultValue: 0.5,
      unit: 'm',
      digits: 2
    },
    {
      key: 'L1',
      label: '支点到动力作用点 L₁',
      symbolKey: 'L1',
      role: 'kinematics',
      min: 0.2,
      max: 3,
      step: 0.05,
      defaultValue: 1.2,
      unit: 'm',
      digits: 2
    },
    {
      key: 'alpha',
      label: '动力与杠杆夹角 α',
      symbolKey: 'alpha',
      role: 'kinematics',
      min: 15,
      max: 165,
      step: 1,
      defaultValue: 60,
      unit: '°',
      digits: 0
    }
  ],
  prerequisites: ['force-moment', 'lever-balance'],
  leadsTo: ['pulley-lever', 'work-energy'],
  planetA: {
    l0WonderCaption:
      '一根撬棒就能让小孩撬起大石头，可如果斜着拉、方向不对，明明力气不小却怎么也撬不动——杠杆能不能省力，关键不只在你用多大力，而在「力臂」有多长。',
    l0PlayPrompt: '拖一拖物重 G、阻力臂 L₂、动力作用点距离 L₁ 和方向角 α，看动力 F₁ 怎样变化，并找到 α=90° 时的最小动力 Fmin。',
    l1StoryTitle: '阿基米德「给我一个支点」与杠杆平衡',
    l1Narrative:
      '古希腊阿基米德在研究杠杆时留下名言：「给我一个支点，我就能撬动地球。」他在《论平面图形的平衡》中用几何方法研究杠杆平衡，提出力与力臂的反比关系。中国古代《墨经》也记载了杠杆平衡与省力的讨论，战国时期桔槔汲水、秤杆称重都与杠杆原理有关。后来人们总结出杠杆平衡条件 F₁L₁=F₂L₂，并认识到力臂是支点到力的作用线的垂直距离，斜拉时有效力臂变短，要更费力。今天剪刀、钳子、独轮车、撬棒和人体骨骼关节，都是这一古老原理的应用。',
    l2University:
      '刚体绕固定轴转动的平衡条件是合力矩为零：Στ = Σ r × F = 0。对平面杠杆，取支点 O 为转轴，力矩大小 τ = F·l，其中力臂 l = r sinφ 是支点到力作用线（力的延长线）的垂直距离。若动力作用点到支点距离为 L₁、动力与杠杆夹角为 α，则有效动力臂 l₁ = L₁ sinα，平衡条件为 F₁ L₁ sinα = F₂ L₂；当 α=90°（动力垂直于杠杆）时 sinα=1，力臂达到最大值 L₁，所需动力最小 Fmin=F₂L₂/L₁。若考虑杠杆自重，还需把自重（作用于重心）作为额外阻力矩计入；多力作用下用矢量叉积求合力矩，并用静力平衡方程 ΣF=0、Στ=0 联立求解。实际剪刀、钳子的刃口到轴的距离不同，正是用较小力臂换取速度或用较大力臂换取省力的设计。',
    l2Equations: [
      {
        label: '力矩定义',
        latex: '\\tau=F\\cdot l=F\\cdot r\\sin\\varphi',
        note: 'l 为支点到力的作用线的垂直距离（力臂），不是支点到作用点的距离。'
      },
      {
        label: '杠杆平衡条件',
        latex: 'F_1L_1\\sin\\alpha=F_2L_2',
        note: 'α 为动力与杠杆的夹角；α=90° 时有效动力臂最大。'
      },
      {
        label: '最小动力',
        latex: 'F_{\\min}=\\frac{F_2L_2}{L_1}=\\frac{GL_2}{L_1}\\quad(\\alpha=90^\\circ)',
        note: '动力垂直于杠杆时最省力；动力作用点离支点越远，最小动力越小。'
      },
      {
        label: '一般刚体平衡',
        latex: '\\sum F=0,\\qquad \\sum\\tau=0',
        note: '有自重或多力作用时，把每个力的力矩按转向（顺/逆时针）相加后令其平衡。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-lever-archimedes',
        title: '阿基米德与杠杆力学',
        body: '阿基米德用几何方法证明杠杆平衡与重心理论，并把滑轮、杠杆用于机械设计；他的「支点」名言成为力学的标志性表达。',
        figureId: 'archimedes'
      },
      {
        id: 'sn-lever-aristotle',
        title: '古代对简单机械的思考',
        body: '亚里士多德学派讨论轮、杠杆与螺旋的「奇迹」性质，后来经欧几里得、阿基米德发展为定量力学。',
        figureId: 'aristotle'
      },
      {
        id: 'sn-lever-euler',
        title: '从几何力学到分析力学',
        body: '欧拉把力与力矩写进刚体运动方程，使杠杆平衡成为刚体静力学的一部分，为工程结构设计奠定数学基础。',
        figureId: 'euler'
      }
    ],
    limitingCase: {
      title: 'α=90° 极限：动力垂直于杠杆，力臂取最大值 L₁',
      parameterLabel: '夹角余角 cosα→0，sinα→1',
      fromEquation: 'F_1=\\frac{GL_2}{L_1\\sin\\alpha}',
      toEquation: '\\alpha=90^\\circ\\ \\Rightarrow\\ F_1=F_{\\min}=\\frac{GL_2}{L_1}',
      explanation:
        '当动力方向从斜拉转到垂直于杠杆时，sinα 由小于 1 增到 1，有效力臂变长，动力 F₁ 单调减小到最小值；继续转过 90° 后 sinα 又变小，力臂缩短，动力重新增大。因此实际撬棒、扳手都应垂直于杆用力。'
    },
    l3Frontier:
      '杠杆是人类最早的「力矩放大器」，其现代工程对应是刚体静力学与机器人关节力矩控制。2024—2026 年的人形机器人与外骨骼通过力矩传感器与模型预测控制实时分配关节力矩，使末端执行器在保持平衡的同时最小化关节负载；微机电系统（MEMS）中的微杠杆用于位移与力放大，原子力显微镜探针悬臂同样遵循微小梁的弯曲力矩平衡。结构与机械设计中的拓扑优化则在给定载荷下寻找最省材料、力臂最合理的构型。',
    l3References: [
      {
        citation: 'Archimedes, On the Equilibrium of Planes',
        year: '约 0250 BC',
        insight: '以几何公理系统建立杠杆平衡与重心理论，提出力与力臂的反比关系。'
      },
      {
        citation: '《墨子·经说下》关于衡与权的记载',
        year: '约 0400 BC',
        insight: '中国古代对杠杆、平衡与省的观察，体现早期力学经验。'
      },
      {
        citation: 'Leonhard Euler, Mechanica sive motus scientia analytice exposita',
        year: '1736',
        insight: '用分析方法建立质点与刚体力学方程，把力矩与平衡统一进经典力学。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '八年级下册 · 简单机械（杠杆）',
    modelTypeTag: '中考高频模型 · 杠杆最小力',
    plainSummary:
      '杠杆平衡看「力 × 力臂」：F₁L₁sinα = F₂L₂，其中 L₂ 是支点到阻力作用线的垂直距离，动力臂为 L₁sinα；动力垂直于杠杆（α=90°）时力臂最大、动力最小，Fmin=GL₂/L₁。画最小力时先找支点到作用点的最长连线作力臂，再作垂线定力的方向。',
    livingFormula: {
      id: 'lf-lever-min-force',
      name: '杠杆动态平衡与最小动力活公式',
      primaryLatex: leverPrimaryLatex,
      conditionBadge: '轻质杠杆 · 支点固定 · 阻力 F₂=G 竖直向下 · α 为动力与杠杆夹角',
      symbols: [
        {
          key: 'G',
          latex: 'G',
          name: '物重（阻力大小）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向下，取正值；F₂=G',
          examPitfall: 'G 是阻力大小，不是动力；当物体挂在杠杆上静止时阻力等于物重。',
          canvasTargetHint: '左侧重物方块 G 与向下箭头 F₂=G'
        },
        {
          key: 'F2',
          latex: 'F_2',
          name: '阻力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: 'F₂=G，作用在阻力点，方向竖直向下',
          examPitfall: '阻力臂 L₂ 是支点到阻力作用线的垂直距离，不是支点到重物悬挂点的距离（只有当力垂直于杠杆时二者才相等）。',
          canvasTargetHint: '左侧重物下方 F2=G 箭头与 L₂ 尺寸双箭头'
        },
        {
          key: 'L2',
          latex: 'L_2',
          name: '阻力臂',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '支点到阻力作用线的垂直距离，取正值',
          examPitfall: 'L₂ 可能小于支点到阻力点的距离；阻力的作用线沿竖直方向，力臂是水平垂直距离。',
          canvasTargetHint: '支点 O 到左侧阻力点下方为 L2 尺寸双箭头'
        },
        {
          key: 'L1',
          latex: 'L_1',
          name: '动力作用点距离 / 最大动力臂',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '支点到动力作用点的距离；当动力垂直于杠杆（α=90°）时有效动力臂最大，等于 L₁',
          examPitfall: '斜拉时有效动力臂是 L₁sinα，不是 L₁；求最小动力时让动力垂直于支点到作用点的连线。',
          canvasTargetHint: '支点到右侧动力点 L1 尺寸双箭头与虚线垂线力臂 L1·sinα'
        },
        {
          key: 'F1',
          latex: 'F_1',
          name: '动力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '使杠杆平衡的动力，方向由 α 决定，F₁=GL₂/(L₁sinα)>0',
          examPitfall: 'F₁ 随 α 变化：α 从 90° 偏离时 sinα 减小，F₁ 增大；不要以为斜拉更省力。',
          canvasTargetHint: '右侧 F1 箭头、方向角 α 弧与 F1 读数'
        },
        {
          key: 'alpha',
          latex: '\\alpha',
          name: '动力与杠杆夹角',
          unit: '°',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '动力方向与杠杆向外方向的夹角，15°~165°，α=90° 时动力垂直杠杆',
          examPitfall: 'α 是动力与杠杆的夹角而不是与竖直方向的夹角；画最小力时动力方向应垂直于杠杆（α=90°）。',
          canvasTargetHint: '动力点处 α 角弧与垂线力臂虚线'
        },
        {
          key: 'Fmin',
          latex: 'F_{\\min}',
          name: '最小动力',
          unit: 'N',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'α=90° 时取最小值 Fmin=GL₂/L₁，取正值',
          examPitfall: '最小动力对应最大动力臂 L₁；杠杆平衡时 F₁ 可以大于、等于或小于 G（省力/费力/等臂杠杆）。',
          canvasTargetHint: '顶部 Fmin 读数与 α=90° 提示'
        }
      ],
      derivationChain: [
        {
          id: 'lever-step-1',
          title: '写出含方向角的力矩平衡',
          latex: `${symTex('F1', 'force', 'F_1')}\\,${symTex('L1', 'kinematics', 'L_1')}\\sin ${symTex('alpha', 'kinematics', '\\alpha')} = ${symTex('F2', 'force', 'F_2')}\\,${symTex('L2', 'kinematics', 'L_2')}`,
          condition: '杠杆绕固定支点平衡、忽略杠杆自重与摩擦；α 为动力与杠杆夹角',
          cueWords: ['杠杆平衡', '力臂', 'F1 L1'],
          explanation: '动力矩等于阻力矩；动力臂是垂直距离 L₁sinα，阻力臂为 L₂（阻力竖直，力臂水平）。'
        },
        {
          id: 'lever-step-2',
          parentId: 'lever-step-1',
          title: '代入 F₂=G 求动力 F₁',
          latex: `${symTex('F1', 'force', 'F_1')} = \\frac{${symTex('G', 'force', 'G')}\\,${symTex('L2', 'kinematics', 'L_2')}}{${symTex('L1', 'kinematics', 'L_1')}\\sin ${symTex('alpha', 'kinematics', '\\alpha')}}`,
          condition: '阻力等于物重 F₂=G，物体静止悬挂在阻力点',
          cueWords: ['求动力', 'F1 多大', '平衡需要多大力'],
          explanation: '由 F₁ = F₂L₂/(L₁sinα) 直接代入 F₂=G 得 F₁ = GL₂/(L₁sinα)。'
        },
        {
          id: 'lever-step-3',
          parentId: 'lever-step-2',
          title: 'α=90° 时动力臂最大，动力最小',
          latex: `${symTex('alpha', 'kinematics', '\\alpha')} = 90^\\circ \\Rightarrow \\sin ${symTex('alpha', 'kinematics', '\\alpha')} = 1 \\Rightarrow ${symTex('Fmin', 'energy', 'F_{\\min}')} = \\frac{${symTex('G', 'force', 'G')}\\,${symTex('L2', 'kinematics', 'L_2')}}{${symTex('L1', 'kinematics', 'L_1')}}`,
          condition: '动力作用点固定，动力方向垂直于杠杆（即垂直支点到作用点连线）',
          cueWords: ['最小动力', '最省力', '作最小力'],
          explanation: 'L₁ 固定时 sinα≤1，α=90° 时 sinα=1 取最大，故 F₁ 最小为 GL₂/L₁。'
        },
        {
          id: 'lever-step-4',
          parentId: 'lever-step-2',
          title: '动态变化：改物重、力臂或方向',
          latex: `${symTex('G', 'force', 'G')}\\uparrow\\ \\text{或}\\ ${symTex('L2', 'kinematics', 'L_2')}\\uparrow\\ \\text{或}\\ ${symTex('L1', 'kinematics', 'L_1')}\\downarrow\\ \\Rightarrow\\ ${symTex('F1', 'force', 'F_1')}\\uparrow`,
          condition: '其他量保持不变；α 偏离 90° 时 sinα<1 也会使 F₁ 增大',
          cueWords: ['力臂变化', '动态平衡', '斜拉变大力'],
          explanation: '按 F₁=GL₂/(L₁sinα) 判断增减：阻力、阻力臂与动力成反比与动力臂；方向偏离垂直、动力作用点靠近支点都会更费力。'
        }
      ],
      causalRules: [
        {
          paramKey: 'G',
          effects: { G: 'up', F1: 'up', F2: 'up', L1: 'invariant', L2: 'invariant', Fmin: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? '物重 G 增大：阻力 F₂=G 增大，平衡所需动力 F₁ 与最小动力 Fmin 都按正比增大。'
              : '物重 G 减小：阻力、所需动力与最小动力都按正比减小。'
        },
        {
          paramKey: 'L2',
          effects: { L2: 'up', F1: 'up', F2: 'invariant', L1: 'invariant', G: 'invariant', Fmin: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? '阻力臂 L₂ 增大：阻力矩变大，所需动力 F₁ 与最小动力 Fmin 都增大（更费力）。'
              : '阻力臂 L₂ 减小：阻力矩变小，所需动力与最小动力都减小（更省力）。'
        },
        {
          paramKey: 'L1',
          effects: { L1: 'up', F1: 'down', F2: 'invariant', L2: 'invariant', G: 'invariant', Fmin: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? '支点到动力作用点距离 L₁ 增大：动力臂变长，倾斜拉力臂 L₁sinα 与最大力臂 L₁ 都增大，所需动力 F₁ 与 Fmin 减小。'
              : 'L₁ 减小：动力臂变短，所需动力 F₁ 与最小动力 Fmin 增大。'
        },
        {
          paramKey: 'alpha',
          effects: { alpha: 'up', F1: 'up', Fmin: 'invariant', L1: 'invariant', L2: 'invariant', G: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'α 由 90° 增大（或减小）偏离垂直方向时 sinα<1，有效力臂 L₁sinα 变短，F₁ 增大；α=90° 时 sinα=1，F₁ 取最小值 Fmin。'
              : 'α 向 90° 靠近时 sinα 增大，有效力臂变长，动力 F₁ 减小；α=90° 时为最小动力状态。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '找支点、画力的作用线、定力臂',
        detail: '先确定支点 O；从 O 向动力作用线和阻力作用线分别作垂线，垂足到 O 的距离才是力臂 L₁、L₂。斜拉力要拆出垂直分力或直接用 L₁sinα。'
      },
      {
        step: '02',
        title: '列 F₁L₁sinα = F₂L₂ 求未知力',
        detail: '阻力 F₂=G，平衡时动力矩等于阻力矩；代入已知量解出 F₁ 或 F₂。注意单位统一为 N 与 m。'
      },
      {
        step: '03',
        title: '求最小动力：连最长力臂再作垂线',
        detail: '要找最小动力，先找支点到动力作用点的最长连线作为力臂 L₁，使动力方向垂直于这条连线（α=90°），此时 Fmin=F₂L₂/L₁；画图时标出垂直符号和力的方向。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-lever-1',
        symbolKey: 'L2',
        title: '把支点到作用点的距离当力臂',
        detail: '力臂是支点到力的作用线的垂直距离；若阻力竖直向下，阻力臂是水平距离，斜拉的力臂小于支点到作用点的距离。'
      },
      {
        id: 'pf-lever-2',
        symbolKey: 'alpha',
        title: '最小力方向画成竖直或沿杆',
        detail: '最小动力应垂直于支点到作用点的连线，而不是竖直向上或沿杠杆方向；此时动力臂最长，动力最小。'
      },
      {
        id: 'pf-lever-3',
        symbolKey: 'F1',
        title: '以为动力一定小于阻力或斜拉更省力',
        detail: '杠杆类型由力臂大小决定：L₁>L₂ 省力、L₁=L₂ 等臂、L₁<L₂ 费力；α 偏离 90° 时有效力臂变短，F₁ 只会变大不会变小。'
      },
      {
        id: 'pf-lever-4',
        symbolKey: 'G',
        title: '忽略杠杆自重或多力同时作用',
        detail: '题中若说明杠杆重不可忽略，需把重力作用在重心形成附加力矩；有多个动力/阻力时分别求力矩再按顺逆时针平衡。'
      }
    ],
    variants: [
      {
        id: 'var-lever-min',
        title: '变式 1：撬棒的最小动力',
        sourceTag: '中考高频作图与计算',
        prompt:
          '用撬棒撬起石块，石块对撬棒的阻力 F₂=G=12 N，阻力臂 L₂=0.5 m，动力作用点到支点距离 L₁=1.5 m。当动力方向垂直于撬棒时最省力，求最小动力 Fmin。',
        options: [
          'Fmin=4 N',
          'Fmin=6 N',
          'Fmin=36 N',
          'Fmin=1.5 N'
        ],
        correctIndex: 0,
        solution:
          'α=90° 时动力臂最大等于 L₁=1.5 m，由 Fmin L₁ = G L₂ 得 Fmin=GL₂/L₁=12×0.5/1.5=4 N。',
        canvasPreset: { G: 12, L2: 0.5, L1: 1.5, alpha: 90 },
        presetLabel: 'G=12 N, L₂=0.5 m, L₁=1.5 m, α=90°'
      },
      {
        id: 'var-lever-angle',
        title: '变式 2：斜拉时的动力与最小动力',
        sourceTag: '动态平衡与方向变式',
        prompt:
          '杠杆平衡时物重 G=6 N，阻力臂 L₂=0.4 m，支点到动力作用点距离 L₁=1.2 m，动力与杠杆夹角 α=30°。求此时的动力 F₁ 与最小动力 Fmin。',
        options: [
          'F₁=4 N，Fmin=2 N',
          'F₁=2 N，Fmin=4 N',
          'F₁=4.8 N，Fmin=2 N',
          'F₁=8 N，Fmin=4 N'
        ],
        correctIndex: 0,
        solution:
          '有效动力臂 l₁=L₁sin30°=1.2×0.5=0.6 m，F₁L₁sinα=GL₂ 得 F₁=6×0.4/0.6=4 N；α=90° 时最小动力 Fmin=GL₂/L₁=6×0.4/1.2=2 N。',
        canvasPreset: { G: 6, L2: 0.4, L1: 1.2, alpha: 30 },
        presetLabel: 'G=6 N, L₂=0.4 m, L₁=1.2 m, α=30°'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级下册 第十二章 简单机械 第1节 杠杆',
        requirement: 'core',
        note: '人教版八下第十二章先讲杠杆平衡条件，再做探究杠杆平衡条件实验，最小动力作图是中考高频。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第11章 简单机械（杠杆与滑轮）',
        requirement: 'core',
        note: '沪科版八全第11章把杠杆、滑轮与机械效率连续编排，杠杆分类与力臂作图是重点。'
      },
      'junior-sk': {
        included: true,
        book: '九年级上册 第11章 简单机械和功（杠杆）',
        requirement: 'core',
        note: '苏科版把杠杆移到九上第11章，与功、机械效率整体学习，探究杠杆平衡条件为必做实验。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级下册 第9章 机械和功（杠杆）',
        requirement: 'core',
        note: '北师大版第9章以探究使用机械是否省功为主线，杠杆力臂与平衡条件是重点内容。'
      },
      'junior-jk': {
        included: true,
        book: '八年级下册 第11章 机械与功（杠杆）',
        requirement: 'core',
        note: '教科版八下第11章先杠杆后滑轮，重视力臂作图和最小动力分析。'
      },
      'junior-hy': {
        included: true,
        book: '八年级下册 第6章 力和机械（杠杆）',
        requirement: 'core',
        note: '沪粤版八下第6章讲杠杆与滑轮，最小动力与力臂动态变化是高频变式。'
      }
    },
    defaultBookSummary: '初中人教版八年级下册第十二章第1节杠杆；其余版本在八下或九上简单机械章，杠杆平衡与最小力均为核心'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 9：比热容、热平衡与热机效率
 * Canvas 参数：m1 / T1 / m2 / T2 / cRatio
 * onHoverSymbol：Q / c / m / dT / eta
 * ------------------------------------------------------------------ */

const HEAT_ENGINE_ATOM: KnowledgeAtom = {
  id: 'heat-engine-capacity',
  code: 'LAG-JR-09',
  title: '比热容、热平衡与热机效率',
  enTitle: 'Specific Heat, Thermal Equilibrium & Heat Engine Efficiency',
  era: 'classical-gold',
  domain: 'thermo-stat',
  year: 1824,
  yearLabel: '1824',
  figureIds: ['carnot', 'boltzmann', 'newton'],
  labId: 'heat-engine-capacity',
  labKind: '2d',
  params: [
    {
      key: 'm1',
      label: '热源质量 m₁',
      symbolKey: 'm1',
      role: 'neutral',
      min: 0.1,
      max: 5,
      step: 0.05,
      defaultValue: 0.5,
      unit: 'kg',
      digits: 2
    },
    {
      key: 'T1',
      label: '热源初温 T₁',
      symbolKey: 'T1',
      role: 'kinematics',
      min: 20,
      max: 200,
      step: 1,
      defaultValue: 120,
      unit: '°C',
      digits: 0
    },
    {
      key: 'm2',
      label: '冷源质量 m₂',
      symbolKey: 'm2',
      role: 'neutral',
      min: 0.1,
      max: 5,
      step: 0.05,
      defaultValue: 1,
      unit: 'kg',
      digits: 2
    },
    {
      key: 'T2',
      label: '冷源初温 T₂',
      symbolKey: 'T2',
      role: 'kinematics',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 20,
      unit: '°C',
      digits: 0
    },
    {
      key: 'cRatio',
      label: '比热容比 c₁/c₂',
      symbolKey: 'cRatio',
      role: 'neutral',
      min: 0.2,
      max: 5,
      step: 0.1,
      defaultValue: 1.5,
      unit: '无量纲',
      digits: 1
    }
  ],
  prerequisites: ['internal-energy', 'specific-heat-capacity', 'heat-engine'],
  leadsTo: ['phase-change-curve', 'ideal-gas-piston'],
  planetA: {
    l0WonderCaption:
      '同样烧开一壶水和一块铁，铁很快就烫得发红，水却要烧很久——不同物质「储存热量」的本领不同，这就是比热容；而热机把燃料的热变成有用功时，总有一部分热量逃到废气里，永远无法 100% 利用。',
    l0PlayPrompt: '拖一拖两杯液体的质量、初温与比热容比，看混水后热平衡温度与吸放热量怎样变化，再观察右侧四冲程热机的能量分配。',
    l1StoryTitle: '从布莱克的比热实验到卡诺循环',
    l1Narrative:
      '18 世纪苏格兰化学家布莱克在研究水与金属升温时提出「热质」与比热容概念，用混合法测量不同物质的比热容。1840 年代焦耳通过搅拌水实验测定热功当量，确认热是能量的一种形式。1824 年法国工程师卡诺发表《关于火的动力之思考》，指出热机效率受高温热源与低温热源温度限制，奠定了热力学第二定律的雏形。克劳修斯与开尔文随后建立熵与热力学温标。今天汽车发动机、火力发电厂与制冷空调都在处理同一件事：热量的传递、转换与损耗。',
    l2University:
      '比热容 c 定义为单位质量物质温度升高 1 K（或 1°C）吸收的热量：Q = cmΔT。两温度不同的物体组成绝热系统时，高温物体放热等于低温物体吸热，达到热平衡温度 Teq = (c1m1T1+c2m2T2)/(c1m1+c2m2)。热机把吸收的热量 Q吸 一部分转化为有用功 W有，热机效率 η = W有/Q吸 < 1；卡诺证明工作于高温 T1、低温 T2 之间可逆热机的效率上限为 η卡诺 = 1 − T2/T1（热力学温标）。实际热机存在废气带走的内能、散热损失与摩擦，效率通常只有 25%~45%。提高效率的途径是提高高温热源温度、降低低温热源温度并减少各项损失；能量守恒（热力学第一定律）要求 W有 + Q损 = Q吸，而热力学第二定律说明不可能把吸收的热全部变为功。',
    l2Equations: [
      {
        label: '比热容与吸放热',
        latex: 'c=\\frac{Q}{m\\Delta T},\\qquad Q=cm\\Delta T',
        note: 'c 是物质特性，水 c≈4.2×10³ J/(kg·°C)；Q 吸放热与质量、比热容、温差成正比。'
      },
      {
        label: '热平衡方程',
        latex: 'Q_{\\text{吸}}=Q_{\\text{放}},\\qquad T_{\\text{平衡}}=\\frac{c_1m_1T_1+c_2m_2T_2}{c_1m_1+c_2m_2}',
        note: '绝热系统、无热损失、无物态变化时成立。'
      },
      {
        label: '热机效率',
        latex: '\\eta=\\frac{W_{\\text{有}}}{Q_{\\text{放}}}\\times 100\\%<100\\%',
        note: '有用功占总输入热量的比例，小于 1；损失包括废气内能、散热与摩擦。'
      },
      {
        label: '卡诺效率上限',
        latex: '\\eta_{\\mathcal{C}}=1-\\frac{T_2}{T_1}',
        note: '温度取热力学温度 K；高温热源温度越高、低温热源温度越低，理论上限越高。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-heat-carnot',
        title: '卡诺与热机效率上限',
        body: '卡诺在 1824 年提出理想热机循环，指出效率只取决于两热源温度，为热力学第二定律与熵概念开路。',
        figureId: 'carnot'
      },
      {
        id: 'sn-heat-boltzmann',
        title: '从宏观热量到微观统计',
        body: '玻尔兹曼把温度与微观粒子平均动能、熵与微观状态数联系起来，星球的 L2 进阶可以进一步讨论麦克斯韦速率分布。',
        figureId: 'boltzmann'
      },
      {
        id: 'sn-heat-newton',
        title: '冷却规律与温度测量',
        body: '牛顿研究物体冷却速率与温差的关系，后来发展为牛顿冷却定律；温度计与量热实验让比热容得以定量测量。',
        figureId: 'newton'
      }
    ],
    limitingCase: {
      title: 'T₁→T₂ 极限：温差趋零，吸放热量 Q→0，热机效率 η→0',
      parameterLabel: '温差 ΔT = T₁−T₂ → 0',
      fromEquation: 'Q=c_1m_1(T_1-T_{\\text{平衡}})=c_2m_2(T_{\\text{平衡}}-T_2),\\qquad \\eta=1-\\frac{T_2}{T_1}',
      toEquation: 'T_1\\to T_2\\ \\Rightarrow\\ T_{\\text{平衡}}\\to T_1=T_2,\\ Q\\to 0,\\ \\eta\\to 0',
      explanation:
        '当冷热两物体初温相同（T₁=T₂）时不再发生热传递，Q吸=Q放=0；热机若两热源温度相等，卡诺效率上限也趋于 0。这说明热机必须依靠温差才能把热转化为功，温差越大理论效率越高。'
    },
    l3Frontier:
      '热力学与统计物理在现代工程中无处不在：内燃机、燃气轮机与联合循环电厂通过提高燃烧温度、回热与余热回收逼近卡诺效率；2024—2026 年固态制冷与辐射制冷利用材料相变与大气窗口把热量直接排向外太空，减少制冷剂温室效应；热电材料用塞贝克效应回收工业废热，拓扑量子材料与机器学习势函数则在原子尺度模拟声子与热导系数。能源转型中的热泵通过逆循环搬热，用一份电功搬运数份热能，其性能系数同样受卡诺极限约束。',
    l3References: [
      {
        citation: 'Sadi Carnot, Réflexions sur la puissance motrice du feu',
        year: '1824',
        insight: '提出理想热机循环与效率受两热源温度限制，奠定热力学第二定律基础。'
      },
      {
        citation: 'James Prescott Joule, On the Mechanical Equivalent of Heat',
        year: '1850',
        insight: '精确测定热功当量，确认热是能量的一种形式，支持能量守恒定律。'
      },
      {
        citation: 'Rudolf Clausius, Über die bewegende Kraft der Wärme',
        year: '1854',
        insight: '引入熵概念并给出热力学第二定律的数学表述，完善热机效率理论。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '九年级全一册 · 内能与内能的利用（比热容、热机效率）',
    modelTypeTag: '中考高频模型 · 比热容与热平衡',
    plainSummary:
      '吸放热用 Q=cmΔT；不计热损失时高温物体放热等于低温物体吸热，Q吸=Q放，由此求热平衡温度或比热容。热机效率 η=W有用/Q放×100%，损失主要有废气带走的内能、散热和摩擦；提高效率要减少损失、提高热源温度。',
    livingFormula: {
      id: 'lf-heat-engine-capacity',
      name: '比热容、热平衡与热机效率活公式',
      primaryLatex: heatEnginePrimaryLatex,
      conditionBadge: '绝热混合不计热损失 · 无物态变化 · η=W有用/Q放<100%',
      symbols: [
        {
          key: 'Q',
          latex: 'Q',
          name: '吸收/放出的热量',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '吸热取正、放热取正值大小；热平衡时 Q吸=Q放（不计损失）',
          examPitfall: '热平衡方程是 Q吸=Q放，不是温度相等；有热损失时 Q放>Q吸，效率问题中注意区分有用功与总热量。',
          canvasTargetHint: '左侧 T–t 热平衡虚线上的 Q吸=Q放 热量读数'
        },
        {
          key: 'c',
          latex: 'c',
          name: '比热容',
          unit: 'J/(kg·°C)',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '物质吸放热本领，c>0；水 c=4.2×10³ J/(kg·°C)',
          examPitfall: '比热容是物质特性，与质量、温度、吸放热多少无关；水比热容大，所以沿海昼夜温差小、暖气用水作介质。',
          canvasTargetHint: '左上角 c₁/c₂ 比热容读数与两曲线热容差异'
        },
        {
          key: 'm',
          latex: 'm',
          name: '质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '物质质量，取正值；热平衡时 m₁、m₂ 分别为两物体质量',
          examPitfall: 'Q=cmΔT 中质量单位必须用 kg，若题给 g 要先换算；质量翻倍吸热也翻倍。',
          canvasTargetHint: '热源/冷源质量 m₁、m₂ 标注'
        },
        {
          key: 'dT',
          latex: '\\Delta T',
          name: '温度变化量',
          unit: '°C',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'ΔT=|末温−初温|，吸热时末温高于初温，放热时末温低于初温',
          examPitfall: 'ΔT 是温度变化量（大减小），不是末温；热平衡时两物体 ΔT₁、ΔT₂ 一般不相等（c、m 不同）。',
          canvasTargetHint: '左图 ΔT₁、ΔT₂ 竖向双箭头与读数'
        },
        {
          key: 'eta',
          latex: '\\eta',
          name: '热机效率',
          unit: '%',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'η=W有用/Q放×100%，0<η<100%',
          examPitfall: '热机效率永远小于 100%，能量没有消失而是变成废气内能、散热和摩擦损失；提高效率不能违背能量守恒。',
          canvasTargetHint: '右侧四冲程能量条中的 η 数值与有用功占比'
        },
        {
          key: 'm1',
          latex: 'm_1',
          name: '热源质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '混合前温度较高的物体质量，取正值',
          examPitfall: '注意题中谁是高温物体：放热的是高温物体，吸热的是低温物体，不能把 m₁、m₂ 的热量方程写反。',
          canvasTargetHint: '左图热源标注 m₁ 与红橙降温曲线'
        },
        {
          key: 'T1',
          latex: 'T_1',
          name: '热源初温',
          unit: '°C',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '热源混合前温度，T₁≥T₂ 时放热',
          examPitfall: '热平衡温度在 T₁ 与 T₂ 之间；不是简单相加除以 2，必须按 c·m 加权。',
          canvasTargetHint: '红橙降温曲线初温 T₁'
        },
        {
          key: 'm2',
          latex: 'm_2',
          name: '冷源质量',
          unit: 'kg',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '混合前温度较低的物体质量，取正值',
          examPitfall: '冷水吸热升温，热水放热降温；若冷水质量更大，末温会更接近冷水初温。',
          canvasTargetHint: '左图冷源标注 m₂ 与蓝色升温曲线'
        },
        {
          key: 'T2',
          latex: 'T_2',
          name: '冷源初温',
          unit: '°C',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '冷源混合前温度，T₂≤T₁ 时吸热',
          examPitfall: '温度都是摄氏温度时可直接代入热平衡公式（温差不变），但卡诺效率必须换成热力学温度 K。',
          canvasTargetHint: '蓝色升温曲线初温 T₂'
        },
        {
          key: 'cRatio',
          latex: '\\mathrm{cRatio}',
          name: '比热容比 c₁/c₂',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'cRatio=c₁/c₂，画布以水 c₂=4.2×10³ 为基准，c₁=cRatio·c₂',
          examPitfall: '比热容比不是热量比；热平衡温度由 c₁m₁ 与 c₂m₂ 的乘积共同决定。',
          canvasTargetHint: '左上角 c₁/c₂ 读数与滑块 cRatio'
        },
        {
          key: 'Teq',
          latex: 'T_{\\text{平衡}}',
          name: '热平衡温度',
          unit: '°C',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '两物体达到热平衡时的共同末温，位于 T₂ 与 T₁ 之间',
          examPitfall: 'Teq 不是两初温的平均值，要按 c₁m₁T₁+c₂m₂T₂ 除以总热容计算。',
          canvasTargetHint: '左图水平虚线 T平衡 与两条曲线趋近的交点'
        }
      ],
      derivationChain: [
        {
          id: 'heat-step-1',
          title: '写热平衡方程 Q吸=Q放',
          latex: `${symTex('Q', 'energy', 'Q')}_{\\text{吸}} = ${symTex('c', 'neutral', 'c_2')}${symTex('m', 'neutral', 'm_2')}\\left(${symTex('Teq', 'energy', 'T_{\\text{平衡}}')} - ${symTex('T2', 'kinematics', 'T_2')}\\right) = ${symTex('c', 'neutral', 'c_1')}${symTex('m1', 'neutral', 'm_1')}\\left(${symTex('T1', 'kinematics', 'T_1')} - ${symTex('Teq', 'energy', 'T_{\\text{平衡}}')}\\right) = ${symTex('Q', 'energy', 'Q')}_{\\text{放}}`,
          condition: '绝热容器、不计热损失、两者不发生物态变化',
          cueWords: ['混合', '热平衡', '不计热损失'],
          explanation: '高温物体放出的热量全部被低温物体吸收，直到两者温度相同，列等式 Q放=Q吸。'
        },
        {
          id: 'heat-step-2',
          parentId: 'heat-step-1',
          title: '解出热平衡温度',
          latex: `${symTex('Teq', 'energy', 'T_{\\text{平衡}}')} = \\frac{${symTex('c', 'neutral', 'c_1')}${symTex('m1', 'neutral', 'm_1')}${symTex('T1', 'kinematics', 'T_1')} + ${symTex('c', 'neutral', 'c_2')}${symTex('m2', 'neutral', 'm_2')}${symTex('T2', 'kinematics', 'T_2')}}{${symTex('c', 'neutral', 'c_1')}${symTex('m1', 'neutral', 'm_1')} + ${symTex('c', 'neutral', 'c_2')}${symTex('m2', 'neutral', 'm_2')}}`,
          condition: '无热损失、无物态变化；c₁/c₂ 可由 cRatio 得到',
          cueWords: ['求末温', '共同温度', '热平衡温度'],
          explanation: '把 Q放=Q吸 展开为 c₁m₁(T₁−Teq)=c₂m₂(Teq−T₂)，移项合并即得加权平均形式。'
        },
        {
          id: 'heat-step-3',
          parentId: 'heat-step-1',
          title: '用 Q=cmΔT 求热量或比热容',
          latex: `${symTex('Q', 'energy', 'Q')} = ${symTex('c', 'neutral', 'c')}${symTex('m', 'neutral', 'm')}${symTex('dT', 'kinematics', '\\Delta T')},\\qquad ${symTex('c', 'neutral', 'c')} = \\frac{${symTex('Q', 'energy', 'Q')}}{${symTex('m', 'neutral', 'm')}${symTex('dT', 'kinematics', '\\Delta T')}}`,
          condition: '物质不发生物态变化；ΔT 取温度变化量（高温−低温）',
          cueWords: ['比热容', '吸收热量', '温度升高'],
          explanation: '比热容由 Q/(mΔT) 计算，物质确定后 c 不随质量或温度变化；注意 ΔT 是温差而不是末温。'
        },
        {
          id: 'heat-step-4',
          parentId: 'heat-step-3',
          title: '热机效率与能量损失',
          latex: `${symTex('eta', 'energy', '\\eta')} = \\frac{W_{\\text{有}}}{${symTex('Q', 'energy', 'Q')}_{\\text{放}}}\\times 100\\%,\\qquad W_{\\text{有}} = ${symTex('eta', 'energy', '\\eta')}${symTex('Q', 'energy', 'Q')}_{\\text{放}}`,
          condition: '热机工作循环；Q放为燃料完全燃烧放出的热量，W有为有用机械功',
          cueWords: ['热机效率', '有用功', '废气损失'],
          explanation: ' η 等于有用机械能占燃料放热的百分比；损失部分包括废气带走的内能、机器散热与摩擦，任何热机 η 都小于 100%。'
        }
      ],
      causalRules: [
        {
          paramKey: 'm1',
          effects: { m1: 'up', Teq: 'up', Q: 'up', eta: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '热源质量 m₁ 增大：热源热容 c₁m₁ 增大，平衡温度向 T₁ 靠近（T₁>T₂ 时 Teq 升高），交换的热量 Q 增大；热机效率公式不受混合质量影响。'
              : '热源质量 m₁ 减小：热源热容减小，平衡温度更接近冷源初温（T₁>T₂ 时 Teq 降低），交换热量 Q 减小。'
        },
        {
          paramKey: 'T1',
          effects: { T1: 'up', Teq: 'up', Q: 'up', eta: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? '热源初温 T₁ 升高：温差增大，热平衡温度 Teq 升高，吸放热量 Q 增大；热机高低温热源温差增大，理论效率上限提高。'
              : '热源初温 T₁ 降低：温差减小，Teq 降低、Q 减小，热机效率上限下降。'
        },
        {
          paramKey: 'm2',
          effects: { m2: 'up', Teq: 'down', Q: 'up', eta: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '冷源质量 m₂ 增大：冷源热容 c₂m₂ 增大，平衡温度向冷源初温靠近（T₁>T₂ 时 Teq 降低），交换热量 Q 增大。'
              : '冷源质量 m₂ 减小：冷源热容减小，平衡温度向热源初温靠近，交换热量 Q 减小。'
        },
        {
          paramKey: 'T2',
          effects: { T2: 'up', Teq: 'up', Q: 'down', eta: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? '冷源初温 T₂ 升高：温差减小，Teq 升高、交换热量 Q 减小；热机低温热源温度升高，理论效率上限降低。'
              : '冷源初温 T₂ 降低：温差增大，Teq 降低、Q 增大，热机理论效率上限提高。'
        },
        {
          paramKey: 'cRatio',
          effects: { cRatio: 'up', Teq: 'up', Q: 'up', eta: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '比热容比 c₁/c₂ 增大（热源比热容相对变大）：热源热容增大，平衡温度向热源初温靠近（T₁>T₂ 时 Teq 升高），交换热量 Q 增大。'
              : '比热容比 c₁/c₂ 减小：热源热容减小，平衡温度向冷源初温靠近，交换热量 Q 减小。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '认对象、定吸放、列 Q吸=Q放',
        detail: '先判断哪个物体吸热、哪个放热（高温放热、低温吸热）；不计热损失时 Q吸=Q放，即 c₂m₂(Teq−T₂)=c₁m₁(T₁−Teq)。有热损失时 Q放=Q吸+Q损。'
      },
      {
        step: '02',
        title: '活用 Q=cmΔT 求比热容或热量',
        detail: 'Q=cmΔT 中 ΔT 是温度变化量（高温减低温），单位质量用 kg；比热容是物质特性，可由图像斜率或实验数据求，不随质量与温度改变。'
      },
      {
        step: '03',
        title: '热机效率抓「有用功 ÷ 燃料放热」',
        detail: 'η=W有用/Q放×100%，先找有用机械功与燃料完全燃烧放出的热量；损失来自废气内能、散热与摩擦，n 永远小于 100%，提高效率靠减少损失与增大温差。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-heat-1',
        symbolKey: 'Teq',
        title: '把热平衡温度当作两初温平均值',
        detail: '热平衡温度应按 c₁m₁T₁+c₂m₂T₂ 除以 c₁m₁+c₂m₂ 加权计算；只有两物体比热容与质量都相同时才等于算术平均。'
      },
      {
        id: 'pf-heat-2',
        symbolKey: 'dT',
        title: 'ΔT 与末温混淆、单位不统一',
        detail: 'ΔT 是温度变化量，吸热时 ΔT=末温−初温、放热时 ΔT=初温−末温；质量 g 要换算成 kg，热量单位 J 与 kJ 要统一。'
      },
      {
        id: 'pf-heat-3',
        symbolKey: 'eta',
        title: '认为热机效率可以等于或超过 100%',
        detail: '能量守恒与热力学第二定律决定了热机效率必小于 100%；损失的热量并没有消失，而是排入废气、冷却系统或摩擦耗散。'
      },
      {
        id: 'pf-heat-4',
        symbolKey: 'c',
        title: '把比热容当成热量或认为它会随质量改变',
        detail: '比热容是物质本身的性质，水 c≈4.2×10³ J/(kg·°C) 比沙石大，所以沿海昼夜温差小、水适合做冷却剂与暖气介质；Q=cmΔT 中 c 不变。'
      }
    ],
    variants: [
      {
        id: 'var-heat-mix',
        title: '变式 1：冷热水混合求末温与热量',
        sourceTag: '中考热平衡基础高频',
        prompt:
          '把 0.5 kg、80°C 的热水与 1 kg、20°C 的冷水混合，水的比热容相同，不计热损失。求混合后的热平衡温度与热水放出的热量[c水=4.2×10³ J/(kg·°C)]。',
        options: [
          'T平衡=40°C，热水放出热量 8.4×10⁴ J',
          'T平衡=50°C，热水放出热量 1.26×10⁵ J',
          'T平衡=40°C，热水放出热量 1.68×10⁵ J',
          'T平衡=60°C，热水放出热量 8.4×10⁴ J'
        ],
        correctIndex: 0,
        solution:
          '由 c·0.5·(80−T)=c·1·(T−20) 得 40−0.5T=T−20，解得 T=40°C；Q放=c水m₁ΔT=4.2×10³×0.5×(80−40)=8.4×10⁴ J。',
        canvasPreset: { m1: 0.5, T1: 80, m2: 1, T2: 20, cRatio: 1 },
        presetLabel: 'm₁=0.5 kg, T₁=80°C, m₂=1 kg, T₂=20°C, c₁/c₂=1'
      },
      {
        id: 'var-heat-engine',
        title: '变式 2：热机效率与能量损失',
        sourceTag: '中考热机效率计算',
        prompt:
          '某汽油机在一次工作循环中燃料完全燃烧放出热量 Q放=1.0×10⁶ J，输出的有用机械能 W有=3.0×10⁵ J。该热机的效率及损失能量分别是多少？',
        options: [
          'η=30%，损失能量 7.0×10⁵ J',
          'η=70%，损失能量 3.0×10⁵ J',
          'η=33.3%，损失能量 6.7×10⁵ J',
          'η=3%，损失能量 9.7×10⁵ J'
        ],
        correctIndex: 0,
        solution:
          'η=W有/Q放×100%=3.0×10⁵/1.0×10⁶×100%=30%；由能量守恒，损失能量 Q损=Q放−W有=7.0×10⁵ J，主要随废气排出和散热、摩擦损失。',
        canvasPreset: { m1: 0.5, T1: 150, m2: 1, T2: 25, cRatio: 1.5 },
        presetLabel: 'm₁=0.5 kg, T₁=150°C, m₂=1 kg, T₂=25°C, c₁/c₂=1.5'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '九年级全一册 第十三章 内能（比热容）、第十四章 内能的利用（热机效率）',
        requirement: 'core',
        note: '人教版九上第十三章讲比热容与热量计算，第十四章讲热机与热机效率，混水热平衡与效率计算为中考重点。'
      },
      'junior-hk': {
        included: true,
        book: '九年级全一册 第12章 内能与热机（比热容、热机效率）',
        requirement: 'core',
        note: '沪科版九全第12章把内能、比热容、热机与效率放在一章，重视实验探究与能量流向。'
      },
      'junior-sk': {
        included: true,
        book: '九年级上册 第12章 机械能和内能（比热容、热值、热机效率）',
        requirement: 'core',
        note: '苏科版九上第12章安排比热容实验、热值计算与热机效率，热量与效率综合题较多。'
      },
      'junior-bnu': {
        included: true,
        book: '九年级全一册 第十章 机械能、内能及其转化（比热容、热机）',
        requirement: 'core',
        note: '北师大版九全第十章把内能与热机合并，比热容与热机效率为重点。'
      },
      'junior-jk': {
        included: true,
        book: '九年级上册 第1章 分子动理论与内能、第2章 改变世界的热机',
        requirement: 'core',
        note: '教科版九上第1章讲比热容与内能，第2章讲热机与效率，跨章综合常见。'
      },
      'junior-hy': {
        included: true,
        book: '九年级上册 第12章 内能与热机（比热容、热机效率）',
        requirement: 'core',
        note: '沪粤版九上第12章讲内能、比热容、热值与热机效率，能量转化与守恒贯穿全章。'
      }
    },
    defaultBookSummary: '初中人教版九年级全一册第十三、十四章；其余五套均在九年级内能与热机章，比热容与热机效率均为核心'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 10：通电螺线管与安培定则
 * Canvas 参数：I / N / core
 * onHoverSymbol：I / N / B
 * ------------------------------------------------------------------ */

const SOLENOID_ATOM: KnowledgeAtom = {
  id: 'electromagnet-solenoid',
  code: 'LAG-JR-10',
  title: '通电螺线管与安培定则',
  enTitle: 'Current-Carrying Solenoid & Ampère’s Right-Hand Rule',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1820,
  yearLabel: '1820',
  figureIds: ['faraday', 'maxwell', 'euler'],
  labId: 'electromagnet-solenoid',
  labKind: '2d',
  params: [
    {
      key: 'I',
      label: '电流 I',
      symbolKey: 'I',
      role: 'kinematics',
      min: 0.2,
      max: 5,
      step: 0.1,
      defaultValue: 1.5,
      unit: 'A',
      digits: 1
    },
    {
      key: 'N',
      label: '线圈匝数 N',
      symbolKey: 'N',
      role: 'neutral',
      min: 5,
      max: 40,
      step: 1,
      defaultValue: 12,
      unit: '匝',
      digits: 0
    },
    {
      key: 'core',
      label: '铁芯 core（0 空心 / 1 铁芯）',
      symbolKey: 'core',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 1,
      unit: '0空心/1铁芯',
      digits: 0
    }
  ],
  prerequisites: ['magnetic-field', 'current-magnetic-effect'],
  leadsTo: ['em-induction', 'transformer-ac'],
  planetA: {
    l0WonderCaption:
      '把导线绕成线圈通上电流，旁边的小磁针会突然偏转；再往线圈里塞一根铁芯，吸起回形针的力气一下子大了好多倍——看不见的电流，竟能在周围造出一块有 N/S 极的磁铁。',
    l0PlayPrompt: '拖一拖电流 I 和匝数 N，切换空心/铁芯，看绕线电流方向、N/S 极、磁感线与小磁针偏转怎样变化。',
    l1StoryTitle: '奥斯特的意外发现与安培定则',
    l1Narrative:
      '1820 年丹麦物理学家奥斯特在课堂演示电流时，发现通电导线下方的小磁针发生偏转，首次揭示电与磁的联系。同年法国物理学家安培深入研究电流间的相互作用与螺线管磁场，总结出用右手判断磁极的安培定则：右手握住螺线管，四指指向电流方向，大拇指所指的一端就是 N 极。法拉第随后发现电磁感应，麦克斯韦用方程组把电与磁统一为电磁场。今天电动机、电磁铁起重机、扬声器、电磁继电器与磁悬浮列车都依赖通电螺线管的磁场。',
    l2University:
      '毕奥—萨伐尔定律给出电流元在空间产生的磁场 dB = μ0 I dl×r̂/(4πr²)，对密绕长直螺线管积分可得内部近似匀强磁场 B = μ0 n I（n=N/L 为单位长度匝数），方向沿轴线由安培定则（右手螺旋定则）确定：右手四指沿电流环绕方向，拇指指向内部 B 方向即 N 极。外部磁场近似与条形磁铁相同，磁感线从 N 极出发经外部空间回到 S 极，内部由 S 极指向 N 极形成闭合曲线。插入铁芯后，铁磁材料在高磁场下磁化，磁畴沿外场排列产生很强的附加磁化强度 M，相对磁导率 μr 可达数百至上千，使总磁感应强度 B = μ0 μr n I 显著增强；但铁芯存在磁饱和，电流过大时增强效果会减弱。小磁针在磁场中静止时 N 极沿该点磁感线切线方向，可用于探测磁场方向。',
    l2Equations: [
      {
        label: '安培定则',
        latex: '\\text{右手四指沿电流方向，拇指指向螺线管内部磁场方向（N 极）}',
        note: '用于由绕线电流方向判断 N/S 极，或由磁极反推电流方向。'
      },
      {
        label: '长直螺线管内部磁场',
        latex: 'B=\\mu_0 n I=\\mu_0\\frac{N}{L}I',
        note: 'n=N/L 为单位长度匝数；内部近似匀强，方向沿轴线。'
      },
      {
        label: '带铁芯的电磁铁',
        latex: 'B=\\mu_0\\mu_r\\frac{N}{L}I,\\qquad \\mu_r\\gg 1',
        note: '铁芯被磁化使磁场显著增强；铁芯磁导率随温度、磁场强度变化，存在磁饱和。'
      },
      {
        label: '磁感线性质',
        latex: '\\oint \\mathbf{B}\\cdot d\\mathbf{l}=\\mu_0 I_{\\text{内}},\\qquad \\nabla\\cdot\\mathbf{B}=0',
        note: '磁感线闭合无起点终点；外部 N→S，内部 S→N。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-sol-faraday',
        title: '奥斯特、安培与电磁学诞生',
        body: '1820 年奥斯特发现电流磁效应，安培随即用实验总结右手定则，并研究螺线管的等效磁极，开启电磁学定量研究。',
        figureId: 'faraday'
      },
      {
        id: 'sn-sol-maxwell',
        title: '麦克斯韦方程组与场的统一',
        body: '麦克斯韦把电流、电场与磁场统一为方程组，揭示磁场由电流与变化电场共同产生，预言电磁波。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-sol-euler',
        title: '数学方法描述场与线圈',
        body: '欧拉在数学分析与变分法上的工作为后来场论与电磁势的数学表达提供了工具。',
        figureId: 'euler'
      }
    ],
    limitingCase: {
      title: 'I→0 或 N→0 极限：磁场消失，磁性仅由剩磁决定',
      parameterLabel: '电流 I→0 或匝数 N→0',
      fromEquation: 'B=\\mu_0\\mu_r\\frac{N}{L}I',
      toEquation: 'I\\to 0\\ \\text{或}\\ N\\to 0\\ \\Rightarrow\\ B\\to 0',
      explanation:
        '螺线管的磁性来源于电流产生的磁场，电流为零或匝数为零时磁场趋于零，小磁针恢复地磁场指向；铁芯若存在剩磁仍可能保留弱磁性，这正说明铁芯本身不是磁源，而是被电流磁化。'
    },
    l3Frontier:
      '螺线管与电磁铁是电磁铁、电磁阀、磁共振成像（MRI）主磁体与粒子加速器磁体的基础。2024—2026 年高温超导带材绕制的高场螺线管在强磁场条件下实现数十特斯拉稳态磁场，用于核聚变托卡马克与新材料表征；无铁芯空心线圈结合高临界温度超导与快速脉冲电源，可产生毫秒级超高磁场；微型电磁线圈与软磁薄膜集成于手机无线充电、微流控电磁阀与植入式医疗器件中，材料磁导率与饱和磁化强度仍是提升能量密度的关键。',
    l3References: [
      {
        citation: 'Hans Christian Ørsted, Experimenta circa effectum conflictus electrici in acum magneticam',
        year: '1820',
        insight: '发现通电导线对磁针的作用，首次证明电流能够产生磁场。'
      },
      {
        citation: 'André-Marie Ampère, Mémoire sur l’action mutuelle de deux courants électriques',
        year: '1820',
        insight: '研究电流间相互作用并提出右手螺旋定则，建立电流与磁场的定量关系。'
      },
      {
        citation: 'James Clerk Maxwell, A Treatise on Electricity and Magnetism',
        year: '1873',
        insight: '以方程组统一电与磁，阐明磁场与电流、变化电场的联系。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '九年级全一册 · 电与磁（电生磁、电磁铁）',
    modelTypeTag: '中考高频模型 · 通电螺线管',
    plainSummary:
      '通电螺线管外部磁场像条形磁铁：磁感线从 N 极出发回到 S 极，内部由 S 极指向 N 极；用安培定则判断磁极——右手握螺线管，四指沿电流方向，拇指指向 N 极。电流越大、匝数越多、插入铁芯，磁性越强；小磁针静止时 N 极指向该点磁场方向。',
    livingFormula: {
      id: 'lf-electromagnet-solenoid',
      name: '通电螺线管安培定则活公式',
      primaryLatex: solenoidPrimaryLatex,
      conditionBadge: '通电螺线管 · 安培定则 · 铁芯增强磁性',
      symbols: [
        {
          key: 'I',
          latex: 'I',
          name: '电流',
          unit: 'A',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '通过螺线管的电流，取正值；方向由电源正负极与绕线决定，画布正面电流向上时左端为 N 极',
          examPitfall: '电流方向要看清楚是正面还是背面；安培定则中四指必须沿螺线管线圈的电流环绕方向，不能只看一根引线。',
          canvasTargetHint: '绕线正面电流箭头、引线与 I 读数'
        },
        {
          key: 'N',
          latex: 'N',
          name: '线圈匝数',
          unit: '匝',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '螺线管绕线匝数，取正整数；匝数越多磁性越强',
          examPitfall: '匝数是绕线圈数，不是导线长度；增强磁性可增大电流、增加匝数或插入铁芯。',
          canvasTargetHint: '绕线密度、N=…匝读数与 N/S 极'
        },
        {
          key: 'B',
          latex: 'B',
          name: '磁感应强度',
          unit: 'T',
          vectorType: 'vector',
          role: 'field',
          signConvention: '方向沿磁感线切线；螺线管内部由 S 极指向 N 极，外部从 N 极回到 S 极',
          examPitfall: '磁感线是闭合曲线，外部 N→S、内部 S→N；小磁针 N 极指向磁场方向而不是受力方向反了。',
          canvasTargetHint: '外部磁感线、内部虚线磁场箭头与 B 读数'
        },
        {
          key: 'core',
          latex: '\\mathrm{core}',
          name: '铁芯模式',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=空心线圈；1=插入铁芯（被磁化显著增强磁场）',
          examPitfall: '铁芯是磁性材料，被电流磁场磁化后增强磁性；铁芯本身不产生磁性，断电后可能保留弱剩磁。',
          canvasTargetHint: '螺线管中央铁芯/空心骨架与状态读数'
        }
      ],
      derivationChain: [
        {
          id: 'sol-step-1',
          title: '用安培定则由电流定磁极',
          latex: `\\text{右手四指沿 ${symTex('I', 'kinematics', 'I')} 环绕方向}\\ \\Rightarrow\\ \\text{拇指指向 ${symTex('B', 'field', 'B')} 内部方向（N 极）}`,
          condition: '通电螺线管；先认清绕线方向与电流环绕方向（正面/背面）',
          cueWords: ['判断 N 极', '安培定则', '磁极方向'],
          explanation: '右手握住螺线管，四指顺着电流在正面和背面的环绕方向，大拇指所指一端即 N 极；外部磁感线从 N 极出发回到 S 极。'
        },
        {
          id: 'sol-step-2',
          title: '分析电流与匝数对磁性的影响',
          latex: `${symTex('B', 'field', 'B')} \\propto ${symTex('N', 'neutral', 'N')}\\,${symTex('I', 'kinematics', 'I')}`,
          condition: '同一螺线管、铁芯条件相同；电流与匝数增大都能增强磁性',
          cueWords: ['增大磁性', '电流增大', '匝数增多'],
          explanation: '匝数越多、电流越大，单位长度安匝数越大，内部磁感应强度越强；可以通过滑动变阻器改变电流。'
        },
        {
          id: 'sol-step-3',
          title: '铁芯对螺线管磁性的增强',
          latex: `${symTex('core', 'neutral', '\\mathrm{core}')}=1:\\ ${symTex('B', 'field', 'B')} = \\mu_r ${symTex('B', 'field', 'B')}_{\\text{空心}}\\quad(\\mu_r \\gg 1)`,
          condition: '插入铁磁性材料（铁芯）；铁芯被磁化后产生同向附加磁场',
          cueWords: ['铁芯', '电磁铁', '磁性增强'],
          explanation: '铁芯在电流磁场中被磁化，磁畴有序排列产生很强的附加磁场，使螺线管磁性显著增强，这是电磁铁比空心线圈磁性强的原因。'
        },
        {
          id: 'sol-step-4',
          title: '磁感线与小磁针指向',
          latex: `\\text{外部：N}\\to\\text{S}；\\quad \\text{内部：S}\\to\\text{N}；\\quad \\text{小磁针 N 极}\\parallel ${symTex('B', 'field', 'B')}`,
          condition: '磁感线闭合；小磁针在磁场中静止时 N 极沿该点磁感线切线方向',
          cueWords: ['小磁针偏转', '磁感线方向', 'N 极指向'],
          explanation: '磁体外部磁感线从 N 极出发绕回 S 极，内部从 S 极指向 N 极；小磁针 N 极（红色）指向该点磁场方向，用于判断磁场方向。'
        }
      ],
      causalRules: [
        {
          paramKey: 'I',
          effects: { I: 'up', B: 'up', N: 'invariant', core: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '电流 I 增大：螺线管内部磁感应强度 B 增大，磁性增强，小磁针偏转更明显；电流反向后磁极对调。'
              : '电流 I 减小：B 减小、磁性减弱；I→0 时磁场消失，小磁针恢复地磁场指向。'
        },
        {
          paramKey: 'N',
          effects: { N: 'up', B: 'up', I: 'invariant', core: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '匝数 N 增多：单位长度匝数增加，B 增大、磁性增强；但匝数增多也增大线圈电阻，实际电路中需综合考虑。'
              : '匝数 N 减少：B 减小、磁性减弱，吸起大头针数量减少。'
        },
        {
          paramKey: 'core',
          effects: { core: 'up', B: 'up', I: 'invariant', N: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'core 0→1：插入铁芯后被电流磁化，附加磁场与线圈磁场同向叠加，B 显著增强（可增强数倍）。'
              : 'core 1→0：抽出铁芯后只剩空心线圈磁场，B 明显减弱，但磁极方向仍由电流方向按安培定则决定。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '看清绕线，用安培定则判磁极',
        detail: '先看清螺线管正面电流方向：右手握住螺线管，四指顺电流环绕方向，大拇指所指一端就是 N 极；也可由已知 N 极反推电流方向与电源正负极。'
      },
      {
        step: '02',
        title: '按 B∝N·I 分析增强磁性的方法',
        detail: '增大电流 I、增加匝数 N、插入铁芯都能增强磁性；铁芯被磁化后磁极方向与线圈磁场方向一致，能显著提高磁感应强度。'
      },
      {
        step: '03',
        title: '画磁感线并判断小磁针指向',
        detail: '螺线管外部磁感线从 N 极出发回到 S 极，内部由 S 极指向 N 极且闭合；小磁针静止时 N 极沿该点磁感线切线方向，据此判断小磁针旋转与最终指向。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-sol-1',
        symbolKey: 'I',
        title: '安培定则中四指方向取错',
        detail: '四指要沿线圈电流的环绕方向（正面与背面电流方向相反），不能只看看得见的正面导线；电流方向反了磁极也反向。'
      },
      {
        id: 'pf-sol-2',
        symbolKey: 'B',
        title: '把外部和内部磁感线方向记反',
        detail: '磁体外部磁感线从 N 极回到 S 极，内部从 S 极指向 N 极；磁感线是闭合曲线，任意一点都不中断。'
      },
      {
        id: 'pf-sol-3',
        symbolKey: 'N',
        title: '认为匝数越多磁性一定越强或铁芯本身有磁性',
        detail: '匝数增多、电流增大会增强磁性，但实际线圈电阻增大可能使电流减小；铁芯本身不显磁性，是被电流磁场磁化后增强磁场。'
      },
      {
        id: 'pf-sol-4',
        symbolKey: 'core',
        title: '小磁针 N 极指向判断错误',
        detail: '小磁针静止时 N 极指向该点磁场方向；在螺线管外部靠近 N 极处磁场方向向外、靠近 S 极处磁场方向向内，条形磁铁模型可类比判断。'
      }
    ],
    variants: [
      {
        id: 'var-sol-core',
        title: '变式 1：铁芯对电磁铁磁性的影响',
        sourceTag: '中考电磁铁基础高频',
        prompt:
          '两个相同规格的螺线管，匝数均为 20 匝，通入相同电流 2 A，一个插入铁芯，一个保持空心。关于两者磁性与磁极，下列说法正确的是（  ）',
        options: [
          '插入铁芯的螺线管磁性强得多；两者 N/S 极由电流方向按安培定则决定，与铁芯无关',
          '插入铁芯的螺线管磁性强得多，同时 N/S 极会被铁芯反过来改变',
          '两者磁性完全相同，因为电流与匝数相同',
          '空心螺线管磁性更强，因为没有铁芯阻碍'
        ],
        correctIndex: 0,
        solution:
          '电流与匝数相同时，铁芯被磁化产生同向附加磁场，使磁性显著增强；磁极方向始终由电流方向根据安培定则决定，铁芯不会把磁极翻转。',
        canvasPreset: { I: 2, N: 20, core: 1 },
        presetLabel: 'I=2 A, N=20 匝, core=1（铁芯）'
      },
      {
        id: 'var-sol-rule',
        title: '变式 2：安培定则判断磁极与小磁针',
        sourceTag: '中考作图与判断高频',
        prompt:
          '通电螺线管正面（靠近观察者一侧）电流方向向上，则螺线管左端磁极与右端外侧小磁针 N 极指向分别是（  ）',
        options: [
          '左端为 N 极、右端为 S 极；右端外侧小磁针 N 极指向螺线管（向左）',
          '左端为 S 极、右端为 N 极；右端外侧小磁针 N 极指向螺线管（向左）',
          '左端为 N 极、右端为 S 极；右端外侧小磁针 N 极指向远离螺线管（向右）',
          '左端为 S 极、右端为 N 极；右端外侧小磁针 N 极指向远离螺线管（向右）'
        ],
        correctIndex: 0,
        solution:
          '右手握螺线管，四指沿正面电流向上环绕，大拇指指向左端，故左端为 N 极、右端为 S 极；螺线管外部磁场由 N 极经外部回到 S 极，右端外侧磁感线指向螺线管（向左），小磁针 N 极沿磁场方向指向左。',
        canvasPreset: { I: 1.5, N: 12, core: 1 },
        presetLabel: 'I=1.5 A, N=12 匝, core=1（铁芯）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '九年级全一册 第二十章 电与磁 第2节 电生磁',
        requirement: 'core',
        note: '人教版九全第二十章讲电生磁、电磁铁与电磁继电器，安培定则作图与电磁铁磁性强弱探究为必考重点。'
      },
      'junior-hk': {
        included: true,
        book: '九年级全一册 第17章 电与磁（电生磁、电磁铁）',
        requirement: 'core',
        note: '沪科版九全第17章安排电流的磁场与电磁铁，安培定则与磁感线作图是高频考点。'
      },
      'junior-sk': {
        included: true,
        book: '九年级下册 第16章 电磁转换（电流的磁场）',
        requirement: 'core',
        note: '苏科版九下第16章讲电流磁场、电磁铁与电磁继电器，探究电磁铁磁性强弱为必做实验。'
      },
      'junior-bnu': {
        included: true,
        book: '九年级全一册 第十四章 磁现象（电流的磁场）',
        requirement: 'core',
        note: '北师大版九全第十四章讲磁现象与电流的磁场，安培定则与小磁针指向判断为重点。'
      },
      'junior-jk': {
        included: true,
        book: '九年级上册 第7章 磁与电（电流的磁场）',
        requirement: 'core',
        note: '教科版九上第7章把磁现象、电流磁场与电磁铁整合，重视实验探究与作图。'
      },
      'junior-hy': {
        included: true,
        book: '九年级下册 第16章 电磁铁与自动控制（电流的磁场）',
        requirement: 'core',
        note: '沪粤版九下第16章讲电流的磁场与电磁铁，安培定则与电磁继电器应用为高频题。'
      }
    },
    defaultBookSummary: '初中人教版九年级全一册第二十章第2节电生磁；其余五套均在九年级电与磁章，安培定则与电磁铁磁性均为核心'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 11：家庭电路与测电笔故障判断
 * Canvas 参数：loadCount / fault
 * onHoverSymbol：U / I / P
 * ------------------------------------------------------------------ */

const HOME_CIRCUIT_ATOM: KnowledgeAtom = {
  id: 'home-circuit-safety',
  code: 'LAG-JR-11',
  title: '家庭电路与测电笔故障判断',
  enTitle: 'Household Circuit & Test Pen Fault Diagnosis',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1882,
  yearLabel: '1882',
  figureIds: ['faraday', 'maxwell', 'einstein'],
  labId: 'home-circuit-safety',
  labKind: '2d',
  params: [
    {
      key: 'loadCount',
      label: '并联灯数 loadCount',
      symbolKey: 'loadCount',
      role: 'neutral',
      min: 1,
      max: 6,
      step: 1,
      defaultValue: 2,
      unit: '盏',
      digits: 0
    },
    {
      key: 'fault',
      label: '故障 fault（0 正常 / 1 零线断 / 2 短路）',
      symbolKey: 'fault',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 0,
      unit: '0正常/1零线断/2短路',
      digits: 0
    }
  ],
  prerequisites: ['ohms-law', 'series-parallel-circuit', 'electric-power'],
  leadsTo: ['joule-law', 'electromagnet-solenoid'],
  planetA: {
    l0WonderCaption:
      '按下墙上的开关灯就亮，可如果灯泡不亮，用电笔碰一下火线氖管发光、碰零线也发光——同样是「没电」，不同位置的故障会让电笔说出完全不同的答案。',
    l0PlayPrompt: '拖一拖并联灯数与故障模式（正常 / 零线断路 / 短路），看三根线、开关、灯泡与测电笔氖管怎样变化。',
    l1StoryTitle: '从爱迪生电网到家用漏电保护',
    l1Narrative:
      '1882 年爱迪生在纽约建成珍珠街直流发电站，人类第一次拥有城市规模的电力照明系统。随着交流电与变压器普及，家庭电路形成火线、零线、地线三线入户的规范：开关必须接在火线上，灯的金属外壳与三孔插座接地，空气开关和漏电保护器在过流或漏电时切断电路。中国从 20 世纪末起，家庭电路引入空气开关、漏电保护与等电位接地，触电事故显著减少。理解火线、零线、地线与测电笔发光规律，是安全用电和中考电路故障判断的基础。',
    l2University:
      '家庭电路采用 220 V 交流电，各用电器并联在火线与零线之间，因此各支路电压相等为 220 V，总电流 I = P总/U 随同时工作的用电器增加而增大。火线（L）与大地间有约 220 V 电压，零线（N）在变压器中性点接地，正常时与大地等电位，地线（PE）用于设备外壳保护并连接保护接地。测电笔内部有高阻值电阻，笔尖接触火线时微弱电流经电阻、氖管、人体入地使氖管发光；接触正常零线时几乎无电压差，不发光。若零线在某处断路，断点下游的零线经用电器（如灯泡）与火线相连，电位接近火线，测电笔碰该零线也会发光，但灯因回路断开而不亮；若火线与零线直接相连发生短路，回路电阻极小，I=U/R短 极大，导线与设备剧烈发热，空气开关或保险丝应迅速切断电路。漏电保护器通过检测火线与零线电流差（通常 30 mA 动作）在漏电时跳闸，与过流保护配合构成现代配电安全体系。',
    l2Equations: [
      {
        label: '并联总功率与干路电流',
        latex: 'P_{\\text{总}}=nP_{\\text{灯}},\\qquad I=\\frac{P_{\\text{总}}}{U}',
        note: '家用电器并联，各支路电压均为 220 V；同时开启的电器越多总电流越大。'
      },
      {
        label: '测电笔判断',
        latex: '\\text{正常：火线亮、零线灭；零线断：火线与零线都亮}',
        note: '测电笔内部高阻值电阻限制电流，手指必须接触笔尾金属体。'
      },
      {
        label: '短路电流与焦耳热',
        latex: 'I_{\\text{短}}=\\frac{U}{R_{\\text{短}}}\\gg I_{\\text{正常}},\\qquad Q=I^2Rt',
        note: '短路电阻极小，电流极大，瞬间发热剧烈，需空气开关/保险丝保护。'
      },
      {
        label: '安全用电原则',
        latex: '\\text{开关接火线；三孔插座左零右火上接地；不接触低压带电体}',
        note: '开关接零线时断开后灯座仍与火线相连，存在触电风险。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-home-faraday',
        title: '从发电机到家庭用电',
        body: '法拉第电磁感应使大规模发电成为可能，交流电经变压器升压输送、降压入户，形成现代家庭电路的基础。',
        figureId: 'faraday'
      },
      {
        id: 'sn-home-maxwell',
        title: '交流电与电磁场',
        body: '麦克斯韦理论解释了电磁感应与交变电流，50 Hz 交流电的电压电流随时间周期性变化，但有效值 220 V 用于计算功率与热量。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-home-einstein',
        title: '光电效应与安全检测',
        body: '爱因斯坦用光量子解释光电效应，现代光电式漏电保护与智能电表借助光电隔离与传感器监测电流，提升家庭用电安全。',
        figureId: 'einstein'
      }
    ],
    limitingCase: {
      title: '短路极限 R短→0：电流趋于无限大，空开/保险丝必须瞬时切断',
      parameterLabel: '短路电阻 R短 → 0',
      fromEquation: 'I=\\frac{U}{R_{\\text{短}}},\\qquad Q=I^2Rt',
      toEquation: 'R_{\\text{短}}\\to 0\\ \\Rightarrow\\ I\\to\\infty,\\ Q\\ \\text{极大}',
      explanation:
        '理想导线电阻趋近于零时，短路电流理论上趋于无限大，实际受电源内阻与线路阻抗限制仍可达数百安培，远大于导线允许电流，会在极短时间内产生大量焦耳热甚至引发火灾；因此家庭电路必须装空气开关和保险丝，在过流时自动断开。'
    },
    l3Frontier:
      '现代家庭配电已从保险丝发展为空气开关、漏电保护器（RCD）与智能断路器协同：RCD 通过零序电流互感器检测火线与零线电流差，30 mA、0.1 s 内动作；2024—2026 年智能配电箱集成电弧故障检测（AFCI）、电能计量与物联网通信，可识别电弧、过载与漏电并在手机端告警。新能源汽车充电桩采用接地检测与绝缘监测，防止直流漏电；建筑电气设计则用等电位联结与 TN-S 接地系统降低接触电压，配合新能源光伏与储能并网实现家庭微电网的能量管理。',
    l3References: [
      {
        citation: 'Michael Faraday, Experimental Researches in Electricity',
        year: '1831',
        insight: '发现电磁感应，为发电机与交流电输电奠定基础。'
      },
      {
        citation: 'Thomas Edison, Pearl Street Station',
        year: '1882',
        insight: '建成城市集中供电系统，推动电灯进入家庭与城市照明。'
      },
      {
        citation: 'IEC 60364 / GB 50054 低压配电设计规范',
        year: '1995—2011',
        insight: '确立接地保护、等电位联结与漏电保护器等低压配电安全标准。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '九年级全一册 · 生活用电（家庭电路与安全用电）',
    modelTypeTag: '中考高频模型 · 家庭电路故障',
    plainSummary:
      '家庭电路由火线、零线、地线三线入户，用电器并联在火线与零线间，电压 U=220 V；总功率 P=loadCount×P灯，干路电流 I=P/U。开关必须接在火线上；测电笔正常时测火线亮、测零线灭；零线断路时灯不亮但测火线与零线氖管都亮；短路时电流极大、灯灭、空气开关跳闸。',
    livingFormula: {
      id: 'lf-home-circuit-safety',
      name: '家庭电路与测电笔故障活公式',
      primaryLatex: homeCircuitPrimaryLatex,
      conditionBadge: '家庭电路 U=220 V · 用电器并联 · 开关接火线 · 测电笔氖管判断',
      symbols: [
        {
          key: 'U',
          latex: 'U',
          name: '家庭电路电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '火线与零线间电压有效值 U=220 V，我国家庭电路标准',
          examPitfall: 'U=220 V 是火零之间电压；正常零线与大地间电压接近 0，地线不带电。',
          canvasTargetHint: '顶部 U=220 V 读数与火零地三线'
        },
        {
          key: 'I',
          latex: 'I',
          name: '干路总电流',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '并联总电流 I=P总/U，取正值；零线断路时 I=0，短路时 I=U/R短 极大',
          examPitfall: '用电器并联，同时打开的越多总功率越大、干路电流越大；短路电流远大于正常工作电流。',
          canvasTargetHint: '顶部 I 读数、支路电流点与短路电流警示'
        },
        {
          key: 'P',
          latex: 'P',
          name: '总功率',
          unit: 'W',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'P=loadCount×P灯，取正值；正常时各灯功率之和',
          examPitfall: '并联电路总功率等于各用电器功率之和；P=UI 适用于总功率计算，短路时 P 极大。',
          canvasTargetHint: '顶部 P 读数与并联灯数量'
        },
        {
          key: 'loadCount',
          latex: '\\mathrm{loadCount}',
          name: '并联灯数',
          unit: '盏',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '接入电路的并联用电器（灯）数量，1~6 盏',
          examPitfall: '家用电器都是并联，增加一盏灯相当于增加一条并联支路，总电阻减小、总电流增大。',
          canvasTargetHint: '火线与零线之间的并联支路与灯数量'
        },
        {
          key: 'fault',
          latex: '\\mathrm{fault}',
          name: '故障模式',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=正常；1=零线断路；2=火零短路（画布离散切换）',
          examPitfall: '故障判断要结合灯泡亮灭与测电笔现象：零线断时火线零线都亮但灯不亮；短路时灯灭且电流极大。',
          canvasTargetHint: '顶部故障横幅、零线断口与短路点标记'
        }
      ],
      derivationChain: [
        {
          id: 'home-step-1',
          title: '按并联求总功率与干路电流',
          latex: `${symTex('P', 'energy', 'P')} = ${symTex('loadCount', 'neutral', '\\mathrm{loadCount}')}\\times P_{\\text{灯}},\\qquad ${symTex('I', 'field', 'I')} = \\frac{${symTex('P', 'energy', 'P')}}{${symTex('U', 'energy', 'U')}}`,
          condition: '用电器并联，各支路电压 U=220 V；灯按额定功率工作',
          cueWords: ['总功率', '干路电流', '同时工作'],
          explanation: '并联电路总功率等于各用电器功率之和，再由 P=UI 得干路电流 I=P/U；并联电器越多 I 越大。'
        },
        {
          id: 'home-step-2',
          title: '火线、零线、地线的作用与开关接法',
          latex: `\\text{火线 L→开关→灯→零线 N；\\quad 地线 PE 接外壳；\\quad 开关必须接火线}`,
          condition: '家庭电路安装规范；开关断开时应切断火线，灯座不带电',
          cueWords: ['开关接火线', '三孔插座', '左零右火上接地'],
          explanation: '开关接在火线上，断开后灯座与火线断开，更换灯泡更安全；若开关接零线，断开后灯座仍连火线会触电。'
        },
        {
          id: 'home-step-3',
          parentId: 'home-step-2',
          title: '测电笔判断正常与零线断路',
          latex: `${symTex('fault', 'neutral', '\\mathrm{fault}')}=1:\\ ${symTex('I', 'field', 'I')}=0,\\ ${symTex('P', 'energy', 'P')}=0,\\ \\text{灯灭，测火线与零线氖管都亮}`,
          condition: '火线正常、零线在进户处或干路断开；测电笔高阻值电阻限制电流',
          cueWords: ['零线断路', '氖管都亮', '灯不亮'],
          explanation: '零线断开后回路无电流灯不亮；断点下游零线经灯丝与火线相连，电位接近火线，所以测电笔碰零线氖管也发光。'
        },
        {
          id: 'home-step-4',
          parentId: 'home-step-2',
          title: '短路故障与过流保护',
          latex: `${symTex('fault', 'neutral', '\\mathrm{fault}')}=2:\\ ${symTex('I', 'field', 'I')} = \\frac{${symTex('U', 'energy', 'U')}}{R_{\\text{短}}}\\ \\text{极大},\\ Q = ${symTex('I', 'field', 'I')}^2Rt`,
          condition: '火线与零线不经过用电器直接相连；R短 很小',
          cueWords: ['短路', '空气开关跳闸', '保险丝熔断'],
          explanation: '短路电阻极小使电流极大，焦耳热 Q=I²Rt 剧增，空气开关或保险丝迅速切断电路防止烧毁导线和火灾。'
        }
      ],
      causalRules: [
        {
          paramKey: 'loadCount',
          effects: { loadCount: 'up', P: 'up', I: 'up', U: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '并联灯数增多：总功率 P=loadCount×P灯 增大，干路电流 I=P/U 增大；各灯两端电压仍为 220 V，亮度不变。'
              : '并联灯数减少：总功率与干路电流减小，各灯两端电压仍为 220 V。'
        },
        {
          paramKey: 'fault',
          effects: { fault: 'up', I: 'down', P: 'down', U: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'fault 0→1（零线断路）：I→0、P→0，灯灭但测火线和零线氖管都亮；1→2（短路）：I=U/R短 极大、P 极大，灯灭且空开跳闸。'
              : 'fault 2→1→0 恢复：短路解除后若零线仍断则灯灭氖管都亮；回到 0 时灯亮、测火线亮测零线灭，I=P/U。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先认三线，再算并联总功率与电流',
        detail: '火线 L、零线 N、地线 PE 三线入户；用电器并联在火线与零线间，电压均为 220 V。总功率 P=各灯功率之和，干路电流 I=P/U。'
      },
      {
        step: '02',
        title: '用测电笔与灯亮灭组合判故障',
        detail: '正常：灯亮，测火线亮、测零线灭；零线断路：灯不亮，测火线与测零线氖管都亮；火线断路：灯不亮，测火线与零线都灭；短路：灯灭、电流极大、空气开关跳闸。'
      },
      {
        step: '03',
        title: '检查开关与接地是否符合安全规范',
        detail: '开关必须接在火线与灯之间；三孔插座左零右火上接地，金属外壳接地；禁止用铜丝代替保险丝，发现有人触电应先切断电源或用绝缘物挑开电线。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-home-1',
        symbolKey: 'fault',
        title: '把零线断路与火线断路现象混淆',
        detail: '零线断路时灯不亮，但测火线与测零线氖管都亮（零线经灯丝连到火线）；火线断路时火线与零线都不亮。'
      },
      {
        id: 'pf-home-2',
        symbolKey: 'I',
        title: '认为并联灯越多总电流越小或亮度变暗',
        detail: '并联各支路电压都是 220 V，灯亮度不变；并联支路越多总电阻越小、干路电流越大，P=UI 越大。'
      },
      {
        id: 'pf-home-3',
        symbolKey: 'U',
        title: '测电笔使用与零线带电判断错误',
        detail: '测电笔手指要接触笔尾金属体，氖管发光说明笔尖与大地间有较高电压；正常零线与大地等电位不发光，不能把「零线」简单理解为绝对安全。'
      },
      {
        id: 'pf-home-4',
        symbolKey: 'P',
        title: '开关接零线、短路时用电器仍工作等误解',
        detail: '开关接零线时断开后灯座仍连火线，不安全；短路时电流几乎全部走短路点，用电器被短接而熄灭，空气开关应跳闸，不能用铜丝代替保险丝。'
      }
    ],
    variants: [
      {
        id: 'var-home-power',
        title: '变式 1：并联灯泡的总功率与干路电流',
        sourceTag: '中考家庭电路基础高频',
        prompt:
          '家庭电路中两盏标有「220 V 60 W」的灯并联工作，电源电压为 220 V。两灯都正常发光时，总功率与干路电流分别为（  ）',
        options: [
          'P=120 W，I≈0.55 A',
          'P=60 W，I≈0.27 A',
          'P=120 W，I≈1.83 A',
          'P=440 W，I=2 A'
        ],
        correctIndex: 0,
        solution:
          '并联总功率 P=2×60 W=120 W；各灯两端电压均为 220 V，干路电流 I=P/U=120/220≈0.55 A。',
        canvasPreset: { loadCount: 2, fault: 0 },
        presetLabel: 'loadCount=2 盏, fault=0（正常）'
      },
      {
        id: 'var-home-fault',
        title: '变式 2：测电笔判断零线断路',
        sourceTag: '中考家庭电路故障判断',
        prompt:
          '闭合开关后电灯不亮，用测电笔分别接触火线和零线，发现氖管都发光。若故障只发生在干路上，则故障可能是（  ）',
        options: [
          '零线断路：断点下游零线经灯丝与火线相连，灯不亮但测火线与零线氖管都亮',
          '火线断路：火线与零线都不带电，测电笔氖管都灭',
          '电灯短路：电流极大，灯不亮但零线氖管不发光',
          '电路正常：灯不亮是因为开关接在零线上'
        ],
        correctIndex: 0,
        solution:
          '测火线氖管发光说明火线正常；测零线也发光说明零线电位接近火线，是零线在进户处或干路断了，断点下游零线经完好灯泡与火线相连；回路未闭合所以灯不亮。',
        canvasPreset: { loadCount: 3, fault: 1 },
        presetLabel: 'loadCount=3 盏, fault=1（零线断路）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '九年级全一册 第十九章 生活用电（家庭电路、电流过大的原因、安全用电）',
        requirement: 'core',
        note: '人教版九全第十九章系统讲家庭电路组成、短路与过载、安全用电，测电笔故障判断为中考高频。'
      },
      'junior-hk': {
        included: true,
        book: '九年级全一册 第15章 生活用电与安全用电',
        requirement: 'core',
        note: '沪科版九全第15章以安全用电为主线，家庭电路连接、短路与测电笔使用是重点。'
      },
      'junior-sk': {
        included: true,
        book: '九年级下册 第15章 电功和电热（家庭电路与安全用电）',
        requirement: 'core',
        note: '苏科版九下第15章把家庭电路与安全用电接在电功电热之后，故障分析题较多。'
      },
      'junior-bnu': {
        included: true,
        book: '九年级全一册 第十三章 电功和电功率（家庭电路与安全用电）',
        requirement: 'core',
        note: '北师大版九全第十三章安排家庭电路与安全用电，注重开关接火线与三孔插座规范。'
      },
      'junior-jk': {
        included: true,
        book: '九年级下册 第9章 家庭用电',
        requirement: 'core',
        note: '教科版九下第9章专讲家庭用电，家庭电路故障与测电笔判断是核心考点。'
      },
      'junior-hy': {
        included: true,
        book: '九年级下册 第17章 家庭电路与安全用电',
        requirement: 'core',
        note: '沪粤版九下家庭电路与安全用电章，测电笔、空气开关与漏电保护应用为高频。'
      }
    },
    defaultBookSummary: '初中人教版九年级全一册第十九章生活用电；其余五套均在九年级家庭电路与安全用电章，三线识别与故障判断均为核心'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 12：晶体熔化与液体沸腾 T–t 曲线
 * Canvas 参数：power / pressure / substance
 * onHoverSymbol：T / t / Q / p
 * ------------------------------------------------------------------ */

const PHASE_CHANGE_ATOM: KnowledgeAtom = {
  id: 'phase-change-curve',
  code: 'LAG-JR-12',
  title: '晶体熔化与液体沸腾 T–t 曲线',
  enTitle: 'Crystal Melting & Boiling T–t Curves',
  era: 'scientific-rev',
  domain: 'thermo-stat',
  year: 1760,
  yearLabel: '18 世纪',
  figureIds: ['newton', 'carnot', 'boltzmann'],
  labId: 'phase-change-curve',
  labKind: '2d',
  params: [
    {
      key: 'power',
      label: '加热功率 P',
      symbolKey: 'power',
      role: 'energy',
      min: 300,
      max: 1000,
      step: 20,
      defaultValue: 500,
      unit: 'W',
      digits: 0
    },
    {
      key: 'pressure',
      label: '气压 p',
      symbolKey: 'p',
      role: 'force',
      min: 70,
      max: 130,
      step: 1,
      defaultValue: 101,
      unit: 'kPa',
      digits: 0
    },
    {
      key: 'substance',
      label: '物质 substance（0 冰 / 1 海波）',
      symbolKey: 'substance',
      role: 'neutral',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      unit: '0冰/1海波',
      digits: 0
    }
  ],
  prerequisites: ['temperature-heat', 'states-of-matter', 'phase-change'],
  leadsTo: ['heat-engine-capacity', 'liquid-pressure'],
  planetA: {
    l0WonderCaption:
      '冰块放进杯子慢慢加热，温度升到 0°C 后竟停住不动好一会儿，冰在融化温度却不上升；水烧开后继续加热，温度也停在沸点——这些「温度平台」藏着物态变化与吸热的秘密。',
    l0PlayPrompt: '拖一拖加热功率 P 与气压 p，切换冰/海波，看 T–t 曲线的升温段、熔化平台和沸腾平台怎样变化。',
    l1StoryTitle: '从温度计到潜热：物态变化的定量研究',
    l1Narrative:
      '17 世纪伽利略制造气体温度计，华伦海特与摄尔修斯先后建立温标，使温度测量定量化。18 世纪布莱克在研究冰融化与水的沸腾时发现：冰在 0°C 熔化、水在 100°C 沸腾的过程中吸收大量热量而温度不变，由此提出「潜热」概念，区分显热与相变潜热。后来克拉珀龙与克劳修斯建立克拉珀龙方程，描述沸点随压强变化；水的三相点与标准大气压下的沸点成为温标与气压测量的重要基准。今天气象预报中的相变潜热、冷冻干燥、蒸汽轮机与制冷循环，都离不开这些实验规律。',
    l2University:
      '晶体熔化与液体沸腾是典型的一级相变：升温阶段 Q=cmΔT 使分子平均动能增加、温度升高；在熔点或沸点处，吸收的热量用于破坏晶格或克服分子间作用力使分子势能增加，宏观表现为温度保持不变、固液共存或气液共存，Q=mL（L 为熔化热或汽化热）。晶体的熔点固定，非晶体没有明显熔点；水的熔化热约 334 kJ/kg、汽化热约 2260 kJ/kg，汽化热远大于熔化热，因此沸腾平台比熔化平台长得多。沸点随外界气压升高而升高，可用克拉珀龙—克劳修斯方程 dP/dT = L/(TΔV) 近似描述；高原气压低，水的沸点低于 100°C。沸腾需满足达到沸点且继续吸热两个条件，而蒸发可在任何温度下于液体表面发生。热力学上，相变过程中温度不变但熵增加，吸热使内能增加；晶体在熔化过程中固液共存，温度锁定在熔点直到全部熔化。',
    l2Equations: [
      {
        label: '加热热量与升温',
        latex: 'Q=Pt,\\qquad Q=cm\\Delta T',
        note: '升温阶段吸收的热量用于增加分子动能，温度升高。'
      },
      {
        label: '熔化与汽化潜热',
        latex: 'Q=mL,\\qquad L_{\\text{汽化}}\\gg L_{\\text{熔化}}',
        note: '相变平台吸热但温度不变；冰 L熔≈334 kJ/kg，水 L汽≈2260 kJ/kg。'
      },
      {
        label: '沸点与气压',
        latex: 'p\\uparrow\\Rightarrow T_{\\text{沸}}\\uparrow',
        note: '高原气压低沸点低于 100°C，高压锅气压高沸点高于 100°C。'
      },
      {
        label: '沸腾条件',
        latex: 'T=T_{\\text{沸}}\\ \\text{且继续吸热}',
        note: '两者缺一不可；沸腾时吸热但温度保持沸点不变。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-phase-newton',
        title: '温度计与热学实验',
        body: '牛顿、华伦海特与摄尔修斯推动温度计标准化，使冰熔点和水的沸点成为可重复的温度基准。',
        figureId: 'newton'
      },
      {
        id: 'sn-phase-carnot',
        title: '潜热与热力学',
        body: '布莱克提出潜热概念后，卡诺与克劳修斯进一步把热量、相变与熵联系起来，解释为什么相变过程中温度不变而内能改变。',
        figureId: 'carnot'
      },
      {
        id: 'sn-phase-boltzmann',
        title: '相变的微观图像',
        body: '玻尔兹曼统计物理揭示温度对应分子平均动能，相变时吸收的潜热主要转化为分子势能，宏观温度不变。',
        figureId: 'boltzmann'
      }
    ],
    limitingCase: {
      title: 'P→0 或 p→0 极限：加热极慢/极快，以及低压沸点降低',
      parameterLabel: '功率 P→0 或气压 p→0',
      fromEquation: 'Q=Pt,\\qquad T_{\\text{沸}}(p)',
      toEquation: 'P\\to 0\\ \\Rightarrow\\ t\\to\\infty;\\qquad p\\downarrow\\ \\Rightarrow\\ T_{\\text{沸}}\\downarrow',
      explanation:
        '加热功率越小，完成同样物态变化所需时间越长达不到实验终点；气压降低时液体分子更容易逸出液面，沸点随之降低（如高原上水不到 100°C 就沸腾），但熔化平台温度对气压不敏感。'
    },
    l3Frontier:
      '相变吸放热在能源与自然系统中极其重要：冰融化与海水蒸发吸收大量潜热，调节地球气候；2024—2026 年建筑与冷链使用相变材料（PCM）储冷储热，利用熔化/凝固潜热削峰填谷；数据中心液冷与热管依靠工质反复沸腾冷凝高效传热；材料科学中的定形相变材料与固态相变存储器则通过微观结构可逆转变实现储能与信息存储。精确预测相变需用分子动力学与相场模型，将宏观 T–t 曲线与微观成核、生长过程联系。',
    l3References: [
      {
        citation: 'Joseph Black, Lectures on the Elements of Chemistry',
        year: '1803',
        insight: '系统区分显热与潜热，发现冰熔化与水的沸腾过程中吸收热量而温度不变。'
      },
      {
        citation: 'Benoît Paul Émile Clapeyron, Mémoire sur la puissance motrice de la chaleur',
        year: '1834',
        insight: '建立克拉珀龙方程描述相变温度与压强的定量关系，解释沸点随气压变化。'
      },
      {
        citation: 'Rudolf Clausius, Über die Art der Bewegung, welche wir Wärme nennen',
        year: '1857',
        insight: '从分子运动与统计角度解释热与相变，与潜热实验事实相衔接。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '八年级上册 · 物态变化（熔化与沸腾）',
    modelTypeTag: '中考高频模型 · 晶体熔化与沸腾曲线',
    plainSummary:
      '晶体熔化图像有温度平台：持续吸热但温度保持在熔点不变（冰 0°C、海波约 48°C），固液共存，内能增加；液体沸腾时吸热且温度保持沸点不变，气压降低沸点降低、气压升高沸点升高。升温段 Q=cmΔT，相变平台 Q=mL，总热量 Q=Pt。',
    livingFormula: {
      id: 'lf-phase-change-curve',
      name: '晶体熔化与沸腾 T–t 曲线活公式',
      primaryLatex: phaseChangePrimaryLatex,
      conditionBadge: '晶体熔化（固液共存） · 液体沸腾（气液共存） · 持续吸热温度不变',
      symbols: [
        {
          key: 'T',
          latex: 'T',
          name: '温度',
          unit: '°C',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '温度，取摄氏温度；熔化平台 T=熔点，沸腾平台 T=沸点',
          examPitfall: '平台期温度不变不代表不吸热，也不代表内能不变；吸热用于增加分子势能，内能增大。',
          canvasTargetHint: 'T/°C 纵轴、熔点/沸点平台虚线与平台读数'
        },
        {
          key: 't',
          latex: 't',
          name: '加热时间',
          unit: 's',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '加热时间 t，取正值；t 越长吸收热量 Q=Pt 越多',
          examPitfall: '同一热源功率恒定时，加热时间长短可比较吸热多少；功率变化时不能只看时间。',
          canvasTargetHint: 't/s 横轴刻度与曲线终点时间'
        },
        {
          key: 'Q',
          latex: 'Q',
          name: '吸收的热量',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '吸收热量 Q=Pt（或 Q=cmΔT、Q=mL），取正值',
          examPitfall: '平台期吸热与升温期吸热用途不同；比较不同阶段吸热多少可用 Q=Pt 或热量分配判断。',
          canvasTargetHint: '左上角 Q总=P·t 读数与底部各阶段吸热分配'
        },
        {
          key: 'p',
          latex: 'p',
          name: '外界气压',
          unit: 'kPa',
          vectorType: 'scalar',
          role: 'force',
          signConvention: '外界大气压强，标准大气压约 101.3 kPa；气压升高沸点升高',
          examPitfall: '气压影响沸点：高原气压低沸点低，高压锅气压高沸点高；气压对熔点影响通常很小。',
          canvasTargetHint: '右上角气压 p 与沸点 Tb 读数'
        },
        {
          key: 'power',
          latex: 'P',
          name: '加热功率',
          unit: 'W',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '热源功率 P，取正值；加热总热量 Q=P·t',
          examPitfall: '功率越大升温越快、曲线越陡、完成相变时间越短，但熔点/沸点温度不变。',
          canvasTargetHint: '左上角 P=…W 读数与曲线陡峭程度/宽度'
        },
        {
          key: 'substance',
          latex: '\\mathrm{substance}',
          name: '物质种类',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=冰（熔点 0°C，沸点随气压变化）；1=海波（熔点约 48°C）',
          examPitfall: '晶体有固定熔点，非晶体没有；冰是晶体，海波也是晶体，熔化图像都有温度平台。',
          canvasTargetHint: '底部 substance 状态与曲线熔点平台高度'
        }
      ],
      derivationChain: [
        {
          id: 'phase-step-1',
          title: '用 Q=Pt 求总热量或加热时间',
          latex: `${symTex('Q', 'energy', 'Q')} = ${symTex('power', 'energy', 'P')}\\,${symTex('t', 'kinematics', 't')},\\qquad ${symTex('t', 'kinematics', 't')} = \\frac{${symTex('Q', 'energy', 'Q')}}{${symTex('power', 'energy', 'P')}}`,
          condition: '热源功率恒定、热量全部被物质吸收（不计热损失）',
          cueWords: ['加热时间', '吸收热量', '功率'],
          explanation: '电加热器功率恒定，吸收热量与加热时间成正比，时间越长热量越多；功率越大完成相同吸热过程越快。'
        },
        {
          id: 'phase-step-2',
          parentId: 'phase-step-1',
          title: '升温段用 Q=cmΔT 求比热容或热量',
          latex: `Q_{\\text{升温}} = c m \\Delta ${symTex('T', 'kinematics', 'T')}`,
          condition: '物质处于同一物态、不发生相变；ΔT 为温度变化量',
          cueWords: ['升温阶段', '比热容', '温度升高'],
          explanation: '固态或液态升温阶段吸收热量用于增加分子动能，Q=cmΔT；由图像斜率可比较比热容大小。'
        },
        {
          id: 'phase-step-3',
          parentId: 'phase-step-1',
          title: '熔化平台：吸热但温度不变',
          latex: `${symTex('T', 'kinematics', 'T')} = T_{\\text{熔}},\\qquad Q_{\\text{熔化}} = m L_{\\text{熔}}`,
          condition: '晶体熔化过程，固液共存；继续加热但温度保持熔点不变',
          cueWords: ['熔化图像', '平台', '固液共存', '晶体'],
          explanation: '晶体在熔点吸热用于破坏晶格，分子势能增加而温度不变；平台对应的温度即熔点，平台持续期间为固液共存态，内能增加。'
        },
        {
          id: 'phase-step-4',
          parentId: 'phase-step-1',
          title: '沸腾平台与气压对沸点的影响',
          latex: `${symTex('p', 'force', 'p')}\\uparrow\\ \\Rightarrow\\ T_{\\text{沸}}\\uparrow;\\qquad \\text{沸腾条件：达到沸点且继续吸热}`,
          condition: '液体沸腾时气液共存、温度保持沸点；外界气压改变时沸点随之改变',
          cueWords: ['沸腾图像', '沸点', '高压锅', '高原'],
          explanation: '液体沸腾时吸热但温度不变；气压升高液体分子更难逸出，沸点升高；气压降低沸点降低，所以高原上水不到 100°C 就沸腾。'
        }
      ],
      causalRules: [
        {
          paramKey: 'power',
          effects: { power: 'up', t: 'down', Q: 'invariant', T: 'invariant', p: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '加热功率 P 增大：完成相同物态变化所需时间 t=Q/P 缩短，T–t 曲线更陡、占横轴更短，但熔点与沸点平台温度不变。'
              : '加热功率 P 减小：所需时间变长，T–t 曲线更平缓、占横轴更长，平台温度与总吸热量不变。'
        },
        {
          paramKey: 'pressure',
          effects: { p: 'up', T: 'up', power: 'invariant', t: 'invariant', Q: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '气压 p 升高：液体沸点升高（如高压锅），沸腾平台位置上移；冰的熔点略受压强影响但变化很小。'
              : '气压 p 降低：液体沸点降低（如高原地区水不到 100°C 就沸腾），沸腾平台位置下移。'
        },
        {
          paramKey: 'substance',
          effects: { substance: 'up', T: 'up', power: 'invariant', p: 'invariant', Q: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '物质由冰（0）切换为海波（1）：晶体熔化平台由 0°C 升到约 48°C，考察的物态变化以熔化平台为主。'
              : '物质由海波（1）切换为冰（0）：熔化平台降为 0°C，并展示液态升温与气压影响下的沸腾平台。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '认横纵轴与平台，判断晶体/非晶体',
        detail: 'T–t 图像中横轴为加热时间、纵轴为温度；有水平平台（温度不变）的是晶体，平台对应熔点；没有明显平台的通常是非晶体。'
      },
      {
        step: '02',
        title: '分段分析：升温段与相变平台',
        detail: '升温段 Q=cmΔT，温度升高；熔化/沸腾平台 Q=mL，持续吸热但温度不变、内能增加。比较吸热多少看加热时间或 Q=Pt。'
      },
      {
        step: '03',
        title: '结合气压与沸腾条件解释生活现象',
        detail: '液体沸腾必须达到沸点且继续吸热；气压升高沸点升高（高压锅），气压降低沸点降低（高原煮饭要用高压锅）。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-phase-1',
        symbolKey: 'T',
        title: '认为平台期不吸热或内能不变',
        detail: '平台期温度不变是因为吸收的热量用于改变分子势能/破坏晶体结构，吸热仍在继续，物体内能增加；停止加热平台就会结束。'
      },
      {
        id: 'pf-phase-2',
        symbolKey: 'substance',
        title: '把非晶体当成晶体或把熔点沸点混淆',
        detail: '晶体（冰、海波）有固定熔点，熔化时固液共存；非晶体没有明显熔点。冰熔化平台是 0°C，沸腾平台才是 100°C（标准气压）。'
      },
      {
        id: 'pf-phase-3',
        symbolKey: 'p',
        title: '忽略气压对沸点的影响',
        detail: '标准大气压水的沸点是 100°C；气压降低沸点降低、气压升高沸点升高；高压锅利用增高气压提高沸点缩短煮熟时间。'
      },
      {
        id: 'pf-phase-4',
        symbolKey: 'Q',
        title: '比较吸热时只看温度变化或忽略功率',
        detail: '相变平台吸热但温度不变，不能根据温度变化判断吸热多少；用 Q=Pt 或 Q=cmΔT、Q=mL 分段计算，注意加热功率是否恒定。'
      }
    ],
    variants: [
      {
        id: 'var-phase-ice',
        title: '变式 1：冰的熔化平台与内能',
        sourceTag: '中考物态变化基础高频',
        prompt:
          '把冰放在恒温加热器上加热，其温度随时间变化图像中有一段温度保持 0°C 不变的水平平台。关于该平台阶段，下列说法正确的是（  ）',
        options: [
          '冰在熔化，持续吸热但温度不变，处于固液共存态，内能增加',
          '冰温度不变，说明没有吸收热量，内能不变',
          '冰在熔化，温度不变且内能不变',
          '冰已全部熔化成水，温度将立即升高到 100°C'
        ],
        correctIndex: 0,
        solution:
          '冰是晶体，熔化时有固定熔点 0°C；平台期继续吸热用于破坏晶体结构，温度保持在熔点不变、固液共存，分子势能增加所以内能增加。',
        canvasPreset: { power: 500, pressure: 101, substance: 0 },
        presetLabel: 'P=500 W, p=101 kPa, substance=0（冰）'
      },
      {
        id: 'var-phase-pressure',
        title: '变式 2：高原气压对沸点的影响',
        sourceTag: '气压与沸点变式',
        prompt:
          '在海拔约 3000 m 的高原上，大气压约为 70 kPa，用普通锅烧水。已知标准大气压（约 101 kPa）时水的沸点为 100°C，气压每降低 10 kPa 沸点约降低 2.8°C。此时水的沸点最接近（  ）',
        options: [
          '约 91°C，气压低于标准大气压使沸点降低',
          '100°C，沸点与气压无关',
          '约 109°C，气压低于标准大气压使沸点升高',
          '约 91°C，但水沸腾时温度仍会继续升高'
        ],
        correctIndex: 0,
        solution:
          '气压由 101 kPa 降到 70 kPa 约降低 31 kPa，沸点降低约 31×2.8/10≈8.7°C，即约 91.3°C；气压降低使沸点降低，且液体沸腾时吸热但温度保持沸点不变。',
        canvasPreset: { power: 700, pressure: 70, substance: 0 },
        presetLabel: 'P=700 W, p=70 kPa, substance=0（冰）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级上册 第三章 物态变化（熔化和凝固、汽化和液化）',
        requirement: 'core',
        note: '人教版八上第三章探究固体熔化时温度变化规律与水的沸腾实验，T–t 图像是中考必考重点。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第12章 温度与物态变化',
        requirement: 'core',
        note: '沪科版八全第12章讲温度、熔化与沸腾，晶体熔化图像和沸点与气压关系是高频。'
      },
      'junior-sk': {
        included: true,
        book: '八年级上册 第2章 物态变化（熔化与沸腾）',
        requirement: 'core',
        note: '苏科版八上第2章把熔化、汽化与液化连续编排，探究冰和蜡烛熔化特点为必做实验。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级上册 第1章 物态及其变化',
        requirement: 'core',
        note: '北师大版八上第1章讲物态变化，晶体熔化曲线与水的沸腾图像是重点。'
      },
      'junior-jk': {
        included: true,
        book: '八年级上册 第5章 物态变化',
        requirement: 'core',
        note: '教科版八上第5章讲温度与物态变化，重视实验图像分析与生活应用。'
      },
      'junior-hy': {
        included: true,
        book: '八年级上册 第4章 物质的形态及其变化',
        requirement: 'core',
        note: '沪粤版八上第4章讲物态变化，晶体熔化与沸腾平台及气压影响是高频考点。'
      }
    },
    defaultBookSummary: '初中人教版八年级上册第三章物态变化；其余五套均在八年级上册/全一册物态变化章，熔化与沸腾图像均为核心'
  }
};

export const JUNIOR2_ATOMS: KnowledgeAtom[] = [
  PLANE_MIRROR_ATOM,
  LEVER_ATOM,
  HEAT_ENGINE_ATOM,
  SOLENOID_ATOM,
  HOME_CIRCUIT_ATOM,
  PHASE_CHANGE_ATOM
];

export default JUNIOR2_ATOMS;
