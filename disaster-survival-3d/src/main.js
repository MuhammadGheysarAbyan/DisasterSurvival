import { Engine } from './core/Engine.js';

const canvas = document.getElementById('canvas');
const engine = new Engine(canvas);

window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
  }, 1500);
});

window.addEventListener('resize', () => {
  engine.onWindowResize();
});

window.engine = engine;
console.log('🌪️ DISASTER ZONE loaded. Use window.engine for debug.');
