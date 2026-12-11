#!/usr/bin/env node
/**
 * Sentinel Docs Health & Drift Auditor (v1.0 — Custo R$ 0,00)
 * Valida D1..D6 na documentação viva: Orçamento de Contexto, Links/Caminhos,
 * Comandos package.json, Consistência SSOT de Modelos IA, Duplicação e Staleness.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), '..');
const STRICT = process.argv.includes('--strict');
const STDOUT_ONLY = process.argv.includes('--stdout-only');
const C = { reset: '\x1b[0m', bold: '\x1b[1m', green: '\x1b[32m', yellow: '\x1b[33m', red: '\x1b[31m', cyan: '\x1b[36m' };

const CORE_FILES = ['GEMINI.md', 'AGENTS.md', '.agents/AGENTS.md', 'README.md', 'docs/BRAIN/ACTIVE_ONE.md', 'docs/README.md'];
const AI_DOC_FILES = [...CORE_FILES, 'docs/ai/GEMINI_ARCHITECTURE.md', '.antigravity/skills/ai-engine.md'];
const BUDGET_RULES = [
  { rel: 'GEMINI.md', warnKb: 8, critKb: 16 },
  { rel: 'AGENTS.md', warnKb: 6, critKb: 12 },
  { rel: '.agents/AGENTS.md', warnKb: 8, critKb: 16 },
  { rel: 'docs/BRAIN/ACTIVE_ONE.md', warnKb: 14, critKb: 24 },
  { rel: 'docs/MANAGEMENT/PROGRESS_LOG.md', warnKb: 120, critKb: 300 },
];
const IGNORED_BT = /[*<>{}$]|\.\.\.|example|Template/i;

function walkMarkdown(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', '.next', 'coverage'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT_DIR, full).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (rel === 'docs/archive' || rel.startsWith('docs/archive/')) continue;
      walkMarkdown(full, out);
    } else if (entry.name.endsWith('.md') && !rel.endsWith('DOCS_AUDIT_REPORT.md') && !rel.endsWith('PLATFORM_AUDIT_REPORT.md')) {
      out.push({ full, rel });
    }
  }
  return out;
}

function stripFences(text) {
  return text.replace(/```[\s\S]*?```/g, m => m.split('\n').map(() => '').join('\n'));
}

function resolveRef(rawRef, docFull) {
  let clean = rawRef.trim().replace(/^<|>$/g, '').split('#')[0].split('?')[0];
  try { clean = decodeURIComponent(clean); } catch { /* ignore */ }
  if (!clean || /^(https?:|mailto:|conversation:|sidecar:|#)/i.test(clean)) return { skip: true };
  if (clean.startsWith('file:///')) {
    const winPath = clean.replace(/^file:\/\/\//, '').replace(/\//g, path.sep);
    const rel = path.relative(ROOT_DIR, winPath).replace(/\\/g, '/');
    if (rel.startsWith('..') || path.isAbsolute(rel)) return { skip: true };
    return { skip: false, target: winPath, display: rel };
  }
  if (/^(src|docs|scripts|functions|api|\.agents|\.antigravity)\//.test(clean)) {
    return { skip: false, target: path.join(ROOT_DIR, clean), display: clean };
  }
  return { skip: false, target: path.resolve(path.dirname(docFull), clean), display: rawRef };
}

function runAudit() {
  const mdFiles = fs.readdirSync(ROOT_DIR, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.md'))
    .map(e => ({ full: path.join(ROOT_DIR, e.name), rel: e.name }));
  for (const sub of ['.agents', '.antigravity', 'docs']) walkMarkdown(path.join(ROOT_DIR, sub), mdFiles);

  const pillars = {
    D1: { id: 'D1', name: 'Context Budget (Anti-Bloat)', points: 20, maxPoints: 20 },
    D2: { id: 'D2', name: 'Links & Caminhos Vivos', points: 25, maxPoints: 25 },
    D3: { id: 'D3', name: 'Comandos Reais (package.json)', points: 15, maxPoints: 15 },
    D4: { id: 'D4', name: 'Consistência SSOT Modelos IA', points: 20, maxPoints: 20 },
    D5: { id: 'D5', name: 'Anti-Duplicação de Blocos', points: 10, maxPoints: 10 },
    D6: { id: 'D6', name: 'Atualidade / Staleness (<=90d)', points: 10, maxPoints: 10 },
  };
  const findings = [];
  const staleFiles = [];
  const deduct = (id, pts) => { pillars[id].points = Math.max(0, pillars[id].points - pts); };

  for (const r of BUDGET_RULES) {
    const full = path.join(ROOT_DIR, r.rel);
    if (!fs.existsSync(full)) continue;
    const kb = fs.statSync(full).size / 1024;
    if (kb > r.critKb) {
      findings.push({ pillar: 'D1', severity: 'CRITICAL', file: r.rel, issue: `${kb.toFixed(1)} KB excede limite crítico (${r.critKb} KB).` });
      deduct('D1', 10);
    } else if (kb > r.warnKb) {
      findings.push({ pillar: 'D1', severity: 'WARN', file: r.rel, issue: `${kb.toFixed(1)} KB acima do recomendado (${r.warnKb} KB).` });
      deduct('D1', 4);
    }
  }

  const pkgPath = path.join(ROOT_DIR, 'package.json');
  const pkgScripts = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, 'utf-8')).scripts || {} : {};
  const blockMap = new Map();
  const nowMs = Date.now();

  for (const doc of mdFiles) {
    const raw = fs.readFileSync(doc.full, 'utf-8');
    const clean = stripFences(raw);
    const isCore = CORE_FILES.includes(doc.rel) || doc.rel.startsWith('.antigravity/skills/');
    const isLog = doc.rel.endsWith('PROGRESS_LOG.md');

    let m;
    const linkRe = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    while ((m = linkRe.exec(clean)) !== null) {
      const ref = resolveRef(m[1], doc.full);
      if (ref.skip || fs.existsSync(ref.target)) continue;
      const sev = isCore ? 'CRITICAL' : 'WARN';
      findings.push({ pillar: 'D2', severity: sev, file: doc.rel, issue: `Link quebrado: ${ref.display}` });
      deduct('D2', sev === 'CRITICAL' ? 10 : 3);
    }

    if (!isLog) {
      const btRe = /`((?:src|docs|scripts|functions|api|\.agents|\.antigravity)\/[A-Za-z0-9_.\-/]+\.[A-Za-z0-9]+)`/g;
      while ((m = btRe.exec(clean)) !== null) {
        if (IGNORED_BT.test(m[1]) || fs.existsSync(path.join(ROOT_DIR, m[1]))) continue;
        const sev = isCore ? 'HIGH' : 'WARN';
        findings.push({ pillar: 'D2', severity: sev, file: doc.rel, issue: `Caminho inexistente: ${m[1]}` });
        deduct('D2', sev === 'HIGH' ? 6 : 2);
      }
    }

    if (CORE_FILES.includes(doc.rel) && Object.keys(pkgScripts).length > 0) {
      const cmdRe = /\bnpm run ([a-zA-Z0-9:_-]+)/g;
      while ((m = cmdRe.exec(raw)) !== null) {
        if (!pkgScripts[m[1]]) {
          findings.push({ pillar: 'D3', severity: 'HIGH', file: doc.rel, issue: `Comando 'npm run ${m[1]}' ausente em package.json.` });
          deduct('D3', 8);
        }
      }
    }

    if (AI_DOC_FILES.includes(doc.rel)) {
      const fenceRe = /```[^\n]*\n([\s\S]*?)```/g;
      while ((m = fenceRe.exec(raw)) !== null) {
        const lines = m[1].trim().split('\n').filter(l => l.trim().length > 0);
        if (lines.length < 10) continue;
        const norm = lines.map(l => l.trim()).join('\n');
        const owners = blockMap.get(norm) || [];
        if (!owners.includes(doc.rel)) owners.push(doc.rel);
        blockMap.set(norm, owners);
      }
    }

    if (!doc.rel.startsWith('docs/academic/')) {
      const ageDays = Math.floor((nowMs - fs.statSync(doc.full).mtimeMs) / 86400000);
      if (ageDays > 90) staleFiles.push({ file: doc.rel, ageDays });
    }
  }

  for (const [, owners] of blockMap.entries()) {
    if (owners.length >= 2) {
      findings.push({ pillar: 'D5', severity: 'WARN', file: owners.join(', '), issue: `Bloco grande (>=10 linhas) duplicado entre ${owners.length} docs do núcleo.` });
      deduct('D5', 5);
    }
  }

  const aiModelsPath = ['src/config/aiModels.ts', 'src/config/aiModels.js'].map(p => path.join(ROOT_DIR, p)).find(p => fs.existsSync(p));
  if (aiModelsPath) {
    const ssotTxt = fs.readFileSync(aiModelsPath, 'utf-8');
    const primary = ssotTxt.match(/PRIMARY\s*:\s*['"]([^'"]+)['"]/)?.[1] || '';
    const fallback = ssotTxt.match(/FALLBACK\s*:\s*['"]([^'"]+)['"]/)?.[1] || '';
    if (primary.startsWith('gemini-4') && fallback) {
      const claimRe = /(Motor Principal|Orquestrador Master Default|Autoridade Semântica|Sanitização de Parâmetros Gemini 3\.8)/i;
      for (const rel of AI_DOC_FILES) {
        const full = path.join(ROOT_DIR, rel);
        if (!fs.existsSync(full)) continue;
        fs.readFileSync(full, 'utf-8').split(/\r?\n/).forEach((line, idx) => {
          if (line.includes(fallback) && !/fallback|contingência|banid|expurg|descontinuad|legad|Parte 82/i.test(line) && claimRe.test(line)) {
            findings.push({ pillar: 'D4', severity: 'CRITICAL', file: `${rel}:${idx + 1}`, issue: `Contradição SSOT: cita '${fallback}' como motor principal.` });
            deduct('D4', 10);
          }
        });
      }
    }
  }

  if (staleFiles.length > 10) deduct('D6', staleFiles.length > 25 ? 10 : 5);
  const pillarList = Object.values(pillars);
  const score = pillarList.reduce((acc, p) => acc + p.points, 0);

  console.log(`\n${C.bold}${C.cyan}📚 DOCS HEALTH SENTINEL — SCORECARD DOCUMENTAL: ${score}/100 (${mdFiles.length} docs vivos)${C.reset}`);
  for (const p of pillarList) console.log(`  • ${p.id} ${p.name}: ${p.points}/${p.maxPoints}`);
  for (const f of findings) {
    const col = f.severity === 'CRITICAL' ? C.red : f.severity === 'HIGH' ? C.yellow : C.cyan;
    console.log(`  ${col}[${f.severity}] (${f.pillar}) ${f.file}:${C.reset} ${f.issue}`);
  }
  if (staleFiles.length > 0) console.log(`  ${C.yellow}⏳ Radar Staleness (>90d): ${staleFiles.length} arquivo(s) ativo(s) antigo(s).${C.reset}`);

  if (!STDOUT_ONLY && fs.existsSync(path.join(ROOT_DIR, 'docs', 'MANAGEMENT'))) {
    const report = `# 📚 Relatório de Saúde Documental (\`audit:docs\`)\n\n- **Scorecard:** **${score} / 100**\n- **Docs Vivos Auditados:** ${mdFiles.length}\n- **Data:** ${new Date().toLocaleString('pt-BR')}\n\n| Pilar | Nota |\n|---|---:|\n${pillarList.map(p => `| ${p.id}. ${p.name} | ${p.points}/${p.maxPoints} |`).join('\n')}\n\n## Achados (${findings.length})\n${findings.length === 0 ? '- ✅ Zero desvios estruturais ou contradições SSOT detectadas.' : findings.map(f => `- **[${f.severity}] (${f.pillar})** \`${f.file}\`: ${f.issue}`).join('\n')}\n`;
    fs.writeFileSync(path.join(ROOT_DIR, 'docs', 'MANAGEMENT', 'DOCS_AUDIT_REPORT.md'), report, 'utf-8');
  }

  const hasCritical = findings.some(f => f.severity === 'CRITICAL');
  if (hasCritical || (STRICT && score < 80)) {
    console.error(`\n${C.red}❌ [audit:docs] Bloqueado: achado(s) CRITICAL ou score abaixo do mínimo.${C.reset}\n`);
    process.exit(1);
  }
  console.log(`\n${C.green}✅ [audit:docs] Documentação validada com sucesso!${C.reset}\n`);
}

runAudit();
