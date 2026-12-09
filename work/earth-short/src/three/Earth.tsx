import { useMemo } from "react";
import * as THREE from "three";
import { NOISE_GLSL } from "./noise";

export type EarthProps = {
  spin: number; // زاوية دوران الأرض (راديان)
  sunDir: [number, number, number];
  seaLevel?: number; // 0 = يابسة كاملة، 1 = الوضع الطبيعي (71% ماء)
  cityLights?: number; // 0..1
  cut?: number; // 0 بلا مقطع، 1 مقطع ربع مفتوح (للمشهد 6)
  rim?: number;
  fillDir?: [number, number, number]; // اتجاه نقطة اصطدام القطرة (فضاء العالم)
  fillR?: number; // نصف قطر الامتلاء الزاوي (راديان)؛ 10 = ممتلئ
  fade?: number;
};

const vert = /* glsl */ `
varying vec3 vObj; varying vec3 vN; varying vec3 vView;
void main(){
  vObj = position;
  vec4 wp = modelMatrix*vec4(position,1.0);
  vN = normalize(mat3(modelMatrix)*normal);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix*viewMatrix*wp;
}`;

const frag = /* glsl */ `
uniform float uSpin; uniform vec3 uSun; uniform float uSea; uniform float uCity; uniform float uCut; uniform float uRim; uniform vec3 uFillDir; uniform float uFillR; uniform float uFade;
varying vec3 vObj; varying vec3 vN; varying vec3 vView;
${NOISE_GLSL}
void main(){
  vec3 o = normalize(vObj);
  // مقطع ربع (x>0 و z>0 في فضاء الجسم) — يُرى من جهة الكاميرا
  if(uCut>0.5 && vObj.x>0.0 && vObj.z>0.0) discard;
  vec3 p = rotY(uSpin)*o;
  float h = fbm(p*1.55 + vec3(0.0,0.0,3.7));
  float h2 = fbm3(p*6.0+11.0);
  // عتبة الماء: عند uSea=1 تقريباً 71% ماء
  vec3 Nw = normalize(vN);
  float ang = acos(clamp(dot(Nw, normalize(uFillDir)),-1.0,1.0));
  float fillMask = 1.0 - smoothstep(uFillR-0.14, uFillR, ang + 0.07*h2);
  float sea = uSea*fillMask;
  float thr = mix(-1.2, 0.12, sea);
  float landMask = smoothstep(thr-0.012, thr+0.012, h);
  float lat = abs(p.y);
  float ice = smoothstep(0.80, 0.86, lat + 0.06*h2);

  vec3 deep = vec3(0.035,0.16,0.42);
  vec3 ocean = vec3(0.118,0.435,0.851); // #1E6FD9
  float shallow = smoothstep(thr-0.07, thr, h);
  vec3 water = mix(deep, ocean, 0.45+0.55*shallow) * (0.9+0.12*h2);

  vec3 green = vec3(0.180,0.545,0.341); // #2E8B57
  vec3 dark = vec3(0.10,0.33,0.20);
  vec3 desert = vec3(0.70,0.60,0.40);
  vec3 dry = vec3(0.52,0.40,0.27);
  float elev = clamp((h-thr)*3.0,0.0,1.0);
  float aridity = smoothstep(0.0,0.5, 0.5-abs(lat-0.32)*2.2 + h2*0.6);
  vec3 land = mix(green, dark, elev*0.6);
  land = mix(land, desert, aridity*0.55);
  land *= 0.85+0.3*h2;
  // قبل امتلاء المحيطات: كرة جافة
  land = mix(dry*(0.8+0.4*h2), land, smoothstep(0.0,0.6,sea));
  vec3 col = mix(water, land, landMask);
  col = mix(col, vec3(0.93,0.96,1.0), ice*smoothstep(0.3,1.0,sea));
  float foam = exp(-pow((ang - uFillR)/0.035, 2.0)) * step(uFillR, 3.0) * step(0.01, uFillR);
  col = mix(col, vec3(0.85,0.95,1.0), foam*0.8);

  vec3 N = normalize(vN);
  vec3 L = normalize(uSun);
  float ndl = dot(N,L);
  float day = smoothstep(-0.12, 0.22, ndl);
  vec3 lit = col*(0.06 + 1.05*max(ndl,0.0));
  // لمعة الماء
  vec3 H = normalize(L+vView);
  float spec = pow(max(dot(N,H),0.0), 90.0)*(1.0-landMask)*(1.0-ice)*0.45;
  lit += vec3(1.0,0.95,0.85)*spec*day;
  // غسق دافئ على الخط الفاصل
  float dusk = exp(-pow(ndl*7.0,2.0));
  lit += vec3(0.9,0.35,0.12)*dusk*0.10;
  // أضواء المدن
  float cities = landMask*(1.0-ice)*smoothstep(0.35,0.8, fbm3(p*38.0))*smoothstep(0.0,0.4,fbm3(p*7.0+3.0)+0.2);
  vec3 night = vec3(1.0,0.72,0.35)*cities*1.4*uCity;
  vec3 c = mix(night + col*0.015, lit, day);
  // حافة الغلاف الجوي
  float fr = pow(1.0-max(dot(N,vView),0.0), 3.0);
  c += vec3(0.498,0.831,1.0)*fr*uRim*(0.25+0.9*smoothstep(-0.3,0.6,ndl));
  gl_FragColor = vec4(c*uFade,1.0);
}`;

export const Earth: React.FC<EarthProps> = ({ spin, sunDir, seaLevel = 1, cityLights = 0.8, cut = 0, rim = 1, fillDir = [0, 0, 1], fillR = 10, fade = 1 }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: {
          uSpin: { value: 0 }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uSea: { value: 1 },
          uCity: { value: 1 }, uCut: { value: 0 }, uRim: { value: 1 },
          uFillDir: { value: new THREE.Vector3(0, 0, 1) }, uFillR: { value: 10 }, uFade: { value: 1 },
        },
        side: THREE.FrontSide,
      }),
    [],
  );
  mat.uniforms.uSpin.value = spin;
  mat.uniforms.uSun.value.set(...sunDir);
  mat.uniforms.uSea.value = seaLevel;
  mat.uniforms.uCity.value = cityLights;
  mat.uniforms.uCut.value = cut;
  mat.uniforms.uRim.value = rim;
  mat.uniforms.uFillDir.value.set(...fillDir);
  mat.uniforms.uFillR.value = fillR;
  mat.uniforms.uFade.value = fade;
  return (
    <mesh material={mat}>
      <sphereGeometry args={[1, 160, 120]} />
    </mesh>
  );
};
