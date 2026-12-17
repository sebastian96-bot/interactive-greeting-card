function bootStationery() {
  const el = id => document.getElementById(id);
  const stateEl = el('letter-state'), state = JSON.parse(stateEl.textContent);
  const draftKey='greeting-letter:v3:'+location.pathname;
  let restored=false;
  if(!state.preview&&!state.composeShare&&!state.recipientView){
    try {
      const stored=JSON.parse(localStorage.getItem(draftKey)||'null');
      if(stored?.version===3 && stored.design?.fonts && Array.isArray(stored.design.stamps)){
        state.design=stored.design;restored=true;
      }
    }catch{}
  }
  const dialog = el('stationery'), result = el('le-result'), layout = el('le-layout');
  const source = '<!doctype html>\n'+document.documentElement.outerHTML;
  const cardData = el('card-data'), cardSet = cardData && JSON.parse(cardData.textContent);
  const original = cardSet?.cards[0];
  const title = original?.name || document.title;
  const theme = JSON.parse(el('card-theme').textContent);
  const papers = {
    [theme.paper]:theme.paperOption,
    ivory:['象牙白信纸','#fcf9ef','#f4efe4'], watercolor:['冷压水彩纸','#f5f0e7','#e5ded1'], kraft:['牛皮纸','#d8b98f','#bfa17b'],
    pearl:['珠光卡纸','#f7f0ed','#e5dbea'], ruled:['横线信纸','#f7f4e6','#e4ddcb']
  };
  const names={bell:'金铃',cookie:'姜饼星',parcel:'礼物盒',holly:'冬青',star:'金星',bow:'红丝带',seal:'邮戳'};
  const fonts={ink:'"Caveat","Segoe Print","Kaiti SC",KaiTi,cursive',hand:'"Kaiti SC","STKaiti","KaiTi","DFKai-SB",cursive',serif:'"Songti SC",SimSun,"Noto Serif CJK SC",serif',sans:'system-ui,sans-serif',script:'Georgia,"Times New Roman","Kaiti SC",KaiTi,serif'};
  const d=state.design;
  const art=JSON.parse(el('le-set-art')?.textContent||'{}');
  if(theme.singleArrival) d.arrivalStyle = theme.singleArrival;
  else if(theme.delivery) d.arrivalStyle ||= 'courier';
  if(art.poinsettia) names.poinsettia='一品红';
  if(restored && theme.legacyDraft && !d.starEdition){
    if(d.envelopeTheme==='midnight') d.envelopeTheme=theme.envelopeTheme;
    if(d.set===theme.set && d.paper==='pearl') d.paper=theme.paper;
    d.starEdition=2;
  }
  window.GreetingEnvelopeThemes?.useIllustration(art);
  const themeSheet=new Image();
  themeSheet.src=art.themePaper;
  const blossom=new Image();
  if(art.poinsettia) blossom.src=art.poinsettia;
  const sets={
    [theme.set]:{...theme.setOption,paper:theme.paper},
    tree:{name:'圣诞树下',detail:'苔绿底纸 · 象牙白信笺',paper:'ivory',board:'#d4d1b8',font:'hand',align:'center',mark:'bell',x:.5,y:.77,s:.105},
    ginger:{name:'姜饼小屋',detail:'蜜桃底纸 · 暖色水彩纸',paper:'watercolor',board:'#efd2bf',font:'hand',align:'center',mark:'cookie',x:.5,y:.77,s:.115},
    hearth:{name:'炉边礼物',detail:'燕麦底纸 · 奶油横线纸',paper:'ruled',board:'#e4cda8',font:'serif',align:'left',mark:'parcel',x:.80,y:.13,s:.135},

    wreath:{name:'圣诞花环',detail:'雾粉底纸 · 象牙白信纸',paper:'ivory',board:'#e7ddd7',font:'ink',align:'center',mark:'poinsettia',x:.5,y:.73,s:.205},
    moon:{name:'月牙星光',detail:'烟粉底纸 · 珠光信笺',paper:'pearl',board:'#ded1ca',font:'hand',align:'center',mark:'star',x:.5,y:.77,s:.060},
    holly:{name:'冬青红果',detail:'鼠尾草绿 · 水彩棉纸',paper:'watercolor',board:'#d2d4bd',font:'hand',align:'center',mark:'leaf',x:.5,y:.77,s:.061},
    post:{name:'冬日邮局',detail:'牛皮底纸 · 横线信笺',paper:'ruled',board:'#d6b995',font:'serif',align:'left',mark:'seal',x:.82,y:.14,s:.14}
  };
  d.scales ||= {to:100,body:100,from:100};
  d.colors ||= {to:'#484139',body:'#484139',from:'#484139'};
  let activeInline=null,dirty=false,editorReady=false;
  let liveTimer,applying=false,appliedDesign='';
  window.setGreetingBackground(d.background);

  const sheet=el('le-sheet'), g=sheet.getContext('2d');
  const paperWrap=el('le-sheet-wrap');
  const fields=['to','body','from'];
  const inline=Object.fromEntries(fields.map(key=>[key,el('le-inline-'+key)]));
  let textLayout={};
  const stickerNodes=[];
  function persistDraft(){
    if(!dirty || !editorReady)return;
    try{
      localStorage.setItem(draftKey,JSON.stringify({version:3,design:d}));
      el('le-saved').textContent='已自动保存到此浏览器';
    }catch{el('le-saved').textContent='浏览器保存失败，请下载保留'}
  }
  function positionInline(){
    paperWrap.style.setProperty('--ratio',String(sheet.width/sheet.height));
    el('le-pair').style.setProperty('--spread',String(2*sheet.width*.93/(sheet.height*.9)));
    const scale=paperWrap.clientWidth/sheet.width;
    for(const key of fields){
      const box=textLayout[key];if(!box)continue;
      const node=inline[key];
      if(document.activeElement!==node && node.textContent!==d[key])node.textContent=d[key];
      Object.assign(node.style,{left:box.left/sheet.width*100+'%',top:box.top/sheet.height*100+'%',width:box.width/sheet.width*100+'%',height:box.height/sheet.height*100+'%',font:fontStyle(key,box.size*scale),lineHeight:String(box.leading),textAlign:box.align});
      node.style.setProperty('--letter-ink',d.colors[key]);
    }
    positionStickers();
  }

  if(original && !state.preview && !state.recipientView) {
    const shape=original.shape, ratio=shape==='square'?1:shape==='landscape'?1.4:shape==='original'?null:5/7;
    if(ratio) sheet.height=Math.round(sheet.width*.93/(ratio*.9));
    else {const img=new Image();img.onload=()=>{sheet.height=Math.round(sheet.width*.93/(Math.max(.62,Math.min(1.5,img.width/img.height))*.9));draw()};img.src=original.image}
  }
  if(state.art && !restored){
    const text=[d.to,d.body,d.from].filter(Boolean).join('\n\n');
    const small=matchMedia('(max-width:540px), (max-height:480px)');
    const pageArt=()=>small.matches && state.mobileArt ? state.mobileArt : state.art;
      original.letterArt=pageArt();
      if(state.mobileArt)window.addEventListener('resize',()=>{
        const letterArt=pageArt();
        if(original.letterArt===letterArt)return;
        original.letterArt=letterArt;
        cardData.textContent=JSON.stringify(cardSet);
        window.updateGreetingLetter?.({letterArt});
      });
    original.leftArt=art[d.set];
    original.message=text;
    original.paper=sets[d.set]?.board||papers[d.paper][2];
    cardData.textContent=JSON.stringify(cardSet);
  }

  if(d.set===theme.set) installReader({root:document.querySelector('.gc'), state, original, theme, art});
  if(state.recipientView){el('letter-open').hidden=true;return}
  if(state.preview){
    el('letter-open').hidden=true;
    const root=document.querySelector('.gc');
    const observer=new MutationObserver(()=>{
      if(root.hasAttribute('data-ready')){
        observer.disconnect();
        document.querySelector('[data-act=open]').click();
      }
    });
    observer.observe(root,{attributes:true});
    return;
  }
  let chosen=-1, drag=null, valid=true, tab='text';
  new ResizeObserver(positionInline).observe(paperWrap);
  const stampPath=(ctx,shape,color)=>{ctx.fillStyle=color;ctx.fill(new Path2D(shape))};
  function stamp(ctx,type,x,y,size){
    ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);ctx.lineCap='round';ctx.lineJoin='round';

    if(type==='bell'){
      const gold=ctx.createLinearGradient(-30,0,30,20);
      gold.addColorStop(0,'#b58c46');gold.addColorStop(.5,'#ecd399');gold.addColorStop(1,'#b58c46');
      stampPath(ctx,'M-8 -27 Q-17 -22 -19 0 L-29 21 Q0 34 29 21 L19 0 Q17 -22 8 -27Z',gold);
      ctx.strokeStyle='#f2dfae';ctx.lineWidth=2;ctx.stroke(new Path2D('M-11 -17 L-15 9 M-26 21 Q0 30 26 21'));
      ctx.fillStyle='#9b7233';ctx.beginPath();ctx.arc(0,30,5,0,7);ctx.fill();
      ctx.strokeStyle='#aa4b40';ctx.lineWidth=5;ctx.stroke(new Path2D('M0 -28 Q-31 -54 -25 -31 Q-16 -21 0 -28 Q31 -54 25 -31 Q16 -21 0 -28 M0 -28 L-14 -12 M0 -28 L16 -14'));
    }else if(type==='cookie'){
      ctx.rotate(-.17);
      stampPath(ctx,'M0 -40 L13 -17 L39 -12 L20 8 L24 35 L0 22 L-24 35 L-20 8 L-39 -12 L-13 -17Z','#af793e');
      ctx.strokeStyle='#f7ead2';ctx.lineWidth=3;ctx.stroke(new Path2D('M0 -29 L9 -11 L29 -7 L14 7 L17 25 L0 15 L-17 25 L-14 7 L-29 -7 L-9 -11Z'));
      ctx.fillStyle='#b45443';ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.fill();
    }else if(type==='parcel'){
      ctx.rotate(.08);ctx.fillStyle='#4e674e';ctx.fillRect(-33,-15,66,47);
      ctx.fillStyle='#668062';ctx.fillRect(-37,-22,74,12);
      ctx.fillStyle='#e0bb76';ctx.fillRect(-5,-22,10,54);
      ctx.strokeStyle='#bd8e4f';ctx.lineWidth=3;ctx.stroke(new Path2D('M0 -23 Q-38 -50 -27 -22 Q-13 -11 0 -23 Q38 -50 27 -22 Q13 -11 0 -23'));
      ctx.strokeStyle='#d7bf8a';ctx.lineWidth=1.2;
      for(let x=-22;x<=22;x+=22){ctx.beginPath();ctx.moveTo(x,2);ctx.lineTo(x,12);ctx.moveTo(x-5,7);ctx.lineTo(x+5,7);ctx.stroke()}
    }else if(type==='poinsettia'){

      if(blossom.complete && blossom.naturalWidth) ctx.drawImage(blossom,-50,-36.5,100,73);
    }else if(type==='holly'){
      for(const angle of [-.75,.53]){ctx.save();ctx.rotate(angle);stampPath(ctx,'M0 13 Q-8 1 -15 3 Q-11 -5 -20 -13 Q-9 -14 -10 -24 Q-2 -23 0 -40 Q6 -28 13 -27 Q9 -17 19 -16 Q13 -8 18 -3 Q8 -1 0 13Z','#476450');ctx.strokeStyle='#c5bb84';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(0,-33);ctx.stroke();ctx.restore()}
      for(const [a,b] of [[-8,13],[7,13],[0,24]]){ctx.fillStyle='#a84841';ctx.beginPath();ctx.arc(a,b,8,0,7);ctx.fill();ctx.fillStyle='#edb992';ctx.fillRect(a-3,b-4,2,2)}
    }else if(type==='leaf'){
      ctx.rotate(.48);stampPath(ctx,'M0 -42 Q19 -23 21 -4 Q18 19 0 36 Q-20 11 -17 -10 Q-14 -27 0 -42Z','#aa9653');
      ctx.strokeStyle='#f3e2a4';ctx.lineWidth=2;ctx.stroke(new Path2D('M0 35 L0 -36 M0 13 L13 -1 M0 0 L-10 -13 M0 -8 L10 -19'))
    }else if(type==='star'){
      for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);stampPath(ctx,'M0 -45 L6 -8 L0 0Z','#bd8943');stampPath(ctx,'M0 -45 L-6 -8 L0 0Z','#eed698')}
    }else if(type==='bow'){
      stampPath(ctx,'M-3 4 Q-48 5 -39 -24 Q-31 -42 0 -2 Q29 -38 38 -25 Q52 4 4 5 L27 37 L13 32 L10 43 L0 13 L-13 42 L-17 31 L-30 34Z','#93404a');
      ctx.strokeStyle='#d79481';ctx.lineWidth=2;ctx.stroke(new Path2D('M-33 -21 Q-19 -18 -4 0 M30 -20 Q16 -17 3 0'));ctx.fillStyle='#ab5960';ctx.fillRect(-5,-5,10,12)
    }else{
      ctx.rotate(-.22);ctx.strokeStyle='#96715b';ctx.fillStyle='#96715b';ctx.lineWidth=2;
      for(const r of [39,34]){ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke()}
      ctx.font='bold 11px Georgia';ctx.textAlign='center';ctx.fillText('AIR MAIL',0,-8);ctx.font='20px Georgia';ctx.fillText('✦',0,12);ctx.font='8px Georgia';ctx.fillText('POST OFFICE',0,25)
    }ctx.restore()
  }
  const tiles=new Map();
  function paper(ctx,w,h){
    if(d.paper===theme.paper && themeSheet.naturalWidth){
      ctx.drawImage(themeSheet,0,0,w,h);
      return;
    }
    const key=d.paper,cols=papers[key],grad=ctx.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,cols[1]);grad.addColorStop(.55,key==='pearl'?'#fffaf1':cols[1]);grad.addColorStop(1,cols[2]);ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    if(!tiles.has(key)){const t=document.createElement('canvas');t.width=t.height=140;const tc=t.getContext('2d');let r=123;
      const rnd=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296);
      for(let i=0;i<1800;i++){tc.fillStyle=rnd()>.48?'rgba(90,67,43,.055)':'rgba(255,254,247,.105)';tc.fillRect(rnd()*140,rnd()*140,key==='kraft'?4:2,rnd()*2+.5)}tiles.set(key,t)}
    ctx.fillStyle=ctx.createPattern(tiles.get(key),'repeat');ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#967d5538';ctx.lineWidth=1.6;ctx.strokeRect(w*.032,h*.028,w*.936,h*.944);
    if(key==='ruled'){ctx.strokeStyle='#92aab54f';for(let y=h*.24;y<h*.88;y+=h*.048){ctx.beginPath();ctx.moveTo(w*.07,y);ctx.lineTo(w*.93,y);ctx.stroke()}}
  }
  function fontStyle(part,sz){const family=d.fonts[part];return (family==='script'?'italic ':'')+sz+'px '+fonts[family]}
  function wrap(text,width){
    const lines=[];
    for(const para of text.split('\n')){
      let line='';
      const words=para.match(/(?:[A-Za-z0-9]+|.)[，。！？、；：”’）》】…]*/gu)||[];
      for(const word of words){
        if(line&&g.measureText(line+word).width>width){lines.push(line.trimEnd());line=''}
        if(g.measureText(word).width<=width){line+=word;continue}
        for(const c of word){if(line&&g.measureText(line+c).width>width){lines.push(line);line=''}line+=c}
      }
      lines.push(line.trimEnd())
    }
    return lines
  }
  function draw(includeEditing=false, compact=false){
    const w=sheet.width,h=sheet.height,pad=w*.105;sheet.style.aspectRatio=w+'/'+h;paper(g,w,h);g.fillStyle='#484139';g.textBaseline='top';
    const set=sets[d.set];
    el('le-proof').classList.toggle('paired',Boolean(set));
    if(set){
      if(el('le-left').dataset.set!==d.set){el('le-left').src=art[d.set];el('le-left').dataset.set=d.set}
      el('le-pair').style.setProperty('--board',set.board);
      el('le-pair').style.setProperty('--spread',String(2*w*.93/(h*.9)));
    }
    const width=w-2*pad;
    function label(part,y,side){let size=w*.058*d.scales[part]/100;g.font=fontStyle(part,size);while(size>13&&g.measureText(d[part]).width>width){g.font=fontStyle(part,--size)}g.fillStyle=d.colors[part];g.textAlign=side;textLayout[part]={left:pad,top:y,width,height:size*1.4,size,leading:1.4,align:side};if(activeInline!==part||includeEditing===true)g.fillText(d[part],side==='right'?w-pad:pad,y,width)}
    label('to',h*.10,'left');label('from',h*.86,'right');
    const top=d.to?h*.23:h*.125,limit=(set&&d.set!=='post'?h*.72:d.from?h*.8:h*.91)-top;
    let size=compact?w*.072:(d.set==='wreath'?w*.090:set?w*.063:w*.050)*d.scales.body/100,lines,lead;
    do{g.font=fontStyle('body',size);lines=wrap(d.body,width);lead=size*(compact?1.58:Number(d.spacing));if(lines.length*lead<=limit||size<=w*.029)break;size-=1}while(true);
    valid=lines.length*lead<=limit&&Boolean([d.to,d.body,d.from].join('').trim());
    g.textAlign=d.align;const x=d.align==='center'?w/2:d.align==='right'?w-pad:pad;
    // Center the visible lines, keeping the whole editing box clear of labels and decorations.
    const spare=Math.max(0,limit-lines.length*lead);
    const centered=(h-(lines.length-1)*lead-size)/2;
    const start=d.align==='center'?Math.max(top,Math.min(top+spare,centered)):
      set?top+spare*(d.set==='post'?.28:.55):top;
    g.save();g.fillStyle=d.colors.body;g.beginPath();g.rect(0,top,w,limit);g.clip();textLayout.body={left:pad,top:start,width,height:Math.max(lead,lines.length*lead),size,leading:Number(d.spacing),align:d.align};if(activeInline!=='body'||includeEditing===true)lines.forEach((str,i)=>g.fillText(str,x,start+i*lead));g.restore();
    for(const item of d.stamps)stamp(g,item.type,item.x*w,item.y*h,item.s*w);
    if(compact)return;
    el('le-warning').textContent=valid?'':(d.body.trim()?'文字超出了一页，请减少文字或调紧行距。':'请填写称呼、正文或落款。');el('le-preview').disabled=el('le-save').disabled=!valid;positionInline();persistDraft();
    if(editorReady&&dirty&&dialog.open&&!applying)queueLive();
  }
  function adjust(){
    el('le-adjust').hidden=!d.stamps[chosen];
    positionStickers();
  }
  function positionStickers(){
    const layer=el('le-sticker-layer');
    while(stickerNodes.length>d.stamps.length)stickerNodes.pop().remove();
    d.stamps.forEach((item,index)=>{
      let node=stickerNodes[index];
      if(!node){
        node=document.createElement('button');node.type='button';node.className='le-sticker-hit';
        node.dataset.index=String(index);
        node.onpointerdown=e=>beginSticker(e,Number(node.dataset.index));
        layer.append(node);stickerNodes.push(node);
      }
      node.setAttribute('aria-label','拖动'+(names[item.type]||'')+'贴纸');
      placeStickerBox(node,item);
    });
    const selected=d.stamps[chosen],box=el('le-selection');
    box.hidden=!selected;
    if(selected)placeStickerBox(box,selected);
  }
  function placeStickerBox(node,item){
    const height=item.s*sheet.width/sheet.height;
    Object.assign(node.style,{left:(item.x-item.s/2)*100+'%',top:(item.y-height/2)*100+'%',width:item.s*100+'%',height:height*100+'%'});
  }
  function beginSticker(e,index,corner){
    if(e.button!==0)return;
    e.preventDefault();e.stopPropagation();
    chosen=index;activeInline=null;switchTab('stamps');adjust();
    const [x,y]=point(e),item=d.stamps[index];
    if(corner){
      const sx=corner.endsWith('e')?1:-1,sy=corner.startsWith('s')?1:-1;
      drag={mode:'resize',sx,sy,ax:item.x-sx*item.s/2,ay:item.y*sheet.height/sheet.width-sy*item.s/2};
    }else drag={mode:'move',x:x-item.x,y:y-item.y};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  el('le-selection').querySelectorAll('[data-corner]').forEach(handle=>{
    handle.onpointerdown=e=>beginSticker(e,chosen,handle.dataset.corner);
  });
  paperWrap.addEventListener('pointermove',e=>{
    if(!drag || Array.isArray(drag))return;
    const [x,y]=point(e),item=d.stamps[chosen];
    if(drag.mode==='move'){
      item.x=x-drag.x;item.y=y-drag.y;keep(item);
    }else{
      const {sx,sy,ax,ay}=drag,ratio=sheet.height/sheet.width;
      const limit=Math.min(.42,sx>0?1-ax:ax,sy>0?ratio-ay:ay);
      item.s=Math.max(Math.min(.045,limit),Math.min(limit,((x-ax)*sx+(y*ratio-ay)*sy)/2));
      item.x=ax+sx*item.s/2;item.y=(ay+sy*item.s/2)/ratio;
    }
    dirty=true;draw();adjust();
  });
  function finishSticker(){if(drag&&!Array.isArray(drag)){drag=null;persistDraft()}}
  paperWrap.addEventListener('pointerup',finishSticker);
  paperWrap.addEventListener('pointercancel',finishSticker);
  function keep(item){const dx=item.s/2,dy=dx*sheet.width/sheet.height;item.x=Math.max(dx,Math.min(1-dx,item.x));item.y=Math.max(dy,Math.min(1-dy,item.y))}
  function switchTab(name){tab=name;dialog.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));dialog.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==tab);el('le-proof').toggleAttribute('data-live',Boolean(liveCard&&name!=='stamps'))}
  const liveCard=original&&document.querySelector('.gc');
  // A cached sheet can decode before the asynchronous WebGL mount installs its update hook.
  const stageReady=new Promise(resolve=>{
    const observer=new MutationObserver(check);
    function check(){
      if(liveCard.matches('[data-ready],[data-failed]')){
        observer.disconnect();
        resolve();
      }
    }
    observer.observe(liveCard,{attributes:true,attributeFilter:['data-ready','data-failed']});
    check();
  });
  let cardHome;
  if(liveCard){
    const holder=document.createElement('div');holder.id='le-live-card';el('le-proof').append(holder);
  }
  function showLiveCard(){
    if(!liveCard)return;
    if(!cardHome){cardHome=document.createComment('greeting-card-home');liveCard.before(cardHome)}
    el('le-live-card').append(liveCard);
    const open=liveCard.querySelector('[data-act=open]');
    const ready=()=>{if(open.getAttribute('aria-pressed')!=='true')open.click()};
      stageReady.then(()=>{if(dialog.open && liveCard.hasAttribute('data-ready'))ready()});
    el('le-proof').toggleAttribute('data-live',tab!=='stamps');
    window.dispatchEvent(new Event('resize'));
  }
  function returnLiveCard(){if(liveCard&&cardHome){cardHome.after(liveCard);window.dispatchEvent(new Event('resize'))}}
  dialog.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
  const backgroundData = JSON.parse(el('card-background-data').textContent);
  const backgroundOptions = [[theme.background, theme.backgroundName], ['plain', '纯白'], ['christmas-room', '圣诞夜客厅']];
  function selectBackground(value) {
    d.background = value;
    window.setGreetingBackground(value);
    for (const button of el('le-backgrounds').children) {
      button.setAttribute('aria-pressed', String(button.dataset.background === value));
    }
  }
  for (const [value, name] of backgroundOptions) {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.background = value;
    const picture = document.createElement(value === 'plain' ? 'span' : 'img');
    if (value === 'plain') picture.className = 'original-background';
    else { picture.src = value === theme.background ? backgroundData.landscape : backgroundData.room; picture.alt = ''; }
    const label = document.createElement('strong'); label.textContent = name;
    button.append(picture, label); el('le-backgrounds').append(button);
    button.onclick = () => { dirty = true; selectBackground(value); persistDraft();queueLive(); };
  }
  selectBackground(document.body.dataset.cardBackground);

  const supportsSets=Boolean(art.moon);
  dialog.querySelector('[data-tab="sets"]').hidden=!supportsSets;
  if(supportsSets) for(const [key,set] of Object.entries(sets)){
    const button=document.createElement('button'),image=new Image(),label=document.createElement('span');
    const name=document.createElement('strong'),description=document.createElement('small');
    image.src=art[key];image.alt='';name.textContent=set.name;description.textContent=set.detail;
    label.append(name,description);button.append(image,label);button.dataset.set=key;
    button.setAttribute('aria-pressed',String(key===d.set));el('le-sets').append(button);
    button.onclick=()=>{
      d.set=key;d.paper=set.paper;d.align=set.align;d.spacing=key==='wreath'?'1.43':'1.7';d.fonts.body=set.font;
      d.stamps=d.stamps.filter(item=>!item.setMark);
      d.stamps.unshift({type:set.mark,x:set.x,y:set.y,s:set.s,setMark:true});
      for(const b of el('le-sets').children)b.setAttribute('aria-pressed',String(b===button));
      el('le-align').value=d.align;el('le-spacing').value=d.spacing;
      selectedText();chosen=-1;adjust();syncPapers();draw()
    }
  }
  for(const [key,[name,color]] of Object.entries(papers)){const b=document.createElement('button');b.textContent=name;b.style.borderLeft='8px solid '+color;b.dataset.paper=key;el('le-papers').append(b);b.onclick=()=>{d.paper=key;syncPapers();draw()}}
  function syncPapers(){for(const b of el('le-papers').children)b.setAttribute('aria-pressed',String(b.dataset.paper===d.paper))}
  for(const [key,name] of Object.entries(names)){const b=document.createElement('button'),icon=document.createElement('canvas');icon.width=icon.height=70;stamp(icon.getContext('2d'),key,35,35,70);b.append(icon,name);el('le-stamps').append(b);
    b.onclick=()=>{const n=d.stamps.length;d.stamps.push({type:key,x:.82-(n%3)*.16,y:.13+((n%6)>2?.13:0),s:.145});chosen=n;adjust();draw()}}
  el('le-remove').onclick=()=>{if(chosen>=0){d.stamps.splice(chosen,1);chosen=-1;adjust();draw()}};
  function point(e){const b=sheet.getBoundingClientRect();return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]}
  sheet.onpointerdown=e=>{const [x,y]=point(e);chosen=d.stamps.map(a=>Math.abs((x-a.x)/a.s)<.55&&Math.abs((y-a.y)*sheet.height/sheet.width/a.s)<.55).lastIndexOf(true);
    if(chosen>=0){switchTab('stamps');drag=[x-d.stamps[chosen].x,y-d.stamps[chosen].y];sheet.setPointerCapture(e.pointerId)}else if(tab!=='stamps'){switchTab('text');const key=y<.205?'to':y>.81?'from':'body';el('le-target').value=key;el('le-font').value=d.fonts[key];inline[key].focus()}adjust()};
  sheet.onpointermove=e=>{if(!Array.isArray(drag))return;dirty=true;const [x,y]=point(e),a=d.stamps[chosen];a.x=x-drag[0];a.y=y-drag[1];keep(a);adjust();draw()};sheet.onpointerup=sheet.onpointercancel=()=>drag=null;
  for(const key of ['to','body','from','align','spacing']){const f=el('le-'+key);f.value=d[key];f.oninput=()=>{d[key]=f.value;selectedText();draw()};if(d.fonts[key])f.onfocus=()=>{el('le-target').value=key;selectedText()}}
  function selectedText(){
    const key=el('le-target').value;
    el('le-font').value=d.fonts[key];el('le-size').value=d.scales[key];el('le-size-value').textContent=d.scales[key]+'%';
    el('le-color').value=d.colors[key];
    for(const part of fields)inline[part].toggleAttribute('data-selected',part===key);
    el('le-font-note').hidden=!(['ink','script'].includes(d.fonts[key])&&/[\u3400-\u9fff]/u.test(d[key]));
  }
  el('le-target').onchange=selectedText;
  el('le-color').oninput=()=>{d.colors[el('le-target').value]=el('le-color').value;draw()};
  el('le-size').oninput=()=>{d.scales[el('le-target').value]=Number(el('le-size').value);selectedText();draw()};
  for(const key of fields){
    const node=inline[key];node.textContent=d[key];
    node.onfocus=()=>{activeInline=key;switchTab('text');el('le-target').value=key;selectedText();draw()};
    node.onblur=()=>{activeInline=null;draw()};
    node.oninput=()=>{d[key]=node.innerText.replace(/\r/g,'');el('le-'+key).value=d[key];dirty=true;draw()};
    node.onpointerdown=e=>{
      const [x,y]=point(e);
      if(d.stamps.some(a=>Math.abs((x-a.x)/a.s)<.55&&Math.abs((y-a.y)*sheet.height/sheet.width/a.s)<.55)){e.preventDefault();sheet.onpointerdown(e)}
    };
  }
  dialog.addEventListener('input',()=>dirty=true,true);
  dialog.addEventListener('change',()=>dirty=true,true);
  dialog.addEventListener('click',e=>{if(e.target.closest('[data-set], [data-paper], #le-stamps button, #le-remove'))dirty=true},true);
el('le-font').onchange=async()=>{
    const key=el('le-target').value;d.fonts[key]=el('le-font').value;selectedText();draw();
    await document.fonts.load(fontStyle(key,48),d[key]||'贺卡 Christmas');
    draw();
  };
  async function settleArt(finishEditing=true){
    if(activeInline&&finishEditing){activeInline=null;document.activeElement?.blur()}

    if(d.paper===theme.paper) await themeSheet.decode();
    if(d.set==='wreath') await document.fonts.load('48px '+fonts.ink);
    if(d.stamps.some(item=>item.type==='poinsettia')) await blossom.decode();
    draw(true);
  }
  themeSheet.decode().then(()=>{
    if(d.paper===theme.paper && !activeInline) draw();
  });
  if(art.poinsettia) blossom.decode().then(()=>{
    const icon=Array.from(el('le-stamps').children).find(b=>b.textContent==='一品红')?.querySelector('canvas');
    if(icon)stamp(icon.getContext('2d'),'poinsettia',35,35,70);
    draw();
  }).catch(()=>{});
  document.fonts.ready.then(draw);
  function html(preview){
    let mobileArt;
    if(d.set===theme.set && !d.to && !d.from && d.body.length<=54){
      draw(true,true);
      if(valid)mobileArt=sheet.toDataURL('image/webp',.94);
      draw(true);
    }
    const doc=new DOMParser().parseFromString(source,'text/html');
    // Publishing settings belong to the sender only.
    if(!preview)doc.getElementById('short-share-config')?.remove();
    doc.getElementById('letter-state').textContent=JSON.stringify({design:d,mobileArt,art:sheet.toDataURL('image/webp',.92),preview,recipientView:!preview}).replace(/</g,'\\u003c');
    const exported='<!doctype html>\n'+doc.documentElement.outerHTML;
    return preview ? exported : window.packageGreetingCard(exported)
  }
  function queueLive(){
    clearTimeout(liveTimer);
    if(!editorReady||!dirty||!valid||JSON.stringify(d)===appliedDesign)return;
    liveTimer=setTimeout(()=>{applyCurrent().catch(()=>{el('le-saved').textContent='已保存草稿，预览更新失败，请重试'})},180);
  }
  async function applyCurrent(){
    if(!dirty || !valid||applying||JSON.stringify(d)===appliedDesign)return;
    applying=true;
    try{
    await stageReady;
    await settleArt(false);
    const fingerprint=JSON.stringify(d);
    const text=[d.to,d.body,d.from].filter(Boolean).join('\n\n');
    const payload={letterArt:sheet.toDataURL('image/webp',.92),leftArt:art[d.set],message:text,paper:sets[d.set]?.board||papers[d.paper][2]};
    Object.assign(original,payload);
    cardData.textContent=JSON.stringify(cardSet);
    if(window.updateGreetingLetter)await window.updateGreetingLetter(payload);
    appliedDesign=fingerprint;
    }finally{applying=false;if(dialog.open)queueLive()}
  }
  function edit(){result.hidden=true;result.removeAttribute('srcdoc');layout.hidden=false;el('le-back').hidden=true;el('le-preview').hidden=false;el('le-title').textContent='内页工坊'}
  el('letter-open').onclick=()=>{dialog.showModal();showLiveCard();selectedText();dirty=true;draw()};
  el('le-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{clearTimeout(liveTimer);persistDraft();applyCurrent().catch(()=>{});returnLiveCard();edit()});
  el('le-preview').onclick=async()=>{await settleArt();if(!valid)return;result.srcdoc=html(true);layout.hidden=true;result.hidden=false;el('le-preview').hidden=true;el('le-back').hidden=false;el('le-title').textContent='成卡预览'};
  el('le-back').onclick=edit;
  el('le-save').onclick=async()=>{await settleArt();if(!valid)return;const url=URL.createObjectURL(new Blob([html(false)],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=title+'-成品贺卡.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)};
  /* envelope-picker:mount */
  window.setupEnvelopePicker(d,{
    starDelivery:art.starDelivery,
    singleArrival:theme.singleArrival,
    delivery:theme.delivery,
    tab:switchTab,
    select:()=>{dirty=true;persistDraft();},
    preview:async()=>{await settleArt();if(!valid)return;result.srcdoc=html(false);layout.hidden=true;result.hidden=false;el('le-preview').hidden=true;el('le-back').hidden=false;el('le-title').textContent='信封预览';}
  });
  dialog.addEventListener('keydown',e=>e.stopPropagation());switchTab('text');syncPapers();el('le-font').value=d.fonts.body;draw();editorReady=true;
  if(restored || (!state.art && !state.composeShare)){dirty=true;settleArt().then(applyCurrent)}
  else if(state.art)el('le-saved').textContent='已载入贺卡中的设计';

  if (state.composeShare) {
    el('letter-open').hidden = true;
    (async () => {
      if (original?.shape === 'original') {
        const cover = new Image(); cover.src = original.image; await cover.decode();
        sheet.height = Math.round(sheet.width*.93/(Math.max(.62,Math.min(1.5,cover.width/cover.height))*.9));
      }
      await document.fonts.ready;
      await settleArt();
      parent.postMessage({kind:'letter-proof', image:sheet.toDataURL('image/webp',.92)}, '*');
    })().catch(() => parent.postMessage({kind:'letter-proof',image:null}, '*'));
  }

  window.addEventListener('pagehide',persistDraft);
  if(location.hash==='#edit-letter')el('letter-open').click()
}
bootStationery();
