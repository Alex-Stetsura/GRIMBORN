/* Candidate-specific comparisons against exact TEST.139, not reusable self-parity. */
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||'');
if(!fs.existsSync(path.join(before,'index.html'))||before===root)throw Error('Exact TEST.139 baseline required');
const steps=[['morbius-site-native',[before]],['nightflock-visible-target',[root,before]],['nightflock-archetype-parity',[root,before]],['region-quest-art-lazy',[before]],['fortress-route-aid',[before,'/tmp/gb140-combined-fortress-proof']]];
let pass=0;
for(const [name,args] of steps){const r=spawnSync(process.execPath,[path.join(__dirname,name+'.cjs'),...args],{cwd:root,encoding:'utf8',maxBuffer:24*1024*1024});if(r.status===0&&!r.error){pass++;console.log('PASS '+name);}else{console.log('FAIL '+name);console.error(r.stderr||r.stdout||r.error);}}
console.log(JSON.stringify({reference:before,pass,total:steps.length,physicalIPhone:false}));process.exitCode=pass===steps.length?0:1;
