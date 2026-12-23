// GRIMBORN | events
const GameEvents = (() => {
 const listeners = new Map();
 return Object.freeze({
  on(type, fn) {
   if (!listeners.has(type)) listeners.set(type, new Set());
   const set = listeners.get(type); set.add(fn);
   return () => set.delete(fn);
  },
  emit(type, payload) {
   for (const fn of listeners.get(type)||[]) fn(payload);
  }
 });
})();
const GraphicsPacks = (() => {
 const packs = new Map(); let active = null;
 return Object.freeze({
  register(id, pack) { if(packs.has(id)) throw Error('Duplicate graphics pack: '+id); packs.set(id,pack); },
  select(id) { if(!packs.has(id)) throw Error('Unknown graphics pack: '+id); active = packs.get(id); },
  actor(...args) { return active?.actor ? active.actor(...args) : drawBaseActor(...args); },
  world() { active?.world?.(); },
  heroSprite(...args) { return active?.heroSprite?.(...args); },
  deathSprite(...args) { return active?.deathSprite?.(...args); }
 });
})();
