// ---------- korrel en oud beeld: papier, korrel en weefsel liggen als dunne vellen over het hele blad, de rest is een laatste ronde over de tekening ----------
// de getallen komen van opgemeten voorbeelden: drukwerk heeft zwart rond 30 en wit rond 190, met een weefsel van 2 punten op een beeld van 900 hoog; een oud scherm heeft een korrel van 3 à 4 punten en te harde randen
// korrelS: hoe groot een punt is op een beeld van w bij h. Ze is even groot tegenover je tekening als op het scherm wanneer alles in beeld staat, ook op een smal en hoog beeld
const korrelS = (w, h) => Math.min(W_, H_) / 900 * Math.max(w / W_, h / H_), vervaagd = () => `rgba(120,103,74,${DL.r.fd / 100 * .33})`; // één egale laag trekt zwart omhoog en wit omlaag
function korrelVel(wat, s) { // een tegel die aan alle kanten doorloopt: 'korrel' of 'weefsel'
  const c = document.createElement('canvas'), x = c.getContext('2d'), rij = n => Float32Array.from({ length: n }, () => Math.random()), klok = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const d = wat == 'weefsel' ? Math.max(1, Math.round(1.1 * s)) : Math.max(1, DL.r.kw * s), n = wat == 'weefsel' ? 2 * Math.round(256 / d) : Math.round(512 / d), N = c.width = c.height = Math.round(n * d), I = x.createImageData(N, N), D = I.data;
  if (wat == 'weefsel') { // draden over en onder elkaar: om de andere plek een donker gaatje, en geen draad is even dik
    const R = rij(n), K = rij(n); for (let y = 0; y < N; y++) for (let q = 0; q < N; q++) { const i = q / d | 0, j = y / d | 0, vol = d < 3 ? 1 : Math.sin((q % d + .5) / d * Math.PI) * Math.sin((y % d + .5) / d * Math.PI) * 1.6; D[(y * N + q) * 4 + 3] = 255 * Math.min(1, (i + j & 1 ? .08 : .5) * (.55 + .25 * R[j] + .2 * K[i]) * (.7 + .6 * Math.random()) * vol) }
  } else { const G = Float32Array.from({ length: n * n }, klok), z = t => t * t * (3 - 2 * t); for (let y = 0; y < N; y++) for (let q = 0; q < N; q++) { const a = q / N * n, b = y / N * n, i = a | 0, j = b | 0, u = z(a - i), v = z(b - j), g = (p, r) => G[r % n * n + p % n], w = (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v, o = (y * N + q) * 4; D[o] = D[o + 1] = D[o + 2] = w > 0 ? 255 : 0; D[o + 3] = Math.min(255, Math.abs(w) * (w > 0 ? 255 : 80)) } } // licht en donker, op wit blijft er bijna niets van over
  x.putImageData(I, 0, 0); return c;
}
const KORRELS = { korrel: 'kg', weefsel: 'wf' };
function korrelToon() { // op het scherm: twee vellen boven je tekening, de schuif is hun dekking
  const s = korrelS(W_, H_) * PR; for (const [wat, k] of Object.entries(KORRELS)) { const e = $(wat), a = DL.r[k] / 100; e.style.opacity = a; if (!a || !W_) continue; const sl = [wat, Math.round(s * 20), wat == 'korrel' && DL.r.kw].join(); if (e.dataset.s == sl) continue; e.dataset.s = sl; const c = korrelVel(wat, s); e.style.background = `url(${c.toDataURL()})`; e.style.backgroundSize = c.width / PR + 'px' }
}
function korrelOp(x, w, h, bg) { // hetzelfde op je beeld. Zonder achtergrond alleen op de tekening zelf
  x.save(); x.globalCompositeOperation = bg ? 'source-over' : 'source-atop'; if (DL.r.fd) { x.fillStyle = vervaagd(); x.fillRect(0, 0, w, h) }
  for (const [wat, k] of Object.entries(KORRELS)) if (DL.r[k]) { x.globalAlpha = DL.r[k] / 100; x.fillStyle = x.createPattern(korrelVel(wat, korrelS(w, h)), 'repeat'); x.fillRect(0, 0, w, h) } x.restore();
}
// de laatste ronde: grove pixels, kleuren die niet recht op elkaar liggen, en randen die te hard zijn bijgescherpt
const naAan = () => !!(DL.r.px || DL.r.hr || DL.r.kv), qGrof = qMat({ blending: THREE.NoBlending }), qNa = qMat({ blending: THREE.NoBlending }); qGrof.uniforms.d = { value: new THREE.Vector2() };
Object.assign(qNa.uniforms, { m: { value: new THREE.Vector2() }, r: { value: new THREE.Vector4() }, b: { value: new THREE.Vector3() }, vast: { value: 0 } });
qGrof.fragmentShader = 'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=texture2D(t,u+d*(vec2(i,j)-1.5)/4.);gl_FragColor=c/16.;}';
// b = de kleur erachter: een harde rand hangt af van wat ernaast ligt. Bij een foto erachter, of een effect waar de look niet over gaat, blijft alles binnen de vorm (vast)
qNa.fragmentShader = `uniform sampler2D t;uniform vec2 m;uniform vec4 r;uniform vec3 b;uniform float vast;varying vec2 u;
vec4 S(vec2 p){p=p*m-.5;vec2 f=fract(p);return texture2D(t,(floor(p)+.5+smoothstep(.5-r.w,.5+r.w,f))/m);}
vec3 K(vec2 p){vec4 c=S(p);return c.rgb+(1.-c.a)*b;}
void main(){vec2 o=vec2(r.x,r.x*.35);vec4 c=S(u);float a=max(c.a,max(S(u+o).a,S(u-o).a));vec3 k=vec3(K(u+o).r,K(u).g,K(u-o).b);
if(r.z>0.){vec3 w=vec3(0.);for(int i=0;i<12;i++){float h=float(i)*2.618,q=i<6?.55:1.;w+=K(u+vec2(cos(h),sin(h))*q*r.y*vec2(m.y/m.x,1.));}k=clamp(k+(k-w/12.)*r.z,0.,1.);}
if(vast>.5)a=c.a;else{vec3 e=max((k-b)/max(1.-b,.02),(b-k)/max(b,.02));a=clamp(max(a,max(e.r,max(e.g,e.b))),0.,1.);}
gl_FragColor=vec4(clamp(k-(1.-a)*b,0.,a),a);}`;
function naBeeld(A, van, doel) { // A = de stapel, die houdt de tussenbeelden vast
  const s = korrelS(A.w, A.h), R = DL.r, p = R.px ? (1 + R.px / 100 * 6) * s : 1, w = Math.max(8, Math.round(A.w / p)), h = Math.max(8, Math.round(A.h / p)); if (A.pg?.width != w || A.pg?.height != h) { A.pg?.dispose(); A.pg = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }) }
  qGrof.uniforms.t.value = van.texture; qGrof.uniforms.d.value.set(1 / w, 1 / h); teken1(qGrof, A.pg);
  const L = decor.bg.map(b => new THREE.Color(b[0])), b = qNa.uniforms.b.value.set(0, 0, 0); for (const k of L) b.add(new THREE.Vector3(k.r, k.g, k.b)); b.divideScalar(L.length);
  qNa.uniforms.t.value = A.pg.texture; qNa.uniforms.m.value.set(w, h); qNa.uniforms.r.value.set(R.kv / 100 * 4 * s / A.w, 5 * s / A.h, R.hr / 100 * 2.6, .5 - R.px / 100 * .36); qNa.uniforms.vast.value = fxRond() && !DL.fl || beeldAan() ? 1 : 0; teken1(qNa, doel);
}
