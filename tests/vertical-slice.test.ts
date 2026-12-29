import { describe, expect, it } from 'vitest';
import { ATOMS, EVENTS, FIGURES, getAtomById, getFigureById, resolveWormholeTarget } from '../src/data';
import { VERTICAL_ATOMS } from '../src/data/atoms-vertical';
import { renderLivingLatex } from '../src/lib/katexLiving';
import { SEMANTIC_COLORS, symTex } from '../src/lib/semantic';
import { LAB_REGISTRY } from '../src/components/labs/registry';
import type { EraId, DomainLaneId, KnowledgeAtom, PhysicsSemanticRole } from '../src/types/lagrange';

const VALID_ERAS: EraId[] = [
  'ancient',
  'scientific-rev',
  'classical-gold',
  'relativity-quantum',
  'modern-frontier'
];
const VALID_DOMAINS: DomainLaneId[] = [
  'mechanics-action',
  'field-em-optics',
  'thermo-stat',
  'relativity-gravity',
  'quantum-frontier'
];
const VALID_ROLES: PhysicsSemanticRole[] = [
  'force',
  'kinematics',
  'acceleration',
  'field',
  'energy',
  'neutral'
];

const CORE_ATOM_IDS = ['projectile-gravity', 'harmonic-pendulum', 'em-induction-rod'] as const;
const CORE_FIGURE_NAMES = [
  '墨子',
  '阿基米德',
  '伽利略',
  '牛顿',
  '拉格朗日',
  '法拉第',
  '麦克斯韦',
  '玻尔兹曼',
  '爱因斯坦',
  '玻尔',
  '诺特',
  '费曼'
];

function atomById(id: string): KnowledgeAtom {
  const atom = VERTICAL_ATOMS.find((a) => a.id === id);
  if (!atom) throw new Error(`missing atom ${id}`);
  return atom;
}

describe('Phase 1 vertical slice · 数据完整性', () => {
  it('导出 3 个标杆原子并保持索引一致', () => {
    expect(VERTICAL_ATOMS).toHaveLength(3);
    expect(ATOMS.slice(0, 3)).toEqual(VERTICAL_ATOMS);
    expect(VERTICAL_ATOMS.map((a) => a.id)).toEqual([...CORE_ATOM_IDS]);
    for (const id of CORE_ATOM_IDS) {
      expect(getAtomById(id)?.id).toBe(id);
    }
  });

  it('导出至少 12 位核心物理学家，字段、生卒年、引语、徽记与种子完整', () => {
    expect(FIGURES.length).toBeGreaterThanOrEqual(12);
    const names = new Set(FIGURES.map((f) => f.name));
    for (const coreName of CORE_FIGURE_NAMES) {
      expect(names.has(coreName)).toBe(true);
    }
    const ids = new Set(FIGURES.map((f) => f.id));
    const seeds = new Set(FIGURES.map((f) => f.portraitSeed));
    expect(ids.size).toBe(FIGURES.length);
    expect(seeds.size).toBe(FIGURES.length);
    const allAtomIds = new Set(ATOMS.map((a) => a.id));
    for (const f of FIGURES) {
      expect(f.id.length).toBeGreaterThan(0);
      expect(f.enName.length).toBeGreaterThan(0);
      expect(f.years).toMatch(/\d/);
      expect(VALID_ERAS).toContain(f.era);
      expect(VALID_DOMAINS).toContain(f.domain);
      expect(f.oneLiner.length).toBeGreaterThan(8);
      expect(f.biography.length).toBeGreaterThan(20);
      expect(f.quote.length).toBeGreaterThan(4);
      expect(f.monogram.length).toBeGreaterThanOrEqual(1);
      expect(f.monogram.length).toBeLessThanOrEqual(3);
      expect(f.portraitSeed).toBeGreaterThan(0);
      for (const atomId of f.relatedAtomIds) {
        expect(allAtomIds.has(atomId)).toBe(true);
      }
      expect(getFigureById(f.id)?.name).toBe(f.name);
    }
  });

  it('导出至少 15 个古今里程碑事件，覆盖 5 时代 × 5 泳道', () => {
    expect(EVENTS.length).toBeGreaterThanOrEqual(15);
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(EVENTS.length);
    expect(new Set(EVENTS.map((e) => e.era))).toEqual(new Set(VALID_ERAS));
    expect(new Set(EVENTS.map((e) => e.domain))).toEqual(new Set(VALID_DOMAINS));
    const figureIds = new Set(FIGURES.map((f) => f.id));
    const eraRanges: Record<EraId, [number, number]> = {
      'ancient': [-500, 1500],
      'scientific-rev': [1543, 1788],
      'classical-gold': [1800, 1899],
      'relativity-quantum': [1900, 1949],
      'modern-frontier': [1950, 2026]
    };
    for (const e of EVENTS) {
      expect(e.title.length).toBeGreaterThan(4);
      expect(e.summary.length).toBeGreaterThan(10);
      expect(e.yearLabel.length).toBeGreaterThan(0);
      expect(VALID_ERAS).toContain(e.era);
      expect(VALID_DOMAINS).toContain(e.domain);
      const [lo, hi] = eraRanges[e.era];
      expect(e.year).toBeGreaterThanOrEqual(lo);
      expect(e.year).toBeLessThanOrEqual(hi);
      for (const fid of e.figureIds) {
        expect(figureIds.has(fid)).toBe(true);
      }
      if (e.atomId !== undefined) {
        expect(ATOMS.some((a) => a.id === e.atomId)).toBe(true);
      }
    }
  });

  it('3 个原子参数、A/B 双面与元数据齐全', () => {
    const expectedParams: Record<string, string[]> = {
      'projectile-gravity': ['v0', 'h', 'g'],
      'harmonic-pendulum': ['A', 'L', 'g'],
      'em-induction-rod': ['B', 'L', 'v', 'R']
    };
    const expectedLabs: Record<string, string> = {
      'projectile-gravity': 'projectile-gravity',
      'harmonic-pendulum': 'harmonic-pendulum',
      'em-induction-rod': 'em-induction-rod'
    };
    for (const id of CORE_ATOM_IDS) {
      const atom = atomById(id);
      expect(atom.labId).toBe(expectedLabs[id]);
      expect(atom.labKind).toBe('2d');
      expect(atom.params.map((p) => p.key)).toEqual(expectedParams[id]);
      expect(atom.prerequisites.length).toBeGreaterThan(0);
      expect(atom.leadsTo.length).toBeGreaterThan(0);
      for (const p of atom.params) {
        expect(VALID_ROLES).toContain(p.role);
        expect(p.min).toBeLessThanOrEqual(p.defaultValue);
        expect(p.defaultValue).toBeLessThanOrEqual(p.max);
        expect(p.step).toBeGreaterThan(0);
        expect(p.unit.length).toBeGreaterThan(0);
      }
      expect(atom.figureIds.length).toBeGreaterThan(0);
      for (const fid of atom.figureIds) {
        expect(getFigureById(fid)).toBeDefined();
      }
      expect(atom.planetA).toBeDefined();
      expect(atom.planetB).toBeDefined();
    }
  });

  it('星球 A 内容覆盖 L0–L3、方程、边注、极限退化与前沿文献', () => {
    for (const atom of VERTICAL_ATOMS) {
      const a = atom.planetA;
      expect(a.l0WonderCaption.length).toBeGreaterThan(10);
      expect(a.l0PlayPrompt.length).toBeGreaterThan(8);
      expect(a.l1StoryTitle.length).toBeGreaterThan(4);
      expect(a.l1Narrative.length).toBeGreaterThan(40);
      expect(a.l2University.length).toBeGreaterThan(50);
      expect(a.l2Equations.length).toBeGreaterThanOrEqual(3);
      for (const eq of a.l2Equations) {
        expect(eq.label.length).toBeGreaterThan(0);
        expect(eq.latex.length).toBeGreaterThan(4);
        expect(eq.note.length).toBeGreaterThan(4);
      }
      expect(a.l2Sidenotes.length).toBeGreaterThanOrEqual(2);
      for (const sn of a.l2Sidenotes) {
        expect(sn.title.length).toBeGreaterThan(0);
        expect(sn.body.length).toBeGreaterThan(10);
        if (sn.figureId) expect(getFigureById(sn.figureId)).toBeDefined();
      }
      expect(a.limitingCase).toBeDefined();
      expect(a.limitingCase!.fromEquation.length).toBeGreaterThan(4);
      expect(a.limitingCase!.toEquation.length).toBeGreaterThan(4);
      expect(a.limitingCase!.explanation.length).toBeGreaterThan(20);
      expect(a.l3Frontier.length).toBeGreaterThan(50);
      expect(a.l3References.length).toBeGreaterThanOrEqual(2);
      for (const ref of a.l3References) {
        expect(ref.citation.length).toBeGreaterThan(4);
        expect(ref.year).toMatch(/\d{4}/);
        expect(ref.insight.length).toBeGreaterThan(6);
      }
    }
    expect(atomById('projectile-gravity').planetA.limitingCase!.title).toContain('球面');
    expect(atomById('harmonic-pendulum').planetA.limitingCase!.title).toContain('小角');
    expect(atomById('em-induction-rod').planetA.l3Frontier).toContain('规范');
  });

  it('星球 B 内容覆盖多版本矩阵、通法、雷区与 2 道可装入画布变式', () => {
    const versionKeys = [
      'junior-pep',
      'junior-hk',
      'junior-sk',
      'junior-bnu',
      'junior-jk',
      'junior-hy',
      'senior-pep2019',
      'senior-lk',
      'senior-yj',
      'senior-hk',
      'senior-jk'
    ];
    for (const atom of VERTICAL_ATOMS) {
      const b = atom.planetB!;
      expect(['junior', 'senior']).toContain(b.stage);
      expect(b.moduleName.length).toBeGreaterThan(4);
      expect(b.modelTypeTag.length).toBeGreaterThan(2);
      expect(b.plainSummary.length).toBeGreaterThan(20);
      expect(b.methods).toHaveLength(3);
      for (const m of b.methods) {
        expect(m.step.length).toBeGreaterThan(0);
        expect(m.title.length).toBeGreaterThan(2);
        expect(m.detail.length).toBeGreaterThan(10);
      }
      expect(b.pitfalls.length).toBeGreaterThanOrEqual(3);
      for (const p of b.pitfalls) {
        expect(p.title.length).toBeGreaterThan(2);
        expect(p.detail.length).toBeGreaterThan(10);
      }
      expect(b.variants).toHaveLength(2);
      const paramKeys = atom.params.map((p) => p.key).sort();
      for (const variant of b.variants) {
        expect(variant.title.length).toBeGreaterThan(4);
        expect(variant.prompt.length).toBeGreaterThan(20);
        expect(variant.options.length).toBeGreaterThanOrEqual(2);
        expect(variant.correctIndex).toBeGreaterThanOrEqual(0);
        expect(variant.correctIndex).toBeLessThan(variant.options.length);
        expect(variant.solution.length).toBeGreaterThan(10);
        expect(variant.presetLabel.length).toBeGreaterThan(4);
        expect(Object.keys(variant.canvasPreset).sort()).toEqual(paramKeys);
        for (const key of paramKeys) {
          expect(Number.isFinite(variant.canvasPreset[key])).toBe(true);
        }
      }
      expect(Object.keys(b.versionMatrix).sort()).toEqual([...versionKeys].sort());
      for (const mapping of Object.values(b.versionMatrix)) {
        expect(mapping).toBeDefined();
        expect(typeof mapping!.included).toBe('boolean');
        if (mapping!.included) {
          expect(mapping!.book && mapping!.book.length).toBeGreaterThan(4);
        }
      }
      expect(b.defaultBookSummary.length).toBeGreaterThan(8);
    }
    const seniorKeys = ['senior-pep2019', 'senior-lk', 'senior-yj', 'senior-hk', 'senior-jk'] as const;
    const emMatrix = atomById('em-induction-rod').planetB!.versionMatrix;
    for (const key of seniorKeys) {
      const diff = emMatrix[key]?.notationDiff ?? '';
      expect(diff).toContain('E');
      expect(diff).toContain('ε');
    }
  });
});

describe('Phase 1 vertical slice · 活公式 sym 双向匹配', () => {
  it('所有主公式与变形链均使用 symTex 打标，且主公式覆盖全部符号', () => {
    for (const atom of VERTICAL_ATOMS) {
      const lf = atom.planetB!.livingFormula;
      expect(lf.primaryLatex).toContain('\\htmlData{sym=');
      expect(lf.symbols.length).toBeGreaterThanOrEqual(7);
      const symbolKeys = new Set<string>();
      for (const sym of lf.symbols) {
        expect(symbolKeys.has(sym.key)).toBe(false);
        symbolKeys.add(sym.key);
        expect(sym.latex.length).toBeGreaterThan(0);
        expect(sym.name.length).toBeGreaterThan(0);
        expect(sym.unit.length).toBeGreaterThan(0);
        expect(VALID_ROLES).toContain(sym.role);
        expect(sym.canvasTargetHint.length).toBeGreaterThan(0);
        expect(lf.primaryLatex).toContain(`\\htmlData{sym=${sym.key}}`);
        const expected = symTex(sym.key, sym.role, sym.latex);
        expect(lf.primaryLatex).toContain(sym.key);
        expect(expected).toContain(`sym=${sym.key}`);
      }
      for (const p of atom.params) {
        expect(p.symbolKey).toBeDefined();
        expect(symbolKeys.has(p.symbolKey!)).toBe(true);
        expect(lf.primaryLatex).toContain(`\\htmlData{sym=${p.symbolKey}}`);
      }
      expect(lf.derivationChain.length).toBeGreaterThanOrEqual(4);
      const stepIds = new Set(lf.derivationChain.map((s) => s.id));
      expect(stepIds.size).toBe(lf.derivationChain.length);
      for (const step of lf.derivationChain) {
        expect(step.title.length).toBeGreaterThan(2);
        expect(step.latex.length).toBeGreaterThan(4);
        expect(step.condition.length).toBeGreaterThan(4);
        expect(step.cueWords.length).toBeGreaterThan(0);
        expect(step.explanation.length).toBeGreaterThan(6);
        expect(step.latex).toContain('\\htmlData{sym=');
        if (step.parentId) expect(stepIds.has(step.parentId)).toBe(true);
      }
    }
  });

  it('KaTeX 渲染活公式后保留 data-sym 与语义色 class 钩子', () => {
    for (const atom of VERTICAL_ATOMS) {
      const lf = atom.planetB!.livingFormula;
      const html = renderLivingLatex(lf.primaryLatex, true);
      expect(html).toContain('katex');
      for (const sym of lf.symbols) {
        expect(html).toContain(`data-sym="${sym.key}"`);
        expect(html).toContain(`sym-${sym.role}`);
        expect(SEMANTIC_COLORS[sym.role]).toBeDefined();
      }
    }
    const tex = `${symTex('F', 'force', 'F')}=${symTex('m', 'neutral', 'm')}${symTex('a', 'acceleration', 'a')}`;
    const html = renderLivingLatex(tex, true);
    expect(html).toContain('data-sym="F"');
    expect(html).toContain('sym-force');
  });

  it('拖参因果规则覆盖参数与符号，并给出 ↑/↓ 说明', () => {
    for (const atom of VERTICAL_ATOMS) {
      const lf = atom.planetB!.livingFormula;
      const paramKeys = new Set(atom.params.map((p) => p.key));
      const symbolKeys = new Set(lf.symbols.map((s) => s.key));
      expect(lf.causalRules).toHaveLength(atom.params.length);
      for (const rule of lf.causalRules) {
        expect(paramKeys.has(rule.paramKey)).toBe(true);
        const effectKeys = Object.keys(rule.effects);
        expect(effectKeys.length).toBeGreaterThan(0);
        for (const key of effectKeys) {
          expect(symbolKeys.has(key)).toBe(true);
          expect(['up', 'down', 'invariant']).toContain(rule.effects[key]);
        }
        for (const direction of ['up', 'down'] as const) {
          const text = rule.summary(direction);
          expect(typeof text).toBe('string');
          expect(text.length).toBeGreaterThan(6);
        }
      }
    }
  });
});

describe('Phase 1 vertical slice · 物理计算准确', () => {
  it('平抛：t、x、v_y、v 与两道变式数值自洽', () => {
    const a = atomById('projectile-gravity');
    const v0 = a.params.find((p) => p.key === 'v0')!.defaultValue;
    const h = a.params.find((p) => p.key === 'h')!.defaultValue;
    const g = a.params.find((p) => p.key === 'g')!.defaultValue;
    const t = Math.sqrt((2 * h) / g);
    const x = v0 * t;
    const vy = g * t;
    const v = Math.sqrt(v0 * v0 + vy * vy);
    expect(t).toBeCloseTo(2, 10);
    expect(x).toBeCloseTo(30, 10);
    expect(vy).toBeCloseTo(20, 10);
    expect(v).toBeCloseTo(25, 10);

    const b = a.planetB!;
    const ruleV0 = b.livingFormula.causalRules.find((r) => r.paramKey === 'v0')!;
    expect(ruleV0.effects.t).toBe('invariant');
    expect(ruleV0.effects.x).toBe('up');
    expect(ruleV0.effects.v).toBe('up');
    const ruleG = b.livingFormula.causalRules.find((r) => r.paramKey === 'g')!;
    expect(ruleG.effects.t).toBe('down');
    expect(ruleG.effects.x).toBe('down');
    expect(ruleG.effects.vy).toBe('up');

    const v1 = b.variants[0];
    expect(v1.canvasPreset).toEqual({ v0: 15, h: 20, g: 10 });
    expect(v1.options[v1.correctIndex]).toContain('t=2 s');
    expect(v1.options[v1.correctIndex]).toContain('x=30 m');
    expect(v1.options[v1.correctIndex]).toContain('v=25 m/s');

    const v2 = b.variants[1];
    const p2 = v2.canvasPreset;
    const t2 = Math.sqrt((2 * p2.h) / p2.g);
    const x2 = p2.v0 * t2;
    expect(p2).toEqual({ v0: 10, h: 20, g: 1.6 });
    expect(t2).toBeCloseTo(5, 10);
    expect(x2).toBeCloseTo(50, 10);
    expect(v2.options[v2.correctIndex]).toContain('t=5 s');
    expect(v2.options[v2.correctIndex]).toContain('x=50 m');
  });

  it('单摆：T=2π√(L/g)、ω=√(g/L)，小角下周期与振幅无关', () => {
    const a = atomById('harmonic-pendulum');
    const A = a.params.find((p) => p.key === 'A')!.defaultValue;
    const L = a.params.find((p) => p.key === 'L')!.defaultValue;
    const g = a.params.find((p) => p.key === 'g')!.defaultValue;
    const T = (2 * Math.PI) / Math.sqrt(g / L);
    const omega = Math.sqrt(g / L);
    expect(T).toBeCloseTo(2 * Math.PI * Math.sqrt(L / g), 12);
    expect(T).toBeGreaterThan(1.9);
    expect(T).toBeLessThan(2.1);
    expect(omega).toBeCloseTo(2 * Math.PI / T, 12);
    expect(A).toBeGreaterThan(0);

    const b = a.planetB!;
    const ruleA = b.livingFormula.causalRules.find((r) => r.paramKey === 'A')!;
    expect(ruleA.effects.A).toBe('up');
    expect(ruleA.effects.T).toBe('invariant');
    expect(ruleA.effects.omega).toBe('invariant');
    const ruleL = b.livingFormula.causalRules.find((r) => r.paramKey === 'L')!;
    expect(ruleL.effects.T).toBe('up');
    expect(ruleL.effects.omega).toBe('down');
    const ruleG = b.livingFormula.causalRules.find((r) => r.paramKey === 'g')!;
    expect(ruleG.effects.T).toBe('down');
    expect(ruleG.effects.omega).toBe('up');

    const v1 = b.variants[0];
    expect(v1.canvasPreset).toEqual({ A: 5, L: 1, g: 9.8 });
    expect(v1.options[v1.correctIndex]).toContain('2.01 s');
    const p1 = v1.canvasPreset;
    const T1 = 2 * Math.PI * Math.sqrt(p1.L / p1.g);
    expect(T1).toBeCloseTo(2.007, 2);

    const v2 = b.variants[1];
    const p2 = v2.canvasPreset;
    const T2 = 60.0 / 30;
    const g2 = (4 * Math.PI * Math.PI * p2.L) / (T2 * T2);
    expect(T2).toBeCloseTo(2.0, 10);
    expect(g2).toBeCloseTo(p2.g, 2);
    expect(v2.options[v2.correctIndex]).toContain('9.87');
  });

  it('单杆切割：E=BLv、I=E/R、F=B²L²v/R、P=E·I 与收尾速度准确', () => {
    const a = atomById('em-induction-rod');
    const B = a.params.find((p) => p.key === 'B')!.defaultValue;
    const L = a.params.find((p) => p.key === 'L')!.defaultValue;
    const v = a.params.find((p) => p.key === 'v')!.defaultValue;
    const R = a.params.find((p) => p.key === 'R')!.defaultValue;
    const E = B * L * v;
    const I = E / R;
    const F = B * I * L;
    const P = E * I;
    expect(E).toBeCloseTo(1.0, 12);
    expect(I).toBeCloseTo(1.0, 12);
    expect(F).toBeCloseTo(0.5, 12);
    expect(P).toBeCloseTo(1.0, 12);
    expect(F * v).toBeCloseTo(P, 12);

    const b = a.planetB!;
    const ruleB = b.livingFormula.causalRules.find((r) => r.paramKey === 'B')!;
    expect(ruleB.effects.E).toBe('up');
    expect(ruleB.effects.I).toBe('up');
    expect(ruleB.effects.F).toBe('up');
    expect(ruleB.effects.P).toBe('up');
    expect(ruleB.effects.vm).toBe('down');
    const ruleR = b.livingFormula.causalRules.find((r) => r.paramKey === 'R')!;
    expect(ruleR.effects.E).toBe('invariant');
    expect(ruleR.effects.I).toBe('down');
    expect(ruleR.effects.F).toBe('down');
    expect(ruleR.effects.P).toBe('down');
    expect(ruleR.effects.vm).toBe('up');
    const ruleV = b.livingFormula.causalRules.find((r) => r.paramKey === 'v')!;
    expect(ruleV.effects.vm).toBe('invariant');

    const v1 = b.variants[0];
    expect(v1.canvasPreset).toEqual({ B: 0.5, L: 1, v: 2, R: 1 });
    expect(v1.options[v1.correctIndex]).toContain('E=1.0 V');
    expect(v1.options[v1.correctIndex]).toContain('I=1.0 A');
    expect(v1.options[v1.correctIndex]).toContain('F=0.5 N');
    expect(v1.options[v1.correctIndex]).toContain('P=1.0 W');

    const v2 = b.variants[1];
    const p2 = v2.canvasPreset;
    const F0 = 1.0;
    const vm = (F0 * p2.R) / (p2.B * p2.B * p2.L * p2.L);
    expect(p2).toEqual({ B: 0.5, L: 1, v: 8, R: 2 });
    expect(vm).toBeCloseTo(8, 12);
    expect(v2.options[v2.correctIndex]).toContain('8 m/s');
  });

  it('双宇宙虫洞与实验注册表可解析', () => {
    for (const atom of VERTICAL_ATOMS) {
      expect(resolveWormholeTarget(atom, 'planet-a')).toBe(atom.id);
      expect(resolveWormholeTarget(atom, 'planet-b')).toBe(atom.id);
      expect(LAB_REGISTRY[atom.labId]).toBeDefined();
    }
    expect(Object.keys(LAB_REGISTRY)).toEqual(expect.arrayContaining([...CORE_ATOM_IDS]));
  });
});
