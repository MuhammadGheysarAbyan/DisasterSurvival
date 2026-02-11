/**
 * Engine.js - Main Game Engine
 * Orchestrates all game systems
 */

import { SceneManager } from './SceneManager.js';
import { InputManager } from './InputManager.js';
import { Player } from '../entities/Player.js';
import { WorldManager } from '../world/WorldManager.js';
import { CameraSystem } from '../systems/CameraSystem.js';
import { RoundManager } from '../systems/RoundManager.js';
import { UIManager } from '../ui/UIManager.js';
import { GameState } from '../data/GameState.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;

    // Initialize game state
    this.gameState = new GameState();

    // Initialize core systems
    this.sceneManager = new SceneManager(canvas);
    this.inputManager = new InputManager();

    // Initialize world
    this.worldManager = new WorldManager(this.sceneManager.scene);

    // Initialize player
    this.player = new Player(this.sceneManager.scene, this.inputManager);

    // Initialize camera system
    this.cameraSystem = new CameraSystem(this.sceneManager.camera, this.player);

    // Initialize particle system
    this.particleSystem = new ParticleSystem(this.sceneManager.scene);

    // Initialize round manager
    this.roundManager = new RoundManager(this);

    // Initialize UI
    this.uiManager = new UIManager(this);

    // Game loop
    this.lastTime = performance.now();
    this.isRunning = true;

    // Start
    this.gameLoop();
  }

  gameLoop = () => {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    const dt = Math.min(deltaTime, 0.1); // Clamp to prevent large jumps

    this.update(dt);
    this.render();

    requestAnimationFrame(this.gameLoop);
  }

  update(dt) {
    if (this.gameState.isPlaying && !this.gameState.isPaused) {
      // Update player
      this.player.update(dt);

      // Update round (includes disaster)
      this.roundManager.update(dt);

      // Update camera
      this.cameraSystem.update(dt);

      // Update particles
      this.particleSystem.update(dt);

      // Update world animations (safe zone pulsing etc)
      this.worldManager.update(dt);
    }

    // Update scene
    this.sceneManager.update(dt);

    // Update UI
    this.uiManager.update(dt);
  }

  render() {
    this.sceneManager.render();
  }

  pause() {
    this.gameState.isPaused = true;
  }

  resume() {
    this.gameState.isPaused = false;
  }

  stop() {
    this.isRunning = false;
  }

  onWindowResize() {
    this.sceneManager.onWindowResize();
  }
}
