/**
 * Unified Schema for Virtual Coffee Bar
 * Decouples equipment data, steps, callouts, and simulation parameters
 * from 3D/2D renderers so new brewers can be added without engine rewrites.
 */

export type EquipmentId = 'moka-pot' | 'french-press' | 'v60-drip';

export type Locale = 'th' | 'en';

export type ThemeMode = 'light' | 'dark';

export type FlavorBalance = 'under' | 'balanced' | 'over';

export type StrengthLevel = 'light' | 'medium' | 'strong' | 'intense';

export type Vec3 = readonly [number, number, number];
export type ViewBox2D = readonly [number, number, number, number];

export interface CameraPreset {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov?: number;
}

export interface PartConfig {
  /** Stable entity ID across 3D, 2D SVG, steps, and raycasting */
  readonly id: string;
  /** Exact mesh/node name inside the exported .glb file */
  readonly meshName: string;
  /** Translation offset applied when Exploded View is enabled (glTF Y-up) */
  readonly explodeOffset: Vec3;
  /** 3D world-space anchor for projecting Callout Pins (glTF Y-up) */
  readonly calloutAnchor: Vec3;
  /** i18n key for short part name */
  readonly labelKey: string;
  /** i18n key for part role explanation */
  readonly descKey: string;
  /** Whether Cutaway clipping plane slices this part (default true) */
  readonly cutawayAffected?: boolean;
}

export interface StepConfig {
  readonly id: string;
  readonly index: number;
  /** Normalized timeline progress range [start, end] within 0..1 */
  readonly progressRange: readonly [number, number];
  /** Recommended camera framing for this step */
  readonly cameraPreset: CameraPreset;
  /** 2D SVG viewBox framing [x, y, width, height] for Auto-Focus */
  readonly viewBox2D: ViewBox2D;
  /** 2D SVG coordinates [x, y] where the pointer tooltip dot attaches */
  readonly pointerAnchor: readonly [number, number];
  /** Preferred side for the floating pointer tooltip card */
  readonly cardSide: 'left' | 'right';
  /** Stable part ID to emphasize in 3D & 2D during this step */
  readonly highlightPart: string | null;
  /** i18n key for short step pill / heading */
  readonly titleKey: string;
  /** i18n key for main step explanation */
  readonly descKey: string;
  /** i18n key for barista technique tip */
  readonly techniqueTipKey: string;
}

export interface WhatIfRange {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit: string;
}

export interface WhatIfParams {
  /** 1 = Fine, 2 = Medium-Fine, 3 = Medium, 4 = Medium-Coarse, 5 = Coarse */
  grind: number;
  /** Water temperature in Celsius */
  tempC: number;
  /** Total contact / brew time in seconds */
  timeSec: number;
  /** Brew ratio (grams of water per 1g coffee, e.g. 16 means 1:16) */
  ratio: number;
}

export interface WhatIfRanges {
  readonly grind: WhatIfRange;
  readonly tempC: WhatIfRange;
  readonly timeSec: WhatIfRange;
  readonly ratio: WhatIfRange;
}

export interface EquipmentConfig {
  readonly id: EquipmentId;
  readonly nameKey: string;
  readonly subtitleKey: string;
  readonly glbPath: string;
  readonly defaultCamera: CameraPreset;
  readonly defaultViewBox: ViewBox2D;
  readonly defaultCoffeeGram: number;
  readonly parts: readonly PartConfig[];
  readonly steps: readonly StepConfig[];
  readonly whatIfDefaults: WhatIfParams;
  readonly whatIfRanges: WhatIfRanges;
}

export interface ExtractionMetrics {
  /** Estimated extraction yield percentage (typically 14% - 26%) */
  readonly extractionYieldPct: number;
  /** Categorical strength level */
  readonly strengthLevel: StrengthLevel;
  /** Human-readable English strength label (e.g. 'Medium', 'Intense') */
  readonly strengthLabel: string;
  /** i18n key for localized strength label */
  readonly strengthLabelKey: string;
  /** Flavor balance state */
  readonly flavorBalance: FlavorBalance;
  /** Hex color driving 3D & 2D coffee liquid shaders */
  readonly liquidColorHex: string;
  /** Relative flow speed multiplier (0.25 - 1.5) for animations */
  readonly flowRate: number;
  /** Normalized crema / bloom foam intensity (0.0 - 1.0) */
  readonly cremaIntensity: number;
  /** i18n key for flavor diagnosis summary */
  readonly summaryKey: string;
  /** i18n key for actionable adjustment tip */
  readonly tipKey: string;
  /** Calculated water weight in grams */
  readonly waterGram: number;
  /** Reference coffee dose in grams */
  readonly coffeeGram: number;
}

export interface BrewingState {
  equipmentId: EquipmentId;
  locale: Locale;
  theme: ThemeMode;
  /** Normalized playback progress 0..1 */
  progress: number;
  activeStepIndex: number;
  isPlaying: boolean;
  autoFocus: boolean;
  cutaway: boolean;
  exploded: boolean;
  showCallouts: boolean;
  selectedPartId: string | null;
  inspectorOpen: boolean;
  whatIf: WhatIfParams;
  metrics: ExtractionMetrics;
}
