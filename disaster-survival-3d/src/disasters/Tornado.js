import * as THREE from 'three';

export class Tornado {
  constructor(scene, duration) {
    this.scene = scene;
    this.duration = duration;
    this.elapsed = 0;
    this.position = new THREE.Vector3(-30, 0, -30);
    this.radius = 8;
    this.group = new THREE.Group();
    this.debrisParticles = [];
    this.createTornado();
    this.scene.add(this.group);
  }

  createTornado() {
    // Multiple cone layers for funnel shape
    const layers = 6;
    this.funnelParts = [];

    for (let i = 0; i < layers; i++) {
      const bottomRadius = 1.5 + i * 1.2;
      const topRadius = 1 + i * 0.8;
      const height = 3;
      const geometry = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 12, 1, true);
      const material = new THREE.MeshStandardMaterial({
        color: 0x757575,
        transparent: true,
        opacity: 0.4 - i * 0.04,
        side: THREE.DoubleSide,
        roughness: 0.8
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.y = 1.5 + i * 2.5;
      this.funnelParts.push(mesh);
      this.group.add(mesh);
    }

    // Dust cloud at base
    const dustGeo = new THREE.SphereGeometry(4, 12, 8);
    const dustMat = new THREE.MeshStandardMaterial({
      color: 0x8D6E63,
      transparent: true,
      opacity: 0.4,
      roughness: 1
    });
    this.dustCloud = new THREE.Mesh(dustGeo, dustMat);
    this.dustCloud.scale.set(1, 0.3, 1);
    this.dustCloud.position.y = 0.5;
    this.group.add(this.dustCloud);

    // Dark cloud top
    const cloudGeo = new THREE.SphereGeometry(8, 12, 8);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0x37474F,
      transparent: true,
      opacity: 0.6,
      roughness: 1
    });
    this.topCloud = new THREE.Mesh(cloudGeo, cloudMat);
    this.topCloud.scale.set(1.5, 0.4, 1.5);
    this.topCloud.position.y = 18;
    this.group.add(this.topCloud);

    this.group.position.copy(this.position);

    // Spawn some flying debris particles around tornado
    for (let i = 0; i < 30; i++) {
      this.spawnDebrisParticle();
    }
  }

  spawnDebrisParticle() {
    const shapes = [
      new THREE.BoxGeometry(0.2, 0.2, 0.2),
      new THREE.TetrahedronGeometry(0.15),
    ];
    const geo = shapes[Math.floor(Math.random() * shapes.length)];
    const mat = new THREE.MeshLambertMaterial({
      color: [0x5D4037, 0x3E2723, 0x757575, 0x4E342E][Math.floor(Math.random() * 4)]
    });
    const mesh = new THREE.Mesh(geo, mat);

    const angle = Math.random() * Math.PI * 2;
    const dist = 2 + Math.random() * 6;
    const height = Math.random() * 15;

    mesh.position.set(
      Math.cos(angle) * dist,
      height,
      Math.sin(angle) * dist
    );
    this.group.add(mesh);

    this.debrisParticles.push({
      mesh,
      angle,
      dist,
      height,
      speed: 2 + Math.random() * 3,
      floatSpeed: 0.5 + Math.random() * 2,
      rotSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      )
    });
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed * 0.5;

    // Move tornado in circular path
    this.position.x = Math.cos(t) * 25;
    this.position.z = Math.sin(t) * 25;
    this.group.position.set(this.position.x, 0, this.position.z);

    // Rotate funnel parts at different speeds
    this.funnelParts.forEach((part, i) => {
      part.rotation.y += dt * (5 + i * 1.5);
      // Sway effect
      part.position.x = Math.sin(this.elapsed * 2 + i * 0.5) * 0.3;
      part.position.z = Math.cos(this.elapsed * 2 + i * 0.3) * 0.3;
    });

    // Dust cloud animation
    this.dustCloud.rotation.y += dt * 8;
    this.dustCloud.scale.x = 1 + Math.sin(this.elapsed * 3) * 0.2;
    this.dustCloud.scale.z = 1 + Math.cos(this.elapsed * 3) * 0.2;

    // Top cloud
    this.topCloud.rotation.y += dt * 0.5;

    // Animate debris particles
    this.debrisParticles.forEach(p => {
      p.angle += p.speed * dt;
      p.height += p.floatSpeed * dt;
      if (p.height > 16) p.height = 0;

      // Spiral motion
      p.mesh.position.set(
        Math.cos(p.angle) * p.dist,
        p.height,
        Math.sin(p.angle) * p.dist
      );
      p.mesh.rotation.x += p.rotSpeed.x * dt;
      p.mesh.rotation.y += p.rotSpeed.y * dt;
      p.mesh.rotation.z += p.rotSpeed.z * dt;
    });

    // Pulse radius
    this.radius = 8 + Math.sin(this.elapsed * 2) * 2;

    return this.elapsed < this.duration;
  }

  checkDamage(playerPos) {
    const dx = playerPos.x - this.position.x;
    const dz = playerPos.z - this.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    return dist < this.radius ? 25 : 0;
  }

  cleanup() {
    this.debrisParticles.forEach(p => {
      this.group.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
    });
    this.debrisParticles = [];

    this.funnelParts.forEach(p => {
      this.group.remove(p);
      p.geometry.dispose();
      p.material.dispose();
    });

    this.group.remove(this.dustCloud);
    this.dustCloud.geometry.dispose();
    this.dustCloud.material.dispose();

    this.group.remove(this.topCloud);
    this.topCloud.geometry.dispose();
    this.topCloud.material.dispose();

    this.scene.remove(this.group);
  }
}