// Reuse the held-pointer and lifecycle fixture against pre-app TEST.102;
// the historical pre-fix comparison is replaced by the already repaired one.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'mobile-viewport-held.cjs');let s=fs.readFileSync(file,'utf8');const old='A.equal(before.a.ctx.stick,null);before.handlers.pointermove(ev(11,before.x+30,before.y+4));A.equal(before.a.ctx.mx,0);staleBaseline++;';A(s.includes(old));s=s.replace(old,'A.equal(before.a.ctx.stick.id,11);before.handlers.pointermove(ev(11,before.x+30,before.y+4));A(before.a.ctx.mx>.1);staleBaseline++;');s=s.replace('cases,staleBaseline,owner','cases,baselineRetainsPointer:staleBaseline,owner');
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
