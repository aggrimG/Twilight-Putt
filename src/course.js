import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { BALL_RADIUS } from './physics.js';
import {
  createTurfTexture,
  createWoodRailTexture,
  createBoostChevronTexture,
  createBallDimpleTexture,
  createTeeMatTexture,
  createPortalTexture,
  createWindTexture,
  createCarouselTexture,
  createBouncePadTexture,
} from './textures.js';

export const HOLE_RADIUS = 0.42;

function applyWorldUVs(geo, cx, cz) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const scale = 0.45;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      const wx = pos.getX(i) + cx;
      const wz = pos.getZ(i) + cz;
      uv.setXY(i, wx * scale, wz * scale);
    }
  }
  uv.needsUpdate = true;
}

/**
 * Builds and manages the active 3D course, physics bodies, and dynamic mechanics
 * for any level definition in LEVELS.
 */
export function createCourseManager(scene, physics) {
  const { world, materials, ballBody } = physics;

  // Shared persistent textures & materials
  const turfTex = createTurfTexture();
  const woodTex = createWoodRailTexture();
  const boostTex = createBoostChevronTexture();
  const dimpleTex = createBallDimpleTexture();
  const teeTex = createTeeMatTexture();
  const windTex = createWindTexture();
  const carouselTex = createCarouselTexture();
  const bounceTex = createBouncePadTexture();

  const turfMat = new THREE.MeshStandardMaterial({
    map: turfTex,
    roughness: 0.86,
    metalness: 0.03,
  });
  const baseTrimMat = new THREE.MeshStandardMaterial({
    color: 0x2a243b,
    roughness: 0.75,
    metalness: 0.15,
  });
  const woodWallMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.45,
    metalness: 0.08,
  });
  const neonTrimMat = new THREE.MeshStandardMaterial({
    color: 0x202744,
    emissive: 0x26488a,
    emissiveIntensity: 0.55,
    roughness: 0.3,
    metalness: 0.4,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe6b450,
    roughness: 0.28,
    metalness: 0.78,
  });
  const darkCupMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e14,
    roughness: 0.9,
  });

  // Golf ball mesh persists across level loads
  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_RADIUS, 28, 24),
    new THREE.MeshStandardMaterial({
      color: 0xf8f9fa,
      bumpMap: dimpleTex,
      bumpScale: 0.012,
      roughness: 0.32,
      metalness: 0.05,
    })
  );
  ballMesh.castShadow = true;
  ballMesh.receiveShadow = true;
  scene.add(ballMesh);

  const FLOOR_T = 0.58;
  const WALL_T = 0.4;
  const WALL_H = 0.64;

  // Active level state
  let courseGroup = null;
  let bodiesToCleanup = [];
  const floorBodies = new Set();
  const wallBodies = new Set();
  const bumperRecords = [];
  const stars = [];

  // Dynamic obstacle & trigger lists
  const windmills = [];
  const movingGates = [];
  const boostPads = [];
  const portals = [];
  const windZones = [];
  const carousels = [];
  const bouncePads = [];
  let flagState = null;

  let holePos = new THREE.Vector3();
  let teePos = new THREE.Vector3();
  let boostCooldown = 0;
  let portalCooldown = 0;
  let bounceCooldown = 0;

  function registerBody(body) {
    world.addBody(body);
    bodiesToCleanup.push(body);
    return body;
  }

  function clearCurrentLevel() {
    if (courseGroup) {
      scene.remove(courseGroup);
      courseGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => {
              if (
                m !== turfMat &&
                m !== baseTrimMat &&
                m !== woodWallMat &&
                m !== neonTrimMat &&
                m !== brassMat &&
                m !== darkCupMat
              ) {
                m.dispose();
              }
            });
          } else if (
            obj.material !== turfMat &&
            obj.material !== baseTrimMat &&
            obj.material !== woodWallMat &&
            obj.material !== neonTrimMat &&
            obj.material !== brassMat &&
            obj.material !== darkCupMat
          ) {
            obj.material.dispose();
          }
        }
      });
    }

    for (const body of bodiesToCleanup) {
      world.removeBody(body);
    }
    bodiesToCleanup = [];
    floorBodies.clear();
    wallBodies.clear();
    bumperRecords.length = 0;
    stars.length = 0;
    windmills.length = 0;
    movingGates.length = 0;
    boostPads.length = 0;
    portals.length = 0;
    windZones.length = 0;
    carousels.length = 0;
    bouncePads.length = 0;
    flagState = null;
    boostCooldown = 0;
    portalCooldown = 0;
    bounceCooldown = 0;
  }

  function loadLevel(levelDef) {
    clearCurrentLevel();

    courseGroup = new THREE.Group();
    scene.add(courseGroup);

    teePos.set(...levelDef.tee);
    holePos.set(...levelDef.hole);

    // Builder API passed to levelDef.build(b)
    const builder = {
      addFloor(x1, x2, z1, z2, topY, showTrim = true) {
        const w = Math.abs(x2 - x1);
        const d = Math.abs(z2 - z1);
        const cx = (x1 + x2) * 0.5;
        const cz = (z1 + z2) * 0.5;
        const cy = topY - FLOOR_T * 0.5;

        const geo = new THREE.BoxGeometry(w, FLOOR_T, d);
        applyWorldUVs(geo, cx, cz);

        const mesh = new THREE.Mesh(geo, [
          baseTrimMat,
          baseTrimMat,
          turfMat,
          baseTrimMat,
          baseTrimMat,
          baseTrimMat,
        ]);
        mesh.position.set(cx, cy, cz);
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        courseGroup.add(mesh);

        if (showTrim) {
          const chassisGeo = new THREE.BoxGeometry(w - 0.16, 0.24, d - 0.16);
          const chassis = new THREE.Mesh(chassisGeo, neonTrimMat);
          chassis.position.set(cx, topY - FLOOR_T - 0.1, cz);
          chassis.castShadow = true;
          courseGroup.add(chassis);
        }

        const body = registerBody(
          new CANNON.Body({
            mass: 0,
            material: materials.turf,
            shape: new CANNON.Box(new CANNON.Vec3(w * 0.5, FLOOR_T * 0.5, d * 0.5)),
            position: new CANNON.Vec3(cx, cy, cz),
          })
        );
        floorBodies.add(body);
        return body;
      },

      addRamp(x1, x2, zStart, yStart, zEnd, yEnd) {
        const w = Math.abs(x2 - x1);
        const cx = (x1 + x2) * 0.5;
        const dz = zStart - zEnd;
        const dy = yEnd - yStart;
        const len = Math.hypot(dz, dy);
        const angle = Math.atan2(dy, dz);

        const midY = (yStart + yEnd) * 0.5;
        const midZ = (zStart + zEnd) * 0.5;
        const cy = midY - FLOOR_T * 0.5 * Math.cos(angle);
        const cz = midZ - FLOOR_T * 0.5 * Math.sin(angle);

        const geo = new THREE.BoxGeometry(w, FLOOR_T, len);
        applyWorldUVs(geo, cx, midZ);
        const mesh = new THREE.Mesh(geo, [
          baseTrimMat,
          baseTrimMat,
          turfMat,
          baseTrimMat,
          baseTrimMat,
          baseTrimMat,
        ]);
        mesh.position.set(cx, cy, cz);
        mesh.rotation.x = angle;
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        courseGroup.add(mesh);

        const body = new CANNON.Body({
          mass: 0,
          material: materials.turf,
          shape: new CANNON.Box(new CANNON.Vec3(w * 0.5, FLOOR_T * 0.5, len * 0.5)),
          position: new CANNON.Vec3(cx, cy, cz),
        });
        body.quaternion.setFromEuler(angle, 0, 0);
        body.updateAABB();
        registerBody(body);
        floorBodies.add(body);
        return { angle, len, cy, cz };
      },

      addWall(ax, az, bx, bz, baseY, height = WALL_H, thickness = WALL_T, extraExtend = true) {
        const dx = bx - ax;
        const dz = bz - az;
        const rawLen = Math.hypot(dx, dz);
        const len = extraExtend ? rawLen + thickness * 1.15 : rawLen;
        const cx = (ax + bx) * 0.5;
        const cz = (az + bz) * 0.5;
        const cy = baseY + height * 0.5;
        const yaw = Math.atan2(dx, dz);

        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(thickness, height, len),
          woodWallMat
        );
        mesh.position.set(cx, cy, cz);
        mesh.rotation.y = yaw;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        courseGroup.add(mesh);

        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(thickness + 0.04, 0.06, len + 0.02),
          brassMat
        );
        cap.position.set(cx, baseY + height + 0.02, cz);
        cap.rotation.y = yaw;
        cap.castShadow = true;
        courseGroup.add(cap);

        // Extend physics collider slightly downward into deck (-0.08) so ball never catches seam
        const physH = height + 0.12;
        const body = new CANNON.Body({
          mass: 0,
          material: materials.wall,
          shape: new CANNON.Box(new CANNON.Vec3(thickness * 0.5, physH * 0.5, len * 0.5)),
          position: new CANNON.Vec3(cx, baseY + height * 0.5, cz),
        });
        body.quaternion.setFromEuler(0, yaw, 0);
        body.updateAABB();
        registerBody(body);
        wallBodies.add(body);
        return body;
      },

      addTeeMat(x, y, z) {
        const teeMatMesh = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 0.014, 1.2),
          new THREE.MeshStandardMaterial({ map: teeTex, roughness: 0.75 })
        );
        teeMatMesh.position.set(x, y, z);
        teeMatMesh.receiveShadow = true;
        courseGroup.add(teeMatMesh);
      },

      addLanternPost(x, y, z, color = 0xffb347) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.07, 1.35, 8),
          baseTrimMat
        );
        post.position.set(x, y + 0.675, z);
        post.castShadow = true;
        courseGroup.add(post);

        const bulb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 1),
          new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 1.8,
            roughness: 0.2,
          })
        );
        bulb.position.set(x, y + 1.42, z);
        courseGroup.add(bulb);
      },

      addWindmill(cx, baseY, cz, speed = 1.35) {
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.72 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0xb83b4a, roughness: 0.5 });

        for (const sx of [-1.28, 1.28]) {
          const px = cx + sx;
          const py = baseY + 0.85;
          const pMesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.7, 0.72), pillarMat);
          pMesh.position.set(px, py, cz);
          pMesh.castShadow = true;
          pMesh.receiveShadow = true;
          courseGroup.add(pMesh);

          const pBody = registerBody(
            new CANNON.Body({
              mass: 0,
              material: materials.wall,
              shape: new CANNON.Box(new CANNON.Vec3(0.325, 0.85, 0.36)),
              position: new CANNON.Vec3(px, py, cz),
            })
          );
          wallBodies.add(pBody);
        }

        const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.5, 0.86), pillarMat);
        lintel.position.set(cx, baseY + 1.95, cz);
        lintel.castShadow = true;
        courseGroup.add(lintel);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.45, 4), roofMat);
        roof.position.set(cx, baseY + 2.9, cz);
        roof.rotation.y = Math.PI * 0.25;
        roof.castShadow = true;
        courseGroup.add(roof);

        const rotorPivotY = baseY + 1.15;
        const rotorZ = cz + 0.56;
        const rotorGroup = new THREE.Group();
        rotorGroup.position.set(cx, rotorPivotY, rotorZ);
        courseGroup.add(rotorGroup);

        const hubMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 0.24, 12),
          brassMat
        );
        hubMesh.rotation.x = Math.PI * 0.5;
        hubMesh.castShadow = true;
        rotorGroup.add(hubMesh);

        const bladeMat = new THREE.MeshStandardMaterial({
          color: 0xff6e4a,
          emissive: 0x6b1d0c,
          emissiveIntensity: 0.45,
          roughness: 0.35,
        });
        const bladeLen = 1.98;
        const bladeThick = 0.16;

        for (let i = 0; i < 2; i++) {
          const bMesh = new THREE.Mesh(
            new THREE.BoxGeometry(bladeThick, bladeLen, bladeThick),
            bladeMat
          );
          bMesh.rotation.z = (i * Math.PI) / 2;
          bMesh.castShadow = true;
          rotorGroup.add(bMesh);

          for (const dir of [-1, 1]) {
            const tip = new THREE.Mesh(
              new THREE.BoxGeometry(bladeThick + 0.03, 0.18, bladeThick + 0.03),
              new THREE.MeshStandardMaterial({
                color: 0xffe066,
                emissive: 0xffaa00,
                emissiveIntensity: 1.1,
              })
            );
            const a = (i * Math.PI) / 2;
            const dist = dir * (bladeLen * 0.5 - 0.09);
            tip.position.set(-Math.sin(a) * dist, Math.cos(a) * dist, 0);
            tip.rotation.z = a;
            rotorGroup.add(tip);
          }
        }

        const rotorBody = registerBody(
          new CANNON.Body({
            mass: 0,
            type: CANNON.Body.KINEMATIC,
            material: materials.metal,
            position: new CANNON.Vec3(cx, rotorPivotY, rotorZ),
          })
        );
        rotorBody.addShape(
          new CANNON.Box(new CANNON.Vec3(bladeThick * 0.5, bladeLen * 0.5, bladeThick * 0.5))
        );
        rotorBody.addShape(
          new CANNON.Box(new CANNON.Vec3(bladeLen * 0.5, bladeThick * 0.5, bladeThick * 0.5))
        );
        wallBodies.add(rotorBody);

        windmills.push({ rotorGroup, rotorBody, speed });
      },

      addBoostPad(cx, midZ, zStart, yStart, zEnd, yEnd, w, d, pitchAngle, targetSpeed = 14.0) {
        const boostMat = new THREE.MeshStandardMaterial({
          map: boostTex,
          emissiveMap: boostTex,
          emissive: new THREE.Color(0x00eeff),
          emissiveIntensity: 1.25,
          roughness: 0.25,
        });
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, d), boostMat);
        const t = (zStart - midZ) / (zStart - zEnd);
        const midY = yStart + t * (yEnd - yStart);
        strip.position.set(
          cx,
          midY + 0.018 * Math.cos(pitchAngle),
          midZ + 0.018 * Math.sin(pitchAngle)
        );
        strip.rotation.x = -Math.PI * 0.5 + pitchAngle;
        courseGroup.add(strip);

        boostPads.push({
          cx,
          midZ,
          halfW: w * 0.55,
          halfZ: d * 0.6,
          yMin: Math.min(yStart, yEnd) - 0.1,
          yMax: Math.max(yStart, yEnd) + 0.5,
          pitchAngle,
          targetSpeed,
        });
      },

      addBumper(x, baseY, z, color = 0xff38b8) {
        const radius = 0.52;
        const height = 0.62;
        const g = new THREE.Group();
        g.position.set(x, baseY, z);

        const baseCollar = new THREE.Mesh(
          new THREE.CylinderGeometry(radius * 0.78, radius * 0.92, 0.16, 16),
          baseTrimMat
        );
        baseCollar.position.y = 0.08;
        g.add(baseCollar);

        const ringMat = new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.75,
          roughness: 0.22,
          metalness: 0.35,
        });
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(radius, radius * 0.96, height - 0.14, 18),
          ringMat
        );
        cap.position.y = 0.14 + (height - 0.14) * 0.5;
        cap.castShadow = true;
        g.add(cap);

        const dome = new THREE.Mesh(
          new THREE.CylinderGeometry(radius * 0.55, radius * 0.72, 0.1, 16),
          brassMat
        );
        dome.position.y = height + 0.04;
        g.add(dome);

        courseGroup.add(g);

        const body = registerBody(
          new CANNON.Body({
            mass: 0,
            material: materials.bumper,
            shape: new CANNON.Cylinder(radius, radius, height, 16),
            position: new CANNON.Vec3(x, baseY + height * 0.5, z),
          })
        );

        const rec = {
          body,
          group: g,
          ringMat,
          baseIntensity: 0.75,
          flashTimer: 0,
          pos: new THREE.Vector3(x, baseY + 0.35, z),
          color,
        };
        bumperRecords.push(rec);
        return rec;
      },

      addMovingGate(cx, baseY, cz, w, amp, freq, phase = 0) {
        const h = 0.62;
        const d = 0.44;
        const y = baseY + h * 0.5;

        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          new THREE.MeshStandardMaterial({
            color: 0xff7b29,
            emissive: 0x802a00,
            emissiveIntensity: 0.65,
            roughness: 0.3,
            metalness: 0.35,
          })
        );
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        courseGroup.add(mesh);

        const body = registerBody(
          new CANNON.Body({
            mass: 0,
            type: CANNON.Body.KINEMATIC,
            material: materials.metal,
            shape: new CANNON.Box(new CANNON.Vec3(w * 0.5, h * 0.5, d * 0.5)),
            position: new CANNON.Vec3(cx, y, cz),
          })
        );
        wallBodies.add(body);
        movingGates.push({ mesh, body, cx, y, cz, amp, freq, phase });
      },

      addPortalPair(inPosArr, outPosArr, exitDirArr, colorInHex = 0x00f6ff, colorOutHex = 0xff42c2) {
        const inPos = new THREE.Vector3(...inPosArr);
        const outPos = new THREE.Vector3(...outPosArr);
        const exitDir = new THREE.Vector2(...exitDirArr).normalize();

        function makePortalVisual(pos, colorHex) {
          const cssCol = '#' + colorHex.toString(16).padStart(6, '0');
          const tex = createPortalTexture(cssCol);
          const g = new THREE.Group();
          g.position.set(pos.x, pos.y + 0.025, pos.z);

          const disc = new THREE.Mesh(
            new THREE.CircleGeometry(0.62, 28),
            new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: 0.95,
              depthWrite: false,
            })
          );
          disc.rotation.x = -Math.PI * 0.5;
          g.add(disc);

          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.62, 0.055, 10, 32),
            new THREE.MeshStandardMaterial({
              color: colorHex,
              emissive: colorHex,
              emissiveIntensity: 1.5,
              roughness: 0.2,
            })
          );
          ring.rotation.x = Math.PI * 0.5;
          ring.position.y = 0.02;
          g.add(ring);

          courseGroup.add(g);
          return { g, disc, tex };
        }

        const visIn = makePortalVisual(inPos, colorInHex);
        const visOut = makePortalVisual(outPos, colorOutHex);

        // Add subtle directional chevron cone on exit portal so player sees launch direction
        const exitMarker = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 0.34, 8),
          new THREE.MeshBasicMaterial({ color: colorOutHex })
        );
        exitMarker.position.set(
          outPos.x + exitDir.x * 0.85,
          outPos.y + 0.16,
          outPos.z + exitDir.y * 0.85
        );
        exitMarker.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(exitDir.x, 0, exitDir.y)
        );
        courseGroup.add(exitMarker);

        portals.push({
          inPos,
          outPos,
          exitDir,
          colorInHex,
          colorOutHex,
          visIn,
          visOut,
        });
      },

      addWindZone(x1, x2, z1, z2, yMin, yMax, forceX, forceZ) {
        const w = Math.abs(x2 - x1);
        const d = Math.abs(z2 - z1);
        const cx = (x1 + x2) * 0.5;
        const cz = (z1 + z2) * 0.5;
        const visY = (yMin + yMax) * 0.5 - 0.15;

        const isSideWind = Math.abs(forceX) > Math.abs(forceZ);
        const localW = isSideWind ? d : w;
        const localL = isSideWind ? w : d;

        const tex = windTex.clone();
        tex.needsUpdate = true;
        tex.repeat.set(
          Math.max(1, Math.round(localW / 2.2)),
          Math.max(1, Math.round(localL / 2.2))
        );

        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(localW, localL), mat);
        plane.position.set(cx, yMin + 0.33, cz);
        // Apply world Y yaw after tilting flat (-PI/2 around X)
        const dirAngle = Math.atan2(-forceX, -forceZ);
        plane.rotation.order = 'YXZ';
        plane.rotation.set(-Math.PI * 0.5, dirAngle, 0);
        courseGroup.add(plane);

        // Decorative glowing blower vents on upwind border
        const ventCount = 3;
        for (let i = 0; i < ventCount; i++) {
          const frac = (i + 0.5) / ventCount - 0.5;
          const vx = Math.abs(forceX) > Math.abs(forceZ) ? (forceX > 0 ? x1 + 0.15 : x2 - 0.15) : cx + frac * w * 0.7;
          const vz = Math.abs(forceZ) >= Math.abs(forceX) ? (forceZ < 0 ? z2 - 0.15 : z1 + 0.15) : cz + frac * d * 0.7;
          const vent = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.22, 0.22, 10),
            new THREE.MeshStandardMaterial({
              color: 0x7ef7ff,
              emissive: 0x00b4d8,
              emissiveIntensity: 1.0,
            })
          );
          vent.position.set(vx, Math.max(visY, yMin + 0.35), vz);
          courseGroup.add(vent);
        }

        windZones.push({
          x1: Math.min(x1, x2),
          x2: Math.max(x1, x2),
          z1: Math.min(z1, z2),
          z2: Math.max(z1, z2),
          yMin,
          yMax,
          forceX,
          forceZ,
          tex,
        });
      },

      addCarousel(cx, topY, cz, radius, angularSpeed = 0.6, pegDefs = []) {
        const discTop = topY + 0.005;
        const discH = FLOOR_T;
        const cy = discTop - discH * 0.5;

        const discGeo = new THREE.CylinderGeometry(radius, radius * 0.98, discH, 36);
        const discMat = new THREE.MeshStandardMaterial({
          map: carouselTex,
          roughness: 0.78,
          metalness: 0.08,
        });
        const discMesh = new THREE.Mesh(discGeo, [baseTrimMat, discMat, baseTrimMat]);
        discMesh.position.set(cx, cy, cz);
        discMesh.receiveShadow = true;
        discMesh.castShadow = true;
        courseGroup.add(discMesh);

        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(radius, 0.06, 8, 40),
          brassMat
        );
        rim.rotation.x = Math.PI * 0.5;
        rim.position.set(cx, discTop + 0.01, cz);
        courseGroup.add(rim);

        const discBody = registerBody(
          new CANNON.Body({
            mass: 0,
            material: materials.turf,
            shape: new CANNON.Cylinder(radius, radius, discH, 24),
            position: new CANNON.Vec3(cx, cy, cz),
          })
        );
        floorBodies.add(discBody);

        const mountedPegs = pegDefs.map((p) => {
          const px = cx + Math.cos(p.angle) * p.r;
          const pz = cz + Math.sin(p.angle) * p.r;
          const rec = this.addBumper(px, discTop, pz, p.color || 0xff38b8);
          rec.body.type = CANNON.Body.KINEMATIC;
          return {
            rec,
            r: p.r,
            baseAngle: p.angle,
            baseY: discTop,
          };
        });

        carousels.push({
          cx,
          topY: discTop,
          cz,
          radius,
          angularSpeed,
          discMesh,
          mountedPegs,
        });
      },

      addCarouselGuardRing(cx, baseY, cz, radius, segments, openArcs) {
        const segLen = (2 * Math.PI * radius) / segments;
        for (let i = 0; i < segments; i++) {
          const a = -Math.PI + ((i + 0.5) / segments) * Math.PI * 2;
          const isOpen = openArcs.some((arc) => {
            const diff = Math.abs(Math.atan2(Math.sin(a - arc.center), Math.cos(a - arc.center)));
            return diff < arc.halfGap;
          });
          if (isOpen) continue;

          const a1 = -Math.PI + (i / segments) * Math.PI * 2;
          const a2 = -Math.PI + ((i + 1) / segments) * Math.PI * 2;
          const ax = cx + Math.cos(a1) * radius;
          const az = cz + Math.sin(a1) * radius;
          const bx = cx + Math.cos(a2) * radius;
          const bz = cz + Math.sin(a2) * radius;
          this.addWall(ax, az, bx, bz, baseY, WALL_H + 0.08, 0.34, true);
        }
      },

      addBouncePad(x, baseY, z, radius = 1.25, launchVy = 9.8, launchVx = 0, launchVz = -9.0) {
        const g = new THREE.Group();
        g.position.set(x, baseY, z);

        const padBase = new THREE.Mesh(
          new THREE.CylinderGeometry(radius * 0.92, radius * 1.04, 0.12, 24),
          baseTrimMat
        );
        padBase.position.y = 0.06;
        g.add(padBase);

        const topMat = new THREE.MeshStandardMaterial({
          map: bounceTex,
          emissiveMap: bounceTex,
          emissive: new THREE.Color(0xffb703),
          emissiveIntensity: 0.75,
          roughness: 0.3,
        });
        const springPlate = new THREE.Mesh(
          new THREE.CylinderGeometry(radius, radius * 0.96, 0.09, 24),
          topMat
        );
        springPlate.position.y = 0.14;
        springPlate.castShadow = true;
        g.add(springPlate);

        courseGroup.add(g);

        bouncePads.push({
          pos: new THREE.Vector3(x, baseY, z),
          radius,
          launchVx,
          launchVy,
          launchVz,
          springPlate,
          popTimer: 0,
        });
      },

      addCupGreen(x1, x2, z1, z2, hx, hy, hz) {
        const R = HOLE_RADIUS;
        this.addFloor(x1, hx - R, z1, z2, hy, true);
        this.addFloor(hx + R, x2, z1, z2, hy, true);
        this.addFloor(hx - R, hx + R, hz + R, z2, hy, true);
        this.addFloor(hx - R, hx + R, z1, hz - R, hy, true);

        const cupDepth = 0.58;
        const ringSegments = 12;
        const segThickness = 0.16;
        const segArc = (2 * Math.PI * (R + segThickness * 0.45)) / ringSegments;
        for (let i = 0; i < ringSegments; i++) {
          const a = (i / ringSegments) * Math.PI * 2;
          const rad = R + segThickness * 0.48;
          const sx = hx + Math.cos(a) * rad;
          const sz = hz + Math.sin(a) * rad;

          const cupWallBody = registerBody(
            new CANNON.Body({
              mass: 0,
              material: materials.wall,
              shape: new CANNON.Box(
                new CANNON.Vec3(segThickness * 0.5, (cupDepth - 0.04) * 0.5, segArc * 0.55)
              ),
              position: new CANNON.Vec3(sx, hy - cupDepth * 0.5 - 0.02, sz),
            })
          );
          cupWallBody.quaternion.setFromEuler(0, -a, 0);
        }

        registerBody(
          new CANNON.Body({
            mass: 0,
            material: materials.turf,
            shape: new CANNON.Box(new CANNON.Vec3(R + 0.25, 0.15, R + 0.25)),
            position: new CANNON.Vec3(hx, hy - cupDepth - 0.12, hz),
          })
        );

        const cupSleeve = new THREE.Mesh(
          new THREE.CylinderGeometry(R, R, cupDepth, 28, 1, true),
          darkCupMat
        );
        cupSleeve.material.side = THREE.BackSide;
        cupSleeve.position.set(hx, hy - cupDepth * 0.5, hz);
        courseGroup.add(cupSleeve);

        const cupFloorMesh = new THREE.Mesh(new THREE.CircleGeometry(R, 28), darkCupMat);
        cupFloorMesh.rotation.x = -Math.PI * 0.5;
        cupFloorMesh.position.set(hx, hy - cupDepth + 0.02, hz);
        courseGroup.add(cupFloorMesh);

        const cupRim = new THREE.Mesh(
          new THREE.TorusGeometry(R + 0.015, 0.032, 10, 32),
          new THREE.MeshStandardMaterial({
            color: 0xffe46b,
            emissive: 0xffb703,
            emissiveIntensity: 1.15,
            roughness: 0.25,
          })
        );
        cupRim.rotation.x = Math.PI * 0.5;
        cupRim.position.set(hx, hy + 0.012, hz);
        courseGroup.add(cupRim);

        // Animated Flagstick
        const flagGroup = new THREE.Group();
        flagGroup.position.set(hx, hy - cupDepth + 0.02, hz);
        courseGroup.add(flagGroup);

        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.026, 0.032, 3.1, 10),
          new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.25, metalness: 0.6 })
        );
        pole.position.y = 1.55;
        pole.castShadow = true;
        flagGroup.add(pole);

        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), brassMat);
        finial.position.y = 3.12;
        flagGroup.add(finial);

        const pennantGeo = new THREE.PlaneGeometry(0.82, 0.46, 8, 2);
        pennantGeo.translate(0.41, 0, 0);
        const pennant = new THREE.Mesh(
          pennantGeo,
          new THREE.MeshStandardMaterial({
            color: 0xff3b5c,
            emissive: 0x6b0b20,
            emissiveIntensity: 0.45,
            side: THREE.DoubleSide,
            roughness: 0.45,
          })
        );
        pennant.position.set(0.02, 2.82, 0);
        pennant.castShadow = true;
        flagGroup.add(pennant);

        flagState = {
          flagGroup,
          pennantGeo,
          baseY: hy - cupDepth + 0.02,
          raisedY: hy - cupDepth + 1.45,
        };
      },

      addStar(x, y, z) {
        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.28, 0),
          new THREE.MeshStandardMaterial({
            color: 0xffea61,
            emissive: 0xffb703,
            emissiveIntensity: 1.1,
            roughness: 0.15,
            metalness: 0.65,
          })
        );
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        courseGroup.add(mesh);
        stars.push({
          mesh,
          baseY: y,
          pos: new THREE.Vector3(x, y, z),
          collected: false,
        });
      },
    };

    levelDef.build(builder);
  }

  function resetEntities() {
    for (const s of stars) {
      s.collected = false;
      s.mesh.visible = true;
    }
    boostCooldown = 0;
    portalCooldown = 0;
    bounceCooldown = 0;
  }

  function updateCourse(elapsed, dt, isGameplayActive) {
    boostTex.offset.y = -(elapsed * 1.8) % 1;

    for (const w of windmills) {
      const a = elapsed * w.speed;
      w.rotorGroup.rotation.z = a;
      w.rotorBody.quaternion.setFromEuler(0, 0, a);
      w.rotorBody.angularVelocity.set(0, 0, w.speed);
    }

    for (const g of movingGates) {
      const prevX = g.body.position.x;
      const nextX = g.cx + Math.sin(elapsed * g.freq + g.phase) * g.amp;
      g.body.position.set(nextX, g.y, g.cz);
      g.body.velocity.set(dt > 0 ? (nextX - prevX) / dt : 0, 0, 0);
      g.mesh.position.copy(g.body.position);
    }

    for (const p of portals) {
      p.visIn.disc.rotation.z = elapsed * 2.4;
      p.visOut.disc.rotation.z = -elapsed * 2.4;
    }

    for (const wz of windZones) {
      wz.tex.offset.y = -(elapsed * 2.1) % 1;
    }

    for (const c of carousels) {
      const a = elapsed * c.angularSpeed;
      c.discMesh.rotation.y = -a;
      for (const mp of c.mountedPegs) {
        const curA = mp.baseAngle + a;
        const nx = c.cx + Math.cos(curA) * mp.r;
        const nz = c.cz + Math.sin(curA) * mp.r;
        mp.rec.group.position.set(nx, mp.baseY, nz);
        mp.rec.pos.set(nx, mp.baseY + 0.35, nz);
        mp.rec.body.position.set(nx, mp.baseY + 0.31, nz);
      }
    }

    for (const bp of bouncePads) {
      if (bp.popTimer > 0) {
        bp.popTimer = Math.max(0, bp.popTimer - dt);
        const f = bp.popTimer / 0.25;
        bp.springPlate.position.y = 0.14 + Math.sin(f * Math.PI) * 0.16;
      }
    }

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!s.collected) {
        s.mesh.rotation.y = elapsed * 2.1 + i;
        s.mesh.position.y = s.baseY + Math.sin(elapsed * 2.8 + i) * 0.1;
      }
    }

    for (const b of bumperRecords) {
      if (b.flashTimer > 0) {
        b.flashTimer = Math.max(0, b.flashTimer - dt);
        const f = b.flashTimer / 0.25;
        b.ringMat.emissiveIntensity = b.baseIntensity + f * 2.4;
        const scale = 1 + f * 0.14;
        b.group.scale.set(scale, 1 - f * 0.08, scale);
      }
    }

    if (flagState) {
      const dx = ballBody.position.x - holePos.x;
      const dz = ballBody.position.z - holePos.z;
      const dist = Math.hypot(dx, dz);
      const targetY =
        isGameplayActive && dist < 1.9 ? flagState.raisedY : flagState.baseY;
      flagState.flagGroup.position.y +=
        (targetY - flagState.flagGroup.position.y) * Math.min(1, dt * 8);

      const pPos = flagState.pennantGeo.attributes.position;
      for (let i = 0; i < pPos.count; i++) {
        const x = pPos.getX(i);
        pPos.setZ(i, Math.sin(elapsed * 6.5 - x * 5.0) * 0.055 * (x / 0.82));
      }
      pPos.needsUpdate = true;
    }

    if (boostCooldown > 0) boostCooldown = Math.max(0, boostCooldown - dt);
    if (portalCooldown > 0) portalCooldown = Math.max(0, portalCooldown - dt);
    if (bounceCooldown > 0) bounceCooldown = Math.max(0, bounceCooldown - dt);
  }

  function applyFieldMechanics(dt, callbacks) {
    const bx = ballBody.position.x;
    const by = ballBody.position.y;
    const bz = ballBody.position.z;

    // 1. Turbo Boost Pads
    if (boostCooldown <= 0) {
      for (const pad of boostPads) {
        if (
          Math.abs(bx - pad.cx) <= pad.halfW &&
          Math.abs(bz - pad.midZ) <= pad.halfZ &&
          by >= pad.yMin &&
          by <= pad.yMax &&
          ballBody.velocity.z < 1.2
        ) {
          boostCooldown = 0.5;
          const dirY = Math.sin(pad.pitchAngle);
          const dirZ = -Math.cos(pad.pitchAngle);
          const cur = Math.hypot(
            ballBody.velocity.x,
            ballBody.velocity.y,
            ballBody.velocity.z
          );
          const target = Math.max(cur + 5.5, pad.targetSpeed);
          ballBody.velocity.y = dirY * target;
          ballBody.velocity.z = dirZ * target;
          callbacks.onBoost(new THREE.Vector3(bx, by, bz));
          break;
        }
      }
    }

    // 2. Teleporter Portals
    if (portalCooldown <= 0) {
      for (const p of portals) {
        const dist = Math.hypot(bx - p.inPos.x, bz - p.inPos.z);
        if (dist <= 0.65 && Math.abs(by - (p.inPos.y + BALL_RADIUS)) <= 0.6) {
          portalCooldown = 0.85;
          const horizSpd = Math.max(
            5.2,
            Math.min(18.0, Math.hypot(ballBody.velocity.x, ballBody.velocity.z))
          );
          const fromPos = new THREE.Vector3(bx, by, bz);
          const toPos = new THREE.Vector3(
            p.outPos.x,
            p.outPos.y + BALL_RADIUS + 0.05,
            p.outPos.z
          );

          ballBody.position.set(toPos.x, toPos.y, toPos.z);
          ballBody.velocity.set(p.exitDir.x * horizSpd, 0.4, p.exitDir.y * horizSpd);
          ballBody.angularVelocity.set(
            ballBody.velocity.z / BALL_RADIUS,
            0,
            -ballBody.velocity.x / BALL_RADIUS
          );
          callbacks.onPortal(fromPos, toPos, p.colorInHex, p.colorOutHex);
          break;
        }
      }
    }

    // 3. Wind Gust Force Zones
    for (const wz of windZones) {
      if (
        bx >= wz.x1 &&
        bx <= wz.x2 &&
        bz >= wz.z1 &&
        bz <= wz.z2 &&
        by >= wz.yMin &&
        by <= wz.yMax
      ) {
        ballBody.velocity.x += wz.forceX * dt;
        ballBody.velocity.z += wz.forceZ * dt;
      }
    }

    // 4. Spinning Carousel Surface Drag
    for (const c of carousels) {
      const dx = bx - c.cx;
      const dz = bz - c.cz;
      const dist = Math.hypot(dx, dz);
      if (dist <= c.radius - 0.08 && Math.abs(by - (c.topY + BALL_RADIUS)) <= 0.25) {
        // Tangential carry velocity from rotating disc
        const vxSurf = -c.angularSpeed * dz;
        const vzSurf = c.angularSpeed * dx;
        const grip = Math.min(1, dt * 1.9);
        ballBody.velocity.x += (vxSurf - ballBody.velocity.x) * grip * 0.45;
        ballBody.velocity.z += (vzSurf - ballBody.velocity.z) * grip * 0.45;
      }
    }

    // 5. Bounce Trampoline Pads
    if (bounceCooldown <= 0) {
      for (const bp of bouncePads) {
        const dist = Math.hypot(bx - bp.pos.x, bz - bp.pos.z);
        if (dist <= bp.radius + 0.05 && Math.abs(by - (bp.pos.y + BALL_RADIUS)) <= 0.48) {
          bounceCooldown = 0.45;
          bp.popTimer = 0.25;
          ballBody.velocity.set(bp.launchVx, bp.launchVy, bp.launchVz);
          callbacks.onBouncePad(new THREE.Vector3(bp.pos.x, bp.pos.y + 0.2, bp.pos.z));
          break;
        }
      }
    }
  }

  return {
    ballMesh,
    floorBodies,
    wallBodies,
    bumperRecords,
    stars,
    teePos,
    holePos,
    loadLevel,
    resetEntities,
    updateCourse,
    applyFieldMechanics,
  };
}
