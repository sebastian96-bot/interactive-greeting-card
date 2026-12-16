// Shared by editor previews, standalone downloads and the short-link viewer.
function startArrival(hint) {
  const wrap = document.getElementById('gift-wrap');
  const art = document.getElementById('arrival-art').content;
  const arrival = art.getElementById('arrival');
  const letter = art.getElementById('arrival-letter');
  const dust = art.getElementById('arrival-dust');
  const note = art.getElementById('arrival-note');
  const skip = art.getElementById('arrival-skip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const durations = {paper:1250, desk:2200, courier:3150};
  let until = 0, timer, finished = false, delayed = false;
  for (let i = 0; i < 36; i++) {
    const dot = document.createElement('i');
    dot.style.cssText = `left:${(i * 63) % 101}%;top:${(i * 23) % 97}%;--size:${2+i%4}px;animation-delay:-${i * .71}s;animation-duration:${4 + i % 5}s`;
    dust.append(dot);
  }
  function choose(value) {
    const style = Object.prototype.hasOwnProperty.call(durations, value) ? value : 'paper';
    if (wrap.dataset.arrival === style) return;
    wrap.dataset.arrival = style;
    until = performance.now() + durations[style];
  }
  function scene(name) {
    const sky = /向日葵|睡莲/.test(name) ? 'meadow'
      : /星夜小熊|星星分你/.test(name) ? 'stars'
      : /特别行动|1225/.test(name) ? 'noel'
      : /小猫|雪|提灯/.test(name) ? 'winter' : 'paper';
    arrival.dataset.scene = sky;
    const animal = sky === 'stars' || sky === 'noel' ? 'bear' : sky === 'meadow' ? 'rabbit' : 'cat';
    if (wrap.dataset.arrival === 'courier') {
      if (wrap.dataset.postman !== animal) until = performance.now() + durations.courier;
      if (!delayed) note.textContent = {cat:'喵，有一封你的信。',bear:'翻过星星山，把信送给你。',rabbit:'穿过花田，给你送信来啦。'}[animal];
    } else if (!delayed) note.textContent = '有人，给你寄来了一份心意。';
    wrap.dataset.postman = animal;
  }
  choose(hint);
  wrap.prepend(arrival);
  wrap.append(skip);
  wrap.querySelector('.gift-stage').append(letter);
  wrap.classList.add('delivering', 'arriving');
  wrap.hidden = false;
  const slow = setTimeout(() => {
    delayed = true;
    note.textContent = '信还在路上，请稍等片刻…';
    note.classList.add('delayed');
  }, 9500);
  function cleanup() {
    clearTimeout(timer);
    clearTimeout(slow);
    wrap.classList.remove('delivering', 'arriving');
    delete wrap.dataset.arrival;
    delete wrap.dataset.postman;
    letter.remove();
    arrival.remove();
    skip.remove();
  }
  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    const focused = document.activeElement === skip;
    skip.hidden = true;
    GiftEnvelope.loaded();
    wrap.classList.remove('arriving');
    if (focused) document.getElementById('gift-seal').focus({preventScroll:true});
    if (motion.matches) cleanup();
    else timer = setTimeout(cleanup, 760);
  }
  return {
    scene,
    configure({style,name}) {
      // The saved choice also works if a client stripped the URL hint.
      if (style) choose(style);
      if (name || !arrival.dataset.scene) scene(name);
    },
    reveal() {
      clearTimeout(slow);
      const remaining = until - performance.now();
      if (motion.matches || remaining < 80) return finish();
      skip.onclick = finish;
      skip.hidden = false;
      timer = setTimeout(finish, remaining);
    },
    cleanup
  };
}
