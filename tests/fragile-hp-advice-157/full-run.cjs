/* No controller change. Extra outcome and final RNG snapshots only. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),A=require('node:assert/strict');
const file=path.join(path.resolve(process.argv[2]),'tests','legal-campaign-audit.cjs'),source=fs.readFileSync(file,'utf8'),anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';A(source.includes(anchor));
function addon(){
 patch('return {deathCause,fixtureUnlock','return {deathCause,fixtureUnlock'); // fails closed below if harness marker changed
}
// After harness's own patches, inject observability into its result opening.
const insert=`patch(${JSON.stringify(process.env.AUDIT_MALKAR_RECALL==='1'?'return {recalls,legalBudget:':'return {legalBudget:')},${JSON.stringify('return {finalEngineSeed:simSeed,finalControllerSeed:rng,saveSnapshot:JSON.parse(JSON.stringify(save)),deathReview:window.DeathReview?.getReport?.(),deathHtml:window.DeathReview?.render?.(),'+(process.env.AUDIT_MALKAR_RECALL==='1'?'recalls,legalBudget:':'legalBudget:'))});`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,insert+'\n'+anchor),file);
