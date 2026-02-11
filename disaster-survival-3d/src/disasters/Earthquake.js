import * as THREE from 'three';

export class Earthquake {
    constructor(scene, duration) {
        this.scene = scene;
        this.duration = duration;
        this.elapsed = 0;
        this.debris = [];
        this.cracks = [];
        this.shakeIntensity = 0;
        this.nextDebrisTime = 0;
        this.dangerZones = [];

        this.createCracks();
        this.createDangerZones();
    }

    createCracks() {
        // Ground crack lines
        for (let i = 0; i < 8; i++) {
            const points = [];
            const startX = (Math.random() - 0.5) * 60;
            const startZ = (Math.random() - 0.5) * 60;

            for (let j = 0; j < 6; j++) {
                points.push(new THREE.Vector3(
                    startX + (Math.random() - 0.5) * 20,
                    0.15,
                    startZ + j * 5 + (Math.random() - 0.5) * 3
                ));
            }

            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({
                color: 0x4a2800,
                linewidth: 2,
                transparent: true,
                opacity: 0
            });
            const line = new THREE.Line(geometry, material);
            this.scene.add(line);
            this.cracks.push(line);
        }
    }

    createDangerZones() {
        // Danger zones around buildings
        const buildingPositions = [
            { x: -20, z: -20 }, { x: 20, z: -20 }, { x: -20, z: 20 },
            { x: 20, z: 20 }, { x: 0, z: -25 }, { x: -25, z: 0 },
            { x: 25, z: 0 }, { x: 0, z: 25 }
        ];

        buildingPositions.forEach(pos => {
            const geometry = new THREE.RingGeometry(4, 10, 24);
            geometry.rotateX(-Math.PI / 2);
            const material = new THREE.MeshBasicMaterial({
                color: 0xff3300,
                transparent: true,
                opacity: 0,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(geometry, material);
            ring.position.set(pos.x, 0.2, pos.z);
            this.scene.add(ring);
            this.dangerZones.push({
                mesh: ring,
                position: new THREE.Vector3(pos.x, 0, pos.z),
                radius: 10
            });
        });
    }

    spawnDebris() {
        const x = (Math.random() - 0.5) * 70;
        const z = (Math.random() - 0.5) * 70;

        // Random debris shapes
        const types = [
            () => new THREE.BoxGeometry(0.5 + Math.random(), 0.5 + Math.random(), 0.5 + Math.random()),
            () => new THREE.TetrahedronGeometry(0.5 + Math.random() * 0.5),
            () => new THREE.DodecahedronGeometry(0.3 + Math.random() * 0.3)
        ];

        const geometry = types[Math.floor(Math.random() * types.length)]();
        const colors = [0x8B7355, 0x6B4226, 0x8B8682, 0xA0522D, 0x696969];
        const material = new THREE.MeshLambertMaterial({
            color: colors[Math.floor(Math.random() * colors.length)]
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, 25 + Math.random() * 15, z);
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        mesh.castShadow = true;
        this.scene.add(mesh);

        this.debris.push({
            mesh,
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                -15 - Math.random() * 10,
                (Math.random() - 0.5) * 2
            ),
            rotSpeed: new THREE.Vector3(
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 10
            ),
            lifetime: 0,
            maxLifetime: 4
        });
    }

    update(dt) {
        this.elapsed += dt;
        const progress = Math.min(this.elapsed / this.duration, 1);

        // Intensify shake over time
        this.shakeIntensity = 0.3 + progress * 0.7;

        // Cracks become visible over time
        this.cracks.forEach(crack => {
            crack.material.opacity = Math.min(progress * 1.5, 0.8);
        });

        // Danger zones pulse
        const pulse = 0.15 + Math.sin(this.elapsed * 4) * 0.1;
        this.dangerZones.forEach(zone => {
            zone.mesh.material.opacity = pulse * Math.min(progress * 2, 1);
            zone.mesh.rotation.z = Math.sin(this.elapsed * 2) * 0.05;
        });

        // Spawn debris - more frequent as time goes on
        this.nextDebrisTime -= dt;
        if (this.nextDebrisTime <= 0) {
            const debrisCount = 1 + Math.floor(progress * 3);
            for (let i = 0; i < debrisCount; i++) {
                this.spawnDebris();
            }
            this.nextDebrisTime = 0.3 - progress * 0.15;
        }

        // Update debris
        for (let i = this.debris.length - 1; i >= 0; i--) {
            const d = this.debris[i];
            d.lifetime += dt;

            d.mesh.position.add(d.velocity.clone().multiplyScalar(dt));
            d.mesh.rotation.x += d.rotSpeed.x * dt;
            d.mesh.rotation.y += d.rotSpeed.y * dt;
            d.mesh.rotation.z += d.rotSpeed.z * dt;

            // Bounce on ground
            if (d.mesh.position.y <= 0.3) {
                d.mesh.position.y = 0.3;
                d.velocity.y *= -0.3;
                d.velocity.x *= 0.5;
                d.velocity.z *= 0.5;
            }

            // Remove old debris
            if (d.lifetime > d.maxLifetime) {
                this.scene.remove(d.mesh);
                d.mesh.geometry.dispose();
                d.mesh.material.dispose();
                this.debris.splice(i, 1);
            }
        }

        return this.elapsed < this.duration;
    }

    checkDamage(playerPos) {
        // Check if player is near building danger zones
        for (const zone of this.dangerZones) {
            const dx = playerPos.x - zone.position.x;
            const dz = playerPos.z - zone.position.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < zone.radius) {
                return 10;
            }
        }

        // Check if player is hit by debris
        for (const d of this.debris) {
            const dx = playerPos.x - d.mesh.position.x;
            const dz = playerPos.z - d.mesh.position.z;
            const dy = playerPos.y - d.mesh.position.y;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (dist < 2 && d.mesh.position.y < 3) {
                return 20;
            }
        }

        return 0;
    }

    getShakeIntensity() {
        return this.shakeIntensity;
    }

    cleanup() {
        this.debris.forEach(d => {
            this.scene.remove(d.mesh);
            d.mesh.geometry.dispose();
            d.mesh.material.dispose();
        });
        this.debris = [];

        this.cracks.forEach(crack => {
            this.scene.remove(crack);
            crack.geometry.dispose();
            crack.material.dispose();
        });
        this.cracks = [];

        this.dangerZones.forEach(zone => {
            this.scene.remove(zone.mesh);
            zone.mesh.geometry.dispose();
            zone.mesh.material.dispose();
        });
        this.dangerZones = [];
    }
}
