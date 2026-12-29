import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {mont, PBR, pbrMat, sets, SUN, VOL, VOLGLSL} from './pbr';
import {fbm, farH, fr, ground, h2, sm} from './Main';

/** Instanciado procedural: miles de copias (rocas, pinos, crestas, grumos y copos) colocadas por reglas de ruido, altura y pendiente */
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
type It = {p: [number, number, number]; r: [number, number, number]; s: [number, number, number]; c: THREE.Color};
const build = (g: THREE.BufferGeometry, mat: THREE.Material, list: It[], shadow = false) => {
  const m = new THREE.InstancedMesh(g, mat, list.length); m.frustumCulled = false; m.castShadow = m.receiveShadow = shadow;
  list.forEach((o, i) => { M.compose(P.set(...o.p), Q.setFromEuler(E.set(...o.r)), S.set(...o.s)); m.setMatrixAt(i, M); m.setColorAt(i, o.c); }); return m;
};
const cSnow = new THREE.Color('#f7faff'), cRock = new THREE.Color('#4b4a50'), cRock2 = new THREE.Color('#76695f'), cIce = new THREE.Color('#dfeaff');
const paint = (g: THREE.BufferGeometry, f: (n: THREE.Vector3, k: number, y: number) => THREE.Color) => { const n = g.getAttribute('normal'), p = g.getAttribute('position'), v = new THREE.Vector3(), c = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) { const q = f(v.fromBufferAttribute(n, k), k, p.getY(k)); c.set([q.r, q.g, q.b], k * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const rockGeo = (i: number, det: number) => {
  const g0 = new THREE.IcosahedronGeometry(1, det); g0.deleteAttribute('uv'); g0.deleteAttribute('normal'); const g = mergeVertices(g0, 1e-3), p = g.getAttribute('position'), v = new THREE.Vector3();
  for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const m = 0.55 + 0.8 * fbm(v.x * 1.7 + i * 7 + v.z, v.y * 1.7 + v.z * 1.5 + 5 + i, 4); const q = Math.round(m * 6) / 6 * 0.45 + m * 0.55 + (det > 3 ? (fbm(v.x * 7 + i, v.y * 7 + v.z * 5, 3) - 0.5) * 0.14 : 0); p.setXYZ(k, v.x * q, v.y * q * 0.85, v.z * q); }
  g.computeVertexNormals(); return paint(g, (n, k) => cRock.clone().lerp(cRock2, h2(k, i) * 0.5).lerp(cSnow, sm(0.5, 0.78, n.y + (h2(k, i + 3) - 0.5) * 0.2)));
};

/** conifera realista: tronco + verticilos de ramas caidas, verde oscuro debajo y nieve posada encima */
const conifer = (seed: number, whorls: number, per: number) => {
  const pos: number[] = [], nor: number[] = [], col: number[] = []; let q = seed * 97; const rnd = () => h2(q++, seed + 0.5);
  const G1 = new THREE.Color(PBR.on ? '#10201a' : '#0f2a20'), G2 = new THREE.Color(PBR.on ? '#283c30' : '#2c5240'), SN = new THREE.Color('#f3f7ff'), BR = new THREE.Color('#3a2a20');
  const tri = (v: THREE.Vector3[], n: THREE.Vector3, c: THREE.Color[]) => v.forEach((x, i) => { pos.push(x.x, x.y, x.z); nor.push(n.x, n.y, n.z); col.push(c[i].r, c[i].g, c[i].b); });
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, b = ((i + 1) / 6) * 6.283, R = 0.018; tri([V(Math.cos(a) * R, -0.03, Math.sin(a) * R), V(Math.cos(b) * R, -0.03, Math.sin(b) * R), V(0, 0.97, 0)], V(Math.cos(a), 0.2, Math.sin(a)).normalize(), [BR, BR, G1]); }
  for (let k = 0; k < whorls; k++) {
    const h = k / whorls, y = 0.09 + h ** 0.92 * 0.9, R = (0.235 * (1 - h) ** 0.82 + 0.012) * (0.86 + rnd() * 0.28), n = Math.max(4, Math.round(per * (1 - h * 0.55)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + k * 1.7 + (rnd() - 0.5) * 0.5, L = R * (0.72 + rnd() * 0.45), w = L * (0.2 + rnd() * 0.1) + 0.006, dr = L * (0.34 + rnd() * 0.22) * (1 - h * 0.7), yy = y + (rnd() - 0.5) * 0.02;
      const cx = Math.cos(a), sz = Math.sin(a), px = -sz, pz = cx; const at = (d: number, side: number, up: number) => V(cx * d + px * side, yy + up, sz * d + pz * side);
      const base = at(0, 0, 0.012), mid = at(L * 0.55, 0, -dr * 0.35 + 0.012), tip = at(L, 0, -dr), ml = at(L * 0.5, w, -dr * 0.62), mr = at(L * 0.5, -w, -dr * 0.62), tl = at(L * 0.86, w * 0.55, -dr * 1.05), tr = at(L * 0.86, -w * 0.55, -dr * 1.05);
      const up = V(cx * 0.45, 0.85, sz * 0.45).normalize(), out = V(cx * 0.95, 0.15, sz * 0.95).normalize(); const load = rnd() < 0.72 ? 0.55 + rnd() * 0.45 : 0.08; const g = G1.clone().lerp(G2, rnd()), s1 = g.clone().lerp(SN, load), s2 = g.clone().lerp(SN, load * 0.35);
      tri([base, ml, mid], up, [g, s2, s1]); tri([base, mid, mr], up, [g, s1, s2]); tri([mid, ml, tl], up, [s1, s2, g]); tri([mid, tl, tip], up, [s1, g, s2]); tri([mid, tip, tr], up, [s1, s2, g]); tri([mid, tr, mr], up, [s1, g, s2]);
      // agujas que cuelgan por debajo
      const lo = 0.02 + L * 0.13; tri([at(L * 0.12, 0, 0), at(L * 0.5, w * 1.15, -dr * 0.62 - lo), at(L * 0.95, 0, -dr - lo * 0.7)], out, [G1, g, g]); tri([at(L * 0.12, 0, 0), at(L * 0.95, 0, -dr - lo * 0.7), at(L * 0.5, -w * 1.15, -dr * 0.62 - lo)], out, [G1, g, g]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
};
const treeMat = (sc = 1.6) => PBR.on ? pbrMat('agujas', {scale: sc, normal: 0.7, vertex: true, double: true}) : new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, side: THREE.DoubleSide});

export const LITE = process.env.REMOTION_LITE === '1'; // vista previa rapida: solo cuerpo, camara y nieve cercana
export const Scatter: React.FC<{t?: number}> = ({t = 99}) => {
  const meshes = useMemo(() => {
    const out: THREE.InstancedMesh[] = []; const std = () => PBR.on ? pbrMat('roca', {scale: 1.15, normal: 1.7, vertex: true}) : new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95});
    // 1) rocas y piedras de la ladera: se agrupan donde el ruido manda y dejan libre el camino
    const big: It[][] = [[], [], [], [], []], small: It[][] = [[], [], []];
    for (let i = 0; i < 26000; i++) {
      const s = 1.2 + h2(i, 1) ** 1.6 * 95, x = -7 + h2(i, 2) * 26; if (x > -1.35 && x < 1.55) continue;
      const cl = fbm(x * 0.33 + 11, s * 0.33, 3), edge = x < 0 ? 0.03 : 0; if (cl < 0.63 - edge || h2(i, 12) < 0.72 || (x < 0 && s < (PBR.on ? 16 : 10) && (PBR.on || h2(i, 10) < 0.93))) continue;
      const sz = 0.03 + h2(i, 3) ** 5 * (x > 0 ? 0.55 : s < 11 ? 0.1 : 0.4) * (1 + s / 60); const it: It = {p: [x, ground(x, s) + sz * 0.08, -s], r: [(h2(i, 4) - 0.5) * 0.5, h2(i, 5) * 6.3, (h2(i, 6) - 0.5) * 0.5], s: [sz * (0.8 + h2(i, 7) * 0.7), sz * (0.7 + h2(i, 8) * 0.7), sz], c: new THREE.Color().setScalar(0.8 + h2(i, 9) * 0.35)};
      if (sz > 0.13 && s < 40) big[i % 5].push(it); else small[i % 3].push(it);
    }
    big.forEach((l, i) => out.push(build(rockGeo(i, 11), std(), l, true))); small.forEach((l, i) => out.push(build(rockGeo(i + 9, 3), std(), l, true)));
    // 2) grumos de nieve y costra rota por el camino
    const cl: It[] = [];
    for (let i = 0; i < 2600; i++) { const s = 0.4 + h2(i, 21) ** 1.5 * 26, x = -2.4 + h2(i, 22) * 6; const sz = 0.005 + h2(i, 23) ** 6 * 0.013; if (fbm(x * 1.1, s * 1.1 + 50, 3) < 0.45) continue; cl.push({p: [x, ground(x, s) + sz * 0.3, -s], r: [h2(i, 24) * 6, h2(i, 25) * 6, 0], s: [sz * 1.3, sz * 0.8, sz], c: cSnow.clone().lerp(cIce, h2(i, 26))}); }
    out.push(build(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({roughness: 0.7}), cl, true));
    // 3) bosque: pinos nevados solo por debajo del limite del arbolado, sin pendiente fuerte
    // coniferas sueltas en la cresta (cerca, con mucho detalle)
    const nearT: It[][] = [[], [], []]; ([[-3.4, 15, 3.6], [-4.6, 17.5, 5.2], [-3.9, 21, 4.4], [-5.6, 23.5, 6.2], [-4.3, 28, 5.0], [6.8, 24, 5.4], [8.6, 27, 6.8], [7.4, 32, 6.0], [-5.2, 34, 6.4], [9.8, 36, 7.4], [-6.4, 11.5, 4.8]] as [number, number, number][]).forEach(([x, s, hh], i) => nearT[i % 3].push({p: [x, ground(x, s) - 0.15, -s], r: [(h2(i, 60) - 0.5) * 0.06, h2(i, 61) * 6, (h2(i, 62) - 0.5) * 0.06], s: [hh, hh, hh], c: new THREE.Color('#ffffff')}));
    nearT.forEach((l, i) => out.push(build(conifer(i + 1, 30, 13), treeMat(), l, true)));
    // bosque: detalle medio en la loma cercana y simple a lo lejos
    const mid: It[][] = [[], [], []];
    const tr: It[] = []; let cut = 0;
    for (let i = 0; i < 60000 && tr.length + cut < 9000; i++) { const d = 230 + h2(i, 31) ** 1.7 * 1500, a = Math.PI * (0.12 + h2(i, 32) * 0.95), x = -Math.sin(a) * d, s = Math.cos(a) * d; if (fbm(x / 170 + 3, s / 170, 3) < (d < 760 ? 0.4 : 0.45) + 0.12 * h2(i, 38)) continue; const y = farH(x, s); if (y > (d < 760 ? 40 : -190) - h2(i, 33) * 70) continue; const sl = Math.hypot(farH(x + 9, s) - y, farH(x, s + 9) - y) / 9; if (sl > (d < 760 ? (PBR.on ? 1.15 : 1.5) : 0.95)) continue; const hh = 12 + h2(i, 34) * 16; if (PBR.on && a > 2.12) { if (d >= 560) cut++; continue; } (d < 560 ? mid[i % 3] : tr).push({p: [x, y - 0.8, -s], r: [0, h2(i, 35) * 6, (h2(i, 36) - 0.5) * 0.08], s: [hh * 1.05, hh, hh * 1.05], c: new THREE.Color().setScalar(0.75 + h2(i, 37) * 0.5)}); }
const lejos = out.length; mid.forEach((l, i) => out.push(build(conifer(i + 5, 15, 8), treeMat(0.22), l))); out.push(build(conifer(9, 8, 6), treeMat(0.22), tr)); out.slice(lejos).forEach((m) => { m.userData.lejos = true; });
    return out;
  }, []);
  meshes.forEach((m) => { m.visible = !m.userData.lejos || !PBR.on || t > 5.75; }); // el bosque del valle no se ve mientras sube
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
};

/** ventisca: 5000 copos instanciados que se mueven cada fotograma y se estiran con el viento */
const N = 5000;
const flakeTex = (() => { let x: THREE.DataTexture | null = null; return () => { if (x) return x; const n = 48, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = Math.atan2(j - 23.5, i - 23.5), r = Math.hypot(i - 23.5, j - 23.5) / 24 * (1 + 0.16 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5)); d.set([255, 255, 255, 255 * sm(1, 0.1, r) ** 1.3], (j * n + i) * 4); } x = new THREE.DataTexture(d, n, n); x.minFilter = x.magFilter = THREE.LinearFilter; x.needsUpdate = true; return x; }; })();
export const Blizzard: React.FC<{t: number; e: THREE.Vector3; power: number}> = ({t, e, power}) => {
  const m = useMemo(() => { const k = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({color: '#ffffff', map: flakeTex(), transparent: true, opacity: PBR.on ? 0.8 : 0.9, depthWrite: false, fog: false}), N); k.frustumCulled = false; return k; }, []);
  const {camera} = useThree(); const cq = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.32)));
  const trav = 1.6 * t + 0.35 * Math.sin(t * 1.1);
  for (let i = 0; i < N; i++) {
    const v = 0.7 + h2(i, 2) * 0.7, on = h2(i, 8) < power; const X = 13, Y = 6.5, Z = 13;
    const x = (fr(h2(i, 1) + (trav * v) / X - e.x / X) - 0.5) * X, y = (fr(h2(i, 3) - (t * 0.45 * v) / Y + 0.02 * Math.sin(t * 2 + i) - e.y / Y) - 0.5) * Y, z = (fr(h2(i, 4) - (t * 0.5 * v) / Z - e.z / Z) - 0.5) * Z;
    const near = Math.hypot(x, y, z), sz = on && near > 1.1 ? (0.0042 + h2(i, 6) ** 2 * 0.0075) * sm(1.1, 2.4, near) : 0;
    M.compose(P.set(e.x + x, e.y + y, e.z + z), cq, S.set(sz * 1.55, sz, sz)); m.setMatrixAt(i, M);
  }
  m.instanceMatrix.needsUpdate = true; return <primitive object={m} />;
};

/** montañas del fondo con detalle procedural por pixel (roca, vetas y nieve) */
export const farMat = new THREE.ShaderMaterial({uniforms: {...VOL, uC: {value: 0}, uP: {value: 0}, tA: {value: null as THREE.Texture | null}, tO: {value: null as THREE.Texture | null}, tN: {value: null as THREE.Texture | null}, sA: {value: null as THREE.Texture | null}, sN: {value: null as THREE.Texture | null}, mN: {value: null as THREE.Texture | null}, mM: {value: null as THREE.Texture | null}}, side: THREE.DoubleSide, vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 vN; varying vec3 vP; varying float vD;
void main(){ vN=normal; vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vD=length(mv.xyz); gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`, fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vN; varying vec3 vP; varying float vD; ${VOLGLSL}
uniform float uC, uP; uniform sampler2D tA, tO, tN, sA, sN, mN, mM;
vec3 trn(sampler2D t, vec3 p, vec3 w){ vec2 a=texture2D(t,p.zy).xy*2.-1., b=texture2D(t,p.xz).xy*2.-1., c=texture2D(t,p.xy).xy*2.-1.; return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,-b.y)*w.y+vec3(c.x,c.y,0.)*w.z; }
vec3 tri(sampler2D t, vec3 p, vec3 w){ return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z; }
float hh(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float H(vec3 p){ float fa=smoothstep(3200.,300.,vD); float r1=1.-abs(ns(p/62.)*2.-1.), r2=1.-abs(ns(p/25.+7.)*2.-1.); float nr=mix(1.,smoothstep(500.,1500.,vD),vPow); return r1*15.*mix(.55,1.,nr)+r2*7.*mix(.3,1.,nr)+ns(p/10.)*3.2*(.35+.65*fa)*nr+ns(p/3.6)*1.3*fa*nr; }
void main(){
#include <logdepthbuf_fragment>
 if(uP>.5){ // terreno erosionado: relieve horneado + textura PBR de cerca y de lejos + sombra proyectada
  vec2 uv=vec2((vP.x+4200.)/5700.,(-vP.z+2000.)/4800.); vec3 a=texture2D(mN,uv).rgb, m=texture2D(mM,uv).rgb; vec3 n=vec3(a.x*2.-1.,0.,a.y*2.-1.); n.y=sqrt(max(.02,1.-n.x*n.x-n.z*n.z));
  vec3 w=pow(abs(n),vec3(5.)); w/=w.x+w.y+w.z; float k1=smoothstep(2600.,500.,vD), k2=smoothstep(1100.,250.,vD); vec3 pr=vec3(vP.x,vP.y*.8,vP.z);
  vec3 o1=tri(tO,pr/130.,w), o2=tri(tO,pr/34.+.4,w); float rk=smoothstep(.30,.62,m.g+(o1.z-.5)*.42*(.4+.6*k1)+(o2.z-.5)*.34*k1);
  vec3 dr=trn(tN,pr/130.,w)*1.25+trn(tN,pr/34.+.4,w)*1.1*k1+trn(tN,pr/9.,w)*.8*k2, ds=trn(sN,vP/70.,w)*.55*k1+trn(sN,vP/19.+.3,w)*.45*k2; float dust=smoothstep(.36,.82,normalize(n+dr*1.0).y+(ns(vP/21.)-.5)*.30+(ns(vP/70.)-.5)*.22); rk*=1.-.92*dust; vec3 nn=normalize(n+mix(ds,dr,rk));
  vec3 LB=normalize(vec3(-.05,.50,.86)*vec3(1.,1.,-1.)); float bm=vbeam(vP); float dif=max(dot(nn,LB),0.)*a.z; float ao=m.r*mix(1.,mix(o1.x*o2.x,1.,.25),rk*.8);
  vec3 alR=mix(tri(tA,pr/130.,w)*2.,vec3(1.),.15)*mix(vec3(1.),tri(tA,pr/34.+.4,w)*2.,.75*k1)*vec3(.185,.176,.170), alS=vec3(.86,.89,.93)*mix(vec3(1.),tri(sA,vP/19.,w)*2.,.7);
  float wet=smoothstep(.45,1.,m.b); alR*=mix(1.,.6,wet); vec3 al=mix(alS,alR,rk);
  vec3 sun=vec3(1.22,1.12,.98)*dif*mix(.42,1.25,bm), sky=vec3(.335,.385,.465)*(.55+.45*nn.y)*ao*1.05, reb=vec3(.10,.105,.115)*max(0.,.6-nn.y)*ao; vec3 c=al*(sun+sky+reb); vec3 vw=normalize(cameraPosition-vP), hv=normalize(LB+vw); c+=vec3(1.,.95,.86)*pow(max(dot(nn,hv),0.),mix(26.,12.,rk))*a.z*mix(.30,.10,rk)*mix(.3,1.,bm);
  float f=1.-exp(-pow(vD*.00024,1.7)); f=max(f,smoothstep(-330.,-520.,vP.y)*.25*smoothstep(500.,1200.,vD)); c=mix(c,vec3(.30,.345,.41),f*.9); float cl=smoothstep(260.,560.,vP.y+(ns(vP/170.)-.5)*260.); c=mix(c,vec3(.31,.35,.41),cl*.55*smoothstep(700.,1500.,vD));
  c+=volu(cameraPosition,vP,ign(gl_FragCoord.xy))*.8; gl_FragColor=vec4(shoul(c),1.);
#include <colorspace_fragment>
  return; }
 float e=2.2+vD*.0016; float h0=H(vP); vec3 g=vec3(H(vP+vec3(e,0,0))-h0,H(vP+vec3(0,e,0))-h0,H(vP+vec3(0,0,e))-h0)/e; vec3 n0=normalize(vN); if(n0.y<0.) n0=-n0;
 vec3 n=normalize(n0-.85*(g-dot(g,n0)*n0)); float st=ns(vec3(vP.x/90.,vP.y/7.,vP.z/90.)+ns(vP/40.)*2.);
 float rock=smoothstep(.64,.52,n.y+(ns(vP/30.)-.5)*.22+(ns(vP/7.)-.5)*.12-.05*st); rock*=smoothstep(650.,1150.,vD)*.9+.1; float L=dot(n,normalize(vec3(.42,.46,.78))); float lit=smoothstep(.12,.78,L);
 vec3 snow=mix(vec3(.30,.43,.68),vec3(1.,.93,.83),lit); vec3 rc=mix(vec3(.035,.048,.09),mix(vec3(.20,.165,.135),vec3(.36,.30,.25),st),lit);
 vec3 snow2=mix(vec3(.27,.32,.40),vec3(.74,.77,.80),lit), rc2=mix(vec3(.045,.05,.062),mix(vec3(.12,.115,.115),vec3(.20,.19,.185),st),lit); snow=mix(snow,snow2,uC); rc=mix(rc,rc2,uC);
 if(uP>.5){ vec3 w=pow(abs(n0),vec3(4.)); w/=w.x+w.y+w.z; vec3 a1=tri(tA,vP/95.,w)*tri(tA,vP/31.+.4,w)*4., o1=tri(tO,vP/95.,w); rc*=mix(vec3(1.),a1,.85)*mix(.65,1.15,o1.x); rock=clamp(rock+(o1.z-.55)*.8*rock*(1.-rock)*4.,0.,1.); }
 float bm=vbeam(vP)*vPow; snow*=mix(vec3(1.),mix(vec3(.52,.56,.63),vec3(1.22,1.15,1.02),bm),vPow); rc*=mix(1.,mix(.6,1.5,bm),vPow);
 vec3 c=mix(snow,rc,rock*.95); c*=mix(.80,1.,smoothstep(-450.,-150.,vP.y)); float f=1.-exp(-pow(vD*.00031,1.6)); c=mix(c,mix(vec3(.47,.66,.90),mix(vec3(.50,.555,.62),vec3(.25,.295,.36),vPow),uC),f*mix(.88,.93,uC));
 float cl=smoothstep(170.,430.,vP.y+(ns(vP/170.)-.5)*260.)*uC; c=mix(c,mix(vec3(.56,.61,.67),vec3(.31,.35,.41),vPow),cl*.8*smoothstep(700.,1500.,vD)); c+=volu(cameraPosition,vP,ign(gl_FragCoord.xy)); if(vPow>.5) c=shoul(c); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});

/** cielo nublado: capas de nubes por ruido en perspectiva, con el sol tapado como mancha clara */
const skyMat = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: {...VOL, uT: {value: 0}, uS: {value: SUN}}, vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`, fragmentShader: `${VOLGLSL}
varying vec3 vD; uniform float uT; uniform vec3 uS;
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*13.7); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.; a*=.5; } return s; }
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec2 p=d.xz/(y+.16)*1.15+vec2(uT*.02,uT*.008);
 vec2 w=vec2(fb(p*.9+3.),fb(p*.9+11.)); float a=fb(p+w*1.3); float b=fb(p+w*1.3+normalize(uS.xz)*.16); // relieve hacia el sol
 float dens=smoothstep(.28,.72,a); vec3 c=mix(vec3(.60,.65,.71),vec3(.20,.235,.285),dens); c+=clamp((a-b)*1.5,-.10,.16);
 float g=max(dot(d,normalize(uS)),0.); c+=vec3(1.,.95,.86)*(pow(g,7.)*(.17-.10*vPow)+pow(g,60.)*(.34-.12*vPow)+pow(g,500.)*.35*vPow)*(1.15-dens*.75);
 c=mix(vec3(.50,.555,.62),c,smoothstep(.0,.30,d.y)); c*=1.-.36*vPow; c+=volu(cameraPosition,cameraPosition+d*6000.,ign(gl_FragCoord.xy)); if(vPow>.5) c=shoul(c); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
export const CloudySky: React.FC<{t: number; e: THREE.Vector3}> = ({t, e}) => { skyMat.uniforms.uT.value = t; return <mesh position={e} material={skyMat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[50, 48, 32]} /></mesh>; };
/** luz direccional suave (sol detras de las nubes) */
export const SoftSun: React.FC<{e: THREE.Vector3}> = ({e}) => { const L = useMemo(() => { const l = new THREE.DirectionalLight('#f7f4ee', PBR.on ? 2.3 : 1.75); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 0.5; c.far = 60; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.04; l.shadow.intensity = 0.62; l.shadow.radius = 5; return l; }, []);
  L.target.position.set(e.x, e.y - 1.5, e.z - 3); L.position.copy(L.target.position).addScaledVector(SUN, 20); return <><primitive object={L} /><primitive object={L.target} /></>; };

export const farPbr = (t = 0) => { VOL.vT.value = t; VOL.vPow.value = PBR.on ? 1 : 0; farMat.uniforms.uP.value = PBR.on ? 1 : 0; if (PBR.on) { farMat.uniforms.tA.value = sets.roca!.a; const f = farMat.uniforms; f.tO.value = sets.roca!.o; f.tN.value = sets.roca!.n; f.sA.value = sets.nieve!.a; f.sN.value = sets.nieve!.n; f.mN.value = mont.n; f.mM.value = mont.m; } };

/** reflejos del cielo nublado y rebote de la nieve en todos los materiales PBR (IBL) */
export const EnvLight: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => { const s = new THREE.Scene(), sky = skyMat.clone(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), sky)); const fl = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({color: new THREE.Color(0.5, 0.54, 0.6), side: THREE.DoubleSide})); fl.rotation.x = -Math.PI / 2; fl.position.y = -2; s.add(fl); const su = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 16), new THREE.MeshBasicMaterial({color: new THREE.Color(26, 22.5, 17.5), toneMapped: false})); su.position.copy(SUN).multiplyScalar(38); s.add(su); const ha = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 2.2, 1.9), toneMapped: false})); ha.position.copy(SUN).multiplyScalar(46); s.add(ha); const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(s, 0.012).texture; scene.environmentIntensity = 0.78; }, [gl, scene]);
  return null;
};
