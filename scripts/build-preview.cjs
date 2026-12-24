// Self-contained JS preview. Keep source index and all modules canonical.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),file=path.join(root,'index.html');
const html=fs.readFileSync(file,'utf8').replace(/<script src="([^"]+)"><\/script>/g,(_,url)=>{
 const name=url.split('?')[0],source=fs.readFileSync(path.join(root,name),'utf8');
 if(/<\/script\b/i.test(source))throw Error('Unsafe inlining: '+name);
 return '<script data-module="'+name+'">\n'+source+'\n</script>';
});
fs.writeFileSync(path.join(root,'play.html'),html);
