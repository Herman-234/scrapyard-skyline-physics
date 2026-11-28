'use strict';
/* Scrapyard Skyline — content tables. Counts are the game's spine:
   18 buildable parts, 6 engineers with stories, 12 collapse trials,
   20 feats. Every name, story and number here is original to this game. */

const SKY_PARTS = [
  { id: 'beam',     name: 'Steel Beam',   hint: 'long, strong',      color: '#8fa3b5' },
  { id: 'girder',   name: 'Girder',       hint: 'extra stiff',       color: '#6b7f92' },
  { id: 'plank',    name: 'Wood Plank',   hint: 'light, snaps easy', color: '#c89b5a' },
  { id: 'wheel',    name: 'Wheel',        hint: 'rolls',             color: '#3d4a57' },
  { id: 'bigwheel', name: 'Big Wheel',    hint: 'monster roll',      color: '#2e3a46' },
  { id: 'motor',    name: 'Motor Wheel',  hint: 'spins itself',      color: '#d94f3d' },
  { id: 'spring',   name: 'Spring',       hint: 'bouncy joint',      color: '#7ddb8a' },
  { id: 'rope',     name: 'Rope',         hint: 'pulls, never pushes', color: '#e8dcc0' },
  { id: 'anchor',   name: 'Anchor',       hint: 'bolts to ground',   color: '#ffd27d' },
  { id: 'balloon',  name: 'Balloon',      hint: 'lifts things up',   color: '#ff7d9c' },
  { id: 'rocket',   name: 'Rocket',       hint: 'one big push',      color: '#ff6b35' },
  { id: 'crate',    name: 'Crate',        hint: 'heavy box',         color: '#a9804f' },
  { id: 'barrel',   name: 'Barrel',       hint: 'rolls + explodes?', color: '#4f8a6b' },
  { id: 'ramp',     name: 'Ramp',         hint: 'launch pad',        color: '#9a7bd9' },
  { id: 'hinge',    name: 'Hinge',        hint: 'swings free',       color: '#5ab8c9' },
  { id: 'piston',   name: 'Piston',       hint: 'pushes apart',      color: '#c9c95a' },
  { id: 'magnet',   name: 'Magnet',       hint: 'pulls steel near',  color: '#e05a8a' },
  { id: 'flag',     name: 'Flag',         hint: 'claim the sky',     color: '#ffc23d' },
];

const SKY_ENGINEERS = [
  { id: 'mira',  name: "Mira 'Solder'",   role: 'ex-shipyard welder',  color: '#ff9d5c',
    story: 'Mira welded hulls for 14 years, then the yard closed. She builds towers the way she built ships: no joint left untested.' },
  { id: 'budi',  name: 'Budi Rongsok',    role: 'scrap collector',     color: '#7ddb8a',
    story: 'Budi has hauled scrap since he was twelve. He can tell a good beam from a bad one by the sound it makes when you kick it.' },
  { id: 'sari',  name: 'Sari Kren',       role: 'crane operator',     color: '#5ab8c9',
    story: 'Sari ran the tallest crane in the port. She knows exactly how high a stack can go before the wind starts arguing with it.' },
  { id: 'agus',  name: "Agus 'Tahan'",    role: 'demolition tester',  color: '#ff6b6b',
    story: 'Agus spent a decade knocking buildings down. Now he builds them — just to find the one push that brings them down again.' },
  { id: 'dewi',  name: 'Dewi Las',        role: 'bridge inspector',   color: '#c9a7ff',
    story: 'Dewi inspected 300 bridges and failed eleven. She keeps a notebook of every collapse she has ever seen, with diagrams.' },
  { id: 'joko',  name: "Joko 'Angin'",    role: 'kite maker',         color: '#ffd27d',
    story: 'Joko builds kites that lift grown men. He joined the yard to prove a balloon and a prayer can hold up a whole skyline.' },
];

const SKY_TRIALS = [
  { id: 't1',  name: 'First Beam',      desc: 'Place any 5 parts in the yard.' },
  { id: 't2',  name: 'Three Floors',    desc: 'Reach a skyline of 3 floors.' },
  { id: 't3',  name: 'Six Floors',      desc: 'Reach a skyline of 6 floors.' },
  { id: 't4',  name: 'Ten Floors',      desc: 'Reach a skyline of 10 floors.' },
  { id: 't5',  name: 'Bridge the Gap',  desc: 'Span the red gap with no part touching the pit floor.' },
  { id: 't6',  name: 'Roller',          desc: 'Build a vehicle with 2+ wheels that rolls 300px.' },
  { id: 't7',  name: 'Survivor',        desc: 'Survive a QUAKE with 20+ sticks still standing.' },
  { id: 't8',  name: 'Bomb Squad',      desc: 'Survive a BOMB blast with 15+ sticks still standing.' },
  { id: 't9',  name: 'Sky Flag',        desc: 'Plant a flag at 8 floors or higher.' },
  { id: 't10', name: 'Balloon Lift',    desc: 'Lift a crate 200px using balloons.' },
  { id: 't11', name: 'Big Build',       desc: 'Have 60 parts standing at once.' },
  { id: 't12', name: 'Skyline Master',  desc: 'Reach 12 floors and survive a QUAKE.' },
];

const SKY_FEATS = [
  { id: 'f1',  name: 'First Rivet',    desc: 'Place your first part.' },
  { id: 'f2',  name: 'Junk Architect', desc: 'Place 18 different part types.' },
  { id: 'f3',  name: 'Crew Chief',     desc: 'Meet all 6 engineers.' },
  { id: 'f4',  name: 'Tall Order',     desc: 'Skyline reaches 5 floors.' },
  { id: 'f5',  name: 'High Rise',      desc: 'Skyline reaches 8 floors.' },
  { id: 'f6',  name: 'Cloud Scraper',  desc: 'Skyline reaches 12 floors.' },
  { id: 'f7',  name: 'Demolition Fan', desc: 'Snap 25 sticks in one session.' },
  { id: 'f8',  name: 'Wrecking Ball',  desc: 'Snap 60 sticks in one session.' },
  { id: 'f9',  name: 'Test Driver',    desc: 'Launch a vehicle off the ramp.' },
  { id: 'f10', name: 'Air Mail',       desc: 'A part flies above 400px high.' },
  { id: 'f11', name: 'Storm Chaser',   desc: 'Build in full wind for 10 seconds.' },
  { id: 'f12', name: 'Zero Gravity',   desc: 'Float a structure with gravity off.' },
  { id: 'f13', name: 'Bridge Keeper',  desc: 'Complete the Bridge the Gap trial.' },
  { id: 'f14', name: 'Bomb Proof',     desc: 'Complete the Bomb Squad trial.' },
  { id: 'f15', name: 'Quake Proof',    desc: 'Complete the Survivor trial.' },
  { id: 'f16', name: 'Hot Air',        desc: 'Complete the Balloon Lift trial.' },
  { id: 'f17', name: 'Century Club',   desc: 'Place 100 parts in one session.' },
  { id: 'f18', name: 'Perfectionist',  desc: '10 floors standing with zero broken sticks.' },
  { id: 'f19', name: 'Night Shift',    desc: 'Play 5 minutes in one session.' },
  { id: 'f20', name: 'Skyline Legend', desc: 'Complete all 12 collapse trials.' },
];
