import * as THREE from 'three';

/**
 * Lightweight 3D particle burst manager for putts, bumpers, turbo boosts, stars, and confetti.
 */
export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.sharedGeo = new THREE.SphereGeometry(0.065, 6, 6);
  }

  burst(pos, color, count = 14, speed = 4.2, gravity = 9.0, life = 0.65, scale = 1.0) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(this.sharedGeo, mat);
      mesh.position.copy(pos);
      mesh.scale.setScalar(scale * (0.65 + Math.random() * 0.7));
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const horiz = (0.3 + Math.random() * 0.7) * speed;
      const vy = (0.4 + Math.random() * 0.9) * speed;

      this.particles.push({
        mesh,
        mat,
        vx: Math.cos(angle) * horiz,
        vy,
        vz: Math.sin(angle) * horiz,
        gravity,
        age: 0,
        life: life * (0.75 + Math.random() * 0.5),
      });
    }
  }

  spawnConfetti(pos) {
    const palette = [0xffd84d, 0x00f5d4, 0xff4ec6, 0x57cc99, 0xffffff];
    for (let i = 0; i < 42; i++) {
      const color = palette[i % palette.length];
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(this.sharedGeo, mat);
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 0.4,
        pos.y + 0.15,
        pos.z + (Math.random() - 0.5) * 0.4
      );
      mesh.scale.set(1.2, 0.45, 1.2);
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const horiz = 1.4 + Math.random() * 3.8;
      const vy = 4.8 + Math.random() * 4.5;

      this.particles.push({
        mesh,
        mat,
        vx: Math.cos(angle) * horiz,
        vy,
        vz: Math.sin(angle) * horiz,
        gravity: 7.5,
        age: 0,
        life: 1.4 + Math.random() * 0.7,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.scene.remove(p.mesh);
        p.mat.dispose();
        this.particles.splice(i, 1);
        continue;
      }

      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += 5 * dt;
      p.mesh.rotation.z += 4 * dt;

      const t = 1 - p.age / p.life;
      p.mat.opacity = t;
      p.mesh.scale.multiplyScalar(1 - 0.35 * dt);
    }
  }

  clear() {
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      p.mat.dispose();
    }
    this.particles.length = 0;
  }
}
