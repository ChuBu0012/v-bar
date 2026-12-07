#!/usr/bin/env node
/**
 * Zero-dependency asset, bundle budget, external CDN, and secret scanner
 * for Interactive Learning static SPA projects.
 *
 * Usage:
 *   node scripts/check-assets.mjs --dir ./dist
 *   node scripts/check-assets.mjs --dir ./src --max-file-kb 1200 --max-total-kb 2500
 *   node scripts/check-assets.mjs --self-test
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';

const DEFAULT_MAX_FILE_KB = 1200; // Derived from max observed single file (~1.1 MB WebP atlas in backcountry-101)
const DEFAULT_MAX_TOTAL_KB = 2500; // Derived from ~1.7 MB max initial transfer + decoded headroom
const DEFAULT_MAX_FONT_KB = 220; // Derived from ~41-211 KB observed WOFF2 font weights

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '.vercel',
  '.turbo',
  'coverage',
]);

const CODE_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.mts',
  '.jsx',
  '.tsx',
  '.css',
  '.scss',
  '.json',
]);

const ASSET_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.html',
  '.woff2',
  '.woff',
  '.ttf',
  '.otf',
  '.webp',
  '.png',
  '.jpg',
  '.jpeg',
  '.svg',
  '.glb',
  '.gltf',
  '.obj',
  '.fbx',
  '.bin',
  '.wasm',
  '.mp3',
  '.wav',
  '.ogg',
  '.mp4',
  '.webm',
]);

const FONT_EXTENSIONS = new Set(['.woff2', '.woff', '.ttf', '.otf']);
const MODEL_3D_EXTENSIONS = new Set(['.glb', '.gltf', '.obj', '.fbx']);

const CDN_HOST_REGEX =
  /https?:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|esm\.sh|cdn\.skypack\.dev|ajax\.googleapis\.com|cdn\.tailwindcss\.com)[^\s"'`<>)]*/gi;

const EXTERNAL_TAG_OR_FETCH_REGEX =
  /(?:<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["']|(?:@import\s+url\(|fetch\(|loader\.load\()\s*["'])(https?:\/\/[^"'\s)]+)["']/gi;

const SECRET_PATTERNS = [
  {
    name: 'Google API key (AIza...)',
    regex: /\bAIza[0-9A-Za-z\-_]{35,}\b/g,
  },
  {
    name: 'OpenAI/Stripe-style secret key (sk-...)',
    regex: /\bsk-(?:proj-|live-|test-)?[0-9A-Za-z]{20,}\b/g,
  },
  {
    name: 'GitHub PAT (ghp_...)',
    regex: /\bghp_[0-9A-Za-z]{36}\b/g,
  },
  {
    name: 'AWS Access Key ID (AKIA...)',
    regex: /\bAKIA[0-9A-Z]{16}\b/g,
  },
  {
    name: 'Private Key Block',
    regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
  },
  {
    name: 'Hardcoded Secret Assignment',
    regex: /\b(?:API_KEY|SECRET_KEY|ACCESS_TOKEN|PRIVATE_KEY|SUPABASE_SERVICE_ROLE)\b\s*[:=]\s*["']([^"'\n]{12,})["']/g,
  },
];

const SELF_FILE_PATH = path.resolve(new URL(import.meta.url).pathname);

function parseArgs(argv) {
  const options = {
    dirs: [],
    maxFileKb: DEFAULT_MAX_FILE_KB,
    maxTotalKb: DEFAULT_MAX_TOTAL_KB,
    maxFontKb: DEFAULT_MAX_FONT_KB,
    allowExternal: [],
    json: false,
    selfTest: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--self-test') {
      options.selfTest = true;
    } else if (arg === '--json') {
      options.json = true;
    } else if (arg === '--dir' || arg === '-d') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --dir');
      options.dirs.push(val);
    } else if (arg === '--max-file-kb') {
      const val = Number(argv[++i]);
      if (!Number.isFinite(val) || val <= 0) throw new Error('Invalid --max-file-kb');
      options.maxFileKb = val;
    } else if (arg === '--max-total-kb') {
      const val = Number(argv[++i]);
      if (!Number.isFinite(val) || val <= 0) throw new Error('Invalid --max-total-kb');
      options.maxTotalKb = val;
    } else if (arg === '--max-font-kb') {
      const val = Number(argv[++i]);
      if (!Number.isFinite(val) || val <= 0) throw new Error('Invalid --max-font-kb');
      options.maxFontKb = val;
    } else if (arg === '--allow-external') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --allow-external');
      options.allowExternal.push(val);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (options.dirs.length === 0) {
    options.dirs.push('.');
  }
  return options;
}

function printHelp() {
  console.log(`check-assets.mjs — Zero-dependency asset, CDN, secret & budget checker

Usage:
  node scripts/check-assets.mjs [options]

Options:
  --dir, -d <path>         Directory to scan (repeatable, default: ".")
  --max-file-kb <number>   Max single asset/bundle size in KB (default: ${DEFAULT_MAX_FILE_KB})
  --max-total-kb <number>  Max total scanned asset size in KB (default: ${DEFAULT_MAX_TOTAL_KB})
  --max-font-kb <number>   Max total self-hosted font size in KB (default: ${DEFAULT_MAX_FONT_KB})
  --allow-external <host>  Allowed external domain/prefix (repeatable)
  --json                   Output structured JSON report
  --self-test              Run built-in self-tests using temp fixtures
  --help, -h               Show this help message`);
}

function walkFiles(dirPath, collected = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, collected);
    } else if (entry.isFile()) {
      collected.push(fullPath);
    }
  }
  return collected;
}

function isAllowedExternal(url, allowList) {
  if (url.startsWith('http://www.w3.org/2000/svg') || url.startsWith('http://www.w3.org/1999/xhtml')) {
    return true;
  }
  return allowList.some((allowed) => url.includes(allowed));
}

function isMetaOgLine(line) {
  return /<meta\b[^>]*(?:property|name)\s*=\s*["'](?:og:|twitter:)/i.test(line);
}

export function scanProject(options) {
  const errors = [];
  const warnings = [];
  const stats = {
    scannedFiles: 0,
    assetFiles: 0,
    totalAssetBytes: 0,
    totalFontBytes: 0,
    largestFile: null,
  };

  for (const rawDir of options.dirs) {
    const resolvedDir = path.resolve(rawDir);
    if (!fs.existsSync(resolvedDir) || !fs.statSync(resolvedDir).isDirectory()) {
      errors.push({
        code: 'DIR_NOT_FOUND',
        file: rawDir,
        message: `Directory does not exist: ${rawDir}`,
      });
      continue;
    }

    const files = walkFiles(resolvedDir);
    for (const filePath of files) {
      if (path.resolve(filePath) === SELF_FILE_PATH) continue;
      stats.scannedFiles += 1;
      const relPath = path.relative(resolvedDir, filePath) || path.basename(filePath);
      const baseName = path.basename(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const fileSize = fs.statSync(filePath).size;
      const fileKb = fileSize / 1024;

      if (
        (baseName === '.env' || baseName.startsWith('.env.')) &&
        baseName !== '.env.example' &&
        baseName !== '.env.sample'
      ) {
        errors.push({
          code: 'ENV_FILE_PRESENT',
          file: relPath,
          message: `Found environment file "${relPath}" in scanned static project directory.`,
        });
      }

      if (ASSET_EXTENSIONS.has(ext)) {
        stats.assetFiles += 1;
        stats.totalAssetBytes += fileSize;
        if (!stats.largestFile || fileSize > stats.largestFile.bytes) {
          stats.largestFile = { file: relPath, bytes: fileSize };
        }

        if (FONT_EXTENSIONS.has(ext)) {
          stats.totalFontBytes += fileSize;
        }

        if (fileKb > options.maxFileKb) {
          errors.push({
            code: 'FILE_TOO_LARGE',
            file: relPath,
            message: `File "${relPath}" is ${fileKb.toFixed(1)} KB, exceeding max-file-kb (${options.maxFileKb} KB).`,
          });
        }

        if (ext === '.wasm') {
          warnings.push({
            code: 'WASM_DETECTED',
            file: relPath,
            message: `Found WASM binary "${relPath}" (${fileKb.toFixed(1)} KB). Verify budget & COOP/COEP headers if threaded.`,
          });
        }

        if (MODEL_3D_EXTENSIONS.has(ext)) {
          warnings.push({
            code: 'EXTERNAL_3D_MODEL',
            file: relPath,
            message: `Found 3D model "${relPath}" (${fileKb.toFixed(1)} KB). Ensure Draco compression & .no-webgl 2D fallback exist.`,
          });
        }
      }

      if (CODE_EXTENSIONS.has(ext) && fileSize <= 5 * 1024 * 1024) {
        const content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split(/\r?\n/);

        for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
          const line = lines[lineIdx];
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
            continue;
          }

          if (!isMetaOgLine(line)) {
            CDN_HOST_REGEX.lastIndex = 0;
            let cdnMatch;
            while ((cdnMatch = CDN_HOST_REGEX.exec(line)) !== null) {
              const url = cdnMatch[0];
              if (!isAllowedExternal(url, options.allowExternal)) {
                errors.push({
                  code: 'EXTERNAL_CDN_URL',
                  file: `${relPath}:${lineIdx + 1}`,
                  message: `External CDN URL detected (${url}). Prefer self-hosted OFL fonts/procedural assets.`,
                });
              }
            }

            EXTERNAL_TAG_OR_FETCH_REGEX.lastIndex = 0;
            let tagMatch;
            while ((tagMatch = EXTERNAL_TAG_OR_FETCH_REGEX.exec(line)) !== null) {
              const url = tagMatch[1];
              if (!isAllowedExternal(url, options.allowExternal)) {
                errors.push({
                  code: 'EXTERNAL_RUNTIME_URL',
                  file: `${relPath}:${lineIdx + 1}`,
                  message: `External runtime dependency URL detected (${url}).`,
                });
              }
            }
          }

          for (const secretRule of SECRET_PATTERNS) {
            secretRule.regex.lastIndex = 0;
            if (secretRule.regex.test(line)) {
              errors.push({
                code: 'POTENTIAL_SECRET',
                file: `${relPath}:${lineIdx + 1}`,
                message: `Potential secret detected (${secretRule.name}) at ${relPath}:${lineIdx + 1}.`,
              });
            }
          }
        }
      }
    }
  }

  const totalKb = stats.totalAssetBytes / 1024;
  const totalFontKb = stats.totalFontBytes / 1024;

  if (totalKb > options.maxTotalKb) {
    errors.push({
      code: 'TOTAL_BUDGET_EXCEEDED',
      file: options.dirs.join(','),
      message: `Total asset/bundle size is ${totalKb.toFixed(1)} KB, exceeding max-total-kb (${options.maxTotalKb} KB).`,
    });
  }

  if (totalFontKb > options.maxFontKb) {
    errors.push({
      code: 'FONT_BUDGET_EXCEEDED',
      file: options.dirs.join(','),
      message: `Total font size is ${totalFontKb.toFixed(1)} KB, exceeding max-font-kb (${options.maxFontKb} KB).`,
    });
  }

  return {
    ok: errors.length === 0,
    stats: {
      ...stats,
      totalAssetKb: Number(totalKb.toFixed(2)),
      totalFontKb: Number(totalFontKb.toFixed(2)),
    },
    errors,
    warnings,
  };
}

function runSelfTest() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'check-assets-test-'));
  try {
    // 1. Clean zero-asset procedural project
    const cleanDir = path.join(tmpRoot, 'clean');
    fs.mkdirSync(path.join(cleanDir, 'fonts'), { recursive: true });
    fs.writeFileSync(
      path.join(cleanDir, 'index.html'),
      '<!doctype html><html><head><meta property="og:image" content="https://example.com/og.png"></head><body><script type="module" src="./main.js"></script></body></html>'
    );
    fs.writeFileSync(
      path.join(cleanDir, 'main.js'),
      'const svgNS = "http://www.w3.org/2000/svg"; console.log(svgNS);'
    );
    fs.writeFileSync(path.join(cleanDir, 'fonts', 'inter.woff2'), Buffer.alloc(40 * 1024, 1));

    const cleanRes = scanProject({
      dirs: [cleanDir],
      maxFileKb: 100,
      maxTotalKb: 200,
      maxFontKb: 80,
      allowExternal: [],
    });
    assert.equal(cleanRes.ok, true, `Clean project should pass, got: ${JSON.stringify(cleanRes.errors)}`);

    // 2. Failing project: oversized asset + external CDN + leaked key + .env + font budget
    const badDir = path.join(tmpRoot, 'bad');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(path.join(badDir, '.env'), 'SECRET=123\n');
    fs.writeFileSync(path.join(badDir, 'big-atlas.webp'), Buffer.alloc(150 * 1024, 2));
    fs.writeFileSync(path.join(badDir, 'huge-font.woff2'), Buffer.alloc(90 * 1024, 3));
    fs.writeFileSync(
      path.join(badDir, 'index.html'),
      `<link rel="stylesheet" href="https://${'fonts.googleapis.com'}/css2?family=Inter">\n<script src="https://${'unpkg.com'}/three@0.160.0/build/three.min.js"></script>`
    );
    fs.writeFileSync(
      path.join(badDir, 'leak.js'),
      `const apiKey = "${'AIza'}SyDummyKeyForSelfTest1234567890abcde";`
    );

    const badRes = scanProject({
      dirs: [badDir],
      maxFileKb: 100,
      maxTotalKb: 180,
      maxFontKb: 80,
      allowExternal: [],
    });
    assert.equal(badRes.ok, false, 'Bad project should fail');
    const codes = new Set(badRes.errors.map((e) => e.code));
    assert.ok(codes.has('ENV_FILE_PRESENT'), 'Expected ENV_FILE_PRESENT');
    assert.ok(codes.has('FILE_TOO_LARGE'), 'Expected FILE_TOO_LARGE');
    assert.ok(codes.has('EXTERNAL_CDN_URL'), 'Expected EXTERNAL_CDN_URL');
    assert.ok(codes.has('POTENTIAL_SECRET'), 'Expected POTENTIAL_SECRET');
    assert.ok(codes.has('TOTAL_BUDGET_EXCEEDED'), 'Expected TOTAL_BUDGET_EXCEEDED');
    assert.ok(codes.has('FONT_BUDGET_EXCEEDED'), 'Expected FONT_BUDGET_EXCEEDED');

    console.log('SELF-TEST PASSED: all 7 assertion groups verified.');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Argument error: ${err.message}`);
    process.exit(1);
  }

  if (options.help) {
    printHelp();
    process.exit(0);
  }

  if (options.selfTest) {
    runSelfTest();
    process.exit(0);
  }

  const report = scanProject(options);

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `Scanned ${report.stats.scannedFiles} files (${report.stats.assetFiles} assets, total ${report.stats.totalAssetKb} KB, fonts ${report.stats.totalFontKb} KB)`
    );
    for (const warn of report.warnings) {
      console.warn(`[WARN:${warn.code}] ${warn.message}`);
    }
    for (const err of report.errors) {
      console.error(`[FAIL:${err.code}] ${err.message}`);
    }
    if (report.ok) {
      console.log('PASS: Asset budgets, offline self-hosting, and secret checks passed.');
    }
  }

  process.exit(report.ok ? 0 : 1);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  main();
}
