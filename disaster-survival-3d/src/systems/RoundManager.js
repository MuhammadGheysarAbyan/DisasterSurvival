import { CONSTANTS } from '../data/Constants.js';
import { Flood } from '../disasters/Flood.js';
import { Tornado } from '../disasters/Tornado.js';
import { Earthquake } from '../disasters/Earthquake.js';
import { MeteorShower } from '../disasters/MeteorShower.js';

export class RoundManager {
  constructor(engine) {
    this.engine = engine;
    this.gameState = engine.gameState;
    this.player = engine.player;
    this.world = engine.worldManager;
    this.currentDisaster = null;
    this.warningTimer = 0;
    this.disasterTimer = 0;
    this.healCooldown = 0;
  }

  startRound(disasterType = null) {
    this.gameState.phase = 'warning';
    this.gameState.survivalTime = 0;
    this.warningTimer = CONSTANTS.WARNING_DURATION;
    this.disasterType = disasterType || this.getRandomDisaster();
    const config = CONSTANTS.DISASTERS[this.disasterType];
    this.disasterTimer = config.duration;
    this.engine.uiManager.showWarning(config.name, config.warning, this.warningTimer);
  }

  getRandomDisaster() {
    const types = Object.keys(CONSTANTS.DISASTERS);
    return types[Math.floor(Math.random() * types.length)];
  }

  update(dt) {
    if (this.gameState.phase === 'warning') {
      this.warningTimer -= dt;
      this.engine.uiManager.updateWarningTimer(Math.ceil(this.warningTimer));
      if (this.warningTimer <= 0) {
        this.startDisaster();
      }
    } else if (this.gameState.phase === 'active') {
      this.gameState.survivalTime += dt;
      this.disasterTimer -= dt;

      if (this.currentDisaster) {
        const active = this.currentDisaster.update(dt);

        // Apply screen shake for earthquake
        if (this.disasterType === 'EARTHQUAKE' && this.currentDisaster.getShakeIntensity) {
          const shake = this.currentDisaster.getShakeIntensity();
          this.engine.sceneManager.applyScreenShake(shake);
        }

        if (!active || this.disasterTimer <= 0) {
          this.endRound(true);
          return;
        }

        const inSafeZone = this.world.checkPlayerInSafeZone(this.player.position);
        const damage = this.currentDisaster.checkDamage(this.player.position);

        if (damage > 0 && !inSafeZone) {
          const isDead = this.player.takeDamage(damage * dt);
          this.engine.uiManager.showDamage();
          if (isDead) {
            this.endRound(false);
          }
        } else if (inSafeZone) {
          this.engine.uiManager.showSafeZone();
          // Heal player in safe zone
          this.healCooldown -= dt;
          if (this.healCooldown <= 0) {
            this.player.heal(5 * dt);
            this.engine.uiManager.showHealing();
            // Spawn healing particles
            if (this.engine.particleSystem) {
              this.engine.particleSystem.spawnHealingSparkles(this.player.position);
            }
            this.healCooldown = 0.5;
          }
        }

        // Sprint dust particles
        if (this.player.isSprinting && this.player.isMoving && this.engine.particleSystem) {
          if (Math.random() > 0.7) {
            this.engine.particleSystem.spawnDustBurst(this.player.position);
          }
        }

        this.engine.uiManager.updateDisasterTimer(Math.ceil(this.disasterTimer));
      }
    }
  }

  startDisaster() {
    this.gameState.phase = 'active';
    const config = CONSTANTS.DISASTERS[this.disasterType];
    const scene = this.engine.sceneManager.scene;

    switch (this.disasterType) {
      case 'FLOOD':
        this.currentDisaster = new Flood(scene, config.duration);
        break;
      case 'TORNADO':
        this.currentDisaster = new Tornado(scene, config.duration);
        break;
      case 'EARTHQUAKE':
        this.currentDisaster = new Earthquake(scene, config.duration);
        break;
      case 'METEOR':
        this.currentDisaster = new MeteorShower(scene, config.duration);
        break;
    }

    this.engine.uiManager.showDisasterActive(config.icon, config.name);
  }

  endRound(survived) {
    if (this.currentDisaster) {
      this.currentDisaster.cleanup();
      this.currentDisaster = null;
    }
    this.gameState.phase = 'complete';
    if (survived) {
      this.engine.uiManager.showVictory(this.gameState.survivalTime, this.disasterType);
    } else {
      this.engine.uiManager.showGameOver(this.gameState.survivalTime, this.disasterType);
    }
  }
}