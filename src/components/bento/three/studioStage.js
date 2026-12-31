import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Create a rounded rectangle THREE.Shape centered at (0, 0).
 */
export function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

/**
 * Build a crisp Apple-style studio reflection environment using Three.js RoomEnvironment
 * processed through PMREMGenerator. Caller must dispose the returned RenderTarget.
 */
export function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);

  roomEnv.dispose();
  pmrem.dispose();

  return envRT;
}

/**
 * Reusable procedural brushed-metal roughness map (fine directional micro-grain).
 */
export function createBrushedMetalRoughnessMap({
  width = 256,
  height = 256,
  base = 82,
  variance = 28,
  horizontal = true,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = `rgb(${base},${base},${base})`;
  ctx.fillRect(0, 0, width, height);

  const lines = horizontal ? height : width;
  for (let i = 0; i < lines; i++) {
    // Deterministic pseudo-random streak variation for realistic brushed aluminum/titanium
    const n1 = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = n1 - Math.floor(n1);
    const n2 = Math.sin(i * 3.17 + 1.4) * 0.5 + 0.5;
    const v = Math.max(24, Math.min(220, Math.round(base + (r1 - 0.5) * variance + (n2 - 0.5) * (variance * 0.45))));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    if (horizontal) {
      ctx.fillRect(0, i, width, 1);
    } else {
      ctx.fillRect(i, 0, 1, height);
    }
  }

  // Subtle cross-pass micro-speckle
  for (let s = 0; s < 140; s++) {
    const sx = ((s * 73) % width);
    const sy = ((s * 137) % height);
    const len = 18 + (s % 42);
    const v = Math.max(20, Math.min(230, base + ((s % 2 === 0 ? 1 : -1) * Math.round(variance * 0.6))));
    ctx.fillStyle = `rgba(${v},${v},${v},0.32)`;
    if (horizontal) {
      ctx.fillRect(sx, sy, len, 1);
    } else {
      ctx.fillRect(sx, sy, 1, len);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Reusable procedural PCB texture generator with copper trace routing, solder pads,
 * vias, and crisp silkscreen markings.
 */
export function createProceduralPcbTexture({
  width = 1024,
  height = 640,
  baseColor = '#14261E',
  traceColor = 'rgba(130, 210, 168, 0.14)',
  padColor = '#D4AF37',
  silkColor = 'rgba(236, 242, 248, 0.72)',
  title = 'RPi-EDGE',
  subtitle = 'REV 4.2 · 4-LAYER PCB',
  traceRows = 14,
  drawBorder = true,
  drawAntenna = false,
  pinLabelsTop = null,
  pinLabelsBottom = null,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Matte solder mask base
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle woven FR-4 fiberglass micro-texture
  ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
  for (let y = 0; y < height; y += 8) {
    ctx.fillRect(0, y, width, 1);
  }
  for (let x = 0; x < width; x += 8) {
    ctx.fillRect(x, 0, 1, height);
  }

  // Copper trace buses with 45-degree mitered bends
  ctx.strokeStyle = traceColor;
  ctx.lineWidth = Math.max(2, Math.round(width / 360));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const padMarginX = width * 0.1;
  const spanX = width * 0.8;
  for (let i = 0; i < traceRows; i++) {
    const x0 = padMarginX + (i / Math.max(traceRows - 1, 1)) * spanX;
    const jog = (i % 2 === 0 ? 1 : -1) * (width * 0.022);

    // Upper bus routing
    ctx.beginPath();
    ctx.moveTo(x0, height * 0.09);
    ctx.lineTo(x0, height * 0.24);
    ctx.lineTo(x0 + jog, height * 0.31);
    ctx.lineTo(x0 + jog, height * 0.44);
    ctx.stroke();

    // Lower bus routing
    ctx.beginPath();
    ctx.moveTo(x0, height * 0.91);
    ctx.lineTo(x0, height * 0.76);
    ctx.lineTo(x0 - jog, height * 0.69);
    ctx.lineTo(x0 - jog, height * 0.56);
    ctx.stroke();
  }

  // Horizontal differential pair traces across center
  for (let r = 0; r < 4; r++) {
    const y = height * (0.43 + r * 0.045);
    ctx.beginPath();
    ctx.moveTo(width * 0.14, y);
    ctx.lineTo(width * 0.38, y);
    ctx.lineTo(width * 0.43, y + (r % 2 === 0 ? 14 : -14));
    ctx.lineTo(width * 0.84, y + (r % 2 === 0 ? 14 : -14));
    ctx.stroke();
  }

  // Gold solder vias & test pads
  for (let i = 0; i < traceRows; i++) {
    const vx = padMarginX + (i / Math.max(traceRows - 1, 1)) * spanX + (i % 2 === 0 ? 12 : -12);
    const vyTop = height * 0.34 + (i % 3) * 14;
    const vyBot = height * 0.66 - (i % 3) * 14;

    [vyTop, vyBot].forEach((vy) => {
      ctx.fillStyle = padColor;
      ctx.beginPath();
      ctx.arc(vx, vy, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0B0D10';
      ctx.beginPath();
      ctx.arc(vx, vy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Optional PCB Wi-Fi meander antenna on left edge
  if (drawAntenna) {
    ctx.strokeStyle = '#C9A449';
    ctx.lineWidth = Math.max(5, Math.round(width / 170));
    ctx.lineCap = 'square';
    ctx.beginPath();
    const ax = width * 0.042;
    const aw = width * 0.045;
    const ay0 = height * 0.31;
    const step = height * 0.068;
    ctx.moveTo(ax + aw, ay0);
    for (let s = 0; s < 5; s++) {
      const y = ay0 + s * step;
      if (s % 2 === 0) {
        ctx.lineTo(ax, y);
        ctx.lineTo(ax, y + step);
      } else {
        ctx.lineTo(ax + aw, y);
        ctx.lineTo(ax + aw, y + step);
      }
    }
    ctx.stroke();
  }

  // Silkscreen border outline
  if (drawBorder) {
    ctx.strokeStyle = 'rgba(240, 244, 248, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, width - 36, height - 36);
  }

  // Silkscreen typography
  if (title) {
    ctx.fillStyle = silkColor;
    ctx.textAlign = 'left';
    ctx.font = `700 ${Math.round(height * 0.048)}px "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(title, width * 0.54, height * 0.26);
  }
  if (subtitle) {
    ctx.fillStyle = 'rgba(236, 242, 248, 0.46)';
    ctx.textAlign = 'left';
    ctx.font = `600 ${Math.round(height * 0.028)}px "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(subtitle, width * 0.54, height * 0.315);
  }

  // Component designator markings
  ctx.fillStyle = 'rgba(236, 242, 248, 0.42)';
  ctx.font = `600 ${Math.round(height * 0.024)}px "IBM Plex Mono", ui-monospace, monospace`;
  const designators = [
    ['U1', 0.26, 0.42],
    ['C12', 0.62, 0.72],
    ['R4', 0.74, 0.72],
    ['J1', 0.16, 0.18],
    ['PWR', 0.78, 0.78],
  ];
  designators.forEach(([txt, rx, ry]) => {
    ctx.fillText(txt, width * rx, height * ry);
  });

  // Optional pin rail labels
  if (pinLabelsTop && pinLabelsTop.length > 0) {
    ctx.font = `600 ${Math.round(height * 0.025)}px "IBM Plex Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(236, 242, 248, 0.58)';
    pinLabelsTop.forEach((lbl, idx) => {
      const px = width * 0.125 + (idx / Math.max(pinLabelsTop.length - 1, 1)) * (width * 0.75);
      ctx.fillText(lbl, px, height * 0.165);
    });
  }
  if (pinLabelsBottom && pinLabelsBottom.length > 0) {
    ctx.font = `600 ${Math.round(height * 0.025)}px "IBM Plex Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(236, 242, 248, 0.58)';
    pinLabelsBottom.forEach((lbl, idx) => {
      const px = width * 0.125 + (idx / Math.max(pinLabelsBottom.length - 1, 1)) * (width * 0.75);
      ctx.fillText(lbl, px, height * 0.865);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Create a soft radial contact shadow mesh to ground hardware rigs cleanly on the studio surface.
 */
export function createContactShadow({
  width = 3.2,
  depth = 2.0,
  y = -0.5,
  x = 0,
  z = 0,
  opacity = 0.28,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.38, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(0.72, 'rgba(0, 0, 0, 0.10)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.renderOrder = -1;
  mesh.userData.isContactShadow = true;
  mesh.userData.baseOpacity = opacity;

  return mesh;
}

/**
 * Initialize a standardized Apple-style 3-point studio Three.js stage for SystemsBento tiles.
 * Adapts seamlessly to SystemsBento Light (#F5F5F7) and Dark (#111113) backgrounds.
 */
export function initBentoStudioStage({
  container,
  isDark,
  fov = 32,
  cameraPosition = [0, 2.2, 5.6],
  lookAt = [0, 0, 0],
  shadowY = -0.85,
  floorRadius = 4.6,
}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  if (!renderer || !renderer.getContext()) {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.outline = 'none';
  renderer.domElement.setAttribute('aria-hidden', 'true');

  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const width = container.clientWidth || 640;
  const height = container.clientHeight || 300;
  const camera = new THREE.PerspectiveCamera(fov, width / Math.max(height, 1), 0.1, 60);

  const baseCamPos = new THREE.Vector3(...cameraPosition);
  const lookTarget = new THREE.Vector3(...lookAt);

  const getDefaultFraming = (w, h) => {
    const aspect = w / Math.max(h, 1);
    const zoomScale = aspect < 1.15 ? 1.38 : aspect < 1.55 ? 1.14 : 1.0;
    return {
      position: new THREE.Vector3(
        baseCamPos.x * zoomScale,
        baseCamPos.y * zoomScale,
        baseCamPos.z * zoomScale
      ),
      target: lookTarget.clone(),
      zoomScale,
    };
  };

  const updateCameraFraming = (w, h, applyToCamera = true) => {
    const aspect = w / Math.max(h, 1);
    camera.aspect = aspect;
    const framing = getDefaultFraming(w, h);
    if (applyToCamera) {
      camera.position.copy(framing.position);
      camera.lookAt(framing.target);
    }
    camera.updateProjectionMatrix();
    return framing;
  };

  updateCameraFraming(width, height);
  renderer.setSize(width, height, false);

  // 3-Point Apple Studio Lighting (soft key, cool rim, subtle ambient fill)
  const ambientFill = new THREE.HemisphereLight(0xffffff, 0xe5e7eb, 0.48);
  scene.add(ambientFill);

  const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.35);
  keyLight.position.set(-4.5, 6.8, 4.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 4;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xcfe4ff, 0.88);
  rimLight.position.set(5.2, 3.8, -4.6);
  scene.add(rimLight);

  // Ground shadow catcher
  const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.12 });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = shadowY;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  // Subtle matte studio sweep disc in dark mode
  const floorDiscMat = new THREE.MeshStandardMaterial({
    color: 0x16171b,
    roughness: 0.92,
    metalness: 0.04,
    transparent: true,
    opacity: 0,
  });
  const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(floorRadius, 48), floorDiscMat);
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = shadowY - 0.005;
  scene.add(floorDisc);

  // Build RoomEnvironment PMREM once per renderer (clean studio reflections)
  let currentEnvRT = createStudioEnvironment(renderer);
  scene.environment = currentEnvRT.texture;

  const applyTheme = (dark) => {
    scene.background = new THREE.Color(dark ? 0x111113 : 0xf5f5f7);
    scene.environmentIntensity = dark ? 0.82 : 0.72;

    if (dark) {
      ambientFill.color.setHex(0xdbe7ff);
      ambientFill.groundColor.setHex(0x111113);
      ambientFill.intensity = 0.38;
      keyLight.intensity = 1.28;
      rimLight.intensity = 1.05;
      shadowPlaneMat.opacity = 0.34;
      floorDiscMat.opacity = 0.3;
      renderer.toneMappingExposure = 1.0;
    } else {
      ambientFill.color.setHex(0xffffff);
      ambientFill.groundColor.setHex(0xe5e7eb);
      ambientFill.intensity = 0.52;
      keyLight.intensity = 1.32;
      rimLight.intensity = 0.72;
      shadowPlaneMat.opacity = 0.1;
      floorDiscMat.opacity = 0.0;
      renderer.toneMappingExposure = 0.96;
    }

    // Adapt contact shadow intensity to Light vs Dark studio sweep
    scene.traverse((obj) => {
      if (obj.userData && obj.userData.isContactShadow && obj.material) {
        const base = obj.userData.baseOpacity ?? 0.28;
        obj.material.opacity = dark ? Math.min(0.62, base * 1.65) : base;
      }
    });

    renderer.render(scene, camera);
  };

  applyTheme(isDark);

  const dispose = () => {
    if (currentEnvRT) {
      currentEnvRT.dispose();
      currentEnvRT = null;
    }
    scene.environment = null;

    scene.traverse((obj) => {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((mat) => {
          if (mat.map) mat.map.dispose();
          if (mat.emissiveMap) mat.emissiveMap.dispose();
          if (mat.roughnessMap) mat.roughnessMap.dispose();
          if (mat.metalnessMap) mat.metalnessMap.dispose();
          if (mat.normalMap) mat.normalMap.dispose();
          if (mat.alphaMap) mat.alphaMap.dispose();
          mat.dispose();
        });
      }
    });

    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    renderer,
    scene,
    camera,
    applyTheme,
    updateCameraFraming,
    dispose,
  };
}
