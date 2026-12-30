import { describe, expect, it } from 'vitest';
import { ATOMS, DOMAIN_LANES, ERAS, EVENTS, FIGURES, getPlanetBAtoms, resolveWormholeTarget } from '../src/data';
import { LAB_REGISTRY } from '../src/components/labs/registry';
import { renderLivingLatex } from '../src/lib/katexLiving';

describe('Lagrange Full Catalog Integrity (56 Atoms × 56 Labs)', () => {
  it('contains all 56 unique KnowledgeAtoms, >=24 Figures, and >=30 Events', () => {
    expect(ATOMS.length).toBe(56);
    const ids = new Set(ATOMS.map((a) => a.id));
    expect(ids.size).toBe(56);
    expect(FIGURES.length).toBeGreaterThanOrEqual(24);
    expect(EVENTS.length).toBeGreaterThanOrEqual(30);
  });

  it('covers all 5 eras and all 5 domain lanes across atoms, figures, and events', () => {
    const eraIds = new Set(ERAS.map((e) => e.id));
    const laneIds = new Set(DOMAIN_LANES.map((l) => l.id));
    for (const era of eraIds) {
      expect(FIGURES.some((f) => f.era === era)).toBe(true);
      expect(EVENTS.some((e) => e.era === era)).toBe(true);
    }
    for (const lane of laneIds) {
      expect(ATOMS.some((a) => a.domain === lane)).toBe(true);
      expect(FIGURES.some((f) => f.domain === lane)).toBe(true);
      expect(EVENTS.some((e) => e.domain === lane)).toBe(true);
    }
  });

  it('registers a concrete interactive lab component for every single atom', () => {
    for (const atom of ATOMS) {
      expect(LAB_REGISTRY[atom.labId]).toBeDefined();
      expect(atom.params.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('has valid Planet B living formulas, sym hooks, variants presets, and textbook version matrices', () => {
    const bAtoms = getPlanetBAtoms();
    expect(bAtoms.length).toBe(50); // 3 vertical + 21 senior + 12 junior + 6 junior exp + 8 senior exp
    const juniorCount = bAtoms.filter((a) => a.planetB?.stage === 'junior').length;
    const seniorCount = bAtoms.filter((a) => a.planetB?.stage === 'senior').length;
    const expCount = bAtoms.filter((a) => a.planetB?.isExperiment).length;
    expect(juniorCount).toBeGreaterThanOrEqual(18);
    expect(seniorCount).toBeGreaterThanOrEqual(32);
    expect(expCount).toBe(14);

    for (const atom of bAtoms) {
      const pb = atom.planetB!;
      const html = renderLivingLatex(pb.livingFormula.primaryLatex, true);
      expect(html).toContain('data-sym=');
      expect(pb.livingFormula.symbols.length).toBeGreaterThanOrEqual(2);
      expect(pb.livingFormula.derivationChain.length).toBeGreaterThanOrEqual(3);
      expect(pb.livingFormula.causalRules.length).toBeGreaterThanOrEqual(1);
      expect(pb.methods.length).toBeGreaterThanOrEqual(3);
      expect(pb.pitfalls.length).toBeGreaterThanOrEqual(2);
      expect(pb.variants.length).toBeGreaterThanOrEqual(2);

      const paramKeys = new Set(atom.params.map((p) => p.key));
      for (const variant of pb.variants) {
        expect(variant.correctIndex).toBeGreaterThanOrEqual(0);
        expect(variant.correctIndex).toBeLessThan(variant.options.length);
        for (const k of Object.keys(variant.canvasPreset)) {
          expect(paramKeys.has(k), `atom=${atom.id} variant=${variant.id} preset key ${k}`).toBe(true);
        }
      }
      expect(Object.keys(pb.versionMatrix).length).toBeGreaterThanOrEqual(5);
    }
  });

  it('resolves cross-universe wormholes and figure references without dangling IDs', () => {
    const atomIds = new Set(ATOMS.map((a) => a.id));
    const figureIds = new Set(FIGURES.map((f) => f.id));

    for (const atom of ATOMS) {
      for (const fid of atom.figureIds) {
        expect(figureIds.has(fid), `atom=${atom.id} missing figure ${fid}`).toBe(true);
      }
      const targetB = resolveWormholeTarget(atom, 'planet-b');
      expect(targetB && atomIds.has(targetB)).toBe(true);
      const targetA = resolveWormholeTarget(atom, 'planet-a');
      expect(targetA && atomIds.has(targetA)).toBe(true);
    }
  });
});
