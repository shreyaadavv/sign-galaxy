import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { MoodName } from './expressions';
import { drawRobotFace } from './robotFaceCanvas';

interface RobotModelProps {
  mood: MoodName;
  pointer: { x: number; y: number };
  reducedMotion?: boolean;
}

interface PivotRefs {
  root: THREE.Object3D | null;
  torso: THREE.Object3D | null;
  head: THREE.Object3D | null;
  shoulderL: THREE.Object3D | null;
  shoulderR: THREE.Object3D | null;
  bootL: THREE.Object3D | null;
  bootR: THREE.Object3D | null;
}

export function RobotModel({ mood, pointer, reducedMotion = false }: RobotModelProps) {
  const gltf = useGLTF('/models/robot.glb');
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const pivotsRef = useRef<PivotRefs>({
    root: null,
    torso: null,
    head: null,
    shoulderL: null,
    shoulderR: null,
    bootL: null,
    bootR: null,
  });

  // Create offscreen canvas + CanvasTexture for Head_FaceScreen
  const { faceCanvas, faceCtx, faceTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.flipY = false;
    return { faceCanvas: canvas, faceCtx: ctx, faceTexture: texture };
  }, []);

  useEffect(() => {
    // Locate rig pivots on this cloned instance
    pivotsRef.current = {
      root: scene.getObjectByName('Robot_Root') ?? scene,
      torso: scene.getObjectByName('Torso_Pivot') ?? null,
      head: scene.getObjectByName('Head_Pivot') ?? null,
      shoulderL: scene.getObjectByName('Shoulder_Pivot_L') ?? null,
      shoulderR: scene.getObjectByName('Shoulder_Pivot_R') ?? null,
      bootL: scene.getObjectByName('Boot_Pivot_L') ?? null,
      bootR: scene.getObjectByName('Boot_Pivot_R') ?? null,
    };

    // Hide static baked face meshes
    for (const name of ['Face_Eye_L', 'Face_Eye_R', 'Face_Smile']) {
      const obj = scene.getObjectByName(name);
      if (obj) obj.visible = false;
    }

    // Apply live CanvasTexture to Head_FaceScreen (generate planar UVs if missing)
    const faceScreen = scene.getObjectByName('Head_FaceScreen');
    if (faceScreen) {
      faceScreen.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const geom = mesh.geometry;
          if (!geom.attributes.uv) {
            geom.computeBoundingBox();
            const bb = geom.boundingBox!;
            const pos = geom.attributes.position;
            const uvs = new Float32Array(pos.count * 2);
            const dx = Math.max(bb.max.x - bb.min.x, 1e-5);
            const dy = Math.max(bb.max.y - bb.min.y, 1e-5);
            for (let i = 0; i < pos.count; i++) {
              uvs[i * 2] = (pos.getX(i) - bb.min.x) / dx;
              uvs[i * 2 + 1] = 1 - (pos.getY(i) - bb.min.y) / dy;
            }
            geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
          }
          mesh.material = new THREE.MeshStandardMaterial({
            map: faceTexture,
            emissiveMap: faceTexture,
            emissive: new THREE.Color('#ffffff'),
            emissiveIntensity: 1.0,
            roughness: 0.2,
            metalness: 0.1,
          });
        }
      });
    }

    return () => {
      faceTexture.dispose();
    };
  }, [scene, faceTexture]);

  const blinkRef = useRef({ nextBlink: 2.5, amount: 0 });

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const speed = Math.min(1, dt * 8);

    // Blinking state
    if (t > blinkRef.current.nextBlink) {
      blinkRef.current.amount = 1;
      blinkRef.current.nextBlink = t + 2.4 + Math.random() * 2.5;
    } else {
      blinkRef.current.amount = THREE.MathUtils.lerp(blinkRef.current.amount, 0, dt * 14);
    }

    // Draw face onto CanvasTexture
    drawRobotFace(faceCtx, faceCanvas.width, faceCanvas.height, {
      mood,
      time: t,
      blink: blinkRef.current.amount,
      lookX: pointer.x,
      lookY: -pointer.y,
    });
    faceTexture.needsUpdate = true;

    const p = pivotsRef.current;
    if (!p.root) return;

    // Target transforms per mood
    let rootY = reducedMotion ? 0 : Math.sin(t * 2) * 0.06;
    let rootRotY = 0;
    let rootRotZ = 0;
    let rootZ = 0;
    let torsoRotX = 0;
    let torsoRotZ = 0;
    let headRotX = pointer.y * -0.15;
    let headRotY = pointer.x * 0.25;
    let headRotZ = 0;
    let armL = 0.15;
    let armR = -0.15;
    let armLFront = 0;
    let armRFront = 0;
    let bootRotX = 0;

    if (!reducedMotion) {
      switch (mood) {
        case 'hello':
          armR = -2.4 + Math.sin(t * 8) * 0.35;
          headRotZ = 0.12;
          break;
        case 'excited':
          rootY = Math.abs(Math.sin(t * 5.5)) * 0.22;
          armL = 0.9 + Math.sin(t * 8) * 0.25;
          armR = -0.9 - Math.sin(t * 8) * 0.25;
          break;
        case 'curious':
          headRotZ = 0.28;
          headRotX = -0.08;
          break;
        case 'listening':
          torsoRotX = 0.16;
          headRotY = pointer.x * 0.42;
          headRotX = pointer.y * -0.25;
          break;
        case 'noting':
          headRotX = 0.22;
          armRFront = -0.85;
          armR = -0.35 + Math.sin(t * 10) * 0.12;
          armLFront = -0.6;
          break;
        case 'thinking':
          torsoRotZ = Math.sin(t * 1.6) * 0.08;
          headRotX = -0.18;
          headRotY = 0.2;
          break;
        case 'scanning':
          rootY = 0;
          headRotX = 0;
          headRotY = 0;
          break;
        case 'cheer':
          rootRotY = t * 3.5;
          rootY = Math.abs(Math.sin(t * 6)) * 0.18;
          armL = 2.4;
          armR = -2.4;
          break;
        case 'superstar':
          rootY = Math.sin(t * 3) * 0.18 + 0.12;
          rootRotZ = Math.sin(t * 3) * 0.22;
          armL = 1.6;
          armR = -1.6;
          break;
        case 'proud':
          torsoRotX = -0.18;
          armL = 0.4;
          armR = -0.4;
          break;
        case 'encourage':
          armRFront = -0.9;
          torsoRotX = 0.08;
          break;
        case 'oops':
          rootRotZ = Math.sin(t * 10) * 0.18;
          headRotZ = Math.cos(t * 10) * 0.16;
          break;
        case 'sad':
          rootY = -0.08;
          torsoRotX = 0.2;
          headRotX = 0.3;
          armL = -0.05;
          armR = 0.05;
          break;
        case 'confused':
          headRotZ = -0.25;
          armL = 0.55;
          armR = -0.55;
          break;
        case 'surprised':
          rootZ = -0.25;
          rootY = 0.12;
          armL = 1.2;
          armR = -1.2;
          break;
        case 'cheeky':
          torsoRotZ = -0.12;
          headRotY = -0.2;
          headRotZ = 0.15;
          break;
        case 'wink':
          armRFront = -1.0;
          headRotZ = 0.14;
          break;
        case 'love':
          armLFront = -0.8;
          armRFront = -0.8;
          armL = -0.3;
          armR = 0.3;
          torsoRotZ = Math.sin(t * 2.5) * 0.06;
          break;
        case 'sleepy':
          rootY = Math.sin(t * 1.2) * 0.04 - 0.05;
          headRotX = 0.28 + Math.sin(t * 1.2) * 0.06;
          break;
        default:
          bootRotX = Math.sin(t * 2) * 0.08;
          break;
      }
    }

    p.root.position.y = THREE.MathUtils.lerp(p.root.position.y, rootY, speed);
    p.root.position.z = THREE.MathUtils.lerp(p.root.position.z, rootZ, speed);
    p.root.rotation.y = THREE.MathUtils.lerp(p.root.rotation.y, rootRotY, speed);
    p.root.rotation.z = THREE.MathUtils.lerp(p.root.rotation.z, rootRotZ, speed);

    if (p.torso) {
      p.torso.rotation.x = THREE.MathUtils.lerp(p.torso.rotation.x, torsoRotX, speed);
      p.torso.rotation.z = THREE.MathUtils.lerp(p.torso.rotation.z, torsoRotZ, speed);
    }
    if (p.head) {
      p.head.rotation.x = THREE.MathUtils.lerp(p.head.rotation.x, headRotX, speed);
      p.head.rotation.y = THREE.MathUtils.lerp(p.head.rotation.y, headRotY, speed);
      p.head.rotation.z = THREE.MathUtils.lerp(p.head.rotation.z, headRotZ, speed);
    }
    if (p.shoulderL) {
      p.shoulderL.rotation.z = THREE.MathUtils.lerp(p.shoulderL.rotation.z, armL, speed);
      p.shoulderL.rotation.x = THREE.MathUtils.lerp(p.shoulderL.rotation.x, armLFront, speed);
    }
    if (p.shoulderR) {
      p.shoulderR.rotation.z = THREE.MathUtils.lerp(p.shoulderR.rotation.z, armR, speed);
      p.shoulderR.rotation.x = THREE.MathUtils.lerp(p.shoulderR.rotation.x, armRFront, speed);
    }
    if (p.bootL) {
      p.bootL.rotation.x = THREE.MathUtils.lerp(p.bootL.rotation.x, bootRotX, speed);
    }
    if (p.bootR) {
      p.bootR.rotation.x = THREE.MathUtils.lerp(p.bootR.rotation.x, -bootRotX, speed);
    }
  });

  return <primitive object={scene} scale={0.82} position={[0, -1.05, 0]} />;
}

useGLTF.preload('/models/robot.glb');
