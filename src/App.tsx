import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Settings, Play, Trophy, ChevronRight, ChevronLeft, CreditCard } from 'lucide-react';
import Game3D from './Game3D';
import { HUD } from './ui/HUD';
import { VEHICLES } from './constants/game';

export default function App() {
  const [gameState, setGameState] = useState<'START' | 'GARAGE' | 'PLAYING' | 'GAMEOVER'>('START');
  const [money, setMoney] = useState<number>(() => parseInt(localStorage.getItem('money') || '0'));
  const [ownedVehicles, setOwnedVehicles] = useState<number[]>(() => JSON.parse(localStorage.getItem('owned') || '[0]'));
  const [selectedVehicleIdx, setSelectedVehicleIdx] = useState<number>(() => parseInt(localStorage.getItem('selected') || '0'));
  const [upgrades, setUpgrades] = useState({ engine: 0, tires: 0, nitro: 0 });
  const [showBonus, setShowBonus] = useState(false);

  useEffect(() => {
    localStorage.setItem('money', money.toString());
    localStorage.setItem('owned', JSON.stringify(ownedVehicles));
    localStorage.setItem('selected', selectedVehicleIdx.toString());
  }, [money, ownedVehicles, selectedVehicleIdx]);

  const selectedVehicle = VEHICLES[selectedVehicleIdx];
  const isOwned = ownedVehicles.includes(selectedVehicle.id);

  const buyVehicle = () => {
    if (money >= selectedVehicle.price) {
      setMoney(m => m - selectedVehicle.price);
      setOwnedVehicles([...ownedVehicles, selectedVehicle.id]);
    }
  };

  const startGame = () => setGameState('PLAYING');

  return (
    <div className="relative w-full h-screen bg-black text-white font-sans overflow-hidden">
      {/* 3D Engine Background */}
      <div className="absolute inset-0 z-0">
        <Game3D 
          gameState={gameState} 
          setGameState={setGameState} 
          upgrades={upgrades}
          carColor={selectedVehicle.color}
        />
      </div>

      {/* Screen Effects */}
      <div className="scanline"></div>
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)] z-10" />

      {/* UI Overlays */}
      <HUD gameState={gameState} />

      <AnimatePresence>
        {gameState === 'START' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-2">
                <motion.h1 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-6xl md:text-8xl font-black italic tracking-tighter"
                >
                    峠 <span className="text-cyan-500">TOUGE</span> RUNNER
                </motion.h1>
                <p className="text-xs font-mono tracking-[0.8em] text-white/40 uppercase">Midnight Mountain Pass Simulator</p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setGameState('GARAGE')}
              className="mt-12 px-12 py-4 bg-white text-black font-bold uppercase tracking-widest text-sm hover:bg-cyan-400 transition-colors"
            >
              Enter Garage
            </motion.button>
          </motion.div>
        )}

        {gameState === 'GARAGE' && (
          <motion.div 
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            className="absolute inset-y-0 left-0 w-full md:w-[400px] z-30 p-8 flex flex-col bg-gradient-to-r from-black/90 to-transparent"
          >
            <div className="flex justify-between items-center mb-12">
                <div className="flex flex-col">
                    <p className="text-[10px] font-mono text-white/40 tracking-widest uppercase">Portfolio Engine v2.0</p>
                    <h2 className="text-2xl font-black italic tracking-tight">GARAGE</h2>
                </div>
                <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                    <CreditCard size={14} className="text-cyan-500" />
                    <span className="font-mono text-sm tracking-tight">${money.toLocaleString()}</span>
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-8">
                <div className="flex items-center justify-between">
                    <button onClick={() => setSelectedVehicleIdx(prev => (prev > 0 ? prev - 1 : VEHICLES.length - 1))}>
                        <ChevronLeft className="text-white/40 hover:text-white transition-colors" />
                    </button>
                    <div className="text-center">
                        <p className="text-[10px] font-mono text-cyan-500 tracking-[0.3em] uppercase mb-1">Current Selection</p>
                        <h3 className="text-xl font-bold italic tracking-tighter">{selectedVehicle.name}</h3>
                    </div>
                    <button onClick={() => setSelectedVehicleIdx(prev => (prev < VEHICLES.length - 1 ? prev + 1 : 0))}>
                        <ChevronRight className="text-white/40 hover:text-white transition-colors" />
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 bg-white/5 p-6 border border-white/10 backdrop-blur-md">
                    {Object.entries(selectedVehicle.stats).map(([label, value]) => (
                        <div key={label} className="flex flex-col gap-1">
                            <div className="flex justify-between text-[8px] font-mono text-white/40 uppercase tracking-widest">
                                <span>{label}</span>
                                <span>{value}%</span>
                            </div>
                            <div className="h-1 w-full bg-white/10">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${value}%` }}
                                    className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                                />
                            </div>
                        </div>
                    ))}
                </div>

                {isOwned ? (
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={startGame}
                        className="w-full py-5 bg-cyan-500 text-black font-black uppercase tracking-widest text-sm flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(34,211,238,0.3)]"
                    >
                        <Play size={18} fill="currentColor" />
                        Start Run
                    </motion.button>
                ) : (
                    <button
                        onClick={buyVehicle}
                        disabled={money < selectedVehicle.price}
                        className="w-full py-5 bg-white text-black font-black uppercase tracking-widest text-sm flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        <ShoppingCart size={18} />
                        Buy For ${selectedVehicle.price.toLocaleString()}
                    </button>
                )}
            </div>

            <div className="mt-auto pt-8 border-t border-white/10 flex gap-4">
                <button className="flex-1 py-3 bg-white/5 border border-white/10 text-[10px] font-mono tracking-widest uppercase hover:bg-white/10 transition-colors">Settings</button>
                <button className="flex-1 py-3 bg-white/5 border border-white/10 text-[10px] font-mono tracking-widest uppercase hover:bg-white/10 transition-colors">Upgrades</button>
            </div>
          </motion.div>
        )}

        {gameState === 'GAMEOVER' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-red-950/20 backdrop-blur-xl"
          >
            <div className="text-center">
                <p className="text-xs font-mono tracking-[1em] text-red-500 uppercase mb-4">Transmission Terminated</p>
                <h2 className="text-8xl font-black italic tracking-tighter text-white mb-2">WRECKED</h2>
                <div className="h-1 w-full bg-red-500/30 mb-8" />
            </div>

            <button
              onClick={() => { setMoney(m => m + 500); setGameState('GARAGE'); }}
              className="px-12 py-4 bg-white text-black font-black uppercase tracking-widest text-sm hover:bg-red-500 hover:text-white transition-all"
            >
              Return to Base (+ $500)
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
