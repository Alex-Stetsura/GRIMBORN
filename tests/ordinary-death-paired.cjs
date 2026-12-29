const fs=require('fs'),path=require('path'),assert=require('assert');const root=path.resolve(__dirname,'..'),baseline=process.argv[2];if(!baseline)throw Error('baseline required');const source=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',source+';return load;')(require,__dirname);const snap='JSON.stringify({p,enemies:enemies.map(({immortalBy,shieldTarget,nightSupportTarget,...e})=>({...e,immortalBy:immortalBy?enemies.indexOf(immortalBy):null,shieldTarget:shieldTarget?enemies.indexOf(shieldTarget):null,nightSupportTarget:nightSupportTarget?enemies.indexOf(nightSupportTarget):null})),time,kills,gold,save,gems,spawnCD,nextBoss,state})';
for(let map=0;map<8;map++){
 const a=load(path.resolve(baseline)),b=load(root);const run=(s)=>{a.run(s);b.run(s);};
 run(`start();map=${map};p.hp=p.max=1e6;p.need=1e9;p.damage=35;p.bolt=2;p.fire=2;p.blades=2;p.multi=2;nextBoss=9999;time=155;`);
 let sampled=0;for(let i=0;i<240;i++){
  run(`keys={KeyD:${i%80<35},KeyW:${i%80>=35&&i%80<70}};update(.035);anim+=.035;if(${i}%15===0&&enemies.some(e=>!e.dead&&!e.big))hit(enemies.find(e=>!e.dead&&!e.big),1e9,"normal");render();`);
  if(i%20===0){assert.equal(a.run(snap),b.run(snap),'gameplay state drift map '+map+' step '+i);sampled++;}
 }
 const k=a.run('kills');assert(k>0);console.log('PASS paired map',map,'sampled',sampled,'kills',k,'full gameplay snapshots identical');
}
