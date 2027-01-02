// ---------- fotostudio: een wand die zonder naad in de vloer overloopt ----------
// De kleur is gewoon je achtergrondkleur (decor), en het licht is de lamp of HDRI die je koos. De camera, de schaduw en het spiegelbeeld doet landNaar in landschap.js.
const STUDIO = { // [naam, kleur, lichtvlek, donkere randen, spiegeling, waar het licht valt: 0 op de vloer, 100 op de wand]
  papier: ['Grijs papier', '#c4c5c9', 55, 45, 0, 80], wit: ['Witte studio', '#ffffff', 65, 25, 0, 0], spot: ['Spot', '#5b5c66', 90, 85, 0, 20], glans: ['Spiegelvloer', '#26262c', 60, 55, 55, 85], pastel: ['Pastel', '#f3b9c9', 50, 25, 0, 60], fel: ['Fel', '#ff6a2b', 45, 35, 0, 70],
};
const STUDM = { suv: ['Lichtvlek', 0, 100, 55], sur: ['Donkere randen', 0, 100, 45], sup: ['Licht op vloer of wand', 0, 100, 80], sug: ['Spiegeling', 0, 100, 0] };
const suAan = () => !!STUDIO[DL.su] && !landAan() && !(DL.p && EIG.foto?.im) && !(hdri && DL.f), grondAan = () => landAan() || suAan(); // grondAan: je tekening staat op een vloer die ik zelf teken
const suU = Object.fromEntries(Object.entries({ uM: new THREE.Matrix4, uC: new THREE.Vector3, uO: new THREE.Vector3, uW: new THREE.Vector3, uS: 1, uLo: new THREE.Color, uHi: new THREE.Color, uK: new THREE.Vector4, uPen: 1, uSB: 1, uPx: new THREE.Vector2 }).map(([k, value]) => [k, { value }])); for (const k of ['uSch', 'uSchM', 'uSchA', 'uSp', 'uSpM', 'uKijk', 'uWarm']) suU[k] = landU[k]; Object.assign(suU, elU);
const suMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: suU, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
#include <packing>
varying vec2 u;uniform mat4 uM,uSchM,uSpM;uniform vec3 uC,uO,uW,uLo,uHi,uWarm;uniform vec4 uK,uKijk;uniform float uS,uPen,uSB,uSchA;uniform sampler2D uSch,uSp;uniform vec2 uPx;
${EL_GL}const float R=3.6;const int N=${zwak ? 28 : 72};const float NF=float(N);
float ruis(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float diep(vec2 p){return p.x<.005||p.y<.005||p.x>.995||p.y>.995?1.:unpackRGBAToDepth(texture2D(uSch,p));}
vec2 schijf(int i,float n,float h){float a=float(i)*2.39996+h;return vec2(cos(a),sin(a))*sqrt((float(i)+.5)/n);}
float schaduw(vec3 w){ // dicht bij de voeten scherp, verder weg zacht: eerst kijken hoe hoog erboven iets hangt
 vec3 q=(uSchM*vec4(w,1.)).xyz;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>.995)return 0.;float h=6.2832*ruis(gl_FragCoord.xy),z=0.,n=0.;
 for(int i=0;i<20;i++){float d=diep(q.xy+schijf(i,20.,h)*.06*uSB);if(d<q.z-.0008){z+=d;n++;}}
 float ver=0.;for(int i=0;i<N;i++)ver+=step(diep(q.xy+schijf(i,NF,h+1.7)*.1*uSB),q.z-.0008);ver*=(1.-uEl.x)/NF;if(n<1.)return ver*.35;
 float r=clamp((q.z-z/n)*uPen,.0016,.075*uSB),s=0.;for(int i=0;i<N;i++)s+=step(diep(q.xy+schijf(i,NF,h)*r),q.z-.0008);return min(1.,s/NF*.8+ver*.35);}
void main(){
 vec4 a=uM*vec4(u,1.,1.);vec3 d=normalize(a.xyz/a.w-uC),o=(uC-uO)/uS;
 float tf=d.y<-1e-4?-o.y/d.y:1e6,dw=-dot(d,uW),tw=dw>1e-4?(R+dot(o,uW))/dw:1e6;bool vloer=tf<tw;vec3 p=o+d*min(tf,tw);
 float q=-dot(p,uW),k=vloer?.5*smoothstep(R-1.5,R,q):.5+.5*smoothstep(0.,1.5,p.y); // k: 0 = vloer, 1 = wand, daartussen de bocht
 vec3 c=mix(uLo,uHi,vloer?0.:smoothstep(0.,4.,p.y));c*=1.-.05*k-.05*sin(k*3.1416);
 vec3 m=mix(vec3(0.),vec3(0.,1.15,0.)-uW*R,uK.w),e=p-m;float r2=dot(e,e),g=exp(-r2/5.5),b=exp(-r2/26.);
 c*=1.-uK.y*.82*(1.-b);c*=1.-.2*uK.x*(1.-g);c+=(min(c*1.5+.05,vec3(1.))-c)*uK.x*.75*g;
 if(vloer){vec3 w=uO+p*uS;
  if(uK.z>0.){vec4 s=uSpM*vec4(w,1.);vec2 e=s.xy/s.w;float h=6.2832*ruis(gl_FragCoord.xy),v_=max(dot(p,uW)-.2,0.),B=(1.5+3.*(1.-uK.z))*(1.+2.*v_);vec4 t=vec4(0.);for(int i=0;i<24;i++){vec4 v=texture2D(uSp,e+schijf(i,24.,h)*uPx*B);t+=vec4(pow(v.rgb,vec3(2.2)),v.a);}t/=24.;float f=uK.z*exp(-.55*v_)*mix(.6,1.,pow(1.-abs(d.y),3.)); /* verder van de voeten wordt het spiegelbeeld waziger en zwakker */ c=c*(1.-f*t.a)+t.rgb*f;}
  if(uSchA>0.)c*=1.-.62*uSchA*schaduw(w)*(1.-smoothstep(R-1.,R,q));if(uEl.x>.5){vec4 f=elVl(w);c*=1.-.7*uSchA*(1.-f.a)+.9*f.rgb;}}
 c*=mix(.4,1.,elGobo(uO+p*uS));
 c*=uKijk.x*uWarm;c=pow(clamp(c,0.,1.),vec3(.4545));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,uKijk.z);c=clamp((c-.46)*uKijk.y+.46,0.,1.);
 c=pow(c+(ruis(gl_FragCoord.xy+7.)-.5)/255.,vec3(2.2)); /* een halve kleurstap ruis, anders zie je banen in het verloop */ gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}` });
function suTeken(doel) { // landNaar zette de camera, het spiegelbeeld en de schaduw al klaar
  const { S, O } = landMaat(), A = kijkAs(), n = Math.abs(A.N[1]) > .999 ? A.U.map(v => -v * Math.sign(A.N[1])) : A.N, l = Math.hypot(n[0], n[2]) || 1, u = suU, q = zon.shadow.camera, b = decor.bg; u.uM.value.copy(landC.matrixWorld).multiply(landC.projectionMatrix.clone().invert()); u.uC.value.copy(landC.position); u.uO.value.set(...O); u.uS.value = S; u.uW.value.set(n[0] / l, 0, n[2] / l);
  u.uLo.value.copy(linK(b[b.length - 1][0])); u.uHi.value.copy(linK(b[0][0])); u.uK.value.set(DL.suv / 100, DL.sur / 100, DL.sug / 100, DL.sup / 100); u.uPen.value = .42 * (q.far - q.near) / (q.right - q.left); u.uSB.value = 4.4 / (q.right - q.left); u.uPx.value.set(1 / landSp.width, 1 / landSp.height); teken1(suMat, doel);
}
function zetStudio(k) { // je tekening komt op de vloer te staan, en je ziet ze meteen in het geheel
  const q = STUDIO[k], g = grenzen(), nieuw = !suAan(); if (!q) return; DL.f = DL.p = false; if (DL.l) zetLand(''); DL.su = k; Object.keys(STUDM).forEach((s, i) => DL[s] = q[[2, 3, 5, 4][i]]); DL.lh = klem(g ? Math.max(g.hi[1] - g.lo[1], (g.hi[0] - g.lo[0]) * .6) : 2, .8, 9); DL.ly = g ? g.lo[1] : -1; zetDecor(0, q[1]); if (nieuw) landBeeld();
}
function studioUI() { $('studkeus').hidden = $('studm').hidden = !suAan(); zet('studs', 's', DL.su); schuif_($('studm'), Object.entries(STUDM).map(([k, v]) => [k, v[0], v[1], v[2], DL[k]]), (k, w) => { DL[k] = w; landNr++; vuil = true; bewaarDecor() }) }
