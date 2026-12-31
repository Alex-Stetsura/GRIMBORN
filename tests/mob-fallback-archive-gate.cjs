// Re-run the actual lazy gate fixture against the exact pre-archive source,
// replacing its historical changed-art comparisons with strict pixel parity.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'region-mob-lazy-delivery.cjs');let s=fs.readFileSync(file,'utf8');
function substitute(a,b){A(s.includes(a),'fixture drift');s=s.replace(a,b);}
substitute('if(id===53||id===54){A.equal(r(f).width,192,f);A.notEqual(pixels(r(f)),pixels(b(f)),f);}else A.equal(pixels(r(f)),pixels(b(f)),f);','A.equal(pixels(r(f)),pixels(b(f)),f);');
substitute('if([34,37,38].includes(id)){A.equal(r(q).width,192,q);A.notEqual(pixels(r(q)),pixels(b(q)),q);}else A.equal(pixels(r(q)),pixels(b(q)),q);','A.equal(pixels(r(q)),pixels(b(q)),q);');
substitute('if(![2,3,4,5,6,7].includes(map))A.equal(x.screen,y.screen,','A.equal(x.screen,y.screen,');
substitute("path.join(root,'region-mob-lazy-proof.json')","path.join('/tmp','grimborn-mob-archive-gate-proof.json')");
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
