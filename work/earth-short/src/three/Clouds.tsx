import { useMemo } from "react";
import * as THREE from "three";
import { NOISE_GLSL } from "./noise";

const vert = /* glsl */ `
varying vec3 vObj; varying vec3 vN; varying vec3 vView;
void main(){ vObj=position; vec4 wp=modelMatrix*vec4(position,1.0); vN=normalize(mat3(modelMatrix)*normal); vView=normalize(cameraPosition-wp.xyz); gl_Position=projectionMatrix*viewMatrix*wp; }`;
const frag = /* glsl */ `
uniform float uSpin; uniform vec3 uSun; uniform float uOpacity;
varying vec3 vObj; varying vec3 vN; varying vec3 vView;
${NOISE_GLSL}
void main(){
  vec3 p = rotY(uSpin)*normalize(vObj);
  // التفاف خفيف يعطي شكل الدوامات
  vec3 q = p*1.5 + 0.45*vec3(fbm3(p*3.0), fbm3(p*3.0+5.0), fbm3(p*3.0+9.0));
  float n = fbm(q*1.3+20.0);
  float band = 0.75+0.25*cos(p.y*9.0);
  float a = smoothstep(0.02, 0.38, n*band) * uOpacity;
  float ndl = dot(normalize(vN), normalize(uSun));
  float lit = 0.04 + 0.96*smoothstep(-0.15, 0.35, ndl);
  float edge = pow(max(dot(normalize(vN),vView),0.0),0.6);
  gl_FragColor = vec4(vec3(1.0)*lit, a*0.85*edge);
}`;

export const Clouds: React.FC<{ spin: number; sunDir: [number, number, number]; opacity?: number }> = ({ spin, sunDir, opacity = 1 }) => {
  const mat = useMemo(
    () => new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false,
      uniforms: { uSpin: { value: 0 }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uOpacity: { value: 1 } },
    }),
    [],
  );
  mat.uniforms.uSpin.value = spin;
  mat.uniforms.uSun.value.set(...sunDir);
  mat.uniforms.uOpacity.value = opacity;
  return (
    <mesh material={mat}>
      <sphereGeometry args={[1.012, 128, 96]} />
    </mesh>
  );
};
