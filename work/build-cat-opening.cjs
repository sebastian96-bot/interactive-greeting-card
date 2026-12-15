// Shared renderer. Only the themed variant has a separate full-size page reader.
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'letter-src');
const renderer=path.join(base,fs.readdirSync(base).find(name=>name.startsWith('interactive-greeting-card-skill-')),'renderer');
const esbuild=require(path.join(renderer,'node_modules/esbuild'));
const themed=process.argv.includes('--theme');
esbuild.build({
 entryPoints:[path.join(renderer,'src/index.js')],bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'none',
 define:{CARD_FULL_SPREAD:String(themed)},
 outfile:path.join(__dirname,themed?'dist/renderer.js':'cat-opening-renderer.js'),
 plugins:[{name:'cat-opening',setup(build){
  build.onLoad({filter:/[\\/]stage\.js$/},args=>{
   let source=fs.readFileSync(args.path,'utf8').replace(/\r\n/g,'\n');
   const index=source.lastIndexOf('  return {\n    go,');
   if(index<0)throw Error('Cannot locate greeting stage API');
   const projection=`
  window.getGreetingFold = (fraction=.5) => {
    const item=items[st.cur];if(!item)return null;
    item.spine.updateWorldMatrix(true,false);
    const p=new THREE.Vector3(0,(.5-fraction)*item.h,.018);
    item.spine.localToWorld(p);p.project(camera);
    const rect=canvas.getBoundingClientRect();
    return {x:(p.x+1)*rect.width/2,y:(1-p.y)*rect.height/2,angle:item.th.x};
  };
`;
   return {contents:source.slice(0,index)+projection+source.slice(index),loader:'js'};
  });
  build.onLoad({filter:/[\\/]live\.js$/},args=>{
   let source=fs.readFileSync(args.path,'utf8');
   const anchor='  function flake(f, anywhere) {',fade='smooth(0, 0.06, k) * (1 - smooth(0.88, 1, k))';
   if(!source.includes(anchor)||!source.includes(fade))throw Error('Cannot locate the window snow mask');
   source=source.replace(anchor,`  const paneMask=snow?.paneMask?atob(snow.paneMask.data):null;
  function glassAt(x,y){
    if(!paneMask)return 1;
    const {width,height}=snow.paneMask,col=Math.floor(x/W*width),row=Math.floor(y/H*height);
    if(col<0||row<0||col>=width||row>=height)return 0;
    return paneMask.charCodeAt(row*width+col)/255;
  }
`+anchor).replace(fade,fade+' * glassAt(f.x,f.y)');
   return {contents:source,loader:'js'};
  });
 }}]
}).catch(error=>{console.error(error.message);process.exitCode=1});
