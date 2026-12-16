import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
import { inventory } from './localization-inventory.mjs';

const catalog = inventory();
const known = new Set([...Object.keys(catalog), ...Object.values(catalog).map(row => row[0])]);
// Proper names, units, immutable notation and example text are not translated.
const technical = new Set(['Google', 'MapLibre GL', 'Mapbox GL', 'abc', 'cm', 'hPa', 'km/h',
  'ha', 'km', 'mm', 'SRID', 'AOI',
  'CORE v4.2', 'NASA FIRMS', 'Sentinel', 'Windy', 'AWS', 'FWI', 'MW', 'PDF', 'ESA WorldCover 2021 ·',
  '{0} hPa', '{0} kPa', '{0} km/h', '{0} ms', '· {0} ha', '| Lng:',
  '· FRP', '· FWI', '· Pyretechnics', '· Europe/Sarajevo', '· Europe/Sarajevo ·', '· Europe/Sarajevo.', '- Europe/Sarajevo.',
  'I = RH₁₃/20 + (27 − T₁₃)/10',
  'F = 2 × exp(−23.6 + 5.01 ln C + 0.0281 T − 0.226 √RH + 0.633 √V)',
  'D = (203.2 − Q) × max(0, 0.968 exp(0.0875 Tmax + 1.5552) − 8.30) / (1 + 10.88 exp(−0.001736 R)) × 0.001']);
const missing = [];
for (const [key, values] of Object.entries(catalog)) {
  const placeholders = value => [...value.matchAll(/\{\d+\}/g)].map(m => m[0]).sort().join(',');
  for (const [index, language] of ['bs', 'ja'].entries()) {
    if (!values[index] || placeholders(key) !== placeholders(values[index])) missing.push(`${language}: missing translation or placeholders for ${key}`);
  }
}
const files = ['App.tsx'];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, e.name);
    if (e.isDirectory()) walk(file);
    else if (/\.tsx?$/.test(file)) files.push(file);
  }
}
walk('components');
for (const file of files) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  function visit(node) {
    const location = () => `${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
    if (ts.isJsxText(node)) {
      const text = node.text.replace(/\s+/g, ' ').trim();
      if (/[A-Za-z]{2}/.test(text) && text !== '&nbsp;&nbsp;' && !technical.has(text)) missing.push(`${location()}: wrap UI text in tr(): ${text}`);
    }
    if (ts.isJsxAttribute(node) && ['label', 'hint', 'title', 'placeholder', 'aria-label', 'alt'].includes(node.name.getText(source)) && node.initializer && ts.isStringLiteral(node.initializer)) {
      const key = node.initializer.text.trim();
      if (/[A-Za-z]{2}/.test(key) && !known.has(key) && !technical.has(key)) missing.push(`${location()}: missing label catalogue entry: ${key}`);
    }
    if (ts.isCallExpression(node) && node.expression.getText(source) === 'tr' && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
      const key = node.arguments[0].text.trim();
      if (/[A-Za-z\u00c0-\u024f]{2}/.test(key) && !known.has(key) && !technical.has(key)) {
        missing.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}: ${key}`);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
for (const item of missing) console.error(item);
console.log(`${Object.keys(catalog).length} messages; BS/JA translations and placeholders checked across ${files.length} UI files; ${missing.length} gaps.`);
if (missing.length) process.exitCode = 1;
