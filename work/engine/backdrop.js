/* The backdrop is shared with the outer envelope through the existing frame sync. */
(() => {
  const assets = JSON.parse(document.getElementById('card-background-data').textContent);
  const theme = JSON.parse(document.getElementById('card-theme').textContent);
  const portrait = matchMedia('(max-aspect-ratio: 31/50)');
  const listeners = new Set();
  let selected = theme.background, current;
  function apply(){
    const url = selected === 'plain' ? null : selected === 'christmas-room' ? assets.room :
      portrait.matches ? assets.portrait : assets.landscape;
    document.body.dataset.cardBackground = selected;
    if (current === url) return;
    current = url;
    document.body.style.setProperty('--card-background-image', url ? 'url("' + url + '")' : 'none');
    for (const listener of listeners) listener(url);
  }
  window.setGreetingBackground = value => {
    selected = ['plain','christmas-room'].includes(value) ? value : theme.background;
    apply();
  };
  window.addEventListener('resize', apply);
  window.installGreetingBackground = (scene, loader, colorSpace) => {
    let bg = null, request = 0;
    function fit(){
      if (!bg) return;
      const ratio = innerWidth / innerHeight, imageRatio = bg.image.width / bg.image.height;
      const x = Math.min(1,ratio/imageRatio), y = Math.min(1,imageRatio/ratio);
      const style = getComputedStyle(document.querySelector('.gc'));
      const [px,py] = style.backgroundPosition.split(' ').map(v=>parseFloat(v)/100);
      bg.repeat.set(x,y);
      bg.offset.set((1-x)*px,(1-y)*(1-py));
      bg.needsUpdate = true;
    }
    async function change(url){
      const id = ++request;
      if (!url) { scene.background=null; bg?.dispose(); bg=null; return; }
      try {
        const next = await loader.loadAsync(url);
        if(id!==request){next.dispose();return;}
        bg?.dispose();
        bg=next;
        bg.colorSpace=colorSpace;
        fit();
        scene.background=bg;
      }catch(e){ console.error('贺卡背景加载失败',e); }
    }
    listeners.add(change);
    window.addEventListener('resize',fit);
    change(current);
  };
  if(document.body)apply();
})();
