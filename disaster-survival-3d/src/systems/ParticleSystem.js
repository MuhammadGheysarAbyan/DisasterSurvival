import * as THREE from 'three';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.emitters = [];
        this.createAmbientParticles();
    }

    createAmbientParticles() {
        // Floating dust motes in the air
        const count = 200;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 80;
            positions[i * 3 + 1] = Math.random() * 15;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 80;

            colors[i * 3] = 1;
            colors[i * 3 + 1] = 1;
            colors[i * 3 + 2] = 0.9;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.15,
            transparent: true,
            opacity: 0.4,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.ambientParticles = new THREE.Points(geometry, material);
        this.scene.add(this.ambientParticles);
    }

    spawnDustBurst(position) {
        const count = 8;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            positions[i * 3] = position.x;
            positions[i * 3 + 1] = 0.2;
            positions[i * 3 + 2] = position.z;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            size: 0.3,
            color: 0xc4a882,
            transparent: true,
            opacity: 0.6,
            blending: THREE.NormalBlending,
            depthWrite: false
        });

        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);

        const velocities = [];
        for (let i = 0; i < count; i++) {
            velocities.push({
                x: (Math.random() - 0.5) * 3,
                y: Math.random() * 2 + 1,
                z: (Math.random() - 0.5) * 3
            });
        }

        this.emitters.push({
            particles,
            velocities,
            lifetime: 0,
            maxLifetime: 0.8
        });
    }

    spawnHealingSparkles(position) {
        const count = 15;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            positions[i * 3] = position.x + (Math.random() - 0.5) * 6;
            positions[i * 3 + 1] = Math.random() * 0.5;
            positions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 6;

            colors[i * 3] = 0.2 + Math.random() * 0.3;
            colors[i * 3 + 1] = 0.8 + Math.random() * 0.2;
            colors[i * 3 + 2] = 0.3 + Math.random() * 0.3;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.25,
            transparent: true,
            opacity: 0.8,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);

        const velocities = [];
        for (let i = 0; i < count; i++) {
            velocities.push({
                x: (Math.random() - 0.5) * 0.5,
                y: 1.5 + Math.random() * 2,
                z: (Math.random() - 0.5) * 0.5
            });
        }

        this.emitters.push({
            particles,
            velocities,
            lifetime: 0,
            maxLifetime: 1.5
        });
    }

    update(dt) {
        // Animate ambient particles
        if (this.ambientParticles) {
            const positions = this.ambientParticles.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * 0.005;
                positions[i] += Math.cos(Date.now() * 0.0005 + i * 0.5) * 0.003;

                // Wrap around
                if (positions[i + 1] > 15) positions[i + 1] = 0;
                if (positions[i + 1] < 0) positions[i + 1] = 15;
            }
            this.ambientParticles.geometry.attributes.position.needsUpdate = true;
        }

        // Update emitters
        for (let i = this.emitters.length - 1; i >= 0; i--) {
            const emitter = this.emitters[i];
            emitter.lifetime += dt;
            const t = emitter.lifetime / emitter.maxLifetime;

            // Move particles
            const positions = emitter.particles.geometry.attributes.position.array;
            for (let j = 0; j < emitter.velocities.length; j++) {
                const vel = emitter.velocities[j];
                positions[j * 3] += vel.x * dt;
                positions[j * 3 + 1] += vel.y * dt;
                positions[j * 3 + 2] += vel.z * dt;
                vel.y -= 3 * dt; // gravity
            }
            emitter.particles.geometry.attributes.position.needsUpdate = true;

            // Fade out
            emitter.particles.material.opacity = Math.max(0, 1 - t);

            if (emitter.lifetime >= emitter.maxLifetime) {
                this.scene.remove(emitter.particles);
                emitter.particles.geometry.dispose();
                emitter.particles.material.dispose();
                this.emitters.splice(i, 1);
            }
        }
    }

    cleanup() {
        if (this.ambientParticles) {
            this.scene.remove(this.ambientParticles);
            this.ambientParticles.geometry.dispose();
            this.ambientParticles.material.dispose();
        }
        this.emitters.forEach(e => {
            this.scene.remove(e.particles);
            e.particles.geometry.dispose();
            e.particles.material.dispose();
        });
        this.emitters = [];
    }
}
