// Shared by the sandboxed card and its offline envelope. No cross-frame DOM access.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  let nextId = 0;
  function svg(tag, attrs) {
    const node = document.createElementNS(ns, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    return node;
  }

  // Encode an inward displacement along the normal to the nearest edge of a capsule.
  // Only a small pixel map is needed, rebuilt when the controls change width.
  function lens(el) {
    // WebKit parses a URL here but can drop the entire chain, including the blur.
    if (CSS.supports('-webkit-backdrop-filter','blur(2px)') ||
        !CSS.supports('backdrop-filter','url("#lens") blur(2px)') ||
        !window.SVGFEDisplacementMapElement || !window.ResizeObserver) return;
    const id = 'gc-lens-' + ++nextId;
    const host = svg('svg', {width:0, height:0, 'aria-hidden':'true'});
    host.style.position='absolute';
    const filter = svg('filter', {id, x:0, y:0, width:'100%', height:'100%', 'color-interpolation-filters':'sRGB'});
    const image = svg('feImage', {result:'rim', preserveAspectRatio:'none'});
    filter.append(image, svg('feDisplacementMap', {
      in:'SourceGraphic', in2:'rim', scale:16, xChannelSelector:'R', yChannelSelector:'G'
    }));
    host.append(filter);
    document.body.append(host);
    let width, height;
    new ResizeObserver(() => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h || (w === width && h === height)) return;
      width=w; height=h;
      const canvas = document.createElement('canvas');
      canvas.width=w; canvas.height=h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const map = ctx.createImageData(w,h), radius = h/2;
      for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
        const dx = x+.5 - Math.max(radius, Math.min(w-radius, x+.5));
        const dy = y+.5 - radius, length = Math.hypot(dx,dy);
        const bend = Math.max(0, 1 - Math.max(0,radius-length)/10) ** 2;
        const k = 102 * bend / Math.max(1,length);
        const i = (y*w+x)*4;
        map.data[i] = 128 - dx*k;
        map.data[i+1] = 128 - dy*k;
        map.data[i+3] = 255;
      }
      ctx.putImageData(map,0,0);
      image.setAttribute('href',canvas.toDataURL());
      el.style.setProperty('--glass-filter', 'url("#'+id+'") saturate(125%) blur(3.5px)');
    }).observe(el);
  }

  function install(el) {
    if (!el || el.hasAttribute('data-glass')) return;
    el.setAttribute('data-glass','');
    lens(el);
    let x=24, y=0, destX=x, destY=y, raf=0;
    function move() {
      x += (destX-x)*.24;
      y += (destY-y)*.24;
      el.style.setProperty('--glass-x', x.toFixed(1)+'%');
      el.style.setProperty('--glass-y', y.toFixed(1)+'%');
      raf = Math.abs(destX-x)+Math.abs(destY-y)>.3 ? requestAnimationFrame(move) : 0;
    }
    function aim(e) {
      if (still.matches) return;
      const rect = el.getBoundingClientRect();
      destX = e ? (e.clientX-rect.left)/rect.width*100 : 24;
      destY = e ? (e.clientY-rect.top)/rect.height*56 : 0;
      if (!raf) raf=requestAnimationFrame(move);
    }
    for (const type of ['pointerdown','pointermove']) el.addEventListener(type,aim,{passive:true});
    for (const type of ['pointerleave','pointercancel','pointerup']) el.addEventListener(type,()=>aim(null));
  }

  const replay=document.getElementById('gift-replay');
  if (replay) {
    const arrow=svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,
      'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});
    arrow.append(svg('path',{d:'M3 5v6h6M3 11a9 9 0 1 1 2.2 7'}));
    replay.replaceChildren(arrow,'再拆一次信');
    install(replay);
  } else {
    install(document.querySelector('.gc-dock'));
    install(document.querySelector('#stars-picture div'));
    const fallback=document.querySelector('.gc-fallback');
    if (fallback) new MutationObserver(()=>install(fallback.querySelector('div'))).observe(fallback,{childList:true});
  }
})();
