import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export function inventory(root = process.cwd()) {
  const catalog = { ...JSON.parse(fs.readFileSync(path.join(root, 'lib/i18n/existing-messages.json'), 'utf8')) };
  for (const name of ['messages', 'interfaceMessages', 'reportMessages', 'japanese']) {
    const text = fs.readFileSync(path.join(root, `lib/i18n/${name}.ts`), 'utf8');
    for (const line of text.match(/const rows = `([\s\S]*?)`;/)[1].trim().split('\n')) {
      const [key, bs, ja] = line.trim().split('|');
      if (name === 'japanese') catalog[key] = [catalog[key]?.[0] || '', bs];
      else catalog[key] = [bs, ja];
    }
  }
  const ui = ts.createSourceFile('uiText.ts', fs.readFileSync(path.join(root, 'lib/i18n/uiText.ts'), 'utf8'), ts.ScriptTarget.Latest, true);
  function bsDictionary(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(ui) === 'BS' && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
      for (const p of node.initializer.properties) if (ts.isPropertyAssignment(p) && ts.isStringLiteral(p.initializer)) {
        const key = p.name.text; catalog[key] = [catalog[key]?.[0] || p.initializer.text, catalog[key]?.[1] || ''];
      }
    }
    ts.forEachChild(node, bsDictionary);
  }
  bsDictionary(ui);
  return Object.fromEntries(Object.entries(catalog).map(([key, values]) => [key.trim(), values.map(value => value.trim())]));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const catalog = inventory();
  const missing = Object.entries(catalog).filter(([, values]) => values.some(value => !value));
  console.log(JSON.stringify({ total: Object.keys(catalog).length, missing }, null, 2));
  if (process.argv.includes('--check') && missing.length) process.exitCode = 1;
}
