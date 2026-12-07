/**
 * Unified Lesson Content Schema (Original Synthesized Specification)
 *
 * ออกแบบขึ้นใหม่เพื่อแยกเนื้อหาบทเรียน (Declarative Data) ออกจาก
 * เอนจินแสดงผล (2D SVG / DOM Graph / WebGL 3D) และตัวแก้สมการ (Solver)
 * รองรับ 4 โหมดการสอนหลัก, ระบบ Multi-locale i18n, Routing และ Persistence
 */

export type PedagogyMode =
  | 'step-through'
  | 'explore'
  | 'what-if'
  | 'engineering-sandbox';

export type RoutingStrategy = 'hash' | 'path' | 'query' | 'memory';

export type SceneEngine = 'svg-iso' | 'dom-svg-graph' | 'webgl-3d' | 'hybrid';

export type LocaleCode = string; // e.g. 'en', 'th', 'ja', 'ar', 'he'

// ============================================================================
// 1. Course Manifest, Routing & i18n Configuration
// ============================================================================

export interface SupportedLocale {
  code: LocaleCode;
  label: string;
  rtl?: boolean;
  /** ชื่อ chunk สำหรับ lazy-load หรือ pattern path เช่น 'locales/{lang}/{chapter}.json' */
  chunkPathPattern?: string;
}

export interface I18nConfig {
  defaultLocale: LocaleCode;
  supportedLocales: SupportedLocale[];
  /** รูปแบบการโหลดคำแปล: ก้อนเดียวต่อภาษา, แบ่งตามช่วงบท, หรือแยกตามรายบท */
  loadingStrategy: 'per-locale-monolith' | 'split-core-later' | 'per-lesson-matrix';
  /** ลำดับความสำคัญของการเลือกภาษาเริ่มต้น */
  detectionOrder: Array<'query' | 'path' | 'storage' | 'navigator' | 'default'>;
  /** คีย์สำหรับ pattern/regex substitution ในข้อความสอนแบบ dynamic */
  patternBundleKey?: string;
}

export interface StorageNamespaceConfig {
  /** Prefix หลักของโปรเจกต์ เช่น 'my-course:v1' (หลีกเลี่ยงชื่อชนกันบนโดเมนเดียว) */
  namespace: string;
  /** ใช้ URL params ร่วมด้วยหรือไม่ (จำเป็นสำหรับโหมด engineering-sandbox ที่แชร์ state ฉาก) */
  syncStateToUrl?: boolean;
  maxRecentItems?: number;
}

export interface ChapterMeta {
  id: string;
  order: number;
  titleKey: string;
  accentToken?: string;
  lessonIds: string[];
}

export interface CourseManifest {
  id: string;
  titleKey: string;
  routingStrategy: RoutingStrategy;
  i18n: I18nConfig;
  storage: StorageNamespaceConfig;
  chapters: ChapterMeta[];
  /** เปิด Command Search Palette (Cmd/Ctrl+K) เมื่อคลังบทเรียนมีขนาดใหญ่ (เช่น >= 30 บท) */
  enableCommandSearch?: boolean;
}

// ============================================================================
// 2. Progress & Client-Side Persistence State
// ============================================================================

export type LessonCompletionStatus = 'not-started' | 'in-progress' | 'completed';

export interface LessonProgressRecord {
  status: LessonCompletionStatus;
  /** ตำแหน่ง step ล่าสุด (สำหรับ step-through) */
  lastStepId?: string;
  lastStepIndex?: number;
  /** รายการ objectives หรือ experiments ที่ผู้เรียนทำสำเร็จแล้ว */
  completedObjectives?: string[];
  updatedAtIso: string;
}

export interface RecentLessonEntry {
  lessonId: string;
  stepIndex?: number;
  visitedAtIso: string;
}

export interface PersistedCourseState {
  version: number;
  lang: LocaleCode;
  theme?: 'light' | 'dark' | 'system';
  progressByLesson: Record<string, LessonProgressRecord>;
  recentLessons: RecentLessonEntry[];
  /** ค่าพารามิเตอร์ที่ผู้เรียนปรับค้างไว้ในโหมด what-if / engineering-sandbox */
  savedParamsByLesson: Record<string, Record<string, string | number | boolean>>;
  uiPreferences: {
    viewMode?: string;
    playbackSpeed?: number;
    showLabels?: boolean;
    showGrid?: boolean;
    reducedMotion?: boolean;
    inspectorHeightPx?: number;
  };
}

// ============================================================================
// 3. Unified Lesson Definition
// ============================================================================

export interface UnifiedLesson {
  id: string;
  chapterId: string;
  mode: PedagogyMode;
  meta: {
    titleKey: string;
    summaryKey: string;
    difficulty?: 'beginner' | 'intermediate' | 'advanced';
    estimatedMinutes?: number;
    tags?: string[];
    prerequisites?: string[];
  };
  /** นิยามฉากและ entity ที่มี ID คงที่เพื่อให้ Scene Diff / Raycast ซิงก์ได้ 1:1 */
  scene: SceneSpec;
  /** แผงความรู้ด้านข้างหรือแท็บประกอบ (รองรับ Dual-Pane / 4-Tab Workbench) */
  panels: LessonPanelsSpec;
  /** โหมด A: Step-through (บังคับเมื่อ mode === 'step-through', เสริมได้ในโหมดอื่น) */
  steps?: LessonStep[];
  /** โหมด B: Explore (บังคับเมื่อ mode === 'explore') */
  exploreItems?: ExploreSubject[];
  /** โหมด C & D: What-if / Engineering Sandbox (บังคับเมื่อ mode เป็น 'what-if' | 'engineering-sandbox') */
  simulation?: SimulationSpec;
}

// ============================================================================
// 4. Shared Scene & Panel Specs (Engine-Agnostic)
// ============================================================================

export interface SceneEntity {
  id: string;
  kind: string;
  labelKey?: string;
  anchor3D?: [number, number, number];
  props?: Record<string, string | number | boolean>;
}

export interface SceneLink {
  id: string;
  fromEntityId: string;
  toEntityId: string;
  kind?: 'wire' | 'fk' | 'network' | 'pointer' | 'mechanical';
  waypoints?: Array<[number, number, number]>;
}

export interface SceneSpec {
  engine: SceneEngine;
  /** ใช้เมื่อแยกโหลดฉาก 3D/Asset เป็น chunk เฉพาะบท */
  chunkId?: string;
  /** ระบุว่าต้องมี 2D Schematic/Read-only fallback เมื่อ WebGL context ล้มเหลว */
  fallbackMode?: '2d-svg-schematic' | 'read-only-summary';
  viewportPreset?: {
    azimuthDeg?: number;
    elevationDeg?: number;
    zoom?: number;
  };
  entities: SceneEntity[];
  connections?: SceneLink[];
}

export interface RichBlock {
  type: 'paragraph' | 'schematic-ref' | 'callout' | 'list';
  contentKey: string;
  diagramId?: string;
}

export interface InspectablePart {
  id: string;
  entityId: string;
  nameKey: string;
  roleKey: string;
  specs?: Record<string, string | number>;
  calloutSide?: 'left' | 'right' | 'top' | 'bottom';
}

export interface ReadOnlyCodeSpec {
  language: 'pseudocode' | 'sql' | 'cpp' | 'http' | 'json';
  lines: string[];
  /** ฝังตัวแปรปรับค่าได้ในโค้ดแบบ read-only (Constrained Parameter Tinkering) */
  inlineParams?: Array<{
    paramKey: string;
    lineIndex: number;
    tokenMatch: string;
    controlId: string;
  }>;
}

export interface LessonPanelsSpec {
  overview?: RichBlock[];
  concepts?: Array<{ titleKey: string; bodyKey: string; diagramRef?: string }>;
  parts?: InspectablePart[];
  maths?: Array<{ labelKey: string; formulaTex: string; liveBindingKey?: string }>;
  codeTemplate?: ReadOnlyCodeSpec;
}

// ============================================================================
// 5. Mode A: Step-Through (Guided Visual Storytelling)
// ============================================================================

export type StepBadge =
  | 'CONCEPT'
  | 'PROBLEM'
  | 'IDEA'
  | 'GROW'
  | 'TECHNIQUE'
  | 'QUERY'
  | 'EXECUTION'
  | 'SUMMARY';

export interface LessonStep {
  id: string;
  index: number;
  badge: StepBadge;
  titleKey: string;
  bodyKey: string;
  /** รองรับการเชื่อมโยงข้ามขั้นแบบระบุชื่อ (ถ้าไม่ระบุจะเรียงตาม index) */
  nextStepId?: string;
  callout?: {
    tone: 'info' | 'key-idea' | 'watch-out' | 'rule-of-thumb';
    textKey: string;
  };
  diffNotes?: Array<{
    op: 'add' | 'update' | 'remove';
    textKey: string;
  }>;
  sceneState: {
    visibleEntityIds: string[];
    highlightedEntityIds?: string[];
    entityOverrides?: Record<string, Record<string, string | number | boolean>>;
    activeFlows?: Array<{
      linkId: string;
      flowType: string;
      speed?: number;
      lost?: boolean;
    }>;
    cameraFocusEntityIds?: string[];
  };
  highlightedCodeLines?: number[];
  metrics?: Array<{
    key: string;
    labelKey: string;
    value: string | number;
    status?: 'neutral' | 'good' | 'warn' | 'danger';
  }>;
  facts?: Array<{
    labelKey: string;
    value: string;
    tone?: 'default' | 'muted' | 'accent';
  }>;
  unlockedObjectiveIds?: string[];
}

// ============================================================================
// 6. Mode B: Explore (Spatial & Structural Discovery)
// ============================================================================

export interface ExploreSubject {
  id: string;
  entityId: string;
  titleKey: string;
  verdict?: 'safe' | 'caution' | 'danger' | 'neutral';
  summaryKey: string;
  features: Array<{
    id: string;
    labelKey: string;
    detailKey: string;
    anchor3D?: [number, number, number];
  }>;
}

// ============================================================================
// 7. Mode C & D: What-If & Engineering Sandbox
// ============================================================================

export type SimControl =
  | {
      id: string;
      key: string;
      kind: 'toggle';
      labelKey: string;
      defaultValue: boolean;
      urlParamKey?: string;
    }
  | {
      id: string;
      key: string;
      kind: 'range';
      labelKey: string;
      min: number;
      max: number;
      step: number;
      unit?: string;
      defaultValue: number;
      urlParamKey?: string;
    }
  | {
      id: string;
      key: string;
      kind: 'choice' | 'quadrant';
      labelKey: string;
      options: Array<{ value: string; labelKey: string }>;
      defaultValue: string;
      urlParamKey?: string;
    }
  | {
      id: string;
      key: string;
      kind: 'press';
      labelKey: string;
      actionName: string;
    };

export interface LiveChartSpec {
  id: string;
  kind: 'time-series' | 'xy' | 'truth-table' | 'bar-load';
  titleKey: string;
  unit: string;
  windowSeconds?: number;
  thresholds?: Array<{ value: number; labelKey: string }>;
}

export interface SimulationSpec {
  solverType:
    | 'steady-state'
    | 'transient-ode'
    | 'behavioral-fsm'
    | 'kinematic-physics';
  /** ต้อง clamp dt เสมอเพื่อป้องกันสมการเพี้ยนเมื่อเฟรมเรตตก */
  fixedDtSeconds: number;
  maxSubsteps?: number;
  controls: SimControl[];
  /** เปิดให้เกิด fault / failure states (เช่น short-circuit, overload, thermal trip) ในโหมด what-if */
  faultInjectionEnabled?: boolean;
  charts?: LiveChartSpec[];
  /** คำแนะนำการทดลองแบบปลายเปิด (เช่น "THINGS TO TRY" ในโหมด engineering-sandbox) */
  guidedExperiments?: Array<{
    id: string;
    promptKey: string;
    targetStateHint?: Record<string, string | number | boolean>;
  }>;
  /** โหมดมุมมองและสภาพแวดล้อมสำหรับ engineering-sandbox (เช่น render modes, terrain presets) */
  sandboxOptions?: {
    renderModes?: Array<'shaded' | 'line' | 'x-ray'>;
    supportsExplodeView?: boolean;
    environmentPresets?: Array<{ id: string; labelKey: string }>;
  };
}
