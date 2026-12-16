import { reflectionConfig } from './reflectionConfig';
import { ohmsConfig } from './ohmsConfig';
import { pendulumConfig } from './pendulumConfig';
import { projectileConfig, refractionConfig } from './physicsConfigs';
import {
  acidsBasesConfig,
  reactionRateConfig,
  separationConfig,
  changesConfig,
} from './chemistryConfigs';
import { cellExplorerConfig, microscopeConfig, mitosisConfig } from './biologyConfigs';

export const EXPERIMENT_CONFIGS = {
  'reflection-of-light': reflectionConfig,
  'ohms-law': ohmsConfig,
  'simple-pendulum': pendulumConfig,
  'projectile-motion': projectileConfig,
  'refraction-of-light': refractionConfig,
  'acids-and-bases': acidsBasesConfig,
  'reaction-rate': reactionRateConfig,
  'separation-of-mixtures': separationConfig,
  'physical-chemical-changes': changesConfig,
  'cell-explorer': cellExplorerConfig,
  'virtual-microscope': microscopeConfig,
  'mitosis-stages': mitosisConfig,
};

export function getExperimentConfig(id) {
  return EXPERIMENT_CONFIGS[id] || null;
}
