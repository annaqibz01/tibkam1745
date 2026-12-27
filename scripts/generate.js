// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const OUTPUT_DIR = 'contexts';
const TREE_OUTPUT_PATH = path.join(OUTPUT_DIR, 'directory_tree.txt');
const CACHE_FILE = path.join(OUTPUT_DIR, '.cache.json');
const TYPES_OUTPUT_PATH = path.join('src', 'types', 'pocketbase-types.ts');

const IGNORED_DIRS = new Set([
  'node_modules', '.git', '.vscode', 'build', 'dist', '.next', 'coverage',
  'target', 'gen', 'icons', 'pb_data', 'pb_public', OUTPUT_DIR,
]);
const IGNORED_FILES = new Set([
  'package-lock.json', 'cargo.lock', 'yarn.lock', 'pnpm-lock.yaml',
  '.env', '.ds_store', 'context.txt', '.cache.json',
  'directory-tree.txt', 'directory_tree.txt',
]);
const VALID_EXT = new Set(['.js', '.jsx', '.ts', '.tsx', '.css', '.scss', '.json', '.html', '.rs', '.toml']);
/** @type {Readonly<Record<string, string>>} */
const LANG_MAP = {
  '.ts': 'typescript', '.tsx': 'tsx', '.js': 'javascript', '.jsx': 'jsx',
  '.css': 'css', '.scss': 'scss', '.json': 'json', '.html': 'html', '.rs': 'rust', '.toml': 'toml',
};

/**
 * @typedef {{ name: string; type: string; required?: boolean; hidden?: boolean; maxSelect?: number; values?: string[] }} PbField
 * @typedef {{ id: string; name: string; type: string; fields?: PbField[] }} PbCollection
 * @typedef {{ fullPath: string; relPath: string; mtime: number }} FileEntry
 */

/** @param {string} name @returns {boolean} */
function isIgnoredFileName(name) {
  const lower = name.toLowerCase();
  return IGNORED_FILES.has(lower) || (lower.startsWith('.env.') && lower !== '.env.example');
}

/** @param {string} relPath @returns {boolean} */
function isIgnoredPath(relPath) {
  const parts = relPath.replace(/\\/g, '/').split('/');
  const last = parts[parts.length - 1] ?? '';
  if (parts.some((p) => p === '.env' || p.startsWith('.env.'))) return last !== '.env.example';
  return parts.slice(0, -1).some((p) => IGNORED_DIRS.has(p));
}

/** @param {string} filePath @returns {{ lines: number; bytes: number }} */
function fileStats(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  return { lines: content.split(/\r?\n/).length, bytes: Buffer.byteLength(content, 'utf8') };
}

/** @param {string} dir @param {string} [prefix] @returns {string} */
function buildTree(dir, prefix = '') {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => (d.isDirectory() ? !IGNORED_DIRS.has(d.name) : !isIgnoredFileName(d.name)))
    .sort((a, b) => a.name.localeCompare(b.name));
  return entries.map((entry, idx) => {
    const isLast = idx === entries.length - 1;
    const line = `${prefix}${isLast ? '└── ' : '├── '}${entry.name}\n`;
    return entry.isDirectory()
      ? line + buildTree(path.join(dir, entry.name), `${prefix}${isLast ? '    ' : '│   '}`)
      : line;
  }).join('');
}

export function runGenerateTree() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const rootDir = process.cwd();
  fs.writeFileSync(TREE_OUTPUT_PATH, `Project: tibkam1745\nRoot: ${rootDir}\n\n${buildTree(rootDir)}`, 'utf8');
  const s = fileStats(TREE_OUTPUT_PATH);
  console.log(`[tree] ${TREE_OUTPUT_PATH} (${s.lines} lines, ${s.bytes} bytes)`);
}

/** @param {string} content @returns {string} */
function compressCode(content) {
  return content.replace(/\r\n/g, '\n')
    .replace(/\/\/\s*[-=*#]{3,}\s*$/gm, '')
    .replace(/\/\*\s*[-=*#]{3,}\s*\*\/$/gm, '')
    .split('\n').map((line) => line.trimEnd()).join('\n')
    .replace(/\n{3,}/g, '\n\n').trim();
}

/** @param {string} relPath @returns {string} */
function determineGroup(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  if (norm.startsWith('src-tauri/')) return 'tauri';
  if (norm.startsWith('src/features/')) {
    const part = norm.split('/')[2];
    if (part) return `feature-${part}`;
  }
  return 'core';
}

/** @param {string} rootDir @param {string} dir @param {FileEntry[]} [list] @returns {FileEntry[]} */
function walkSourceFiles(rootDir, dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) walkSourceFiles(rootDir, fullPath, list);
      continue;
    }
    if (isIgnoredPath(relPath) || isIgnoredFileName(entry.name)) continue;
    if (!VALID_EXT.has(path.extname(entry.name).toLowerCase())) continue;
    list.push({ fullPath, relPath, mtime: fs.statSync(fullPath).mtimeMs });
  }
  return list;
}

/** @param {unknown} raw @returns {Record<string, { mtime: number }>} */
function parseCache(raw) {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
  /** @type {Record<string, { mtime: number }>} */
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'object' && v !== null && 'mtime' in v && typeof v.mtime === 'number') {
      out[k] = { mtime: v.mtime };
    }
  }
  return out;
}

/** @param {string | null} [targetGroupFilter] */
export function runIncrementalContext(targetGroupFilter = null) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const rootDir = process.cwd();
  const allFiles = walkSourceFiles(rootDir, rootDir);
  /** @type {Record<string, { mtime: number }>} */
  let cache = {};
  if (fs.existsSync(CACHE_FILE)) {
    try { cache = parseCache(JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'))); } catch { cache = {}; }
  }

  /** @type {Map<string, FileEntry[]>} */
  const groups = new Map();
  /** @type {Set<string>} */
  const dirty = new Set();
  /** @type {Set<string>} */
  const current = new Set();
  for (const entry of allFiles) {
    current.add(entry.relPath);
    const key = determineGroup(entry.relPath);
    const list = groups.get(key) ?? [];
    list.push(entry);
    groups.set(key, list);
    if (!cache[entry.relPath] || cache[entry.relPath].mtime !== entry.mtime) dirty.add(key);
  }
  for (const cached of Object.keys(cache)) {
    if (!current.has(cached)) {
      dirty.add(determineGroup(cached));
      delete cache[cached];
    }
  }
  const toProcess = targetGroupFilter ? [targetGroupFilter] : Array.from(dirty);
  if (toProcess.length === 0) return;

  let updated = 0;
  for (const key of toProcess) {
    const entries = (groups.get(key) ?? []).sort((a, b) => a.relPath.localeCompare(b.relPath));
    const outPath = path.join(OUTPUT_DIR, `${key}.txt`);
    if (entries.length === 0) { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); continue; }
    const manifest = [];
    const blocks = [];
    for (const entry of entries) {
      const lang = LANG_MAP[path.extname(entry.fullPath).toLowerCase()] ?? '';
      try {
        const clean = compressCode(fs.readFileSync(entry.fullPath, 'utf8'));
        manifest.push(`- \`${entry.relPath}\``);
        blocks.push(`### \`${entry.relPath}\`\n\`\`\`${lang}\n${clean}\n\`\`\``);
        cache[entry.relPath] = { mtime: entry.mtime };
      } catch (err) {
        manifest.push(`- \`${entry.relPath}\` (Error)`);
        blocks.push(`### \`${entry.relPath}\`\n> [Error: ${err instanceof Error ? err.message : String(err)}]`);
      }
    }
    const header = `# CONTEXT: ${key.toUpperCase()}\n\n## Included Files:\n${manifest.join('\n')}\n\n---\n\n`;
    fs.writeFileSync(outPath, header + blocks.join('\n\n'), 'utf8');
    const s = fileStats(outPath);
    console.log(`[context] ${outPath} (${s.lines} lines, ${s.bytes} bytes)`);
    updated++;
  }
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
  console.log(`[context] updated ${updated} group(s)`);
}

/** @param {string} name @returns {string} */
const toPascal = (name) => name.split(/[^a-zA-Z0-9]+/).filter(Boolean)
  .map((p) => p.charAt(0).toUpperCase() + (name.startsWith('_') ? p.slice(1).toLowerCase() : p.slice(1))).join('');

/** @param {string} val @returns {string} */
const toEnumKey = (val) => {
  const c = val.replace(/[^a-zA-Z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
  return !c ? 'Empty' : /^[0-9]/.test(c) ? `_${c}` : c;
};

/** @type {Readonly<Record<string, string>>} */
const SIMPLE_TYPES = {
  text: 'string', email: 'string', url: 'string', password: 'string',
  editor: 'HTMLString', number: 'number', bool: 'boolean',
  date: 'IsoDateString', autodate: 'IsoAutoDateString', geoPoint: 'GeoPoint', json: 'unknown',
};

/** @param {PbField} field @param {string} enumName @returns {{ tsType: string; enumBlock: string | null }} */
function mapFieldType(field, enumName) {
  const single = (field.maxSelect ?? 0) <= 1;
  if (field.type in SIMPLE_TYPES) return { tsType: SIMPLE_TYPES[field.type] ?? 'unknown', enumBlock: null };
  if (field.type === 'relation') return { tsType: single ? 'RecordIdString' : 'RecordIdString[]', enumBlock: null };
  if (field.type === 'file') return { tsType: single ? 'FileNameString' : 'FileNameString[]', enumBlock: null };
  if (field.type === 'select') {
    const vals = Array.isArray(field.values) ? field.values : [];
    if (vals.length === 0) return { tsType: single ? 'string' : 'string[]', enumBlock: null };
    const members = vals.map((v) => `\t${JSON.stringify(toEnumKey(v))}: ${JSON.stringify(v)},`).join('\n');
    const enumBlock = `export const ${enumName} = {\n${members}\n} as const\nexport type ${enumName} = typeof ${enumName}[keyof typeof ${enumName}]`;
    return { tsType: single ? enumName : `${enumName}[]`, enumBlock };
  }
  return { tsType: 'unknown', enumBlock: null };
}

/**
 * Pure schema-to-TypeScript generator emitting strict, zero-any types.
 * @param {PbCollection[]} collections
 * @returns {string}
 */
export function generateTypesFromCollections(collections) {
  const sorted = [...collections].sort((a, b) => a.name.localeCompare(b.name));
  const collConst = sorted.map((c) => `\t${toPascal(c.name)}: ${JSON.stringify(c.name)},`).join('\n');
  /** @type {string[]} */ const enums = [];
  /** @type {string[]} */ const records = [];
  /** @type {string[]} */ const responses = [];
  /** @type {string[]} */ const recMap = [];
  /** @type {string[]} */ const resMap = [];

  for (const col of sorted) {
    const pascal = toPascal(col.name);
    const fields = [...(col.fields ?? [])].filter((f) => !f.hidden).sort((a, b) => a.name.localeCompare(b.name));
    const lines = fields.map((f) => {
      const { tsType, enumBlock } = mapFieldType(f, `${pascal}${toPascal(f.name)}Options`);
      if (enumBlock) enums.push(enumBlock);
      const opt = f.required || f.type === 'autodate' || f.name === 'id' ? '' : '?';
      return `\t${f.name}${opt}: ${tsType}`;
    });
    records.push(`export type ${pascal}Record = {\n${lines.join('\n')}\n}`);
    const sys = col.type === 'auth' ? 'AuthSystemFields<Texpand>' : 'BaseSystemFields<Texpand>';
    responses.push(`export type ${pascal}Response<Texpand = unknown> = Required<${pascal}Record> & ${sys}`);
    recMap.push(`\t${col.name}: ${pascal}Record`);
    resMap.push(`\t${col.name}: ${pascal}Response`);
  }

  return [
    '/**\n* This file was generated by scripts/generate.js\n*/',
    "import type PocketBase from 'pocketbase'\nimport type { RecordService } from 'pocketbase'",
    `export const Collections = {\n${collConst}\n} as const\nexport type Collections = typeof Collections[keyof typeof Collections]`,
    [
      'export type IsoDateString = string',
      'export type IsoAutoDateString = string & { readonly autodate: unique symbol }',
      'export type RecordIdString = string',
      'export type FileNameString = string & { readonly filename: unique symbol }',
      'export type HTMLString = string',
      'export type GeoPoint = { lon: number; lat: number }',
    ].join('\n'),
    'type ExpandType<T> = unknown extends T\n\t? T extends unknown\n\t\t? { expand?: unknown }\n\t\t: { expand: T }\n\t: { expand: T }',
    'export type BaseSystemFields<T = unknown> = {\n\tid: RecordIdString\n\tcollectionId: string\n\tcollectionName: Collections\n} & ExpandType<T>',
    'export type AuthSystemFields<T = unknown> = {\n\temail: string\n\temailVisibility: boolean\n\tusername: string\n\tverified: boolean\n} & BaseSystemFields<T>',
    enums.join('\n\n'), records.join('\n\n'), responses.join('\n\n'),
    `export type CollectionRecords = {\n${recMap.join('\n')}\n}`,
    `export type CollectionResponses = {\n${resMap.join('\n')}\n}`,
    'export type TypedPocketBase = {\n\tcollection<T extends keyof CollectionResponses>(idOrName: T): RecordService<CollectionResponses[T]>\n} & PocketBase',
  ].filter(Boolean).join('\n\n') + '\n';
}

export async function runGenerateTypes() {
  const { PB_URL, PB_EMAIL, PB_PASSWORD } = process.env;
  if (!PB_URL || !PB_EMAIL || !PB_PASSWORD) throw new Error('Missing required env vars: PB_URL, PB_EMAIL, PB_PASSWORD.');
  const baseUrl = PB_URL.replace(/\/+$/, '');
  const authRes = await fetch(`${baseUrl}/api/collections/_superusers/auth-with-password`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identity: PB_EMAIL, password: PB_PASSWORD }), signal: AbortSignal.timeout(15000),
  });
  if (!authRes.ok) throw new Error(`PocketBase auth failed with HTTP ${authRes.status}.`);
  /** @type {unknown} */ const authJson = await authRes.json();
  const token = typeof authJson === 'object' && authJson !== null && 'token' in authJson && typeof authJson.token === 'string'
    ? authJson.token : '';
  if (!token) throw new Error('PocketBase auth response did not include a valid token.');

  const colRes = await fetch(`${baseUrl}/api/collections?perPage=500&page=1`, {
    headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000),
  });
  if (!colRes.ok) throw new Error(`Failed to fetch collections (HTTP ${colRes.status}).`);
  /** @type {unknown} */ const colJson = await colRes.json();
  const items = typeof colJson === 'object' && colJson !== null && 'items' in colJson && Array.isArray(colJson.items)
    ? /** @type {PbCollection[]} */ (colJson.items) : [];
  fs.mkdirSync(path.dirname(TYPES_OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(TYPES_OUTPUT_PATH, generateTypesFromCollections(items), 'utf8');
  const s = fileStats(TYPES_OUTPUT_PATH);
  console.log(`[types] ${TYPES_OUTPUT_PATH} (${s.lines} lines, ${s.bytes} bytes)`);
}

async function main() {
  const mode = process.argv[2] ?? '';
  if (mode === 'tree') { runGenerateTree(); return; }
  if (mode === 'context') { runIncrementalContext(); return; }
  if (mode === 'types') { await runGenerateTypes(); return; }
  if (mode === 'local') { runGenerateTree(); runIncrementalContext(); return; }
  if (mode === 'all') { runGenerateTree(); runIncrementalContext(); await runGenerateTypes(); return; }
  console.error('Usage: node scripts/generate.js <tree|context|types|local|all>');
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`[generate] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
