import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TRACK_CURVE } from '../constants/game';

export function useGameLogic(gameData, upgrades, setGameState) {
  const { camera } = useThree();

  useFrame((state, delta) => {
    if (gameData.current.gameState !== 'PLAYING') return;
    const gd = gameData.current;

    // Acceleration & Speed
    const accel = 20 * (1 + upgrades.engine * 0.1);
    if (gd.keys['ArrowUp'] || gd.keys['KeyW'] || gd.keys['Space']) {
        gd.speed += accel * delta;
        if (gd.keys['Space']) gd.speed += 30 * delta; 
    } else if (gd.keys['ArrowDown'] || gd.keys['KeyS']) {
        gd.speed -= 60 * delta;
    } else {
        gd.speed -= 10 * delta;
    }
    gd.speed = Math.max(40, Math.min(380, gd.speed));

    // Steering
    const turnSpeed = 100 * (1 + upgrades.tires * 0.1);
    if (gd.keys['ArrowLeft'] || gd.keys['KeyA']) {
        gd.driftVelocity -= turnSpeed * delta;
    } else if (gd.keys['ArrowRight'] || gd.keys['KeyD']) {
        gd.driftVelocity += turnSpeed * delta;
    } else {
        gd.driftVelocity *= (1 - 5 * delta);
    }
    
    gd.playerX += gd.driftVelocity * delta * (gd.speed / 100);
    gd.playerX = Math.max(-9, Math.min(9, gd.playerX));
    
    // Progress
    gd.playerZ -= gd.speed * delta * 0.5;

    // Camera follow logic
    const camT = (Math.abs(gd.playerZ + 15) % 1000) / 1000;
    const camPathPos = TRACK_CURVE.getPointAt(camT);
    const camTangent = TRACK_CURVE.getTangentAt(camT);
    const camPerp = new THREE.Vector3(-camTangent.z, 0, camTangent.x).normalize();
    
    const targetCamX = camPathPos.x + camPerp.x * (gd.playerX * 0.6);
    const targetCamZ = camPathPos.z + camPerp.z * (gd.playerX * 0.6);
    
    camera.position.lerp(new THREE.Vector3(targetCamX, 2.5 + gd.speed * 0.002, targetCamZ), 0.1);
    camera.lookAt(gd.actualPlayerPos.x, 1.2, gd.actualPlayerPos.z);
    
    // Update DOM overlays (for performance)
    const speedEl = document.getElementById('hud-speed');
    if (speedEl) speedEl.innerText = Math.floor(gd.speed).toString();
    
    const distEl = document.getElementById('hud-distance');
    if (distEl) distEl.innerText = Math.floor(Math.abs(gd.playerZ)).toString() + 'M';
  });
}
