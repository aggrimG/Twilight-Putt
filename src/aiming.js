import * as THREE from 'three';
import { BALL_RADIUS } from './physics.js';

/**
 * Manages 3D aiming visuals (hover ring, directional arrow + dotted guide)
 * and maps screen drag / spacebar charge into shot vectors.
 */
export class AimController {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Glowing ring around stationary ball
    this.ringMat = new THREE.MeshBasicMaterial({
      color: 0x4ef5a8,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    this.ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(BALL_RADIUS * 1.45, BALL_RADIUS * 1.95, 32),
      this.ringMat
    );
    this.ringMesh.rotation.x = -Math.PI * 0.5;
    this.group.add(this.ringMesh);

    // Dotted trajectory line + arrowhead cone
    this.dots = [];
    this.dotCount = 7;
    const dotGeo = new THREE.SphereGeometry(0.055, 10, 10);
    for (let i = 0; i < this.dotCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x4ef5a8,
        transparent: true,
        opacity: 0.9 - i * 0.08,
      });
      const dot = new THREE.Mesh(dotGeo, mat);
      this.group.add(dot);
      this.dots.push(dot);
    }

    this.arrowMat = new THREE.MeshBasicMaterial({
      color: 0x4ef5a8,
      transparent: true,
      opacity: 0.95,
    });
    this.arrowHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.34, 12),
      this.arrowMat
    );
    this.group.add(this.arrowHead);

    this._upVec = new THREE.Vector3(0, 1, 0);
    this._dirVec = new THREE.Vector3();
    this.powerColor = new THREE.Color();
    this.setAimGuideVisible(false);
  }

  _colorForPower(power) {
    // Smooth Green (0) -> Gold (0.55) -> Coral Red (1.0)
    if (power < 0.55) {
      this.powerColor.setHex(0x3cf59b).lerp(new THREE.Color(0xffd84d), power / 0.55);
    } else {
      this.powerColor.setHex(0xffd84d).lerp(new THREE.Color(0xff3e5e), (power - 0.55) / 0.45);
    }
    return this.powerColor;
  }

  setAimGuideVisible(visible) {
    this.group.visible = visible;
  }

  updateVisuals(ballPos, aimDir, power, isHoveredOrAiming, elapsed) {
    if (!this.group.visible) return;

    this.ringMesh.position.set(ballPos.x, ballPos.y - BALL_RADIUS + 0.025, ballPos.z);
    const pulse = isHoveredOrAiming
      ? 1.2 + Math.sin(elapsed * 8) * 0.08
      : 1.0 + Math.sin(elapsed * 3.5) * 0.06;
    this.ringMesh.scale.setScalar(pulse);
    this.ringMat.opacity = isHoveredOrAiming ? 0.95 : 0.62;

    const showArrow = power > 0.02 && aimDir.lengthSq() > 0.001;
    const showDots = power > 0.11 && aimDir.lengthSq() > 0.001;
    this.arrowHead.visible = showArrow;
    for (const d of this.dots) d.visible = showDots;

    if (!showArrow) {
      this.ringMat.color.setHex(isHoveredOrAiming ? 0x7effc6 : 0x4ef5a8);
      return;
    }

    const col = this._colorForPower(power);
    this.ringMat.color.copy(col);
    this.arrowMat.color.copy(col);

    const maxLen = 4.6;
    const minLen = 0.75;
    const length = minLen + power * (maxLen - minLen);
    const baseY = ballPos.y + 0.02;

    for (let i = 0; i < this.dotCount; i++) {
      const frac = (i + 1) / (this.dotCount + 1);
      const dist = 0.28 + frac * (length - 0.28);
      const dot = this.dots[i];
      dot.position.set(
        ballPos.x + aimDir.x * dist,
        baseY,
        ballPos.z + aimDir.z * dist
      );
      dot.material.color.copy(col);
      const s = 1.05 - frac * 0.35;
      dot.scale.setScalar(s);
    }

    this.arrowHead.position.set(
      ballPos.x + aimDir.x * length,
      baseY,
      ballPos.z + aimDir.z * length
    );
    this._dirVec.set(aimDir.x, 0, aimDir.z).normalize();
    this.arrowHead.quaternion.setFromUnitVectors(this._upVec, this._dirVec);
  }
}

/**
 * Projects a 3D world point to 2D canvas pixel coordinates.
 */
export function worldToScreen(worldPos, camera, width, height) {
  const v = worldPos.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * width,
    y: (-v.y * 0.5 + 0.5) * height,
    inFront: v.z < 1,
  };
}
