// Each cast member has a stable profile, garment, build and gesture in their own memory.
const Cast = (() => {
  const haircuts = [
    'M-8 1Q-11 -12 -4 -15Q2 -21 9 -14L14 -14Q13 -8 5 -7L2 -2 -1 -5 -4 4 -6 8Z',
    'M-10 5Q-15 -11 -6 -16Q2 -21 9 -15Q13 -12 11 -7L4 -10Q-2 -5 -4 3L-5 14 -12 18Z',
    'M-9 3Q-11 -9 -6 -14Q0 -19 8 -16Q14 -15 12 -10Q4 -8 -2 -3L-5 6Z M-8 -8C-28 -22 -30 2 -17 1Q-14 1 -8 -3Z',
    'M-10 8Q-16 4 -13 -1Q-17 -5 -12 -10Q-13 -16 -6 -16Q-4 -22 2 -19Q7 -22 10 -17Q18 -16 15 -10Q17 -6 11 -6L5 -8 -2 -2 -4 5Z',
    'M-8 2Q-15 -13 -4 -17Q7 -22 14 -11L10 -4Q5 -5 3 -8Q-3 1 -4 15Q-7 23 -17 25Q-13 15 -16 6Q-16 1 -8 -6Z',
    'M-12 1Q-16 -13 -6 -18Q2 -22 10 -17Q13 -14 12 -9L19 -5Q19 -2 12 -3L2 -6 -8 1Z',
    'M-12 3Q-14 -12 -5 -16Q2 -19 8 -16Q14 -14 13 -8L10 -5Q5 -9 -2 -8Q-9 -3 -9 5Z M-9 0Q-16 6 -12 12Q-16 18 -11 22Q-15 29 -11 32Q-8 37 -13 43Q0 35 -5 27Q0 21 -5 17Q0 10 -4 8Z',
    'M-10 9Q-13 -3 -11 -11Q-8 -20 0 -19Q8 -21 11 -15L14 -8Q8 -12 3 -8Q0 -4 -2 -6L-4 4 -7 10Z',
    'M-13 3L-13 -7Q-12 -18 -4 -16Q-6 -21 0 -19Q8 -23 13 -14Q18 -10 12 -7Q6 -8 4 -5L0 -4Q-3 -6 -4 -3L-5 5Z',
    'M-11 8Q-16 -5 -9 -16Q-4 -20 4 -17Q12 -16 13 -9Q5 -10 -1 -4Q-5 2 -5 14L-7 28Q-13 35 -23 32Q-14 24 -17 17Z'
  ];
  const coats = [
    [-3,10,2], [2,19,5], [6,34,8], [0,8,8], [9,48,13], [1,17,1], [5,26,14]
  ];
  const gestures = {
    stand: [[-20,48,-13,67,17,49,21,68],[-18,41,-4,51,24,48,10,59],[-19,48,-23,65,25,40,13,37],[-18,48,-5,65,17,47,5,62]],
    walk: [[-21,42,-34,52,25,45,33,36],[-22,45,-29,58,21,41,29,34]],
    reach: [[-19,46,-13,65,29,38,48,33],[-20,48,-16,64,27,31,39,17]],
    arms: [[-24,16,-32,-4,30,15,37,-12],[-25,12,-24,-9,29,19,40,4]],
    dance: [[-30,31,-39,13,30,15,22,-8],[-25,45,-42,36,26,16,44,10]],
    sit: [[-16,47,4,56,22,48,34,46],[-17,45,4,53,23,37,14,18]],
    drive: [[3,39,32,30,25,38,42,33]],
    floor: [[-23,55,-20,70,16,48,34,56]],
    hug: [[13,28,33,18,29,38,39,30]],
    elder: [[-16,46,-10,64,26,41,32,48]],
    phone: [[-20,46,-16,66,26,38,13,9]]
  };
  function shape(c,d) { c.fill(new Path2D(d)); }
  function limb(c,a,b,d,r,s,t) {
    // Two tapered pieces and a rounded joint keep cloth and limbs continuous at the bend.
    function piece(p,q,r1,r2) {
      const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy)||1;
      const nx=-dy/len,ny=dx/len;
      c.beginPath(); c.moveTo(p[0]+nx*r1,p[1]+ny*r1);
      c.lineTo(q[0]+nx*r2,q[1]+ny*r2); c.lineTo(q[0]-nx*r2,q[1]-ny*r2);
      c.lineTo(p[0]-nx*r1,p[1]-ny*r1); c.closePath();c.fill();
    }
    piece(a,b,r,s); piece(b,d,s,t);
    c.beginPath();c.arc(b[0],b[1],s,0,Math.PI*2);c.fill();
  }
  function profile(memory,role,slot) {
    const rand=SOM.rand(SOM.hash([memory.id,slot,role].join('/')));
    const range=(min,max)=>min+(max-min)*rand();
    return {hair:Math.floor(rand()*haircuts.length),coat:Math.floor(rand()*coats.length),width:range(.78,1.29),
      head:range(.90,1.13),nose:range(1.5,4.8),chin:range(-1.6,2.8),tilt:range(-.15,.15),
      lean:range(-4,5),stride:range(.68,1.52),hem:range(-4,7),height:range(.91,1.09),
      gesture:rand(),leg:range(-4,7),hat:range(-.14,.10),shoe:range(6,12),bag:rand()};
  }
  function draw(c,m,slot,role,pose,x,feet,height,flip=false) {
    const v=profile(m,role,slot);
    const child=pose==='child',old=pose==='elder',seated=['sit','drive','floor'].includes(pose);
    const cold=(m.a.weather||[]).some(w=>/cold|snow/i.test(w));
    const style=coats[cold && v.coat===0?2:v.coat];
    const kind=gestures[pose]?pose:'stand';
    const choices=gestures[kind],arms=choices[Math.floor(v.gesture*choices.length)];
    const ground=pose==='floor'?87:seated?107:141;
    const scale=height*v.height/(ground+19);
    c.save();c.translate(x,feet);c.scale(scale*(flip?-1:1),scale);c.translate(0,-ground);
    c.fillStyle='#000';c.strokeStyle='#000';c.lineCap='round';c.lineJoin='round';
    const hips=seated?55:61,body=v.width*(child?.84:1),shoulder=14*body;
    const wx=pose==='walk'||pose==='dance'?20*v.stride:8*v.stride;
    const legs=pose==='floor'?
      [[[-8,hips],[-31,74],[-6,82]],[[8,hips],[37,73],[16,82]]]:
      seated?[[[-6,hips],[22,61],[12,ground-5]],[[6,hips],[39,65],[36,ground-5]]]:
      [[[-6,hips],[-wx*.46-3,94],[-wx+v.leg,ground-5]],[[7,hips],[wx*.63+v.leg,97],[wx,ground-5]]];
    for(const [a,b,d] of legs) {
      const broad=(v.coat%3===0?2:0)+body;
      limb(c,a,b,d,7+broad,4.6+broad,2.6+broad);
      c.save();c.translate(...d);
      shape(c,`M-4 -4Q0 -1 4 -3L7 0Q${v.shoe+6} 1 ${v.shoe+6} 4Q7 6 -5 5L-6 3Z`);c.restore();
    }
    const sx=v.lean+(old?4:0),hem=seated?hips+7:hips+style[1]+v.hem,flare=shoulder+style[2];
    for(let side=0;side<2;side++) {
      const i=side*4,a=[sx+(side?1:-1)*shoulder*.76,22],b=[arms[i]+sx,arms[i+1]],d=[arms[i+2]+sx,arms[i+3]];
      limb(c,a,b,d,5.3*body,4.3*body,2.45*body);
      const ang=Math.atan2(d[1]-b[1],d[0]-b[0]);c.save();c.translate(...d);c.rotate(ang);
      shape(c,'M-2 -2Q1 -3 4 -3L8 -4Q10 -4 8 -2L5 -1 10 -1Q12 0 9 2L4 3Q1 4 -2 2Z');c.restore();
    }
    shape(c,`M${sx-5} 11Q${sx-shoulder-3} 15 ${sx-shoulder} 25Q${-shoulder+2} 42 ${-shoulder+3} 50L${-flare-1} ${hem-1}Q-6 ${hem+4} ${flare} ${hem-1}L${shoulder-2} 49Q${sx+shoulder+5} 32 ${sx+shoulder-1} 19Q${sx+9} 14 ${sx+4} 12Z`);
    c.save();c.translate(sx+(old?3:0),3);c.rotate(v.tilt+(old?.09:0));
    c.scale(v.head*(child?1.14:1),v.head*(child?1.10:1));
    shape(c,`M-6 15L-5 6Q-13 0 -10 -9Q-6 -17 3 -15Q11 -14 10 -6L10 -3 ${11+v.nose} 1Q15 3 11 3L11 5 10 6 11 7Q10 11 ${4+v.chin} 11L5 15Z`);
    shape(c,haircuts[v.hair]);c.restore();
    if(/hats/i.test(m.title)){
      shape(c,`M${sx-13} -6L${sx+v.leg} -42L${sx+13} -6Q${sx} -2 ${sx-13} -6Z`);
    } else if(cold && v.bag>.38) {
      shape(c,`M${sx-7} 10Q${sx} 15 ${sx+8} 10L${sx+11} 15L${sx+2} 20Q-12 28 -31 23Q-39 21 -47 26L-41 18Q-33 13 -23 16Q-13 19 ${sx-7} 10Z`);
    }
    if(old && v.bag>.22){
      c.lineWidth=2;c.stroke(new Path2D(`M${sx+30} 52Q${sx+34} 43 ${sx+36} 53L${sx+30} ${ground-1}`));
    }
    c.restore();
  }
  return {draw};
})();
