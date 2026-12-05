/* The Shape of Memory · Draft 15 · the sound.
   Each memory is heard as several real field recordings at once, chosen from what the person
   wrote and picked in the form: the place underneath, the weather, what they heard, and the one
   sound that stayed. Every recording belongs to a sheet. As you travel in through the tunnel,
   the sound of the sheet you are at comes forward and the rest fall back. */
'use strict';
const Soundscape = (() => {
  const LOUD = {Silent: .45, Quiet: .62, Moderate: .78, Loud: .9, Overwhelming: 1};
  const OPEN_AIR = /street|terrace|sea|mountain|hills|park|campus|courtyard|wedding|scooter/;

  /* What the person wrote, matched to the sound it names. First match in each list wins. */
  const CUES = [
    [/firework|rocket|diwali/i, 'fireworks'], [/gull/i, 'gulls'], [/pebble|waves/i, 'pebbles'], [/cicada/i, 'cicadas'], [/knock/i, 'knock'],
    [/adhan/i, 'adhan'], [/monitor|beep/i, 'monitor'], [/penalt|football|the final|roar/i, 'stadium'], [/night bus/i, 'busRain'],
    [/brass|highlife/i, 'brass'], [/talking drum/i, 'talkingDrum'], [/cumbia/i, 'cumbia'], [/ballad|karaoke|key change/i, 'karaoke'],
    [/bass|gig|feedback|counting us in/i, 'band'], [/kishore/i, 'radioIndian'], [/radio|\bcd\b|eagles|song|meyhane/i, 'radio'],
    [/taxi|honk/i, 'horns'], [/siren/i, 'siren'], [/doorbell/i, 'doorbell'], [/vending/i, 'vending'], [/fridges/i, 'fridges'],
    [/ice machine/i, 'hum'], [/hairdryer/i, 'hairdryer'], [/pressure cooker/i, 'cooker'],
    [/shower|water slapping|bathhouse/i, 'shower'], [/duck/i, 'ducks'], [/gravel|tyres/i, 'car'], [/whimper|puppy/i, 'puppy'],
    [/dog|bark/i, 'dog'], [/chair creak/i, 'chair'], [/on the line/i, 'phone'], [/teacher|classroom/i, 'classroom'],
    [/kids|children|shriek/i, 'kids'], [/trolley|boarding|announcement|departure|arrival/i, 'airport'], [/haggl|vendor/i, 'vendors'],
    [/laugh/i, 'laughter'], [/cheer|hurray|everyone screaming/i, 'cheer'], [/applau|clap/i, 'applause'], [/leaves|wind/i, 'wind'], [/rain/i, 'rain']
  ];

  const GROUPS = [['brass', 'talkingDrum', 'cumbia', 'karaoke', 'band', 'radio', 'radioIndian'],
    ['rain', 'rainWindow', 'busRain', 'rainHeavy'], ['murmur', 'chatter', 'crowd', 'classroom'], ['bus', 'busRain', 'car', 'hum']];
  const PUBLIC = /hall|cafe|stage|market|airport|campus|wedding|courtyard|terrace/;
  const NATURE = /park|hills|mountain|campus|courtyard|wedding|garden/;

  function recipe(m) {
    const a = m.a, w = a.weather || [], hear = a.hear || [], text = [m.title, m.panes.sound, m.panes.second, m.said].join(' ');
    const night = /night/i.test(a.time || ''), out = OPEN_AIR.test(m.scene), level = LOUD[a.loud] ?? .78;
    const cold = w.some(x => /Cold|Snow/.test(x)), wet = w.some(x => /Rain|Monsoon/.test(x));
    const silent = hear.includes('Silence'), only = hear.length === 1 && silent, mix = [];
    const people = (m.people || []).reduce((n, p) => n + (p[4] || 1), 0);
    const india = /India|Mumbai|Delhi|Kashmir|Kolkata|Bengal|Pune|Bangalore|Bengaluru|Chennai|Jaipur|Ahmedabad|Hyderabad|Gujarat|Kerala/i.test([m.whereText, m.panes.place].join(' '));
    // One of each kind: one music, one rain, one crowd, one engine.
    const add = (key, sheet, gain = 1) => {
      if (!LIB[key] || mix.some(t => t.key === key || LIB[t.key][0] === LIB[key][0])) return false;
      const group = GROUPS.find(g => g.includes(key));
      if (group && mix.some(t => group.includes(t.key))) return false;
      mix.push({key, sheet, gain}); return true;
    };

    // What stayed: the sounds the person named, in their own words.
    let named = 0;
    for (const [pattern, key] of CUES) if (named < 2 && pattern.test(text) && add(key, 'second', 1)) named++;
    // What they heard.
    if (hear.includes('Traffic or city noise')) add(night ? 'cityNight' : 'traffic', 'sound', .9);
    if (hear.includes('Music')) add(india ? 'radioIndian' : 'radio', 'sound', .75);
    if (hear.includes('Wind or nature') && m.scene !== 'sea')
      add(/street|terrace|scooter/.test(m.scene) ? 'wind' : night && !cold ? 'crickets' : /Hot|Humid/.test(w.join()) ? 'cicadas' : 'birds', 'sound', .85);
    if (hear.includes('Rain or water')) add(m.scene === 'sea' ? 'pebbles' : m.scene === 'hall' ? 'shower' : m.scene === 'mountain' ? 'stream' : out ? 'rain' : 'rainWindow', 'sound', .85);
    if (hear.includes('A machine or hum')) add(m.scene === 'ward' ? 'monitor' : m.scene === 'shop' ? 'fridges' : 'hum', 'sound', .7);
    // Who was there: a room's worth of voices only when there was a room's worth of people.
    if (hear.includes('Voices or laughter') && !silent) {
      if (PUBLIC.test(m.scene)) add(/Loud|Overwhelming/.test(a.loud) ? 'crowd' : 'chatter', 'people', .8);
      else if (people >= 4) add('murmur', 'people', .8);
    }
    // The air.
    if (w.includes('Monsoon')) { add(out ? 'rainHeavy' : 'rainWindow', 'air', .85); add('thunder', 'air', .5); }
    else if (w.includes('Raining')) add(out ? 'rain' : 'rainWindow', 'air', .75);
    if (w.includes('Windy')) add(/mountain|hills/.test(m.scene) || a.loud === 'Overwhelming' ? 'gale' : 'wind', 'air', .7);
    if (w.includes('Snowing')) add(out ? 'snow' : 'winterWind', 'air', .6);
    if (out && w.includes('Hot') && !night && !cold) add('cicadas', 'air', .45);
    if (NATURE.test(m.scene) && night && !cold && !wet) add('crickets', 'air', .4);
    // The place underneath it all.
    const bed = {street: night ? 'cityNight' : 'traffic', terrace: 'cityNight', scooter: 'traffic', sea: 'beach', mountain: 'countryNight',
      hills: night ? 'countryNight' : 'meadow', park: night ? (cold ? 'winterWind' : 'crickets') : 'birds', campus: 'birds', courtyard: 'birds', wedding: 'birds',
      car: 'car', train: 'bus', airport: 'airport', market: 'market', kitchen: 'kitchen', ward: 'monitor', shop: 'fridges',
      cafe: silent ? 'roomtone' : 'chatter', hall: silent ? 'roomtone' : 'murmur', stage: 'murmur', corridor: 'hum'}[m.scene] || (silent || level < .7 ? 'roomtone' : null);
    if (bed) add(bed, 'place', only ? .35 : .55);
    if (!mix.length) add('roomtone', 'place', .5);
    for (const t of mix) t.gain *= (only ? .55 : level) * LIB[t.key][2];
    return mix.slice(0, 6);
  }

  /* ---------- playing ---------- */
  const api = {wanted: true, playing: false, ready: false, onchange: null};
  let tracks = [], focus = null, depth = 0, ticking = 0, ticket = 0, generation = 0;
  const changed = () => api.onchange && api.onchange();
  function target(t) {
    if (!api.wanted || !api.playing) return 0;
    const lift = focus === null ? .55 : focus === t.sheet ? 1 : focus === 'feeling' ? .4 : .5;
    return Math.min(1, t.gain * lift * (.75 + .25 * depth));
  }
  function tick() {
    ticking = 0; let moving = false;
    for (const t of tracks) {
      const goal = target(t), v = t.audio.volume, next = v + Math.sign(goal - v) * Math.min(Math.abs(goal - v), .025);
      t.audio.volume = clamp01(next); if (Math.abs(goal - next) > .002) moving = true;
    }
    for (const t of fading) { t.volume = clamp01(t.volume - .04); if (t.volume <= 0) { t.pause(); t.removeAttribute('src'); t.load(); } }
    fading = fading.filter(t => t.volume > 0);
    if (moving || fading.length) ticking = requestAnimationFrame(tick);
  }
  let fading = [];
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const wake = () => { if (!ticking) ticking = requestAnimationFrame(tick); };

  api.load = m => {
    ticket++;
    fading.push(...tracks.map(t => t.audio)); tracks = [];
    const gen = ++generation;
    tracks = recipe(m).map(t => {
      const audio = new Audio(), [path, , , gap] = LIB[t.key];
      audio.src = path; audio.preload = 'auto'; audio.volume = 0;
      if (Array.isArray(gap)) {
        // A sound that happened, not a hum: it comes back now and then, never on a loop.
        audio.addEventListener('ended', () => setTimeout(() => {
          if (gen === generation && api.playing && api.wanted) { audio.currentTime = 0; audio.play().catch(() => {}); }
        }, (gap[0] + Math.random() * (gap[1] - gap[0])) * 1000));
      } else {
        audio.loop = true;
        // Start each loop somewhere inside the recording, so the layers never line up the same way twice.
        audio.addEventListener('loadedmetadata', () => { if (isFinite(audio.duration) && audio.duration > 20) audio.currentTime = Math.random() * audio.duration * .6; }, {once: true});
      }
      return {...t, audio};
    });
    api.ready = tracks.length > 0; api.playing = false; focus = null; depth = 0;
    if (api.wanted) api.start(); else changed();
    wake();
  };
  api.start = async () => {
    const mine = ticket;
    if (!api.wanted || !tracks.length) { changed(); return; }
    const results = await Promise.allSettled(tracks.map(t => t.audio.play()));
    if (mine !== ticket) return;
    api.playing = results.some(r => r.status === 'fulfilled');
    changed(); wake();
  };
  api.toggle = () => {
    api.wanted = !api.wanted;
    if (api.wanted) api.start();
    else { ticket++; api.playing = false; for (const t of tracks) { t.audio.pause(); t.audio.volume = 0; } changed(); }
  };
  api.listen = (sheet, progress) => { focus = sheet; depth = progress; wake(); };
  api.state = () => tracks.map(t => ({key: t.key, sheet: t.sheet, volume: +t.audio.volume.toFixed(2), ready: t.audio.readyState, paused: t.audio.paused, error: t.audio.error && t.audio.error.code}));
  api.credits = () => tracks.map(t => {
    const entry = LIB[t.key], [path, name] = entry, license = entry[entry.length - 1];
    return {name, license, page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(decodeURIComponent(path.split('/').pop())),
      role: {second: 'what stayed', sound: 'what was heard', people: 'who was there', air: 'the air', place: 'the place'}[t.sheet]};
  });

  /* ---------- the recordings: Wikimedia Commons field recordings, credited in the note ---------- */
  const LIB = {
    traffic: ["https://upload.wikimedia.org/wikipedia/commons/5/5d/Sunday_in_the_city_street_noise1.ogg", "Sunday in the city street noise", 0.8, "Public domain"],
    cityNight: ["https://upload.wikimedia.org/wikipedia/commons/9/9d/Cebu_City_at_night.ogg", "Cebu City at night", 0.75, "CC BY-SA 4.0"],
    car: ["https://upload.wikimedia.org/wikipedia/commons/c/c5/WWS_FSRTarpan233vancarinterior.ogg", "Inside a moving van", 0.75, "CC BY 4.0"],
    bus: ["https://upload.wikimedia.org/wikipedia/commons/9/91/Bus_drive_ambience_with_talk.ogg", "Bus drive ambience with talk", 0.8, "Public domain"],
    busRain: ["https://upload.wikimedia.org/wikipedia/commons/c/c4/Paisaje_Sonoro_Lluvia_En_Transporte_Publico.ogg", "Rain on public transport", 0.9, "CC BY-SA 4.0"],
    rain: ["https://upload.wikimedia.org/wikipedia/commons/1/15/Sound_of_light_rainfall.ogg", "Light rainfall", 0.8, "CC BY-SA 4.0"],
    rainWindow: ["https://upload.wikimedia.org/wikipedia/commons/4/41/Rain_against_the_window.ogg", "Rain against the window", 0.8, "Public domain"],
    rainHeavy: ["https://upload.wikimedia.org/wikipedia/commons/c/cb/Heavy_rain_in_Glenshaw%2C_PA.ogg", "Heavy rain in Glenshaw, PA", 0.75, "CC BY-SA 3.0"],
    thunder: ["https://upload.wikimedia.org/wikipedia/commons/b/bb/Rain_and_thunder_%281%29.ogg", "Rain and thunder", 0.6, "Public domain"],
    wind: ["https://upload.wikimedia.org/wikipedia/commons/7/7c/Bourne_woods_windy_2020-05-05_0753.mp3", "Bourne Woods, windy", 0.85, "CC BY-SA 4.0"],
    gale: ["https://upload.wikimedia.org/wikipedia/commons/2/2d/Howling_wind.ogg", "Howling wind", 0.6, "CC0"],
    winterWind: ["https://upload.wikimedia.org/wikipedia/commons/2/2d/Howling_wind.ogg", "Howling wind", 0.35, "CC0"],
    snow: ["https://upload.wikimedia.org/wikipedia/commons/e/e7/Walking_through_snow.mp3", "Walking through snow", 0.5, "CC BY 4.0"],
    birds: ["https://upload.wikimedia.org/wikipedia/commons/2/2b/Atmo_%E2%80%93_V%C3%B6gel_klar.mp3", "Birds, clear morning", 0.7, "CC BY-SA 4.0"],
    meadow: ["https://upload.wikimedia.org/wikipedia/commons/0/0e/Gentle_breeze_and_birds_singing.ogg", "Gentle breeze and birds singing", 0.7, "Public domain"],
    crickets: ["https://upload.wikimedia.org/wikipedia/commons/7/71/Audio_H%C3%B6rbild_Grillenzirpen_-_nachts_um_3_im_F%C3%B6hrenwald_M%C3%B6dling.ogg", "Crickets at 3 a.m. in a pine wood", 0.6, "CC BY-SA 4.0"],
    countryNight: ["https://upload.wikimedia.org/wikipedia/commons/f/fb/Country_night_noise.ogg", "Country night noise", 0.6, "Public domain"],
    cicadas: ["https://upload.wikimedia.org/wikipedia/commons/9/90/%E8%9D%89%E9%B8%A3.ogg", "Cicadas", 0.55, "CC0"],
    pebbles: ["https://upload.wikimedia.org/wikipedia/commons/7/73/On_a_pebble_beach.ogg", "On a pebble beach", 0.9, "Public domain"],
    beach: ["https://upload.wikimedia.org/wikipedia/commons/0/04/Beach_sounds_South_Carolina.ogg", "Beach sounds, South Carolina", 0.75, "Public domain"],
    gulls: ["https://upload.wikimedia.org/wikipedia/commons/4/4b/Yellow-legged_Gull_-_Larus_michahellis_michahellis.ogg", "Yellow-legged gulls", 0.7, "CC BY-SA 4.0"],
    stream: ["https://upload.wikimedia.org/wikipedia/commons/9/91/Brook_sound.ogg", "A brook", 0.7, "CC BY 3.0"],
    fireworks: ["https://upload.wikimedia.org/wikipedia/commons/f/f9/Fireworks_in_distance_2.ogg", "Fireworks in the distance", 0.85, "Public domain"],
    stadium: ["https://upload.wikimedia.org/wikipedia/commons/1/17/Match_amical_France-USA_-_58241_spectateurs_-_Action_rat%C3%A9e_sur_faute_21h38.ogg", "A stadium crowd, 58,241 people", 0.75, "CC0"],
    applause: ["https://upload.wikimedia.org/wikipedia/commons/a/a3/Slow_starting_applause.ogg", "Slow starting applause", 0.6, [20, 40], "Public domain"],
    cheer: ["https://upload.wikimedia.org/wikipedia/commons/a/a8/Clapping_hurray.ogg", "Clapping and hurray", 0.6, [14, 30], "Public domain"],
    laughter: ["https://upload.wikimedia.org/wikipedia/commons/e/e5/72844_lonemonk_approx-800-laughter-and-clapter-1.wav", "An audience of 800 laughing (lonemonk)", 0.6, [16, 32], "CC BY 3.0"],
    knock: ["https://upload.wikimedia.org/wikipedia/commons/1/1c/Knocking_on_wood_or_door.ogg", "Knocking on a door", 0.8, [9, 20], "Public domain"],
    adhan: ["https://upload.wikimedia.org/wikipedia/commons/b/b0/Beautiful_adhan.ogg", "The adhan", 0.6, "CC0"],
    monitor: ["https://upload.wikimedia.org/wikipedia/commons/8/81/Heart_Monitor_Beep--freesound.org.oga", "A heart monitor", 0.35, "CC0"],
    brass: ["https://upload.wikimedia.org/wikipedia/commons/6/6e/F%C3%A9lix_Blume_-_Death_in_Haiti_-_Bonus_Disc_-_17_Maestro_Walter%27s_Brass_Band%2C_Final_March_-_JEZI_OU_KONNEN.ogg", "Maestro Walter's Brass Band, funeral march (Félix Blume)", 0.7, "CC BY 3.0"],
    talkingDrum: ["https://upload.wikimedia.org/wikipedia/commons/2/24/The_sound_of_the_talking_drum_when_its_been_played.ogg", "A talking drum", 0.7, "CC BY-SA 4.0"],
    cumbia: ["https://upload.wikimedia.org/wikipedia/commons/4/4b/Cumbia_Paname%C3%B1a.ogg", "Cumbia panameña", 0.55, "Public domain"],
    radio: ["https://upload.wikimedia.org/wikipedia/commons/5/56/Steve_Combs_-_10_-_Pop_Demo.ogg", "Pop Demo (Steve Combs)", 0.4, "CC BY 4.0"],
    band: ["https://upload.wikimedia.org/wikipedia/commons/4/48/Ramen_Band_-_Bird.ogg", "Bird (Ramen Band)", 0.5, "CC BY-SA 4.0"],
    siren: ["https://upload.wikimedia.org/wikipedia/commons/a/ae/American_police_siren_i.ogg", "A police siren", 0.3, [22, 45], "Public domain"],
    doorbell: ["https://upload.wikimedia.org/wikipedia/commons/f/f5/Doorbell-classic-dingdong.ogg", "A doorbell", 0.5, [12, 26], "Public domain"],
    vending: ["https://upload.wikimedia.org/wikipedia/commons/d/d0/WWS_Reversevendingmachinefromthecustomersside.ogg", "A vending machine", 0.8, "CC BY 4.0"],
    hum: ["https://upload.wikimedia.org/wikipedia/commons/c/cb/Ventilador.ogg", "A fan humming", 0.55, "CC BY-SA 4.0"],
    fridges: ["https://upload.wikimedia.org/wikipedia/commons/d/d6/Supermarket_prize_scan_packing_bought_stuff_people.ogg", "A supermarket checkout", 0.6, "Public domain"],
    shower: ["https://upload.wikimedia.org/wikipedia/commons/b/bd/Shower.ogg", "Showers", 0.7, "Public domain"],
    ducks: ["https://upload.wikimedia.org/wikipedia/commons/1/15/Ambient_sound_small_pond_with_ducks_in_Berlin_2026-05-17.oga", "A small pond with ducks, Berlin", 0.8, "CC BY-SA 4.0"],
    dog: ["https://upload.wikimedia.org/wikipedia/commons/5/53/Calle_con_perros_ladrando.ogg", "A street with dogs barking", 0.55, "CC BY-SA 4.0"],
    chair: ["https://upload.wikimedia.org/wikipedia/commons/e/e0/Assorted_creaking_noises_of_office_chair.ogg", "A creaking office chair", 0.6, "Public domain"],
    phone: ["https://upload.wikimedia.org/wikipedia/commons/8/8c/Mobile_phone_interference.ogg", "Mobile phone interference", 0.35, [4, 12], "Public domain"],
    classroom: ["https://upload.wikimedia.org/wikipedia/commons/1/10/Ambient_classroom_mono.ogg", "A classroom", 0.75, "Public domain"],
    kids: ["https://upload.wikimedia.org/wikipedia/commons/7/7a/Ambient_sound_children_playing_in_a_park_2026-05-19.oga", "Children playing in a park", 0.65, "CC BY-SA 4.0"],
    airport: ["https://upload.wikimedia.org/wikipedia/commons/8/82/Airport_station_bulleti.ogg", "Airport station announcements", 0.75, "Public domain"],
    vendors: ["https://upload.wikimedia.org/wikipedia/commons/4/47/Venta_callejera_de_jitomate_y_calabacita.ogg", "A street vendor calling, Xalapa", 0.8, "CC BY-SA 4.0"],
    market: ["https://upload.wikimedia.org/wikipedia/commons/d/d1/Carbon_Market_at_Night_in_Cebu_City.ogg", "Carbon Market at night, Cebu City", 0.75, "CC BY-SA 4.0"],
    kitchen: ["https://upload.wikimedia.org/wikipedia/commons/3/31/Lavando_trastes.ogg", "Washing dishes", 0.6, "CC BY-SA 4.0"],
    murmur: ["https://upload.wikimedia.org/wikipedia/commons/9/94/Chattering_of_people_at_Indic_wikimedia_hackathon.ogg", "A room of people talking", 0.85, "CC BY-SA 4.0"],
    chatter: ["https://upload.wikimedia.org/wikipedia/commons/b/b5/Restaurant_ambience.ogg", "Restaurant ambience", 0.8, "Public domain"],
    crowd: ["https://upload.wikimedia.org/wikipedia/commons/b/b5/Restaurant_ambience.ogg", "Restaurant ambience", 1.0, "Public domain"],
    roomtone: ["https://upload.wikimedia.org/wikipedia/commons/5/56/Clock_ticking.ogg", "A clock ticking", 0.3, "Public domain"],
    pool: ["https://upload.wikimedia.org/wikipedia/commons/5/5b/Indoor_swimming_pool_hall.ogg", "An indoor pool hall", 0.6, "Public domain"],
    giggle: ["https://upload.wikimedia.org/wikipedia/commons/5/51/Bursting_out_laughing.ogg", "Bursting out laughing", 0.6, [10, 24], "Public domain"],
    radioIndian: ["https://upload.wikimedia.org/wikipedia/commons/4/49/Phule_phule_dhole_dhole_%28Rabindra_Sangeet%29_on_Electric_guitar_by_Paramanu_Sarkar.ogg", "Phule phule dhole dhole, on electric guitar (Paramanu Sarkar)", 0.4, "CC BY 4.0"],
    karaoke: ["https://upload.wikimedia.org/wikipedia/commons/c/c2/Josh_Woodward_-_Swansong.ogg", "Swansong (Josh Woodward)", 0.55, "CC BY 3.0 us"],
    horns: ["https://upload.wikimedia.org/wikipedia/commons/a/a5/Circulation_carrefour.ogg", "Traffic at a crossroads", 0.7, "CC BY-SA 3.0"],
    cooker: ["https://upload.wikimedia.org/wikipedia/commons/9/9f/Kettle_whistle.ogg", "A kettle whistling", 0.35, [20, 40], "CC BY-SA 3.0"],
    puppy: ["https://upload.wikimedia.org/wikipedia/commons/7/7c/Puppy_at_a_night.ogg", "A puppy at night", 0.7, "CC0"]
  };
  return api;
})();
