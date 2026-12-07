import type { EquipmentConfig, EquipmentId } from '../schema';
import { mokaPotConfig } from './moka-pot';
import { frenchPressConfig } from './french-press';
import { v60DripConfig } from './v60-drip';

export { mokaPotConfig, frenchPressConfig, v60DripConfig };

export const EQUIPMENT_LIST: readonly EquipmentConfig[] = [
  mokaPotConfig,
  frenchPressConfig,
  v60DripConfig,
];

export const EQUIPMENT_MAP: Readonly<Record<EquipmentId, EquipmentConfig>> = {
  'moka-pot': mokaPotConfig,
  'french-press': frenchPressConfig,
  'v60-drip': v60DripConfig,
};

export function getEquipmentConfig(id: EquipmentId): EquipmentConfig {
  return EQUIPMENT_MAP[id];
}

export function getStepIndexForProgress(config: EquipmentConfig, progress: number): number {
  const clamped = Math.min(1, Math.max(0, progress));
  for (let i = 0; i < config.steps.length; i++) {
    const step = config.steps[i];
    if (!step) continue;
    const [start, end] = step.progressRange;
    if (clamped >= start && (clamped < end || i === config.steps.length - 1)) {
      return i;
    }
  }
  return 0;
}
