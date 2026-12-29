import type { PhysicsSemanticRole } from '../types/lagrange';

export interface SemanticPaletteEntry {
  role: PhysicsSemanticRole;
  label: string;
  light: string;
  dark: string;
  softLight: string;
  softDark: string;
  cssClass: string;
}

/**
 * 全站唯一矿物级 5 色物理语义色字典（低饱和、高对比、零霓虹）
 */
export const SEMANTIC_COLORS: Record<PhysicsSemanticRole, SemanticPaletteEntry> = {
  force: {
    role: 'force',
    label: '力 / 相互作用',
    light: '#B83B2A',
    dark: '#D47B6A',
    softLight: 'rgba(184, 59, 42, 0.10)',
    softDark: 'rgba(212, 123, 106, 0.14)',
    cssClass: 'sym-force'
  },
  kinematics: {
    role: 'kinematics',
    label: '速度 / 运动',
    light: '#235A8C',
    dark: '#7FA8CE',
    softLight: 'rgba(35, 90, 140, 0.10)',
    softDark: 'rgba(127, 168, 206, 0.14)',
    cssClass: 'sym-kinematics'
  },
  acceleration: {
    role: 'acceleration',
    label: '加速度 / 变化率',
    light: '#9A6B1F',
    dark: '#C8A86B',
    softLight: 'rgba(154, 107, 31, 0.11)',
    softDark: 'rgba(200, 168, 107, 0.15)',
    cssClass: 'sym-acceleration'
  },
  field: {
    role: 'field',
    label: '场 / 波 / 时空',
    light: '#1E6F5C',
    dark: '#76B39D',
    softLight: 'rgba(30, 111, 92, 0.10)',
    softDark: 'rgba(118, 179, 157, 0.14)',
    cssClass: 'sym-field'
  },
  energy: {
    role: 'energy',
    label: '能量 / 守恒量',
    light: '#634A8C',
    dark: '#A594C8',
    softLight: 'rgba(99, 74, 140, 0.10)',
    softDark: 'rgba(165, 148, 200, 0.14)',
    cssClass: 'sym-energy'
  },
  neutral: {
    role: 'neutral',
    label: '常量 / 几何参数',
    light: '#3F3E3A',
    dark: '#C4C1B8',
    softLight: 'rgba(63, 62, 58, 0.08)',
    softDark: 'rgba(196, 193, 184, 0.11)',
    cssClass: 'sym-neutral'
  }
};

export function semanticColor(role: PhysicsSemanticRole, surface: 'light-board' | 'dark-window' = 'light-board'): string {
  return surface === 'dark-window' ? SEMANTIC_COLORS[role].dark : SEMANTIC_COLORS[role].light;
}

/** 构造 KaTeX 活公式逐符号标记片段：\htmlData{sym=KEY}{\htmlClass{sym-ROLE}{LATEX}} */
export function symTex(key: string, role: PhysicsSemanticRole, latex: string): string {
  return `\\htmlData{sym=${key}}{\\htmlClass{sym-${role}}{${latex}}}`;
}
