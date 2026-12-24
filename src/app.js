// Kneed, de app: invoer, beeld, bibliotheek en export.
const $ = id => document.getElementById(id), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('kneed.' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('kneed.' + k, JSON.stringify(v)) } catch { } } };
const kalm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- toestand ----------
const T = { modus: 'teken', pen: 'chroom', vul: 'lijn', vorm: 'vrij', stapel: 'samen', spiegel: '', rondom: 6, sculpt: 'trek', plat: false, stempel: 'ster', kleur: {}, kleur2: {}, set: {} };
for (const b in BR) { T.set[b] = { ...BR[b].set, begin: 'rond', einde: 'rond' }; T.kleur[b] = BR[b].kleur; T.kleur2[b] = BR[b].kleur2 || '#ffffff' }
let parts = [], undoS = [], redoS = [], sel = -1, stroke = null, sculpt = null, schuif = null, penGezien = false;
const PAL = ['#16161a', '#ffffff', '#c9ced6', '#e2352b', '#f07c2b', '#f2c230', '#c4d92e', '#2e9e58', '#1f8fd6', '#2338c4', '#8a48c9', '#ec3fc0', '#f3a6c0', '#e2795b', '#8a5a34', '#f3efe6'];

// ---------- beeld ----------
const cv = $('gl'), rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false });
rd.outputEncoding = THREE.sRGBEncoding; rd.setPixelRatio(Math.min(2, devicePixelRatio)); rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; rd.setClearColor(0, 0);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 400), wereld = new THREE.Group(), proef = new THREE.Group(); scene.add(wereld, proef);
const zon = new THREE.DirectionalLight(0xffffff, 1.25); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); Object.assign(zon.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: .5, far: 24 }); zon.shadow.bias = -.0004; zon.shadow.normalBias = .004; zon.shadow.radius = 4; scene.add(zon, zon.target);
const vloer = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .2 })); vloer.receiveShadow = true; scene.add(vloer);
const raster3 = new THREE.GridHelper(8, 32, 0x9a968c, 0xd0ccc3); raster3.material.transparent = true; raster3.material.opacity = .7; scene.add(raster3);
const envRot = { value: new THREE.Matrix3() };
// ---------- decor: achtergrond en weerschijn horen bij elkaar ----------
const DECOR = {
  wit: { n: 'Wit', bg: [['#ffffff', 0], ['#ffffff', 1]], hor: '#23262c', s: .2 },
  studio: { n: 'Studio', bg: [['#cdced3', 0], ['#b4b5bb', 1]], hor: '#1c1d21', s: .22 },
  avond: { n: 'Avond', bg: [['#2f4386', 0], ['#5d7484', .42], ['#a7b95a', 1]], hor: '#16203a', s: .3 },
  olijf: { n: 'Olijf', bg: [['#564a19', 0], ['#75672a', .58], ['#6a5d24', .6], ['#8e7e3f', 1]], hor: '#1d1806', s: .34 },
  snoep: { n: 'Zoet', bg: [['#ffc9dd', 0], ['#ffe7bf', 1]], hor: '#7a3558', s: .2 },
  nacht: { n: 'Nacht', bg: [['#1b1b22', 0], ['#0a0a0d', 1]], hor: '#050507', s: .5 },
};
let decor = DECOR.wit; const meng = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round((v + (q[i] - v) * t) * 255).toString(16).padStart(2, '0')).join('') };
function vulDecor(x, X, Y, W, H) { const g = x.createLinearGradient(0, Y, 0, Y + H); decor.bg.forEach(([c, t]) => g.addColorStop(t, c)); x.fillStyle = g; x.fillRect(X, Y, W, H) }
function omgeving() { // een kleine fotostudio: een gekleurde koepel met felle lampen
  const c = document.createElement('canvas'); c.width = 16; c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512), b = decor.bg, top = b[0][0], ond = b[b.length - 1][0], wit = decor == DECOR.wit;
  (wit ? [[0, '#e9edf2'], [.3, '#c3cad3'], [.46, '#7d8794'], [.5, '#1b1d22'], [.57, '#34363c'], [.76, '#7d7b76'], [1, '#bdb9b0']] : [[0, meng(top, '#ffffff', .3)], [.3, top], [.46, meng(top, '#000000', .25)], [.5, decor.hor], [.56, meng(ond, '#000000', .55)], [.78, meng(ond, '#000000', .12)], [1, ond]]).forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 16, 512);
  const S = new THREE.Scene(), t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const bol = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide })); S.add(bol);
  const lamp = (x, y, z, w, h, k, kleur = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.set(kleur).multiplyScalar(k); m.position.set(x, y, z); m.lookAt(0, 0, 0); S.add(m) };
  lamp(-6, 8, 10, 7, 4.5, 8); lamp(2.5, -2.5, 15, 5, 1.1, 1.3); lamp(9, 5, 6, 1.6, 8, 6); lamp(1, 12, -2, 9, 3, 4); lamp(-12, -1, 3, 1.2, 7, 2.5); lamp(5, -9, 6, 7, 1.4, 1.6, wit ? 0xffffff : new THREE.Color(ond)); lamp(3, 1.5, 14, .9, 5, 0, 0);
  const p = new THREE.PMREMGenerator(rd), e = p.fromScene(S, .012, .1, 60).texture; S.traverse(o => { o.geometry?.dispose(); o.material?.dispose() }); t.dispose(); p.dispose(); return e }
const stof = new THREE.MeshPhysicalMaterial({ vertexColors: true, envMap: omgeving(), envMapIntensity: .72, metalness: 1, roughness: 1, clearcoat: 1, clearcoatRoughness: .05 });
stof.onBeforeCompile = s => {
  const vv = (t, a, b) => { if (!t.includes(a)) console.error('schaduwprogramma mist: ' + a.slice(0, 40)); return t.replace(a, b) }, C = THREE.ShaderChunk;
  s.uniforms.uEnv = envRot; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;attribute vec3 k1,k2,sc;varying vec4 vM;varying vec3 vP,vK1,vK2,vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vP=position;vK1=k1;vK2=k2;vS=sc;');
  let f = s.fragmentShader; f = vv(f, '#include <common>', `#include <common>
uniform mat3 uEnv;varying vec4 vM;varying vec3 vP,vK1,vK2,vS;
float kh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float kn(vec3 p){p+=100.;vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}
mat3 kr=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
float kw(vec3 p){p+=100.;vec3 b=floor(p-.5);float m=9.;for(int i=0;i<2;i++)for(int j=0;j<2;j++)for(int k=0;k<2;k++){vec3 c=b+vec3(i,j,k);vec3 d=c+.2+.6*vec3(kh(c),kh(c+31.),kh(c+57.))-p;m=min(m,dot(d,d));}return sqrt(m);}
bool is(float s){return abs(vM.w-s)<.5;}
float kg(vec3 p){ // fijn reliëf per materiaal
 if(is(2.)){p=kr*p;float a=kn(p*16.),b=kn(p*vec3(60.,38.,50.)),c=kn(p*120.);return a*.9+smoothstep(.52,.86,b)*-.55+c*.16;}
 if(is(3.)){vec3 q=kr*p;q+=.03*vec3(kn(q*11.),kn(q*11.+7.),kn(q*11.+19.));return kw(q*13.)*1.9+kw(kr*q*31.)*.62+kn(kr*q*95.)*.1;}
 if(is(4.)){vec3 q=kr*p;return kw(q*17.)*.9+kn(kr*q*70.)*.14;}
 if(is(5.)){vec3 q=kr*p;return kn(q*24.)*.8+kn(kr*q*62.)*.55-smoothstep(.62,.8,kn(q*80.))*.6;}
 if(is(8.))return kn(p*150.)*.5+kn(p*90.)*.3;
 p=kr*p;return kn(p*46.)*.6+kn(kr*p*105.)*.4;}`);
  f = vv(f, '#include <envmap_physical_pars_fragment>', vv(vv(C.envmap_physical_pars_fragment, 'vec3 worldNormal = inverseTransformDirection( geometry.normal, viewMatrix );', 'vec3 worldNormal = uEnv*inverseTransformDirection( geometry.normal, viewMatrix );'), 'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', 'reflectVec = uEnv*inverseTransformDirection( reflectVec, viewMatrix );'));
  f = vv(f, '#include <color_fragment>', '#include <color_fragment>\nif(abs(vS.x)+abs(vS.y)+abs(vS.z)>.001){vec3 q=vec3(vS.x-max(vS.y,vS.z),vS.y-max(vS.x,vS.z),vS.z-max(vS.x,vS.y)),f=max(fwidth(vS.x)+fwidth(vS.y),1e-4)*vec3(.6);vec3 g=smoothstep(-f,f,q);g/=max(g.x+g.y+g.z,1e-4);diffuseColor.rgb=diffuseColor.rgb*g.x+vK1*g.y+vK2*g.z;}\nvec3 inktK=diffuseColor.rgb;if(is(1.))diffuseColor.rgb=vec3(.92);float kC=0.,kCR=.05;');
  f = vv(f, '#include <roughnessmap_fragment>', 'float roughnessFactor=vM.y;'); f = vv(f, '#include <metalnessmap_fragment>', 'float metalnessFactor=vM.x;');
  f = vv(f, '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(vM.z>.02){float e=.0035,a=kg(vP);vec3 g=vec3(kg(vP+vec3(e,0,0))-a,kg(vP+vec3(0,e,0))-a,kg(vP+vec3(0,0,e))-a)/e;normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*vM.z*.022);}
float ndv=abs(dot(normal,normalize(vViewPosition)));
if(is(6.)){float n=kn(vP*2.1)*.55+kn(vP*5.)*.15;vec3 ir=.5+.5*cos(6.2832*(vec3(0.,.36,.7)+ndv*1.05+n));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.55+.75*ir),.55+.35*(1.-ndv));kC=1.;}
else if(is(7.)){float n=kn(vP*4.)*.5+kn(vP*11.)*.3+kn(vP*31.)*.2,w=smoothstep(.5,.66,n),q=smoothstep(.62,.72,kn(vP*44.))*smoothstep(.35,.6,n);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.5+vec3(.13,.135,.11),w*.6+q*.4);metalnessFactor=mix(.95,.3,w);roughnessFactor=mix(.3,.6,w)+.12*q;}
else if(is(8.)){roughnessFactor=.3+.25*kn(vP*170.);}
else if(is(10.)){kC=1.;kCR=.03;}
else if(is(9.)){kC=.0;}`);
  f = vv(f, '#include <lights_physical_fragment>', vv(vv(C.lights_physical_fragment, 'material.clearcoat = clearcoat;', 'material.clearcoat = clearcoat*kC;'), 'material.clearcoatRoughness = clearcoatRoughness;', 'material.clearcoatRoughness = kCR;'));
  f = vv(f, '#include <tonemapping_fragment>', `#include <tonemapping_fragment>
gl_FragColor.rgb=mix(gl_FragColor.rgb,1.-exp(-(gl_FragColor.rgb-.75)/.35)*.25-vec3(0.),step(.75,gl_FragColor.rgb));
if(is(1.)){float L=.5+.5*dot(normal,directionalLights[0].direction);L=pow(L,1.25)*(.25+.75*smoothstep(.0,.7,ndv));L=clamp(L*1.08,0.,1.);
 vec3 q=vP*74.;vec3 b=floor(q);float m=9.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 c=b+vec3(i,j,k);vec3 o=c+.5+.42*(vec3(kh(c+100.),kh(c+117.),kh(c+141.))*2.-1.);m=min(m,distance(q,o));}
 float rr=(1.-L)*1.05;float d=smoothstep(rr+.09,rr-.09,m);if(L<.12)d=1.;gl_FragColor.rgb=mix(vec3(.96),inktK,d*step(.03,rr));}
else if(is(8.)){float g=kh(floor(vP*190.)+500.);gl_FragColor.rgb+=vec3(.9,.92,1.)*step(.975,g)*smoothstep(.35,.9,dot(gl_FragColor.rgb,vec3(.33)))*.8;}
else if(is(9.)){vec3 V=normalize(vViewPosition);vec3 c;for(int i=0;i<3;i++){vec3 r=refract(-V,normal,i==0?.76:i==1?.74:.72);r=uEnv*inverseTransformDirection(r,viewMatrix);vec3 t=envMapTexelToLinear(textureCubeUV(envMap,r,.06)).rgb;if(i==0)c.r=t.r;else if(i==1)c.g=t.g;else c.b=t.b;}float fr=1.-ndv;gl_FragColor.rgb=min(c,vec3(1.1))*pow(inktK,vec3(1.+2.2*ndv))*(1.-.82*smoothstep(.3,.95,fr))+reflectedLight.directSpecular+reflectedLight.indirectSpecular*1.2;}
else if(is(-1.)){vec2 h=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/4.2;float L=dot(gl_FragColor.rgb,vec3(.3,.6,.1));float d=length(fract(h)-.5);gl_FragColor.rgb*=1.-.2*smoothstep(.02,-.02,d-.42*(1.-clamp(L,0.,1.)));}`);
  s.fragmentShader = f;
};
function zetDecor(k, eigen_) { decor = eigen_ ? { n: 'Eigen', bg: [[eigen_, 0], [eigen_, 1]], hor: meng(eigen_, '#000000', .8), s: .24 } : DECOR[k] || DECOR.wit; if (/^#ffffff$/i.test(eigen_)) decor = DECOR.wit; stof.envMap?.dispose?.(); stof.envMap = omgeving(); stof.needsUpdate = true; $('doek').style.background = `linear-gradient(${decor.bg.map(([c, t]) => c + ' ' + t * 100 + '%').join(',')})`; vloer.material.opacity = decor.s; $$('#decors button').forEach(b => b.setAttribute('aria-pressed', DECOR[b.dataset.d] == decor)); $('bg').value = decor.bg[0][0]; LS.set('decor', eigen_ ? { e: eigen_ } : { k }); vuil = true }
const rood = new THREE.MeshBasicMaterial({ color: 0xd62020, transparent: true, opacity: .38, depthTest: false });

const V = { t: [0, 0, 0], yaw: 0, pitch: 0, dist: 5.4, d3: 0 }; let doel3 = 0, vuil = true;
const camDir = () => [Math.sin(V.yaw) * Math.cos(V.pitch), Math.sin(V.pitch), Math.cos(V.yaw) * Math.cos(V.pitch)];
function zetCam() {
  const f = Math.exp(Math.log(3) + (Math.log(32) - Math.log(3)) * V.d3), D = V.dist * Math.tan(16 * Math.PI / 180) / Math.tan(f * Math.PI / 360), d = camDir(), w = cv.clientWidth, h = cv.clientHeight;
  cam.fov = f; cam.aspect = w / h; cam.near = Math.max(.05, D - 12); cam.far = D + 24; cam.position.set(V.t[0] + d[0] * D, V.t[1] + d[1] * D, V.t[2] + d[2] * D); cam.lookAt(...V.t); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
function licht() {
  const a = $('laz').value * Math.PI / 180, e = $('lel').value * Math.PI / 180; zon.position.set(Math.cos(a) * Math.cos(e) * 10, Math.sin(a) * Math.cos(e) * 10, Math.sin(e) * 10);
  const r = 125 * Math.PI / 180 - a, c = Math.cos(r), s = Math.sin(r); envRot.value.set(c, -s, 0, s, c, 0, 0, 0, 1); vuil = true;
}
function grenzen() { let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of parts) for (let i = 0, V_ = p.geo.V; i < V_.length; i += 3) for (let a = 0; a < 3; a++) { const v = V_[i + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v } return parts.length ? { lo, hi } : null }
let G_ = null;
function vlakken() {
  G_ = grenzen(); const drie = V.d3 > .5; raster3.visible = drie; vloer.visible = $('schaduw').checked; const y = Math.min(-1, G_ ? G_.lo[1] : 0);
  if (drie) { vloer.rotation.set(-Math.PI / 2, 0, 0); vloer.position.set(0, y - .002, 0); raster3.position.y = y - .006 } else { vloer.rotation.set(0, 0, 0); vloer.position.set(0, 0, -.004) }
  if (schetsM) schetsM.position.z = -1.2; vuil = true;
}
function geom(g) { const b = new THREE.BufferGeometry(), r = g.r, z = (n, a, w) => b.setAttribute(n, new THREE.BufferAttribute(a, w)); z('position', r.P, 3); z('normal', r.N, 3); z('color', r.C, 3); z('aM', r.M, 4); if (r.grens) { z('k1', r.k1, 3); z('k2', r.k2, 3); z('sc', r.sc, 3) } b.setIndex(new THREE.BufferAttribute(r.I, 1)); b.boundingSphere = new THREE.Sphere(new THREE.Vector3, 1e3); return b }
function maakMesh(p) { p.geo = mesh(p); const m = new THREE.Mesh(geom(p.geo), stof); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; p.m = m }
function toon() { for (const c of [...wereld.children]) if (!parts.some(p => p.m == c)) { wereld.remove(c); c.geometry.dispose() } for (const p of parts) { if (!p.geo) maakMesh(p); if (p.m.parent != wereld) wereld.add(p.m) } vlakken(); hernieuw(); bewaarStil() }
function teken() { if (!vuil || window.kneedStil) return; vuil = false; zetCam(); rd.render(scene, cam); assen() }
function lus(nu) { tempo(nu || 0); if (V.d3 != doel3) beweeg(); if (sculpt?.vuil) { sculpt.vuil = false; const p = parts[sculpt.i]; p.m.geometry.dispose(); wereld.remove(p.m); maakMesh(p); wereld.add(p.m); vuil = true } if (stroke?.vuil) proefstreek(); teken(); requestAnimationFrame(lus) }
let zuin = 1, vorige = 0, traag = 0; const PR = Math.min(2, devicePixelRatio);
function tempo(nu) { const d = nu - vorige; vorige = nu; const bezig_ = stroke || sculpt || geb || schuif || anim; if (!bezig_) { if (zuin < 1) { zuin = 1; rd.setPixelRatio(PR); maat() } traag = 0; return } if (d > 42 && d < 2000) { if (++traag > 4 && zuin > .4) { zuin *= .72; traag = 0; rd.setPixelRatio(PR * zuin); maat() } } else traag = Math.max(0, traag - 1) }
function maat() { const r = $('doek').getBoundingClientRect(); if (r.width < 2) return; rd.setSize(r.width, r.height, false); vuil = true }

// spiegellijnen
function assen() {
  const L = [], pr = (x, y) => { const v = new THREE.Vector3(x, y, 0).project(cam); return [(v.x + 1) / 2 * cv.clientWidth, (1 - v.y) / 2 * cv.clientHeight] }; const ln = (a, b) => { const p = pr(...a), q = pr(...b); L.push(`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#1f55c4" stroke-opacity=".5" stroke-dasharray="3 5"/>`) };
  if (T.modus != 'schik') { if (T.spiegel.includes('x')) ln([0, -3], [0, 3]); if (T.spiegel.includes('y')) ln([-3, 0], [3, 0]); if (T.spiegel == 'r') for (let i = 0; i < T.rondom; i++) { const a = i / T.rondom * 6.2832 + 1.5708; ln([0, 0], [Math.cos(a) * 3, Math.sin(a) * 3]) } } $('as').innerHTML = L.join('');
}

// ---------- streken ----------
const kopie = () => { // elke kopie is een 3x3-matrix (kolommen)
  const M = [], n = T.spiegel == 'r' ? T.rondom : 1, sp = T.spiegel == 'xy' ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : T.spiegel == 'x' ? [[1, 1], [-1, 1]] : T.spiegel == 'y' ? [[1, 1], [1, -1]] : [[1, 1]];
  for (let k = 0; k < n; k++) for (const [a, b] of sp) { const c = Math.cos(k / n * 6.283185), s = Math.sin(k / n * 6.283185); M.push([[c * a, s * a, 0], [-s * b, c * b, 0], [0, 0, 1]]) } return M };
const mul = (M, v) => [0, 1, 2].map(i => M[0][i] * v[0] + M[1][i] * v[1] + M[2][i] * v[2]);
const PLAT = { O: [0, 0, 0], R: [1, 0, 0], U: [0, 1, 0], N: [0, 0, 1] };
const stalen = (b, k, k2) => b == 'regenboog' ? BOOG.map(c => swatch(c, b)) : BR[b].twee && BR[b].pat ? [swatch(k, b), swatch(k2, b)] : b == 'sticker' ? [swatch('#0c0c0e', b, 1), swatch('#ffffff', b, 1), swatch(k2, b), swatch(k, b)] : b == 'graffiti' ? [swatch(k2, b, 1), swatch(k, b)] : [swatch(k, b)];
function straal(e) { const r = cv.getBoundingClientRect(), v = new THREE.Vector3((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2, .5).unproject(cam), o = cam.position; const d = [v.x - o.x, v.y - o.y, v.z - o.z], l = Math.hypot(...d); return { o: [o.x, o.y, o.z], d: d.map(q => q / l) } }
function opVlak(s, F) { const dn = F.N[0] * s.d[0] + F.N[1] * s.d[1] + F.N[2] * s.d[2], t = F.N.reduce((a, n, i) => a + n * (F.O[i] - s.o[i]), 0) / dn, p = s.o.map((v, i) => v + s.d[i] * t - F.O[i]); return [p[0] * F.R[0] + p[1] * F.R[1] + p[2] * F.R[2], p[0] * F.U[0] + p[1] * F.U[1] + p[2] * F.U[2]] }
function kader(s, raakt) {
  if (V.d3 < .5) return { ...PLAT }; const d = camDir(), R = [Math.cos(V.yaw), 0, -Math.sin(V.yaw)], U = [d[1] * R[2] - d[2] * R[1], d[2] * R[0] - d[0] * R[2], d[0] * R[1] - d[1] * R[0]]; const h = raakt && pick(parts, s.o, s.d);
  return { O: h ? h.p.map((v, i) => v - (T.stapel == 'samen' ? d[i] * T.set[T.pen].size * .4 : 0)) : V.t.slice(), R, U, N: d };
}
const VORM = {
  lijn: (x, y) => [[0, 0], [x, y]],
  cirkel: (x, y) => { const r = Math.hypot(x, y); return Array.from({ length: 56 }, (_, i) => [Math.cos(i / 56 * 6.2832) * r, Math.sin(i / 56 * 6.2832) * r]) },
  vierkant: (x, y) => { x = Math.abs(x) || .02; y = Math.abs(y) || .02; return [[-x, -y], [x, -y], [x, y], [-x, y]] },
  kruis: (x, y) => { const r = Math.hypot(x, y), b = r * .36, P = [], hk = [[1, 0], [0, 1], [-1, 0], [0, -1]]; for (const [c, s] of hk) for (let i = 0; i <= 10; i++) { const a = (i / 10 - .5) * Math.PI, u = r - b + Math.cos(a) * b, v = Math.sin(a) * b; P.push([u * c - v * s, u * s + v * c]) } return P },
  ster: (x, y) => { const r = Math.hypot(x, y), a0 = Math.atan2(y, x); return Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * .44 : r, a = a0 + i / 10 * 6.2832; return [Math.cos(a) * q, Math.sin(a) * q] }) },
  hart: (x, y) => { const r = Math.hypot(x, y) / 16; return Array.from({ length: 64 }, (_, i) => { const t = i / 64 * 6.2832; return [r * 16 * Math.sin(t) ** 3, r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] }) },
};
function streekUit(o) { const b = o.pen; return { brush: b, fill: o.vorm == 'lijn' ? 'lijn' : o.vul, pts: o.pts, loops: o.loops, closed: o.dicht, vast: o.vast, set: o.set, seed: o.seed, stempel: o.stempel, plat: o.plat, door: o.stapel == 'snij', sw: stalen(b, o.kleur, o.kleur2) } }
function plaatsen(o, F, copies, snel) { // geeft het samengevoegde volume van alle kopieën
  const st = streekUit(o), m = buildMaps(st, K.cell, snel); let P = null; if (o.stapel == 'snij') return { st, m };
  for (const M of copies) { const q = raster(st, m, { O: mul(M, F.O), R: mul(M, F.R), U: mul(M, F.U), N: mul(M, F.N) }); if (q) P = P ? merge(P, q, 0) : q } return P;
}
function voegToe(lijst, o, F, copies) { // pure functie: oude delen in, nieuwe delen uit
  if (o.stapel == 'snij') { const { st, m } = plaatsen(o, F, copies); return lijst.map(p => { let r = p; for (const M of copies) { const q = raster(st, m, { O: mul(M, F.O), R: mul(M, F.R), U: mul(M, F.U), N: mul(M, F.N) }, r); if (q) r = cut(r, q) } return r }).filter(p => p.geo || !leeg(p)) }
  const P = plaatsen(o, F, copies); if (!P) return lijst;
  if (o.stapel == 'druk') return lijst.map(p => cut(p, P)).filter(p => p.geo || !leeg(p));
  if (o.stapel == 'los') return [...lijst, P];
  const raak = lijst.filter(p => touches(p, P)); if (!raak.length) return [...lijst, P]; let A = raak[0]; for (const q of raak.slice(1)) A = merge(A, q, 0); A = merge(A, P, o.set.k, o.set.size * .12); return [...lijst.filter(p => !raak.includes(p)), A];
}
let grof = 1.7;
function proefstreek() {
  const s = stroke; s.vuil = false; const o = streekObj(); if (!o) return; const c0 = K.cell, t = performance.now(); let g;
  try { K.cell = c0 * grof; const st = { ...streekUit(o), door: false }, m = buildMaps(st, K.cell, true), q = raster(st, m, PLAT); g = q && mesh(q) } catch { g = null } finally { K.cell = c0 }
  const dt = performance.now() - t; grof = Math.max(1.5, Math.min(4, grof * (dt > 34 ? 1.15 : dt < 14 ? .95 : 1)));
  wisProef(); if (!g) return; const b = geom(g), F = s.F, mat = o.stapel == 'druk' || o.stapel == 'snij' ? rood : stof;
  for (const M of s.copies) { const m = new THREE.Mesh(b, mat), R = mul(M, F.R), U = mul(M, F.U), N = mul(M, F.N), O = mul(M, F.O); m.matrixAutoUpdate = false; m.matrix.set(R[0], U[0], N[0], O[0], R[1], U[1], N[1], O[1], R[2], U[2], N[2], O[2], 0, 0, 0, 1); m.castShadow = mat == stof; m.frustumCulled = false; proef.add(m) } vuil = true;
}
function wisProef() { for (const c of [...proef.children]) { proef.remove(c); c.geometry.dispose() } vuil = true }
function streekObj() {
  const s = stroke; if (!s) return null; let pts = s.pts, dicht = false, vast = false;
  if (T.vorm != 'vrij') { const a = s.pts[0], b = s.pts[s.pts.length - 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < .02) return null; pts = VORM[T.vorm](b[0] - a[0], b[1] - a[1]).map(p => [p[0] + a[0], p[1] + a[1], a[2], 1]); dicht = T.vorm != 'lijn'; vast = true }
  else if (s.recht) pts = [s.pts[0], s.pts[s.pts.length - 1]];
  if (vulNu() != 'lijn' && pts.length < 3) return null;
  return { pen: T.pen, vul: vulNu(), vorm: T.vorm, stapel: T.stapel, pts, dicht, vast, set: { ...T.set[T.pen] }, plat: T.plat, kleur: T.kleur[T.pen], kleur2: T.kleur2[T.pen], seed: s.seed, stempel: T.stempel };
}
function doe(fn) { try { const n = fn(); if (!n) return; undoS.push(parts); if (undoS.length > 30) undoS.shift(); redoS = []; parts = n; toon() } catch (e) { meld(/groot|alloc|memory|length/i.test(e.message) ? 'Dit wordt te groot voor het geheugen. Teken wat kleiner of begin een nieuw vel.' : 'Dat lukte niet. Je tekening is niet veranderd.'); if (!/groot/.test(e.message)) console.error(e) } }
function terug(a, b) { if (!a.length) return; b.push(parts); parts = a.pop(); if (!parts.length && doel3 > .5) kijk(0, 0, 0); toon() }

// ---------- invoer ----------
const P = new Map(); let geb = null;
function druk(e) { return e.pointerType == 'pen' && e.pressure > 0 ? .3 + e.pressure * 1.1 : 1 }
function punt(e) { const s = stroke, r = straal(e), q = opVlak(r, s.F); let z = s.z ?? 0; const h = pick(parts, r.o, r.d); if (h) { const d = Math.min(.3, T.set[T.pen].size) * (T.stapel == 'los' ? .3 : T.stapel == 'druk' ? .35 : -.38), q = h.p.reduce((a, v, i) => a + (v - s.F.O[i]) * s.F.N[i], 0) + d; z = T.stapel == 'samen' ? Math.max(0, q) : q } else z = T.stapel == 'samen' ? 0 : z; if (s.z != null) z = s.z + (z - s.z) * .6; s.z = z; return [q[0], q[1], z, druk(e)] }
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  document.activeElement?.blur?.(); klapDicht(); try { cv.setPointerCapture(e.pointerId) } catch { } P.set(e.pointerId, [e.clientX, e.clientY]); if (e.pointerType == 'pen') penGezien = true;
  if (P.size == 2 && e.pointerType == 'touch') { stroke = null; wisProef(); if (sculpt) stopSculpt(); geb = { twee: 1 }; return }
  if (e.button > 0 || spatie || (penGezien && e.pointerType == 'touch')) { geb = { schuif: e.shiftKey || V.d3 < .5 || e.button == 1 }; return }
  if (doel3 > .5) { geb = {}; return }
  if (T.modus == 'teken') { if ((T.stapel == 'druk' || T.stapel == 'snij') && !parts.length) return meld('Teken eerst iets, dan kun je er iets uit halen.'); const r = straal(e); stroke = { F: kader(r, true), copies: kopie(), pts: [], seed: 1 + (Math.random() * 90 | 0), id: e.pointerId }; stroke.pts.push(punt(e)); stroke.vuil = true }
  else if (T.modus == 'boetseer') { const r = straal(e), h = pick(parts, r.o, r.d); if (!h) { geb = { schuif: V.d3 < .5 }; return } const p = parts[h.id], w = { ...p, f: p.f.slice(), c: p.c.slice(), c2: p.c2.slice(), cm: p.cm.slice(), m: null, geo: null, hs: null }, oud = parts; parts = parts.slice(); parts[h.id] = w; wereld.remove(p.m); maakMesh(w); wereld.add(w.m); sculpt = { i: h.id, oud, c: h.p, id: e.pointerId, copies: kopie() }; if (T.sculpt != 'trek') kneed(e, h.p) }
  else { const r = straal(e), h = pick(parts, r.o, r.d); sel = h ? h.id : -1; hernieuw(); if (!h) geb = { schuif: V.d3 < .5 }; else { const F = kader(r); F.O = h.p; schuif = { F, van: opVlak(r, F), id: e.pointerId, d: [0, 0, 0] } } }
});
cv.addEventListener('pointermove', e => {
  ring(e); const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1];
  if (geb) { if (geb.twee && P.size >= 2) { const [a, b] = [...P.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; P.set(e.pointerId, [e.clientX, e.clientY]); const [c, d] = [...P.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]), m1 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2]; zoom(d0 / Math.max(20, d1)); V.d3 < .5 ? pan(m1[0] - m0[0], m1[1] - m0[1]) : draai(m1[0] - m0[0], m1[1] - m0[1]) } else { P.set(e.pointerId, [e.clientX, e.clientY]); geb.schuif ? pan(dx, dy) : draai(dx, dy) } return }
  if (stroke?.id == e.pointerId) { for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = punt(q), l = stroke.pts[stroke.pts.length - 1]; if (T.vorm == 'vrij') { const w = .55, n = p.map((v, i) => l[i] + (v - l[i]) * w); if (Math.hypot(n[0] - l[0], n[1] - l[1]) > .004) stroke.pts.push(n) } else stroke.pts[1] = p } stroke.recht = e.shiftKey; stroke.vuil = true }
  else if (sculpt?.id == e.pointerId) kneed(e);
  else if (schuif?.id == e.pointerId) { const q = opVlak(straal(e), schuif.F), a = q[0] - schuif.van[0], b = q[1] - schuif.van[1]; schuif.d = [0, 1, 2].map(i => Math.round((schuif.F.R[i] * a + schuif.F.U[i] * b) / K.cell)); parts[sel].m.position.set(...schuif.d.map(v => v * K.cell)); vuil = true }
});
function los(e) {
  P.delete(e.pointerId); if (geb) { if (!P.size) geb = null; return }
  if (stroke?.id == e.pointerId) { const o = streekObj(), s = stroke; stroke = null; wisProef(); if (o && e.type != 'pointercancel') doe(() => voegToe(parts, o, s.F, s.copies)) }
  else if (sculpt?.id == e.pointerId) stopSculpt();
  else if (schuif?.id == e.pointerId) { const d = schuif.d, i = sel; schuif = null; parts[i].m.position.set(0, 0, 0); if (d.some(v => v)) doe(() => parts.map((p, k) => k == i ? { o: p.o.map((v, a) => v + d[a]), n: p.n, f: p.f, c: p.c, c2: p.c2, cm: p.cm } : p)) }
}
cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los); cv.addEventListener('pointerleave', () => $('ring').style.display = 'none');
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .0022)) }, { passive: false });
function stopSculpt() { const s = sculpt; sculpt = null; const n = parts; parts = s.oud; if (!s.gedaan) { toon(); return } doe(() => { n[s.i].geo = null; const r = n.filter((p, i) => i != s.i || !leeg(p)); return r }) }
const kwast = () => $('sr').value / 100 * V.dist * .16, kracht = () => $('sk').value / 100;
function kneed(e, c0) {
  const s = sculpt, w = parts[s.i], r = kwast(), ray = straal(e), sw = swatch(T.kleur[T.pen], T.pen); let c = c0, d = null, n = 1;
  if (T.sculpt == 'trek') { const F = { ...kader(ray), O: s.c }, q = opVlak(ray, F), D = [0, 1, 2].map(i => F.R[i] * q[0] + F.U[i] * q[1]), l = Math.hypot(...D); if (l < K.cell * .4) return; n = Math.min(10, Math.ceil(l / (r * .3))); d = D.map(v => v / n) }
  else if (!c) { const h = pick([w], ray.o, ray.d); if (!h) return; c = h.p; if (s.l && Math.hypot(...c.map((v, i) => v - s.l[i])) < r * .18) return } s.l = c || s.l;
  try { for (let k = 0; k < n; k++) { const q = d ? s.c : c; s.copies.forEach(M => dab(w, T.sculpt, mul(M, q), r, kracht() * r * .3, d && mul(M, d), sw)); if (T.sculpt == 'glad' && kracht() > .4) s.copies.forEach(M => dab(w, 'glad', mul(M, q), r, 0, null, sw)); if (d) s.c = s.c.map((v, i) => v + d[i]) } } catch { meld('Verder kan dit deel niet groeien.') } s.vuil = s.gedaan = true;
}
function ring(e) { const el = $('ring'); if (e.pointerType == 'touch' || T.modus == 'schik' || doel3 > .5) { el.style.display = 'none'; return } const r = cv.getBoundingClientRect(), pp = r.height / (V.dist * 2 * Math.tan(16 * Math.PI / 180)), q = (T.modus == 'boetseer' ? kwast() : vulNu() == 'lijn' ? T.set[T.pen].size : .02) * pp * 2; el.style.cssText = `display:block;left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${q}px;height:${q}px` }
function zoom(f) { V.dist = Math.max(.8, Math.min(22, V.dist * f)); vuil = true }
function pan(dx, dy) { const u = V.dist * 2 * Math.tan(16 * Math.PI / 180) / cv.clientHeight, F = V.d3 < .5 ? PLAT : { ...kader({ o: [0, 0, 0], d: [0, 0, 1] }) }; V.t = V.t.map((v, i) => v - F.R[i] * dx * u + F.U[i] * dy * u); vuil = true }
function draai(dx, dy) { V.yaw = Math.max(-3.2, Math.min(3.2, V.yaw - dx * .008)); V.pitch = Math.max(-1.5, Math.min(1.5, V.pitch + dy * .008)); vuil = true }
let anim = null;
function kijk(yaw, pitch, d3) { const was = V.t.slice(), wd = V.dist; doel3 = d3; passen(); const naar = V.t.slice(), nd = V.dist; V.t = was; V.dist = wd; anim = { t: performance.now(), a: [V.yaw, V.pitch, V.d3, was, wd], b: [yaw, pitch, d3], naar, nd }; if (kalm) anim.t -= 1e4; const drie = d3 > .5; $('v2').setAttribute('aria-pressed', !drie); $('v3').setAttribute('aria-pressed', drie); if (V.d3 == d3) V.d3 += 1e-6; hint() }
function beweeg() { if (!anim) { V.d3 = doel3; return } const q = Math.min(1, (performance.now() - anim.t) / 520), s = q * q * (3 - 2 * q), { a, b } = anim; [V.yaw, V.pitch, V.d3] = b.map((v, i) => a[i] + (v - a[i]) * s); V.t = anim.naar.map((v, i) => a[3][i] + (v - a[3][i]) * s); V.dist = a[4] + (anim.nd - a[4]) * s; if (q == 1) { [V.yaw, V.pitch, V.d3] = b; anim = null } if ((V.d3 > .5) != raster3.visible || !anim) vlakken(); vuil = true }
function passen() { const g = grenzen(); const smal = innerWidth <= 760, vw = cv.clientWidth, vh = cv.clientHeight, br = smal || doel3 > .5 ? 0 : 292, on = smal && doel3 < .5 ? vh * .4 : 0, u = 2 * Math.tan(16 * Math.PI / 180); if (!g) { V.dist = 6; V.t = [-br / 2 * V.dist * u / vh, -on / 2 * V.dist * u / vh, 0]; vuil = true; return } V.t = g.lo.map((v, i) => (v + g.hi[i]) / 2); if (doel3 < .5) V.t[2] = 0; const w = g.hi[0] - g.lo[0], h = g.hi[1] - g.lo[1], d = g.hi[2] - g.lo[2]; V.dist = Math.max(1.6, h / (vh - on - 160) * vh / u, Math.max(w, doel3 > .5 ? d : 0) / (vw - br - 60) * vh / u); const m = V.dist * u / vh; V.t[0] -= br / 2 * m; V.t[1] -= on / 2 * m; vuil = true }

// ---------- knoppen ----------
const druk1 = (r, el) => $$('button', r).forEach(b => b.setAttribute('aria-pressed', b == el));
const groep = (id, attr, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; druk1($(id), b); fn(b.dataset[attr]) });
const zet = (id, attr, v) => druk1($(id), $$('button', $(id)).find(b => b.dataset[attr] == v));
function meld(t) { const m = $('melding'); m.textContent = t; m.style.display = 'block'; clearTimeout(meld.t); meld.t = setTimeout(() => m.style.display = 'none', 4200) }
function hint() {
  const drie = doel3 > .5, m = T.modus; let t = '';
  if (drie) t = 'Sleep om te draaien. Klik op 2D om verder te tekenen.';
  else if (m == 'teken') t = parts.length ? '' : 'Teken iets, of kies een vorm uit de bibliotheek.';
  else if (m == 'boetseer') t = 'Sleep op je tekening om te boetseren.';
  else t = sel < 0 ? '' : 'Sleep het deel op zijn plek. Kies Teken om verder te tekenen.'; $('tip').textContent = t; $('tip').hidden = !t;
}
const FAM = { Metaal: ['chroom', 'ijzer', 'zand', 'druppels', 'folie', 'beitel', 'ketting'], Glans: ['lak', 'parel', 'glas', 'druip', 'bubbel', 'snoep', 'stempel'], Zacht: ['klei', 'verf', 'room', 'brei', 'touw', 'confetti', 'steen'], Pop: ['sticker', 'graffiti', 'lint', 'regenboog', 'blokjes', 'noppen', 'inkt'], Wild: ['doorn', 'tentakel', 'koraal', 'stekel', 'schub', 'ribbel', 'las'] }, famVan = p => Object.keys(FAM).find(k => FAM[k].includes(p));
const VULT = { lijn: 'Het penseel volgt je lijn.', kussen: 'Teken een omtrek, die blaast op.', blok: 'Teken een omtrek, die wordt een dik blok.' };
const STT = { samen: 'Raakt je streek iets, dan smelten ze aan elkaar.', los: 'Je streek komt er als los deel bovenop.', druk: 'Je streek laat een groef achter.', snij: 'Je streek snijdt er helemaal doorheen.' };
const SCT = { trek: 'Pak de klei vast en trek eraan.', bol: 'Laat de klei zwellen.', duw: 'Duw een deuk in de klei.', glad: 'Strijk de klei glad.', verf: 'Geef een plek een ander materiaal en kleur.' };
const hoofd = p => { // het materiaal dat een deel het meest heeft
  if (p.hs != null) return p.hs; const n = {}; for (let i = 0; i < p.f.length; i++) if (p.f[i] < K.cell && p.f[i] > -K.cell) n[p.c[i]] = (n[p.c[i]] || 0) + 1; const k = Object.keys(n).sort((a, b) => n[b] - n[a]); return p.hs = +(k.find(i => !K.sw[i].plat) ?? k[0] ?? 0) };
const gekozenDeel = () => T.modus == 'schik' && parts[sel];
const huidig = () => { const p = gekozenDeel(); if (!p) return { pen: T.pen, kleur: T.kleur[T.pen] }; const s = K.sw[hoofd(p)]; return { pen: s.br, kleur: s.hex } };
function herverf(pen, kleur) { const p = gekozenDeel(), van = hoofd(p), naar = swatch(kleur, pen); if (van == naar) return; doe(() => parts.map(q => { if (q != p) return q; const c = p.c.slice(), c2 = p.c2.slice(); for (let i = 0; i < c.length; i++) { if (c[i] == van) c[i] = naar; if (c2[i] == van) c2[i] = naar } return { o: p.o, n: p.n, f: p.f, c, c2, cm: p.cm } })) }
function hernieuw() { // alles wat op het scherm staat volgt uit de toestand
  if (!parts.length) { if (T.modus != 'teken') { T.modus = 'teken'; zet('modus', 'm', 'teken') } if (T.stapel == 'druk' || T.stapel == 'snij') { T.stapel = 'samen'; zet('stapel', 'st', 'samen') } }
  if (T.modus != 'schik') sel = -1; if (sel >= parts.length) sel = -1; const drie = doel3 > .5;
  const als = [T.modus]; if (T.modus == 'boetseer' && T.sculpt == 'verf') als.push('verf'); if (T.modus == 'schik') als.push(gekozenDeel() ? 'gekozen' : 'geen'); $$('[data-als]').forEach(d => d.hidden = !d.dataset.als.split(' ').some(a => als.includes(a)));
  const uit = T.stapel == 'druk' || T.stapel == 'snij', h = huidig(); $('paneel').hidden = drie; $('bibk').parentNode.style.visibility = drie ? 'hidden' : ''; $('kleurvak').hidden ||= h.pen == 'regenboog' || T.modus == 'teken' && uit; $('penkop').textContent = T.modus == 'teken' ? 'Penseel' : 'Materiaal';
  zet('pens', 'p', h.pen); const fam = hernieuw.pen == h.pen && hernieuw.fam || famVan(h.pen); hernieuw.pen = h.pen; toonFam(fam);
  $$('#modus button').forEach(b => { b.disabled = b.dataset.m != 'teken' && !parts.length; b.setAttribute('aria-pressed', !drie && b.dataset.m == T.modus) }); $$('#stapel button').forEach(b => b.disabled = /druk|snij/.test(b.dataset.st) && !parts.length);
  const lijn = T.vorm == 'lijn'; $$('#vul button').forEach(b => b.disabled = lijn && b.dataset.f != 'lijn'); zet('vul', 'f', vulNu());
  $('vuluitleg').textContent = lijn ? 'Sleep van punt naar punt.' : T.vorm == 'vrij' ? VULT[T.vul] : 'Sleep vanuit het midden.'; $('stapeluitleg').textContent = STT[T.stapel]; $('sculptuitleg').textContent = SCT[T.sculpt]; $('krachtl').hidden = T.sculpt == 'trek' || T.sculpt == 'verf'; $('rondl').hidden = T.spiegel != 'r';
  $('undo').disabled = !undoS.length; $('redo').disabled = !redoS.length; $('uit').disabled = $('bewaar').disabled = $('nieuw').disabled = $('v3').disabled = !parts.length; $('deel').querySelector('[data-d=smelt]').disabled = !gekozenDeel() || !parts.some(q => q != parts[sel] && touches(q, parts[sel]));
  if (gekozen) { scene.remove(gekozen); gekozen = null } if (gekozenDeel()?.m && !drie) { const b = parts[sel].m.geometry; b.computeBoundingBox(); gekozen = new THREE.Box3Helper(b.boundingBox, 0xe5431d); scene.add(gekozen) }
  cv.style.cursor = drie ? 'grab' : T.modus == 'schik' ? 'move' : 'crosshair'; if (drie || T.modus == 'schik') $('ring').style.display = 'none'; schuiven(); kleuren(); aanrader(); hint(); vuil = true;
}
let gekozen = null;
const vulNu = () => T.vorm == 'lijn' ? 'lijn' : T.vul;
function toonFam(f) { hernieuw.fam = f; zet('fam', 'f', f); $$('#pens button[data-p]').forEach(b => b.hidden = !FAM[f].includes(b.dataset.p)); $('gok').hidden = T.modus != 'teken' }
$('fam').innerHTML = Object.keys(FAM).map(f => `<button data-f="${f}">${f}</button>`).join(''); groep('fam', 'f', toonFam);
function schuiven() {
  const s = T.set[T.pen], v = vulNu(), b = BR[T.pen], uit = T.stapel == 'snij', pat = b.pat || b.noppen || b.bubbel || b.stempel || b.ketting || b.koraal || b.stekel || b.web; const M = [], E = [];
  if (v == 'lijn' || (pat && !uit)) M.push(['size', v == 'lijn' ? 'Dikte' : 'Grootte van het patroon', 3, 50, 100]); if (v == 'blok' && !pat && !uit) M.push(['size', 'Diepte', 3, 50, 100]); if (v == 'kussen' && !uit) { M.push(['bol', 'Bolling', 15, 180, 100]); if (/sticker|graffiti/.test(T.pen)) M.push(['size', 'Breedte van de rand', 5, 50, 100]) }
  if (!uit && v == 'lijn') E.push(['bol', 'Bolling', 15, 180, 100], ['chaos', 'Grillig', 0, 100, 100]); E.push(['rand', 'Ruwe rand', 0, 100, 100]); if (!uit && !/sticker|graffiti|blokjes/.test(T.pen)) E.push(['deuk', 'Deuken', 0, 100, 100]); if (T.stapel == 'samen') E.push(['k', 'Zachte overgang', 0, 20, 100]);
  const rij = L => L.map(([k, n, a, z, q]) => `<label class="s">${n}<output>${Math.round(s[k] * q)}</output><input type="range" id="m_${k}" min="${a}" max="${z}" value="${Math.round(s[k] * q)}"></label>`).join('');
  $('maten').innerHTML = rij(M); $('extra').innerHTML = rij(E); $('maten').hidden ||= !M.length; for (const [k, , , , q] of [...M, ...E]) $('m_' + k).oninput = e => { s[k] = e.target.value / q; e.target.previousElementSibling.value = e.target.value; bewaarInst() };
  $('stempels').hidden = !b.stempel; $('einden').hidden = v != 'lijn' || !!(b.noppen || b.bubbel || b.stempel || b.ketting || b.pat == 'tent'); $('platl').hidden = /sticker|graffiti/.test(T.pen) || uit || T.stapel == 'druk';
  $$('[data-eind]').forEach(g => { g.innerHTML = [['rond', 'Rond'], ['spits', 'Spits'], ['bol', 'Bol']].map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${s[g.dataset.eind] == v}">${n}</button>`).join(''); g.onclick = e => { const b = e.target.closest('button'); if (!b) return; s[g.dataset.eind] = b.dataset.v; druk1(g, b); bewaarInst() } });
}
function kleuren() { const h = huidig(), k = h.kleur; $('kleuren').innerHTML = PAL.map(c => `<button style="background:${c}" data-c="${c}" aria-label="Kleur ${c}" aria-pressed="${c == k}"></button>`).join('') + `<label class="wiel" title="Eigen kleur"><input type="color" id="kleur" aria-label="Eigen kleur" value="${k}"></label>`; $('kleur').onchange = e => kiesKleur(e.target.value); $('kleur').oninput = e => { if (!gekozenDeel()) { T.kleur[T.pen] = e.target.value; bewaarInst() } }; $('kleur2').value = T.kleur2[T.pen]; $('randl').hidden = T.modus != 'teken' || !BR[T.pen].twee; $('randl').firstChild.data = /sticker|graffiti/.test(T.pen) ? 'Kleur van de rand ' : 'Tweede kleur ' }
function kiesKleur(c) { const h = huidig(); if (gekozenDeel()) herverf(h.pen, c); else { T.kleur[T.pen] = c; bewaarInst() } kleuren() }
$('kleuren').addEventListener('click', e => { const c = e.target.dataset.c; if (c) kiesKleur(c) });
$('kleur2').oninput = e => { T.kleur2[T.pen] = e.target.value; bewaarInst() };
groep('modus', 'm', m => { T.modus = m; if (m == 'schik' && sel < 0 && parts.length == 1) sel = 0; if (doel3 > .5) kijk(0, 0, 0); hernieuw() });
groep('vul', 'f', f => { T.vul = f; hernieuw() }); groep('stapel', 'st', s => { T.stapel = s; hernieuw() }); groep('sculpt', 's', s => { T.sculpt = s; hernieuw() }); groep('stempels', 'k', s => { T.stempel = s }); groep('spiegel', 'sp', s => { T.spiegel = s; hernieuw() });
const ICO = { vrij: ['Vrije hand', 'M3 14c3-9 6 2 8-4s4-5 6-4'], lijn: ['Rechte lijn', 'M4 16 16 4'], cirkel: ['Cirkel', 'M10 3a7 7 0 1 0 .01 0Z'], vierkant: ['Rechthoek', 'M4 4h12v12H4Z'], kruis: ['Kruis', 'M7.5 3h5v4.500H17v5h-4.500V17h-5v-4.500H3v-5h4.500Z'], ster: ['Ster', 'm10 2.500 2.300 5 5.400.6-4 3.700 1.100 5.400-4.800-2.700-4.800 2.700 1.100-5.400-4-3.700 5.400-.6Z'], hart: ['Hart', 'M10 17C3 12 2 8.500 3.500 6 5.200 3.500 8.700 4 10 7c1.300-3 4.800-3.500 6.500-1C18 8.500 17 12 10 17Z'] };
$('vormen').innerHTML = Object.entries(ICO).map(([k, d]) => `<button data-v="${k}" aria-label="${d[0]}" title="${d[0]}" aria-pressed="${k == 'vrij'}"><svg class="i" viewBox="0 0 20 20"><path d="${d[1]}"/></svg></button>`).join(''); groep('vormen', 'v', v => { T.vorm = v; hernieuw() });
$$('#sr,#sk,#laz,#lel,#rondom,#mm,#px,#kgr').forEach(i => { const f = () => i.previousElementSibling.value = i.value; f(); i.addEventListener('input', f) });
$('rondom').addEventListener('input', e => { T.rondom = +e.target.value; vuil = true }); $('laz').addEventListener('input', licht); $('lel').addEventListener('input', licht);
$('decors').innerHTML = Object.entries(DECOR).map(([k, d]) => `<button data-d="${k}" title="${d.n}" aria-label="${d.n}" style="background:linear-gradient(${d.bg.map(([c, t]) => c + ' ' + t * 100 + '%').join(',')})"></button>`).join('') + '<label class="wiel" title="Eigen kleur"></label>'; $('decors').lastChild.append($('bg')); $('decors').onclick = e => { const k = e.target.dataset.d; if (k) { zetDecor(k); kaartEigen = null } }; $('bg').onchange = e => { zetDecor(0, e.target.value); kaartEigen = null }; $('schaduw').onchange = vlakken; $('plat').onchange = e => T.plat = e.target.checked;
$('v2').onclick = () => { if (doel3 > .5) { kijk(0, 0, 0); hernieuw() } }; $('v3').onclick = () => { if (doel3 < .5) { klapDicht(); kijk(-.62, .3, 1); hernieuw() } }; $('pas').onclick = passen; $('pklap').onclick = () => { document.body.classList.toggle('dicht') };
// uitklappers: één tegelijk
const KLAP = [['menuk', 'menu'], ['bibk', 'biblade'], ['lichtk', 'lichtp']]; function klapDicht(b) { for (const [k, p] of KLAP) if (p != b) { $(p).hidden = true; $(k).setAttribute('aria-expanded', false) } } for (const [k, p] of KLAP) $(k).onclick = () => { klapDicht(p); $(p).hidden = !$(p).hidden; $(k).setAttribute('aria-expanded', !$(p).hidden) }; $('menu').addEventListener('click', () => klapDicht());
$('undo').onclick = () => terug(undoS, redoS); $('redo').onclick = () => terug(redoS, undoS); $('nieuw').onclick = () => { if (doel3 > .5) kijk(0, 0, 0); doe(() => []); passen(); meld('Nieuw vel. Je vorige tekening haal je terug met de pijl naar links.') };
$('deel').onclick = e => { const d = e.target.dataset.d, i = sel, p = parts[i]; if (!d || !p) return; const c = p.o.map((v, a) => (v + p.n[a] / 2) * K.cell), F = PLAT, I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const rot = a => [0, 1, 2].map(k => { const n = F.N, v = I[k], co = Math.cos(a), s = Math.sin(a), dt = n[k], cr = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]]; return v.map((q, j) => q * co + cr[j] * s + n[j] * dt * (1 - co)) });
  doe(() => { if (d == 'weg') { sel = -1; return parts.filter(q => q != p) } if (d == 'voor' || d == 'achter') { const o = parts.filter(q => q != p && overlapXY(q, p)); if (!o.length) return null; const z = d == 'voor' ? Math.max(...o.map(q => q.geo.zb)) - p.geo.za - .02 : Math.min(...o.map(q => q.geo.za)) - p.geo.zb + .02; return parts.map(k => k == p ? { o: [p.o[0], p.o[1], p.o[2] + Math.round(z / K.cell)], n: p.n, f: p.f, c: p.c, c2: p.c2, cm: p.cm } : k) } if (d == 'kopie') { sel = parts.length; return [...parts, { o: p.o.map((v, a) => v + (a < 2 ? 14 : 4)), n: p.n, f: p.f, c: p.c, c2: p.c2, cm: p.cm }] } if (d == 'smelt') { const raak = parts.filter(q => q != p && touches(q, p)); if (!raak.length) return null; let A = p; for (const q of raak) A = merge(A, q, .05); const r = parts.filter(q => q != p && !raak.includes(q)); sel = r.length; return [...r, A] }
    const q = xform(p, d == 'links' ? rot(.2618) : d == 'rechts' ? rot(-.2618) : I, d == 'groter' ? 1.2 : d == 'kleiner' ? 1 / 1.2 : 1, c); return parts.map(k => k == p ? q : k) }) };
let spatie = false;
addEventListener('keydown', e => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type != 'range' && e.target.type != 'checkbox') return; if ($('dlg').open) return; const k = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && k == 'z') { e.preventDefault(); e.shiftKey ? terug(redoS, undoS) : terug(undoS, redoS) } else if ((e.ctrlKey || e.metaKey) && k == 'y') { e.preventDefault(); terug(redoS, undoS) } else if (k == ' ' && e.target.tagName != 'BUTTON') { e.preventDefault(); spatie = true } else if (k == '[' || k == ']') { if (T.modus == 'boetseer') { $('sr').value = +$('sr').value + (k == '[' ? -3 : 3); $('sr').dispatchEvent(new Event('input')) } else { const s = T.set[T.pen]; s.size = Math.max(.03, Math.min(.5, s.size * (k == '[' ? .9 : 1.1))); schuiven() } } else if (k == 'escape') { if (stroke) { stroke = null; wisProef() } else { klapDicht(); if (sel >= 0) { sel = -1; hernieuw() } } } else if ((k == 'delete' || k == 'backspace') && T.modus == 'schik' && sel >= 0) $('deel').querySelector('[data-d=weg]').click() });
addEventListener('keyup', e => { if (e.key == ' ') spatie = false });

// ---------- plaatjes maken ----------
function kiekje(w, h, { bg, delen, camera = cam, marge = .08, schaduw, ss = 4 } = {}) { // teken naar een canvas, passend om de tekening
  const V_ = []; for (const p of delen || parts) { const g = p.geo; for (let i = 0, s = Math.max(3, 3 * Math.floor(g.nv / 1500)); i < g.V.length; i += s) V_.push([g.V[i], g.V[i + 1], g.V[i + 2]]) } const c = camera.clone(); c.aspect = w / h; c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld();
  let a = 9, b = 9, d = -9, e = -9; const v = new THREE.Vector3; for (const q of V_) { v.set(...q).project(c); a = Math.min(a, v.x); d = Math.max(d, v.x); b = Math.min(b, v.y); e = Math.max(e, v.y) } const k = Math.max((d - a) / 2, (e - b) / 2, .01) / (1 - marge), cx = (a + d) / 2, cy = (b + e) / 2; c.setViewOffset(w, h, w * (cx - k + 1) / 2, h * (1 - cy - k) / 2, w * k, h * k); c.updateProjectionMatrix();
  const rt = rd.capabilities.isWebGL2 ? new THREE.WebGLMultisampleRenderTarget(w, h) : new THREE.WebGLRenderTarget(w, h); if (rt.samples) rt.samples = ss; rt.texture.encoding = THREE.sRGBEncoding;
  const zv = vloer.visible, zr = raster3.visible, zg = gekozen?.visible, zs = schetsM?.visible, zw = wereld.visible; vloer.visible = !!schaduw; raster3.visible = false; if (gekozen) gekozen.visible = false; if (schetsM) schetsM.visible = false; let tmp; if (delen) { wereld.visible = false; tmp = new THREE.Group; delen.forEach(p => tmp.add(p.m)); scene.add(tmp) } proef.visible = false;
  rd.setRenderTarget(rt); rd.clear(); rd.render(scene, c); const px = new Uint8Array(w * h * 4); rd.readRenderTargetPixels(rt, 0, 0, w, h, px); rd.setRenderTarget(null); rt.dispose(); vloer.visible = zv; raster3.visible = zr; if (gekozen) gekozen.visible = zg; if (schetsM) schetsM.visible = zs; wereld.visible = zw; proef.visible = true; if (tmp) scene.remove(tmp);
  const im = new ImageData(w, h), D = im.data; for (let y = 0; y < h; y++) D.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); for (let i = 0; i < D.length; i += 4) { const q = D[i + 3]; if (q && q < 255) for (let j = 0; j < 3; j++) D[i + j] = Math.min(255, D[i + j] * 255 / q) }
  const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'); x.putImageData(im, 0, 0); if (bg) { x.globalCompositeOperation = 'destination-over'; vulDecor(x, 0, 0, w, h) } vuil = true; return o;
}
const voorCam = new THREE.PerspectiveCamera(3, 4 / 3, 1, 300); voorCam.position.set(0, 0, 100); voorCam.updateMatrixWorld();
const schuinCam = new THREE.PerspectiveCamera(14, 4 / 3, 1, 60); schuinCam.position.set(-4, 5, 20); schuinCam.lookAt(0, 0, 0); schuinCam.updateMatrixWorld();

// ---------- bibliotheek ----------
const cirk = (x, y, r, n = 40, f = 1, a0 = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * 6.2832 * f) * r, y + Math.sin(a0 + i / n * 6.2832 * f) * r, 0, 1]), lijst = a => a.map(p => [p[0], p[1], p[2] || 0, p[3] ?? 1]), vorm = (n, r, x = 0, y = 0, a = 1.5708) => VORM[n](Math.cos(a) * r, Math.sin(a) * r).map(p => [p[0] + x, p[1] + y, 0, 1]);
const S_ = (pen, vul, pts, x = {}) => { const { kleur, kleur2, stapel = 'samen', dicht = vul != 'lijn', vast = false, z = 0, ...set } = x; return { pen, vul, pts: z ? pts.map(p => [p[0], p[1], p[2] + z, p[3]]) : pts, stapel, dicht, vast, kleur: kleur || BR[pen].kleur, kleur2: kleur2 || BR[pen].kleur2 || '#ffffff', seed: 5, set: { ...BR[pen].set, begin: 'rond', einde: 'rond', bol: vul == 'kussen' ? .6 : 1, ...set } } };
const spiraal = (x, y, r0, r1, dr, a0) => Array.from({ length: 70 }, (_, i) => { const t = i / 69, a = a0 + t * dr, r = r0 + (r1 - r0) * t; return [x + Math.cos(a) * r, y + Math.sin(a) * r, 0, 1] });
const BIB = {
  ster: ['Ster', 'sticker graffiti beitel', () => [S_('beitel', 'kussen', vorm('ster', .5), { vast: true, bol: .7, kleur: '#c9ced6', chaos: 0, rand: 0, deuk: 0 })]],
  kruis: ['Kruisje', 'sticker graffiti', () => [S_('sticker', 'kussen', vorm('kruis', .42), { vast: true, kleur: '#ec3fc0', bol: .8 })]],
  hart: ['Hart', 'chroom druppels klei', () => [S_('chroom', 'kussen', vorm('hart', .46), { vast: true, kleur: '#e2352b', bol: .75 })]],
  bliksem: ['Bliksem', 'graffiti sticker', () => [S_('graffiti', 'kussen', lijst([[.12, .55], [-.3, -.02], [-.04, -.02], [-.16, -.55], [.32, .12], [.05, .12], [.3, .55]]), { vast: true, kleur: '#f2c230', kleur2: '#5a1d0c', bol: 1 })]],
  slak: ['Slak', 'klei ribbel', () => [S_('klei', 'lijn', lijst([[-.62, -.36], [-.2, -.4], [.3, -.38], [.52, -.2], [.56, .06]]), { size: .13, begin: 'spits', kleur: '#f2c230', chaos: 0 }), S_('klei', 'lijn', lijst([[.54, .1], [.45, .32]]), { size: .035, kleur: '#f2c230', einde: 'bol' }), S_('klei', 'lijn', lijst([[.58, .1], [.7, .3]]), { size: .035, kleur: '#f2c230', einde: 'bol' }), S_('ribbel', 'lijn', spiraal(-.08, .02, .31, .04, 11, -1.7), { size: .1, kleur: '#e2352b', stapel: 'los', z: .04 })]],
  bloem: ['Bloem', 'klei confetti chroom', () => [...[0, 1, 2, 3, 4].map(i => { const a = 1.5708 + i * 1.2566; return S_('klei', 'kussen', cirk(Math.cos(a) * .28, Math.sin(a) * .28, .2), { kleur: '#ec3fc0', bol: .6, k: .03 }) }), S_('confetti', 'kussen', cirk(0, 0, .16), { kleur: '#f2c230', stapel: 'los', z: .1, bol: .7 })]],
  paddo: ['Paddenstoel', 'klei noppen steen', () => [S_('klei', 'lijn', lijst([[0, -.52], [.02, -.2], [0, .05]]), { size: .14, kleur: '#f3efe6', begin: 'bol' }), S_('klei', 'kussen', lijst([[-.5, .02], [-.42, .32], [-.18, .52], [.14, .53], [.42, .32], [.5, .02], [.2, -.05], [-.2, -.05]]), { kleur: '#e2352b', bol: .85, k: .03 }), S_('noppen', 'lijn', lijst([[-.26, .2, .22], [-.02, .36, .2]]), { size: .07, kleur: '#ffffff', stapel: 'los' }), S_('noppen', 'lijn', lijst([[.12, .14, .27], [.3, .24, .2]]), { size: .06, kleur: '#ffffff', stapel: 'los' })]],
  ketting: ['Ketting', 'chroom druppels', () => [0, 1, 2].map(i => S_('chroom', 'lijn', cirk((i - 1) * .42, 0, .27, 40).map(p => [p[0], p[1] * .78, Math.sin((p[0] - (i - 1) * .42) * 5.8) * (p[1] > 0 ? .1 : -.1), 1]), { dicht: true, size: .065, stapel: 'los', chaos: 0 }))],
  kristal: ['Brok', 'folie steen druppels', () => [S_('folie', 'kussen', lijst([[-.4, -.2], [-.25, .3], [.1, .44], [.42, .12], [.3, -.34], [-.1, -.42]]), { bol: .85, size: .3, kleur: '#2e9e58' })]],
  kroon: ['Kroon', 'beitel noppen graffiti', () => [S_('beitel', 'blok', lijst([[-.5, -.3], [.5, -.3], [.6, .3], [.27, .02], [0, .42], [-.27, .02], [-.6, .3]]), { vast: true, size: .09, kleur: '#d7a52a', rand: 0, chaos: 0, deuk: 0 }), S_('noppen', 'lijn', lijst([[-.36, -.17], [.36, -.17]]), { size: .065, kleur: '#e2352b', stapel: 'los', z: .11 }), ...[[-.6, .33], [0, .46], [.6, .33]].map(p => S_('noppen', 'lijn', lijst([p]), { size: .075, kleur: '#f3efe6', stapel: 'los' }))]],
  lach: ['Lachebek', 'klei chroom inkt', () => [S_('klei', 'kussen', cirk(0, 0, .46), { kleur: '#f2c230', bol: .55, deuk: .1 }), S_('klei', 'lijn', lijst([[-.24, -.08], [-.1, -.22], [.1, -.22], [.24, -.08]]), { stapel: 'druk', size: .055, z: .25, chaos: 0 }), S_('noppen', 'lijn', lijst([[-.15, .13, .22]]), { size: .06, kleur: '#16161a', stapel: 'los' }), S_('noppen', 'lijn', lijst([[.15, .13, .22]]), { size: .06, kleur: '#16161a', stapel: 'los' })]],
  krul: ['Krullen', 'sticker chroom inkt', () => [S_('sticker', 'lijn', spiraal(-.3, .05, .05, .3, 7, 2).concat(lijst([[.02, -.25], [.4, -.2], [.62, .12]])), { size: .13, kleur: '#1fb3c4', chaos: 0 })]],
};
function bouw(ss, dx = 0, dy = 0) { let L = []; for (const s of ss) L = voegToe(L, { ...s, vorm: 'vrij' }, { ...PLAT, O: [dx, dy, 0] }, [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]]); return L }
function aanrader() { const r = Object.keys(BIB).sort((a, b) => BIB[b][1].includes(T.pen) - BIB[a][1].includes(T.pen)), n = r.filter(k => BIB[k][1].includes(T.pen)).length; $('bibtip').textContent = n ? 'Past goed bij ' + BR[T.pen].naam : 'Zet een vorm op je vel'; for (const k of r) { const b = $('b_' + k); if (b) $('bib').append(b) } }
$('bib').innerHTML = Object.entries(BIB).map(([k, b]) => `<button id="b_${k}" data-b="${k}"><canvas width="96" height="72"></canvas>${b[0]}</button>`).join('');
const midden = () => { const br = innerWidth > 760 ? 146 : 0, m = V.dist * 2 * Math.tan(16 * Math.PI / 180) / cv.clientHeight; return [V.t[0] + br * m, V.t[1] + (innerWidth > 760 ? 0 : cv.clientHeight * .2 * m)] };
const bovenop = A => { let z = 0; for (const p of parts) overlapXY(A, p) && (z = Math.max(z, p.geo.zb)); return { ...A, o: [A.o[0], A.o[1], A.o[2] + Math.round(z / K.cell)], geo: null, m: null } }, overlapXY = (a, b) => [0, 1].every(i => a.o[i] < b.o[i] + b.n[i] && b.o[i] < a.o[i] + a.n[i]);
const naarSchik = () => { if (!parts.length) return; T.modus = 'schik'; sel = parts.length - 1; klapDicht(); hernieuw() };
$('bib').onclick = e => { const k = e.target.closest('button')?.dataset.b; if (!k) return; const plek = parts.length ? midden() : [0, 0]; doe(() => { let L = bouw(BIB[k][2](), ...plek); let A = L[0]; for (const q of L.slice(1)) A = merge(A, q, 0); return [...parts, bovenop(A)] }); naarSchik() };
$('gok').insertAdjacentHTML('beforebegin', Object.entries(BR).map(([k, b]) => `<button data-p="${k}"><canvas width="96" height="72"></canvas>${b.naam}</button>`).join('')); $('pens').addEventListener('click', e => { const p = e.target.closest('button')?.dataset.p; if (!p) return; if (gekozenDeel()) herverf(p, huidig().kleur); else { T.pen = p; bewaarInst() } hernieuw() });
async function plaatjes() { const wacht = () => new Promise(r => setTimeout(r)), c0 = .015; const zet = (el, L, c) => { L.forEach(p => { if (!p.geo) maakMesh(p) }); const im = kiekje(192, 144, { delen: L, camera: c, marge: .06 }), x = el.getContext('2d'); x.clearRect(0, 0, 96, 72); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 96, 72); L.forEach(p => p.m.geometry.dispose()) };
  const streep = Array.from({ length: 30 }, (_, i) => [-.42 + i / 29 * .84, .17 * Math.sin(i / 29 * 6.2832), 0, 1]);
  for (const k in BR) { await wacht(); while (stroke || sculpt) await new Promise(r => setTimeout(r, 200)); K.cell = .011; try { zet($('pens').querySelector(`[data-p=${k}] canvas`), bouw([S_(k, 'lijn', streep, { size: k == 'noppen' ? .1 : .15 })]), voorCam) } catch (e) { console.error(e) } K.cell = c0 }
  for (const k in BIB) { await wacht(); while (stroke || sculpt) await new Promise(r => setTimeout(r, 200)); try { zet($('b_' + k).querySelector('canvas'), bouw(BIB[k][2]()), voorCam) } catch (e) { console.error(e) } } vuil = true }

// tekst: letters tekenen, omtrek volgen, en die omtrek het penseel geven
function letters(woord, font) {
  const H = 150, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), i = font.indexOf(' '), f = `${font.slice(0, i)} ${H}px ${font.slice(i + 1)}`; x.font = f; const w = Math.ceil(x.measureText(woord).width) + 80, h = H * 2; c.width = w; c.height = h; x.font = f; x.textBaseline = 'middle'; x.filter = 'blur(1.2px)'; x.fillText(woord, 40, h / 2);
  const D = x.getImageData(0, 0, w, h).data, a = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : D[(j * w + i) * 4 + 3], nx = new Map(), T_ = 128, lo = [w, h], hi = [0, 0];
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const A = a(i, j), B = a(i + 1, j), C = a(i + 1, j + 1), E = a(i, j + 1), m = (A > T_) | (B > T_) << 1 | (C > T_) << 2 | (E > T_) << 3; if (!m || m == 15) continue; const t = (p, q) => (T_ - p) / (q - p), P_ = { n: [i + t(A, B), j, 'h' + i + ',' + j], o: [i + 1, j + t(B, C), 'v' + (i + 1) + ',' + j], z: [i + t(E, C), j + 1, 'h' + i + ',' + (j + 1)], w: [i, j + t(A, E), 'v' + i + ',' + j] };
    for (const s of { 1: ['wn'], 2: ['no'], 3: ['wo'], 4: ['oz'], 5: ['wn', 'oz'], 6: ['nz'], 7: ['wz'], 8: ['zw'], 9: ['zn'], 10: ['no', 'zw'], 11: ['zo'], 12: ['ow'], 13: ['on'], 14: ['nw'] }[m]) nx.set(P_[s[0]][2], [P_[s[0]], P_[s[1]]]) }
  const L = []; while (nx.size) { const [k0] = nx.keys(); let k = k0; const l = []; while (nx.has(k)) { const [p, q] = nx.get(k); nx.delete(k); l.push([p[0], p[1]]); lo[0] = Math.min(lo[0], p[0]); lo[1] = Math.min(lo[1], p[1]); hi[0] = Math.max(hi[0], p[0]); hi[1] = Math.max(hi[1], p[1]); k = q[2] } if (l.length > 8) L.push(l) } if (!L.length) return null;
  const s = Math.min(2.7 / (hi[0] - lo[0]), .75 / (hi[1] - lo[1])), cx = (lo[0] + hi[0]) / 2, cy = (lo[1] + hi[1]) / 2; return L.map(l => l.map(p => [(p[0] - cx) * s, (cy - p[1]) * s, 0, 1]));
}
$('tekst').onsubmit = e => { e.preventDefault(); const w = $('woord').value.trim(); if (!w) return $('woord').focus(); const L = letters(w, $('letter').value); if (!L) return; const vul = T.vul == 'lijn' ? 'kussen' : T.vul, b = T.pen, plek = parts.length ? midden() : [0, 0]; doe(() => { const P = plaatsen({ pen: b, vul, vorm: 'tekst', stapel: 'los', pts: L.flat(), loops: L, dicht: true, vast: true, set: { ...T.set[b], size: Math.min(T.set[b].size, .13), rand: T.set[b].rand * .4 }, plat: T.plat, kleur: T.kleur[b], kleur2: T.kleur2[b], seed: 4 }, { ...PLAT, O: [...plek, 0] }, [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]]); return P && [...parts, bovenop(P)] }); naarSchik() };

// eigen penselen
let eigen = LS.get('eigen', []); const kies = p => { T.pen = p; bewaarInst(); hernieuw() };
function toonEigen() { $('eigen').replaceChildren(...eigen.map((q, i) => { const b = document.createElement('button'); const k = document.createElement('i'); k.style.background = q.kleur; b.append(k, q.naam); b.title = 'Dubbelklik om te verwijderen'; b.onclick = () => { T.set[q.pen] = { ...q.set }; T.kleur[q.pen] = q.kleur; T.kleur2[q.pen] = q.kleur2; kies(q.pen) }; b.ondblclick = () => { eigen.splice(i, 1); LS.set('eigen', eigen); toonEigen() }; return b })) }
$('penbewaar').onclick = () => { const b = T.pen, n = eigen.filter(q => q.pen == b).length + 1; eigen.push({ naam: BR[b].naam + ' ' + n, pen: b, set: { ...T.set[b] }, kleur: T.kleur[b], kleur2: T.kleur2[b] }); eigen = eigen.slice(-12); LS.set('eigen', eigen); toonEigen() };
$('gok').onclick = () => { const ks = Object.keys(BR), b = ks[Math.random() * ks.length | 0], r = Math.random, s = T.set[b]; Object.assign(s, { size: .06 + r() * .2, bol: .5 + r() * .9, chaos: r() * .7, rand: r() < .5 ? 0 : r() * .5, deuk: r() * .6, k: r() * .1, begin: ['rond', 'spits', 'bol'][r() * 3 | 0], einde: ['rond', 'spits', 'bol'][r() * 3 | 0] }); T.kleur[b] = PAL[r() * PAL.length | 0]; T.kleur2[b] = PAL[r() * PAL.length | 0]; kies(b) };
const bewaarInst = () => LS.set('inst', { set: T.set, kleur: T.kleur, kleur2: T.kleur2, pen: T.pen });

// schets eronder
let schetsM = null; $('schets').onclick = () => $('schetsf').click(); $('schetsf').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f), im = new Image; im.onload = () => { URL.revokeObjectURL(u); wegSchets(); const t = new THREE.Texture(im); t.needsUpdate = true; t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; const a = im.width / im.height, h = Math.min(2.6, 3.4 / a); schetsM = new THREE.Mesh(new THREE.PlaneGeometry(h * a, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .5, depthWrite: false })); scene.add(schetsM); $('schetsweg').hidden = false; vlakken() }; im.onerror = () => meld('Die afbeelding kan ik niet openen.'); im.src = u };
function wegSchets() { if (schetsM) { scene.remove(schetsM); schetsM.material.map.dispose(); schetsM = null } $('schetsweg').hidden = true; vuil = true } $('schetsweg').onclick = wegSchets;

// ---------- opslaan en exporteren ----------
const inClaude = () => !!window.claude?.use; let dlp; const dl = () => dlp ??= inClaude() ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
async function geef(naam, data, type) {
  const b = data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' });
  if (inClaude()) { const d = await dl(); if (!d) return meld('Downloaden kan hier niet. Open Kneed als bestand in je browser.'); try { await d.save({ filename: naam, data: b }); meld('Bewaard: ' + naam) } catch (e) { if (e.code != 'declined') meld(e.code == 'rejected_extension' ? 'Dit bestandstype mag hier niet. In de losse versie van Kneed wel.' : 'Bewaren lukte niet. Probeer het nog eens.') } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = naam; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4);
}
const bezig = async (b, fn) => { const t = b.textContent; b.disabled = true; b.textContent = 'Even geduld'; await new Promise(r => setTimeout(r, 30)); try { await fn() } catch (e) { console.error(e); meld('Dat lukte niet. Probeer een kleinere maat.') } b.textContent = t; b.disabled = false };
$('bewaar').onclick = e => bezig(e.currentTarget, async () => { const b = await pack(parts, { decor: LS.get('decor') }); await geef(inClaude() ? 'kneed-tekening.zip' : 'tekening.kneed', inClaude() ? zip([['tekening.kneed', new Uint8Array(await b.arrayBuffer())]]) : b) });
$('open').onclick = () => $('bestand').click(); $('bestand').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const k4 = new DataView(await f.slice(0, 30).arrayBuffer()), r = await unpack(k4.getUint16(0) == 0x504b ? f.slice(30 + k4.getUint16(26, true), 30 + k4.getUint16(26, true) + k4.getUint32(18, true)) : f); doe(() => r.parts); const d = r.extra?.decor; if (d) /^#[0-9a-f]{6}$/i.test(d.e) ? zetDecor(0, d.e) : zetDecor(d.k); passen() } catch { meld('Dit is geen tekening van Kneed.') } };
$('uit').onclick = () => { const n = parts.reduce((a, p) => a + p.geo.nq, 0); $('telling').textContent = `Je tekening is al echt 3D: ${parts.length} ${parts.length == 1 ? 'deel' : 'delen'} en ${n.toLocaleString('nl-BE')} vierhoeken, met kleuren en materialen.`; const el = stukken(); $('printtip').textContent = el > 1 ? `Let op: je tekening bestaat uit ${el} stukken die elkaar niet raken. Die komen ook los uit de printer.` : 'Alles hangt aan elkaar, dus je print is één stuk.'; $('dlg').showModal(); kaart() }; const stukken = () => { const P = parts.slice(); let n = 0; while (P.length) { n++; const q = [P.pop()]; while (q.length) { const a = q.pop(); for (let i = P.length; i--;) if (touches(P[i], a)) q.push(...P.splice(i, 1)) } } return n };
$('dicht').onclick = () => $('dlg').close();
groep('tabs', 't', t => { $$('.blad').forEach(b => b.hidden = b.dataset.b != t); if (t == 'kaart') kaart() });
$('xobj').onclick = e => bezig(e.currentTarget, () => { const o = toOBJ(parts.map(p => p.geo), 'kneed'); return geef('kneed-blender.zip', zip([['kneed.obj', o.obj], ['kneed.mtl', o.mtl]])) });
$('xglb').onclick = e => bezig(e.currentTarget, () => { const g = toGLB(parts.map(p => p.geo)); return inClaude() ? geef('kneed-glb.zip', zip([['kneed.glb', g]])) : geef('kneed.glb', g) });
$('xstl').onclick = e => bezig(e.currentTarget, async () => { const s = toSTL(parts.map(p => p.geo), +$('mm').value, $('lig').checked); await geef('kneed.stl', s.data); meld('Maat: ' + s.maat.map(v => Math.round(v)).join(' × ') + ' mm') });
$('xpng').onclick = e => bezig(e.currentTarget, async () => { const g = G_, w = +$('px').value; let asp = 1; if (V.d3 < .5) asp = Math.max(.4, Math.min(2.5, (g.hi[1] - g.lo[1]) / (g.hi[0] - g.lo[0]))); const c = kiekje(w, Math.round(w * asp), { marge: .05, bg: $('trans').checked ? null : 1, schaduw: !$('trans').checked && $('schaduw').checked }); await geef('kneed.png', await new Promise(r => c.toBlob(r))) });
let kaartEigen = null; $('kbg').addEventListener('input', e => { kaartEigen = e.target.value }); let kst = 'lig'; groep('kr', 'k', k => { kst = k; kaart() }); $$('#kbg,#krand,#kgr,#ktekst,#kachter,#kpapier').forEach(i => i.addEventListener('input', () => { clearTimeout(kaart.t); kaart.t = setTimeout(kaart, 120) }));
function maakKaart(dpi) {
  const [mw, mh] = kst == 'lig' ? [148, 105] : [105, 148], q = dpi / 25.4, w = Math.round(mw * q), h = Math.round(mh * q), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), r = $('krand').checked ? 5 * q : 0, t = $('ktekst').value.trim(); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); if (kaartEigen) { x.fillStyle = kaartEigen; x.fillRect(r, r, w - 2 * r, h - 2 * r) } else vulDecor(x, r, r, w - 2 * r, h - 2 * r);
  const th = t ? 15 * q : 0, iw = Math.round(w - 2 * r), ih = Math.round(h - 2 * r - th); x.drawImage(kiekje(iw, ih, { marge: 1 - $('kgr').value / 100, schaduw: V.d3 < .5 && $('schaduw').checked }), r, r);
  if (t) { let f = 8 * q; x.font = `700 ${f}px Tahoma,Verdana,sans-serif`; const mw_ = x.measureText(t).width; if (mw_ > iw * .92) f *= iw * .92 / mw_; x.font = `700 ${f}px Tahoma,Verdana,sans-serif`; const b = rgb(kaartEigen || decor.bg[decor.bg.length - 1][0]); x.fillStyle = b[0] * .3 + b[1] * .6 + b[2] * .1 > .5 ? '#111' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h - r - th * .55) } return { c, mw, mh };
}
function achterkant(w, h, mw, mh) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), q = w / mw; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#555'; x.lineWidth = .3 * q; x.beginPath(); if (mw > mh) { x.moveTo(w / 2, 10 * q); x.lineTo(w / 2, h - 10 * q) } else { x.moveTo(10 * q, h / 2); x.lineTo(w - 10 * q, h / 2) } const x0 = mw > mh ? w / 2 + 8 * q : 25 * q, y0 = mw > mh ? h * .5 : h * .68; for (let i = 0; i < 4; i++) { x.moveTo(x0, y0 + i * 10 * q); x.lineTo(w - 10 * q, y0 + i * 10 * q) } x.rect(w - 30 * q, mw > mh ? 10 * q : h / 2 + 5 * q, 20 * q, mw > mh ? 24 * q : 20 * q); x.stroke(); return c }
function kaart() { if (!parts.length || $('dlg').querySelector('[data-b=kaart]').hidden) return; if (!kaartEigen) $('kbg').value = decor.bg[decor.bg.length - 1][0]; const { c } = maakKaart(110), v = $('kaartv'); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0) }
function bladen() { const { c, mw, mh } = maakKaart(300), z = [c]; if ($('kachter').checked) z.push(achterkant(c.width, c.height, mw, mh)); if ($('kpapier').value == 'a6') return z.map(k => ({ w: mw, h: mh, canvas: k })); const [W, H] = mw > mh ? [297, 210] : [210, 297], q = c.width / mw; return z.map(k => { const o = document.createElement('canvas'); o.width = Math.round(W * q); o.height = Math.round(H * q); const x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); for (let i = 0; i < 4; i++) x.drawImage(k, Math.round((i % 2) * mw * q), Math.round((i >> 1) * mh * q)); x.strokeStyle = '#bbb'; x.lineWidth = 1; x.beginPath(); x.moveTo(mw * q, 0); x.lineTo(mw * q, o.height); x.moveTo(0, mh * q); x.lineTo(o.width, mh * q); x.stroke(); return { w: W, h: H, canvas: o } }) }
$('kpdf').onclick = e => bezig(e.currentTarget, async () => geef('kneed-postkaart.pdf', await toPDF(bladen()))); $('kpng').onclick = e => bezig(e.currentTarget, async () => geef('kneed-postkaart.png', await new Promise(r => maakKaart(300).c.toBlob(r))));
$('kprint').onclick = e => bezig(e.currentTarget, async () => { const B = bladen(), d = $('druk'), u = B.map(b => b.canvas.toDataURL('image/jpeg', .93)); d.innerHTML = `<style>@page{size:${B[0].w}mm ${B[0].h}mm;margin:0}@media print{html,body{display:block!important;height:auto!important;overflow:visible!important;background:#fff!important}body>*:not(#druk){display:none!important}#druk{display:block!important}#druk img{display:block;width:${B[0].w}mm;height:${B[0].h - .2}mm;break-after:page}#druk img:last-child{break-after:auto}}</style>` + u.map(s => `<img alt="" src="${s}">`).join(''); await Promise.all($$('img', d).map(i => i.decode().catch(() => { }))); $('dlg').close(); print() });
if (inClaude() || self != top) $('kprint').hidden = true;

// ---------- vanzelf bewaren ----------
const db = () => new Promise((r, x) => { const q = indexedDB.open('kneed', 1); q.onupgradeneeded = () => q.result.createObjectStore('t'); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error) });
const bak = async (m, v) => { const d = await db(); return new Promise((r, x) => { const q = m == 'w' ? d.transaction('t', 'readwrite').objectStore('t').put(v, 'laatst') : d.transaction('t').objectStore('t').get('laatst'); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error) }) };
let klaar = false; function bewaarStil() { if (!klaar) return; clearTimeout(bewaarStil.t); bewaarStil.t = setTimeout(async () => { try { await bak('w', await pack(parts, {})) } catch { } }, 1500) }

// ---------- begin ----------
function voorbeeld() { // een kleine tekening om mee te starten
  const I = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], sp = [...I, [[-1, 0, 0], [0, 1, 0], [0, 0, 1]]], z = (L, s, c = I) => voegToe(L, { ...s, vorm: 'vrij' }, PLAT, c); let L = [];
  L = z(L, S_('doorn', 'lijn', lijst([[-1.35, -.55], [-.8, -.25], [-.2, -.2], [.5, .1], [1.05, .62]]), { size: .095, einde: 'spits', begin: 'spits', seed: 9 }));
  L = z(L, S_('druip', 'lijn', lijst([[-1.28, .62], [-1, .78], [-.7, .66], [-.42, .8]]), { size: .1, stapel: 'los', z: .16, seed: 4 }));
  L = z(L, S_('zand', 'lijn', lijst([[.55, -.95], [.95, -.55], [1.35, -.8], [1.2, -.2], [.75, .02], [1.1, .3], [1.5, .1]]), { size: .045, stapel: 'los', z: .2, chaos: .1 }));
  const blob = []; for (let i = 0; i < 70; i++) { const a = i / 70 * 6.2832, r = .43 + .15 * Math.cos(5 * (a - 1.5708)); blob.push([Math.cos(a) * r + .05, Math.sin(a) * r + .1, 0, 1]) }
  let k = z([], S_('parel', 'kussen', blob, { bol: .78, chaos: 0, z: .22 })); const op = (x, y, d = 0) => [x, y, (pick(k, [x, y, 6], [1e-9, 1e-9, -1])?.p[2] ?? .4) + d]; k = z(k, S_('klei', 'lijn', lijst([op(-.09, .05, .01), op(-.02, -.02, .01), op(.12, -.02, .01), op(.19, .05, .01)]), { stapel: 'druk', size: .04, chaos: 0 })); k = z(k, S_('noppen', 'lijn', lijst([op(-.06, .2)]), { size: .05, kleur: '#16161a', stapel: 'los' })); k = z(k, S_('noppen', 'lijn', lijst([op(.16, .2)]), { size: .05, kleur: '#16161a', stapel: 'los' })); L = [...L, ...k];
  L = z(L, S_('ijzer', 'lijn', lijst([[-1.1, -1.02], [-.6, -.86], [-.1, -1.05], [.32, -.86]]), { size: .12, stapel: 'los', z: .1, seed: 3 }));
  L = z(L, S_('lak', 'kussen', cirk(-.86, -.72, .13), { kleur: '#e2352b', bol: 1, stapel: 'los', z: .24, chaos: 0, deuk: 0 })); L = z(L, S_('sticker', 'kussen', vorm('kruis', .24, 1.25, .92, 1.2), { vast: true, kleur: '#ec3fc0', bol: .9, stapel: 'los', z: .1, size: .13 })); return L;
}
(async () => {
  const i = LS.get('inst'); if (i) { for (const b in BR) { Object.assign(T.set[b], i.set?.[b]); if (/^#[0-9a-f]{6}$/i.test(i.kleur?.[b])) T.kleur[b] = i.kleur[b]; if (/^#[0-9a-f]{6}$/i.test(i.kleur2?.[b])) T.kleur2[b] = i.kleur2[b] } if (BR[i.pen]) T.pen = i.pen }
  const dc = LS.get('decor'); if (dc && /^#[0-9a-f]{6}$/i.test(dc.e)) zetDecor(0, dc.e); else zetDecor(DECOR[dc?.k] ? dc.k : 'studio');
  new ResizeObserver(maat).observe($('doek')); maat(); licht(); hernieuw(); toonEigen(); hint(); lus(); let oud = null; try { oud = await bak('r') } catch { }
  try { parts = oud ? (await unpack(oud)).parts : voorbeeld() } catch (e) { console.error(e); parts = [] } if (!parts.length && !oud) parts = voorbeeld(); toon(); passen(); klaar = true; window.kneedKlaar = 1; await plaatjes(); window.kneedKlaar = 2;
})();
