import * as THREE from 'three';
import {staticFile} from 'remotion';

/** Texturas PBR propias (scripts/pbr_alpino.py): albedo + normal + ORM (oclusion, rugosidad, altura), en proyeccion triplanar */
export type Kind = 'nieve' | 'roca' | 'agujas' | 'tela' | 'cuero' | 'corcho';
type Set3 = {a: THREE.Texture; n: THREE.Texture; o: THREE.Texture};
export const sets: Partial<Record<Kind, Set3>> = {};
export const PBR = {on: false};
let loading: Promise<void> | null = null;
export const loadPbr = () => {
  if (loading) return loading; const L = new THREE.TextureLoader();
  const one = async (k: Kind, m: string) => { const t = await L.loadAsync(staticFile(`alpino/pbr/${k}_${m}.png`)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; };
  loading = Promise.all((['nieve', 'roca', 'agujas', 'tela', 'cuero', 'corcho'] as Kind[]).map(async (k) => { const [a, n, o] = await Promise.all([one(k, 'albedo'), one(k, 'normal'), one(k, 'orm')]); sets[k] = {a, n, o}; }).concat(loadHand(), loadMont())).then(() => undefined); return loading;
};
/** montañas con erosion simulada (scripts/montanas_alpino.py): alturas + normales, sombra proyectada, oclusion y roca ya horneadas */
export const MW = 1024, MH = 862, MX0 = -4200, MX1 = 1500, MS0 = -2000, MS1 = 2800;
export const mont: {h: Int16Array | null; n: THREE.Texture | null; m: THREE.Texture | null} = {h: null, n: null, m: null};
const loadMont = async () => { const L = new THREE.TextureLoader(); const one = async (f: string) => { const t = await L.loadAsync(staticFile(`alpino/${f}.png`)); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; }; mont.h = new Int16Array(await (await fetch(staticFile('alpino/mont.bin'))).arrayBuffer()); mont.n = await one('mont_n'); mont.m = await one('mont_m'); };
export const montH = (x: number, s: number) => { const h = mont.h!, a = Math.max(0, Math.min(MW - 1.001, ((x - MX0) / (MX1 - MX0)) * (MW - 1))), b = Math.max(0, Math.min(MH - 1.001, ((s - MS0) / (MS1 - MS0)) * (MH - 1))); const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * MW + i; return ((h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + MW] * (1 - u) + h[k + MW + 1] * u) * v) / 16; };
/** mano humana con esqueleto (scripts/mano_rig.py): malla con pesos de 25 huesos */
export const hand: {geo: THREE.BufferGeometry | null} = {geo: null};
const loadHand = async () => {
  const b = await (await fetch(staticFile('alpino/mano.bin'))).arrayBuffer(); const [n, f] = new Uint32Array(b, 0, 2); let o = 8; const F = (k: number) => { const a = new Float32Array(b, o, n * k); o += n * k * 4; return a; };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(F(3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(F(3), 3)); g.setAttribute('color', new THREE.BufferAttribute(F(3), 3)); g.setAttribute('skinWeight', new THREE.BufferAttribute(F(4), 4));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(new Uint32Array(b, o, n * 4)), 4)); o += n * 16; g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, f * 3), 1)); hand.geo = g;
};
/** LUZ VOLUMETRICA: marcha por el rayo camara->pixel sumando la luz que entra por los huecos de las nubes (columnas paralelas al sol) */
export const SUN = new THREE.Vector3(-0.84, 0.44, -0.40).normalize();
export const VOL = {vSun: {value: SUN}, vT: {value: 0}, vPow: {value: 0}};
export const VOLGLSL = `uniform vec3 vSun; uniform float vT, vPow;
float vh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vno(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y); }
vec2 vuv(vec3 p){ vec3 a=normalize(cross(vSun,vec3(0.,1.,0.))), b=cross(a,vSun); return vec2(dot(p,a),dot(p,b)); }
float vbeam(vec3 p){ vec2 u=vuv(p); return smoothstep(.52,.64,vno(u/vec2(95.,150.)+vec2(vT*.035,3.))*.68+vno(u/vec2(30.,60.)+vec2(vT*.05,9.))*.32); }
vec3 volu(vec3 ro, vec3 p, float jit){ vec3 d=p-ro; float L=length(d); d/=L; float c=max(dot(d,vSun),0.); float ph=.17+.42*c*c*c+.35*pow(c,14.);
 float Lf=min(L,2400.); if(d.y>.01) Lf=min(Lf,(560.-ro.y)/d.y); float acc=0.; if(L>60.){ for(int i=0;i<17;i++){ float t=(float(i)+jit)/17.; t*=Lf; vec3 q=ro+d*t; acc+=vbeam(q)*exp(-t*.0009)*mix(.35,1.,smoothstep(420.,-250.,q.y)); } acc*=Lf/17.*.0013*mix(.28,1.,smoothstep(250.,1500.,L)); }
 float Ln=min(L,16.), ac=0.; for(int i=0;i<6;i++){ vec3 q=ro+d*Ln*(float(i)+jit)/6.; vec2 u=vuv(q); ac+=smoothstep(.55,.80,vno(u*vec2(1.5,.55)+vec2(vT*.05,1.)))*smoothstep(1.,5.,Ln*(float(i)+.5)/6.); } ac*=Ln/6.*.026;
 return vec3(1.,.94,.83)*ph*(acc+ac)*vPow; }
vec3 shoul(vec3 c){ return mix(c, .5+.42*(1.-exp(-(c-.5)/.42)), step(.5,c)); }
float ign(vec2 p){ return .3+.4*fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
`;
const cache = new Map<string, THREE.MeshStandardMaterial>();
/** scale = repeticiones por metro; plano = solo desde arriba (terreno), mezclando dos escalas para que no se note la repeticion */
export const pbrMat = (kind: Kind, o: {color?: string; scale: number; normal?: number; vertex?: boolean; plano?: boolean; double?: boolean; rest?: boolean}) => {
  const key = kind + JSON.stringify(o); const hit = cache.get(key); if (hit) return hit; const T = sets[kind]!;
  const m = new THREE.MeshStandardMaterial({color: o.color ?? '#ffffff', vertexColors: !!o.vertex, roughness: 1, side: o.double ? THREE.DoubleSide : THREE.FrontSide});
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, VOL, {tA: {value: T.a}, tN: {value: T.n}, tO: {value: T.o}, uSc: {value: o.scale}, uNs: {value: o.normal ?? 1}});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTp; varying vec3 vTn; varying mat3 vTm; varying vec3 vWp;' + (o.rest ? '\nattribute vec3 aRest; attribute vec3 aRestN;' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
 vec4 wP = vec4(transformed, 1.);
#ifdef USE_INSTANCING
 wP = instanceMatrix * wP;
#endif
 vWp = (modelMatrix * wP).xyz;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
 vTn = normal; mat3 mI = mat3(1.0); vTp = position;
#ifdef USE_SKINNING
 mI = mat3(skinMatrix);
#endif
#ifdef USE_INSTANCING
 vec3 sI = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); mI = mat3(instanceMatrix[0].xyz / sI.x, instanceMatrix[1].xyz / sI.y, instanceMatrix[2].xyz / sI.z); vTp = position * sI + instanceMatrix[3].xyz * 0.37;
#endif
 vTm = normalMatrix * mI;${o.rest ? ' vTp = aRest; vTn = aRestN;' : ''}`);
    const samp = o.plano ? `vec2 q1 = vTp.xz * uSc, q2 = mat2(.8,.6,-.6,.8) * vTp.xz * uSc * .31 + .37; vec3 tn = vec3(0.,1.,0.);
 vec3 pA = mix(texture2D(tA, q1).rgb, texture2D(tA, q2).rgb, .5), pO = mix(texture2D(tO, q1).rgb, texture2D(tO, q2).rgb, .45);
 vec2 q3 = mat2(.6,-.8,.8,.6) * vTp.xz * uSc * 3.7 + .71; float vd0 = length(vWp - cameraPosition), kf = smoothstep(7., 1.2, vd0); pO.x *= mix(1., texture2D(tO, q3).r, kf * .7); pA *= mix(vec3(1.), texture2D(tA, q3).rgb * 2., kf); vec2 g = (texture2D(tN, q1).xy * 2. - 1.) + (texture2D(tN, q2).xy * 2. - 1.) * 1.1 + (texture2D(tN, q3).xy * 2. - 1.) * .75 * kf; vec3 dN = vec3(g.x, 0., -g.y);`
      : `vec3 w = pow(abs(normalize(vTn)), vec3(4.)); w /= w.x + w.y + w.z; vec2 qx = vTp.zy * uSc, qy = vTp.xz * uSc + .3, qz = vTp.xy * uSc + .6;
 vec3 pA = texture2D(tA, qx).rgb * w.x + texture2D(tA, qy).rgb * w.y + texture2D(tA, qz).rgb * w.z, pO = texture2D(tO, qx).rgb * w.x + texture2D(tO, qy).rgb * w.y + texture2D(tO, qz).rgb * w.z;
 vec2 gx = texture2D(tN, qx).xy * 2. - 1., gy = texture2D(tN, qy).xy * 2. - 1., gz = texture2D(tN, qz).xy * 2. - 1.; vec3 dN = vec3(0., gx.y, gx.x) * w.x + vec3(gy.x, 0., gy.y) * w.y + vec3(gz.x, gz.y, 0.) * w.z;`;
    const mixc = kind === 'roca' ? `float lu = dot(diffuseColor.rgb, vec3(.33)); float sn = smoothstep(.34, .58, lu + (.55 - pO.z) * .42); vec3 rk = mix(pA, pA * tri2(tA, vTp * uSc * 3.3, w) * 2., .7) * vec3(.50, .475, .45) * mix(.5, 1.2, pO.z); diffuseColor.rgb = mix(rk, vec3(.88, .91, .96), sn); dN *= 1. - sn * .75; pO = mix(pO, vec3(1., .7, .5), sn * .8);`
      : kind === 'nieve' ? `diffuseColor.rgb *= mix(vec3(1.), pA * 2., .8); float vdS = length(vWp - cameraPosition); vec2 cg = floor(vTp.xz * 260.); float gl = step(.9965, vh(cg)) * step(.55, vh(cg + floor(cameraPosition.xz * 9.))) * smoothstep(7., 1.5, vdS); dN *= mix(.6, 1., smoothstep(14., 2., vdS)); diffuseColor.rgb *= mix(vec3(.88,.91,.96), vec3(1.05,1.03,1.), smoothstep(.25, .62, pO.z));` : `diffuseColor.rgb *= pA * 2.;`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tA, tN, tO; uniform float uSc, uNs; varying vec3 vTp; varying vec3 vTn; varying mat3 vTm; varying vec3 vWp;\nvec3 tri2(sampler2D t, vec3 p, vec3 w){ return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z; }\n' + VOLGLSL)
      .replace('#include <opaque_fragment>', kind === 'tela' || kind === 'cuero' ? '#include <opaque_fragment>' : '' + (kind === 'nieve' ? 'outgoingLight += vec3(.55) * gl;' : '') + 'outgoingLight += volu(cameraPosition, vWp, ign(gl_FragCoord.xy));\n#include <opaque_fragment>')
      .replace('#include <color_fragment>', `#include <color_fragment>\n ${samp}\n ${mixc}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * pO.y;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + vTm * dN * uNs);')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= pO.x; reflectedLight.directDiffuse *= mix(1., pO.x, .45);');
  };
  m.customProgramCacheKey = () => kind + (o.plano ? 'p' : 't') + (o.rest ? 'r' : ''); cache.set(key, m); return m;
};
