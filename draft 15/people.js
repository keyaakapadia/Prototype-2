/* Cut-paper people for the memory archive. */
'use strict';
const People = (() => {
  const TAU = Math.PI * 2, rad = d => d * Math.PI / 180;
  const UNIT = 168;                       // an average adult, feet to crown, before scaling

  const BUILDS = {
    slim:    {sw: 14.5, ww: 10.5, hw: 12.5, limb: .84, belly: 0},
    average: {sw: 16.5, ww: 13,   hw: 14.5, limb: 1,   belly: 1.5},
    broad:   {sw: 20.5, ww: 16.5, hw: 16.5, limb: 1.16, belly: 3},
    round:   {sw: 18,   ww: 20,   hw: 19.5, limb: 1.12, belly: 8},
    curvy:   {sw: 15.5, ww: 12,   hw: 19.5, limb: 1.02, belly: 1},
    lanky:   {sw: 15,   ww: 11,   hw: 12.5, limb: .88, belly: 0}
  };

  /* Hair and hats, in head space: the head is a unit circle facing +x. */
  const HAIR = {
    crop:    ['M-.86 .5C-1.12 -.1 -.98 -.9 -.4 -1.12C.2 -1.3 .84 -1 .92 -.55C.7 -.62 .5 -.55 .3 -.6C0 -.5 -.35 -.2 -.5 .45Z'],
    buzz:    ['M-.92 .32C-1.08 -.3 -.86 -1.04 -.2 -1.15C.4 -1.21 .82 -.96 .88 -.62C.4 -.84 -.4 -.76 -.64 .28Z'],
    bob:     ['M-1.02 .86C-1.26 .1 -1.12 -.96 -.3 -1.2C.45 -1.36 1.06 -1 1.02 -.36C.76 -.5 .56 -.62 .38 -.72C.24 -.4 -.1 -.2 -.32 .2L-.28 .88Z'],
    long:    ['M-.95 .3C-1.2 -.6 -.7 -1.25 .05 -1.22C.7 -1.2 1.02 -.85 .95 -.45C.6 -.65 .2 -.6 -.1 -.3C-.35 .3 -.3 1.2 -.2 2.4C-.6 2.62 -1.1 2.7 -1.42 2.56C-1.15 1.6 -1 .9 -.95 .3Z'],
    waves:   ['M-.95 .3C-1.25 -.6 -.7 -1.25 .05 -1.22C.7 -1.2 1.02 -.85 .95 -.45C.6 -.65 .2 -.6 -.15 -.3C-.4 .2 -.1 .7 -.35 1.1C-.55 1.5 -.2 1.9 -.45 2.2C-.8 2.32 -1.1 2.22 -1.36 2C-1.1 1.7 -1.46 1.36 -1.2 1C-1 .75 -1.3 .5 -.95 .3Z'],
    ponytail:['M-.86 .5C-1.12 -.1 -.98 -.9 -.4 -1.12C.2 -1.3 .84 -1 .92 -.55C.7 -.62 .5 -.55 .3 -.6C0 -.5 -.35 -.2 -.5 .45Z',
              'M-.7 -.75C-1.35 -.92 -1.78 -.2 -1.66 .6C-1.6 1.1 -1.45 1.6 -1.62 2.1C-1.25 1.7 -1.04 1.2 -1.12 .6C-1.15 .1 -1 -.35 -.62 -.5Z'],
    topknot: ['M-.86 .5C-1.12 -.1 -.98 -.9 -.4 -1.12C.2 -1.3 .84 -1 .92 -.55C.7 -.62 .5 -.55 .3 -.6C0 -.5 -.35 -.2 -.5 .45Z'],
    lowbun:  ['M-.86 .5C-1.12 -.1 -.98 -.9 -.4 -1.12C.2 -1.3 .84 -1 .92 -.55C.7 -.62 .5 -.55 .3 -.6C0 -.5 -.35 -.2 -.5 .45Z'],
    pixie:   ['M-.9 .25C-1.12 -.5 -.75 -1.18 -.05 -1.2C.65 -1.22 1.1 -.85 1.05 -.3C.9 -.42 .75 -.5 .6 -.45C.55 -.62 .3 -.65 .1 -.6C-.25 -.4 -.45 -.1 -.55 .3Z'],
    quiff:   ['M-.86 .5C-1.12 -.1 -.98 -.9 -.4 -1.12C.2 -1.3 .84 -1 .92 -.55C.7 -.62 .5 -.55 .3 -.6C0 -.5 -.35 -.2 -.5 .45Z',
              'M.05 -1.05C.35 -1.6 .95 -1.55 1.18 -1.18C.98 -1.08 .88 -.88 .86 -.6Z'],
    bald:    ['M-.92 .42C-1.02 .02 -1 -.25 -.9 -.36C-.8 -.1 -.7 .2 -.55 .46Z'],
    hijab:   ['M.9 -.35C.95 -1.05 .25 -1.38 -.35 -1.3C-1.05 -1.2 -1.35 -.4 -1.3 .5C-1.28 1.2 -1.5 1.7 -1.9 2.3L1.25 2.4C.98 1.85 .82 1.45 .76 1.06C.86 .9 .92 .75 .95 .62C.7 .55 .78 -.1 .9 -.35Z'],
    turban:  ['M-.96 -.1C-1.22 -.82 -.9 -1.52 -.1 -1.62C.56 -1.7 1.06 -1.36 1 -.55C.9 -.5 .8 -.48 .7 -.5C.3 -.6 -.4 -.4 -.7 0Z',
              'M-.2 -1.58C.1 -1.78 .4 -1.7 .55 -1.52C.3 -1.45 .05 -1.45 -.2 -1.58Z'],
    cap:     ['M-1 -.15C-1.08 -1 -.4 -1.32 .15 -1.3C.7 -1.25 .98 -.9 .98 -.5L1.76 -.42C1.82 -.3 1.72 -.24 1.5 -.25L.6 -.3C0 -.35 -.6 -.2 -.9 .2Z',
              'M-.95 .1C-1.05 .4 -.9 .55 -.7 .55L-.62 .1Z'],
    beanie:  ['M-1.03 0C-1.16 -1 -.6 -1.56 .05 -1.56C.75 -1.53 1.06 -1 1 -.35L.98 -.2C.3 -.32 -.4 -.2 -1 .1Z'],
    flatcap: ['M-1 -.25C-1.05 -.95 -.3 -1.25 .35 -1.15C.85 -1.08 1.1 -.8 1.48 -.5C1.2 -.4 .8 -.42 .4 -.42C-.2 -.4 -.7 -.2 -.95 .05Z',
              'M-.94 .05C-1.02 .3 -.92 .48 -.7 .5L-.62 .05Z'],
    sunhat:  ['M-.86 -.6C-.92 -1.38 .76 -1.42 .86 -.6Z', 'M-.95 -.2C-1.2 .4 -1.1 1 -1.2 1.5C-.9 1.45 -.6 1.2 -.5 .3Z'],
    mortar:  ['M-.9 -.4C-.95 -1.1 .85 -1.15 .9 -.45Z', 'M-1.55 -1.22L.28 -1.56 1.58 -1.18 -.22 -.92Z',
              'M-.86 .5C-1.12 -.1 -.98 -.9 -.6 -.9L-.5 .45Z'],
    pigtails:['M-.86 .5C-1.12 -.1 -.98 -.9 -.4 -1.12C.2 -1.3 .84 -1 .92 -.55C.7 -.62 .5 -.55 .3 -.6C0 -.5 -.35 -.2 -.5 .45Z',
              'M-.78 -.35C-1.42 -.78 -1.86 -.22 -1.66 .36C-1.46 .14 -1.2 .1 -.86 .2Z'],
    afro: [], curls: [], braids: []
  };
  const FACE = 'M-.38 .92C-.95 .62 -1.06 -.2 -.82 -.62C-.52 -1.08 .36 -1.14 .74 -.7C.9 -.48 .93 -.26 .92 -.1';

  /* Clothes. hem is where a skirt or coat ends, in the figure's own units (feet are 0). */
  const OUTFITS = {
    trousers: {legs: 'trouser', top: 'fitted', sleeve: 'long'},
    jeans:    {legs: 'slim',    top: 'fitted', sleeve: 'short'},
    coat:     {legs: 'trouser', top: 'coat',   sleeve: 'thick', hem: -38, flare: 7},
    trench:   {legs: 'slim',    top: 'coat',   sleeve: 'thick', hem: -28, flare: 10, belt: true},
    puffer:   {legs: 'slim',    top: 'puffer', sleeve: 'puffy'},
    suit:     {legs: 'trouser', top: 'suit',   sleeve: 'long',  hem: -80, flare: 2},
    hoodie:   {legs: 'trouser', top: 'hoodie', sleeve: 'long'},
    dress:    {legs: 'bare',    top: 'fitted', sleeve: 'short', hem: -42, flare: 12},
    maxi:     {legs: 'hidden',  top: 'fitted', sleeve: 'long',  hem: -7,  flare: 14},
    saree:    {legs: 'hidden',  top: 'fitted', sleeve: 'short', hem: -6,  flare: 9, pallu: true},
    tunic:    {legs: 'slim',    top: 'fitted', sleeve: 'long',  hem: -52, flare: 7},
    shorts:   {legs: 'shorts',  top: 'fitted', sleeve: 'short'},
    wide:     {legs: 'wide',    top: 'fitted', sleeve: 'long'},
    overalls: {legs: 'wide',    top: 'overalls', sleeve: 'short'},
    towel:    {legs: 'bare',    top: 'towel',  sleeve: 'none',  hem: -60, flare: 3},
    gown:     {legs: 'hidden',  top: 'coat',   sleeve: 'bell',  hem: -12, flare: 15},
    scrubs:   {legs: 'wide',    top: 'fitted', sleeve: 'short', hem: -76, flare: 3},
    pyjamas:  {legs: 'wide',    top: 'fitted', sleeve: 'long'}
  };

  /* Legs: knee and ankle for the near and far leg. Arms: upper and fore angles in degrees,
     0 hangs straight down and positive swings forward. */
  const LEGS = {
    crossleg: {hip: -18, n: [[28, -14], [-10, -4]], f: [[-25, -12], [16, -4]], ground: true},
    cycle: {hip: -61, n: [[23, -45], [15, -23]], f: [[6, -34], [13, -8]]},
    run: {hip: -87, n: [[27, -69], [32, -30]], f: [[-14, -44], [-37, -16]]},
    stand: {hip: -92, n: [[3, -48], [5, -5]], f: [[-3, -48], [-6, -5]]},
    wide:  {hip: -91, n: [[8, -48], [13, -5]], f: [[-7, -48], [-12, -5]]},
    walk:  {hip: -90, n: [[12, -47], [25, -5]], f: [[-6, -45], [-22, -9]]},
    dance: {hip: -90, n: [[21, -66], [11, -33]], f: [[-1, -47], [-5, -5]]},
    sit:   {hip: -50, n: [[30, -55], [31, -5]], f: [[27, -52], [23, -5]], seat: true},
    floor: {hip: -9,  n: [[22, -37], [36, -4]], f: [[27, -21], [8, -3]], ground: true},
    stoop: {hip: -88, n: [[6, -46], [5, -5]], f: [[-1, -46], [-6, -5]]}
  };
  const ARMS = {
    sides: [[10, 6], [-10, -6]], pocket: [[14, -28], [-9, -4]], hip: [[40, -50], [-9, -4]],
    clasp: [[16, 62], [6, 58]], behind: [[-14, -48], [-22, -52]], crossed: [[22, -78], [-18, 84]],
    walk: [[26, 42], [-28, -14]], reach: [[95, 108], [-8, -4]], wave: [[120, 170], [-9, -5]],
    arms: [[150, 165], [-150, -165]], dance: [[140, 172], [-75, -118]], phone: [[75, 215], [-9, -5]],
    hug: [[80, 112], [70, 104]], drive: [[62, 84], [54, 80]], knees: [[28, 72], [18, 66]],
    cane: [[20, 10], [-9, -5]], hold: [[18, 88], [10, 84]], up: [[172, 178], [-172, -178]],
    floor: [[30, 60], [-40, -10]], offer: [[55, 97], [6, -10]], tie: [[62, 105], [48, 98]],
    lift: [[122, 150], [12, -18]], film: [[64, 149], [72, 136]], palm: [[83, 108], [-11, -8]],
    cover: [[36, 201], [4, 40]], sing: [[54, 196], [114, 138]], knock: [[61, 139], [-7, 2]],
    handUp: [[151, 183], [22, 64]], point: [[90, 94], [9, 0]], scroll: [[28, 137], [42, 111]]
  };
  const STANDING = ['sides', 'pocket', 'hip', 'clasp', 'behind', 'crossed'];

  /* Names carry clues: what someone was holding or wearing, and sometimes who they were. */
  const CUES = [
    [/guitar|bass/i, {prop: 'guitar', arms: 'hold'}], [/drums/i, {prop: 'sticks', arms: 'drive'}],
    [/filming/i, {prop: 'camera'}], [/hairdryer/i, {prop: 'hairdryer'}], [/sign/i, {prop: 'sign', arms: 'up'}],
    [/map/i, {prop: 'map', arms: 'hold'}], [/cake/i, {prop: 'cake', arms: 'hold'}], [/chips/i, {prop: 'chips', arms: 'hold'}],
    [/towel/i, {outfit: 'towel', hair: 'waves'}], [/gown/i, {outfit: 'gown', hair: 'mortar'}], [/bike/i, {prop: 'bike'}],
    [/short hair/i, {hair: 'pixie'}], [/suit/i, {outfit: 'suit'}], [/dog walker/i, {prop: 'leash'}],
    [/microwave/i, {prop: 'microwave', arms: 'sides'}], [/nurse/i, {outfit: 'scrubs'}], [/pyjama/i, {outfit: 'pyjamas'}], [/professor|therapist/i, {prop: 'book'}]
  ];
  const ELDER = /nani|nana|grandma|grandpa|abuela|abuelo|lola|lolo/i;
  const CHILD = /eleven|\bkid|baby|trick/i;
  const HE = /\b(dad|papa|brother|uncle|man|mr\.|tom|kofi|min-jun|don|grandpa|son|boy)\b/i;
  const SHE = /\b(mum|mom|mummy|masi|nani|grandma|sister|aunt|auntie|aunties|mrs\.|priya|ji-woo|lena|umma|woman|abuela|lola|tita|daughter|girl|ajummas)\b/i;

  const cache = new Map();
  const jackets = ['#885b4e', '#586b79', '#696745', '#5b555e', '#4c7472', '#956f4a', '#9a7377', '#424c63', '#788695'];
  const trousers = ['#30363b', '#404957', '#5e514c', '#414842', '#514655'];
  const skinPaper = ['#b7856c', '#d0ab8b', '#956c57', '#815a4b', '#cb9677', '#a7755c', '#dfbba0'];
  const hairPaper = ['#302e32', '#453832', '#5d4639', '#423c3e', '#756554'];

  function weatherOf(m) {
    const w = (m.a.weather || []).join(' '), air = m.a.air || '';
    const inside = /room|bedroom|cafe|stage|hall|shop|studio|kitchen|corridor|ward|airport|market|car|train/.test(m.scene);
    return {
      cold: /Cold|Snowing/.test(w) || /Freezing|Cool/.test(air),
      hot: /Hot|Humid/.test(w) || /Warm|Hot/.test(air),
      rain: /Raining|Monsoon/.test(w) && !inside,
      wind: /Windy/.test(w) && !inside, inside,
      music: (m.a.hear || []).includes('Music'), food: (m.a.smell || []).includes('Food or cooking')
    };
  }
  function weighted(rand, table) {
    const entries = Object.entries(table).filter(([, n]) => n > 0);
    let total = entries.reduce((s, [, n]) => s + n, 0), r = rand() * total;
    for (const [k, n] of entries) { if ((r -= n) <= 0) return k; }
    return entries[entries.length - 1][0];
  }
  function outfitTable(age, hint, wx) {
    const t = {trousers: 3, jeans: 3, coat: 2, trench: 1.5, puffer: 1.5, suit: 1, hoodie: 2, dress: 2.5, maxi: 1.5,
      saree: 1, tunic: 2, shorts: 2, wide: 2, overalls: 1};
    if (wx.cold) Object.assign(t, {coat: 6, trench: 4, puffer: 5, hoodie: 3, shorts: 0, dress: .6, jeans: 1.5});
    if (wx.hot) Object.assign(t, {shorts: 5, dress: 4, tunic: 4, wide: 3, coat: 0, puffer: 0, trench: 0, hoodie: .5});
    if (hint === 'he') Object.assign(t, {dress: 0, maxi: 0, saree: 0});
    if (age === 'child') Object.assign(t, {suit: 0, trench: 0, saree: 0, coat: t.coat * .5, overalls: 3, shorts: t.shorts + 2});
    if (age === 'elder') Object.assign(t, {shorts: .3, hoodie: .3, overalls: 0, jeans: .5, maxi: t.maxi + 2, saree: hint === 'he' ? 0 : 2, coat: t.coat + 2});
    return t;
  }
  function hairTable(age, hint, wx) {
    const t = {crop: 3, buzz: 2, bob: 2, long: 2.5, waves: 2, ponytail: 2, topknot: 1.5, lowbun: 1.5, pixie: 1.5, quiff: 1.5,
      bald: 1, hijab: 1.2, turban: .8, cap: 1.5, beanie: 1, flatcap: .8, sunhat: .8, afro: 1.6, curls: 2, braids: 1.4};
    if (wx.cold) Object.assign(t, {beanie: 4, flatcap: 2, sunhat: 0});
    if (wx.hot && !wx.inside) Object.assign(t, {sunhat: 2.5, cap: 3, beanie: 0});
    if (wx.inside) Object.assign(t, {sunhat: 0, cap: .6, beanie: .4});
    if (hint === 'he') Object.assign(t, {hijab: 0, bob: .6, long: .6, waves: .5, ponytail: .8, topknot: 1});
    if (hint === 'she') Object.assign(t, {turban: 0, bald: .1, buzz: .4, quiff: .4, flatcap: .3});
    if (age === 'child') Object.assign(t, {pigtails: 4, bald: 0, flatcap: 0, sunhat: .3, lowbun: 0, topknot: 1});
    if (age === 'elder') Object.assign(t, {lowbun: 4, bald: 3, crop: 4, flatcap: 2, pixie: 2, ponytail: .3, quiff: .3, afro: .8, cap: .4, beanie: .8});
    return t;
  }
  function buildTable(age) {
    const t = {slim: 2, average: 3, broad: 2, round: 1.6, curvy: 1.6, lanky: 1.4};
    if (age === 'child') Object.assign(t, {round: .6, broad: .5, curvy: 0});
    if (age === 'elder') Object.assign(t, {round: 2.6, lanky: .6});
    return t;
  }

  function create(m, slot, name, pose, direction, silhouettes) {
    const rand = SOM.rand(SOM.hash(m.id + '/' + slot + '/' + name));
    const range = (a, b) => a + (b - a) * rand();
    const pick = values => values[Math.floor(rand() * values.length)];
    const cue = Object.assign({}, ...CUES.filter(([re]) => re.test(name)).map(([, v]) => v), direction);
    const age = cue.age || (pose === 'child' || CHILD.test(name) ? 'child' : pose === 'elder' || ELDER.test(name) ? 'elder' : 'adult');
    const hint = HE.test(name) ? 'he' : SHE.test(name) ? 'she' : '';
    const wx = weatherOf(m);
    if (wx.inside) { wx.cold = false; wx.hot = /Warm|Hot/.test(m.a.air); }
    let outfit, hair, build;
    for (let tries = 0; tries < 24; tries++) {
      outfit = cue.outfit || weighted(rand, outfitTable(age, hint, wx));
      hair = cue.hair || weighted(rand, hairTable(age, hint, wx));
      build = weighted(rand, buildTable(age));
      // At viewing distance the hem, head outline and shoulders are the legible differences.
      const outline = [OUTFITS[outfit].hem || 'short', hair, build].join('/');
      if (!silhouettes.has(outline) || tries === 23) { silhouettes.add(outline); break; }
    }
    const p = {
      name, age, outfit, hair, build,
      ink: pick(jackets), lower: pick(trousers), skin: pick(skinPaper),
      hairInk: age === 'elder' ? pick(['#a89e91', '#706968', '#504846']) : pick(hairPaper),
      height: (age === 'child' ? range(.62, .76) : age === 'elder' ? range(.84, .98) : range(.89, 1.12)) * (build === 'lanky' ? 1.07 : 1),
      head: range(.92, 1.12) * (age === 'child' ? 1.23 : 1), faceWidth: range(.87, 1.12),
      leg: range(.9, 1.09) * (age === 'child' ? .87 : 1), torso: range(.92, 1.10),
      nose: range(-.04, .31), chin: range(-.13, .13), tilt: range(-.13, .16),
      lean: range(-.07, .08) + (age === 'elder' ? .12 : 0), stance: range(-2, 5),
      shoe: wx.cold && !wx.inside ? 'boot' : 'flat', arms: cue.arms || pick(STANDING), prop: '',
      extras: [], phase: rand(), ...cue
    };
    if (wx.cold && !wx.inside && rand() < .5) p.extras.push('scarf');
    return p;
  }

  function castOf(m) {
    if (cache.has(m.id)) return cache.get(m.id);
    const participants = [], crowds = [], silhouettes = new Set();
    const directions = CAST[m.id] || {};
    m.people.forEach(([name, pose, x, size = 1, n], i) => {
      const d = directions[name] || directions[i] || {};
      if (pose === 'crowd') {
        const members = Array.from({length: d.count || n || 5}, (_, k) => {
          const stance = d.pose || ['stand', 'walk', 'stand', 'reach'][k % 4];
          return {pose: stance, profile: create(m, 'crowd' + i + '-' + k, name, stance, d, silhouettes)};
        });
        crowds.push({x, size, members});
      } else if (!['case', 'screen'].includes(pose) && name !== 'the dog') {
        const profile = create(m, 'p' + i, name, pose, d, silhouettes);
        let stance = pose;
        if (m.source === 'form' && pose === 'stand') {
          if (m.a.inout === 'Inside' && ['Quiet', 'Silent'].includes(m.a.loud)) stance = i % 3 === 0 ? 'sit' : 'stand';
          else if (m.a.inout === 'Outside' && m.a.flow === 'Rushing') stance = i % 2 ? 'walk' : 'reach';
        }
        participants.push({name, pose: d.pose || stance, x: d.x ?? x, size: d.size ?? size, profile});
      }
    });
    const cast = {participants, crowds};
    cache.set(m.id, cast);
    return cast;
  }

  /* ---------- drawing ---------- */
  function seg(c, a, b, r1, r2) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    c.beginPath(); c.moveTo(a[0] + nx * r1, a[1] + ny * r1); c.lineTo(b[0] + nx * r2, b[1] + ny * r2);
    c.lineTo(b[0] - nx * r2, b[1] - ny * r2); c.lineTo(a[0] - nx * r1, a[1] - ny * r1); c.closePath(); c.fill();
    dot(c, a[0], a[1], r1); dot(c, b[0], b[1], r2);
  }
  function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, TAU); c.fill(); }
  function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
  function fillPath(c, d) { c.fill(new Path2D(d)); }
  function line(c, d, w) { c.lineWidth = w; c.strokeStyle = c.fillStyle; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); }
  function cut(c, fn) { c.save(); c.globalCompositeOperation = 'destination-out'; fn(); c.restore(); }
  const dir = (a, len) => [Math.sin(rad(a)) * len, Math.cos(rad(a)) * len];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];

  function legWidths(kind, limb) {
    const k = limb;
    return {trouser: [8.2, 6.2, 4.8], slim: [7.4, 5.4, 4], wide: [8.6, 8.2, 9.8], shorts: [8.8, 6.6, 3.3],
      bare: [6.6, 4.6, 3.1], hidden: [6, 4.4, 3]}[kind].map(v => v * k);
  }
  function shoe(c, p, ankle, toeDown) {
    c.save(); c.translate(ankle[0], ankle[1]); if (toeDown) c.rotate(.5);
    const L = (p.age === 'child' ? 10 : 13) * BUILDS[p.build].limb ** .3;
    if (p.shoe === 'bare') { c.fillStyle = p.skin; ell(c, 4, 1.4, 8, 3); }
    else if (p.shoe === 'boot') fillPath(c, `M-4.5 -10H4L5 -5Q${L} -4 ${L + 1} 1Q${L} 4 ${L - 3} 4H-5Z`);
    else if (p.shoe === 'heel') { fillPath(c, `M-3.5 -3Q4 -4 ${L} 1Q${L + 1} 3 ${L - 2} 3.4L1 2 -1 5H-3Z`); }
    else if (p.shoe === 'sandal') fillPath(c, `M-3 -2Q5 -3 ${L} 1Q${L} 3 ${L - 2} 3H-4Z`);
    else fillPath(c, `M-4.5 -4Q3 -5.5 6 -2Q${L} -1 ${L + 1} 2Q${L} 4.4 ${L - 3} 4.4H-5Q-6 2 -4.5 -4Z`);
    c.restore();
  }

  /* Seats, for whoever sat down: no two the same either. */
  function seat(c, p, hipY, x0) {
    const kind = p.seat || 'chair';
    c.fillStyle = p.seatInk || '#515551';
    const top = hipY + 5, h = -top;
    if (kind === 'swing') {
      c.fillRect(-31, top, 65, 5); line(c, 'M-27 -45L-36 -232 M27 -45L38 -232', 1.9);
    } else if (['sofa', 'bed', 'bus'].includes(kind)) {
      c.fillRect(-22, top - 3, 57, 12); c.fillRect(-19, top + 8, 5, h - 7); c.fillRect(27, top + 8, 5, h - 7);
      if (kind !== 'bed') fillPath(c, `M-21 ${top}l-6 -40q1 -9 8 -6l8 45Z`);
    } else if (kind === 'stool') { ell(c, x0, top, 15, 3.5); seg(c, [x0 - 9, top], [x0 - 13, 0], 2, 1.6); seg(c, [x0 + 9, top], [x0 + 13, 0], 2, 1.6); c.fillRect(x0 - 11, top + h * .55, 22, 2); }
    else if (kind === 'chair') { c.fillRect(x0 - 18, top - 1, 38, 5); seg(c, [x0 - 16, top], [x0 - 16, 0], 2, 2); seg(c, [x0 + 18, top], [x0 + 19, 0], 2, 2); seg(c, [x0 - 17, top], [x0 - 21, top - 44], 2.4, 2.2); seg(c, [x0 - 21, top - 44], [x0 - 9, top - 46], 2, 2); }
    else if (kind === 'bench') { c.fillRect(x0 - 34, top - 1, 74, 5); c.fillRect(x0 - 30, top, 4, h); c.fillRect(x0 + 30, top, 4, h); }
    else if (kind === 'crate') { c.fillRect(x0 - 17, top - 1, 34, h + 1); cut(c, () => { c.fillRect(x0 - 13, top + 5, 26, 3); c.fillRect(x0 - 13, top + h * .5, 26, 3); }); }
    else { fillPath(c, `M${x0 - 26} 0V${top - 2}Q${x0 - 28} ${top - 40} ${x0 - 14} ${top - 46}Q${x0 - 8} ${top - 30} ${x0 - 10} ${top - 4}H${x0 + 24}Q${x0 + 32} ${top - 6} ${x0 + 30} ${top + 6}V0H${x0 + 24}V${top + 12}H${x0 - 20}V0Z`); }
  }

  function head(c, p, hx, hy, r) {
    c.save(); c.translate(hx, hy); c.rotate(p.tilt); c.scale(r * p.faceWidth, r);
    c.fillStyle = p.skin;
    const n = 1.02 + p.nose, ch = p.chin;
    fillPath(c, FACE + `L${n} .2L.93 .32L.97 .43L.91 .5L.95 .6C.95 .78 ${.8 + ch} .95 .48 .98L.3 1.2L-.32 1.2Z`);
    c.fillStyle = p.headwear || p.hairInk;
    const h = p.hair;
    if (h === 'partyhat') { fillPath(c, 'M-1 -.62L-.68 -2.6 1 -.69Z'); c.fillStyle = '#c39b6b'; dot(c, -.68, -2.6, .17); }
    for (const d of HAIR[h] || []) fillPath(c, d);
    if (h === 'topknot') dot(c, -.15, -1.3, .44);
    if (h === 'lowbun') dot(c, -1.08, .2, .44);
    if (h === 'afro') { dot(c, -.55, -.60, 1.11); for (let i = 0; i < 16; i++) { const a = -2.6 + i * .34; dot(c, -.55 + Math.cos(a) * 1.08, -.6 + Math.sin(a) * 1.04, .24); } }
    if (h === 'curls') {
      fillPath(c, HAIR.crop[0]); fillPath(c, 'M-.45 1.2L-1.12 1.28L-1.12 -.1L-.55 -.1Z');
      for (const [x, y] of [[-1.02, 1.28], [-1.16, .92], [-1.18, .56], [-1.14, .2], [-1.06, -.16], [-.95, -.5], [-.74, -.86], [-.44, -1.1], [-.08, -1.22], [.27, -1.19], [.56, -1.06], [.8, -.82]]) dot(c, x, y, .31);
    }
    if (h === 'braids') { fillPath(c, HAIR.crop[0]); for (let i = 0; i < 9; i++) dot(c, -.82 - i * .05, .35 + i * .32, .19 - i * .006); }
    if (h === 'beanie' && p.phase > .5) dot(c, -.02, -1.66, .3);
    if (h === 'sunhat') ell(c, .05, -.62, 2.05, .24);
    if (h === 'mortar') line(c, 'M.28 -1.3L.9 -1.05L1 -.6', .08);
    if (p.extras.includes('headphones')) { line(c, 'M-.1 -.05C-.3 -1.55 .5 -1.5 .35 -.1', .16); ell(c, .05, .05, .3, .38); }
    // A narrow lit cheek and a visible nose keep the profile readable under a hood.
    if (h === 'hijab') { c.fillStyle = p.skin; fillPath(c, 'M.39 -.56Q.81 -.66 .94 -.34L1 -.06 1.17 .17 .95 .27Q.97 .73 .63 .84Q.29 .67 .28 .31Q.15 -.24 .39 -.56Z'); }
    if (p.beard) {
      c.fillStyle=p.hairInk;
      fillPath(c, p.beard === 'full' ? 'M.04 .27q.13 .35 .41 .34l.46 -.13 .05 .20 -.08 .37 -.3 .24 -.53 -.18 -.27 -.42Z' : 'M.54 .39q.25 -.14 .44 -.02l-.02 .12 -.19 -.03 -.25 .1Z');
    }
    if (p.glasses === 'eclipse') { c.fillStyle = '#dfc591'; c.fillRect(-.2, -.30, 1.34, .38); c.fillStyle = '#262d38'; c.fillRect(.63, -.25, .44, .26); }
    else {
      c.fillStyle = '#514039'; ell(c, .70, -.16, .088, .056);
      line(c, 'M.50 -.33q.16 -.07 .32 .02', .045);
      c.fillStyle = 'rgba(66,45,40,.38)'; line(c, 'M.68 .59q.13 .024 .23 -.03', .037);
    }
    c.restore();
  }

  function arm(c, p, shoulder, spec, sleeve, limb) {
    const [ua, fa] = spec, up = 25 * limb ** .2, fore = 23 * limb ** .2;
    const elbow = add(shoulder, dir(ua, up)), wrist = add(elbow, dir(fa, fore));
    const thick = {long: [5.2, 4.2, 3.1], short: [5.8, 4, 2.9], thick: [6.6, 5.6, 4.4], puffy: [7.6, 6.6, 4.8], bell: [6.4, 6, 7.4], none: [4.6, 3.8, 2.8]}[sleeve];
    c.fillStyle = sleeve === 'none' ? p.skin : p.ink;
    seg(c, shoulder, elbow, thick[0] * limb, thick[1] * limb);
    if (sleeve === 'short') c.fillStyle = p.skin;
    seg(c, elbow, wrist, thick[1] * limb * (sleeve === 'short' ? .82 : 1), thick[2] * limb);
    const hand = add(wrist, dir(fa, 3.4));
    c.fillStyle = p.skin;
    c.save(); c.translate(hand[0], hand[1]); c.rotate(-rad(fa)); c.scale(limb, limb);
    fillPath(c, 'M-2.7 -3Q-.5 -4 2.3 -2.8L3.1 .5 4.2 2.4Q4.4 3.5 3 3.1L2 2.1 1.5 5.4Q-1.2 6.1 -2.2 3.7L-3.1 .8Z');
    c.restore();
    return {elbow, wrist, hand};
  }

  function clothingDetail(c, p, sw, sy, ww) {
    c.save();
    if (p.pattern === 'reflective') {
      c.fillStyle = '#e2dcc0'; c.fillRect(-ww, -24, ww * 2, 4); c.fillRect(-ww, -15, ww * 2, 3);
      c.fillRect(-sw + 7, sy + 2, 4, 21); c.fillRect(sw - 11, sy + 2, 4, 21);
    } else if (p.pattern === 'apron') {
      c.fillStyle = '#a69b77'; fillPath(c, 'M-7 -39h15l3 22 7 44h-35l5 -44Z');
      c.fillStyle = '#706e59'; c.fillRect(-7, -3, 15, 6);
    } else if (p.pattern === 'ten') {
      c.fillStyle = '#ede6ca'; c.font = 'bold 17px sans-serif'; c.textAlign = 'center'; c.fillText('10', 0, sy + 24);
    } else if (p.pattern === 'woven' || p.pattern === 'mourning') {
      c.fillStyle = p.pattern === 'woven' ? '#cfab82' : '#a34e4c';
      for (let y = -36; y < 0; y += 10) for (let x = -8; x < 12; x += 9) {
        fillPath(c, `M${x} ${y}l3 -3 3 3 -3 3Z`);
      }
    } else if (p.outfit === 'suit' || p.outfit === 'coat' || p.outfit === 'trench') {
      c.fillStyle = '#c4bbaa'; fillPath(c, `M-5 ${sy}H5L2 ${sy + 16}Z`);
      c.fillStyle = '#383b40'; line(c, `M-7 ${sy + 2}l-3 8 8 9 2 24`, 1.25);
    } else if (p.outfit === 'scrubs') {
      c.fillStyle = '#d1cfb0'; c.fillRect(5, sy + 10, 8, 5);
    } else if (p.outfit === 'gown') {
      c.fillStyle = '#b69a64'; fillPath(c, `M-9 ${sy}l8 10 8 -10 3 2 -10 17 -12 -17Z`);
    }
    if (p.wrap === 'dupatta') {
      c.fillStyle='#b68d76'; fillPath(c, `M-12 ${sy}q10 13 25 4l1 5q-15 6 -28 -3 -7 23 -8 49l-8 5q-1 -35 18 -60Z`);
    } else if (p.wrap === 'duvet') {
      c.fillStyle='#7f8795'; fillPath(c, `M-14 ${sy - 2}q14 10 26 1l8 41 19 15 -57 4Z`);
    }
    if (!p.pattern && !p.wrap && !['towel','gown'].includes(p.outfit)) {
      c.fillStyle='rgba(255,246,218,.19)'; line(c, `M${-sw + 3} ${sy + 10}q4 9 3 16 M${ww - 1} -13l-7 5`, 1);
    }
    c.restore();
  }

  function suitcase(c, x, y) {
    c.save(); c.translate(x, y); c.rotate(-.09);
    c.fillStyle = '#5b504b'; line(c, 'M-4 -33V-54H4V-33', 1.8);
    c.fillStyle = '#8c7057'; c.fillRect(-12, -35, 24, 31);
    c.fillStyle = '#423f3c'; dot(c, -8, -2, 2); dot(c, 8, -2, 2); c.restore();
  }
  function dog(c, x, y) {
    c.save(); c.translate(x, y); c.fillStyle = '#b09357';
    fillPath(c, 'M-29 -27Q-40 -32 -41 -43Q-38 -46 -32 -36L-20 -32Q-5 -37 10 -33L18 -41 21 -52 27 -43 33 -41 39 -37 37 -33 27 -32 20 -19 19 -1H15L13 -17 -6 -17 -16 -3 -18 0H-23L-16 -19 -23 -15 -28 -2H-32L-29 -15Z');
    c.fillStyle = '#d7ba69'; dot(c, 22, -44, 2); c.restore();
  }

  // Hand-held cutouts are drawn in the near hand's coordinate system.
  function heldObject(c, p) {
    switch (p.prop) {
      case 'clipboard':
        c.rotate(-.16); c.fillStyle = '#685747'; c.fillRect(-13, -25, 24, 32);
        c.fillStyle = '#e4d9bf'; c.fillRect(-11, -22, 20, 26); c.fillStyle = '#60635e'; c.fillRect(-5, -26, 10, 6);
        for (let y = -15; y < 0; y += 5) c.fillRect(-7, y, 12, .9);
        break;
      case 'sandwich':
        c.fillStyle = '#aa8155'; fillPath(c, 'M-14 -2l4 -13 22 -3 5 11 -6 6Z');
        c.fillStyle = '#678060'; fillPath(c, 'M-13 -6l29 -5 -2 4 -26 5Z'); break;
      case 'torch':
        c.fillStyle = '#4c5056'; fillPath(c, 'M-6 -3h16l8 -5v15l-8 -4H-6Z'); c.fillStyle = '#e6ce88'; c.fillRect(16,-7,2,13); break;
      case 'dates':
        c.fillStyle = '#76422d'; for (const [x,y] of [[0,-3],[4,-6],[8,-3]]) ell(c,x,y,2.8,1.9,-.3); break;
      case 'glove':
        c.fillStyle = '#777b88'; ell(c,0,0,5,4); c.fillStyle = '#f1f1d9';
        line(c, 'M1 -5v-6 M-2 -9l6 3 M-2 -6l6 -3', 1); break;
      case 'balloons':
        for (const [x,y,col] of [[-16,-65,'#b57868'],[12,-80,'#c0a66d'],[28,-53,'#789593']]) {
          c.fillStyle = '#645f5b'; line(c, `M0 0Q${x / 2} -21 ${x} ${y + 13}`, 1);
          c.fillStyle = col; ell(c,x,y,10.5,14);
        } break;
      case 'tambourine':
        c.fillStyle = '#a36d49'; c.lineWidth = 3.4; c.strokeStyle = c.fillStyle; c.beginPath(); c.arc(6,-10,10,0,TAU); c.stroke();
        c.fillStyle = '#e0cda0'; for (let i=0; i<6; i++) dot(c,6+10*Math.cos(i*TAU/6),-10+10*Math.sin(i*TAU/6),1.5); break;
      case 'rakhi':
        c.fillStyle = '#a83e3e'; line(c, 'M-8 -1Q-2 -6 4 -1t10 1', 1.8); c.fillStyle = '#d2ab59'; dot(c,4,-1,2.6); break;
      case 'sparkler':
        c.fillStyle = '#705a44'; line(c, 'M0 0l12 -22',1.4); c.fillStyle = '#eac278';
        for (let i=0;i<9;i++) { const a=i*TAU/9; line(c,`M${13+Math.cos(a)*3} ${-24+Math.sin(a)*3}l${Math.cos(a)*9} ${Math.sin(a)*9}`,1.3); } break;
      case 'marker': c.fillStyle = '#ddd1b6'; c.fillRect(0,-3,8,3); break;
      case 'mitt': c.fillStyle = '#a5a267'; ell(c,1,0,7,5,-.2); break;
      case 'phone': case 'camera':
        c.rotate(-.12); c.fillStyle='#41444b'; c.fillRect(-4,-13,9,16);
        c.fillStyle='#bbcbc2'; c.fillRect(-2.5,-11.5,6,11); break;
      case 'shoebox':
        c.fillStyle='#a78568'; c.fillRect(-16,-13,33,17);
        c.fillStyle='#d1af89'; fillPath(c,'M-19 -19l36 -2 2 7 -37 2Z'); c.fillStyle='#695044'; ell(c,7,-14,4,2.7); break;
      case 'notebook':
        c.fillStyle='#d6c6a7'; fillPath(c,'M-22 -16q11 -4 21 2 10 -6 22 -6l-2 17q-10 -1 -20 5 -10 -6 -21 -5Z');
        c.fillStyle='#8c7a66'; line(c,'M-1 -14v15',1.1); break;
      case 'soupCan': c.fillStyle = '#ab8d62'; c.fillRect(-4,-12,9,14); c.fillStyle = '#cbc5ac'; c.fillRect(-4,-13,9,2); break;
      case 'bowl': c.fillStyle='#bd9672'; fillPath(c,'M-14 -6h29q-2 15 -14 14Q-10 8 -14 -6Z'); break;
      case 'cereal':
        for (let i=0;i<4;i++) {
          c.save(); c.translate(i*2-4,-i*11); c.rotate((i%2 ? 1 : -1)*.055);
          c.fillStyle=['#bd9559','#a88552'][i%2]; c.fillRect(-18,-10,35,12);
          c.fillStyle='#e0c990'; c.fillRect(-13,-7,18,3); c.restore();
        } break;
      case 'oatMilk':
        c.fillStyle='#c5bea6'; fillPath(c,'M-5 2v-16l2 -6h8l4 6V2Z'); c.fillStyle='#65878a'; c.fillRect(-5,-12,14,6); break;
      case 'limes':
        c.fillStyle='#8a994f'; for(const [x,y] of [[-7,-4],[0,-9],[7,-4]]) dot(c,x,y,4.7); break;
      case 'turkey':
        c.fillStyle='#b19c80'; ell(c,10,12,15,9,-.12); ell(c,23,8,7,4,-.6); break;
      case 'map':
        c.fillStyle = '#d1c4a3'; fillPath(c,'M-22 -20l15 -4 15 4 14 -5v27l-14 4 -15 -4 -15 4Z');
        c.fillStyle = '#8e9b84'; line(c,'M-19 -8l11 4 9 -8 8 6 10 -4',1.8);
        c.fillStyle = '#a4987d'; line(c,'M-7 -23v24 M8 -20v25',1); break;
      case 'cake':
        c.fillStyle='#cfaf8d'; c.fillRect(-17,-12,34,15); c.fillStyle='#e3cbbb'; c.fillRect(-11,-23,22,12);
        c.fillStyle='#a56c60'; c.fillRect(-17,-3,34,2); dot(c,0,-25,3); break;
      case 'chips':
        c.fillStyle='#b88760'; fillPath(c,'M-9 -19l5 2 4 -2 4 2 5 -2 -2 22H-7Z'); c.fillStyle='#e1c996'; ell(c,0,-7,5,3); break;
      case 'meshBag':
        c.fillStyle='#c3b99b'; line(c,'M-4 0q-10 21 -1 32q14 6 17 -5q0 -9 -9 -27 M-4 8l11 22 M0 6l10 19 M-4 20l8 -11 M-4 28L8 14',1.1); break;
      default: return false;
    }
    return true;
  }

  function props(c, p, hands, local, s, flip) {
    const {near, far} = hands, [hx, hy] = near.hand;
    c.save(); c.translate(hx, hy); const held = heldObject(c, p); c.restore();
    if (held) return;
    switch (p.prop) {
      case 'microphones':
        c.fillStyle = '#343841';
        for (const hand of [near.hand, far.hand]) { seg(c,hand,[hand[0]-4, hand[1]-10],1.7,2); dot(c,hand[0]-5,hand[1]-12,3.7); }
        break;
      case 'umbrella': seg(c, near.hand, [hx + 1, hy - 70], 1.3, 1.3);
        fillPath(c, `M${hx - 40} ${hy - 62}Q${hx - 34} ${hy - 96} ${hx + 1} ${hy - 98}Q${hx + 36} ${hy - 96} ${hx + 42} ${hy - 62}Q${hx + 30} ${hy - 69} ${hx + 21} ${hy - 62}Q${hx + 11} ${hy - 70} ${hx + 1} ${hy - 63}Q${hx - 9} ${hy - 70} ${hx - 19} ${hy - 62}Q${hx - 30} ${hy - 70} ${hx - 40} ${hy - 62}Z`); break;
      case 'cup': c.fillRect(hx - 3, hy - 9, 9, 10); fillPath(c, `M${hx + 6} ${hy - 7}a3 3 0 0 1 0 6`); break;
      case 'book': c.save(); c.translate(hx, hy); c.rotate(-.3); c.fillRect(-4, -16, 7, 24); c.restore(); break;
      case 'hairdryer': fillPath(c, `M${hx - 4} ${hy - 2}L${hx - 6} ${hy - 12}Q${hx - 4} ${hy - 20} ${hx + 6} ${hy - 19}L${hx + 20} ${hy - 17}V${hy - 10}L${hx + 4} ${hy - 9}L${hx + 2} ${hy}Z`); break;
      case 'sign': {
        const y = Math.min(near.hand[1], far.hand[1]) - 4, x = (near.hand[0] + far.hand[0]) / 2;
        c.save(); c.translate(x,y); if (flip) c.scale(-1,1);
        c.fillStyle = '#d9c8a6'; c.fillRect(-46,-25,92,27);
        c.fillStyle = '#83613d';
        if (p.sign === 'name') line(c, 'M-21 -5q7 -20 10 -14t-1 12q12 -17 10 -5t7 -3q-1 8 3 7t12 -5', 1.5);
        else { c.textAlign = 'center'; c.font = 'bold 9px sans-serif'; c.fillText(p.sign || '', 0,-8,87); }
        c.restore(); break;
      }
      case 'bass': case 'guitar': {
        const bx = local.ww + 6, by = -12, length = p.prop === 'bass' ? 55 : 43;
        c.fillStyle = p.prop === 'bass' ? '#726453' : '#b58159';
        dot(c,bx,by,13*s); dot(c,bx+8,by-12,9*s);
        seg(c,[bx+7,by-10],[bx+length,by-length],2.3,2); c.fillRect(bx+length-2,by-length-4,6,7);
        c.fillStyle = '#413c39'; dot(c,bx+4,by-6,3.4); break;
      }
      case 'drums': case 'sticks':
        c.fillStyle = '#c4a27b'; seg(c,near.hand,[hx+24,hy-14],1.2,1); seg(c,far.hand,[far.hand[0]+24,far.hand[1]-18],1.2,1); break;
      case 'shoulderbag': line(c, `M${local.sw * .6} ${local.sy + 2}L${-local.hw - 4} -10`, 1.8); fillPath(c, `M${-local.hw - 14} -16H${-local.hw + 2}L${-local.hw + 3} 4H${-local.hw - 15}Z`); break;
      case 'backpack': fillPath(c, `M${-local.sw + 1} ${local.sy + 6}Q${-local.sw - 13} ${local.sy + 6} ${-local.sw - 13} ${local.sy + 20}V-14Q${-local.sw - 12} -8 ${-local.sw - 2} -8Z`); break;
      case 'tote': line(c, `M${far.hand[0]} ${far.hand[1]}V${far.hand[1] + 8}`, 1.6); c.fillRect(far.hand[0] - 9, far.hand[1] + 6, 19, 20); break;
    }
  }

  /* Draw one person. x and feet are where they stand; size is an average adult's height there. */
  function draw(c, p, pose, x, feet, size, flip = false) {
    const B = BUILDS[p.build], limb = B.limb, o = OUTFITS[p.outfit];
    const scale = size / UNIT * p.height, L = p.leg;
    if (pose === 'soak') {
      c.save(); c.translate(x, feet); c.scale(flip ? -scale : scale, scale);
      c.fillStyle = '#7b9e9d'; ell(c, 0, -12, 30, 3.2); head(c, p, 0, -21, 11.4 * p.head);
      c.fillStyle = '#adc3bb'; ell(c, 4, -10, 24, 1.6); c.restore(); return;
    }
    const legPoses = {drive: 'sit', leash: 'walk', elder: 'stoop', arms: 'wide'};
    const legs = LEGS[pose] || LEGS[legPoses[pose]] || (pose === 'child' && p.phase > .6 ? LEGS.wide : LEGS.stand);
    let armSpec = pose === 'walk' ? ARMS.walk : pose === 'reach' ? (p.phase > .55 ? ARMS.wave : ARMS.reach)
      : pose === 'arms' ? ARMS.arms : pose === 'dance' ? ARMS.dance : pose === 'phone' ? ARMS.phone : pose === 'hug' ? ARMS.hug
      : pose === 'drive' ? ARMS.drive : pose === 'sit' ? ARMS[p.prop && ['cup', 'book', 'map', 'cake', 'chips', 'guitar'].includes(p.prop) ? 'hold' : 'knees']
      : pose === 'floor' ? ARMS.floor : pose === 'elder' ? (p.prop === 'cane' ? ARMS.cane : ARMS[p.arms])
      : pose === 'child' ? ARMS[['sides', 'wave', 'arms', 'hold', 'behind'][Math.floor(p.phase * 5)]] : ARMS[p.arms];
    if (p.prop === 'sign') armSpec = ARMS.up;
    if (p.prop === 'umbrella' && !['arms', 'dance', 'phone', 'hug', 'drive'].includes(pose)) armSpec = [[38, 160], armSpec[1]];
    if (['cake', 'map', 'chips'].includes(p.prop) && ['stand', 'child'].includes(pose)) armSpec = ARMS.hold;
    if (['guitar', 'bass'].includes(p.prop)) armSpec = [[34, 78], [55, 108]];
    if (p.gesture) armSpec = ARMS[p.gesture];
    const seated = !!legs.seat, ground = !!legs.ground;
    const hipY = seated || ground ? legs.hip : legs.hip * L;
    const hx = B.hw * .42;
    const lean = p.lean + (pose === 'hug' ? .12 : pose === 'reach' ? .05 : pose === 'drive' ? .06 : pose === 'dance' ? -.06 : 0);

    c.save(); c.translate(x, feet); c.scale(scale * (flip ? -1 : 1), scale);
    c.fillStyle = '#0d0f0e'; c.strokeStyle = '#0d0f0e';

    if (p.platform) { seat(c, {...p, seat: p.platform}, -45, 0); c.translate(0, -40); }
    if (pose === 'recline') { c.translate(-57, -14); c.rotate(1.49); }
    if (seated) seat(c, p, hipY, -2);
    c.fillStyle = p.lower;
    // Legs, then whatever hangs from the waist.
    const lw = legWidths(o.legs, limb), st = p.stance;
    const kneeY = k => seated || ground ? k[1] : k[1] * L;
    const nearKnee = [legs.n[0][0] + st * .3, kneeY(legs.n[0])], nearAnkle = [legs.n[1][0] + st, legs.n[1][1]];
    const farKnee = [legs.f[0][0] - st * .3, kneeY(legs.f[0])], farAnkle = [legs.f[1][0] - st, legs.f[1][1]];
    for (const [hip, knee, ankle, toe] of [[[-hx, hipY], farKnee, farAnkle, pose === 'walk'], [[hx, hipY], nearKnee, nearAnkle, false]]) {
      c.fillStyle = o.legs === 'bare' ? p.skin : p.lower;
      seg(c, hip, knee, lw[0], lw[1]);
      if (o.legs === 'shorts') c.fillStyle = p.skin;
      seg(c, knee, ankle, lw[1] * (o.legs === 'shorts' ? .66 : 1), lw[2]);
      if (p.pattern === 'pyjamas') { c.fillStyle = '#a49a99'; seg(c, knee, ankle, .8, .7); }
      c.fillStyle = p.shoe === 'sock' ? '#d2cbbb' : '#37363b';
      shoe(c, p, ankle, toe);
    }
    c.fillStyle = p.lower;
    fillPath(c, `M${-B.hw} ${hipY - 8}L${B.hw} ${hipY - 8}L${hx + lw[0]} ${hipY + 8}L${-hx - lw[0]} ${hipY + 8}Z`);
    if (o.hem) {
      c.fillStyle = p.ink;
      const hem = seated ? null : o.hem * (o.hem < -60 ? L : 1), fl = o.flare;
      const top = hipY - 16, w0 = B.ww + 1, w1 = B.hw + fl * .4;
      if (seated) {
        const k = nearKnee, drop = Math.min(48, Math.max(6, (o.hem + 60) * .9));
        fillPath(c, `M${-w1} ${top}L${-B.hw - 4} ${hipY + 6}L${k[0] + 5} ${k[1] - 4}L${k[0] + 7} ${k[1] + drop}L${k[0] - 4} ${k[1] + drop + 2}L${-2} ${hipY + 8}L${-B.hw - 2} ${hipY + 10}Z`);
      } else if (ground) {
        fillPath(c, `M${-w1} ${top}L${-B.hw - fl} ${-1}L${nearAnkle[0] + 6} ${-1}L${nearKnee[0] + 4} ${nearKnee[1] - 3}L${w1} ${top}Z`);
      } else {
        const swing = pose === 'walk' ? 7 : pose === 'dance' ? 10 : 0, wind = p.phase * 4;
        fillPath(c, `M${-w0} ${top}C${-w1} ${top + 14} ${-w1 - fl * .5} ${hem - 22} ${-w1 - fl - swing - wind} ${hem}Q0 ${hem + 4} ${w1 + fl + swing} ${hem - (pose === 'dance' ? 8 : 0)}C${w1 + fl * .4} ${hem - 22} ${w1} ${top + 14} ${w0} ${top}Z`);
      }
    }

    // The upper body leans from the hips.
    c.save(); c.translate(0, hipY); c.rotate(lean);
    const sy = -48 * p.torso, wy = -21, sw = B.sw + (['coat', 'suit', 'puffer'].includes(o.top) ? 2 : 0);
    const ww = ['coat', 'puffer', 'suit'].includes(o.top) ? Math.max(B.ww, B.hw - 1) + 2 : B.ww, hw = B.hw + (o.top === 'puffer' ? 3 : 0);
    const belly = B.belly + (o.top === 'puffer' ? 3 : 0);
    c.fillStyle = p.ink;
    fillPath(c, `M${-sw + 3} ${sy}Q${-sw - 1} ${sy + 1} ${-sw} ${sy + 7}C${-sw + 1} ${sy + 18} ${-ww - 1} ${wy - 6} ${-ww} ${wy}C${-ww} ${wy + 8} ${-hw} -6 ${-hw} 2L${hw} 2C${hw} -6 ${ww + belly} ${wy + 8} ${ww + belly} ${wy}C${ww + 1 + belly * .5} ${wy - 6} ${sw - 1} ${sy + 18} ${sw} ${sy + 7}Q${sw + 1} ${sy + 1} ${sw - 3} ${sy}Z`);
    c.fillStyle = p.skin;
    fillPath(c, `M${-4.4*limb} ${sy-11}h${8.8*limb}l1 11q-3 5 -9 1Z`);
    c.fillStyle = p.ink;
    if (o.top === 'hoodie') ell(c, -7, sy - 1, 9, 7, -.3);
    if (o.top === 'suit') fillPath(c, `M${-sw - 1} ${sy + 1}H${sw + 1}L${sw - 2} ${sy + 6}H${-sw + 2}Z`);
    if (o.top === 'puffer') { c.fillStyle = 'rgba(40,41,47,.38)'; for (let k = 1; k < 4; k++) line(c, `M${-hw} ${sy+k*12}q${hw} 3 ${hw*2+belly} 0`, 1.2); }
    if (o.top === 'towel') cut(c, () => c.fillRect(-sw, sy + 12, sw * 2 + 2, 1.6));
    if (o.top === 'overalls') cut(c, () => { c.fillRect(-sw + 4, sy + 3, 2, 13); c.fillRect(sw - 6, sy + 3, 2, 13); });
    if (o.belt) cut(c, () => c.fillRect(-ww - 2, wy + 2, ww * 2 + 4 + belly, 1.8));
    if (o.pallu) fillPath(c, `M${sw - 1} ${sy + 1}L${sw + 2} ${sy + 9}L${-sw + 4} ${wy + 8}C${-sw - 8} ${wy + 22} ${-sw - 18} 30 ${-sw - 15} ${48}L${-sw - 6} ${40}C${-sw - 8} 20 ${-sw - 4} ${sy + 18} ${-sw + 2} ${sy + 2}Z`);
    if (p.extras.includes('scarf')) {
      c.fillStyle = p.lower;
      ell(c, 0, sy - 3, 8.5 * limb, 5);
      const flow = (p.phase - .5) * 8;
      fillPath(c, `M-4 ${sy - 4}C-18 ${sy - 8 + flow} -30 ${sy - 2} -44 ${sy - 9 + flow}C-36 ${sy + 2} -22 ${sy + 4} -2 ${sy + 2}Z`);
    }
    clothingDetail(c, p, sw, sy, ww);
    const local = {sw, ww, hw, sy};
    const sleeve = o.sleeve;
    const sx = sw * .8;
    const far = arm(c, p, [-sx, sy + 5], armSpec[1], sleeve, limb);
    const near = arm(c, p, [sx, sy + 5], armSpec[0], sleeve, limb);
    // Head.
    const r = 11.4 * p.head;
    const fwd = p.age === 'elder' ? 4 : 1;
    head(c, p, fwd + 1, sy - 8 - r * .95, r);
    c.fillStyle = '#44454c';
    props(c, p, {near, far}, local, 1, flip);
    if (pose === 'phone') { c.fillRect(near.hand[0] - 3, near.hand[1] - 9, 5, 12); }
    if (p.prop === 'microwave') {
      // A cardboard microwave costume, with its window cut out.
      c.fillStyle = '#b79064'; c.fillRect(-sw - 10, sy - 2, sw * 2 + 24, 56);
      c.fillStyle = '#544743';
      c.fillRect(-sw - 4, sy + 6, sw * 1.4 + 6, 32); dot(c, sw + 6, sy + 13, 4); dot(c, sw + 6, sy + 28, 2.3);
    }
    if (p.prop === 'cane' && pose === 'elder') {
      c.restore();
      // cane in world coordinates: from the hand straight to the ground
      const hw0 = near.hand;
      const ca = Math.cos(lean), sa = Math.sin(lean);
      const wx = hw0[0] * ca - hw0[1] * sa, wy0 = hw0[0] * sa + hw0[1] * ca + hipY;
      seg(c, [wx, wy0], [wx + 6, 0], 1.6, 1.6); fillPath(c, `M${wx - 1} ${wy0 + 2}Q${wx - 1} ${wy0 - 7} ${wx + 7} ${wy0 - 5}`);
    } else c.restore();
    // Things that stand beside them.
    if (pose === 'drive') { c.lineWidth = 3.4; c.beginPath(); c.ellipse(52, hipY - 30, 5, 16, .2, 0, TAU); c.stroke(); seg(c, [52, hipY - 14], [60, hipY + 4], 2, 2); }
    if (p.prop === 'bike') {
      c.save(); c.scale(1.34, 1.34); bike(c, -10, -.5);
      c.fillStyle = '#615753'; line(c, 'M24 -45L32 -62 43 -64', 2);
      c.fillStyle = '#c2ad7e'; dot(c, 40, -65, 2.8); c.restore();
    }
    if (p.prop === 'incubator') {
      c.save(); c.translate(77, 0); c.fillStyle = '#70878a';
      fillPath(c, 'M-27 -66h55v6h-55Z M-20 -60h4v54h-4Z M18 -60h4v54h-4Z');
      line(c, 'M-26 -66v-29l8 -10h35l10 10v29', 2.4); c.fillStyle = '#c2a292';
      ell(c, 3, -73, 5, 4); c.fillStyle = '#c8c3b1'; ell(c, -6, -72, 8, 4); c.restore();
    }
    if (['suitcase', 'twoCases'].includes(p.prop)) {
      suitcase(c, -30, 0); if (p.prop === 'twoCases') suitcase(c, -57, 0);
    }
    if (p.prop === 'streetDog') dog(c, 84, 0);
    if (p.prop === 'pizza') {
      c.fillStyle = '#a98664'; fillPath(c, 'M28 -2l9 -15 34 -1 11 12 -3 7Z');
      c.fillStyle = '#d0ae80'; fillPath(c, 'M37 -17l-3 -19 33 -1 4 19Z');
      c.fillStyle = '#bd7955'; ell(c, 55, -7, 16, 5);
    }
    if (p.prop === 'drums') {
      c.fillStyle = '#75564e'; ell(c, 49, -20, 20, 19); c.fillRect(30, -24, 38, 11);
      c.fillStyle = '#c6a978'; ell(c, 54, -72, 21, 2.8); c.fillRect(53, -71, 2, 67);
      c.fillStyle = '#67787c'; c.fillRect(15, -56, 27, 11); c.fillRect(26, -45, 2, 44);
    }
    if (p.prop === 'leash') { c.fillStyle='#695a4b'; line(c, `M${near.hand[0]} ${hipY + near.hand[1]}Q50 ${-30} 68 -20`, 1); fillPath(c, 'M56 0L58 -12Q60 -20 72 -20L84 -22 86 -28 92 -24 92 -18 86 -14 84 0H80L79 -10 64 -10 62 0Z'); }
    c.restore();
  }
  function bike(c, x, y) {
    c.save(); c.translate(x, y); c.lineWidth = 2.6; c.lineCap = 'round';
    for (const wx of [-2, 46]) { c.beginPath(); c.arc(wx, -17, 16, 0, TAU); c.stroke(); }
    c.strokeStyle = '#ae5045'; c.lineWidth = 3.2;
    c.stroke(new Path2D('M-2 -17L14 -42 34 -42 46 -17 M14 -42L22 -17 34 -42 M22 -17H-2 M34 -42L32 -50H40 M14 -42L12 -48H4'));
    c.restore();
  }

  /* Lay out the people of one memory along the floor of the people layer. */
  function layout(m, W, feet) {
    const {participants} = castOf(m);
    const base = participants.length > 5 ? 205 : 244;
    const placed = participants.map(q => ({
      ...q, x: q.x * W, feet: feet + (q.profile.depth || 0), size: base * (q.profile.age === 'child' && q.size < 1 ? Math.sqrt(q.size) : q.size), flip: q.profile.flip ?? (q.x > .5)
    }));
    // People who hugged stand together, facing each other.
    for (let i = 0; i + 1 < placed.length; i++) {
      if (placed[i].pose === 'hug' && placed[i + 1].pose === 'hug') {
        const mid = (placed[i].x + placed[i + 1].x) / 2, gap = placed[i].size * .12;
        Object.assign(placed[i], {x: mid - gap, flip: false}); Object.assign(placed[i + 1], {x: mid + gap, flip: true}); i++;
      }
    }
    return placed;
  }
  function drawScene(c, m, W, feet) {
    const placed = layout(m, W, feet);
    if (m.id === 'w-aurora') {
      c.fillStyle='#76999a'; ell(c,W*.5,feet-15,W*.22,23); c.fillStyle='#a4b9ae'; ell(c,W*.5,feet-17,W*.205,15);
    }
    for (const q of placed) draw(c, q.profile, q.pose, q.x, q.feet + 1, q.size, q.flip);
    return placed;
  }
  function drawCrowds(c, m, W, floor) {
    for (const crowd of castOf(m).crowds) {
      const cols = Math.min(8, crowd.members.length);
      const step = Math.min(45, W * .26 / cols);
      const width = step * (cols - 1), center = Math.max(width / 2 + 32, Math.min(W - width / 2 - 32, crowd.x * W));
      crowd.members.forEach(({profile, pose}, i) => {
        const row = Math.floor(i / cols), col = i % cols;
        const x = center - width / 2 + col * step + (row % 2) * 9;
        const y = floor - 13 + row * 14 - (Math.ceil(crowd.members.length / cols) - 1) * 14;
        draw(c, profile, pose, x, y, (126 + row * 8) * crowd.size, crowd.x > .5);
      });
    }
  }
  return {castOf, draw, layout, drawScene, drawCrowds};
})();
