/**
 * VibeMed - corrige todas as importacoes next/font/google do projeto
 * sem depender da API Google Fonts no build da Vercel.
 *
 * Execucao: node corrigir-fontes-vibemed.cjs --check
 *            node corrigir-fontes-vibemed.cjs --apply
 *
 * Requer TypeScript ja instalado no projeto Next.js.
 * Fontes sao baixadas pelo NAVEGADOR via Google Fonts (nao no build).
 * Uma pasta de backup e criada fora do projeto (em os.tmpdir()).
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const ts = require('typescript');

const root = process.cwd();
const src = path.join(root, 'src');
const app = path.join(src, 'app');
const globals = path.join(app, 'globals.css');
const mode = process.argv[2];
if (!['--check', '--apply'].includes(mode)) {
  console.error('Uso: node corrigir-fontes-vibemed.cjs --check | --apply');
  process.exit(1);
}
if (!fs.existsSync(globals)) {
  console.error('Arquivo nao encontrado: src/app/globals.css. Execute na raiz do projeto.');
  process.exit(1);
}
const files = [];
function walk(d) {
  for (const ent of fs.readdirSync(d, {withFileTypes:true})) {
    if (['node_modules', '.next', '.git'].includes(ent.name)) continue;
    const f=path.join(d, ent.name);
    if (ent.isDirectory()) walk(f);
    else if (/\.(?:tsx?|jsx?)$/.test(ent.name)) files.push(f);
  }
}
walk(src);
const entries = [];
const warnings = [];
const editsByFile = [];
function strProp(n, key) {
  if (!n || !ts.isObjectLiteralExpression(n)) return null;
  const pr = n.properties.find(p => ts.isPropertyAssignment(p) && (p.name.getText().replace(/['"]/g,'') === key));
  if (!pr) return null;
  const v = pr.initializer;
  if (ts.isStringLiteralLike(v)) return v.text;
  return null;
}
function weights(n) {
  if (!n || !ts.isObjectLiteralExpression(n)) return ['400'];
  const p = n.properties.find(p => ts.isPropertyAssignment(p) && p.name.getText().replace(/['"]/g,'') === 'weight');
  if (!p) return ['400','600','700'];
  const v=p.initializer;
  if (ts.isStringLiteralLike(v)) return [v.text];
  if (ts.isArrayLiteralExpression(v)) return v.elements.filter(ts.isStringLiteralLike).map(e=>e.text);
  return ['400','600','700'];
}
function cssSlug(s) {return s.toLowerCase().replace(/_/g,'-').replace(/[^a-z0-9-]/g,'-').replace(/-+/g,'-');}
function fontDisplay(s) {return s.replace(/_/g,' ');}
function processFile(file) {
  const code=fs.readFileSync(file, 'utf8');
  if (!code.includes('next/font/google')) return;
  const ast=ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith('tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  const imported=new Map();
  const removes=[];
  for (const stmt of ast.statements) {
    if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier) || stmt.moduleSpecifier.text !== 'next/font/google') continue;
    const c=stmt.importClause;
    if (!c || !c.namedBindings || !ts.isNamedImports(c.namedBindings)) {
      warnings.push(`${path.relative(root,file)}: importacao nao nomeada nao e suportada`);
      return;
    }
    for (const e of c.namedBindings.elements) {
      imported.set(e.name.text, (e.propertyName || e.name).text);
    }
    removes.push({start:stmt.getFullStart(),end:stmt.end,replacement:''});
  }
  if (!imported.size) return;
  const replacements=[];
  const found=new Set();
  function visit(node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && imported.has(node.expression.text)) {
      const fname=imported.get(node.expression.text);
      const family=fontDisplay(fname);
      const slug=cssSlug(fname);
      const options=node.arguments[0];
      const vari=strProp(options, 'variable');
      const vslug=vari?cssSlug(vari):null;
      const fontClass=`vibemed-font-${slug}`;
      const varClass=`vibemed-fontvar-${slug}${vslug?'-'+vslug:''}`;
      const fallback=/(serif|playfair|garamond|merriweather|cormorant|bodoni|lora|baskerville)/i.test(fname)?'Georgia, serif':'Arial, sans-serif';
      const familycss=`\"${family}\", ${fallback}`;
      const obj=`{ className: ${JSON.stringify(fontClass)}, variable: ${JSON.stringify(varClass)}, style: { fontFamily: ${JSON.stringify(familycss)} } }`;
      replacements.push({start:node.getStart(ast),end:node.end,replacement:obj});
      found.add(node.expression.text);
      entries.push({file, family,slug,variable:vari,varClass,fontClass,cssFamily:familycss,weights:weights(options)});
    }
    ts.forEachChild(node,visit);
  }
  visit(ast);
  for (const name of imported.keys()) {
    if (!found.has(name)) {
      warnings.push(`${path.relative(root,file)}: importacao '${name}' sem chamada encontrada; revise manualmente`);
    }
  }
  if (found.size !== imported.size) return;
  editsByFile.push({file,edits:[...replacements,...removes],original:code});
}
for (const file of files) processFile(file);
console.log('\nImportacoes next/font/google encontradas:');
for (const e of entries) console.log(' - '+path.relative(root,e.file)+' : '+e.family);
if (!entries.length && !warnings.length) {
  console.log('Nenhuma importacao encontrada.');
  process.exit(0);
}
if (warnings.length) {
  console.error('\nAVISOS (nenhum arquivo sera alterado ate resolver):');
  warnings.forEach(w=>console.error(' - '+w));
  process.exitCode=1;
  process.exit();
}
if (mode === '--check') {
  console.log('\nSimulacao concluida. Para aplicar: node corrigir-fontes-vibemed.cjs --apply');
  process.exit(0);
}
const backup=fs.mkdtempSync(path.join(os.tmpdir(), 'vibemed-fontes-backup-'));
function saveBackup(file) {
  const rel=path.relative(root,file);
  const target=path.join(backup,rel);
  fs.mkdirSync(path.dirname(target), {recursive:true});
  fs.copyFileSync(file,target);
}
for (const {file,edits,original} of editsByFile) {
  saveBackup(file);
  let updated=original;
  edits.sort((a,b)=>b.start-a.start);
  for (const e of edits) updated=updated.slice(0,e.start)+e.replacement+updated.slice(e.end);
  fs.writeFileSync(file,updated);
}
saveBackup(globals);
let css=fs.readFileSync(globals,'utf8');
const begin='/* VIBEMED FONTES GOOGLE NO NAVEGADOR: INICIO */';
const end='/* VIBEMED FONTES GOOGLE NO NAVEGADOR: FIM */';
// Remove bloco anterior se o script ja tiver sido aplicado antes
const bi=css.indexOf(begin), ei=css.indexOf(end);
if (bi!==-1 && ei!==-1) css=css.slice(0,bi)+css.slice(ei+end.length).replace(/^\s*\n/,'');
const families=[...new Map(entries.map(e=>[e.slug,e])).values()];
const importLines=families.map(e=>{
  const params=e.weights.length ? `:wght@${[...new Set(e.weights)].join(';')}` : '';
  return `@import url(\"https://fonts.googleapis.com/css2?family=${encodeURIComponent(e.family).replace(/%20/g,'+')}${params}&display=swap\");`;
});
const cssClasses=[...new Map(entries.map(e=>[e.fontClass,e])).values()].map(e=>`.${e.fontClass} { font-family: ${e.cssFamily}; }`);
const varClasses=entries.filter(e=>e.variable).map(e=>`.${e.varClass} { ${e.variable}: ${e.cssFamily}; }`);
const generated=`${begin}\n${importLines.join('\n')}\n${end}\n`;
css=generated+'\n'+css+'\n\n/* VIBEMED ESTILOS DE FONTES */\n'+cssClasses.join('\n')+'\n'+varClasses.join('\n')+'\n';
fs.writeFileSync(globals,css);
console.log(`\nConcluido: ${editsByFile.length} arquivo(s) TS/TSX alterado(s).`);
console.log('Backup dos originais: '+backup);
console.log('As fontes serao carregadas no navegador. O build da Vercel nao vai buscar Google Fonts.');
console.log('Agora execute: npm run build');
