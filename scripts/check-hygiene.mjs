import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', 'coverage']);

const IGNORED_ANDROID_BUILD_PATHS = [
  /^android\/(?:\.gradle|build|app\/build|app\/release|capacitor-cordova-android-plugins)$/,
  /^android\/.+\/(?:\.gradle|build)$/,
  /^android\/local\.properties$/,
];

const SKIPPED_FILES = new Set(['package-lock.json']);

const FORBIDDEN_FILE_PATTERNS = [
  /^\.env($|\.(?!example$).+)/i,
  /\.(keystore|jks|p12|pfx|pem|key)$/i,
  /^(keystore|key)\.properties$/i,
  /^google-services\.json$/i,
  /^service-account.*\.json$/i,
  /^play-store-.*\.json$/i,
];

const FORBIDDEN_CONTENT_PATTERNS = [
  {
    name: 'Local file:/// URI',
    regex: /file:\/\/\/[A-Za-z0-9_.-]/i,
  },
  {
    name: 'Local absolute user home path',
    regex: /([A-Za-z]:\\Users\\|\/Users\/|\/home\/)[A-Za-z0-9._-]+/i,
  },
  {
    name: 'Google Sheets personal spreadsheet URL',
    regex: /docs\.google\.com\/spreadsheets\/d\/[A-Za-z0-9_-]{20,}/i,
  },
];

const TEXT_EXTENSIONS = new Set([
  '.md',
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.yml',
  '.yaml',
  '.css',
  '.html',
  '.txt',
  '.sql',
  '.env',
  '.example',
  '.gradle',
  '.kts',
  '.kt',
  '.java',
  '.xml',
  '.properties',
]);

let scannedFiles = 0;
const findings = [];

function isIgnoredAndroidBuildPath(relPath) {
  return IGNORED_ANDROID_BUILD_PATHS.some((pattern) => pattern.test(relPath));
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(ROOT, fullPath).replaceAll('\\', '/');

    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name) || isIgnoredAndroidBuildPath(relPath)) {
        continue;
      }
      walk(fullPath);
      continue;
    }

    if (SKIPPED_FILES.has(entry.name) || isIgnoredAndroidBuildPath(relPath)) {
      continue;
    }

    for (const filePattern of FORBIDDEN_FILE_PATTERNS) {
      if (filePattern.test(entry.name)) {
        findings.push(`[FORBIDDEN FILE] ${relPath}`);
      }
    }

    if (relPath === 'scripts/check-hygiene.mjs') {
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext) && !entry.name.startsWith('.')) {
      continue;
    }

    scannedFiles += 1;
    const content = fs.readFileSync(fullPath, 'utf8');
    const lines = content.split(/\r?\n/);

    lines.forEach((line, index) => {
      for (const rule of FORBIDDEN_CONTENT_PATTERNS) {
        if (rule.regex.test(line)) {
          findings.push(`[${rule.name}] ${relPath}:${index + 1}`);
        }
      }
    });
  }
}

walk(ROOT);

if (scannedFiles === 0) {
  console.error('Hygiene check failed: no files were scanned.');
  process.exit(1);
}

if (findings.length > 0) {
  console.error(`Hygiene check failed with ${findings.length} issue(s):`);
  for (const finding of findings) {
    console.error(`  - ${finding}`);
  }
  process.exit(1);
}

console.log(`Hygiene check passed (${scannedFiles} files scanned, 0 issues).`);
