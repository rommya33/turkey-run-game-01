// Tom's Great Escape — tuning, zones and palette.
// One job: every number the rest of the game reads lives here.
window.TGE = window.TGE || {};
TGE.CONFIG = {
  W: 960,
  H: 540,
  GROUND_Y: 470,
  GRAVITY: 2300,
  JUMP_V: -800,
  PLAYER_X: 200,
  BASE_SPEED: 340,          // px/s at start
  MAX_SPEED: 560,           // px/s in the kitchen
  SPEED_PER_M: 0.14,        // extra px/s per metre run
  GAP_START: 0.85,          // farmer gap 0..1 (1 = far away)
  GAP_HIT: 0.25,            // gap lost per hazard hit
  GAP_CORN: 0.03,           // gap gained per corn
  GAP_FEATHER: 0.05,
  GAP_HIDE: 0.20,           // gap gained while hiding
  HIDE_TIME: 1.5,           // seconds hidden in a haystack
  INVULN_TIME: 1.2,         // seconds after a hit
  WIN_DISTANCE: 1500,       // metres to the forest gate
  ZONE_LEN: 500,            // metres per zone
  SLIDE_TIME: 0.55,
  CORN_SCORE: 25,
  FEATHER_SCORE: 100,
  ZONE_BONUS: 500,
  SCORE_PER_M: 10,
};

TGE.ZONES = [
  {
    name: 'FARMYARD',
    sub: 'Dawn on the farm — run, Tom, run!',
    sky: ['#ffd9a0', '#ffb347', '#ff8c42'],
    hill: '#c98a3d',
    hillFar: '#e0aa5e',
    ground: '#a9702e',
    groundTop: '#c98f3f',
    grass: '#7a9a3d',
    fence: '#8a5a2b',
    obstacles: ['fence', 'pumpkin'],
    minGap: 300,
    maxGap: 430,
  },
  {
    name: 'BARNYARD',
    sub: 'Past the big red barn — the farmer is gaining!',
    sky: ['#ffc27a', '#ff9d45', '#e86a2c'],
    hill: '#b4712f',
    hillFar: '#d1944a',
    ground: '#96591f',
    groundTop: '#b57a33',
    grass: '#6f8f35',
    fence: '#7a4a22',
    obstacles: ['fence', 'pumpkin', 'barrel', 'haystack'],
    minGap: 280,
    maxGap: 400,
  },
  {
    name: 'KITCHEN',
    sub: 'The kitchen! Dodge the oven and the carving knife!',
    sky: ['#f7e3c0', '#eec88f', '#d9a45f'],
    hill: '#8a5a30',
    hillFar: '#a97a45',
    ground: '#7d4a22',
    groundTop: '#9c6232',
    grass: '#5f7a2e',
    fence: '#6b3f1d',
    obstacles: ['fence', 'pumpkin', 'barrel', 'oven', 'knife', 'haystack'],
    minGap: 280,
    maxGap: 380,
  },
];

TGE.PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyDark: '#6b4423',
  turkeyLight: '#a9743f',
  featherGold: '#e8a93d',
  featherRed: '#c94f2e',
  beak: '#ff8c1a',
  wattle: '#d92b2b',
  farmerShirt: '#c93b2e',
  farmerOveralls: '#2e5aa8',
  farmerSkin: '#f0c08a',
  straw: '#e8c95a',
  ovenBrick: '#9c4a2f',
  ovenFire: '#ffb02e',
  knifeSteel: '#dfe6ee',
  corn: '#ffd94d',
  gravy: '#fff3c4',
};
