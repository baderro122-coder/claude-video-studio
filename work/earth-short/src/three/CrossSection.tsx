import { useMemo } from "react";
import * as THREE from "three";
import { NOISE_GLSL } from "./noise";

// وجها المقطع: نصفا قرص يُظهران الطبقات بأنصاف أقطارها الحقيقية (نسبةً إلى 6371 كم)
export const LAYERS = { inner: 1220 / 6371, outer: 3480 / 6371, mantle: 0.965 }; // القشرة مكبّرة بصرياً لتُرى

const vert = /* glsl */ `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const frag = /* glsl */ `
uniform float uTime; uniform float uReveal; uniform float uPulse; varying vec3 vW;
${NOISE_GLSL}
float lay(float k){ return 0.22 + 0.78*clamp(uReveal-k,0.0,1.0); }
void main(){
  float r = length(vW);
  float n = snoise(vW*5.0 + vec3(0.0, uTime*0.15, 0.0));
  float n2 = snoise(vW*12.0 - vec3(uTime*0.1));
  vec3 c; float L;
  if(r > ${LAYERS.mantle.toFixed(4)}){ c = vec3(0.45,0.33,0.22)*(0.85+0.2*n2); L = lay(0.0); }
  else if(r > ${LAYERS.outer.toFixed(4)}){
    float t = (r-${LAYERS.outer.toFixed(4)})/(${LAYERS.mantle.toFixed(4)}-${LAYERS.outer.toFixed(4)});
    c = mix(vec3(0.95,0.30,0.08), vec3(0.55,0.16,0.07), t) * (0.85+0.22*n);
    L = lay(1.0);
  } else if(r > ${LAYERS.inner.toFixed(4)}){
    c = mix(vec3(1.0,0.60,0.18), vec3(1.0,0.416,0.102), smoothstep(${LAYERS.inner.toFixed(4)}, ${LAYERS.outer.toFixed(4)}, r)) * (0.9+0.15*n2);
    L = lay(2.0) * (1.0 + 0.25*uPulse);
  } else {
    c = mix(vec3(1.0,0.98,0.85), vec3(1.0,0.85,0.45), r/${LAYERS.inner.toFixed(4)});
    L = lay(3.0) * (1.1 + 0.45*uPulse);
  }
  // خطوط فاصلة رفيعة بين الطبقات
  float e = min(min(abs(r-${LAYERS.inner.toFixed(4)}), abs(r-${LAYERS.outer.toFixed(4)})), abs(r-${LAYERS.mantle.toFixed(4)}));
  c *= 0.55 + 0.45*smoothstep(0.0, 0.008, e);
  gl_FragColor = vec4(c*L, 1.0);
}`;

export const CutFaces: React.FC<{ time: number; reveal: number; pulse: number }> = ({ time, reveal, pulse }) => {
  const { geo, mat } = useMemo(() => ({
    geo: new THREE.CircleGeometry(0.999, 160, -Math.PI / 2, Math.PI),
    mat: new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide, uniforms: { uTime: { value: 0 }, uReveal: { value: 0 }, uPulse: { value: 0 } } }),
  }), []);
  mat.uniforms.uTime.value = time;
  mat.uniforms.uReveal.value = reveal;
  mat.uniforms.uPulse.value = pulse;
  return (
    <>
      {/* الوجه z=0 (x>0) */}
      <mesh geometry={geo} material={mat} />
      {/* الوجه x=0 (z>0) */}
      <mesh geometry={geo} material={mat} rotation={[0, -Math.PI / 2, 0]} />
    </>
  );
};
