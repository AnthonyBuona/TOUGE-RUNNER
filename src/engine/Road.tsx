import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TRACK_CURVE, LANES, SEGMENT_COUNT } from '../constants/game';

const dummy = new THREE.Object3D();

export function Road({ gameData }) {
  const linesRef = useRef<THREE.InstancedMesh>(null);

  useFrame((_, delta) => {
    if (!linesRef.current || gameData.current.gameState !== 'PLAYING') return;
    const speed = gameData.current.speed;
    gameData.current.lineOffset = ((gameData.current.lineOffset || 0) + speed * delta);
    
    let idx = 0;
    const spacing = 10;
    const count = 60;
    
    for (let l = 0; l < 3; l++) {
      const xOffset = LANES[l] + 1.6;
      for (let i = 0; i < count / 3; i++) {
        const z = -((i * spacing + (gameData.current.lineOffset % spacing)) % 200);
        const t = (Math.abs(z) % 1000) / 1000;
        const pos = TRACK_CURVE.getPointAt(t);
        const tangent = TRACK_CURVE.getTangentAt(t);
        
        dummy.position.copy(pos);
        const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
        dummy.position.add(side.multiplyScalar(xOffset));
        dummy.position.y = 0.05;
        
        dummy.lookAt(pos.clone().add(tangent));
        dummy.scale.set(0.1, 1, 4); 
        dummy.updateMatrix();
        linesRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    linesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh rotation={[0, 0, 0]} receiveShadow position={[0, -0.1, 0]}>
        <tubeGeometry args={[TRACK_CURVE, 200, 10, 4, false]} />
        <meshPhysicalMaterial 
          color="#050505" 
          roughness={0.2} 
          metalness={0.8} 
          clearcoat={1.0}
          reflectivity={1.0}
        />
      </mesh>
      
      <instancedMesh ref={linesRef} args={[undefined, undefined, 60]}>
        <boxGeometry args={[1, 0.01, 1]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
      </instancedMesh>
    </group>
  );
}
