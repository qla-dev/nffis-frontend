import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
const files=[];function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.tsx'))files.push(p);}}walk('components');files.push('App.tsx');
for(const file of files){let text=fs.readFileSync(file,'utf8');const source=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);const edits=[];
 function visit(n){
  if(ts.isJsxAttribute(n)&&!['title','placeholder','aria-label','alt'].includes(n.name.getText(source))&&!n.name.getText(source).startsWith('on')){
   function clean(c){if(ts.isCallExpression(c)&&c.expression.getText(source)==='tr'&&ts.isStringLiteral(c.arguments[0])){
    const key=c.arguments[0].text;const args=c.arguments[1];let replacement=JSON.stringify(key);
    if(args&&ts.isArrayLiteralExpression(args))replacement='`'+key.replace(/`/g,'\\`').replace(/\{(\d+)\}/g,(_,i)=>'${'+args.elements[i].getText(source)+'}')+'`';
    edits.push({start:c.getStart(source),end:c.end,text:replacement});return;
   }ts.forEachChild(c,clean);}clean(n);return;
  }
  // Labels are translated at render time, so table definitions remain stable keys.
  if(ts.isJsxExpression(n)&&n.expression&&['label','error','archiveError','submitError','errorMessage','label as string'].includes(n.expression.getText(source))){edits.push({start:n.expression.getStart(source),end:n.expression.end,text:`tr(${n.expression.getText(source)})`});}
  if(ts.isJsxExpression(n)&&n.expression&&/\.label\.en$/.test(n.expression.getText(source))){edits.push({start:n.expression.getStart(source),end:n.expression.end,text:`tr(${n.expression.getText(source)})`});}
  ts.forEachChild(n,visit);
 }visit(source);if(!edits.length)continue;for(const e of edits.sort((a,b)=>b.start-a.start))text=text.slice(0,e.start)+e.text+text.slice(e.end);
 if(!/import\s*\{[^}]*\btr\b[^}]*\}\s*from\s*['"][^'"]*uiText/.test(text)){let rel=path.relative(path.dirname(file),'lib/i18n/uiText').replaceAll('\\','/');if(!rel.startsWith('.'))rel='./'+rel;text=`import { tr } from '${rel}';\n`+text;}
 fs.writeFileSync(file,text);
}
