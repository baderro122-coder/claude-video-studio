import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { WIDTH, HEIGHT } from "../timing";

export const FOV = 35;
export type Cam = { pos: [number, number, number]; target: [number, number, number]; fov?: number };

const Rig: React.FC<Cam> = ({ pos, target, fov = FOV }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...pos);
  c.up.set(0, 1, 0);
  c.lookAt(...target);
  if (c.fov !== fov) { c.fov = fov; }
  c.near = 0.01; c.far = 5000;
  c.updateProjectionMatrix();
  return null;
};

export const World: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <ThreeCanvas
    width={WIDTH}
    height={HEIGHT}
    flat
    linear
    style={{ position: "absolute", inset: 0 }}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    camera={{ fov: cam.fov ?? FOV, near: 0.01, far: 5000, position: cam.pos }}
  >
    <Rig {...cam} />
    {children}
  </ThreeCanvas>
);

// كاميرا تدور حول هدف: مسافة، انعراج، ميل، وإزاحة المركز للأعلى بالبكسل
export const orbitCam = (dist: number, yaw: number, pitch: number, upPx = 140, center: [number, number, number] = [0, 0, 0], fov = FOV): Cam => {
  const x = center[0] + dist * Math.cos(pitch) * Math.sin(yaw);
  const y = center[1] + dist * Math.sin(pitch);
  const z = center[2] + dist * Math.cos(pitch) * Math.cos(yaw);
  const k = (upPx / (HEIGHT / 2)) * Math.tan(((fov / 2) * Math.PI) / 180) * dist;
  return { pos: [x, y, z], target: [center[0], center[1] - k * Math.cos(pitch), center[2]], fov };
};

// إسقاط نقطة ثلاثية الأبعاد إلى بكسلات الشاشة (لتسميات المشهد 6 والنقطة الزرقاء)
export const project = (cam: Cam, p: [number, number, number]) => {
  const c = new THREE.PerspectiveCamera(cam.fov ?? FOV, WIDTH / HEIGHT, 0.01, 5000);
  c.position.set(...cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(...cam.target);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return { x: ((v.x + 1) / 2) * WIDTH, y: ((1 - v.y) / 2) * HEIGHT };
};

// نصف قطر كرة (نصف قطرها r) بالبكسل على مسافة d
export const pxRadius = (d: number, r = 1, fov = FOV) => (Math.tan(Math.asin(Math.min(0.999, r / d))) / Math.tan(((fov / 2) * Math.PI) / 180)) * (HEIGHT / 2);
export const distForPx = (px: number, r = 1, fov = FOV) => r / Math.sin(Math.atan((px / (HEIGHT / 2)) * Math.tan(((fov / 2) * Math.PI) / 180)));
