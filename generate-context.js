import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const OUTPUT_DIR = 'contexts';
const CACHE_FILE = path.join(OUTPUT_DIR, '.cache.json');

const IGNORED_DIRS = new Set([
  'node_modules', '.git', '.vscode', 'build', 'dist', '.next', 'coverage', 'target', 'gen', OUTPUT_DIR
]);

const IGNORED_FILES = new Set([
  'package-lock.json', 'cargo.lock', 'yarn.lock', 'pnpm-lock.yaml',
  'generate-context.js', 'generate-context.cjs', '.ds_store', 'context.txt', '.cache.json'
]);

const VALID_EXTENSIONS = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.css', '.scss', '.json', '.html', '.rs', '.toml'
]);

const LANG_MAP = {
  '.ts': 'typescript', '.tsx': 'tsx', '.js': 'javascript', '.jsx': 'jsx',
  '.css': 'css', '.scss': 'scss', '.json': 'json', '.html': 'html',
  '.rs': 'rust', '.toml': 'toml'
};

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function compressCode(content) {
  return content
    .replace(/\r\n/g, '\n')
    .replace(/\/\/\s*[-=*#]{3,}\s*$/gm, '')
    .replace(/\/\*\s*[-=*#]{3,}\s*\*\/$/gm, '')
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function determineGroup(relPath) {
  const normalized = relPath.replace(/\\/g, '/');
  if (normalized.startsWith('src-tauri/')) return 'tauri';
  if (normalized.startsWith('src/features/')) {
    const parts = normalized.split('/');
    if (parts.length > 2) return `feature-${parts[2]}`;
  }
  return 'core';
}

function walkDir(dir, fileList = []) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (!IGNORED_DIRS.has(item)) walkDir(fullPath, fileList);
    } else {
      const lower = item.toLowerCase();
      if (!IGNORED_FILES.has(lower) && VALID_EXTENSIONS.has(path.extname(item).toLowerCase())) {
        fileList.push({ fullPath, mtime: stat.mtimeMs });
      }
    }
  }
  return fileList;
}

export function runIncrementalContext(targetGroupFilter = null) {
  const rootDir = process.cwd();
  const allFiles = walkDir(rootDir);

  // Baca cache lama
  let cache = {};
  if (fs.existsSync(CACHE_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    } catch {
      cache = {};
    }
  }

  // Petakan file ke grup masing-masing
  const groups = new Map();
  const dirtyGroups = new Set();
  const currentFileSet = new Set();

  for (const { fullPath, mtime } of allFiles) {
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
    currentFileSet.add(relPath);

    const groupKey = determineGroup(relPath);
    if (!groups.has(groupKey)) groups.set(groupKey, []);
    groups.get(groupKey).push({ fullPath, relPath, mtime });

    // Cek apakah file ini berubah sejak run terakhir
    if (!cache[relPath] || cache[relPath].mtime !== mtime) {
      dirtyGroups.add(groupKey);
    }
  }

  // Cek apakah ada file yang dihapus
  for (const cachedRelPath of Object.keys(cache)) {
    if (!currentFileSet.has(cachedRelPath)) {
      const g = determineGroup(cachedRelPath);
      dirtyGroups.add(g);
      delete cache[cachedRelPath];
    }
  }

  // Jika ada filter spesifik, batasi ke grup tersebut
  const groupsToProcess = targetGroupFilter
    ? [targetGroupFilter]
    : Array.from(dirtyGroups);

  if (groupsToProcess.length === 0) {
    return; // Tidak ada perubahan, keluar instan 0ms!
  }

  let updatedCount = 0;
  for (const groupKey of groupsToProcess) {
    const fileEntries = groups.get(groupKey) || [];
    // Urutkan alfabetis agar urutan di markdown stabil
    fileEntries.sort((a, b) => a.relPath.localeCompare(b.relPath));

    const manifest = [];
    const filesContent = [];

    for (const entry of fileEntries) {
      const ext = path.extname(entry.fullPath).toLowerCase();
      const lang = LANG_MAP[ext] || '';

      try {
        const raw = fs.readFileSync(entry.fullPath, 'utf8');
        const clean = compressCode(raw);
        manifest.push(`- \`${entry.relPath}\``);
        filesContent.push(`### \`${entry.relPath}\`\n\`\`\`${lang}\n${clean}\n\`\`\``);

        // Update cache
        cache[entry.relPath] = { mtime: entry.mtime };
      } catch (err) {
        manifest.push(`- \`${entry.relPath}\` (Error)`);
        filesContent.push(`### \`${entry.relPath}\`\n> [Error: ${err.message}]`);
      }
    }

    const outName = `${groupKey}.txt`;
    const outPath = path.join(OUTPUT_DIR, outName);

    if (fileEntries.length > 0) {
      const header = `# CONTEXT: ${groupKey.toUpperCase()}\n\n## Included Files:\n${manifest.join('\n')}\n\n---\n\n`;
      fs.writeFileSync(outPath, header + filesContent.join('\n\n'), 'utf8');
      console.log(`⚡ [Context Updated] ${OUTPUT_DIR}/${outName}`);
      updatedCount++;
    } else if (fs.existsSync(outPath)) {
      fs.unlinkSync(outPath);
    }
  }

  // Tulis status cache terbaru
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');

  if (updatedCount > 0) {
    console.log(`✅ [Context] ${updatedCount} grup context diperbarui secara inkremental.`);
  }
}

// Jalankan langsung jika dipanggil via node generate-context.js
if (import.meta.url === `file:///${process.cwd().replace(/\\/g, '/')}/generate-context.js`) {
  runIncrementalContext();
}