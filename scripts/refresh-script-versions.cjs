// Hash each local entry script's actual bytes so a new release cannot reuse stale code/art.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),A=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),file=path.join(root,'index.html'),original=fs.readFileSync(file,'utf8');let count=0;
const updated=original.replace(/(<script\b[^>]*\bsrc=")([^"?]+)(?:\?[^"\s]*)?("[^>]*>)/g,(m,lead,rel,tail)=>{A(!/^(?:https?:|\/|\.\.)/.test(rel),'unexpected script path '+rel);const p=path.join(root,rel);A(fs.statSync(p).isFile());const hash=crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0,16);count++;return lead+rel+'?v='+hash+tail;});
A(count>100);A.equal((updated.match(/src="scripts\/vendor\/fflate-0\.8\.2\.umd\.js\?/g)||[]).length,1);if(updated!==original)fs.writeFileSync(file,updated);console.log('Verified '+count+' actual script content hashes');
