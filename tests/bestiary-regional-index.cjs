const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const repo=path.resolve(__dirname,'..'),header=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',header+';return load;')(require,__dirname);
const a=load(repo,[390,844]),r=a.run;
r('main();save.bestiary=false;bestiary()');A(a.get('panel').innerHTML.includes('БЕСТИАРИЙ ЗАКРЫТ'));
r('save.bestiary=true;save.bestiaryKills={0:4,6:1,12:1,20:2,60:3,59:1};map=2;var auditSave=JSON.stringify(save);bestiary()');
const html=a.get('panel').innerHTML,Aparts=[...html.matchAll(/<details class="bestiary-region"( open)?><summary><span>([^<]+)<\/span><small>(\d+) обычных · (\d+) повержено<\/small><\/summary>/g)];
A.equal(Aparts.length,8);A.deepEqual(Aparts.map(m=>Number(m[3])),[6,9,7,7,7,7,7,7]);A.deepEqual(Aparts.map(m=>Number(m[4])),[5,2,4,0,0,0,0,1]);A.deepEqual(Aparts.map(m=>!!m[1]),[false,false,true,false,false,false,false,false]);
A.equal((html.match(/class="bestiary-entry"/g)||[]).length,60);
A.equal((html.match(/ОСОБЫЕ ПРОТИВНИКИ/g)||[]).length,2);A(html.includes('до двух раз на одну цель'));A(html.includes('Моровой кадильщик'));A(html.includes('Даёт одному союзнику неуязвимость'));A(html.includes('ДОСЬЕ ХРАНИТЕЛЕЙ'));A.equal(r('JSON.stringify(save)'),r('auditSave'));
for(let i=0;i<8;i++){r('map='+i+';bestiary()');const h=a.get('panel').innerHTML;const p=[...h.matchAll(/<details class="bestiary-region"( open)?/g)];A.equal(p.length,8);A.equal(p.findIndex(x=>!!x[1]),i);}
console.log('PASS regional 57 ordinary + 3 special index, exactly one selected map open, source kill counters and paid unlock unchanged, real counterplay notes and dossiers retained.');
