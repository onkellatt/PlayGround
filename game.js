(() => {
  const canvas = document.getElementById('game-scene');
  const ctx = canvas.getContext('2d');
  const W = 800, H = 590;
  const hair = document.createElement('canvas'); hair.width = W; hair.height = H;
  const hctx = hair.getContext('2d', { willReadFrequently: true });
  const mask = document.createElement('canvas'); mask.width = W; mask.height = H;
  const mctx = mask.getContext('2d');
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const state = { cash: 85, earned: 0, day: 1, clients: 0, upgrades: {}, tool: 'clippers', strokes: 0, sides: [0,0], pointer: false, last: null, shaved: false, sound: true, toastTimer: 0, customer: 0 };
  const tools = { clippers: { size: 15, label: 'CLIPPER', speed: 1 }, trimmer: { size: 8, label: 'TRIMMER', speed: .82 }, scissors: { size: 10, label: 'SCISSORS', speed: .68 }, razor: { size: 5, label: 'RAZOR', speed: .57 } };
  const names = ['Marcus','DeShawn','Eli','Andre','Miles','Theo','Jordan','Rafael'];
  const requests = ['Low fade','Temple taper','Buzz cut','Classic cut'];
  const customers = [
    { skin:'#b97952', shadow:'#7a4939', hair:'#30251f', shirt:'#527466', initial:'M', budget:[32,48] },
    { skin:'#d7aa83', shadow:'#a67559', hair:'#44342a', shirt:'#5f6b83', initial:'D', budget:[38,54] },
    { skin:'#82543f', shadow:'#57382f', hair:'#29231f', shirt:'#9a6250', initial:'E', budget:[28,44] },
    { skin:'#bd895f', shadow:'#805542', hair:'#302622', shirt:'#6c7655', initial:'A', budget:[40,58] },
    { skin:'#d6b18f', shadow:'#a27c65', hair:'#4b3b32', shirt:'#5e7779', initial:'M', budget:[34,51] },
    { skin:'#965d46', shadow:'#684031', hair:'#27211e', shirt:'#89684e', initial:'T', budget:[36,53] },
    { skin:'#c18d68', shadow:'#805740', hair:'#32251f', shirt:'#586c54', initial:'J', budget:[30,49] },
    { skin:'#e0bd99', shadow:'#a9826b', hair:'#42342b', shirt:'#76617d', initial:'R', budget:[39,56] }
  ];
  let person = customers[0];
  const saved = (() => { try { return JSON.parse(localStorage.getItem('barber-zero-save') || 'null'); } catch { return null; } })();
  if (saved && saved.v === 1) Object.assign(state, { cash: saved.cash ?? 85, earned: saved.earned ?? 0, day: saved.day ?? 1, clients: saved.clients ?? 0, upgrades: saved.upgrades ?? {} });

  function persist(){ localStorage.setItem('barber-zero-save', JSON.stringify({v:1,cash:state.cash,earned:state.earned,day:state.day,clients:state.clients,upgrades:state.upgrades})); }
  function roundedRect(c,x,y,w,h,r){ c.beginPath(); c.roundRect(x,y,w,h,r); }
  function gradient(c,x1,y1,x2,y2,stops){ const g=c.createLinearGradient(x1,y1,x2,y2); stops.forEach(([p,col])=>g.addColorStop(p,col)); return g; }
  function oval(c,x,y,rx,ry,color){ c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill(); }
  function path(c, points, fill, close=true){ c.beginPath(); c.moveTo(points[0][0],points[0][1]); for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]); if(close)c.closePath(); c.fillStyle=fill;c.fill(); }

  function drawGarage(){
    const wall=gradient(ctx,0,0,0,430,[[0,'#677765'],[.56,'#77836d'],[1,'#4e5e4d']]); ctx.fillStyle=wall;ctx.fillRect(0,0,W,430);
    // warm sunlight through the garage door
    const glow=ctx.createRadialGradient(530,165,10,530,165,390);glow.addColorStop(0,'#ead3a344');glow.addColorStop(1,'#ead3a300');ctx.fillStyle=glow;ctx.fillRect(0,0,W,420);
    ctx.fillStyle='#414d40';ctx.fillRect(0,0,W,23);ctx.fillStyle='#9a9e80';ctx.fillRect(0,20,W,5);
    // garage door inset and boards
    roundedRect(ctx,20,43,196,274,4,'#596757');ctx.fill();ctx.strokeStyle='#a5a58b';ctx.lineWidth=3;ctx.stroke();
    for(let i=0;i<6;i++){ ctx.fillStyle=i%2?'#7d8773':'#838b78';ctx.fillRect(29,51+i*42,178,38);ctx.strokeStyle='#5e6a5a';ctx.lineWidth=2;ctx.strokeRect(29,51+i*42,178,38); }
    ctx.fillStyle='#b8ad8d';ctx.fillRect(205,44,12,270);ctx.fillStyle='#e6d6ad';ctx.fillRect(207,49,6,260);
    // small window
    roundedRect(ctx,592,54,143,125,5,'#485748');ctx.fill();ctx.strokeStyle='#d2c49f';ctx.lineWidth=7;ctx.stroke();
    ctx.save(); roundedRect(ctx,599,61,129,111,2,'#d7bd8a');ctx.clip();ctx.fillStyle='#b5c3a2';ctx.fillRect(600,61,128,112);ctx.fillStyle='#dfcf9e';ctx.fillRect(600,61,128,40);ctx.fillStyle='#748566';ctx.fillRect(600,104,128,69);oval(ctx,685,93,22,22,'#f1d893');
    path(ctx,[[600,150],[630,119],[650,148],[679,113],[729,149],[729,180],[600,180]],'#667968');ctx.fillStyle='#46584b';ctx.fillRect(658,60,5,114);ctx.fillRect(600,112,130,5);ctx.restore();
    // shelf with bottles
    ctx.fillStyle='#43392d';ctx.fillRect(566,210,185,10);ctx.fillStyle='#a38662';ctx.fillRect(561,207,195,5);ctx.fillStyle='#544938';ctx.fillRect(579,220,8,91);ctx.fillRect(729,220,8,91);
    const bottles=[['#a35c3c',24],['#d3ba7c',18],['#718071',28],['#bac39c',15]]; let bx=585;
    for(const [col,wide] of bottles){ctx.fillStyle='#403e32';ctx.fillRect(bx,183,wide,24);ctx.fillStyle=col;roundedRect(ctx,bx+2,188,wide-4,17,3,col);ctx.fill();ctx.fillStyle='#ddd0ac';ctx.fillRect(bx+wide*.35,178,wide*.3,9);bx+=wide+13;}
    // wall mirror upgrade
    if(state.upgrades.mirror){ roundedRect(ctx,301,53,157,111,7,'#705e44');ctx.fill();roundedRect(ctx,310,61,139,92,3,gradient(ctx,310,60,445,153,[[0,'#a9c5b7'],[.55,'#cbd2b4'],[1,'#758c7e']]));ctx.fill();ctx.strokeStyle='#e4c990';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#e4c990';ctx.fillRect(377,160,6,28);ctx.fillRect(357,186,46,5); }
    else { ctx.fillStyle='#e6d4ad';ctx.font='500 10px monospace';ctx.textAlign='center';ctx.fillText('FRESH CUTS',397,82);ctx.fillStyle='#d1c5a4';ctx.font='italic 20px Georgia';ctx.fillText('start somewhere.',397,111);ctx.font='8px monospace';ctx.fillText('WALK INS WELCOME · CASH ONLY',397,136); }
    // framed garage sign
    roundedRect(ctx,265,24,239,24,5,'#404a3c');ctx.fill();ctx.fillStyle='#d3c59f';ctx.font='500 9px monospace';ctx.textAlign='center';ctx.fillText('M A R C U S  ·  F R E S H  S T A R T S',384,40);
    // floor boards + rug
    ctx.fillStyle=gradient(ctx,0,334,0,590,[[0,'#75614b'],[1,'#42392e']]);ctx.fillRect(0,334,W,256);
    ctx.strokeStyle='#332f29';ctx.lineWidth=3;for(let y=347;y<590;y+=42){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}for(let x=45;x<W;x+=122){ctx.beginPath();ctx.moveTo(x,335);ctx.lineTo(x-72,590);ctx.stroke();}
    ctx.fillStyle='#ad8860';ctx.globalAlpha=.22;ctx.beginPath();ctx.ellipse(408,480,250,81,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    // plant
    ctx.fillStyle='#7a5a3f';ctx.beginPath();ctx.moveTo(730,303);ctx.lineTo(786,303);ctx.lineTo(779,366);ctx.lineTo(738,366);ctx.closePath();ctx.fill();
    for(let i=0;i<7;i++){const a=-Math.PI*.98+i*.32;ctx.strokeStyle=i%2?'#52694b':'#65774e';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(757,310);ctx.quadraticCurveTo(757+Math.cos(a)*25,260+Math.sin(a)*26,757+Math.cos(a)*43,269+Math.sin(a)*47);ctx.stroke();}
    // work bench
    ctx.fillStyle='#634b37';ctx.fillRect(36,300,146,11);ctx.fillStyle='#8c6b48';ctx.fillRect(34,296,151,7);ctx.fillStyle='#423b30';ctx.fillRect(47,311,8,65);ctx.fillRect(167,311,8,65);
    ctx.fillStyle='#6b6b51';ctx.fillRect(75,267,39,28);ctx.fillStyle='#bd9b69';ctx.fillRect(85,250,19,17);ctx.fillStyle='#4b4c3a';ctx.fillRect(126,280,32,14);ctx.fillStyle='#a96846';ctx.fillRect(131,263,21,17);
    // barber pole
    ctx.fillStyle='#dad2b7';ctx.fillRect(242,125,17,91);ctx.fillStyle='#b9594b';ctx.fillRect(244,134,13,14);ctx.fillStyle='#597a6b';ctx.fillRect(244,156,13,14);ctx.fillStyle='#b9594b';ctx.fillRect(244,178,13,14);ctx.fillStyle='#a99a78';ctx.fillRect(238,119,25,7);ctx.fillRect(238,216,25,7);
    // floor boards shine
    const floorGlow=ctx.createLinearGradient(0,375,0,580);floorGlow.addColorStop(0,'#ffffff0d');floorGlow.addColorStop(1,'#00000022');ctx.fillStyle=floorGlow;ctx.fillRect(0,377,W,213);
  }
  function drawChair(){
    const upgraded=state.upgrades.chair;
    // foot and hydraulic base
    ctx.fillStyle='#252a26';ctx.beginPath();ctx.ellipse(412,493,91,16,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#8e8874';ctx.fillRect(405,426,14,66);ctx.fillStyle='#b5a98e';ctx.fillRect(380,487,64,7);ctx.fillStyle='#575b50';ctx.fillRect(357,490,109,8);
    // footrest
    ctx.fillStyle='#353b35';ctx.beginPath();ctx.ellipse(413,433,69,11,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#9c927a';ctx.fillRect(370,430,85,5);
    // seat silhouette
    ctx.fillStyle=upgraded?'#445d50':'#65483a';ctx.beginPath();ctx.roundRect(349,333,128,111,26);ctx.fill();ctx.fillStyle=upgraded?'#627c68':'#805a43';ctx.beginPath();ctx.roundRect(355,340,116,88,22);ctx.fill();
    ctx.fillStyle=upgraded?'#394f44':'#4d392f';ctx.beginPath();ctx.roundRect(335,361,22,69,8);ctx.fill();ctx.beginPath();ctx.roundRect(469,361,22,69,8);ctx.fill();
    // seat piping
    ctx.strokeStyle=upgraded?'#b59b6c':'#a47b58';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(357,344,112,77,18);ctx.stroke();
    // backrest
    ctx.fillStyle=upgraded?'#40584b':'#634536';ctx.beginPath();ctx.roundRect(331,205,164,188,50);ctx.fill();ctx.fillStyle=upgraded?'#597361':'#80593f';ctx.beginPath();ctx.roundRect(340,212,146,160,43);ctx.fill();
    ctx.strokeStyle=upgraded?'#a6bd88':'#ad805b';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(348,220,130,142,38);ctx.stroke();
    ctx.fillStyle=upgraded?'#3c5145':'#50392f';ctx.beginPath();ctx.roundRect(369,228,88,25,12);ctx.fill();
    // brass accents
    ctx.fillStyle='#c4a774';ctx.fillRect(340,403,4,26);ctx.fillRect(485,403,4,26);
    ctx.fillStyle='#d3bd8f';ctx.beginPath();ctx.ellipse(412,460,35,7,0,0,Math.PI*2);ctx.fill();
  }
  function drawPerson(){
    const p=person;
    // shoulders, torso
    ctx.fillStyle='#232b25';ctx.beginPath();ctx.ellipse(410,383,131,109,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=gradient(ctx,290,330,536,475,[[0,p.shirt],[.6,p.shirt],[1,'#303a37']]);ctx.beginPath();ctx.moveTo(321,348);ctx.quadraticCurveTo(337,321,376,319);ctx.lineTo(391,342);ctx.lineTo(432,342);ctx.lineTo(452,318);ctx.quadraticCurveTo(503,323,516,361);ctx.lineTo(539,460);ctx.quadraticCurveTo(411,499,283,460);ctx.closePath();ctx.fill();
    // shirt collar
    path(ctx,[[376,320],[405,354],[435,320],[421,312],[405,326],[389,311]],'#d2b88d');path(ctx,[[377,320],[401,349],[391,389],[367,347]],'#e0cba6');path(ctx,[[434,320],[409,349],[419,389],[444,347]],'#c5ad89');
    // neck
    ctx.fillStyle=p.shadow;ctx.beginPath();ctx.roundRect(374,282,66,74,20);ctx.fill();ctx.fillStyle=gradient(ctx,380,287,437,325,[[0,p.skin],[.7,p.skin],[1,p.shadow]]);ctx.beginPath();ctx.roundRect(379,274,56,66,17);ctx.fill();
    // ears
    oval(ctx,319,222,21,32,p.shadow);oval(ctx,320,220,15,25,p.skin);oval(ctx,488,222,21,32,p.shadow);oval(ctx,487,220,15,25,p.skin);
    // face shape
    ctx.fillStyle=gradient(ctx,322,151,493,325,[[0,'#e1bd92'],[.45,p.skin],[1,p.shadow]]);
    ctx.beginPath();ctx.moveTo(326,200);ctx.quadraticCurveTo(327,143,404,138);ctx.quadraticCurveTo(484,142,482,207);ctx.lineTo(473,270);ctx.quadraticCurveTo(455,318,405,327);ctx.quadraticCurveTo(352,319,335,273);ctx.closePath();ctx.fill();
    // soft highlights and smile detail
    ctx.globalAlpha=.23;oval(ctx,363,236,14,28,'#efc59c');oval(ctx,445,230,12,24,'#edc497');ctx.globalAlpha=1;
    // brows
    ctx.strokeStyle='#443229';ctx.lineCap='round';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(350,205);ctx.quadraticCurveTo(368,195,384,203);ctx.moveTo(426,203);ctx.quadraticCurveTo(444,195,461,204);ctx.stroke();
    // eyes
    oval(ctx,368,217,5,4,'#382923');oval(ctx,443,217,5,4,'#382923');oval(ctx,369,216,1.3,1.3,'#fff0d3');oval(ctx,444,216,1.3,1.3,'#fff0d3');
    // nose
    ctx.strokeStyle=p.shadow;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(405,218);ctx.quadraticCurveTo(400,242,396,251);ctx.quadraticCurveTo(405,258,413,252);ctx.stroke();
    // beard / neat stubble
    ctx.globalAlpha=.38;ctx.strokeStyle='#493329';ctx.lineWidth=1.1;for(let i=0;i<36;i++){const x=351+(i%12)*9,y=272+Math.floor(i/12)*7+(i%2)*2;if(y<302 && Math.abs(x-405)>17){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-1,y+3);ctx.stroke();}}ctx.globalAlpha=1;
    ctx.strokeStyle='#754c3a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(385,278);ctx.quadraticCurveTo(405,289,426,277);ctx.stroke();
    ctx.strokeStyle='#5f3d30';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(386,292);ctx.quadraticCurveTo(405,298,423,291);ctx.stroke();
    // ears inner accents
    ctx.strokeStyle='#754936';ctx.lineWidth=2;ctx.beginPath();ctx.arc(319,220,7,-1.2,1.25);ctx.stroke();ctx.beginPath();ctx.arc(488,220,7,1.9,4.35);ctx.stroke();
  }
  function headClip(c){ c.beginPath();c.moveTo(326,200);c.quadraticCurveTo(327,143,404,138);c.quadraticCurveTo(484,142,482,207);c.lineTo(473,270);c.quadraticCurveTo(455,318,405,327);c.quadraticCurveTo(352,319,335,273);c.closePath(); }
  function hairCap(c,fill){ c.beginPath();c.moveTo(326,222);c.quadraticCurveTo(314,163,349,126);c.quadraticCurveTo(376,96,411,104);c.quadraticCurveTo(467,99,488,150);c.quadraticCurveTo(500,182,482,226);c.quadraticCurveTo(467,205,454,194);c.quadraticCurveTo(429,178,408,180);c.quadraticCurveTo(377,176,352,194);c.quadraticCurveTo(339,206,326,222);c.closePath();c.fillStyle=fill;c.fill(); }
  function initHair(){
    hctx.clearRect(0,0,W,H);hctx.save();headClip(hctx);hctx.clip();
    // short underneath cut, visible through every swipe
    const base=gradient(hctx,330,190,485,292,[[0,'#40352d'],[.45,'#65513e'],[1,'#3b3028']]);hctx.fillStyle=base;hctx.fillRect(320,135,180,185);
    // meticulous, very short buzz texture across the scalp
    for(let y=193;y<303;y+=6){for(let x=332+(Math.floor(y/6)%2)*3;x<481;x+=6){ if(((x*13+y*7)%7)!==0){hctx.fillStyle=((x+y)%3===0)?'#d5b08466':'#342a2470';hctx.fillRect(x,y,1.4,1.4);} }}
    hctx.restore();
    // long top and side panels
    hctx.save();hairCap(hctx,gradient(hctx,365,113,448,237,[[0,'#29231f'],[.46,person.hair],[1,'#211d1a']]));
    // curl texture, flowing tapered strokes
    let seed=709;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    hctx.save();hairCap(hctx,'#000');hctx.clip();
    for(let i=0;i<420;i++){const x=327+rand()*159, y=112+rand()*110;hctx.beginPath();hctx.moveTo(x,y);hctx.bezierCurveTo(x+(rand()-.5)*12,y+7,x+(rand()-.5)*16,y+17,x+(rand()-.5)*12,y+26);hctx.strokeStyle=rand()>.42?'#826c526d':'#120f0e70';hctx.lineWidth=.6+rand()*1.7;hctx.stroke();}
    // upper sheen
    hctx.globalAlpha=.17;hctx.strokeStyle='#d4b68f';hctx.lineWidth=6;hctx.beginPath();hctx.moveTo(355,145);hctx.quadraticCurveTo(386,115,430,120);hctx.stroke();hctx.restore();
    // temple and side hair, tidy natural outline
    hctx.fillStyle='#29221d';hctx.beginPath();hctx.moveTo(331,203);hctx.quadraticCurveTo(338,185,354,184);hctx.lineTo(354,246);hctx.quadraticCurveTo(345,258,338,267);hctx.lineTo(329,245);hctx.closePath();hctx.fill();
    hctx.beginPath();hctx.moveTo(479,199);hctx.quadraticCurveTo(469,185,455,184);hctx.lineTo(455,244);hctx.quadraticCurveTo(464,257,472,267);hctx.lineTo(481,244);hctx.closePath();hctx.fill();
    hctx.restore();
    // build hair target mask (shape considered for shave percentage)
    mctx.clearRect(0,0,W,H);mctx.save();hairCap(mctx,'#fff');mctx.fill();mctx.fillStyle='#fff';mctx.beginPath();mctx.moveTo(332,202);mctx.quadraticCurveTo(340,184,354,184);mctx.lineTo(354,244);mctx.lineTo(339,262);mctx.closePath();mctx.fill();mctx.beginPath();mctx.moveTo(478,202);mctx.quadraticCurveTo(469,184,455,184);mctx.lineTo(455,244);mctx.lineTo(471,262);mctx.closePath();mctx.fill();mctx.restore();
    updateReadout();
  }
  function drawScene(){
    const scale=canvas.width/W;ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);
    drawGarage(); drawChair(); drawPerson();
    // hair is a real alpha-masked canvas; erased pixels reveal the underlying short cut
    ctx.drawImage(hair,0,0);
    // soft painterly shine on head and ambient vignette
    const vignette=ctx.createRadialGradient(405,276,150,405,279,480);vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#10150f48');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
    // frame polish and tiny animated dust
    ctx.fillStyle='#f8efcf18';for(let i=0;i<15;i++){const xx=(i*173+31)%W, yy=(i*89+45)%H;if(i%3===0)ctx.fillRect(xx,yy,1,1);}
  }
  function resize(){const rect=canvas.getBoundingClientRect();const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.width/(W/H)*dpr);drawScene();}
  function strokeHair(x,y,from){
    const t=tools[state.tool], base=t.size*(state.upgrades.clippers?1.12:1);
    hctx.save();hctx.globalCompositeOperation='destination-out';hctx.lineCap='round';hctx.lineJoin='round';hctx.lineWidth=base*2;
    hctx.beginPath();hctx.moveTo(from?from.x:x,from?from.y:y);hctx.lineTo(x,y);hctx.stroke();hctx.restore();
    state.strokes++;
  }
  function getPoint(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
  function isHair(p){return p.x>317&&p.x<495&&p.y>97&&p.y<275;}
  canvas.addEventListener('pointerdown', e=>{const p=getPoint(e);if(!isHair(p))return;state.pointer=true;state.last=p;canvas.setPointerCapture(e.pointerId);strokeHair(p.x,p.y,null);$('#scene-hint').classList.add('gone');soundStroke(true);drawScene();updateProgress();});
  canvas.addEventListener('pointermove', e=>{if(!state.pointer)return;const p=getPoint(e);strokeHair(p.x,p.y,state.last);state.last=p;drawScene();updateProgress();});
  const stopStroke=()=>{if(state.pointer){state.pointer=false;state.last=null;soundStroke(false);}};
  canvas.addEventListener('pointerup',stopStroke);canvas.addEventListener('pointercancel',stopStroke);canvas.addEventListener('lostpointercapture',stopStroke);
  let audio=null, noiseNode=null;
  function soundStroke(start){if(!state.sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();if(start){if(noiseNode)return;const buffer=audio.createBuffer(1,audio.sampleRate*.65,audio.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.11;noiseNode=audio.createBufferSource();noiseNode.buffer=buffer;noiseNode.loop=true;const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=state.tool==='clippers'?740:1450;const gain=audio.createGain();gain.gain.value=state.tool==='clippers'?.027:.018;noiseNode.connect(filter).connect(gain).connect(audio.destination);noiseNode.start();}else if(noiseNode){noiseNode.stop();noiseNode=null;}}catch{}}
  function scanCoverage(x1,x2,y1,y2){const data=hctx.getImageData(x1,y1,x2-x1,y2-y1).data;let total=0,clear=0;for(let i=3;i<data.length;i+=16){total++;if(data[i]<60)clear++;}return total?clear/total:0;}
  function updateProgress(){const target=mctx.getImageData(0,0,W,H).data, current=hctx.getImageData(0,0,W,H).data;let total=0,removed=0;for(let i=3;i<target.length;i+=32){if(target[i]>0){total++;if(current[i]<80)removed++;}}const pct=Math.min(100,Math.round(removed/Math.max(1,total)*100));$('#progress-value').textContent=pct+'%';$('#progress-bar').style.width=pct+'%';
    const left=scanCoverage(328,372,186,260),right=scanCoverage(438,482,186,260),top=scanCoverage(360,447,108,178);state.sides=[left,right];
    if(pct>2){const precision=Math.round(Math.min(99,Math.max(22,52+left*15+right*15+top*9-Math.abs(left-right)*24)));const symmetry=Math.round(Math.max(14,99-Math.abs(left-right)*105));$('#precision-value').textContent=precision+'%';$('#symmetry-value').textContent=symmetry+'%';}
    $('#finish-cut').disabled=pct<42;$('#mood-title').textContent=pct>42?'Looking sharp already.':'First impressions.';$('#mood-copy').textContent=pct>42?'Marcus likes where this is going.':'Marcus is ready for a fresh start.';$('#mood-chip').innerHTML=pct>42?'<i></i> FEELING GOOD':'<i></i> WAITING';$('#mood-face').textContent=pct>42?'☺':'◡';
    state.shaved=pct>=42;
  }
  function updateReadout(){const label=tools[state.tool].label;$('#tool-readout').textContent=label+' · '+(state.upgrades.clippers?'PRO':'BASIC');}
  function selectTool(name){state.tool=name;$$('.tool').forEach(b=>{b.classList.toggle('active',b.dataset.tool===name);b.setAttribute('aria-pressed',b.dataset.tool===name?'true':'false');});updateReadout();}
  $$('.tool').forEach(b=>b.addEventListener('click',()=>selectTool(b.dataset.tool)));
  function moneyUI(){ $('#cash-value').textContent=Math.floor(state.cash).toLocaleString('en-US');$('#week-earned').textContent='$'+state.earned.toLocaleString('en-US');$('#day-count').textContent=String(state.day).padStart(2,'0');$('#cash-change').textContent='';$('#upgrade-count').textContent=Object.values(state.upgrades).filter(Boolean).length+' / 3';$('.cash-line i').style.width=Math.min(100,Math.max(10,state.cash/5))+'%';
    $$('.upgrade-item').forEach(b=>{const owned=state.upgrades[b.dataset.upgrade];b.classList.toggle('owned',!!owned);const price=b.querySelector('.upgrade-price');price.innerHTML=owned?'OWNED':'$'+b.dataset.cost+' <b>↗</b>';});
    const milestone=$('.upgrade-foot span:last-child');milestone.innerHTML=state.cash>=500?'UNLOCKED — CLAIM YOUR UNIT':'STORAGE UNIT <b>· $500</b>';
  }
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove('show'),2100);}
  function buyUpgrade(key,cost){if(state.upgrades[key])return;if(state.cash<cost){toast('Not enough cash yet — keep cutting.');return;}state.cash-=cost;state.upgrades[key]=true;moneyUI();persist();drawScene();toast(({clippers:'Pro clippers in the kit. Cleaner work, bigger tips.',mirror:'A proper mirror. This garage is taking shape.',chair:'New chair installed. Clients feel the difference.'})[key]);if(key==='clippers'){ $('.tool-condition').innerHTML='PRO KIT <i>·</i> READY';}}
  $$('.upgrade-item').forEach(b=>b.addEventListener('click',()=>buyUpgrade(b.dataset.upgrade,+b.dataset.cost)));
  function finishCut(){if($('#finish-cut').disabled)return;const left=state.sides[0],right=state.sides[1],top=scanCoverage(360,447,108,178);const precision=Math.round(Math.min(99,Math.max(22,52+left*15+right*15+top*9-Math.abs(left-right)*24)));const symmetry=Math.round(Math.max(14,99-Math.abs(left-right)*105));const quality=Math.round(precision*.62+symmetry*.38);const budget=person.budget;const upgradeBonus=(state.upgrades.clippers?8:0)+(state.upgrades.mirror?5:0)+(state.upgrades.chair?10:0);const pay=Math.round(budget[0]+(budget[1]-budget[0])*(quality/100)*.7+upgradeBonus+(quality>86?8:quality>68?4:0));state.cash+=pay;state.earned+=pay;state.clients++;state.day=1+Math.floor(state.clients/3);$('#result-quality').textContent=quality+'%';$('#result-payment').textContent='$'+pay;$('#result-title').textContent=quality>=84?'That’s a clean fade.':quality>=66?'Looking sharp.':'A good first cut.';$('#result-description').textContent=quality>=82?personName()+' loves the cut — word will get around.':quality>=62?personName()+' leaves looking fresh. Nice work.':personName()+' appreciates the new look. Keep practicing.';$('#result-stamp').textContent=quality>=80?'✦':'✳';$('#result-modal').classList.remove('hidden');$('#cash-change').textContent='+$'+pay;moneyUI();persist();}
  function personName(){return names[state.customer%names.length];}
  $('#finish-cut').addEventListener('click',finishCut);
  $('#next-client').addEventListener('click',()=>{ $('#result-modal').classList.add('hidden');state.customer++;person=customers[state.customer%customers.length];$('#client-count').textContent='';$('.client-count b').textContent=personName();$('.client-avatar').textContent=person.initial;$('.request-style h2').textContent=requests[state.customer%requests.length];$('.request-style p').textContent=['Keep the top. Clean up the sides.','A neat outline, nothing too high.','Short, even, and low maintenance.','Leave some length. Keep it classic.'][state.customer%4];const payout=person.budget;$('#payout-value').textContent='$'+payout[0]+' — $'+payout[1];state.strokes=0;state.shaved=false;initHair();drawScene();updateProgress();$('#scene-hint').classList.remove('gone');$('#cash-change').textContent='';});
  $('#sound-toggle').addEventListener('click',()=>{state.sound=!state.sound;$('#sound-icon').textContent=state.sound?'♪':'×';$('.sound-label').textContent=state.sound?'SOUND ON':'SOUND OFF';if(!state.sound&&noiseNode){noiseNode.stop();noiseNode=null;}if(state.sound)toast('ASMR sound is on.');});
  // Saved upgrades are re-applied visually. A reset is intentionally not exposed in the live HUD.
  if(saved&&saved.v===1&&state.clients){state.customer=state.clients;person=customers[state.customer%customers.length];$('.client-count b').textContent=personName();$('.client-avatar').textContent=person.initial;$('.request-style h2').textContent=requests[state.customer%requests.length];$('.request-style p').textContent=['Keep the top. Clean up the sides.','A neat outline, nothing too high.','Short, even, and low maintenance.','Leave some length. Keep it classic.'][state.customer%4];$('#payout-value').textContent='$'+person.budget[0]+' — $'+person.budget[1];}
  function init(){moneyUI();if(state.upgrades.clippers) $('.tool-condition').innerHTML='PRO KIT <i>·</i> READY';initHair();resize();updateProgress();window.addEventListener('resize',resize);}
  init();
})();
