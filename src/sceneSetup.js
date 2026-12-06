import * as THREE from 'three';

/**
 * Sets up the Three.js renderer, twilight sky dome, 3-point + local accent lighting,
 * and floating scenic diorama islands around the course.
 */
export function createEnvironment(container) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x14132b, 0.0115);

  const camera = new THREE.PerspectiveCamera(
    52,
    window.innerWidth / window.innerHeight,
    0.1,
    300
  );
  camera.position.set(0, 12, 22);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  // --- 1. Dual-Theme Sky Dome (Twilight Dusk In-Game / Deep Space on Menus) ---
  const skyGeo = new THREE.SphereGeometry(180, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(-22, 16, -24).normalize() },
      uSpaceMix: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      uniform vec3 uSunDir;
      uniform float uSpaceMix;
      uniform float uTime;

      float nebula(vec3 p) {
        float n = sin(p.x * 3.1 + p.z * 2.2) * cos(p.y * 4.2 - p.x * 1.9);
        n += 0.5 * sin(p.z * 6.4 - p.y * 5.1 + p.x * 2.7);
        n += 0.25 * cos(p.x * 11.3 + p.y * 9.8 - p.z * 7.4);
        return clamp(n * 0.45 + 0.5, 0.0, 1.0);
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, -0.3, 1.0);
        float neb = nebula(dir + vec3(uTime * 0.004, 0.0, 0.0));
        float neb2 = nebula(dir * 1.7 + vec3(1.4, -0.8, 2.1));

        // In-game Twilight Dusk palette + textured nebula clouds
        vec3 abyss = vec3(0.025, 0.035, 0.09);
        vec3 horizon = vec3(0.46, 0.20, 0.36);
        vec3 midSky = vec3(0.10, 0.11, 0.27);
        vec3 zenith = vec3(0.025, 0.04, 0.12);

        vec3 twilightCol = mix(abyss, horizon, smoothstep(-0.22, 0.04, h));
        twilightCol = mix(twilightCol, midSky, smoothstep(0.04, 0.30, h));
        twilightCol = mix(twilightCol, zenith, smoothstep(0.30, 0.85, h));

        // Subtle cosmic nebula wisps across twilight sky
        float bandT = exp(-pow((dir.y - 0.22 - dir.x * 0.18) * 3.8, 2.0));
        twilightCol += vec3(0.16, 0.09, 0.28) * smoothstep(0.38, 0.88, neb) * 0.55;
        twilightCol += vec3(0.08, 0.18, 0.36) * bandT * smoothstep(0.42, 0.9, neb2) * 0.6;

        float sunDot = max(dot(dir, uSunDir), 0.0);
        twilightCol += vec3(0.95, 0.48, 0.28) * pow(sunDot, 10.0) * 0.42;
        twilightCol += vec3(1.0, 0.82, 0.62) * smoothstep(0.9965, 0.9992, sunDot) * 1.25;

        // Main Menu Deep Space palette (zero pink, cosmic navy & cyan nebula)
        vec3 spAbyss = vec3(0.01, 0.015, 0.045);
        vec3 spHorizon = vec3(0.04, 0.08, 0.20);
        vec3 spNebula = vec3(0.06, 0.15, 0.32);
        vec3 spZenith = vec3(0.01, 0.02, 0.07);

        vec3 spaceCol = mix(spAbyss, spHorizon, smoothstep(-0.25, 0.05, h));
        spaceCol = mix(spaceCol, spNebula, smoothstep(0.02, 0.24, h) * 0.75);
        spaceCol = mix(spaceCol, spZenith, smoothstep(0.26, 0.85, h));
        float band = exp(-pow((dir.y - 0.18 - dir.x * 0.15) * 4.2, 2.0));
        spaceCol += vec3(0.06, 0.18, 0.36) * band * (0.45 + 0.65 * neb);
        spaceCol += vec3(0.05, 0.12, 0.26) * smoothstep(0.45, 0.92, neb2) * 0.5;
        spaceCol += vec3(0.75, 0.88, 1.0) * smoothstep(0.9968, 0.9993, sunDot) * 1.1;

        gl_FragColor = vec4(mix(twilightCol, spaceCol, uSpaceMix), 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // --- 2. Starfield ---
  const starCount = 650;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.05 + Math.random() * 0.95);
    const r = 130 + Math.random() * 28;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xeaf2ff,
    size: 0.65,
    transparent: true,
    opacity: 0.85,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // --- 2B. Space Props (Black Hole, Planets, Asteroids & Shooting Stars — Menu + In-Game) ---
  const spacePropsGroup = new THREE.Group();
  scene.add(spacePropsGroup);

  // Ringed Saturn-style planet in background
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 24, 20),
    new THREE.MeshStandardMaterial({
      color: 0x3b6ea5,
      emissive: 0x10284a,
      emissiveIntensity: 0.5,
      roughness: 0.7,
    })
  );
  planet.position.set(-42, 18, -46);
  spacePropsGroup.add(planet);

  const planetRing = new THREE.Mesh(
    new THREE.RingGeometry(7.2, 11.4, 48),
    new THREE.MeshBasicMaterial({
      color: 0x99d6ff,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      fog: false,
    })
  );
  planetRing.position.copy(planet.position);
  planetRing.rotation.set(Math.PI * 0.36, 0.25, -0.35);
  spacePropsGroup.add(planetRing);

  // Distant glowing ice moon
  const iceMoon = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.35,
      roughness: 0.8,
    })
  );
  iceMoon.position.set(-22, 24, 28);
  spacePropsGroup.add(iceMoon);

  // Spinning Black Hole with glowing swirling accretion disk
  const blackHoleGroup = new THREE.Group();
  blackHoleGroup.position.set(34, 17, -44);
  spacePropsGroup.add(blackHoleGroup);

  const eventHorizon = new THREE.Mesh(
    new THREE.SphereGeometry(3.6, 28, 24),
    new THREE.MeshBasicMaterial({ color: 0x010104, fog: false })
  );
  blackHoleGroup.add(eventHorizon);

  const photonRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.75, 0.13, 12, 48),
    new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  blackHoleGroup.add(photonRing);

  const accretionMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vPos;
      uniform float uTime;
      void main() {
        float r = length(vPos.xy);
        float t = clamp((r - 3.9) / 7.1, 0.0, 1.0);
        float ang = atan(vPos.y, vPos.x);
        float swirl = sin(ang * 4.0 - r * 1.4 + uTime * 3.2) * 0.5 + 0.5;
        float swirl2 = cos(ang * 7.0 - r * 2.1 + uTime * 4.8) * 0.5 + 0.5;

        vec3 innerCol = vec3(1.0, 0.78, 0.35);
        vec3 midCol = vec3(0.95, 0.36, 0.52);
        vec3 outerCol = vec3(0.24, 0.58, 1.0);

        vec3 col = mix(innerCol, midCol, smoothstep(0.0, 0.45, t));
        col = mix(col, outerCol, smoothstep(0.45, 1.0, t));

        float alpha = (1.0 - t) * smoothstep(0.0, 0.12, t) * (0.45 + 0.55 * swirl * 0.7 + 0.3 * swirl2);
        gl_FragColor = vec4(col, alpha * 0.92);
      }
    `,
  });
  const accretionDisk = new THREE.Mesh(
    new THREE.RingGeometry(3.9, 11.0, 64),
    accretionMat
  );
  accretionDisk.rotation.set(Math.PI * 0.38, -0.22, 0.25);
  blackHoleGroup.add(accretionDisk);

  // Subtle vertical gravitational lensing ring
  const lensHalo = new THREE.Mesh(
    new THREE.RingGeometry(3.85, 5.4, 48),
    new THREE.MeshBasicMaterial({
      color: 0xffb36b,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  blackHoleGroup.add(lensHalo);

  // Tumbling low-poly space asteroids around the distant void
  const asteroids = [];
  const asteroidGeo = new THREE.DodecahedronGeometry(1.0, 0);
  const asteroidMat = new THREE.MeshStandardMaterial({
    color: 0x3b3852,
    roughness: 0.92,
    flatShading: true,
  });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    const dist = 36 + (i % 4) * 7;
    const y = -6 + (i % 5) * 4.5;
    const mesh = new THREE.Mesh(asteroidGeo, asteroidMat);
    const s = 0.55 + (i % 3) * 0.42;
    mesh.scale.set(s * 1.2, s * 0.85, s);
    mesh.position.set(Math.cos(a) * dist, y, Math.sin(a) * dist - 10);
    spacePropsGroup.add(mesh);
    asteroids.push({
      mesh,
      baseY: y,
      phase: i * 1.1,
      rotX: 0.18 + (i % 3) * 0.12,
      rotY: 0.22 + (i % 4) * 0.09,
    });
  }

  // Shooting stars
  const shootingStarsGroup = new THREE.Group();
  scene.add(shootingStarsGroup);
  const shootingStars = [];
  const streakGeo = new THREE.CylinderGeometry(0.02, 0.14, 7.5, 6);
  streakGeo.rotateZ(Math.PI * 0.5);

  function resetShootingStar(s, initialDelay = 0) {
    s.timer = -initialDelay;
    s.duration = 0.85 + Math.random() * 0.6;
    const angle = Math.random() * Math.PI * 2;
    const dist = 62 + Math.random() * 26;
    s.start.set(
      Math.cos(angle) * dist,
      20 + Math.random() * 24,
      Math.sin(angle) * dist - 6
    );
    const tangentX = -Math.sin(angle);
    const tangentZ = Math.cos(angle);
    s.vel.set(
      tangentX * (38 + Math.random() * 20),
      -(16 + Math.random() * 10),
      tangentZ * (38 + Math.random() * 20)
    );
    s.mesh.visible = false;
  }

  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xdbf4ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const mesh = new THREE.Mesh(streakGeo, mat);
    shootingStarsGroup.add(mesh);
    const s = {
      mesh,
      mat,
      start: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      timer: 0,
      duration: 1,
    };
    resetShootingStar(s, i * 0.65);
    shootingStars.push(s);
  }

  // --- 3. Proper 3D Lighting Rig (No flat ambient!) ---
  // Cool sky fill + warm dark ground bounce
  const hemiLight = new THREE.HemisphereLight(0x7c8fff, 0x241720, 0.58);
  scene.add(hemiLight);

  // Low-angle dusk sun casting angled shadows across even the largest 1.21x course
  const sunLight = new THREE.DirectionalLight(0xffb585, 2.4);
  sunLight.position.set(-32, 34, -18);
  sunLight.target.position.set(1, 0, -8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 110;
  sunLight.shadow.camera.left = -36;
  sunLight.shadow.camera.right = 36;
  sunLight.shadow.camera.top = 42;
  sunLight.shadow.camera.bottom = -46;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Subtle cool rim light from opposite side for depth separation
  const rimLight = new THREE.DirectionalLight(0x639bff, 0.55);
  rimLight.position.set(18, 12, 18);
  scene.add(rimLight);

  // Hero Spotlight dynamically aimed at the active level's Cup / Goal Flag
  const cupSpot = new THREE.SpotLight(0xfff1c4, 58, 26, Math.PI * 0.2, 0.65, 1.3);
  cupSpot.position.set(2.5, 9.5, -21.2);
  cupSpot.target.position.set(2.5, 0.4, -21.2);
  cupSpot.castShadow = true;
  cupSpot.shadow.mapSize.set(1024, 1024);
  cupSpot.shadow.bias = -0.0004;
  scene.add(cupSpot);
  scene.add(cupSpot.target);

  // 4 Local PointLights dynamically positioned per level
  const accentLights = [];
  for (let i = 0; i < 4; i++) {
    const pt = new THREE.PointLight(0xffffff, 8, 14, 1.45);
    scene.add(pt);
    accentLights.push(pt);
  }
  const teeLight = accentLights[0];
  const windmillLight = accentLights[1];

  // --- 4. Floating Scenic Islands & Low-Poly Trees ---
  const islandGroup = new THREE.Group();
  const floatingIslands = [];

  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x3b334d,
    roughness: 0.9,
    flatShading: true,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x266d52,
    roughness: 0.85,
    flatShading: true,
  });
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a28,
    roughness: 0.9,
  });
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x1d755a,
    roughness: 0.78,
    flatShading: true,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x53f6ff,
    emissive: 0x1490b8,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    flatShading: true,
  });

  function spawnScenicIsland(x, y, z, scale, hasCrystal = false) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    // Underside inverted rock cone
    const rock = new THREE.Mesh(new THREE.ConeGeometry(2.4 * scale, 3.6 * scale, 7), rockMat);
    rock.rotation.x = Math.PI;
    rock.position.y = -1.8 * scale;
    rock.castShadow = true;
    rock.receiveShadow = true;
    g.add(rock);

    // Top grassy cap
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55 * scale, 2.3 * scale, 0.55 * scale, 7),
      mossMat
    );
    top.receiveShadow = true;
    top.castShadow = true;
    g.add(top);

    // Add 1-2 stylized pine trees
    const treeCount = scale > 1.0 ? 2 : 1;
    for (let i = 0; i < treeCount; i++) {
      const tx = (i === 0 ? -0.55 : 0.65) * scale;
      const tz = (i === 0 ? 0.35 : -0.45) * scale;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12 * scale, 0.16 * scale, 0.7 * scale, 6),
        trunkMat
      );
      trunk.position.set(tx, 0.55 * scale, tz);
      trunk.castShadow = true;
      g.add(trunk);

      const leaves1 = new THREE.Mesh(
        new THREE.ConeGeometry(0.75 * scale, 1.5 * scale, 6),
        foliageMat
      );
      leaves1.position.set(tx, 1.45 * scale, tz);
      leaves1.castShadow = true;
      g.add(leaves1);

      const leaves2 = new THREE.Mesh(
        new THREE.ConeGeometry(0.55 * scale, 1.15 * scale, 6),
        foliageMat
      );
      leaves2.position.set(tx, 2.1 * scale, tz);
      leaves2.castShadow = true;
      g.add(leaves2);
    }

    if (hasCrystal) {
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55 * scale, 0),
        crystalMat
      );
      crystal.scale.set(0.65, 1.7, 0.65);
      crystal.position.set(0.45 * scale, 0.9 * scale, 0.4 * scale);
      crystal.rotation.z = 0.18;
      g.add(crystal);
    }

    islandGroup.add(g);
    floatingIslands.push({
      group: g,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      speed: 0.45 + Math.random() * 0.4,
    });
  }

  // Framing islands placed safely outside all 5 course bounds
  spawnScenicIsland(-13.5, -1.2, 13.5, 1.25, true);
  spawnScenicIsland(14.5, -2.2, 12.5, 1.1, false);
  spawnScenicIsland(-17.5, 0.8, -5.5, 1.45, false);
  spawnScenicIsland(20.5, -1.0, -7.5, 1.35, true);
  spawnScenicIsland(-16.0, -0.2, -23.5, 1.5, true);
  spawnScenicIsland(21.5, 1.0, -26.0, 1.4, false);
  spawnScenicIsland(1.5, -2.5, -47.5, 1.75, true);
  spawnScenicIsland(-11.0, -4.0, 29.0, 1.1, false);

  scene.add(islandGroup);

  // --- 5. Ambient Floating Fireflies ---
  const fireflyCount = 80;
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const fireflySeeds = [];
  for (let i = 0; i < fireflyCount; i++) {
    const x = -12 + Math.random() * 28;
    const y = -1.5 + Math.random() * 7.5;
    const z = -26 + Math.random() * 44;
    fireflyPos[i * 3] = x;
    fireflyPos[i * 3 + 1] = y;
    fireflyPos[i * 3 + 2] = z;
    fireflySeeds.push({ x, y, z, phase: Math.random() * Math.PI * 2 });
  }
  const fireflyGeo = new THREE.BufferGeometry();
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflyMat = new THREE.PointsMaterial({
    color: 0xffe08a,
    size: 0.16,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
  scene.add(fireflies);

  function setShadowQuality(quality) {
    const size = quality === 'high' ? 2048 : 1024;
    if (sunLight.shadow.mapSize.width !== size) {
      sunLight.shadow.mapSize.set(size, size);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
  }

  function configureForLevel(levelDef) {
    const [hx, hy, hz] = levelDef.hole;
    cupSpot.position.set(hx, hy + 9.2, hz);
    cupSpot.target.position.set(hx, hy, hz);
    cupSpot.target.updateMatrixWorld();

    const lDefs = levelDef.lights || [];
    for (let i = 0; i < accentLights.length; i++) {
      const pt = accentLights[i];
      if (i < lDefs.length) {
        const d = lDefs[i];
        pt.position.set(...d.pos);
        pt.color.setHex(d.color);
        pt.intensity = d.intensity;
        pt.distance = d.distance;
        pt.baseIntensity = d.intensity;
        pt.visible = true;
      } else {
        pt.visible = false;
      }
    }
  }

  function setBackdropTheme(theme) {
    const isSpace = theme === 'space';
    skyMat.uniforms.uSpaceMix.value = isSpace ? 1.0 : 0.0;
    scene.fog.color.setHex(isSpace ? 0x050918 : 0x14132b);
    sunLight.color.setHex(isSpace ? 0xbad6ff : 0xffb585);
    sunLight.intensity = isSpace ? 2.15 : 2.4;
    hemiLight.color.setHex(isSpace ? 0x5c8aff : 0x7c8fff);
    hemiLight.groundColor.setHex(isSpace ? 0x090f24 : 0x241720);
    starMat.size = isSpace ? 0.96 : 0.84;
    starMat.opacity = isSpace ? 0.96 : 0.9;
    spacePropsGroup.visible = true;
    shootingStarsGroup.visible = true;
  }

  function updateEnvironment(elapsed, dt = 0.016) {
    skyMat.uniforms.uTime.value = elapsed;
    accretionMat.uniforms.uTime.value = elapsed;

    // Gentle bobbing for floating islands
    for (const item of floatingIslands) {
      item.group.position.y =
        item.baseY + Math.sin(elapsed * item.speed + item.phase) * 0.28;
    }

    // Billboard photon ring & lensing halo toward active camera
    photonRing.lookAt(camera.position);
    lensHalo.lookAt(camera.position);
    planet.rotation.y = elapsed * 0.06;

    // Tumbling space asteroids
    for (const a of asteroids) {
      a.mesh.rotation.x += a.rotX * dt;
      a.mesh.rotation.y += a.rotY * dt;
      a.mesh.position.y = a.baseY + Math.sin(elapsed * 0.4 + a.phase) * 0.45;
    }

    // Shooting stars across sky
    const xAxis = new THREE.Vector3(1, 0, 0);
    for (const s of shootingStars) {
      s.timer += dt;
      if (s.timer < 0) {
        s.mesh.visible = false;
        continue;
      }
      if (s.timer >= s.duration) {
        resetShootingStar(s, 0.35 + Math.random() * 1.2);
        continue;
      }
      const t = s.timer / s.duration;
      s.mesh.visible = true;
      s.mesh.position.copy(s.start).addScaledVector(s.vel, s.timer);
      s.mesh.quaternion.setFromUnitVectors(xAxis, s.vel.clone().normalize());
      s.mat.opacity = Math.sin(t * Math.PI) * 0.95;
    }

    // Subtle firefly drift
    const attr = fireflyGeo.getAttribute('position');
    for (let i = 0; i < fireflyCount; i++) {
      const s = fireflySeeds[i];
      attr.setXYZ(
        i,
        s.x + Math.sin(elapsed * 0.55 + s.phase) * 0.45,
        s.y + Math.sin(elapsed * 0.85 + s.phase * 1.3) * 0.32,
        s.z + Math.cos(elapsed * 0.48 + s.phase) * 0.45
      );
    }
    attr.needsUpdate = true;

    // Gentle flicker on local lights
    if (teeLight.visible) {
      teeLight.intensity = (teeLight.baseIntensity || 6.5) + Math.sin(elapsed * 5.2) * 0.55;
    }
    if (windmillLight.visible) {
      windmillLight.intensity =
        (windmillLight.baseIntensity || 7.5) + Math.cos(elapsed * 3.8) * 0.6;
    }
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  return {
    scene,
    camera,
    renderer,
    lights: { sunLight, cupSpot, accentLights },
    configureForLevel,
    setBackdropTheme,
    setShadowQuality,
    updateEnvironment,
    onResize,
  };
}
