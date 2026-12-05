/* The Shape of Memory · Draft 15 · names
   Every memory gets a plain name and one short line that says what happened.
   Submitted memories are named and described only from their listed answers and their
   consented titles, never from anything people wrote. */
const Names = (() => {
  const TABLE = {
    'w-raksha': ['Raksha Bandhan with the whole family', 'All sixteen of us together again after four years, and I tie a rakhi on my brother.'],
    'w-knock': ['My best friend’s surprise visit', 'After a year apart, my best friend flew in and knocked on my dorm door at 1 a.m.'],
    'w-seagull': ['The seagull that stole my sandwich', 'On Brighton beach, a seagull swooped down and took my whole sandwich.'],
    'w-nani-call': ['The phone call with Nani', 'Walking down Fifth Avenue on the phone with my grandmother, who said, “Come home soon.”'],
    'w-microwave': ['My microwave Halloween costume', 'I went trick-or-treating as a microwave, and a neighbour asked if I was a TV.'],
    'w-aurora': ['The northern lights from a hot spring', 'My sister and I watched the northern lights from a steaming pool in Iceland.'],
    'w-iftar': ['Iftar with strangers', 'On my first Ramadan away from home, a stranger at the mosque shared her dates with me.'],
    'w-towel': ['Locked out of my hotel room in a towel', 'The door clicked shut with the key inside, and I was in the hallway in a tiny towel.'],
    'w-first-snow': ['The first snow, alone at 2 a.m.', 'I stood alone in Washington Square Park as the first snow of the winter fell.'],
    'w-sign': ['The misspelled graduation sign', 'At my graduation, Mum held up a glittery sign that said CONGRADULATIONS.'],
    'w-night-bus': ['The night bus after the breakup', 'I was crying on the night bus after a breakup, and a stranger quietly passed me her chips.'],
    'w-cake': ['The birthday cake on the car floor', 'Dad braked for a tram on the way to Mum’s 50th, and her cake slid onto the floor.'],
    'w-departures': ['Saying goodbye at the airport', 'As I left home, Mum and I pressed our hands together through the departures glass.'],
    'w-karaoke': ['My friend’s karaoke high note', 'At karaoke in Seoul, Min-jun went for the high note and his voice cracked in half.'],
    'w-funeral': ['Dancing at Grandpa’s funeral', 'At my grandfather’s funeral in Ghana, my aunt pulled me up to dance through the tears.'],
    'w-vending': ['Thanking a vending machine', 'New to Tokyo and living alone, I bowed back to a vending machine that thanked me.'],
    'w-nicu': ['My baby sister breathing on her own', 'After five weeks in the neonatal unit, the nurse told us my baby sister could breathe on her own.'],
    'w-turkey': ['The frozen Thanksgiving turkey', 'Twenty-two relatives came for Thanksgiving, and the turkey was still frozen solid.'],
    'w-diwali': ['The Diwali power cut', 'The power went out on Diwali, so the whole building lit sparklers together on the terrace.'],
    'w-eclipse': ['The solar eclipse at school', 'Six hundred of us in the school parking lot watched the sun go black.'],
    'w-mum-teacher': ['Calling my teacher Mum', 'In Year 3, I put my hand up and called my teacher Mum in front of the whole class.'],
    'w-dog': ['The street dog who walked me home', 'In Istanbul, a street dog walked me all the way to my door, then trotted off.'],
    'w-final': ['Watching the World Cup final in a bar', 'In a bar full of strangers in Buenos Aires, Argentina won the World Cup on penalties.'],
    'w-crit': ['The silent class critique', 'I showed my work at a Parsons critique, and nobody said anything for forty seconds.'],
    'w-bathhouse': ['Mum scrubbing my back at the bathhouse', 'At a Korean bathhouse, my mum scrubbed my back and proudly showed me the mitt.'],
    'w-like': ['Accidentally liking my ex’s old photo', 'Scrolling seven years back through my ex’s profile, I accidentally liked a photo.'],
    'w-bike': ['Learning to ride a bike', 'Papa let go of my bike without telling me, and I was riding on my own.'],
    'w-abuela': ['Abuela haggling over limes', 'At a market in Mexico City, my grandmother haggled, won, then took one more lime for free.'],
    'w-puppy': ['The puppy in the shoebox', 'Dad came home soaking wet, holding a shoebox with a puppy inside.'],
    'w-shortcut': ['Dad’s shortcut that wasn’t', 'On a road trip, Dad’s “shortcut” through Nebraska ended at a barn.'],
    'w-arrivals': ['My grandmother didn’t recognise me', 'I flew home with a new pixie cut, and my lola didn’t recognise me at the airport.'],
    'w-therapist': ['Running into my therapist at the supermarket', 'In my pyjamas, holding four boxes of cereal, I bumped into my therapist.'],
    'w-drive': ['The silent drive after a fight', 'Dad and I drove home at midnight without speaking, until he said he was proud of me.'],
    'w-pizza': ['Our first night in our first apartment', 'Dani and I ate pizza on the floor of our empty new apartment.'],
    'w-band': ['Our band’s first gig', 'We played to nine people and a dog, and the dog howled along.'],
    'w-packing': ['Packing up my childhood room', 'I packed up my childhood bedroom, and the glow-in-the-dark stars on the ceiling still shone.'],

    'r-20261116-143947': ['The Plunge', 'A plunge into the freezing sea at sunset with a few others, thrilling and scary.'],
    'r-20261116-145016': ['Party City hats', 'Choosing party hats in a shop with one other person, with music and laughter.'],
    'r-20261116-151502': ['Georgetown Snow Day', 'A snow day on campus, out in the falling snow with a few others.'],
    'r-20261116-191518': ['What Not to Say', 'Out in the city at sunset with one other person, afraid of saying the wrong thing.'],
    'r-20261116-211549': ['A frightening day at the hospital', 'A crowded hospital full of loud voices, and an overwhelming fear.'],
    'r-20261116-214201': ['Two peas in a pod', 'An overwhelmingly happy day at the hospital, with a few people close by.'],
    'r-20261116-233629': ['Maggi at a Dhaba in Kashmir', 'Spicy Maggi noodles at a roadside café in Kashmir on a freezing evening.'],
    'r-20261117-054600': ['A quiet moment of love', 'A silent moment with one other person at an event, the smell of perfume, and overwhelming love.'],
    'r-20261117-060956': ['Sunset on a windy hill', 'Out in the hills at sunset with one other person, the wind roaring, and pure excitement.'],
    'r-20261117-160852': ['A late night out in the city', 'Out on the city streets late at night with a few people, music and laughter everywhere.'],
    'r-20261118-051424': ['My childhood playbook', 'A childhood morning alone at home, with music, voices and cooking drifting in.'],
    'r-20261119-173725': ['First school day', 'The first day of school: a quiet corridor, one other person, and a lot of nerves.'],
    'r-20261119-182858': ['A clear afternoon in the hills', 'A clear, windy afternoon outdoors with a few people, warm and nostalgic.'],
    'r-20261120-235925': ['A warm night in the courtyard', 'A humid night in the courtyard at home with a few people, quiet and happy.'],
  };

  /* A memory that arrives later, before it has a line of its own: built from its answers. */
  const PLACE = {'Home': 'at home', 'A shop': 'in a shop', 'School or campus': 'at school', 'Hospital': 'at the hospital',
    'On the street or in the city': 'in the city', 'Outdoors in nature': 'outdoors', 'At an event or venue': 'at an event'};
  const WHO = {'Just me': 'alone', 'One other person': 'with one other person', 'A few people': 'with a few people', 'A crowd': 'in a crowd'};
  function guess(m) {
    const a = m.a || {}, feeling = (m.feelingLabel || m.feeling || 'a feeling').toLowerCase();
    const place = PLACE[a.where] || 'somewhere I remember', who = WHO[a.who] || '';
    const name = m.title && !/^untitled/i.test(m.title) ? m.title : 'A moment of ' + feeling + ' ' + place;
    const line = ('A moment ' + place + (who ? ' ' + who : '') + ', full of ' + feeling + '.').replace(/\s+/g, ' ');
    return [name, line];
  }

  function of(m) { const [name, line] = TABLE[m.id] || guess(m); return {name, line}; }
  return {of};
})();
