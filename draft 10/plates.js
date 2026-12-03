const memories = [
  {id:'fish',title:'A blue minute',initial:'We stood at the glass until the fish turned.',details:['Its tail opened first.', 'The fins rippled underneath.', 'One blue eye caught the light.']},
  {id:'city',title:'Looking up',initial:'Halfway across the street, we both looked up.',details:['A pale tower split the sky.', 'The glass across from it went dark.', 'Sunlight held on the old brick.']},
  {id:'flower',title:'On the way home',initial:'I stopped for one flower on the walk home.',details:['One petal curled inward.', 'The others opened into the sun.', 'At the centre, a pinprick of white.']}
];
const el=id=>document.getElementById(id);
const stack=el('stack'), depth=el('depth'), stage=el('stage');
let index=0,angle=0,drag=null,planes=[];
function render(){
  const opening=depth.value/100, width=stack.clientWidth;
  stack.style.transform='rotateX('+(-12*opening)+'deg) rotateY('+angle+'deg)';
  for(const {img,level,grain} of planes){
    img.style.transform='translateZ('+((level-1.5)*width*.29*opening)+'px)';
    img.style.opacity=grain?opening*.82:1;
  }
  const shown=Math.ceil(opening*3);
  const m=memories[index];
  el('story').textContent=[m.initial,...m.details.slice(0,shown)].join(' ');
  el('count').textContent=(shown+1)+' / 4';
}
function show(){
  const m=memories[index];
  el('folio').textContent='Memory '+String(index+1).padStart(3,'0')+' / 003';
  el('title').textContent=m.title;
  stack.replaceChildren();planes=[];angle=0;depth.value=0;
  function plane(file,level,grain=false){
    const img=new Image();img.src='img/studies/'+m.id+'/'+file+'.png';
    img.alt=file===0?m.initial:'';img.draggable=false;
    planes.push({img,level,grain});stack.append(img);
  }
  plane(0,0);
  for(let i=1;i<=3;i++){
    for(const offset of [.8,.55,.27]) plane(i+3,i-offset,true);
    plane(i,i);
  }
  render();
}
depth.oninput=()=>{angle=depth.value*.72;render()};
stage.onpointerdown=e=>{drag={x:e.clientX,angle};stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{
  if(!drag)return;
  angle=Math.max(-85,Math.min(85,drag.angle+(e.clientX-drag.x)*.42));
  depth.value=Math.min(100,Math.abs(angle)/.72);render();
};
stage.onlostpointercapture=()=>drag=null;
el('shuffle').onclick=()=>{index=(index+1+Math.floor(Math.random()*(memories.length-1)))%memories.length;show()};
window.addEventListener('resize',render);show();
