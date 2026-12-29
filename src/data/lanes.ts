import type { DomainLaneId, EraId } from '../types/lagrange';

export interface DomainLaneMeta {
  id: DomainLaneId;
  title: string;
  enTitle: string;
  subtitle: string;
}

export interface EraMeta {
  id: EraId;
  roman: string;
  title: string;
  period: string;
  yearStart: number;
  yearEnd: number;
}

export const DOMAIN_LANES: DomainLaneMeta[] = [
  { id: 'mechanics-action', title: '变分与力学', enTitle: 'Mechanics & Action', subtitle: '运动、力、对称性与最小作用量' },
  { id: 'field-em-optics', title: '场、电磁与光', enTitle: 'Fields, EM & Optics', subtitle: '电磁统一、规范场与波动光学' },
  { id: 'thermo-stat', title: '热力学与统计', enTitle: 'Thermo & Statistical', subtitle: '熵、涌现、相变与微观统计' },
  { id: 'relativity-gravity', title: '相对论与引力', enTitle: 'Relativity & Gravity', subtitle: '时空度规、测地线与引力波' },
  { id: 'quantum-frontier', title: '量子与当代前沿', enTitle: 'Quantum & Frontier', subtitle: '叠加、概率幅、粒子与2026前沿' }
];

export const ERAS: EraMeta[] = [
  { id: 'ancient', roman: 'I', title: '古代自然哲思', period: '公元前 500 — 1500', yearStart: -500, yearEnd: 1500 },
  { id: 'scientific-rev', roman: 'II', title: '科学革命与力学奠基', period: '1543 — 1788', yearStart: 1543, yearEnd: 1788 },
  { id: 'classical-gold', roman: 'III', title: '场论与热统黄金时代', period: '1800 — 1899', yearStart: 1800, yearEnd: 1899 },
  { id: 'relativity-quantum', roman: 'IV', title: '相对论与量子风暴', period: '1900 — 1949', yearStart: 1900, yearEnd: 1949 },
  { id: 'modern-frontier', roman: 'V', title: '标准模型与当代前沿', period: '1950 — 2026', yearStart: 1950, yearEnd: 2026 }
];
