import React, { useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';

import { LANES, MAX_TRAFFIC } from './constants/game';
import { Road } from './engine/Road';
import { WorldEnvironment } from './engine/Environment';
import { Traffic } from './engine/Traffic';
import { PlayerCar } from './engine/Vehicle';
import { useGameLogic } from './hooks/useGameLogic';

function EngineCore({ gameState, setGameState, upgrades, gameData, carColor, textureUrl }) {
  useGameLogic(gameData, upgrades, setGameState);
  
  return (
    <>
      <Road gameData={gameData} />
      <WorldEnvironment gameData={gameData} />
      <Traffic gameData={gameData} onCollision={() => setGameState('GAMEOVER')} />
      <PlayerCar gameData={gameData} color={carColor} textureUrl={textureUrl} />
    </>
  );
}

export default function Game3D({ gameState, setGameState, upgrades, carColor, textureUrl }) {
  const gameData = useRef({
    gameState: gameState,
    speed: 60,
    playerX: 0,
    playerZ: 0,
    driftVelocity: 0,
    actualPlayerPos: new THREE.Vector3(),
    keys: {},
    lineOffset: 0,
    traffic: Array.from({ length: MAX_TRAFFIC }).map(() => ({
      laneX: LANES[Math.floor(Math.random() * 4)],
      zOffset: -100 - Math.random() * 400,
      speed: 40 + Math.random() * 60,
      passed: false
    }))
  });

  useEffect(() => {
    gameData.current.gameState = gameState;
  }, [gameState]);

  useEffect(() => {
    const down = (e) => gameData.current.keys[e.code] = true;
    const up = (e) => gameData.current.keys[e.code] = false;
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { 
        window.removeEventListener('keydown', down); 
        window.removeEventListener('keyup', up);
    };
  }, []);

  return (
    <Canvas 
      shadows
      camera={{ fov: 65, position: [0, 5, 10] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="w-full h-full"
    >
      <color attach="background" args={['#020202']} />
      <fog attach="fog" args={['#020202', 20, 250]} />
      <Environment preset="night" />
      <ambientLight intensity={0.1} />
      
      <EngineCore 
        gameState={gameState} 
        setGameState={setGameState} 
        upgrades={upgrades} 
        gameData={gameData} 
        carColor={carColor}
        textureUrl={textureUrl}
      />
      
      {gameState === 'GARAGE' && <OrbitControls autoRotate autoRotateSpeed={0.5} enablePan={false} maxPolarAngle={Math.PI/2} />}

      <EffectComposer disableNormalPass>
        <Bloom luminanceThreshold={1} intensity={1.2} mipmapBlur />
        <ChromaticAberration offset={new THREE.Vector2(0.001, 0.001)} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
  );
}
