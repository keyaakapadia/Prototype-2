"use strict";

const $ = selector => document.querySelector(selector);
const TAU = Math.PI * 2;
const colors = {Red:[153,79,75], Orange:[178,113,81], Yellow:[183,154,91], Green:[99,123,98],
  Blue:[82,116,137], Purple:[111,99,139], Pink:[168,114,135], Brown:[129,100,81],
  Grey:[123,125,120], Black:[69,69,74], White:[174,180,173], Gold:[160,133,80]};
const senses = ["Sight","Sound","Touch","Air"];
const clamp = n => Math.max(0,Math.min(1,n));
const mix = (a,b,t) => a+(b-a)*t;
const seedOf = value => [...String(value)].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261);
const grain = (x,y) => ((Math.imul(x+113,374761393)^Math.imul(y+91,668265263))>>>10)%101/100;
const labels = {loop:"Loop", basin:"Density contour", bands:"Signal bands", horizon:"Horizon", scan:"Still trace"};

function compile(memory,index) {
  const seed = seedOf(memory.id ?? index);
  const offset = (seed>>>0)%628/100;
  const palette = (memory.colors ?? []).map(color=>colors[color]).filter(Boolean);
  if(!palette.length) palette.push(colors.Grey);
  const form = memory.line==="A loop" ? "loop" : memory.flow==="Frozen" ? "scan" :
    memory.line==="A straight line" ? "horizon" : memory.flow==="Rushing" || memory.flow==="Chaotic" ? "bands" : "basin";
  const peak = {"Right at the start":.12,"In the middle":.5,"At the very end":.88}[memory.when] ?? .5;
  const clarity = {"Mostly gone":1.4,Hazy:1.24,Patchy:1.12,Clear:.94,"Sharp, like it just happened":.8}[memory.clarity] ?? 1;
  const strength = {"Barely there":.66,Gentle:.82,Clear:1,Strong:1.15,Overwhelming:1.28}[memory.strength] ?? 1;
  const volume = {Quiet:.6,Moderate:.82,Loud:1.12,Overwhelming:1.35}[memory.loud] ?? .85;
  const sound = memory.loud==="Silent" ? [] : (memory.hear ?? []).filter(value=>value!=="Silence");
  const air = (memory.weather ?? []).filter(value=>value!=="Indoors, no idea");
  const stamps = [];
  const count = 54;

  for(let i=0;i<count;i++) {
    const u = i/(count-1);
    const a = TAU*u+offset;
    const n = grain(i,seed);
    const emphasis = Math.exp(-(((u-peak)/.17)**2));
    const direction = memory.change==="Built up" ? mix(.63,1.2,u) : memory.change==="Faded out" ? mix(1.2,.63,u) : 1;
    let x,y,rx,ry;
    switch(form) {
      case "loop": {
        const r = .27+.022*Math.cos(a*3+offset)+.02*Math.sin(a*5);
        x = r*Math.cos(a); y = r*Math.sin(a)*.92;
        rx = .024+.041*emphasis+.017*(1+Math.cos(a*4+offset));
        ry = rx*.92;
        break;
      }
      case "bands":
        x = (Math.min(2,Math.floor(u*3))-1)*.24 + .061*Math.sin(u*24+offset);
        y = (u*3-Math.min(2,Math.floor(u*3))-.5)*.66+.023*Math.cos(i*2);
        rx = .041+.04*n+.021*emphasis; ry = .01+.012*n;
        break;
      case "scan":
        x = Math.sin(a*1.04)*.13 + (i%2-.5)*.16;
        y = (u-.5)*.71; rx = .047+.04*emphasis; ry = .015;
        break;
      case "horizon":
        x = (u-.5)*.76;
        y = .087*Math.sin(a)+.052*Math.cos(a*2+offset);
        rx = .06; ry = .035+.09*emphasis;
        break;
      default:
        x = (u-.5)*.55+.056*Math.sin(a*3);
        y = .115*Math.sin(a*1.2)+.051*Math.sin(a*3+offset);
        rx = .042+.044*emphasis; ry = .056+.036*n;
    }
    const color = palette[Math.min(palette.length-1,Math.floor(u*palette.length))];
    const weight = (.53+.6*emphasis)*strength*direction;
    const add = (sense,dx,dy,sx,sy,opacity) => {
      stamps.push({sense,u,x:x+dx,y:y+dy,rx:sx,ry:sy,weight:opacity*weight,color});
    };
    add("Sight",0,0,rx*clarity,ry*clarity,.8);
    if(sound.length && i%2===0) {
      const repeat = /Music|Voices|Rain/.test(sound[i%sound.length]) ? 2 : 1;
      for(let echo=1;echo<=repeat;echo++) {
        add("Sound",Math.cos(a)*.027*echo,Math.sin(a)*.036*echo,rx*1.15,ry*.58,.45*volume/echo);
      }
    }
    if(memory.touch && i%2===0) {
      const soft = /Soft|Smooth/.test(memory.touch);
      add("Touch",(n-.5)*.03,.021*Math.sin(a*6),rx*(soft ? 1 : .44),ry*(soft ? .86 : .36),soft ? .3 : .65);
    }
    if(air.length && i%2===0) {
      const weather = air[i%air.length];
      const wet = /Rain|Monsoon|Snow/.test(weather);
      add("Air",.027*Math.cos(a*2),.035+.024*Math.sin(a),rx*(wet ? 1.2 : 1.7),ry*(wet ? 2.2 : 1.5),.2);
    }
  }
  return {memory,index,form,stamps,sound,air,palette,peak,
    title:memory.title?.trim() || ("Untitled memory "+String(index+1).padStart(2,"0"))};
}

const FIELD = 144;
const scratch = document.createElement("canvas");
scratch.width = scratch.height = FIELD;
const fieldContext = scratch.getContext("2d");
const image = fieldContext.createImageData(FIELD,FIELD);
const density = new Float32Array(FIELD*FIELD);
const tint = new Float32Array(FIELD*FIELD*3);
const paper = [242,239,231];
const levels = [.032,.067,.12,.19,.28,.39,.52,.66,.8,.94];

function render(canvas,record,formation=1,layer="Whole",drift=0) {
  density.fill(0);
  tint.fill(0);
  for(const stamp of record.stamps) {
    if(layer!=="Whole" && stamp.sense!==layer) continue;
    const arrived = clamp((formation*1.24-stamp.u)/.24);
    if(!arrived) continue;
    const sway = Math.sin(TAU*stamp.u+drift)*Math.sin(drift/2);
    const ripple = Math.sin(TAU*stamp.u*2-drift)*Math.sin(drift/2);
    const cx = (.5+stamp.x+sway*.025)*FIELD;
    const cy = (.5+stamp.y+ripple*.022)*FIELD;
    const sx = stamp.rx*FIELD;
    const sy = stamp.ry*FIELD;
    const opacity = stamp.weight*arrived;
    for(let y=Math.max(0,Math.floor(cy-3*sy));y<Math.min(FIELD,Math.ceil(cy+3*sy));y++) {
      const dy = ((y-cy)/sy)**2;
      for(let x=Math.max(0,Math.floor(cx-3*sx));x<Math.min(FIELD,Math.ceil(cx+3*sx));x++) {
        const d = dy+((x-cx)/sx)**2;
        if(d>9) continue;
        const at = y*FIELD+x;
        const weight = Math.exp(-d*1.5)*opacity;
        density[at] += weight;
        for(let c=0;c<3;c++) tint[at*3+c] += stamp.color[c]*weight;
      }
    }
  }
  const stepped = record.form==="basin" || record.form==="bands";
  const exposure = layer==="Whole" ? ({bands:.72,scan:.59,loop:.43}[record.form] ?? .34) : .62;
  for(let y=0;y<FIELD;y++) {
    for(let x=0;x<FIELD;x++) {
      const i = y*FIELD+x;
      const value = density[i];
      const shade = grain(x,y)*4-2;
      const amount = 1-Math.exp(-value*exposure);
      const contour = stepped ? levels.findLast(level=>level<=amount) ?? 0 : amount;
      const pigment = mix(amount,contour,stepped ? .82 : 0);
      const core = clamp((amount-.56)*1.35);
      for(let c=0;c<3;c++) {
        const ink = value ? tint[i*3+c]/value : paper[c];
        image.data[i*4+c] = mix(paper[c],ink*(1-.31*core),pigment)+shade;
      }
      image.data[i*4+3] = 255;
    }
  }
  fieldContext.putImageData(image,0,0);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(scratch,0,0,canvas.width,canvas.height);
}

const details = {
  Whole:record=>`The ${labels[record.form].toLowerCase()} builds in time order. The marks grow denser around the remembered second.`,
  Sight:({memory})=>memory.colors?.length ? `Recalled colors supply the ink. ${memory.colors.join(", ")}.` : "The recalled path is drawn in neutral ink.",
  Sound:({sound})=>sound.length ? `${sound.join(", ")} leave offset traces along the path. Louder sounds deposit more ink.` : "No audible layer was recorded.",
  Touch:({memory})=>memory.touch ? `${memory.touch} texture changes the size and concentration of the marks.` : "No texture was recorded.",
  Air:({air})=>air.length ? `${air.join(", ")} soften the outer edge of the form.` : "No weather was recorded."
};
const records = (window.SOM_CMS?.memories ?? []).map(compile);
const gallery = $("#gallery");
const study = $("#study");
const plate = $("#plate");
const scrub = $("#progress");
const play = $("#play");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let galleryAnimation = 0;
let galleryPrint;
let active, selected = "Whole", progress = 0, animation = 0;

function showFrame(value) {
  progress = value;
  const percentage = Math.round(value*100);
  scrub.value = percentage;
  $("#percent").textContent = percentage+"%";
  render(plate,active,value,selected);
}

function stop() {
  cancelAnimationFrame(animation);
  animation = 0;
  play.textContent = progress===1 ? "Replay" : "Play";
}

function start() {
  if(progress===1) showFrame(0);
  const from = progress;
  const duration = {Frozen:4300,Slow:5100,Steady:3600,Rushing:2300,Chaotic:2900}[active.memory.flow] ?? 3600;
  const began = performance.now();
  let last = began-34;
  play.textContent = "Pause";
  function tick(now) {
    const value = clamp(from+(now-began)/duration);
    if(now-last>=33 || value===1) {
      showFrame(value);
      last = now;
    }
    if(value<1) animation = requestAnimationFrame(tick);
    else stop();
  }
  animation = requestAnimationFrame(tick);
}

function setLayer(layer) {
  selected = layer;
  $("#reading-note").textContent = details[layer](active);
  $("#layers").querySelectorAll("button").forEach(button=>button.setAttribute("aria-pressed",button.textContent===layer));
}

function openRecord(index) {
  stop();
  active = records[(index+records.length)%records.length];
  const {memory} = active;
  $("#accession").textContent = `MEMORY ${String(active.index+1).padStart(2,"0")} / ${labels[active.form].toUpperCase()}`;
  $("#memory-title").textContent = active.title;
  $("#description").textContent = [memory.flow,memory.line,memory.when].filter(Boolean).join(" · ");
  setLayer("Whole");
  if(!study.open) study.showModal();
  showFrame(motion.matches ? 1 : 0);
  if(!motion.matches) start();
  else stop();
}

function stopPreview() {
  cancelAnimationFrame(galleryAnimation);
  if(galleryPrint) render(galleryPrint.canvas,galleryPrint.record);
  galleryPrint = undefined;
}

function preview(canvas,record) {
  if(motion.matches || study.open || galleryPrint?.canvas===canvas) return;
  stopPreview();
  galleryPrint = {canvas,record};
  const began = performance.now();
  let last = began-42;
  function tick(now) {
    if(now-last>=42) {
      render(canvas,record,1,"Whole",TAU*((now-began)%4800)/4800);
      last = now;
    }
    galleryAnimation = requestAnimationFrame(tick);
  }
  galleryAnimation = requestAnimationFrame(tick);
}

$("#count").textContent = records.length===1 ? "1 PRINT" : records.length+" PRINTS";
for(const record of records) {
  const card = document.createElement("button");
  card.className = "print";
  card.type = "button";
  card.setAttribute("aria-haspopup","dialog");
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 300;
  canvas.setAttribute("aria-hidden","true");
  const caption = document.createElement("span");
  caption.className = "print-meta";
  const number = document.createElement("small");
  number.textContent = String(record.index+1).padStart(2,"0");
  const title = document.createElement("strong");
  title.textContent = record.title;
  caption.append(number,title);
  card.append(canvas,caption);
  gallery.append(card);
  render(canvas,record);
  card.addEventListener("pointerenter",event=>{
    if(event.pointerType!=="touch") preview(canvas,record);
  });
  card.addEventListener("pointerleave",()=>{
    if(galleryPrint?.canvas===canvas) stopPreview();
  });
  card.addEventListener("focus",()=>{
    if(card.matches(":focus-visible")) preview(canvas,record);
  });
  card.addEventListener("blur",()=>{
    if(galleryPrint?.canvas===canvas) stopPreview();
  });
  card.addEventListener("click",()=>{
    stopPreview();
    openRecord(record.index);
  });
  card.style.setProperty("--arrival",Math.min(record.index,7)*55+"ms");
}
for(const layer of ["Whole",...senses]) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = layer;
  button.addEventListener("click",()=>{
    setLayer(layer);
    showFrame(progress);
  });
  $("#layers").append(button);
}
play.addEventListener("click",()=>animation ? stop() : start());
scrub.addEventListener("input",()=>{
  showFrame(Number(scrub.value)/100);
  stop();
});
$("#prev").addEventListener("click",()=>openRecord(active.index-1));
$("#next").addEventListener("click",()=>openRecord(active.index+1));
study.addEventListener("close",stop);

motion.addEventListener?.("change",stopPreview);
