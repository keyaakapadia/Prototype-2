// Field recordings from the archive and the PDsounds collection on Wikimedia Commons.
const RECORDINGS = {
  "w-raksha": {
    "file": "Rain.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/3/3d/Rain.ogg"
  },
  "w-knock": {
    "file": "Door handle creaking.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/7/74/Door_handle_creaking.ogg"
  },
  "w-seagull": {
    "file": "Gull 1.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/4/43/Gull_1.ogg"
  },
  "w-nani-call": {
    "file": "Birds songs and cars passing by.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/4/45/Birds_songs_and_cars_passing_by.ogg"
  },
  "w-microwave": {
    "file": "Knocking on wood or door.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/1/1c/Knocking_on_wood_or_door.ogg"
  },
  "w-aurora": {
    "file": "Country night noise.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/f/fb/Country_night_noise.ogg"
  },
  "w-iftar": {
    "file": "Cutting beet greens.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/7/7d/Cutting_beet_greens.ogg"
  },
  "w-towel": {
    "file": "Open metallic door.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/0/04/Open_metallic_door.ogg"
  },
  "w-first-snow": {
    "file": "Breeze birds and geese.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/5/5b/Breeze_birds_and_geese.ogg"
  },
  "w-sign": {
    "file": "Applause ii.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/0/09/Applause_ii.ogg"
  },
  "w-night-bus": {
    "file": "Food wrapper crumpling.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/f/f0/Food_wrapper_crumpling.ogg"
  },
  "w-cake": {
    "file": "Car on cobblestone.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/c/c4/Car_on_cobblestone.ogg"
  },
  "w-departures": {
    "file": "Airport station bulleti.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/82/Airport_station_bulleti.ogg"
  },
  "w-karaoke": {
    "file": "Moving a mic down on its stand.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/e/e8/Moving_a_mic_down_on_its_stand.ogg"
  },
  "w-funeral": {
    "file": "Drums.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/8e/Drums.ogg"
  },
  "w-vending": {
    "file": "Metal box springs open.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Metal_box_springs_open.ogg"
  },
  "w-nicu": {
    "file": "Gabbling baby 2 months old.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/2/2a/Gabbling_baby_2_months_old.ogg"
  },
  "w-turkey": {
    "file": "Freezer box opening closing.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/86/Freezer_box_opening_closing.ogg"
  },
  "w-diwali": {
    "file": "1 minute silvester at 2 30 am in berlin.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/5/58/1_minute_silvester_at_2_30_am_in_berlin.ogg"
  },
  "w-eclipse": {
    "file": "Gentle breeze and birds singing.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/0/0e/Gentle_breeze_and_birds_singing.ogg"
  },
  "w-mum-teacher": {
    "file": "Old school bell 1.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/9/9a/Old_school_bell_1.ogg"
  },
  "w-dog": {
    "file": "Getting ready to leave.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/1/1c/Getting_ready_to_leave.ogg"
  },
  "w-final": {
    "file": "Hurray.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/e/e8/Hurray.ogg"
  },
  "w-crit": {
    "file": "Assorted creaking noises of office chair.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/e/e0/Assorted_creaking_noises_of_office_chair.ogg"
  },
  "w-bathhouse": {
    "file": "Indoor swimming pool hall.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/5/5b/Indoor_swimming_pool_hall.ogg"
  },
  "w-like": {
    "file": "Mobile phone interference.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/8c/Mobile_phone_interference.ogg"
  },
  "w-bike": {
    "file": "Forest track 2.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/a/a2/Forest_track_2.ogg"
  },
  "w-abuela": {
    "file": "Flea market in the rain.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/1/10/Flea_market_in_the_rain.ogg"
  },
  "w-puppy": {
    "file": "Dog.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/e/e8/Dog.ogg"
  },
  "w-shortcut": {
    "file": "Highway from bridge center.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/5/5c/Highway_from_bridge_center.ogg"
  },
  "w-arrivals": {
    "file": "Hydraulic elevator ride.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/2/2e/Hydraulic_elevator_ride.ogg"
  },
  "w-therapist": {
    "file": "Cereal raisin bran.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/0/05/Cereal_raisin_bran.ogg"
  },
  "w-drive": {
    "file": "Buckling on seatbelt clattering.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/b/b3/Buckling_on_seatbelt_clattering.ogg"
  },
  "w-pizza": {
    "file": "Eating pizza.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/b/b6/Eating_pizza.ogg"
  },
  "w-band": {
    "file": "Fixing mic stand.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/6/60/Fixing_mic_stand.ogg"
  },
  "w-packing": {
    "file": "Closing an old door.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/6/62/Closing_an_old_door.ogg"
  },
  "r-20261116-143947": {
    "file": "Bathtub water splashes.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/83/Bathtub_water_splashes.ogg"
  },
  "r-20261116-145016": {
    "file": "Bursting out laughing.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/5/51/Bursting_out_laughing.ogg"
  },
  "r-20261116-151502": {
    "file": "Clapping hurray.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/a/a8/Clapping_hurray.ogg"
  },
  "r-20261116-191518": {
    "file": "Bird sings in the morning with cars in the background.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/c/c3/Bird_sings_in_the_morning_with_cars_in_the_background.ogg"
  },
  "r-20261116-211549": {
    "file": "Clock ticking.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/5/56/Clock_ticking.ogg"
  },
  "r-20261116-214201": {
    "file": "Baby yawning cute.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/7/74/Baby_yawning_cute.ogg"
  },
  "r-20261116-233629": {
    "file": "Cutlery on table.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/87/Cutlery_on_table.ogg"
  },
  "r-20261117-054600": {
    "file": "Church people walking steps with reverb.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/d/d5/Church_people_walking_steps_with_reverb.ogg"
  },
  "r-20261117-060956": {
    "file": "Bird singing.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/4/42/Bird_singing.ogg"
  },
  "r-20261117-160852": {
    "file": "Beat electronic.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/3/3c/Beat_electronic.ogg"
  },
  "r-20261118-051424": {
    "file": "Book paper pages assorted.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/7/79/Book_paper_pages_assorted.ogg"
  },
  "r-20261119-173725": {
    "file": "Ambient classroom mono.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/1/10/Ambient_classroom_mono.ogg"
  },
  "r-20261119-182858": {
    "file": "Birds singing in garden.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/80/Birds_singing_in_garden.ogg"
  },
  "r-20261120-235925": {
    "file": "Alarm clock ticking.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/8b/Alarm_clock_ticking.ogg"
  }
};
