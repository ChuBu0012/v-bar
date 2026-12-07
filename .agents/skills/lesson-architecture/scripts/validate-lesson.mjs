#!/usr/bin/env node
/**
 * Zero-Dependency Lesson Config Validator
 * ตรวจสอบโครงสร้าง JSON ของบทเรียน (UnifiedLesson หรือ Course Bundle)
 * ว่ามี field บังคับครบ และอ้างอิง ID / ลิงก์ step / entities ได้ถูกต้องสอดคล้องกัน
 *
 * Usage:
 *   node scripts/validate-lesson.mjs <path/to/lesson-or-course.json>
 *   node scripts/validate-lesson.mjs --self-test
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const VALID_MODES = new Set([
  'step-through',
  'explore',
  'what-if',
  'engineering-sandbox',
]);
const VALID_ROUTING = new Set(['hash', 'path', 'query', 'memory']);
const VALID_ENGINES = new Set([
  'svg-iso',
  'dom-svg-graph',
  'webgl-3d',
  'hybrid',
]);
const VALID_BADGES = new Set([
  'CONCEPT',
  'PROBLEM',
  'IDEA',
  'GROW',
  'TECHNIQUE',
  'QUERY',
  'EXECUTION',
  'SUMMARY',
]);
const VALID_SOLVERS = new Set([
  'steady-state',
  'transient-ode',
  'behavioral-fsm',
  'kinematic-physics',
]);
const VALID_CONTROL_KINDS = new Set([
  'toggle',
  'range',
  'choice',
  'quadrant',
  'press',
]);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validate a single UnifiedLesson object.
 * @param {unknown} lesson
 * @param {string} prefix
 * @returns {string[]}
 */
export function validateLesson(lesson, prefix = 'lesson') {
  const errors = [];

  if (!isPlainObject(lesson)) {
    return [`${prefix}: must be a JSON object`];
  }

  if (!isNonEmptyString(lesson.id)) {
    errors.push(`${prefix}.id: required non-empty string`);
  }
  if (!isNonEmptyString(lesson.chapterId)) {
    errors.push(`${prefix}.chapterId: required non-empty string`);
  }
  if (!VALID_MODES.has(lesson.mode)) {
    errors.push(
      `${prefix}.mode: must be one of [${[...VALID_MODES].join(', ')}]`,
    );
  }

  // Meta
  if (!isPlainObject(lesson.meta)) {
    errors.push(`${prefix}.meta: required object`);
  } else {
    if (!isNonEmptyString(lesson.meta.titleKey)) {
      errors.push(`${prefix}.meta.titleKey: required non-empty string`);
    }
    if (!isNonEmptyString(lesson.meta.summaryKey)) {
      errors.push(`${prefix}.meta.summaryKey: required non-empty string`);
    }
  }

  // Scene & Entity Identity Map
  const entityIds = new Set();
  const linkIds = new Set();

  if (!isPlainObject(lesson.scene)) {
    errors.push(`${prefix}.scene: required object`);
  } else {
    if (!VALID_ENGINES.has(lesson.scene.engine)) {
      errors.push(
        `${prefix}.scene.engine: must be one of [${[...VALID_ENGINES].join(', ')}]`,
      );
    }
    if (!Array.isArray(lesson.scene.entities)) {
      errors.push(`${prefix}.scene.entities: required array`);
    } else {
      lesson.scene.entities.forEach((entity, idx) => {
        const ep = `${prefix}.scene.entities[${idx}]`;
        if (!isPlainObject(entity)) {
          errors.push(`${ep}: must be an object`);
          return;
        }
        if (!isNonEmptyString(entity.id)) {
          errors.push(`${ep}.id: required non-empty string`);
        } else if (entityIds.has(entity.id)) {
          errors.push(`${ep}.id: duplicate entity id "${entity.id}"`);
        } else {
          entityIds.add(entity.id);
        }
        if (!isNonEmptyString(entity.kind)) {
          errors.push(`${ep}.kind: required non-empty string`);
        }
      });
    }

    if (lesson.scene.connections !== undefined) {
      if (!Array.isArray(lesson.scene.connections)) {
        errors.push(`${prefix}.scene.connections: must be an array`);
      } else {
        lesson.scene.connections.forEach((link, idx) => {
          const lp = `${prefix}.scene.connections[${idx}]`;
          if (!isPlainObject(link)) {
            errors.push(`${lp}: must be an object`);
            return;
          }
          if (!isNonEmptyString(link.id)) {
            errors.push(`${lp}.id: required non-empty string`);
          } else if (linkIds.has(link.id)) {
            errors.push(`${lp}.id: duplicate connection id "${link.id}"`);
          } else {
            linkIds.add(link.id);
          }
          if (!entityIds.has(link.fromEntityId)) {
            errors.push(
              `${lp}.fromEntityId: unknown entity "${link.fromEntityId}"`,
            );
          }
          if (!entityIds.has(link.toEntityId)) {
            errors.push(`${lp}.toEntityId: unknown entity "${link.toEntityId}"`);
          }
        });
      }
    }
  }

  // Panels
  if (!isPlainObject(lesson.panels)) {
    errors.push(`${prefix}.panels: required object`);
  } else if (Array.isArray(lesson.panels.parts)) {
    lesson.panels.parts.forEach((part, idx) => {
      const pp = `${prefix}.panels.parts[${idx}]`;
      if (!isPlainObject(part) || !isNonEmptyString(part.id)) {
        errors.push(`${pp}.id: required non-empty string`);
        return;
      }
      if (!entityIds.has(part.entityId)) {
        errors.push(`${pp}.entityId: unknown entity "${part.entityId}"`);
      }
      if (!isNonEmptyString(part.nameKey) || !isNonEmptyString(part.roleKey)) {
        errors.push(`${pp}: nameKey and roleKey are required`);
      }
    });
  }

  // Mode A: step-through
  if (lesson.mode === 'step-through') {
    if (!Array.isArray(lesson.steps) || lesson.steps.length === 0) {
      errors.push(`${prefix}.steps: must be a non-empty array for step-through`);
    } else {
      const stepIds = new Set();
      const indices = [];

      lesson.steps.forEach((step, idx) => {
        const sp = `${prefix}.steps[${idx}]`;
        if (!isPlainObject(step)) {
          errors.push(`${sp}: must be an object`);
          return;
        }
        if (!isNonEmptyString(step.id)) {
          errors.push(`${sp}.id: required non-empty string`);
        } else if (stepIds.has(step.id)) {
          errors.push(`${sp}.id: duplicate step id "${step.id}"`);
        } else {
          stepIds.add(step.id);
        }

        if (typeof step.index !== 'number' || !Number.isInteger(step.index)) {
          errors.push(`${sp}.index: required integer`);
        } else {
          indices.push(step.index);
        }

        if (!VALID_BADGES.has(step.badge)) {
          errors.push(
            `${sp}.badge: must be one of [${[...VALID_BADGES].join(', ')}]`,
          );
        }
        if (!isNonEmptyString(step.titleKey)) {
          errors.push(`${sp}.titleKey: required non-empty string`);
        }
        if (!isNonEmptyString(step.bodyKey)) {
          errors.push(`${sp}.bodyKey: required non-empty string`);
        }

        if (!isPlainObject(step.sceneState)) {
          errors.push(`${sp}.sceneState: required object`);
        } else {
          if (!Array.isArray(step.sceneState.visibleEntityIds)) {
            errors.push(`${sp}.sceneState.visibleEntityIds: required array`);
          } else {
            for (const eid of step.sceneState.visibleEntityIds) {
              if (!entityIds.has(eid)) {
                errors.push(
                  `${sp}.sceneState.visibleEntityIds: unknown entity "${eid}"`,
                );
              }
            }
          }
          for (const key of ['highlightedEntityIds', 'cameraFocusEntityIds']) {
            if (Array.isArray(step.sceneState[key])) {
              for (const eid of step.sceneState[key]) {
                if (!entityIds.has(eid)) {
                  errors.push(`${sp}.sceneState.${key}: unknown entity "${eid}"`);
                }
              }
            }
          }
          if (Array.isArray(step.sceneState.activeFlows)) {
            step.sceneState.activeFlows.forEach((flow, fIdx) => {
              if (!linkIds.has(flow?.linkId)) {
                errors.push(
                  `${sp}.sceneState.activeFlows[${fIdx}].linkId: unknown connection "${flow?.linkId}"`,
                );
              }
            });
          }
        }
      });

      // Validate contiguous indices (0..N-1 or 1..N)
      if (indices.length === lesson.steps.length) {
        const start = indices[0];
        if (start !== 0 && start !== 1) {
          errors.push(
            `${prefix}.steps[0].index: must start at 0 or 1 (got ${start})`,
          );
        } else {
          indices.forEach((val, idx) => {
            if (val !== start + idx) {
              errors.push(
                `${prefix}.steps[${idx}].index: expected ${start + idx}, got ${val}`,
              );
            }
          });
        }
      }

      // Validate explicit nextStepId links if provided
      lesson.steps.forEach((step, idx) => {
        if (step?.nextStepId !== undefined) {
          if (step.nextStepId === step.id) {
            errors.push(
              `${prefix}.steps[${idx}].nextStepId: cannot point to itself ("${step.id}")`,
            );
          } else if (!stepIds.has(step.nextStepId)) {
            errors.push(
              `${prefix}.steps[${idx}].nextStepId: unknown step "${step.nextStepId}"`,
            );
          }
        }
      });
    }
  }

  // Mode B: explore
  if (lesson.mode === 'explore') {
    if (
      !Array.isArray(lesson.exploreItems) ||
      lesson.exploreItems.length === 0
    ) {
      errors.push(
        `${prefix}.exploreItems: must be a non-empty array for explore`,
      );
    } else {
      const subjectIds = new Set();
      lesson.exploreItems.forEach((subj, idx) => {
        const xp = `${prefix}.exploreItems[${idx}]`;
        if (!isPlainObject(subj)) {
          errors.push(`${xp}: must be an object`);
          return;
        }
        if (!isNonEmptyString(subj.id)) {
          errors.push(`${xp}.id: required non-empty string`);
        } else if (subjectIds.has(subj.id)) {
          errors.push(`${xp}.id: duplicate subject id "${subj.id}"`);
        } else {
          subjectIds.add(subj.id);
        }
        if (!entityIds.has(subj.entityId)) {
          errors.push(`${xp}.entityId: unknown entity "${subj.entityId}"`);
        }
        if (
          !isNonEmptyString(subj.titleKey) ||
          !isNonEmptyString(subj.summaryKey)
        ) {
          errors.push(`${xp}: titleKey and summaryKey are required`);
        }
        if (!Array.isArray(subj.features)) {
          errors.push(`${xp}.features: required array`);
        }
      });
    }
  }

  // Mode C & D: what-if / engineering-sandbox
  const controlIds = new Set();
  if (
    lesson.mode === 'what-if' ||
    lesson.mode === 'engineering-sandbox'
  ) {
    if (!isPlainObject(lesson.simulation)) {
      errors.push(
        `${prefix}.simulation: required object for ${lesson.mode}`,
      );
    } else {
      const sim = lesson.simulation;
      if (!VALID_SOLVERS.has(sim.solverType)) {
        errors.push(
          `${prefix}.simulation.solverType: must be one of [${[...VALID_SOLVERS].join(', ')}]`,
        );
      }
      if (
        typeof sim.fixedDtSeconds !== 'number' ||
        sim.fixedDtSeconds <= 0 ||
        sim.fixedDtSeconds > 0.1
      ) {
        errors.push(
          `${prefix}.simulation.fixedDtSeconds: must be in range (0, 0.1] for stable dt clamping`,
        );
      }
      if (!Array.isArray(sim.controls) || sim.controls.length === 0) {
        errors.push(`${prefix}.simulation.controls: required non-empty array`);
      } else {
        const controlKeys = new Set();
        sim.controls.forEach((ctrl, idx) => {
          const cp = `${prefix}.simulation.controls[${idx}]`;
          if (!isPlainObject(ctrl)) {
            errors.push(`${cp}: must be an object`);
            return;
          }
          if (!isNonEmptyString(ctrl.id)) {
            errors.push(`${cp}.id: required non-empty string`);
          } else if (controlIds.has(ctrl.id)) {
            errors.push(`${cp}.id: duplicate control id "${ctrl.id}"`);
          } else {
            controlIds.add(ctrl.id);
          }
          if (!isNonEmptyString(ctrl.key)) {
            errors.push(`${cp}.key: required non-empty string`);
          } else if (controlKeys.has(ctrl.key)) {
            errors.push(`${cp}.key: duplicate control key "${ctrl.key}"`);
          } else {
            controlKeys.add(ctrl.key);
          }
          if (!VALID_CONTROL_KINDS.has(ctrl.kind)) {
            errors.push(
              `${cp}.kind: must be one of [${[...VALID_CONTROL_KINDS].join(', ')}]`,
            );
          }
          if (!isNonEmptyString(ctrl.labelKey)) {
            errors.push(`${cp}.labelKey: required non-empty string`);
          }
          if (ctrl.kind === 'range') {
            if (
              typeof ctrl.min !== 'number' ||
              typeof ctrl.max !== 'number' ||
              ctrl.min >= ctrl.max
            ) {
              errors.push(`${cp}: range control requires min < max`);
            }
            if (typeof ctrl.step !== 'number' || ctrl.step <= 0) {
              errors.push(`${cp}: range control requires step > 0`);
            }
          }
          if (
            (ctrl.kind === 'choice' || ctrl.kind === 'quadrant') &&
            (!Array.isArray(ctrl.options) || ctrl.options.length === 0)
          ) {
            errors.push(`${cp}: ${ctrl.kind} requires non-empty options array`);
          }
        });
      }
    }
  }

  // Inline code parameter links (if panels.codeTemplate.inlineParams exists)
  const codeTemplate = lesson.panels?.codeTemplate;
  if (isPlainObject(codeTemplate) && Array.isArray(codeTemplate.inlineParams)) {
    const lineCount = Array.isArray(codeTemplate.lines)
      ? codeTemplate.lines.length
      : 0;
    codeTemplate.inlineParams.forEach((param, idx) => {
      const pp = `${prefix}.panels.codeTemplate.inlineParams[${idx}]`;
      if (
        typeof param.lineIndex !== 'number' ||
        param.lineIndex < 0 ||
        param.lineIndex >= lineCount
      ) {
        errors.push(
          `${pp}.lineIndex: out of bounds (got ${param.lineIndex}, lines=${lineCount})`,
        );
      }
      if (controlIds.size > 0 && !controlIds.has(param.controlId)) {
        errors.push(
          `${pp}.controlId: unknown simulation control "${param.controlId}"`,
        );
      }
    });
  }

  return errors;
}

/**
 * Validate either a standalone UnifiedLesson or a Course Bundle ({ manifest, lessons }).
 * @param {unknown} payload
 * @returns {{ ok: boolean, kind: 'lesson' | 'course', errors: string[] }}
 */
export function validatePayload(payload) {
  if (!isPlainObject(payload)) {
    return {
      ok: false,
      kind: 'lesson',
      errors: ['Root payload must be a JSON object'],
    };
  }

  // Course Bundle mode
  if ('manifest' in payload || 'lessons' in payload) {
    const errors = [];
    const { manifest, lessons } = payload;

    if (!isPlainObject(manifest)) {
      errors.push('manifest: required object');
    } else {
      if (!isNonEmptyString(manifest.id)) {
        errors.push('manifest.id: required non-empty string');
      }
      if (!isNonEmptyString(manifest.titleKey)) {
        errors.push('manifest.titleKey: required non-empty string');
      }
      if (!VALID_ROUTING.has(manifest.routingStrategy)) {
        errors.push(
          `manifest.routingStrategy: must be one of [${[...VALID_ROUTING].join(', ')}]`,
        );
      }
      if (!isNonEmptyString(manifest.storage?.namespace)) {
        errors.push('manifest.storage.namespace: required non-empty string');
      }
      const localeCodes = new Set(
        Array.isArray(manifest.i18n?.supportedLocales)
          ? manifest.i18n.supportedLocales.map((l) => l?.code).filter(Boolean)
          : [],
      );
      if (!isNonEmptyString(manifest.i18n?.defaultLocale)) {
        errors.push('manifest.i18n.defaultLocale: required non-empty string');
      } else if (!localeCodes.has(manifest.i18n.defaultLocale)) {
        errors.push(
          `manifest.i18n.defaultLocale: "${manifest.i18n.defaultLocale}" is missing from supportedLocales`,
        );
      }
    }

    const lessonMap = new Map();
    if (!Array.isArray(lessons) || lessons.length === 0) {
      errors.push('lessons: required non-empty array');
    } else {
      lessons.forEach((lesson, idx) => {
        errors.push(...validateLesson(lesson, `lessons[${idx}]`));
        if (isNonEmptyString(lesson?.id)) {
          if (lessonMap.has(lesson.id)) {
            errors.push(`lessons[${idx}].id: duplicate lesson id "${lesson.id}"`);
          } else {
            lessonMap.set(lesson.id, lesson);
          }
        }
      });
    }

    // Cross-check chapters & prerequisites
    if (isPlainObject(manifest) && Array.isArray(manifest.chapters)) {
      const chapterIds = new Set();
      manifest.chapters.forEach((chap, idx) => {
        const cp = `manifest.chapters[${idx}]`;
        if (!isNonEmptyString(chap?.id)) {
          errors.push(`${cp}.id: required non-empty string`);
          return;
        }
        if (chapterIds.has(chap.id)) {
          errors.push(`${cp}.id: duplicate chapter id "${chap.id}"`);
        }
        chapterIds.add(chap.id);

        if (!Array.isArray(chap.lessonIds)) {
          errors.push(`${cp}.lessonIds: required array`);
        } else {
          chap.lessonIds.forEach((lid) => {
            const target = lessonMap.get(lid);
            if (!target) {
              errors.push(`${cp}.lessonIds: unknown lesson "${lid}"`);
            } else if (target.chapterId !== chap.id) {
              errors.push(
                `${cp}.lessonIds: lesson "${lid}" has chapterId "${target.chapterId}" instead of "${chap.id}"`,
              );
            }
          });
        }
      });
    }

    for (const [id, lesson] of lessonMap.entries()) {
      const prereqs = lesson.meta?.prerequisites;
      if (Array.isArray(prereqs)) {
        for (const pId of prereqs) {
          if (pId === id) {
            errors.push(`lesson "${id}": cannot list itself as prerequisite`);
          } else if (!lessonMap.has(pId)) {
            errors.push(
              `lesson "${id}".meta.prerequisites: unknown lesson "${pId}"`,
            );
          }
        }
      }
    }

    return { ok: errors.length === 0, kind: 'course', errors };
  }

  // Single Lesson mode
  const errors = validateLesson(payload, 'lesson');
  return { ok: errors.length === 0, kind: 'lesson', errors };
}

function runSelfTest() {
  const validCourse = {
    manifest: {
      id: 'demo-course',
      titleKey: 'course.title',
      routingStrategy: 'hash',
      storage: { namespace: 'demo-course:v1' },
      i18n: {
        defaultLocale: 'en',
        supportedLocales: [
          { code: 'en', label: 'English' },
          { code: 'th', label: 'ไทย' },
        ],
        loadingStrategy: 'per-locale-monolith',
        detectionOrder: ['query', 'storage', 'default'],
      },
      chapters: [
        {
          id: 'ch-1',
          order: 1,
          titleKey: 'ch1.title',
          lessonIds: ['intro-step'],
        },
      ],
    },
    lessons: [
      {
        id: 'intro-step',
        chapterId: 'ch-1',
        mode: 'step-through',
        meta: { titleKey: 'l1.title', summaryKey: 'l1.summary' },
        scene: {
          engine: 'dom-svg-graph',
          entities: [
            { id: 'node-a', kind: 'node' },
            { id: 'node-b', kind: 'node' },
          ],
          connections: [
            { id: 'link-1', fromEntityId: 'node-a', toEntityId: 'node-b' },
          ],
        },
        panels: {},
        steps: [
          {
            id: 's1',
            index: 1,
            badge: 'CONCEPT',
            titleKey: 's1.title',
            bodyKey: 's1.body',
            nextStepId: 's2',
            sceneState: {
              visibleEntityIds: ['node-a'],
              activeFlows: [{ linkId: 'link-1', flowType: 'packet' }],
            },
          },
          {
            id: 's2',
            index: 2,
            badge: 'SUMMARY',
            titleKey: 's2.title',
            bodyKey: 's2.body',
            sceneState: { visibleEntityIds: ['node-a', 'node-b'] },
          },
        ],
      },
    ],
  };

  const invalidLesson = {
    id: 'broken-sim',
    chapterId: 'ch-1',
    mode: 'what-if',
    meta: { titleKey: 'x', summaryKey: '' },
    scene: {
      engine: 'webgl-3d',
      entities: [{ id: 'resistor-1', kind: 'resistor' }],
      connections: [
        { id: 'w1', fromEntityId: 'resistor-1', toEntityId: 'missing-node' },
      ],
    },
    panels: {},
    simulation: {
      solverType: 'transient-ode',
      fixedDtSeconds: 0.5,
      controls: [],
    },
  };

  const passRes = validatePayload(validCourse);
  const failRes = validatePayload(invalidLesson);

  if (!passRes.ok) {
    console.error('Self-test failed: expected validCourse to pass', passRes);
    process.exit(1);
  }
  if (failRes.ok || failRes.errors.length < 4) {
    console.error(
      'Self-test failed: expected invalidLesson to fail with >=4 errors',
      failRes,
    );
    process.exit(1);
  }
  console.log(
    `Self-test passed: validCourse=ok, invalidLesson caught ${failRes.errors.length} errors.`,
  );
}

// CLI Entrypoint
const arg = process.argv[2];
if (!arg) {
  console.error(
    'Usage: node scripts/validate-lesson.mjs <lesson-or-course.json> | --self-test',
  );
  process.exit(1);
}

if (arg === '--self-test') {
  runSelfTest();
  process.exit(0);
}

const filePath = resolve(process.cwd(), arg);
let parsed;
try {
  parsed = JSON.parse(readFileSync(filePath, 'utf8'));
} catch (err) {
  console.error(`Failed to read/parse JSON at ${filePath}: ${err.message}`);
  process.exit(1);
}

const result = validatePayload(parsed);
if (!result.ok) {
  console.error(
    `Validation failed (${result.kind}) with ${result.errors.length} error(s):`,
  );
  for (const e of result.errors) {
    console.error(`  - ${e}`);
  }
  process.exit(1);
}

console.log(`Validation passed (${result.kind}): ${filePath}`);
