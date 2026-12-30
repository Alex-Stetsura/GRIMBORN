// GRIMBORN | Selected-region late species data. The original canonical source
// stays in late-species-art-data.js for authoring/regression, never in index.
const LateSpeciesArtData=Object.create(null);
const LateSpeciesArtRegistry=(()=>{
 const ids=Object.freeze({3:[45,46],4:[47,48],5:[49,50],6:[51,52,510],7:[53,54]});
 const loaded=new Set();
 function register(region,packed){
  const expected=ids[region];if(!expected||loaded.has(region)||!packed||Object.keys(packed).length!==expected.length)throw Error('Invalid late region art: '+region);
  for(const id of expected){const poses=packed[id];if(Object.hasOwn(LateSpeciesArtData,id)||!Array.isArray(poses)||poses.length!==(id===510?1:16)||!poses.every(v=>typeof v==='string'&&v.length>2))throw Error('Invalid late species art: '+id);}
  for(const id of expected)LateSpeciesArtData[id]=Object.freeze(packed[id].slice());
  loaded.add(region);
 }
 return Object.freeze({register,ready:region=>loaded.has(region)});
})();
