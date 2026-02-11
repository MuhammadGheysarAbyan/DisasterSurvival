import * as THREE from 'three';

export class CameraSystem {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;
    this.baseOffset = new THREE.Vector3(0, 18, 22);
    this.currentOffset = this.baseOffset.clone();
    this.targetOffset = this.baseOffset.clone();
    this.smoothPosition = new THREE.Vector3();
    this.lookTarget = new THREE.Vector3();
    this.firstUpdate = true;
  }

  update(dt) {
    // Dynamic zoom based on player speed
    const speed = this.player.velocity.length();
    const speedFactor = THREE.MathUtils.clamp(speed / 15, 0, 1);

    // Pull camera back when sprinting
    this.targetOffset.copy(this.baseOffset);
    if (this.player.isSprinting && speed > 2) {
      this.targetOffset.y = 22;
      this.targetOffset.z = 28;
    }

    // Smooth offset transition
    this.currentOffset.lerp(this.targetOffset, 0.05);

    // Camera follows player with smooth lerp
    const targetPos = this.player.position.clone().add(this.currentOffset);

    if (this.firstUpdate) {
      this.smoothPosition.copy(targetPos);
      this.firstUpdate = false;
    }

    const lerpFactor = 1 - Math.pow(0.02, dt);
    this.smoothPosition.lerp(targetPos, lerpFactor);
    this.camera.position.copy(this.smoothPosition);

    // Smooth look target (slightly ahead of player movement)
    const lookAhead = this.player.velocity.clone().multiplyScalar(0.3);
    const targetLook = new THREE.Vector3(
      this.player.position.x + lookAhead.x,
      1,
      this.player.position.z + lookAhead.z
    );
    this.lookTarget.lerp(targetLook, lerpFactor * 1.5);
    this.camera.lookAt(this.lookTarget);

    // Subtle tilt based on movement direction
    const tilt = Math.sin(Date.now() * 0.001) * 0.002;
    this.camera.rotation.z += tilt;
  }
}