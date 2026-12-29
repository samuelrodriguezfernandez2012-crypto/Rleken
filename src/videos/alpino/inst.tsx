import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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

export const Scatter: React.FC = () => {
  const meshes = useMemo(() => {
    const out: THREE.InstancedMesh[] = []; const std = () => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95});
    // 1) rocas y piedras de la ladera: se agrupan donde el ruido manda y dejan libre el camino
    const big: It[][] = [[], [], [], [], []], small: It[][] = [[], [], []];
    for (let i = 0; i < 26000; i++) {
      const s = 1.2 + h2(i, 1) ** 1.6 * 95, x = -7 + h2(i, 2) * 26; if (x > -1.35 && x < 1.55) continue;
      const cl = fbm(x * 0.33 + 11, s * 0.33, 3), edge = x < 0 ? 0.03 : 0; if (cl < 0.56 - edge || (x < 0 && s < 10 && h2(i, 10) < 0.93)) continue;
      const sz = 0.03 + h2(i, 3) ** 5 * (x > 0 ? 0.8 : s < 11 ? 0.1 : 0.4) * (1 + s / 60); const it: It = {p: [x, ground(x, s) + sz * 0.08, -s], r: [(h2(i, 4) - 0.5) * 0.5, h2(i, 5) * 6.3, (h2(i, 6) - 0.5) * 0.5], s: [sz * (0.8 + h2(i, 7) * 0.7), sz * (0.7 + h2(i, 8) * 0.7), sz], c: new THREE.Color().setScalar(0.8 + h2(i, 9) * 0.35)};
      if (sz > 0.13 && s < 40) big[i % 5].push(it); else small[i % 3].push(it);
    }
    big.forEach((l, i) => out.push(build(rockGeo(i, 11), std(), l, true))); small.forEach((l, i) => out.push(build(rockGeo(i + 9, 3), std(), l, true)));
    // 2) grumos de nieve y costra rota por el camino
    const cl: It[] = [];
    for (let i = 0; i < 9000; i++) { const s = 0.4 + h2(i, 21) ** 1.5 * 26, x = -2.4 + h2(i, 22) * 6; const sz = 0.005 + h2(i, 23) ** 6 * 0.026; if (fbm(x * 1.1, s * 1.1 + 50, 3) < 0.45) continue; cl.push({p: [x, ground(x, s) + sz * 0.3, -s], r: [h2(i, 24) * 6, h2(i, 25) * 6, 0], s: [sz * 1.3, sz * 0.8, sz], c: cSnow.clone().lerp(cIce, h2(i, 26))}); }
    out.push(build(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({roughness: 0.7}), cl, true));
    // 3) bosque: pinos nevados solo por debajo del limite del arbolado, sin pendiente fuerte
    const trunkless = (() => { const parts = [[0.42, 0.62, 0.26], [0.32, 0.5, 0.52], [0.2, 0.42, 0.8]].map(([r, hh, y]) => { const g = new THREE.ConeGeometry(r, hh, 6, 1).toNonIndexed(); g.translate(0, y, 0); return g; }); const tot = parts.reduce((a, g) => a + g.getAttribute('position').count, 0), p = new Float32Array(tot * 3); let o = 0; parts.forEach((g) => { p.set(g.getAttribute('position').array as Float32Array, o); o += g.getAttribute('position').count * 3; }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals(); const dk = new THREE.Color('#1c3a35'), sn = new THREE.Color('#e9f1ff'); return paint(g, (n, k, y) => dk.clone().lerp(sn, 0.04 + 0.5 * sm(0.25, 1, h2(Math.floor(k / 3), 4)) * (0.6 + 0.4 * n.y) + (n.x > 0.3 ? 0.12 : 0) + 0 * y)); })();
    const tr: It[] = [];
    for (let i = 0; i < 90000 && tr.length < 26000; i++) { const d = 230 + h2(i, 31) ** 1.3 * 1750, a = Math.PI * (0.12 + h2(i, 32) * 0.95), x = -Math.sin(a) * d, s = Math.cos(a) * d; if (fbm(x / 170 + 3, s / 170, 3) < 0.47) continue; const y = farH(x, s); if (y > -215 - h2(i, 33) * 70) continue; const sl = Math.hypot(farH(x + 9, s) - y, farH(x, s + 9) - y) / 9; if (sl > 0.95) continue; const hh = 13 + h2(i, 34) * 15; tr.push({p: [x, y - 0.8, -s], r: [0, h2(i, 35) * 6, (h2(i, 36) - 0.5) * 0.08], s: [hh * 0.62, hh, hh * 0.62], c: new THREE.Color().setScalar(0.75 + h2(i, 37) * 0.5)}); }
    out.push(build(trunkless, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, flatShading: true}), tr));
    // 4) crestas y agujas de piedra solo donde la montaña es muy empinada
    const cr: It[][] = [[], [], []];
    for (let i = 0; i < 42000; i++) { const d = 420 + h2(i, 41) * 2900, a = Math.PI * (0.1 + h2(i, 42) * 0.98), x = -Math.sin(a) * d, s = Math.cos(a) * d, y = farH(x, s); if (y < -260) continue; const gx = (farH(x + 8, s) - y) / 8, gs = (farH(x, s + 8) - y) / 8, sl = Math.hypot(gx, gs); if (sl < 1.25 + h2(i, 43) * 1.1 || h2(i, 51) < 0.6) continue; const sz = (3 + h2(i, 44) ** 3 * 9) * (0.7 + d / 2600); cr[i % 3].push({p: [x, y - sz * 0.45, -s], r: [(h2(i, 45) - 0.5) * 0.5, h2(i, 46) * 6, (h2(i, 47) - 0.5) * 0.5], s: [sz * (0.6 + h2(i, 48) * 0.6), sz * (0.9 + h2(i, 49) * 1.3), sz * 0.7], c: new THREE.Color().setScalar(0.85 + h2(i, 50) * 0.5)}); }
    cr.forEach((l, i) => out.push(build(rockGeo(i + 20, 2), std(), l)));
    return out;
  }, []);
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
};

/** ventisca: 5000 copos instanciados que se mueven cada fotograma y se estiran con el viento */
const N = 5000;
export const Blizzard: React.FC<{t: number; e: THREE.Vector3; power: number}> = ({t, e, power}) => {
  const m = useMemo(() => { const k = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false}), N); k.frustumCulled = false; return k; }, []);
  const trav = 1.6 * t + 0.35 * Math.sin(t * 1.1);
  for (let i = 0; i < N; i++) {
    const v = 0.7 + h2(i, 2) * 0.7, on = h2(i, 8) < power; const X = 13, Y = 6.5, Z = 13;
    const x = (fr(h2(i, 1) + (trav * v) / X - e.x / X) - 0.5) * X, y = (fr(h2(i, 3) - (t * 0.45 * v) / Y + 0.02 * Math.sin(t * 2 + i) - e.y / Y) - 0.5) * Y, z = (fr(h2(i, 4) - (t * 0.5 * v) / Z - e.z / Z) - 0.5) * Z;
    const near = Math.hypot(x, y, z), sz = on && near > 0.55 ? 0.0035 + h2(i, 6) * 0.0065 : 0;
    M.compose(P.set(e.x + x, e.y + y, e.z + z), Q.setFromEuler(E.set(0, 0, -0.28)), S.set(sz * 3.2, sz, sz)); m.setMatrixAt(i, M);
  }
  m.instanceMatrix.needsUpdate = true; return <primitive object={m} />;
};

/** montañas del fondo con detalle procedural por pixel (roca, vetas y nieve) */
export const farMat = new THREE.ShaderMaterial({side: THREE.DoubleSide, vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 vN; varying vec3 vP; varying float vD;
void main(){ vN=normal; vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vD=length(mv.xyz); gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`, fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vN; varying vec3 vP; varying float vD;
float hh(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float H(vec3 p){ float fa=smoothstep(3200.,300.,vD); float r1=1.-abs(ns(p/62.)*2.-1.), r2=1.-abs(ns(p/25.+7.)*2.-1.); return r1*15.+r2*7.+ns(p/10.)*3.2*(.35+.65*fa)+ns(p/3.6)*1.3*fa; }
void main(){
#include <logdepthbuf_fragment>
 float e=2.2+vD*.0016; float h0=H(vP); vec3 g=vec3(H(vP+vec3(e,0,0))-h0,H(vP+vec3(0,e,0))-h0,H(vP+vec3(0,0,e))-h0)/e; vec3 n0=normalize(vN); if(n0.y<0.) n0=-n0;
 vec3 n=normalize(n0-.85*(g-dot(g,n0)*n0)); float st=ns(vec3(vP.x/90.,vP.y/7.,vP.z/90.)+ns(vP/40.)*2.);
 float rock=smoothstep(.64,.52,n.y+(ns(vP/30.)-.5)*.22+(ns(vP/7.)-.5)*.12-.05*st); float L=dot(n,normalize(vec3(.42,.46,.78))); float lit=smoothstep(.12,.78,L);
 vec3 snow=mix(vec3(.17,.33,.68),vec3(1.,.93,.83),lit); vec3 rc=mix(vec3(.035,.048,.09),mix(vec3(.20,.165,.135),vec3(.36,.30,.25),st),lit);
 vec3 c=mix(snow,rc,rock*.95); c*=mix(.80,1.,smoothstep(-450.,-150.,vP.y)); float f=1.-exp(-pow(vD*.00031,1.6)); c=mix(c,vec3(.47,.66,.90),f*.88); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
