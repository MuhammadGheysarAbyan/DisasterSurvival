import * as THREE from 'three';
import { CONSTANTS } from '../data/Constants.js';

export class WorldManager {
  constructor(scene) {
    this.scene = scene;
    this.buildings = [];
    this.safeZones = [];
    this.trees = [];
    this.time = 0;

    this.createGround();
    this.createBuildings();
    this.createSafeZones();
    this.createTrees();
    this.createRoads();
    this.createDecorations();
  }

  createGround() {
    const geometry = new THREE.PlaneGeometry(CONSTANTS.MAP_SIZE, CONSTANTS.MAP_SIZE, 40, 40);
    geometry.rotateX(-Math.PI / 2);

    // Subtle terrain height variation
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const z = positions[i + 2];
      // Very gentle hills
      positions[i + 1] += Math.sin(x * 0.05) * Math.cos(z * 0.05) * 0.3;
    }
    geometry.computeVertexNormals();

    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) {
      const v = Math.random() * 0.08;
      colors[i] = 0.25 + v;
      colors[i + 1] = 0.55 + v + Math.random() * 0.05;
      colors[i + 2] = 0.15 + v;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0
    });
    this.ground = new THREE.Mesh(geometry, material);
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
  }

  createBuildings() {
    const buildingConfigs = [
      // Offices / tall buildings
      { x: -20, z: -20, w: 6, h: 14, d: 6, color: 0x78909C, type: 'office' },
      { x: 20, z: -20, w: 7, h: 18, d: 5, color: 0x5C6BC0, type: 'office' },
      { x: -20, z: 20, w: 5, h: 11, d: 7, color: 0x8D6E63, type: 'residential' },
      { x: 20, z: 20, w: 8, h: 22, d: 6, color: 0x455A64, type: 'skyscraper' },
      { x: 0, z: -25, w: 6, h: 24, d: 6, color: 0x37474F, type: 'skyscraper' },
      { x: -25, z: 0, w: 7, h: 16, d: 5, color: 0x795548, type: 'residential' },
      { x: 25, z: 0, w: 5, h: 19, d: 7, color: 0x546E7A, type: 'office' },
      { x: 0, z: 25, w: 6, h: 13, d: 6, color: 0x6D4C41, type: 'residential' },
      // Additional smaller buildings
      { x: -12, z: -10, w: 4, h: 8, d: 4, color: 0x90A4AE, type: 'shop' },
      { x: 12, z: 10, w: 4, h: 7, d: 5, color: 0xA1887F, type: 'shop' },
      { x: -10, z: 12, w: 5, h: 6, d: 4, color: 0xBCAAA4, type: 'shop' },
      { x: 10, z: -12, w: 4, h: 9, d: 4, color: 0x607D8B, type: 'shop' },
    ];

    buildingConfigs.forEach(cfg => {
      const group = new THREE.Group();

      // Main structure
      const geometry = new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d);
      const material = new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.7,
        metalness: 0.1
      });
      const building = new THREE.Mesh(geometry, material);
      building.position.y = cfg.h / 2;
      building.castShadow = true;
      building.receiveShadow = true;
      group.add(building);

      // Windows
      this.addWindows(group, cfg);

      // Roof details
      if (cfg.type === 'skyscraper') {
        const antennaGeo = new THREE.CylinderGeometry(0.05, 0.1, 3, 6);
        const antennaMat = new THREE.MeshStandardMaterial({ color: 0xCCCCCC, metalness: 0.8 });
        const antenna = new THREE.Mesh(antennaGeo, antennaMat);
        antenna.position.y = cfg.h + 1.5;
        group.add(antenna);

        // Blinking light
        const lightGeo = new THREE.SphereGeometry(0.15, 8, 8);
        const lightMat = new THREE.MeshStandardMaterial({
          color: 0xff0000,
          emissive: 0xff0000,
          emissiveIntensity: 2
        });
        const blight = new THREE.Mesh(lightGeo, lightMat);
        blight.position.y = cfg.h + 3;
        group.add(blight);
      } else if (cfg.type === 'residential') {
        // Pitched roof
        const roofGeo = new THREE.ConeGeometry(cfg.w * 0.7, 3, 4);
        const roofMat = new THREE.MeshStandardMaterial({ color: 0xB71C1C, roughness: 0.8 });
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.y = cfg.h + 1.5;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        group.add(roof);
      }

      // Door
      const doorGeo = new THREE.BoxGeometry(1, 2., 0.1);
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x4E342E });
      const door = new THREE.Mesh(doorGeo, doorMat);
      door.position.set(0, 1, cfg.d / 2 + 0.05);
      group.add(door);

      group.position.set(cfg.x, 0, cfg.z);
      this.scene.add(group);

      this.buildings.push({
        mesh: group,
        height: cfg.h,
        position: new THREE.Vector3(cfg.x, 0, cfg.z)
      });
    });
  }

  addWindows(group, cfg) {
    const windowGeo = new THREE.PlaneGeometry(0.8, 1);
    const windowColors = [0xBBDEFB, 0xE3F2FD, 0xFFF9C4, 0xFFFFFF];

    const floors = Math.floor(cfg.h / 3);
    const windowsPerSide = Math.max(1, Math.floor(cfg.w / 2));

    for (let floor = 0; floor < floors; floor++) {
      for (let w = 0; w < windowsPerSide; w++) {
        const isLit = Math.random() > 0.3;
        const windowMat = new THREE.MeshStandardMaterial({
          color: isLit ? windowColors[Math.floor(Math.random() * windowColors.length)] : 0x263238,
          emissive: isLit ? 0x445566 : 0x000000,
          emissiveIntensity: isLit ? 0.3 : 0,
          roughness: 0.1,
          metalness: 0.5
        });

        // Front face
        const windowF = new THREE.Mesh(windowGeo, windowMat.clone());
        const xOffset = (w - (windowsPerSide - 1) / 2) * 2;
        windowF.position.set(xOffset, floor * 3 + 2.5, cfg.d / 2 + 0.06);
        group.add(windowF);

        // Back face
        const windowB = new THREE.Mesh(windowGeo, windowMat.clone());
        windowB.position.set(xOffset, floor * 3 + 2.5, -cfg.d / 2 - 0.06);
        windowB.rotation.y = Math.PI;
        group.add(windowB);
      }
    }
  }

  createSafeZones() {
    const positions = [
      { x: 0, z: 0 },
      { x: -30, z: -30 },
      { x: 30, z: 30 },
      { x: -30, z: 30 },
      { x: 30, z: -30 }
    ];

    positions.forEach(pos => {
      const group = new THREE.Group();

      // Base platform with glow
      const baseGeo = new THREE.CylinderGeometry(6, 6.5, 0.3, 24);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x4CAF50,
        emissive: 0x2E7D32,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.9,
        roughness: 0.3
      });
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = 0.15;
      base.receiveShadow = true;
      group.add(base);

      // Inner ring glow
      const innerGeo = new THREE.RingGeometry(2, 5.5, 32);
      innerGeo.rotateX(-Math.PI / 2);
      const innerMat = new THREE.MeshBasicMaterial({
        color: 0x69F0AE,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide
      });
      const inner = new THREE.Mesh(innerGeo, innerMat);
      inner.position.y = 0.35;
      group.add(inner);

      // Cross marker
      const crossGeo = new THREE.BoxGeometry(0.5, 0.05, 4);
      const crossMat = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        emissive: 0xA5D6A7,
        emissiveIntensity: 0.5
      });
      const cross1 = new THREE.Mesh(crossGeo, crossMat);
      cross1.position.y = 0.35;
      group.add(cross1);
      const cross2 = new THREE.Mesh(crossGeo.clone(), crossMat.clone());
      cross2.rotation.y = Math.PI / 2;
      cross2.position.y = 0.35;
      group.add(cross2);

      // Floating healing orb
      const orbGeo = new THREE.SphereGeometry(0.5, 16, 16);
      const orbMat = new THREE.MeshStandardMaterial({
        color: 0x69F0AE,
        emissive: 0x00E676,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.8
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.y = 3;
      group.add(orb);

      group.position.set(pos.x, 0, pos.z);
      this.scene.add(group);

      this.safeZones.push({
        mesh: group,
        base,
        inner,
        orb,
        position: new THREE.Vector3(pos.x, 0, pos.z),
        radius: 6
      });
    });
  }

  createTrees() {
    const treePositions = [];
    // Generate random tree positions avoiding buildings and safe zones
    for (let i = 0; i < 40; i++) {
      let x, z, valid;
      do {
        x = (Math.random() - 0.5) * (CONSTANTS.MAP_SIZE - 10);
        z = (Math.random() - 0.5) * (CONSTANTS.MAP_SIZE - 10);
        valid = true;
        // Check against buildings
        for (const b of this.buildings) {
          const dx = x - b.position.x;
          const dz = z - b.position.z;
          if (Math.sqrt(dx * dx + dz * dz) < 8) {
            valid = false;
            break;
          }
        }
        // Check against safe zones
        for (const sz of this.safeZones) {
          const dx = x - sz.position.x;
          const dz = z - sz.position.z;
          if (Math.sqrt(dx * dx + dz * dz) < 8) {
            valid = false;
            break;
          }
        }
      } while (!valid);

      treePositions.push({ x, z });
    }

    treePositions.forEach(pos => {
      const group = new THREE.Group();

      // Trunk
      const trunkH = 2 + Math.random() * 2;
      const trunkGeo = new THREE.CylinderGeometry(0.15, 0.25, trunkH, 6);
      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x5D4037,
        roughness: 0.9
      });
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = trunkH / 2;
      trunk.castShadow = true;
      group.add(trunk);

      // Foliage - multiple layers
      const foliageColors = [0x2E7D32, 0x388E3C, 0x43A047, 0x1B5E20];
      const layers = 2 + Math.floor(Math.random() * 2);
      for (let l = 0; l < layers; l++) {
        const fRadius = (1.5 - l * 0.3) * (0.8 + Math.random() * 0.4);
        const fHeight = 1.5 + Math.random();
        const fGeo = new THREE.ConeGeometry(fRadius, fHeight, 7);
        const fMat = new THREE.MeshStandardMaterial({
          color: foliageColors[Math.floor(Math.random() * foliageColors.length)],
          roughness: 0.8
        });
        const foliage = new THREE.Mesh(fGeo, fMat);
        foliage.position.y = trunkH + l * 1;
        foliage.castShadow = true;
        group.add(foliage);
      }

      group.position.set(pos.x, 0, pos.z);
      group.rotation.y = Math.random() * Math.PI * 2;
      const scale = 0.8 + Math.random() * 0.6;
      group.scale.set(scale, scale, scale);
      this.scene.add(group);
      this.trees.push(group);
    });
  }

  createRoads() {
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x424242,
      roughness: 0.95,
      metalness: 0
    });

    // Main road N-S
    const road1Geo = new THREE.PlaneGeometry(4, CONSTANTS.MAP_SIZE);
    road1Geo.rotateX(-Math.PI / 2);
    const road1 = new THREE.Mesh(road1Geo, roadMat);
    road1.position.set(0, 0.05, 0);
    road1.receiveShadow = true;
    this.scene.add(road1);

    // Main road E-W
    const road2Geo = new THREE.PlaneGeometry(CONSTANTS.MAP_SIZE, 4);
    road2Geo.rotateX(-Math.PI / 2);
    const road2 = new THREE.Mesh(road2Geo, roadMat.clone());
    road2.position.set(0, 0.05, 0);
    road2.receiveShadow = true;
    this.scene.add(road2);

    // Lane markings
    const lineGeo = new THREE.PlaneGeometry(0.2, 3);
    lineGeo.rotateX(-Math.PI / 2);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });

    for (let i = -CONSTANTS.MAP_SIZE / 2; i < CONSTANTS.MAP_SIZE / 2; i += 5) {
      // N-S dashes
      const dash1 = new THREE.Mesh(lineGeo, lineMat);
      dash1.position.set(0, 0.07, i);
      this.scene.add(dash1);
      // E-W dashes
      const dash2 = new THREE.Mesh(lineGeo.clone(), lineMat);
      dash2.position.set(i, 0.07, 0);
      dash2.rotation.y = Math.PI / 2;
      this.scene.add(dash2);
    }
  }

  createDecorations() {
    // Street lamps
    const lampPositions = [
      { x: 3, z: 15 }, { x: 3, z: -15 }, { x: -3, z: 15 }, { x: -3, z: -15 },
      { x: 15, z: 3 }, { x: -15, z: 3 }, { x: 15, z: -3 }, { x: -15, z: -3 }
    ];

    lampPositions.forEach(pos => {
      const group = new THREE.Group();

      // Pole
      const poleGeo = new THREE.CylinderGeometry(0.08, 0.1, 5, 6);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x616161, metalness: 0.6 });
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 2.5;
      pole.castShadow = true;
      group.add(pole);

      // Lamp head
      const lampGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const lampMat = new THREE.MeshStandardMaterial({
        color: 0xFFF176,
        emissive: 0xFFF176,
        emissiveIntensity: 0.5
      });
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.y = 5;
      group.add(lamp);

      // Point light
      const light = new THREE.PointLight(0xFFE0B2, 0.5, 12);
      light.position.y = 5;
      group.add(light);

      group.position.set(pos.x, 0, pos.z);
      this.scene.add(group);
    });

    // Rocks scattered around
    for (let i = 0; i < 15; i++) {
      const rockGeo = new THREE.DodecahedronGeometry(0.3 + Math.random() * 0.4, 0);
      const rockMat = new THREE.MeshStandardMaterial({
        color: 0x757575 + Math.floor(Math.random() * 0x222222),
        roughness: 0.9
      });
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.position.set(
        (Math.random() - 0.5) * CONSTANTS.MAP_SIZE * 0.9,
        0.15,
        (Math.random() - 0.5) * CONSTANTS.MAP_SIZE * 0.9
      );
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      rock.castShadow = true;
      this.scene.add(rock);
    }
  }

  update(dt) {
    this.time += dt;
    // Pulsing safe zones
    this.safeZones.forEach((zone, idx) => {
      const pulse = (Math.sin(this.time * 2 + idx) + 1) * 0.5;
      zone.base.material.emissiveIntensity = 0.3 + pulse * 0.4;
      zone.inner.material.opacity = 0.15 + pulse * 0.2;

      // Floating orb
      if (zone.orb) {
        zone.orb.position.y = 3 + Math.sin(this.time * 1.5 + idx * 2) * 0.5;
        zone.orb.rotation.y += dt * 2;
      }
    });
  }

  checkPlayerInSafeZone(playerPos) {
    return this.safeZones.some(zone => {
      const dx = playerPos.x - zone.position.x;
      const dz = playerPos.z - zone.position.z;
      return (dx * dx + dz * dz) < (zone.radius * zone.radius);
    });
  }
}