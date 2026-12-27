// ---------- vacht: haartjes op Vacht en Pluche ----------
// Dezelfde huid nog een paar keer, telkens een stukje hoger. In elk laagje blijven alleen puntjes over, samen zijn dat haren.
// shortcut: haren krijgen geen slagschaduw en gaan niet mee naar Blender (daar komt de gladde huid aan), pas nodig als iemand daar met de vacht verder wil
const VLAAG = zwak ? 8 : 14, vachtStof = new THREE.ShaderMaterial({
  uniforms: { ...uLook, ...uKneed, ...MU0, ...uPlakF, uFn: uFn0, uKn: { value: 1 }, uZon: zonV, uZk: { value: zon.color }, uZi: zonI },
  vertexShader: `${KNEED_GL}
uniform float uZaad;attribute vec4 aM,sf;attribute float aS;attribute vec3 color;varying vec3 vW,vN,vK,vV;varying float vT,vA;
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){p+=100.;vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 p=position,n=normalize(normal);vW=p;vT=min(1.,aS+uZaad/${VLAAG}.);float l=.012+aM.z/256.*.15;kneed(p,n);
vec3 b=vec3(ns(position*7.),ns(position*7.+31.),ns(position*7.+67.))*2.-1.;b=b*.75+vec3(0.,-.45,0.);b-=n*dot(b,n); // plukjes: buurharen hangen samen een kant op, en alles een beetje naar beneden
p+=(n*vT+b*vT*vT*.8)*l*(.75+.5*ns(position*4.+9.));vN=normalMatrix*normalize(n+b*vT*.55);vK=color;vA=sf.x;vec4 m=modelViewMatrix*vec4(p,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader: `${FOTO_K}
uniform vec3 uZon,uZk,uWarm;uniform vec4 uKijk;uniform float uZi,uGlo,uZaad;uniform vec4 uMa,uMb,uMr;uniform mat3 uMk;uniform int uGn;uniform vec4 uGp[8];uniform vec3 uGk[8];varying vec3 vW,vN,vK,vV;varying float vT,vA;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
const mat3 kr=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
void main(){vec3 q=kr*vW*78.+100.,c=floor(q),r=h3(c),o=fract(q)-.5-(r-.5)*.6,g=normalize(cross(dFdx(q),dFdy(q)));o-=g*dot(o,g);
if(length(o)>.62*(1.-vT*.9)||vT>.55+.5*r.x)discard;
if(uFn.y>uFn.x&&fotoK(vW,normalize((vec4(vN,0.)*viewMatrix).xyz)).a>.5)discard; // onder een foto is de vacht weggeschoren
if(uMa.z>0.&&uMa.z*.9>fract(h3(vec3(gl_FragCoord.xy,7.)).x+uZaad))discard;
vec3 vk=max(vec3(0.),uMk*vK),n=normalize(vN),V=normalize(vV);float nl=dot(n,normalize((viewMatrix*vec4(uZon,0.)).xyz)),rk=pow(1.-max(dot(n,V),0.),2.5);
if(uMb.z>0.)vk=mix(vk,vk*.35+.65*(.5+.5*cos(6.2832*(vec3(0.,.33,.67)+max(dot(n,V),0.)*1.15+n.y*.22))),uMb.z*.8);
vec3 k=mix(vk*.5,min(vk*1.22+.03,vec3(1.)),smoothstep(0.,.9,vT))*(.82+.36*r.y),li=vec3(mix(.42,.86,n.y*.5+.5))+uZk*uZi*max(0.,(nl+.35)/1.35)*.62;vec3 u=k*li*mix(.45,1.,vA)+(vk*.6+.25)*rk*.32*vT;
for(int i=0;i<uGn;i++){vec3 L=(viewMatrix*vec4(uGp[i].xyz,1.)).xyz+vV;float d=dot(L,L);u+=uGk[i]/(d+uGp[i].w)*max(dot(n,L)/sqrt(d+1e-6)*.6+.4,0.)*mix(k,vec3(dot(k,vec3(.33))),.4);}
u=mix(u,uMr.rgb*mix(.55,1.1,vA),min(1.,rk*uMb.y*1.6));u=mix(u,vk*(.7+.5*vT),uMb.x);u*=uKijk.x*uWarm;vec3 s=pow(clamp(u,0.,1.),vec3(.4545));s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,uKijk.z);s=clamp((s-.46)*uKijk.y+.46,0.,1.);gl_FragColor=vec4(uGlo>0.?vk*uMb.x*1.2:pow(s,vec3(2.2)),1.);
#include <encodings_fragment>
}`, extensions: { derivatives: true } });
function vachtVan(b, r) { // de driehoeken met haar uit één tegel, klaar om in laagjes te tekenen
  const { M, I } = r; let er = false; for (let i = 3; i < M.length && !er; i += 4) er = M[i] >> 8 == 35; if (!er) return; const T = []; for (let i = 0; i < I.length; i += 3) if (M[I[i] * 4 + 3] >> 8 == 35) T.push(I[i], I[i + 1], I[i + 2]); if (!T.length) return;
  const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'color', 'aM', 'sf']) g.setAttribute(k, b.attributes[k]); g.setAttribute('aS', new THREE.InstancedBufferAttribute(Float32Array.from({ length: VLAAG }, (_, i) => i / VLAAG), 1)); g.setIndex(new THREE.BufferAttribute(new r.I.constructor(T), 1)); g.instanceCount = VLAAG; return g;
}
const haarLang = korrel => .012 + korrel * .15, haarVan = p => BR[p?.kop?.pen]?.mat[3] == 35 ? haarLang(T.set[p.kop.pen]?.korrel ?? BR[p.kop.pen].mat[2]) : 0; // zo ver steekt het haar van een deel uit
const metVacht = (m, h = vachtStof) => { const g = m.geometry.vacht; if (g) { g.boundingSphere ??= new THREE.Sphere(m.geometry.boundingSphere.center, m.geometry.boundingSphere.radius + .2); m.add(new THREE.Mesh(g, h)) } return m }, vachtAan = (m, aan) => m.children.forEach(h => h.visible = aan);
