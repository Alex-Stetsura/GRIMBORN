// Actual lazy gate fixture against exact TEST.105; all already accepted models
// and all eight pre-existing world scenes must remain pixel/state identical.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'region-mob-lazy-delivery.cjs');let s=fs.readFileSync(file,'utf8');function sub(a,b){A(s.includes(a),'fixture drift');s=s.replace(a,b);}
sub('A.equal(mobs.length,50)','A.equal(mobs.length,53)');
sub('[21,22,23,24,45,46]','[21,22,23,24,45,46,55]');
sub('[25,26,27,28,47,48]','[25,26,27,28,47,48,56]');
sub('if(id===53||id===54){A.equal(r(f).width,192,f);A.notEqual(pixels(r(f)),pixels(b(f)),f);}else A.equal(pixels(r(f)),pixels(b(f)),f);','A.equal(pixels(r(f)),pixels(b(f)),f);');
sub('if([34,37,38].includes(id)){A.equal(r(q).width,192,q);A.notEqual(pixels(r(q)),pixels(b(q)),q);}else A.equal(pixels(r(q)),pixels(b(q)),q);','A.equal(pixels(r(q)),pixels(b(q)),q);');
sub('if(![2,3,4,5,6,7].includes(map))A.equal(x.screen,y.screen,','A.equal(x.screen,y.screen,');
sub(" r('selectCampaignMap(3);main()');", " A.equal(r('typeof SwampBroodArt'),'undefined');A.equal(r('typeof ForgePendulumArt'),'undefined');A.equal(r('typeof ChoirGateArt'),'undefined');A(!r('RegionMobArt.ready(3)'));r('selectCampaignMap(3);main()');");
sub("A(r('RegionMobArt.ready(3)'));r('selectCampaignMap(3)');", "A(r('RegionMobArt.ready(3)'));A.equal(r('SwampBroodArt.sprite(0,0)').width,192);A.equal(r('SwampBroodArt.larva(0,0)').width,128);A(a.executed.some(v=>v.src.includes('swamp-brood-art.js')&&v.region===3));r('selectCampaignMap(3)');");
sub("A.deepEqual(readiness(a),Array(8).fill(true));", "A.deepEqual(readiness(a),Array(8).fill(true));A.equal(r('ForgePendulumArt.sprite(0,0)').width,192);A.equal(r('ForgePendulumArt.weight()').width,128);A.equal(r('ChoirGateArt.sprite(0,0)').width,192);A.equal(r('ChoirGateArt.gate(false,2)').width,192);A(a.executed.some(v=>v.src.includes('choir-gate-art.js')&&v.region===5));A.equal(pixels(r('ForgePendulumArt.weight()')),pixels(b('ForgePendulumArt.weight()')));for(let d=0;d<4;d++)for(let i=0;i<8;i++){const f='ForgePendulumArt.sprite('+d+','+i+')';A.equal(pixels(r(f)),pixels(b(f)),f);}A(a.executed.some(v=>v.src.includes('forge-pendulum-art.js')&&v.region===4));for(let d=0;d<4;d++){for(let i=0;i<8;i++){const f='SwampBroodArt.sprite('+d+','+i+')';A.equal(pixels(r(f)),pixels(b(f)),f);}for(let i=0;i<4;i++){const f='SwampBroodArt.larva('+d+','+i+')';A.equal(pixels(r(f)),pixels(b(f)),f);}}");
sub("path.join(root,'region-mob-lazy-proof.json')","path.join('/tmp','grimborn-choir-gate-proof.json')");
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
