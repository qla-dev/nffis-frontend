// One-time source migration. Uses TypeScript syntax nodes, never rewrites DOM or data.
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const files = [];
function walk(dir) { for (const e of fs.readdirSync(dir, {withFileTypes:true})) { const p=path.join(dir,e.name); if(e.isDirectory()) walk(p); else if(/\.tsx?$/.test(p)) files.push(p); } }
walk(path.join(root,'components')); walk(path.join(root,'lib')); files.push(path.join(root,'constants.ts'),path.join(root,'App.tsx'));
const seed={};
function leaves(n,prefix='',result={}) {
  if(ts.isStringLiteral(n)) result[prefix]=n.text;
  else if(ts.isArrayLiteralExpression(n)) n.elements.forEach((v,i)=>leaves(v,`${prefix}.${i}`,result));
  else if(ts.isObjectLiteralExpression(n)) n.properties.forEach(p=>{if(ts.isPropertyAssignment(p))leaves(p.initializer,`${prefix}.${p.name.getText().replace(/['"]/g,'')}`,result)});
  else if(ts.isAsExpression(n)||ts.isSatisfiesExpression(n))leaves(n.expression,prefix,result);
  return result;
}
const sources=files.map(file=>({file,source:ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,file.endsWith('tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS)}));
for(const {source} of sources){
 const vars={};
 function visit(n){
  if(ts.isVariableDeclaration(n)&&n.initializer)vars[n.name.getText()]=n.initializer;
  if(ts.isObjectLiteralExpression(n)) {
   const p=Object.fromEntries(n.properties.filter(ts.isPropertyAssignment).map(p=>[p.name.getText().replace(/['"\[\]]/g,'').replace('Language.','').toLowerCase(),p.initializer]));
   if(p.en&&p.bs){ const en=leaves(p.en), bs=leaves(p.bs), ja=p.ja?leaves(p.ja):{};for(const k of Object.keys(en)){if(bs[k]) seed[en[k]]=[bs[k],ja[k]||seed[en[k]]?.[1]||''];} }
  }
  ts.forEachChild(n,visit);
 }
 visit(source);
 if(vars.en&&vars.bs){const en=leaves(vars.en),bs=leaves(vars.bs);for(const k of Object.keys(en))if(bs[k])seed[en[k]]=[bs[k],seed[en[k]]?.[1]||''];}
}
fs.writeFileSync(path.join(root,'lib/i18n/existing-messages.json'),JSON.stringify(seed,null,2)+'\n');
if(process.argv.includes('--seed-only'))process.exit();
const attrs=new Set(['title','placeholder','aria-label','alt']);
const machine = /^(?:https?:|\/|#[\da-f]{3,8}$)|[{}]/;
const human=s=>/[A-Za-z]{2}/.test(s)&&!machine.test(s)&& !/^(?:FWI|ISI|BUI|DMC|DC|FFMC|COG|EPSG|PDF|GFDI|KBDI|CLC|AWS|MODIS|VIIRS|NASA FIRMS|NFFIS|Sentinel|Windy|Europe\/Sarajevo|CORE v4\.2|\s*mm|\s*km|\s*ha|\s*MW)$/.test(s.trim());
for(const {file,source} of sources.filter(x=>x.file.endsWith('tsx'))){
 const changes=[];let used=false;
 const wrap=(node,text)=>{changes.push({start:node.getStart(source),end:node.end,text});used=true;};
 function jsxContext(n){let p=n.parent;while(p){if(ts.isJsxAttribute(p))return attrs.has(p.name.getText(source));if(ts.isJsxExpression(p))return !ts.isJsxAttribute(p.parent)||attrs.has(p.parent.name.getText(source));if(ts.isStatement(p))return false;p=p.parent;}return false;}
 function visit(n){
  if(ts.isJsxText(n)){
   const text=n.text.replace(/\s+/g,' ').trim();
   if(human(text)&&text!=='&nbsp;&nbsp;'){
    // JSX collapses line whitespace but preserves one inline space at boundaries.
    const lead=/^[ \t]/.test(n.text)?' ':'';const tail=/[ \t]$/.test(n.text)?' ':'';
    const decoded=text.replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&').replace(/&nbsp;/g,'\u00a0');
    changes.push({start:n.pos,end:n.end,text:`{tr(${JSON.stringify(lead+decoded+tail)})}`});used=true;
   }
  }else if(ts.isJsxAttribute(n)&&attrs.has(n.name.getText(source))&&n.initializer&&ts.isStringLiteral(n.initializer)&&human(n.initializer.text))wrap(n.initializer,`{tr(${JSON.stringify(n.initializer.text)})}`);
  else if(ts.isStringLiteral(n)&&jsxContext(n)&&human(n.text)){
   const p=n.parent;
   if(ts.isJsxAttribute(p)||ts.isPropertyAssignment(p)||ts.isElementAccessExpression(p)||ts.isCallExpression(p)||ts.isArrayLiteralExpression(p)||ts.isLiteralTypeNode(p))return;
   if(ts.isBinaryExpression(p)&&![ts.SyntaxKind.BarBarToken,ts.SyntaxKind.QuestionQuestionToken].includes(p.operatorToken.kind))return;
   wrap(n,`tr(${JSON.stringify(n.text)})`);
  }else if(ts.isTemplateExpression(n)&&jsxContext(n)){
   const parts=[n.head.text,...n.templateSpans.map(s=>s.literal.text)];
   if(human(parts.join(''))){let key=parts[0];n.templateSpans.forEach((s,i)=>key+=`{${i}}`+s.literal.text);wrap(n,`tr(${JSON.stringify(key)}, [${n.templateSpans.map(s=>s.expression.getText(source)).join(', ')}])`);return;}
  }
  ts.forEachChild(n,visit);
 }
 visit(source);
 if(!used)continue;
 let out=source.text;
 for(const c of changes.sort((a,b)=>b.start-a.start))out=out.slice(0,c.start)+c.text+out.slice(c.end);
 if(!/import\s*\{[^}]*\btr\b[^}]*\}\s*from\s*['"][^'"]*uiText/.test(out)){
  let relative=path.relative(path.dirname(file),path.join(root,'lib/i18n/uiText')).replaceAll('\\','/');if(!relative.startsWith('.'))relative='./'+relative;
  out=`import { tr } from '${relative}';\n`+out;
 }
 fs.writeFileSync(file,out);
}
