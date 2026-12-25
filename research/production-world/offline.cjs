// Rebuild the self-contained edition with Node.js. No package install or network required.
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
function standalone(){
  const page=read('index.html')
    .replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">/g,(_,file)=>'<style>\n'+read(file)+'\n</style>')
    .replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g,(_,file)=>
      '<script>\n'+read(file).replace(/<\/script/gi,'<\\/script')+'\n</script>')
    .replace('<a href="vendor/THREE-LICENSE.txt" target="_blank" rel="noopener">Three.js</a>','Three.js')
    .replace('</small>\n</dialog>',()=>'</small><details><summary>Three.js 开源许可</summary><pre style="font-size:11px;white-space:pre-wrap">'+read('vendor/THREE-LICENSE.txt')+'</pre></details>\n</dialog>')
  if(/<script src=|<link rel="stylesheet"/.test(page))throw Error('Missing local resources')
  return page
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'万物从哪来.html'),standalone())
module.exports=standalone
