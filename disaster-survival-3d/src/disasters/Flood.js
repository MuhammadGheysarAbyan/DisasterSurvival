import * as THREE from 'three';

export class Flood {
  constructor(scene, duration) {
    this.scene = scene;
    this.duration = duration;
    this.elapsed = 0;
    this.maxLevel = 5;
    this.currentLevel = 0;
    this.createWater();
    this.createRainEffect();
  }

  createWater() {
    const geometry = new THREE.PlaneGeometry(120, 120, 20, 20);
    const material = new THREE.MeshStandardMaterial({
      color: 0x1565C0,
      transparent: true,
      opacity: 0.7,
      roughness: 0.1,
      metalness: 0.2
    });
    this.water = new THREE.Mesh(geometry, material);
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.y = -10;
    this.water.receiveShadow = true;
    this.scene.add(this.water);

    // Water surface detail - wave mesh
    const waveGeo = new THREE.PlaneGeometry(120, 120, 30, 30);
    const waveMat = new THREE.MeshStandardMaterial({
      color: 0x42A5F5,
      transparent: true,
      opacity: 0.3,
      roughness: 0.0,
      metalness: 0.4
    });
    this.waves = new THREE.Mesh(waveGeo, waveMat);
    this.waves.rotation.x = -Math.PI / 2;
    this.waves.position.y = -10;
    this.scene.add(this.waves);
  }

  createRainEffect() {
    const rainCount = 2000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(rainCount * 3);

    for (let i = 0; i < rainCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = Math.random() * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0x88CCFF,
      size: 0.15,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.rain = new THREE.Points(geometry, material);
    this.scene.add(this.rain);
  }

  update(dt) {
    this.elapsed += dt;
    const progress = Math.min(this.elapsed / this.duration, 1);
    this.currentLevel = progress * this.maxLevel;

    this.water.position.y = this.currentLevel;
    this.water.material.opacity = 0.65 + Math.sin(this.elapsed * 2) * 0.1;

    // Animate waves
    this.waves.position.y = this.currentLevel + 0.1;
    if (this.waves.geometry.attributes.position) {
      const positions = this.waves.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] = Math.sin(this.elapsed * 3 + positions[i] * 0.3) * 0.2 +
          Math.cos(this.elapsed * 2 + positions[i + 2] * 0.2) * 0.15;
      }
      this.waves.geometry.attributes.position.needsUpdate = true;
    }

    // Animate rain
    if (this.rain) {
      const positions = this.rain.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] -= 30 * dt;
        if (positions[i + 1] < this.currentLevel) {
          positions[i + 1] = 30 + Math.random() * 10;
          positions[i] = (Math.random() - 0.5) * 100;
          positions[i + 2] = (Math.random() - 0.5) * 100;
        }
      }
      this.rain.geometry.attributes.position.needsUpdate = true;
    }

    return this.elapsed < this.duration;
  }

  checkDamage(playerPos) {
    return playerPos.y < this.currentLevel ? 15 : 0;
  }

  cleanup() {
    this.scene.remove(this.water);
    this.water.geometry.dispose();
    this.water.material.dispose();

    this.scene.remove(this.waves);
    this.waves.geometry.dispose();
    this.waves.material.dispose();

    if (this.rain) {
      this.scene.remove(this.rain);
      this.rain.geometry.dispose();
      this.rain.material.dispose();
    }
  }
}