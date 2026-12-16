// Called only for recipient downloads; editor previews remain directly editable.
window.packageGreetingCard = function(cardHtml) {
  const assets=GREETING_ENVELOPE_ASSETS;
  const payload=JSON.stringify(cardHtml).replace(/</g,'\\u003c');
  const scriptOpen='<scr'+'ipt', scriptClose='</scr'+'ipt>';
  const bootstrap=assets.js+`
    const html=JSON.parse(document.getElementById('gift-card-payload').textContent);
    const frame=document.getElementById('card');
    const settings=GiftEnvelope.prepare(frame,html);
    const themed=(typeof startStarDelivery==='function' && startStarDelivery(html,settings.style))
      || (typeof startSceneDelivery==='function' && startSceneDelivery(html,settings.style));
    const arrival=themed || startArrival(settings.style);
    if(!themed)arrival.configure(settings);
    frame.onload=arrival.reveal;
    frame.srcdoc=GiftEnvelope.withOpeningSound(html);`;
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>一封寄给你的贺卡</title><style>body{margin:0}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}[hidden]{display:none!important}button{font:inherit;cursor:pointer}'+assets.css+'</style></head><body>'+assets.markup+'<iframe id="card" title="互动贺卡" sandbox="allow-scripts" hidden></iframe>'+scriptOpen+' type="application/json" id="gift-card-payload">'+payload+scriptClose+scriptOpen+'>'+bootstrap+scriptClose+'</body></html>';
};
