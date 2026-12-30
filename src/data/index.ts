import type { HistoricalFigure, KnowledgeAtom } from '../types/lagrange';
import { VERTICAL_ATOMS } from './atoms-vertical';
import { ADVANCED_ATOMS } from './atoms-advanced';
import { SENIOR_ATOMS } from './atoms-senior';
import { SENIOR3A_ATOMS } from './atoms-senior3a';
import { SENIOR3B_ATOMS } from './atoms-senior3b';
import { JUNIOR_ATOMS } from './atoms-junior';
import { JUNIOR2_ATOMS } from './atoms-junior2';
import { EXP_JUNIOR_ATOMS } from './atoms-exp-junior';
import { EXP_SENIOR_ATOMS } from './atoms-exp-senior';
import { FIGURES } from './figures';

export { DOMAIN_LANES, ERAS } from './lanes';
export { TEXTBOOK_VERSIONS, TEXTBOOK_VERSION_MAP } from './versions';
export { FIGURES } from './figures';
export { EVENTS } from './events';
export { VERTICAL_ATOMS } from './atoms-vertical';
export { ADVANCED_ATOMS } from './atoms-advanced';
export { SENIOR_ATOMS } from './atoms-senior';
export { SENIOR3A_ATOMS } from './atoms-senior3a';
export { SENIOR3B_ATOMS } from './atoms-senior3b';
export { JUNIOR_ATOMS } from './atoms-junior';
export { JUNIOR2_ATOMS } from './atoms-junior2';
export { EXP_JUNIOR_ATOMS } from './atoms-exp-junior';
export { EXP_SENIOR_ATOMS } from './atoms-exp-senior';

/**
 * 全站统一 56 个「知识原子」总表：
 * - 3 个跨双宇宙标杆竖切原子（平抛引力、简谐单摆、单杆电磁感应）
 * - 6 个星球 A 高阶 3D / 变分 / 量子原子
 * - 21 个中国全版本高中高频压轴模型原子（+3 竖切共 24 个高中经典模型）
 * - 12 个中国全版本初中高频重难点模型原子
 * - 14 个初高中课本必做学生实验原子（初中 6 + 高中 8）
 */
export const ATOMS: KnowledgeAtom[] = [
  ...VERTICAL_ATOMS,
  ...ADVANCED_ATOMS,
  ...SENIOR_ATOMS,
  ...SENIOR3A_ATOMS,
  ...SENIOR3B_ATOMS,
  ...JUNIOR_ATOMS,
  ...JUNIOR2_ATOMS,
  ...EXP_JUNIOR_ATOMS,
  ...EXP_SENIOR_ATOMS
];

export function getAtomById(id: string | null | undefined): KnowledgeAtom | undefined {
  if (!id) return ATOMS[0];
  return ATOMS.find((a) => a.id === id) ?? ATOMS[0];
}

export function getFigureById(id: string): HistoricalFigure | undefined {
  return FIGURES.find((f) => f.id === id);
}

export function getPlanetBAtoms(): KnowledgeAtom[] {
  return ATOMS.filter((a) => Boolean(a.planetB));
}

export function resolveWormholeTarget(
  atom: KnowledgeAtom | undefined,
  targetUniverse: 'planet-a' | 'planet-b'
): string | null {
  if (!atom) return null;
  if (targetUniverse === 'planet-a') return atom.id;
  if (atom.planetB) return atom.id;
  if (atom.wormholeBId) return atom.wormholeBId;
  return getPlanetBAtoms()[0]?.id ?? null;
}
