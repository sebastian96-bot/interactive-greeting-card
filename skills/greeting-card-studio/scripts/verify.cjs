async page => {
  const config = /*CONFIG*/null;
  const browser = page.context().browser();
  const checks = [], errors = [];
  const check = (value, label) => {
    if (!value) throw Error(label);
    checks.push(label);
  };
  const ctx = await browser.newContext({viewport:{width:1280,height:800}, hasTouch:true,
    isMobile:true, deviceScaleFactor:1, acceptDownloads:true});
  const p = await ctx.newPage();
  p.setDefaultTimeout(12000);
  p.on('pageerror', e => errors.push(e.name));
  const shot = name => p.screenshot({path:config.directory+'/'+name+'.png',scale:'css'});
  const wait = ms => p.waitForTimeout(ms);
  let url = config.url;
  try {
    if (config.editor) {
      await p.goto(url+'#edit-letter');
      await p.locator('#stationery[open]').waitFor();
      await p.locator('.gc[data-ready]').waitFor();
      await wait(2500);
      await shot('editor');
      const [download] = await Promise.all([p.waitForEvent('download'), p.locator('#le-save').click()]);
      const file = config.directory+'/recipient.html';
      await download.saveAs(file);
      url = new URL('file:///'+file).href;
      checks.push('download');
    }
    await p.setViewportSize({width:390,height:844});
    await p.goto(url+'#edit-letter');
    const seal = p.locator('#gift-seal:enabled');
    await seal.waitFor();
    await wait(420);
    await shot('envelope');
    const box = await seal.boundingBox();
    await p.touchscreen.tap(box.x+box.width/2, box.y+box.height/2);
    await p.locator('#gift-wrap').waitFor({state:'hidden'});
    const f = p.frames().find(frame => frame.url()==='about:srcdoc');
    check(!!f, 'recipient-frame');
    await f.locator('.gc[data-ready]').waitFor();
    await wait(1300);
    check(await f.locator('#gift-wrap').count()===0, 'single-envelope');
    check(await f.locator('#letter-open, #stationery[open], #le-save').evaluateAll(nodes =>
      nodes.every(n => !n.getClientRects().length)), 'read-only');
    check(await f.evaluate(()=>JSON.parse(document.getElementById('letter-state').textContent).recipientView
      && !document.querySelector('#short-share-config,#share-config')), 'recipient-state');
    const open = f.locator('[data-act=open]'), zoom = f.locator('#view-letter');
    const isOpen = async () => (await open.getAttribute('aria-pressed'))==='true';
    check(!await isOpen() && !await zoom.isVisible(), 'front');
    await shot('front');
    for (const [index, probe] of config.probes.entries()) {
      await p.touchscreen.tap(probe.x,probe.y);
      await wait(probe.wait ?? 400);
      await shot('tap-'+index);
      check(await isOpen()===!!probe.open, 'tap-'+index);
      if (probe.wish) check(await f.locator('.gc').getAttribute('data-wish')===probe.wish,'wish-'+probe.wish);
    }
    if (!await isOpen()) await open.tap();
    await wait(2100);
    check(await isOpen(), 'open');
    for (const [w,h] of [[390,844],[320,568],[844,390],[1280,800]]) {
      await p.setViewportSize({width:w,height:h});
      await wait(850);
      const ok = await f.evaluate(()=>Math.abs(window.getGreetingFold(.5).x-innerWidth/2)<5
        && document.documentElement.scrollWidth<=innerWidth);
      check(ok, 'spread-'+w);
      await shot('spread-'+w);
      if (w===1280) continue;
      await zoom.tap();
      const img = f.locator('#stars-picture img');
      await img.waitFor();
      await img.evaluate(node=>node.decode());
      check(await img.evaluate(node => node.naturalWidth>0 && node.getBoundingClientRect().bottom<=innerHeight),'read-'+w);
      await shot('read-'+w);
      if (w===390) {
        const old = await img.evaluate(i=>i.src);
        await f.locator('#switch-sheet').tap();
        await img.evaluate(node=>node.decode());
        check(old!==await img.evaluate(i=>i.src), 'illustration');
        await shot('inside');
      }
      await f.locator('#close-sheet').tap();
    }
    await open.click();
    await wait(1450);
    check(!await isOpen() && !await zoom.isVisible(),'closed');
    await open.click();
    await wait(1750);
    check(await isOpen(), 'reopen');
    await p.locator('#gift-replay').click();
    check(await seal.isVisible(), 'replay');
  } catch (e) {
    errors.push(String(e.message).split('\n')[0].slice(0,160));
    await shot('failed').catch(()=>{});
  } finally {
    await ctx.close();
  }
  return {ok:!errors.length, browser:browser.browserType().name(), checks, errors};
}
