import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.tsx$/.test(p)) files.push(p);
  }
}
walk(path.join(root, 'components'));
files.push(path.join(root, 'App.tsx'));
const entries = new Map();
const attrs = new Set(['title', 'placeholder', 'aria-label', 'alt']);
function add(text, file, node, source) {
  text = text.replace(/\s+/g, ' ').trim();
  if (!/[A-Za-z]{2}/.test(text) || /^[\w.-]+$/.test(text) && text === text.toLowerCase()) return;
  const item = entries.get(text) ?? { text, locations: [] };
  item.locations.push(`${path.relative(root, file)}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
  entries.set(text, item);
}
for (const file of files) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  function visit(node) {
    if (ts.isJsxText(node)) add(node.text, file, node, source);
    if (ts.isJsxAttribute(node) && attrs.has(node.name.getText(source)) && node.initializer && ts.isStringLiteral(node.initializer)) add(node.initializer.text, file, node, source);
    ts.forEachChild(node, visit);
  }
  visit(source);
}
const result = [...entries.values()].sort((a,b) => a.text.localeCompare(b.text));
if (process.argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
else for (const item of result) console.log(`${item.text}\t${item.locations.join(', ')}`);
