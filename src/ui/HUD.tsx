import React from 'react';
import { motion } from 'motion/react';

export function HUD({ gameState }) {
  if (gameState !== 'PLAYING') return null;

  return (
    <div className="absolute inset-0 z-20 pointer-events-none p-6 flex flex-col justify-between overflow-hidden">
      {/* Top: Telemetry Readouts */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <p className="text-[10px] font-mono text-white/40 tracking-widest uppercase">Telemetry System v2.04</p>
          <div className="h-[2px] w-24 bg-white/10 overflow-hidden">
            <motion.div 
              className="h-full bg-cyan-500"
              animate={{ x: [-100, 100] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <div className="flex items-baseline gap-2">
            <span id="hud-distance" className="text-2xl font-light tabular-nums">0M</span>
            <span className="text-[10px] font-mono text-white/40 uppercase">ODO</span>
          </div>
        </div>
      </div>

      {/* Center: Stage ID */}
      <div className="absolute top-1/2 left-6 -translate-y-1/2 flex flex-col gap-4">
        <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-white rotate-45" />
            <p className="text-[10px] font-mono tracking-[0.5em] text-white/20 uppercase vertical-text">TOUGE_STAGE_01</p>
        </div>
      </div>

      {/* Bottom: Performance Data */}
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-2 w-48">
          <div className="flex justify-between text-[10px] font-mono text-white/40 tracking-widest uppercase">
            <span>N2O PRESS</span>
            <span id="hud-nitro-val">100%</span>
          </div>
          <div className="h-1 w-full bg-white/5 relative">
            <div id="hud-nitro" className="absolute h-full bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.4)]" style={{ width: '100%' }} />
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="flex items-baseline gap-2">
            <span id="hud-speed" className="text-8xl md:text-9xl font-light tracking-tighter tabular-nums leading-none text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">0</span>
            <div className="flex flex-col">
              <span className="text-xs font-mono text-white/40 tracking-widest uppercase">KM/H</span>
              <span className="text-[8px] font-mono text-cyan-500/50">DATA_SYNC_OK</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
