// A short opening burst anchored to the actual projected WebGL fold.
(()=>{
 const root=document.querySelector('.gc'),button=root?.querySelector('[data-act=open]');
 if(!root||!button)return;
 const layer=root.querySelector('.cat-fold-dust')||document.createElement('canvas');layer.className='cat-fold-dust';layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';root.append(layer);
 const g=layer.getContext('2d');let frame=0,lastOpen=button.getAttribute('aria-pressed')==='true',burst=0;
 function clear(){cancelAnimationFrame(frame);frame=0;g.clearRect(0,0,layer.width,layer.height);root.dataset.openDust='idle'}
 function star(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.beginPath();for(let k=0;k<10;k++){const size=k%2?r*.38:r,theta=k*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(theta)*size,Math.sin(theta)*size)}g.closePath();g.fill();g.restore()}
 function play(){
  clear();const bounds=layer.getBoundingClientRect(),w=bounds.width,h=bounds.height,unit=Math.min(w,h),dpr=Math.min(devicePixelRatio||1,2);
  layer.width=Math.max(1,Math.round(w*dpr));layer.height=Math.max(1,Math.round(h*dpr));g.setTransform(dpr,0,0,dpr,0,0);
  const ink=document.body.dataset.cardBackground==='first-sun-hills';
  const palette=ink?['#ba3617','#dd4d1e','#241e1a','#f5dbb4']:['#d39a3a','#dcb260','#c78d30','#edd29a'];
  const count=ink?45:w<600?115:185,start=performance.now();burst++;root.dataset.openDust='playing';root.dataset.dustBurst=String(burst);
  const motes=Array.from({length:count},(_,i)=>({delay:Math.random()*.13,at:.06+Math.random()*.88,born:false,x:0,y:0,vx:(Math.random()-.5)*unit*.87,vy:(Math.random()-.56)*unit*.88,r:.65+Math.random()*1.15,star:!ink&&i%9===0,spin:Math.random()*6.28,life:.9+Math.random()*.85,color:palette[i%4]}));
  function step(now){
   const elapsed=(now-start)/1000;g.clearRect(0,0,w,h);
   if(elapsed>2){g.globalAlpha=1;root.dataset.openDust='idle';frame=0;return}
   const top=window.getGreetingFold?.(0),bottom=window.getGreetingFold?.(1);
   if(!top||!bottom){frame=requestAnimationFrame(step);return}
   for(const p of motes){
    if(elapsed<p.delay)continue;
    p.x=top.x+(bottom.x-top.x)*p.at;p.y=top.y+(bottom.y-top.y)*p.at;
    const t=elapsed-p.delay;if(t>p.life)continue;
    const travel=(1-Math.exp(-t*1.4))/1.4;
    const x=p.x+p.vx*travel,y=p.y+p.vy*travel+unit*.025*t*t;
    const fade=Math.min(1,Math.max(0,(p.life-t)*2.7));g.globalAlpha=fade*(.65+.25*Math.sin(p.spin+t*9));g.fillStyle=p.color;
    if(p.star){g.shadowColor='#edd49a';g.shadowBlur=2;star(x,y,p.r*1.65,p.spin+t*1.2);g.shadowBlur=0}
    else{g.beginPath();g.arc(x,y,p.r,0,Math.PI*2);g.fill()}
   }
   g.globalAlpha=1;frame=requestAnimationFrame(step);
  }
  frame=requestAnimationFrame(step);
 }
 new MutationObserver(()=>{const open=button.getAttribute('aria-pressed')==='true';if(open&&!lastOpen)play();else if(!open)clear();lastOpen=open}).observe(button,{attributes:true,attributeFilter:['aria-pressed']});
 window.addEventListener('resize',clear);
})();
