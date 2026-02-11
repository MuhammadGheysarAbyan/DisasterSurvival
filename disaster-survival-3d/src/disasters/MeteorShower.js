import * as THREE from 'three';

export class MeteorShower {
    constructor(scene, duration) {
        this.scene = scene;
        this.duration = duration;
        this.elapsed = 0;
        this.meteors = [];
        this.warnings = [];
        this.explosions = [];
        this.impactZones = [];
        this.nextMeteorTime = 0;
    }

    spawnWarning() {
        const x = (Math.random() - 0.5) * 65;
        const z = (Math.random() - 0.5) * 65;
        const radius = 3 + Math.random() * 4;

        // Warning ring on ground
        const ringGeo = new THREE.RingGeometry(radius - 0.5, radius, 32);
        ringGeo.rotateX(-Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xff0000,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.set(x, 0.15, z);
        this.scene.add(ring);

        // Warning fill circle
        const circleGeo = new THREE.CircleGeometry(radius, 32);
        circleGeo.rotateX(-Math.PI / 2);
        const circleMat = new THREE.MeshBasicMaterial({
            color: 0xff3300,
            transparent: true,
            opacity: 0.15,
            side: THREE.DoubleSide
        });
        const circle = new THREE.Mesh(circleGeo, circleMat);
        circle.position.set(x, 0.12, z);
        this.scene.add(circle);

        this.warnings.push({
            ring, circle,
            position: new THREE.Vector3(x, 0, z),
            radius,
            timer: 2 + Math.random(),
            elapsed: 0
        });
    }

    spawnMeteor(warning) {
        const { position, radius } = warning;

        // Meteor body - fiery sphere
        const meteorGeo = new THREE.SphereGeometry(1.2, 8, 8);
        const meteorMat = new THREE.MeshStandardMaterial({
            color: 0xff6600,
            emissive: 0xff3300,
            emissiveIntensity: 2,
            roughness: 0.3
        });
        const meteor = new THREE.Mesh(meteorGeo, meteorMat);

        // Start from sky at angle
        const offsetX = (Math.random() - 0.5) * 20;
        meteor.position.set(
            position.x + offsetX,
            50 + Math.random() * 20,
            position.z - 30
        );
        meteor.castShadow = true;
        this.scene.add(meteor);

        // Meteor trail (elongated glow)
        const trailGeo = new THREE.ConeGeometry(0.6, 5, 6);
        const trailMat = new THREE.MeshBasicMaterial({
            color: 0xff9900,
            transparent: true,
            opacity: 0.6
        });
        const trail = new THREE.Mesh(trailGeo, trailMat);
        trail.position.y = 3;
        meteor.add(trail);

        // Point light on meteor
        const light = new THREE.PointLight(0xff6600, 3, 20);
        meteor.add(light);

        this.meteors.push({
            mesh: meteor,
            trail,
            light,
            target: position.clone(),
            radius,
            speed: 35 + Math.random() * 15
        });
    }

    createExplosion(position, radius) {
        // Explosion flash sphere
        const explGeo = new THREE.SphereGeometry(radius * 1.5, 16, 16);
        const explMat = new THREE.MeshBasicMaterial({
            color: 0xff6600,
            transparent: true,
            opacity: 0.9
        });
        const explosion = new THREE.Mesh(explGeo, explMat);
        explosion.position.copy(position);
        explosion.position.y = 1;
        this.scene.add(explosion);

        // Explosion light
        const light = new THREE.PointLight(0xff4400, 5, 30);
        light.position.copy(position);
        light.position.y = 3;
        this.scene.add(light);

        // Scorch mark on ground
        const scorchGeo = new THREE.CircleGeometry(radius * 1.2, 24);
        scorchGeo.rotateX(-Math.PI / 2);
        const scorchMat = new THREE.MeshBasicMaterial({
            color: 0x1a1a1a,
            transparent: true,
            opacity: 0.7
        });
        const scorch = new THREE.Mesh(scorchGeo, scorchMat);
        scorch.position.copy(position);
        scorch.position.y = 0.11;
        this.scene.add(scorch);

        // Debris ring
        const particles = [];
        for (let i = 0; i < 12; i++) {
            const pGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);
            const pMat = new THREE.MeshLambertMaterial({
                color: Math.random() > 0.5 ? 0x8B4513 : 0x555555
            });
            const particle = new THREE.Mesh(pGeo, pMat);
            particle.position.copy(position);
            particle.position.y = 1;
            const angle = (i / 12) * Math.PI * 2;
            particle.userData.velocity = new THREE.Vector3(
                Math.cos(angle) * (5 + Math.random() * 5),
                5 + Math.random() * 8,
                Math.sin(angle) * (5 + Math.random() * 5)
            );
            this.scene.add(particle);
            particles.push(particle);
        }

        this.explosions.push({
            mesh: explosion,
            light,
            scorch,
            particles,
            lifetime: 0,
            maxLifetime: 2
        });

        // Impact zone that damages player
        this.impactZones.push({
            position: position.clone(),
            radius,
            lifetime: 0,
            maxLifetime: 3
        });
    }

    update(dt) {
        this.elapsed += dt;
        const progress = Math.min(this.elapsed / this.duration, 1);

        // Spawn warnings - more frequent over time
        this.nextMeteorTime -= dt;
        if (this.nextMeteorTime <= 0) {
            const count = 1 + Math.floor(progress * 2);
            for (let i = 0; i < count; i++) {
                this.spawnWarning();
            }
            this.nextMeteorTime = 1.5 - progress * 0.7;
        }

        // Update warnings
        for (let i = this.warnings.length - 1; i >= 0; i--) {
            const w = this.warnings[i];
            w.elapsed += dt;

            // Pulse the warning ring
            const pulse = 0.4 + Math.sin(w.elapsed * 8) * 0.4;
            w.ring.material.opacity = pulse;
            w.circle.material.opacity = 0.1 + (w.elapsed / w.timer) * 0.3;
            w.ring.scale.setScalar(1 + Math.sin(w.elapsed * 6) * 0.05);

            if (w.elapsed >= w.timer) {
                // Spawn meteor
                this.spawnMeteor(w);

                // Remove warning
                this.scene.remove(w.ring);
                this.scene.remove(w.circle);
                w.ring.geometry.dispose();
                w.ring.material.dispose();
                w.circle.geometry.dispose();
                w.circle.material.dispose();
                this.warnings.splice(i, 1);
            }
        }

        // Update meteors
        for (let i = this.meteors.length - 1; i >= 0; i--) {
            const m = this.meteors[i];

            // Move toward target
            const direction = m.target.clone().sub(m.mesh.position).normalize();
            m.mesh.position.add(direction.multiplyScalar(m.speed * dt));

            // Rotate the trail to face movement direction
            m.mesh.rotation.x += dt * 3;
            m.mesh.rotation.z += dt * 2;

            // Check if hit ground
            if (m.mesh.position.y <= 0.5) {
                this.createExplosion(m.target, m.radius);

                // Cleanup meteor
                this.scene.remove(m.mesh);
                m.mesh.geometry.dispose();
                m.mesh.material.dispose();
                m.trail.geometry.dispose();
                m.trail.material.dispose();
                this.scene.remove(m.light);
                this.meteors.splice(i, 1);
            }
        }

        // Update explosions
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const e = this.explosions[i];
            e.lifetime += dt;
            const t = e.lifetime / e.maxLifetime;

            // Expand and fade
            e.mesh.scale.setScalar(1 + t * 2);
            e.mesh.material.opacity = Math.max(0, 0.9 - t * 1.5);
            e.light.intensity = Math.max(0, 5 - t * 8);

            // Update debris particles
            e.particles.forEach(p => {
                if (p.userData.velocity) {
                    p.position.add(p.userData.velocity.clone().multiplyScalar(dt));
                    p.userData.velocity.y -= 15 * dt; // gravity
                    p.rotation.x += dt * 5;
                    p.rotation.z += dt * 3;
                }
            });

            if (e.lifetime >= e.maxLifetime) {
                this.scene.remove(e.mesh);
                e.mesh.geometry.dispose();
                e.mesh.material.dispose();
                this.scene.remove(e.light);
                e.scorch.material.opacity *= 0.5; // fade scorch but keep it
                e.particles.forEach(p => {
                    this.scene.remove(p);
                    p.geometry.dispose();
                    p.material.dispose();
                });
                this.explosions.splice(i, 1);
            }
        }

        // Update impact zones
        for (let i = this.impactZones.length - 1; i >= 0; i--) {
            this.impactZones[i].lifetime += dt;
            if (this.impactZones[i].lifetime >= this.impactZones[i].maxLifetime) {
                this.impactZones.splice(i, 1);
            }
        }

        return this.elapsed < this.duration;
    }

    checkDamage(playerPos) {
        for (const zone of this.impactZones) {
            const dx = playerPos.x - zone.position.x;
            const dz = playerPos.z - zone.position.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < zone.radius) {
                return 50;
            }
        }
        return 0;
    }

    cleanup() {
        this.warnings.forEach(w => {
            this.scene.remove(w.ring);
            this.scene.remove(w.circle);
            w.ring.geometry.dispose();
            w.ring.material.dispose();
            w.circle.geometry.dispose();
            w.circle.material.dispose();
        });
        this.warnings = [];

        this.meteors.forEach(m => {
            this.scene.remove(m.mesh);
            m.mesh.geometry.dispose();
            m.mesh.material.dispose();
            m.trail.geometry.dispose();
            m.trail.material.dispose();
        });
        this.meteors = [];

        this.explosions.forEach(e => {
            this.scene.remove(e.mesh);
            e.mesh.geometry.dispose();
            e.mesh.material.dispose();
            this.scene.remove(e.light);
            this.scene.remove(e.scorch);
            e.scorch.geometry.dispose();
            e.scorch.material.dispose();
            e.particles.forEach(p => {
                this.scene.remove(p);
                p.geometry.dispose();
                p.material.dispose();
            });
        });
        this.explosions = [];
        this.impactZones = [];
    }
}
