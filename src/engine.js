// Kneed, de motor: strepen worden volume in een raster van afstanden, en dat raster wordt een net van vierhoeken.
// Alle delen liggen op hetzelfde wereldraster (cel = K.cell), zodat ze altijd samen kunnen smelten.
const K = { cell: .008, max: 4e7, mats: [], sw: [], matKey: {}, swKey: {}, vrij: [] };
const BIG = 1e3;
function hyp(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c) } // Math.hypot is in browsers tot tien keer trager
let LAY = 0, LAY2 = 0, LM = BIG; // kleurlaag, de laag die het dichtst volgt, en hoe ver de grens ertussen ligt

// ---------- ruis ----------
function h3(x, y, z) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
function n3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const l = (p, q, t) => p + (q - p) * t;
  return 2 * l(l(l(h3(i, j, k), h3(i + 1, j, k), a), l(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), l(l(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), l(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c) - 1;
}

// ---------- penselen ----------
// vorm: dwarsdoorsnede; mat: metaal, ruwheid, korrel, stijl (1 = stippels, -1 = raster)
const BR = {
  klei: { naam: 'Klei', vorm: 'rond', mat: [0, .62, .35, 2], kleur: '#e2795b', set: { size: .05, bol: 1, chaos: .1, rand: 0, deuk: .25, k: .023 } },
  chroom: { naam: 'Chroom', vorm: 'rond', mat: [1, .1, 0, 0], kleur: '#dfe4ea', set: { size: .045, bol: 1, chaos: .05, rand: 0, deuk: 0, k: .032 } },
  druppels: { naam: 'Druppels', vorm: 'rond', druppel: 1, mat: [1, .2, 0, 0], kleur: '#8b96a5', set: { size: .055, bol: 1, chaos: .55, rand: 0, deuk: .15, k: .054 } },
  folie: { naam: 'Folie', vorm: 'rond', kreuk: .55, mat: [1, .24, .9, 3], kleur: '#c9ced6', set: { size: .07, bol: 1, chaos: .3, rand: .35, deuk: .2, k: .009 } },
  beitel: { naam: 'Beitel', vorm: 'beitel', mat: [1, .26, .55, 4], kleur: '#3d4654', set: { size: .05, bol: 1, chaos: .1, rand: .08, deuk: .1, k: .009 } },
  ribbel: { naam: 'Ribbels', vorm: 'ribbel', mat: [1, .28, .25, 4], kleur: '#a5803c', set: { size: .075, bol: .8, chaos: .1, rand: .1, deuk: .05, k: .009 } },
  confetti: { naam: 'Confetti', vorm: 'rond', chips: 1, mat: [0, .35, .06, 0], kleur: '#f3efe6', set: { size: .07, bol: 1, chaos: .25, rand: 0, deuk: .15, k: .027 } },
  steen: { naam: 'Steen', vorm: 'rond', kreuk: .4, mat: [0, .95, 1, 5], kleur: '#8d8a84', set: { size: .07, bol: 1, chaos: .3, rand: .3, deuk: .35, k: .013 } },
  inkt: { naam: 'Inkt', vorm: 'rond', mat: [0, 1, 0, 1], kleur: '#15151a', set: { size: .055, bol: 1, chaos: .05, rand: 0, deuk: .05, k: .013 } },
  sticker: { naam: 'Sticker', vorm: 'sticker', twee: 1, mat: [0, .25, 0, -1], kleur: '#1f8fd6', kleur2: '#d9e021', set: { size: .09, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .005 } },
  graffiti: { naam: 'Graffiti', vorm: 'graffiti', twee: 1, mat: [.15, .22, 0, 0], kleur: '#c4d92e', kleur2: '#2c3a12', set: { size: .09, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .005 } },
  room: { naam: 'Slagroom', vorm: 'rond', pat: 'room', mat: [0, .5, 0, 0], kleur: '#fbeedd', set: { size: .07, bol: 1, chaos: .15, rand: 0, deuk: 0, k: .009 } },
  touw: { naam: 'Touw', vorm: 'rond', pat: 'touw', mat: [0, .85, .6, 0], kleur: '#c99a5b', set: { size: .05, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .005 } },
  schub: { naam: 'Schubben', vorm: 'rond', pat: 'schub', mat: [.75, .25, 0, 0], kleur: '#1f9d8b', set: { size: .07, bol: .8, chaos: .1, rand: 0, deuk: 0, k: .009 } },
  snoep: { naam: 'Snoep', vorm: 'rond', pat: 'snoep', twee: 1, mat: [0, .16, 0, 0], kleur: '#e2352b', kleur2: '#ffffff', set: { size: .055, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .009 } },
  regenboog: { naam: 'Boog', vorm: 'rond', pat: 'boog', mat: [0, .3, 0, 0], kleur: '#e2352b', set: { size: .1, bol: .55, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  blokjes: { naam: 'Blokjes', vorm: 'rond', pat: 'pixel', twee: 1, mat: [0, .35, 0, 0], kleur: '#2338c4', kleur2: '#1fb3c4', set: { size: .075, bol: 1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  stekel: { naam: 'Stekels', vorm: 'rond', stekel: 1, mat: [1, .22, 0, 0], kleur: '#23262d', set: { size: .055, bol: 1, chaos: .1, rand: 0, deuk: 0, k: .013 } },
  bubbel: { naam: 'Bubbels', vorm: 'rond', bubbel: 1, mat: [0, .06, 0, 0], kleur: '#ec3fc0', set: { size: .08, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .009 } },
  las: { naam: 'Lasnaad', vorm: 'rond', pat: 'las', twee: 1, mat: [1, .24, 0, 0], kleur: '#aeb4bd', kleur2: '#5a6bb0', set: { size: .06, bol: .75, chaos: .12, rand: .05, deuk: 0, k: .009 } },
  ketting: { naam: 'Ketting', vorm: 'rond', ketting: 1, mat: [1, .14, 0, 0], kleur: '#e0b23c', set: { size: .055, bol: 1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  verf: { naam: 'Olieverf', vorm: 'rond', pat: 'verf', twee: 1, mat: [0, .42, 0, 0], kleur: '#2338c4', kleur2: '#f3a6c0', set: { size: .1, bol: .42, chaos: .2, rand: .35, deuk: 0, k: 0 } },
  brei: { naam: 'Breisel', vorm: 'rond', pat: 'brei', mat: [0, .95, .55, 0], kleur: '#c9483f', set: { size: .08, bol: .7, chaos: 0, rand: 0, deuk: 0, k: .005 } },
  stempel: { naam: 'Stempels', vorm: 'rond', stempel: 1, mat: [0, .14, 0, 0], kleur: '#f2c230', set: { size: .07, bol: 1.1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  lint: { naam: 'Lint', vorm: 'rond', pat: 'lint', twee: 1, mat: [.1, .28, 0, 0], kleur: '#ec3fc0', kleur2: '#8a1f6d', set: { size: .09, bol: 1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  tentakel: { naam: 'Tentakel', vorm: 'rond', pat: 'tent', twee: 1, mat: [0, .2, 0, 0], kleur: '#7a3fc4', kleur2: '#f6b6d2', set: { size: .08, bol: 1, chaos: .08, rand: 0, deuk: 0, k: .018 } },
  koraal: { naam: 'Koraal', vorm: 'rond', koraal: 1, mat: [0, .5, .25, 0], kleur: '#f0694a', set: { size: .045, bol: 1, chaos: .2, rand: 0, deuk: .15, k: .013 } },
  lak: { naam: 'Lak', vorm: 'rond', mat: [0, .5, 0, 10], kleur: '#101013', set: { size: .045, bol: 1, chaos: .3, rand: 0, deuk: .15, k: .068 } },
  parel: { naam: 'Parel', vorm: 'rond', mat: [0, .3, 0, 6], kleur: '#f2dfe2', set: { size: .06, bol: 1, chaos: .25, rand: 0, deuk: .1, k: .068 } },
  glas: { naam: 'Glas', vorm: 'rond', mat: [0, .04, 0, 9], kleur: '#dff0ea', set: { size: .05, bol: .9, chaos: .4, rand: 0, deuk: .3, k: .054 } },
  ijzer: { naam: 'Gietijzer', vorm: 'rond', druppel: 1, mat: [.85, .4, .25, 7], kleur: '#3a3a3c', set: { size: .055, bol: 1, chaos: .35, rand: 0, deuk: .1, k: .081 } },
  zand: { naam: 'Alu', vorm: 'rond', mat: [1, .4, .3, 8], kleur: '#d5d3e0', set: { size: .04, bol: 1, chaos: .3, rand: 0, deuk: .1, k: .045 } },
  doorn: { naam: 'Doorns', vorm: 'rond', web: 'doorn', mat: [0, .45, .12, 10], kleur: '#12361f', set: { size: .04, bol: 1, chaos: .15, rand: 0, deuk: .05, k: .072 } },
  druip: { naam: 'Druipers', vorm: 'rond', web: 'druip', mat: [0, .3, 0, 10], kleur: '#f2dc1a', set: { size: .05, bol: 1, chaos: .15, rand: 0, deuk: 0, k: .045 } },
  // tint: kleurpatroon in de ruimte; zacht: de kleuren lopen in elkaar over
  airbrush: { naam: 'Spuitlak', vorm: 'rond', tint: 'airbrush', zacht: 1, twee: 1, mat: [0, .22, 0, 10], kleur: '#f4f2f0', kleur2: '#d8101c', set: { size: .07, bol: 1, chaos: .2, rand: 0, deuk: .08, k: .03 } },
  contour: { naam: 'Contour', vorm: 'rond', tint: 'contour', twee: 1, mat: [0, .2, 0, 10], kleur: '#e0141a', kleur2: '#f2c230', set: { size: .08, bol: 1, chaos: .25, rand: 0, deuk: .15, k: .04 } },
  camo: { naam: 'Camouflage', vorm: 'rond', tint: 'camo', twee: 1, kreuk: .12, mat: [0, .28, 0, 10], kleur: '#3f8f1c', kleur2: '#eef0f2', set: { size: .1, bol: 1, chaos: .25, rand: 0, deuk: .25, k: .03 } },
  gloed: { naam: 'Gloed', vorm: 'rond', tint: 'gloed', zacht: 1, twee: 1, kreuk: .1, mat: [0, .2, 0, 10], kleur: '#ea2a10', kleur2: '#2a1cf0', set: { size: .1, bol: 1, chaos: .25, rand: 0, deuk: .2, k: .03 } },
  warmte: { naam: 'Warmte', vorm: 'rond', tint: 'warmte', zacht: 1, twee: 1, mat: [0, .25, 0, 10], kleur: '#4fb4dc', kleur2: '#ee3c9c', set: { size: .07, bol: 1, chaos: .3, rand: 0, deuk: .15, k: .05 } },
  collage: { naam: 'Collage', vorm: 'rond', tint: 'collage', twee: 1, kreuk: .12, mat: [0, .3, 0, 10], kleur: '#ea1f3d', kleur2: '#b8e01a', set: { size: .11, bol: 1, chaos: .25, rand: 0, deuk: .25, k: .02 } },
  schil: { naam: 'Schilfer', vorm: 'rond', tint: 'schil', twee: 1, mat: [0, .6, .2, 2], kleur: '#7ac74a', kleur2: '#8fc6e6', set: { size: .08, bol: 1, chaos: .2, rand: 0, deuk: .2, k: .02 } },
  pantser: { naam: 'Pantser', vorm: 'rond', tint: 'pantser', twee: 1, mat: [0, .2, 0, 10], kleur: '#f3f1ee', kleur2: '#c9ced6', set: { size: .09, bol: 1, chaos: .2, rand: 0, deuk: .1, k: .02 } },
  marmer: { naam: 'Marmer', vorm: 'rond', tint: 'marmer', zacht: 1, twee: 1, mat: [0, .18, 0, 10], kleur: '#f1efea', kleur2: '#2b3a3a', set: { size: .08, bol: 1, chaos: .15, rand: 0, deuk: .05, k: .02 } },
  zebra: { naam: 'Zebra', vorm: 'rond', tint: 'zebra', twee: 1, mat: [0, .35, 0, 10], kleur: '#f6f4ef', kleur2: '#141416', set: { size: .08, bol: 1, chaos: .15, rand: 0, deuk: .05, k: .02 } },
  luipaard: { naam: 'Luipaard', vorm: 'rond', tint: 'luipaard', twee: 1, mat: [0, .5, .2, 0], kleur: '#e2a545', kleur2: '#1d130c', set: { size: .09, bol: 1, chaos: .15, rand: 0, deuk: .05, k: .02 } },
  segment: { naam: 'Segment', vorm: 'rond', tint: 'segment', twee: 1, mat: [0, .3, 0, 10], kleur: '#f26a1b', kleur2: '#3a2ae0', set: { size: .045, bol: 1, chaos: .1, rand: 0, deuk: .05, k: .015 } },
  wortel: { naam: 'Wortel', vorm: 'rond', dik: 'wortel', mat: [0, .95, .9, 5], kleur: '#efc414', set: { size: .07, bol: 1, chaos: .1, rand: 0, deuk: .12, k: .06 } },
  soldeer: { naam: 'Soldeer', vorm: 'rond', dik: 'soldeer', mat: [1, .08, 0, 0], kleur: '#d8dde4', set: { size: .05, bol: 1, chaos: .3, rand: 0, deuk: .25, k: .05 } },
  pennen: { naam: 'Kalligrafie', vorm: 'rond', dik: 'pennen', mat: [0, .3, 0, 10], kleur: '#17261a', set: { size: .08, bol: .9, chaos: .1, rand: 0, deuk: .05, k: .05 } },
  aders: { naam: 'Aders', vorm: 'rond', tint: 'aders', twee: 1, mat: [0, .2, 0, 10], kleur: '#a3141c', kleur2: '#2a0508', set: { size: .08, bol: 1, chaos: .15, rand: 0, deuk: .15, k: .03 } },
  bot: { naam: 'Bot', vorm: 'rond', dik: 'bot', tint: 'airbrush', zacht: 1, twee: 1, mat: [0, .3, 0, 10], kleur: '#eef0f4', kleur2: '#3f62ad', set: { size: .06, bol: 1, chaos: .12, rand: 0, deuk: .12, k: .025 } },
  tribal: { naam: 'Tribal', vorm: 'beitel', dik: 'pennen', mat: [.2, .3, 0, 0], kleur: '#e6e6ea', set: { size: .1, bol: .6, chaos: 0, rand: 0, deuk: 0, k: .01 } },
  glitch: { naam: 'Glitch', vorm: 'rond', tint: 'glitch', twee: 1, mat: [0, .4, 0, 0], kleur: '#6fe01c', kleur2: '#ee2a1c', set: { size: .08, bol: .8, chaos: 0, rand: 0, deuk: 0, k: .009 } },
  // vlak: 2D, zonder licht of glans (stijl 12)
  omlijn: { naam: 'Omlijnd', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .05, bol: 1, chaos: .3, rand: .45, deuk: 0, k: .004 } },
  twijg: { naam: 'Twijg', vorm: 'rond', vlak: 1, tint: 'omlijn', twijg: [1.2, 1.2, 8, .6, .15], kern: .7, twee: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .045, bol: 1, chaos: .5, rand: .6, deuk: 0, k: .004 } },
  raat: { naam: 'Web', vorm: 'rond', vlak: 1, tint: 'omlijn', gaten: 1, twijg: [.55, .3, 3.2, .17, 1.1], twee: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .19, bol: 1, chaos: .3, rand: .12, deuk: 0, k: .004 } },
  stift: { naam: 'Stift', vorm: 'rond', vlak: 1, mat: [0, 1, 0, 12], kleur: '#0c0c0e', set: { size: .045, bol: 1, chaos: .25, rand: .3, deuk: 0, k: .004 } },
  klauw: { naam: 'Klauwen', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'klauw', kern: .8, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .09, bol: 1, chaos: .35, rand: .3, deuk: 0, k: .004 } },
  flarden: { naam: 'Flarden', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, gaten: 2, werk: 'spat', mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .16, bol: 1, chaos: .4, rand: .7, deuk: 0, k: .004 } },
  kabel: { naam: 'Kabels', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'kabel', kern: 0, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .11, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004 } },
  spetter: { naam: 'Spetters', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'spetter', kern: .5, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .07, bol: 1, chaos: .6, rand: .25, deuk: 0, k: .004 } },
  ribben: { naam: 'Ribben', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'ribben', kern: .45, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .08, bol: 1, chaos: .3, rand: .12, deuk: 0, k: .004 } },
  prikkel: { naam: 'Prikkeldraad', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'prikkel', kern: .36, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .06, bol: 1, chaos: .1, rand: 0, deuk: 0, k: .004 } },
  vlam: { naam: 'Vlammen', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'vlam', kern: .75, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .07, bol: 1, chaos: .2, rand: 0, deuk: 0, k: .004 } },
  veer: { naam: 'Veer', vorm: 'rond', vlak: 1, werk: 'veer', kern: .16, mat: [0, 1, 0, 12], kleur: '#0c0c0e', set: { size: .08, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004 } },
  schets: { naam: 'Schets', vorm: 'rond', vlak: 1, werk: 'schets', kern: 0, mat: [0, 1, 0, 12], kleur: '#0c0c0e', set: { size: .06, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004 } },
  roest: { naam: 'Roeststaal', vorm: 'rond', dik: 'lepel', tint: 'roest', mat: [1, .2, .12, 13], kleur: '#d3dae2', set: { size: .08, bol: 1, chaos: .12, rand: 0, deuk: .1, k: .06 } },
  tin: { naam: 'Tin', vorm: 'rond', web: 'haak', plaat: 1, mat: [1, .3, .26, 14], kleur: '#b9bdc2', set: { size: .07, bol: 1, chaos: .3, rand: .08, deuk: .2, k: .04 } },
  noppen: { naam: 'Noppen', vorm: 'rond', noppen: 1, mat: [1, .22, 0, 0], kleur: '#8f9196', set: { size: .035, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .002 } },
  sigil: { naam: 'Sigil', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'sigil', kern: .3, fijn: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .075, bol: 1, chaos: .4, rand: 0, deuk: 0, k: .004 } },
  sikkel: { naam: 'Sikkels', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'sikkel', kern: 0, fijn: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .07, bol: 1, chaos: .2, rand: 0, deuk: 0, k: .004 } },
  naald: { naam: 'Naald', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'naald', dik: 'naald', fijn: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .05, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004, begin: 'spits', einde: 'spits' } },
  zwier: { naam: 'Zwier', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'zwier', dik: 'zwier', fijn: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .05, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004, begin: 'spits', einde: 'spits' } },
  // logo: penselen voor woordbeelden. band = randen van buiten naar binnen [breedte, kleur], vlek = de kleuren die binnenin door elkaar lopen
  nacht: { naam: 'Nachtchroom', vorm: 'rond', mat: [1, .12, 0, 15], kleur: '#b9bcc6', set: { size: .06, bol: 1, chaos: .1, rand: 0, deuk: 0, k: .07, begin: 'spits', einde: 'spits' } },
  zilver: { naam: 'Zilverdoorn', vorm: 'beitel', dik: 'zwier', werk: 'zwier', fijn: 1, mat: [1, .16, 0, 17], kleur: '#dcdce4', set: { size: .075, bol: .8, chaos: 0, rand: 0, deuk: 0, k: .03, begin: 'spits', einde: 'spits' } },
  wolk: { naam: 'Wolkzilver', vorm: 'rond', web: 'doorn', tint: 'wolk', band: [[.2, 1]], vlek: [4, 2, 0, 5, 3, 0], twee: 1, mat: [.25, .22, 0, 10], kleur: '#e3ebf6', kleur2: '#0c0c10', set: { size: .05, bol: 1, chaos: .35, rand: .3, deuk: .1, k: .05, tussen: 1.3, lang: .8 } },
  bloed: { naam: 'Bloedlak', vorm: 'rond', web: 'doorn', tint: 'bloed', band: [[.18, 1]], vlek: [0, 0, 2, 0, 3], twee: 1, mat: [0, .28, 0, 10], kleur: '#df0f12', kleur2: '#0c0c10', set: { size: .055, bol: .8, chaos: .3, rand: .1, deuk: .05, k: .05, tussen: 1.6, lang: .9 } },
  inleg: { naam: 'Inleg', vorm: 'rond', tint: 'inleg', band: [[.12, 1], [.36, 2], [.1, 1]], groef: .16, twee: 1, mat: [0, .24, 0, 10], kleur: '#b3131b', kleur2: '#978a63', set: { size: .1, bol: .8, chaos: .25, rand: 0, deuk: 0, k: .05 } },
  vlies: { naam: 'Vlies', vorm: 'rond', web: 'vlies', tint: 'vlies', band: [[.2, 1]], twee: 1, mat: [.75, .34, .1, 0], kleur: '#a1946c', kleur2: '#0d0c0a', set: { size: .05, bol: 1, chaos: .2, rand: 0, deuk: .05, k: .05 } },
  juweel: { naam: 'Juwelen', vorm: 'rond', dik: 'juweel', tint: 'juweel', twee: 1, mat: [.75, .32, .08, 0], kleur: '#a1946c', kleur2: '#8d1fb8', set: { size: .055, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .03 } },
  ballon: { naam: 'Ballon', vorm: 'rond', tint: 'ballon', band: [[.42, 1], [.12, 2]], groef: .2, twee: 1, mat: [0, .2, 0, 19], kleur: '#ff8f92', kleur2: '#e6e9f0', set: { size: .11, bol: 1, chaos: .15, rand: 0, deuk: 0, k: .02 } },
  wild: { naam: 'Wildstyle', vorm: 'rond', plak: .56, tint: 'wild', band: [[.1, 1], [.09, 2], [.09, 3]], twee: 1, mat: [0, .28, 0, 18], kleur: '#dc420a', kleur2: '#2b9fd6', set: { size: .1, bol: .95, chaos: 0, rand: 0, deuk: 0, k: .005 } },
  slijm: { naam: 'Glitterslijm', vorm: 'rond', dik: 'lepel', mat: [0, .05, 0, 20], kleur: '#e01460', set: { size: .075, bol: 1, chaos: .45, rand: 0, deuk: .15, k: .08 } },
  staal: { naam: 'Spiegelstaal', vorm: 'rond', plak: .34, tint: 'staal', band: [[.3, 1]], twee: 1, mat: [1, .2, .3, 22], kleur: '#7d827e', kleur2: '#e8eef6', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .01 } },
  teer: { naam: 'Teer', vorm: 'rond', dik: 'zwier', werk: 'drup', kern: 1, mat: [0, .08, .06, 10], kleur: '#08080a', set: { size: .06, bol: 1, chaos: .4, rand: 0, deuk: .1, k: .05, tussen: 1, lang: .7, begin: 'spits', einde: 'spits' } },
  beton: { naam: 'Beton', vorm: 'rond', plak: .3, mat: [0, .92, .8, 21], kleur: '#8f908e', set: { size: .12, bol: .8, chaos: .3, rand: .2, deuk: .12, k: .02 } },
  gebeente: { naam: 'Gebeente', vorm: 'rond', web: 'vlies', mat: [0, .4, .16, 23], kleur: '#ecd2ae', set: { size: .042, bol: 1, chaos: .55, rand: 0, deuk: .08, k: .055, tussen: 1.15, lang: 1.1, begin: 'spits', einde: 'spits', punt: 1.8 } },
  pees: { naam: 'Pezen', vorm: 'rond', web: 'vlies', mat: [0, .28, .3, 23], kleur: '#cf6d7c', set: { size: .026, bol: 1, chaos: .4, rand: 0, deuk: .1, k: .05, tussen: 1.1, lang: 1.3, begin: 'spits', einde: 'spits', punt: 1.8 } },
  neon: { naam: 'Neon', vorm: 'rond', mat: [0, .5, 0, 16], kleur: '#35e6a8', set: { size: .022, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .01 } },
  bliksem: { naam: 'Bliksem', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'bliksem', kern: 0, fijn: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#6a3df0', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004 } },
  orb: { naam: 'Parelbol', vorm: 'rond', noppen: 1, tint: 'orb', zacht: 1, twee: 1, mat: [0, .1, 0, 10], kleur: '#b9a6ee', kleur2: '#f06a1a', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .002, tussen: 1.15 } },
  // spuit: een dun laagje korrels. De dekking per plek staat in de mengkleur (vk), zie raster en merge
  spuit: { naam: 'Airbrush', vorm: 'rond', spuit: 1, mat: [0, 1, .6, 24], kleur: '#ee1d23', set: { size: .16, bol: 1, chaos: .12, rand: .25, deuk: 0, k: 0 } },
  mist: { naam: 'Zachte spuit', vorm: 'rond', spuit: 1, mat: [0, 1, 0, 24], kleur: '#101014', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: 0 } },
  harig: { naam: 'Spuithaar', vorm: 'rond', spuit: 1, werk: 'haar', mat: [0, 1, .45, 24], kleur: '#2fe01c', set: { size: .055, bol: 1, chaos: .15, rand: .2, deuk: 0, k: 0 } },
  marker: { naam: 'Viltstift', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, fijn: 1, mat: [0, 1, 0, 26], kleur: '#f3b9a4', kleur2: '#17171b', set: { size: .085, bol: 1, chaos: .2, rand: .8, deuk: 0, k: .004 } },
  potlood: { naam: 'Potlood', vorm: 'rond', vlak: 1, werk: 'schets', kern: 0, mat: [0, 1, 0, 27], kleur: '#2f2f34', set: { size: .05, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004, lang: .7 } },
  krul: { naam: 'Krulpen', vorm: 'rond', vlak: 1, dik: 'krul', werk: 'krul', mat: [0, 1, 0, 12], kleur: '#0c0c0e', set: { size: .04, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004 } },
  koord: { naam: 'Koord', vorm: 'rond', vlak: 1, tint: 'omlijn', twee: 1, werk: 'koord', kern: 0, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#0c0c0e', set: { size: .045, bol: 1, chaos: .35, rand: 0, deuk: 0, k: .004 } },
  // trap: de kleur loopt in vaste stappen op vanaf de rand. trap: 1 = zoveel randen als band telt, zonder te krimpen op dunne stukken
  trap: { naam: 'Trap', vorm: 'rond', vlak: 1, trap: 1, tint: 'trap', band: [1, 2, 3, 4, 5, 6, 7, 8].map(i => [.115, i]), twee: 1, mat: [0, 1, 0, 12], kleur: '#000000', kleur2: '#ffffff', set: { size: .15, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .03, begin: 'spits', einde: 'spits' } },
  raster: { naam: 'Pixelbol', vorm: 'rond', noppen: 1, mat: [0, .5, 0, 25], kleur: '#5a08c8', set: { size: .13, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .002, tussen: 1.05 } },
  straal: { naam: 'Pixelster', vorm: 'rond', stempel: 1, zegel: 'straal', mat: [0, .5, 0, 25], kleur: '#1694f0', set: { size: .15, bol: 1, chaos: 0, rand: 0, deuk: 0, k: 0, tussen: 1.2 } },
  doel: { naam: 'Doelwit', vorm: 'rond', noppen: 1, tint: 'doel', band: [[.2, 0], [.14, 1], [.2, 0], [.14, 1]], twee: 1, mat: [.3, .25, 0, 10], kleur: '#d3180f', kleur2: '#9b9b9e', set: { size: .13, bol: .5, chaos: 0, rand: 0, deuk: 0, k: .002, tussen: 1.1 } },
  staaf: { naam: 'Staven', vorm: 'beitel', stempel: 1, zegel: 'staaf', mat: [.6, .34, 0, 0], kleur: '#8b8c90', set: { size: .13, bol: .9, chaos: 0, rand: 0, deuk: 0, k: 0, tussen: .5 } },
  gaas: { naam: 'Gaas', vorm: 'rond', werk: 'gaas', kern: 0, mat: [.9, .34, .15, 0], kleur: '#a9a7a3', set: { size: .14, bol: 1, chaos: .2, rand: 0, deuk: 0, k: .012 } },
  draad: { naam: 'Draadmodel', vorm: 'rond', tint: 'draad', twee: 1, mat: [0, 1, 0, 12], kleur: '#ffffff', kleur2: '#141418', set: { size: .09, bol: 1, chaos: .3, rand: 0, deuk: 0, k: .02 } },
  zweep: { naam: 'Zweep', vorm: 'rond', dik: 'zweep', mat: [.85, .16, 0, 10], kleur: '#2f86d8', set: { size: .03, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .02, begin: 'spits', einde: 'spits', punt: 2 } },
  ring: { naam: 'Piercing', vorm: 'rond', werk: 'ring', kern: 0, mat: [1, .1, 0, 0], kleur: '#d9dde3', set: { size: .06, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004 } },
  snoer: { naam: 'Parelsnoer', vorm: 'rond', noppen: 1, mat: [0, .22, 0, 6], kleur: '#f0dfd8', set: { size: .04, bol: 1, chaos: .45, rand: 0, deuk: .35, k: .012, tussen: .82 } },
  kant: { naam: 'Kant', vorm: 'rond', plak: .3, gaten: 1, tint: 'marmer', zacht: 1, twee: 1, twijg: [1.6, .3, 2.2, .2, 1.2], mat: [0, .3, .1, 10], kleur: '#cfe0f2', kleur2: '#1c4fae', set: { size: .15, bol: .32, chaos: .35, rand: .55, deuk: .1, k: .02, pschaal: .75, psterk: .45 } },
  blad: { naam: 'Goudblad', vorm: 'rond', tint: 'blad', twee: 1, kreuk: .12, mat: [1, .24, .8, 3], kleur: '#dcb548', kleur2: '#17141c', set: { size: .09, bol: 1, chaos: .2, rand: 0, deuk: .25, k: .03 } },
  brand: { naam: 'Verbrand', vorm: 'rond', tint: 'blad', twee: 1, kreuk: .28, mat: [0, .25, .1, 10], kleur: '#ec4a1e', kleur2: '#15110f', set: { size: .07, bol: 1, chaos: .4, rand: .1, deuk: .3, k: .04, pschaal: .6 } },
  lucht: { naam: 'Wolkenlucht', vorm: 'rond', mat: [0, .2, 0, 28], kleur: '#3f76bd', set: { size: .1, bol: 1, chaos: .25, rand: 0, deuk: .15, k: .05 } },
  tube: { naam: 'Tubeverf', vorm: 'rond', kreuk: .2, mat: [.05, .3, .7, 4], kleur: '#1f5fae', set: { size: .08, bol: .8, chaos: .35, rand: .15, deuk: .5, k: .006, pschaal: 1.5 } },
  popcorn: { naam: 'Popcorn', vorm: 'rond', bubbel: 1, mat: [0, .55, .2, 23], kleur: '#e6dccf', set: { size: .075, bol: 1, chaos: .2, rand: 0, deuk: .15, k: .018, tussen: .8 } },
  // de basis: zuivere lijnen zonder wiebel of deuk, om logo's, poppetjes en gewone tekeningen mee te maken
  rondlijn: { naam: 'Ronde lijn', vorm: 'rond', mat: [0, .55, 0, 0], kleur: '#3b6ff0', set: { size: .06, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .02 } },
  glanslijn: { naam: 'Glanslijn', vorm: 'rond', mat: [0, .12, 0, 0], kleur: '#f0402f', set: { size: .06, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .02 } },
  dikdun: { naam: 'Dik en dun', vorm: 'rond', mat: [0, .4, 0, 0], kleur: '#17171b', set: { size: .075, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .02, begin: 'spits', einde: 'spits', punt: 2 } },
  platlijn: { naam: 'Platte lijn', vorm: 'rond', plak: .3, mat: [0, .42, 0, 0], kleur: '#f7b500', set: { size: .08, bol: .7, chaos: 0, rand: 0, deuk: 0, k: .005 } },
  hoeklijn: { naam: 'Hoekige lijn', vorm: 'beitel', mat: [0, .42, 0, 0], kleur: '#12a67c', set: { size: .075, bol: .8, chaos: 0, rand: 0, deuk: 0, k: .004 } },
  fijnlijn: { naam: 'Fijnliner', vorm: 'rond', vlak: 1, mat: [0, 1, 0, 12], kleur: '#0c0c0e', set: { size: .016, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .002 } },
  egaal: { naam: 'Egale stift', vorm: 'rond', vlak: 1, mat: [0, 1, 0, 12], kleur: '#ff5c9a', set: { size: .07, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .004 } },
  stip: { naam: 'Stippen', vorm: 'rond', noppen: 1, mat: [0, .4, 0, 0], kleur: '#7a4cff', set: { size: .05, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .002, tussen: 1.15 } },
  streep: { naam: 'Streepjes', vorm: 'rond', noppen: 1, streep: 1, mat: [0, .4, 0, 0], kleur: '#ff7a1a', set: { size: .04, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .002, tussen: 1 } },
  gaatjes: { naam: 'Gaatjes', vorm: 'rond', plak: .3, gaten: 3, mat: [.2, .18, .1, 10], kleur: '#33544c', set: { size: .13, bol: .5, chaos: .2, rand: .1, deuk: .1, k: .03 } },
  glaslint: { naam: 'Glaslint', vorm: 'rond', pat: 'lint', twee: 1, kreuk: .1, mat: [0, .04, 0, 9], kleur: '#fbfeff', kleur2: '#e4f1f5', set: { size: .1, bol: 1, chaos: .15, rand: 0, deuk: .3, k: 0, pschaal: 2.6 } },
  monster: { naam: 'Monsterhuid', vorm: 'rond', tint: 'knobbel', mat: [0, .36, 0, 30], kleur: '#1f55c4', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .05 } },
  reptiel: { naam: 'Reptiel', vorm: 'rond', tint: 'reptiel', twee: 1, mat: [0, .22, 0, 10], kleur: '#6f9a2c', kleur2: '#0d120a', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  spikkel: { naam: 'Spikkel', vorm: 'rond', mat: [0, .42, 0, 34], kleur: '#8f5bd6', set: { size: .09, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  gummi: { naam: 'Gummi', vorm: 'rond', mat: [0, .2, 0, 33], kleur: '#ff5a4d', set: { size: .09, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  vacht: { naam: 'Vacht', vorm: 'rond', mat: [0, .95, .4, 35], kleur: '#2f74e0', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  pluche: { naam: 'Pluche', vorm: 'rond', mat: [0, .95, .2, 35], kleur: '#ff9ec4', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  gloei: { naam: 'Gloeilicht', vorm: 'rond', mat: [0, .5, .6, 31], kleur: '#ff1a10', set: { size: .06, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .02 } },
  verloop: { naam: 'Verloop', vorm: 'rond', tint: 'verloop', zacht: 1, twee: 1, mat: [0, .32, 0, 30], kleur: '#6fb4ff', kleur2: '#ff9fd0', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  wissel: { naam: 'Kleurwissel', vorm: 'rond', mat: [.35, .22, 0, 36], kleur: '#2f6bff', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  worst: { naam: 'Worstrand', vorm: 'rond', tint: 'worst', band: [[.5, 1]], groef: .3, twee: 1, mat: [0, .3, 0, 0], kleur: '#6fc4ee', kleur2: '#2f55d8', set: { size: .12, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .02 } },
  rimpel: { naam: 'Rimpelhuid', vorm: 'rond', tint: 'rimpel', mat: [0, .42, 0, 30], kleur: '#a4694a', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .05 } },
  toeter: { naam: 'Toeter', vorm: 'rond', chips: 2, mat: [0, .16, .4, 38], kleur: '#f7f5f0', set: { size: .06, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .03, einde: 'toeter' } },
  stipjes: { naam: 'Stipjes', vorm: 'rond', chips: 2, mat: [0, .16, .35, 38], kleur: '#f7f5f0', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  gel: { naam: 'Gel', vorm: 'rond', mat: [0, .3, .3, 37], kleur: '#ee10a8', set: { size: .1, bol: 1, chaos: .12, rand: 0, deuk: 0, k: .05 } },
  stroom: { naam: 'Kleurstroom', vorm: 'rond', tint: 'stroom', zacht: 1, twee: 1, mat: [0, .3, .5, 37], kleur: '#0f56e6', kleur2: '#6cc80a', set: { size: .11, bol: 1, chaos: .12, rand: 0, deuk: 0, k: .05 } },
  kleurbad: { naam: 'Kleurenbad', vorm: 'rond', tint: 'kleurbad', zacht: 1, twee: 1, mat: [0, .3, .3, 37], kleur: '#f000b0', kleur2: '#ee1f0a', set: { size: .1, bol: 1, chaos: .15, rand: 0, deuk: 0, k: .05 } },
  opgeblazen: { naam: 'Opgeblazen', vorm: 'rond', tint: 'plooi', mat: [0, .3, 0, 10], kleur: '#1268ea', set: { size: .13, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .012 } },
  gepoft: { naam: 'Gepoft', vorm: 'rond', tint: 'plooi', vouw: 1, mat: [0, .34, 0, 10], kleur: '#ffdf0a', set: { size: .13, bol: 1, chaos: .12, rand: 0, deuk: 0, k: .012 } },
  wezen: { naam: 'Wezenhuid', vorm: 'rond', tint: 'wezen', zacht: 1, twee: 1, mat: [0, .34, .3, 39], kleur: '#5b7fd6', kleur2: '#a565c4', set: { size: .11, bol: 1, chaos: .1, rand: 0, deuk: .06, k: .06 } },
  droom: { naam: 'Droomkleuren', vorm: 'rond', tint: 'droom', zacht: 1, twee: 1, mat: [0, .5, .5, 40], kleur: '#388a1c', kleur2: '#e8243c', set: { size: .11, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .05 } },
  vilt: { naam: 'Warm vilt', vorm: 'rond', tint: 'hitte', zacht: 1, twee: 1, mat: [0, .95, 0, 35], kleur: '#ec5a30', kleur2: '#5a1fe6', set: { size: .11, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .04 } },
  helder: { naam: 'Doorzichtig', vorm: 'rond', mat: [0, .05, .7, 32], kleur: '#8fd6ff', set: { size: .1, bol: 1, chaos: 0, rand: 0, deuk: 0, k: .03 } },
};
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round((v + (q[i] - v) * t) * 255).toString(16).padStart(2, '0')).join('') };
const loop = (...L) => Array.from({ length: 7 }, (_, i) => { const x = i / 6 * (L.length - 1), j = Math.min(L.length - 2, x | 0); return mix(L[j], L[j + 1], x - j) });
const NAAD = [1, .1, 0, 0]; // chroom tussen de platen
const RUW = [.3, .55, .7, 5], GLOEI = [.6, .35, .5, 5]; // roest en verkleurd metaal
const TINT = { // welke kleuren een patroon gebruikt; k en k2 kies je zelf
  knobbel: k => [k], rimpel: k => [k], plooi: k => [k], wezen: (k, k2) => [mix(k, '#1c2a78', .35), k, mix(k, '#b8d4ff', .18), mix(k, k2, .5), k2, mix(k2, '#ff8fb4', .55)], droom: (k, k2) => [k, mix(k, '#d8ff9a', .5), '#4450ea', '#a593f4', mix(k2, '#ffb0d0', .5), k2, mix(k2, k, .6)],
  stroom: (k, k2) => loop(mix(k, '#5cc4ff', .45), k, mix(k, '#000018', .3), mix(mix(k, k2, .5), '#02201c', .78), mix(k2, '#04382a', .6), k2, mix(k2, '#fff36a', .15)), kleurbad: (k, k2) => [k, mix(k, k2, .45), k2, mix(k2, '#6a0000', .35), '#0c1512', '#0b5a44', '#2a8fe0', '#1c50d8', mix(k2, '#ff8a00', .3), k2], hitte: (k, k2) => [k, '#f08a34', '#f6c02e', '#a8c860', '#5cb88a', '#2f8fb8', '#2f55d0', k2, mix(k2, k, .6), k], verloop: (k, k2) => loop(k, mix(mix(k, k2, .5), '#ffffff', .32), k2), worst: (k, k2) => [k, [k2, [0, .08, 0, 10]]], reptiel: (k, k2) => [k, k2], airbrush: (k, k2) => loop(k, k, k2), contour: (k, k2) => [k, k2, '#2c4fd8', '#f6b7d6', '#7ed6a4', '#1b1b22'], camo: (k, k2) => [k, k2, '#bfeee6', '#f0288c'], gloed: (k, k2) => loop(k2, k2, '#ffffff', '#ffd21c', k, k),
  warmte: (k, k2) => loop(k, k, mix(k, '#3a4a8c', .6), '#e6e02a', k2, k), collage: (k, k2) => [k, k2, '#f7f5f0', '#f0288c', '#1f3a1c', '#d9b72b', '#141416', '#2f62c9'], schil: (k, k2) => [k, k2], pantser: (k, k2) => [k, [k2, NAAD]],
  wolk: (k, k2) => [k, k2, mix(k, '#8fb0e4', .55), mix(k, '#b48be6', .5), mix(k, '#5f7da8', .6), '#ffffff'], bloed: (k, k2) => [k, k2, mix(k, '#3a0006', .35), mix(k, '#3a0006', .6)], inleg: (k, k2) => [k, '#0d0c0a', [k2, [.8, .34, .1, 0]]], vlies: (k, k2) => [k, k2], staal: (k, k2) => [k, [k2, NAAD]], juweel: (k, k2) => [k, '#0d0c0a', ...[k2, '#1f9e93', '#2440c8', '#e0762a', '#2f8f35', '#c4161c'].map(c => [c, [0, .06, 0, 10]])], ballon: (k, k2) => [k, [k2, NAAD], [mix(k, '#e8108a', .8), [0, .2, 0, 10]]], wild: (k, k2) => [k, [k2, [.3, .2, 0, 10]], '#0a0b12', ['#ffd84a', [0, .3, 0, 29]]], orb: (k, k2) => loop(k2, k2, mix(k2, '#fff0d8', .75), mix(k, '#ffffff', .35), k, mix(k, '#ffffff', .75), '#ffffff'),
  trap: (k, k2) => Array.from({ length: 9 }, (_, i) => mix(k, k2, i ? (i - 1) / 8 : 1)), doel: (k, k2) => [k, [k2, [.9, .3, 0, 0]]], draad: (k, k2) => [k, k2], blad: (k, k2) => [k, [k2, [.05, .5, .8, 5]]],
  marmer: (k, k2) => loop(k2, k, k, k), zebra: (k, k2) => [k, k2], luipaard: (k, k2) => [k, k2, mix(k, k2, .45)], aders: (k, k2) => [k, k2], omlijn: (k, k2) => [k, k2], glitch: (k, k2) => [k, k2, '#ea1fd0', '#0c0c0e'], roest: k => [k, ['#2a100a', RUW], ['#c2410c', RUW], ['#f0a020', RUW], ['#c81fa0', GLOEI], ['#4a2be0', GLOEI]], segment: (k, k2) => [k, k2, '#f7f5f0', '#8fc6e6', '#1b1b22', '#f2c230'],
};
const BOOG = ['#e2352b', '#f07c2b', '#f2c230', '#2e9e58', '#1f8fd6', '#8a48c9'];
const STIP = ['#e8402a', '#f2802a', '#f4c42c', '#3fae58', '#2f6fe4', '#7a48d8', '#f266a6', '#38b8dc'];
const CHIPS = ['#e23b2e', '#2f62c9', '#f0b429', '#23955a', '#1c1c1f', '#f28ab2', '#ffffff', '#e87a2a'];
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// creatieve instellingen op hun neutrale stand
const NEUTRAAL = { wijd: 1, kantel: .5, ritme: 0, ritmel: 1, golf: 0, golfl: 1, punt: 1, tussen: 1, lang: 1, pschaal: 1, psterk: 1, pdraai: 0, vol: 0 };
// eigen glans, metaal en korrel uit de instellingen, in stappen van 5% zodat het aantal stalen klein blijft
const eigenMat = (br, s) => { const b = BR[br], m = b.mat; if (b.spuit) return s?.korrel != null && s.korrel !== m[2] ? [0, 1, Math.round(s.korrel * 20) / 20, 24] : null; const vol = b.vlak && s?.vol > .5; if (s?.ruw == null || !vol && s.metaal === m[0] && s.ruw === m[1] && s.korrel === m[2]) return vol ? [0, .3, 0, 10] : null; return [s.metaal, s.ruw === 1 && vol ? .3 : s.ruw, s.korrel].map(v => Math.round(Math.max(0, Math.min(1, +v || 0)) * 20) / 20).concat(vol ? 10 : m[3]) }; // vol: een vlak penseel dat toch 3D wordt

// staal = kleur + materiaal; mats = wat er uiteindelijk naar Blender gaat
// rang: bij een penseel met randen of stenen wint de hoogste rang. 1, 2, 3 = randen van buiten naar binnen, 99 = binnenkant, 200 = een steen, die blijft altijd heel
function swatch(hex, br, plat, eigen, rang) {
  br = BR[br].eigen || br;
  const m = plat ? [0, .55, 0, 0] : Array.isArray(eigen) && eigen.length == 4 && eigen.every(Number.isFinite) ? eigen : BR[br].mat, zacht = !!BR[br].zacht && !plat, key = hex + m.join() + (BR[br].chips && !plat ? 'c' + BR[br].chips : zacht ? 'z' : '') + (rang ? 'r' + rang : '');
  if (K.swKey[key] == null) { const vol = K.sw.length > 250; if (vol && !K.vrij.length) return 0; const i = vol ? K.vrij.pop() : K.sw.length; K.sw[i] = { hex, br, m, chips: !plat && BR[br].chips || 0, zacht, plat: !!plat, rang: rang || 0 }; K.swKey[key] = i }
  return K.swKey[key];
}
// een laag met een eigen materiaal: haar kleuren verschuiven, en voor een bestand krijgt elk staal er een eigen versie bij
function kleurM({ kd = 0, kk = 100 } = {}) { // draai de kleur en maak haar feller of grijzer: een tabel van 3 bij 3
  const t = kd * Math.PI / 180, c = Math.cos(t), s = Math.sin(t) / Math.sqrt(3), a = c + (1 - c) / 3, p = (1 - c) / 3 - s, q = (1 - c) / 3 + s, H = [[a, p, q], [q, a, p], [p, q, a]], g = [.2126, .7152, .0722], f = kk / 100;
  return H.flatMap((_, i) => [0, 1, 2].map(j => H[i][j] * f + (1 - f) * g.reduce((x, w, k) => x + w * H[k][j], 0)));
}
function laagMat(id, m) { // shortcut: parelmoer, was, lichte rand en reliëf bestaan niet in OBJ en GLB, die zie je alleen in Kneed
  const a = K.mats[id], key = id + JSON.stringify(m); if (K.matKey[key] == null) { const C = kleurM(m), lin = [0, 1, 2].map(i => Math.max(0, Math.min(1, a.lin[0] * C[i * 3] + a.lin[1] * C[i * 3 + 1] + a.lin[2] * C[i * 3 + 2]))), v = k => (m[k] || 0) / 100, g = v('gl'), hex = '#' + lin.map(c => Math.round((c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055) * 255).toString(16).padStart(2, '0')).join('');
    K.matKey[key] = K.mats.push({ ...a, hex, lin, rough: g > 0 ? a.rough + (.03 - a.rough) * g : a.rough + (1 - a.rough) * -g, metal: a.metal + (1 - a.metal) * v('me'), dz: v('dz'), gd: v('gd'), lk: v('lk'), nr: K.mats.length }) - 1 } return K.matKey[key];
}
function matId(hex, m) { const key = hex + m.join('_'); if (K.matKey[key] == null) K.matKey[key] = K.mats.push({ hex, m, metal: m[0], rough: m[1], stijl: m[3], lin: rgb(hex).map(lin) }) - 1; return K.matKey[key] }

// ---------- paden ----------
function resample(P, step, closed) {
  const Q = closed ? [...P, P[0]] : P; if (Q.length < 2) return P.slice();
  let L = 0; const d = (a, b) => hyp(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * .5);
  for (let i = 1; i < Q.length; i++) L += d(Q[i - 1], Q[i]);
  const n = Math.max(1, Math.min(900, Math.round(L / step))), s = L / n, out = [Q[0].slice()]; let acc = 0, next = s;
  for (let i = 1; i < Q.length; i++) { const l = d(Q[i - 1], Q[i]); while (l > 0 && acc + l >= next - 1e-9 && out.length <= n) { const t = (next - acc) / l; out.push(Q[i - 1].map((v, k) => v + (Q[i][k] - v) * t)); next += s } acc += l }
  if (closed) out.pop(); return out;
}
function smooth(P, it, closed) {
  let A = P; const n = P.length; if (n < 4) return P;
  while (it--) A = A.map((p, i) => { if (!closed && (i == 0 || i == n - 1)) return p; const a = A[(i + n - 1) % n], b = A[(i + 1) % n]; return p.map((v, k) => v * .5 + (a[k] + b[k]) * .25) });
  return A;
}

// ---------- kaarten: per punt op het tekenvlak de afstand tot de rand (E), dikte (R), diepte (Z) ----------
const STEMPEL = {
  ster: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .46 : 1, a = 1.5708 + i * .62832; return [Math.cos(a) * r, Math.sin(a) * r] }),
  fonkel: Array.from({ length: 48 }, (_, i) => { const t = i / 48 * 6.2832, c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.abs(c) ** 3.6 * 1.15, Math.sign(s) * Math.abs(s) ** 3.6 * 1.15] }),
  bloem: Array.from({ length: 50 }, (_, i) => { const t = i / 50 * 6.2832, r = .66 + .32 * Math.cos(5 * t); return [Math.sin(t) * r, Math.cos(t) * r] }),
  straal: Array.from({ length: 96 }, (_, i) => { const t = i / 96 * 6.2832, c = Math.abs(Math.cos(4 * t)), r = .34 + .2 * c * c + (i % 24 ? .75 : 1.05) * c ** 26; return [Math.cos(t) * r, Math.sin(t) * r] }), // acht dunne stralen
  staaf: [[.34, 1], [-.34, .7], [-.34, -1], [.34, -.7]],
  kruis: [[.32, .95], [-.32, .95], [-.32, .32], [-.95, .32], [-.95, -.32], [-.32, -.32], [-.32, -.95], [.32, -.95], [.32, -.32], [.95, -.32], [.95, .32], [.32, .32]],
};
function ronder(P, sz, min) { // een dikke lijn bestaat uit rechte stukjes. In een bocht zie je die als banden over de vorm: daar zet ik er punten tussen, langs een vloeiende kromme
  const n = P.length, V = P.map((p, i) => { if (!i) return null; const o = P[i - 1], x = p[0] - o[0], y = p[1] - o[1], l = hyp(x, y) || 1e-9; return [x / l, y / l, ((p[3] ?? 1) - (o[3] ?? 1)) * sz / l, l] }), H = P.map((p, i) => { if (!i || i == n - 1) return 0; const a = V[i], b = V[i + 1]; return Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) + Math.abs(a[2] - b[2]) }), uit = [];
  for (let i = 0; i < n - 1; i++) { uit.push(P[i]); const h = Math.max(H[i], H[i + 1]), k = h > .8 ? 1 : Math.min(Math.ceil(h / .035), Math.floor(V[i + 1][3] / min)), a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; for (let j = 1; j < k; j++) { const t = j / k; uit.push(b.map((v, q) => v + t / 2 * (c[q] - a[q] + t * (2 * a[q] - 5 * v + 4 * c[q] - d[q] + t * (3 * v - a[q] - 3 * c[q] + d[q]))))) } } uit.push(P[n - 1]); return uit;
}
function buildMaps(st, cell, quick) {
  if (BR[st.brush].eigen) return eigenKaart(st, cell);
  const s = { ...NEUTRAAL, ...st.set }, b = BR[st.brush], line = st.fill == 'lijn', M = Math.max((quick ? 5 : Math.max(7, Math.min(14, s.k / cell + 2))) * cell, s.psterk > 1 && (b.pat || b.kreuk) ? s.size * .3 * s.psterk + 2 * cell : 0); let P = st.pts;
  if (P.length == 1) P = line ? [P[0], P[0].map((v, i) => i ? v : v + 1e-4)] : P;
  const step = line ? Math.max(cell * 1.3, s.size * .2) : Math.max(cell * 2, .03);
  P = st.vast ? resample(P, line ? step : cell * 3, st.closed) : smooth(resample(smooth(P, 2), step, !line || st.closed), line ? 3 : 2, !line || st.closed);
  const sz = s.size, sd = st.seed || 1, rond = st.closed || !line;
  if (s.golf > 0 && P.length > 1) { // golvende lijn of geschulpte rand: elk punt schuift dwars op de lijn
    const n = P.length; let L = 0; const A = P.map((p, i) => i ? L += hyp(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), tot = rond ? L + hyp(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) : L;
    const lg = Math.max(sz * 6 * s.golfl, (L / (n - 1)) * 8), f = rond ? Math.max(1, Math.round(tot / lg)) / (tot || 1) : 1 / lg;
    P = P.map((p, i) => { const q = P[rond ? (i + 1) % n : Math.min(n - 1, i + 1)], o = P[rond ? (i + n - 1) % n : Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = hyp(dx, dy) || 1, a = sz * 2 * s.golf * Math.sin(6.2832 * f * A[i]); return [p[0] - dy / l * a, p[1] + dx / l * a, p[2], p[3]] });
  }
  if (line && !st.vast && !st.closed && !quick && P.length > 2) P = ronder(P, sz, cell * 1.3);
  let toet = null; if (line && !st.closed && (s.begin == 'toeter' || s.einde == 'toeter') && b.vorm == 'rond' && (!b.vlak || s.vol > .5)) [P, toet] = toeters(P, s, cell);
  let len = 0; const S = P.map((p, i) => i ? len += hyp(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0);
  const T = Math.min(len * Math.min(.49, .45 * s.punt), sz * 7 * s.punt), lintH = [];
  const slag = st.closed ? Math.max(1, Math.round(len / (sz * 3 * s.ritmel))) / (len || 1) : 1 / (sz * 3 * s.ritmel); // ritme: kralen en insnoeringen
  const stap = len / Math.max(1, Math.round(len / (sz * 4.4 * s.tussen))); // stenen staan altijd heel op de lijn, ook aan het einde
  let Rr = P.map((p, i) => {
    let r = sz * (p[3] ?? 1), a = S[i] / sz; const r0 = r; r *= 1 + s.chaos * .75 * n3(a * .55, sd, 7) + s.chaos * .3 * n3(a * 1.6, sd, 3);
    if (b.pat == 'tent' && line) r *= 1.05 - .85 * S[i] / (len || 1);
    if (b.pat == 'lint' && line) { const n = P.length, q = P[Math.min(n - 1, i + 2)], o = P[Math.max(0, i - 2)], h = Math.sin(Math.atan2(q[1] - o[1], q[0] - o[0]) - .78); lintH[i] = h; r *= Math.max(.16, Math.abs(h)) }
    if (b.dik == 'wortel') { const q = .5 + .5 * Math.sin(a * .62 / s.tussen + 1.6 * n3(a * .12, sd, 4)), g = Math.max(0, Math.min(1, (q - .5) / .3)); r *= .36 + .8 * g * g * (3 - 2 * g) }
    if (b.dik == 'soldeer') { const g = Math.max(0, Math.min(1, (n3(a * .55 / s.tussen, sd, 9) - .1) / .4)); r *= .55 + .85 * g * g * (3 - 2 * g) }
    if (b.dik == 'pennen' && line) r *= .16 + 1.15 * Math.max(0, Math.sin(Math.PI * S[i] / (len || 1))) ** 1.6 * (.72 + .4 * Math.sin(S[i] / (len || 1) * 9 + sd));
    if (b.dik == 'zweep' && line && !st.closed) r *= .25 + .85 * Math.sin(Math.PI * S[i] / (len || 1)) ** .8;
    if (b.dik == 'krul' && line) { const n = P.length, q = P[Math.min(n - 1, i + 2)], o = P[Math.max(0, i - 2)]; r *= .2 + .8 * Math.sin(Math.atan2(q[1] - o[1], q[0] - o[0]) - .9) ** 4 * Math.min(1, Math.min(S[i], len - S[i]) / (sz * 3)) }
    if (b.dik == 'naald' && line) r *= .3 + .55 * Math.sin(Math.PI * S[i] / (len || 1)) ** 4;
    if (b.dik == 'zwier' && line) { const n = P.length, q = P[Math.min(n - 1, i + 2)], o = P[Math.max(0, i - 2)]; r *= .22 + .8 * Math.sin(Math.atan2(q[1] - o[1], q[0] - o[0]) - .7) ** 2 } // schuine pen: dik en dun volgen de richting
    if (b.dik == 'lepel') { const q = Math.min(S[i], len - S[i]) / sz; r *= line && !st.closed ? .24 + 1.05 * Math.exp(-(Math.max(0, q - .5) ** 2) / 3.2) : .75 + .35 * Math.sin(a * .5) }
    if (b.dik == 'juweel' && line) r *= .5 + .75 * Math.exp(-((((S[i] / stap % 1) - .5) * 4.6 * stap / (sz * 4.4)) ** 2));
    if (b.dik == 'bot') { const q = Math.min(S[i], len - S[i]) / sz; r *= line && !st.closed ? .52 + .75 * Math.exp(-((q - .5) ** 2) / 1.1) : .7 }
    if (b.druppel) r *= .72 + .3 * Math.abs(Math.sin(a * .95 + 2 * n3(a * .3, sd, 1)));
    if (line && s.ritme > 0) r *= 1 + s.ritme * .8 * Math.cos(6.2832 * S[i] * slag);
    if (s.kern) r = Math.max(r, r0 * .83); // bij tekst: de letter blijft leesbaar
    for (const [e, q] of [[s.begin, S[i]], [s.einde, len - S[i]]]) { if (st.closed || !line) break; if (e == 'spits' && q < T) { const m = Math.min(r, cell * 1.35); r = m + (r - m) * (1 - (1 - q / T) ** 1.8) /* loopt vlak uit, dus geen knik waar de lijn op haar dikst is */ } if (e == 'bol') r *= 1 + .75 * Math.exp(-((q / (sz * 1.3)) ** 2)) }
    return Math.max(r, cell * 1.4);
  });
  // patroonlengte: telt sneller waar de streek dun is, zodat ringen en schubben meekrimpen zonder te verspringen
  const volgt = line && /^(touw|room|schub|las|brei|snoep)$/.test(b.pat); let lenP = len, Sp = S; if (volgt) { lenP = 0; const bij = (i, j) => hyp(P[i][0] - P[j][0], P[i][1] - P[j][1]) * 2 * sz / (Rr[i] + Rr[j]); Sp = P.map((p, i) => i ? lenP += bij(i, i - 1) : 0); if (st.closed) lenP += bij(0, P.length - 1) }
  const LP = st.loops && !line ? st.loops.map(l => resample(l, cell * 2, true)) : [P]; if (st.loops && !line) { P = LP.flat(); const o = Rr, k = (o.length - 1) / Math.max(1, P.length - 1); Rr = P.map((p, i) => o[Math.round(i * k)]) } // even veel diktes als punten
  const binnen = (x, y) => { let wn = 0; for (const L of LP) for (let q = 0, p = L.length - 1; q < L.length; p = q++) { const A = L[p], B = L[q], c = (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]); if (A[1] <= y) { if (B[1] > y && c > 0) wn++ } else if (B[1] <= y && c < 0) wn-- } return wn != 0 };
  let segs = null, circ = false, h_ = 0; const rnd = () => h3(h_++, sd, 77), op = t => { const x = Math.max(0, Math.min(P.length - 1.0001, t * (P.length - 1))), j = x | 0, f = LP.length > 1 && P[j + 1] && hyp(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1]) > cell * 5 ? 0 : x - j; return [P[j].map((v, k) => v + ((P[j + 1] || P[j])[k] - v) * f), Rr[j]] };
  if ((b.stempel || b.ketting) && !line) { const o = Math.max(len, 1e-6); P = [...P, P[0]]; Rr = [...Rr, Rr[0]]; len = o + hyp(P[P.length - 1][0] - P[P.length - 2][0], P[P.length - 1][1] - P[P.length - 2][1]) }
  if (b.stempel || b.ketting) { segs = []; circ = true; const dicht = st.closed || !line, stap = sz * (b.stempel ? 2.05 * s.tussen : 1.62), n = Math.max(dicht ? 3 : 1, Math.round(len / stap));
    for (let i = 0; i <= n && !(dicht && i == n); i++) { const t = i / n, [p, r] = op(t), [q] = op(Math.min(1, t + .4 / n)), [o] = op(Math.max(0, t - .4 / n)), a = Math.atan2(q[1] - o[1], q[0] - o[0]) + (b.stempel ? s.pdraai * Math.PI : 0), c = Math.cos(a), sn = Math.sin(a), pt = (x, y, z) => [p[0] + (x * c - y * sn) * r, p[1] + (x * sn + y * c) * r, p[2] + (z || 0) * r];
      if (b.stempel) segs.push({ poly: STEMPEL[b.zegel || st.stempel || 'ster'].map(v => pt(v[0], v[1])), z: p[2] });
      else if (i & 1) segs.push([pt(-1.05, 0, .16), pt(1.05, 0, .16), r * .3, r * .3, 0, 0]);
      else { const K_ = []; for (let j = 0; j < 14; j++) { const h = j / 14 * 6.2832; K_.push(pt(Math.cos(h) * .62 + Math.sign(Math.cos(h)) * .5, Math.sin(h) * .72)) } K_.forEach((A, j) => segs.push([A, K_[(j + 1) % 14], r * .28, r * .28, 0, 0])) } }
  } else if (b.noppen || b.bubbel) { segs = []; circ = true; const bal = (x, y, z, r, s) => { const p = [x, y, z]; segs.push([p, p, r, r, s, s]) };
    if (line) { if (b.noppen) { const n = Math.max(1, Math.round(len / (sz * (b.streep ? 5 : 2.35) * s.tussen))); for (let i = 0; i <= n && !(st.closed && i == n); i++) { const [p, r] = op(i / n); if (b.streep) { const [v] = op(Math.max(0, i - .28) / n), [w] = op(Math.min(n, i + .28) / n); segs.push([v, w, r, r, i, i]) } else bal(p[0], p[1], p[2], r, i) } }
      else { const n = Math.min(500, Math.max(3, Math.round(len / (sz * .3 * s.tussen)))); for (let i = 0; i <= n; i++) { const [p, r] = op(i / n), a = rnd() * 6.283, d = Math.sqrt(rnd()) * r * .75, q = (.22 + .5 * rnd() ** 1.6) * r; bal(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, p[2] + (rnd() - .3) * r * .5, q, i) } } }
    else { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) } const g = sz * (b.noppen ? 2.3 : .62) * s.tussen; let j = 0; for (let y = y0; y <= y1 && segs.length < 3000; y += g * .87, j++) for (let x = x0 + (j & 1) * g / 2; x <= x1; x += g) { const u = x + (b.noppen ? 0 : (rnd() - .5) * g), v = y + (b.noppen ? 0 : (rnd() - .5) * g); if (binnen(u, v)) bal(u, v, P[0][2] + (b.noppen ? 0 : (rnd() - .3) * sz * .5), b.noppen ? sz : (.22 + .5 * rnd() ** 1.6) * sz, j) } if (!segs.length) bal((x0 + x1) / 2, (y0 + y1) / 2, P[0][2], sz, 0) }
  } else if (line) { segs = []; const kern = s.kern ?? b.kern ?? 1, n = kern === 0 ? 0 : st.closed ? P.length : P.length - 1, m = b.stekel && !s.kern ? .5 : kern; for (let q = 0; q < n; q++) { const k = (q + 1) % P.length; segs.push([P[q], P[k], Rr[q] * m, Rr[k] * m, b.pat == 'lint' ? lintH[q] : Sp[q], b.pat == 'lint' ? lintH[k] : k ? Sp[k] : lenP + 1e-3]) } }
  if (b.koraal) { segs ??= []; const tak = (x, y, z, a, r, d) => { const L = r * (2.6 + 2.2 * rnd()) * s.lang, X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L; if (segs.length > 900) return; segs.push([[x, y, z], [X, Y, z], r, r * .8, 0, 0]); if (d) for (const k of [-1, 1]) if (rnd() < .82) tak(X, Y, z, a + k * (.35 + .5 * rnd()), r * .78, d - 1); else 0; else segs.push([[X, Y, z], [X, Y, z], r * 1.15, r * 1.15, 0, 0]) }; const n = Math.min(60, Math.max(1, Math.round(len / (sz * 2.1 * s.tussen)))); for (let i = 0; i <= n; i++) { const t = (i + .2 + .5 * rnd()) / (n + 1), [p, r] = op(t), [q] = op(Math.min(1, t + .02)), a = Math.atan2(q[1] - p[1], q[0] - p[0]), k = line ? (i & 1 ? 1 : -1) : binnen(p[0] - Math.sin(a) * cell * 3, p[1] + Math.cos(a) * cell * 3) ? -1 : 1; tak(p[0], p[1], p[2], a + k * (1 + .5 * rnd()), r * .55, 2) } }
  if (b.stekel) { segs ??= []; const n = Math.min(400, Math.max(2, Math.round(len / (sz * .42 * s.tussen)))); for (let i = 0; i <= n; i++) { const t = i / n, [p, r] = op(t), [q] = op(Math.min(1, t + .5 / n)), [o] = op(Math.max(0, t - .5 / n)); let dx = q[0] - o[0], dy = q[1] - o[1]; const l = hyp(dx, dy) || 1; dx /= l; dy /= l; const kant = line ? (i & 1 ? 1 : -1) : 0; for (const k of kant ? [kant] : [1, -1]) { const L = r * (1.15 + .7 * rnd()) * s.lang, h = (rnd() - .35) * .9, nx = -dy * k + dx * h, ny = dx * k + dy * h; if (!kant && binnen(p[0] + nx * cell * 3, p[1] + ny * cell * 3)) continue; segs.push([p, [p[0] + nx * L, p[1] + ny * L, p[2]], r * .38, cell * 1.1, 0, 0]) } } }
  if (b.werk && s.lang > .05) { segs ??= []; const dun = cell * 1.1, buigt = (x, y, z, h, L, r0, r1, bg, n = 6, macht = 1.3) => { let a = r0; for (let j = 1; j <= n; j++) { h += bg / n; const X = x + Math.cos(h) * L / n, Y = y + Math.sin(h) * L / n, c = Math.max(dun, r1 + (r0 - r1) * (1 - (j / n) ** macht)); segs.push([[x, y, z], [X, Y, z], a, c, 0, 0]); x = X; y = Y; a = c } return [x, y] },
      sik = (x, y, z, h, L, r, bg, n = 9) => { h -= bg / 2; x -= Math.cos(h + bg / 2) * L * .45; y -= Math.sin(h + bg / 2) * L * .45; let a = dun; for (let j = 1; j <= n; j++) { h += bg / n; const X = x + Math.cos(h) * L / n, Y = y + Math.sin(h) * L / n, c = Math.max(dun, r * Math.sin(Math.PI * j / n) ** .8); segs.push([[x, y, z], [X, Y, z], a, c, 0, 0]); x = X; y = Y; a = c } }, // dik in het midden, twee punten
      doorn = (x, y, z, h, L, r, bg, g) => { const [X, Y] = buigt(x, y, z, h, L * .45, r, r * .7, bg * .45, 3), H = h + bg * .45; buigt(X, Y, z, H, L * .6, r * .7, dun, bg * .55, 6, .75); buigt(X, Y, z, H + g * 1.15, L * .48, r * .62, dun, -g * .7, 5, .75); if (rnd() < .6) buigt(X, Y, z, H - g * .95, L * .36, r * .55, dun, g * .6, 4, .75) }; // doorn met weerhaken
    const W_ = b.werk, om = { klauw: 1.5, spat: .8, spetter: .55, drup: 4.2, ribben: 1.15, prikkel: 3.6, vlam: 1.25, veer: .8, sigil: .62, sikkel: 2.2, naald: 7, zwier: 5.5, haar: .16, ring: 2.5 }[W_], plekken = om ? Math.min(420, Math.max(1, Math.round(len / (sz * om * s.tussen)))) : 0;
    for (let i = 0; i < plekken; i++) { const t = (i + .5 + (/spat|spetter|drup|vlam|sigil|haar/.test(W_) ? rnd() - .5 : 0)) / plekken, [p, r] = op(t), [q] = op(Math.min(1, t + .02)), [o] = op(Math.max(0, t - .02)), a = Math.atan2(q[1] - o[1], q[0] - o[0]), uit = binnen(p[0] - Math.sin(a) * cell * 3, p[1] + Math.cos(a) * cell * 3) ? -1 : 1, k = line ? (i & 1 ? 1 : -1) : uit, nx = -Math.sin(a), ny = Math.cos(a), l = s.lang, zij = line ? [1, -1] : [uit];
      if (W_ == 'klauw') { const g = line ? (i % 4 == 3 ? 1 : -1) : uit, d = (i % 3 == 1 ? 1.75 : .7) * r; buigt(p[0] + nx * g * d, p[1] + ny * g * d, p[2], a + g * 1.35, sz * (1.5 + .9 * rnd()) * l, r * .4, dun, -g * (1.1 + .5 * rnd()), 7, 1.5) }
      else if (W_ == 'vlam') buigt(p[0], p[1], p[2], a + k * (.75 + .4 * rnd()), sz * (1.8 + 2.4 * rnd()) * l, r * .7, dun, k * (1.4 * rnd() - .5) - k * .5, 8, 1.1);
      else if (W_ == 'sigil') { const g = line ? (rnd() < .5 ? 1 : -1) : uit, v = rnd() < .35 ? Math.PI : 0, q = rnd(), h = a + v + (v ? -g : g) * (.45 + 1.1 * rnd()), b1 = (v ? g : -g) * (.3 + 1.1 * rnd());
        if (q < .56) doorn(p[0], p[1], p[2], h, sz * (2.2 + 2.6 * rnd()) * l, r * .44, b1, g); else if (q < .8) { const d = r * (.9 + 1.9 * rnd()) * l; sik(p[0] + nx * g * d, p[1] + ny * g * d, p[2], a + (rnd() - .5) * 1.1, sz * (3 + 3 * rnd()) * l, r * .36, -g * (1.2 + 1.1 * rnd())) }
        else if (q < .9) doorn(p[0], p[1], p[2], h, sz * (5 + 4 * rnd()) * l, r * .52, b1 * .6, g); else buigt(p[0], p[1], p[2], h, sz * 5.5 * l, r * .32, dun, b1 * 4, 14, 2) }
      else if (W_ == 'sikkel') { const d = r * (.5 + .9 * rnd()); sik(p[0] + nx * k * d, p[1] + ny * k * d, p[2], a + k * .35, sz * (3.4 + 2.6 * rnd()) * l, r * .42, -k * (1.5 + .8 * rnd()), 12); if (i % 3 == 1) sik(p[0] + nx * k * d * 2.6, p[1] + ny * k * d * 2.6, p[2], a + k * .5, sz * 2 * l, r * .24, -k * 1.7) }
      else if (W_ == 'naald') { const m = .3 + .7 * Math.sin(Math.PI * t) ** 2; if (!line || plekken < 3 || Math.min(t, 1 - t) > .16) for (const g of zij) { buigt(p[0], p[1], p[2], a + g * 1.571, sz * 5.6 * m * l, r * 1.1, dun, 0, 7, .5); for (const c of [1, -1]) buigt(p[0] + c * Math.cos(a) * r, p[1] + c * Math.sin(a) * r, p[2], a + g * c * .8 + (c < 0 ? Math.PI : 0), sz * 3 * m * l, r * .7, dun, g * c * .9, 6, .7) } }
      else if (W_ == 'haar') { const g = line ? (rnd() < .5 ? 1 : -1) : uit; buigt(p[0] + nx * g * r * .45, p[1] + ny * g * r * .45, p[2], a + g * (1.57 + (rnd() - .5) * 1.1), r * .4 + sz * (.35 + 1.25 * rnd() ** 2) * l, cell * 1.5, dun, (rnd() - .5) * .8, 3) }
      else if (W_ == 'ring') { const R = sz * (.95 + .4 * rnd()) * l, d = Math.max(cell * 1.5, sz * .15), kn = .5 + .5 * rnd(), y0 = p[1] - R * .8; let v = null; for (let j = 0; j <= 24; j++) { const h = j / 24 * 6.2832, c = [p[0] + Math.cos(h) * R * kn, y0 + Math.sin(h) * R, p[2] + Math.sin(h * .5) * d]; if (v) segs.push([v, c, d, d, 0, 0]); v = c } segs.push([[p[0], p[1], p[2] + d], [p[0], p[1], p[2] + d], sz * .34, sz * .34, 0, 0]) } // een ring door het oppervlak, met een bolletje erop
      else if (W_ == 'zwier') { if (r > sz * .5) doorn(p[0], p[1], p[2], a + k * .6, sz * 3.8 * l, r * .62, -k * .6, k) }
      else if (W_ == 'ribben') for (const g of zij) { const [x, y] = buigt(p[0], p[1], p[2], a + g * 1.45, sz * 2.3 * l * (.75 + .25 * Math.sin(Math.PI * t)), r * .2, r * .17, -g * 1.25, 7); segs.push([[x, y, p[2]], [x, y, p[2]], r * .27, r * .27, 0, 0]) }
      else if (W_ == 'veer') for (const g of zij) buigt(p[0], p[1], p[2], a + g * (.95 - .35 * t), sz * 2.6 * l * Math.sin(Math.PI * (.12 + .85 * t)) ** .7 * (rnd() < .06 ? .55 : 1), Math.max(dun, sz * .1), dun, -g * .5, 5);
      else if (W_ == 'prikkel') { for (const h of [1.05, 2.1]) for (const g of [0, Math.PI]) buigt(p[0], p[1], p[2], a + h + g, sz * 1.5 * l, r * .3, dun, 0, 3); segs.push([[p[0] - Math.cos(a) * r * .4, p[1] - Math.sin(a) * r * .4, p[2]], [p[0] + Math.cos(a) * r * .4, p[1] + Math.sin(a) * r * .4, p[2]], r * .55, r * .55, 0, 0]) }
      else { const g = line ? (rnd() < .5 ? 1 : -1) : uit, d = r * (W_ == 'spat' ? (1.05 + .7 * rnd()) * Math.min(1, .45 + .55 * l) : .6 + 2.6 * rnd() ** 1.5 * l), b1 = Math.max(cell * 2.4, r * (W_ == 'spat' ? .1 + .14 * rnd() : .12 + .4 * rnd() ** 2)), h = a + (rnd() - .5) * 1.4, L = b1 * (.4 + 2.2 * rnd()), x = p[0] + nx * g * d, y = p[1] + ny * g * d; segs.push([[x, y, p[2]], [x + Math.cos(h) * L, y + Math.sin(h) * L, p[2]], b1, b1 * .6, 0, 0]) } }
    if (W_ == 'naald' && line && !st.closed && len > sz * 6) for (const [t, u] of [[.07, .03], [.93, .97]]) { const [p] = op(t), [q] = op(u), a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (const g of [1, -1]) buigt(p[0], p[1], p[2], a + g * 1.1, sz * 4.2 * s.lang, sz * .42, dun, g * 2.3, 9, 1.8) } // anker aan elk uiteinde
    if (W_ == 'bliksem') { const knik = (x, y, X, Y, z, a, c) => { const l = hyp(X - x, Y - y), d = (rnd() - .5) * .34 * l, f = .35 + .3 * rnd(), mx = x + (X - x) * f - (Y - y) / l * d, my = y + (Y - y) * f + (X - x) / l * d, m = a + (c - a) * f; segs.push([[x, y, z], [mx, my, z], a, m, 0, 0], [[mx, my, z], [X, Y, z], m, c, 0, 0]) }; // recht stuk met een kleine extra hoek erin
      const tak = (x, y, z, h, L, r, d) => { const n = Math.max(2, Math.round(L / (sz * 1.5))); let a = r, k = rnd() < .5 ? 1 : -1, g0 = h; for (let j = 1; j <= n && segs.length < 2400; j++) { const g = h + k * (.25 + .55 * rnd()), l = L / n * (.7 + .6 * rnd()), X = x + Math.cos(g) * l, Y = y + Math.sin(g) * l, c = Math.max(dun, r * (1 - j / n) ** .55); if (d && j > 1 && rnd() < .3) tak(x, y, z, g0 - k * .15, L * (.35 + .25 * rnd()), a * .65, d - 1); knik(x, y, X, Y, z, a, c); x = X; y = Y; a = c; g0 = g; k = rnd() < .8 ? -k : k } };
      const n = Math.min(160, Math.max(3, Math.round(len / (sz * 1.8)))), dicht = st.closed || !line; let v = null, h0 = 0, k = 1; for (let i = 0; i <= n; i++) { const t = Math.min(1, (i + (i && i < n ? (rnd() - .5) * .5 : 0)) / n), [p, r] = op(t), [q] = op(Math.min(1, t + .02)), [o] = op(Math.max(0, t - .02)), a = Math.atan2(q[1] - o[1], q[0] - o[0]), d = i && i < n ? k * (.35 + .6 * rnd()) * r : 0, c = [p[0] - Math.sin(a) * d, p[1] + Math.cos(a) * d, p[2]], w = Math.max(dun, r * .56 * (dicht ? .6 : i ? 1 - .85 * t : .1));
        if (v) { const h = Math.atan2(c[1] - v[0][1], c[0] - v[0][0]); if (i > 1 && rnd() < .42 / s.tussen) tak(v[0][0], v[0][1], v[0][2], h0 + (rnd() - .5) * .3, sz * (3 + 4 * rnd()) * s.lang, v[1] * .66, 1); knik(v[0][0], v[0][1], c[0], c[1], c[2], v[1], w); h0 = h } v = [c, w]; k = rnd() < .85 ? -k : k } } // de zijtak loopt rechtdoor waar de hoofdlijn afbuigt, zoals bij echte bliksem
    if (W_ == 'krul' && line && !st.closed && len > sz * 3) for (const [t, u] of [[.04, 0], [.96, 1]]) { const [p] = op(t), [q] = op(u), a = Math.atan2(q[1] - p[1], q[0] - p[0]), g = u ? 1 : -1; let x = q[0], y = q[1], h = a, w = sz * .2; const n = 26; for (let j = 1; j <= n; j++) { h += g * (.1 + .22 * j / n); const L = sz * 11 * s.lang / n * (1.15 - .75 * j / n), X = x + Math.cos(h) * L, Y = y + Math.sin(h) * L, c = Math.max(dun, j > n - 4 ? sz * (.3 + .16 * (j - n + 4)) : sz * (.2 + .5 * Math.sin(Math.PI * j / n) ** 2)); segs.push([[x, y, q[2]], [X, Y, q[2]], w, c, 0, 0]); x = X; y = Y; w = c } } // beide uiteinden rollen op tot een bolletje
    if (W_ == 'gaas') { const n = Math.min(500, Math.max(8, Math.round(len / (sz * .16)))), N = 5, om = Math.max(1, Math.round(sz * .5 * s.tussen / (len / n))), d = Math.max(cell * 1.5, sz * .055), K_ = []; for (let i = 0; i <= n; i++) { const t = i / n, [p, r] = op(t), [q] = op(Math.min(1, t + .01)), [o] = op(Math.max(0, t - .01)), a = Math.atan2(q[1] - o[1], q[0] - o[0]); K_.push(Array.from({ length: N }, (_, j) => { const e = ((j / (N - 1)) * 2 - 1 + .16 * n3(i * .16, j * 7 + sd, 2)) * r, f = .12 * r * n3(i * .2, j * 5 + sd, 9); return [p[0] - Math.sin(a) * e + Math.cos(a) * f, p[1] + Math.cos(a) * e + Math.sin(a) * f, p[2]] })) }
      K_.forEach((A, i) => { for (let j = 0; j < N; j++) { if (i) segs.push([K_[i - 1][j], A[j], d, d, 0, 0]); if (i % om == 0) { if (j) segs.push([A[j - 1], A[j], d, d, 0, 0]); segs.push([A[j], A[j], d * 1.5, d * 1.5, 0, 0]) } } }) }
    if (W_ == 'kabel' || W_ == 'schets' || W_ == 'koord') { const n = Math.min(600, Math.max(8, Math.round(len / (sz * .3)))), N = W_ == 'kabel' ? 3 : W_ == 'koord' ? 2 : 5, slagL = sz * (W_ == 'koord' ? 5.5 : 13) * s.tussen, T = 6.2832 * (st.closed || !line ? Math.max(1, Math.round(len / slagL)) : len / slagL); for (let j = 0; j < N; j++) { let v = null; for (let i = 0; i <= n; i++) { const t = i / n, [p, r] = op(t), [q] = op(Math.min(1, t + .01)), [o] = op(Math.max(0, t - .01)), a = Math.atan2(q[1] - o[1], q[0] - o[0]), d = r * (W_ == 'koord' ? .62 * Math.sin(T * t + j * 3.1416 + 1.2 * n3(t * len / sz * .3, sd, 5)) : W_ == 'kabel' ? .95 * Math.sin(T * t * (1 + (j == 1)) + j * 2.1) : 1.1 * n3(t * len / sz * .22, j * 5 + sd, 2) + .25 * n3(t * len / sz * 1.1, j * 5 + sd, 6)) * s.lang, c = [p[0] - Math.sin(a) * d, p[1] + Math.cos(a) * d, p[2]], w = Math.max(dun, r * (W_ == 'koord' ? .42 : W_ == 'kabel' ? .23 : .1 * (1 + .6 * n3(t * 9, j, sd)))); if (v && !(W_ == 'schets' && n3(t * len / sz * .3, j * 3, sd + 9) > .45)) segs.push([v[0], c, v[1], w, 0, 0]); v = [c, w] } } } }
  if (b.twijg) { segs ??= []; const [om, l0, l1, dk, krom] = b.twijg, n = Math.min(160, Math.max(1, Math.round(len / (sz * om * s.tussen)))); // losse twijgjes of stekels, dwars uit de streek
    for (let i = 0; i < n; i++) { const t = (i + rnd()) / n, [p, r] = op(t), [q] = op(Math.min(1, t + .02)), [o] = op(Math.max(0, t - .02)), a = Math.atan2(q[1] - o[1], q[0] - o[0]), k = line ? (rnd() < .5 ? 1 : -1) : binnen(p[0] - Math.sin(a) * cell * 3, p[1] + Math.cos(a) * cell * 3) ? -1 : 1, L = (line ? r * .8 : 0) + sz * (l0 + (l1 - l0) * rnd() ** 2.2) * s.lang, bg = (rnd() - .5) * 2 * krom; let h = a + k * (.35 + 1.1 * rnd()), x = p[0], y = p[1], r0 = Math.max(cell * 1.1, r * dk);
      for (let j = 1; j <= 5; j++) { h += bg / 5; const X = x + Math.cos(h) * L / 5, Y = y + Math.sin(h) * L / 5, r1 = Math.max(cell * 1.1, r * dk * (1 - (j / 5) ** 1.3)); segs.push([[x, y, p[2]], [X, Y, p[2]], r0, r1, 0, 0]); x = X; y = Y; r0 = r1 } } }
  let takken = null; if (b.web && s.lang > .05) { // zijtakken die met een vlies aan de streek vastgroeien
    takken = []; const n = Math.min(70, Math.max(1, Math.round(len / (sz * ({ doorn: 3, haak: 4.6, vlies: 4.2 }[b.web] || 1.5) * s.tussen)))), buig = (p, a, da, L, f) => { const k = 9, T = []; let [x, y] = p, o = [x, y, p[2]], r0 = f(0); for (let j = 1; j <= k; j++) { a += da / k; x += Math.cos(a) * L / k; y += Math.sin(a) * L / k; const q = [x, y, p[2]], r1 = f(j / k); T.push([o, q, r0, r1, 0, 0]); o = q; r0 = r1 } takken.push(T); return [x, y, a] };
    for (let i = 0; i <= n; i++) { const t = Math.min(1, (i + .5 * rnd()) / n), [p, r] = op(t), [q] = op(Math.min(1, t + .02)), [o] = op(Math.max(0, t - .02)), a = Math.atan2(q[1] - o[1], q[0] - o[0]);
      if (b.web == 'haak') { const k = line ? (i & 1 ? 1 : -1) : binnen(p[0] - Math.sin(a) * cell * 3, p[1] + Math.cos(a) * cell * 3) ? -1 : 1, d = cell * 1.1, eind = line && !st.closed && (i == 0 && s.begin != 'spits' || i == n && s.einde != 'spits');
        if (eind) for (const g of [1, -1]) buig(p, a + g * 1.5708, (i ? -g : g) * .75, sz * (2.6 + .9 * rnd()) * s.lang, u => d + (r * 1.05 - d) * (1 - u) ** .8);
        else if (i && i < n || !line || st.closed) { const L = sz * (3 + 2 * rnd()) * s.lang, dr = rnd() < .5 ? 1 : -1; buig(p, a + k * 1.45, dr * (1.4 + 1.3 * rnd()), L, u => u < .4 ? r * (.8 - .7 * u) : d + (r * .95 - d) * Math.sin(Math.PI * Math.min(1, (u - .4) / .6 * .72 + .28)) ** 1.1 * .9) } }
      else if (b.web == 'vlies') { const k = line ? (i & 1 ? 1 : -1) : binnen(p[0] - Math.sin(a) * cell * 3, p[1] + Math.cos(a) * cell * 3) ? -1 : 1; if (i % 3 != 2) buig(p, a + k * 1.25, -k * 2.7, sz * (6 + 3 * rnd()) * s.lang, u => Math.max(cell * 1.35, r * (.62 - .34 * Math.sin(Math.PI * u)))); else buig(p, a + k * (.6 + .5 * rnd()), k * (.9 * rnd() - .2), sz * (5 + 4 * rnd()) * s.lang, u => cell * 1.3 + Math.max(0, r * .8 - cell * 1.3) * (1 - u) ** 1.2) } // bogen die teruggroeien, zo blijven er gaten open
      else if (b.web == 'doorn') { const k = line ? (i & 1 ? 1 : -1) : binnen(p[0] - Math.sin(a) * cell * 3, p[1] + Math.cos(a) * cell * 3) ? -1 : 1, L = sz * (3.2 + 4.5 * rnd()) * s.lang, h = a + k * (1.25 - .5 * rnd()); buig(p, h, -k * (.3 + .9 * rnd()), L, u => cell * 1.1 + (r * .95 - cell * 1.1) * (1 - u) ** 1.15); if (rnd() < .4) { const T = takken[takken.length - 1][4], e = T[1]; buig(e, h + k * .7, -k * .6, L * .5, u => cell * 1.1 + Math.max(0, T[3] - cell * 1.1) * (1 - u)) } }
      else { if (!line && binnen(p[0], p[1] - cell * 4)) continue; const L = sz * (1.2 + 13 * rnd() ** 2.4) * s.lang, d = r * (.26 + .16 * rnd()), g = Math.min(.9, L / (sz * 1.4)); buig(p, -1.5708 + (rnd() - .5) * .25, (rnd() - .5) * .25, L, u => (u > .84 ? d * (1 + .85 * g * Math.sin((u - .84) / .16 * 2.2)) : d * (1.25 - .35 * u))) } }
    if (!line) { segs = takken.flat(); takken = null } }
  const rm = segs ? segs.reduce((m, g) => Math.max(m, g.poly ? sz : Math.max(g[2], g[3])), 0) : 0, pad = rm + M + 2 * cell;
  let a = 1e9, c = 1e9, d = -1e9, e = -1e9, z0 = 1e9, z1 = -1e9; for (const p of segs ? P.concat(...segs.map(g => g.poly || [g[0], g[1]]), ...(takken || []).map(T => T.map(g => g[1]))) : P) { a = Math.min(a, p[0]); d = Math.max(d, p[0]); c = Math.min(c, p[1]); e = Math.max(e, p[1]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]) } for (const t of toet || []) for (const [i, r] of [[0, t.r], [1, t.R]]) { const q = t.b.map((v, k) => v + t.d[k] * t.D * i), n = r + M; a = Math.min(a, q[0] - n + pad); d = Math.max(d, q[0] + n - pad); c = Math.min(c, q[1] - n + pad); e = Math.max(e, q[1] + n - pad); z0 = Math.min(z0, q[2] - r); z1 = Math.max(z1, q[2] + r) }
  const u0 = a - pad, v0 = c - pad, w = Math.ceil((d - a + 2 * pad) / cell) + 2, h = Math.ceil((e - c + 2 * pad) / cell) + 2, N = w * h;
  if (N > 4e6) throw teGroot(Math.sqrt(N / 4e6));
  const E = new Float32Array(N).fill(-BIG), R = new Float32Array(N).fill(sz), Z = new Float32Array(N), pat = (b.pat || b.tint && b.tint != 'omlijn' || b.gaten == 2) && line, W = pat ? new Float32Array(N) : null, L = pat ? new Float32Array(N) : null, dichtst = pat ? new Float32Array(N).fill(BIG) : null, O = b.tint == 'plooi' && !line ? new Float32Array(N) : null /* hoe ver langs de omtrek het dichtste punt ligt */; let U = null, G = null, um = 0;
  const stempel = g => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of g.poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) }
    x0 = Math.max(0, ((x0 - M - u0) / cell) | 0); y0 = Math.max(0, ((y0 - M - v0) / cell) | 0); x1 = Math.min(w - 1, Math.ceil((x1 + M - u0) / cell)); y1 = Math.min(h - 1, Math.ceil((y1 + M - v0) / cell)); const O = [], P = g.poly; let mx = cell;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = u0 + x * cell, py = v0 + y * cell; let m = 1e9, wn = 0; for (let q = 0, p = P.length - 1; q < P.length; p = q++) { const A = P[p], B = P[q], dx = B[0] - A[0], dy = B[1] - A[1], ax = px - A[0], ay = py - A[1]; let t = (ax * dx + ay * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t; m = Math.min(m, (ax - dx * t) ** 2 + (ay - dy * t) ** 2); if (A[1] <= py) { if (B[1] > py && dx * ay - dy * ax > 0) wn++ } else if (B[1] <= py && dx * ay - dy * ax < 0) wn-- } const D = (wn ? 1 : -1) * Math.sqrt(m); if (D > mx) mx = D; O.push(y * w + x, D) }
    for (let i = 0; i < O.length; i += 2) if (O[i + 1] > E[O[i]]) { E[O[i]] = O[i + 1]; R[O[i]] = mx; Z[O[i]] = g.z } };
  const over = (a, b) => { const d = Math.abs(a - b); return Math.min(d, st.closed ? lenP - d : d) > sz * 5 };
  const streep = () => { for (const g of segs) { if (g.poly) { stempel(g); continue } const [A, B, ra, rb, sa, sb] = g;
    const m = Math.max(ra, rb) + M, dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy || 1e-12, l1 = Math.sqrt(l2), hel = (rb - ra) / l1, kr = Math.abs(hel) < .995 ? hel / Math.sqrt(1 - hel * hel) / l2 : hel * 1e9; // wordt de lijn dikker, dan raakt het oppervlak een bol verderop: zo sluiten de stukken glad aan, zonder ribbels
    const x0 = Math.max(0, ((Math.min(A[0], B[0]) - m - u0) / cell) | 0), x1 = Math.min(w - 1, Math.ceil((Math.max(A[0], B[0]) + m - u0) / cell)), y0 = Math.max(0, ((Math.min(A[1], B[1]) - m - v0) / cell) | 0), y1 = Math.min(h - 1, Math.ceil((Math.max(A[1], B[1]) + m - v0) / cell));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = u0 + x * cell - A[0], py = v0 + y * cell - A[1]; let t = (px * dx + py * dy) / l2; const t0 = t; t = t < 0 ? 0 : t > 1 ? 1 : t;
      let q = t; if (kr) { q = t0 + Math.abs(dx * py - dy * px) * kr; q = q < 0 ? 0 : q > 1 ? 1 : q } const r = ra + (rb - ra) * q, af = hyp(px - dx * q, py - dy * q), D = r - af, i = y * w + x; if (D > E[i]) { E[i] = D; if (line || circ) { R[i] = r; Z[i] = A[2] + (B[2] - A[2]) * q } }
      if (pat && (af < dichtst[i] ? !(over(sa, W[i]) && sa < W[i] && dichtst[i] < R[i]) : af < r && over(sa, W[i]) && sa > W[i])) { dichtst[i] = af; W[i] = b.pat == 'lint' ? sa + (sb - sa) * t : sa + (sb - sa) * t + (sa == 0 && t0 < 0 || sb >= lenP - 1e-3 && t0 > 1 ? (t0 - t) * l1 : 0); L[i] = (dx * py - dy * px) / l1 }
    } } };
  if (!line && !circ) {
    let n = P.length, za = 0; for (const p of P) za += p[2] / n; Z.fill(za); z0 = z1 = za;
    const In = new Uint8Array(N), Q = new Float32Array(N), zij = []; let om = 0; for (const P of LP) for (let n = P.length, q = 0, p = n - 1; q < n; p = q++) { zij.push([P[p], P[q], om]); om += hyp(P[q][0] - P[p][0], P[q][1] - P[p][1]) }
    const rijen = Array.from({ length: h }, () => []); for (const [A, B] of zij) { const op = B[1] > A[1], lo = op ? A : B, hi = op ? B : A; for (let y = Math.max(0, Math.ceil((lo[1] - v0) / cell) - 1); y < h && v0 + y * cell < hi[1]; y++) if (v0 + y * cell >= lo[1]) rijen[y].push([(A[0] + (v0 + y * cell - A[1]) / (B[1] - A[1]) * (B[0] - A[0]) - u0) / cell, op ? 1 : -1]) } // per rij: waar kruist de omtrek. Een punt precies op een rij telt bij één van zijn twee stukjes, dus beide vergelijken op dezelfde manier
    rijen.forEach((X, y) => { X.sort((a, b) => a[0] - b[0]); let wn = 0; X.forEach((k, i) => { wn += k[1]; if (wn && X[i + 1]) for (let x = Math.max(0, Math.ceil(k[0])); x < w && x < X[i + 1][0]; x++) In[y * w + x] = 1 }) });
    let diep = 0; for (let i = w; i < N; i++) if (In[i]) Q[i] = Math.min(Q[i - 1], Q[i - w]) + 1; for (let i = N - w - 1; i >= 0; i--) if (In[i]) { Q[i] = Math.min(Q[i], Q[i + 1] + 1, Q[i + w] + 1); if (Q[i] > diep) diep = Q[i] } // hoe dik is de vorm op haar dikst (ruim geschat)
    const ver = Math.max(M + 2 * cell, (diep + 2) * cell); Q.fill(1e9); for (const [A, B, lang] of zij) { const dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy || 1e-12, x0 = Math.max(0, Math.floor((Math.min(A[0], B[0]) - ver - u0) / cell)), x1 = Math.min(w - 1, Math.ceil((Math.max(A[0], B[0]) + ver - u0) / cell)), y0 = Math.max(0, Math.floor((Math.min(A[1], B[1]) - ver - v0) / cell)), y1 = Math.min(h - 1, Math.ceil((Math.max(A[1], B[1]) + ver - v0) / cell));
      for (let y = y0; y <= y1; y++) { const ay = v0 + y * cell - A[1]; for (let x = x0, i = y * w + x0; x <= x1; x++, i++) { const ax = u0 + x * cell - A[0]; let t = (ax * dx + ay * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const X = ax - dx * t, Y = ay - dy * t, D = X * X + Y * Y; if (D < Q[i]) { Q[i] = D; if (O) O[i] = lang + t * Math.sqrt(l2) } } } }
    for (let i = 0; i < N; i++) if (Q[i] < 1e8) E[i] = (In[i] ? 1 : -1) * Math.sqrt(Q[i]);
  }
  if (segs) streep(); if (pat) for (let i = 0; i < N; i++) L[i] /= R[i];
  if (takken) { // zacht maximum van de doorsneden, zo ontstaan vliezen in de oksels
    U = new Float32Array(N); const q2 = i => { const e = E[i], r = R[i]; return e < -BIG / 2 ? -BIG : r * r - (r - e) ** 2 }, k2 = sz * sz * 1.5, E0 = E.slice(), R0 = R.slice(), Z0 = Z.slice(); for (let i = 0; i < N; i++) U[i] = q2(i); const hoofdS = segs;
    for (const T of takken) { E.fill(-BIG); segs = T; streep(); for (let i = 0; i < N; i++) { if (E[i] < -BIG / 2) continue; const a = U[i], c = q2(i), h = Math.max(k2 - Math.abs(a - c), 0) / k2; U[i] = Math.max(a, c) + h * h * k2 * .3; if (E[i] > E0[i]) { E0[i] = E[i]; R0[i] = R[i]; Z0[i] = Z[i] } } }
    segs = hoofdS; E.set(E0); R.set(R0); Z.set(Z0); for (let i = 0; i < N; i++) { if (U[i] > um) um = U[i]; if (U[i] > 0 && E[i] < cell) E[i] = cell } G = new Float32Array(N); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; G[i] = hyp(U[i + 1] - U[i - 1], U[i + w] - U[i - w]) / (2 * cell) }
  }
  if (s.rand > 0) { const f = 1 / (sz * .3); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (E[i] > -M) { const X = (u0 + x * cell) * f, Y = (v0 + y * cell) * f; E[i] += s.rand * R[i] * (.32 * n3(X, Y, sd) + .16 * n3(X * 2.3, Y * 2.3, sd + 4)) } }
  if (b.gaten) { const f = 1 / (sz * .8 * s.pschaal), rib = Math.max(sz * .11 * s.psterk, 3.4 * cell), rim = Math.max(sz * .16, 4 * cell); // open cellen met ribben ertussen, of langgerekte scheuren; de buitenrand blijft heel
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (E[i] > rim) { const X = (u0 + x * cell) * f, Y = (v0 + y * cell) * f; let d; // d > 0 is een gat
      if (b.gaten == 3) { const g = sz * .72 * s.pschaal, w = (v0 + y * cell) / (g * .866), j = Math.round(w), q = (u0 + x * cell) / g - (j & 1) * .5, D = i => hyp((q - i) * g, (w - j) * g * .866); d = g * .3 * s.psterk - D(Math.round(q)) } else if (b.gaten == 1) { cellen(X + .22 * n3(X, Y, sd), Y * 1.15, sd * 3.3); d = (V2 - V1) * .5 / f - rib } else { const a = W ? W[i] * f * .75 : X * .75, c = W ? L[i] / Math.max(cell, R[i]) * 2.4 : Y * 2.4; d = (n3(a, c, sd) + .45 * n3(a * 2.6, c * 2.2, sd + 3) - .34 + .3 * (1 - s.psterk)) * sz * .5 }
      E[i] = Math.min(E[i], Math.max(-d, rim - E[i])) } }
  let z2 = sz; if (!line && !circ && (b.vorm == 'sticker' || b.vorm == 'graffiti')) { let me = 0; for (let i = 0; i < N; i++) if (E[i] > me) me = E[i]; z2 = Math.min(sz, me * .85) }
  const lw = Math.max(.09 * z2, 1.9 * cell), inset = st.brush == 'sticker' ? 2 * lw + .3 * z2 : 0;
  if (!line && !circ && b.plak) { for (let i = 0; i < N; i++) if (E[i] > um) um = E[i]; um *= um }
  else if (!circ && st.fill == 'kussen' && (b.vorm == 'rond' || b.vorm == 'ribbel' || b.vorm == 'sticker')) {
    // opblazen: los een vliesvergelijking op binnen de omtrek; de wortel ervan is een mooi bol kussen
    U = new Float32Array(N); const idx = [], q = 4 * cell * cell; let dikst = 0; /* smalle vormen zijn sneller klaar */ for (let i = 0; i < N; i++) if (E[i] > dikst) dikst = E[i]; const big = Math.min(Math.max(w, h), Math.ceil(dikst / cell * 3) + 12), om = 2 / (1 + Math.sin(Math.PI / big)), th = (i, j) => { const a = E[i] - inset, b = inset - E[j]; return 1 / Math.max(.08, a / (a + b)) };
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (E[i] > inset) idx.push(i) }
    const dg = new Float32Array(idx.length), nb = [1, -1, w, -w]; idx.forEach((i, k) => { let D = 0; for (const o of nb) D += E[i + o] > inset ? 1 : th(i, i + o); dg[k] = D });
    for (let it = Math.round(big * (quick ? .5 : 1.3)); it--;) for (let k = 0; k < idx.length; k++) { const i = idx[k]; U[i] += om * ((U[i + 1] + U[i - 1] + U[i + w] + U[i - w] + q) / dg[k] - U[i]) }
    for (const i of idx) if (U[i] > um) um = U[i];
    const V = U.slice(), smp = (x, y) => { x = Math.max(0, Math.min(w - 1.01, x)); y = Math.max(0, Math.min(h - 1.01, y)); const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * w + i; return (V[k] * (1 - a) + V[k + 1] * a) * (1 - b) + (V[k + w] * (1 - a) + V[k + w + 1] * a) * b };
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, e = E[i] - inset; if (e <= 0 && e > -M - inset - 3 * cell) { /* drie cellen verder dan je ze gebruikt, anders klopt de helling aan de rand niet */ let gx = E[i + 1] - E[i - 1], gy = E[i + w] - E[i - w]; const g = hyp(gx, gy) || 1, o = -2 * e / cell; U[i] = Math.min(-1e-6, -smp(x + gx / g * o, y + gy / g * o)) } else if (e <= 0) U[i] = -1 }
    G = new Float32Array(N); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; G[i] = hyp(U[i + 1] - U[i - 1], U[i + w] - U[i - w]) / (2 * cell) }
  }
  const bol = s.bol; let H = takken ? Math.sqrt(um) * Math.max(1, bol) : line || circ ? rm * Math.max(1, bol) : st.fill == 'blok' || b.plak ? sz * Math.max(1, bol) : b.vorm == 'beitel' ? 0 : Math.min(Math.sqrt(um) * bol, st.fill == 'kussen' && s.top < 1 ? .03 + s.top * .5 : 9);
  if (!line && !circ && b.vorm == 'beitel' && st.fill == 'kussen') { let m = 0; for (let i = 0; i < N; i++) if (E[i] > m) m = E[i]; H = m * 1.1 * bol }
  H += sz * .5 + (b.pat == 'pixel' ? sz * 1.5 * Math.max(1, s.pschaal * s.psterk) : 0) + (b.kreuk || 0) * sz * s.psterk + s.deuk * sz * .4;
  const punt = t => { let i = 1; while (i < P.length - 1 && S[i] < t) i++; const a = P[i - 1], b = P[i], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, f = (t - S[i - 1]) / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / l, (b[1] - a[1]) / l] };
  return { toet, O, stap, punt, w, h, u0, v0, u1: u0 + (w - 1) * cell, v1: v0 + (h - 1) * cell, cell, E, R, Z, U, G, W, L, um, M, circ, sz: z2, len, web: !!takken, lw, inset, zlo: z0 - H - M, zhi: z1 + H + M };
}

// ---------- van kaart naar 3D-afstand ----------
let V1 = 0, V2 = 0, VID = 0;
function cellen(x, y, z) { // afstand tot de twee dichtste punten van een willekeurige verdeling
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); V1 = V2 = 9; for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (let c = k - 1; c <= k + 1; c++) { const r = h3(a, b, c), p = a + .15 + .7 * r - x, q = b + .15 + .7 * h3(b, c, a + 9) - y, t = c + .15 + .7 * h3(c, a, b + 5) - z, d = p * p + q * q + t * t; if (d < V1) { V2 = V1; V1 = d; VID = r } else if (d < V2) V2 = d } V1 = Math.sqrt(V1); V2 = Math.sqrt(V2);
}
// Een toeter: een dunne steel die openwaaiert tot een holle schotel. T = { b: waar ze begint, d: haar richting, D: lengte, r: dikte van de steel, R: straal van de rand, w: halve dikte van de wand }
function toeters(P, s, cell) { // geeft de lijn terug, ingekort tot waar de toeters beginnen, en de toeters zelf
  const A = [0]; for (let i = 1; i < P.length; i++) A.push(A[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = A[A.length - 1], op = d => { let i = 1; while (i < P.length - 1 && A[i] < d) i++; const t = Math.max(0, Math.min(1, (d - A[i - 1]) / (A[i] - A[i - 1] || 1))); return P[i - 1].map((v, k) => v + (P[i][k] - v) * t) };
  const T = (b, d, D) => { const r = Math.max(s.size * (b[3] ?? 1), cell * 1.4), R = Math.max(r * 3.5 * s.wijd, r + cell * 2); return { b: b.slice(0, 3), d, D: Math.max(D, r), r, R, w: Math.max(1.5 * cell, r * .3) } }, D0 = s.size * 3.4 * s.punt;
  if (L < s.size * .3) { const v = P[0].map((v, i) => i == 2 ? v - s.size * 1.2 : v); return [[v, v.map((q, i) => i ? q : q + 1e-4)], [T(P[0], [0, 0, 1], D0)]] } // een tik: ze kijkt recht naar je toe
  const h = Math.min(1, s.kantel) * 1.35, wel = ['begin', 'einde'].filter(k => s[k] == 'toeter'), D = Math.min(D0, L * (wel.length > 1 ? .46 : .85) / Math.max(.3, Math.cos(h))), kort = D * Math.cos(h), uit = []; let van = 0, tot = L;
  for (const k of wel) { const a = k == 'begin' ? 0 : L, b = op(k == 'begin' ? kort : L - kort), q = op(a), f = hyp(q[0] - b[0], q[1] - b[1], q[2] - b[2]) || 1, v = [0, 1, 2].map(i => (q[i] - b[i]) / f * Math.cos(h) + (i == 2 ? Math.sin(h) : 0)), l = hyp(...v) || 1; if (k == 'begin') van = kort; else tot = L - kort; uit.push(T(b, v.map(i => i / l), D)) } if (tot <= van) van = tot = (van + tot) / 2;
  return [[op(van), ...P.filter((_, i) => A[i] > van + 1e-6 && A[i] < tot - 1e-6), op(tot)], uit];
}
const DD = new Float64Array(8), DN = new Uint8Array(8), DROOM = [0, 0, 0, 1, 2, 2, 3, 4, 5, 5, 6], TOETN = 24; function toeterVeld(T) { // afstand tot de wand: een kromme van de steel tot de rand, rond de as gedraaid
  const { b, d, D, r, R, w } = T, K_ = Array.from({ length: TOETN + 1 }, (_, i) => { const x = i / TOETN; return [x * D, Math.max(w * .4, r * (.95 + .05 * Math.min(1, x * D / r)) - w + (R - r) * (.1 * x * x + .9 * x ** 2.7)), /* het eerste stukje zit nog in de steel, dan zie je geen naad */ w * (1 + .55 * x ** 6)] }), M = hyp(D / 2, R + w), c = b.map((v, i) => v + d[i] * D / 2);
  return (x, y, z, ver) => { const X = x - c[0], Y = y - c[1], Z = z - c[2]; if (X * X + Y * Y + Z * Z > (M + ver) ** 2) return BIG; const a = X * d[0] + Y * d[1] + Z * d[2], q = Math.sqrt(Math.max(0, X * X + Y * Y + Z * Z - a * a)), s = a + D / 2; let f = BIG; for (let i = 0; i < TOETN; i++) { const A = K_[i], B = K_[i + 1], dx = B[0] - A[0], dy = B[1] - A[1]; let t = ((s - A[0]) * dx + (q - A[1]) * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t; const e = hyp(s - A[0] - dx * t, q - A[1] - dy * t) - A[2] - (B[2] - A[2]) * t; if (e < f) f = e } return f };
}
const kreukels = (a, q, zd, breed) => { // plooitjes dwars op een naad: a = hoe ver langs de naad, q = 0 op de naad en 1 in het midden. Elk een andere lengte
  const n = Math.floor(a); let u = 0; for (let i = n - 1; i <= n + 1; i++) { const h = h3(i, zd, 11), l = .3 + .65 * h * h, c = i + .5 + .7 * (h3(i, zd, 23) - .5) + .6 * q * (h3(i, zd, 31) - .5), d = (a - c) / (breed * (1 + .9 * q / l)); if (q < l && d < 3 && d > -3) { const w = 1 - q / l; u += (1.35 * Math.exp(-d * d) - .35) * Math.exp(-d * d * .35) * w * w * (.4 + .6 * h3(i, zd, 47)) } } return u };
function makeField(st, m) {
  if (m.eig) return eigenVeld(st, m);
  const { w, h, u0, v0, cell, E, R, Z, U, G, W, L, lw, inset } = m, s = { ...NEUTRAAL, ...st.set }, b = BR[st.brush], c = s.bol, line = st.fill == 'lijn' || m.circ, pat = b.pat, ps = s.pschaal, st2 = s.psterk, gp = Math.max(s.size * .5 * ps, 4.2 * cell), sz = m.sz, vorm = b.vorm, q = 1 / cell, sd = 25.9, zd = (st.seed || 1) * 3.7; // sd is voor elke streek gelijk: zo loopt een patroon door waar twee streken elkaar raken
  const box = (a, b) => a > 0 || b > 0 ? hyp(a > 0 ? a : 0, b > 0 ? b : 0) : a > b ? a : b;
  const fr = x => x - Math.floor(x), Es = (u, v) => { const i = Math.round((u - u0) * q), j = Math.round((v - v0) * q); return i < 0 || j < 0 || i >= w || j >= h ? -BIG : E[j * w + i] };
  const nabij = 2.6 * cell, ruis = s.deuk * .6 + (b.kreuk || 0) * .62 * st2 + (b.tint ? .2 * st2 : 0); // ruis is duur en telt alleen vlak bij het oppervlak
  const kap = st.fill == 'kussen' && s.top < 1 ? ((.03 + s.top * .5) / (s.bol || 1)) ** 2 : 0;
  let u = 0, v = 0, e = 0, r = sz, z_ = 0, u_ = 0, gu = 0, l = 0, t = 0; const { O } = m, TT = m.toet?.map(t => ({ ...t, f: toeterVeld(t), x: t.b[0] + t.d[0] * t.D / 2, y: t.b[1] + t.d[1] * t.D / 2, ver: hyp(t.D / 2, t.R + t.w * 2) + m.M })); let opLijn = true;
  const kol = TT ? (pu, pv) => { opLijn = kol_(pu, pv); if (!TT.some(t => hyp(pu - t.x, pv - t.y) < t.ver)) return opLijn; if (!opLijn) { F_.e = e = -m.M; F_.r = r = TT[0].r; z_ = 0; t = 0; l = 0 } F_.zc = (m.zlo + m.zhi) / 2; F_.hh = 9; return true } : (pu, pv) => kol_(pu, pv);
  const at = TT ? z => { let f = BIG; if (opLijn) f = at_(z); else { LAY = LAY2 = 0; LM = BIG } let g = BIG, T = null; for (const t of TT) { const q = t.f(u, v, z, m.M); if (q < g) { g = q; T = t } } if (g > band()) return f; if (b.tint && g < f) { const [e0, r0, l0] = [e, r, l]; LAY = LAY2 = 0; LM = BIG; e = r = T.r; l = 0; g += tint(z - z_, T.r) * .4; [e, r, l] = [e0, r0, l0] } const k = T.r * .12, h = Math.max(0, k - Math.abs(f - g)) / k; return Math.min(f, g) - h * h * k * .25 } : z => at_(z);
  const kol_ = (pu, pv) => { // alles wat voor de hele kolom geldt, één keer
    u = pu; v = pv; const X = (u - u0) * q, Y = (v - v0) * q, i = Math.floor(X), j = Math.floor(Y); if (i < 0 || j < 0 || i > w - 2 || j > h - 2) return false;
    const k = j * w + i; if (E[k] < -m.M - 4 * cell) return false; const a = X - i, d = Y - j, A = (1 - a) * (1 - d), B = a * (1 - d), C = (1 - a) * d, D = a * d, k1 = k + 1, k2 = k + w, k3 = k + w + 1; e = E[k] * A + E[k1] * B + E[k2] * C + E[k3] * D;
    if (e < -m.M) return false; F_.e = e; F_.r = r; if (line) F_.r = r = R[k] * A + R[k1] * B + R[k2] * C + R[k3] * D; z_ = Z[k] * A + Z[k1] * B + Z[k2] * C + Z[k3] * D;
    if (U) { u_ = U[k] * A + U[k1] * B + U[k2] * C + U[k3] * D; gu = G[k] * A + G[k1] * B + G[k2] * C + G[k3] * D; if (kap && u_ > 0) { const q = (u_ / kap) ** 4; gu *= (1 + q) ** -1.25; u_ *= (1 + q) ** -.25 } }
    if (L) { l = L[k] * A + L[k1] * B + L[k2] * C + L[k3] * D; const wA = W[k]; t = Math.abs(W[k3] - wA) > 4 * cell ? wA : wA * A + W[k1] * B + W[k2] * C + W[k3] * D; } else if (O) { const o = O[k], g = 3 * cell; t = Math.abs(O[k1] - o) + Math.abs(O[k2] - o) > g || Math.abs(O[k3] - o) > g ? o : o * A + O[k1] * B + O[k2] * C + O[k3] * D }
    F_.zc = z_; F_.hh = line && vorm == 'rond' && !m.web && !pat && !b.plak ? Math.sqrt(Math.max(0, (r * (c > 1 ? c : 1) + m.M) ** 2 - (r - e) ** 2)) + ruis * r : 9; return true;
  };
  const randen = RANDEN(st.brush), nB = (st.sw?.length || 1) - randen.length - (b.tint == 'juweel' ? 1 : 0), ts = 1 / (sz * ps), nL = st.sw?.length || 1, kleurOp = (v, d) => { v = v < 0 ? 0 : v > nL - 1e-4 ? nL - 1e-4 : v; const n = v | 0, q = v - n, o = q < .5 ? n - 1 : n + 1; LAY = n; if (o >= 0 && o < nL) { LAY2 = o; LM = (q < .5 ? q : 1 - q) * d } }, grens = (d, a, b) => { LAY = d < 0 ? a : b; LAY2 = d < 0 ? b : a; LM = Math.abs(d) }, ZACHT = 4 * cell; // zachte kleuren meten in vaste stappen, zie mesh
  const gezet = {}, steen = (i, i2, g) => gezet[i + ',' + i2] ??= (() => { // past deze steen hier heel? Anders zet ik hem niet
    let cu, cv, hx = 1, hy = 0, t0 = 0; if (line) { t0 = (i + .5) * g; [cu, cv, hx, hy] = m.punt(t0) } else { cu = (i + .5) * g; cv = (i2 + .5) * g } const lees = (A, x, y) => { const a = Math.round((x - u0) * q), b = Math.round((y - v0) * q); return a < 0 || b < 0 || a >= w || b >= h ? -BIG : A[b * w + a] };
    for (let k = 0; k <= 12; k++) { const a = k * .5236, d = k == 12 ? 0 : sz * .62 * 1.28, x = Math.cos(a) * d * 1.35, y = Math.sin(a) * d, X = cu + hx * x - hy * y, Y = cv + hy * x + hx * y; if (lees(E, X, Y) < (line ? -cell : cell) || line && Math.abs(lees(W, X, Y) - t0 - x) > sz * .5) return false; if (st.bezet?.(X, Y)) return false } return true })();
  const tint = (z, rr) => { // kiest de kleur op dit punt en geeft terug hoeveel het oppervlak zakt
    const X = u * ts + sd, Y = v * ts, Q = z * ts, lang = line && !st.closed ? Math.min(t, m.len - t) : 1e3;
    if (b.band || b.tint == 'juweel') { // randen op vaste afstand van de omtrek; op dunne stukken krimpen ze mee
      const d = m.web ? (u_ > 0 ? u_ / Math.max(gu, sz * .2) : -Math.abs(e)) : e, dik = m.web || !line ? Math.sqrt(Math.max(m.um, 1e-9)) * 1.3 : r, L_ = randen, tot = L_.reduce((a, q) => a + q[0], 0) * sz * ps, f = b.trap ? 1 : Math.min(1, dik * .62 / tot); let a = 0, vorige = -1;
      for (let i = 0; i < L_.length; i++) { const w = Math.max(L_[i][0] * sz * ps * f, 1.5 * cell), n = nB + i; if (d < a + w) { LAY = n; LM = a + w - d; LAY2 = i + 1 < L_.length ? n + 1 : 0; if (vorige >= 0 && d - a < LM) { LM = d - a; LAY2 = vorige } return b.groef ? rr * b.groef * st2 * Math.exp(-(((d - tot * f) / (sz * .1)) ** 2)) : 0 } a += w; vorige = n }
      let rand = d - a, in_ = 0, in2 = 0, lm = BIG, zak = b.groef ? rr * b.groef * st2 * Math.exp(-(((d - tot * f) / (sz * .1)) ** 2)) : 0;
      if (b.vlek) { const n = b.vlek.length, q = Math.max(0, Math.min(n - 1e-3, n * (.5 + .85 * st2 * (.7 * n3(X * .8, Y * .8, Q * .8) + .32 * n3(X * 2.1, Y * 2.1, Q * 2.1))))), i = q | 0, w = q - i, o = w < .5 ? Math.max(0, i - 1) : Math.min(n - 1, i + 1); in_ = b.vlek[i]; in2 = b.vlek[o]; lm = Math.min(w, 1 - w) / (n * ts) }
      if (b.tint == 'juweel') { const g = line ? m.stap : sz * 4.4 * s.tussen; let i, i2 = 0, x, y; if (line) { i = Math.max(0, Math.min(Math.round(m.len / g) - 1, Math.floor(t / g))); x = t - (i + .5) * g; y = l * r } else { const q = u / g, w = v / g; i = Math.floor(q); i2 = Math.floor(w); x = (q - i - .5) * g; y = (w - i2 - .5) * g } const h = hyp(x / 1.35, y) / (sz * .62), k = 2 + (h3(i + 7 * i2, line ? zd | 0 : 25, 9) * 6 | 0), Zt = nB + randen.length; if (h < 1.5 && !steen(i, i2, g)) { lm = (1.5 - h) * sz * .62; in2 = 0 } else if (h < 1) { in_ = k; in2 = Zt; lm = (1 - h) * sz * .62; zak = -rr * .28 * st2 * Math.sqrt(1 - h * h) } else if (h < 1.28) { in_ = Zt; in2 = h < 1.14 ? k : 0; lm = Math.min(h - 1, 1.28 - h) * sz * .62; zak = rr * .16 } else lm = (h - 1.28) * sz * .62, in2 = Zt }
      LAY = in_; if (rand < lm) { LAY2 = vorige; LM = rand } else { LAY2 = in2; LM = lm } return zak }
    switch (b.tint) {
      case 'knobbel': { // ronde bobbels, elk een andere maat. Nooit hoger dan de helft van hun straal, anders vouwt het oppervlak dubbel en scheurt het
        const w = ps * Math.min(.19, line ? sz * 1.35 : 9); cellen(u / w + sd, v / w, z / w + 7); const q = fr(VID * 13.7), R = .2 + .3 * fr(VID * 5.3), d = V1 / R; if (q > .42 || d > 1) return 0; return -Math.min(Math.min(.17 * w, line ? r * .19 : 9) * st2 * (.6 + q), .5 * R * w) * (1 - d * d) ** 2 }
      case 'rimpel': { // dwarse plooien, zoals een oude huid. De maat hangt niet af van de dikte, zodat een groot hoofd ook fijne rimpels heeft
        const w = ps * Math.min(.17, sz * 1.5), x = u / w + sd, y = v / w, a = z / w + 3, n = n3(x * .5, y * 1.5 + .5 * n3(x * .6, y * .4, a * .6), a * .5) + .16 * n3(x * 1.3 + 5, y * 2.6, a * 1.3); return Math.min(.1 * w, .16 * rr) * st2 * (Math.exp(-((n / .17) ** 2)) - .35 * Math.min(1, Math.abs(n) * 2.4)) }
      case 'plooi': { // opgeblazen vinyl: strak in het midden, plooitjes langs de naad waar de twee helften aan elkaar gelast zijn
        const dik = line ? rr : Math.max(cell * 4, Math.min(.5, Math.sqrt(m.um) || sz)), q = line ? 1 - Math.min(1, Math.abs(l)) : Math.max(0, Math.min(1, e / dik)), w = Math.max(.3 * dik * ps, 6 * cell), kant = line ? (l < 0 ? 40 : 80) : 0, groep = Math.max(0, Math.min(1, .55 + 1.5 * n3(t / w * .16, kant + 3, zd))), lk = kreukels(t / w, q, kant + (zd | 0), Math.max(.2, 1.9 * cell / w)); let zak = dik * .085 * st2 * lk * groep; // ze zitten in groepjes, ertussen staat het vinyl strak
        zak -= dik * .02 * st2 * Math.exp(-((z / Math.max(1.6 * cell, dik * .045)) ** 2)) * Math.max(0, 1 - q * 5); // het lasrandje
        if (b.vouw) { const g = Math.max(1.05 * dik * ps, 9 * cell); zak += dik * .15 * st2 * kreukels(t / g, q * .72, kant + 5 + (zd | 0), Math.max(.17, 1.9 * cell / g)) } // grote vouwen tot over het midden, daartussen bolt het op
        return zak }
      case 'stroom': case 'kleurbad': { // de kleur loopt mee met je lijn, heen en weer door de hele reeks
        const bad = b.tint == 'kleurbad', g = line ? sz * (bad ? 13 : 15) * ps : 1.5 * ps, L = m.len, k = line ? (st.closed ? t * Math.max(1, Math.round(L / g / 2)) / (L || 1) : t / g / 2) : (u * .45 - v) / g / 2, w = .13 * st2 * n3(X * .35, Y * .35, Q * .35) + (bad ? .1 * st2 * n3(t * ts * .12 + zd, 2, 7) : 0), f = fr(k + w + .001); kleurOp(nL * (f < .5 ? f * 2 : 2 - f * 2), ZACHT); return 0 }
      case 'wezen': { const w = 1 / ps, n = n3(u * 1.7 * w + sd, v * 1.7 * w, z * 1.7 * w) + .35 * n3(u * 5 * w, v * 5 * w + sd, z * 5 * w); kleurOp(nL * Math.max(0, Math.min(1, .32 + .62 * n * (.6 + .6 * st2))), ZACHT); return rr * .035 * st2 * Math.abs(n3(u * 3.2 * w, v * 4.4 * w, z * 3.2 * w + sd)) } // vlekken en zachte bobbels, de putjes doet de videokaart
      case 'droom': { // grote vlekken die rechtstreeks in hun buur overlopen: elke plek kijkt welke twee middens het dichtst liggen. Langs de rand gloeit de eerste kleur
        const w = 2.3 / ps, a = u * w + sd + .3 * n3(u * 5, v * 5, z * 5), b_ = v * w * .55 + .3 * n3(v * 5 + 9, u * 5, z * 5), c = z * w * .7, i = Math.floor(a - .5), j = Math.floor(b_ - .5), k = Math.floor(c - .5); let d1 = 9, d2 = 9, k1 = 0, k2 = 0;
        for (let q = 0; q < 8; q++) { const x = i + (q & 1), y = j + (q >> 1 & 1), h = k + (q >> 2), d = hyp(x + .2 + .6 * h3(x, y, h) - a, y + .2 + .6 * h3(y, h, x + 31) - b_, h + .2 + .6 * h3(h, x, y + 57) - c); n = DROOM[h3(x + 7, h, y + 3) * DROOM.length | 0]; DD[q] = d; DN[q] = n; if (d < d1) { d1 = d; k1 = n } }
        for (let q = 0; q < 8; q++) if (DN[q] != k1 && DD[q] < d2) { d2 = DD[q]; k2 = DN[q] } // de dichtste buur met een andere kleur
        let m = (d2 - d1) * (2.2 - .9 * Math.min(1.6, st2)); const g = (e / rr - .14) * 1.6; if (g < 0) { k2 = k1; k1 = 0; m = -g } else if (g < m) { k2 = 0; m = g } LAY = k1; LAY2 = k2; LM = Math.min(.5, m) * ZACHT; return 0 }
      case 'hitte': { const w = 1.5 / ps, x = u * w + sd, y = v * w, a = z * w, q = .8 * n3(x * .8 + 3, y * .8, a * .8), n = n3(x + q, y - q, a + 5) * .62 + .12 * n3(x * 2.3, y * 2.3, a * 2.3); kleurOp(nL * fr(.5 + n * (.9 + .5 * st2)), ZACHT); return 0 } // vaste maat, zoals een warmtebeeld
      case 'verloop': { const w = 3 / ps; kleurOp(nL * (.5 + .5 * Math.sin((1.1 * u - v * st2) * w + .5 * n3(u * w + sd, v * w, z * w))), ZACHT); return 0 } // vaste maat: zo loopt de kleur door over het lijf en de armen
      case 'reptiel': { const w = ps * Math.min(.15, sz * 1.5), x = u / w + sd, y = v / w, t = z / w + 5; cellen(x + .3 * n3(x, y, t), y + .3 * n3(x + 7, y, t), t); const d = (V2 - V1) * .5 * w, b = Math.max(w * .07, 1.4 * cell); grens(d - b * .9, 1, 0); return Math.min(w, rr) * st2 * (.16 * Math.exp(-((d / (b * 1.6)) ** 2)) - .05 * Math.min(1, d / (b * 3)) + .02 * n3(x * 4, y * 4, t * 4)) }
      case 'orb': { const q = Math.min(1, Math.max(0, e) / Math.max(cell, r)); kleurOp(nL * (.02 + .72 * q ** .8 + .3 * q * (.5 + .5 * n3(X * .55, Y * .8 + 3, Q * .5))), ZACHT); return 0 }
      case 'airbrush': { const rnd = 1 - Math.min(1, Math.max(0, e) / (sz * .95 * ps)), eind = Math.max(0, 1 - Math.max(0, lang) / (sz * 3.2 * ps)); kleurOp(nL * (.08 + st2 * (.85 * rnd + .75 * eind) + .3 * n3(X * .9, Y * .9, Q * .9)), ZACHT); return 0 }
      case 'contour': { const g = fr((n3(X * .42, Y * .42, Q * .42) + .25 * n3(X, Y, Q + 4)) * 1.5 * st2), n = g < .5 ? 0 : 1 + Math.min(4, (g - .5) * 10 | 0), lo = n ? .4 + n * .1 : 0, hi = n ? lo + .1 : .5, a = g - lo, o = hi - g; LAY = n; LAY2 = a < o ? (n + 5) % 6 : (n + 1) % 6; LM = Math.min(a, o) / (.95 * ts * st2 || 1); return 0 }
      case 'camo': { const a = n3(X * .6, Y * .6, Q * .6) + .3 * n3(X * 1.5, Y * 1.5, Q * 1.5), c = n3(X * .7 + 9, Y * .7, Q * .7), d = Math.abs(a - .05) - .07 * st2; if (d < 0) { LAY = 3; LAY2 = a > .05 ? 0 : c > 0 ? 1 : 2; LM = -d / ts } else if (a > .05) { LAY = 0; LAY2 = 3; LM = d / ts } else { const k = Math.abs(c); LAY = c > 0 ? 1 : 2; LAY2 = d < k ? 3 : 3 - LAY; LM = Math.min(d, k) / ts } return 0 }
      case 'gloed': cellen(X * .5, Y * .5, Q * .5); kleurOp(nL * V1 * 1.35 / Math.max(.3, st2), ZACHT); return 0;
      case 'warmte': kleurOp(nL * (.42 + .75 * st2 * n3(X * .4, Y * .4, Q * .4) + .25 * (1 - Math.min(1, Math.max(0, e) / sz))), ZACHT); return 0;
      case 'marmer': { const w = 1.6 * n3(X * .5, Y * .5, Q * .5) + .7 * n3(X * 1.3, Y * 1.3, Q * 1.3); kleurOp(nL * Math.abs(Math.sin(Math.PI * (.35 * (X + Y) + w))) ** (.7 / Math.max(.3, st2)), ZACHT); return 0 }
      case 'zebra': { const w = Math.sin(3.6 * (line ? t * ts : Y) + 2.4 * n3(X * .5, Y * .5, Q * .5)) + .35 * n3(X * 1.4, Y * 1.4, Q * 1.4) + .1; grens((w - (1 - st2) * .8) / (3.6 * ts), 1, 0); return 0 }
      case 'luipaard': { cellen(X * 1.15, Y * 1.15, Q * 1.15); const k = V1 + .16 * n3(X * 3, Y * 3, Q * 3), a = .24, o = .24 + .17 * st2; if (k < (a + o) / 2) grens((k - a) / (1.15 * ts), 2, 1); else grens((k - o) / (1.15 * ts), 1, 0); return 0 }
      case 'segment': { const a = (line ? t : u + v) * ts / 2.6, n = Math.floor(a), q = a - n, kl = i => (h3(i, zd | 0, 5) * 3 | 0) * 2 + (i & 1); LAY = kl(n) % nL; LAY2 = kl(q < .5 ? n - 1 : n + 1) % nL; LM = Math.min(q, 1 - q) * 2.6 / ts; return rr * .1 * st2 * Math.max(0, 1 - Math.min(q, 1 - q) * 14) }
      case 'draad': { const g = sz * .5 * ps, af = q => (.5 - Math.abs(fr(q) - .5)); let d; if (line) d = Math.min(af(t / g) * g, af(Math.atan2(l * r, z) / 6.2832 * 14) * r * .449); else d = Math.min(af(u / g), af(v / g)) * g; grens(d - 1.15 * cell * Math.max(.4, st2), 1, 0); return 0 }
      case 'blad': case 'schil': { const n = n3(X * .5, Y * .5, Q * .5) + .4 * n3(X * 1.7, Y * 1.7, Q * 1.7) + .22 * n3(X * 4.5, Y * 4.5, Q * 4.5) - .16, d = n / ts; grens(d, 0, 1); return rr * .16 * st2 * Math.min(1, Math.max(0, d / (3 * cell) + .5)) }
      case 'pantser': { cellen(X * .62 + .25 * n3(X, Y, Q), Y * .62, Q * .62); const d = (V2 - V1) * .5 / (.62 * ts), w = Math.max(sz * .075, 1.6 * cell); grens(d - w, 1, 0); return rr * .17 * st2 * Math.exp(-((d / (w * 1.5)) ** 2)) }
      case 'aders': { cellen(X * 1.05 + .5 * n3(X * .9, Y * .9, Q * .9), Y * 1.05 + .5 * n3(X * .9 + 7, Y * .9, Q * .9), Q * 1.05); const d = (V2 - V1) * .5 / (1.05 * ts), w = Math.max(sz * .045 * (.5 + n3(X * .5, Y * .5, Q * .5) + 1), 1.1 * cell); grens(d - w, 1, 0); return rr * .15 * st2 * Math.exp(-((d / (w * 1.8)) ** 2)) + rr * .035 * st2 * n3(X * 5, Y * 5, Q * 5) }
      case 'roest': { const n = n3(X * .4, Y * .4, Q * .4) + .42 * n3(X * 1.3, Y * 1.3, Q * 1.3) + .24 * n3(X * 4, Y * 4, Q * 4), g = n3(X * 6, Y * 6, Q * 6), d = n - .36 + (st2 - 1) * .3, D = d / ts, rim = .055 * sz; if (d < 0) { LAY2 = 1; LM = -D; return 0 }
        if (D < rim) { LAY = 1; LAY2 = D < rim / 2 ? 0 : 2; LM = Math.min(D, rim - D) } else { const q = d + .1 * g; if (q < .24) grens((g - .12) / (6 * ts), 2, 3); else if (q < .38) { LAY = 4; LAY2 = q < .31 ? 2 : 5; LM = Math.min(q - .24, .38 - q) / ts } else { LAY = 5; LAY2 = 4; LM = (q - .38) / ts } } return rr * st2 * Math.min(1, D / (3 * cell)) * (.045 + .06 * g) }
      case 'omlijn': grens(e - Math.max((b.fijn ? .95 : 1.15) * cell, Math.min(sz, .06) * (b.fijn ? .1 : .2) * ps), 1, 0); return 0;
      case 'glitch': { const y = Y * 1.9, j = Math.floor(y), x = X * 3.1 + h3(j, sd | 0, 3) * 2, i = Math.floor(x), k = a => h3(j, 7, sd | 0) < .72 ? a & 1 : 2 + (a & 1), q = x - i, w = y - j; LAY = k(i); LAY2 = k(i + 1); LM = Math.min(q, 1 - q, Math.min(w, 1 - w) * 1.6) / (3.1 * ts); return 0 }
      case 'collage': { const w = .3 * n3(X * 1.2, Y * 1.2, Q * 1.2); cellen(X * .62 + w, Y * .62 - w, Q * .62); const h = VID * 997, n = Math.floor(fr(h) * 8), soort = fr(h * 7.3), d = (V2 - V1) * .5 / (.62 * ts); LAY = LAY2 = n; if (soort < .3) { const a = 3.2, p = fr(X * a) - .5, q = fr(Y * a) - .5; if (p * q > 0) LAY = n == 2 ? 0 : 2; else LAY2 = n == 2 ? 0 : 2; LM = Math.min(Math.abs(p), Math.abs(q), .5 - Math.abs(p), .5 - Math.abs(q)) / (a * ts) } else if (soort < .5) { const a = 2.4, q = (hyp(fr(X * a) - .5, fr(Y * a) - .5) - .3) / (a * ts); grens(q, n == 5 ? 6 : 5, n) } else if (soort < .7) grens((n3(X * 2.2, Y * 2.2, Q * 2.2) + .1) / (2.2 * ts), n, (n + 3) % 8); return rr * .07 * st2 * (VID + Math.exp(-((d / (2 * cell)) ** 2))) }
    } return 0;
  };
  const at_ = z => {
    LAY = LAY2 = 0; LM = BIG; z -= z_;
    const az = z < 0 ? -z : z; let f, rr = r;
    if (pat == 'pixel') { // op een rooster van bakstenen
      const i = Math.floor(u / gp), j = Math.floor(v / gp), x = (i + .5) * gp, y = (j + .5) * gp, g = Es(x, y), T = gp * .5 * c * (.2 + .8 * st2); LAY = h3(i, j, sd | 0) > .62 ? 1 : 0; if (g < 0) return Math.max(cell * .8, Math.min(gp * .5 + cell - Math.max(Math.abs(u - x), Math.abs(v - y)), 1) * .5 + cell * .3);
      const n = st.fill == 'lijn' ? (g > r * .55 ? 2 : 1) : Math.min(st.fill == 'blok' ? 2 : 5, 1 + Math.floor(g / (gp * 1.6))), H = T * n + h3(j, i, 3) * T * .25, bv = Math.min(gp * .16, 1.6 * cell); return Math.max(box(Math.max(Math.abs(u - x), Math.abs(v - y)) - gp * .5 + cell * .55 + bv, Math.abs(z) - H + bv) - bv, st.plat ? -z - gp * .3 : -BIG);
    }
    if (vorm == 'sticker' || vorm == 'graffiti') {
      const st1 = vorm == 'sticker'; f = box(-e, az - lw * .8); let g, f2 = BIG; const leg = n => { if (g < f) { f2 = f; LAY2 = LAY; f = g; LAY = n } else if (g < f2) { f2 = g; LAY2 = n } };
      if (st1) {
        g = box(lw - e, Math.abs(z - lw * .5) - lw * .8); leg(1);
        const er = e - 2 * lw, bv = r * .16; g = box(bv - er, Math.abs(z) - r * .36 + bv) - bv; leg(2);
        const zc = z - r * .3;
        if (line) { const rc = Math.max(r - inset * r / sz, cell); g = (hyp(r - e, zc / c) - rc) * Math.min(1, c) }
        else if (st.fill == 'kussen') { g = -(u_ * c * c - zc * zc) / Math.max(cell, hyp(c * c * gu, Math.abs(zc) + (u_ > 0 ? Math.sqrt(u_) * c : 0))); if (e < inset) g = Math.max(g, (inset - e) * .9); if (!m.um) g = BIG }
        else g = box(inset + bv - e, Math.abs(zc) - r * .7 * c + bv) - bv;
        leg(3);
      } else {
        g = box(Math.abs(e - 1.6 * lw) - .6 * lw, Math.abs(z) - lw * 1.25); leg(1);
        const eb = e - 3 * lw, top = lw * .6 + Math.min(eb * 1.35, (st.fill == 'blok' ? 1 : .5) * r * c); g = Math.max((az - top) * .6, -eb); if (LAY == 1 && g >= f) { if (g < f2 && LAY2 == 1) f2 = g } else if (LAY == 1) f = g; else leg(1);
      }
      LM = f2 - f; f = Math.max(f, -z - lw * .8);
    } else {
      if (st.fill == 'blok' && !m.circ) { const bv = Math.min(sz * .3, .05); f = box(bv - e, az - sz + bv) - bv; if (vorm == 'ribbel') f += sz * .14 * (.5 + .5 * Math.cos(6.283 * e / (sz * .55))) }
      else if (b.plak) { const H = Math.min(sz, line ? r : sz) * .62 * c, bv = Math.min(sz * b.plak, H * .95); f = box(bv - e, az - H + bv) - bv } // vlakke plaat met ronde rand
      else if (b.spuit) f = box(-e, Math.abs(z + 2.6 * cell) - 1.3 * cell);
      else if (b.vlak && !(s.vol > .5)) f = box(.008 - e, az - Math.max(cell, Math.min(sz * .3, .03) * c) + .008) - .008; // dunner dan een cel geeft een kartelrand
      else if (b.plaat) { const ee = U ? (u_ > 0 ? u_ / Math.max(gu, sz * .2) : -Math.abs(e)) : e, H = sz * .62 * c, x = Math.max(0, Math.min(1, ee / (sz * .55))); f = ee > 0 ? (az - H * Math.sqrt(1 - (1 - x) ** 2)) * .75 : Math.max(-e, az * .5); if (ee > 0) f = Math.max(f, -ee) }
      else if (vorm == 'beitel') { const H = 1.1 * c; f = Math.max((az - H * e - 1.4 * cell) / Math.sqrt(1 + H * H), -e) } // een mesrand van nul dik geeft trapjes, dus er blijft een smal kantje
      else if (line && !m.web) { f = pat == 'lint' && !m.circ ? (() => { const k = (1 - Math.abs(t)) * 1.3 * Math.sign(t); const h = Math.max(1.8 * cell, Math.min(sz * .16, .08) * c), d = Math.min(.018, h * .9); return (box(d - e, Math.abs(z - l * r * k) - h + d) - d) / Math.sqrt(1 + k * k) })() : pat == 'boog' && !m.circ ? box(.018 - e, az - Math.min(sz * .45, .12) * c + .018) - .018 : (hyp(r - e, az / c) - r) * Math.min(1, c); if (vorm == 'ribbel') f += r * .13 * (.5 - .5 * Math.cos(Math.PI * 4 * (r - e) / r)) }
      else { if (!line) rr = Math.min(sz, u_ > 0 ? Math.sqrt(u_) * c * 1.1 : 0); f = -(u_ * c * c - z * z) / Math.max(cell, hyp(c * c * gu, az + (u_ > 0 ? Math.sqrt(u_) * c : 0))); if (vorm == 'ribbel') f += rr * .14 * (.5 - .5 * Math.cos(6.283 * e / (sz * .55))) }
      if ((!line || m.web) && e < 0) f = Math.max(f, -e * .9);
      const uit = .32 * Math.max(1, st2); if (pat && f < nabij + rr * uit && f > -nabij - rr * uit) { // patroon langs de streek, of over het hele vlak bij een vulling
        const fa = st2 * Math.min(1, 1.8 - 1.8 * Math.abs(f) / r), lr = l * r, zz = z / c, lh = lr / (hyp(lr, zz) || 1), th = Math.atan2(lr, zz) + s.pdraai * t / (s.size * 2), // hoek rond de streek, ook aan de achterkant
          tt = t / ps, uu = u / ps, vv = v / ps; // schaal, sterkte en draai van het patroon
        if (pat == 'touw') { const g = Math.abs(Math.sin(Math.PI * (line ? tt / (sz * 1.25) + th * .4775 : (uu + vv) / (sz * 1.1)))); f += fa * rr * .26 * (1 - g) ** 1.6 }
        else if (pat == 'room') { const g = line ? .5 - .5 * Math.cos(5 * th + tt / sz * 2.1) : .5 - .5 * Math.cos((uu * 1.2 + vv) / sz * 5); f += fa * rr * .3 * g - (line ? r * .1 * Math.sin(tt / sz * 2.1) * (1 - Math.abs(l)) : 0) }
        else if (pat == 'schub') { let g; if (line) g = fr(tt / (sz * .62) + .75 * lh * lh); else { const y = vv / (sz * .62), n = Math.floor(y), x = fr(uu / (sz * 1.15) + (n & 1) * .5) - .5; g = fr(y + 1.9 * x * x) } f += fa * rr * .3 * g }
        else if (pat == 'las') { const g = line ? fr(tt / (sz * .42) - .7 * lh * lh) : fr((uu + vv) / (sz * .5)); f += fa * rr * .17 * g * g; if (line) { const q = Math.abs(l) - .74; LAY = q > 0 ? 1 : 0; LAY2 = 1 - LAY; LM = Math.abs(q) * r } }
        else if (pat == 'verf') { const a = line ? l * 4.6 : vv / sz * 4.6, k = line ? tt / sz * .32 : uu / sz * .32, h1 = n3(a, k, zd), h2 = n3(a * 2.7, k * 1.6, zd + 7); f -= fa * rr * (.2 * h1 + .14 * h2) * (z > 0 ? 1 : .3); const q = n3(a * .75 + 9, k * .8, zd + 3) + .35 * h2 - .22; LAY = q > 0 ? 1 : 0; LAY2 = 1 - LAY; LM = Math.abs(q) * sz * .22 }
        else if (pat == 'brei') { const q = line ? Math.abs(lh) : Math.abs(fr(uu / (sz * 1.5)) * 2 - 1), a = line ? tt / (sz * .72) : vv / (sz * .72), g = Math.abs(Math.sin(Math.PI * (a - q * .85))); f += fa * rr * (.3 * (1 - g) ** 1.8 + .26 * Math.exp(-((q / .13) ** 2)) + (line ? 0 : .2 * Math.exp(-(((1 - q) / .13) ** 2)))) }
        else if (pat == 'lint') { if (line) LAY = t < 0 ? 1 : 0; else { const g = fr((uu + vv) / (sz * 2)); LAY = g < .5 ? 0 : 1; LAY2 = 1 - LAY; LM = (.25 - Math.abs(g % .5 - .25)) * sz * 1.4 * ps } }
        else if (pat == 'tent') { const q = line ? r : sz, a = line ? Math.log(Math.max(.02, 1.05 - .85 * Math.min(1, t / (m.len || 1)))) * -(m.len || 1) / (.85 * sz * .95 * ps) : vv / (sz * .95), y = fr(a) - .5, x = line ? Math.abs(l) - .4 : (fr(uu / (sz * .95) + .5 * (Math.floor(a) & 1)) - .5), d = hyp(line ? x * 1.25 : x, y), k = .27; if (z > 0 && d < k + .12) { f -= fa * rr * .2 * Math.max(0, 1 - (d / k) ** 4); f += fa * rr * .26 * Math.max(0, 1 - (d / (k * .55)) ** 2) } LAY = z > 0 && d < k ? 1 : 0; LAY2 = 1 - LAY; if (z > 0) LM = Math.abs(d - k) * q * .8 }
        else if (pat == 'snoep') { const p = fr(line ? tt / (sz * 2.6) + th * .3183 : (uu + vv) / (sz * 2.4)); LAY = p < .5 ? 0 : 1; LAY2 = 1 - LAY; LM = (.25 - Math.abs(p % .5 - .25)) * 2.4 * (line ? r : sz) * ps }
        else if (pat == 'boog') { const g = line ? (l + 1) * 3 : Math.max(0, e) / (sz * .32 * ps), n = Math.max(0, Math.floor(g)); LAY = line ? Math.min(5, n) : n % 6; { const q = g - n, o = q < .5 ? n - 1 : n + 1; if (o >= 0 && (!line || o < 6)) { LAY2 = o % 6; LM = Math.min(q, 1 - q) * (line ? r / 3 : sz * .32 * ps) } } f += fa * rr * .05 * (Math.abs(fr(g) - .5) * 2) ** 6 }
      }
      if (b.tint && (b.tint == 'omlijn' || randen.length || f < nabij + 5 * cell + rr * .25 * st2 && f > -nabij - rr * .25 * st2)) f += tint(z, rr); // de kleur moet ook naast de streek kloppen, anders komen er bij het smelten gaten in de rand of een verkeerde kleur op de naad
      if (st.plat) f = Math.max(f, -z - r * .12);
      const fade = Math.min(1, 1.6 - 1.6 * Math.abs(f) / sz); if (fade > 0 && ruis > 0 && f < nabij + ruis * rr && f > -nabij - ruis * rr) {
        if (s.deuk > 0) { const g = .8 / sz; f += fade * s.deuk * rr * .42 * (n3(u * g + sd, v * g, z * g) + .4 * n3(u * g * 2.3, v * g * 2.3 + sd, z * g * 2.3)) }
        if (b.kreuk) { const g = 1.15 / sz / ps, p = 1 - 2 * Math.abs(n3(u * g + sd, v * g, z * g + 5)), o = 1 - 2 * Math.abs(n3(u * g * 2.6, v * g * 2.6 + sd, z * g * 2.6)); f -= fade * b.kreuk * st2 * rr * (.3 * p + .2 * o - .1) }
      }
    }
    return f;
  };
  const F_ = { kol, at, e: 0, r: sz, zc: 0, hh: 9 }; return F_;
}

// ---------- delen ----------
// deel = { o: hoek in cellen, n: aantal cellen, f: afstanden, c: staal per cel }
const teGroot = keer => Object.assign(Error('groot'), { keer });
const band = () => Math.fround(16 * K.cell); // zoals het in een Float32Array staat, anders telt lege ruimte bij sommige maten mee als vorm
// T = { a, b, c, d, x, y }: waar het tekenvlak ligt (gedraaid, gespiegeld, verschoven), N wijst altijd naar de kijker
const EEN = { a: 1, b: 0, c: 0, d: 1, x: 0, y: 0 };
function vlakken_(m, T, cell) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const u of [m.u0, m.u1]) for (const v of [m.v0, m.v1]) { const x = T.x + T.a * u + T.c * v, y = T.y + T.b * u + T.d * v; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } return [Math.floor(x0 / cell) - 1, Math.floor(y0 / cell) - 1, Math.ceil(x1 / cell) + 1, Math.ceil(y1 / cell) + 1] }
// twee omlijnde vlakken worden één vlak: de rand volgt de buitenkant van het geheel. s = afstand tot de rand: 0 en meer in het vlak, -1 en minder in de rand
let R_ = 0, R2 = 0, RM = 0; function omtrek(sn, nf, so, of, rnd) { const s = sn > so ? sn : so; if (s < 0) { R_ = rnd; R2 = sn > so ? nf : of; RM = -s - 1; return } R_ = sn >= 0 ? nf : of; R2 = rnd; RM = s; const d = sn < 0 ? -sn - 1 : sn; if (nf != of && so >= 0 && d < s) { R2 = sn >= 0 ? of : nf; RM = d } }
const randVanSt = st => BR[st.brush].tint == 'omlijn' ? st.sw[1] : -1;
const rangWint = (w, w2, wm, n, n2, nm) => { const R = l => K.sw[l].rang, rw = R(w), rn = R(n); if (rw != rn) return rn > rw; const uw = R(w2) < rw, un = R(n2) < rn; return uw && un ? nm > wm : uw != un ? uw : nm < wm }; // twee streken van hetzelfde penseel met randen: wint de nieuwe kleur n van de oude w?
const dekking = (e, r) => { const q = Math.min(1, e / r), a = Math.max(0, Math.min(1, (q - .15) / .8)); return .12 * q ** .8 + .88 * a * a * (3 - 2 * a) }; // hoeveel verf er ligt: vol in het midden, een waas van stofjes tot aan de rand
const spuitWel = l => K.sw[l]?.m[3] == 24;
function spuitMeng(r, i, k, v) { // nieuwe verf (k, v) over wat er in cel i al ligt: de dekking telt op, de kleuren mengen
  leesZ(ZA, r.vk[i], r.vm[i]); leesZ(ZB, k, v); const a = ZA[7], b = ZB[7], s = 1 - (1 - a) * (1 - b); if (!b) return; for (let q = 9; q < 16; q++) ZA[q] = (ZA[q] * a * (1 - b) + ZB[q] * b) / s; ZA[7] = s; schrijfZ(r, i, ZA);
}
function raster(st, m, Ts = [EEN], knip = null) { // alle spiegelkopieën in één keer. knip = { lo, hi, s }: alleen het stuk tussen lo en hi, in stappen van s cellen vanaf de rand
  if (m.eig) return rasterEigen(st, m, Ts);
  const cell = K.cell, B = band(), V = Ts.map(T => vlakken_(m, T, cell)), o = [Math.min(...V.map(v => v[0])) - 1, Math.min(...V.map(v => v[1])) - 1, Math.floor(m.zlo / cell) - 2], n = [Math.max(...V.map(v => v[2])) + 2 - o[0], Math.max(...V.map(v => v[3])) + 2 - o[1], Math.ceil(m.zhi / cell) + 3 - o[2]]; if (knip) for (let a = 0; a < 3; a++) { const w = Math.max(0, Math.floor((knip.lo[a] - o[a]) / knip.s)) * knip.s, v = Math.max(0, Math.floor((o[a] + n[a] - knip.hi[a]) / knip.s)) * knip.s; o[a] += w; n[a] -= w + v; if (n[a] < 1) return null } const N = n[0] * n[1] * n[2]; if (N > Math.min(4e7, K.max)) throw teGroot(Math.cbrt(N / Math.min(4e7, K.max)));
  const f = new Float32Array(N).fill(B), c = new Uint8Array(N), c2 = new Uint8Array(N), cm = new Uint8Array(N).fill(255), ms = 32 / cell, sl = n[0] * n[1], F = makeField(st, m), sw = st.sw, bereik = (m.zhi - m.zlo) / 2, rnd = Ts.length > 1 ? randVanSt(st) : -1, rang = Ts.length > 1 && K.sw[sw[0]].rang; let any = !!knip; const sp = BR[st.brush].spuit && new Float32Array(sl), kr = (st.set.psterk ?? 1) * .96, haar = BR[st.brush].werk ? 1 : 0;
  Ts.forEach((T, q) => { let [x0, y0, x1, y1] = V[q]; if (knip) { x0 = Math.max(x0, o[0]); y0 = Math.max(y0, o[1]); x1 = Math.min(x1, o[0] + n[0] - 1); y1 = Math.min(y1, o[1] + n[1] - 1) } for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x * cell - T.x, Y = y * cell - T.y; if (!F.kol(X * T.a + Y * T.b, X * T.c + Y * T.d)) continue;
    if (sp && F.e > 0) { const j = (y - o[1]) * n[0] + x - o[0]; sp[j] = 1 - (1 - sp[j]) * (1 - Math.max(dekking(F.e, F.r), haar && Math.min(.95, F.e / (3.5 * cell))) * Math.min(1, kr)) }
    const hh = Math.min(bereik, F.hh), z0 = Math.max(knip ? 0 : 1, Math.ceil((F.zc - hh) / cell) - o[2]), z1 = Math.min(n[2] - (knip ? 1 : 2), Math.floor((F.zc + hh) / cell) - o[2]); let i = z0 * sl + (y - o[1]) * n[0] + x - o[0];
    for (let z = z0; z <= z1; z++, i += sl) { let g = F.at((z + o[2]) * cell); if (g >= B) continue; if (g < -B) g = -B; if (rnd >= 0 && f[i] < B) { const w = Math.min(255, LM * ms), o = cm[i]; omtrek(LAY == 1 ? -w - 1 : w, sw[0], c[i] == rnd ? -o - 1 : o, sw[0], rnd); c[i] = R_; c2[i] = R2; cm[i] = RM; if (g < f[i]) f[i] = g; if (g < 0) any = true } else if (rang && f[i] < B) { const w = Math.min(255, LM * ms), l = sw[LAY], l2 = LM < B ? sw[LAY2] : l; if (rangWint(c[i], c2[i], cm[i], l, l2, w)) { c[i] = l; c2[i] = l2; cm[i] = w } if (g < f[i]) f[i] = g; if (g < 0) any = true } else if (g < f[i]) { f[i] = g; c[i] = sw[LAY]; if (LM < B) { c2[i] = sw[LAY2]; const w = LM * ms; cm[i] = w > 255 ? 255 : w } else { c2[i] = c[i]; cm[i] = 255 } if (g < 0) any = true } }
  } }); if (!any) return null; const P = { o, n, f, c, c2, cm, mg: m.M }; if (sp) { P.vk = new Uint32Array(N); P.vm = new Uint32Array(N); const E = new Float64Array(16); E.set(grond(sw[0]), 9); E[13] = .45; E[14] = 0; for (let i = 0; i < sl; i++) if (sp[i] > .004) { E[7] = sp[i]; schrijfZ(P, i, E); for (let j = i + sl; j < N; j += sl) { P.vk[j] = P.vk[i]; P.vm[j] = P.vm[i] } } } return P;
}
function snij(p, st, m, Ts, r = { ...p, f: p.f.slice() }) { // een gat dwars door deel p
  const cell = K.cell, F = makeField(st, m), sl = p.n[0] * p.n[1]; let raak = null;
  for (const T of Ts) { let [x0, y0, x1, y1] = vlakken_(m, T, cell); x0 = Math.max(x0, p.o[0]); y0 = Math.max(y0, p.o[1]); x1 = Math.min(x1, p.o[0] + p.n[0] - 1); y1 = Math.min(y1, p.o[1] + p.n[1] - 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x * cell - T.x, Y = y * cell - T.y; if (!F.kol(X * T.a + Y * T.b, X * T.c + Y * T.d)) continue; const e = Math.min(F.e, band()); let i = (y - p.o[1]) * p.n[0] + x - p.o[0]; for (let z = 0; z < p.n[2]; z++, i += sl) { const v = snee(r.f[i], e); if (v <= r.f[i]) continue; r.f[i] = v; raak ??= [x, y, x, y]; if (x < raak[0]) raak[0] = x; if (x > raak[2]) raak[2] = x; if (y < raak[1]) raak[1] = y; if (y > raak[3]) raak[3] = y } } } return raak ? [r, raak] : null;
}
// ---------- vloeiend: rond een naad bewaart elke cel de mengkleur en hoe sterk die telt ----------
// vk = kleur (wortel van lineair) en sterkte, 4 x 8 bits. vm = metaal 8, ruw 8, laklaag 5, plat 5 en eigen reliëf weg 6 bits. Alleen delen met zo'n naad hebben deze velden
const VELD = ['f', 'c', 'c2', 'cm'], VELZ = [...VELD, 'vk', 'vm'], velden = p => p.vk ? VELZ : VELD;
const ZA = new Float64Array(16), ZB = new Float64Array(16), GROND = new WeakMap(), LAKLAAG = { 39: .8, 37: .5, 38: 1, 6: 1, 10: 1, 18: 1, 19: 1, 23: .55, 28: 1, 29: 1 }; // 0-6 = wat je ziet (kleur, metaal, ruw, lak, plat), 7 = sterkte, 8 = reliëf weg, 9-15 = de mengkleur
const grond = l => { const s = K.sw[l] || K.sw[0]; let g = GROND.get(s); if (!g) GROND.set(s, g = [...rgb(s.hex).map(lin), s.m[0], s.m[1], LAKLAAG[s.m[3]] || 0, /^(1|12|16|2[4-7])$/.test(s.m[3]) ? 1 : 0]); return g };
const leesZ = (E, k, v) => { E[7] = (k >>> 24) / 255; E[8] = (v >>> 26) / 63; for (let q = 0; q < 3; q++) E[9 + q] = ((k >> q * 8 & 255) / 255) ** 2; E[12] = (v & 255) / 255; E[13] = (v >> 8 & 255) / 255; E[14] = (v >> 16 & 31) / 31; E[15] = (v >> 21 & 31) / 31 };
const schrijfZ = (r, i, E) => { const w = q => Math.round(Math.sqrt(E[q] < 0 ? 0 : E[q] > 1 ? 1 : E[q]) * 255); r.vk[i] = (w(9) | w(10) << 8 | w(11) << 16 | Math.round(E[7] * 255) << 24) >>> 0; r.vm[i] = (Math.round(E[12] * 255) | Math.round(E[13] * 255) << 8 | Math.round(E[14] * 31) << 16 | Math.round(E[15] * 31) << 21 | Math.round(E[8] * 63) << 26) >>> 0 };
function zie(E, l, l2, m, k, v) { // wat je in deze cel ziet, met een eerdere mengkleur erbij
  const a = grond(l); for (let q = 0; q < 7; q++) E[q] = a[q]; if (m < 64 && K.sw[l].zacht && K.sw[l2].zacht) { const b = grond(l2), w = .5 - m / 128; for (let q = 0; q < 3; q++) E[q] += (b[q] - E[q]) * w }
  leesZ(E, k, v); if (E[7]) for (let q = 0; q < 7; q++) E[q] += (E[9 + q] - E[q]) * E[7];
}
function mengZ(r, i, O, X, t, zelfde) { // op de naad (t = 1) zijn beide kanten precies het gemiddelde, verderop neemt het eigen materiaal het over
  const s = 1 - (1 - O[7]) * (1 - t), a = 1 - .9 * O[3], b = 1 - .9 * X[3], w = a / (a + b); // metaal heeft zelf geen verfkleur: anders krijgt de naad een witte vlek
  for (let q = 0; q < 7; q++) O[9 + q] = (O[9 + q] * O[7] * (1 - t) + (q < 3 ? O[q] * w + X[q] * (1 - w) : (O[q] + X[q]) / 2) * t) / s; O[8] = O[8] * (1 - t) + (zelfde ? (O[8] + X[8]) / 2 : 1) * t; O[7] = s; schrijfZ(r, i, O);
}
function zachtOp(p, X, Y, Z) { // de mengkleur tussen de cellen in, komt in ZA
  const [a, b, c] = p.n, i = Math.min(a - 2, Math.max(0, X | 0)), j = Math.min(b - 2, Math.max(0, Y | 0)), k = Math.min(c - 2, Math.max(0, Z | 0)), u = X - i, v = Y - j, w = Z - k, n = (k * b + j) * a + i; ZA.fill(0);
  for (let q = 0; q < 8; q++) { const o = n + (q & 1) + (q & 2 ? a : 0) + (q & 4 ? a * b : 0); if (!p.vk[o]) continue; const W = (q & 1 ? u : 1 - u) * (q & 2 ? v : 1 - v) * (q & 4 ? w : 1 - w); leesZ(ZB, p.vk[o], p.vm[o]); ZA[7] += ZB[7] * W; ZA[8] += ZB[8] * W; for (let e = 9; e < 16; e++) ZA[e] += ZB[e] * ZB[7] * W }
  if (ZA[7] > 0) for (let e = 9; e < 16; e++) ZA[e] /= ZA[7]; return ZA[7];
}
function verfZ(r, van, naar) { // een deel krijgt een andere kleur: de mengkleur schuift mee. shortcut: ver van de naad onthoudt een cel niet welke kleuren gemengd zijn, bewaar beide kleuren als dat stoort
  const a = grond(van), b = grond(naar); for (let i = 0; i < r.vk.length; i++) if (r.vk[i] && (r.c[i] == van || r.c2[i] == van && r.cm[i] < 255)) { leesZ(ZA, r.vk[i], r.vm[i]); for (let q = 0; q < 7; q++) ZA[9 + q] = Math.max(0, Math.min(1, ZA[9 + q] + (b[q] - a[q]) / (spuitWel(van) ? 1 : 2))); schrijfZ(r, i, ZA) }
}
function grow(p, o, t, ruim = 0) { // kopie van deel p die minstens van o tot t loopt; ruim = extra plaats langs de kant die groeit
  const rm = a => a == 2 ? ruim >> 3 : ruim, O = p.o.map((v, a) => o[a] < v ? o[a] - rm(a) : v), T = p.o.map((v, a) => t[a] > v + p.n[a] ? t[a] + rm(a) : v + p.n[a]), n = T.map((v, a) => v - O[a]), N = n[0] * n[1] * n[2]; if (N > K.max) { if (ruim) return grow(p, o, t); throw teGroot(Math.cbrt(N / K.max)) }
  if (n.every((v, a) => v == p.n[a])) { const r = { ...p }; for (const k of velden(p)) r[k] = p[k].slice(); return r }
  const r = { ...p, o: O, n }, [a, b, d] = p.o.map((v, i) => v - O[i]); for (const k of velden(p)) r[k] = new p[k].constructor(N); r.f.fill(band()); r.cm.fill(255);
  for (let z = 0; z < p.n[2]; z++) for (let y = 0; y < p.n[1]; y++) { const s = (z * p.n[1] + y) * p.n[0], e = ((z + d) * n[1] + y + b) * n[0] + a; for (const k of velden(p)) r[k].set(p[k].subarray(s, s + p.n[0]), e) }
  return r;
}
const vak = (p, q) => { const o = p.o.map((v, a) => Math.max(v, q.o[a])), t = p.o.map((v, a) => Math.min(v + p.n[a], q.o[a] + q.n[a])); return o.some((v, a) => v >= t[a]) ? null : [o, t] };
function touches(p, q) { const w = vak(p, q); if (!w) return false; const [o, t] = w, h = K.cell * .5, f = p.f, g = q.f; for (let z = o[2]; z < t[2]; z++) for (let y = o[1]; y < t[1]; y++) { let i = ((z - p.o[2]) * p.n[1] + y - p.o[1]) * p.n[0] + o[0] - p.o[0], j = ((z - q.o[2]) * q.n[1] + y - q.o[1]) * q.n[0] + o[0] - q.o[0]; for (const e = i + t[0] - o[0]; i < e; i++, j++) if (f[i] < 0 && g[j] < h) return true } return false }
function vaag3(Q, r) { // gemiddelde over een blokje, twee keer, dat lijkt op een zachte bol
  let F = Q.f; const [a, b, c] = Q.n, st = [1, a, a * b], G = new Float32Array(F.length); F = F.slice(); const k = 1 / (2 * r + 1);
  for (let ronde = 0; ronde < 2; ronde++) for (let as = 0; as < 3; as++) { const N = Q.n[as], s = st[as], [u, v] = [0, 1, 2].filter(i => i != as); for (let j = 0; j < Q.n[v]; j++) for (let i = 0; i < Q.n[u]; i++) { const b0 = i * st[u] + j * st[v]; let t = 0; for (let q = -r; q <= r; q++) t += F[b0 + Math.max(0, Math.min(N - 1, q)) * s]; for (let q = 0; q < N; q++) { G[b0 + q * s] = t * k; t += F[b0 + Math.min(N - 1, q + r + 1) * s] - F[b0 + Math.max(0, q - r) * s] } } F.set(G) } return F;
}
function vaagGrof(Q, r) { // hetzelfde als vaag3 maar eerst per blokje van s cellen: veel minder werk, en tussen de blokjes loopt het vloeiend. Geeft een functie die op elke plek de waarde zegt
  const s = r > 5 ? 3 : r > 2 ? 2 : 1, [a, b, c] = Q.n, F = Q.f; if (s == 1) { const G = vaag3(Q, r); return (x, y, z) => G[(z * b + y) * a + x] }
  const n = Q.n.map(v => Math.ceil(v / s)), [A, C] = n, sl = A * C, f = new Float32Array(sl * n[2]), t = new Uint8Array(f.length); for (let z = 0, i = 0; z < c; z++) for (let y = 0; y < b; y++) { const m = (z / s | 0) * sl + (y / s | 0) * A; for (let x = 0, k = m, q = 0; x < a; x++, i++) { f[k] += F[i]; t[k]++; if (++q == s) { q = 0; k++ } } } for (let i = 0; i < f.length; i++) f[i] /= t[i];
  const G = vaag3({ f, n }, Math.max(1, Math.round(r / s))), as = N => { const M = Math.ceil(N / s), P = new Int32Array(N), W = new Float32Array(N); for (let i = 0; i < N; i++) { const v = Math.max(0, Math.min(M - 1, (i + .5) / s - .5)); P[i] = Math.min(Math.max(0, M - 2), v | 0); W[i] = v - P[i] } return [P, W, M > 1 ? 1 : 0] }, [X, U, dx] = as(a), [Y, V, ey] = as(b), [Z, T, ez] = as(c), dy = ey * A, dz = ez * sl;
  return (x, y, z) => { const i = Z[z] * sl + Y[y] * A + X[x], u = U[x], v = V[y], a0 = G[i] + (G[i + dx] - G[i]) * u, a1 = G[i + dy] + (G[i + dy + dx] - G[i + dy]) * u, b0 = G[i + dz] + (G[i + dz + dx] - G[i + dz]) * u, b1 = G[i + dz + dy] + (G[i + dz + dy + dx] - G[i + dz + dy]) * u, c0 = a0 + (a1 - a0) * v; return c0 + (b0 + (b1 - b0) * v - c0) * T[z] };
}
function naadVeld(r, q, R) { // waar ligt de naad tussen twee materialen? Hoeveel dichter het nieuwe ligt dan het oude, uitgemiddeld op een grof raster: zo volgt de naad de grote vorm en niet elk bobbeltje. Niets als het overal hetzelfde materiaal is
  const s = Math.max(1, Math.round(R / K.cell / 2)), [a_, b_, d_] = q.n, n = q.n.map(v => Math.ceil(v / s)), f = new Float32Array(n[0] * n[1] * n[2]), B = band(), dx = q.o[0] - r.o[0], dy = q.o[1] - r.o[1], dz = q.o[2] - r.o[2], blok = Uint16Array.from({ length: a_ }, (_, x) => x / s | 0); let j = 0, anders = false;
  for (let z = 0; z < d_ && !anders; z++) for (let y = 0; y < b_ && !anders; y++) { let i = ((z + dz) * r.n[1] + y + dy) * r.n[0] + dx; for (let x = 0; x < a_; x++, i++, j++) if (q.f[j] < B && r.c[i] != q.c[j] && r.f[i] < B) { anders = true; break } } if (!anders) return null; j = 0; // eerst kijken of het wel nodig is
  for (let z = 0; z < d_; z++) for (let y = 0; y < b_; y++) { let i = ((z + dz) * r.n[1] + y + dy) * r.n[0] + dx; const m = ((z / s | 0) * n[1] + (y / s | 0)) * n[0]; for (let x = 0; x < a_; x++, i++, j++) { f[m + blok[x]] += r.f[i] - q.f[j] } }
  const tel = (i, a) => Math.min(s, q.n[a] - i * s); for (let z = 0, m = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, m++) f[m] /= tel(x, 0) * tel(y, 1) * tel(z, 2);
  const g = vaag3({ f, n }, 1), rij = new Float32Array(a_), tus = (v, a) => { const p = Math.max(0, Math.min(n[a] - 1, (v + .5) / s - .5)), i = Math.min(Math.max(0, n[a] - 2), p | 0); return [i, p - i, n[a] > 1 ? 1 : 0] }, X = Array.from({ length: a_ }, (_, x) => tus(x, 0)), lijn = new Float32Array(n[0]);
  return (y, z, x0, x1) => { const [j, v, sy] = tus(y, 1), [k, w, sz] = tus(z, 2), o = (k * n[1] + j) * n[0], p = o + sy * n[0], u = o + sz * n[0] * n[1], t = u + sy * n[0]; for (let x = X[x0][0], e = X[x1 - 1][0] + X[x1 - 1][2]; x <= e; x++) lijn[x] = (g[o + x] * (1 - v) + g[p + x] * v) * (1 - w) + (g[u + x] * (1 - v) + g[t + x] * v) * w; for (let x = x0; x < x1; x++) { const [i, h, sx] = X[x]; rij[x] = lijn[i] * (1 - h) + lijn[i + sx] * h } return rij };
}
function merge(p, q, k, op = 0, r = null, rnd = -1, vul = 0, zacht = null, naad = 0) { // naad = hoe ver bobbels uitgemiddeld worden voor de grens tussen twee materialen; op = voorsprong van de nieuwe kleur; r = deel om rechtstreeks in te schrijven; rnd en vul = randkleur en vulkleur van een omlijnde streek; zacht = { b: breedte, sw: eigen kleuren } laat de materialen in elkaar overlopen, met zelf erbij alleen twee kleurverlopen van hetzelfde materiaal
  r ??= grow(p, q.o, q.o.map((v, a) => v + q.n[a])); const F = r.f, C = r.c, C2 = r.c2, CM = r.cm, g = q.f, c = q.c, c2 = q.c2, cm = q.cm, B = band(), ms = 32 / K.cell, dx = q.o[0] - r.o[0], dy = q.o[1] - r.o[1], dz = q.o[2] - r.o[2], [a_, b_, d_] = q.n; k = Math.min(k, p.mg * .95, q.mg * .95); r.mg = Math.min(p.mg, q.mg); const Q = q.vk, QM = q.vm, metZ = () => { if (!r.vk) { r.vk = new Uint32Array(F.length); r.vm = new Uint32Array(F.length) } }; if (Q) metZ(); const rang = K.sw.map(s => s.rang), pen = K.sw.map(s => s.br), net = naad ? naadVeld(r, q, naad) : null;
  for (let z = 0; z < d_; z++) for (let y = 0; y < b_; y++) { const j0 = (z * b_ + y) * a_; let x0 = 0, x1 = a_; while (x0 < x1 && g[j0 + x0] >= B) x0++; if (x0 == x1) continue; while (g[j0 + x1 - 1] >= B) x1--; let i = ((z + dz) * r.n[1] + y + dy) * r.n[0] + dx + x0, j = j0 + x0; const glad = net && net(y, z, x0, x1); for (let x = x0; x < x1; x++, i++, j++) { // alleen het stuk van de rij waar de streek ligt
    const b = g[j]; if (b >= B) continue; const a = F[i], w = C[i], n = c[j];
    if (a >= B) { C[i] = n; C2[i] = c2[j]; CM[i] = cm[j]; F[i] = b; if (r.vk) { r.vk[i] = Q ? Q[j] : 0; r.vm[i] = Q ? QM[j] : 0 } continue }
    if (Q && r.vk && spuitWel(n) && spuitWel(w)) { const d = (Q[j] >>> 24) - (r.vk[i] >>> 24); spuitMeng(r, i, Q[j], QM[j]); if (w != n) { if (d > 0) { C[i] = n; C2[i] = w } else C2[i] = n; CM[i] = Math.min(255, Math.abs(d) * 2) } F[i] = a < b ? a : b; continue }
    if (rnd >= 0 && K.sw[w].m[3] == K.sw[rnd].m[3]) { const v = cm[j], o = CM[i]; omtrek(n == rnd ? -v - 1 : v, vul, w == rnd ? -o - 1 : o, w == rnd ? C2[i] == rnd ? vul : C2[i] : w, rnd); C[i] = R_; C2[i] = R2; CM[i] = RM; F[i] = a < b ? a : b; continue }
    if (rang[w] && rang[n] && pen[w] == pen[n]) { // zelfde penseel met randen: samen één rand rondom, en stenen blijven heel
      if (rangWint(w, C2[i], CM[i], n, c2[j], cm[j])) { C[i] = n; C2[i] = c2[j]; CM[i] = cm[j]; if (r.vk) { r.vk[i] = Q ? Q[j] : 0; r.vm[i] = Q ? QM[j] : 0 } }
    } else { const v = (glad ? glad[x] : a - b) + op, nw = v > 0; if (zacht || r.vk) { const d = zacht ? 1 - Math.abs(v) / zacht.b : 0, oud = r.vk ? r.vk[i] : 0;
      if (d > 0 && (zacht.zelf ? K.sw[w].zacht && K.sw[n].zacht && String(K.sw[w].m) == String(K.sw[n].m) : oud || Q && Q[j] || !zacht.sw.includes(w))) { metZ(); const x = Math.min(1, d * 1.15), O = nw ? ZB : ZA; zie(ZA, w, C2[i], CM[i], oud, r.vm[i]); zie(ZB, n, c2[j], cm[j], Q ? Q[j] : 0, Q ? QM[j] : 0); mengZ(r, i, O, nw ? ZA : ZB, x * x * (3 - 2 * x), K.sw[w].m[3] == K.sw[n].m[3]) }
      else if (nw && r.vk) { r.vk[i] = Q ? Q[j] : 0; r.vm[i] = Q ? QM[j] : 0 } }
    let D = v * ms; if (D < 0) D = -D; if (D > 255) D = 255;
    if (nw) { C[i] = n; if (w != n && D <= cm[j]) { C2[i] = w; CM[i] = D } else { C2[i] = c2[j]; CM[i] = cm[j] } } else if (w != n && D < CM[i]) { C2[i] = n; CM[i] = D } }
    let m = a < b ? a : b; if (k > 0 && a < k && b < k) { const s = Math.max(k, m) - Math.sqrt((k - a) * (k - a) + (k - b) * (k - b)); if (s < m) m = s } F[i] = m < -B ? -B : m } }
  return r;
}
function snee(a, b) { // de rand van een groef of gat een paar cellen afgerond: een scherpe punt past niet in het raster en wordt een zaagtand
  const k = 4 * K.cell, m = a > b ? a : b, d = k - Math.abs(a - b); return d <= 0 || m < -2 * k ? m : m + d * d / (4 * k) * Math.min(1, m / k + 2);
}
function cut(p, q, r = { ...p, f: p.f.slice() }) { const w = vak(p, q); if (!w) return null; const [o, t] = w, f = r.f, g = q.f; let hit = false; for (let z = o[2]; z < t[2]; z++) for (let y = o[1]; y < t[1]; y++) { let i = ((z - p.o[2]) * p.n[1] + y - p.o[1]) * p.n[0] + o[0] - p.o[0], j = ((z - q.o[2]) * q.n[1] + y - q.o[1]) * q.n[0] + o[0] - q.o[0]; for (const e = i + t[0] - o[0]; i < e; i++, j++) { const b = snee(f[i], -g[j]); if (b > f[i]) { f[i] = b; hit = true } } } return hit ? r : null }
const leeg = p => { for (let i = 0; i < p.f.length; i++) if (p.f[i] < 0) return false; return true };

// ---------- net van vierhoeken (surface nets) ----------
let CHD = 0;
function chip(x, y, z) {
  const s = 9, X = x * s, Y = y * s, Z = z * s, i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z); let best = 9, id = -1;
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (let c = k - 1; c <= k + 1; c++) { const r = h3(a, b, c); if (r > .5) continue; const p = a + h3(b, c, a + 9) - X, q = b + h3(c, a, b + 5) - Y, t = c + h3(a, c, b + 3) - Z, d = (Math.abs(p) + Math.abs(q) + Math.abs(t)) * .5 + .25 * hyp(p, q, t) - .12 - r * .75; if (d < best) { best = d; id = (h3(c, b, a) * CHIPS.length) | 0 } }
  CHD = best * 32 / (9 * K.cell); return id;
}
function stippen(p, org, cell, maat, V, nv, sw) { // even grote, gedrukte rondjes. Een los rooster van punten schuift naar de huid, en wie te dicht bij een ander komt valt weg. Zo hangt een rondje alleen af van de huid vlakbij
  const g = Math.min(.09 + .16 * maat, 26 * cell), R = g * .28, h = R * 2.2, [a, b, d] = p.n, sl = a * b, f = p.f, q = 1 / cell, at = (x, y, z) => { x = x * q - org[0]; y = y * q - org[1]; z = z * q - org[2]; if (x < 0 || y < 0 || z < 0 || x > a - 1.001 || y > b - 1.001 || z > d - 1.001) return BIG; const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k, n = (k * b + j) * a + i, l = (p, q, t) => p + (q - p) * t; return l(l(l(f[n], f[n + 1], u), l(f[n + a], f[n + a + 1], u), v), l(l(f[n + sl], f[n + sl + 1], u), l(f[n + sl + a], f[n + sl + a + 1], u), v), w) };
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < nv * 3; i++) { const k = i % 3; if (V[i] < lo[k]) lo[k] = V[i]; if (V[i] > hi[k]) hi[k] = V[i] } const L = [], I = lo.map(v => Math.floor(v / g) - 3), J = hi.map(v => Math.ceil(v / g) + 3), sleutel = (x, y, z) => x + ',' + y + ',' + z;
  for (let i = I[0]; i <= J[0]; i++) for (let j = I[1]; j <= J[1]; j++) for (let k = I[2]; k <= J[2]; k++) { let c = [(i + h3(i, j, k)) * g, (j + h3(j, k, i + 9)) * g, (k + h3(k, i, j + 5)) * g], goed = true, H; for (let n = 0; n < 3 && goed; n++) { const v = at(...c); if (Math.abs(v) > g * .75) { goed = false; break } const s = cell * 1.5, N = [at(c[0] + s, c[1], c[2]) - at(c[0] - s, c[1], c[2]), at(c[0], c[1] + s, c[2]) - at(c[0], c[1] - s, c[2]), at(c[0], c[1], c[2] + s) - at(c[0], c[1], c[2] - s)], m = hyp(...N); if (!(m > 1e-6 && m < 1)) { goed = false; break } H = N.map(v => v / m); c = c.map((x, a) => x - H[a] * v) } if (goed && Math.abs(at(...c)) < cell) L.push([...c, h3(k, j, i + 77), h3(i + 3, k, j) * STIP.length | 0, H]) }
  const heel = c => { const [x, y, z] = c[5], u = Math.abs(x) > .7 ? [0, 1, 0] : [1, 0, 0], a = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]], l = hyp(...a), b = [y * a[2] - z * a[1], z * a[0] - x * a[2], x * a[1] - y * a[0]]; for (let i = 0; i < 8; i++) { const s = Math.cos(i * .785) * R * 1.4 / l, t = Math.sin(i * .785) * R * 1.4 / l, P = c.slice(0, 3).map((v, k) => (v + a[k] * s + b[k] * t) * q - org[k]); if (P.some((v, k) => v < 1 || v > p.n[k] - 3)) continue; labels(p, ...P); if (!(sw[LL[0]]?.chips > 1)) return false } return true }; // een rondje dat over een andere stof valt, komt er niet
  L.sort((x, y) => y[3] - x[3]); const vak = new Map(), wel = [], bij = (c, r, doe) => { for (let x = Math.floor((c[0] - r) / h); x <= Math.floor((c[0] + r) / h); x++) for (let y = Math.floor((c[1] - r) / h); y <= Math.floor((c[1] + r) / h); y++) for (let z = Math.floor((c[2] - r) / h); z <= Math.floor((c[2] + r) / h); z++) if (doe(sleutel(x, y, z))) return true }, ruim = R * 2.7; // ruim = zo ver liggen de middens minstens uit elkaar
  for (const c of L) if (!bij(c, ruim, s => vak.get(s)?.some(o => (o[0] - c[0]) ** 2 + (o[1] - c[1]) ** 2 + (o[2] - c[2]) ** 2 < ruim * ruim))) { if (heel(c)) wel.push(c); const s = sleutel(...[0, 1, 2].map(a => Math.floor(c[a] / h))); vak.has(s) ? vak.get(s).push(c) : vak.set(s, [c]) }
  const raak = new Map(); for (const c of wel) bij(c, R * 1.4, s => { raak.has(s) ? raak.get(s).push(c) : raak.set(s, [c]) }); return (x, y, z) => { const l = raak.get(sleutel(Math.floor(x / h), Math.floor(y / h), Math.floor(z / h))); let e = BIG, k = -1; if (l) for (const c of l) { const n = hyp(x - c[0], y - c[1], z - c[2]) - R * (.8 + .4 * c[3]); if (n < e) { e = n; k = c[4] } } CHD = e * 32 / cell; return k };
}
const LL = new Uint8Array(3), LS_ = new Float32Array(3); // de drie sterkste kleuren op een punt in het raster
function labels(p, X, Y, Z) {
  const [a, b, d] = p.n, i = Math.min(a - 2, Math.max(0, X | 0)), j = Math.min(b - 2, Math.max(0, Y | 0)), k = Math.min(d - 2, Math.max(0, Z | 0)), u = X - i, v = Y - j, w = Z - k, n = (k * b + j) * a + i, C = p.c, D = p.c2, M = p.cm, o = [n, n + 1, n + a, n + a + 1, n + a * b, n + a * b + 1, n + a * b + a, n + a * b + a + 1];
  let same = true; for (let q = 1; q < 8; q++) if (C[o[q]] != C[n]) { same = false; break } LL[0] = C[n]; LS_[0] = 255; LS_[1] = LS_[2] = -255;
  if (same) { let m = 0; for (let q = 0; q < 8; q++) { const W = (q & 1 ? u : 1 - u) * (q & 2 ? v : 1 - v) * (q & 4 ? w : 1 - w); m += M[o[q]] * W } if (m > 90) return; LS_[0] = m; LL[1] = D[n]; if (D[n] == C[n]) return; LS_[1] = -m; return }
  const S = []; for (const q of o) for (const l of [C[q], D[q]]) if (!S.includes(l)) S.push(l);
  LS_[0] = -1e9; for (const l of S) { let s = 0; for (let q = 0; q < 8; q++) { const W = (q & 1 ? u : 1 - u) * (q & 2 ? v : 1 - v) * (q & 4 ? w : 1 - w), t = o[q]; s += W * (C[t] == l ? M[t] : D[t] == l ? -M[t] : -M[t] - 24) }
    if (s > LS_[0]) { LS_[2] = LS_[1]; LL[2] = LL[1]; LS_[1] = LS_[0]; LL[1] = LL[0]; LS_[0] = s; LL[0] = l } else if (s > LS_[1]) { LS_[2] = LS_[1]; LL[2] = LL[1]; LS_[1] = s; LL[1] = l } else if (s > LS_[2]) { LS_[2] = s; LL[2] = l } }
}
let SCH = new Int32Array(0);
function mesh(p, vak = null, org = p.o, cell = K.cell, sw = K.sw, lagen = null) { // vak = [x0, y0, x1, y1, z0, z1] in cellen: maak alleen dat stuk (zonder z over de hele diepte). lagen = plakjes van 8 cellen diep waar huid kan zitten, de rest hoef ik niet te bekijken
  const [nx, ny, nz] = p.n, f = p.f, c = p.c, sl = nx * ny, X0 = vak ? Math.max(0, vak[0] - 2) : 0, Y0 = vak ? Math.max(0, vak[1] - 2) : 0, X1 = vak ? Math.min(nx - 1, vak[2] + 1) : nx - 1, Y1 = vak ? Math.min(ny - 1, vak[3] + 1) : ny - 1, Z0 = vak?.[5] ? Math.max(0, vak[4] - 2) : 0, Z1 = vak?.[5] ? Math.min(nz - 1, vak[5] + 1) : nz - 1, buf = SCH.length >= sl * 2 ? SCH : SCH = new Int32Array(sl * 2); let V = new Float32Array(30000), S = new Uint8Array(30000), SS = new Float32Array(30000), Q = new Uint32Array(40000), QI = new Uint8Array(10000), nv = 0, nq = 0;
  const off = [0, 1, nx, nx + 1, sl, sl + 1, sl + nx, sl + nx + 1], g = new Float64Array(8), ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const yn = Y1 - Y0 + 1, nr = Math.max(0, Z1 - Z0 + 1) * yn, van = new Int32Array(nr), tot = new Int32Array(nr), kop = new Uint8Array(nr), huid = new Set(); // per rij cellen: waar vol en leeg voor het eerst en het laatst wisselen, en of ze vol begint (1) en vol eindigt (2)
  for (let z = Z0, r = 0; z <= Z1; z++) if (lagen && !lagen.has(org[2] + z >> 3) && !lagen.has(org[2] + z - 1 >> 3)) r += yn; else for (let y = Y0; y <= Y1; y++, r++) { const b = (z * ny + y) * nx; let a = b + X0, e = b + X1; const s = f[a] < 0, q = f[e] < 0; kop[r] = (s ? 1 : 0) | (q ? 2 : 0); while (a < e && f[a + 1] < 0 == s) a++; while (e > a && f[e - 1] < 0 == q) e--; van[r] = a - b; tot[r] = e - 1 - b }
  for (let z = Z0; z < Z1; z++) { if (lagen && !lagen.has(org[2] + z >> 3)) continue; const nv0 = nv, cur = (z & 1) * sl, prv = sl - cur; for (let y = Y0; y < Y1; y++) { const r = (z - Z0) * yn + y - Y0, r1 = r + 1, r2 = r + yn, r3 = r2 + 1, w = kop[r], anders = w ^ kop[r1] | w ^ kop[r2] | w ^ kop[r3], x0 = anders & 1 ? X0 : Math.min(van[r], van[r1], van[r2], van[r3]), x1 = anders & 2 ? X1 : Math.min(X1, Math.max(tot[r], tot[r1], tot[r2], tot[r3]) + 1); let i = (z * ny + y) * nx + x0; for (let x = x0; x < x1; x++, i++) { // links en rechts daarvan zijn de vier rijen gelijk: daar is geen huid
    let m = 0; for (let k = 0; k < 8; k++) { g[k] = f[i + off[k]]; if (g[k] < 0) m |= 1 << k } if (m == 0 || m == 255) continue;
    let X = 0, Y = 0, Z = 0, n = 0; for (let e = 0; e < 12; e++) { const a = ed[e][0], b = ed[e][1]; if ((g[a] < 0) == (g[b] < 0)) continue; const t = g[a] / (g[a] - g[b]); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++ }
    if (nv * 3 + 3 > V.length) { const W = new Float32Array(V.length * 2); W.set(V); V = W; const T = new Uint8Array(S.length * 2); T.set(S); S = T; const O = new Float32Array(SS.length * 2); O.set(SS); SS = O }
    labels(p, x + X / n, y + Y / n, z + Z / n); for (let k = 0; k < 3; k++) { S[nv * 3 + k] = LL[k]; SS[nv * 3 + k] = LS_[k] }
    V[nv * 3] = (org[0] + x + X / n) * cell; V[nv * 3 + 1] = (org[1] + y + Y / n) * cell; V[nv * 3 + 2] = (org[2] + z + Z / n) * cell; const b = y * nx + x; buf[cur + b] = nv++;
    if (nq * 4 + 12 > Q.length) { const W = new Uint32Array(Q.length * 2); W.set(Q); Q = W; const O = new Uint8Array(QI.length * 2); O.set(QI); QI = O }
    const inn = !vak || (x >= vak[0] && x < vak[2] && y >= vak[1] && y < vak[3] && (!vak[5] || z >= vak[4] && z < vak[5])) ? 1 : 0, q = (a, b, c, d, s) => { QI[nq] = inn; const o = nq++ * 4; Q[o] = a; Q[o + 1] = s ? d : b; Q[o + 2] = c; Q[o + 3] = s ? b : d }, s0 = g[0] < 0, me = nv - 1;
    if (y > Y0 && z > Z0 && s0 != g[1] < 0) q(me, buf[cur + b - nx], buf[prv + b - nx], buf[prv + b], !s0);
    if (x > X0 && z > Z0 && s0 != g[2] < 0) q(me, buf[prv + b], buf[prv + b - 1], buf[cur + b - 1], !s0);
    if (x > X0 && y > Y0 && s0 != g[4] < 0) q(me, buf[cur + b - 1], buf[cur + b - nx - 1], buf[cur + b - nx], !s0);
  } } if (nv > nv0) huid.add(org[2] + z >> 3) }
  V = V.slice(0, nv * 3); Q = Q.slice(0, nq * 4);
  let N = new Float32Array(nv * 3), I = new Uint32Array(nq * 6);
  for (let i = 0; i < nq; i++) { const o = i * 4, a = Q[o] * 3, b = Q[o + 1] * 3, c = Q[o + 2] * 3, d = Q[o + 3] * 3, x1 = V[c] - V[a], y1 = V[c + 1] - V[a + 1], z1 = V[c + 2] - V[a + 2], x2 = V[d] - V[b], y2 = V[d + 1] - V[b + 1], z2 = V[d + 2] - V[b + 2], X = y1 * z2 - z1 * y2, Y = z1 * x2 - x1 * z2, Z = x1 * y2 - y1 * x2; for (const v of [a, b, c, d]) { N[v] += X; N[v + 1] += Y; N[v + 2] += Z }
    const t = i * 6; I[t] = Q[o]; I[t + 1] = Q[o + 1]; I[t + 2] = Q[o + 2]; I[t + 3] = Q[o]; I[t + 4] = Q[o + 2]; I[t + 5] = Q[o + 3] }
  if (vak) { // het randje erbuiten diende alleen voor vloeiende normalen: weer weg
    const nw = new Int32Array(nv).fill(-1); let a = 0, b = 0; for (let i = 0; i < nq; i++) if (QI[i]) { for (let k = 0; k < 4; k++) { const v = Q[i * 4 + k]; if (nw[v] < 0) nw[v] = 0 } } for (let i = 0; i < nv; i++) if (nw[i] == 0) { for (let k = 0; k < 3; k++) { V[a * 3 + k] = V[i * 3 + k]; N[a * 3 + k] = N[i * 3 + k]; S[a * 3 + k] = S[i * 3 + k]; SS[a * 3 + k] = SS[i * 3 + k] } nw[i] = a++ }
    for (let i = 0; i < nq; i++) if (QI[i]) { for (let k = 0; k < 4; k++) Q[b * 4 + k] = nw[Q[i * 4 + k]]; for (let k = 0; k < 6; k++) I[b * 6 + k] = nw[I[i * 6 + k]]; b++ } nv = a; nq = b; V = V.slice(0, nv * 3); N = N.slice(0, nv * 3); Q = Q.slice(0, nq * 4); I = I.slice(0, nq * 6);
  }
  { // elk punt een stapje naar het echte oppervlak, en de normaal uit het volume: dunne lijnen blijven zo rond en glans loopt vloeiend
    const q = 1 / cell, at = (x, y, z) => { const i = x < 0 ? 0 : x > nx - 1.001 ? nx - 2 : x | 0, j = y < 0 ? 0 : y > ny - 1.001 ? ny - 2 : y | 0, k = z < 0 ? 0 : z > nz - 1.001 ? nz - 2 : z | 0, u = x - i, v = y - j, w = z - k, n = (k * ny + j) * nx + i, a = f[n] + (f[n + 1] - f[n]) * u, b = f[n + nx] + (f[n + nx + 1] - f[n + nx]) * u, c = f[n + sl] + (f[n + sl + 1] - f[n + sl]) * u, d = f[n + sl + nx] + (f[n + sl + nx + 1] - f[n + sl + nx]) * u, e = a + (b - a) * v; return e + (c + (d - c) * v - e) * w };
    for (let i = 0; i < nv; i++) { const o = i * 3, x = V[o] * q - org[0], y = V[o + 1] * q - org[1], z = V[o + 2] * q - org[2], a = at(x + .8, y, z) - at(x - .8, y, z), b = at(x, y + .8, z) - at(x, y - .8, z), c = at(x, y, z + .8) - at(x, y, z - .8), l = Math.sqrt(a * a + b * b + c * c); if (l < .35 * cell) continue; const m = 1 / l, L = hyp(N[o], N[o + 1], N[o + 2]) || 1; if ((N[o] * a + N[o + 1] * b + N[o + 2] * c) * m < .55 * L) continue;
      let t = at(x, y, z) * 1.6 / l; t = t > .45 ? .45 : t < -.45 ? -.45 : t; V[o] -= a * m * t * cell; V[o + 1] -= b * m * t * cell; V[o + 2] -= c * m * t * cell; N[o] = a * m; N[o + 1] = b * m; N[o + 2] = c * m }
  }
  const sfeer = new Uint8Array(nv * 4); { // hoe ingesloten een punt ligt (donkere naden) en hoe scherp het uitsteekt (glans op randen)
    const q = 1 / cell, at = (x, y, z) => { if (x < 0 || y < 0 || z < 0 || x > nx - 1.001 || y > ny - 1.001 || z > nz - 1.001) return 1; const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k, n = (k * ny + j) * nx + i, a = f[n] + (f[n + 1] - f[n]) * u, b = f[n + nx] + (f[n + nx + 1] - f[n + nx]) * u, c = f[n + sl] + (f[n + sl + 1] - f[n + sl]) * u, d = f[n + sl + nx] + (f[n + sl + nx + 1] - f[n + sl + nx]) * u, e = a + (b - a) * v; return e + (c + (d - c) * v - e) * w }, D = [2.2, 4.5, 8, 12.5], W = [.42, .5, .5, .42];
    for (let i = 0; i < nv; i++) { const o = i * 3, l = hyp(N[o], N[o + 1], N[o + 2]) || 1, a = N[o] / l, b = N[o + 1] / l, c = N[o + 2] / l, x = V[o] * q - org[0], y = V[o + 1] * q - org[1], z = V[o + 2] * q - org[2], st = p.krom ? 1 / Math.max(.35, Math.min(1, hyp(at(x + 1, y, z) - at(x - 1, y, z), at(x, y + 1, z) - at(x, y - 1, z), at(x, y, z + 1) - at(x, y, z - 1)) * q / 2)) : 1; /* na trekken of duwen loopt de afstand te traag op: dan telt ze naar verhouding, anders kreeg een uitgerekt lijf strepen */ let s = 1; for (let k = 0; k < 4; k++) { const d = D[k], g = d - at(x + a * d, y + b * d, z + c * d) * q * st; if (g > 0) s -= g / d * W[k] }
      const h = 3.5, g = 1 + at(x - a * h, y - b * h, z - c * h) * q / h; sfeer[i * 4] = (s < .12 ? .12 : s) * 255; sfeer[i * 4 + 1] = (g < 0 ? 0 : g > 1 ? 1 : g) * 255 }
  }
  let ZK = null, ZM = null; if (p.vk) { const q = 1 / cell; for (let i = 0; i < nv; i++) { const o = i * 3; if (!zachtOp(p, V[o] * q - org[0], V[o + 1] * q - org[1], V[o + 2] * q - org[2])) continue; if (!ZK) { ZK = new Uint16Array(nv * 4); ZM = new Uint8Array(nv * 4) } ZK[i * 4] = Math.min(1, ZA[7]) * 65535; for (let k = 0; k < 3; k++) ZK[i * 4 + 1 + k] = ZA[9 + k] * 65535; for (let k = 0; k < 4; k++) ZM[i * 4 + k] = ZA[12 + k] * 255; sfeer[i * 4 + 2] = Math.min(1, ZA[8]) * 255 } }
  const telling = {}; for (let i = 0; i < nv; i++) telling[S[i * 3]] = (telling[S[i * 3]] || 0) + 1;
  // per punt de drie sterkste materialen; driehoeken op een kleurgrens krijgen eigen punten zodat de grens strak valt
  const col = new Float32Array(nv * 3), aM = new Float32Array(nv * 4), mid = new Uint16Array(nv), cache = {}, M3 = new Int32Array(nv * 3).fill(-1), mg = (w, q) => cache[w * 16 + q] ??= matId(q ? (sw[w].chips > 1 ? STIP : CHIPS)[q - 1] : sw[w].hex, sw[w].m), stipV = {}, rgrp = new Int32Array(nv), zg = {}, zgN = w => sw[w]?.zacht ? zg[sw[w].m.join()] ??= -1 - Object.keys(zg).length : 0;
  for (let i = 0; i < nv; i++) { const a = i * 3, l = hyp(N[a], N[a + 1], N[a + 2]) || 1; N[a] /= l; N[a + 1] /= l; N[a + 2] /= l; const s = sw[S[a]] ? S[a] : 0; for (let k = 0; k < 3; k++) M3[a + k] = SS[a + k] > -255 || !k ? mg(sw[S[a + k]] ? S[a + k] : 0, 0) : -1;
    if (sw[s].chips && SS[a] > 40) { const q = (sw[s].chips > 1 ? stipV[sw[s].m[2]] ??= stippen(p, org, cell, sw[s].m[2], V, nv, sw) : chip)(V[a], V[a + 1], V[a + 2]); if (q >= 0 && CHD < 90) { const o = mg(s, q + 1), t = mg(s, 0); M3[a] = CHD < 0 ? o : t; M3[a + 1] = CHD < 0 ? t : o; SS[a] = Math.abs(CHD); SS[a + 1] = -SS[a]; M3[a + 2] = -1 } }
    const L = K.mats[M3[a]].lin, zi = zgN(s); mid[i] = M3[a]; rgrp[i] = zi || M3[a]; col[a] = L[0]; col[a + 1] = L[1]; col[a + 2] = L[2];
    if (zi && M3[a + 1] >= 0 && zgN(S[a + 1]) == zi && SS[a] < 64) { const B = K.mats[M3[a + 1]].lin, w = .5 - Math.max(0, SS[a]) / 128; for (let k = 0; k < 3; k++) col[a + k] += (B[k] - col[a + k]) * w } // 64 = halve kleurstap
    aM.set(sw[s].m, i * 4) }
  const ran = []; for (let t = 0; t < nq * 2; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; if (rgrp[a] != rgrp[b] || rgrp[a] != rgrp[c]) ran.push(t) }
  const ne = ran.length * 3, nt = nv + ne, rP = new Float32Array(nt * 3), i4 = () => new Int16Array(nt * 4), u4 = x => new Uint16Array(x ? nt * 4 : 0), rN = i4(), rC = u4(1), rM = i4(), k1 = u4(ne), k2 = u4(ne), m1 = new Int16Array(ne ? nt * 4 : 0), m2 = new Int16Array(ne ? nt * 4 : 0), sc = new Int16Array(ne ? nt * 4 : 0), sf = new Uint8Array(nt * 4), zk = new Uint16Array(ZK ? nt * 4 : 0), zm = new Uint8Array(ZK ? nt * 4 : 0), rI = nt < 65536 ? Uint16Array.from(I) : I.slice(); let e_ = nv; rP.set(V); sf.set(sfeer); if (ZK) { zk.set(ZK); zm.set(ZM) }
  for (let i = 0; i < nv; i++) { const a = i * 3, b = i * 4; for (let k = 0; k < 3; k++) { rN[b + k] = N[a + k] * 32767; rC[b + k] = col[a + k] * 65535 } rC[b + 3] = 65535; for (let k = 0; k < 4; k++) rM[b + k] = aM[b + k] * 256 }
  if (ne) { for (const t of ran) { const v = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]], L = [...new Set(v.map(i => mid[i]))]; for (let j = 0; j < 3; j++) { const i = v[j], o = e_ * 4; rC[o + 3] = 65535; sf[o] = sfeer[i * 4]; sf[o + 1] = sfeer[i * 4 + 1]; if (ZK) { sf[o + 2] = sfeer[i * 4 + 2]; for (let k = 0; k < 4; k++) { zk[o + k] = ZK[i * 4 + k]; zm[o + k] = ZM[i * 4 + k] } } for (let k = 0; k < 3; k++) { rP[e_ * 3 + k] = V[i * 3 + k]; rN[o + k] = N[i * 3 + k] * 32767; rC[o + k] = K.mats[L[0]].lin[k] * 65535; k1[o + k] = K.mats[L[1]].lin[k] * 65535; k2[o + k] = K.mats[L[2] ?? L[1]].lin[k] * 65535; let q = -300; if (k < L.length) for (let z = 0; z < 3; z++) if (M3[i * 3 + z] == L[k]) { q = SS[i * 3 + z]; break } sc[o + k] = Math.max(-300, Math.min(300, q)) * 64 } for (let k = 0; k < 4; k++) { rM[o + k] = K.mats[L[0]].m[k] * 256; m1[o + k] = K.mats[L[1]].m[k] * 256; m2[o + k] = K.mats[L[2] ?? L[1]].m[k] * 256 } rI[t * 3 + j] = e_++ } } }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < V.length; i++) { const a = i % 3; if (V[i] < lo[a]) lo[a] = V[i]; if (V[i] > hi[a]) hi[a] = V[i] }
  return { V, N, Q, I, mid, nv, nq, lo, hi, telling, huid, r: { P: rP, N: rN, C: rC, M: rM, k1, k2, m1, m2, sc, sf, zk, zm, I: rI, grens: ne > 0 } };
}

// ---------- net verfijnen waar het sterk bolt, zoals subdivision in Blender ----------
// Een dunne vinger is maar een paar cellen breed en krijgt anders een hoekige rand als je inzoomt. Of een kant een extra punt krijgt en waar dat komt, hangt alleen af van haar twee uiteinden: zo past het altijd aan de tegel ernaast en is er nooit een kier.
const VERFIJN = .03, NETR = ['P', 'N', 'C', 'M', 'k1', 'k2', 'm1', 'm2', 'sc', 'sf', 'zk', 'zm']; // zoveel cel mag een rechte kant naast de echte bolling liggen
function verfijn(r, cell = K.cell) { // alleen voor het beeld, de export houdt haar vierhoeken
  for (let keer = 0; keer < 2; keer++) {
    const P = r.P, N = r.N, I = r.I, nv = P.length / 3, M = new Map(), van = [], schuif = [], T = [], grens = VERFIJN * cell * 4 * 32767; let raak = false;
    const mid = (a, b) => { // op een bol steken beide richtingen evenveel uit. Bij een scherpe rand of een vlak stuk doet één van de twee dat niet: daar blijft het recht
      const A = a * 3, B = b * 3, n = a * 4, m = b * 4, x = P[B] - P[A], y = P[B + 1] - P[A + 1], z = P[B + 2] - P[A + 2], u = x * N[n] + y * N[n + 1] + z * N[n + 2], v = -(x * N[m] + y * N[m + 1] + z * N[m + 2]); if (u < 0 != v < 0) return -1; const w = Math.abs(u) < Math.abs(v) ? u : v; if (Math.abs(w) < grens) return -1;
      const k = a < b ? a * nv + b : b * nv + a; let i = M.get(k); if (i === undefined) { M.set(k, i = nv + schuif.length); van.push(a, b); schuif.push(w / 32767 / 8 / 32767) } return i };
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2], d = mid(a, b), e = mid(b, c), f = mid(c, a), n = (d >= 0) + (e >= 0) + (f >= 0); if (!n) { T.push(a, b, c); continue } raak = true;
      if (n == 3) T.push(a, d, f, d, b, e, f, e, c, d, e, f); else if (n == 1) d >= 0 ? T.push(a, d, c, d, b, c) : e >= 0 ? T.push(b, e, a, e, c, a) : T.push(c, f, b, f, a, b); else d < 0 ? T.push(e, c, f, a, b, e, a, e, f) : e < 0 ? T.push(f, a, d, b, c, f, b, f, d) : T.push(d, b, e, c, a, d, c, d, e) }
    if (!raak) return r; const nt = nv + schuif.length; r = { ...r, I: nt < 65536 ? Uint16Array.from(T) : Uint32Array.from(T) };
    for (const k of NETR) { const A = r[k]; if (!A.length) continue; const s = A.length / nv, B = r[k] = new A.constructor(nt * s); B.set(A); for (let i = 0, o = nv * s; i < van.length; i += 2) for (let q = 0, a = van[i] * s, b = van[i + 1] * s; q < s; q++, o++) B[o] = (A[a + q] + A[b + q]) / 2 }
    schuif.forEach((w, i) => { const a = van[i * 2] * 4, b = van[i * 2 + 1] * 4, o = nv + i, n = [0, 1, 2].map(k => N[a + k] + N[b + k]), l = hyp(...n) || 1; for (let k = 0; k < 3; k++) { r.P[o * 3 + k] -= w * n[k]; r.N[o * 4 + k] = n[k] / l * 32767 } });
  } return r;
}

// ---------- kijken waar je het model raakt ----------
function sample(p, x, y, z) { // wereldpunt, trilineair
  const q = 1 / K.cell, X = x * q - p.o[0], Y = y * q - p.o[1], Z = z * q - p.o[2], i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z), [a, b, c] = p.n; if (i < 0 || j < 0 || k < 0 || i > a - 2 || j > b - 2 || k > c - 2) return band();
  const u = X - i, v = Y - j, w = Z - k, s = a * b, n = (k * b + j) * a + i, f = p.f, l = (p, q, t) => p + (q - p) * t;
  return l(l(l(f[n], f[n + 1], u), l(f[n + a], f[n + a + 1], u), v), l(l(f[n + s], f[n + s + 1], u), l(f[n + s + a], f[n + s + a + 1], u), v), w);
}
function xform(p, M, s, c, S = [1, 1, 1]) { // draai (M, kolommen) en schaal rond punt c; S rekt per as
  const cell = K.cell, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], ap = v => [0, 1, 2].map(i => (M[0][i] * v[0] + M[1][i] * v[1] + M[2][i] * v[2]) * s * S[i] + c[i]), sm = s * Math.min(1, ...S);
  for (let k = 0; k < 8; k++) { const q = ap([0, 1, 2].map(a => (p.o[a] + (k >> a & 1) * (p.n[a] - 1)) * cell - c[a])); q.forEach((v, a) => { lo[a] = Math.min(lo[a], v); hi[a] = Math.max(hi[a], v) }) }
  const o = lo.map(v => Math.floor(v / cell) - 1), n = hi.map((v, a) => Math.ceil(v / cell) + 2 - o[a]), N = n[0] * n[1] * n[2]; if (N > 3e7) throw teGroot(Math.cbrt(N / 3e7)); const f = new Float32Array(N), C = new Uint8Array(N), C2 = new Uint8Array(N), CM = new Uint8Array(N).fill(255), B = band(), r = { o, n, f, c: C, c2: C2, cm: CM, mg: p.mg * Math.min(1, sm), laag: p.laag }; if (p.vk) { r.vk = new Uint32Array(N); r.vm = new Uint32Array(N) } let i = 0;
  const [A, D, G] = M.map((m, a) => { const k = m.map((v, i) => v / (s * S[i])); return [...k, c[a] / cell - p.o[a] - k.reduce((t, v, i) => t + v * c[i] / cell, 0)] }), F = p.f, [a, b, e] = p.n, sl = a * b; // van een cel hier naar de plek in het oude raster, zonder tussenlijstjes: dit loopt voor miljoenen cellen
  for (let z = o[2]; z < o[2] + n[2]; z++) for (let y = o[1]; y < o[1] + n[1]; y++) { const X0 = A[1] * y + A[2] * z + A[3], Y0 = D[1] * y + D[2] * z + D[3], Z0 = G[1] * y + G[2] * z + G[3]; for (let x = o[0]; x < o[0] + n[0]; x++, i++) { const X = A[0] * x + X0, Y = D[0] * x + Y0, Z = G[0] * x + Z0, k = Math.floor(X), l = Math.floor(Y), m = Math.floor(Z); if (k < 0 || l < 0 || m < 0 || k > a - 2 || l > b - 2 || m > e - 2) { f[i] = B * Math.min(1, sm); continue }
    const u = X - k, w = Y - l, h = (m * b + l) * a + k, a0 = F[h], a1 = F[h + 1], b0 = F[h + a], b1 = F[h + a + 1], c0 = F[h + sl], c1 = F[h + sl + 1], d0 = F[h + sl + a], d1 = F[h + sl + a + 1], p0 = a0 + (a1 - a0) * u, p1 = c0 + (c1 - c0) * u, q0 = p0 + (b0 + (b1 - b0) * u - p0) * w, q1 = p1 + (d0 + (d1 - d0) * u - p1) * w, v = q0 + (q1 - q0) * (Z - m); f[i] = Math.max(-B, Math.min(B, v * sm));
    if (v < B) { labels(p, X, Y, Z); C[i] = LL[0]; C2[i] = LS_[1] > -255 ? LL[1] : LL[0]; CM[i] = Math.max(0, Math.min(255, (LS_[0] - Math.max(LS_[1], -LS_[0])) / 2 * sm)); if (p.vk && zachtOp(p, X, Y, Z)) schrijfZ(r, i, ZA) } } }
  return r;
}
function grover(p, naar) { // hetzelfde deel op een raster met cellen van maat naar; K.cell is nog de oude maat
  const van = K.cell, r = naar / van, B = band(), B2 = Math.fround(16 * naar), ver = Math.min(B * .97, B2), m = 17 * naar, /* alleen waar iets zit: een vak kan veel groter zijn dan zijn vorm */ o = p.o.map((v, a) => Math.max(Math.floor(v / r) - 1, Math.floor(((p.lo?.[a] ?? -1e9) - m) / naar))), n = p.n.map((v, a) => Math.min(Math.ceil((p.o[a] + v) / r) + 2, Math.ceil(((p.hi?.[a] ?? 1e9) + m) / naar) + 1) - o[a]), N = n[0] * n[1] * n[2], f = new Float32Array(N).fill(B2), C = new Uint8Array(N), C2 = new Uint8Array(N), CM = new Uint8Array(N).fill(255), U = { o, n, f, c: C, c2: C2, cm: CM, mg: p.mg, laag: p.laag }; if (p.vk) { U.vk = new Uint32Array(N); U.vm = new Uint32Array(N) } let i = 0;
  for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, i++) { const X = (o[0] + x) * r, Y = (o[1] + y) * r, Z = (o[2] + z) * r, v = sample(p, X * van, Y * van, Z * van); f[i] = v > ver ? B2 : v < -ver ? -B2 : v; if (v < B) { labels(p, X - p.o[0], Y - p.o[1], Z - p.o[2]); C[i] = LL[0]; C2[i] = LS_[1] > -255 ? LL[1] : LL[0]; CM[i] = Math.max(0, Math.min(255, (LS_[0] - Math.max(LS_[1], -LS_[0])) / 2 / r)); if (p.vk && zachtOp(p, X - p.o[0], Y - p.o[1], Z - p.o[2])) schrijfZ(U, i, ZA) } }
  return U;
}
// ---------- kanten: tekenen gebeurt altijd plat, daarna kantelt het deel naar de kant waar je op tekent ----------
// R = naar rechts op het scherm, U = naar boven, N = naar de kijker; telkens [as, richting]
const KANT = { voor: { R: [0, 1], U: [1, 1], N: [2, 1] }, achter: { R: [0, -1], U: [1, 1], N: [2, -1] }, rechts: { R: [2, -1], U: [1, 1], N: [0, 1] }, links: { R: [2, 1], U: [1, 1], N: [0, -1] }, boven: { R: [0, 1], U: [2, -1], N: [1, 1] }, onder: { R: [0, 1], U: [2, 1], N: [1, -1] } };
const vecK = (k, v) => { const K_ = KANT[k], r = [0, 0, 0]; ['R', 'U', 'N'].forEach((q, i) => { r[K_[q][0]] = K_[q][1] * v[i] }); return r }, naarK = (k, w) => { const K_ = KANT[k]; return ['R', 'U', 'N'].map(q => w[K_[q][0]] * K_[q][1]) }; // van kant naar wereld en terug
function kantel(p, as, V = velden(p)) { // as = voor elke as van p: [nieuwe as, richting]
  const o = [0, 0, 0], n = [0, 0, 0]; as.forEach(([a, s], v) => { n[a] = p.n[v]; o[a] = s > 0 ? p.o[v] : -(p.o[v] + p.n[v] - 1) }); const st = [1, n[0], n[0] * n[1]]; let b0 = 0; const d = as.map(([a, s], v) => { if (s < 0) b0 += (p.n[v] - 1) * st[a]; return s * st[a] }), r = { ...p, o, n };
  for (const k of V) { const A = p[k], B = r[k] = new A.constructor(A.length); let i = 0; for (let z = 0, bz = b0; z < p.n[2]; z++, bz += d[2]) for (let y = 0, by = bz; y < p.n[1]; y++, by += d[1]) for (let x = 0, bx = by; x < p.n[0]; x++, bx += d[0]) B[bx] = A[i++] } return r;
}
const naarWereld = (p, k, v) => k == 'voor' ? p : kantel(p, [KANT[k].R, KANT[k].U, KANT[k].N], v), naarKant = (p, k, v) => { if (k == 'voor') return p; const K_ = KANT[k], as = []; [K_.R, K_.U, K_.N].forEach(([a, s], i) => { as[a] = [i, s] }); return kantel(p, as, v) };
function hoogteVan(p, k) { // hoogste punt van deel p per rastercel, gezien vanaf kant k
  if (k == 'voor') return { h: p.hm, o: [p.o[0], p.o[1]], n: [p.n[0], p.n[1]] }; const K_ = KANT[k], [ar, sr] = K_.R, [au, su] = K_.U, [an, sn] = K_.N, st = [1, p.n[0], p.n[0] * p.n[1]], N = [p.n[ar], p.n[au]], D = p.n[an], O = [sr > 0 ? p.o[ar] : -(p.o[ar] + N[0] - 1), su > 0 ? p.o[au] : -(p.o[au] + N[1] - 1)], on = sn > 0 ? p.o[an] : -(p.o[an] + D - 1), h = new Float32Array(N[0] * N[1]).fill(-1e9), f = p.f, dn = -sn * st[an];
  for (let j = 0, q = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++, q++) { let a = (sr > 0 ? i : N[0] - 1 - i) * st[ar] + (su > 0 ? j : N[1] - 1 - j) * st[au] + (sn > 0 ? D - 1 : 0) * st[an]; for (let z = D - 1; z >= 0; z--, a += dn) if (f[a] < 0) { const b = z < D - 1 ? f[a - dn] : 1; h[q] = (on + z + f[a] / (f[a] - b)) * K.cell; break } } return { h, o: O, n: N };
}
const RANDEN = b => BR[b].band || (BR[b].tint == 'juweel' ? [[.12, 1]] : []);
const metRang = (b, L, z) => { const R = RANDEN(b), J = BR[b].tint == 'juweel'; return R.length ? [...(BR[b].trap ? L.slice(0, 1) : L).map((c, i) => z(c, J && i > 1 ? 200 : 99)), ...R.map(([, n], i) => z(L[n], i + 1)), ...(J ? [z(L[1], 200)] : [])] : L.map(c => z(c)) }; // na de kleuren volgen de randen en, bij stenen, de zetting
const stalen = (b, k, k2, s) => { if (BR[b].eigen) return eigenStalen(b, k, k2, s); const m = eigenMat(b, s), z = c => swatch(c, b, false, m); return b == 'regenboog' ? BOOG.map(z) : BR[b].tint ? metRang(b, TINT[BR[b].tint](k, k2), (c, r) => Array.isArray(c) ? swatch(c[0], b, false, c[1], r) : swatch(c, b, false, m, r)) : BR[b].twee && BR[b].pat ? [z(k), z(k2)] : b == 'sticker' ? [swatch('#0c0c0e', b, 1, 0, 1), swatch('#ffffff', b, 1, 0, 2), swatch(k2, b, false, m, 3), swatch(k, b, false, m, 99)] : b == 'graffiti' ? [swatch(k2, b, 1, 0, 1), swatch(k, b, false, m, 99)] : [z(k)] };
// gewone klei, om eerst te boetseren en later in te kleuren. Elke streek krijgt een eigen staal: de laatste twee bits van rood, groen en blauw verschillen. Dat zie je niet, maar zo kan Vul elke streek apart vinden. shortcut: na 64 streken begint het opnieuw, dan kleuren er twee samen
const klei = nr => swatch('#' + [0xd8, 0xcc, 0xc0].map((v, i) => (v + ((nr || 0) >> 2 * i & 3)).toString(16)).join(''), 'klei', false, [0, .6, .1, 0]);
const streekUit = o => { const b = o.pen; return { brush: b, fill: o.vorm == 'lijn' || BR[b].eigen ? 'lijn' : o.vul, pts: o.pts, loops: o.loops, closed: o.dicht, vast: o.vast, set: o.set, seed: o.seed, stempel: o.stempel, plat: o.plat, sw: stalen(b, o.kleur, o.kleur2, o.set).map(i => o.klei && !BR[b].spuit ? klei(o.kn) : o.als && K.sw[i].hex == o.kleur ? swatch(o.kleur, o.als, false, null, K.sw[i].rang) : i) } }; // als = een ander materiaal op dezelfde vorm

// ---------- exporteren ----------
const enc = new TextEncoder();
function groepen(ms) { const g = {}; ms.forEach((m, mi) => { for (let i = 0; i < m.nq; i++) { const o = i * 4, a = m.mid[m.Q[o]], b = m.mid[m.Q[o + 1]], c = m.mid[m.Q[o + 2]], d = m.mid[m.Q[o + 3]]; const id = a == b || a == c || a == d ? a : b == c || b == d ? b : c; ((g[mi] ??= {})[id] ??= []).push(i) } }); return g }
const mnaam = id => { const m = K.mats[id]; return 'kneed_' + (m.stijl == 9 || m.stijl == 32 ? 'glas_' : m.stijl == 10 ? 'lak_' : m.metal > .5 ? 'metaal_' : '') + m.hex.slice(1) + '_' + Math.round(m.rough * 100) + (m.nr ? '_' + m.nr : '') };
function toOBJ(ms, naam) {
  const g = groepen(ms), L = ['# Kneed', 'mtllib ' + naam + '.mtl'], used = new Set; let off = 1;
  ms.forEach((m, mi) => { L.push('o deel_' + (mi + 1)); for (let i = 0; i < m.nv; i++) L.push('v ' + m.V[i * 3].toFixed(5) + ' ' + m.V[i * 3 + 1].toFixed(5) + ' ' + m.V[i * 3 + 2].toFixed(5)); L.push('s 1'); for (const id in g[mi]) { used.add(+id); L.push('usemtl ' + mnaam(id)); for (const q of g[mi][id]) { const o = q * 4; L.push('f ' + (m.Q[o] + off) + ' ' + (m.Q[o + 1] + off) + ' ' + (m.Q[o + 2] + off) + ' ' + (m.Q[o + 3] + off)) } } off += m.nv });
  const mtl = [...used].map(id => { const m = K.mats[id], c = m.lin.map(v => v.toFixed(4)).join(' '); return `newmtl ${mnaam(id)}\nKd ${c}\nKs 0.5 0.5 0.5\nNs ${Math.round((1 - m.rough) ** 2 * 1000)}\nPr ${m.rough}\nPm ${m.metal}\nd ${+(1 - (m.dz || 0) * .9).toFixed(3)}\nillum ${m.metal > .5 ? 3 : 2}\n${m.stijl == 16 || m.stijl == 31 ? 'Ke ' + c + '\n' : m.gd ? 'Ke ' + m.lin.map(v => (v * m.gd).toFixed(4)).join(' ') + '\n' : ''}` }).join('\n');
  return { obj: L.join('\n') + '\n', mtl };
}
function toGLB(ms) {
  const g = groepen(ms), bv = [], ac = [], bin = []; let len = 0; const used = [], mi2 = {};
  const put = (arr, target) => { const b = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); bv.push({ buffer: 0, byteOffset: len, byteLength: b.length, target }); bin.push(b); len += b.length; return bv.length - 1 };
  const meshes = ms.map((m, i) => { const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let k = 0; k < m.nv * 3; k++) { const a = k % 3; if (m.V[k] < mn[a]) mn[a] = m.V[k]; if (m.V[k] > mx[a]) mx[a] = m.V[k] }
    const P = ac.push({ bufferView: put(m.V, 34962), componentType: 5126, count: m.nv, type: 'VEC3', min: mn, max: mx }) - 1, N = ac.push({ bufferView: put(m.N, 34962), componentType: 5126, count: m.nv, type: 'VEC3' }) - 1;
    return { name: 'deel_' + (i + 1), primitives: Object.entries(g[i] || {}).map(([id, qs]) => { const I = new Uint32Array(qs.length * 6); qs.forEach((q, k) => I.set(m.I.subarray(q * 6, q * 6 + 6), k * 6)); if (mi2[id] == null) mi2[id] = used.push(+id) - 1; return { attributes: { POSITION: P, NORMAL: N }, indices: ac.push({ bufferView: put(I, 34963), componentType: 5125, count: I.length, type: 'SCALAR' }) - 1, material: mi2[id] } }) } });
  const J = { asset: { version: '2.0', generator: 'Kneed' }, scene: 0, scenes: [{ nodes: meshes.map((_, i) => i) }], nodes: meshes.map((m, i) => ({ mesh: i, name: m.name })), meshes, materials: used.map(id => { const m = K.mats[id]; return { name: mnaam(id), pbrMetallicRoughness: { baseColorFactor: [...m.lin, 1], metallicFactor: m.metal, roughnessFactor: m.rough }, ...(m.stijl == 16 || m.stijl == 31 ? { emissiveFactor: m.lin } : m.gd ? { emissiveFactor: m.lin.map(v => v * m.gd) } : 0), ...(m.stijl == 9 || m.stijl == 32 || m.dz ? { extensions: { KHR_materials_transmission: { transmissionFactor: m.stijl == 9 || m.stijl == 32 ? 1 : m.dz }, KHR_materials_ior: { ior: 1.45 } } } : m.stijl == 10 || m.stijl == 6 || m.lk ? { extensions: { KHR_materials_clearcoat: { clearcoatFactor: m.stijl == 10 || m.stijl == 6 ? 1 : m.lk, clearcoatRoughnessFactor: .05 } } } : {}) } }), extensionsUsed: ['KHR_materials_transmission', 'KHR_materials_ior', 'KHR_materials_clearcoat'], accessors: ac, bufferViews: bv, buffers: [{ byteLength: len }] };
  let j = enc.encode(JSON.stringify(J)); const pj = (4 - j.length % 4) % 4, tot = 12 + 8 + j.length + pj + 8 + len, out = new Uint8Array(tot), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, tot, true); dv.setUint32(12, j.length + pj, true); dv.setUint32(16, 0x4E4F534A, true); out.set(j, 20); out.fill(32, 20 + j.length, 20 + j.length + pj); let o = 20 + j.length + pj; dv.setUint32(o, len, true); dv.setUint32(o + 4, 0x004E4942, true); o += 8; for (const b of bin) { out.set(b, o); o += b.length } return out;
}
function toSTL(ms, mm, liggend) { // in millimeter, Z omhoog
  let n = 0, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const m of ms) { n += m.nq * 2; for (let k = 0; k < m.nv * 3; k++) { const a = k % 3; lo[a] = Math.min(lo[a], m.V[k]); hi[a] = Math.max(hi[a], m.V[k]) } }
  const s = mm / Math.max(...hi.map((v, a) => v - lo[a])), out = new ArrayBuffer(84 + n * 50), dv = new DataView(out); dv.setUint32(80, n, true); let o = 84;
  const P = (m, i) => { const x = (m.V[i * 3] - lo[0]) * s, y = (m.V[i * 3 + 1] - lo[1]) * s, z = (m.V[i * 3 + 2] - lo[2]) * s; return liggend ? [x, y, z] : [x, (hi[2] - lo[2]) * s - z, y] };
  for (const m of ms) for (let t = 0; t < m.nq * 2; t++) { const a = P(m, m.I[t * 3]), b = P(m, m.I[t * 3 + 1]), c = P(m, m.I[t * 3 + 2]), u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]); let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = hyp(...N) || 1; for (const q of [N.map(v => v / l), a, b, c]) for (const v of q) { dv.setFloat32(o, v, true); o += 4 } o += 2 }
  return { data: new Uint8Array(out), maat: hi.map((v, a) => (v - lo[a]) * s) };
}
function zip(files) {
  const T = zip.t ??= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0 }), parts = [], cen = []; let off = 0;
  for (const [name, data] of files) { const d = typeof data == 'string' ? enc.encode(data) : data, nm = enc.encode(name); let c = -1; for (let i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 255] ^ c >>> 8; c = ~c >>> 0;
    const h = (sig, ex) => { const b = new Uint8Array((ex ? 46 : 30) + nm.length), v = new DataView(b.buffer); v.setUint32(0, sig, true); let o = 4; if (ex) { v.setUint16(o, 20, true); o += 2 } v.setUint16(o, 20, true); v.setUint16(o + 2, 2048, true); v.setUint16(o + 8, 33, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, nm.length, true); if (ex) v.setUint32(42, off, true); b.set(nm, ex ? 46 : 30); return b };
    cen.push(h(0x02014b50, 1)); const l = h(0x04034b50); parts.push(l, d); off += l.length + d.length }
  const cl = cen.reduce((a, b) => a + b.length, 0), e = new Uint8Array(22), v = new DataView(e.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, cl, true); v.setUint32(16, off, true); return new Blob([...parts, ...cen, e]);
}
async function toPDF(pages) { // pagina's: { w, h (mm), canvas }
  const out = [], pos = []; let len = 0; const add = x => { const b = typeof x == 'string' ? enc.encode(x) : x; out.push(b); len += b.length }, obj = (n, s) => { pos[n] = len; add(n + ' 0 obj\n'); (Array.isArray(s) ? s : [s]).forEach(add); add('\nendobj\n') };
  add('%PDF-1.4\n'); const kids = pages.map((_, i) => (3 + i * 3) + ' 0 R').join(' '); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${kids}]>>`);
  for (let i = 0; i < pages.length; i++) { const p = pages[i], n = 3 + i * 3, W = (p.w * 72 / 25.4).toFixed(3), H = (p.h * 72 / 25.4).toFixed(3), j = new Uint8Array(await (await new Promise(r => p.canvas.toBlob(r, 'image/jpeg', .93))).arrayBuffer()), c = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${n + 1} 0 R/Resources<</XObject<</I ${n + 2} 0 R>>>>>>`); obj(n + 1, `<</Length ${c.length}>>stream\n${c}\nendstream`); obj(n + 2, [`<</Type/XObject/Subtype/Image/Width ${p.canvas.width}/Height ${p.canvas.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`, j, '\nendstream']) }
  const x = len; add(`xref\n0 ${pos.length}\n0000000000 65535 f \n` + pos.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${pos.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(out, { type: 'application/pdf' });
}

// ---------- rusten ----------
// Van een figuur waar je niet aan werkt bewaar ik alleen de blokjes waar iets gebeurt; een blokje dat overal hetzelfde is, wordt één getal.
// Leest iets de getallen toch, dan pakt het deel zichzelf uit. De rest van de motor merkt er niets van.
const RB = 8, blokken = ([a, b, c], fn) => { for (let z = 0, k = 0; z < c; z += RB) for (let y = 0; y < b; y += RB) for (let x = 0; x < a; x += RB) fn(k++, (z * b + y) * a + x, Math.min(RB, a - x), Math.min(RB, b - y), Math.min(RB, c - z)) };
function rusten(P) { // P = alle delen die dezelfde getallen delen, ook die in terug en opnieuw
  const p = P[0], V = velden(p), [a, b] = p.n, ab = a * b, B = band(), q = new Int16Array(p.f.length); for (let i = 0; i < q.length; i++) q[i] = Math.round(p.f[i] / B * 32000); const A = V.map(k => k == 'f' ? q : p[k]), vol = new Uint8Array(p.n.reduce((t, v) => t * Math.ceil(v / RB), 1)); let N = 0;
  blokken(p.n, (k, i, w, h, d) => { for (const F of A) { const v = F[i]; for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0, j = i + z * ab + y * a; x < w; x++, j++) if (F[j] != v) { vol[k] = 1; N += w * h * d; return } } });
  const r = { n: p.n, B, V, vol, P, U: {}, D: {}, b: vol.length }; V.forEach((k, e) => { const F = A[e], U = r.U[k] = new F.constructor(vol.length), D = r.D[k] = new F.constructor(N); let t = 0; blokken(p.n, (k, i, w, h, d) => { if (!vol[k]) { U[k] = F[i]; return } for (let z = 0; z < d; z++) for (let y = 0; y < h; y++, t += w) { const j = i + z * ab + y * a; D.set(F.subarray(j, j + w), t) } }); r.b += U.byteLength + D.byteLength });
  for (const q of P) { for (const k of V) Object.defineProperty(q, k, { configurable: true, enumerable: true, get() { wakker(r); return q[k] }, set(v) { wakker(r); q[k] = v } }); Object.defineProperty(q, 'rust', { configurable: true, value: r }) } return r;
}
function wakker(r, kijk) { // kijk = geef de getallen, maar laat het deel rusten
  const [a, b, c] = r.n, ab = a * b, A = {}; for (const k of r.V) { const U = r.U[k], D = r.D[k], F = new D.constructor(ab * c); let t = 0; blokken(r.n, (k, i, w, h, d) => { const u = U[k], v = r.vol[k]; if (!v && !u) return; for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) { const j = i + z * ab + y * a; if (v) { F.set(D.subarray(t, t + w), j); t += w } else F.fill(u, j, j + w) } }); A[k] = F } if (kijk) return A;
  const f = new Float32Array(A.f.length); for (let i = 0; i < f.length; i++) f[i] = A.f[i] / 32000 * r.B; A.f = f; for (const q of r.P) { delete q.rust; for (const k of r.V) Object.defineProperty(q, k, { configurable: true, enumerable: true, writable: true, value: A[k] }) }
}

// ---------- bewaren ----------
async function pack(parts, extra, rec) {
  // elk deel is een eigen gzip en die blijft bewaard zolang het deel niet verandert. Zo kost bewaren bij tien figuren evenveel als bij één
  const B = band(), kop = { kneed: 3, cell: K.cell, sw: K.sw, extra, rec, parts: parts.map(p => ({ o: p.o, n: p.n, mg: p.mg, laag: p.laag, bron: p.bron || undefined, uit: p.uit || undefined, vloei: (p.rust ? p.rust.D : p).vk ? 1 : undefined })) }; let J = JSON.stringify(kop); const pen = [...new Set(J.match(/"e:[0-9a-z]+"/g))].map(k => STEMPELS.get(k.slice(1, -1))).filter(Boolean); if (pen.length) J = JSON.stringify({ ...kop, pen: pen.map(penKop) }); // eigen penselen die in deze tekening zitten gaan mee, anders kan een ander ze niet openen
  const klaar = parts.map(p => { let z = GZ.get(p); if (z) return z; const s = p.rust ? wakker(p.rust, true) : p; let q = s.f; if (!p.rust) { q = new Int16Array(p.f.length); for (let i = 0; i < q.length; i++) q[i] = Math.round(p.f[i] / B * 32000) } z = gz(new Blob([q, s.c, s.c2, s.cm, ...s.vk ? [s.vk, s.vm] : []])); GZ.set(p, z); return z }); // het kopiëren gebeurt meteen, want een volgende streek mag het deel veranderen
  const D = await Promise.all([gz(new Blob([J])), ...klaar, ...pen.map(E => penGz(E))]); return new Blob([new Uint32Array([KN3, D.length, ...D.map(b => b.size)]), ...D]);
}
const KN3 = 0x334e4b, GZ = new WeakMap(), gz = b => new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob(), ungz = async b => new Uint8Array(await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
async function unpack(blob) {
  let u, H, o = 0, stuk = null; const kop = new Uint32Array(await blob.slice(0, 8).arrayBuffer()); if (kop[0] == KN3) { if (kop[1] > 1e5) throw Error('onbekend'); const maat = new Uint32Array(await blob.slice(8, 8 + kop[1] * 4).arrayBuffer()); let van = 8 + kop[1] * 4; stuk = []; for (const m of maat) stuk.push(await ungz(blob.slice(van, van += m))); H = JSON.parse(new TextDecoder().decode(stuk[0])) }
  else { u = await ungz(blob); const hl = new Uint32Array(u.slice(0, 4).buffer)[0]; H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl))); o = 4 + hl } if (H.kneed != (stuk ? 3 : 2)) throw Error('onbekend');
  K.cell = H.cell; const map = H.sw.map(s => swatch(/^#[0-9a-f]{6}$/i.test(s.hex) ? s.hex : '#888888', BR[s.br] ? s.br : 'klei', s.plat, s.m, +s.rang || 0)); const B = band();
  return { pennen: stuk ? (H.pen || []).map((q, i) => { try { return penUit(q, stuk[H.parts.length + 1 + i]) } catch { return null } }).filter(Boolean) : [], extra: H.extra, rec: H.rec, parts: H.parts.map((p, i) => { if (stuk) { u = stuk[i + 1]; stuk[i + 1] = null; o = 0 } const N = p.n[0] * p.n[1] * p.n[2], q = new Int16Array(u.slice(o, o + N * 2).buffer), f = new Float32Array(N); for (let i = 0; i < N; i++) f[i] = q[i] / 32000 * B; o += N * 2; const [c, c2, cm] = [0, 1, 2].map(() => { const a = u.slice(o, o + N); o += N; return a }); for (let i = 0; i < N; i++) { c[i] = map[c[i]] ?? 0; c2[i] = map[c2[i]] ?? 0 } const Z = {}; if (p.vloei) for (const k of ['vk', 'vm']) { Z[k] = new Uint32Array(u.slice(o, o + N * 4).buffer); o += N * 4 } return { ...Z, o: p.o, n: p.n, f, c, c2, cm, mg: p.mg || 13 * K.cell, laag: p.laag || 1, bron: p.bron, uit: p.uit ? 1 : 0 } }) };
}
// ---------- HDRI: een foto rondom met echte lichtsterktes (.hdr) ----------
// Geeft een beeld van 2:1 met sterktes van 0 tot 16 (log2(1+4c)/log2(65) in 8 bits) plus de sterkste lamp: richting z, kleur k, sterkte i.
function leesHdr(buf) {
  const b = new Uint8Array(buf); let p = 0; const regel = () => { let s = ''; while (p < b.length && b[p] != 10) s += String.fromCharCode(b[p++]); p++; return s.trim() };
  if (!regel().startsWith('#?')) throw Error('geen hdr'); while (regel()) if (p >= b.length) throw Error('geen hdr'); const m = /^-Y (\d+) \+X (\d+)$/.exec(regel()); if (!m) throw Error('andere stand');
  const h = +m[1], w = +m[2], W = w >= 2048 ? 2048 : w >= 1024 ? 1024 : w >= 512 ? 512 : 64, H = W / 2; if (w < W || h < H || w * h > 1.4e8) throw Error('maat');
  const S = new Float32Array(W * H * 3), N = new Uint16Array(W * H), L = new Uint8Array(w * 4), M = Float64Array.from({ length: 256 }, (_, e) => e ? 2 ** (e - 136) : 0);
  for (let y = 0; y < h; y++) {
    if (b[p] == 2 && b[p + 1] == 2 && (b[p + 2] << 8 | b[p + 3]) == w) { p += 4; for (let c = 0; c < 4; c++) for (let x = 0; x < w;) { let n = b[p++]; if (!n) throw Error('stuk'); if (n > 128) { const v = b[p++]; for (n -= 128; n--;) L[x++ * 4 + c] = v } else while (n--) L[x++ * 4 + c] = b[p++] } }
    else { if (p + w * 4 > b.length) throw Error('stuk'); L.set(b.subarray(p, p += w * 4)) }
    const Y = (y * H / h | 0) * W; for (let x = 0; x < w; x++) { const f = M[L[x * 4 + 3]], i = Y + (x * W / w | 0); S[i * 3] += L[x * 4] * f; S[i * 3 + 1] += L[x * 4 + 1] * f; S[i * 3 + 2] += L[x * 4 + 2] * f; N[i]++ }
  }
  for (let i = 0; i < N.length; i++) for (let c = 0; c < 3; c++) S[i * 3 + c] /= N[i];
  return meetLicht(S, W, H);
}
function meetLicht(S, W, H) { // S = drie sterktes per beeldpunt
  const lum = i => .2126 * S[i * 3] + .7152 * S[i * 3 + 1] + .0722 * S[i * 3 + 2], P = Math.PI, kant = (x, y) => { const u = ((x + .5) / W - .5) * 2 * P, v = (.5 - (y + .5) / H) * P; return [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)] }, dO = y => 2 * P / W * P / H * Math.cos((.5 - (y + .5) / H) * P);
  const proef = Array.from({ length: 5000 }, (_, i) => lum(i * 7919 % (W * H))).sort((a, q) => a - q).slice(0, 4900), dr = 4 * proef.reduce((a, q) => a + q, 0) / proef.length || 1e-6; // alles boven dr hoort bij een lamp
  const G = new Float64Array(64 * 16); for (let y = 0; y < H / 2; y++) for (let x = 0; x < W; x++) G[(y * 32 / H | 0) * 64 + (x * 64 / W | 0)] += lum(y * W + x) * dO(y); let top = 0; for (let i = 1; i < G.length; i++) if (G[i] > G[top]) top = i;
  let z = kant((top % 64 + .5) * W / 64, ((top >> 6) + .5) * H / 32), E; const c15 = Math.cos(P / 12);
  for (let keer = 0; keer < 3; keer++) { const q = [0, 0, 0]; E = [0, 0, 0]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, l = lum(i); if (l <= dr) continue; const d = kant(x, y); if (d[0] * z[0] + d[1] * z[1] + d[2] * z[2] < c15) continue; const g = (1 - dr / l) * dO(y); for (let c = 0; c < 3; c++) { q[c] += d[c] * l * g; E[c] += S[i * 3 + c] * g } } const l = Math.hypot(...q); if (!l) break; z = q.map(v => v / l) }
  let amb = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) amb += Math.min(lum(y * W + x), dr) * dO(y) / 4 / P;
  const top3 = Math.max(...E), I = top3 / P, maat = .42 / (amb || 1), px = new Uint8ClampedArray(W * H * 4); // zelfde helderheid voor elke foto
  for (let i = 0; i < W * H; i++) { for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.log2(1 + 4 * maat * S[i * 3 + c]) / Math.log2(65) * 255; px[i * 4 + 3] = 255 }
  const r3 = v => Math.round(v * 1e3) / 1e3; return { w: W, h: H, px, z: z.map(r3), k: E.map(v => r3(top3 ? v / top3 : 1)), i: r3(Math.min(1.5, I * maat)) };
}
if (typeof module != 'undefined') module.exports = { leesHdr, meetLicht, K, NEUTRAAL, BR, BOOG, swatch, stalen, streekUit, buildMaps, raster, snij, merge, cut, grow, touches, mesh, toOBJ, toGLB, toSTL, zip, toPDF, pack, unpack, sample, xform, grover, band, randVanSt, KANT, kantel, naarWereld, naarKant, hoogteVan, vecK, naarK };
