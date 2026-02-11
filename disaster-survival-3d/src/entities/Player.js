import * as THREE from 'three';
import { CONSTANTS } from '../data/Constants.js';

export class Player {
  constructor(scene, inputManager) {
    this.scene = scene;
    this.input = inputManager;
    this.position = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3();
    this.health = CONSTANTS.MAX_HEALTH;
    this.stamina = CONSTANTS.MAX_STAMINA;
    this.rotation = 0;
    this.walkCycle = 0;
    this.isSprinting = false;
    this.isMoving = false;
    this.createCharacter();
  }

  createCharacter() {
    this.group = new THREE.Group();

    // ========== BODY (torso) ==========
    const bodyGeo = new THREE.BoxGeometry(1, 1.2, 0.6);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x2196F3,
      roughness: 0.6,
      metalness: 0.1
    });
    this.body = new THREE.Mesh(bodyGeo, bodyMat);
    this.body.position.y = 1.6;
    this.body.castShadow = true;
    this.group.add(this.body);

    // ========== HEAD ==========
    const headGeo = new THREE.SphereGeometry(0.35, 12, 12);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xFFCC80,
      roughness: 0.7
    });
    this.head = new THREE.Mesh(headGeo, headMat);
    this.head.position.y = 2.55;
    this.head.castShadow = true;
    this.group.add(this.head);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.12, 2.58, 0.3);
    this.group.add(leftEye);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.12, 2.58, 0.3);
    this.group.add(rightEye);

    // ========== HELMET ==========
    const helmetGeo = new THREE.CylinderGeometry(0.28, 0.4, 0.25, 12);
    const helmetMat = new THREE.MeshStandardMaterial({
      color: 0xFFC107,
      roughness: 0.3,
      metalness: 0.3
    });
    this.helmet = new THREE.Mesh(helmetGeo, helmetMat);
    this.helmet.position.y = 2.82;
    this.helmet.castShadow = true;
    this.group.add(this.helmet);

    // ========== ARMS with pivot at shoulder ==========
    const upperArmGeo = new THREE.BoxGeometry(0.28, 0.55, 0.28);
    const lowerArmGeo = new THREE.BoxGeometry(0.24, 0.5, 0.24);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x1976D2, roughness: 0.6 });
    const handMat = new THREE.MeshStandardMaterial({ color: 0xFFCC80, roughness: 0.7 });

    // Left arm pivot (at shoulder)
    this.leftArmPivot = new THREE.Group();
    this.leftArmPivot.position.set(-0.65, 2.1, 0);
    const leftUpperArm = new THREE.Mesh(upperArmGeo, armMat);
    leftUpperArm.position.y = -0.28;
    leftUpperArm.castShadow = true;
    this.leftArmPivot.add(leftUpperArm);

    // Left forearm pivot (at elbow)
    this.leftForearmPivot = new THREE.Group();
    this.leftForearmPivot.position.y = -0.55;
    const leftForearm = new THREE.Mesh(lowerArmGeo, armMat.clone());
    leftForearm.position.y = -0.25;
    leftForearm.castShadow = true;
    this.leftForearmPivot.add(leftForearm);

    // Left hand
    const handGeo = new THREE.SphereGeometry(0.1, 8, 8);
    const leftHand = new THREE.Mesh(handGeo, handMat);
    leftHand.position.y = -0.5;
    this.leftForearmPivot.add(leftHand);

    this.leftArmPivot.add(this.leftForearmPivot);
    this.group.add(this.leftArmPivot);

    // Right arm pivot (at shoulder)
    this.rightArmPivot = new THREE.Group();
    this.rightArmPivot.position.set(0.65, 2.1, 0);
    const rightUpperArm = new THREE.Mesh(upperArmGeo, armMat.clone());
    rightUpperArm.position.y = -0.28;
    rightUpperArm.castShadow = true;
    this.rightArmPivot.add(rightUpperArm);

    // Right forearm pivot
    this.rightForearmPivot = new THREE.Group();
    this.rightForearmPivot.position.y = -0.55;
    const rightForearm = new THREE.Mesh(lowerArmGeo, armMat.clone());
    rightForearm.position.y = -0.25;
    rightForearm.castShadow = true;
    this.rightForearmPivot.add(rightForearm);

    const rightHand = new THREE.Mesh(handGeo, handMat.clone());
    rightHand.position.y = -0.5;
    this.rightForearmPivot.add(rightHand);

    this.rightArmPivot.add(this.rightForearmPivot);
    this.group.add(this.rightArmPivot);

    // ========== LEGS with pivot at hip ==========
    const upperLegGeo = new THREE.BoxGeometry(0.32, 0.5, 0.32);
    const lowerLegGeo = new THREE.BoxGeometry(0.28, 0.5, 0.28);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.7 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x4E342E, roughness: 0.8 });

    // Left leg pivot (at hip)
    this.leftLegPivot = new THREE.Group();
    this.leftLegPivot.position.set(-0.22, 1.0, 0);
    const leftUpperLeg = new THREE.Mesh(upperLegGeo, legMat);
    leftUpperLeg.position.y = -0.25;
    leftUpperLeg.castShadow = true;
    this.leftLegPivot.add(leftUpperLeg);

    // Left shin pivot (at knee)
    this.leftShinPivot = new THREE.Group();
    this.leftShinPivot.position.y = -0.5;
    const leftShin = new THREE.Mesh(lowerLegGeo, legMat.clone());
    leftShin.position.y = -0.25;
    leftShin.castShadow = true;
    this.leftShinPivot.add(leftShin);

    // Left shoe
    const shoeGeo = new THREE.BoxGeometry(0.3, 0.15, 0.4);
    const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
    leftShoe.position.set(0, -0.52, 0.05);
    leftShoe.castShadow = true;
    this.leftShinPivot.add(leftShoe);

    this.leftLegPivot.add(this.leftShinPivot);
    this.group.add(this.leftLegPivot);

    // Right leg pivot (at hip)
    this.rightLegPivot = new THREE.Group();
    this.rightLegPivot.position.set(0.22, 1.0, 0);
    const rightUpperLeg = new THREE.Mesh(upperLegGeo, legMat.clone());
    rightUpperLeg.position.y = -0.25;
    rightUpperLeg.castShadow = true;
    this.rightLegPivot.add(rightUpperLeg);

    // Right shin pivot (at knee)
    this.rightShinPivot = new THREE.Group();
    this.rightShinPivot.position.y = -0.5;
    const rightShin = new THREE.Mesh(lowerLegGeo, legMat.clone());
    rightShin.position.y = -0.25;
    rightShin.castShadow = true;
    this.rightShinPivot.add(rightShin);

    const rightShoe = new THREE.Mesh(shoeGeo, shoeMat.clone());
    rightShoe.position.set(0, -0.52, 0.05);
    rightShoe.castShadow = true;
    this.rightShinPivot.add(rightShoe);

    this.rightLegPivot.add(this.rightShinPivot);
    this.group.add(this.rightLegPivot);

    // ========== BACKPACK ==========
    const backpackGeo = new THREE.BoxGeometry(0.7, 0.7, 0.35);
    const backpackMat = new THREE.MeshStandardMaterial({
      color: 0xE65100,
      roughness: 0.5
    });
    this.backpack = new THREE.Mesh(backpackGeo, backpackMat);
    this.backpack.position.set(0, 1.7, -0.35);
    this.backpack.castShadow = true;
    this.group.add(this.backpack);

    this.group.castShadow = true;
    this.scene.add(this.group);
    this.mesh = this.group;
  }

  update(dt) {
    const input = this.input.getMovementInput();
    this.isSprinting = this.input.isSprintPressed() && this.stamina > 0;
    const direction = new THREE.Vector3(input.x, 0, input.y).normalize();
    this.isMoving = direction.length() > 0;

    if (this.isMoving) {
      const speed = CONSTANTS.PLAYER_SPEED * (this.isSprinting ? CONSTANTS.SPRINT_MULTIPLIER : 1);
      this.velocity.copy(direction).multiplyScalar(speed);
      this.rotation = Math.atan2(direction.x, direction.z);
      if (this.isSprinting) {
        this.stamina -= CONSTANTS.STAMINA_DRAIN * dt;
        this.stamina = Math.max(0, this.stamina);
      }
    } else {
      this.velocity.multiplyScalar(0.8);
    }

    if (!this.isSprinting || this.velocity.length() < 0.1) {
      this.stamina += CONSTANTS.STAMINA_REGEN * dt;
      this.stamina = Math.min(CONSTANTS.MAX_STAMINA, this.stamina);
    }

    this.position.add(this.velocity.clone().multiplyScalar(dt));
    this.position.x = THREE.MathUtils.clamp(this.position.x, -CONSTANTS.MAP_SIZE / 2, CONSTANTS.MAP_SIZE / 2);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -CONSTANTS.MAP_SIZE / 2, CONSTANTS.MAP_SIZE / 2);

    this.group.position.set(this.position.x, 0, this.position.z);
    this.group.rotation.y = this.rotation;

    this.animateCharacter(dt);
  }

  animateCharacter(dt) {
    if (this.isMoving) {
      const cycleSpeed = this.isSprinting ? 14 : 8;
      this.walkCycle += dt * cycleSpeed;

      const phase = this.walkCycle;
      const mainSwing = Math.sin(phase);
      const secondarySwing = Math.cos(phase);

      // ===== LEG ANIMATION (realistic with knee bend) =====
      const hipAngle = this.isSprinting ? 0.75 : 0.45;
      const kneeAngle = this.isSprinting ? 0.9 : 0.5;

      // Left leg: hip swings forward, knee bends on backstroke
      const leftHip = mainSwing * hipAngle;
      this.leftLegPivot.rotation.x = leftHip;
      // Knee only bends backward (positive rotation = bend back)
      // Bend most when leg is swinging back (mainSwing negative)
      const leftKneeBend = Math.max(0, -mainSwing) * kneeAngle +
        Math.abs(Math.sin(phase * 2)) * 0.15;
      this.leftShinPivot.rotation.x = leftKneeBend;

      // Right leg: opposite phase
      const rightHip = -mainSwing * hipAngle;
      this.rightLegPivot.rotation.x = rightHip;
      const rightKneeBend = Math.max(0, mainSwing) * kneeAngle +
        Math.abs(Math.cos(phase * 2)) * 0.15;
      this.rightShinPivot.rotation.x = rightKneeBend;

      // ===== ARM ANIMATION (opposite to legs, with elbow bend) =====
      const armSwing = this.isSprinting ? 0.8 : 0.45;
      const elbowBend = this.isSprinting ? 1.2 : 0.5;

      // Left arm swings opposite to left leg
      this.leftArmPivot.rotation.x = -mainSwing * armSwing;
      // Elbow bends on backswing
      this.leftForearmPivot.rotation.x = Math.max(0, mainSwing) * elbowBend + 0.15;

      // Right arm
      this.rightArmPivot.rotation.x = mainSwing * armSwing;
      this.rightForearmPivot.rotation.x = Math.max(0, -mainSwing) * elbowBend + 0.15;

      // ===== BODY DYNAMICS =====
      // Vertical bob (two cycles per step)
      const bob = Math.abs(Math.sin(phase)) * (this.isSprinting ? 0.15 : 0.06);
      this.body.position.y = 1.6 + bob;
      this.head.position.y = 2.55 + bob;
      this.helmet.position.y = 2.82 + bob;
      this.backpack.position.y = 1.7 + bob;

      // Torso lean forward when sprinting
      this.body.rotation.x = this.isSprinting ? 0.2 : 0.06;

      // Slight torso twist (shoulders rotate opposite to hips)
      this.body.rotation.y = mainSwing * (this.isSprinting ? 0.08 : 0.04);

      // Head slight lag/sway
      this.head.rotation.z = secondarySwing * 0.03;

      // Lateral body sway (weight shift)
      this.body.position.x = secondarySwing * (this.isSprinting ? 0.06 : 0.03);

    } else {
      // ===== IDLE ANIMATION =====
      const t = Date.now() * 0.002;
      const breathe = Math.sin(t) * 0.02;

      // Reset all rotations smoothly
      this.leftLegPivot.rotation.x *= 0.85;
      this.rightLegPivot.rotation.x *= 0.85;
      this.leftShinPivot.rotation.x *= 0.85;
      this.rightShinPivot.rotation.x *= 0.85;
      this.leftArmPivot.rotation.x *= 0.85;
      this.rightArmPivot.rotation.x *= 0.85;
      this.leftForearmPivot.rotation.x = this.leftForearmPivot.rotation.x * 0.85 + 0.1 * 0.15;
      this.rightForearmPivot.rotation.x = this.rightForearmPivot.rotation.x * 0.85 + 0.1 * 0.15;

      this.body.position.y = 1.6 + breathe;
      this.head.position.y = 2.55 + breathe;
      this.helmet.position.y = 2.82 + breathe;
      this.backpack.position.y = 1.7 + breathe;
      this.body.rotation.x *= 0.9;
      this.body.rotation.y *= 0.9;
      this.body.position.x *= 0.9;
      this.head.rotation.z = Math.sin(t * 0.7) * 0.015;

      // Subtle arm idle sway
      this.leftArmPivot.rotation.z = Math.sin(t * 0.5) * 0.03;
      this.rightArmPivot.rotation.z = -Math.sin(t * 0.5) * 0.03;

      this.walkCycle = 0;
    }
  }

  takeDamage(amount) {
    this.health -= amount;
    this.health = Math.max(0, this.health);
    this.body.material.emissive.setHex(0xff0000);
    this.body.material.emissiveIntensity = 0.5;
    setTimeout(() => {
      this.body.material.emissive.setHex(0x000000);
      this.body.material.emissiveIntensity = 0;
    }, 150);
    return this.health <= 0;
  }

  heal(amount) {
    this.health = Math.min(CONSTANTS.MAX_HEALTH, this.health + amount);
  }

  reset() {
    this.position.set(0, 0, 0);
    this.velocity.set(0, 0, 0);
    this.health = CONSTANTS.MAX_HEALTH;
    this.stamina = CONSTANTS.MAX_STAMINA;
    this.walkCycle = 0;
    this.group.rotation.y = 0;
  }

  isAlive() {
    return this.health > 0;
  }
}