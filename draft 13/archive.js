'use strict';
const byId = id => document.getElementById(id);
const field = byId('field'), brush = field.getContext('2d');
const records = SOM.all(), audio = new Audio();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, low=0, high=1) => Math.max(low,Math.min(high,value));
function smooth(value) { const u=clamp(value);return u*u*(3-2*u); }

let scene, memory, assets, bag=[], progress=0, turn=.45, drawnTurn=.45, frame=0;
let enabled=false, playback=0, chosen=-1, drag=null, lastDraw=0;
let stageWidth=1,stageHeight=1,pixelRatio=1;
const PW=Paper.width, PH=Paper.height, mount=34;

function requestDraw() { if(!frame) frame=requestAnimationFrame(render); }
function resize() {
  const rect=field.getBoundingClientRect();
  stageWidth=Math.max(1,rect.width);stageHeight=Math.max(1,rect.height);
  pixelRatio=Math.min(devicePixelRatio||1,1.7);
  field.width=Math.round(stageWidth*pixelRatio);field.height=Math.round(stageHeight*pixelRatio);
  requestDraw();
}
function makeCase() {
  const box=document.createElement('canvas'); box.width=PW+mount*2;box.height=PH+mount*2;
  const c=box.getContext('2d'), w=box.width,h=box.height;
  function bevel(from,to,colors) {
    const outer=[[from,from],[w-from,from],[w-from,h-from],[from,h-from]];
    const inner=[[to,to],[w-to,to],[w-to,h-to],[to,h-to]];
    for(let i=0;i<4;i++){
      const next=(i+1)%4;
      c.beginPath();c.moveTo(...outer[i]);c.lineTo(...outer[next]);c.lineTo(...inner[next]);c.lineTo(...inner[i]);c.closePath();
      c.fillStyle=colors[i];c.fill();
    }
  }
  bevel(0,2,['#9a9b90','#525952','#353d39','#94988d']);
  bevel(2,24,['#555b55','#50554f','#4e544e','#5b615a']);
  bevel(24,27,['#343b36','#464c44','#7f8478','#41473f']);
  bevel(27,mount+1,['#1e2726','#303a38','#616c63','#283332']);
  const rand=SOM.rand(927);
  c.globalCompositeOperation='source-atop';c.fillStyle='rgba(247,241,221,.12)';
  for(let i=0;i<12000;i++)c.fillRect(rand()*w,rand()*h,1.4,.65);
  return box;
}
const box=makeCase();

function render(now) {
  frame=0;
  if(!scene)return;
  const p=progress,open=smooth(p/.52);
  const animating=!reduced.matches&&!document.hidden;
  if(animating && p>.005 && now-lastDraw<27){requestDraw();return}
  lastDraw=now;
  drawnTurn=animating?drawnTurn+(turn-drawnTurn)*.28:turn;
  const count=scene.layers.length, gaps=count-1;
  const fit=Math.min(stageWidth*.90/(PW+2*mount),stageHeight*.86/(PH+2*mount));
  const scale=fit*(1-.25*open), w=PW*scale,h=PH*scale;
  const yaw=(.48+drawnTurn*.86)*open, tilt=.20*open;
  const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(tilt),sp=Math.sin(tilt);
  const depth=Math.min(stageWidth*.59,stageHeight*1.18);
  const offset=[0];
  for(let i=1;i<count;i++) offset.push(offset[i-1]+depth/gaps*smooth(p*gaps-(gaps-i)));
  const total=offset[gaps], pivot=total*.45+offset[scene.focus]*.13;
  const cx=stageWidth*.5,cy=stageHeight*.50;
  brush.setTransform(1,0,0,1,0,0);brush.clearRect(0,0,field.width,field.height);
  function projectPlane(d) {
    brush.setTransform(pixelRatio*co,pixelRatio*si*sp,0,pixelRatio*cp,
      pixelRatio*(cx+(d-pivot)*si),pixelRatio*(cy-(d-pivot)*co*sp));
  }
  projectPlane(0);
  const rim=mount*scale;
  brush.shadowColor='rgba(33,35,28,.35)';brush.shadowBlur=Math.max(4,scale*17)*pixelRatio;
  brush.shadowOffsetX=3*scale*pixelRatio;brush.shadowOffsetY=10*scale*pixelRatio;
  brush.fillStyle='#343b35';brush.fillRect(-w/2-rim,-h/2-rim,w+rim*2,h+rim*2);
  brush.shadowColor='transparent';brush.shadowBlur=0;brush.shadowOffsetX=0;brush.shadowOffsetY=0;
  for(const [i,layer] of scene.layers.entries()){
    const d=offset[i];
    if(i && p>.006 && d>1){
      brush.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      brush.fillStyle=layer.color;brush.globalAlpha=.55*smooth(d/24);
      for(const point of layer.points){
        const f=point.t,z=d*f,slack=Math.sin(f*Math.PI)*Math.min(d*.032,9);
        const a=point.phase+point.y*9+(reduced.matches?0:now*.00013);
        const x=point.x*w+slack*Math.sin(a),y=point.y*h+slack*Math.cos(a);
        const sx=cx+x*co+(z-pivot)*si,sy=cy+y*cp+x*si*sp-(z-pivot)*co*sp;
        brush.fillRect(sx,sy,point.size,point.size);
      }
      brush.globalAlpha=1;
    }
    projectPlane(d);
    if(layer.shadow){
      const gap=d-offset[i-1];
      brush.globalAlpha=.49*(1-smooth(gap/28));
      brush.drawImage(layer.shadow,-w/2,-h/2,w,h);
    }
    brush.globalAlpha=1;
    brush.drawImage(layer.node,-w/2,-h/2,w,h);
    if(i===0 && p>0)brush.drawImage(box,-w/2-rim,-h/2-rim,w+rim*2,h+rim*2);
  }
  if(p<.04){
    projectPlane(0);brush.globalAlpha=1-smooth(p/.04);
    brush.drawImage(box,-w/2-rim,-h/2-rim,w+rim*2,h+rim*2);brush.globalAlpha=1;
  }
  byId('poster').hidden=true;
  byId('status').hidden=true;
  if(animating && (p>.006||Math.abs(turn-drawnTurn)>.002))requestDraw();
}

function scrollHeight(){return Math.max(1,document.documentElement.scrollHeight-innerHeight)}
function update(){
  progress=clamp(scrollY/scrollHeight());
  if(!scene)return;
  const gaps=scene.layers.length-1;
  const step=progress<.008?0:clamp(Math.ceil(progress*gaps-.00001),1,gaps);
  if(step!==chosen){
    chosen=step;
    const current=scene.layers[scene.layers.length-step];
    byId('stage').textContent=step?current.label:'Whole memory';
    byId('caption').textContent=step?current.caption:[memory.whereText,memory.year].filter(Boolean).join(' · ');
    Array.from(byId('rail').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)));
  }
  audio.volume=.26+.39*progress;requestDraw();
}
function makeRail(){
  const rail=byId('rail');
  rail.replaceChildren();
  scene.layers.forEach((_,i)=>{
    const b=document.createElement('button'),label=i?scene.layers[scene.layers.length-i].label:'Whole memory';
    b.title=label;b.setAttribute('aria-label',label);
    b.onclick=()=>scrollTo(0,Math.floor(scrollHeight()*i/(scene.layers.length-1)));
    rail.append(b);
  });
}
async function play(){
  const ticket=++playback,button=byId('sound');
  if(enabled){
    try{await audio.play()}catch{if(ticket===playback){enabled=false;button.textContent='Retry sound';button.setAttribute('aria-pressed','false')}return}
  } else audio.pause();
  if(ticket===playback){button.textContent=enabled?'Sound on':'Sound off';button.setAttribute('aria-pressed',String(enabled))}
}
audio.loop=true;audio.preload='none';
byId('sound').onclick=()=>{enabled=!enabled;play()};
byId('pull').onclick=()=>byId('note').showModal();
byId('note').addEventListener('click',event=>{if(event.target===byId('note')){
  const r=byId('note').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)byId('note').close();
}});
function show(m){
  memory=m;chosen=-1;progress=0;turn=.45;drawnTurn=.45;drag=null;
  if(byId('note').open)byId('note').close();
  scene=Paper.build(m,assets);
  byId('title').textContent=byId('note-title').textContent=m.title;
  byId('folio').textContent='Memory '+String(records.indexOf(m)+1).padStart(2,'0')+' / '+records.length;
  byId('kind').textContent=m.source==='written'?'Written memory':'Submitted memory';
  byId('words').textContent=[m.panes.place,m.panes.people,m.panes.sound].filter(Boolean).join(' · ');
  byId('quote').hidden=!m.said;byId('quote').textContent=m.said?'“'+m.said+'”':'';
  byId('interpretation').textContent=m.id==='w-nani-call'?'The caller stands in the blue light of the avenue. Wind catches her scarf. I placed Nani in a single lit window so the two ends of the call could share a frame.':
    'I kept the people in black and used '+m.feeling.toLowerCase()+' to choose the light behind them. The surrounding cuts draw on the place, weather and sounds in this memory.';
  field.setAttribute('aria-label',m.title+'. Black paper silhouettes surrounded by illuminated cutouts. Scroll to separate the layers. Move sideways or use the arrow keys to turn.');
  const recording=RECORDINGS[m.id];
  audio.pause();byId('sound').disabled=!recording;byId('source').hidden=!recording;
  if(recording){audio.src=recording.url;byId('source').href='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(recording.file);byId('source').textContent=recording.file.replace(/\.og[g a]$/i,'')+' · Field recording ↗';play()}
  else {enabled=false;audio.removeAttribute('src');play()}
  makeRail();scrollTo(0,0);update();
}
byId('shuffle').onclick=()=>{
  if(!assets)return;
  if(!bag.length){
    bag=records.filter(r=>r!==memory);
    for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  }
  show(bag.pop());
};
field.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,turn};field.setPointerCapture(e.pointerId)});
field.addEventListener('pointermove',e=>{
  if(drag && e.pointerId===drag.id)turn=clamp(drag.turn+3*(e.clientX-drag.x)/stageWidth,-1,1);
  else if(e.pointerType==='mouse')turn=clamp(2*(e.clientX-field.getBoundingClientRect().left)/stageWidth-1,-1,1);
  requestDraw();
});
field.addEventListener('lostpointercapture',()=>{drag=null});
addEventListener('keydown',e=>{
  if(byId('note').open)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){turn=e.key==='ArrowLeft'?-1:1;requestDraw()}
});
addEventListener('scroll',update,{passive:true});
const observer=new ResizeObserver(resize);observer.observe(field);
document.addEventListener('visibilitychange',requestDraw);
resize();
Paper.artwork.then(loaded=>{
  assets=loaded;show(records.find(m=>m.id==='w-nani-call')||records[0]);
}).catch(error=>{console.error(error);byId('status').hidden=false;byId('status').textContent='The paper artwork could not open. Reload this page to try again.'});
