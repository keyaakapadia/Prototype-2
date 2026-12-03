"use strict";

const $ = selector => document.querySelector(selector);
const labels = { ribbons:"Folding ribbon", spiral:"Specimen spiral", blobs:"Pearlescent liquid",
  smear:"Chromatic spill", contour:"Interference contour", constellation:"Point constellation" };
const periods = { Frozen:16, Slow:14, Steady:10, Rushing:6, Chaotic:8 };
const rhythm = { Calm:.36, Joy:.9, Excitement:1.5, Love:.74, Awe:.52, Nostalgia:.48, Fear:1.34, Grief:.4, Loneliness:.31 };
const phaseDistance = (a,b) => Math.abs(Math.sin(Math.PI * (a-b))) / Math.PI;
const wrap = n => (n % 1 + 1) % 1;
const clamp = n => Math.max(0,Math.min(1,n));

function prepare(m) {
  const seed = strSeed(m.id);
  const random = rng(seed);
  const colors = m.colors.filter(c => Object.hasOwn(HEX,c)).map(c => rgb(HEX[c]));
  if (!colors.length) colors.push(rgb(HEX.Grey));
  const foil = Array.from({length:48}, (_,i) => sheen(colors[Math.floor(i / 48 * colors.length)], .16*Math.sin(i/48*TAU)-.02, .16));
  const second = WHEN[m.when] ?? .5;
  const form = formFor(m);
  const name = m.title.trim() || (m.detail ? m.detail + (m.colors[0] ? " in " + m.colors[0].toLowerCase() : "") : "Memory " + m.no);
  const hard = ["Sharp","Rough","Grainy"].includes(m.touch);
  return {m, seed, foil, second, form, name, hard, offset:random()*TAU, strength:AMP[m.strength] ?? .8,
    period:periods[m.flow] ?? 10, clarity:SIGMA[m.clarity] ?? .3, symmetry:CENTER[m.detail]?.n ?? 6,
    path:linePath(m,second,{a:.75+random()*.5,ph:random()*2-1}),
    dust:Array.from({length:550},()=>[random(),random(),random(),random()])};
}

function ink(p,u,alpha=1) {
  return rgba(p.foil[Math.floor(wrap(u)*p.foil.length)],alpha);
}

function wave(p,u,t) {
  const feeling = p.m.feeling === "Mixed" ? p.m.mixed[Number(u > p.second)] : p.m.feeling;
  const beat = rhythm[feeling] ?? .55;
  const emphasis = p.m.intense === "Yes, it's the peak" ? 1 : p.m.intense === "No, it's quiet but it stuck" ? .45 : .75;
  const age = wrap(t-p.second);
  const distance = Math.abs(u-p.second);
  const ring = Math.exp(-((phaseDistance(age,distance)/.085)**2));
  return ring * (.68+.32*Math.cos(TAU*beat*distance*3)) * emphasis;
}

function memory(p,u) {
  const change = p.m.change === "Built up" ? .55+.45*u : p.m.change === "Faded out" ? 1-.45*u : 1;
  return (.34+.66*Math.exp(-(((u-p.second)/(p.clarity*1.7))**2))) * change;
}

function trace(g, points) {
  g.beginPath();
  points.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
  g.stroke();
}

function ribbonPoint(p,u,v,t,strand=0) {
  const turn=TAU*t;
  const bend=TAU*u;
  const pulse=wave(p,u,t);
  const [pathX,pathY]=p.path(u);
  const twist=2.2*bend+turn+.95*Math.sin(bend-turn)+strand*.26;
  const taper=Math.sin(Math.PI*clamp(u))**.6;
  const width=(.04+.15*taper)*(1+.45*pulse);
  const x=(u-.5)*.67+.18*Math.sin(bend+turn)+pathX*.12;
  const y=.25*Math.sin(1.75*bend+.8*Math.sin(turn))+pathY*.14;
  const z=.24*Math.cos(bend+turn)+v*width*Math.sin(twist);
  const perspective=1/(1.12-z*.78);
  return [(x+v*width*Math.cos(twist))*perspective,
    (y+v*width*Math.sin(twist)*.53+z*.25+strand*.012)*perspective];
}

function ribbon(g,p,t) {
  for(let strand=-1;strand<=1;strand++) {
    for(let j=0;j<=140;j++) {
      const u=j/140;
      const flash=wave(p,u,t);
      g.lineWidth=.0007+flash*.0013;
      g.strokeStyle=ink(p,u*.78+strand*.09,.36*memory(p,u)+flash*.35);
      trace(g,Array.from({length:7},(_,k)=>ribbonPoint(p,u,k/3-1,t,strand)));
    }
  }
  // Charge runs down the folds in the same direction as the moving particles.
  for(let j=0;j<30;j++) {
    const v=j/29*2-1;
    for(let k=0;k<12;k++) {
      const u=k/12;
      const flash=wave(p,u,t);
      g.lineWidth=.00055+flash*.00115;
      g.strokeStyle=ink(p,u*.84+v*.11,.15+flash*.55);
      trace(g,Array.from({length:9},(_,i)=>ribbonPoint(p,u+i/96,v,t)));
    }
  }
  for(let i=0;i<250;i++) {
    const [a,b,c,d]=p.dust[i];
    const u=wrap(a+t);
    const v=(b-.5)*2.85;
    g.lineWidth=.0006+d*.0018;
    g.strokeStyle=ink(p,u*.82+b*.2,Math.sin(Math.PI*u)*(.14+c*.5));
    trace(g,[ribbonPoint(p,u,v,t),ribbonPoint(p,Math.min(1,u+.006+c*.024),v,t)]);
  }
}

function box(g,x,y,size,label) {
  g.strokeStyle = "#bfcfdd91";
  g.lineWidth = .0014;
  g.strokeRect(x-size,y-size,size*2,size*2);
  g.font = ".015px monospace";
  g.fillStyle = "#dce4e8";
  g.fillText(label,x-size,y+size+.017);
}

function polar(x,y,r,a) {
  return [x+Math.cos(a)*r,y+Math.sin(a)*r];
}

function spiral(g,p,t,detail) {
  const center = p.path(p.second).map(v=>v*.15);
  const [cx,cy] = center;
  const phase = TAU*t;
  for (let band=1;band<=9;band++) {
    const n = p.symmetry*2;
    const points = Array.from({length:n+1},(_,i)=>polar(cx,cy,band*(.011+wave(p,p.second,t)*.004)*(i%2 ? .7 : 1),TAU*i/n+phase));
    g.lineWidth = .0016;
    g.strokeStyle = ink(p,band/10,.75);
    trace(g,points);
    for(let i=0;i<n;i++) {
      g.strokeStyle = ink(p,band/10+i/n,.33);
      trace(g,[points[i],polar(cx,cy,.12+band*.004,TAU*i/n+phase+.12)]);
    }
  }
  for(let arm=0;arm<2;arm++) {
    for(let i=1;i<=63;i++) {
      const [a,b,c] = p.dust[i+arm*63];
      const d = i/64;
      const moment = arm ? p.second+d*(1-p.second) : p.second-d*p.second;
      const pulse = wave(p,moment,t);
      const angle = d*TAU*2.1+phase*(arm ? 1 : -1)+arm*Math.PI;
      const [x,y] = sweepPoint(p,moment,t);
      const size = .003+.019*b*(.52+pulse);
      const color = ink(p,moment*.83+a*.16,.47+memory(p,moment)*.38);
      g.strokeStyle = color;
      g.fillStyle = color;
      g.lineWidth = .0014;
      if (p.hard || i%4===0) {
        for(let j=0;j<8;j++) {
          const ray = TAU*j/8+angle;
          trace(g,[polar(x,y,size*.18,ray),polar(x,y,size*(1.3+c),ray)]);
        }
      } else {
        g.beginPath();
        g.arc(x,y,size,0,TAU);
        g.stroke();
        g.fillRect(x-size*.3,y-size*.55,.003,.003);
      }
      if(detail && i%19===0) box(g,x,y,size+.006,Math.round(moment*100)+"%");
    }
  }
}

function liquid(g,p,t,cache) {
  const {canvas,ctx,image} = cache;
  const n = canvas.width;
  const phase = TAU*t;
  const beads = Array.from({length:9},(_,i)=>{
    const u = i/8;
    const [x,y] = sweepPoint(p,u,t);
    const pulse = wave(p,u,t);
    return [(.5+x)*n, (.5+y)*n,
      ((.044+.042*memory(p,u))*(1+pulse*.35)*n)**2];
  });
  const pixels = image.data;
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    let f=0, color=0;
    for(let i=0;i<beads.length;i++) {
      const [bx,by,r] = beads[i];
      const influence = r/(2+(x-bx)**2+(y-by)**2);
      f+=influence;
      color+=i*influence;
    }
    const j=(y*n+x)*4;
    const a=clamp((f-1.26)*7);
    pixels[j+3]=a*255;
    if(a===0) continue;
    const film = wrap(color/f*.123+Math.log(f)*.66+Math.sin(x/n*8+y/n*5+phase)*.13);
    const c=p.foil[Math.floor(film*48)];
    const shine=.26+.4*Math.exp(-(((f-1.43)/.19)**2))+.17*Math.sin(film*TAU);
    pixels[j]=c[0]+(255-c[0])*shine;
    pixels[j+1]=c[1]+(255-c[1])*shine;
    pixels[j+2]=c[2]+(255-c[2])*shine;
  }
  ctx.putImageData(image,0,0);
  g.drawImage(canvas,-.52,-.52,1.04,1.04);
}

function spill(g,p,t) {
  const phase = TAU*t;
  for(let i=0;i<145;i++) {
    const u=i/144;
    const [x,crest]=sweepPoint(p,u,t);
    const tail = crest+.12+.45*memory(p,u)+.14*wave(p,u,t)+.065*hash(i,p.seed);
    const gradient=g.createLinearGradient(x,crest,x,tail);
    const band=u*.83+.09*Math.sin(u*26-phase);
    gradient.addColorStop(0,ink(p,band+.25,.94));
    gradient.addColorStop(.18,ink(p,band,.95));
    gradient.addColorStop(.57,ink(p,band+.07,.7));
    gradient.addColorStop(1,ink(p,band+.18,0));
    g.fillStyle=gradient;
    g.fillRect(x,crest,.007,tail-crest);
    g.fillStyle=ink(p,band+.41,.75);
    g.fillRect(x,crest,.008,.005+.013*hash(i,11));
  }
}

function contours(g,p,t) {
  const phase=TAU*t;
  g.lineWidth=.001;
  g.strokeStyle="#4e4d4b55";
  for(let i=-6;i<=6;i++) {
    trace(g,[[i*.075,-.43],[i*.075,.43]]);
    trace(g,[[-.45,i*.07],[.45,i*.07]]);
  }
  const [dx,dy]=p.path(p.second);
  for(let j=0;j<35;j++) {
    const level=j/34;
    const u=wrap(level+p.second);
    const shift=p.m.flow==="Frozen" ? 0 : .026*Math.sin(phase);
    const outline=Array.from({length:101},(_,i)=>{
      const a=TAU*i/100;
      const r=(.044+level*.37)*(1+.14*Math.sin(a*3+p.offset)+.08*Math.cos(a*p.symmetry+level*7));
      return [Math.cos(a)*r+dx*(1-level)*.19+shift,Math.sin(a)*r*.86+dy*.16*(1-level)+.036*Math.sin(level*TAU+a)];
    });
    g.lineWidth=.007+.003*wave(p,u,t);
    g.strokeStyle=ink(p,level*2.6-t+u*.18,.65+memory(p,u)*.27);
    trace(g,outline);
    g.lineWidth=.0015;
    g.strokeStyle=ink(p,level*2.6-t+.36,.66);
    trace(g,outline);
  }
}

function constellation(g,p,t,detail) {
  const phase=TAU*t;
  const chaotic=p.m.flow==="Chaotic";
  const centers=Array.from({length:12},(_,i)=>{
    const u=i/11;
    return sweepPoint(p,u,t);
  });
  centers.forEach(([x,y],i)=>{
    g.lineWidth=.001;
    g.strokeStyle=ink(p,i/12,.3);
    trace(g,[[x,y],centers[(i+1)%12],centers[(i+4)%12]]);
    const spread=(.042+.036*wave(p,i/11,t))*(chaotic ? 1.45 : 1);
    for(let j=0;j<43;j++) {
      const [a,b,c,d]=p.dust[i*43+j];
      const [px,py]=polar(x,y,spread*Math.sqrt(a),TAU*b+phase*(i%2 ? 1 : -1));
      const size=.001+.003*d;
      g.fillStyle=ink(p,i/12+c*.27,.32+c*.65*memory(p,i/11));
      g.fillRect(px,py,size,size);
    }
    if(detail && i%4===1) box(g,x,y,spread*.64,Math.round(i/11*100)+"%");
  });
}

function sweepPoint(p,u,t) {
  if(p.form==="ribbons") return ribbonPoint(p,u,0,t);
  if(p.form==="spiral") {
    const [x,y]=p.path(p.second).map(value=>value*.15);
    const after=u>=p.second;
    const distance=Math.abs(u-p.second)/(after ? 1-p.second : p.second);
    const centerWeight=Math.sin(Math.PI*.5*distance);
    return polar(x,y,centerWeight*(.05+distance*.36),
      distance*TAU*2.1+TAU*t*(after ? 1 : -1)+(after ? Math.PI : 0));
  }
  const [x,y]=p.path(u);
  const phase=TAU*t;
  if(p.form==="smear") return [(u-.5)*.95,-.23+y*.23+.068*Math.sin(u*19+phase)+.065*Math.sin(u*52-phase)];
  if(p.form==="blobs") return [x*.32+.041*Math.sin(phase+u*8),y*.31+.072*Math.cos(phase+u*11)];
  if(p.form==="constellation") {
    const i=u*11;
    const w=wave(p,u,t)*(p.m.flow==="Chaotic" ? .12 : .075);
    const j=Math.floor(i);
    const jitter=hash(j,p.seed)*(1-(i-j))+hash(j+1,p.seed)*(i-j);
    return [x*.46+Math.sin(phase+i)*w,y*.44+Math.cos(phase+i)*w+(jitter-.5)*.19];
  }
  if(p.form==="contour") return polar(0,0,.07+.24*Math.abs(u-p.second),TAU*(u+t));
  return [x*.34,y*.38];
}

function assembly(p,t) {
  const distance=phaseDistance(t,p.second);
  return Math.exp(-((distance/.125)**2));
}

function soundLayer(g,p,t) {
  const sounds = p.m.hear.filter(sound => sound !== "Silence");
  if (!sounds.length || p.m.loud === "Silent") return;
  const volume = {Quiet:.35, Moderate:.55, Loud:.8, Overwhelming:1}[p.m.loud] ?? .5;
  const [x,y] = sweepPoint(p,p.second,t);
  const rates = {"Voices or laughter":3, Music:4, "Traffic or city noise":5,
    "Wind or nature":1, "Rain or water":7, "A machine or hum":2};
  sounds.forEach((sound,j)=>{
    const rate=rates[sound] ?? 3;
    for(let ring=0;ring<3;ring++) {
      const age = wrap((t-p.second)*rate-ring/3);
      const radius = .035+age*.34*volume;
      const points = Array.from({length:73},(_,i)=>{
        const a=i/72*TAU;
        const r=radius*(1+.12*Math.cos(a*(rate+1)+TAU*t));
        return polar(x,y,r,a);
      });
      g.lineWidth=.0015+volume*.002;
      g.strokeStyle=ink(p,.17+j*.16,Math.sin(Math.PI*age)*volume*.64);
      trace(g,points);
    }
  });
}

function touchLayer(g,p,t) {
  if (!p.m.touch) return;
  const sharp = ["Sharp","Rough"].includes(p.m.touch);
  const grainy = p.m.touch === "Grainy";
  const wet = ["Sticky","Wet"].includes(p.m.touch);
  const soft = p.m.touch === "Soft";
  for(let i=0;i<190;i++) {
    const [u,b,c,d]=p.dust[i];
    const [x,y]=sweepPoint(p,u,t);
    const pulse=wave(p,u,t);
    const spread=(soft ? .13 : .06)+(1-assembly(p,t))*.055;
    const px=x+(b-.5)*spread*2;
    const py=y+(c-.5)*spread*2+Math.sin(TAU*t+d*9)*pulse*.04;
    const length=.008+d*(wet ? .063 : .031);
    const color=ink(p,u+.36,(.25+.52*pulse)*memory(p,u));
    g.lineWidth=soft ? .0035 : .0015;
    g.strokeStyle=color;
    g.fillStyle=color;
    if(grainy) g.fillRect(px,py,.001+d*.005,.001+d*.005);
    else if(wet) trace(g,[[px,py],[px+.005,py+length*.35],[px,py+length]]);
    else if(sharp) trace(g,[[px-length,py+.012],[px,py-.017],[px+length,py+.008]]);
    else {
      g.beginPath();
      g.moveTo(px-length,py);
      g.quadraticCurveTo(px,py-length,px+length,py);
      g.stroke();
    }
  }
}

function airLayer(g,p,t) {
  const air=p.m.weather.filter(value=>value!=="Indoors, no idea");
  if(!air.length) return;
  air.forEach((weather,j)=>{
    const rain=["Raining","Monsoon"].includes(weather);
    const wind=weather==="Windy";
    const snow=weather==="Snowing";
    const hot=["Hot","Humid"].includes(weather);
    for(let i=0;i<(rain ? 75 : 46);i++){
      const [a,b,c,d]=p.dust[(i+j*79)%p.dust.length];
      const speed=rain ? (weather==="Monsoon" ? 3 : 2) : 1;
      const sx=wrap(a+t*(wind ? 2 : 0)+Math.sin(t*TAU+b*12)*.04)-.5;
      const sy=wrap(b+t*(wind ? 0 : hot ? -1 : speed))-.5;
      const [px,py]=sweepPoint(p,a,t);
      const pull=assembly(p,t)*.74;
      const x=sx*(1-pull)+px*pull;
      const y=sy*(1-pull)+py*pull;
      const alpha=(.13+.44*c)*Math.sin(Math.PI*(sy+.5));
      g.strokeStyle=ink(p,.54+d*.2,alpha);
      g.fillStyle=g.strokeStyle;
      g.lineWidth=.0012;
      if(rain || wind) trace(g,[[x,y],[x+(wind ? .08 : -.012)*c,y+(rain ? .085 : .008)*c]]);
      else if(hot) trace(g,[[x,y],[x+.008,y-.013],[x,y-.029]]);
      else g.fillRect(x,y,(snow ? .005 : .002)*c+.001,(snow ? .005 : .002)*c+.001);
    }
  });
}

const layerNames = {
  all:"Watch the four layers gather at the remembered second, marked on the timeline.",
  sight:"Recalled colors form a shape along the path of the memory.",
  sound:"The sound travels outward from the remembered second. Louder sounds reach farther.",
  touch:"The remembered texture changes the marks along the path.",
  air:"Weather drifts inward as the memory comes into focus."
};

function layerNote() {
  const m=memories[index].m;
  const air=m.weather.filter(value=>value!=="Indoors, no idea");
  const sounds=m.hear.filter(sound=>sound!=="Silence");
  const missing={
    sound:m.loud==="Silent" || m.hear.includes("Silence") && !sounds.length ? "This memory was silent." : !sounds.length ? "No sound was recorded for this memory." : "",
    touch:!m.touch ? "No texture was recorded for this memory." : "",
    air:!air.length ? "No weather was recorded for this memory." : ""
  };
  $("#layer-note").textContent=missing[activeLayer] || layerNames[activeLayer];
}

const renderers={ribbons:ribbon,spiral,blobs:liquid,smear:spill,contour:contours,constellation};
function draw(canvas,p,t,detail,layer="all") {
  const g=canvas.getContext("2d");
  const {width,height}=canvas;
  const light=p.form==="contour";
  g.fillStyle=light ? "#b7b6b1" : "#08090d";
  g.fillRect(0,0,width,height);
  g.save();
  g.translate(width/2,height*(detail ? .48 : .5));
  const scale=Math.min(width*.95,height*(detail ? .86 : .96))*(.78+.16*p.strength);
  g.scale(scale,scale);
  const fused=assembly(p,t);
  const layers=[
    ["air",airLayer,.44+.56*fused],
    ["sight",renderers[p.form],.78+.22*fused],
    ["touch",touchLayer,.3+.7*fused],
    ["sound",soundLayer,.46+.54*fused]
  ];
  for(const [name,render,opacity] of layers) {
    if(layer!=="all" && layer!==name) continue;
    g.save();
    g.globalAlpha=layer==="all" ? opacity : 1;
    if(!light && name!=="sight") g.globalCompositeOperation="screen";
    const options=name==="sight" && p.form==="blobs" ? liquidCache(detail) : detail;
    render(g,p,t,options);
    g.restore();
  }
  g.restore();
}

const buffers=new Map();
function liquidCache(detail) {
  const size=detail ? 140 : 88;
  if(!buffers.has(size)) {
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext("2d");
    buffers.set(size,{canvas,ctx,image:ctx.createImageData(size,size)});
  }
  return buffers.get(size);
}

const sheet="https://docs.google.com/spreadsheets/d/1bZnW9RSGxmK63_7pzYCku0BZgtEghy3OEJcTLnbezj0/edit?usp=sharing";
const data=window.SOM_CMS;
const memories=(data?.memories ?? []).map((row,i)=>prepare(essential(row,i)));
const art=$("#art");
const scrub=$("#scrub");
const play=$("#play");
let index=0;
let activeLayer="all";
let phase=0;
let running=!matchMedia("(prefers-reduced-motion: reduce)").matches;
let last=null;
let dirty=true;

function select(i) {
  index=(i+memories.length)%memories.length;
  const p=memories[index];
  const m=p.m;
  phase=running ? wrap(p.second-.25) : p.second;
  $("#plate").textContent="MEMORY "+m.no+" / "+two(memories.length);
  $("#form").textContent=labels[p.form].toUpperCase();
  $("#name").textContent=p.name;
  $("#summary").textContent=[m.detail,m.when].filter(Boolean).join(" · ");
  $("#second").style.left=p.second*100+"%";
  layerNote();
  const answers=[["Time",m.flow],["Path",m.line],["Feeling",m.mixed.length ? m.mixed.join(" + ") : m.feeling],
    ["Intensity",m.strength],["Color",m.colors.join(" / ")],["Sound",m.hear.join(" / ")],["Texture",m.touch],["Air",m.weather.join(" / ")],["Clarity",m.clarity]];
  $("#answers").innerHTML=answers.filter(([,value])=>value).map(([key,value])=>`<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join("");
  $("#cards").querySelectorAll("button").forEach((button,j)=>button.setAttribute("aria-pressed",j===index));
  dirty=true;
}

function size() {
  const ratio=Math.min(2,devicePixelRatio);
  art.width=Math.max(1,Math.round(art.clientWidth*ratio));
  art.height=Math.max(1,Math.round(art.clientHeight*ratio));
  dirty=true;
}

function updatePlay() {
  play.textContent=running ? "Pause" : "Play";
}

function frame(now) {
  const elapsed=last===null ? 0 : Math.min(.06,(now-last)/1000);
  last=now;
  const p=memories[index];
  if(running) phase=wrap(phase+elapsed/p.period);
  if(running || dirty) {
    draw(art,p,phase,true,activeLayer);
    const value=Math.floor(phase*1000);
    scrub.value=value;
    $("#position").textContent=two(Math.floor(phase*100))+"%";
    dirty=false;
  }
  requestAnimationFrame(frame);
}

$("#refs").innerHTML=REFS.map(ref=>`<a class="ref" href="${PIN(ref.id)}" target="_blank" rel="noopener"><img src="${IMG(ref.img)}" loading="lazy" alt=""><strong>${esc(ref.name)}</strong><small>${esc(ref.gave)}</small></a>`).join("");
$("#source").innerHTML=`${memories.length} memories · <a href="${sheet}" target="_blank" rel="noopener">Response sheet</a>`;
if(memories.length) {
  $("#cards").innerHTML=memories.map(p=>`<button type="button" aria-pressed="false"><canvas width="240" height="160" aria-hidden="true"></canvas><small>${p.m.no} / ${labels[p.form]}</small><strong>${esc(p.name)}</strong></button>`).join("");
  $("#cards").querySelectorAll("button").forEach((button,i)=>{
    draw(button.querySelector("canvas"),memories[i],memories[i].second,false);
    button.addEventListener("click",()=>{
      select(i);
      $(".viewer").scrollIntoView({block:"start"});
      play.focus({preventScroll:true});
    });
  });
  const layerButtons=[...$("#layers").querySelectorAll("button")];
  layerButtons.forEach(button=>button.addEventListener("click",()=>{
    activeLayer=button.dataset.layer;
    layerButtons.forEach(control=>control.setAttribute("aria-pressed",control===button));
    layerNote();
    dirty=true;
  }));
  play.addEventListener("click",()=>{running=!running;updatePlay();});
  $("#recall").addEventListener("click",()=>{
    phase=memories[index].second;
    running=false;
    updatePlay();
    dirty=true;
  });
  scrub.addEventListener("input",()=>{
    running=false;
    updatePlay();
    phase=Math.min(.999999,Number(scrub.value)/1000);
    dirty=true;
  });
  $("#prev").addEventListener("click",()=>select(index-1));
  $("#next").addEventListener("click",()=>select(index+1));
  select(Math.max(0,memories.findIndex(p=>p.form==="ribbons")));
  updatePlay();
  new ResizeObserver(size).observe(art);
  size();
  requestAnimationFrame(frame);
} else {
  $("#name").textContent="No gallery responses";
  document.querySelectorAll(".transport button,.transport input,.switch button,#layers button").forEach(el=>{el.disabled=true;});
}
