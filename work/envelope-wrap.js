// Runs inside the sandbox: report the actual card backdrop without exposing its DOM.
function installEnvelopeBackgroundSync(){
  if(window.__envelopeBackgroundSync || window.parent===window)return;
  window.__envelopeBackgroundSync=true;
  let queued=false,last='';
  function report(){
    queued=false;
    const surface=document.querySelector('.gc, #scene, #root > main')||document.body;
    if(!surface)return;
    const style=getComputedStyle(surface);
    let color=style.backgroundColor;
    if(color==='rgba(0, 0, 0, 0)' || color==='transparent')color=getComputedStyle(document.body).backgroundColor;
    if(color==='rgba(0, 0, 0, 0)' || color==='transparent')color='#fff';
    const background={color,image:style.backgroundImage,position:style.backgroundPosition,size:style.backgroundSize,repeat:style.backgroundRepeat};
    const key=JSON.stringify(background);if(key===last)return;last=key;
    parent.postMessage({type:'greeting-card-background',background},'*');
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(report);}}
  const selector='.gc, #scene, #root > main';
  new MutationObserver(records=>{
    const relevant=records.some(record=>record.type==='attributes'
      ? record.target===document.body || record.target.matches(selector)
      : [...record.addedNodes].some(node=>node.nodeType===1 && (node.matches(selector)||node.querySelector(selector))));
    if(relevant)schedule();
  }).observe(document.body,{attributes:true,attributeFilter:['style','class','data-card-background'],childList:true,subtree:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('load',schedule);
  schedule();
}

// Original, reusable envelope stage. No access to recipient iframe DOM is needed.
const GiftEnvelope = (() => {
  const wrap=document.getElementById('gift-wrap');
  const seal=document.getElementById('gift-seal');
  const skip=document.getElementById('gift-skip');
  const replay=document.getElementById('gift-replay');
  const caption=document.getElementById('gift-caption');
  let frame, busy=false, ready=false, run=0;
  function applyBackground(background){
    if(!background || typeof background!=='object')return;
    const properties={color:'backgroundColor',image:'backgroundImage',position:'backgroundPosition',size:'backgroundSize',repeat:'backgroundRepeat'};
    for(const [key,property] of Object.entries(properties)){
      const value=background[key];
      if(typeof value!=='string'||value.length>2097152)continue;
      // Backgrounds may contain our embedded image or CSS gradients, never remote URLs.
      if(key==='image' && /url\(/i.test(value) && !/^url\("data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+"\)$/i.test(value))continue;
      wrap.style[property]=value;
    }
    wrap.classList.toggle('gift-picture-background',wrap.style.backgroundImage.includes('url('));
    const channels=getComputedStyle(wrap).backgroundColor.match(/[\d.]+/g);
    const dark=channels && (+channels[0]*.2126 + +channels[1]*.7152 + +channels[2]*.0722)<125;
    wrap.classList.toggle('gift-dark-background',!!dark);
  }
  window.addEventListener('message',event=>{
    if(event.source!==frame?.contentWindow || event.data?.type!=='greeting-card-background')return;
    applyBackground(event.data.background);
  });
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function level(){wrap.style.setProperty('--tilt-x','0deg');wrap.style.setProperty('--tilt-y','0deg');}
  wrap.addEventListener('pointermove',event=>{
    if(busy||motion.matches)return;
    const bounds=wrap.getBoundingClientRect();
    const x=Math.max(-1,Math.min(1,(event.clientX-bounds.left)/bounds.width*2-1));
    const y=Math.max(-1,Math.min(1,(event.clientY-bounds.top)/bounds.height*2-1));
    wrap.style.setProperty('--tilt-x',(-y*4).toFixed(2)+'deg');wrap.style.setProperty('--tilt-y',(x*6).toFixed(2)+'deg');
    wrap.style.setProperty('--light-x',(50+x*28)+'%');wrap.style.setProperty('--light-y',(35+y*22)+'%');
  },{passive:true});
  wrap.addEventListener('pointerleave',level);wrap.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')level();});
  function finish(){
    ++run;busy=false;wrap.hidden=true;wrap.classList.remove('gift-leaving');
    frame.style.opacity='1';frame.style.pointerEvents='auto';frame.inert=false;
    frame.removeAttribute('aria-hidden');frame.tabIndex=0;replay.hidden=false;frame.focus();
  }
  async function open(){
    if(!ready||busy)return;busy=true;level();const token=++run;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
    seal.disabled=true;caption.textContent='封存的心意，正在慢慢打开…';
    for(const [phase,ms] of [['unseal',520],['flap',1100],['extract',1550]]){
      wrap.dataset.phase=phase;await pause(ms);if(token!==run)return;
    }
    frame.style.opacity='1';wrap.classList.add('gift-leaving');
    await pause(650);if(token===run)finish();
  }
  function reset(){
    ++run;busy=false;wrap.hidden=false;wrap.dataset.phase='sealed';wrap.classList.remove('gift-leaving');
    replay.hidden=true;frame.style.opacity='0';frame.style.pointerEvents='none';
    frame.inert=true;frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
    seal.disabled=!ready;skip.disabled=!ready;
    caption.textContent=ready?'点一下火漆，拆开这封信':'正在装好你的贺卡…';
  }
  seal.addEventListener('click',open);
  skip.addEventListener('click',()=>{if(ready)finish();});
  replay.addEventListener('click',()=>{
    frame?.contentWindow?.postMessage('greeting:replay','*');
    reset();seal.focus();
  });
  return {
    withOpeningSound(html){
      // The viewer owns playback, even when an older export embeds a previous sound.
      html=html.replace(/^installCardOpeningSound\(\);[ \t]*$/m,'');
      const script='<scr'+'ipt>('+installCardOpeningSound.toString()+')();('+installEnvelopeBackgroundSync.toString()+')();</scr'+'ipt>';
      const end=html.toLowerCase().lastIndexOf('</body>');
      return end>=0?html.slice(0,end)+script+html.slice(end):html+script;
    },
    prepare(cardFrame,html){
      frame=cardFrame;ready=false;
      const saved=html.match(/<script[^>]*id="letter-state"[^>]*>([\s\S]*?)<\/script>/);
      let design={};try{design=JSON.parse(saved[1]).design||{};}catch{}
      const theme=design.envelopeTheme;
      if(theme==='star-bear'){
        const art=html.match(/<script[^>]*id="le-set-art"[^>]*>([\s\S]*?)<\/script>/);
        if(art)try{window.GreetingEnvelopeThemes?.useIllustration(JSON.parse(art[1]));}catch{}
      }
      window.GreetingEnvelopeThemes?.apply(wrap,seal,theme);
      applyBackground({color:'#fff',image:'none',position:'center',size:'cover',repeat:'no-repeat'});
      // Seed the saved image immediately, before the card runtime starts reporting.
      if(design.background==='christmas-room'){
        const assets=html.match(/<script[^>]*id="card-background-data"[^>]*>([\s\S]*?)<\/script>/);
        try{applyBackground({color:'#352b20',image:'url("'+JSON.parse(assets[1]).room+'")',position:innerWidth<=680?'18% 50%':'50% 50%',size:'cover',repeat:'no-repeat'});}catch{}
      }
      const data=html.match(/<script[^>]*id="card-data"[^>]*>([\s\S]*?)<\/script>/);
      let card={};try{card=JSON.parse(data[1]).cards[0]||{};}catch{}
      const src=card.image||'';
      const cover=document.getElementById('gift-cover');
      if(/^data:image\/(png|jpe?g|webp);base64,/i.test(src)){cover.src=src;cover.hidden=false;}else{cover.removeAttribute('src');cover.hidden=true;}
      frame.hidden=false;reset();
      return {style:design.arrivalStyle, name:card.name};
    },
    loaded(){ready=true;seal.disabled=false;skip.disabled=false;caption.textContent='点一下火漆，拆开这封信';},
    cancel(){++run;ready=false;busy=false;wrap.hidden=true;replay.hidden=true;}
  };
})();
