import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { TRACK_CURVE } from '../constants/game';

function TruenoModel({ carColor, textureUrl }) {
  const { scene } = useGLTF('/toyota_ae86.glb');
  const clone = useMemo(() => scene.clone(), [scene]);
  
  useEffect(() => {
    const texture = textureUrl ? new THREE.TextureLoader().load(textureUrl) : null;
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        child.material = child.material.clone();
        child.material.color.set(carColor);
        if (texture) child.material.map = texture;
        child.material.metalness = 0.9;
        child.material.roughness = 0.1;
        child.material.clearcoat = 1.0;
        child.material.needsUpdate = true;
      }
    });
    return () => { if (texture) texture.dispose(); };
  }, [clone, carColor, textureUrl]);
  
  return <primitive object={clone} scale={0.8} rotation={[0, Math.PI, 0]} />;
}

export function PlayerCar({ gameData, color, textureUrl }) {
  const ref = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (!ref.current) return;
    const gd = gameData.current;
    
    // Position
    const t = (Math.abs(gd.playerZ) % 1000) / 1000;
    const pos = TRACK_CURVE.getPointAt(t);
    const tangent = TRACK_CURVE.getTangentAt(t);
    const perp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    
    const worldX = pos.x + perp.x * gd.playerX;
    const worldZ = pos.z + perp.z * gd.playerX;
    gd.actualPlayerPos.set(worldX, 0.5, worldZ);
    ref.current.position.set(worldX, 0.45, worldZ);
    
    // Look Ahead
    const lookT = (Math.abs(gd.playerZ - 10) % 1000) / 1000;
    const lookPos = TRACK_CURVE.getPointAt(lookT);
    const lookTangent = TRACK_CURVE.getTangentAt(lookT);
    const lookPerp = new THREE.Vector3(-lookTangent.z, 0, lookTangent.x).normalize();
    const lookAtPos = lookPos.clone().add(lookPerp.multiplyScalar(gd.playerX));
    
    ref.current.lookAt(lookAtPos);
    
    // Add drift yaw and lean
    ref.current.rotation.y += gd.driftVelocity * 0.01;
    ref.current.rotation.z = -gd.driftVelocity * 0.005;
    
    // Engine Vibration
    ref.current.position.y += Math.sin(state.clock.elapsedTime * 30) * (gd.speed * 0.0001);
  });

  return (
    <group ref={ref}>
      <React.Suspense fallback={null}>
        <TruenoModel carColor={color} textureUrl={textureUrl} />
      </React.Suspense>
      
      <group position={[0, 0, 2]}>
        <spotLight position={[-0.8, 0.2, 0]} angle={0.5} penumbra={0.5} intensity={20} color="#ffffcc" distance={100} castShadow />
        <spotLight position={[0.8, 0.2, 0]} angle={0.5} penumbra={0.5} intensity={20} color="#ffffcc" distance={100} castShadow />
      </group>
      <pointLight position={[0, 0.5, -2.5]} color="#ff0000" intensity={5} distance={10} />
    </group>
  );
}
