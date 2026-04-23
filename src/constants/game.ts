import * as THREE from 'three';

export const LANES = [-4.8, -1.6, 1.6, 4.8];
export const MAX_TRAFFIC = 25;
export const TRACK_LENGTH = 1000;
export const SEGMENT_COUNT = 100;

export const TRACK_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(20, 0, -200),
  new THREE.Vector3(-40, 0, -400),
  new THREE.Vector3(60, 0, -600),
  new THREE.Vector3(-20, 0, -800),
  new THREE.Vector3(0, 0, -1000),
], true);

export const VEHICLES = [
  { 
    id: 0, 
    name: 'SPRINTER TRUENO (AE86)', 
    price: 0, 
    color: '#ffffff',
    stats: { speed: 85, acceleration: 80, handling: 95 }
  },
  { 
    id: 1, 
    name: 'RX-7 SPIRIT R (FD3S)', 
    price: 45000, 
    color: '#e74c3c',
    stats: { speed: 92, acceleration: 90, handling: 88 }
  },
  { 
    id: 2, 
    name: 'SKYLINE GT-R (R34)', 
    price: 120000, 
    color: '#3498db',
    stats: { speed: 98, acceleration: 95, handling: 82 }
  }
];
