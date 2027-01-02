// ---------- echt licht: stralen door je tekening ----------
// Je tekening wordt een blok met per cel de afstand tot de huid en de kleur ervan. De videokaart schiet daar vanaf elk stukje huid stralen doorheen: wat vrij ligt ziet de lucht, wat ingesloten ligt krijgt licht van wat ernaast zit, met de kleur daarvan.
// De uitkomst hangt niet af van de camera. Daarom reken ik haar één keer uit als je stilzit, en is draaien en opslaan daarna even snel als anders. De schaduw van de grote lamp blijft van de schaduwkaart komen, die is fijner.
function elVol(d, stap) { // speelgoed heeft grote vlakken met alleen punten op de hoeken. Zonder punten ertussen zitten er gaten in het blok
  const { P, N, C, M, m } = d, s = Math.hypot(m[0], m[1], m[2]), p = [], n = [], c = [], a = []; for (let t = 0; t < P.length / 9; t++) {
    const i = t * 9, h = t * 12, af = (x, y) => Math.hypot(P[i + x] - P[i + y], P[i + x + 1] - P[i + y + 1], P[i + x + 2] - P[i + y + 2]) * s, k = Math.max(1, Math.ceil(Math.max(af(0, 3), af(3, 6), af(6, 0)) / stap));
    for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const U = u / k, V = v / k, W = 1 - U - V; for (let q = 0; q < 3; q++) p.push(W * P[i + q] + U * P[i + 3 + q] + V * P[i + 6 + q]); for (let q = 0; q < 4; q++) { n.push(W * N[h + q] + U * N[h + 4 + q] + V * N[h + 8 + q]); c.push(C[h + q]); a.push(M[h + q]) } } }
  return { ...d, P: p, N: n, C: c, M: a };
}
function veldVan({ D, max, min }) { // D = [{ P, N, C, cs, M, m, k }]: punten, normalen, kleuren (maal cs) en materialen, m = plaats in de wereld (16 getallen), k = kleurwissel van de laag (9 getallen) of niets, vlak = elke drie punten zijn een groot vlak
  D = D.map(d => d.vlak ? elVol(d, min * .8) : d);
  const glas = s => s == 20 || s == 32, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], W = D.map(({ P, M, m }) => { const w = new Float32Array(P.length); for (let i = 0, v = 0; i < P.length; i += 3, v += 4) { if (glas(M[v + 3] >> 8)) { w[i] = NaN; continue } for (let a = 0; a < 3; a++) { const q = w[i + a] = m[a] * P[i] + m[a + 4] * P[i + 1] + m[a + 8] * P[i + 2] + m[a + 12]; if (q < lo[a]) lo[a] = q; if (q > hi[a]) hi[a] = q } } return w }); if (lo[0] > hi[0]) return null;
  const RAND = 4, ver = hi.map((v, a) => v - lo[a]); let cel = Math.max(min, Math.max(...ver) / (250 - 2 * RAND)); for (let i = 0; i < 20; i++) cel = Math.max(cel, Math.cbrt(ver.reduce((s, v) => s * (v + 2 * RAND * cel), 1) / max));
  const n = ver.map(v => Math.ceil(v / cel) + 2 * RAND + 1), o = lo.map(v => v - RAND * cel), [X, Y, Z] = n, XY = X * Y, tot = XY * Z;
  // wat er in een cel aan punten ligt, tel ik samen. Kijkt een punt de andere kant op (de achterkant van iets duns), dan krijgt dat een eigen plaats
  const vak = new Int32Array(tot).fill(-1); let S = new Float32Array(3e5), nog = new Int32Array(3e4), ns = 0;
  D.forEach(({ N, C, cs, m, k }, d) => { const w = W[d]; for (let i = 0, v = 0; i < w.length; i += 3, v += 4) {
    if (!(w[i] >= lo[0])) continue; const a = N[v], b = N[v + 1], c = N[v + 2]; let x = m[0] * a + m[4] * b + m[8] * c, y = m[1] * a + m[5] * b + m[9] * c, z = m[2] * a + m[6] * b + m[10] * c; const l = Math.sqrt(x * x + y * y + z * z); if (!l) continue; x /= l; y /= l; z /= l;
    const g = (Math.round((w[i + 2] - o[2]) / cel) * Y + Math.round((w[i + 1] - o[1]) / cel)) * X + Math.round((w[i] - o[0]) / cel); let s = vak[g]; while (s >= 0 && S[s * 10 + 3] * x + S[s * 10 + 4] * y + S[s * 10 + 5] * z < 0) s = nog[s];
    if (s < 0) { if (ns == nog.length) { const A = new Float32Array(S.length * 2), B = new Int32Array(ns * 2); A.set(S); B.set(nog); S = A; nog = B } s = ns++; nog[s] = vak[g]; vak[g] = s } const q = s * 10; let r = C[v] * cs, e = C[v + 1] * cs, u = C[v + 2] * cs; if (k) [r, e, u] = [0, 3, 6].map(j => Math.max(0, k[j] * r + k[j + 1] * e + k[j + 2] * u));
    S[q] += w[i]; S[q + 1] += w[i + 1]; S[q + 2] += w[i + 2]; S[q + 3] += x; S[q + 4] += y; S[q + 5] += z; S[q + 6] += r; S[q + 7] += e; S[q + 8] += u; S[q + 9]++
  } });
  for (let q = 0; q < ns * 10; q += 10) { const t = S[q + 9], l = Math.hypot(S[q + 3], S[q + 4], S[q + 5]) || 1; for (const j of [0, 1, 2, 6, 7, 8]) S[q + j] /= t; for (const j of [3, 4, 5]) S[q + j] /= l; for (let j = 0; j < 3; j++) S[q + j] = (S[q + j] - o[j]) / cel } // vanaf hier in cellen
  // voor elke cel de dichtste cel met huid, as na as (Felzenszwalb)
  const D2 = new Float32Array(tot).fill(1e9), bij = vak.slice(), L = Math.max(X, Y, Z), f = new Float64Array(L), g = new Int32Array(L), v = new Int32Array(L), z = new Float64Array(L + 1); for (let i = 0; i < tot; i++) if (vak[i] >= 0) { D2[i] = 0; bij[i] = i }
  const lijn = (b, st, m) => { let k = -1; for (let q = 0, i = b; q < m; q++, i += st) { f[q] = D2[i]; g[q] = bij[i]; if (f[q] >= 1e9) continue; let s = -1e9; while (k >= 0) { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * (q - p)); if (s > z[k]) break; k--; s = -1e9 } v[++k] = q; z[k] = s } if (k < 0) return; for (let q = 0, i = b, j = 0; q < m; q++, i += st) { while (j < k && z[j + 1] < q) j++; const p = v[j]; D2[i] = (q - p) * (q - p) + f[p]; bij[i] = g[p] } };
  for (let c = 0; c < Z; c++) for (let b = 0; b < Y; b++) lijn((c * Y + b) * X, 1, X); for (let c = 0; c < Z; c++) for (let a = 0; a < X; a++) lijn(c * XY + a, X, Y); for (let b = 0; b < Y; b++) for (let a = 0; a < X; a++) lijn(b * X + a, XY, Z);
  const A = new Uint16Array(tot), K = new Uint8Array(tot * 4), huid = [], F = new Float32Array(1), B = new Int32Array(F.buffer), half = x => { F[0] = x; const b = B[0], e = (b >> 23 & 255) - 112; return b >> 16 & 32768 | (e <= 0 ? 0 : e << 10 | b >> 13 & 1023) };
  for (let c = 0, i = 0; c < Z; c++) for (let b = 0; b < Y; b++) for (let a = 0; a < X; a++, i++) {
    const m = bij[i], r0 = D2[i]; if (r0 > 9) { A[i] = half(Math.min(60, Math.sqrt(r0) - .5)); continue }
    let e = 1e9, t = -1; const mc = m / XY | 0, mb = (m - mc * XY) / X | 0, ma = m % X, L_ = []; for (let w = Math.max(0, mc - 1); w <= Math.min(Z - 1, mc + 1); w++) for (let h = Math.max(0, mb - 1); h <= Math.min(Y - 1, mb + 1); h++) for (let u = Math.max(0, ma - 1); u <= Math.min(X - 1, ma + 1); u++) for (let s = vak[(w * Y + h) * X + u]; s >= 0; s = nog[s]) { const q = s * 10, dx = a - S[q], dy = b - S[q + 1], dz = c - S[q + 2], r = dx * dx + dy * dy + dz * dz; L_.push(q, r, dx * S[q + 3] + dy * S[q + 4] + dz * S[q + 5]); if (r < e) { e = r; t = q } }
    let som = 0, sw = 0; for (let j = 0; j < L_.length; j += 3) { const q = L_[j]; if (S[q + 3] * S[t + 3] + S[q + 4] * S[t + 4] + S[q + 5] * S[t + 5] < .3) continue; const w = Math.exp(e - L_[j + 1]); som += w * L_[j + 2]; sw += w } som /= sw; // het vlak door de punten eromheen: gladder dan het dichtste punt alleen
    const r = Math.sqrt(e), u = Math.min(1, Math.max(0, r - 1)), d = som + (Math.sign(som) * r - som) * u; A[i] = half(d); for (let j = 0; j < 3; j++) K[i * 4 + j] = Math.sqrt(Math.min(1, S[t + 6 + j])) * 255; K[i * 4 + 3] = 255; if (d > -.7 && d < 1.9) huid.push(a, b, c, 0)
  }
  return { o, cel, n, A, K, H: new Uint8Array(huid) };
}
// <scherm>
// hoeveel ik reken hangt af van hoe snel deze computer de eerste keer was: [rondes om op te warmen, alle rondes, stralen per ronde, maat van de vloer, grootste blok, kleinste cel, weerspiegeling van de rest]. Iedereen begint op 1
const ELS = [[4, 28, 4, 160, 1.1e6, .016, 0], [4, 28, 4, 160, 1.1e6, .016, 1], [6, 46, 8, 256, 3.2e6, .011, 1]];
const EL = { v: null, k: '', lk: '', vk: '', n: 0, nr: 0, kijk: true, R: {}, P: [{}, {}], ms: +LS.get('lichtms') || 0, prog: 0 }, elKeur = () => EL.q = !EL.ms ? 1 : EL.ms < 3 ? 2 : EL.ms < 12 ? 1 : 0, elU_ = (o) => Object.fromEntries(Object.entries(o).map(([k, value]) => [k, { value }]));
elKeur(); const elSet_ = () => elU_({ uEl: new THREE.Vector4(0, ELS[EL.q][6], 1, 1), uElO: new THREE.Vector4(0, 0, 0, 1), uElN: new THREE.Vector4(1, 1, 1, 1), uElT: new THREE.Vector2(1, 1), uElS: null, uElA: null, uElB: null, uElC: null, uElF: null, uElVm: new THREE.Matrix4 }), elGo_ = elU_({ uElG: new THREE.Vector4, uElGc: new THREE.Vector3, uElGm: new THREE.Matrix3 });
const elU = { ...elSet_(), ...elGo_ }, elW_ = { ...elSet_(), ...elGo_ }; elW_.uEl.value.x = 1; // elU = het licht dat je ziet, elW_ = het licht waar ik nog aan reken. Pas als dat klaar is wissel ik ze, zo zie je nooit half werk
Object.assign(uLook, elU); // uEl = [aan, weerspiegeling van de rest, is er een vloer, 1 / aantal rondes van de vloer]
// uElG.w is altijd 0: met een grens die pas bij het tekenen vaststaat schrijft Windows de lussen niet helemaal uit, want daar loopt de videokaart op vast
const EL_GL = `uniform vec4 uEl,uElO,uElN,uElG;uniform vec2 uElT;uniform vec3 uElGc;uniform mat3 uElGm;uniform mat4 uElVm;uniform highp sampler3D uElS;uniform highp sampler2D uElA,uElB,uElC,uElF;
float elD(vec3 p){return textureLod(uElS,((p-uElO.xyz)/uElO.w+.5)/uElN.xyz,0.).r*uElO.w;}
vec3 elG(vec3 p){vec2 e=vec2(uElO.w,0.);return normalize(vec3(elD(p+e.xyy)-elD(p-e.xyy),elD(p+e.yxy)-elD(p-e.yxy),elD(p+e.yyx)-elD(p-e.yyx))+1e-7);}
vec4 elV(sampler2D A,vec3 p){vec3 g=clamp((p-uElO.xyz)/uElO.w,vec3(1.),uElN.xyz-2.);float z=floor(g.z);vec2 q=g.xy+.5,a=vec2(mod(z,uElN.w),floor(z/uElN.w)),b=vec2(mod(z+1.,uElN.w),floor((z+1.)/uElN.w));return mix(textureLod(A,(a*uElN.xy+q)*uElT,0.),textureLod(A,(b*uElN.xy+q)*uElT,0.),g.z-z);} // de plakjes van het blok liggen naast elkaar in één plaatje
vec2 elDoos(vec3 o,vec3 d){vec3 i=1./(d+vec3(equal(d,vec3(0.)))*1e-6),a=(uElO.xyz+uElO.w-o)*i,b=(uElO.xyz+(uElN.xyz-2.)*uElO.w-o)*i,s=min(a,b),e=max(a,b);return vec2(max(0.,max(s.x,max(s.y,s.z))),min(e.x,min(e.y,e.z)));}
float elStraal(vec3 o,vec3 d,float m){vec2 b=elDoos(o,d);float t=b.x;b.y=min(b.y,m);for(int i=0;i<56+int(uElG.w);i++){if(t>=b.y)return -1.;float s=elD(o+d*t);if(s<.3*uElO.w)return t;t+=max(s,.5*uElO.w)*.96;}return -1.;} // hoe ver tot iets in de weg zit, -1 = niets
float elPat(vec3 p){ // wat er voor de lamp hangt: 1 = raam, 2 = lamellen, 3 = bladeren, 4 = bundel
 vec2 q=(uElGm*(p-uElGc)).xy/uElG.y;float z=uElG.z;
 if(uElG.x<1.5){vec2 a=abs(q);float m=.06;vec2 r=smoothstep(-z,z,vec2(.72,1.)-a)*smoothstep(-z,z,a-m);r.y*=smoothstep(-z,z,abs(a.y-.5)-m);return r.x*r.y;}
 if(uElG.x<2.5){float v=abs(fract(q.y*3.2)-.5),k=z*3.2;return smoothstep(-k,k,.27-v)*smoothstep(-z,z,1.3-abs(q.x));}
 if(uElG.x<3.5){float v=1.;for(int i=0;i<26+int(uElG.w);i++){vec2 h=fract(sin(vec2(i,i+40)*vec2(12.9898,78.233))*43758.5453),c=(h*2.-1.)*vec2(1.9,1.6);float a=6.2832*fract(h.x*7.3+h.y*3.1),s=mix(.22,.42,fract(h.y*9.7));vec2 d=q-c;d=vec2(cos(a)*d.x+sin(a)*d.y,cos(a)*d.y-sin(a)*d.x)/s;float l=abs(d.y)-.42*(1.-d.x*d.x);v*=smoothstep(-z/s,z/s,abs(d.x)<1.?l:max(l,abs(d.x)-1.+.0));}return v;}
 return smoothstep(-z*1.6,z*1.6,.8-length(q));}
float elGobo(vec3 p){return uElG.x<.5?1.:mix(elPat(p),1.,smoothstep(2.2,4.5,length(p-uElGc)/uElG.y));} // ver weg van je tekening loopt het patroon uit, anders zie je een harde rand aan de horizon
vec4 elVl(vec3 p){vec2 q=(uElVm*vec4(p,1.)).xy;if(uEl.x<.5||uEl.z<.5)return vec4(0.,0.,0.,1.);vec2 r=smoothstep(vec2(0.),vec2(.12),min(q,1.-q));vec4 f=textureLod(uElF,q,0.)*uEl.w;return mix(vec4(0.,0.,0.,1.),f,r.x*r.y);} // het licht op de vloer: rgb = wat je figuur erop kaatst, a = hoeveel van de lucht de vloer nog ziet
`;
// in het grote programma van de huid: eerst opzoeken, dan het licht van de lucht, de twee hulplampen en de weerspiegeling bijstellen
const EL_IN = `vec3 elE=vec3(0.),elPw=vec3(0.),elNw=vec3(0.,0.,1.);float elZ[3];elZ[0]=1.;elZ[1]=1.;elZ[2]=1.;float elW=0.;
if(uEl.x>0.||uElG.x>0.){mat3 q=transpose(mat3(viewMatrix));elPw=cameraPosition-q*vViewPosition;elZ[0]=elGobo(elPw);
if(uEl.x>0.){elNw=q*geometryNormal;vec3 h=elPw+elNw*uElO.w*.7;float d=elD(h);if(d>1.5*uElO.w)h-=elG(h)*(d-uElO.w*.7);vec4 a=elV(uElA,h);elW=smoothstep(.05,.3,a.a)*uEl.x;
if(elW>0.){elE=a.rgb/a.a;vec4 b=elV(uElB,h);b/=max(b.a,1e-3);elZ[1]=mix(1.,b.r,elW);elZ[2]=mix(1.,b.g,elW);}}}
`, EL_SP = `
vec4 elSp(vec3 p,vec3 n,vec3 d,float k){vec3 o=p+n*uElO.w*1.2;vec4 A=vec4(0.);float t=uElO.w*.8;vec2 b=elDoos(o,d);for(int i=0;i<32+uNul;i++){if(t>b.y||A.a>.96)break;vec3 q=o+d*t;float s=elD(q),r=k*t+.6*uElO.w,c=smoothstep(1.,-.35,s/r);
if(c>.01){vec4 v=elV(uElC,q-elG(q)*(s-uElO.w*.6));if(v.a>.05)A+=(1.-A.a)*c*smoothstep(.05,.45,v.a)*vec4(v.rgb/v.a,1.);}t+=max(s,.6*r);}
return A.a>.001?vec4(A.rgb/A.a,A.a):vec4(0.);}
`, EL_UIT = `
if(elW>0.){iblIrradiance=max(vec3(0.),(iblIrradiance+.0628)*mix(vec3(1.),elE,elW*uKijk.w)-.0628);
if(uEl.y>0.&&metalnessFactor>.3){vec3 R=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix);vec4 s=elSp(elPw,elNw,R,.05+.8*material.specularRoughness);s.a*=elW*smoothstep(.3,.7,metalnessFactor);radiance=mix(radiance,s.rgb,s.a);if(material.clearcoat>0.)clearcoatRadiance=mix(clearcoatRadiance,s.rgb,s.a);}}`; // alleen op metaal: op verf en plastic wordt het een vlekkerige streep
vloer.material.onBeforeCompile = s => { Object.assign(s.uniforms, elU); s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vElW;\nvoid main() {').replace('#include <fog_vertex>', 'vElW=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('void main() {', EL_GL + 'varying vec3 vElW;\nvoid main() {').replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', 'vec4 f=elVl(vElW);float a=opacity*(1.-getShadowMask()*elGobo(vElW));a=1.-(1.-a)*(1.-min(.9,opacity*1.5)*(1.-f.a));gl_FragColor=vec4(mix(color,f.rgb,.55*min(1.,dot(f.rgb,vec3(2.)))),a);') };
// ---------- uitrekenen op de videokaart ----------
const elB = elU_({ uNr: 0, uR: 4, uLz: new THREE.Vector3, uLt: new THREE.Vector3, uLv: new THREE.Vector3, uCz: new THREE.Color, uCt: new THREE.Color, uCv: new THREE.Color, uZs: 0, uKk: 1, envMap: null, uI: 1, uElK: null, uSa: null, uSb: null, uVo: new THREE.Vector3, uVa: new THREE.Vector3, uVb: new THREE.Vector3, uVn: new THREE.Vector3 });
const elMat = (kern, vlak) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...elW_, ...elB, uEnv: envRot, uGn: uLook.uGn, uGp: uLook.uGp, uGk: uLook.uGk }, ...(kern.includes('//+') ? { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true } : { blending: THREE.NoBlending }),
  vertexShader: vlak ? 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}' : 'uniform vec4 uElN;uniform vec2 uElT;varying vec3 vC;void main(){vC=position;gl_Position=vec4((vec2(mod(position.z,uElN.w),floor(position.z/uElN.w))*uElN.xy+position.xy+.5)*uElT*2.-1.,0.,1.);gl_PointSize=1.;}',
  fragmentShader: `#define ENVMAP_TYPE_CUBE_UV
vec4 envMapTexelToLinear(vec4 v){return RGBEToLinear(v);}
#include <cube_uv_reflection_fragment>
${EL_GL}uniform float uNr,uZs,uKk,uI;uniform vec3 uLz,uLt,uLv,uCz,uCt,uCv,uVo,uVa,uVb,uVn;uniform sampler2D envMap;uniform highp sampler2D uSa,uSb;uniform highp sampler3D uElK;uniform mat3 uEnv;uniform int uGn;uniform vec4 uGp[8];uniform vec3 uGk[8];varying ${vlak ? 'vec2 u' : 'vec3 vC'};
vec2 elH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xx+p.yz)*p.zy);}
vec2 elR(vec2 h,float i){return fract(h+i*vec2(.7548776662,.5698402910));}
vec3 elBol(vec2 r){float a=6.2831853*r.x,z=r.y*2.-1.;return vec3(sqrt(max(0.,1.-z*z))*vec2(cos(a),sin(a)),z);}
vec3 lucht(vec3 d,float r){return textureCubeUV(envMap,uEnv*d,r).rgb*uI;}
float L1(vec3 c){return dot(c,vec3(.3333));}
vec3 kaats(vec3 h){vec4 c=elV(uElC,h);return c.a>.02?c.rgb/c.a*uKk:vec3(0.);}
uniform int uR;
void main(){int R=uR${vlak ? '*2' : ''};${vlak ? '' : 'vec3 p=uElO.xyz+vC*uElO.w,n=elG(p),o=p-n*(elD(p)-uElO.w*1.1);vec2 h=elH(vC+.5);ivec2 ij=ivec2(gl_FragCoord.xy);'}${kern}}` });
const elStof = {
  // het licht uit de lucht en van de rest: rgb = gekaatst licht, a = hoeveel lucht dit stukje ziet
  // wat vlakbij botst telt minder mee: in een naad van een paar cellen breed weet ik niet precies genoeg waar de schaduw valt, en te veel licht daar ziet eruit als een gloeiend randje
  a: elMat(`//+
 vec3 E=vec3(0.);float z=0.;for(int i=0;i<R+int(uElG.w);i++){vec3 d=normalize(n+.999*elBol(elR(h,uNr*float(R)+float(i))));float l=L1(lucht(d,.5)),t=elStraal(o,d,1e4),v=dot(uVn,d),b=dot(uVo-o,uVn);
  if(t>=0.)E+=kaats(o+d*t)*min(1.,.15+t/(9.*uElO.w));else{if(uEl.z>.5&&v<-.001&&b<0.){vec4 g=elVl(o+d*(b/v));l*=g.a;E+=g.rgb*.5*uKk;}z+=l;}}
 gl_FragColor=vec4(E,z)/float(R);`),
  // gloed van neon en gloeilicht, alleen als dat er is. Apart van de lucht: samen in één programma loopt de videokaart vast
  g: elMat(`//+
 vec3 E=vec3(0.);for(int i=0;i<uGn;i++){float w=uGp[i].w;vec3 q=uGp[i].xyz+elBol(elR(h.yx,uNr*8.+float(i)))*sqrt(w)*.5-o;float m=length(q),t=elStraal(o,q/m,max(0.,m-.06-sqrt(w)*.6));E+=t<0.?uGk[i]/(m*m+w)*max(dot(n,q)/m*.6+.4,0.):vec3(0.);}
 gl_FragColor=vec4(E,0.);`),
  // welke lampen dit stukje zien, a = hoeveel lucht er zou zijn als niets in de weg zat
  b: elMat(`//+
 float s=0.;for(int i=0;i<R+int(uElG.w);i++)s+=L1(lucht(normalize(n+.999*elBol(elR(h,uNr*float(R)+float(i)))),.5));vec3 b=elBol(elR(h.yx,uNr)),l;vec3 v;
 l=normalize(uLt+b*.3);v.x=dot(l,n)>0.&&elStraal(o,l,1e4)<0.?1.:0.;l=normalize(uLv+b*.35);v.y=dot(l,n)>0.&&elStraal(o,l,1e4)<0.?1.:0.;l=normalize(uLz+b*uZs);v.z=dot(l,n)>0.&&elStraal(o,l,1e4)<0.?1.:0.;
 gl_FragColor=vec4(v,s/float(R));`),
  // samengeteld: hoeveel keer zoveel licht als wanneer er niets in de buurt was (.02 erbij: zo werkt het ook in het donker). Bewust een verhouding: zoekt de huid het omgevingslicht zelf nog eens op, dan maakt de driver van NVIDIA er na een seconde korrel van
  e: elMat(`vec4 a=texelFetch(uSa,ij,0),b=texelFetch(uSb,ij,0);vec3 l=lucht(n,1.);gl_FragColor=vec4(max(vec3(.2),(l*clamp(a.a/max(b.a,1e-4),0.,1.)+a.rgb/uNr+.02)/(l+.02)),1.);`),
  v: elMat(`vec4 b=texelFetch(uSb,ij,0);float t=max(dot(n,uLt),0.),u=max(dot(n,uLv),0.);gl_FragColor=vec4(mix(vec3(1.),b.rgb/uNr,vec3(smoothstep(-.1,.15,dot(n,uLt)),smoothstep(-.1,.15,dot(n,uLv)),1.)),1.);`),
  // wat elk stukje zelf weer uitstraalt: dat zien de stralen van de volgende ronde en de weerspiegeling
  c: elMat(`vec4 a=texelFetch(uSa,ij,0),b=texelFetch(uSb,ij,0);vec3 k=texelFetch(uElK,ivec3(vC),0).rgb;k=min(k*k,vec3(.92));vec3 E=lucht(n,1.)*clamp(a.a/max(b.a,1e-4),0.,1.)+a.rgb/uNr+uCz*max(dot(n,uLz),0.)*b.b/uNr*elGobo(p)+uCt*max(dot(n,uLt),0.)*b.r/uNr+uCv*max(dot(n,uLv),0.)*b.g/uNr;gl_FragColor=vec4(k*E,1.);`),
  f: elMat(`//+
 vec3 o=uVo+uVa*(u.x*2.-1.)+uVb*(u.y*2.-1.)+uVn*uElO.w*.4,E=vec3(0.);vec2 h=elH(vec3(floor(gl_FragCoord.xy),3.));float z=0.,s=0.;for(int i=0;i<R+int(uElG.w);i++){vec3 d=normalize(uVn+.999*elBol(elR(h,uNr*float(R)+float(i))));float l=L1(lucht(d,.5)),t=elStraal(o,d,1e4);s+=l;if(t>=0.)E+=kaats(o+d*t);else z+=l;}gl_FragColor=vec4(E/float(R),z/max(s,1e-4));`, 1),
};
const elS = new THREE.Scene(), elP = new THREE.Points(new THREE.BufferGeometry(), elStof.a); elP.frustumCulled = false; elS.add(elP);
const elDoek = (w, h) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }); t.texture.generateMipmaps = false; return t }; // vloeiend tussen de cellen
function elTeken(k, doel, wis) { const a = rd.autoClear; rd.autoClear = false; rd.setRenderTarget(doel); if (wis) rd.clear(); if (k == 'f') teken1(elStof.f, doel); else if (k) { elP.material = elStof[k]; rd.render(elS, quadC) } rd.autoClear = a; rd.setRenderTarget(null) }
function elVlak() { // de vloer onder je figuur, of het blad erachter: [punt, normaal] of niets
  const n = new THREE.Vector3(0, 1, 0), c = new THREE.Vector3(...zonVak.c); if (grondAan()) return [c.setY(landMaat().O[1]), n]; if (!vloer.visible) return null; n.set(0, 0, 1).applyQuaternion(vloer.quaternion); return [c.addScaledVector(n, n.dot(vloer.position) - n.dot(c)), n];
}
function elLampen() { // zet alle lampen klaar en geef een sleutel terug: verandert die, dan moet het licht opnieuw
  const B = elB, r = (l, v) => v.value.copy(l.position).normalize(), k = (l, v) => v.value.copy(l.color).multiplyScalar(l.intensity), M = zon.intensity; B.uLz.value.set(...licht.d); r(tegen, B.uLt); r(vul, B.uLv); k(zon, B.uCz); k(tegen, B.uCt); k(vul, B.uCv); B.uZs.value = .0049 * DL.r.zs * 1.2; B.uKk.value = DL.r.ka / 100; B.envMap.value = stof.envMap; B.uI.value = stof.envMapIntensity; gloedStel([wereld]);
  const V = elVlak(), R = zon.shadow.camera.right * 1.35; elW_.uEl.value.z = V ? 1 : 0; if (V) { const [c, n] = V, a = Math.abs(n.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0).cross(n).normalize(), b = n.clone().cross(a); B.uVo.value.copy(c); B.uVn.value.copy(n); B.uVa.value.copy(a).multiplyScalar(R); B.uVb.value.copy(b).multiplyScalar(R); const q = .5 / R; elW_.uElVm.value.set(a.x * q, a.y * q, a.z * q, .5 - a.dot(c) * q, b.x * q, b.y * q, b.z * q, .5 - b.dot(c) * q, n.x, n.y, n.z, -n.dot(c), 0, 0, 0, 1) }
  const n = uLook.uGn.value, f = A => Array.from(A, v => +v.toFixed(4)).join(), sl = (...L) => L.map(v => f(v.toArray())).join('|'); EL.vs = V ? sl(B.uVo.value, B.uVn.value, B.uVa.value) : '';
  return [sl(B.uLz.value, B.uLt.value, B.uLv.value, B.uCz.value, B.uCt.value, B.uCv.value, envRot.value, elU.uElG.value, elU.uElGm.value), stof.envMap?.uuid, f([B.uI.value, B.uKk.value, B.uZs.value]), ...uLook.uGp.value.slice(0, n).map((v, i) => sl(v, uLook.uGk.value[i]))].join('/');
}
function elMeshes() { const L = []; wereld.updateMatrixWorld(); wereld.traverseVisible(m => { const g = m.geometry; if (m.isMesh && g.attributes.sf && !g.isInstancedBufferGeometry && !g.waas && !((m.parent.mt?.dz || 0) > 40)) L.push(m) }); return L }
const elSleutel = L => L.map(m => m.geometry.uuid + m.matrixWorld.elements.map(v => v.toFixed(4)).join() + (m.parent.mt ? [m.parent.mt.kd, m.parent.mt.kk] : '')).join();
let elWerk = null; function elVraag(L, sl) { // het blok laat ik op de achtergrond maken
  const C = { Uint16Array: 1 / 65535, Uint8Array: 1 / 255 }, D = L.map(m => { const a = m.geometry.attributes, mt = m.parent.mt, grijs = m.speel; return { P: a.position.array, N: a.normal.itemSize == 4 ? a.normal.array : Float32Array.from({ length: a.normal.count * 4 }, (_, i) => i % 4 == 3 ? 0 : a.normal.array[(i >> 2) * 3 + i % 4]), C: a.color.array, cs: (grijs ? .5 : 1) * (C[a.color.array.constructor.name] || 1), M: a.aM.array, m: m.matrixWorld.elements.slice(), vlak: !!grijs, k: mt && (mt.kd || mt.kk != null) ? kleurM(mt) : null } });
  if (!elWerk) { const klaar_ = r => { const { nr, sl } = EL.wacht; EL.wacht = null; if (nr == EL.nr) elNeem(r, sl) }; try { const w = new Worker(URL.createObjectURL(new Blob([`${elVol}\nonmessage=e=>{const r=(${veldVan})(e.data);postMessage(r,r?[r.A.buffer,r.K.buffer,r.H.buffer]:[])}`], { type: 'text/javascript' }))); w.onmessage = e => klaar_(e.data); w.onerror = e => { console.error('licht', e.message); EL.stuk = true; EL.wacht = null }; elWerk = m => w.postMessage(m) } catch { elWerk = m => setTimeout(() => klaar_(veldVan(m))) } }
  EL.wacht = { nr: ++EL.nr, sl }; elWerk({ D, max: ELS[EL.q][4], min: ELS[EL.q][5] });
}
const elWeg = t => t && t != elU.uElS.value && t.dispose();
function elNeem(r, sl) { // het nieuwe blok naar de videokaart
  EL.k = sl; EL.lk = ''; EL.n = 0; if (!r) { EL.v = null; elU.uEl.value.x = 0; return } const [X, Y, Z] = r.n, kol = Math.ceil(Math.sqrt(Z * Y / X));
  const d3 = (D, F, T) => { const t = new THREE.DataTexture3D(D, X, Y, Z); t.format = F; t.type = T; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t }; elWeg(elW_.uElS.value); elB.uElK.value?.dispose(); elW_.uElS.value = d3(r.A, THREE.RedFormat, THREE.HalfFloatType); elB.uElK.value = d3(r.K, THREE.RGBAFormat, THREE.UnsignedByteType);
  elW_.uElO.value.set(...r.o, r.cel); elW_.uElN.value.set(X, Y, Z, kol); elW_.uElT.value.set(1 / (kol * X), 1 / (Math.ceil(Z / kol) * Y)); elP.geometry.dispose(); elP.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(r.H, 4)); EL.v = { n: r.n, cel: r.cel, huid: r.H.length / 4 };
}
function elBegin() { // plaatjes klaarzetten. a en b tellen stralen op, de andere staan er twee keer: één om te tonen, één om aan te werken
  const { x, y } = elW_.uElT.value, w = Math.round(1 / x), h = Math.round(1 / y), P = EL.P[0], maat = (o, k, W, H) => { if (o[k]?.width != W || o[k]?.height != H) { o[k]?.dispose(); o[k] = elDoek(W, H) } }; for (const k of 'ab') maat(EL.R, k, w, h); for (const k of 'evc') maat(P, k, w, h); maat(P, 'f', ELS[EL.q][3], ELS[EL.q][3]); elB.uR.value = ELS[EL.q][2]; EL.n = 0;
  for (const k of 'evcf') elTeken(0, P[k], 1); elB.uSa.value = EL.R.a.texture; elB.uSb.value = EL.R.b.texture; elW_.uElA.value = P.e.texture; elW_.uElB.value = P.v.texture; elW_.uElC.value = P.c.texture; elW_.uElF.value = P.f.texture;
}
function elRonde() { // één ronde stralen. Na een paar rondes begin ik opnieuw te tellen: dan kennen alle stukjes het licht van de andere al
  const [EL_WARM, EL_TOT] = ELS[EL.q]; if (!EL.n) elBegin(); const { a, b } = EL.R, P = EL.P[0], i = EL.n++, warm = i < EL_WARM, n = warm ? i : i - EL_WARM, leeg = n == 0, B = elB.uNr, E = elW_.uEl.value; B.value = n; E.w = 1 / Math.max(1, n || i);
  elTeken('a', a, leeg); if (uLook.uGn.value) elTeken('g', a); elTeken('b', b, leeg); if (E.z) elTeken('f', P.f, leeg); B.value = n + 1; E.w = 1 / (n + 1); elTeken('c', P.c); if (EL.n < EL_TOT) return;
  elTeken('e', P.e); elTeken('v', P.v); const oud = elU.uElS.value; for (const k in elW_) if (!elGo_[k]) { const v = elW_[k].value, u = elU[k]; if (!v || v.isTexture || v.isDataTexture3D) u.value = v; else { const y = u.value.y; u.value.copy(v); if (k == 'uEl') u.value.y = y } } if (oud != elU.uElS.value) oud?.dispose(); EL.P.reverse();
}
const elProg = async () => { const d = elDoek(1, 1); await Promise.all(Object.values(elStof).map(m => bouw(m, d))); d.dispose(); EL.prog = 2 }; // de zeven rekenprogramma's op de achtergrond klaarmaken
const elWacht = () => rd.readRenderTargetPixels(EL.R.a, 0, 0, 1, 1, new Uint16Array(4)); // tot de videokaart echt klaar is
function elMeet() { // de allereerste keer: hoe lang doet de videokaart over een ronde? EL.ms = per honderdduizend stukjes huid. Snel genoeg, dan reken ik fijner. Te traag, dan laat ik de weerspiegeling van de rest weg
  elRonde(); elWacht(); const t = performance.now(); for (let i = 0; i < 4; i++) elRonde(); elWacht(); EL.ms = Math.max(.01, (performance.now() - t) / 4 / EL.v.huid * 1e5); LS.set('lichtms', EL.ms); elKeur(); elU.uEl.value.y = elW_.uEl.value.y = ELS[EL.q][6]; if (EL.q == 2) EL.k = '';
}
const elAan = () => DL.el && kanStapel && rd.capabilities.isWebGL2 && !EL.stuk;
function elTik() { // elk beeld dat je stilzit een paar rondes. true = nog bezig, dan wacht het stapelen
  const X = elU.uEl.value; if (!EL.kijk) return false; if (!elAan()) { EL.kijk = false; if (X.x) { X.x = 0; vuil = true } return false } if (!EL.prog) { EL.prog = 1; elProg().catch(e => { console.error(e); EL.prog = 2 }) } if (EL.wacht) return false;
  const toon = () => { X.x = 1; EL.kijk = false; vuil = schaduwVuil = true; landNr++ }, EL_TOT = ELS[EL.q][1], bezig = EL.n && EL.n < EL_TOT, L = elMeshes(), sl = elSleutel(L); if (!L.length) { EL.kijk = false; return false } if (sl != EL.k) { elVraag(L, sl); return false } if (!EL.v) { EL.kijk = false; return false }
  if (EL.prog < 2) return false; const lk = elLampen() + EL.vs; if (lk != EL.lk) { EL.lk = lk; EL.n = 0 } else if (!bezig) { if (!X.x) toon(); EL.kijk = false; return false }
  if (!EL.ms) { elMeet(); return true } for (let i = klem(Math.round(1e6 / EL.ms / EL.v.huid), 1, 16); i && EL.n < EL_TOT; i--) elRonde(); if (EL.n >= EL_TOT) toon(); return true; // zo'n 10 ms per beeld, dan blijft alles vlot
}
function elVers() { // vlak voor een beeld dat je opslaat: staat de camera anders, dan ligt de vloer ergens anders. Dan reken ik het licht meteen opnieuw uit
  if (!elAan() || !elU.uEl.value.x || !EL.v) return; const EL_TOT = ELS[EL.q][1], lk = elLampen() + EL.vs; if (lk == EL.lk && EL.n >= EL_TOT) return; if (lk != EL.lk) { EL.lk = lk; EL.n = 0 } while (EL.n < EL_TOT) elRonde(); EL.kijk = true; elU.uEl.value.x = 1;
}
const elKlaar = async () => { for (let i = 0; i < 800 && zichtbaar().length && (mpMist() || elAan() && (EL.kijk || EL.wacht)); i++) await new Promise(r => setTimeout(r, 25)) }; // wacht tot het licht klopt met wat er nu staat
// ---------- lichtinval: wat er voor de lamp hangt ----------
const INVAL = { '': 'Geen', raam: 'Raam', lamel: 'Lamellen', blad: 'Bladeren', spot: 'Bundel' }, INM = { lim: ['Grootte', 0, 100, 50], lis: ['Zachte rand', 0, 100, 20], lir: ['Draaien', -90, 90, 0] };
function inLicht(d, n) { DL.el = d?.el !== false; DL.li = INVAL[d?.li] ? d.li : ''; for (const k in INM) DL[k] = n(d?.[k], INM[k][1], INM[k][2], INM[k][3]) } // uit een bestand
function elInval() { // het patroon hangt rond je tekening en kijkt mee met de lamp. Rechtop is rechtop in beeld
  const z = new THREE.Vector3(...licht.d).normalize(), up = new THREE.Vector3(...(landAan() ? [0, 1, 0] : vecK(LK, [0, 1, 0]))); up.addScaledVector(z, -up.dot(z)); if (up.length() < .1) up.set(1, 0, 0).addScaledVector(z, -z.x); up.normalize().applyAxisAngle(z, DL.lir * Math.PI / 180); const r = up.clone().cross(z);
  elU.uElGm.value.set(r.x, r.y, r.z, up.x, up.y, up.z, z.x, z.y, z.z); elU.uElGc.value.set(...zonVak.c); elU.uElG.value.set(Object.keys(INVAL).indexOf(DL.li), zon.shadow.camera.right * (.15 + DL.lim / 100 * .9), .008 + DL.lis / 100 * .3, 0);
}
function elUI() {
  const kan = kanStapel && rd.capabilities.isWebGL2; $('elaan').checked = DL.el && kan; $('elaan').disabled = !kan; $('eluit').textContent = kan ? 'Kneed rekent uit waar het licht botst en welke kleur het meeneemt. Je ziet het zodra je even niets beweegt.' : 'Deze browser kan dit niet rekenen.';
  zet('elvorm', 'l', DL.li); $('o_inval').value = DL.li ? INVAL[DL.li] : ''; $('elmaat').hidden = !DL.li; schuif_($('elmaat'), Object.entries(INM).map(([k, v]) => [k, v[0], v[1], v[2], DL[k]]), (k, w) => { DL[k] = w; licht(); bewaarDecor() });
}
$('elvorm').innerHTML = Object.entries(INVAL).map(([k, n]) => `<button data-l="${k}">${n}</button>`).join(''); $('elvorm').onclick = e => { const k = e.target.closest('button')?.dataset.l; if (k == null) return; DL.li = k; licht(); elUI(); landNr++; bewaarDecor() };
$('elaan').onchange = e => { DL.el = e.target.checked; vuil = true; landNr++; bewaarDecor() };
