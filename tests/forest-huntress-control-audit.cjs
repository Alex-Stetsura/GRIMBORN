/* Test-only variation of the existing legal campaign audit.
 * No game files, card offer generation, stats, RNG, movement controller,
 * class archetype, actual gold spend, rewards or unlock conditions changed.
 * Compare the same two Warrior seeds with AUDIT_HUNTRESS_CONTROL=0 and 1.
 * After the planned multishot evolution, policy 1 prefers existing offered
 * survival/mobility/crowd-separation choices within fixed rank targets. */
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),A=require("node:assert/strict");
const checkpoint=path.resolve(process.argv[2]),file=path.join(checkpoint,"tests","legal-campaign-audit.cjs");
const source=fs.readFileSync(file,"utf8");
const anchor="const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);";
A(source.includes(anchor));
function addon(){
 const variant=process.env.AUDIT_HUNTRESS_CONTROL==="1";
 assert(Number(process.env.BALANCE_HERO)===2&&Number(process.env.BALANCE_MAP)===0&&Number(process.env.BALANCE_DIFFICULTY)===1);
 assert(process.env.AUDIT_FOREST_BUDGET==="660"&&process.env.AUDIT_GOAL==="multi"&&process.env.AUDIT_GOAL_FOLLOW==="1");
 assert(!process.env.BALANCE_BUILD||process.env.BALANCE_BUILD==="default");
 if(variant)patch("function score(name){",`function score(name){
  // Let the identical primary weapon goal complete first, so early damage
  // is controlled. These only score real buttons in 'offered'.
  if(p.evoMulti){
   if(name==="Страж рассвета"&&(p.wardRank||0)<1)return 29;
   if(name==="Лёгкая поступь"&&(p.runSpeedRank||0)<3)return 28;
   if(name==="Броня"&&p.armor<.26-1e-8)return 27;
   if(name==="Порыв воздуха"&&(p.gust||0)<3)return 26;
   if(name==="Регенерация"&&(p.runRegenRank||0)<3)return 25.5;
  }
 `);
 patch("return {legalBudget:",`return {huntressControlPolicy:${variant},survivalRanks:{speed:p.runSpeedRank||0,regen:p.runRegenRank||0,ward:p.wardRank||0,armor:p.armor,gust:p.gust||0},legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,"("+addon.toString()+")();\n"+anchor),file);
