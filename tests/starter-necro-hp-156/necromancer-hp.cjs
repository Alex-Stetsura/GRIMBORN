/* One test-only variant of the unchanged legal campaign harness. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),A=require('node:assert/strict');
const checkpoint=path.resolve(process.argv[2]),file=path.join(checkpoint,'tests','legal-campaign-audit.cjs'),source=fs.readFileSync(file,'utf8');
const anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';A(source.includes(anchor));
function addon(){
 assert(process.env.BALANCE_HERO==='1'&&process.env.BALANCE_BUILD==='gravebind'&&process.env.BALANCE_DIFFICULTY==='0'&&process.env.BALANCE_MAP==='0');
 assert(process.env.AUDIT_NO_BUDGET==='1'&&process.env.AUDIT_GOAL==='blades'&&process.env.AUDIT_GOAL_FOLLOW==='1'&&process.env.BALANCE_SEED_OFFSET==='4');
 patch('function score(name){',`function score(name){
 // All card offers are existing UI choices. After rank7 blades, preserve
 // immediate displayed armor prerequisite/evolution. Choose health to150+.
 if(p.blades>=7&&p.max<150&&(p.evoBlades||!offered.some(o=>o.name==='Эволюция: Клинки жнеца'||o.name==='Броня'&&p.armor<.14-1e-8))){
  if(name==='Живучесть')return 29;
  if(name==='Закалка')return 28;
 }
 `);
 patch('return {legalBudget:',`return {hpPolicy:'after rank7 blades, honor displayed prerequisite/evolution, prefer +25/+20 maxHP until >=150',legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,'('+addon.toString()+')();\n'+anchor),file);
