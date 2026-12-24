// GRIMBORN | performance
function makePool(limit,reset){
 const free=[];
 return Object.freeze({
  acquire(spec){const obj=free.pop()||{};reset(obj);return Object.assign(obj,spec);},
  release(obj){reset(obj);if(free.length<limit)free.push(obj);},
  get available(){return free.length;}
 });
}
const effectPool=makePool(300,o=>{o.x=o.y=o.vx=o.vy=o.life=0;o.color=o.text=o.bolt=o.x2=o.y2=undefined;});
const shotPool=makePool(200,o=>{o.x=o.y=o.vx=o.vy=o.life=o.damage=o.pierce=0;o.fire=o.kind=o.evolution=o.castKind=o.ownerId=o.analyticsKind=o.ultimate=o.ultimateKind=undefined;o.hitTargets=o.returning=o.maxHits=o.webHits=o.webIndex=o.originX=o.originY=undefined;});
const enemyShotPool=makePool(160,o=>{o.x=o.y=o.vx=o.vy=o.life=o.damage=0;o.sourceBoss=o.sourceType=o.sourceTitle=o.sourceBig=o.sourceX=o.sourceY=o.kind=undefined;});
function addEffect(v){const o=effectPool.acquire(v);window.CampaignCoop?.stamp(o);fx.push(o);}
function addShot(v){const o=shotPool.acquire(v);window.CampaignCoop?.stamp(o);shots.push(o);}
function addEnemyShot(v){const o=enemyShotPool.acquire(v);window.CampaignCoop?.stamp(o);enemyShots.push(o);}
function recycleExpired(list,pool){
 let w=0;
 for(let r=0;r<list.length;r++){let o=list[r];if(o.life>0)list[w++]=o;else pool.release(o);}
 list.length=w;
}
function clearPoolList(list,pool){for(const o of list)pool.release(o);list.length=0;}
function clearEnemyShots(){enemyShots=[];}
function clearProjectiles(){clearPoolList(shots,shotPool);clearPoolList(enemyShots,enemyShotPool);}
function clearEffects(){clearPoolList(fx,effectPool);}
// Spatial index built after enemies move. Candidate order equals original array order.
function buildEnemyGrid(source){
 const size=64,cells=new Map();
 for(let i=0;i<source.length;i++){
  const e=source[i];if(e.dead)continue;
  const key=Math.floor(e.x/size)+":"+Math.floor(e.y/size);
  let cell=cells.get(key);if(!cell)cells.set(key,cell=[]);cell.push(i);
 }
 return {source,query(x,y,r){
  const indices=[];
  for(let cx=Math.floor((x-r)/size);cx<=Math.floor((x+r)/size);cx++)
   for(let cy=Math.floor((y-r)/size);cy<=Math.floor((y+r)/size);cy++){
    const cell=cells.get(cx+":"+cy);if(cell)for(const i of cell)indices.push(i);
   }
  indices.sort((a,b)=>a-b);
  return indices.map(i=>source[i]);
 }};
}
const worldTileCache=new Map();
function worldTile(i,j){
 const key=i+":"+j;
 let tile=worldTileCache.get(key);
 if(tile)return tile;
 const points=[];for(let k=0;k<5;k++)points.push([hash(i+k,j)*30,hash(i,j+k)*20]);
 tile={v:hash(i,j),points};worldTileCache.set(key,tile);
 if(worldTileCache.size>2048)worldTileCache.delete(worldTileCache.keys().next().value);
 return tile;
}
