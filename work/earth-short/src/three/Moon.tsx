import { useMemo } from "react";
import * as THREE from "three";
import { NOISE_GLSL } from "./noise";

const vert = /* glsl */ `
varying vec3 vObj; varying vec3 vN;
void main(){ vObj=position; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0); }`;
const frag = /* glsl */ `
uniform vec3 uSun; varying vec3 vObj; varying vec3 vN;
${NOISE_GLSL}
void main(){
  vec3 p = normalize(vObj);
  float maria = smoothstep(0.05, 0.35, fbm3(p*1.8+4.0));
  float n = fbm(p*7.0);
  // فوهات: حلقات من ضوضاء خلوية مبسّطة
  float cr = smoothstep(0.55, 0.62, abs(snoise(p*14.0))) * 0.25;
  vec3 col = vec3(0.70,0.69,0.67)*(0.85+0.25*n) - maria*0.22 + cr*0.15;
  float ndl = dot(normalize(vN), normalize(uSun));
  gl_FragColor = vec4(col*(0.03 + 1.05*smoothstep(-0.05, 0.6, ndl)), 1.0);
}`;

export const Moon: React.FC<{ position: [number, number, number]; radius: number; sunDir: [number, number, number] }> = ({ position, radius, sunDir }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { uSun: { value: new THREE.Vector3(1, 0, 0) } } }), []);
  mat.uniforms.uSun.value.set(...sunDir);
  return (
    <mesh material={mat} position={position} scale={radius}>
      <sphereGeometry args={[1, 64, 48]} />
    </mesh>
  );
};
