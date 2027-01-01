// Canonical standalone document. Local styles and their image URLs are
// included as well as scripts; opening the exported file needs no repo.
const fs=require('node:fs'),path=require('node:path');
const types={'.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2'};
function inlineDocument(root){
 root=path.resolve(root);
 const local=(base,url)=>{
  const filename=path.resolve(base,url.split('?')[0]);
  if(!filename.startsWith(root+path.sep))throw Error('Asset outside project: '+url);
  return filename;
 };
 const css=(source,base)=>source.replace(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)/g,(all,double,single,bare)=>{
  const url=double??single??bare;
  if(/^(?:data:|#)/i.test(url))return all;
  if(/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(url))throw Error('Nonlocal style asset: '+url);
  const filename=local(base,url),type=types[path.extname(filename).toLowerCase()];
  if(!type)throw Error('Unknown style asset type: '+url);
  return 'url("data:'+type+';base64,'+fs.readFileSync(filename).toString('base64')+'")';
 });
 let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 // A portable file is not the installed network app. It has no manifest or
 // external icon dependency; the canonical HTTPS page owns installation.
 html=html.replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>\s*/g,'');
 html=html.replace('</head>','<meta name="grimborn-distribution" content="portable">\n</head>');
 // First transform inline style URLs relative to index, then external sheets
 // relative to their original directory. Keep CSS cascade order unchanged.
 html=html.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi,(_,open,source,close)=>open+css(source,root)+close);
 html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,url)=>{
  const name=url.split('?')[0],filename=local(root,name),source=css(fs.readFileSync(filename,'utf8'),path.dirname(filename));
  if(/<\/style\b/i.test(source))throw Error('Unsafe stylesheet: '+name);
  return '<style data-module="'+name+'">\n'+source+'\n</style>';
 });
 html=html.replace(/<script (?:(?:type="application\/grimborn-motion" data-motion-id="\d+"|type="application\/grimborn-guardian" data-region-id="\d+"(?: data-region-part="\d+"(?: data-region-parts="\d+")?)?|type="application\/grimborn-mob" data-mob-region="\d+" data-mob-pack="[a-z0-9-]+"|type="application\/grimborn-recurring" data-recurring-pair="[a-z0-9-]+" data-recurring-part="\d+" data-recurring-parts="\d+") )?src="([^"]+)"><\/script>/g,(_,url)=>{
  const name=url.split('?')[0],source=fs.readFileSync(local(root,name),'utf8');
  if(/<\/script\b/i.test(source))throw Error('Unsafe inlining: '+name);
  return '<script data-module="'+name+'">\n'+source+'\n</script>';
 });
 return html;
}
module.exports={inlineDocument};
