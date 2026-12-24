// Bundle these two existing modules into the release HTML to mitigate
// intermittent CDN script delivery. Source files remain canonical.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),file=path.join(root,'index.html');
let html=fs.readFileSync(file,'utf8');
for(const name of ['random-encounters','encounter-visuals']){
 const relative='src/'+name+'.js';
 const source=fs.readFileSync(path.join(root,relative),'utf8');
 if(/<\/script\b/i.test(source))throw new Error('unsafe inline termination');
 const re=new RegExp('<script (?:src="'+relative.replace('.','\\.')+'(?:\\?[^"]*)?"|data-module="'+relative.replace('.','\\.')+'")>[\\s\\S]*?<\\/script>');
 if(!re.test(html))throw new Error('module placeholder missing: '+relative);
 html=html.replace(re,()=>'<script data-module="'+relative+'">\n'+source+'\n</script>');
}
fs.writeFileSync(file,html);
