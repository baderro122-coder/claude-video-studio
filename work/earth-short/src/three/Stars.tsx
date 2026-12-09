import { useMemo } from "react";
import * as THREE from "three";

// نجوم إجرائية تتلألأ ببطء (بذرة ثابتة => نتيجة حتمية في كل إطار)
const rand = (seed: number) => {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
};

const vert = /* glsl */ `
attribute float aSize; attribute float aPhase; attribute vec3 aColor;
uniform float uTime; uniform float uScale;
varying float vTw; varying vec3 vC;
void main(){
  vec4 mv = modelViewMatrix*vec4(position,1.0);
  vTw = 0.55 + 0.45*sin(uTime*(0.6+aPhase*1.4) + aPhase*40.0);
  vC = aColor;
  gl_PointSize = aSize*uScale;
  gl_Position = projectionMatrix*mv;
}`;
const frag = /* glsl */ `
varying float vTw; varying vec3 vC;
void main(){
  vec2 d = gl_PointCoord-0.5; float r = length(d);
  float a = smoothstep(0.5, 0.0, r); a = a*a;
  gl_FragColor = vec4(vC*vTw, a*vTw);
}`;

export const Stars: React.FC<{ time: number; count?: number; radius?: number; scale?: number }> = ({ time, count = 4000, radius = 400, scale = 1 }) => {
  const { geo, mat } = useMemo(() => {
    const r = rand(7);
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      pos.set([radius * s * Math.cos(t), radius * u, radius * s * Math.sin(t)], i * 3);
      const big = r();
      size[i] = big > 0.985 ? 7 + r() * 5 : 2 + r() * 3.2;
      phase[i] = r();
      const warm = r();
      col.set(warm > 0.8 ? [1, 0.85, 0.7] : warm < 0.2 ? [0.75, 0.85, 1] : [1, 1, 1], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uScale: { value: 1 } },
    });
    return { geo: g, mat: m };
  }, [count, radius]);
  mat.uniforms.uTime.value = time;
  mat.uniforms.uScale.value = scale;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};
