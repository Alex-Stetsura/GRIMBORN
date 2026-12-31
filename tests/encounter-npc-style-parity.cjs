const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2];if(!before)throw Error('Provide baseline');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const a=load(root),b=load(before),n=a.run('EncounterNPCArt.names.length'),names=['Странник','Рыцарь','Ребёнок','Купец','Пленник','Кузнец','Святая','Старуха'];
A.equal(n,8);A.equal(a.run('JSON.stringify(EncounterNPCArt.heights)'),b.run('JSON.stringify(EncounterNPCArt.heights)'));A.equal(a.run('JSON.stringify(EncounterNPCArt.strides)'),b.run('JSON.stringify(EncounterNPCArt.strides)'));
const board=createCanvas(1200,1190),g=board.getContext('2d');g.fillStyle='#24252b';g.fillRect(0,0,1200,1190);g.fillStyle='#e7d8c6';g.font='bold 24px sans-serif';g.fillText('GRIMBORN | прежние и новые NPC, 32 кадра',20,34);
g.font='18px sans-serif';g.fillText('Эталон: Охотница, Варвар, Рыцарь — оригинальные игровые спрайты',20,66);
for(let i=0;i<3;i++){const id=[2,0,5][i],cv=a.run('HeroMotion.action('+id+',0,0)');g.drawImage(cv,10+i*150,82,130,130);}
g.font='bold 18px sans-serif';for(const [x,t] of [[15,'До'],[215,'После · покой'],[425,'Шаг A'],[635,'Переход'],[845,'Шаг B'],[1045,'Размер в игре']])g.fillText(t,x,240);
const sha=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
for(let i=0;i<n;i++){
 const y=250+i*114;
 g.fillStyle='#303137';if(i%2===0)g.fillRect(0,y,1200,114);g.fillStyle='#e7d8c6';g.font='15px sans-serif';g.fillText(names[i],10,y+19);
 const old=b.run('EncounterNPCArt.sprite('+i*4+')');g.drawImage(old,95,y+2,112,112);
 const hashes=new Set();for(let j=0;j<4;j++){const cv=a.run('EncounterNPCArt.sprite('+(i*4+j)+')');const prev=b.run('EncounterNPCArt.sprite('+(i*4+j)+')');A.notEqual(sha(cv),sha(prev));hashes.add(sha(cv));g.drawImage(cv,245+j*210,y+2,112,112);}
 A.equal(hashes.size,4);const cv=a.run('EncounterNPCArt.sprite('+i*4+')'),height=a.run('EncounterNPCArt.heights['+i+']')*2,s=height*192/166;g.drawImage(cv,1060,y+90-s,s,s);
}
fs.writeFileSync(process.env.QA_OUT||'/tmp/gb129-npc-style-parity.png',board.toBuffer('image/png'));
console.log('PASS 8 original identities, 32 changed pose hashes; native size/stride parity, reference lineup');
