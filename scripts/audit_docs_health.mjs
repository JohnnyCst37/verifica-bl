import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

function checkSize(relPath, maxKb) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`Arquivo ausente: ${relPath}`);
    return;
  }
  const kb = fs.statSync(full).size / 1024;
  if (kb > maxKb) {
    errors.push(`${relPath} excedeu orçamento (${kb.toFixed(1)} KB > ${maxKb} KB).`);
  }
}

function checkLinksAndPaths(relPath) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) return;
  const content = fs.readFileSync(full, 'utf8');
  const dir = path.dirname(full);

  const mdLinks = [...content.matchAll(/\[[^\]]+\]\(([^)#]+)\)/g)];
  for (const m of mdLinks) {
    const target = m[1];
    if (target.startsWith('http')) continue;
    const resolved = path.resolve(dir, target);
    if (!fs.existsSync(resolved)) {
      errors.push(`Link quebrado em ${relPath}: ${target}`);
    }
  }
}

function checkNpmScripts(relPath) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) return;
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const scripts = pkg.scripts ?? {};
  const content = fs.readFileSync(full, 'utf8');
  for (const m of content.matchAll(/npm run ([a-zA-Z0-9:_-]+)/g)) {
    const cmd = m[1];
    if (!scripts[cmd]) {
      errors.push(`Comando inexistente em ${relPath}: npm run ${cmd}`);
    }
  }
}

checkSize('GEMINI.md', 8);
checkSize('AGENTS.md', 8);
checkSize('docs/BRAIN/ACTIVE_ONE.md', 14);
checkSize('docs/MANAGEMENT/PROGRESS_LOG.md', 120);

const docsToCheck = [
  'GEMINI.md',
  'AGENTS.md',
  'docs/BRAIN/ACTIVE_ONE.md',
  'docs/architecture/SSOT_CATALOG.md',
  'docs/architecture/C4_TOPOLOGY.md',
  'docs/adr/0001-public-simulation-and-zero-trust-firestore.md',
  'docs/MANAGEMENT/PROGRESS_LOG.md',
];

for (const docPath of docsToCheck) {
  checkLinksAndPaths(docPath);
  checkNpmScripts(docPath);
}

if (errors.length > 0) {
  console.error('Falhas na auditoria documental:\n' + errors.map((e) => `- ${e}`).join('\n'));
  process.exit(1);
}

console.log('Auditoria documental OK: todos os links, orçamentos e scripts validados.');
