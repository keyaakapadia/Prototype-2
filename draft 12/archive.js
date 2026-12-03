'use strict';
const $=s=>document.querySelector(s), field=$('#field'), ctx=field.getContext('2d');
const records=SOM.all(), audio=new Audio(), opening='w-nani-call';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=v=>{const u=clamp(v);return u*u*(3-2*u)};
const sourcePage=name=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(name);
const keys=['place','hour','air','people','sound','senses','feeling','second'];
const names=['Place','Light','Air','Presence','Sound','Touch','Feeling','The second'];
const pigments=['#6f87b8','#889eff','#8492fa','#cf566b','#f3b15d','#e2798e','#df4c60','#ffd89b'];
let memory,parts=[],base,bag=[],side=.38,frame=0,progress=0,enabled=false,audioTicket=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function load(url){return new Promise((ok,fail)=>{const img=new Image();img.crossOrigin='anonymous';img.onload=()=>ok(img);img.onerror=fail;img.src=url})}
function queue(){if(!frame)frame=requestAnimationFrame(draw)}
function resize(){const scale=Math.min(1.65,devicePixelRatio);field.width=Math.round(innerWidth*scale);field.height=Math.round(innerHeight*scale);queue()}
function gaussian(x,y,cx,cy,rx,ry){return Math.exp(-2*((x-cx)**2/rx**2+(y-cy)**2/ry**2))}
// Contours traced on the 600 × 400 opening composition.
const outlines={
  people:[[418,0],[600,0],[600,400],[350,400],[375,371],[381,350],[382,282],[393,257],[404,242],[403,193],[407,183],[471,185],[478,193],[489,286],[501,290],[505,312],[515,297],[515,272],[533,242],[529,217],[511,194],[502,173],[506,153],[492,136],[485,108],[469,92],[457,61],[440,48]],
  senses:[[385,369],[380,310],[383,279],[396,251],[407,244],[411,253],[405,278],[417,299],[441,346],[443,370],[425,379]],
  second:[[408,192],[467,194],[490,347],[438,351],[418,302],[406,275]],
};
function traced(key,w,h){
  const path=outlines[key];if(!path)return null;
  const c=surface(w,h),p=c.getContext('2d');p.scale(w/600,h/400);
  p.beginPath();path.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill();
  return p.getImageData(0,0,w,h).data;
}
function build(img,m,illustration=false){
  const w=Math.min(1000,img.naturalWidth||img.width),h=Math.round(w*(img.naturalHeight||img.height)/(img.naturalWidth||img.width));
  const plate=surface(w,h),c=plate.getContext('2d');c.drawImage(img,0,0,w,h);
  const src=c.getImageData(0,0,w,h).data,rng=SOM.rand(m.seed),hero=m.id===opening;
  const results=[{node:plate,points:[]}];
  for(let k=1;k<keys.length;k++){
    const node=surface(w,h),painter=node.getContext('2d'),pixels=painter.createImageData(w,h),points=[];
    // The original archive's drawings act as exposure masks for the reference photographs.
    const contour=hero&&traced(keys[k],w,h);
    const mask=SOM.paintSource(m,k,w,h).getContext('2d').getImageData(0,0,w,h).data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const j=(y*w+x)*4,u=x/w,v=y/h,r=src[j]/255,g=src[j+1]/255,b=src[j+2]/255;
      const exposure=mask[j+3]/255,light=Math.max(r,g,b);
      let weight=exposure;
      if(hero){
        const road=gaussian(u,v,.42,.67,.62,.23);
        if(k===1)weight=clamp((b-r+.22)*2)*smooth((.62-v)*4);
        if(k===2)weight=smooth((.68-v)*3)*(.12+.8*exposure)*(.45+.55*b);
        if(k===3)weight=contour[j+3]/255;
        if(k===4)weight=road*clamp((r-b+.08)*3)*smooth(light*1.5);
        if(k===5)weight=contour[j+3]/255;
        if(k===6)weight=clamp((b-r+.13)*2)*gaussian(u,v,.43,.46,.7,.68);
        if(k===7)weight=contour[j+3]/255;
      }else{
        if(k===1)weight=Math.max(weight,.7*smooth((light-.5)*3));
        if(k===6)weight=Math.max(weight,.38*(Math.max(r,g,b)-Math.min(r,g,b)));
      }
      const alpha=clamp(weight);
      if(alpha<.018)continue;
      pixels.data[j]=src[j];pixels.data[j+1]=src[j+1];pixels.data[j+2]=src[j+2];pixels.data[j+3]=Math.round(alpha*255);
      if(x%3===0&&y%3===0&&rng()<alpha*.13)points.push({u,v,t:rng(),phase:rng()*6.28,radius:.45+rng()*1.05,accent:rng()>.28});
    }
    painter.putImageData(pixels,0,0);results.push({node,points});
  }
  base=plate;parts=results;
  $('#interpretation').textContent=hero?'I put the avenue and Nani’s window in the same frame. The traffic pulls forward in amber. Her reflection stays caught in the phone.':illustration?'A drawn reconstruction follows the archived details while the reference photograph is unavailable.':'A reference photograph supplies the scene. Light, weather and gestures from the written description determine which parts of the photograph lift away.';
  queue();
}
function draw(now){
  frame=0;if(!base)return;
  const W=innerWidth,H=innerHeight,s=field.width/W;
  ctx.setTransform(s,0,0,s,0,0);ctx.fillStyle='#080909';ctx.fillRect(0,0,W,H);
  const n=keys.length-1,p=progress,t=p*n,open=smooth(p*3.3);
  const cover=Math.max(W/base.width,H/base.height),fit=Math.min(W*.84/base.width,H*.68/base.height);
  const scale=cover+(fit-cover)*open,w=base.width*scale,h=base.height*scale;
  const yaw=(.34+side*1.04)*open,pitch=.31*open,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const depth=Math.min(W*.72,H*.95),cx=W*.5-(memory.id===opening?Math.max(0,w-W)*.26*(1-open):0),centerY=H*(.5-.07*open);
  let z=0;const offsets=[0];
  for(let i=1;i<=n;i++){z+=smooth(t-(n-i))*depth/n;offsets.push(z)}
  function origin(d){return [cx+(d-z/2)*sy,centerY-(d-z/2)*cy*sp]}
  for(const [i,part] of parts.entries()){
    const d=offsets[i],[ox,oy]=origin(d);
    if(i&&d>.3){
      ctx.setTransform(s,0,0,s,0,0);
      for(const star of part.points){
        const f=star.t, travel=d*f;
        const bend=Math.sin(f*Math.PI)*d*.045;
        const phase=star.phase+star.v*12+(reduced.matches?0:now*.00017);
        const x=(star.u-.5)*w+bend*Math.sin(phase),y=(star.v-.5)*h+bend*Math.cos(phase+star.u*8);
        const px=cx+x*cy+(travel-z/2)*sy,py=centerY+y*cp+x*sy*sp-(travel-z/2)*cy*sp;
        ctx.fillStyle=star.accent?pigments[i]:'#b2aab3';ctx.globalAlpha=clamp(d/35)*(.26+.66*f);
        ctx.fillRect(px,py,star.radius,star.radius);
      }
    }
    ctx.setTransform(s*cy,s*sy*sp,0,s*cp,s*ox,s*oy);
    ctx.globalAlpha=i?(.18+.49*(1-p*.45))*clamp(d/18):1-.57*open;
    ctx.drawImage(part.node,-w/2,-h/2,w,h);ctx.globalAlpha=1;
  }
  ctx.setTransform(1,0,0,1,0,0);
  if(p>.001&&!reduced.matches&&!document.hidden)queue();
}
function update(){
  progress=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  const i=progress<.02?0:clamp(8-Math.ceil(progress*7),1,7);
  $('#caption').textContent=progress<.02?memory.whereText:memory.panes[keys[i]];
  $('#stage').textContent=progress<.02?'Whole memory':names[i];
  document.querySelectorAll('#rail button').forEach((b,k)=>b.classList.toggle('active',k<=Math.ceil(progress*7)));
  audio.volume=.26+.42*progress;queue();
}
for(let i=0;i<8;i++){const b=document.createElement('button');b.title=i?names[8-i]:'Whole memory';b.setAttribute('aria-label',b.title);b.onclick=()=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*i/7);$('#rail').append(b)}
function note(open){$('#note').hidden=!open;$('#pull').setAttribute('aria-expanded',open);$('#pull').textContent=open?'Close note −':'Memory note ＋'}
$('#pull').onclick=()=>note($('#note').hidden);
addEventListener('keydown',e=>{if(e.key==='Escape')note(false);if(e.key==='ArrowLeft'||e.key==='ArrowRight'){side=e.key==='ArrowLeft'?-1:1;queue()}});
addEventListener('pointermove',e=>{side=2*e.clientX/innerWidth-1;queue()});
addEventListener('scroll',update,{passive:true});addEventListener('resize',resize);document.addEventListener('visibilitychange',queue);
async function play(){
  const ticket=++audioTicket;
  if(enabled){try{await audio.play()}catch{if(ticket!==audioTicket)return;enabled=false;$('#sound').textContent='Retry sound';$('#sound').setAttribute('aria-pressed','false');return}}
  else audio.pause();
  if(ticket===audioTicket){$('#sound').textContent=enabled?'Sound on':'Sound off';$('#sound').setAttribute('aria-pressed',enabled)}
}
audio.loop=true;audio.preload='none';$('#sound').onclick=()=>{enabled=!enabled;play()};
async function show(m){
  memory=m;base=null;parts=[];side=.38;scrollTo(0,0);note(false);
  const asset=media[m.id],hero=m.id===opening;
  $('h1').textContent=$('#noteTitle').textContent=m.title;
  $('#folio').textContent='Capsule '+String(records.indexOf(m)+1).padStart(2,'0')+' / '+records.length;
  $('#kind').textContent=m.source==='written'?'Archive text · written memory':'From the submitted responses';
  $('#words').textContent=m.source==='written'?[m.panes.place,m.panes.air,m.panes.sound,m.said?'“'+m.said+'”':m.panes.second].join(' · '):[m.a.where,m.a.time,...(m.a.hear||[]),...(m.a.words||[])].filter(Boolean).join(' · ');
  $('#imageSource').textContent=hero?'Photographic reconstruction · generated for this capsule':'Reference photograph ↗';
  if(hero)$('#imageSource').removeAttribute('href');else $('#imageSource').href=sourcePage(asset.photoName);
  $('#soundSource').href=sourcePage(asset.soundName);audio.pause();audio.src=asset.sound;play();update();
  if(hero){const img=await load(OPENING_IMAGE);if(memory===m)build(img,m);return}
  const fallback=surface(720,450),c=fallback.getContext('2d');
  c.fillStyle='#151718';c.fillRect(0,0,720,450);for(let i=0;i<8;i++)c.drawImage(SOM.paintSource(m,i,720,450),0,0);
  build(fallback,m,true);
  const thumb=asset.photo.replace('/commons/','/commons/thumb/')+'/1280px-'+asset.photo.split('/').pop();
  try{const img=await load(thumb).catch(()=>load(asset.photo));if(memory===m)build(img,m)}catch{/* The archive drawing is available offline. */}
}
$('#shuffle').onclick=()=>{if(!bag.length){bag=records.filter(m=>m!==memory);for(let i=bag.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}show(bag.pop())};
resize();show(records.find(m=>m.id===opening));
