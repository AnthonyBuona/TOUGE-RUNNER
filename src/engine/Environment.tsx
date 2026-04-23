import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { TRACK_CURVE } from '../constants/game';

const dummy = new THREE.Object3D();

function getTrackData(z: number) {
  const t = (Math.abs(z) % 1000) / 1000;
  const pos = TRACK_CURVE.getPointAt(t);
  const tangent = TRACK_CURVE.getTangentAt(t);
  return { pos, tangent };
}

export function WorldEnvironment({ gameData }) {
  const railRef = useRef<THREE.InstancedMesh>(null);
  const treeRef = useRef<THREE.InstancedMesh>(null);
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const railCount = 200;
  const treeCount = 40;
  const rainCount = 1500;

  const rainDrops = useMemo(() => Array.from({ length: rainCount }).map(() => ({
    x: (Math.random() - 0.5) * 80,
    y: Math.random() * 40,
    z: (Math.random() - 0.5) * 80,
    v: 30 + Math.random() * 40
  })), []);

  useFrame((state, delta) => {
    if (gameData.current.gameState !== 'PLAYING') return;
    const offset = (gameData.current.lineOffset || 0);

    // Rails
    if (railRef.current) {
      for (let i = 0; i < railCount; i++) {
        const side = (i % 2 === 0 ? -1 : 1);
        const z = -((i * 5 + (offset % 1000)) % 400);
        const { pos, tangent } = getTrackData(z);
        const perp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
        dummy.position.copy(pos).add(perp.multiplyScalar(side * 9));
        dummy.position.y = 0.6;
        dummy.lookAt(pos.clone().add(tangent).add(perp));
        dummy.scale.set(0.3, 1.2, 5.0);
        dummy.updateMatrix();
        railRef.current.setMatrixAt(i, dummy.matrix);
      }
      railRef.current.instanceMatrix.needsUpdate = true;
    }

    // Trees
    if (treeRef.current) {
      for (let i = 0; i < treeCount; i++) {
        const side = (i % 2 === 0 ? -1 : 1);
        const z = -((i * 25 + (offset % 500)) % 500);
        const { pos, tangent } = getTrackData(z);
        const perp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
        dummy.position.copy(pos).add(perp.multiplyScalar(side * (15 + Math.random() * 5)));
        dummy.position.y = 2;
        dummy.scale.set(3, 8, 3);
        dummy.updateMatrix();
        treeRef.current.setMatrixAt(i, dummy.matrix);
      }
      treeRef.current.instanceMatrix.needsUpdate = true;
    }

    // Rain
    if (rainRef.current) {
        for (let i = 0; i < rainCount; i++) {
          const d = rainDrops[i];
          d.y -= d.v * delta;
          if (d.y < 0) d.y = 40;
          dummy.position.set(d.x + state.camera.position.x, d.y, d.z + state.camera.position.z);
          dummy.updateMatrix();
          rainRef.current.setMatrixAt(i, dummy.matrix);
        }
        rainRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={railRef} args={[undefined, undefined, railCount]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1a1a1a" metalness={1.0} roughness={0.2} />
      </instancedMesh>

      <instancedMesh ref={treeRef} args={[undefined, undefined, treeCount]}>
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial color="#020502" roughness={1} />
      </instancedMesh>

      <instancedMesh ref={rainRef} args={[undefined, undefined, rainCount]}>
        <boxGeometry args={[0.01, 0.6, 0.01]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.1} />
      </instancedMesh>

      <Float speed={1} rotationIntensity={0.1} floatIntensity={0.1}>
        <mesh position={[0, -20, -500]}>
          <coneGeometry args={[500, 200, 4]} />
          <meshStandardMaterial color="#010101" fog={true} />
        </mesh>
      </Float>
    </group>
  );
}
