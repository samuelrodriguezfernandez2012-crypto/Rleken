import * as THREE from 'three';
import {staticFile} from 'remotion';

/** Texturas PBR propias (scripts/pbr_alpino.py): albedo + normal + ORM (oclusion, rugosidad, altura), en proyeccion triplanar */
export type Kind = 'nieve' | 'roca' | 'agujas' | 'tela' | 'cuero';
type Set3 = {a: THREE.Texture; n: THREE.Texture; o: THREE.Texture};
export const sets: Partial<Record<Kind, Set3>> = {};
export const PBR = {on: false};
let loading: Promise<void> | null = null;
export const loadPbr = () => {
  if (loading) return loading; const L = new THREE.TextureLoader();
  const one = async (k: Kind, m: string) => { const t = await L.loadAsync(staticFile(`alpino/pbr/${k}_${m}.png`)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; };
  loading = Promise.all((['nieve', 'roca', 'agujas', 'tela', 'cuero'] as Kind[]).map(async (k) => { const [a, n, o] = await Promise.all([one(k, 'albedo'), one(k, 'normal'), one(k, 'orm')]); sets[k] = {a, n, o}; }).concat(loadHand())).then(() => undefined); return loading;
};
/** mano humana con esqueleto (scripts/mano_rig.py): malla con pesos de 25 huesos */
export const hand: {geo: THREE.BufferGeometry | null} = {geo: null};
const loadHand = async () => {
  const b = await (await fetch(staticFile('alpino/mano.bin'))).arrayBuffer(); const [n, f] = new Uint32Array(b, 0, 2); let o = 8; const F = (k: number) => { const a = new Float32Array(b, o, n * k); o += n * k * 4; return a; };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(F(3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(F(3), 3)); g.setAttribute('color', new THREE.BufferAttribute(F(3), 3)); g.setAttribute('skinWeight', new THREE.BufferAttribute(F(4), 4));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(new Uint32Array(b, o, n * 4)), 4)); o += n * 16; g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, f * 3), 1)); hand.geo = g;
};
const cache = new Map<string, THREE.MeshStandardMaterial>();
/** scale = repeticiones por metro; plano = solo desde arriba (terreno), mezclando dos escalas para que no se note la repeticion */
export const pbrMat = (kind: Kind, o: {color?: string; scale: number; normal?: number; vertex?: boolean; plano?: boolean; double?: boolean}) => {
  const key = kind + JSON.stringify(o); const hit = cache.get(key); if (hit) return hit; const T = sets[kind]!;
  const m = new THREE.MeshStandardMaterial({color: o.color ?? '#ffffff', vertexColors: !!o.vertex, roughness: 1, side: o.double ? THREE.DoubleSide : THREE.FrontSide});
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {tA: {value: T.a}, tN: {value: T.n}, tO: {value: T.o}, uSc: {value: o.scale}, uNs: {value: o.normal ?? 1}});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTp; varying vec3 vTn; varying mat3 vTm;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
 vTn = normal; mat3 mI = mat3(1.0); vTp = position;
#ifdef USE_SKINNING
 mI = mat3(skinMatrix);
#endif
#ifdef USE_INSTANCING
 vec3 sI = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); mI = mat3(instanceMatrix[0].xyz / sI.x, instanceMatrix[1].xyz / sI.y, instanceMatrix[2].xyz / sI.z); vTp = position * sI + instanceMatrix[3].xyz * 0.37;
#endif
 vTm = normalMatrix * mI;`);
    const samp = o.plano ? `vec2 q1 = vTp.xz * uSc, q2 = mat2(.8,.6,-.6,.8) * vTp.xz * uSc * .31 + .37; vec3 tn = vec3(0.,1.,0.);
 vec3 pA = mix(texture2D(tA, q1).rgb, texture2D(tA, q2).rgb, .5), pO = mix(texture2D(tO, q1).rgb, texture2D(tO, q2).rgb, .45);
 vec2 g = (texture2D(tN, q1).xy * 2. - 1.) + (texture2D(tN, q2).xy * 2. - 1.) * .8; vec3 dN = vec3(g.x, 0., -g.y);`
      : `vec3 w = pow(abs(normalize(vTn)), vec3(4.)); w /= w.x + w.y + w.z; vec2 qx = vTp.zy * uSc, qy = vTp.xz * uSc + .3, qz = vTp.xy * uSc + .6;
 vec3 pA = texture2D(tA, qx).rgb * w.x + texture2D(tA, qy).rgb * w.y + texture2D(tA, qz).rgb * w.z, pO = texture2D(tO, qx).rgb * w.x + texture2D(tO, qy).rgb * w.y + texture2D(tO, qz).rgb * w.z;
 vec2 gx = texture2D(tN, qx).xy * 2. - 1., gy = texture2D(tN, qy).xy * 2. - 1., gz = texture2D(tN, qz).xy * 2. - 1.; vec3 dN = vec3(0., gx.y, gx.x) * w.x + vec3(gy.x, 0., gy.y) * w.y + vec3(gz.x, gz.y, 0.) * w.z;`;
    const mixc = kind === 'roca' ? `float lu = dot(diffuseColor.rgb, vec3(.33)); float sn = smoothstep(.34, .58, lu + (.55 - pO.z) * .42); vec3 rk = pA * vec3(.42, .40, .38) * mix(.55, 1.15, pO.z); diffuseColor.rgb = mix(rk, vec3(.88, .91, .96), sn); dN *= 1. - sn * .75; pO = mix(pO, vec3(1., .7, .5), sn * .8);`
      : `diffuseColor.rgb *= pA * 2.;`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tA, tN, tO; uniform float uSc, uNs; varying vec3 vTp; varying vec3 vTn; varying mat3 vTm;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n ${samp}\n ${mixc}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * pO.y;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + vTm * dN * uNs);')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= pO.x; reflectedLight.directDiffuse *= mix(1., pO.x, .45);');
  };
  m.customProgramCacheKey = () => kind + (o.plano ? 'p' : 't'); cache.set(key, m); return m;
};
