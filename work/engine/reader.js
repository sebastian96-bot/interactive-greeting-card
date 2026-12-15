/* Allow both pages to be read at full size without clipping the open spread. */
function installReader({root, state, original, theme, art}) {
  const dock=root.querySelector('.gc-dock');
  const open=dock.querySelector('[data-act=open]');
  const narrow=matchMedia('(max-aspect-ratio: 1/1), (max-height: 530px), (max-width: 720px)');
  const makeButton=(label,id,parent)=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=label; b.id=id; b.className='star-action';
    parent.append(b);
    return b;
  };
  const zoom=makeButton('放大阅读','view-letter',dock);
  zoom.setAttribute('aria-haspopup','dialog');
  const modal=document.createElement('dialog');
  modal.id='stars-picture';
  modal.setAttribute('aria-label','放大查看内页');
  const pageImage=new Image();
  modal.append(pageImage);
  const tools=document.createElement('div');
  modal.append(tools);
  const flip=makeButton('看插画','switch-sheet',tools);
  const back=makeButton('返回贺卡','close-sheet',tools);
  document.body.append(modal);
  let showingLetter;
  function show(letter){
    showingLetter=letter;
    pageImage.src=letter ? (state.mobileArt || original.letterArt || state.art) : original.leftArt;
    pageImage.alt=letter ? original.message : theme.insideAlt;
    flip.textContent=letter?'看插画':'读祝福';
    if(!modal.open)modal.showModal();
  }
  zoom.onclick=()=>show(true);
  flip.onclick=()=>show(!showingLetter);
  back.onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  let start;
  pageImage.onpointerdown=e=>{start=e.clientX};
  pageImage.onpointerup=e=>{
    if(Math.abs(e.clientX-start)>36)show(!showingLetter);
  };
  function update(){
    const active=(narrow.matches||root.hasAttribute('data-failed'))&&open.getAttribute('aria-pressed')==='true';
    zoom.hidden=!active;
    if(!active&&modal.open)modal.close();
  }
  new MutationObserver(update).observe(open,{attributes:true,attributeFilter:['aria-pressed']});
  window.addEventListener('resize',update);
  update();

  // Keep the same two-page opening and reading control without WebGL.
  const fallback=root.querySelector('.gc-fallback');
  const failure=new MutationObserver(()=>{
    if(!root.hasAttribute('data-failed'))return;
    failure.disconnect();
    const cover=new Image(), left=new Image(), right=new Image();
    cover.src=original.image;
    cover.alt=original.alt;
    const spread=document.createElement('section');
    spread.className='star-flat-spread';
    spread.append(left,right);
    const bar=document.createElement('div');
    fallback.replaceChildren(cover,spread,bar);
    fallback.hidden=false;
    fallback.classList.add('star-flat');
    const toggle=makeButton('打开贺卡','flat-next',bar);
    bar.append(zoom);
    function render(isOpen){
      cover.hidden=isOpen;
      spread.hidden=!isOpen;
      if(isOpen){
        left.src=original.leftArt || art[theme.set];
        left.alt=theme.insideAlt;
        right.src=original.letterArt || state.art;
        right.alt=original.message;
      }
      toggle.textContent=isOpen?'合上贺卡':'打开贺卡';
      open.setAttribute('aria-pressed',String(isOpen));
    }
    toggle.onclick=()=>render(spread.hidden);
    cover.onclick=()=>render(true);
    left.onclick=()=>show(false);
    right.onclick=()=>show(true);
    render(false);
  });
  failure.observe(root,{attributes:true,attributeFilter:['data-failed']});
}
