window.setupEnvelopePicker=function(design,actions){
  const dialog=document.getElementById('stationery');
  if(dialog.querySelector('[data-tab="envelope"]'))return;
  const themes=window.GreetingEnvelopeThemes;
  const style=document.createElement('style');style.textContent=`
    #stationery nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
    #stationery nav [data-tab]{white-space:nowrap;padding:8px 4px;min-width:0}
    #le-envelopes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
    #stationery .le-envelope-choice{padding:10px 6px;text-align:center;min-width:0;position:relative}
    #stationery .le-envelope-choice[aria-pressed=true]{background:#f3eee2;color:#354435;border:2px solid #596f56;padding:9px 5px}
    #stationery .le-envelope-choice[aria-pressed=true]:after{content:'✓';position:absolute;right:7px;top:5px;color:#345333;font-weight:bold}
    .le-envelope-choice strong{display:block;font-size:12px;margin-top:9px}.le-envelope-choice small{display:block;font-size:10px;margin-top:4px;opacity:.8}
    .le-envelope-mini{display:block;position:relative;width:76px;height:106px;margin:0 auto;background:var(--mini-paper);box-shadow:1px 4px 8px #35231624;overflow:hidden}
    .le-envelope-flap{position:absolute;inset:0 0 64%;clip-path:polygon(0 0,100% 0,50% 100%);background:var(--mini-flap);color:var(--mini-foil)}
    .le-envelope-flap svg{width:100%;height:100%}.le-envelope-seal{position:absolute;left:50%;top:35%;translate:-50% -50%;display:grid;place-items:center;width:27px;height:27px;border-radius:48%;background:radial-gradient(at 30% 20%,var(--mini-light),var(--mini-wax));color:var(--mini-ink);box-shadow:0 2px 3px #0004,inset 0 0 0 2px #ffffff25}
    .le-envelope-seal svg{width:19px;height:19px}
    #le-envelope-current{font-size:12px;line-height:1.7;margin:8px 0;color:#68715d}
    #stationery #le-envelope-preview{width:100%;margin:0 0 8px;background:#405949;color:#fffdf3;padding:9px}
    #le-arrivals{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:8px 0}
    #stationery [data-arrival-choice]{padding:3px;min-width:0;font:12px/2 system-ui;border:1px solid #dbd6c8;
      border-radius:9px;background:#fffdf8;color:#514c43;position:relative;white-space:nowrap}
    #stationery [data-arrival-choice][aria-pressed=true]{border-color:#446451;box-shadow:0 0 0 1px #446451;background:#edf3ec;color:#274a35}
    #stationery [data-arrival-choice][aria-pressed=true]::after{content:'✓';position:absolute;top:5px;right:5px;
      background:#345642;color:white;border:1px solid #fff9;border-radius:50%;font:12px/16px system-ui;width:16px}
    #le-arrivals svg{display:block;width:100%;aspect-ratio:1.65;border-radius:6px;background:#28436a}
    #le-arrivals [data-arrival-choice=courier] svg{background:#c3dfd9}
    #le-arrivals [data-arrival-choice=desk] svg{background:#ae7138 var(--desk-preview) center 32%/cover}
  `;dialog.append(style);
  const tab=document.createElement('button');tab.type='button';tab.dataset.tab='envelope';tab.textContent='信封与开场';tab.onclick=()=>actions.tab('envelope');dialog.querySelector('nav').append(tab);
  const pane=document.createElement('div');pane.dataset.pane='envelope';pane.hidden=true;
  const openingControls=actions.singleArrival ? '' : `
    <p class="le-caption">开场动画</p>
    <div id="le-arrivals" role="group" aria-label="开场动画"></div>`;
  pane.innerHTML=`${openingControls}
    <button type="button" id="le-envelope-preview">预览开场与拆信</button>
    <p class="le-caption">信封款式</p>
    <div id="le-envelopes"></div><p id="le-envelope-current" role="status" aria-live="polite"></p>`;
  dialog.querySelector('#le-panel').append(pane);
  const arrivals=pane.querySelector('#le-arrivals');
  const miniLetter='<rect x="32" y="16" width="36" height="30" rx="1" fill="#fff5dc"/><path d="M32 17L50 32L68 17" fill="#efdbb8" stroke="#cdab7b"/><circle cx="50" cy="31" r="5" fill="#ac4032"/>';
  const openings=[
    ['paper','星光信笺','<path fill="#ffdb84" d="M15 8l2 7 6 2-6 2-2 7-2-7-6-2 6-2ZM80 32l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>'+miniLetter],
    ['desk','光影书桌','<g transform="rotate(-12 50 31)">'+miniLetter+'</g>'],
    ['courier','小动物邮差','<path fill="#e9a365" stroke="#724735" d="M26 33L26 9L43 18H57L74 9V33A24 18 0 1 1 26 33Z"/><ellipse fill="#22505a" cx="50" cy="14" rx="19" ry="9"/><circle cx="50" cy="13" r="4" fill="#ffd383"/><g fill="#432a22"><circle cx="40" cy="31" r="3"/><circle cx="60" cy="31" r="3"/><path d="M46 35h8l-4 4z"/></g><g transform="translate(0 27)">'+miniLetter+'</g>']
  ];
  const story=actions.starDelivery;
  const noel=actions.delivery==='operation-noel', garden=actions.delivery==='sunflowers';
  const dawn=actions.delivery==='first-sun';
  const backdrop=(noel||garden||dawn) && JSON.parse(document.getElementById('card-background-data').textContent).landscape;
  if(story){
    openings[0]=['paper','星轨来信',''];
    openings[1]=['desk','烛光书桌',''];
    openings[2]=['courier','小熊送信',''];
  }else if(dawn){
    openings[0]=['paper','卷风来信',miniLetter];
    openings[1]=['desk','山间来信','<g transform="rotate(-16 50 31)">'+miniLetter+'</g>'];
    openings[2]=['courier','飞燕衔日','<circle cx="49" cy="32" r="12" fill="#d9401d"/><path fill="#ffe6bb" d="M23 19Q48 19 58 28L74 25L63 32Q54 47 31 48L48 32L29 37L37 30Z"/>'];
  }else if(noel||garden){
    openings[0]=['paper',noel?'金月来信':'花瓣来信',miniLetter];
    openings[1]=['desk',noel?'午夜档案':'池畔日光','<g transform="rotate(-14 50 30)">'+miniLetter+'</g>'];
    openings[2]=['courier',noel?'直升机投递':'蓝蝶送信',noel?
      '<circle cx="53" cy="29" r="24" fill="#efbb5e"/><path fill="#191613" d="M11 19L47 26Q68 17 78 34L73 38H49L43 30L13 23L9 14ZM55 26V17H23V15H88V17H59V26ZM48 41H78L74 43H46Z"/>':
      '<path fill="#217cb8" stroke="#103361" stroke-width="2" d="M50 32C9-19 12 27 32 35C21 56 47 54 50 37C53 54 79 56 68 35C88 27 91-19 50 32Z"/>'];
  }else{
    const photo=GREETING_ENVELOPE_ASSETS.css.match(/url\("data:image\/webp;base64,[^"]+"\)/);
    if(photo)arrivals?.style.setProperty('--desk-preview',photo[0]);
  }
  for(const [id,label,icon] of openings){
    if(!arrivals)break;
    const b=document.createElement('button');
    b.type='button';b.dataset.arrivalChoice=id;
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 61">'+icon+'</svg>'+label;
    if(backdrop){
      b.querySelector('svg').style.background='url("'+backdrop+'") center/cover';
    }else if(story){
      const scene='url("'+story.path+'") center '+(id==='paper'?'10%':'60%')+'/cover';
      b.querySelector('svg').style.background=id==='desk'?'url("'+story.desk+'") center top/cover':
        id==='courier'?'url("'+story.steps+'") 0 70%/200% auto no-repeat, '+scene:scene;
    }
    b.onclick=()=>{design.arrivalStyle=id;sync();actions.select();};
    arrivals.append(b);
  }
  function sync(){
    const opening=openings.find(([id])=>id===design.arrivalStyle)||openings[0];
    arrivals?.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.arrivalChoice===opening[0])));
    pane.querySelectorAll('[data-envelope-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.envelopeChoice===design.envelopeTheme)));
    const selected=themes.find(design.envelopeTheme);
    pane.querySelector('#le-envelope-current').textContent=selected?'已选择：'+selected.name+' · 下载和分享会保留此款信封':'当前保留经典奶油信封，选择上方任一款即可更换。';
  }
  for(const t of themes.options){
    const b=document.createElement('button');b.type='button';b.className='le-envelope-choice';b.dataset.envelopeChoice=t.id;
    b.innerHTML=themes.thumbnail(t)+'<strong>'+t.name+'</strong><small>'+t.desc+'</small>';
    if(t.image){
      const mini=b.querySelector('.le-envelope-mini');
      mini.style.backgroundImage='url("'+t.image+'")';
      mini.style.backgroundSize='100% 100%';
    }
    b.onclick=()=>{design.envelopeTheme=t.id;sync();actions.select();};pane.querySelector('#le-envelopes').append(b);
  }
  pane.querySelector('#le-envelope-preview').onclick=async event=>{const button=event.currentTarget;button.disabled=true;try{await actions.preview();}finally{button.disabled=false;}};
  sync();
};
