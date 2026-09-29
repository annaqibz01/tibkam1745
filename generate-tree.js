import fs from 'fs';
import path from 'path';

const IGNORE_LIST = new Set([
  'node_modules',
  '.git',
  '.vscode',
  'dist',
  'build',
  '.env',
  'package-lock.json',
  'directory-tree.txt',
  'generate-tree.js',
  'target',
  'gen',
  'icons',
  'contexts',
]);

function generateTree(dir, prefix = '') {
  let tree = '';

  // 1. Filter dulu file yang tidak diabaikan agar kalkulasi isLast akurat
  const validFiles = fs.readdirSync(dir).filter((file) => !IGNORE_LIST.has(file));

  validFiles.forEach((file, index) => {
    const isLast = index === validFiles.length - 1;
    const fullPath = path.join(dir, file);
    const stats = fs.statSync(fullPath);

    tree += `${prefix}${isLast ? '└── ' : '├── '}${file}\n`;

    if (stats.isDirectory()) {
      tree += generateTree(fullPath, prefix + (isLast ? '    ' : '│   '));
    }
  });

  return tree;
}

export function runGenerateTree() {
  try {
    const rootDir = process.cwd();
    const output = `Proyek: tibkam1745\nRoot: ${rootDir}\n\n${generateTree(rootDir)}`;

    fs.writeFileSync('directory-tree.txt', output, 'utf8');
    console.log('🌲 [Tree Updated] directory-tree.txt berhasil diperbarui.');
  } catch (err) {
    console.warn('⚠️ [Tree Error]: Gagal membuat directory-tree.txt:', err);
  }
}

// Jalankan langsung jika dipanggil via terminal manual `node generate-tree.js`
if (import.meta.url === `file:///${process.cwd().replace(/\\/g, '/')}/generate-tree.js`) {
  runGenerateTree();
}