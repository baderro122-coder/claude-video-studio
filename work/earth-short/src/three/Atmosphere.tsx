import { useMemo } from "react";
import * as THREE from "three";

// هالة Fresnel بلون #7FD4FF — كرة أكبر بوجه خلفي ومزج جمعي
const vert = /* glsl */ `
varying vec3 vN; varying vec3 vView; varying vec3 vW;
void main(){ vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz; vN=normalize(mat3(modelMatrix)*normal); vView=normalize(cameraPosition-wp.xyz); gl_Position=projectionMatrix*viewMatrix*wp; }`;
const frag = /* glsl */ `
uniform vec3 uSun; uniform float uIntensity;
varying vec3 vN; varying vec3 vView; varying vec3 vW;
void main(){
  float f = dot(normalize(vN), vView); // سالب على الوجه الخلفي
  float glow = pow(clamp(-f/0.49, 0.0, 1.0), 3.2);
  float sunSide = 0.35 + 0.65*smoothstep(-0.4, 0.6, dot(normalize(vW), normalize(uSun)));
  vec3 col = vec3(0.498,0.831,1.0);
  gl_FragColor = vec4(col*glow*sunSide*uIntensity, glow*sunSide*uIntensity);
}`;

export const Atmosphere: React.FC<{ sunDir: [number, number, number]; intensity?: number }> = ({ sunDir, intensity = 1 }) => {
  const mat = useMemo(
    () => new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, side: THREE.BackSide, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false,
      uniforms: { uSun: { value: new THREE.Vector3(1, 0, 0) }, uIntensity: { value: 1 } },
    }),
    [],
  );
  mat.uniforms.uSun.value.set(...sunDir);
  mat.uniforms.uIntensity.value = intensity;
  return (
    <mesh material={mat}>
      <sphereGeometry args={[1.14, 96, 72]} />
    </mesh>
  );
};
