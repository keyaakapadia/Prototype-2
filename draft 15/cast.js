/* Staging from the written memories. Keys are the role labels in the archive. */
const CAST = {
  'w-raksha': {
    Nani: {pose: 'sit', seat: 'swing', outfit: 'saree', hair: 'lowbun'},
    'my brother': {gesture: 'offer', x: .45}, me: {pose: 'floor', gesture: 'tie', flip: true, x: .54, prop: 'rakhi'},
    cousins: {pose: 'floor', count: 9}
  },
  'w-knock': {
    me: {shoe: 'sock', outfit: 'pyjamas', ink: '#687686', hair: 'ponytail', lean: .04},
    'my best friend': {outfit: 'coat', ink: '#8f5f52', hair: 'curls', lean: .03, prop: 'suitcase'}
  },
  'w-seagull': {
    me: {gesture: 'lift', prop: 'sandwich', outfit: 'shorts'}, 'Priya, filming': {gesture: 'film', flip: true}, Tom: {pose: 'recline', outfit: 'shorts'}
  },
  'w-nani-call': {me: {outfit: 'coat', hair: 'long'}, 'Nani, far away': {pose: 'sit', seat: 'armchair'}},
  'w-microwave': {
    Dad: {gesture: 'offer', prop: 'torch', beard: 'full'}, 'Mrs. Kowalski': {lean: .58, gesture: 'knees', flip: true}, 'trick-or-treaters': {age: 'child'}
  },
  'w-aurora': {me: {pose: 'soak', hair: 'crop', tilt: -.58}, 'my sister': {pose: 'soak', hair: 'topknot', tilt: -.78}},
  'w-iftar': {
    me: {pose: 'floor', gesture: 'offer', x: .42},
    "an auntie I'd never met": {pose: 'floor', gesture: 'offer', hair: 'hijab', headwear: '#ad92ba', prop: 'dates', flip: true, x: .54},
    'families on the carpet': {pose: 'floor'}
  },
  'w-towel': {'me, in a towel': {ink: '#d9cec1', shoe: 'bare', gesture: 'crossed'}, 'a man in a suit': {lean: .30, ink: '#36404a'}},
  'w-first-snow': {me: {tilt: -.52, gesture: 'offer', outfit: 'puffer', prop: 'glove'}, 'a dog walker': {depth: -25}},
  'w-sign': {
    'me, in the gown': {ink: '#353944'}, 'Mummy, with the sign': {sign: 'CONGRADULATIONS'},
    'my aunties': {outfit: 'maxi', ink: '#915c72', pattern: 'woven'}
  },
  'w-night-bus': {
    me: {lean: .39, tilt: .38, gesture: 'cover', seat: 'bus'},
    'a woman with chips': {seat: 'bus', ink: '#b1ac4c', pattern: 'reflective', gesture: 'offer'}
  },
  'w-cake': {
    Dad: {seat: 'bus'}, 'me, holding the cake': {seat: 'bus', gesture: 'hold', outfit: 'jeans'},
    'my sister': {pose: 'sit', seat: 'bus', prop: 'balloons', gesture: 'hold'}
  },
  'w-departures': {
    Mum: {gesture: 'palm', x: .455}, me: {gesture: 'palm', outfit: 'tunic', wrap: 'dupatta', x: .565, flip: true, prop: 'twoCases'}
  },
  'w-karaoke': {
    'Min-jun': {platform: 'sofa', prop: 'microphones', gesture: 'sing'},
    'Ji-woo': {prop: 'tambourine', gesture: 'lift'}, me: {pose: 'floor', gesture: 'cover', lean: .26}
  },
  'w-funeral': {
    Grandma: {pose: 'sit', seat: 'chair'}, 'Auntie Akosua': {outfit: 'maxi', ink: '#933e40', gesture: 'hug', x: .43},
    me: {gesture: 'hug', x: .525, flip: true, outfit: 'dress', ink: '#38393e', shoe: 'sandal'}, 'family in red and black': {ink: '#41383a', pattern: 'mourning'}
  },
  'w-vending': {me: {lean: .78, tilt: .22, gesture: 'hold', prop: 'soupCan', flip: false}},
  'w-nicu': {Mom: {seat: 'armchair', lean: .26}, 'me, eleven': {age: 'child', outfit: 'hoodie', prop: 'incubator'}, 'the nurse': {prop: 'clipboard', hair: 'topknot', ink: '#598b87', gesture: 'hold'}},
  'w-turkey': {
    Grandma: {seat: 'chair'}, 'Aunt Linda': {gesture: 'knock', prop: 'turkey'}, 'Uncle Ray, with a hairdryer': {gesture: 'offer', flip: true},
    cousins: {count: 19}
  },
  'w-diwali': {
    aunties: {outfit: 'saree'}, Mum: {gesture: 'reach', x: .455},
    me: {age: 'child', gesture: 'lift', prop: 'sparkler', x: .53}, kids: {pose: 'run', age: 'child'}
  },
  'w-eclipse': {
    'Mr. Alvarez': {gesture: 'wave'}, me: {age: 'child', outfit: 'jeans', tilt: -.6, glasses: 'eclipse'}, 'the whole school': {age: 'child', glasses: 'eclipse', tilt: -.6, count: 30}
  },
  'w-mum-teacher': {
    'Mrs. Okafor': {gesture: 'reach', prop: 'marker'}, 'me, hand up': {age: 'child', pose: 'sit', seat: 'chair', gesture: 'handUp'},
    'the whole class': {age: 'child', pose: 'sit', seat: 'chair', count: 27}
  },
  'w-dog': {me: {flip: false, prop: 'streetDog'}},
  'w-final': {
    'strangers on chairs': {platform: 'chair', pose: 'arms'}, 'a man I\'d never met': {outfit: 'jeans', pattern: 'ten', x: .62, ink: '#466780'}
  },
  'w-crit': {classmates: {pose: 'sit', seat: 'chair', count: 8}, 'my professor': {seat: 'chair', lean: .39, prop: '', tilt: -.16}},
  'w-bathhouse': {
    Umma: {seat: 'stool', prop: 'mitt', gesture: 'reach', outfit: 'towel', seatInk: '#be838f', x: .43},
    me: {seat: 'stool', lean: .53, flip: false, outfit: 'towel', x: .53}, 'ajummas in the hot pool': {pose: 'soak'}
  },
  'w-like': {me: {seat: 'bed', wrap: 'duvet', prop: 'phone', gesture: 'scroll', tilt: .42, lean: .20}},
  'w-bike': {'Papa, far behind': {size: .58, depth: -28, outfit: 'trousers', beard: 'full', hair: 'crop'}, 'me, on my red bike': {pose: 'cycle', flip: false, gesture: 'drive', outfit: 'shorts'}},
  'w-abuela': {
    Abuela: {outfit: 'maxi', pattern: 'apron', prop: 'meshBag', gesture: 'point'},
    me: {gesture: 'reach', flip: true, x: .393}, 'Don Chucho': {beard: 'moustache', prop: 'limes', gesture: 'hold'}
  },
  'w-puppy': {
    Dad: {prop: 'shoebox', gesture: 'hold', outfit: 'coat'}, 'my brother': {pose: 'sit', age: 'child', seat: 'sofa'},
    me: {pose: 'sit', age: 'child', seat: 'sofa'}
  },
  'w-shortcut': {
    Dad: {seat: 'bus'}, 'Mom, with the map': {seat: 'bus'}, me: {pose: 'sit', age: 'child', seat: 'bus'},
    'my brother': {pose: 'sit', age: 'child', seat: 'bus'}
  },
  'w-arrivals': {
    'me, with short hair': {prop: 'suitcase', gesture: 'behind'}, Lola: {lean: .29, tilt: -.19, flip: true}, 'Tita Marites, with a sign': {sign: 'name'}
  },
  'w-therapist': {
    'me, in pyjama bottoms': {outfit: 'coat', pattern: 'pyjamas', prop: 'cereal', gesture: 'hold'},
    'my therapist': {prop: 'oatMilk', gesture: 'hold'}
  },
  'w-drive': {Dad: {seat: 'bus'}, me: {seat: 'bus', gesture: 'crossed', flip: false, lean: -.16}},
  'w-pizza': {me: {pose: 'crossleg', x: .43, prop: 'pizza'}, Dani: {pose: 'crossleg', x: .59}},
  'w-band': {
    'Lena, drums': {seat: 'stool', gesture: 'drive', prop: 'drums'}, 'me, bass': {prop: 'bass', outfit: 'jeans'},
    'Kofi, guitar': {flip: false}, 'nine people and a dog': {pose: 'arms', count: 9}
  },
  'w-packing': {me: {prop: 'notebook', gesture: 'hold', tilt: .43, lean: .26}},
  'r-20261116-143947': [{pose: 'reach', gesture: 'arms'}, {pose: 'walk'}, {pose: 'stand'}, {pose: 'floor'}],
  'r-20261116-145016': [{hair: 'partyhat'}, {hair: 'partyhat', tilt: -.18}],
  'r-20261116-151502': [{outfit: 'puffer', pose: 'run'}, {outfit: 'coat', gesture: 'lift'}, {outfit: 'hoodie'}, {outfit: 'trench', pose: 'walk'}],
  'r-20261116-233629': [{pose: 'sit', prop: 'bowl'}, {pose: 'sit'}, {pose: 'sit', prop: 'bowl'}, {pose: 'sit'}],
  'r-20261118-051424': [{age: 'child', pose: 'floor', prop: 'notebook', gesture: 'hold'}],
  'r-20261119-173725': [{age: 'child', prop: 'backpack'}, {pose: 'stand'}]
};
