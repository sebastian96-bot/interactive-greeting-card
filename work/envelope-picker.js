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
    #stationery #le-envelope-preview{width:100%}
  `;dialog.append(style);
  const tab=document.createElement('button');tab.type='button';tab.dataset.tab='envelope';tab.textContent='信封';tab.onclick=()=>actions.tab('envelope');dialog.querySelector('nav').append(tab);
  const pane=document.createElement('div');pane.dataset.pane='envelope';pane.hidden=true;
  pane.innerHTML='<p class="le-caption">给这张贺卡选一个信封</p><p class="le-info">朋友收到后会先看到它，点火漆即可拆开。</p><div id="le-envelopes"></div><p id="le-envelope-current" role="status" aria-live="polite"></p><button type="button" id="le-envelope-preview">预览信封与拆信效果</button>';
  dialog.querySelector('#le-panel').append(pane);
  function sync(){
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
