/**
 * Nitro Racer: Highway Heat - Architecture Types
 * 
 * Defines the core progression boundaries and vehicle stat profiles.
 * 'aeroType' drives the procedural generation of the 3D meshes in PlayerHood (Game3D.tsx).
 */

export type UpgradeType = 'engine' | 'nitro' | 'turbo' | 'tires' | 'weight';

export interface Upgrades {
  engine: number;
  nitro: number;
  turbo: number;
  tires: number;
  weight: number;
}

export interface Vehicle {
  id: number;
  name: string;
  type: 'car';
  price: number;
  speedMult: number;
  accelMult: number;
  handlingMult: number;
  aeroType: 'standard' | 'classic' | 'rotary' | 'godzilla';
}

export const VEHICLES: Vehicle[] = [
  { id: 0, name: "S13 SILVIA K'S", type: "car", price: 0, speedMult: 1.0, accelMult: 1.0, handlingMult: 1.0, aeroType: 'standard' },
  { id: 1, name: "AE86 TRUENO APEX", type: "car", price: 5000, speedMult: 0.9, accelMult: 1.2, handlingMult: 1.5, aeroType: 'classic' },
  { id: 2, name: "FC3S RX-7 SAVANNA", type: "car", price: 15000, speedMult: 1.25, accelMult: 1.4, handlingMult: 1.2, aeroType: 'rotary' },
  { id: 3, name: "BNR32 SKYLINE GT-R", type: "car", price: 40000, speedMult: 1.6, accelMult: 1.7, handlingMult: 0.9, aeroType: 'godzilla' }
];
