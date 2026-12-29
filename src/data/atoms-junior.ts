import type { KnowledgeAtom } from '../types/lagrange';
import { symTex } from '../lib/semantic';

/* ------------------------------------------------------------------ *
 * 《拉格朗日 · LAGRANGE》6 个中国全版本初中物理高频重难点模型
 * 双宇宙知识原子库（星球 A · 童年奇观 / 星球 B · 中考刷题）。
 *
 * 约定：
 * - 每条 params.key 与 src/components/labs/junior/ 中对应 Canvas 实验
 *   读取的 params 键一一对应（u/f/hObj、U/R1/R2/fault、rhoObj/rhoLiq/V/depth、
 *   G/G0/n/h、U/r0/R、h/rho/shape）；
 * - livingFormula.symbols[].key 覆盖全部 param.symbolKey 与 Canvas 的
 *   onHoverSymbol 符号键（u/f/v/h、U/I/R1/R2、Fb/G/rho/Vdis、F/G/n/eta/s、
 *   P/U/I/R、p/rho/g/h），确保 KaTeX 与 Canvas 双向高亮严格对齐；
 * - 所有活公式符号统一用 symTex(key, role, latex) 打标。
 * ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ *
 * 活公式主式（symTex 标记每个物理符号）
 * ------------------------------------------------------------------ */

const convexLensPrimaryLatex = [
  '\\begin{aligned}',
  `\\frac{1}{${symTex('u', 'kinematics', 'u')}} + \\frac{1}{${symTex('v', 'kinematics', 'v')}} &= \\frac{1}{${symTex('f', 'field', 'f')}},\\qquad ${symTex('v', 'kinematics', 'v')} = \\frac{${symTex('u', 'kinematics', 'u')}${symTex('f', 'field', 'f')}}{${symTex('u', 'kinematics', 'u')} - ${symTex('f', 'field', 'f')}}\\\\[4pt]`,
  `${symTex('mag', 'kinematics', 'm')} &= \\frac{|${symTex('v', 'kinematics', 'v')}|}{${symTex('u', 'kinematics', 'u')}} = \\frac{${symTex('hImg', 'neutral', "h'")}}{${symTex('h', 'neutral', 'h')}}\\\\[4pt]`,
  `${symTex('hImg', 'neutral', "h'")} &= ${symTex('mag', 'kinematics', 'm')}\\,${symTex('h', 'neutral', 'h')} = \\frac{|${symTex('v', 'kinematics', 'v')}|}{${symTex('u', 'kinematics', 'u')}}${symTex('h', 'neutral', 'h')}\\\\[4pt]`,
  `${symTex('u', 'kinematics', 'u')} > ${symTex('f2', 'field', '2f')} &\\Rightarrow \\text{倒立缩小实像};\\quad ${symTex('f', 'field', 'f')} < ${symTex('u', 'kinematics', 'u')} < ${symTex('f2', 'field', '2f')} \\Rightarrow \\text{倒立放大实像}`,
  '\\end{aligned}'
].join('\n');

const dynamicCircuitPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('Rtot', 'neutral', 'R_{\\text{总}}')} &= ${symTex('R1', 'neutral', 'R_1')} + ${symTex('R2', 'neutral', 'R_2')},\\qquad ${symTex('I', 'field', 'I')} = \\frac{${symTex('U', 'energy', 'U')}}{${symTex('R1', 'neutral', 'R_1')} + ${symTex('R2', 'neutral', 'R_2')}}\\\\[4pt]`,
  `${symTex('U1', 'energy', 'U_1')} &= ${symTex('I', 'field', 'I')}${symTex('R1', 'neutral', 'R_1')} = \\frac{${symTex('U', 'energy', 'U')}${symTex('R1', 'neutral', 'R_1')}}{${symTex('R1', 'neutral', 'R_1')} + ${symTex('R2', 'neutral', 'R_2')}},\\qquad ${symTex('U2', 'energy', 'U_2')} = ${symTex('U', 'energy', 'U')} - ${symTex('U1', 'energy', 'U_1')}\\\\[4pt]`,
  `${symTex('fault', 'neutral', '\\mathrm{fault}')} &= 1:\\ ${symTex('I', 'field', 'I')} = 0,\\ ${symTex('U1', 'energy', 'U_1')} = ${symTex('U', 'energy', 'U')},\\ ${symTex('U2', 'energy', 'U_2')} = 0\\quad(\\text{断路})\\\\[2pt]`,
  `${symTex('fault', 'neutral', '\\mathrm{fault}')} &= 2:\\ ${symTex('U1', 'energy', 'U_1')} = 0,\\ ${symTex('I', 'field', 'I')} = \\frac{${symTex('U', 'energy', 'U')}}{${symTex('R2', 'neutral', 'R_2')}},\\ ${symTex('U2', 'energy', 'U_2')} = ${symTex('U', 'energy', 'U')}\\quad(\\text{短路})`,
  '\\end{aligned}'
].join('\n');

const buoyancyPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('Fb', 'force', 'F_{\\text{浮}}')} &= ${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}\\,${symTex('g', 'acceleration', 'g')}\\,${symTex('Vdis', 'neutral', 'V_{\\text{排}}')},\\qquad ${symTex('G', 'force', 'G')} = ${symTex('rho', 'neutral', '\\rho_{\\text{物}}')}\\,${symTex('g', 'acceleration', 'g')}\\,${symTex('V', 'neutral', 'V')}\\\\[4pt]`,
  `${symTex('Vdis', 'neutral', 'V_{\\text{排}}')} &= \\begin{cases} ${symTex('V', 'neutral', 'V')}, & ${symTex('rho', 'neutral', '\\rho_{\\text{物}}')} \\ge ${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}\\ (\\text{浸没})\\\\[2pt] ${symTex('V', 'neutral', 'V')}\\,\\dfrac{${symTex('rho', 'neutral', '\\rho_{\\text{物}}')}}{${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}}, & ${symTex('rho', 'neutral', '\\rho_{\\text{物}}')} < ${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}\\ (\\text{漂浮}) \\end{cases}\\\\[4pt]`,
  `${symTex('deltaH', 'kinematics', '\\Delta h')} &= \\frac{${symTex('Vdis', 'neutral', 'V_{\\text{排}}')}}{${symTex('S', 'neutral', 'S')}},\\qquad ${symTex('depth', 'kinematics', 'h_0')}\\ \\text{为原液面深度}`,
  '\\end{aligned}'
].join('\n');

const pulleyPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('F', 'force', 'F')} &= \\frac{${symTex('G', 'force', 'G')} + ${symTex('G0', 'force', 'G_0')}}{${symTex('n', 'neutral', 'n')}},\\qquad ${symTex('s', 'kinematics', 's')} = ${symTex('n', 'neutral', 'n')}\\,${symTex('h', 'kinematics', 'h')}\\\\[4pt]`,
  `${symTex('Wuse', 'energy', 'W_{\\text{有}}')} &= ${symTex('G', 'force', 'G')}\\,${symTex('h', 'kinematics', 'h')},\\qquad ${symTex('Wtot', 'energy', 'W_{\\text{总}}')} = ${symTex('F', 'force', 'F')}\\,${symTex('s', 'kinematics', 's')} = (${symTex('G', 'force', 'G')} + ${symTex('G0', 'force', 'G_0')})\\,${symTex('h', 'kinematics', 'h')}\\\\[4pt]`,
  `${symTex('eta', 'energy', '\\eta')} &= \\frac{${symTex('Wuse', 'energy', 'W_{\\text{有}}')}}{${symTex('Wtot', 'energy', 'W_{\\text{总}}')}} = \\frac{${symTex('G', 'force', 'G')}}{${symTex('G', 'force', 'G')} + ${symTex('G0', 'force', 'G_0')}}\\quad(\\text{不计绳重与摩擦})`,
  '\\end{aligned}'
].join('\n');

const ohmsPowerPrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('I', 'field', 'I')} &= \\frac{${symTex('U', 'energy', 'U')}}{${symTex('R', 'neutral', 'R')} + ${symTex('r0', 'neutral', 'r_0')}},\\qquad ${symTex('UR', 'energy', 'U_R')} = ${symTex('I', 'field', 'I')}${symTex('R', 'neutral', 'R')} = \\frac{${symTex('U', 'energy', 'U')}${symTex('R', 'neutral', 'R')}}{${symTex('R', 'neutral', 'R')} + ${symTex('r0', 'neutral', 'r_0')}}\\\\[4pt]`,
  `${symTex('P', 'energy', 'P')} &= ${symTex('I', 'field', 'I')}^{2}${symTex('R', 'neutral', 'R')} = \\frac{${symTex('U', 'energy', 'U')}^{2}${symTex('R', 'neutral', 'R')}}{(${symTex('R', 'neutral', 'R')} + ${symTex('r0', 'neutral', 'r_0')})^{2}}\\\\[4pt]`,
  `${symTex('Pmax', 'energy', 'P_{\\max}')} &= \\frac{${symTex('U', 'energy', 'U')}^{2}}{4${symTex('r0', 'neutral', 'r_0')}}\\quad(\\text{当 }${symTex('R', 'neutral', 'R')} = ${symTex('r0', 'neutral', 'r_0')})`,
  '\\end{aligned}'
].join('\n');

const liquidPressurePrimaryLatex = [
  '\\begin{aligned}',
  `${symTex('p', 'force', 'p')} &= ${symTex('rho', 'neutral', '\\rho')}\\,${symTex('g', 'acceleration', 'g')}\\,${symTex('h', 'kinematics', 'h')},\\qquad ${symTex('F', 'force', 'F')} = ${symTex('p', 'force', 'p')}\\,${symTex('S', 'neutral', 'S')}\\\\[4pt]`,
  `${symTex('deltaH', 'kinematics', '\\Delta h_{\\text{水}}')} &= \\frac{100\\,${symTex('p', 'force', 'p')}}{1000\\,${symTex('g', 'acceleration', 'g')}}\\ (\\text{cm 水柱})\\\\[4pt]`,
  `${symTex('shape', 'neutral', '\\mathrm{shape}')} &= 0,1,2\\ \\Rightarrow\\ ${symTex('p', 'force', 'p')}\\ \\text{不变}\\quad(\\text{同深度、同种液体})`,
  '\\end{aligned}'
].join('\n');

/* ------------------------------------------------------------------ *
 * 原子 1：凸透镜成像规律与三条特殊光线
 * Canvas 参数：u / f / hObj
 * onHoverSymbol：u / f / v / h（物体高度在画布上的悬停键为 h）
 * ------------------------------------------------------------------ */

const CONVEX_LENS_ATOM: KnowledgeAtom = {
  id: 'convex-lens',
  code: 'LAG-JR-01',
  title: '凸透镜成像规律与三条特殊光线',
  enTitle: 'Convex Lens Imaging & Three Special Rays',
  era: 'ancient',
  domain: 'field-em-optics',
  year: -400,
  yearLabel: '约前 4 世纪',
  figureIds: ['mozi', 'alhazen', 'huygens', 'kepler'],
  labId: 'convex-lens',
  labKind: '2d',
  params: [
    {
      key: 'u',
      label: '物距 u',
      symbolKey: 'u',
      role: 'kinematics',
      min: 1,
      max: 120,
      step: 1,
      defaultValue: 30,
      unit: 'cm',
      digits: 1
    },
    {
      key: 'f',
      label: '焦距 f',
      symbolKey: 'f',
      role: 'field',
      min: 2,
      max: 40,
      step: 1,
      defaultValue: 10,
      unit: 'cm',
      digits: 1
    },
    {
      key: 'hObj',
      label: '物高 h',
      symbolKey: 'h',
      role: 'neutral',
      min: 0.5,
      max: 15,
      step: 0.5,
      defaultValue: 4,
      unit: 'cm',
      digits: 1
    }
  ],
  prerequisites: ['light-propagation', 'refraction-law', 'lens-basics'],
  leadsTo: ['optical-instruments', 'vision-eyes'],
  planetA: {
    l0WonderCaption:
      '拿一把放大镜对着窗外的树，光屏上出现一棵倒立的小树；把放大镜靠近书页，字却变得又大又正——同一块玻璃，为什么一会儿缩小一会儿放大？秘密全在物体离焦点的远近。',
    l0PlayPrompt: '拖一拖物距 u 和焦距 f，看像距 v、像高以及实像/虚像怎样随 u 跨过 f 与 2f 而切换。',
    l1StoryTitle: '从墨子的小孔成像到开普勒的透镜光学',
    l1Narrative:
      '两千四百多年前，墨子与弟子在《墨经》里记下小孔成像：光沿直线传播，倒立的像与物体上下左右相反。北宋沈括《梦溪笔谈》进一步用「格术」解释凸透镜聚光与成像。11 世纪海什木在《光学之书》中用暗箱系统研究光路，奠定实验光学；1611 年开普勒在《屈光学》中给出凸透镜成像分类，伽利略和后来的天文望远镜把透镜变成观察宇宙的眼睛。今天的照相机、投影仪、放大镜与近视眼镜，都是这几条成像规律在生活里的延伸。',
    l2University:
      '在薄透镜近轴（小孔径、傍轴光线）近似下，以光心为原点、主光轴为坐标轴并规定实像一侧为正，物距 u、像距 v 满足高斯成像公式 1/u+1/v=1/f，即 v=uf/(u−f)。当 u>f 时 v>0，折射光线实际会聚成倒立实像，可用光屏承接；u<f 时 v<0，折射光线反向延长线相交成正立虚像，不能用光屏承接。横向放大率 m=|v|/u=h′/h，u>2f 时缩小、f<u<2f 时放大、u=f 时出射光平行而不成像。透镜的焦距由材料折射率 n 与两球面曲率半径 R1、R2 决定：1/f=(n−1)(1/R1−1/R2)（薄透镜、空气中）。三条特殊光线（平行主光轴过焦点、过光心不改变方向、过焦点后平行主光轴）是几何作图的基石；实际透镜还存在球面像差与色差，需要透镜组矫正。',
    l2Equations: [
      {
        label: '高斯成像公式',
        latex: '\\frac{1}{u}+\\frac{1}{v}=\\frac{1}{f},\\qquad v=\\frac{uf}{u-f}',
        note: '实像 v>0、虚像 v<0；u=f 时分母为零，折射光平行，不成像。'
      },
      {
        label: '放大率与像高',
        latex: "m=\\frac{|v|}{u}=\\frac{h'}{h},\\qquad h'=\\frac{|v|}{u}h",
        note: '实像倒立可用光屏承接，虚像正立不能用光屏承接。'
      },
      {
        label: '焦距与透镜材料/曲率',
        latex: '\\frac{1}{f}=(n-1)\\left(\\frac{1}{R_1}-\\frac{1}{R_2}\\right)',
        note: '薄透镜近似；凸透镜中间厚边缘薄，焦距为正。'
      },
      {
        label: '三种常用情境',
        latex: 'f<u<2f\\Rightarrow\\text{投影仪},\\quad u>2f\\Rightarrow\\text{照相机},\\quad u<f\\Rightarrow\\text{放大镜}',
        note: '中考按物距与 f、2f 的关系直接判断成像性质。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-lens-mozi',
        title: '《墨经》的小孔成像：光的直线证据',
        body: '《墨经·经下》记「景到，在午有端」，指出小孔成像倒立是因为光走直线；这是中国最早的光学实验记载之一，也为后来暗箱与照相机原理铺路。',
        figureId: 'mozi'
      },
      {
        id: 'sn-lens-alhazen',
        title: '海什木的暗箱与实验光学',
        body: '海什木用暗箱说明光从物体射入眼睛而非眼睛发出，并系统研究折射；这种以可控实验检验光路的传统被后来的望远镜与透镜设计继承。',
        figureId: 'alhazen'
      },
      {
        id: 'sn-lens-huygens',
        title: '从望远镜到波动光学',
        body: '惠更斯把透镜成像用于天文观测，并创立波前原理解释折射；今天手机多摄模组仍在用多片透镜组合矫正像差与色差。',
        figureId: 'huygens'
      }
    ],
    limitingCase: {
      title: '远物极限：u→∞ 时像退到焦平面 v→f，m→0',
      parameterLabel: '物距倒数 1/u → 0',
      fromEquation: '\\frac{1}{u}+\\frac{1}{v}=\\frac{1}{f},\\qquad v=\\frac{uf}{u-f}',
      toEquation: 'v\\to f,\\qquad m=\\frac{|v|}{u}\\to 0',
      explanation:
        '当物体远到 u 远大于 f 时，入射光近似平行主光轴，像距趋于焦距 f，成的像极小且倒立——这正是照相机把远景「压」到焦平面传感器的原理；反之 u→f⁺ 时 v→∞ 不成像，u=f 时出射光平行。'
    },
    l3Frontier:
      '球面薄透镜只是近轴近似：严格的成像要解麦克斯韦方程或傅里叶光学中的点扩散函数，像差、衍射极限与介质色散决定分辨率。2024—2026 年超构表面（metalens）用亚波长纳米柱阵列替代曲面透镜，把厚度压到微米级并实现多维光场调控；手机潜望长焦、AR 眼镜 Pancake 光学与计算摄影则把成像公式、光路追迹与算法去卷积结合，让同一块「镜片」在大视场、低像差与轻薄化之间取舍。',
    l3References: [
      {
        citation: '《墨子·经下》《经说下》：景到，在午有端，与景长，说在端',
        year: '0300 BC',
        insight: '记录小孔成倒立像与光沿直线传播，是中国古代光学的重要实验观察。'
      },
      {
        citation: 'Ibn al-Haytham, Kitab al-Manazir (Book of Optics)',
        year: '1021',
        insight: '以暗箱与受控实验确立光进入眼睛、针孔成像与反射折射规律。'
      },
      {
        citation: 'Johannes Kepler, Dioptrice',
        year: '1611',
        insight: '系统讨论凸透镜与凹透镜成像规律，奠定近代几何光学基础。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '八年级上册 · 透镜及其应用',
    modelTypeTag: '中考高频模型 · 凸透镜成像',
    plainSummary:
      '凸透镜成像只看物距 u 与焦距 f 的比值关系：u>2f 成倒立缩小实像（照相机），f<u<2f 成倒立放大实像（投影仪），u=f 不成像，u<f 成正立放大虚像（放大镜）；像距 v 由 v=uf/(u−f) 算出。',
    livingFormula: {
      id: 'lf-convex-lens',
      name: '凸透镜成像活公式',
      primaryLatex: convexLensPrimaryLatex,
      conditionBadge: '薄透镜 · 近轴光线 · 实像取 v>0 / 虚像取 v<0',
      symbols: [
        {
          key: 'u',
          latex: 'u',
          name: '物距',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '物体到透镜光心的距离，u>0',
          examPitfall: 'u 是物体到透镜光心的距离，不是物体到焦点的距离；u=f 时不成像。',
          canvasTargetHint: '物体到透镜的水平双箭头标尺 u'
        },
        {
          key: 'f',
          latex: 'f',
          name: '焦距',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '凸透镜焦点到光心的距离，f>0',
          examPitfall: '焦距 f 由透镜本身决定，不随物距或像距改变；换透镜才换 f。',
          canvasTargetHint: '焦点 F/F′/2F 刻度与透镜上方 f 标尺'
        },
        {
          key: 'f2',
          latex: '2f',
          name: '二倍焦距',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '2f 为二倍焦距分界点，取正值',
          examPitfall: 'u=2f 成倒立等大实像；u>2f 缩小、f<u<2f 放大，二倍焦距是「分大小」的界线。',
          canvasTargetHint: '主光轴两侧 2F/2F′ 刻度与分界提示'
        },
        {
          key: 'v',
          latex: 'v',
          name: '像距',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '实像位于透镜异侧，v>0；虚像位于同侧，v<0',
          examPitfall: 'u>f 成实像、v>0；u<f 成虚像，像距大小是 |v| 且像与物同侧；不要把像距当物距。',
          canvasTargetHint: '透镜到像的像距标尺与实像/虚像箭头'
        },
        {
          key: 'h',
          latex: 'h',
          name: '物高',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '物体垂直于主光轴的高度，h>0；画布悬停键为 h',
          examPitfall: 'h 是物高不是像高；求像高用 h′=|v|h/u，不能直接把物高当像高。',
          canvasTargetHint: '主光轴上方的物体箭头 h 与物高滑块 hObj'
        },
        {
          key: 'hImg',
          latex: "h'",
          name: '像高',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '大小取正；实像倒立、虚像正立，表示方向时实像取负',
          examPitfall: '放大镜成的是正立放大的虚像，不能用光屏承接；像高大小由 |v|/u 决定。',
          canvasTargetHint: '像箭头高度与底部 m 读数'
        },
        {
          key: 'mag',
          latex: 'm',
          name: '放大率（像高与物高之比）',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '取大小 m=|v|/u>0；实像倒立、虚像正立',
          examPitfall: 'm 与质量无关；成实像时只有 f<u<2f 才放大（u<2f），u>2f 一定缩小。',
          canvasTargetHint: '底部 m 读数与像/物高度比例'
        }
      ],
      derivationChain: [
        {
          id: 'lens-step-1',
          title: '写成像公式并解出像距 v',
          latex: `\\frac{1}{${symTex('u', 'kinematics', 'u')}} + \\frac{1}{${symTex('v', 'kinematics', 'v')}} = \\frac{1}{${symTex('f', 'field', 'f')}}\\ \\Rightarrow\\ ${symTex('v', 'kinematics', 'v')} = \\frac{${symTex('u', 'kinematics', 'u')}${symTex('f', 'field', 'f')}}{${symTex('u', 'kinematics', 'u')} - ${symTex('f', 'field', 'f')}}`,
          condition: '薄透镜近轴成像；u>f 时 v>0 为实像，u<f 时 v<0 为虚像',
          cueWords: ['求像距', '成像公式', '光屏上的像'],
          explanation: '由 1/u+1/v=1/f 移项通分，直接得到 v=uf/(u−f)，再按 v 的正负判断实像或虚像。'
        },
        {
          id: 'lens-step-2',
          parentId: 'lens-step-1',
          title: '由放大率求像高',
          latex: `${symTex('mag', 'kinematics', 'm')} = \\frac{|${symTex('v', 'kinematics', 'v')}|}{${symTex('u', 'kinematics', 'u')}} = \\frac{${symTex('hImg', 'neutral', "h'")}}{${symTex('h', 'neutral', 'h')}}\\ \\Rightarrow\\ ${symTex('hImg', 'neutral', "h'")} = \\frac{|${symTex('v', 'kinematics', 'v')}|}{${symTex('u', 'kinematics', 'u')}}${symTex('h', 'neutral', 'h')}`,
          condition: '相似三角形对应边成比例，h 为物高、h′ 为像高',
          cueWords: ['求像高', '放大倍数', '像的大小'],
          explanation: '像高与物高之比等于像距与物距之比（取绝对值），由此可求像高或判断放大/缩小。'
        },
        {
          id: 'lens-step-3',
          parentId: 'lens-step-1',
          title: '比较 u 与 f、2f 判断成像性质',
          latex: `${symTex('u', 'kinematics', 'u')} > 2${symTex('f', 'field', 'f')}\\Rightarrow\\text{倒立缩小实像};\\quad ${symTex('f', 'field', 'f')} < ${symTex('u', 'kinematics', 'u')} < 2${symTex('f', 'field', 'f')}\\Rightarrow\\text{倒立放大实像};\\quad ${symTex('u', 'kinematics', 'u')} < ${symTex('f', 'field', 'f')}\\Rightarrow\\text{正立放大虚像}`,
          condition: '凸透镜、物距可调；u=f 时不成像，u=2f 时成倒立等大实像',
          cueWords: ['成像性质', '正立倒立', '放大缩小', '实像虚像'],
          explanation: '以 f 和 2f 为分界点把物距分档：一倍焦距分虚实，二倍焦距分大小。'
        },
        {
          id: 'lens-step-4',
          parentId: 'lens-step-2',
          title: '三条特殊光线作图定像',
          latex: `\\text{(1) 平行主光轴}\\ \\to\\ \\text{过另一侧焦点}\\ ${symTex('f', 'field', 'f')};\\quad \\text{(2) 过光心}\\ \\to\\ \\text{方向不变};\\quad \\text{(3) 过焦点}\\ \\to\\ \\text{平行主光轴}`,
          condition: '用作图法找像点：两条特殊光线的交点（虚像取反向延长线交点）',
          cueWords: ['光路图', '特殊光线', '作像'],
          explanation: '过光心的光线方向不改变，平行主光轴的光线经透镜折射后过另一侧焦点，过焦点的光线折射后平行主光轴；任意两条交点即像点。'
        }
      ],
      causalRules: [
        {
          paramKey: 'u',
          effects: { u: 'up', v: 'down', f: 'invariant', h: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'u 增大：透镜不动时像距代数式 v=uf/(u−f) 变小，像向透镜靠近；u 越过 2f→f→0 时依次经历缩小实像、放大实像到正立放大虚像。'
              : 'u 减小：像距代数式 v 变大，像远离透镜；u 由大变小会从倒立缩小实像过渡到倒立放大实像，再到正立放大虚像。'
        },
        {
          paramKey: 'f',
          effects: { f: 'up', v: 'up', u: 'invariant', h: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'f 增大：透镜会聚能力变弱，焦距变长；同一物距下 v=uf/(u−f) 变大（u>f 时实像更远更大，u<f 时虚像反而变小）。'
              : 'f 减小：透镜会聚能力变强，焦距变短；u>f 时实像靠近透镜且变小，u<f 时虚像变小。'
        },
        {
          paramKey: 'hObj',
          effects: { h: 'up', hImg: 'up', mag: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? '物高 h 增大：物距与焦距不变，放大率 m 不变，像高 h′=mh 与物高成正比增大。'
              : '物高 h 减小：放大率 m 不变，像高 h′=mh 随物高成比例减小。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先抓 f 与 2f 分界',
        detail: '把物距 u 与焦距 f、2f 比较：u>2f 缩小实像（照相机），u=2f 等大实像，f<u<2f 放大实像（投影仪），u=f 不成像，u<f 正立放大虚像（放大镜）。'
      },
      {
        step: '02',
        title: '用成像公式求 v',
        detail: '代入 1/u+1/v=1/f 得 v=uf/(u−f)：v>0 为异侧实像，v<0 为同侧虚像；解题时先写公式再代数据，注意单位统一为 cm。'
      },
      {
        step: '03',
        title: '画三条特殊光线复核',
        detail: '平行主光轴光线折射后过焦点、过光心光线方向不变、过焦点光线折射后平行主光轴；两条特殊光线交点（或反向延长线交点）就是像点，实像倒立、虚像正立。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-lens-1',
        symbolKey: 'u',
        title: 'u=f 时仍去算像距',
        detail: 'u=f 时 1/u+1/v=1/f 左边要求 1/v=0，即 v→∞，折射光平行不成像；答题要写「不成像」，不能写 v=0 或像在无穷远。'
      },
      {
        id: 'pf-lens-2',
        symbolKey: 'v',
        title: '实像与虚像、倒立与正立混淆',
        detail: '实像由实际光线会聚，倒立、与物异侧、可用光屏承接；虚像由反向延长线相交，正立、与物同侧、不能用光屏承接。'
      },
      {
        id: 'pf-lens-3',
        symbolKey: 'h',
        title: '把物高 h 当作像高，或放大率算反',
        detail: 'h 是物高、h′ 是像高；放大率 m=|v|/u=h′/h，实像 u>2f 时 m<1 缩小、f<u<2f 时 m>1 放大。'
      },
      {
        id: 'pf-lens-4',
        symbolKey: 'f',
        title: '透镜移动/遮挡类题误判',
        detail: '用不透明物遮住透镜一部分，像仍完整但变暗；蜡烛变短、像倒立，移动透镜时先判断 u 与 f 的关系再判断像距和像的大小变化。'
      }
    ],
    variants: [
      {
        id: 'var-lens-camera',
        title: '变式 1：照相机原理（u>2f）',
        sourceTag: '中考点睛基础',
        prompt:
          '蜡烛高 h=4 cm，放在焦距 f=10 cm 的凸透镜前 u=30 cm 处。求像距 v、像高 h′ 与成像性质，并说明生活应用。',
        options: [
          'v=15 cm，倒立缩小实像，像高 2 cm（照相机）',
          'v=15 cm，倒立放大实像，像高 8 cm（投影仪）',
          'v=20 cm，正立放大虚像，像高 4 cm（放大镜）',
          'v=20 cm，倒立缩小实像，像高 2 cm（照相机）'
        ],
        correctIndex: 0,
        solution:
          'u=30 cm>2f=20 cm，成倒立缩小实像；v=uf/(u−f)=30×10/(30−10)=15 cm；m=|v|/u=15/30=0.5，h′=mh=2 cm，应用为照相机。',
        canvasPreset: { u: 30, f: 10, hObj: 4 },
        presetLabel: 'u=30 cm, f=10 cm, h=4 cm'
      },
      {
        id: 'var-lens-projector',
        title: '变式 2：投影仪原理（f<u<2f）',
        sourceTag: '中考高频变式',
        prompt:
          '焦距 f=10 cm 的凸透镜，物体放在透距透镜 u=15 cm 处，物高 h=6 cm，光屏上得到清晰的像。求像距、像高与成像性质。',
        options: [
          'v=30 cm，倒立放大实像，像高 12 cm',
          'v=30 cm，倒立缩小实像，像高 3 cm',
          'v=10 cm，正立放大虚像，像高 12 cm',
          'v=15 cm，倒立放大实像，像高 6 cm'
        ],
        correctIndex: 0,
        solution:
          'f=10 cm<u=15 cm<2f=20 cm，成倒立放大实像（投影仪）；v=uf/(u−f)=15×10/(15−10)=30 cm；m=30/15=2，h′=2×6=12 cm。',
        canvasPreset: { u: 15, f: 10, hObj: 6 },
        presetLabel: 'u=15 cm, f=10 cm, h=6 cm'
      },
      {
        id: 'var-lens-magnifier',
        title: '变式 3：放大镜原理（u<f）',
        sourceTag: '虚实辨析变式',
        prompt:
          '用焦距 f=10 cm 的放大镜观察邮票，邮票到透镜距离 u=5 cm，邮票高 h=6 cm。求像距与像的性质。',
        options: [
          '像距大小 |v|=10 cm，正立放大虚像，像高 12 cm',
          '像距 v=10 cm，倒立放大实像，像高 12 cm',
          '像距大小 |v|=30 cm，正立缩小虚像，像高 2 cm',
          '不成像，折射光平行'
        ],
        correctIndex: 0,
        solution:
          'u=5 cm<f=10 cm，成同侧正立放大虚像；v=uf/(u−f)=5×10/(5−10)=−10 cm，即虚像像距大小 10 cm；m=|v|/u=10/5=2，h′=2×6=12 cm。',
        canvasPreset: { u: 5, f: 10, hObj: 6 },
        presetLabel: 'u=5 cm, f=10 cm, h=6 cm'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级上册 第四章 光现象、第五章 透镜及其应用',
        requirement: 'core',
        note: '小孔成像在第四章光的直线传播；第五章探究凸透镜成像的规律为课标必做实验，教材用光具座定量找像。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第3–4章 光的世界与多彩的光',
        requirement: 'core',
        note: '沪科版先讲光的直线传播与折射，再探究凸透镜成像；小孔成像与透镜实验均编入正文。'
      },
      'junior-sk': {
        included: true,
        book: '八年级上册 第2–3章 光现象与透镜',
        requirement: 'core',
        note: '苏科版把光的折射与透镜放在八上后段，凸透镜成像规律是必做探究实验。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级上册 第4–5章 光现象与透镜',
        requirement: 'core',
        note: '北师大版先光现象后透镜，实验强调物距与像距的记录与规律归纳。'
      },
      'junior-jk': {
        included: true,
        book: '八年级上册 第4章 在光的世界里',
        requirement: 'core',
        note: '教科版把光的传播、折射与透镜成像集中在一章，眼睛与望远镜作跨学科拓展。'
      },
      'junior-hy': {
        included: true,
        book: '八年级上册 第3章 光和眼镜（光与透镜合章）',
        requirement: 'core',
        note: '沪粤版将光现象与透镜合为第3章，凸透镜成像与近视眼矫正连成一条主线。'
      }
    },
    defaultBookSummary: '初中人教版八年级上册第五章；其余五套均在八年级上册/全一册，仅章序与合章方式不同'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 2：动态电路滑片变化与短路/断路故障诊断
 * Canvas 参数：U / R1 / R2 / fault
 * onHoverSymbol：U / I / R1 / R2
 * ------------------------------------------------------------------ */

const DYNAMIC_CIRCUIT_ATOM: KnowledgeAtom = {
  id: 'dynamic-circuit',
  code: 'LAG-JR-02',
  title: '动态电路滑片变化与短路/断路故障诊断',
  enTitle: 'Dynamic Series Circuit & Open/Short Fault Diagnosis',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1827,
  yearLabel: '1827',
  figureIds: ['faraday', 'maxwell', 'lagrange'],
  labId: 'dynamic-circuit',
  labKind: '2d',
  params: [
    {
      key: 'U',
      label: '电源电压 U',
      symbolKey: 'U',
      role: 'energy',
      min: 0.5,
      max: 24,
      step: 0.5,
      defaultValue: 6,
      unit: 'V',
      digits: 1
    },
    {
      key: 'R1',
      label: '灯泡电阻 R₁',
      symbolKey: 'R1',
      role: 'neutral',
      min: 0.5,
      max: 50,
      step: 0.5,
      defaultValue: 10,
      unit: 'Ω',
      digits: 1
    },
    {
      key: 'R2',
      label: '滑动变阻器 R₂',
      symbolKey: 'R2',
      role: 'neutral',
      min: 0.5,
      max: 60,
      step: 0.5,
      defaultValue: 20,
      unit: 'Ω',
      digits: 1
    },
    {
      key: 'fault',
      label: '故障模式 fault（0 正常 / 1 R₁ 断路 / 2 R₁ 短路）',
      symbolKey: 'fault',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['series-parallel-circuit', 'ohms-law', 'ammeter-voltmeter'],
  leadsTo: ['ohms-power', 'household-circuit'],
  planetA: {
    l0WonderCaption:
      '调光台灯的旋钮一转，灯泡就忽明忽暗；可如果灯丝断了，电压表的指针反而摆到满格——同样是串联电路，滑片和故障会把电流、电压的「分配」改得面目全非。',
    l0PlayPrompt: '拖一拖 R₁、R₂ 和电源电压 U，再把故障切到断路/短路，看电流表与电压表的示数怎么变。',
    l1StoryTitle: '从伽伐尼的蛙腿到欧姆的电路定律',
    l1Narrative:
      '1791 年意大利医生伽伐尼在青蛙腿上发现电流引起的抽搐，引发伏打于 1800 年发明电堆，人类第一次有了持续电流。1827 年德国教师欧姆发表《伽伐尼电路的数学研究》，用实验确立电流与电压、电阻的关系 I=U/R。此后串联电路的电流处处相等、电压按电阻分配、电阻越大的部分分得电压越多，成为分析动态电路和判断断路/短路故障的基本工具。今天家中的调光台灯、汽车线束与实验室电表，都在反复使用这套串联分压与局部短路的逻辑。',
    l2University:
      '对由电源 U、灯泡 R1 与滑动变阻器 R2 串联组成的单回路，应用基尔霍夫电压定律（或闭合电路欧姆定律）得 I=U/(R1+R2)。滑动变阻器滑片移动改变 R2：R2 增大时总电阻增大、电流减小，灯泡两端电压 U1=IR1 随之减小，变阻器两端电压 U2=U−U1 增大；灯泡实际功率 P1=I²R1 也减小。若 R1 断路，回路电流为零，理想电压表与电源、R2 组成串联支路，因电压表内阻极大几乎不分压，示数接近电源电压 U，电流表示数为零；若 R1 短路，U1=0，电流仅由 R2 决定 I=U/R2，电压表示数为零。实际电表有内阻，导线有电阻，灯泡灯丝电阻还随温度变化，精确分析需用闭合电路欧姆定律与基尔霍夫定律建立节点/回路方程。',
    l2Equations: [
      {
        label: '串联电流与总电阻',
        latex: 'I=\\frac{U}{R_1+R_2},\\qquad R_{\\text{总}}=R_1+R_2',
        note: '串联电路电流处处相等，总电阻等于各电阻之和。'
      },
      {
        label: '串联电压分配',
        latex: 'U_1=IR_1=\\frac{R_1}{R_1+R_2}U,\\qquad U_2=\\frac{R_2}{R_1+R_2}U',
        note: '电压按电阻比例分配，电阻大者分得电压多。'
      },
      {
        label: '滑动变阻器动态分析',
        latex: 'R_2\\uparrow\\Rightarrow R_{\\text{总}}\\uparrow\\Rightarrow I\\downarrow\\Rightarrow U_1\\downarrow,\\ U_2\\uparrow',
        note: '电源电压 U 保持不变；灯泡亮度由实际功率 P1=I²R1 决定。'
      },
      {
        label: '故障判据',
        latex: 'R_1\\text{断路}: I=0,\\ U_1=U;\\qquad R_1\\text{短路}: U_1=0,\\ I=\\frac{U}{R_2}',
        note: '用电流表有无示数与电压表示数组合判断故障类型。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-dyn-faraday',
        title: '法拉第与电流的实验室语言',
        body: '法拉第在电解实验中发现电流与物质变化成正比的定律，并提出电荷载体概念；这让「电流表读数」成为可定量、可复现的物理测量。',
        figureId: 'faraday'
      },
      {
        id: 'sn-dyn-maxwell',
        title: '麦克斯韦：从电路到场',
        body: '麦克斯韦把电流与变化的电场统一到场方程中，说明电路规律是更普遍的电磁场规律在准静态下的近似。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-dyn-lagrange',
        title: '网络方程的分析视角',
        body: '拉格朗日用分析方程统一力学系统；同理，多节点电路可用节点电压法线性求解，滑片电阻作为参数改变方程系数。',
        figureId: 'lagrange'
      }
    ],
    limitingCase: {
      title: '理想电表极限：电压表内阻 R_V→∞、电流表内阻 R_A→0',
      parameterLabel: '电表内阻理想化：R_V→∞，R_A→0',
      fromEquation: 'I=\\frac{U}{R_1+R_2},\\qquad U_1=\\frac{R_1}{R_1+R_2}U',
      toEquation: 'R_V\\to\\infty,\\ R_A\\to 0\\ \\Rightarrow\\ \\text{电压表不分流、电流表不分压}',
      explanation:
        '初中把电压表视为断路、电流表视为导线，正是电表理想极限；故障时电压表能读出电源电压 U，是因为 R_V 远大于 R2，几乎全部电压降在电压表上。若考虑电表内阻，需要把它们并入 R1/R2 重新计算分压。'
    },
    l3Frontier:
      '动态电路与故障诊断本质上是线性电阻网络：节点电压法/网孔法与基尔霍夫定律给出一组线性方程，SPICE 等仿真器用改进节点分析（MNA）求解大规模非线性器件网络。真实故障诊断还要处理接触电阻、灯丝电阻温度系数、短路电弧与漏电保护（RCD）的动作阈值；2024—2026 年的智能配电与新能源车电池管理系统（BMS）通过电压/电流采样与绝缘监测，在线识别断路、短路与微短路，把中学的「电表示数判故障」升级为实时状态估计与安全保护。',
    l3References: [
      {
        citation: 'Luigi Galvani, De viribus electricitatis in motu musculari commentarius',
        year: '1791',
        insight: '通过蛙腿实验发现动物电流现象，开启电生理与持续电流研究。'
      },
      {
        citation: 'Georg Simon Ohm, Die galvanische Kette, mathematisch bearbeitet',
        year: '1827',
        insight: '以数学形式给出电流与电压、电阻的比例关系，奠定电路计算基础。'
      },
      {
        citation: 'James Clerk Maxwell, A Treatise on Electricity and Magnetism',
        year: '1873',
        insight: '把直流电路纳入统一的电磁场理论框架，揭示电路定律的场论来源。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '九年级全一册 · 欧姆定律与动态电路',
    modelTypeTag: '中考压轴模型 · 动态电路与故障',
    plainSummary:
      '先认电路：灯泡 R₁ 与滑动变阻器 R₂ 串联，电流表测总电流，电压表并在 R₁ 两端测 U₁。滑片使 R₂ 增大→总电阻增大→电流 I=U/(R₁+R₂) 减小→U₁=IR₁ 减小、U₂=U−U₁ 增大；断路看「电流表为 0、电压表接近电源电压」，短路看「电压表为 0、电流表有示数」。',
    livingFormula: {
      id: 'lf-dynamic-circuit',
      name: '串联动态电路活公式',
      primaryLatex: dynamicCircuitPrimaryLatex,
      conditionBadge: '串联电路 · 电源电压恒定 · 电压表并在 R₁ 两端 · 纯电阻',
      symbols: [
        {
          key: 'U',
          latex: 'U',
          name: '电源电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '电源正负极间电压，取正值；串联电路总电压',
          examPitfall: 'U 是电源总电压，不等于某个电阻两端电压；故障时电压表示数接近 U，是判断断路的关键。',
          canvasTargetHint: '电路左上角电源符号与 U 读数'
        },
        {
          key: 'I',
          latex: 'I',
          name: '串联电路电流（电流表示数）',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '沿闭合回路大小处处相等，取正值',
          examPitfall: '串联电流处处相等；滑片阻值增大时电流减小，不能把变化趋势反过来说。',
          canvasTargetHint: '电流表 A 指针、I 读数与回路流动点'
        },
        {
          key: 'R1',
          latex: 'R_1',
          name: '灯泡电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '灯泡电阻，取正值；初中按定值电阻处理',
          examPitfall: 'R₁ 两端的电压 U₁=IR₁ 由电压表测量；灯泡实际功率由 P₁=I²R₁ 决定，不只看电压表。',
          canvasTargetHint: '灯泡符号、亮度光晕、R₁ 标签与滑块'
        },
        {
          key: 'R2',
          latex: 'R_2',
          name: '滑动变阻器接入电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '滑片接入电路的电阻，取正值；画布用滑片位置表示',
          examPitfall: '滑片移动时先看接入的是哪一段电阻：R₂ 增大总电阻增大、电流减小；不要想当然认为亮度变亮。',
          canvasTargetHint: '滑动变阻器方框、滑片箭头与 R₂ 读数'
        },
        {
          key: 'U1',
          latex: 'U_1',
          name: '灯泡两端电压（电压表示数）',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '与 R₁ 并联的电压表示数，取正值',
          examPitfall: '电压表测的是 R₁ 两端电压而非电源电压；正常时 U₁<U，只有 R₁ 断路时 U₁ 接近 U。',
          canvasTargetHint: '并联在 R₁ 两端的电压表 V 指针与 U₁ 读数'
        },
        {
          key: 'U2',
          latex: 'U_2',
          name: '滑动变阻器两端电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '串联分压 U₂=U−U₁，取正值',
          examPitfall: 'U₁ 与 U₂ 此消彼长，但它们的和始终等于电源电压 U（正常串联时）。',
          canvasTargetHint: '底部读数区的 U₂ 电压读数'
        },
        {
          key: 'Rtot',
          latex: 'R_{\\text{总}}',
          name: '串联总电阻',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'R总=R₁+R₂，取正值；断路时记为∞',
          examPitfall: '串联总电阻等于各电阻之和；断路总电阻趋于无穷，电流为零。',
          canvasTargetHint: '底部 R总 读数与电路状态'
        },
        {
          key: 'fault',
          latex: '\\mathrm{fault}',
          name: '故障模式',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=正常；1=R₁ 断路；2=R₁ 短路（画布离散切换）',
          examPitfall: 'fault=1 与 fault=2 的电表示数完全不同，答题必须按题目给出的故障现象反推故障类型。',
          canvasTargetHint: '顶部故障横幅与断路/短路虚线标记'
        }
      ],
      derivationChain: [
        {
          id: 'dyn-step-1',
          title: '串联总电阻与电流',
          latex: `${symTex('Rtot', 'neutral', 'R_{\\text{总}}')} = ${symTex('R1', 'neutral', 'R_1')} + ${symTex('R2', 'neutral', 'R_2')},\\qquad ${symTex('I', 'field', 'I')} = \\frac{${symTex('U', 'energy', 'U')}}{${symTex('R1', 'neutral', 'R_1')} + ${symTex('R2', 'neutral', 'R_2')}}`,
          condition: '开关闭合、电路正常串联、忽略导线与电表内阻',
          cueWords: ['求电流', '电流表示数', '总电阻'],
          explanation: '先求串联总电阻，再用欧姆定律 I=U/R总 求电流；串联电路电流处处相等。'
        },
        {
          id: 'dyn-step-2',
          parentId: 'dyn-step-1',
          title: '由欧姆定律求各部分电压',
          latex: `${symTex('U1', 'energy', 'U_1')} = ${symTex('I', 'field', 'I')}${symTex('R1', 'neutral', 'R_1')} = \\frac{${symTex('U', 'energy', 'U')}${symTex('R1', 'neutral', 'R_1')}}{${symTex('R1', 'neutral', 'R_1')} + ${symTex('R2', 'neutral', 'R_2')}},\\qquad ${symTex('U2', 'energy', 'U_2')} = ${symTex('U', 'energy', 'U')} - ${symTex('U1', 'energy', 'U_1')}`,
          condition: '正常串联；电压表并联在 R₁ 两端测 U₁',
          cueWords: ['求电压表示数', '分压', 'U1 和 U2'],
          explanation: '用 U₁=IR₁ 求灯泡电压，再用串联电压规律 U₂=U−U₁ 求变阻器电压。'
        },
        {
          id: 'dyn-step-3',
          parentId: 'dyn-step-1',
          title: '滑片移动的动态因果链',
          latex: `${symTex('R2', 'neutral', 'R_2')}\\uparrow\\ \\Rightarrow\\ ${symTex('Rtot', 'neutral', 'R_{\\text{总}}')}\\uparrow\\ \\Rightarrow\\ ${symTex('I', 'field', 'I')} = \\frac{${symTex('U', 'energy', 'U')}}{${symTex('Rtot', 'neutral', 'R_{\\text{总}}')}}\\downarrow\\ \\Rightarrow\\ ${symTex('U1', 'energy', 'U_1')}\\downarrow,\\ ${symTex('U2', 'energy', 'U_2')}\\uparrow`,
          condition: '滑片使 R₂ 增大、电源电压 U 不变；灯泡电阻 R₁ 视为不变',
          cueWords: ['滑片移动', '变暗', '变亮', '动态分析'],
          explanation: '按「局部电阻→总电阻→总电流→局部电压」的顺序分析：R₂ 增大，总电阻增大，电流减小，U₁ 减小，灯变暗，U₂ 增大。'
        },
        {
          id: 'dyn-step-4',
          parentId: 'dyn-step-2',
          title: '断路与短路故障判据',
          latex: `${symTex('fault', 'neutral', '\\mathrm{fault}')}=1:\\ ${symTex('I', 'field', 'I')}=0,\\ ${symTex('U1', 'energy', 'U_1')}=${symTex('U', 'energy', 'U')};\\qquad ${symTex('fault', 'neutral', '\\mathrm{fault}')}=2:\\ ${symTex('U1', 'energy', 'U_1')}=0,\\ ${symTex('I', 'field', 'I')}=\\frac{${symTex('U', 'energy', 'U')}}{${symTex('R2', 'neutral', 'R_2')}},\\ ${symTex('U2', 'energy', 'U_2')}=${symTex('U', 'energy', 'U')}`,
          condition: '理想电压表内阻无穷大、电流表内阻为零；故障只发生在 R₁',
          cueWords: ['断路', '短路', '故障判断', '电表示数异常'],
          explanation: 'R₁ 断路时电路无电流，电压表与电源串联示数接近 U；R₁ 短路时电压表被短接为 0，电流只由 R₂ 决定。'
        }
      ],
      causalRules: [
        {
          paramKey: 'U',
          effects: { U: 'up', I: 'up', U1: 'up', U2: 'up', Rtot: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'U 增大：正常串联（或 R₁ 短路）时总电阻不变，I、U₁、U₂ 同比例增大；R₁ 断路时 I=0、U₁=U 也随 U 增大到电源电压。'
              : 'U 减小：正常串联时 I、U₁、U₂ 同比例减小；断路时电压表示数随电源电压减小。'
        },
        {
          paramKey: 'R1',
          effects: { R1: 'up', Rtot: 'up', I: 'down', U1: 'up', U2: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? 'R₁ 增大（正常串联）：总电阻增大、电流 I 减小，但 R₁ 分得电压比例变大，U₁ 增大、U₂ 减小；灯泡实际功率可能先增后减。'
              : 'R₁ 减小：总电阻减小、电流 I 增大，U₁ 减小、U₂ 增大；若 R₁ 减到 0 即变成短路，U₁=0、I=U/R₂。'
        },
        {
          paramKey: 'R2',
          effects: { R2: 'up', Rtot: 'up', I: 'down', U1: 'down', U2: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'R₂ 增大：滑片使接入电阻变大，总电阻增大，电流 I 减小，U₁=IR₁ 减小、U₂=U−U₁ 增大，灯泡变暗，电压表示数变小。'
              : 'R₂ 减小：总电阻减小，电流 I 增大，U₁ 增大、U₂ 减小，灯泡变亮，电压表示数变大。'
        },
        {
          paramKey: 'fault',
          effects: { fault: 'up', I: 'down', U1: 'up', U2: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? 'fault 增大（0→1 断路）：电流 I→0，电压表示数 U₁→U（接近电源电压），U₂→0；再看 1→2 短路时转为 I=U/R₂、U₁=0、U₂=U。'
              : 'fault 减小（短路→断路→正常，或 1→0 恢复）：电流表与电压表示数按故障类型切换，核心是看「电流表示数」与「电压表示数」的组合。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '画等效电路，认表测谁',
        detail: '把电压表看成断路、电流表看成导线，画出串联等效电路；确认电压表并在 R₁ 两端测 U₁、电流表测总电流 I，再标出已知 U、R₁、R₂。'
      },
      {
        step: '02',
        title: '按因果链分析滑片',
        detail: '滑片移动改变 R₂：R₂↑→R总↑→I=U/R总↓→U₁=IR₁↓→U₂=U−U₁↑；反之亦然。再用灯泡实际功率 P₁=I²R₁ 判断亮暗变化。'
      },
      {
        step: '03',
        title: '用示数组合判故障',
        detail: '电流表为 0 且电压表示数接近电源电压→与电压表并联的 R₁ 断路；电流表有示数且电压表为 0→R₁ 短路；若电流表、电压表都无示数→变阻器 R₂ 或电源支路断路。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-dyn-1',
        symbolKey: 'U1',
        title: '把电压表示数当成电源电压',
        detail: '电压表并在 R₁ 两端，正常时 U₁=IR₁<U；只有 R₁ 断路时，电压表串联接入，因内阻极大才示数接近 U。'
      },
      {
        id: 'pf-dyn-2',
        symbolKey: 'R2',
        title: '滑片阻值变大却判断成灯变亮',
        detail: '滑片使接入电阻 R₂ 增大→总电阻增大→电流减小→灯泡实际功率 P₁=I²R₁ 减小→灯变暗；先看接入电路的是哪一段电阻。'
      },
      {
        id: 'pf-dyn-3',
        symbolKey: 'fault',
        title: '断路与短路现象颠倒',
        detail: '断路：电流表无示数，电压表（并联在断点两端）有示数接近电源电压；短路：电压表被短接示数为 0，电流表仍有示数且由剩余电阻决定。'
      },
      {
        id: 'pf-dyn-4',
        symbolKey: 'I',
        title: '忘记量程、正负接线柱和电路状态',
        detail: '电表要选合适量程、电流从正接线柱流入；连接电路时开关断开，闭合前滑片置于阻值最大处；灯泡电阻随温度变化，题目明确按定值电阻时才可视为不变。'
      }
    ],
    variants: [
      {
        id: 'var-dyn-normal',
        title: '变式 1：正常串联电路的示数',
        sourceTag: '中考基础高频',
        prompt:
          '电源电压 U=6 V，灯泡 R₁=10 Ω 与滑动变阻器 R₂=20 Ω 串联，电压表并联在 R₁ 两端，电流表测总电流。求电流表示数 I、电压表示数 U₁ 与 R₂ 两端电压 U₂。',
        options: [
          'I=0.2 A，U₁=2 V，U₂=4 V',
          'I=0.2 A，U₁=4 V，U₂=2 V',
          'I=0.3 A，U₁=3 V，U₂=3 V',
          'I=0.6 A，U₁=6 V，U₂=0 V'
        ],
        correctIndex: 0,
        solution:
          'R总=R₁+R₂=10+20=30 Ω；I=U/R总=6/30=0.2 A；U₁=IR₁=0.2×10=2 V；U₂=U−U₁=4 V（或 IR₂=4 V）。',
        canvasPreset: { U: 6, R1: 10, R2: 20, fault: 0 },
        presetLabel: 'U=6 V, R₁=10 Ω, R₂=20 Ω, fault=0（正常）'
      },
      {
        id: 'var-dyn-open',
        title: '变式 2：R₁ 断路故障判断',
        sourceTag: '故障诊断高频',
        prompt:
          '在 U=6 V、R₁=10 Ω、R₂=20 Ω 的串联电路中，闭合开关后电流表示数为 0，电压表示数为 6 V（接近电源电压）。若故障只发生在 R₁，判断故障类型并说明原因。',
        options: [
          'R₁ 断路：电路无电流，电压表与电源串联，因内阻很大示数接近 U',
          'R₁ 短路：电压表被短接，示数应为 0',
          'R₂ 短路：电流表应有 0.6 A 示数',
          '电源短路：电流表会被烧坏且电压表示数为 0'
        ],
        correctIndex: 0,
        solution:
          '电流表示数为 0 说明电路某处断开；电压表并在 R₁ 两端却有接近 6 V 的示数，说明电压表两接线柱通过电源连通、断点在 R₁ 处，所以是 R₁ 断路。',
        canvasPreset: { U: 6, R1: 10, R2: 20, fault: 1 },
        presetLabel: 'U=6 V, R₁=10 Ω, R₂=20 Ω, fault=1（R₁ 断路）'
      },
      {
        id: 'var-dyn-short',
        title: '变式 3：R₁ 短路时的示数',
        sourceTag: '故障诊断变式',
        prompt:
          '电源电压 U=6 V，R₁=10 Ω 与 R₂=20 Ω 串联，电压表并在 R₁ 两端。若灯泡 R₁ 发生短路，求电流表示数 I 与电压表示数 U₁。',
        options: [
          'I=0.3 A，U₁=0 V',
          'I=0.2 A，U₁=2 V',
          'I=0 A，U₁=6 V',
          'I=0.6 A，U₁=0 V'
        ],
        correctIndex: 0,
        solution:
          'R₁ 短路后接入电路的只有 R₂=20 Ω，I=U/R₂=6/20=0.3 A；电压表并联在短路的 R₁ 两端，被导线短接，示数 U₁=0 V。',
        canvasPreset: { U: 6, R1: 10, R2: 20, fault: 2 },
        presetLabel: 'U=6 V, R₁=10 Ω, R₂=20 Ω, fault=2（R₁ 短路）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '九年级全一册 第十七章 欧姆定律（动态电路与故障分析）',
        requirement: 'core',
        note: '在串联分压与欧姆定律之后安排滑片动态与断路/短路判断，衔接第十八章电功率。'
      },
      'junior-hk': {
        included: true,
        book: '九年级全一册 第十六章 探究电路（欧姆定律与动态电路）',
        requirement: 'core',
        note: '沪科版先串并联电流电压规律，再以滑动变阻器滑片变化分析动态电路与故障。'
      },
      'junior-sk': {
        included: true,
        book: '九年级上册 第14章 欧姆定律（动态电路与电路故障）',
        requirement: 'core',
        note: '苏科版把电流表电压表测量电阻与欧姆定律放九上，动态故障题常结合九下电功率复习。'
      },
      'junior-bnu': {
        included: true,
        book: '九年级全一册 第十二章 欧姆定律',
        requirement: 'core',
        note: '北师大版以欧姆定律为核心，动态电路滑片问题与电压表并联位置判断是高频题型。'
      },
      'junior-jk': {
        included: true,
        book: '九年级上册 第5章 欧姆定律',
        requirement: 'core',
        note: '教科版用探究电流与电压电阻关系引入欧姆定律，故障诊断以实验现象反推。'
      },
      'junior-hy': {
        included: true,
        book: '九年级上册 第14章 探究欧姆定律',
        requirement: 'core',
        note: '沪粤版把伏安法测电阻与欧姆定律动态分析编入第14章，家庭电路故障在九下第18章延伸。'
      }
    },
    defaultBookSummary: '初中人教版九年级全一册第十七章；其余五套均在九年级上册/全一册的电学章节，仅章序与分册不同'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 3：阿基米德浮力原理与液面升降
 * Canvas 参数：rhoObj / rhoLiq / V / depth
 * onHoverSymbol：Fb / G / rho / Vdis
 * ------------------------------------------------------------------ */

const BUOYANCY_LEVEL_ATOM: KnowledgeAtom = {
  id: 'buoyancy-level',
  code: 'LAG-JR-03',
  title: '阿基米德浮力原理与液面升降',
  enTitle: 'Archimedes Buoyancy & Liquid Level Rise',
  era: 'ancient',
  domain: 'mechanics-action',
  year: -250,
  yearLabel: '约前 250',
  figureIds: ['archimedes', 'mozi', 'galileo'],
  labId: 'buoyancy-level',
  labKind: '2d',
  params: [
    {
      key: 'rhoObj',
      label: '物体密度 ρ物',
      symbolKey: 'rho',
      role: 'neutral',
      min: 100,
      max: 3000,
      step: 50,
      defaultValue: 800,
      unit: 'kg/m³',
      digits: 0
    },
    {
      key: 'rhoLiq',
      label: '液体密度 ρ液',
      symbolKey: 'rho',
      role: 'neutral',
      min: 500,
      max: 2000,
      step: 50,
      defaultValue: 1000,
      unit: 'kg/m³',
      digits: 0
    },
    {
      key: 'V',
      label: '物体体积 V',
      symbolKey: 'V',
      role: 'neutral',
      min: 20,
      max: 800,
      step: 10,
      defaultValue: 200,
      unit: 'cm³',
      digits: 0
    },
    {
      key: 'depth',
      label: '原液面深度 h₀',
      symbolKey: 'depth',
      role: 'kinematics',
      min: 6,
      max: 30,
      step: 1,
      defaultValue: 14,
      unit: 'cm',
      digits: 0
    }
  ],
  prerequisites: ['density', 'liquid-pressure', 'two-force-balance'],
  leadsTo: ['floating-conditions', 'submarines'],
  planetA: {
    l0WonderCaption:
      '把一块木头按进水里，一松手它就浮起来；把同样大小的铁块放进去，它却沉到底——决定沉浮的不是「轻重」而是密度，而浮力永远等于排开的那部分液体的重量。',
    l0PlayPrompt: '拖一拖物体密度 ρ物、液体密度 ρ液与体积 V，看物体是漂浮、悬浮还是沉底，以及液面上升 Δh 怎么变。',
    l1StoryTitle: '阿基米德的浴缸与曹冲称象的浮力智慧',
    l1Narrative:
      '相传叙拉古国王让金匠打造金冠，怀疑掺了银子，便请阿基米德鉴定。阿基米德在浴缸里看到身体浸入使水溢出，领悟到浮力与排开液体的体积有关，兴奋地喊出「Eureka!」，并在《论浮体》中给出阿基米德原理：浸在液体中的物体受到向上的浮力，大小等于它排开液体所受的重力。中国三国时期曹冲称象「以舟载象，刻其水痕，称物以载」，同样利用浮力与排水体积的关系。今天造船、潜艇、热气球与密度计都在使用同一条原理。',
    l2University:
      '浮力来源于液体对物体上下表面的压强差：深度 h 处压强 p=ρg h，若柱体上下表面面积 S、高度 L，则下表面压强比上表面大 ρgL，压力差 F浮=ρgLS=ρgV排，即阿基米德原理。浮沉条件由密度决定：ρ物<ρ液 时物体漂浮，部分浸入且有 V排=(ρ物/ρ液)V、F浮=G；ρ物=ρ液 时悬浮，V排=V、F浮=G；ρ物>ρ液 时下沉（沉底后受支持力 N=G−F浮，V排=V）。液面升降问题中，柱形容器底面积 S 时排开液体使液面上升 Δh=V排/S；无论物体形状如何，只要 V排 相同，液面升高相同。真实液体可压缩、存在表面张力与密度分层，深潜器还要考虑外壳压缩与海水密度随温度盐度变化。',
    l2Equations: [
      {
        label: '阿基米德原理',
        latex: 'F_{\\text{浮}}=\\rho_{\\text{液}}gV_{\\text{排}}=G_{\\text{排}}',
        note: 'V排 用 m³、ρ液 用 kg/m³、g 用 N/kg，单位必须统一为国际单位。'
      },
      {
        label: '重力与密度关系',
        latex: 'G=mg=\\rho_{\\text{物}}gV',
        note: 'G 由物体自身密度和体积决定，与液体密度无关。'
      },
      {
        label: '浮沉条件',
        latex: '\\rho_{\\text{物}}<\\rho_{\\text{液}}\\Rightarrow\\text{漂浮},\\quad \\rho_{\\text{物}}=\\rho_{\\text{液}}\\Rightarrow\\text{悬浮},\\quad \\rho_{\\text{物}}>\\rho_{\\text{液}}\\Rightarrow\\text{沉底}',
        note: '漂浮 F浮=G 且 V排<V；悬浮/沉底 V排=V（沉底还受支持力）。'
      },
      {
        label: '液面升高量',
        latex: '\\Delta h=\\frac{V_{\\text{排}}}{S}',
        note: '适用于柱形容器（截面积 S 不变）；V排 相同则液面升高相同。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-buoy-archimedes',
        title: '《论浮体》与浴缸传说',
        body: '阿基米德在《论浮体》中给出浮力与排液重量的定量关系，传说中浴缸溢水帮他想到用排水体积比较金冠与纯金的密度。',
        figureId: 'archimedes'
      },
      {
        id: 'sn-buoy-mozi',
        title: '《墨经》中的浮力观察',
        body: '《墨经》以「形之大，其沉浅也，说在衡」讨论物体大小与沉浮的关系，体现中国古代对浮力与平衡的经验观察。',
        figureId: 'mozi'
      },
      {
        id: 'sn-buoy-galileo',
        title: '伽利略的浮体辩论',
        body: '伽利略 1612 年在《关于水中浮体的对话》中反驳「物体因形状而沉浮」的说法，强调密度比较与阿基米德原理的统一解释。',
        figureId: 'galileo'
      }
    ],
    limitingCase: {
      title: '不可压缩极限：深度 h→∞ 时 F浮=ρ液gV排 不变',
      parameterLabel: '浸没深度 h→∞（忽略液体可压缩性与 g 变化）',
      fromEquation: 'F_{\\text{浮}}(h)=\\rho_{\\text{液}}(h)\\,g(h)\\,V_{\\text{排}}(h)',
      toEquation: 'F_{\\text{浮}}=\\rho_{\\text{液}}gV_{\\text{排}}=\\text{常数}',
      explanation:
        '同一液体中，完全浸没物体的浮力只取决于液体密度、g 与排开体积，与浸入深度无关——因为上下表面压强同时增大、压强差不变。真实深海液体略有压缩、g 随深度近似不变，潜器浮力变化主要来自海水密度与壳体压缩。'
    },
    l3Frontier:
      '浮力是流体静力学与压力梯度的宏观表现：在连续介质力学中，F浮=∮p n dS 等于排开流体的重量（阿基米德原理），而在加速参考系或微重力环境下有效浮力消失，只剩下表面张力、热毛细与马兰戈尼对流。2020 年「奋斗者」号万米海试与 2024—2026 年深海科考装备需精确控制压载、密度跃层与中性浮力；在空间站微重力流体实验与 3D 打印中，阿基米德原理失效，工程师改用离心、声操控与表面张力约束液体。',
    l3References: [
      {
        citation: 'Archimedes, On Floating Bodies',
        year: '0250 BC',
        insight: '给出浮力等于排开液体重量与浮体平衡的几何证明。'
      },
      {
        citation: 'Galileo Galilei, Discourse on Floating Bodies',
        year: '1612',
        insight: '以密度与阿基米德原理解释物体沉浮，反驳形状决定论。'
      },
      {
        citation: '中国载人深潜「奋斗者」号万米海试',
        year: '2020',
        insight: '验证万米深海装备浮力配平、压载与中性浮力控制。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '八年级下册 · 浮力',
    modelTypeTag: '中考压轴模型 · 浮力与液面变化',
    plainSummary:
      '先比密度判沉浮：ρ物<ρ液 漂浮（F浮=G，V排=(ρ物/ρ液)V），ρ物=ρ液 悬浮，ρ物>ρ液 沉底（V排=V）；再用 F浮=ρ液gV排 求浮力，液面升高看 Δh=V排/S。',
    livingFormula: {
      id: 'lf-buoyancy-level',
      name: '阿基米德浮力与液面升降活公式',
      primaryLatex: buoyancyPrimaryLatex,
      conditionBadge: '静止液体 · 物体浸在液体中 · 柱形容器底面积 S · 不计表面张力',
      symbols: [
        {
          key: 'Fb',
          latex: 'F_{\\text{浮}}',
          name: '浮力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向上为正，大小 F浮=ρ液gV排',
          examPitfall: '浮力只与 ρ液 和 V排 有关，与物体密度、深度、形状无关；漂浮时 F浮=G 但 V排<V。',
          canvasTargetHint: '物体中心竖直向上的蓝色浮力箭头 F浮'
        },
        {
          key: 'G',
          latex: 'G',
          name: '物体重力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向下为正，G=mg=ρ物gV',
          examPitfall: 'G 由物体自身密度与体积决定，与液体密度无关；不要把 G 与 F浮 混淆。',
          canvasTargetHint: '物体中心竖直向下的重力箭头 G'
        },
        {
          key: 'rho',
          latex: '\\rho_{\\text{液}}',
          name: '密度（ρ液 液体 / ρ物 物体）',
          unit: 'kg/m³',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: 'ρ液 为液体密度、ρ物 为物体密度；画布同一悬停键 rho 同时对应两者',
          examPitfall: '沉浮比较的是 ρ物 与 ρ液（同种单位）；1 g/cm³=1.0×10³ kg/m³，ρ水=1000 kg/m³。',
          canvasTargetHint: '容器上方 ρ液/ρ物 密度标签与两个密度滑块'
        },
        {
          key: 'Vdis',
          latex: 'V_{\\text{排}}',
          name: '排开液体的体积',
          unit: 'cm³',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '漂浮时 V排=(ρ物/ρ液)V；浸没（悬浮/沉底）时 V排=V',
          examPitfall: '漂浮时 V排≠V物，只有浸没才是 V排=V；代入 F浮=ρ液gV排 前要换算成 m³。',
          canvasTargetHint: '物体浸入部分与液面升高 Δh 标尺、V排 读数'
        },
        {
          key: 'V',
          latex: 'V',
          name: '物体总体积',
          unit: 'cm³',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '物体体积，V>0；1 cm³=1×10⁻⁶ m³',
          examPitfall: 'V 是物体总体积不是 V排；漂浮时 V排=V·ρ物/ρ液，不能把 V 直接代入 F浮。',
          canvasTargetHint: '物体大小/体积与 V 滑块'
        },
        {
          key: 'depth',
          latex: 'h_0',
          name: '原液面深度',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '放入物体前容器内液面到容器底的深度',
          examPitfall: 'depth 是原液面基准；液面升高量 Δh 只由 V排/S 决定，与 depth 无关。',
          canvasTargetHint: '容器左侧原液面虚线与深度基准'
        },
        {
          key: 'deltaH',
          latex: '\\Delta h',
          name: '液面升高量',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '放入物体后液面相对原液面的上升量，Δh=V排/S',
          examPitfall: 'Δh 是液面上升量不是物体浸入深度；柱形容器才可直接用 Δh=V排/S。',
          canvasTargetHint: '容器右侧 Δh 双箭头与液面升高读数'
        },
        {
          key: 'S',
          latex: 'S',
          name: '容器底面积',
          unit: 'cm²',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '直壁柱形容器的横截面积，画布固定 S=200 cm²',
          examPitfall: '只有当容器是柱形（上下截面积相同）时 Δh=V排/S 才成立；截面变化时需分段计算。',
          canvasTargetHint: '容器内底面积与 Δh 换算关系'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力加速度（重力常数）',
          unit: 'N/kg',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '画布取 g=10 N/kg；题目给 9.8 时按题目取值',
          examPitfall: 'kg/m³ 与 cm³ 混用时必须先把体积换成 m³，否则浮力会差 10⁶ 倍。',
          canvasTargetHint: '底部浮力/重力读数以及 g=10 N/kg 换算'
        }
      ],
      derivationChain: [
        {
          id: 'buoy-step-1',
          title: '比较密度判断沉浮状态',
          latex: `${symTex('rho', 'neutral', '\\rho_{\\text{物}}')} < ${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}\\Rightarrow\\text{漂浮};\\quad ${symTex('rho', 'neutral', '\\rho_{\\text{物}}')} = ${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}\\Rightarrow\\text{悬浮};\\quad ${symTex('rho', 'neutral', '\\rho_{\\text{物}}')} > ${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}\\Rightarrow\\text{沉底}`,
          condition: '物体由静止放入液体，液体密度均匀、物体不溶于液体',
          cueWords: ['判断沉浮', '漂浮还是沉底', '密度比较'],
          explanation: '把物体密度与液体密度比较即可判断状态；漂浮时部分浸入，悬浮/沉底时全部浸没。'
        },
        {
          id: 'buoy-step-2',
          parentId: 'buoy-step-1',
          title: '求排开液体的体积 V排',
          latex: `${symTex('Vdis', 'neutral', 'V_{\\text{排}}')} = \\begin{cases} ${symTex('V', 'neutral', 'V')}, & \\text{浸没（悬浮/沉底）}\\\\[2pt] \\dfrac{${symTex('rho', 'neutral', '\\rho_{\\text{物}}')}}{${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}}${symTex('V', 'neutral', 'V')}, & \\text{漂浮}\\ (${symTex('Fb', 'force', 'F_{\\text{浮}}')}=${symTex('G', 'force', 'G')}) \\end{cases}`,
          condition: '漂浮时由 F浮=G 推出 ρ液gV排=ρ物gV；浸没时 V排=V',
          cueWords: ['求 V排', '排开体积', '漂浮浸入体积'],
          explanation: '先按状态确定 V排：浸没全部排开，漂浮只排开与物重相等的那部分液体。'
        },
        {
          id: 'buoy-step-3',
          parentId: 'buoy-step-2',
          title: '用阿基米德原理求浮力与重力',
          latex: `${symTex('Fb', 'force', 'F_{\\text{浮}}')} = ${symTex('rho', 'neutral', '\\rho_{\\text{液}}')}\\,${symTex('g', 'acceleration', 'g')}\\,${symTex('Vdis', 'neutral', 'V_{\\text{排}}')},\\qquad ${symTex('G', 'force', 'G')} = ${symTex('rho', 'neutral', '\\rho_{\\text{物}}')}\\,${symTex('g', 'acceleration', 'g')}\\,${symTex('V', 'neutral', 'V')}`,
          condition: 'V 与 V排 统一换算为 m³，ρ 用 kg/m³，g 用 N/kg',
          cueWords: ['求浮力', '求重力', '阿基米德原理'],
          explanation: 'F浮 只由液体密度和 V排 决定；G 只由物体密度和 V 决定，两者分别算清再比较。'
        },
        {
          id: 'buoy-step-4',
          parentId: 'buoy-step-2',
          title: '求液面升高量 Δh',
          latex: `${symTex('deltaH', 'kinematics', '\\Delta h')} = \\frac{${symTex('Vdis', 'neutral', 'V_{\\text{排}}')}}{${symTex('S', 'neutral', 'S')}},\\qquad ${symTex('depth', 'kinematics', 'h_0')} \\to ${symTex('depth', 'kinematics', 'h_0')} + ${symTex('deltaH', 'kinematics', '\\Delta h')}`,
          condition: '直壁柱形容器、横截面积 S 不变、液体不溢出',
          cueWords: ['液面上升多少', 'Δh', '液面变化'],
          explanation: '物体排开的液体体积把液面「垫高」Δh=V排/S；与物体形状、原液面深度无关。'
        }
      ],
      causalRules: [
        {
          paramKey: 'rhoObj',
          effects: { rho: 'up', G: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'ρ物 增大：G=ρ物gV 增大。漂浮阶段 V排=(ρ物/ρ液)V 随 ρ物 增大，F浮 与 Δh 增大；到 ρ物=ρ液 完全浸没后，再增大 ρ物 则沉底，V排=V、F浮=ρ液gV 不再增大而 G 继续增大。'
              : 'ρ物 减小：G 减小；漂浮时 V排 与 Δh 随 ρ物 减小，F浮=G 也减小；若原为沉底且 ρ物 降到 ρ液 以下则会浮起。'
        },
        {
          paramKey: 'rhoLiq',
          effects: { rho: 'up', Vdis: 'down', deltaH: 'down', Fb: 'invariant', G: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'ρ液 增大：漂浮时 F浮=G 不变、G 不变，但 V排=Vρ物/ρ液 减小，液面升高 Δh=V排/S 变小；若原为沉底，ρ液 增大会使 F浮=ρ液gV 增大，直到漂浮。'
              : 'ρ液 减小：漂浮时 V排 增大、Δh 增大，F浮=G 不变；若 ρ液 减到小于 ρ物 则物体沉底，V排=V，F浮=ρ液gV 变小。'
        },
        {
          paramKey: 'V',
          effects: { V: 'up', G: 'up', Vdis: 'up', Fb: 'up', deltaH: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'V 增大：重量 G=ρ物gV、排液体积 V排（漂浮按比例、浸没全排）同时增大，F浮 与液面升高 Δh=V排/S 都增大。'
              : 'V 减小：G、V排、F浮 与 Δh 都成比例减小；漂浮/沉底的密度判据不变。'
        },
        {
          paramKey: 'depth',
          effects: { depth: 'up', Fb: 'invariant', G: 'invariant', Vdis: 'invariant', deltaH: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'depth 增大：只抬高原液面基准，物体密度、排开体积 V排 与浮力 F浮=ρ液gV排 都不变，液面升高量 Δh 也不变（浮力与深度无关）。'
              : 'depth 减小：只降低原液面基准，V排、F浮 与 Δh 均保持原值。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '先判沉浮状态',
        detail: '比较 ρ物 与 ρ液：ρ物<ρ液 漂浮（V排=Vρ物/ρ液，F浮=G）；ρ物=ρ液 悬浮（V排=V，F浮=G）；ρ物>ρ液 沉底（V排=V，F浮=ρ液gV<G，还受支持力）。'
      },
      {
        step: '02',
        title: '定 V排 再算浮力',
        detail: '先把 cm³ 换算成 m³（1 cm³=10⁻⁶ m³）；用 V排 代入 F浮=ρ液gV排，用 V 代入 G=ρ物gV，分清「排开的液体重」与「物体自身的重」。'
      },
      {
        step: '03',
        title: '液面升降用 Δh=V排/S',
        detail: '柱形容器放入物体后液面升高 Δh=V排/S：看物体排开多少液体就抬高多少体积；同一容器中 Δh 与 V排 成正比，与物体形状、原液面深度无关。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-buoy-1',
        symbolKey: 'Vdis',
        title: '把物体体积 V 当成排开体积 V排',
        detail: '只有浸没（悬浮、沉底）时 V排=V；漂浮时 V排=(ρ物/ρ液)V<V，常见于木块、轮船与密度计题型。'
      },
      {
        id: 'pf-buoy-2',
        symbolKey: 'rho',
        title: '以为浮力随深度增大',
        detail: '阿基米德原理 F浮=ρ液gV排 中不含深度；完全浸没后继续下沉，V排 不变、浮力不变，只是液体压强增大。'
      },
      {
        id: 'pf-buoy-3',
        symbolKey: 'g',
        title: '单位没有统一到国际单位',
        detail: 'ρ 用 kg/m³、V 用 m³ 才能得到 N；若 V 给的是 cm³ 必须乘 10⁻⁶，ρ 给的是 g/cm³ 必须乘 10³。'
      },
      {
        id: 'pf-buoy-4',
        symbolKey: 'S',
        title: '非柱形容器硬套 Δh=V排/S',
        detail: 'Δh=V排/S 只适用于直壁柱形容器；若容器上宽/上窄或液体溢出，需用实际横截面积或判断溢出体积。'
      }
    ],
    variants: [
      {
        id: 'var-buoy-float',
        title: '变式 1：木块漂浮时的浮力与液面升高',
        sourceTag: '中考浮力高频',
        prompt:
          '柱形容器底面积 S=200 cm²，装水 ρ液=1000 kg/m³，液体原深 h₀=14 cm。把体积 V=200 cm³、密度 ρ物=800 kg/m³ 的木块放入水中（g=10 N/kg）。求状态、浮力、V排 与液面升高 Δh。',
        options: [
          '漂浮，F浮=1.6 N，V排=160 cm³，Δh=0.8 cm',
          '沉底，F浮=2.0 N，V排=200 cm³，Δh=1.0 cm',
          '悬浮，F浮=1.6 N，V排=200 cm³，Δh=1.0 cm',
          '漂浮，F浮=2.0 N，V排=200 cm³，Δh=1.0 cm'
        ],
        correctIndex: 0,
        solution:
          'ρ物=800<ρ液=1000，木块漂浮，F浮=G=ρ物gV=800×200×10⁻⁶×10=1.6 N；V排=Vρ物/ρ液=200×0.8=160 cm³；Δh=V排/S=160/200=0.8 cm。',
        canvasPreset: { rhoObj: 800, rhoLiq: 1000, V: 200, depth: 14 },
        presetLabel: 'ρ物=800 kg/m³, ρ液=1000 kg/m³, V=200 cm³, h₀=14 cm'
      },
      {
        id: 'var-buoy-sink',
        title: '变式 2：铁块沉底时的浮力与液面升高',
        sourceTag: '密度判据变式',
        prompt:
          '同上容器 S=200 cm²、水 ρ液=1000 kg/m³。把体积 V=200 cm³、密度 ρ物=1200 kg/m³ 的物块放入水中（g=10 N/kg）。求状态、浮力、V排 与液面升高 Δh。',
        options: [
          '沉底，F浮=2.0 N，V排=200 cm³，Δh=1.0 cm',
          '漂浮，F浮=2.4 N，V排=240 cm³，Δh=1.2 cm',
          '悬浮，F浮=2.4 N，V排=200 cm³，Δh=1.0 cm',
          '沉底，F浮=1.6 N，V排=160 cm³，Δh=0.8 cm'
        ],
        correctIndex: 0,
        solution:
          'ρ物=1200>ρ液=1000，物块沉底，V排=V=200 cm³；F浮=ρ液gV排=1000×200×10⁻⁶×10=2.0 N<G=2.4 N；Δh=200/200=1.0 cm。',
        canvasPreset: { rhoObj: 1200, rhoLiq: 1000, V: 200, depth: 14 },
        presetLabel: 'ρ物=1200 kg/m³, ρ液=1000 kg/m³, V=200 cm³, h₀=14 cm'
      },
      {
        id: 'var-buoy-suspend',
        title: '变式 3：密度相等时的悬浮',
        sourceTag: '临界状态变式',
        prompt:
          '体积 V=200 cm³、密度 ρ物=1000 kg/m³ 的物块放入 ρ液=1000 kg/m³ 的水中，容器底面积 S=200 cm²（g=10 N/kg）。求物块状态、浮力与液面升高 Δh。',
        options: [
          '悬浮，F浮=2.0 N，V排=200 cm³，Δh=1.0 cm',
          '漂浮，F浮=1.6 N，V排=160 cm³，Δh=0.8 cm',
          '沉底，F浮=1.6 N，V排=160 cm³，Δh=0.8 cm',
          '漂浮，F浮=2.0 N，V排=200 cm³，Δh=0.8 cm'
        ],
        correctIndex: 0,
        solution:
          'ρ物=ρ液=1000 kg/m³，物块悬浮，完全浸没 V排=V=200 cm³；F浮=G=ρ物gV=2.0 N；Δh=200/200=1.0 cm。',
        canvasPreset: { rhoObj: 1000, rhoLiq: 1000, V: 200, depth: 14 },
        presetLabel: 'ρ物=1000 kg/m³, ρ液=1000 kg/m³, V=200 cm³, h₀=14 cm'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级下册 第十章 浮力',
        requirement: 'core',
        note: '阿基米德原理与浮沉条件是中考压强浮力综合命题核心，液面升降常与柱形容器结合。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第9章 浮力',
        requirement: 'core',
        note: '沪科版先密度压强后浮力，浮力实验探究与液面变化模型配套。'
      },
      'junior-sk': {
        included: true,
        book: '八年级下册 第9章 压强和浮力',
        requirement: 'core',
        note: '苏科版将压强与浮力合章，浮沉条件与液面升降是本章压轴。'
      },
      'junior-jk': {
        included: true,
        book: '八年级下册 第10章 流体的力现象',
        requirement: 'core',
        note: '教科版以流体的力现象统整浮力，阿基米德原理与浮沉应用并重。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级下册 第8章 压强与浮力',
        requirement: 'core',
        note: '北师大版把压强与浮力合为第8章，浮力液面升降与密度计原理常考。'
      },
      'junior-hy': {
        included: true,
        book: '八年级下册 第9章 浮力与升力',
        requirement: 'core',
        note: '沪粤版在八下讲浮力与升力，浮沉条件与国产大飞机/潜艇情境结合。'
      }
    },
    defaultBookSummary: '初中人教版八年级下册第十章；其余五套均在八年级下册/全一册，压强与浮力或合章或分章'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 4：滑轮组绕绳段数与机械效率
 * Canvas 参数：G / G0 / n / h
 * onHoverSymbol：F / G / n / eta / s
 * ------------------------------------------------------------------ */

const PULLEY_LEVER_ATOM: KnowledgeAtom = {
  id: 'pulley-lever',
  code: 'LAG-JR-04',
  title: '滑轮组绕绳段数与机械效率',
  enTitle: 'Pulley System: Rope Segments & Mechanical Efficiency',
  era: 'ancient',
  domain: 'mechanics-action',
  year: -250,
  yearLabel: '约前 3 世纪',
  figureIds: ['mozi', 'archimedes', 'newton'],
  labId: 'pulley-lever',
  labKind: '2d',
  params: [
    {
      key: 'G',
      label: '物重 G',
      symbolKey: 'G',
      role: 'force',
      min: 0.5,
      max: 50,
      step: 0.5,
      defaultValue: 4,
      unit: 'N',
      digits: 1
    },
    {
      key: 'G0',
      label: '动滑轮重 G₀',
      symbolKey: 'G0',
      role: 'force',
      min: 0,
      max: 20,
      step: 0.5,
      defaultValue: 1,
      unit: 'N',
      digits: 1
    },
    {
      key: 'n',
      label: '承重绳段数 n',
      symbolKey: 'n',
      role: 'neutral',
      min: 1,
      max: 5,
      step: 1,
      defaultValue: 3,
      unit: '段',
      digits: 0
    },
    {
      key: 'h',
      label: '物体上升高度 h',
      symbolKey: 'h',
      role: 'kinematics',
      min: 0.1,
      max: 3,
      step: 0.1,
      defaultValue: 1,
      unit: 'm',
      digits: 1
    }
  ],
  prerequisites: ['lever-balance', 'work-power', 'force-balance'],
  leadsTo: ['mechanical-efficiency', 'energy-conversion'],
  planetA: {
    l0WonderCaption:
      '旗杆顶上的定滑轮只是把「向上拉」改成「向下拉」，并不省力；把动滑轮和定滑轮组合起来，绳子绕过几段，拉力就变成物体总重量的几分之一——但绳子要多拉好几倍长。',
    l0PlayPrompt:
      '拖一拖重物 G、动滑轮重 G₀、绳段数 n 与高度 h，看拉力 F、绳端距离 s 和机械效率 η 怎么变。',
    l1StoryTitle: '墨子与阿基米德的杠杆，到现代起重机',
    l1Narrative:
      '《墨经》最早记录杠杆平衡的观察：「衡，加重于其一旁，必捶，权重相若也。」古希腊阿基米德在《论平面图形的平衡》中用几何证明杠杆原理，并留下「给我一个支点，我就能撬动地球」的名言。后来人们把定滑轮、动滑轮组合成滑轮组：定滑轮改变力的方向，动滑轮省力但费距离，绕绳段数 n 决定拉力与绳端位移。工业革命以来的起重机、电梯与大型船闸，都建立在功的原理与机械效率的计算之上。',
    l2University:
      '杠杆平衡条件为 F1L1=F2L2（或力矩代数和为零），定滑轮可视为等臂杠杆（不省力只改向）；动滑轮可视为动力臂为阻力臂两倍的杠杆，理想时省一半力但绳端多走一倍距离。由 n 段绳子承重的滑轮组，物体上升 h 时绳端移动 s=nh，不计绳重与摩擦时拉力 F=(G+G0)/n，有用功 W有=Gh、总功 W总=Fs=(G+G0)h，机械效率 η=W有/W总=G/(G+G0)。注意效率由有用功占总功的比例决定，与功率、速度无关；提升更重的物体可提高 η，增加动滑轮重或摩擦会降低 η。若考虑绳重、摩擦，F 需由实验或受力平衡测定，η<G/(G+G0)。杠杆与滑轮组都遵循虚功原理/功的原理：省力必然费距离，任何机械不能省功。',
    l2Equations: [
      {
        label: '杠杆平衡条件',
        latex: 'F_1L_1=F_2L_2',
        note: '力臂是支点到力的作用线的垂直距离，不是支点到作用点的距离。'
      },
      {
        label: '滑轮组力与距离',
        latex: 'F=\\frac{G+G_0}{n},\\qquad s=nh',
        note: '不计绳重与摩擦；n 为承担物重（含动滑轮）的绳段数。'
      },
      {
        label: '有用功、总功与机械效率',
        latex: 'W_{\\text{有}}=Gh,\\quad W_{\\text{总}}=Fs,\\quad \\eta=\\frac{W_{\\text{有}}}{W_{\\text{总}}}=\\frac{G}{G+G_0}',
        note: 'η 无量纲，常写百分数；理想条件下与提升高度 h、绳段数 n 无关。'
      },
      {
        label: '实际滑轮组效率',
        latex: '\\eta_{\\text{实}}=\\frac{Gh}{Fs}<\\frac{G}{G+G_0}',
        note: '考虑绳重与摩擦时实际拉力更大、效率更低。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-pulley-mozi',
        title: '《墨经》的杠杆条目',
        body: '《墨经》以「本」「标」「权」「重」描述杠杆两端，已经触及力与力臂的乘积关系，是中国古代机械知识的代表。',
        figureId: 'mozi'
      },
      {
        id: 'sn-pulley-archimedes',
        title: '阿基米德的杠杆证明',
        body: '阿基米德在《论平面图形的平衡》中以公理化方式证明杠杆平衡条件，并设计滑轮组拖拽船只的装置，展示省力与费距离的交换。',
        figureId: 'archimedes'
      },
      {
        id: 'sn-pulley-newton',
        title: '功的原理与能量守恒',
        body: '牛顿力学建立后，人们认识到力×位移给出的功在理想机械中守恒；省力机械增加距离，任何机械都不能凭空创造能量。',
        figureId: 'newton'
      }
    ],
    limitingCase: {
      title: '理想机械极限：G₀→0、摩擦→0 时 η→100%',
      parameterLabel: '动滑轮重 G₀→0、绳重与摩擦→0',
      fromEquation: '\\eta=\\frac{G}{G+G_0},\\qquad F=\\frac{G+G_0}{n}',
      toEquation: '\\eta\\to 100\\%,\\qquad F\\to\\frac{G}{n},\\quad s=nh',
      explanation:
        '当动滑轮重、绳重与摩擦都可忽略时，额外功为零，机械效率趋近 100%，拉力恰好等于物重的 1/n；但绳端距离仍是物体上升高度的 n 倍，功的原理 s×F=h×G 仍成立。'
    },
    l3Frontier:
      '杠杆与滑轮组是约束力学的入门模型：用广义坐标表示系统位形，虚功原理给出平衡条件，拉格朗日乘子对应约束力，机械效率则是理想可逆功与实际功之比（热力学第二定律也限制着任何做功机械的效率上限）。现代工程中，塔式起重机、港口岸桥与仿生机械臂把多级滑轮、齿轮减速与液压/电驱耦合，需同时优化承载力、速度、能耗与疲劳寿命；2024—2026 年的智能工地与柔性机器人还在研究轻量化滑轮绳驱、力控与能量回收，把「省力—费距离—效率」的三角关系推进到可控、可测的新阶段。',
    l3References: [
      {
        citation: '《墨子·经下》《经说下》有关杠杆的记载',
        year: '0300 BC',
        insight: '最早记录杠杆两端重量与距离关系的中国科技文献之一。'
      },
      {
        citation: 'Archimedes, On the Equilibrium of Planes',
        year: '0250 BC',
        insight: '以几何与公理证明杠杆平衡条件，奠定静力学基础。'
      },
      {
        citation: 'Isaac Newton, Philosophiae Naturalis Principia Mathematica',
        year: '1687',
        insight: '力学定律与功的原理为机械效率的定量分析提供基础。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '八年级下册 · 简单机械与机械效率',
    modelTypeTag: '中考高频模型 · 滑轮组',
    plainSummary:
      '先数承担物重的绳段数 n：绳端移动距离 s=nh；不计绳重与摩擦时拉力 F=(G+G₀)/n，有用功 W有=Gh、总功 W总=Fs=(G+G₀)h，机械效率 η=W有/W总=G/(G+G₀)——η 与绕绳段数 n、提升高度 h 无关。',
    livingFormula: {
      id: 'lf-pulley-lever',
      name: '滑轮组机械效率活公式',
      primaryLatex: pulleyPrimaryLatex,
      conditionBadge: '竖直提升 · 不计绳重与摩擦 · 动滑轮重 G₀ 计入额外功',
      symbols: [
        {
          key: 'G',
          latex: 'G',
          name: '物重（被提升物体的重力）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向下为正，G=mg',
          examPitfall: '题目若给质量 m，要先乘 g 得 G；物重越大有用功占比越高、机械效率越大。',
          canvasTargetHint: '重物方块上的重力箭头 G 与 G 滑块'
        },
        {
          key: 'G0',
          latex: 'G_0',
          name: '动滑轮重（含挂钩）',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '竖直向下为正；不计绳重摩擦时是额外功的唯一来源',
          examPitfall: 'G₀ 是动滑轮的重力，不是定滑轮重；定滑轮不随物体上升，理想情况下不做额外功。',
          canvasTargetHint: '动滑轮组块/挂钩与 G₀ 滑块'
        },
        {
          key: 'n',
          latex: 'n',
          name: '承担物重的绳段数',
          unit: '段',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '与动滑轮相连、承担物重的绳段数，n=1…5',
          examPitfall: 'n 是承担物重的绳段数，不是滑轮总个数；与定滑轮相连的绳段和自由端不计入 n。',
          canvasTargetHint: '动滑轮组上方的 n 段绳索标注与 n 滑块'
        },
        {
          key: 'h',
          latex: 'h',
          name: '物体上升高度',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '竖直上升距离，h>0',
          examPitfall: 'h 是物体上升高度，不是绳端移动距离 s；h 增大时 W有、W总 同比例增大，η 不变。',
          canvasTargetHint: '重物拉升动画与上升高度 h 标尺'
        },
        {
          key: 'F',
          latex: 'F',
          name: '自由端拉力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '沿绳自由端向下拉，取大小 F=(G+G₀)/n',
          examPitfall: '不计绳重和摩擦才用 F=(G+G₀)/n；实际滑轮组还要克服绳重与摩擦，F 更大。',
          canvasTargetHint: '绳自由端向下的拉力箭头 F 与 F 读数'
        },
        {
          key: 'eta',
          latex: '\\eta',
          name: '机械效率',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'η=W有/W总<1，常写成百分数；不计绳重摩擦 η=G/(G+G₀)',
          examPitfall: 'η 是比值无单位；不计绳重摩擦时 η 与 n、h 无关，不要以为绳子段数越多效率越高。',
          canvasTargetHint: '底部 η 读数与 W有/W总 能量关系'
        },
        {
          key: 's',
          latex: 's',
          name: '绳自由端移动距离',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '与物体上升对应，s=n h',
          examPitfall: 's 是绳端移动距离，s=nh 只适用于 n 段绳承担物重的滑轮组；不要与 h 混淆。',
          canvasTargetHint: '绳端位移标尺与 s=nh 读数'
        },
        {
          key: 'Wuse',
          latex: 'W_{\\text{有}}',
          name: '有用功',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '对重物做的功 W有=Gh，取正值',
          examPitfall: '有用功是 Gh，不是 Fs；动滑轮重对应的额外功 W额=G₀h。',
          canvasTargetHint: '重物提升对应的有用功读数'
        },
        {
          key: 'Wtot',
          latex: 'W_{\\text{总}}',
          name: '总功',
          unit: 'J',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '拉力做的功 W总=Fs，取正值；W总=W有+W额',
          examPitfall: 'W总=Fs 永远成立；不计绳重摩擦时 W总=(G+G₀)h，若计摩擦则需用实验测得的 F。',
          canvasTargetHint: '底部 W总 读数与拉力做功能量块'
        }
      ],
      derivationChain: [
        {
          id: 'pulley-step-1',
          title: '数绳段 n 并写位移关系',
          latex: `${symTex('s', 'kinematics', 's')} = ${symTex('n', 'neutral', 'n')}\\,${symTex('h', 'kinematics', 'h')}`,
          condition: '承担物重的绳子有 n 段，物体上升 h，绳端自由端移动 s',
          cueWords: ['绕绳段数', '绳端移动距离', '省力费距离'],
          explanation: '每段承重绳都要缩短 h，因此自由端被拉出 s=nh；动滑轮由 n 段绳吊着。'
        },
        {
          id: 'pulley-step-2',
          parentId: 'pulley-step-1',
          title: '由受力平衡求拉力 F',
          latex: `${symTex('F', 'force', 'F')} = \\frac{${symTex('G', 'force', 'G')} + ${symTex('G0', 'force', 'G_0')}}{${symTex('n', 'neutral', 'n')}}`,
          condition: '不计绳重与摩擦，动滑轮与重物一起匀速上升',
          cueWords: ['求拉力', '绳子自由端拉力', 'F 多大'],
          explanation: 'n 段绳共同承担物重 G 与动滑轮重 G₀，匀速时每段绳拉力相等，故 F=(G+G₀)/n。'
        },
        {
          id: 'pulley-step-3',
          parentId: 'pulley-step-2',
          title: '求有用功与总功',
          latex: `${symTex('Wuse', 'energy', 'W_{\\text{有}}')} = ${symTex('G', 'force', 'G')}\\,${symTex('h', 'kinematics', 'h')},\\qquad ${symTex('Wtot', 'energy', 'W_{\\text{总}}')} = ${symTex('F', 'force', 'F')}\\,${symTex('s', 'kinematics', 's')} = (${symTex('G', 'force', 'G')} + ${symTex('G0', 'force', 'G_0')})\\,${symTex('h', 'kinematics', 'h')}`,
          condition: '不计绳重与摩擦；有用功是提升重物做的功，总功是拉力做的功',
          cueWords: ['有用功', '总功', '额外功'],
          explanation: 'W有=Gh；把 s=nh 与 F=(G+G₀)/n 代入 W总=Fs 得 W总=(G+G₀)h，额外功 W额=G₀h。'
        },
        {
          id: 'pulley-step-4',
          parentId: 'pulley-step-3',
          title: '求机械效率 η',
          latex: `${symTex('eta', 'energy', '\\eta')} = \\frac{${symTex('Wuse', 'energy', 'W_{\\text{有}}')}}{${symTex('Wtot', 'energy', 'W_{\\text{总}}')}} = \\frac{${symTex('G', 'force', 'G')}\\,${symTex('h', 'kinematics', 'h')}}{(${symTex('G', 'force', 'G')} + ${symTex('G0', 'force', 'G_0')})\\,${symTex('h', 'kinematics', 'h')}} = \\frac{${symTex('G', 'force', 'G')}}{${symTex('G', 'force', 'G')} + ${symTex('G0', 'force', 'G_0')}}`,
          condition: '不计绳重与摩擦；若考虑摩擦/绳重，实际 η 更小，需用实测 F 算 η=Gh/(Fs)',
          cueWords: ['机械效率', '效率计算', 'η'],
          explanation: 'h 约去后 η 只取决于 G 与 G₀，与 n、h 无关；实际机械效率总小于 1。'
        }
      ],
      causalRules: [
        {
          paramKey: 'G',
          effects: { G: 'up', F: 'up', Wuse: 'up', Wtot: 'up', eta: 'up', s: 'invariant', h: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'G 增大：物重增大，有用功 W有=Gh 与总功 W总=(G+G₀)h 都增大，比值 η=G/(G+G₀) 增大；拉力 F=(G+G₀)/n 也增大，s 不变。'
              : 'G 减小：W有、W总、F 都减小，机械效率 η=G/(G+G₀) 减小；绳端距离 s 不变。'
        },
        {
          paramKey: 'G0',
          effects: { G0: 'up', F: 'up', Wtot: 'up', eta: 'down', Wuse: 'invariant', s: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'G₀ 增大：动滑轮更重，额外功增大，总功 W总 增大、拉力 F=(G+G₀)/n 增大，有用功 W有 不变，机械效率 η=G/(G+G₀) 降低。'
              : 'G₀ 减小：额外功减小，F 与 W总 减小，有用功不变，机械效率 η 提高，极限 G₀→0 时 η→100%。'
        },
        {
          paramKey: 'n',
          effects: { n: 'up', F: 'down', s: 'up', eta: 'invariant', Wuse: 'invariant', Wtot: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'n 增大：承担物重的绳段增多，拉力 F=(G+G₀)/n 减小（更省力），但绳端距离 s=nh 变长（更费距离）；不计绳重摩擦时 W有、W总 与 η 均不变。'
              : 'n 减小：拉力 F 增大、绳端距离 s 变短；不计绳重摩擦时 W有、W总 与 η 不变。'
        },
        {
          paramKey: 'h',
          effects: { h: 'up', s: 'up', Wuse: 'up', Wtot: 'up', eta: 'invariant', F: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'h 增大：W有=Gh 与 W总=(G+G₀)h 同比例增大，s=nh 增大，拉力 F 与机械效率 η 不变（理想条件）。'
              : 'h 减小：W有、W总、s 同比例减小，F 与 η 不变。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '数与动滑轮相连的绳段 n',
        detail: '从动滑轮向上数承担物重的绳段数 n（绕过动滑轮的段数），得到 s=nh；定滑轮只改变方向，不省力也不计入 n。'
      },
      {
        step: '02',
        title: '用 F=(G+G₀)/n 求拉力',
        detail: '明确题设是否「不计绳重与摩擦」：若不计，F=(G+G₀)/n、s=nh；若计摩擦或绳重，F 只能由实验/题给条件求，且 η=Gh/(Fs) 小于理论值。'
      },
      {
        step: '03',
        title: '区分有用功与总功求效率',
        detail: 'W有=Gh 是针对重物做的功，W总=Fs 是拉力做的功，η=W有/W总；不计绳重摩擦时 η=G/(G+G₀)，与 n、h 无关。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-pulley-1',
        symbolKey: 'n',
        title: '绳段数 n 多数或少数',
        detail: 'n 是承担物重的绳段数（与动滑轮相连的段数），不是滑轮个数；定滑轮与动滑轮之间的连接方式决定 n，自由端段数是否承重看绳子是否直接兜住动滑轮。'
      },
      {
        id: 'pf-pulley-2',
        symbolKey: 's',
        title: '把 h 当作 s，或以为 n 越大越省功',
        detail: 's=nh，n 段绳省力但绳端多走 n 倍距离，W总=Fs=(G+G₀)h 几乎不变；任何机械都不能省功。'
      },
      {
        id: 'pf-pulley-3',
        symbolKey: 'eta',
        title: '以为绳子段数越多机械效率越高',
        detail: '不计绳重与摩擦时 η=G/(G+G₀) 与 n、h 无关；只有实际中额外摩擦/绳重变化时才改变。'
      },
      {
        id: 'pf-pulley-4',
        symbolKey: 'G0',
        title: '把定滑轮重算进额外功',
        detail: '定滑轮固定不动，不随物体上升，理想情况下不做额外功；额外功来自动滑轮重 G₀、绳重与摩擦。'
      }
    ],
    variants: [
      {
        id: 'var-pulley-basic',
        title: '变式 1：三股绳滑轮组求拉力与效率',
        sourceTag: '中考基础高频',
        prompt:
          '用 n=3 段的滑轮组匀速提升 G=4 N 的物体，动滑轮重 G₀=1 N，物体上升 h=1 m，不计绳重与摩擦。求拉力 F、绳端距离 s、有用功 W有、总功 W总 与机械效率 η。',
        options: [
          'F≈1.67 N，s=3 m，W有=4 J，W总=5 J，η=80%',
          'F≈1.67 N，s=1 m，W有=4 J，W总=4 J，η=100%',
          'F=5 N，s=3 m，W有=4 J，W总=15 J，η≈26.7%',
          'F≈1.67 N，s=3 m，W有=5 J，W总=4 J，η=80%'
        ],
        correctIndex: 0,
        solution:
          'F=(G+G₀)/n=(4+1)/3≈1.67 N；s=nh=3×1=3 m；W有=Gh=4×1=4 J；W总=Fs=5 J（也等于 (G+G₀)h=5×1）；η=W有/W总=4/5=80%。',
        canvasPreset: { G: 4, G0: 1, n: 3, h: 1 },
        presetLabel: 'G=4 N, G₀=1 N, n=3 段, h=1 m'
      },
      {
        id: 'var-pulley-two',
        title: '变式 2：两股绳提升更重物体',
        sourceTag: '变量控制变式',
        prompt:
          '用 n=2 段的滑轮组把 G=9 N 的物体匀速提升 h=0.5 m，动滑轮重 G₀=1 N，不计绳重与摩擦。求拉力 F、绳端距离 s 与机械效率 η。',
        options: [
          'F=5 N，s=1 m，η=90%',
          'F=5 N，s=0.5 m，η=90%',
          'F=4.5 N，s=1 m，η=90%',
          'F=5 N，s=1 m，η=50%'
        ],
        correctIndex: 0,
        solution:
          'F=(G+G₀)/n=(9+1)/2=5 N；s=nh=2×0.5=1 m；W有=Gh=4.5 J，W总=Fs=5 J；η=4.5/5=90%（也等于 G/(G+G₀)=9/10）。',
        canvasPreset: { G: 9, G0: 1, n: 2, h: 0.5 },
        presetLabel: 'G=9 N, G₀=1 N, n=2 段, h=0.5 m'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级下册 第十一章 功和机械能、第十二章 简单机械',
        requirement: 'core',
        note: '杠杆平衡条件、滑轮组与机械效率在八下连续学习，探究杠杆平衡条件为必做实验。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第10章 机械与人、第11章 简单机械',
        requirement: 'core',
        note: '沪科版把功与机械能、简单机械连续编排，滑轮组绕绳与效率计算是重点。'
      },
      'junior-sk': {
        included: true,
        book: '九年级上册 第11章 简单机械和功',
        requirement: 'core',
        note: '苏科版把简单机械与功、机械效率整体移到九上第11章，与九上第12章机械能衔接。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级下册 第9章 机械和功',
        requirement: 'core',
        note: '北师大版第9章「机械和功」以探究使用机械是否省功为主线，杠杆滑轮与效率合并。'
      },
      'junior-jk': {
        included: true,
        book: '八年级下册 第11章 机械与功',
        requirement: 'core',
        note: '教科版八下第11章先杠杆滑轮后功和机械效率，机械能放在第12章。'
      },
      'junior-hy': {
        included: true,
        book: '八年级下册 第6章 杠杆滑轮；九年级上册 第11章 功与机械能',
        requirement: 'core',
        note: '沪粤版跨册拆分：杠杆滑轮在八下第6章，功、功率与机械效率在九上第11章，转学复习需跨册对齐。'
      }
    },
    defaultBookSummary: '初中人教版八年级下册第十二章（配第十一章功和机械能）；苏科、沪粤把功与机械效率放到九年级上册'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 5：欧姆定律与电功率极值
 * Canvas 参数：U / r0 / R
 * onHoverSymbol：P / U / I / R
 * ------------------------------------------------------------------ */

const OHMS_POWER_ATOM: KnowledgeAtom = {
  id: 'ohms-power',
  code: 'LAG-JR-05',
  title: '欧姆定律与电功率极值',
  enTitle: 'Ohm’s Law & Maximum Power Transfer',
  era: 'classical-gold',
  domain: 'field-em-optics',
  year: 1827,
  yearLabel: '1827',
  figureIds: ['faraday', 'maxwell', 'euler'],
  labId: 'ohms-power',
  labKind: '2d',
  params: [
    {
      key: 'U',
      label: '电源电压 U',
      symbolKey: 'U',
      role: 'energy',
      min: 1,
      max: 24,
      step: 0.5,
      defaultValue: 6,
      unit: 'V',
      digits: 1
    },
    {
      key: 'r0',
      label: '固定电阻（内阻）r₀',
      symbolKey: 'r0',
      role: 'neutral',
      min: 0.2,
      max: 12,
      step: 0.2,
      defaultValue: 2,
      unit: 'Ω',
      digits: 1
    },
    {
      key: 'R',
      label: '可变电阻 R',
      symbolKey: 'R',
      role: 'neutral',
      min: 0.1,
      max: 40,
      step: 0.1,
      defaultValue: 4,
      unit: 'Ω',
      digits: 1
    }
  ],
  prerequisites: ['ohms-law', 'series-parallel-circuit', 'electric-power'],
  leadsTo: ['joule-law', 'household-circuit'],
  planetA: {
    l0WonderCaption:
      '灯丝一热就发光，导线却几乎不发热；同样是电流，为什么有的地方亮、有的地方只微微暖？电流通过电阻时把电能变成内能，功率 P=I²R 正是这场「能量交换」的快慢。',
    l0PlayPrompt:
      '拖一拖电源电压 U、固定电阻 r₀ 与可变电阻 R，看 I、U_R 和 P 如何变化，并找到 P 最大时的 R=r₀ 极值点。',
    l1StoryTitle: '从伽伐尼、伏打的电流，到欧姆定律与焦耳热',
    l1Narrative:
      '1791 年伽伐尼用蛙腿实验发现生物电现象，1800 年伏打发明电堆提供稳定电流，电学研究从此可以定量。1827 年欧姆发表《伽伐尼电路的数学研究》，给出 I=U/R 的定量规律；1841 年焦耳用实验测定电流通过导体产生的热量与 I²Rt 成正比，后来总结为焦耳定律。据此电功率 P=UI=I²R=U²/R 成为设计电器、分析电路与估算耗电的基础。今天手机充电、电热器和电动机的能耗管理，都是这条从电流到能量的链条在工程上的直接延续。',
    l2University:
      '对纯电阻电路，欧姆定律 I=U/R 与电功率定义 P=UI 给出 P=I²R=U²/R，电能 W=UIt。串联电路电流相等、分压与电阻成正比；并联电路电压相等、分流与电阻成反比。当电源电压 U 与电源内阻（或等效固定电阻）r₀ 串联、外接可变电阻 R 时，I=U/(R+r₀)，R 两端电压 U_R=UR/(R+r₀)，R 消耗功率 P=I²R=U²R/(R+r₀)²。用均值不等式 (R−r₀)²≥0 可证：当 R=r₀ 时 P 取最大值 Pmax=U²/(4r₀)，此时 R 与 r₀ 各分得一半电压、电流为 U/(2r₀)；R<r₀ 时 P 随 R 增大而增大，R>r₀ 时随 R 增大而减小。这一结论在高中闭合电路欧姆定律中对应「外电阻等于内阻时输出功率最大」，初中拓展题常以定值电阻与滑动变阻器串联的形式出现。注意非纯电阻元件（电动机、电解槽）不能用 P=U²/R 或 Q=I²Rt 等同全部电功，电能还会转为机械能或化学能。',
    l2Equations: [
      {
        label: '欧姆定律',
        latex: 'I=\\frac{U}{R}',
        note: '纯电阻、温度不变条件下的电流与电压、电阻关系。'
      },
      {
        label: '电功率与电功',
        latex: 'P=UI=I^2R=\\frac{U^2}{R},\\qquad W=UIt',
        note: '纯电阻电路三式等价；非纯电阻只能用 P=UI。'
      },
      {
        label: '串联分压与并联分流',
        latex: '\\frac{U_1}{U_2}=\\frac{R_1}{R_2},\\qquad \\frac{I_1}{I_2}=\\frac{R_2}{R_1}',
        note: '串联电流相等、并联电压相等。'
      },
      {
        label: '功率极值',
        latex: 'P=\\frac{U^2R}{(R+r_0)^2}\\le\\frac{U^2}{4r_0},\\qquad R=r_0\\text{ 时取等号}',
        note: 'R<r₀ 时增大 R 功率增大；R>r₀ 时增大 R 功率减小。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-ohm-faraday',
        title: '从电堆到电解：电流的发现',
        body: '伏打的电堆提供了稳定电流，法拉第随后用电解实验确认电流与物质变化的定量关系，电学与化学由此走向定量实验。',
        figureId: 'faraday'
      },
      {
        id: 'sn-ohm-maxwell',
        title: '电流与场的统一',
        body: '麦克斯韦把电流、电场与磁场写进同一方程组，说明欧姆定律是电磁场在导体中的准静态本构关系。',
        figureId: 'maxwell'
      },
      {
        id: 'sn-ohm-euler',
        title: '极值问题的数学眼光',
        body: '欧拉与拉格朗日发展的变分/分析方法告诉我们，物理极值常由结构对称性（R=r₀）与判别式、均值不等式刻画，而不是靠穷举。',
        figureId: 'euler'
      }
    ],
    limitingCase: {
      title: '外阻极值极限：R→0 与 R→∞ 时 P→0，R=r₀ 取最大',
      parameterLabel: '外电阻 R / 固定电阻 r₀ → 0 或 ∞',
      fromEquation: 'P=\\frac{U^2R}{(R+r_0)^2}',
      toEquation: 'R\\to 0:\\ P\\to 0;\\quad R\\to\\infty:\\ P\\to 0;\\quad P_{\\max}=\\frac{U^2}{4r_0}\\ (R=r_0)',
      explanation:
        'R→0 时外电阻相当于短路，虽然电流最大但 R 上电压趋近 0、P=U_R²/R→0（功率全耗在 r₀ 上）；R→∞ 时电流趋近 0，P→0。两端之间在 R=r₀ 处取得最大值 U²/(4r₀)，此时电源输出功率最大，但电源效率仅 50%（对应闭合电路欧姆定律中的最大输出功率条件）。'
    },
    l3Frontier:
      '欧姆定律的微观图景是电子在电场中漂移、与晶格碰撞产生焦耳热，宏观电阻由几何尺寸与电阻率决定 R=ρL/S；在纳米尺度，量子点接触、超导与二维材料会偏离欧姆定律，需要 Landauer–Büttiker 输运理论。电功率极值与最大功率传输定理是电子工程的基础：放大器阻抗匹配、无线充电线圈互感匹配、光伏最大功率点跟踪（MPPT）都在动态寻找最佳负载。2024—2026 年宽禁带半导体（GaN/SiC）快充与电池管理芯片，把能量转换效率、热管理与极值点搜索算法结合到毫秒级控制中。',
    l3References: [
      {
        citation: 'Luigi Galvani, De viribus electricitatis in motu musculari commentarius',
        year: '1791',
        insight: '发现生物电现象，推动持续电流与电化学研究。'
      },
      {
        citation: 'Georg Simon Ohm, Die galvanische Kette, mathematisch bearbeitet',
        year: '1827',
        insight: '系统给出电流、电压与电阻的定量规律，奠定电路计算基础。'
      },
      {
        citation: 'James Prescott Joule, On the Mechanical Equivalent of Heat（电流热效应实验）',
        year: '1840',
        insight: '测定电流通过导体产生的热量与 I²Rt 的关系，为能量守恒提供证据。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '九年级全一册 · 欧姆定律与电功率',
    modelTypeTag: '中考压轴模型 · 电功率极值',
    plainSummary:
      'U 与固定电阻 r₀ 串联可变电阻 R：电流 I=U/(R+r₀)，R 上电压 U_R=IR，功率 P=I²R=U²R/(R+r₀)²；当 R=r₀ 时 P 最大，Pmax=U²/(4r₀)——这就是滑动变阻器功率极值的核心结论。',
    livingFormula: {
      id: 'lf-ohms-power',
      name: '欧姆定律与电功率极值活公式',
      primaryLatex: ohmsPowerPrimaryLatex,
      conditionBadge: '纯电阻串联 · 电源电压 U 恒定 · 固定电阻 r₀ · 求 R 上功率极值',
      symbols: [
        {
          key: 'U',
          latex: 'U',
          name: '电源电压（总电压）',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '串联回路总电压，取正；题目中保持不变',
          examPitfall: 'U 是总电压不是 R 两端电压；R 两端电压是 U_R=UR/(R+r₀)。',
          canvasTargetHint: '左侧电路电源符号与 U 读数、U 滑块'
        },
        {
          key: 'r0',
          latex: 'r_0',
          name: '固定电阻（等效内阻）',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '与 R 串联的定值电阻/电源内阻，取正值',
          examPitfall: 'r₀ 是固定电阻或电源内阻，不是滑动变阻器；极值条件是 R=r₀ 而不是 R 越大越好。',
          canvasTargetHint: '左侧电路中的固定电阻 r₀ 与参数滑块'
        },
        {
          key: 'R',
          latex: 'R',
          name: '可变电阻（滑动变阻器接入阻值）',
          unit: 'Ω',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '外电路可变电阻，取正值；画布默认 4 Ω',
          examPitfall: 'R 的功率 P 不是单调变化：R<r₀ 时随 R 增大而增大，R>r₀ 时随 R 增大而减小。',
          canvasTargetHint: '左侧电路中的可变电阻 R、P-R 曲线工作点与 R 滑块'
        },
        {
          key: 'I',
          latex: 'I',
          name: '串联电流',
          unit: 'A',
          vectorType: 'scalar',
          role: 'field',
          signConvention: '回路电流，取正值；I=U/(R+r₀)',
          examPitfall: '串联电流随 R 增大而减小；计算功率时不能用 U/R（漏掉 r₀）。',
          canvasTargetHint: '回路电流箭头与 I 读数'
        },
        {
          key: 'UR',
          latex: 'U_R',
          name: '可变电阻两端电压',
          unit: 'V',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'R 两端电压，U_R=IR=UR/(R+r₀)',
          examPitfall: 'R 上电压随 R 增大而增大，但不会超过电源电压 U；P=U_R²/R 同样可算功率。',
          canvasTargetHint: '底部 U_R 读数与分压关系'
        },
        {
          key: 'P',
          latex: 'P',
          name: '可变电阻 R 消耗的电功率',
          unit: 'W',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: 'P=I²R=UI_R，取正值',
          examPitfall: 'P=UI 中的 U 必须是该电阻两端电压；求 R 的功率时 P=U²R/(R+r₀)²，不是 U²/R。',
          canvasTargetHint: 'P-R 曲线上的当前工作点与 P 读数'
        },
        {
          key: 'Pmax',
          latex: 'P_{\\max}',
          name: '可变电阻最大功率',
          unit: 'W',
          vectorType: 'scalar',
          role: 'energy',
          signConvention: '当 R=r₀ 时取得，Pmax=U²/(4r₀)',
          examPitfall: 'Pmax 只在 R=r₀ 时取到；若题目限制 R 的范围不含 r₀，最大值在区间端点取。',
          canvasTargetHint: 'P-R 曲线峰值点（虚线标 R=r₀）与 Pmax 读数'
        }
      ],
      derivationChain: [
        {
          id: 'ohm-step-1',
          title: '由串联欧姆定律求电流',
          latex: `${symTex('I', 'field', 'I')} = \\frac{${symTex('U', 'energy', 'U')}}{${symTex('R', 'neutral', 'R')} + ${symTex('r0', 'neutral', 'r_0')}}`,
          condition: '纯电阻串联电路，电源电压 U 与固定电阻 r₀ 不变',
          cueWords: ['求电流', '串联电流', '欧姆定律'],
          explanation: '总电阻为 R+r₀，欧姆定律给出电流 I=U/(R+r₀)。'
        },
        {
          id: 'ohm-step-2',
          parentId: 'ohm-step-1',
          title: '求可变电阻两端电压',
          latex: `${symTex('UR', 'energy', 'U_R')} = ${symTex('I', 'field', 'I')}${symTex('R', 'neutral', 'R')} = \\frac{${symTex('U', 'energy', 'U')}${symTex('R', 'neutral', 'R')}}{${symTex('R', 'neutral', 'R')} + ${symTex('r0', 'neutral', 'r_0')}}`,
          condition: 'R 两端电压由欧姆定律局部应用求得',
          cueWords: ['求电压', 'R 两端电压', '分压'],
          explanation: '串联分压：电阻越大分得电压越多，U_R=IR。'
        },
        {
          id: 'ohm-step-3',
          parentId: 'ohm-step-2',
          title: '写出 R 的电功率函数',
          latex: `${symTex('P', 'energy', 'P')} = ${symTex('I', 'field', 'I')}^{2}${symTex('R', 'neutral', 'R')} = \\frac{${symTex('U', 'energy', 'U')}^{2}${symTex('R', 'neutral', 'R')}}{(${symTex('R', 'neutral', 'R')} + ${symTex('r0', 'neutral', 'r_0')})^{2}}`,
          condition: '纯电阻电路 P=I²R=U_R²/R',
          cueWords: ['求电功率', 'R 的功率', '功率变化'],
          explanation: '把 I=U/(R+r₀) 代入 P=I²R，得到只含 R 的单变量函数。'
        },
        {
          id: 'ohm-step-4',
          parentId: 'ohm-step-3',
          title: '求极值：R=r₀ 时功率最大',
          latex: `${symTex('P', 'energy', 'P')} = \\frac{${symTex('U', 'energy', 'U')}^{2}}{\\dfrac{(${symTex('R', 'neutral', 'R')} - ${symTex('r0', 'neutral', 'r_0')})^{2}}{${symTex('R', 'neutral', 'R')}} + 4${symTex('r0', 'neutral', 'r_0')}}\\ \\le\\ ${symTex('Pmax', 'energy', 'P_{\\max}')} = \\frac{${symTex('U', 'energy', 'U')}^{2}}{4${symTex('r0', 'neutral', 'r_0')}}`,
          condition: '当且仅当 R=r₀ 时分母最小、P 取最大值；R 的范围包含 r₀ 时适用',
          cueWords: ['最大功率', '极值', '滑动变阻器功率最大'],
          explanation: '把分母配方成 (R−r₀)²/R+4r₀，因平方项非负，当 R=r₀ 时分母最小为 4r₀，故 Pmax=U²/(4r₀)。'
        }
      ],
      causalRules: [
        {
          paramKey: 'U',
          effects: { U: 'up', I: 'up', UR: 'up', P: 'up', Pmax: 'up' },
          summary: (direction) =>
            direction === 'up'
              ? 'U 增大：电流 I=U/(R+r₀) 增大，U_R=IR 与 P=I²R 分别按一次方、二次方增大，最大功率 Pmax=U²/(4r₀) 按二次方增大。'
              : 'U 减小：I、U_R 减小，P 与 Pmax 按二次方减小；极值条件 R=r₀ 不变。'
        },
        {
          paramKey: 'r0',
          effects: { r0: 'up', I: 'down', UR: 'down', P: 'down', Pmax: 'down' },
          summary: (direction) =>
            direction === 'up'
              ? 'r₀ 增大：固定电阻分压更多，I、U_R 与固定 R 上的功率 P 都减小，最大功率 Pmax=U²/(4r₀) 也减小；最佳匹配阻值 R=r₀ 增大。'
              : 'r₀ 减小：I、U_R 增大，R 上功率 P 增大，Pmax=U²/(4r₀) 增大；最佳匹配阻值 R=r₀ 减小。'
        },
        {
          paramKey: 'R',
          effects: { R: 'up', I: 'down', UR: 'up', Pmax: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'R 增大：电流 I 减小、R 两端电压 U_R 增大；R 的功率 P 先增后减——R<r₀ 时随 R 增大而增大，R=r₀ 时达最大 Pmax，R>r₀ 时随 R 增大而减小。'
              : 'R 减小：电流 I 增大、U_R 减小；R 的功率 P 在 R>r₀ 段随 R 减小而增大，过 R=r₀ 后进入 R<r₀ 段随 R 减小而减小。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '认电路：定值电阻与可变电阻串联',
        detail: '把电源与固定电阻 r₀ 看成串联整体，总电压 U；可变电阻 R 与 r₀ 串联，电流处处相等 I=U/(R+r₀)，R 两端电压 U_R=IR。'
      },
      {
        step: '02',
        title: '写功率函数并判断单调性',
        detail: 'P=I²R=U²R/(R+r₀)²；比较 R 与 r₀：R<r₀ 时增大 R 功率增大，R>r₀ 时增大 R 功率减小，不能只凭「电阻变大功率变小」下结论。'
      },
      {
        step: '03',
        title: '用 R=r₀ 求极值',
        detail: '当 R 可取到 r₀ 时，Pmax=U²/(4r₀)，此时 U_R=U/2、I=U/(2r₀)；若题目限制 R 的变化范围不含 r₀，最大值在离 r₀ 最近的端点取得。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-ohm-1',
        symbolKey: 'R',
        title: '认为 R 越大功率越大或越小',
        detail: 'P=U²R/(R+r₀)² 在 R=r₀ 处最大，两侧都减小；先看 R 与 r₀ 的大小关系，再判断功率随 R 的变化趋势。'
      },
      {
        id: 'pf-ohm-2',
        symbolKey: 'U',
        title: '把电源电压 U 当成 R 两端电压',
        detail: 'R 两端电压 U_R=UR/(R+r₀)，串联时 U_R<U；求 R 的功率要用 I²R 或 U_R²/R，不能直接代 U²/R。'
      },
      {
        id: 'pf-ohm-3',
        symbolKey: 'Pmax',
        title: '套 Pmax 公式时不检查 R 的范围',
        detail: 'Pmax=U²/(4r₀) 只在 R=r₀ 可取时成立；若滑动变阻器最大阻值小于 r₀，最大功率在最大阻值处取得，需用端点代入。'
      },
      {
        id: 'pf-ohm-4',
        symbolKey: 'I',
        title: '忽略灯泡电阻随温度变化与非纯电阻',
        detail: '初中测小灯泡电功率时灯丝电阻随温度显著变化，不能用定值电阻的 P-R 极值套用；电动机等非纯电阻中 W>Q，不能用 I²R 算全部电功率。'
      }
    ],
    variants: [
      {
        id: 'var-ohm-max',
        title: '变式 1：R=r₀ 时的最大功率',
        sourceTag: '中考电功率压轴',
        prompt:
          '电源电压 U=6 V，固定电阻 r₀=2 Ω 与可变电阻 R 串联。调节 R，求 R 消耗的最大功率 Pmax 及此时 R 的阻值。',
        options: [
          'R=2 Ω 时 Pmax=4.5 W',
          'R=4 Ω 时 Pmax=4.5 W',
          'R=2 Ω 时 Pmax=9 W',
          'R=0 Ω 时 Pmax=9 W'
        ],
        correctIndex: 0,
        solution:
          'P=U²R/(R+r₀)²，当 R=r₀=2 Ω 时取最大：I=U/(R+r₀)=6/4=1.5 A，Pmax=I²R=1.5²×2=4.5 W（也等于 U²/(4r₀)=36/8=4.5 W）。',
        canvasPreset: { U: 6, r0: 2, R: 2 },
        presetLabel: 'U=6 V, r₀=2 Ω, R=2 Ω'
      },
      {
        id: 'var-ohm-work',
        title: '变式 2：工作点 R>r₀ 的功率与趋势',
        sourceTag: '动态功率变式',
        prompt:
          '电源电压 U=6 V，r₀=2 Ω，可变电阻调至 R=4 Ω。求电流 I、R 消耗的功率 P，并判断继续增大 R 时 P 如何变化。',
        options: [
          'I=1 A，P=4 W；继续增大 R 时 P 变小',
          'I=1 A，P=4 W；继续增大 R 时 P 变大',
          'I=1.5 A，P=9 W；继续增大 R 时 P 变小',
          'I=0.5 A，P=1 W；继续增大 R 时 P 变大'
        ],
        correctIndex: 0,
        solution:
          'I=U/(R+r₀)=6/(4+2)=1 A；P=I²R=1²×4=4 W（或 U²R/(R+r₀)²=36×4/36=4 W）；因 R=4 Ω>r₀=2 Ω，处于曲线右侧下降段，继续增大 R 时 P 变小。',
        canvasPreset: { U: 6, r0: 2, R: 4 },
        presetLabel: 'U=6 V, r₀=2 Ω, R=4 Ω'
      },
      {
        id: 'var-ohm-symmetric',
        title: '变式 3：R<r₀ 的对称功率',
        sourceTag: '极值对称变式',
        prompt:
          '电源电压 U=6 V，固定电阻 r₀=2 Ω，可变电阻 R=1 Ω。求 R 消耗的功率；并说明将 R 调为 4 Ω 时功率是否相同、最大功率是多少。',
        options: [
          'P=4 W；R=4 Ω 时 P 仍为 4 W；最大功率 4.5 W 在 R=2 Ω 处',
          'P=9 W；R=4 Ω 时 P 为 4 W；最大功率 9 W 在 R=0 Ω 处',
          'P=2 W；R=4 Ω 时 P 为 1 W；最大功率 2 W 在 R=2 Ω 处',
          'P=4 W；R=4 Ω 时 P 为 8 W；最大功率 8 W 在 R=4 Ω 处'
        ],
        correctIndex: 0,
        solution:
          'I=6/(1+2)=2 A，P=I²R=4 W；R=4 Ω 时 P=36×4/36=4 W，与 R=1 Ω 时相同（因 R₁R₂=r₀² 时功率相等）；最大值在 R=r₀=2 Ω，Pmax=6²/(4×2)=4.5 W。',
        canvasPreset: { U: 6, r0: 2, R: 1 },
        presetLabel: 'U=6 V, r₀=2 Ω, R=1 Ω'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '九年级全一册 第十七章 欧姆定律、第十八章 电功率',
        requirement: 'core',
        note: '伏安法测电阻与测小灯泡电功率是必做实验，动态极值常结合第十八章电功率。'
      },
      'junior-hk': {
        included: true,
        book: '九年级全一册 第16章 欧姆定律、第17章 电流做功与电功率',
        requirement: 'core',
        note: '沪科版欧姆定律与电功率连排，额定/实际功率与极值问题是压轴。'
      },
      'junior-sk': {
        included: true,
        book: '九年级上册 第14章 欧姆定律；九年级下册 第15章 电功和电热',
        requirement: 'core',
        note: '苏科版把欧姆定律与电功率分九上、九下两册，极值综合需回扣九上欧姆定律。'
      },
      'junior-bnu': {
        included: true,
        book: '九年级全一册 第12章 欧姆定律、第13章 电功和电功率',
        requirement: 'core',
        note: '北师大版把欧姆定律与电功率放在九全连续两章，极值题常以滑动变阻器呈现。'
      },
      'junior-jk': {
        included: true,
        book: '九年级上册 第5章 欧姆定律、第6章 电功率',
        requirement: 'core',
        note: '教科版九上连续学习欧姆定律与电功率，测小灯泡电功率为高频实验。'
      },
      'junior-hy': {
        included: true,
        book: '九年级上册 第14章 探究欧姆定律、第15章 电能与电功率',
        requirement: 'core',
        note: '沪粤版把欧姆定律与电功率放九上第14–15章，家庭电路安全用电在九下第18章延伸。'
      }
    },
    defaultBookSummary: '初中人教版九年级全一册第十七、十八章；其余五套均在九年级电学章，苏科分九上/九下两册'
  }
};

/* ------------------------------------------------------------------ *
 * 原子 6：液体压强 p=ρgh 与连通器原理
 * Canvas 参数：h / rho / shape
 * onHoverSymbol：p / rho / g / h
 * ------------------------------------------------------------------ */

const LIQUID_PRESSURE_ATOM: KnowledgeAtom = {
  id: 'liquid-pressure',
  code: 'LAG-JR-06',
  title: '液体压强 p=ρgh 与连通器原理',
  enTitle: 'Liquid Pressure p=ρgh & Communicating Vessels',
  era: 'scientific-rev',
  domain: 'thermo-stat',
  year: 1648,
  yearLabel: '1648',
  figureIds: ['archimedes', 'galileo', 'huygens'],
  labId: 'liquid-pressure',
  labKind: '2d',
  params: [
    {
      key: 'h',
      label: '液体深度 h',
      symbolKey: 'h',
      role: 'kinematics',
      min: 0.05,
      max: 1.5,
      step: 0.05,
      defaultValue: 0.5,
      unit: 'm',
      digits: 2
    },
    {
      key: 'rho',
      label: '液体密度 ρ',
      symbolKey: 'rho',
      role: 'neutral',
      min: 500,
      max: 2000,
      step: 50,
      defaultValue: 1000,
      unit: 'kg/m³',
      digits: 0
    },
    {
      key: 'shape',
      label: '容器形状 shape（0 直筒 / 1 上宽 / 2 上窄）',
      symbolKey: 'shape',
      role: 'neutral',
      min: 0,
      max: 2,
      step: 1,
      defaultValue: 0,
      unit: '无量纲',
      digits: 0
    }
  ],
  prerequisites: ['density', 'pressure-concept', 'force-balance'],
  leadsTo: ['buoyancy-level', 'communicating-vessels'],
  planetA: {
    l0WonderCaption:
      '大坝越高，深处的孔喷出的水柱射得越远；把几根管子底部连通，水总会在同一高度停下——液体内部处处有压强，而且只由深度和密度决定。',
    l0PlayPrompt:
      '拖一拖液体深度 h 和密度 ρ，切换直筒/上宽/上窄三种容器，看底部压强 p 与 U 形管液面差 Δh 怎么变。',
    l1StoryTitle: '帕斯卡的裂桶与斯蒂文的流体静力学',
    l1Narrative:
      '1586 年荷兰工程师斯蒂文在《流体静力学原理》中提出「流体静力学佯谬」：容器底部的压强只由液面高度与液体密度决定，与容器形状和液体总重无关。1648 年法国科学家帕斯卡用一个装满水的细长管接到密闭木桶上，仅注入几米高的水柱就顶破木桶——因为木桶内壁受到的压强随水柱高度线性增大，这就是著名的帕斯卡裂桶实验。中国先秦《墨经》与都江堰等水利工程也积累了连通器与水位平衡的经验；今天船闸、茶壶、自来水塔和液压千斤顶都遵循这些规律。',
    l2University:
      '液体静止时内部压强由定义 p=F/S 出发，对密度均匀的液柱 G=mg=ρShg，底面积 S 所受压力等于液柱重力，故 p=ρgh——压强只取决于液体密度 ρ、重力加速度 g 与竖直深度 h，与容器形状无关。同种液体中同一深度各方向压强相等，上表面为自由液面时 p=p0+ρgh（若只计液体内部相对压强则 p=ρgh）。连通器中装有同种液体且静止时，各支管液面必在同一水平面（因为底部连通处压强相等）；若装两种不相溶液体，则平衡时 ρ1h1=ρ2h2。U 形管压强计把待测压强转化为液面高度差 Δh，由 p=ρ液gΔh 标定压强。帕斯卡原理指出对密闭液体施加的压强会大小不变地传到各处，液压机 F1/S1=F2/S2，用小活塞施力可获得大活塞的大力。',
    l2Equations: [
      {
        label: '液体压强公式',
        latex: 'p=\\rho gh',
        note: 'h 为从自由液面竖直向下的深度；同深度同种液体压强相同。'
      },
      {
        label: '定义式与底部压力',
        latex: 'p=\\frac{F}{S},\\qquad F=pS',
        note: '液体对容器底压力不一定等于液体重力。'
      },
      {
        label: '连通器平衡',
        latex: 'p_1=p_2\\ \\Rightarrow\\ \\rho_1h_1=\\rho_2h_2',
        note: '同种液体静止时各管液面等高；不同液体高度与密度成反比。'
      },
      {
        label: '帕斯卡定律与液压机',
        latex: '\\frac{F_1}{S_1}=\\frac{F_2}{S_2}',
        note: '密闭液体传递压强，省力但活塞位移与面积成反比。'
      }
    ],
    l2Sidenotes: [
      {
        id: 'sn-press-archimedes',
        title: '阿基米德的浮体与压力差',
        body: '阿基米德在《论浮体》中从液体压力作用出发讨论浮力，证明浮力等于排开液体的重量，这是压力差思想的早期体现。',
        figureId: 'archimedes'
      },
      {
        id: 'sn-press-galileo',
        title: '托里拆利与真空的诞生',
        body: '伽利略的学生托里拆利在 1643 年用水银柱实验制造真空并测量大气压，随后帕斯卡把压强研究推向液体，说明气压与液压共享同一数学形式。',
        figureId: 'galileo'
      },
      {
        id: 'sn-press-huygens',
        title: '从静水力学到波动光学',
        body: '惠更斯等 17 世纪学者把几何与实验结合，推动流体静力学、气压计与波动物理学并行发展，为工程力学奠定了基础。',
        figureId: 'huygens'
      }
    ],
    limitingCase: {
      title: '失重极限：g→0 时液体压强 p=ρgh→0',
      parameterLabel: '有效重力加速度 g→0（自由落体/空间站微重力）',
      fromEquation: 'p=\\rho g h',
      toEquation: 'g\\to 0\\ \\Rightarrow\\ p\\to 0,\\qquad F_{\\text{浮}}\\to 0',
      explanation:
        '液体压强来自重力对液体各层的挤压；当系统处于自由落体或环绕轨道微重力时有效重力为零，液体内部静压趋于均匀，p=ρgh 与浮力同时消失，只剩表面张力与微弱惯性力主导形状。地球表面 g=9.8/10 N/kg 通常变化很小，但题目会明确取值。'
    },
    l3Frontier:
      '液体压强公式是连续介质静力学方程 ∇p=ρg 的一维特例；考虑可压缩性、密度分层与自由表面时需积分 dp=ρ(z)g dz，海洋中温盐变化形成密度跃层与声信道（SOFAR）。2020 年「奋斗者」号坐底马里亚纳海沟约 10909 m，承受约 110 MPa 外压，相当于每平方米上万吨压力，载人舱靠钛合金球形结构与精确密封承受；2024—2026 年深海探测、微流控芯片（通道尺度下毛细与黏性主导）以及空间站微重力流体实验，都在检验 p=ρgh 之外更一般的界面与表面张力现象。',
    l3References: [
      {
        citation: 'Simon Stevin, De Beghinselen der Weeghconst（流体静力学部分）',
        year: '1586',
        insight: '提出流体静力学佯谬，说明底部压强只取决于高度与密度。'
      },
      {
        citation: 'Blaise Pascal, Expériences nouvelles touchant le vide（帕斯卡裂桶实验）',
        year: '1648',
        insight: '用细管水柱压裂木桶，直观展示液体压强与高度成正比。'
      },
      {
        citation: '中国载人深潜「奋斗者」号万米级海试',
        year: '2020',
        insight: '实测万米深海约 110 MPa 外压，推动深海结构与材料工程。'
      }
    ]
  },
  planetB: {
    stage: 'junior',
    moduleName: '八年级下册 · 压强（液体压强与连通器）',
    modelTypeTag: '中考高频模型 · 液体压强',
    plainSummary:
      '液体内部压强只记 p=ρgh：h 是从自由液面向下的竖直深度，ρ 是液体密度，g 取 10 N/kg；同一深度同种液体向各个方向压强相等且与容器形状无关，连通器静止时同种液体液面相平，求底部压力再用 F=pS。',
    livingFormula: {
      id: 'lf-liquid-pressure',
      name: '液体压强与连通器活公式',
      primaryLatex: liquidPressurePrimaryLatex,
      conditionBadge: '静止液体 · 密度均匀 · h 为自由液面向下的竖直深度',
      symbols: [
        {
          key: 'p',
          latex: 'p',
          name: '液体压强',
          unit: 'Pa',
          vectorType: 'scalar',
          role: 'force',
          signConvention: '液体内部某深度处的压强，取正值；各方向压强大小相等',
          examPitfall: 'p=ρgh 中的 h 是该点到自由液面的竖直深度，不是容器高度或液体长度；同深度同液体压强与形状无关。',
          canvasTargetHint: '底部测深探头、p 读数与 U 形管压强计'
        },
        {
          key: 'rho',
          latex: '\\rho',
          name: '液体密度',
          unit: 'kg/m³',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '同种液体密度处处相同，取正值',
          examPitfall: 'ρ 是液体密度不是物体密度；1 g/cm³=1.0×10³ kg/m³，水 ρ=1000 kg/m³。',
          canvasTargetHint: '液体着色、密度读数与 rho 滑块'
        },
        {
          key: 'g',
          latex: 'g',
          name: '重力与质量之比（重力常数）',
          unit: 'N/kg',
          vectorType: 'constant',
          role: 'acceleration',
          signConvention: '画布取 g=10 N/kg；题目给 9.8 时按题目取值',
          examPitfall: 'p=ρgh 必须用国际单位：ρ 用 kg/m³、h 用 m，g 用 N/kg，结果才是 Pa。',
          canvasTargetHint: '底部 g=10 N/kg 读数'
        },
        {
          key: 'h',
          latex: 'h',
          name: '液体深度',
          unit: 'm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: '从自由液面竖直向下量到研究点的距离，h>0',
          examPitfall: 'h 是竖直深度不是液体体积或容器高度；上宽、上窄容器在相同 h 处 p 相同。',
          canvasTargetHint: '液面到容器底/探头的深度标尺与 h 滑块'
        },
        {
          key: 'shape',
          latex: '\\mathrm{shape}',
          name: '容器形状档位',
          unit: '无量纲',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '0=直筒；1=上宽（口大底小）；2=上窄（口小底大），画布离散切换',
          examPitfall: '容器形状改变液体总重与底面积，但同深度同种液体 p=ρgh 不变；求底部压力 F=pS 时才需底面积。',
          canvasTargetHint: '三种容器轮廓对照与 shape 滑块'
        },
        {
          key: 'deltaH',
          latex: '\\Delta h_{\\text{水}}',
          name: 'U 形管压强计液面高度差（水柱）',
          unit: 'cm',
          vectorType: 'scalar',
          role: 'kinematics',
          signConvention: 'U 形管左右液面高度差，Δh=100p/(1000g)，取正',
          examPitfall: 'U 形管显示的 Δh 是压强计液面差（反映压强大小），不是容器中液体的深度 h。',
          canvasTargetHint: 'U 形管左右液面差 Δh 标注与读数'
        },
        {
          key: 'S',
          latex: 'S',
          name: '容器底面积（受力面积）',
          unit: 'm²',
          vectorType: 'scalar',
          role: 'neutral',
          signConvention: '容器底面积，取正；F=pS 中的受力面积',
          examPitfall: 'F=pS 求液体对底面的压力；上宽容器 F<G液、上窄容器 F>G液、直筒容器 F=G液。',
          canvasTargetHint: '容器底部受力面与底面积换算'
        },
        {
          key: 'F',
          latex: 'F',
          name: '液体对容器底的压力',
          unit: 'N',
          vectorType: 'vector',
          role: 'force',
          signConvention: '垂直容器底面向下，F=pS，取正值',
          examPitfall: '液体对容器底压力不一定等于液体重力：口大底小 F<G液，口小底大 F>G液。',
          canvasTargetHint: '底部探头受力与 F=pS 读数'
        }
      ],
      derivationChain: [
        {
          id: 'press-step-1',
          title: '由定义式与液柱重力推出 p=ρgh',
          latex: `${symTex('p', 'force', 'p')} = \\frac{${symTex('F', 'force', 'F')}}{${symTex('S', 'neutral', 'S')}} = \\frac{${symTex('rho', 'neutral', '\\rho')}\\,${symTex('g', 'acceleration', 'g')}\\,${symTex('S', 'neutral', 'S')}\\,${symTex('h', 'kinematics', 'h')}}{${symTex('S', 'neutral', 'S')}} = ${symTex('rho', 'neutral', '\\rho')}\\,${symTex('g', 'acceleration', 'g')}\\,${symTex('h', 'kinematics', 'h')}`,
          condition: '密度均匀的静止液体、竖直液柱模型；h 为自由液面向下的深度',
          cueWords: ['液体压强公式', '推导 p=ρgh', '为什么与形状无关'],
          explanation: '取底面积为 S、高为 h 的液柱，其重力 ρgSh 等于底部受力 F，除以 S 得 p=ρgh，S 约去说明压强与容器粗细无关。'
        },
        {
          id: 'press-step-2',
          parentId: 'press-step-1',
          title: '同深度同液体压强相等（与形状无关）',
          latex: `${symTex('rho', 'neutral', '\\rho')},\\ ${symTex('h', 'kinematics', 'h')}\\ \\text{相同时}\\ \\Rightarrow\\ ${symTex('p', 'force', 'p')} = ${symTex('rho', 'neutral', '\\rho')}${symTex('g', 'acceleration', 'g')}${symTex('h', 'kinematics', 'h')}\\ \\text{相同};\\quad ${symTex('F', 'force', 'F')} = ${symTex('p', 'force', 'p')}${symTex('S', 'neutral', 'S')}`,
          condition: '同种液体、同一竖直深度；容器形状（直筒/上宽/上窄）不改变 p，但底面积 S 改变 F',
          cueWords: ['形状无关', '三种容器', '底部压力'],
          explanation: 'p 只由 ρ、g、h 决定；若比较容器底受到的压力，必须用 F=pS 乘以各自的底面积。'
        },
        {
          id: 'press-step-3',
          title: '连通器：同种液体静止时液面相平',
          latex: `\\text{连通器底部同一点：}\\ ${symTex('p', 'force', 'p')}_{1} = ${symTex('p', 'force', 'p')}_{2}\\ \\Rightarrow\\ ${symTex('rho', 'neutral', '\\rho')}${symTex('g', 'acceleration', 'g')}${symTex('h', 'kinematics', 'h')}_{1} = ${symTex('rho', 'neutral', '\\rho')}${symTex('g', 'acceleration', 'g')}${symTex('h', 'kinematics', 'h')}_{2}`,
          condition: '连通器内装同种液体且液体静止；若为两种不相溶液体则 ρ1h1=ρ2h2',
          cueWords: ['连通器', '船闸', '茶壶', '液面相平'],
          explanation: '连通器各支管底部相通，同种液体静止时底部压强相等，因 ρ、g 相同，故各支管液柱高度 h 相等、液面在同一水平面。'
        },
        {
          id: 'press-step-4',
          parentId: 'press-step-1',
          title: 'U 形管压强计与压强换算',
          latex: `${symTex('p', 'force', 'p')} = 1000\\,${symTex('g', 'acceleration', 'g')}\\,${symTex('deltaH', 'kinematics', '\\Delta h_{\\text{水}}')}/100,\\qquad ${symTex('deltaH', 'kinematics', '\\Delta h_{\\text{水}}')} = \\frac{100\\,${symTex('p', 'force', 'p')}}{1000\\,${symTex('g', 'acceleration', 'g')}}`,
          condition: 'U 形管工作液体为水（ρ水=1000 kg/m³），液面差用 cm 表示',
          cueWords: ['U 形管', '液面高度差', '压强计'],
          explanation: 'U 形管两侧液面高度差 Δh 与待测压强成正比，由 p=ρ水gΔh 反求压强，是液体压强实验的读数依据。'
        }
      ],
      causalRules: [
        {
          paramKey: 'h',
          effects: { h: 'up', p: 'up', F: 'up', deltaH: 'up', rho: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'h 增大：同一液体同一容器中，深度增加使 p=ρgh 增大，底部压力 F=pS 与 U 形管液面差 Δh 都成正比增大。'
              : 'h 减小：p 与 F、Δh 都成正比减小；容器形状不影响这个正比关系。'
        },
        {
          paramKey: 'rho',
          effects: { rho: 'up', p: 'up', F: 'up', deltaH: 'up', h: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'ρ 增大：液体密度变大，同一深度 h 处 p=ρgh 增大，F=pS 与 U 形管液面差 Δh 都增大。'
              : 'ρ 减小：同一深度处 p 减小，F 与 Δh 都减小；ρ 减半则 p、Δh 减半。'
        },
        {
          paramKey: 'shape',
          effects: { shape: 'up', p: 'invariant', deltaH: 'invariant', h: 'invariant', rho: 'invariant' },
          summary: (direction) =>
            direction === 'up'
              ? 'shape 切换（直筒→上宽→上窄）：同一深度同种液体的压强 p=ρgh 不变、U 形管 Δh 不变；但容器底面积 S 改变，底压力 F=pS 会随形状而变。'
              : 'shape 切换（上窄→上宽→直筒）：p 与 Δh 仍不变，底面积 S 改变使底部压力 F=pS 改变。'
        }
      ]
    },
    methods: [
      {
        step: '01',
        title: '找自由液面与竖直深度 h',
        detail: '液体压强公式 p=ρgh 中的 h 必须从自由液面竖直向下量到待求点；装液体高度不足时以实际液面为准，容器倾斜时仍量竖直深度。'
      },
      {
        step: '02',
        title: '套 p=ρgh 并判断形状无关',
        detail: '同种液体同一深度向各方向压强相等；比较不同容器底部压强只需比 ρ 与 h，与容器形状、液体总重、底面积无关；求底部压力再用 F=pS。'
      },
      {
        step: '03',
        title: '连通器与 U 形管压强计',
        detail: '连通器同种液体静止时各管液面等高，不同液体由 ρ1h1=ρ2h2 决定高度比；U 形管压强计用液面高度差 Δh 反映压强，p=ρ液gΔh。'
      }
    ],
    pitfalls: [
      {
        id: 'pf-press-1',
        symbolKey: 'h',
        title: '把容器高度或液体长度当作深度 h',
        detail: 'h 是从自由液面到研究点的竖直距离；容器没装满时不能用容器总高，斜管中也不能用管长代替竖直深度。'
      },
      {
        id: 'pf-press-2',
        symbolKey: 'shape',
        title: '以为容器越大/液体越多底部压强越大',
        detail: '同种液体压强只由深度 h 和密度 ρ 决定，与容器形状、粗细、液体总重无关；上宽/上窄容器同深度底部压强相同。'
      },
      {
        id: 'pf-press-3',
        symbolKey: 'F',
        title: '把液体对底部的压力等同于液体重力',
        detail: '只有直筒容器 F=G液；口大底小（上宽）容器 F<G液，口小底大（上窄）容器 F>G液，必须用 F=pS 计算。'
      },
      {
        id: 'pf-press-4',
        symbolKey: 'deltaH',
        title: '单位混乱或把 Δh 当深度',
        detail: 'p=ρgh 中 h 必须用 m、ρ 用 kg/m³；U 形管 Δh 是压强计液面差不是容器深度，且 cm 与 m 要换算。'
      }
    ],
    variants: [
      {
        id: 'var-press-basic',
        title: '变式 1：直筒容器底部压强与 U 形管读数',
        sourceTag: '中考基础高频',
        prompt:
          '直筒容器装水，密度 ρ=1000 kg/m³，水深 h=0.5 m，g=10 N/kg。求容器底部压强 p 与 U 形管压强计的水柱高度差 Δh。',
        options: [
          'p=5×10³ Pa，Δh=50 cm',
          'p=5×10³ Pa，Δh=5 cm',
          'p=1×10⁴ Pa，Δh=100 cm',
          'p=500 Pa，Δh=5 cm'
        ],
        correctIndex: 0,
        solution:
          'p=ρgh=1000×10×0.5=5000 Pa=5×10³ Pa；U 形管水柱差 Δh=100p/(1000g)=100×5000/(1000×10)=50 cm。',
        canvasPreset: { h: 0.5, rho: 1000, shape: 0 },
        presetLabel: 'h=0.5 m, ρ=1000 kg/m³, shape=0（直筒）'
      },
      {
        id: 'var-press-shape',
        title: '变式 2：上窄容器与盐水',
        sourceTag: '形状无关变式',
        prompt:
          '上窄（口小底大）容器装盐水，密度 ρ=1200 kg/m³，液面到容器底的竖直深度 h=0.2 m，g=10 N/kg。求底部压强 p 与 U 形管水柱差 Δh，并说明与同深度水相比如何。',
        options: [
          'p=2.4×10³ Pa，Δh=24 cm；与容器形状无关，比同深度水大',
          'p=2.4×10³ Pa，Δh=24 cm；上窄容器底部压强更大',
          'p=1.2×10³ Pa，Δh=12 cm；与形状无关',
          'p=2.0×10³ Pa，Δh=20 cm；比同深度水小'
        ],
        correctIndex: 0,
        solution:
          'p=ρgh=1200×10×0.2=2400 Pa=2.4×10³ Pa；Δh=100p/(1000g)=100×2400/(1000×10)=24 cm；p=ρgh 与容器形状无关，因盐水密度大于水，同深度压强比水大。',
        canvasPreset: { h: 0.2, rho: 1200, shape: 2 },
        presetLabel: 'h=0.2 m, ρ=1200 kg/m³, shape=2（上窄）'
      },
      {
        id: 'var-press-oil',
        title: '变式 3：上宽容器中的油',
        sourceTag: '密度与形状综合变式',
        prompt:
          '上宽（口大底小）容器装油，密度 ρ=800 kg/m³，油深 h=1.0 m，g=10 N/kg。求容器底部压强 p 与 U 形管水柱高度差 Δh。',
        options: [
          'p=8×10³ Pa，Δh=80 cm',
          'p=8×10³ Pa，Δh=8 cm',
          'p=1×10⁴ Pa，Δh=100 cm',
          'p=800 Pa，Δh=8 cm'
        ],
        correctIndex: 0,
        solution:
          'p=ρgh=800×10×1.0=8000 Pa=8×10³ Pa；Δh=100p/(1000g)=100×8000/(1000×10)=80 cm；容器上宽只影响底面积和底压力，不改变同深度压强。',
        canvasPreset: { h: 1, rho: 800, shape: 1 },
        presetLabel: 'h=1.0 m, ρ=800 kg/m³, shape=1（上宽）'
      }
    ],
    versionMatrix: {
      'junior-pep': {
        included: true,
        book: '八年级下册 第九章 压强（液体压强与连通器）',
        requirement: 'core',
        note: '液体压强探究为课标必做实验，连通器与船闸在跨学科实践中应用。'
      },
      'junior-hk': {
        included: true,
        book: '八年级全一册 第8章 压强（液体压强与连通器）',
        requirement: 'core',
        note: '沪科版八全第8章组织固体/液体/气体压强，液体压强实验与公式 p=ρgh 并重。'
      },
      'junior-sk': {
        included: true,
        book: '八年级下册 第9章 压强和浮力（压强）',
        requirement: 'core',
        note: '苏科版把压强与浮力合为第9章，探究液体压强与深度/密度关系为必做实验。'
      },
      'junior-jk': {
        included: true,
        book: '八年级下册 第9章 压强',
        requirement: 'core',
        note: '教科版八下第9章先固体压强再液体压强，连通器与船闸作为工程应用情境。'
      },
      'junior-bnu': {
        included: true,
        book: '八年级下册 第8章 压强与浮力（压强）',
        requirement: 'core',
        note: '北师大版把压强与浮力合编为第8章，液体压强公式推导与形状无关为重点。'
      },
      'junior-hy': {
        included: true,
        book: '八年级下册 第8章 神奇的压强',
        requirement: 'core',
        note: '沪粤版八下第8章讲压强，p=ρgh 与连通器、帕斯卡原理衔接浮力学习。'
      }
    },
    defaultBookSummary: '初中人教版八年级下册第九章；其余五套均在八年级下册/全一册的压强章，部分版本与浮力合章'
  }
};

export const JUNIOR_ATOMS: KnowledgeAtom[] = [
  CONVEX_LENS_ATOM,
  DYNAMIC_CIRCUIT_ATOM,
  BUOYANCY_LEVEL_ATOM,
  PULLEY_LEVER_ATOM,
  OHMS_POWER_ATOM,
  LIQUID_PRESSURE_ATOM
];

export default JUNIOR_ATOMS;
