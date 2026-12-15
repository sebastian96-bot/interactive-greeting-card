// Hinged wings share one painted texture. The flight lives in cover coordinates,
// so a resize or a change in the viewing angle keeps the feet on the flower.
import * as THREE from 'three';

function wingPaint() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const wing = new Path2D('M4 132 Q47 54 197 10 C269 -8 229 103 163 140 C211 182 128 250 88 237 Q32 223 4 132Z');
  const ink = ctx.createRadialGradient(87, 105, 8, 110, 114, 122);
  for (const [t, color] of [[0,'#a7edff'],[.37,'#54b9ef'],[.72,'#3165ce'],[1,'#182b65']]) ink.addColorStop(t,color);
  ctx.fillStyle = ink;
  ctx.fill(wing);
  ctx.clip(wing);
  ctx.strokeStyle = '#202e56';
  ctx.lineWidth = 17;
  ctx.stroke(wing);
  ctx.lineWidth = 3;
  for (const [x,y] of [[193,18],[223,45],[210,89],[162,138],[153,194],[110,232],[66,217]]) {
    ctx.strokeStyle = '#162a657a';
    ctx.beginPath();
    ctx.moveTo(5,133);
    ctx.quadraticCurveTo(x*.54, 125 + (y-125)*.23, x, y);
    ctx.stroke();
    ctx.fillStyle = '#fff6d6';
    ctx.beginPath();
    ctx.ellipse(x*.94,y*.88+16,6,3.5,-.7,0,Math.PI*2);
    ctx.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function makeButterfly(def, cover, own, reduced, status) {
  const spec = def.live.butterfly;
  const curve = points => new THREE.CubicBezierCurve(...points.map(([x,y]) => new THREE.Vector2(x,y)));
  const incoming = curve(spec.approach), outgoing = curve(spec.departure);
  const group = new THREE.Group();
  group.visible = false;
  const bug = new THREE.Group();
  group.add(bug);
  const map = wingPaint();
  const plane = new THREE.PlaneGeometry(86, 88).translate(43,0,0);
  const paint = new THREE.MeshBasicMaterial({map, side:THREE.DoubleSide, transparent:true, depthWrite:false});
  const body = new THREE.SphereGeometry(1,12,8);
  const indigo = new THREE.MeshBasicMaterial({color:0x1b2543, transparent:true});
  const shade = new THREE.MeshBasicMaterial({color:0x462125, transparent:true, depthWrite:false});
  own.push(map, plane, paint, body, indigo, shade);
  const wings = [-1,1].map(side => {
    const wing = new THREE.Mesh(plane,paint);
    wing.scale.x = side;
    bug.add(wing);
    return wing;
  });
  const thorax = new THREE.Mesh(body, indigo);
  thorax.scale.set(4,30,4);
  bug.add(thorax);
  const shadow = new THREE.Mesh(body,shade);
  shadow.scale.set(52,25,1);
  group.add(shadow);
  const pos = new THREE.Vector2();
  let since = null, perched = false;
  function stop() {
    if (since === null) return;
    since = null;
    group.visible = perched = false;
    status(null);
  }
  function step(t) {
    if (since === null) return;
    const age = t-since, end = reduced ? 2.5 : 5.6;
    if (age >= end) return stop();
    const land = reduced ? 1 : Math.min(1,age/2);
    const leave = reduced ? 0 : Math.max(0,(age-3.8)/1.8);
    if (!perched && land === 1) {
      perched = true;
      status('perched',spec.blessing);
    }
    if (leave > 0) outgoing.getPoint(leave*leave,pos);
    else incoming.getPoint(1-(1-land)**2,pos);
    const flight = 1-land+leave;
    const flutter = reduced ? 0 : Math.sin(age*29)*flight;
    const height = 8+flight*85;
    const unit = cover.uSize.value.y/def.h;
    group.visible = true;
    group.scale.setScalar(unit);
    group.position.set(pos.x*unit, (def.h/2-pos.y+flutter*13)*unit,
      cover.uZ0.value+cover.uThick.value+3*unit);
    bug.position.z = height;
    bug.rotation.z = -.48 + (1-land)*1.55 - leave*.6;
    shadow.position.set(-height*.38,-height*.32,0);
    const opacity = Math.min(1,age*5,(end-age)*3);
    shade.opacity = .23*(1-flight)*opacity;
    indigo.opacity = paint.opacity = opacity;
    const beat = reduced ? .32 : .46+.28*Math.sin(age*4)+.43*flight+.60*flutter;
    wings[0].rotation.y = beat;
    wings[1].rotation.y = -beat;
  }
  return {group, step, stop, start(t) {
    if (since !== null) return false;
    since = t;
    return true;
  }};
}
