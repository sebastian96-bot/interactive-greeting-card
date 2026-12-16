// Shared palette and artwork for editor thumbnails and recipient envelopes.
window.GreetingEnvelopeThemes=(()=>{
  const icons={
    dawn:'<path d="M4 31h40M9 36h30M16 41h16M12 30a12 12 0 0 1 24 0" stroke-width="2.2"/>'+
      Array.from({length:9},(_,i)=>'<path transform="rotate('+(i-4)*19+' 24 30)" d="M24 14V'+(i%2?9:5)+'" stroke-width="2"/>').join(''),
    sunflower:'<circle cx="24" cy="24" r="7"/>'+Array.from({length:14},(_,i)=>
      '<path transform="rotate('+i*360/14+' 24 24)" d="M24 16Q19 11 24 4Q29 11 24 16Z"/>').join('')+
      '<path d="M21 22h.3M26 21h.3M24 25h.3M28 25h.3M21 27h.3" stroke-width="2"/>',
    snow:'<path d="M24 5v38M7.5 14.5l33 19M7.5 33.5l33-19M19 9l5 5 5-5M19 39l5-5 5 5M9 20l7-2-2-7M34 37l-2-7 7-2M9 28l7 2-2 7M34 11l-2 7 7 2"/>',
    leaf:'<path d="M15 40Q24 25 32 9M24 28Q9 31 9 20Q20 17 24 28ZM28 20Q39 22 40 12Q30 9 28 20ZM20 34Q33 37 35 28Q25 24 20 34ZM30 14Q19 12 22 5Q30 4 30 14Z"/>',
    pine:'<path d="M23 41L27 7M26 12L16 9M26 16L12 13M25 20L10 18M25 24L11 23M24 28L14 29M27 12L34 7M26 17L38 11M26 21L40 17M25 25L39 23M24 30L36 29"/><ellipse cx="29" cy="35" rx="7" ry="9"/><path d="M23 31l11 7M23 36l8 6M26 27l9 6M34 30l-11 8M35 35l-7 7"/>',
    moon:'<path d="M24 6a17 17 0 1 0 12 28A15 15 0 0 1 24 6Z"/><path d="M35 7v12M29 13h12M38 27v7M34.5 30.5h7"/><circle cx="23" cy="29" r="1"/>',
    rose:'<path d="M24 43V28M24 36Q10 36 9 27Q20 26 24 36ZM24 40Q37 41 40 31Q29 30 24 40ZM16 12Q17 3 25 7Q34 3 36 13Q42 21 30 27Q20 33 13 24Q5 18 16 12Z"/><path d="M16 12Q23 7 30 13Q33 20 25 24Q18 22 15 17Q20 12 26 15Q28 20 23 20M13 24Q11 16 16 12M36 13Q37 22 30 27"/>',
    floral:'<path d="M24 42V9M24 32L12 23M24 25L36 16M24 18L17 10M24 37L36 29M14 25Q6 25 8 18Q16 17 14 25ZM34 18Q42 17 40 10Q32 11 34 18ZM18 12Q12 8 16 4Q22 6 18 12Z"/><circle cx="33" cy="31" r="3"/><circle cx="38" cy="26" r="3"/><circle cx="19" cy="31" r="3"/>'
  };
  const options=[
    {id:'vintage',name:'复古酒红',desc:'奶油纸 · 酒红花枝火漆',paper:'#eee0c8',flap:'#f6ead5',wax:'#852d33',light:'#bc6562',dark:'#53171e',ink:'#d7a77c',foil:'#ac8445',icon:'floral',decor:'botanical'},
    {id:'forest',name:'森林墨绿',desc:'墨绿棉纸 · 金色松枝火漆',paper:'#193c31',flap:'#244b3b',wax:'#ad7d3c',light:'#dfbd77',dark:'#74511f',ink:'#f7d89b',foil:'#be985c',icon:'pine'},
    {id:'midnight',name:'午夜星蓝',desc:'深蓝纸 · 银色星月火漆',paper:'#233248',flap:'#2a3c53',wax:'#8c9195',light:'#d9d8d0',dark:'#525963',ink:'#f5efe0',foil:'#c8c8c0',icon:'moon',decor:'stars'},
    {id:'rose',name:'玫瑰来信',desc:'雾粉纸 · 玫瑰火漆',paper:'#d9a4a1',flap:'#e6b7b3',wax:'#9e514e',light:'#cd8a80',dark:'#723638',ink:'#edbdad',foil:'#b17d70',icon:'rose'},
    {id:'kraft',name:'牛皮手作',desc:'牛皮纸 · 墨绿叶纹火漆',paper:'#bd946a',flap:'#d1ab80',wax:'#2b4a38',light:'#627a52',dark:'#152b20',ink:'#b3bd8d',foil:'#94764c',icon:'leaf'},
    {id:'pearl',name:'珍珠极简',desc:'珠光白纸 · 白色雪花火漆',paper:'#f1ece1',flap:'#fffaf0',wax:'#ded3bc',light:'#fff9e9',dark:'#b9aa8f',ink:'#fffdf4',foil:'#c4b495',icon:'snow'}
  ];
  // Only cards carrying this illustration offer the matching envelope.
  function useIllustration(art){
    const image=art?.starEnvelope;
    if(typeof image!=='string'||image.length>2097152||!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(image))return;
    const preset=art['first-sun-ride'] ? {
      id:'star-bear',name:'梯上来信',desc:'山间长梯 · 朱红日出火漆',paper:'#f9e3bf',flap:'#efcfa4',
      wax:'#bc3218',light:'#ee6236',dark:'#661909',ink:'#ffe7c3',foil:'#cf3818',icon:'dawn',image
    } : art['sunflowers-inside'] ? {
      id:'star-bear',name:'睡莲池来信',desc:'花船 · 蜜金向日葵火漆',paper:'#accfc1',flap:'#8cbab1',
      wax:'#d88e22',light:'#ffe18b',dark:'#89420c',ink:'#fff4bf',foil:'#fae498',icon:'sunflower',image
    } : {id:'star-bear',name:'星夜邮笺',desc:'山间灯火 · 金色星月火漆',paper:'#122c68',flap:'#153784',wax:'#d89a38',light:'#ffeb9c',dark:'#88501c',ink:'#fff1b2',foil:'#ffda83',icon:'moon',decor:'stars',image};
    const index=options.findIndex(item=>item.id===preset.id);
    if(index<0)options.unshift(preset);else options[index]=preset;
  }
  function find(id){return options.find(t=>t.id===id);}
  function icon(t){return '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+icons[t.icon]+'</svg>';}
  function decor(t){
    if(t.decor==='stars')return '<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><g fill="currentColor"><path d="M100 12l2 9 9 2-9 2-2 9-2-9-9-2 9-2ZM62 24l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5ZM139 24l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"/><circle cx="36" cy="15" r="1"/><circle cx="79" cy="12" r="1"/><circle cx="122" cy="14" r="1"/><circle cx="159" cy="16" r="1"/><circle cx="86" cy="42" r="1"/><circle cx="118" cy="40" r="1"/></g></svg>';
    if(t.decor==='botanical')return '<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><path d="M30 10Q36 28 75 43M35 20l-9-3m13 9-4-12m12 18-11-2m20 7-2-11m10 15-2-9M170 10Q164 28 125 43M165 20l9-3m-13 9 4-12m-12 18 11-2m-20 7 2-11m-10 15 2-9M100 9v25M89 21h22M93 14l14 14m0-14-14 14"/></g></svg>';
    return '';
  }
  function apply(wrap,seal,id){
    const t=find(id);if(!t)return false;
    wrap.dataset.envelopeTheme=t.id;
    wrap.toggleAttribute('data-sunflower',t.icon==='sunflower');
    wrap.toggleAttribute('data-dawn',t.icon==='dawn');
    wrap.style.setProperty('--env-illustration',t.image?'url("'+t.image+'")':'none');
    for(const key of ['paper','flap','wax','light','dark','ink','foil'])wrap.style.setProperty('--env-'+key,t[key]);
    seal.innerHTML=icon(t);
    const face=wrap.querySelector('.gift-flap-face:not(.inside)');
    let ornament=face.querySelector('.gift-theme-ornament');
    if(!ornament){ornament=document.createElement('span');ornament.className='gift-theme-ornament';face.append(ornament);}
    ornament.innerHTML=decor(t);return true;
  }
  function thumbnail(t){return '<span class="le-envelope-mini" style="--mini-paper:'+t.paper+';--mini-flap:'+t.flap+';--mini-wax:'+t.wax+';--mini-light:'+t.light+';--mini-ink:'+t.ink+';--mini-foil:'+t.foil+'"><i class="le-envelope-flap">'+decor(t)+'</i><i class="le-envelope-seal">'+icon(t)+'</i></span>';}
  return {options,find,apply,thumbnail,useIllustration};
})();
