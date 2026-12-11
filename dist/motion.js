// Coordinates are in the original 1024 × 1536 illustration.
async function animateCouple() {
  const canvas = document.querySelector('#coupleMotion');
  const art = document.querySelector('#coupleArt');
  const context = canvas.getContext('2d');
  if (!context) return;
  const gown = new Image();
  gown.src = 'gown.webp';
  await Promise.all([art.decode(), gown.decode()]);
  canvas.width = 800;
  canvas.height = 1200;

  function layer() {
    const buffer = document.createElement('canvas');
    buffer.width = 1024;
    buffer.height = 1536;
    return buffer.getContext('2d');
  }
  const background = layer();
  background.drawImage(art, 0, 0, 1024, 1536);
  // The flowers and their stems are rigid props held in the moving hand.
  const flowers = new Path2D(`M145 210 Q146 203 161 195 Q158 184 181 179
    Q173 147 200 158 Q214 136 226 157 Q240 143 252 161 Q268 147 281 172
    Q290 168 296 175 Q298 180 290 184 Q303 181 309 192 Q316 200 304 214
    Q323 222 317 233 Q316 245 300 246 Q311 260 308 277 Q305 283 286 276
    Q290 290 281 298 Q267 298 255 286 Q245 297 232 282 Q218 286 203 276
    Q185 282 180 273 Q172 278 171 264 Q154 275 149 265 L156 253
    Q141 254 141 246 Q141 236 151 226 Q143 221 142 211 Z`);
  const stems = new Path2D(`M174 323 L216 329 L215 392 Q215 400 201 398
    L182 395 Q167 395 165 388 Q151 389 145 378 Q142 373 149 364 Z`);
  const bouquet = layer();
  bouquet.translate(215,790);
  bouquet.clip(flowers);
  bouquet.drawImage(art,-215,-790,1024,1536);

  // Blend a fully drawn bodice and skirt into the original illustration.
  // The upper arm stays in front of the dress and meets the rotating forearm.
  const cloth = document.createElement('canvas');
  cloth.width = cloth.height = 600;
  const patch = cloth.getContext('2d');
  patch.drawImage(gown, 0, 0, 600, 600);
  patch.globalCompositeOperation = 'destination-in';
  patch.filter = 'blur(7px)';
  patch.fill(new Path2D(`M143 155 L221 146 L243 190 L405 184 L470 211
    L475 494 Q410 551 312 554 L120 498 L114 300 Z`));
  background.drawImage(cloth,100,720);

  // Eye openings are traced in a crop starting at (296, 467).
  const eyes = [
    {outline: 'M36 99 C37 69 58 63 77 72 C98 77 111 100 111 121 Q84 130 56 145 Q36 131 36 99Z', x:85,y:102,rx:22,ry:32,tilt:-.29,top:63,bottom:145,left:30,width:86,bride:true},
    {outline: 'M150 56 C151 29 169 22 184 34 Q204 44 206 79 Q186 83 168 99 Q150 83 150 56Z', x:183,y:67,rx:19,ry:30,tilt:-.33,top:25,bottom:99,left:144,width:68,bride:true},
    {outline: 'M231 70 Q233 37 251 37 Q277 36 280 69 Q281 85 275 95 Q256 91 236 97 Q231 86 231 70Z', x:264,y:73,rx:16,ry:27,tilt:.08,top:32,bottom:98,left:226,width:60,bride:false},
    {outline: 'M320 73 Q324 35 351 35 Q383 32 390 66 Q392 86 380 103 Q355 95 327 100 Q319 91 320 73Z', x:368,y:77,rx:21,ry:30,tilt:.12,top:29,bottom:104,left:315,width:81,bride:false}
  ].map(eye => ({...eye, opening:new Path2D(eye.outline)}));
  function ease(value) {
    const u = Math.max(0, Math.min(1, value));
    return u*u*(3-2*u);
  }
  function drawEyes(seconds) {
    context.save();
    context.translate(296,467);
    for (const eye of eyes) {
      const t = (seconds + (eye.bride ? 0 : .4)) % 7;
      const look = ease((t-1)/.32) - ease((t-4.5)/.45);
      const x = eye.x + (eye.bride ? -11*(1-look) : -16*look);
      const y = eye.y + (eye.bride ? -3 : 2)*look;
      const blinkTime = (seconds + (eye.bride ? 1.2 : 3.3)) % (eye.bride ? 4.7 : 5.6);
      const blink = ease(blinkTime/.09) - ease((blinkTime-.11)/.13);
      context.save();
      context.clip(eye.opening);
      context.fillStyle = '#fff8ec';
      context.fillRect(eye.left,eye.top,eye.width,eye.bottom-eye.top+2);
      context.fillStyle = '#241509';
      context.beginPath();
      context.ellipse(x,y,eye.rx,eye.ry,eye.tilt,0,2*Math.PI);
      context.fill();
      context.fillStyle = '#fffaf3';
      context.beginPath();
      context.ellipse(x-2,y-12,eye.rx*.35,eye.ry*.27,eye.tilt,0,2*Math.PI);
      context.fill();
      if (blink > 0) {
        const edge = eye.top-8 + blink*(eye.bottom-eye.top+17);
        context.fillStyle = '#ffa74b';
        context.strokeStyle = '#311a0b';
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(eye.left,eye.top-10);
        context.lineTo(eye.left,edge-4);
        context.quadraticCurveTo(eye.left+eye.width*.5,edge+5,eye.left+eye.width,edge-9);
        context.lineTo(eye.left+eye.width,eye.top-10);
        context.closePath();
        context.fill();
        context.stroke();
      }
      context.restore();
    }
    context.restore();
  }

  // Draw the sleeve-to-fingertip silhouette once. Only the lower-arm
  // control points rotate, so the elbow stays connected at every angle.
  function drawArm(angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    function turn(x,y) {
      return [70+(x-70)*c-(y-196)*s,196+(x-70)*s+(y-196)*c];
    }
    context.save();
    context.translate(215,790);
    context.save();
    context.translate(70,196);
    context.rotate(angle);
    context.translate(-70,-196);
    context.clip(stems);
    context.drawImage(art,-215,-790,1024,1536);
    context.restore();
    const skin = new Path2D();
    skin.moveTo(61,76);
    skin.quadraticCurveTo(94,68,135,54);
    skin.quadraticCurveTo(111,123,99,167);
    skin.bezierCurveTo(95,181,...turn(100,187),...turn(115,208));
    skin.quadraticCurveTo(...turn(138,244),...turn(159,265));
    skin.bezierCurveTo(...turn(182,277),...turn(215,286),...turn(247,290));
    skin.bezierCurveTo(...turn(255,293),...turn(251,305),...turn(245,308));
    skin.quadraticCurveTo(...turn(249,320),...turn(239,325));
    skin.quadraticCurveTo(...turn(241,339),...turn(218,343));
    skin.bezierCurveTo(...turn(188,348),...turn(160,325),...turn(146,309));
    skin.bezierCurveTo(...turn(103,283),...turn(64,246),...turn(46,218));
    skin.bezierCurveTo(...turn(39,209),39,201,41,188);
    skin.quadraticCurveTo(46,140,61,76);
    skin.closePath();
    const tone = context.createLinearGradient(40,100,180,330);
    tone.addColorStop(0,'#f9a14b');
    tone.addColorStop(.55,'#ffad50');
    tone.addColorStop(1,'#ffac50');
    context.fillStyle=tone;
    context.strokeStyle='#291605';
    context.lineJoin='round';
    context.lineWidth=5;
    context.fill(skin);
    context.stroke(skin);
    context.translate(70,196);
    context.rotate(angle);
    context.translate(-70,-196);
    context.drawImage(bouquet.canvas,-215,-790);
    const fingers = new Path2D('M245 308 Q234 312 218 306 M239 325 Q226 329 211 324');
    context.lineWidth=4;
    context.lineCap='round';
    context.stroke(fingers);
    context.restore();
  }

  const sparkle = new Path2D('M0 -15 Q1 -2 12 0 Q2 1 0 14 Q-1 2 -12 0 Q-2 -1 0 -15Z');
  function drawToothGlint(seconds) {
    const elapsed = (seconds + 5) % 9;
    if (elapsed > .85) return;
    const strength = Math.sin(Math.PI * elapsed / .85);
    context.save();
    context.translate(623,615);
    context.scale(strength,strength);
    context.globalAlpha = strength;
    context.shadowColor = '#edaf32';
    context.shadowBlur = 5;
    context.fillStyle = '#e8b145';
    context.fill(sparkle);
    context.scale(.58,.58);
    context.fillStyle = '#fffbe0';
    context.fill(sparkle);
    context.restore();
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  function draw(now) {
    const phase = (now % 4600) / 4600;
    const angle = -Math.PI / 4 * (1 - Math.cos(phase * 2 * Math.PI)) / 2;
    context.setTransform(canvas.width / 1024, 0, 0, canvas.height / 1536, 0, 0);
    context.drawImage(background.canvas, 0, 0);
    drawArm(angle);
    drawEyes(now / 1000);
    drawToothGlint(now / 1000);
    frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    canvas.hidden = reduced.matches || document.hidden;
    if (!canvas.hidden) draw(performance.now());
  }
  refresh();
  reduced.addEventListener('change',refresh);
  window.addEventListener('hashchange',refresh);
  document.addEventListener('visibilitychange',refresh);
}
animateCouple().catch(() => { document.querySelector('#coupleMotion').hidden = true; });
