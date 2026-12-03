'use strict';
const records = SOM.all();
const $ = selector => document.querySelector(selector);
const volume = $('#volume'), player = new Audio();
player.loop = true;
let memory, layers = [], surfaces = [], side = 0, frame = 0, bag = [], soundOn = false, playback = 0;
const clamp = n => Math.min(1, Math.max(0,n));
const commons = name => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(name);
function canvas(w,h){
  const c = document.createElement('canvas');
  c.width=w; c.height=h; return c;
}
function image(src,remote=false){
  const img=new Image();
  if(remote) img.crossOrigin='anonymous';
  img.src=src; return img;
}
function section(node,label,caption,sensory=false){return {node,label,caption,sensory}}
function drawn(m,i){
  return section(SOM.paintSource(m,i,900,560),SOM.LAYERS[i].name,m.panes[SOM.KEYS[i]],true);
}
function install(parts){
  layers=parts; surfaces=[]; volume.replaceChildren();
  const random=SOM.rand(memory.seed);
  for(const [i,part] of parts.entries()){
    const node=part.node;
    if(i){
      // Sample the cutout itself so its grains keep their position as depth opens.
      const dust=canvas(360,Math.round(360*(node.height||600)/(node.width||600)));
      const ctx=dust.getContext('2d');ctx.drawImage(node,0,0,dust.width,dust.height);
      ctx.globalCompositeOperation='destination-in';
      const mask=canvas(dust.width,dust.height), brush=mask.getContext('2d');
      for(let j=0;j<dust.width*dust.height*.09;j++)brush.fillRect(random()*dust.width,random()*dust.height,1,1);
      ctx.drawImage(mask,0,0);
      for(let k=1;k<=6;k++){
        const copy=canvas(dust.width,dust.height);
        copy.getContext('2d').drawImage(dust,0,0);
        surfaces.push({node:copy,i,f:k/7});volume.append(copy);
      }
    }
    surfaces.push({node,i,f:1});volume.append(node);
  }
  render();
}
function render(){
  frame=0;
  if(!layers.length)return;
  const p=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  const n=layers.length-1, t=p*n, opening=clamp(p*4);
  const distance=Math.min(innerWidth*.64,innerHeight*.96);
  const gap=i=>clamp(t-(n-i));
  const depths=[0];
  for(let i=1;i<=n;i++) depths.push(depths[i-1]+gap(i)*distance/n);
  volume.style.transform='scale('+(1-.39*opening)+') rotateY('+((19+side*56)*opening)+'deg) rotateX('+(-4*opening)+'deg)';
  for(const {node,i,f} of surfaces){
    const z=depths[i]*f-depths[n]*.5;
    node.style.transform='translateZ('+z+'px)';
    const sensory=layers[i].sensory;
    node.style.opacity=f<1?Math.min(.5,depths[i]/distance*2)*Math.sin(f*Math.PI):sensory?opening*.7:1-.32*p*(1-i/n);
  }
  const focus=Math.max(0,n-Math.ceil(t-.001));
  const fragment=p<.025?memory.whereText:layers[Math.min(n,focus)]?.caption;
  $('#fragment').textContent=fragment||memory.feelingLabel;
  $('#hint').textContent=p<.025?'Scroll to enter · Move sideways to turn':layers[Math.min(n,focus)].label+' · '+Math.round(p*100)+'%';
  $('.rule i').style.transform='scaleX('+Math.max(.014,p)+')';
  player.volume=.24+.48*p;
}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
addEventListener('pointermove',e=>{side=2*e.clientX/innerWidth-1;schedule()});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){side=e.key==='ArrowLeft'?-1:1;schedule()}});
async function play(){
  const token=++playback;
  if(!soundOn){player.pause();$('#audio').textContent='Sound off';return}
  try{await player.play();if(token===playback)$('#audio').textContent='Sound on'}
  catch{if(token===playback){soundOn=false;$('#audio').textContent='Retry sound';$('#audio').setAttribute('aria-pressed','false')}}
}
$('#audio').onclick=()=>{soundOn=!soundOn;$('#audio').setAttribute('aria-pressed',soundOn);play()};
let model;
function script(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})}
function loadModel(){
  if(!model)model=(async()=>{
    await script('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.21.0/dist/tf.min.js');
    await script('https://cdn.jsdelivr.net/npm/@tensorflow-models/deeplab@0.2.2/dist/deeplab.min.js');
    return deeplab.load({base:'ade20k',quantizationBytes:2});
  })();
  return model;
}
async function photographicLayers(img,m){
  const network=await loadModel();
  if(memory!==m)return;
  const result=await network.segment(img);
  if(memory!==m)return;
  const w=Math.min(1200,img.naturalWidth),h=Math.round(w*img.naturalHeight/img.naturalWidth);
  const source=canvas(w,h), ctx=source.getContext('2d');ctx.drawImage(img,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h);
  const groups=new Map();
  const key=(r,g,b)=>(r<<16)+(g<<8)+b;
  for(const [label,color] of Object.entries(result.legend))groups.set(key(...color),label);
  const categories=new Map(),labels=result.segmentationMap;
  for(let i=0;i<w*h;i++){
    const x=i%w,y=Math.floor(i/w),j=4*(Math.floor(y*result.height/h)*result.width+Math.floor(x*result.width/w));
    const label=groups.get(key(labels[j],labels[j+1],labels[j+2]))||'setting';
    // Keep the largest semantic subjects separate; combine tiny details on one plane later.
    let group=categories.get(label);
    if(!group){group={label,indices:[]};categories.set(label,group)}
    group.indices.push(i);
  }
  const sorted=[...categories.values()].sort((a,b)=>b.indices.length-a.indices.length);
  const major=sorted.splice(0,5);
  if(sorted.length)major.push({label:'Details',indices:sorted.flatMap(g=>g.indices)});
  const order=s=>/sky|ceiling/.test(s)?0:/wall|mountain|water|road|floor/.test(s)?1:/person|animal/.test(s)?4:2;
  major.sort((a,b)=>order(a.label)-order(b.label));
  const parts=major.map(group=>{
    const layer=canvas(w,h),c=layer.getContext('2d'),out=c.createImageData(w,h);
    for(const i of group.indices)out.data.set(pixels.data.subarray(4*i,4*i+4),4*i);
    c.putImageData(out,0,0);
    return section(layer,group.label,group.label==='person'?m.panes.people:m.panes.place);
  });
  parts.splice(1,0,drawn(m,2));parts.push(drawn(m,4));
  install(parts);
}
async function show(m){
  memory=m;side=0;scrollTo(0,0);
  const asset=media[m.id],seq=records.indexOf(m)+1;
  $('h1').textContent=m.title;
  $('#number').textContent='Capsule '+String(seq).padStart(2,'0')+' / '+records.length;
  $('#origin').textContent=m.source==='form'?'Submitted memory':'Written memory';
  $('#recording').href=commons(asset.soundName);$('#photo').href=commons(asset.photoName);
  player.pause();player.src=asset.sound;player.preload='none';play();
  const fallback=[0,2,3,4,7].map(i=>drawn(m,i));fallback[0].sensory=false;
  // In offline mode the archive's authored illustration remains legible while closed.
  fallback.forEach(p=>p.sensory=false);install(fallback);
  if(m.id==='w-nani-call'){
    const images=[0,1,2].map(i=>image('city/'+i+'.png'));
    await Promise.all(images.map(im=>im.decode()));
    if(memory!==m)return;
    install([section(images[0],'Sky',m.panes.hour),drawn(m,2),section(images[1],'Towers',m.panes.place),section(images[2],'Street front',m.panes.place),drawn(m,3),drawn(m,4)]);
    $('#photo').textContent='Architectural study · Adobe sample';$('#photo').removeAttribute('href');return;
  }
  $('#photo').textContent='Reference photograph ↗';
  const thumb=asset.photo.replace('/commons/','/commons/thumb/')+'/1280px-'+asset.photo.split('/').pop();
  const img=image(thumb,true);
  try{await img.decode()}catch{img.src=asset.photo;try{await img.decode()}catch{return}}
  if(memory!==m)return;
  install([section(img,'Place',m.panes.place),drawn(m,2),drawn(m,3),drawn(m,4),drawn(m,7)]);
  try{await photographicLayers(img,m)}catch{/* Sensory layers still work without the remote model. */}
}
$('#shuffle').onclick=()=>{
  if(!bag.length){bag=records.filter(r=>r!==memory);for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}
  show(bag.pop());
};
show(records.find(m=>m.id==='w-nani-call'));
