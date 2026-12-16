// Draw the opening and the handoff in the same coordinate system across screen sizes.
function createDeliveryScene(place, style, pictures) {
  const wrap=document.getElementById('gift-wrap');
  const view=document.createElement('div'), scenery=document.createElement('canvas');
  const air=document.createElement('canvas'), ctx=air.getContext('2d');
  const winter=place==='operation-noel', garden=place==='sunflowers';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  view.className='journey-view';view.dataset.place=place;view.dataset.style=style;
  view.setAttribute('aria-hidden','true');air.setAttribute('aria-hidden','true');
  air.className='journey-air';
  if(pictures){
    view.style.setProperty('--land','url("'+pictures.landscape+'")');
    view.style.setProperty('--portrait','url("'+pictures.portrait+'")');
  }
  view.append(scenery);wrap.prepend(view);wrap.append(air);
  const tau=2*Math.PI, clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  let w,h,unit,raf,closed=false,perform=null,started=0;
  function poster(c){
    // Print the moon, ink ridges and two ranks of spruce once, not on every frame.
    let seed=1225;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const x=.55*w,y=.30*h,r=Math.min(w*.344,h*.272);
    const gold=c.createLinearGradient(x-r,y-r,x+.5*r,y+r);
    ['#a9692d','#f9d483','#efb956','#ac6429'].forEach((color,i)=>gold.addColorStop(i/3,color));
    c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();
    c.fillStyle=gold;c.fillRect(x-r,y-r,r*2,r*2);
    for(let i=0;i<9600;i++){
      c.fillStyle=i%3?'#fff4bf55':'#49241255';
      c.fillRect(x+(rand()*2-1)*r,y+(rand()*2-1)*r,rand()*r*.032,rand()*r*.013);
    }
    c.restore();
    for(let layer=0;layer<2;layer++){
      const color=layer?'#0d0d0d':'#302516',step=unit*(layer?.092:.05);
      for(let i=-step;i<w+step;i+=step){
        const base=h*(.64+.15*layer-.14*Math.abs(2*i/w-1)+.04*Math.sin(i/w*9));
        const size=(.09+.22*rand()+.1*layer)*h;
        c.fillStyle=color;c.fillRect(i,base,step+1,h-base);
        c.beginPath();c.moveTo(i,base-size);
        for(let j=1;j<=18;j++){
          const width=size*(j/18)*(.11+.10*rand());
          c.lineTo(i+width,base-size+j*size/18);
          c.lineTo(i+width*.29,base-size+(j-.9)*size/18);
        }
        c.lineTo(i+size*.13,base+10);c.lineTo(i-size*.13,base+10);
        for(let j=18;j>=1;j--){
          const width=size*(j/18)*(.11+.10*rand());
          c.lineTo(i-width,base-size+j*size/18);
          c.lineTo(i-width*.25,base-size+(j-1)*size/18);
        }
        c.fill();
      }
    }
    c.fillStyle='#daa75f33';
    for(let i=0;i<3200;i++)c.fillRect(rand()*w,rand()*h,rand()*2,.85);
  }
  function size(){
    w=wrap.clientWidth;h=wrap.clientHeight;unit=Math.min(w,h,710);
    const d=Math.min(2,devicePixelRatio||1);
    for(const canvas of [air,scenery]){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
      canvas.getContext('2d').setTransform(d,0,0,d,0,0);
    }
    if(winter)poster(scenery.getContext('2d'));
  }
  function line(x,y,u,v,color,width=1){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function oval(x,y,rx,ry,color,angle=0){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fill();
  }
  function speck(x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-r,y);
    ctx.quadraticCurveTo(x,y,x,y-r*1.55);ctx.quadraticCurveTo(x,y,x+r,y);
    ctx.quadraticCurveTo(x,y,x,y+r*1.55);ctx.quadraticCurveTo(x,y,x-r,y);ctx.fill();
  }
  // A forked tail, two articulated wings and a small disc balanced at the beak.
  function sun(x,y,r){
    oval(x,y,r,r,'#d53d1a');
    for(let i=0;i<180;i++){
      const a=i*2.4, d=r*Math.sqrt(i/180);
      ctx.fillStyle=i%3?'#ffc8853b':'#6b1e1366';
      ctx.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,r*.031,r*.017);
    }
  }
  function swallow(x,y,scale,t,angle){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
    ctx.fillStyle='#ffe6bb';
    ctx.fill(new Path2D('M0 0L-8 -2Q-12 -7 -21 -4L-35 -2L-58 -10L-41 0L-57 8L-32 3Q-19 8 -9 2Z'));
    const beat=Math.sin(t*10);
    for(const side of [-1,1]){
      ctx.save();ctx.translate(-18,0);ctx.scale(1,side*(.63+.36*beat));
      ctx.fill(new Path2D('M5 0Q-1 -21 -39 -26Q-20 -21 -11 1Z'));
      ctx.restore();
    }
    oval(-11,-1,1,1,'#1c1713');
    ctx.restore();
  }
  function atmosphere(t){
    ctx.clearRect(0,0,w,h);
    if(place==='first-sun'){
      // No dependence on unpublished artwork during a slow download.
      if(!perform){
        const radius=unit*.092, x=w*.5,y=h*.43;
        sun(x,y,radius);
        for(let i=0;i<3;i++){
          const a=t*1.3+i*2.09;
          swallow(x+radius*1.8*Math.cos(a),y+radius*1.35*Math.sin(a),unit/920,t+i,a+Math.PI/2);
        }
      }
      return;
    }
    for(let i=0;i<68;i++){
      const speed=.03+(i%7)*.008, k=(i*.618+t*speed)%1;
      const x=((i*.382)%1)*w+Math.sin(i+t)*10;
      ctx.globalAlpha=.56+.36*Math.sin(t*2+i);
      if(winter){
        const y=k*(h+20)-10;
        oval(x+Math.sin(i+t*.5)*20,y,.6+i%3,.9+i%3,i%3?'#ffda88':'#fff2cf',-.5);
      }else if(garden){
        if(i%6===0){
          ctx.save();ctx.translate(x+Math.cos(i+t)*26,h*k);ctx.rotate(i+t*1.65);
          ctx.scale(1,.27+.73*Math.abs(Math.cos(t+i)));
          oval(0,0,10,3.8,'#e89a19');oval(2,-1,8,2.6,'#ffdc57');line(-8,0,5,0,'#b5642288');ctx.restore();
        }else oval(x,h*(i*.17%1)+Math.cos(t+i)*11,1+i%4,.9,'#fffdda');
      }else{
        speck(x,h*(i*.17%1)+Math.cos(t+i)*6,1+i%3,'#ffe39a');
      }
    }
    ctx.globalAlpha=1;
    if(place==='star-bear' && style!=='desk'){
      const scale=Math.max(w/1536,h/1024);
      for(let j=0;j<32;j++){
        const u=(t*.39+1-j*.004)%1;
        const x=w/2+scale*(127*Math.cos(u*6.3)-14),y=h/2+scale*(-430+331*u);
        ctx.globalAlpha=(1-j/32)*Math.sin(Math.PI*u);
        speck(x,y,j===0?9:2.4,'#ffdf79');
      }
      ctx.globalAlpha=1;
    }
  }
  function helicopter(x,y,scale,t,roll){
    ctx.save();ctx.translate(x,y);ctx.rotate(roll);ctx.scale(scale,scale);
    const ink='#151210',gold='#edbe68';
    ctx.fillStyle=ink;ctx.strokeStyle=gold;ctx.lineWidth=1;
    const body=new Path2D('M-87 -6 L-99 -26 L-90 -26 L-77 -12 L-29 -9 L-19 -19 L13 -19 Q32 -18 46 1 Q53 16 30 18 L-17 17 L-34 1 L-78 -4 L-84 3 L-91 3Z');
    ctx.fill(body);ctx.stroke(body);
    ctx.fillStyle='#9e7139';ctx.fill(new Path2D('M12 -15 L24 -13 Q36 -8 41 0 L16 0 Z M0 -14 H9 L11 0 H0Z'));
    line(-20,-9,-4,-9,'#f8cf85',2);line(-20,-6,-4,-6,'#ad813d',1);
    line(-12,17,-17,24,ink,3);line(22,17,26,24,ink,3);
    line(-27,24,37,24,ink,3);line(37,24,42,20,ink,3);line(-19,26,36,26,gold,.9);
    line(-2,-17,-2,-27,ink,5);
    oval(-2,-28,89,3,'#15120d55');
    const span=88*Math.cos(t*35);
    line(-2-span,-28,-2+span,-28,ink,2.7);line(-2-span,-29.6,-2+span,-29.6,gold,.65);
    const dx=10*Math.cos(t*43),dy=10*Math.sin(t*43);
    line(-89-dx,-12-dy,-89+dx,-12+dy,ink,2);
    oval(-89,-12,2,2,gold);oval(39,9,2.2,2.2,'#ffe2a2');
    oval(-86,-19,2+Math.sin(t*9),2,'#ef3927');ctx.restore();
  }
  function butterfly(x,y,scale,t,roll){
    ctx.save();ctx.translate(x,y);ctx.rotate(roll);ctx.scale(scale,scale);
    const wing=new Path2D('M0 0 C16 -31 49 -40 42 -19 Q39 -5 22 1 C39 9 28 29 14 23 Q5 21 0 1Z');
    const blue=ctx.createLinearGradient(2,0,42,-16);
    blue.addColorStop(0,'#173c66');blue.addColorStop(.35,'#439ac6');
    blue.addColorStop(.72,'#1452a1');blue.addColorStop(1,'#142d54');
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side*(.19+.81*Math.abs(Math.sin(t*11))),1);
      ctx.fillStyle=blue;ctx.fill(wing);ctx.strokeStyle='#122f50';ctx.lineWidth=1.6;ctx.stroke(wing);
      ctx.clip();
      for(let j=-5;j<5;j++)line(0,1,43,8*j,'#10336299',1);
      for(let j=0;j<14;j++)oval(10+j*1.9,-8-j*1.18,1.5,4,'#70dbea77',.9);
      for(const [a,b] of [[38,-22],[35,-16],[31,-10],[25,8],[23,14],[18,18]])oval(a,b,1.7,2.3,'#faefd4',.5);
      ctx.restore();
    }
    oval(0,2,2.4,13,'#162735');line(0,-8,-6,-18,'#162735');line(0,-8,6,-18,'#162735');ctx.restore();
  }
  function draw(now){
    if(closed)return;
    const t=now/1000;
    atmosphere(t);
    if(perform)perform(now-started,{w,h,unit,ctx,sun,swallow,line,oval,speck,butterfly,helicopter,ease,clamp,t});
    if(!closed&&!reduced.matches)raf=requestAnimationFrame(draw);
  }
  size();draw(performance.now());window.addEventListener('resize',size);
  return {
    play(fn){started=performance.now();perform=fn;cancelAnimationFrame(raf);draw(started);},
    revealLand(k){view.style.setProperty('--land-reveal',k);},
    fade(alpha){view.style.opacity=air.style.opacity=alpha;},
    dispose(){closed=true;cancelAnimationFrame(raf);window.removeEventListener('resize',size);view.remove();air.remove();}
  };
}

// Only local animation code runs in the viewer. A card can provide its two WebP backdrops.
function startSceneDelivery(html,choice){
  function data(id){
    const match=html.match(new RegExp('<script[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</scr'+'ipt>'));
    try{return JSON.parse(match[1]);}catch{return {};}
  }
  const theme=data('card-theme');
  const place=theme.delivery || ({'noel-desk':'operation-noel','sunflowers-scene':'sunflowers'})[theme.background];
  const dawn=place==='first-sun';
  if(!dawn&&!['operation-noel','sunflowers'].includes(place))return null;
  const pictures=data('card-background-data');
  if(!['landscape','portrait'].every(k=>typeof pictures[k]==='string' && pictures[k].length<=2097152 &&
    /^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(pictures[k])))return null;
  const wrap=document.getElementById('gift-wrap'),stage=wrap.querySelector('.gift-stage');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const style=['paper','desk'].includes(choice)?choice:'courier';
  const winter=place==='operation-noel', courier=style==='courier', desk=style==='desk';
  const duration=courier?4900:3100;
  const caption=document.createElement('p');
  caption.className='journey-line';caption.style.opacity='0';
  caption.textContent=dawn ? '新年的第一轮太阳，寄给你。' : winter ? '绝密任务，亲手送达。' : '一只蓝蝶，捎来了晴天。';
  if(courier)wrap.append(caption);
  const skip=document.createElement('button');
  skip.id='arrival-skip';skip.type='button';skip.textContent='跳过开场';skip.hidden=true;
  wrap.dataset.journey=place;wrap.dataset.style=style;
  stage.style.opacity='0';wrap.append(skip);
  const scene=createDeliveryScene(place,style,pictures);
  let stopped=false,ready=false,sw,sy;
  function measure(){
    sw=stage.offsetWidth;
    sy=wrap.dataset.envelopeTheme==='star-bear'&&matchMedia('(max-width:540px),(max-height:530px)').matches?0:12;
  }
  function cleanup(){
    stopped=true;scene.dispose();skip.remove();caption.remove();delete wrap.dataset.journey;delete wrap.dataset.style;
    reduced.removeEventListener('change',reduce);window.removeEventListener('resize',measure);
    for(const key of ['transform','opacity','--stamp-flash'])stage.style.removeProperty(key);
  }
  function finish(){
    if(!ready||stopped)return;
    const focus=document.activeElement===skip;
    cleanup();GiftEnvelope.loaded();
    if(focus)document.getElementById('gift-seal').focus({preventScroll:true});
  }
  function reduce(){if(reduced.matches)finish();}
  function animate(ms,{w,h,unit,ctx,sun,swallow,line,oval,speck,butterfly,helicopter,ease,clamp,t}){
    const p=clamp(ms/duration), settle=ease((p-.64)/.36);
    caption.style.opacity=ease((p-.12)/.13)*(1-ease((p-.58)/.13));
    let x=w/2,y=h/2+sy,z=1,angle=0,opacity=1;
    if(dawn){
      scene.revealLand(ease((p-(courier?.57:0))/.29));
      const a=ease((p-(courier?.28:0))/(courier?.4:.85));
      z=1-(1-a)*(desk?.24:.84);
      angle=(1-a)*(desk?-.21:Math.sin(p*9)*.36);
      x+=(1-a)*(desk?-w*.74:Math.sin(p*9)*unit*.18);
      y+=(1-a)*h*(desk?.44:.22);
      opacity=ease((p-(courier?.28:0))/.24);
    }else if(winter&&courier){
      // The two suspension points move with the corners of the rotating paper.
      const size=unit/395, approach=1-(1-clamp(p/.42))**3, leave=ease((p-.59)/.31);
      const drop=ease((p-.23)/.38),release=ease((p-.58)/.29);
      const hx=w*.5-(w*.52+100*size)*(1-approach)+(w*.54+113*size)*leave;
      const hy=h*(.205+.065*approach-.19*leave)+Math.sin(t*4)*2;
      z=.23+.09*drop+.68*release;
      x=(hx+Math.sin(p*18)*unit*.026)*(1-release)+w*.5*release;
      y=(hy+unit*.105+sw*.7*z+drop*h*.13)*(1-release)+(h/2+sy)*release;
      angle=(.11*Math.sin(p*18)-.13*(1-approach))*(1-release);
      const cable=1-ease((p-.575)/.085);
      for(const sign of [-1,1]){
        const tx=x+sw*z*(.42*sign*Math.cos(angle)+.7*Math.sin(angle));
        const ty=y+sw*z*(.42*sign*Math.sin(angle)-.7*Math.cos(angle));
        const ax=hx+sign*size*10,ay=hy+size*13;
        line(ax,ay,ax+(tx-ax)*cable,ay+(ty-ay)*cable,'#f7d892',1.3);
      }
      helicopter(hx,hy,size,t,.06*(1-approach)+.12*leave+.012*Math.sin(t*4));
    }else{
      const a=1-(1-clamp((p-(courier?.27:0))/(courier?.64:.86)))**3;
      z=(desk?.72:.12)+(desk?.28:.88)*a;
      x+=(1-a)*(desk?-w*.85-sw*.6:Math.sin(p*11)*unit*.24);
      y+=(1-a)*h*(desk?.29:.26);
      angle=(1-a)*(desk?-.38:.27)+Math.sin(p*10)*.07*(1-settle);
      opacity=ease((p-(courier?.27:0))/.19);
    }
    stage.style.transform='translate('+(x-w/2)+'px,'+(y-h/2)+'px) rotate('+angle+'rad) scale('+z+')';
    stage.style.opacity=opacity;
    const sx=x+Math.sin(angle)*sw*z*.21,sySeal=y-Math.cos(angle)*sw*z*.21;
    if(dawn&&courier){
      const come=ease(p/.68), away=ease((p-.69)/.29);
      const r=unit*.092*(1-come)+sw*.127*come;
      const cx=w*.5+(sx-w*.5)*come+Math.sin(come*6.28)*unit*.16;
      const cy=h*.43+(sySeal-h*.43)*come-Math.sin(come*3.14)*unit*.22;
      ctx.globalAlpha=1-ease((p-.58)/.12);
      sun(cx,cy,r);
      ctx.globalAlpha=1;
      for(let i=0;i<3;i++){
        const a=t*1.3+i*2.09;
        const dx=Math.cos(a)*r*(1.8-.77*come),dy=Math.sin(a)*r*(1.35-.32*come);
        const heading=a+Math.PI/2+come*Math.PI/2;
        const turn=Math.atan2(Math.sin(-.45-heading),Math.cos(-.45-heading));
        swallow(cx+dx+away*w*.78,cy+dy-away*h*(.25+i*.14),unit/920,t+i,heading+turn*away);
      }
    }else if(!winter&&courier){
      // A looping approach, a brief landing on the wax, then a lift into the sun.
      const come=ease(p/.63),go=ease((p-.73)/.265);
      const bx=w*(.5-.62*(1-come)**3)+Math.sin(come*6.28)*unit*.33+(sx-w*.5)*come+go*w*.68;
      const by=h*.24+(sySeal-h*.24)*come+Math.sin(come*12.56)*unit*.12-go*h*.49;
      for(let j=1;j<15;j++){
        ctx.globalAlpha=(1-j/15)*.74;
        speck(bx-j*2.5,by+Math.sin(j*.65+t*4)*j,1+j%3,'#fff6ad');
      }
      ctx.globalAlpha=1;
      butterfly(bx,by,unit/410*(.59+.4*come-.26*go),t,.45*Math.cos(come*8)-go*.55);
    }
    const flash=clamp((p-.62)/.29);
    stage.style.setProperty('--stamp-flash',Math.sin(flash*Math.PI)*.95);
    if(flash>0&&flash<1){
      ctx.globalAlpha=1-flash;
      for(let j=0;j<32;j++){
        const a=j*2.4,r=unit*(.06+flash*(.2+.03*(j%5)));
        const px=sx+Math.cos(a)*r,py=sySeal+Math.sin(a)*r+flash*flash*30;
        if(dawn)line(px,py,px+Math.cos(a)*8,py+Math.sin(a)*8,j%2?'#dc4220':'#ffe6bb',1.6);
        else if(winter)speck(px,py,1.6+j%4,'#ffdc88');
        else oval(px,py,2+j%5,1.9,j%2?'#ffdd62':'#fff6bb',a+flash*4);
      }
      ctx.globalAlpha=1;
    }
    scene.fade(1-ease((p-.80)/.2));
    if(p>=1)finish();
  }
  skip.onclick=finish;
  window.addEventListener('resize',measure);reduced.addEventListener('change',reduce);
  return {cleanup,reveal(){
    ready=true;
    if(reduced.matches)return finish();
    measure();skip.hidden=false;scene.play(animate);
  }};
}
