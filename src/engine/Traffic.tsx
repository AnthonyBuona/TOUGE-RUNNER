import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TRACK_CURVE, LANES, MAX_TRAFFIC } from '../constants/game';

const dummy = new THREE.Object3D();
const colorDummy = new THREE.Color();

export function Traffic({ gameData, onCollision }) {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const tailRef = useRef<THREE.InstancedMesh>(null);
  const beamRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (bodyRef.current) {
      for (let i = 0; i < MAX_TRAFFIC; i++) {
        colorDummy.setHSL(Math.random(), 0.1, 0.1);
        bodyRef.current.setColorAt(i, colorDummy);
      }
      bodyRef.current.instanceColor!.needsUpdate = true;
    }
  }, []);

  useFrame((_, delta) => {
    if (gameData.current.gameState !== 'PLAYING') return;
    if (!bodyRef.current || !tailRef.current || !beamRef.current) return;

    const pz = gameData.current.playerZ;
    
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      const t = gameData.current.traffic[i];
      if (!t) continue;

      t.zOffset += (gameData.current.speed - t.speed) * delta;
      const currentZ = pz + t.zOffset;
      const progress = (Math.abs(currentZ) % 1000) / 1000;
      
      const pos = TRACK_CURVE.getPointAt(progress);
      const tangent = TRACK_CURVE.getTangentAt(progress);
      const perp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      
      const worldX = pos.x + perp.x * t.laneX;
      const worldZ = pos.z + perp.z * t.laneX;

      // Collision check
      const dx = worldX - gameData.current.actualPlayerPos.x;
      const dz = worldZ - gameData.current.actualPlayerPos.z;
      const dist = Math.sqrt(dx*dx + dz*dz);

      if (dist < 3.5 && Math.abs(t.zOffset) < 3) {
        onCollision();
      }

      if (t.zOffset > 40) {
        t.zOffset = -200 - Math.random() * 300;
        t.laneX = LANES[Math.floor(Math.random() * 4)];
        t.speed = 40 + Math.random() * 60;
      }

      dummy.position.set(worldX, 0.6, worldZ);
      const lookTarget = pos.clone().add(tangent.clone().multiplyScalar(5));
      const lookPerp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      dummy.lookAt(lookTarget.add(lookPerp.multiplyScalar(t.laneX)));
      dummy.updateMatrix();
      bodyRef.current.setMatrixAt(i, dummy.matrix);

      // Taillights
      const tailPos = dummy.position.clone().sub(tangent.clone().multiplyScalar(2.3));
      dummy.position.copy(tailPos);
      dummy.scale.set(0.8, 0.2, 0.1);
      dummy.updateMatrix();
      tailRef.current.setMatrixAt(i, dummy.matrix);
      dummy.scale.set(1, 1, 1);

      // Beams
      const headPos = pos.clone().add(tangent.clone().multiplyScalar(3)).add(perp.clone().multiplyScalar(t.laneX));
      dummy.position.copy(headPos);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      beamRef.current.setMatrixAt(i, dummy.matrix);
      dummy.rotation.set(0, 0, 0);
    }

    bodyRef.current.instanceMatrix.needsUpdate = true;
    tailRef.current.instanceMatrix.needsUpdate = true;
    beamRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, MAX_TRAFFIC]} castShadow>
        <boxGeometry args={[2.4, 1.0, 4.6]} />
        <meshPhysicalMaterial metalness={0.8} roughness={0.2} clearcoat={1.0} />
      </instancedMesh>
      <instancedMesh ref={tailRef} args={[undefined, undefined, MAX_TRAFFIC]}>
        <boxGeometry args={[2.0, 1.0, 1.0]} />
        <meshBasicMaterial color="#ff0000" />
      </instancedMesh>
      <instancedMesh ref={beamRef} args={[undefined, undefined, MAX_TRAFFIC]}>
        <coneGeometry args={[2, 8, 8]} />
        <meshBasicMaterial color="#ffffcc" transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
