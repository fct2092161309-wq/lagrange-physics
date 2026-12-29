import React, { Suspense, createElement, lazy } from 'react';
import type { LabModelId, LabRuntimeProps } from '../../types/lagrange';

import { ProjectileGravityLab } from './ProjectileGravityLab';
import { HarmonicPendulumLab } from './HarmonicPendulumLab';
import { EmInductionRodLab } from './EmInductionRodLab';

export const PlaceholderLab: React.FC<LabRuntimeProps> = ({ labId, surface }) => {
  const dark = surface === 'dark-window';
  return createElement(
    'div',
    {
      className: `flex h-full w-full items-center justify-center text-sm ${
        dark ? 'bg-[#090D16] text-slate-300' : 'bg-white text-zinc-500'
      }`
    },
    `实验引擎加载中：${labId}`
  );
};

function wrapLazy(
  loader: () => Promise<{ default: React.ComponentType<LabRuntimeProps> }>
): React.ComponentType<LabRuntimeProps> {
  const LazyComp = lazy(loader);
  const Wrapped: React.FC<LabRuntimeProps> = (props) =>
    createElement(
      Suspense,
      { fallback: createElement(PlaceholderLab, props) },
      createElement(LazyComp, props)
    );
  return Wrapped;
}

export const LAB_REGISTRY: Record<LabModelId, React.ComponentType<LabRuntimeProps>> = {
  // Phase 1 核心竖切 3 实验（首屏零延迟直出）
  'projectile-gravity': ProjectileGravityLab,
  'harmonic-pendulum': HarmonicPendulumLab,
  'em-induction-rod': EmInductionRodLab,

  // Phase 2 星球 A 高阶 3D / 变分 / 量子 6 实验（按需懒加载）
  'gravity-well-3d': wrapLazy(() => import('./advanced/GravityWell3DLab')),
  'hydrogen-orbital-3d': wrapLazy(() => import('./advanced/HydrogenOrbital3DLab')),
  'em-wave-3d': wrapLazy(() => import('./advanced/EmWave3DLab')),
  'binary-gw-3d': wrapLazy(() => import('./advanced/BinaryGravitationalWaves3DLab')),
  'least-action-path': wrapLazy(() => import('./advanced/LeastActionPathLab')),
  'double-slit-quantum': wrapLazy(() => import('./advanced/DoubleSlitQuantumLab')),

  // Phase 3A 中国高中高频压轴 11 实验（按需懒加载）
  'inclined-plane': wrapLazy(() => import('./senior/InclinedPlaneLab')),
  'block-plank': wrapLazy(() => import('./senior/BlockPlankLab')),
  'conveyor-belt': wrapLazy(() => import('./senior/ConveyorBeltLab')),
  'vertical-circle': wrapLazy(() => import('./senior/VerticalCircleLab')),
  'electric-deflection': wrapLazy(() => import('./senior/ElectricDeflectionLab')),
  'magnetic-bounded': wrapLazy(() => import('./senior/MagneticBoundedLab')),
  'connected-springs': wrapLazy(() => import('./senior2/ConnectedSpringsLab')),
  'orbital-transfer': wrapLazy(() => import('./senior2/OrbitalTransferLab')),
  'elastic-collision': wrapLazy(() => import('./senior2/ElasticCollisionLab')),
  'transformer-ac': wrapLazy(() => import('./senior2/TransformerAcLab')),
  'wave-vibration-dual': wrapLazy(() => import('./senior2/WaveVibrationDualLab')),

  // Phase 3B 中国初中高频重难点 12 实验（按需懒加载）
  'convex-lens': wrapLazy(() => import('./junior/ConvexLensLab')),
  'dynamic-circuit': wrapLazy(() => import('./junior/DynamicCircuitLab')),
  'buoyancy-level': wrapLazy(() => import('./junior/BuoyancyLevelLab')),
  'pulley-lever': wrapLazy(() => import('./junior/PulleyLeverLab')),
  'ohms-power': wrapLazy(() => import('./junior/OhmsPowerLab')),
  'liquid-pressure': wrapLazy(() => import('./junior/LiquidPressureLab')),
  'plane-mirror-refraction': wrapLazy(() => import('./junior2/PlaneMirrorRefractionLab')),
  'lever-min-force': wrapLazy(() => import('./junior2/LeverMinForceLab')),
  'heat-engine-capacity': wrapLazy(() => import('./junior2/HeatEngineCapacityLab')),
  'electromagnet-solenoid': wrapLazy(() => import('./junior2/ElectromagnetSolenoidLab')),
  'home-circuit-safety': wrapLazy(() => import('./junior2/HomeCircuitSafetyLab')),
  'phase-change-curve': wrapLazy(() => import('./junior2/PhaseChangeCurveLab')),

  // Phase 4 中国高中全覆盖压轴 10 实验（支持画布直接交互）
  'chase-encounter': wrapLazy(() => import('./senior3/ChaseEncounterLab')),
  'vehicle-startup': wrapLazy(() => import('./senior3/VehicleStartupLab')),
  'boat-recoil': wrapLazy(() => import('./senior3/BoatRecoilLab')),
  'binary-star-orbit': wrapLazy(() => import('./senior3/BinaryStarOrbitLab')),
  'point-charge-field': wrapLazy(() => import('./senior3/PointChargeFieldLab')),
  'velocity-selector-cyclotron': wrapLazy(() => import('./senior3/VelocitySelectorCyclotronLab')),
  'double-rod-induction': wrapLazy(() => import('./senior3/DoubleRodInductionLab')),
  'ideal-gas-piston': wrapLazy(() => import('./senior3/IdealGasPistonLab')),
  'total-reflection-prism': wrapLazy(() => import('./senior3/TotalReflectionPrismLab')),
  'photoelectric-bohr': wrapLazy(() => import('./senior3/PhotoelectricBohrLab'))
};

export function getLabComponent(labId: LabModelId): React.ComponentType<LabRuntimeProps> {
  return LAB_REGISTRY[labId] ?? PlaceholderLab;
}
