import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ShieldCheck } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import usePrefersReducedMotion from '../../../hooks/usePrefersReducedMotion';
import {
  createBrushedMetalRoughnessMap,
  createContactShadow,
  initBentoStudioStage,
} from './studioStage';
import { createPartInspector, tagInspectable } from './partInspector';
import PartInspectorOverlay from './PartInspectorOverlay';
import StageSkeleton from './StageSkeleton';

const SECURITY_PROXY_PARTS = {
  'caddy-ha': {
    id: 'caddy-ha',
    title: '2x Caddy HA Ingress',
    spec: 'Active-Active TLS · Failover',
    description:
      'Terminates HTTPS and distributes ingress across redundant nodes for zero-downtime operation.',
    focusPos: [-0.85, 1.35, 2.65],
    focusTarget: [-0.75, -0.15, -0.08],
  },
  'go-waf': {
    id: 'go-waf',
    title: 'Go WAF Shield',
    spec: 'RUDY & SSRF Mitigation',
    description:
      'Custom Go reverse proxy enforcing slow-POST timeouts and blocking internal SSRF targets before origin routing.',
    focusPos: [0.55, 1.35, 2.85],
    focusTarget: [0.55, -0.1, 0.08],
  },
  'origin-blade': {
    id: 'origin-blade',
    title: 'Origin lms-v2 Blade',
    spec: 'Protected Upstream',
    description:
      'Receives only sanitized, validated traffic while attack bursts are dropped at the WAF layer.',
    focusPos: [2.15, 1.25, 2.75],
    focusTarget: [2.18, -0.2, 0.3],
  },
};

function createNodeLabelTexture(title, subtitle, accentHex = '#2997FF') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181A1F';
  ctx.fillRect(0, 0, 512, 256);

  // Brushed aluminum hairline inset
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 232);

  // Top accent bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(36, 32, 92, 8);

  // Title
  ctx.fillStyle = '#F5F5F7';
  ctx.font = '700 44px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, 36, 126);

  // Subtitle in IBM Plex Mono
  ctx.fillStyle = '#A1A1A6';
  ctx.font = '600 28px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(subtitle, 36, 184);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Procedural hexagonal glass grid texture for the Go WAF shield barrier.
 */
function createHexShieldTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 512);

  // Subtle translucent glass tint
  const bgGrad = ctx.createRadialGradient(256, 256, 30, 256, 256, 260);
  bgGrad.addColorStop(0, 'rgba(110, 190, 255, 0.22)');
  bgGrad.addColorStop(0.75, 'rgba(41, 151, 255, 0.12)');
  bgGrad.addColorStop(1, 'rgba(41, 151, 255, 0.30)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Crisp hexagonal honeycomb lines
  const r = 28;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);

  ctx.strokeStyle = 'rgba(205, 236, 255, 0.72)';
  ctx.lineWidth = 2.2;

  for (let col = -1; col < 14; col++) {
    for (let row = -1; row < 12; row++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i;
        const hx = cx + r * Math.cos(angle);
        const hy = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Outer machined border
  ctx.strokeStyle = 'rgba(220, 240, 255, 0.85)';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 502);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const NODE_X = {
  traffic: -2.28,
  caddy: -0.76,
  waf: 0.76,
  origin: 2.28,
};

function buildPipelineScene() {
  const root = new THREE.Group();

  const brushedRoughness = createBrushedMetalRoughnessMap({ base: 78, variance: 30 });

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    roughness: 0.5,
    metalness: 0.28,
  });
  const wafChassisMat = new THREE.MeshStandardMaterial({
    color: 0x151922,
    roughness: 0.42,
    metalness: 0.36,
  });
  const brushedAlumMat = new THREE.MeshStandardMaterial({
    color: 0xc9ced6,
    roughness: 0.34,
    roughnessMap: brushedRoughness,
    metalness: 0.9,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x262a32,
    roughness: 0.4,
    roughnessMap: brushedRoughness,
    metalness: 0.8,
  });
  const ventSlotMat = new THREE.MeshStandardMaterial({
    color: 0x090a0d,
    roughness: 0.85,
    metalness: 0.1,
  });
  const accentBlueMat = new THREE.MeshStandardMaterial({
    color: 0x0071e3,
    emissive: 0x2997ff,
    emissiveIntensity: 0.42,
    roughness: 0.3,
    metalness: 0.55,
  });
  accentBlueMat.userData.skipInspectTint = true;
  const emeraldLedMat = new THREE.MeshStandardMaterial({
    color: 0x30d158,
    emissive: 0x30d158,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });
  emeraldLedMat.userData.skipInspectTint = true;
  const amberLedMat = new THREE.MeshStandardMaterial({
    color: 0xff9f0a,
    emissive: 0xff9f0a,
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });
  amberLedMat.userData.skipInspectTint = true;

  // Collect all perforated grille vent transforms into a single InstancedMesh for minimal draw calls
  const ventTransforms = [];

  /**
   * Build a miniature 1U rackmount hardware blade with brushed aluminum faceplate,
   * rack-ear mounting tabs, perforated intake vents, RJ45/SFP ports, and blinking LEDs.
   */
  const addBladeUnit = (parent, { w, h, d, yCenter, isWaf = false }) => {
    // Main rack chassis body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      isWaf ? wafChassisMat : chassisMat
    );
    body.position.y = yCenter;
    body.castShadow = true;
    body.receiveShadow = true;
    parent.add(body);

    // Brushed aluminum front faceplate (+Z face)
    const faceplate = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.02, h - 0.02, 0.03),
      brushedAlumMat
    );
    faceplate.position.set(0, yCenter, d / 2 + 0.01);
    faceplate.castShadow = true;
    parent.add(faceplate);

    // Left & right rack-mount ear flanges with screw heads
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.055, h * 0.86, 0.032), darkMetalMat);
      ear.position.set(side * (w / 2 + 0.025), yCenter, d / 2 + 0.01);
      parent.add(ear);

      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 10), brushedAlumMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(side * (w / 2 + 0.028), yCenter, d / 2 + 0.026);
      parent.add(screw);
    });

    // Perforated intake grille vents (left half of faceplate) — pushed to global InstancedMesh list
    const cols = 7;
    const rows = h > 0.42 ? 4 : 2;
    const parentX = parent.position.x;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const vx = parentX - w * 0.37 + c * 0.052;
        const vy = yCenter - ((rows - 1) * 0.048) / 2 + r * 0.048;
        const vz = d / 2 + 0.028;
        ventTransforms.push([vx, vy, vz]);
      }
    }

    // Miniature RJ45 + SFP ports (right half of faceplate)
    const portCount = isWaf ? 3 : 2;
    for (let p = 0; p < portCount; p++) {
      const px = 0.08 + p * 0.125;
      const cage = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.082, 0.032), darkMetalMat);
      cage.position.set(px, yCenter - 0.01, d / 2 + 0.022);
      parent.add(cage);

      const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.056, 0.02), ventSlotMat);
      cavity.position.set(px, yCenter - 0.012, d / 2 + 0.032);
      parent.add(cavity);

      // Tiny link (emerald) & activity (amber) port LEDs
      const linkLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.014), emeraldLedMat);
      linkLed.position.set(px - 0.026, yCenter + 0.042, d / 2 + 0.032);
      const actLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.014), amberLedMat);
      actLed.position.set(px + 0.026, yCenter + 0.042, d / 2 + 0.032);
      parent.add(linkLed, actLed);
    }

    // Accent trim bar on faceplate
    if (isWaf) {
      const wafStrip = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.024, 0.018), accentBlueMat);
      wafStrip.position.set(0, yCenter + h / 2 - 0.045, d / 2 + 0.024);
      parent.add(wafStrip);
    }
  };

  const makeNode = ({ x, w, h, d, title, sub, accent, isWaf = false, stacked = false, inspectId = null }) => {
    const group = new THREE.Group();
    if (inspectId) tagInspectable(group, inspectId);
    group.position.set(x, 0, 0);

    if (stacked) {
      // Twin stacked 1U Caddy HA blades
      const bladeH = h * 0.45;
      addBladeUnit(group, { w, h: bladeH, d, yCenter: -0.34 + bladeH / 2 });
      const divider = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.024, d + 0.03), brushedAlumMat);
      divider.position.y = -0.34 + h * 0.49;
      group.add(divider);
      addBladeUnit(group, { w, h: bladeH, d, yCenter: -0.34 + h * 0.53 + bladeH / 2 });
    } else {
      addBladeUnit(group, { w, h, d, yCenter: -0.34 + h / 2, isWaf });
    }

    // Crisp top identification plaque
    const labelTex = createNodeLabelTexture(title, sub, accent);
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTex,
      emissiveMap: labelTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.14,
    });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, 0.46), labelMat);
    plaque.position.set(0, -0.34 + h + 0.016, 0);
    plaque.rotation.x = -Math.PI / 2;
    group.add(plaque);

    const topRim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.02, 0.016, d + 0.02),
      isWaf ? accentBlueMat : brushedAlumMat
    );
    topRim.position.y = -0.34 + h;
    group.add(topRim);

    root.add(group);
    return group;
  };

  makeNode({
    x: NODE_X.traffic,
    w: 0.98,
    h: 0.52,
    d: 0.84,
    title: 'Traffic',
    sub: 'HTTPS TLS1.3',
    accent: '#30D158',
  });

  makeNode({
    x: NODE_X.caddy,
    w: 1.0,
    h: 0.72,
    d: 0.84,
    title: 'Caddy HA',
    sub: '2x Active 1U',
    accent: '#30D158',
    stacked: true,
    inspectId: 'caddy-ha',
  });

  makeNode({
    x: NODE_X.waf,
    w: 1.06,
    h: 0.84,
    d: 0.9,
    title: 'Go WAF',
    sub: 'RUDY / SSRF',
    accent: '#2997FF',
    isWaf: true,
    inspectId: 'go-waf',
  });

  makeNode({
    x: NODE_X.origin,
    w: 0.98,
    h: 0.56,
    d: 0.84,
    title: 'Origin',
    sub: 'lms-v2 OK',
    accent: '#30D158',
    inspectId: 'origin-blade',
  });

  // Single InstancedMesh for all perforated front intake grille vents
  const ventGeo = new THREE.BoxGeometry(0.032, 0.022, 0.012);
  const ventInst = new THREE.InstancedMesh(ventGeo, ventSlotMat, ventTransforms.length);
  const dummy = new THREE.Object3D();
  ventTransforms.forEach(([vx, vy, vz], idx) => {
    dummy.position.set(vx, vy, vz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    ventInst.setMatrixAt(idx, dummy.matrix);
  });
  root.add(ventInst);

  // Curved Cat6 / Fiber Patch Cables (TubeGeometry) connecting Traffic -> Caddy HA -> Go WAF -> Origin
  const cableSpecs = [
    // Traffic -> Caddy HA (Cat6 cyan + emerald)
    { fromX: NODE_X.traffic + 0.14, toX: NODE_X.caddy - 0.16, y0: -0.09, y1: -0.18, zArc: 0.68, color: 0x2997ff },
    { fromX: NODE_X.traffic + 0.27, toX: NODE_X.caddy - 0.04, y0: -0.09, y1: 0.16, zArc: 0.78, color: 0x30d158 },
    // Caddy HA -> Go WAF (Fiber aqua + Cat6 blue)
    { fromX: NODE_X.caddy + 0.12, toX: NODE_X.waf - 0.12, y0: 0.16, y1: 0.06, zArc: 0.74, color: 0x38bdf8 },
    { fromX: NODE_X.caddy + 0.24, toX: NODE_X.waf + 0.02, y0: -0.18, y1: -0.06, zArc: 0.84, color: 0x0071e3 },
    // Go WAF -> Origin (Clean emerald fiber patch)
    { fromX: NODE_X.waf + 0.22, toX: NODE_X.origin + 0.1, y0: 0.06, y1: -0.07, zArc: 0.72, color: 0x30d158 },
    { fromX: NODE_X.waf + 0.34, toX: NODE_X.origin + 0.22, y0: -0.06, y1: -0.07, zArc: 0.82, color: 0x34d399 },
  ];

  const bootGeo = new THREE.BoxGeometry(0.042, 0.042, 0.065);
  cableSpecs.forEach(({ fromX, toX, y0, y1, zArc, color }) => {
    const startZ = 0.44;
    const midX = (fromX + toX) * 0.5;
    const dipY = Math.min(y0, y1) - 0.12;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(fromX, y0, startZ),
      new THREE.Vector3(fromX + 0.08, dipY, zArc),
      new THREE.Vector3(midX, dipY - 0.04, zArc + 0.05),
      new THREE.Vector3(toX - 0.08, dipY, zArc),
      new THREE.Vector3(toX, y1, startZ),
    ]);
    const tubeMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.44,
      metalness: 0.14,
    });
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.015, 8, false), tubeMat);
    cable.castShadow = true;
    root.add(cable);

    // Molded RJ45/LC connector boots at both ends
    const b1 = new THREE.Mesh(bootGeo, darkMetalMat);
    b1.position.set(fromX, y0, startZ);
    const b2 = new THREE.Mesh(bootGeo, darkMetalMat);
    b2.position.set(toX, y1, startZ);
    root.add(b1, b2);
  });

  // Translucent Hexagonal Glass Shield Barrier in front of Go WAF blade
  const hexTex = createHexShieldTexture();
  const wafShieldMat = new THREE.MeshPhysicalMaterial({
    color: 0x2997ff,
    map: hexTex,
    emissive: 0x2997ff,
    emissiveMap: hexTex,
    emissiveIntensity: 0.36,
    roughness: 0.1,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  wafShieldMat.userData.skipInspectTint = true;

  const shieldPlane = tagInspectable(
    new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.04), wafShieldMat),
    'go-waf'
  );
  shieldPlane.rotation.y = -Math.PI / 2;
  shieldPlane.position.set(NODE_X.waf - 0.62, 0.12, 0);
  root.add(shieldPlane);

  // Subtle metallic frame around the hexagonal glass shield barrier
  const tempBorderPlane = new THREE.PlaneGeometry(0.98, 1.04);
  const shieldBorderGeo = new THREE.EdgesGeometry(tempBorderPlane);
  tempBorderPlane.dispose();
  const shieldBorderMat = new THREE.LineBasicMaterial({
    color: 0x2997ff,
    transparent: true,
    opacity: 0.72,
  });
  const shieldBorder = new THREE.LineSegments(shieldBorderGeo, shieldBorderMat);
  shieldBorder.rotation.y = -Math.PI / 2;
  shieldBorder.position.copy(shieldPlane.position);
  root.add(shieldBorder);

  // Impact ripple ring on the shield face (briefly expands when RUDY/SSRF packets shatter)
  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0xff5a52,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rippleRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.21, 32), rippleMat);
  rippleRing.rotation.y = -Math.PI / 2;
  rippleRing.position.set(NODE_X.waf - 0.632, 0.26, 0);
  root.add(rippleRing);

  // Legitimate Green Data Packets (always flowing smoothly through the pipeline)
  const legitGeo = new THREE.SphereGeometry(0.064, 16, 16);
  const legitMat = new THREE.MeshStandardMaterial({
    color: 0x30d158,
    emissive: 0x30d158,
    emissiveIntensity: 0.85,
    roughness: 0.18,
    metalness: 0.15,
  });

  const legitPackets = [];
  for (let i = 0; i < 5; i++) {
    const mesh = new THREE.Mesh(legitGeo, legitMat);
    mesh.castShadow = true;
    const startX = NODE_X.traffic + (i / 5) * (NODE_X.origin - NODE_X.traffic);
    mesh.position.set(startX, 0.08, i % 2 === 0 ? 0.12 : -0.12);
    root.add(mesh);
    legitPackets.push({
      mesh,
      x: startX,
      z: i % 2 === 0 ? 0.12 : -0.12,
      speed: 1.48,
    });
  }

  // Attack Packet Pool (up to 18 concurrent RUDY/SSRF packets)
  const attackGeo = new THREE.OctahedronGeometry(0.092, 0);
  const attackPool = [];
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xff3b30,
      emissive: 0xff3b30,
      emissiveIntensity: 0.88,
      roughness: 0.22,
      metalness: 0.2,
      transparent: true,
      opacity: 1,
    });
    const mesh = new THREE.Mesh(attackGeo, mat);
    mesh.visible = false;
    mesh.castShadow = true;
    root.add(mesh);
    attackPool.push({
      mesh,
      mat,
      state: 'idle', // 'idle' | 'incoming' | 'deflecting'
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
    });
  }

  root.rotation.y = -0.14;
  root.position.set(0, -0.05, 0);

  return {
    root,
    shieldPlane,
    wafShieldMat,
    shieldBorderMat,
    rippleRing,
    rippleMat,
    accentBlueMat,
    emeraldLedMat,
    amberLedMat,
    legitPackets,
    attackPool,
  };
}

export default function SecurityProxyStage3D({
  attackWave,
  shieldPulse,
  onPacketBlocked,
  onActiveMaliciousChange,
}) {
  const containerRef = useRef(null);
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);

  const themeRef = useRef(resolvedTheme);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const shieldPulseRef = useRef(shieldPulse);
  const callbacksRef = useRef({ onPacketBlocked, onActiveMaliciousChange });
  const controllerRef = useRef(null);
  const lastWaveIdRef = useRef(0);

  const handleCloseInspector = useCallback(() => {
    controllerRef.current?.resetInspector();
  }, []);

  useEffect(() => {
    callbacksRef.current = { onPacketBlocked, onActiveMaliciousChange };
  }, [onPacketBlocked, onActiveMaliciousChange]);

  useEffect(() => {
    themeRef.current = resolvedTheme;
    controllerRef.current?.applyTheme(resolvedTheme === 'dark');
  }, [resolvedTheme]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
    controllerRef.current?.syncLoop();
  }, [prefersReducedMotion]);

  useEffect(() => {
    shieldPulseRef.current = shieldPulse;
    controllerRef.current?.triggerFlash(shieldPulse ? 1 : 0);
  }, [shieldPulse]);

  useEffect(() => {
    if (attackWave && attackWave.id > lastWaveIdRef.current) {
      lastWaveIdRef.current = attackWave.id;
      controllerRef.current?.spawnAttackWave(attackWave.count);
    }
  }, [attackWave]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const stage = initBentoStudioStage({
      container,
      isDark: themeRef.current === 'dark',
      fov: 30,
      cameraPosition: [0.15, 2.35, 5.85],
      lookAt: [0, -0.05, 0],
      shadowY: -0.44,
      floorRadius: 4.8,
    });

    if (!stage) {
      setWebglFailed(true);
      return;
    }

    const { renderer, scene, camera, applyTheme, updateCameraFraming, dispose } = stage;

    const pipeline = buildPipelineScene();
    const pivot = new THREE.Group();
    pivot.add(pipeline.root);
    scene.add(pivot);

    // Soft radial contact shadows grounding all 4 rackmount blades
    Object.values(NODE_X).forEach((nx) => {
      const sh = createContactShadow({
        width: 1.45,
        depth: 1.35,
        x: nx * 0.98,
        y: -0.435,
        z: 0.04,
        opacity: 0.24,
      });
      scene.add(sh);
    });
    applyTheme(themeRef.current === 'dark');

    const state = {
      pointerX: 0,
      pointerY: 0,
      currentYaw: 0,
      currentPitch: 0,
      flashLevel: 0,
      rippleProgress: 1,
      isVisible: true,
      isPageVisible: !document.hidden,
      rafId: null,
    };

    const inspector = createPartInspector({
      domElement: renderer.domElement,
      scene,
      camera,
      rootObject: pipeline.root,
      parts: SECURITY_PROXY_PARTS,
      defaultCameraPos: [0.15, 2.35, 5.85],
      defaultLookAt: [0, -0.05, 0],
      reducedMotionRef,
      onSelectChange: (part) => setSelectedPart(part),
      onRequestRender: () => {
        if (reducedMotionRef.current || state.rafId === null) {
          renderer.render(scene, camera);
        }
      },
    });
    const initFraming = updateCameraFraming(
      container.clientWidth || 640,
      container.clientHeight || 300,
      false
    );
    inspector.setDefaultFraming(
      initFraming.position,
      initFraming.target,
      initFraming.zoomScale
    );

    const clock = new THREE.Clock();

    const cBlue = new THREE.Color(0x2997ff);
    const cRed = new THREE.Color(0xff3b30);
    const mixed = new THREE.Color();

    const applyShieldVisual = (flash) => {
      mixed.copy(cBlue).lerp(cRed, flash);
      pipeline.wafShieldMat.color.copy(mixed);
      pipeline.wafShieldMat.emissive.copy(mixed);
      pipeline.wafShieldMat.emissiveIntensity = 0.34 + flash * 0.85;
      pipeline.wafShieldMat.opacity = 0.42 + flash * 0.36;
      pipeline.shieldBorderMat.color.copy(mixed);
      pipeline.accentBlueMat.emissive.copy(mixed);

      // Subtle shield pulse scale on impact
      const pulseScale = 1 + flash * 0.045;
      pipeline.shieldPlane.scale.set(pulseScale, pulseScale, 1);

      // Expanding impact ripple ring
      if (state.rippleProgress < 1) {
        const s = 0.45 + state.rippleProgress * 2.15;
        pipeline.rippleRing.scale.set(s, s, 1);
        pipeline.rippleMat.opacity = (1 - state.rippleProgress) * 0.72;
      } else {
        pipeline.rippleMat.opacity = 0;
      }
    };

    const stopLoop = () => {
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    };

    const renderStatic = () => {
      pivot.position.y = 0;
      pivot.rotation.set(0.03, 0, 0);
      inspector.snapCameraToDesired();
      applyShieldVisual(shieldPulseRef.current ? 0.9 : 0);
      renderer.render(scene, camera);
    };

    const countIncoming = () =>
      pipeline.attackPool.filter((p) => p.state === 'incoming').length;

    const spawnAttackWave = (spawnCount) => {
      let spawned = 0;
      for (let i = 0; i < pipeline.attackPool.length && spawned < spawnCount; i++) {
        const p = pipeline.attackPool[i];
        if (p.state === 'idle') {
          p.state = 'incoming';
          p.mesh.visible = true;
          p.mesh.scale.setScalar(1);
          p.mat.opacity = 1;
          p.mesh.position.set(
            NODE_X.traffic - 0.15 - spawned * 0.34,
            0.34 + (spawned % 3) * 0.08,
            ((spawned % 3) - 1) * 0.16
          );
          p.vx = 2.65 + (spawned % 3) * 0.25;
          p.vy = 0;
          p.vz = 0;
          p.life = 1;
          spawned++;
        }
      }
      callbacksRef.current.onActiveMaliciousChange?.(countIncoming());
    };

    const animate = () => {
      if (reducedMotionRef.current || !state.isVisible || !state.isPageVisible) {
        state.rafId = null;
        return;
      }
      state.rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const focused = inspector.isFocused();

      // Gentle float & mouse-follow parallax (minimized when inspecting a part)
      pivot.position.y = Math.sin(t * 1.1) * (focused ? 0.007 : 0.025);
      const targetYaw = state.pointerX * (focused ? 0.03 : 0.13);
      const targetPitch = (focused ? 0.01 : 0.03) + state.pointerY * (focused ? 0.02 : 0.07);
      state.currentYaw += (targetYaw - state.currentYaw) * 0.07;
      state.currentPitch += (targetPitch - state.currentPitch) * 0.07;
      pivot.rotation.y = state.currentYaw;
      pivot.rotation.x = state.currentPitch;

      inspector.update(dt);

      // Move legitimate green packets continuously (0% downtime)
      for (let i = 0; i < pipeline.legitPackets.length; i++) {
        const lp = pipeline.legitPackets[i];
        lp.x += lp.speed * dt;
        if (lp.x > NODE_X.origin + 0.1) {
          lp.x = NODE_X.traffic - 0.1;
        }
        lp.mesh.position.set(lp.x, 0.08 + Math.sin(t * 3 + i) * 0.015, lp.z);
      }

      // Update red attack packets & physical deflection at hexagonal Go WAF shield
      const shieldX = NODE_X.waf - 0.64;
      let droppedNow = 0;
      let incomingCount = 0;

      for (let i = 0; i < pipeline.attackPool.length; i++) {
        const ap = pipeline.attackPool[i];
        if (ap.state === 'incoming') {
          ap.mesh.position.x += ap.vx * dt;
          ap.mesh.rotation.x += 3.2 * dt;
          ap.mesh.rotation.y += 4.1 * dt;

          if (ap.mesh.position.x >= shieldX) {
            ap.state = 'deflecting';
            ap.mesh.position.x = shieldX;
            ap.vx = -(1.4 + Math.random() * 1.1);
            ap.vy = 1.65 + Math.random() * 1.15;
            ap.vz = (Math.random() - 0.5) * 1.8;
            ap.life = 1;
            droppedNow++;
            state.flashLevel = 1;
            state.rippleProgress = 0;
            pipeline.rippleRing.position.set(
              shieldX - 0.012,
              ap.mesh.position.y,
              ap.mesh.position.z
            );
          } else {
            incomingCount++;
          }
        } else if (ap.state === 'deflecting') {
          ap.life -= dt * 2.3;
          ap.vy -= 4.2 * dt; // subtle gravity arc
          ap.mesh.position.x += ap.vx * dt;
          ap.mesh.position.y += ap.vy * dt;
          ap.mesh.position.z += ap.vz * dt;
          ap.mesh.rotation.x += 8 * dt;
          ap.mesh.rotation.z += 7 * dt;

          const s = Math.max(0.01, ap.life);
          ap.mesh.scale.setScalar(s);
          ap.mat.opacity = Math.max(0, ap.life);

          if (ap.life <= 0) {
            ap.state = 'idle';
            ap.mesh.visible = false;
          }
        }
      }

      if (droppedNow > 0) {
        callbacksRef.current.onPacketBlocked?.(droppedNow, incomingCount);
      }

      // Smoothly decay WAF shield flash & expand ripple
      if (state.flashLevel > 0) {
        state.flashLevel = Math.max(0, state.flashLevel - dt * 2.2);
      }
      if (state.rippleProgress < 1) {
        state.rippleProgress = Math.min(1, state.rippleProgress + dt * 2.8);
      }
      applyShieldVisual(state.flashLevel);

      pipeline.emeraldLedMat.emissiveIntensity = 0.72 + (Math.sin(t * 2.6) * 0.5 + 0.5) * 0.35;
      pipeline.amberLedMat.emissiveIntensity = Math.sin(t * 11.5) > 0.25 ? 1.05 : 0.2;

      renderer.render(scene, camera);
    };

    const syncLoop = () => {
      if (reducedMotionRef.current) {
        stopLoop();
        renderStatic();
        return;
      }
      if (state.isVisible && state.isPageVisible) {
        if (state.rafId === null) {
          clock.getDelta();
          state.rafId = requestAnimationFrame(animate);
        }
      } else {
        stopLoop();
      }
    };

    controllerRef.current = {
      applyTheme,
      resetInspector: () => inspector.reset(),
      syncLoop,
      spawnAttackWave,
      triggerFlash: (val) => {
        if (val > 0) {
          state.flashLevel = 1;
          state.rippleProgress = 0;
        }
        if (reducedMotionRef.current) renderStatic();
      },
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        state.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        state.pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }
    };
    const onPointerLeave = () => {
      state.pointerX = 0;
      state.pointerY = 0;
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let intersectionObserver = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          state.isVisible = entry ? entry.isIntersecting : true;
          syncLoop();
        },
        { rootMargin: '80px 0px', threshold: 0.01 }
      );
      intersectionObserver.observe(container);
    }

    const onVisibility = () => {
      state.isPageVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onContextLost = (e) => {
      e.preventDefault();
      stopLoop();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    let resizeObserver = null;
    const handleResize = () => {
      const nextW = container.clientWidth;
      const nextH = container.clientHeight;
      if (!nextW || !nextH) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(nextW, nextH, false);
      const nextFraming = updateCameraFraming(nextW, nextH, false);
      inspector.setDefaultFraming(
        nextFraming.position,
        nextFraming.target,
        nextFraming.zoomScale
      );
      renderer.render(scene, camera);
    };

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', handleResize, { passive: true });
    }

    syncLoop();

    return () => {
      controllerRef.current = null;
      stopLoop();
      inspector.dispose();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      if (intersectionObserver) intersectionObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener('resize', handleResize);
      dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <StageSkeleton
        icon={ShieldCheck}
        label="Sentinel Gateway 3D Pipeline (WebGL Unavailable)"
      />
    );
  }

  return (
    <div className="relative w-full h-[260px] sm:h-[300px] rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#111113] select-none">
      <div
        ref={containerRef}
        role="img"
        aria-label="Interactive 3D isometric security proxy pipeline from HTTPS Traffic through 2x Caddy HA and Go WAF Shield to Origin lms-v2"
        className="w-full h-full"
        style={{ touchAction: 'pan-y' }}
      />
      <PartInspectorOverlay
        selectedPart={selectedPart}
        onClose={handleCloseInspector}
      />
    </div>
  );
}
