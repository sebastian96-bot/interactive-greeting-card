// Animation code is local to the viewer. A received card supplies only raster assets.
function startStarDelivery(html, choice) {
  const match = html.match(/<script[^>]*id="le-set-art"[^>]*>([\s\S]*?)<\/script>/);
  let art;
  try { art = JSON.parse(match[1]).starDelivery; } catch { return null; }
  if (!art || !['steps','path','desk','wide'].every(key => typeof art[key]==='string' &&
      art[key].length<=2097152 && /^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(art[key]))) return null;

  const wrap = document.getElementById('gift-wrap');
  const stage = wrap.querySelector('.gift-stage');
  const style = ['paper','desk','courier'].includes(choice) ? choice : 'courier';
  const desk = style==='desk', walking = style==='courier';
  const duration = walking ? 5050 : desk ? 2850 : 2650;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div');
  layer.id='star-journey';
  layer.innerHTML = '<div class="vista"></div><div class="air"></div><canvas aria-hidden="true"></canvas>'+
    '<div class="bear-walk" aria-hidden="true"><div class="paw-shadow"></div><div class="bear-body"></div><div class="warmth"></div></div>'+
    '<div class="spark" aria-hidden="true"></div><p class="wish-line" role="status"></p>';
  const skip = document.createElement('button');
  skip.id='arrival-skip';skip.type='button';skip.textContent='跳过开场';skip.hidden=true;
  const bear=layer.querySelector('.bear-walk'), body=layer.querySelector('.bear-body');
  const star=layer.querySelector('.spark'), line=layer.querySelector('.wish-line');
  const vista=layer.querySelector('.vista');
  const canvas=layer.querySelector('canvas'), ctx=canvas.getContext('2d');
  bear.hidden=!walking;
  bear.style.opacity=star.style.opacity=line.style.opacity='0';
  line.textContent = walking ? '有颗星星，想亲手交给你。' : desk ? '' : '把今晚的星星，分你一半。';
  const put=(name,value)=>layer.style.setProperty(name,'url("'+value+'")');
  if(desk){put('--desk',art.desk);put('--wide-desk',art.wide);}
  else put('--hill',art.path);
  if(walking)put('--steps',art.steps);
  // Prepare only the two pictures needed by the chosen scene.
  const images = Promise.all((desk ? [innerWidth>=innerHeight?art.wide:art.desk] :
    walking ? [art.steps,art.path] : [art.path]).map(src=>{
      const image=new Image();image.src=src;return image.decode();
    })).then(()=>true,()=>false);
  wrap.dataset.starDelivery=style;
  wrap.prepend(layer);wrap.append(skip);
  stage.style.opacity='0';

  let raf, stopped=false, ready=false, start, w,h,scale, height, stageWidth, restY;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  function size(){
    w=wrap.clientWidth;h=wrap.clientHeight;
    scale=Math.max(w/1536,h/1024);
    height=Math.min(.635*h,1.27*w,610);
    stageWidth=stage.offsetWidth;
    restY=wrap.dataset.envelopeTheme==='star-bear' && matchMedia('(max-width:540px),(max-height:530px)').matches ? 0 : 12;
    bear.style.width=bear.style.height=height+'px';
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    canvas.style.width=w+'px';canvas.style.height=h+'px';
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function clear(){
    stopped=true;cancelAnimationFrame(raf);
    window.removeEventListener('resize',size);
    reduced.removeEventListener('change',motionChanged);
    layer.remove();skip.remove();
    delete wrap.dataset.starDelivery;
    for(const property of ['transform','opacity','--wax-shine','clip-path'])stage.style.removeProperty(property);
  }
  function finish(){
    if(stopped||!ready)return;
    const focus=skip===document.activeElement;
    clear();GiftEnvelope.loaded();
    if(focus)document.getElementById('gift-seal').focus({preventScroll:true});
  }
  function motionChanged(){if(reduced.matches)finish();}
  function shine(x,y,r,alpha){
    ctx.globalAlpha=clamp(alpha);
    ctx.fillStyle='#ffdc82';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  // Registration points for the four painted poses, in 561 x 701 sprite cells.
  // Column, row, center of grip, planted foot, letter center Y, width and tilt.
  const poses=[[0,0,326,673,376,133,-7],[1,0,295,650,371,135,0],
               [0,1,306,669,393,146,0],[1,1,261,677,393,140,-2]];
  function draw(t){
    if(stopped)return;
    const p=clamp(t/duration);
    const fade=smooth((p-.8)/.2);
    // Fade through indigo so the two different moon positions never overlap.
    vista.style.opacity=1-smooth((p-.79)/.105);
    layer.style.opacity=1-smooth((p-.895)/.105);
    line.style.opacity=smooth((p-.20)/.13)*(1-smooth((p-.69)/.09));
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<46;i++){
      const x=((i*61.8)%100)*w/100 + Math.sin(t*.001+i)*7;
      const y=(desk?.16:.44)*h + (i*37%97)/97*h*(desk?.78:.55)+Math.cos(i+t*.0012)*9;
      shine(x,y,.7+(i%4)*.38,.44+.43*Math.cos(t*.002+i*4));
    }
    let x=0, y=0, zoom=1, rotation=0, alpha=1;
    if(walking){
      // Follow the S bend in the painted path, with each new foot taking the weight.
      const walk=clamp(t/2440), stride=walk*10;
      const steps=[100,158,78,-76,-91,34,53,-24,0];
      const part=Math.min(7,Math.floor(walk*8)), f=walk*8-part;
      const across=(steps[part]*(1-f)+steps[part+1]*f)*scale;
      const size=.14+.86*smooth(walk);
      const rise=height*size*.026*Math.abs(Math.sin(stride*Math.PI));
      const foot=h*.47+(h*.84-h*.47)*walk-rise;
      const id=walk<1 ? (Math.floor(stride)%2) : t>2580&&t<3240 ? 3 : 2;
      const [col,row,center,bottom,grip,width,angle]=poses[id];
      body.style.backgroundPosition=(100*col)+'% '+(100*row)+'%';
      body.style.clipPath=row?'none':'inset(0 0 3.5% 0)';
      body.style.transform='translate('+((280.5-center)/561*100)+'%,'+((701-bottom)/701*100)+'%)';
      bear.style.opacity=smooth(t/260)*(1-smooth((p-.78)/.13));
      bear.style.transform='translate('+(w/2-height/2+across)+'px,'+(foot-h)+'px) scale('+size+')';
      const handoff=smooth((p-.723)/.277);
      // Keep the actual stationery between the paws until the bear lets go.
      x=across;
      y=(foot-h/2-height*size*(bottom-grip)/701)*(1-handoff)+restY*handoff;
      zoom=height*size*width/701/stageWidth*(1-handoff)+handoff;
      rotation=angle;
      alpha=smooth(t/260);
      const inset=(id===3?15:17)*(1-smooth((p-.706)/.045));
      const edge=id===3?100:100-inset;
      stage.style.clipPath=inset>0?'polygon(0 0,100% 0,100% 39%,'+edge+'% 49%,'+edge+'% 64%,100% 73%,100% 100%,0 100%,0 75%,'+inset+'% 65%,'+inset+'% 49%,0 41%)':'none';
    }else if(desk){
      const slide=1-(1-clamp(p/.52))**3;
      x=(1-slide)*(-w*.66-stageWidth);
      y=(1-slide)*h*.3+restY*p;
      rotation=(-24+16*slide)*(1-fade);
      zoom=.8+.2*fade;
    }else{
      const turn=1-(1-clamp(p/.70))**3;
      y=(1-turn)*h*.22+restY*p;
      zoom=.16+.60*turn+.24*fade;
      rotation=-13*(1-turn);
      alpha=smooth(p/.34);
    }
    stage.style.transform='translate('+x+'px,'+y+'px) rotate('+rotation+'deg) scale('+zoom+')';
    stage.style.opacity=alpha;
    // The star arcs from the sky or candle onto the moving wax seal.
    const flight=clamp((p-(walking?.51:.24))/(walking?.218:.44));
    const sealX=w/2+x+Math.sin(rotation*Math.PI/180)*stageWidth*.21*zoom;
    const sealY=h/2+y-Math.cos(rotation*Math.PI/180)*stageWidth*.21*zoom;
    const originX=desk?w*(w>=h?.18:.14):w/2+141*scale;
    const originY=desk?h*(w>=h?.23:.11):Math.max(30,h/2-429*scale);
    function arc(u){
      if(walking){
        const bend=Math.min(w*.91,w/2+height*.31);
        return [originX+(bend-originX)*smooth(u/.45)+(sealX-bend)*smooth((u-.74)/.26),
                originY+(sealY-originY)*smooth(u)];
      }
      return [originX+(sealX-originX)*smooth(u)+Math.sin(u*6.28)*Math.min(.21*w,115),
              originY+(sealY-originY)*u];
    }
    const [sx,sy]=arc(flight);
    const lit=smooth(flight*8)*(1-smooth((flight-.89)/.11));
    star.style.opacity=lit;star.style.transform='translate('+sx+'px,'+sy+'px) rotate('+(flight*160)+'deg)';
    for(let i=1;i<=27&&lit>0;i++){
      const [a,b]=arc(Math.max(0,flight-i*.008));
      shine(a+Math.sin(i*3)*i*.25,b+Math.cos(i*4)*i*.25,1.9-i*.052,lit*(1-i/28));
    }
    const burst=clamp((p-(walking?.703:.65))/.2);
    stage.style.setProperty('--wax-shine',Math.sin(burst*Math.PI)*.86);
    if(p<1)raf=requestAnimationFrame(now=>draw(now-start));else finish();
  }
  size();window.addEventListener('resize',size);
  reduced.addEventListener('change',motionChanged);
  skip.onclick=finish;
  return {
    cleanup:clear,
    reveal(){
      ready=true;
      if(reduced.matches)return finish();
      skip.hidden=false;
      images.then(decoded=>{
        if(stopped)return;
        if(!decoded)return finish();
        start=performance.now();draw(0);
      });
    }
  };
}
