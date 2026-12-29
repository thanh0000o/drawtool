// ---------- effecten rond je hele tekening, in één ronde op de grafische kaart ----------
// Eerst meet ik voor elk punt hoe ver je vorm is: op halve grootte, in sprongen die telkens halveren. Uit die afstand volgt elke rand, streep, stip en druppel, en die zijn dan altijd glad.
// Ik meet op de tekening zoals ze was vóór korrel en grove pixels, anders krijgt de rand trapjes.
// shortcut: per laag kan nog niet, daarvoor moet elke laag apart getekend worden
const FX = {
  sp: ['Speelfiguurtje', '#6a5a86', { qv: ['Grootte van de vlakken', 5, 100, 25], qp: ['Grove pixels', 0, 100, 14], qk: ['Hoekig', 0, 100, 25], qs: ['Geschilderde schaduw', 0, 100, 45], qd: ['Driehoekjes', 0, 1, 0, 1] }], // kleur = die van de geschilderde schaduw. Dit is geen rand maar een ander net: zie speel.js
  o: ['Rand', '#ffffff', { od: ['Dikte', 2, 100, 25] }],
  g: ['Gloed', '#5a3cff', { gs: ['Sterkte', 5, 100, 40] }],
  z: ['Schaduw', '#16161a', { za: ['Afstand', 0, 100, 25], zz: ['Zachtheid', 0, 100, 15], zh: ['Richting', 0, 360, 45] }],
  ec: ['Echo', '#ff4fa3', { en: ['Aantal lijnen', 1, 8, 4], ed: ['Dikte', 2, 100, 22], es: ['Ruimte ertussen', 0, 100, 16], er: ['Kleur verloopt', 0, 100, 50] }],
  bk: ['Blok', '#3a2bff', { kl: ['Lengte', 2, 100, 35], kh: ['Richting', 0, 360, 45] }],
  dr: ['Druipen', '#7be04a', { dl: ['Lengte', 5, 100, 50], dn: ['Hoeveel druppels', 5, 100, 50], dd: ['Dikte', 5, 100, 30] }],
  st: ['Strippunten', '#ff5a3c', { sg: ['Grootte', 5, 100, 35], sv: ['Hoe ver', 5, 100, 45] }],
};
const MENG = { '': ['Gewoon', ''], multiply: ['Donkerder', 'Wit in je tekening verdwijnt. Mooi op een lichte achtergrond.'], screen: ['Lichter', 'Zwart in je tekening verdwijnt. Mooi op een donkere achtergrond, op wit zie je niets.'], overlay: ['Meer contrast', 'Je tekening neemt de kleur van de achtergrond mee.'], luminosity: ['Kleur van achter', 'Alleen licht en donker blijven, de kleur komt van de achtergrond.'], difference: ['Omgekeerd', 'De kleuren keren om waar de achtergrond licht is.'] };
// strippunten in meer kleuren: DL.sk zijn de kleuren na de eerste. Elke stip houdt haar kleur, ook als je zoomt of een beeld maakt
const STIPN = 8, STIPK = ['#ffd23f', '#3ec6ff', '#7be04a', '#ff4fa3', '#5a3cff', '#ff8a1f', '#ffffff'], netStip = L => (Array.isArray(L) ? L : []).filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, STIPN - 1), stipKl = () => [DL.st || DL.uit?.st, ...DL.sk];
const fxRond = () => Object.keys(FX).some(k => k != 'sp' && DL[k]);
function fxMaat(px) { // alle maten in pixels, met px pixels per eenheid. o, echo en druip stapelen op elkaar, x en y tellen naar rechts en naar onder
  const vec = (h, l) => [Math.cos(h / 57.2958) * l * px, Math.sin(h / 57.2958) * l * px], [x, y] = vec(DL.zh, DL.za / 200), [kx, ky] = vec(DL.kh, DL.kl / 100 * .9), dik = v => v / 100 * .16 * px;
  const o = DL.o ? dik(DL.od) : 0, ew = dik(DL.ed), es = dik(DL.es), e = DL.ec ? o + DL.en * (ew + es) : o, rd = DL.dr ? e + dik(DL.dd) : e;
  return { o, ew, es, e, rd, dl: DL.dl / 100 * .8 * px, dc: (.42 - .33 * DL.dn / 100) * px, kx, ky, sc: (.03 + .13 * DL.sg / 100) * px, sv: DL.sv / 100 * .9 * px, x, y, z: DL.zz / 100 * .12 * px, g: dik(DL.gs) };
}
function fxRuim(px) { // hoeveel plaats de effecten nodig hebben naast je tekening: links, rechts, boven, onder
  const m = fxMaat(px), R = [0, 0, 0, 0].fill(m.rd), rek = (H, x, y, r) => [-x, x, -y, y].forEach((v, i) => R[i] = Math.max(R[i], H[i] + v + r)), kaal = [...R]; if (DL.dr) R[3] += m.dl;
  if (DL.bk) rek(kaal, m.kx, m.ky, 0); if (DL.st) rek(kaal, 0, 0, m.sv); if (DL.z) rek([...R], m.x, m.y, 2 * m.z); return DL.g ? R.map(v => v + 2 * m.g) : R;
}
const echoKleur = (c, f) => Array.from({ length: 8 }, (_, i) => { const k = new THREE.Color(c), h = {}; if (!f || !i) return k; k.getHSL(h); return k.setHSL((h.h + i * f * .14) % 1, h.s + (Math.max(h.s, .8) - h.s) * f, h.l + (klem(h.l, .5, .66) - h.l) * f) });
// Gaat de look ook over de effecten (DL.fl), dan krijgen hun kleuren hetzelfde licht, contrast en dezelfde kleurkracht als je tekening, en gaat de laatste ronde (naBeeld) over alles samen
const fxTint = (k, [bel, con, kl], warm) => { const c = k.toArray().map((v, i) => Math.min(1, v * (bel * warm[i]) ** .4545)), g = c[0] * .3 + c[1] * .59 + c[2] * .11; return new THREE.Color(...c.map(v => klem((klem(g + (v - g) * kl, 0, 1) - .46) * con + .46, 0, 1))) };
// de rondes: q1 zoekt de rand, q2 springt, q3 maakt er een afstand van, q4 tekent alles met een harde rand, q5 is de waas en q6 legt schaduw en gloed eronder
const FXG = `varying vec2 u;vec4 pak(vec2 o){o=(o/2048.+.5)*65535.;vec2 h=floor(o/256.);return vec4(h.x,o.x-h.x*256.,h.y,o.y-h.y*256.)/255.;}
vec2 los(vec4 c){c=floor(c*255.+.5);return (c.xz*256.+c.yw)/65535.*2048.-1024.;}bool niets(vec4 c){return c.x>.999&&c.z>.999;}
`, qFx = (U, f, extra) => { const m = qMat({ blending: THREE.NoBlending, ...extra }); for (const k in U) m.uniforms[k] = { value: U[k] }; m.fragmentShader = f; return m }, V2 = () => new THREE.Vector2(), V3 = () => new THREE.Vector3();
const fx1 = qFx({ d: V2() }, `uniform sampler2D t;uniform vec2 d;${FXG}float A(float x,float y){return texture2D(t,u+d*vec2(x,y)).a;}
void main(){float a=A(0.,0.);vec2 g=vec2(A(1.,1.)+2.*A(1.,0.)+A(1.,-1.)-A(-1.,1.)-2.*A(-1.,0.)-A(-1.,-1.),A(1.,1.)+2.*A(0.,1.)+A(-1.,1.)-A(1.,-1.)-2.*A(0.,-1.)-A(-1.,-1.));float l=length(g);
gl_FragColor=a<.04?vec4(1.):pak(l<.05?vec2(0.):g/l*(.5-a));}`);
const fx2 = qFx({ d: V2(), s: 1 }, `uniform sampler2D t;uniform vec2 d;uniform float s;${FXG}void main(){vec2 b=vec2(1024.);float m=1e9;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 q=vec2(i,j)*s,p=u+q*d;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)continue;vec4 c=texture2D(t,p);if(niets(c))continue;vec2 o=los(c)+q;float l=dot(o,o);if(l<m){m=l;b=o;}}gl_FragColor=m>1e8?vec4(1.):pak(b);}`);
const fx3 = qFx({}, `uniform sampler2D t;uniform float k;${FXG}void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(niets(c)?1.:min(1.,length(los(c))*k));}`);
const fx4 = qFx({ a: null, m: V2(), M: 1, org: V2(), o: 0, ok: V3(), en: 0, ew: 0, es: 0, ek: Array.from({ length: 8 }, V3), rd: 0, dl: 0, dc: 1, dk: V3(), b: V2(), bl: 0, bk: V3(), sc: 0, sv: 1, sk: Array.from({ length: STIPN }, V3), sn: 1, e: 0 }, `uniform sampler2D t,a;uniform vec2 m,org,b;uniform float M,o,ew,es,rd,dl,dc,bl,sc,sv,e;uniform int en,sn;uniform vec3 ok,ek[8],dk,bk,sk[${STIPN}];varying vec2 u;
float D(vec2 p){return texture2D(a,p/m).r*M;}float C(float x){return clamp(x+.5,0.,1.);}void L(inout vec4 r,vec3 c,float x){r+=vec4(c,1.)*x*(1.-r.a);}
vec3 H(float i){return fract(sin(vec3(i*12.9898,i*78.233+1.,i*37.719+2.))*43758.5453);}
vec4 druip(vec2 p,float v){float x=(p.x-org.x)/dc,glans=0.;for(int k=-1;k<2;k++){float i=floor(x)+float(k);vec3 h=H(i);float X=org.x+(i+.5+(h.x-.5)*.45)*dc,w=dc*(.2+.15*h.y),l=dl*(.12+.88*h.z*h.z)+w,T=0.,s=D(vec2(X,p.y))-rd;bool er=false;
if(s<0.){float s0=s;for(int j=1;j<8;j++){float q=D(vec2(X,p.y-float(j)*w*.2))-rd;if(q>=0.){T=-(float(j)-q/max(q-s0,.01))*w*.2;er=true;break;}s0=q;}}else for(int j=0;j<${zwak ? 20 : 36};j++){if(s<.4){er=true;break;}T+=max(s,.8);if(T>l)break;s=D(vec2(X,p.y+T))-rd;}
if(!er)continue;float y=p.y+T,f=1.-clamp(max(D(vec2(X-w,y+w)),D(vec2(X+w,y+w)))/w-rd/w,0.,1.);w*=f;if(w<1.)continue;l=l*f;float c=length(vec2(p.x-X,max(max(T-(l-w),-T),0.)))-w*(1.-.22*smoothstep(0.,.5,T/l)*smoothstep(1.,.6,T/l));float g=w*1.3,z=clamp(.5+.5*(v-c)/g,0.,1.);v=mix(v,c,z)-g*z*(1.-z);
if(l>w*2.6)glans=max(glans,C(w*.2-length((p-vec2(X-w*.38,y-l+w*1.25))*vec2(1.,.6))));}return vec4(v,glans,0.,0.);}
void main(){vec2 p=u*m;vec4 r=texture2D(t,u);if(r.a>.999){gl_FragColor=r;return;}float d=D(p);if(o>0.)L(r,ok,C(o-d));
for(int i=0;i<8;i++){if(i>=en)break;float q=o+float(i)*(ew+es)+es;L(r,ek[i],C(q+ew-d)*(es<.5?1.:C(d-q)));}
if(dl>0.){vec4 q=druip(p,d-rd);float x=C(-q.x);L(r,mix(mix(dk*.8,dk,smoothstep(0.,rd*.2+2.,-q.x)),vec3(1.),q.y*.8),x);}
if(bl>0.&&r.a<.999){float T=min(bl,1.5),n=1e9,w=0.,T0=T,q0=0.;for(int i=0;i<${zwak ? 48 : 128};i++){float q=D(p-b*T)-rd;if(q<n){n=q;w=q<0.&&q0>0.?T0+(T-T0)*q0/(q0-q):T;}if(q<-.5||T>=bl)break;T0=T;q0=q;T=min(bl,T+max(q,max(1.,bl/${zwak ? 44 : 120}.)));}L(r,bk*(1.-.5*w/bl),C(-n));}
if(sc>0.&&r.a<.999){mat2 R=mat2(.7071,.7071,-.7071,.7071);vec2 z=floor((p-org)*R/sc),c=org+R*((z+.5)*sc);float q=D(c)-rd,s=sc*.49*(1.-max(q,0.)/sv);if(s>.4){int h=int(H(z.x*7.+z.y*31.).x*float(sn));vec3 k=sk[0];for(int i=1;i<${STIPN};i++)if(i==h)k=sk[i];L(r,k,C(s-length(p-c)));}}
gl_FragColor=r;}`);
const fx5 = qFx({ d: V2(), v: new THREE.Vector4(0, 0, 0, 1) }, 'uniform sampler2D t;uniform vec2 d;uniform vec4 v;varying vec2 u;void main(){float c=0.,s=0.;for(int i=-12;i<13;i++){float w=exp(-float(i*i)/50.);c+=dot(texture2D(t,u+d*float(i)),v)*w;s+=w;}gl_FragColor=vec4(c/s);}');
const fx6 = qFx({ z: null, g: null, x: V2(), zk: V3(), gk: V3(), zv: new THREE.Vector4(), G: 0, enkel: 0 }, `uniform sampler2D t,z,g;uniform vec2 x;uniform vec3 zk,gk;uniform vec4 zv;uniform float G,enkel;varying vec2 u;void main(){vec4 r=texture2D(t,u);
if(zv.x+zv.w>0.){vec2 q=u-x;float s=q.x<0.||q.y<0.||q.x>1.||q.y>1.?0.:clamp(dot(texture2D(z,q),zv),0.,1.);r+=vec4(zk,1.)*s*(1.-r.a);}
if(G>0.){float s=clamp(texture2D(g,u).r,0.,1.);r+=vec4(gk,1.)*s*(1.-r.a);}if(r.a<1.&&enkel<.5){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;r=clamp(r+n/255.*step(.002,r.a),0.,1.);r.rgb=min(r.rgb,r.a);}gl_FragColor=enkel>.5?vec4(r.a):r;}`);
const fxLeg = qMat({ blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, transparent: true }), fxTussen = qMat({ blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneMinusDstAlphaFactor, blendDst: THREE.OneFactor, transparent: true });
const fxGrond = () => [raster3, ...Object.values(schetsen)].filter(o => o.visible), zonderGrond = fn => { const L = fxGrond(); L.forEach(o => o.visible = false); fn(); L.forEach(o => o.visible = true) }; // het raster en je schets horen bij de achtergrond: daar komt geen rand rond
const fxWeg = A => { for (const k in A.fx) A.fx[k].dispose(); A.fx = {} };
function fxVak(A, naam, w, h, soort = 0) { const F = A.fx ??= {}, t = F[naam]; if (t?.width == w && t.height == h) return t; t?.dispose(); const f = soort == 1 ? THREE.NearestFilter : THREE.LinearFilter; return F[naam] = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: f, magFilter: f, ...(soort == 2 && kanStapel && { type: THREE.HalfFloatType }) }) } // soort 1 = precies, 2 = fijner dan 256 stappen
const fxKopie = (van, naar) => { qToon.uniforms.t.value = van.texture; qToon.uniforms.k.value = 1; teken1(qToon, naar) };
function fxWaas(A, naam, bron, s, v, min = 0) { // een waas van s pixels breed, op een kleiner vlak naarmate ze breder is
  const f = 2 ** klem(Math.floor(Math.log2(s / 4)), min, 5), w = Math.max(16, Math.ceil(A.w / f)), h = Math.max(16, Math.ceil(A.h / f)), a = fxVak(A, naam, w, h, 2), b = fxVak(A, naam + '_', w, h, 2), U = fx5.uniforms; let van = bron;
  if (f > 1 && bron.width != w) { const k = fxVak(A, naam + 'k', w, h, 2); qGrof.uniforms.t.value = bron.texture; qGrof.uniforms.d.value.set(1 / w, 1 / h); teken1(qGrof, k); van = k } U.v.value.fromArray(v); U.t.value = van.texture; U.d.value.set(s / 5 / A.w, 0); teken1(fx5, b); U.v.value.set(1, 0, 0, 0); U.t.value = b.texture; U.d.value.set(0, s / 5 / A.h); teken1(fx5, a); return a;
}
function fxSterren(A, doel) { // sterretjes stralen over de rand van je figuur heen, dus ze komen na de effecten. Gaat de look niet over de effecten, dan krijgen ze die ronde hier apart
  const alle = doel => { if (A.st) sterren(A, doel); glinsters(A, doel); }; if (!DL.gl.length && !(A.st && DL.r.st)) return; if (!naAan() || DL.fl) return alle(doel);
  const a = fxVak(A, 'sa', A.w, A.h), b = fxVak(A, 'sb', A.w, A.h); rd.setRenderTarget(a); rd.clear(); alle(a); naBeeld(A, a, b); fxLeg.uniforms.t.value = b.texture; teken1(fxLeg, doel);
}
function fxBeeld(A, masker, beeld, doel) { // A = de stapel met zijn maat, camera en k (het deel van het scherm dat erop staat), masker = de tekening zonder korrel, beeld = wat je ziet
  A.toon = [masker, beeld]; const px = ppe() * A.h / H_ / (A.k || 1), m = fxMaat(px), w = Math.ceil(A.w / 2), h = Math.ceil(A.h / 2), tint = k => DL.fl ? fxTint(k, uLook.uKijk.value.toArray(), uLook.uWarm.value.toArray()) : k, na = DL.fl && naAan(), kl = (u, c) => u.value.set(...tint(new THREE.Color(c)).toArray()), zacht = DL.z || DL.g, blok = Math.hypot(m.kx, m.ky);
  const ver = Math.min(1000, Math.max(m.rd + (DL.st ? m.sv + m.sc : 0), DL.bk || DL.dr ? 48 : 0) * 1.05 / 2 + 3); let P = fxVak(A, 'p', w, h, 1), Q = fxVak(A, 'q', w, h, 1); fx1.uniforms.t.value = masker.texture; fx1.uniforms.d.value.set(1 / w, 1 / h); teken1(fx1, P);
  const S = [1]; for (let s = 1; s < Math.min(ver, Math.max(w, h)); s *= 2) S.unshift(s); fx2.uniforms.d.value.set(1 / w, 1 / h); for (const s of S) { fx2.uniforms.t.value = P.texture; fx2.uniforms.s.value = s; teken1(fx2, Q); [P, Q] = [Q, P] }
  let a = fxVak(A, 'a', w, h, 2); const M = ver * 2, U = fx4.uniforms; fx3.uniforms.t.value = P.texture; fx3.uniforms.k.value = 1 / ver; teken1(fx3, a);
  const glad = Math.max(Math.min(.014 * px, (m.o || m.rd) / 2.5), DL.bk ? 1.8 : 0); if (glad > .8) a = fxWaas(A, 'as', a, glad, [1, 0, 0, 0], 1); // losse haartjes en kleine hobbels tellen niet mee
  const o = new THREE.Vector3().project(A.cam); U.t.value = beeld.texture; U.a.value = a.texture; U.m.value.set(A.w, A.h); U.M.value = M; U.org.value.set((o.x + 1) / 2 * A.w, (o.y + 1) / 2 * A.h); U.o.value = m.o; if (DL.o) kl(U.ok, DL.o);
  U.en.value = DL.ec ? DL.en : 0; U.ew.value = m.ew; U.es.value = m.es; if (DL.ec) echoKleur(DL.ec, DL.er / 100).map(tint).forEach((k, i) => U.ek.value[i].set(k.r, k.g, k.b)); U.rd.value = Math.max(m.rd, DL.bk ? 1.2 : 0); U.dl.value = DL.dr ? m.dl : 0; U.dc.value = m.dc; if (DL.dr) kl(U.dk, DL.dr);
  U.bl.value = DL.bk ? blok : 0; U.b.value.set(m.kx / (blok || 1), -m.ky / (blok || 1)); if (DL.bk) kl(U.bk, DL.bk); U.sc.value = DL.st ? m.sc : 0; U.sv.value = m.sv; if (DL.st) { const K = stipKl(); U.sn.value = K.length; K.forEach((c, i) => kl({ value: U.sk.value[i] }, c)) }
  const L = doel ? [] : fxGrond(), laatste = m_ => { if (!L.length && !na) { teken1(m_, doel); return fxSterren(A, doel) } let X = fxVak(A, 'x', A.w, A.h); teken1(m_, X); fxSterren(A, X); if (na) { if (!L.length) return naBeeld(A, X, doel); const Y = fxVak(A, 'y', A.w, A.h); naBeeld(A, X, Y); X = Y } const Z = [wereld, proef, vloer].map(g => [g, g.visible]); Z.forEach(([g]) => g.visible = false); rd.setRenderTarget(null); rd.clear(); rd.render(scene, cam); Z.forEach(([g, z]) => g.visible = z); fxLeg.uniforms.t.value = X.texture; teken1(fxLeg, null) };
  if (!zacht) laatste(fx4); else {
    const H = fxVak(A, 'h', A.w, A.h), Y = fx6.uniforms; teken1(fx4, H); Y.t.value = H.texture; Y.zv.value.set(0, 0, 0, 0); Y.G.value = 0; Y.enkel.value = 0;
    if (DL.z) { const wz = m.z > .8; Y.z.value = (wz ? fxWaas(A, 'z', H, m.z, [0, 0, 0, 1]) : H).texture; Y.zv.value.set(wz ? 1 : 0, 0, 0, wz ? 0 : 1); Y.x.value.set(m.x / A.w, -m.y / A.h); kl(Y.zk, DL.z) }
    if (DL.g) { let B = H, v = [0, 0, 0, 1]; const T = fxVak(A, 't', A.w, A.h), T2 = fxVak(A, 't2', A.w, A.h); kl(Y.gk, DL.g); for (const [i, s] of [m.g * .3, m.g].entries()) { Y.enkel.value = 1; const uit = i ? T2 : T; teken1(fx6, uit); Y.enkel.value = 0; B = fxWaas(A, 'g' + i, uit, s, [1, 0, 0, 0]); if (!i) { Y.g.value = B.texture; Y.G.value = 1 } else { fxVak(A, 'u', A.w, A.h); teken1(fx6, A.fx.u); Y.t.value = A.fx.u.texture; Y.g.value = B.texture; Y.zv.value.set(0, 0, 0, 0) } } }
    laatste(fx6);
  } rd.setRenderTarget(null);
}
