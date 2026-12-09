import { useMemo } from "react";
import * as THREE from "three";

// خطوط مجال مغناطيسي ثنائي القطب (r = L sin²θ) مضغوطة نحو الشمس وممتدة في الذيل
const TILT = (11 * Math.PI) / 180;
const fieldCurve = (L: number, phi: number) => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 120; i++) {
    const th = 0.04 + (i / 120) * (Math.PI - 0.08);
    const r = L * Math.sin(th) ** 2;
    const rho = r * Math.sin(th);
    let x = rho * Math.cos(phi);
    const y = r * Math.cos(th);
    const z = rho * Math.sin(phi);
    x = x < 0 ? x * 0.7 : x * (1 + 0.55 * Math.min(1, x / L) * L * 0.35);
    const v = new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 0, 1), TILT);
    pts.push(v);
  }
  return new THREE.CatmullRomCurve3(pts);
};

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `;
const frag = /* glsl */ `
uniform float uTime; uniform float uAlpha; varying vec2 vUv;
void main(){
  float pulse = pow(0.5+0.5*sin(vUv.x*28.0 - uTime*4.0), 10.0);
  float a = (0.28 + 0.9*pulse)*uAlpha;
  gl_FragColor = vec4(vec3(0.5,0.83,1.0)*(0.8+pulse), a);
}`;

export const FieldLines: React.FC<{ time: number; alpha: number }> = ({ time, alpha }) => {
  const { geos, mat } = useMemo(() => {
    const gs: THREE.TubeGeometry[] = [];
    for (const L of [1.8, 2.6, 3.5, 4.6]) {
      for (let k = 0; k < 6; k++) gs.push(new THREE.TubeGeometry(fieldCurve(L, (k / 6) * Math.PI * 2), 160, 0.03 + L * 0.004, 6, false));
    }
    const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uAlpha: { value: 1 } } });
    return { geos: gs, mat: m };
  }, []);
  mat.uniforms.uTime.value = time;
  mat.uniforms.uAlpha.value = alpha;
  return <>{geos.map((g, i) => <mesh key={i} geometry={g} material={mat} />)}</>;
};

// جسيمات الرياح الشمسية: تأتي من -x وتنحرف حول قوس الصدمة
const rand = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
export const R0 = 2.5;
const bow = (x: number) => (x > -R0 ? Math.sqrt(2 * R0 * 1.35 * (x + R0)) : 0);
const TRAIL = 6;
const pvert = /* glsl */ `
attribute float aA; varying float vA; varying float vDef; attribute float aDef;
void main(){ vA=aA; vDef=aDef; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize = 4.0 + 7.0*aA; gl_Position=projectionMatrix*mv; }`;
const pfrag = /* glsl */ `
varying float vA; varying float vDef;
void main(){ float r=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.0,r)*vA;
  vec3 c = mix(vec3(1.0,0.78,0.38), vec3(0.75,0.95,1.0), vDef);
  gl_FragColor=vec4(c*a, a); }`;

export const SolarWind: React.FC<{ frame: number; count?: number; alpha: number }> = ({ frame, count = 700, alpha }) => {
  const { geo, mat, seeds } = useMemo(() => {
    const r = rand(42);
    const sd = Array.from({ length: count }, () => ({ y0: (r() * 2 - 1) * 9, z: (r() * 2 - 1) * 2.5, ph: r(), sp: 0.075 + r() * 0.05 }));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * TRAIL * 3), 3));
    g.setAttribute("aA", new THREE.BufferAttribute(new Float32Array(count * TRAIL), 1));
    g.setAttribute("aDef", new THREE.BufferAttribute(new Float32Array(count * TRAIL), 1));
    const m = new THREE.ShaderMaterial({ vertexShader: pvert, fragmentShader: pfrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    return { geo: g, mat: m, seeds: sd };
  }, [count]);
  const pos = geo.attributes.position.array as Float32Array;
  const aA = geo.attributes.aA.array as Float32Array;
  const aDef = geo.attributes.aDef.array as Float32Array;
  const X0 = -9, SPAN = 20;
  seeds.forEach((s, i) => {
    for (let t = 0; t < TRAIL; t++) {
      const raw = ((frame - t * 1.6) * s.sp + s.ph * SPAN) % SPAN;
      const x = X0 + (raw < 0 ? raw + SPAN : raw);
      const b = bow(x);
      const ay = Math.abs(s.y0);
      const yy = Math.sign(s.y0 || 1) * Math.sqrt(ay * ay + b * b * Math.exp(-ay * 0.12));
      const k = (i * TRAIL + t) * 3;
      pos[k] = x; pos[k + 1] = yy; pos[k + 2] = s.z;
      const edge = Math.min(1, Math.max(0, (x + 9) / 1.5)) * Math.min(1, Math.max(0, (11 - x) / 2));
      aA[i * TRAIL + t] = (1 - t / TRAIL) * edge * alpha * 1.4;
      aDef[i * TRAIL + t] = Math.min(1, (yy - s.y0) * Math.sign(s.y0 || 1) * 0.5);
    }
  });
  geo.attributes.position.needsUpdate = true;
  geo.attributes.aA.needsUpdate = true;
  geo.attributes.aDef.needsUpdate = true;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

// قوس الصدمة: منحنى متوهج خافت
export const BowShock: React.FC<{ time: number; alpha: number }> = ({ time, alpha }) => {
  const { geo, mat } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 80; i++) { const y = -8 + (16 * i) / 80; pts.push(new THREE.Vector3(-R0 + (y * y) / (2 * R0 * 1.35), y, 0)); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.05, 6, false);
    const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: /* glsl */ `uniform float uTime; uniform float uAlpha; varying vec2 vUv;
      void main(){ float c = 1.0-abs(vUv.x-0.5)*2.0; float f = 0.6+0.4*sin(vUv.x*40.0+uTime*2.0); gl_FragColor=vec4(vec3(1.0,0.85,0.5)*c*f*uAlpha*0.3, c*uAlpha*0.3);} `,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uAlpha: { value: 1 } } });
    return { geo: g, mat: m };
  }, []);
  mat.uniforms.uTime.value = time;
  mat.uniforms.uAlpha.value = alpha;
  return <mesh geometry={geo} material={mat} />;
};
