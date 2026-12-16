import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
const files=[];function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.tsx'))files.push(p);}}walk('components');
for(const file of files){let text=fs.readFileSync(file,'utf8');if(!text.includes('import { tr'))continue;
 const s=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);const edits=[];
 function visit(n){
  let name=ts.isFunctionDeclaration(n)?n.name?.text:ts.isArrowFunction(n)&&ts.isVariableDeclaration(n.parent)?n.parent.name.getText(s):'';
  if(name&&/^[A-Z]/.test(name)&&n.body&&ts.isBlock(n.body)&&n.body.getText(s).includes('tr(')){
   if(!n.body.getText(s).includes('const tr ='))edits.push({pos:n.body.getStart(s)+1,text:'\n  const tr = useTr();'});
  }
  ts.forEachChild(n,visit);
 }visit(s);if(!edits.length)continue;
 for(const e of edits.sort((a,b)=>b.pos-a.pos))text=text.slice(0,e.pos)+e.text+text.slice(e.pos);
 text=text.replace(/import \{([^}]*\btr\b[^}]*)\} from (['"][^'"]*uiText['"]);/,(_,imports,p)=>`import {${imports.trim()}, useTr } from ${p};`);
 fs.writeFileSync(file,text);
}
