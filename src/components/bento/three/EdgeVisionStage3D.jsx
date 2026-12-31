import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ScanLine } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import usePrefersReducedMotion from '../../../hooks/usePrefersReducedMotion';
import {
  createRoundedRectShape,
  createBrushedMetalRoughnessMap,
  createProceduralPcbTexture,
  createContactShadow,
  initBentoStudioStage,
} from './studioStage';
import { createPartInspector, tagInspectable } from './partInspector';
import PartInspectorOverlay from './PartInspectorOverlay';
import StageSkeleton from './StageSkeleton';

const EDGE_VISION_PARTS = {
  'rpi-board': {
    id: 'rpi-board',
    title: 'Raspberry Pi Edge Node',
    spec: 'ARM64 · ByteTrack + YOLO26s',
    description:
      'Processes live frames on-device for object detection, multi-object tracking, and VPS telemetry upload.',
    focusPos: [-1.45, 1.25, 2.75],
    focusTarget: [-1.85, -0.42, 0.12],
  },
  'csi-camera': {
    id: 'csi-camera',
    title: 'CSI Camera Rig',
    spec: '960px Stream · Multi-Element Optics',
    description:
      'Feeds low-latency optical streams directly over CSI into the vision pipeline and multi-cam NVR logic.',
    focusPos: [-0.25, 0.72, 2.15],
    focusTarget: [-0.95, 0.08, 0.02],
  },
  'yolo-display': {
    id: 'yolo-display',
    title: 'Inference Display Plane',
    spec: 'StreamLineCounter · Live HUD',
    description:
      'Visualizes bounding-box confidence, track IDs, and line-crossing counts in real time.',
    focusPos: [1.35, 0.38, 3.15],
    focusTarget: [1.22, 0.02, 0.06],
  },
};

/**
 * Procedural CSI flexible flat ribbon texture with conductor lines, blue stiffener tabs,
 * and gold contact fingers at both ends.
 */
function createCsiRibbonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Off-white FFC polyimide/polyester base
  ctx.fillStyle = '#E6E9EE';
  ctx.fillRect(0, 0, 512, 128);

  // 15 fine silver conductor tracks running lengthwise
  ctx.fillStyle = 'rgba(148, 158, 172, 0.42)';
  for (let i = 0; i < 15; i++) {
    const y = 10 + i * 7.5;
    ctx.fillRect(28, y, 456, 3);
  }

  // Blue stiffener tabs near both ends
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(22, 0, 44, 128);
  ctx.fillRect(446, 0, 44, 128);

  // Gold contact fingers at both latch ends
  ctx.fillStyle = '#D4AF37';
  for (let i = 0; i < 15; i++) {
    const y = 10 + i * 7.5;
    ctx.fillRect(0, y, 24, 4);
    ctx.fillRect(488, y, 24, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Build a flat wide ribbon BufferGeometry swept along a 3D CatmullRomCurve3.
 */
function createFlatRibbonGeometry(curve, segments = 32, width = 0.24) {
  const points = curve.getPoints(segments);
  const positions = [];
  const uvs = [];
  const indices = [];

  const up = new THREE.Vector3(0, 0, 1);
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getTangent(t, tangent).normalize();
    side.crossVectors(tangent, up);
    if (side.lengthSq() < 0.0001) {
      side.set(0, 0, 1);
    } else {
      side.normalize();
    }
    // Keep ribbon width aligned mainly along Z for clean Pi-to-Camera routing
    side.lerp(new THREE.Vector3(0, 0, 1), 0.72).normalize();

    const p = points[i];
    const hw = width * 0.5;
    positions.push(
      p.x - side.x * hw, p.y - side.y * hw, p.z - side.z * hw,
      p.x + side.x * hw, p.y + side.y * hw, p.z + side.z * hw
    );
    uvs.push(t, 0, t, 1);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildEdgeVisionRig() {
  const root = new THREE.Group();

  const brushedRoughness = createBrushedMetalRoughnessMap({ base: 78, variance: 30 });

  const piPcbTex = createProceduralPcbTexture({
    width: 1024,
    height: 680,
    baseColor: '#13281E',
    traceColor: 'rgba(130, 212, 168, 0.14)',
    padColor: '#D4AF37',
    silkColor: 'rgba(238, 244, 248, 0.76)',
    title: 'RPi-EDGE',
    subtitle: 'BCM2712 · 4GB · CSI-2',
    traceRows: 16,
  });

  const camPcbTex = createProceduralPcbTexture({
    width: 512,
    height: 512,
    baseColor: '#14171C',
    traceColor: 'rgba(160, 185, 210, 0.11)',
    padColor: '#D4AF37',
    silkColor: 'rgba(232, 238, 244, 0.65)',
    title: 'IMX708',
    subtitle: 'CSI CAM v3',
    traceRows: 8,
  });

  const piPcbBodyMat = new THREE.MeshStandardMaterial({
    color: 0x13281e,
    roughness: 0.56,
    metalness: 0.1,
  });
  const piPcbTopMat = new THREE.MeshStandardMaterial({
    map: piPcbTex,
    roughness: 0.52,
    metalness: 0.12,
  });
  const camPcbMat = new THREE.MeshStandardMaterial({
    map: camPcbTex,
    roughness: 0.54,
    metalness: 0.1,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xc9ced6,
    roughness: 0.34,
    roughnessMap: brushedRoughness,
    metalness: 0.9,
  });
  const darkAnodizedMat = new THREE.MeshStandardMaterial({
    color: 0x22252b,
    roughness: 0.38,
    roughnessMap: brushedRoughness,
    metalness: 0.84,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.22,
    metalness: 0.94,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc5a03c,
    roughness: 0.28,
    metalness: 0.88,
  });
  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x181a1e,
    roughness: 0.66,
    metalness: 0.06,
  });
  const usbBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1d6fe2,
    roughness: 0.45,
    metalness: 0.08,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0x8b6b4a,
    roughness: 0.45,
    metalness: 0.1,
  });

  const csiRibbonTex = createCsiRibbonTexture();
  const ribbonMat = new THREE.MeshStandardMaterial({
    map: csiRibbonTex,
    roughness: 0.48,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });

  // Recessed multi-element glass lens with subtle blue/violet anti-reflective coating glint
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091326,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.72,
    iridescenceIOR: 1.38,
    iridescenceThicknessRange: [180, 420],
  });
  const lensInnerElementMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b2956,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.25,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
  });

  const statusLedMat = new THREE.MeshStandardMaterial({
    color: 0x30d158,
    emissive: 0x30d158,
    emissiveIntensity: 0.85,
    roughness: 0.22,
  });
  statusLedMat.userData.skipInspectTint = true;
  const ethGreenLedMat = new THREE.MeshStandardMaterial({
    color: 0x30d158,
    emissive: 0x30d158,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  ethGreenLedMat.userData.skipInspectTint = true;
  const ethAmberLedMat = new THREE.MeshStandardMaterial({
    color: 0xff9f0a,
    emissive: 0xff9f0a,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  ethAmberLedMat.userData.skipInspectTint = true;

  // =========================================================================
  // 1. RASPBERRY PI SBC (Authentic silhouette, finned heatsink, full I/O)
  // =========================================================================
  const piGroup = tagInspectable(new THREE.Group(), 'rpi-board');
  piGroup.position.set(-1.95, -0.32, 0.12);
  piGroup.rotation.set(0.06, 0.34, 0);
  root.add(piGroup);

  const piW = 2.08;
  const piD = 1.4;
  const piH = 0.075;

  const piShape = createRoundedRectShape(piW, piD, 0.08);
  const piGeo = new THREE.ExtrudeGeometry(piShape, {
    depth: piH,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.009,
    bevelSegments: 2,
  });
  piGeo.rotateX(-Math.PI / 2);
  const piBoard = new THREE.Mesh(piGeo, piPcbBodyMat);
  piBoard.position.y = -piH / 2;
  piBoard.castShadow = true;
  piBoard.receiveShadow = true;
  piGroup.add(piBoard);

  // Top PCB copper trace & silkscreen surface
  const piSilkPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(piW - 0.05, piD - 0.05),
    piPcbTopMat
  );
  piSilkPlane.rotation.x = -Math.PI / 2;
  piSilkPlane.position.y = piH / 2 + 0.01;
  piSilkPlane.receiveShadow = true;
  piGroup.add(piSilkPlane);

  // 4 Corner brass mounting standoffs + gold pads + top screws
  const ringGeo = new THREE.TorusGeometry(0.05, 0.014, 10, 20);
  ringGeo.rotateX(Math.PI / 2);
  const standoffGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.16, 6);
  const screwGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.025, 14);
  [
    [-piW / 2 + 0.12, -piD / 2 + 0.12],
    [piW / 2 - 0.12, -piD / 2 + 0.12],
    [-piW / 2 + 0.12, piD / 2 - 0.12],
    [piW / 2 - 0.12, piD / 2 - 0.12],
  ].forEach(([cx, cz]) => {
    const ring = new THREE.Mesh(ringGeo, goldMat);
    ring.position.set(cx, piH / 2 + 0.011, cz);
    piGroup.add(ring);

    const standoff = new THREE.Mesh(standoffGeo, brassMat);
    standoff.position.set(cx, -piH / 2 - 0.08, cz);
    standoff.castShadow = true;
    piGroup.add(standoff);

    const screw = new THREE.Mesh(screwGeo, aluminumMat);
    screw.position.set(cx, piH / 2 + 0.022, cz);
    piGroup.add(screw);
  });

  // Finned anodized aluminum heatsink over the SoC (instanced fins)
  const hsBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.56), darkAnodizedMat);
  hsBase.position.set(-0.24, piH / 2 + 0.032, 0.06);
  hsBase.castShadow = true;
  hsBase.receiveShadow = true;
  piGroup.add(hsBase);

  const finCount = 9;
  const finGeo = new THREE.BoxGeometry(0.56, 0.135, 0.022);
  const finInst = new THREE.InstancedMesh(finGeo, darkAnodizedMat, finCount);
  finInst.castShadow = true;
  finInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let f = 0; f < finCount; f++) {
    const zOff = -0.24 + (f / (finCount - 1)) * 0.48;
    dummy.position.set(-0.24, piH / 2 + 0.115, 0.06 + zOff);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    finInst.setMatrixAt(f, dummy.matrix);
  }
  piGroup.add(finInst);

  // LPDDR4X RAM IC + Power Management IC
  const ram = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.045, 0.42), darkPlasticMat);
  ram.position.set(0.26, piH / 2 + 0.032, 0.06);
  ram.castShadow = true;
  piGroup.add(ram);

  const pmic = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.2), darkPlasticMat);
  pmic.position.set(-0.74, piH / 2 + 0.03, 0.18);
  piGroup.add(pmic);

  // RJ45 Ethernet cage with recessed cavity + tiny amber/green activity LEDs
  const ethGroup = new THREE.Group();
  ethGroup.position.set(piW / 2 - 0.15, piH / 2 + 0.155, -0.36);
  piGroup.add(ethGroup);

  const ethCage = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.29, 0.34), aluminumMat);
  ethCage.castShadow = true;
  ethGroup.add(ethCage);

  const ethCavity = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.24), darkPlasticMat);
  ethCavity.position.set(0.195, -0.01, 0);
  ethGroup.add(ethCavity);

  const ethGreenLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.032, 0.042), ethGreenLedMat);
  ethGreenLed.position.set(0.205, 0.11, -0.11);
  ethGroup.add(ethGreenLed);

  const ethAmberLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.032, 0.042), ethAmberLedMat);
  ethAmberLed.position.set(0.205, 0.11, 0.11);
  ethGroup.add(ethAmberLed);

  // Dual stacked silver USB-A cages (USB 3.0 blue + USB 2.0 black tongues)
  const buildUsbStack = (zPos, isUsb3) => {
    const uGroup = new THREE.Group();
    uGroup.position.set(piW / 2 - 0.15, piH / 2 + 0.165, zPos);
    piGroup.add(uGroup);

    const cage = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.31, 0.29), aluminumMat);
    cage.castShadow = true;
    uGroup.add(cage);

    const slotGeo = new THREE.BoxGeometry(0.035, 0.1, 0.23);
    const topSlot = new THREE.Mesh(slotGeo, darkPlasticMat);
    topSlot.position.set(0.178, 0.068, 0);
    const botSlot = new THREE.Mesh(slotGeo, darkPlasticMat);
    botSlot.position.set(0.178, -0.068, 0);
    uGroup.add(topSlot, botSlot);

    const tongueMat = isUsb3 ? usbBlueMat : darkPlasticMat;
    const tongueGeo = new THREE.BoxGeometry(0.04, 0.024, 0.19);
    const t1 = new THREE.Mesh(tongueGeo, tongueMat);
    t1.position.set(0.182, 0.082, 0);
    const t2 = new THREE.Mesh(tongueGeo, tongueMat);
    t2.position.set(0.182, -0.054, 0);
    uGroup.add(t1, t2);
  };
  buildUsbStack(0.03, true);
  buildUsbStack(0.39, false);

  // Front-edge USB-C power port + dual micro-HDMI ports
  const usbcPort = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.16), aluminumMat);
  usbcPort.position.set(-0.64, piH / 2 + 0.05, piD / 2 - 0.05);
  usbcPort.castShadow = true;
  piGroup.add(usbcPort);

  const usbcHole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.03), darkPlasticMat);
  usbcHole.position.set(-0.64, piH / 2 + 0.05, piD / 2 + 0.022);
  piGroup.add(usbcHole);

  [-0.24, 0.06].forEach((hx) => {
    const hdmi = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.075, 0.14), aluminumMat);
    hdmi.position.set(hx, piH / 2 + 0.044, piD / 2 - 0.045);
    hdmi.castShadow = true;
    piGroup.add(hdmi);

    const hdmiHole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.038, 0.03), darkPlasticMat);
    hdmiHole.position.set(hx, piH / 2 + 0.044, piD / 2 + 0.018);
    piGroup.add(hdmiHole);
  });

  // 2x20 Dual-Row Gold GPIO Header (instanced pins + gold pads)
  const gpioShroud = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.145), darkPlasticMat);
  gpioShroud.position.set(-0.2, piH / 2 + 0.042, -piD / 2 + 0.14);
  piGroup.add(gpioShroud);

  const pinGeo = new THREE.BoxGeometry(0.019, 0.21, 0.019);
  const pinInst = new THREE.InstancedMesh(pinGeo, goldMat, 40);
  const padGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.01, 8);
  const padInst = new THREE.InstancedMesh(padGeo, goldMat, 40);
  let idx = 0;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 20; col++) {
      const px = -0.745 + col * 0.0574;
      const pz = -piD / 2 + 0.11 + row * 0.06;
      dummy.position.set(px, piH / 2 + 0.115, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pinInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(px, piH / 2 + 0.014, pz);
      dummy.updateMatrix();
      padInst.setMatrixAt(idx, dummy.matrix);
      idx++;
    }
  }
  piGroup.add(pinInst, padInst);

  // Instanced SMD resistors/capacitors across Pi PCB
  const smdCoords = [
    [-0.68, -0.22], [-0.58, -0.22], [-0.72, 0.42], [-0.46, 0.44],
    [0.08, 0.42], [0.22, 0.42], [0.34, 0.42], [0.46, 0.34],
    [0.14, -0.28], [0.26, -0.28], [0.44, -0.42], [-0.04, -0.34],
  ];
  const smdGeo = new THREE.BoxGeometry(0.055, 0.024, 0.03);
  const smdInst = new THREE.InstancedMesh(smdGeo, ceramicMat, smdCoords.length);
  smdCoords.forEach(([sx, sz], i) => {
    dummy.position.set(sx, piH / 2 + 0.022, sz);
    dummy.rotation.set(0, i % 2 === 0 ? 0 : Math.PI / 2, 0);
    dummy.updateMatrix();
    smdInst.setMatrixAt(i, dummy.matrix);
  });
  piGroup.add(smdInst);

  // CSI Latch Connector on Pi board (white body + dark hinged locking clip)
  const csiBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.085, 0.36), aluminumMat);
  csiBody.position.set(0.47, piH / 2 + 0.05, -0.14);
  piGroup.add(csiBody);

  const csiLatch = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.032, 0.38), darkPlasticMat);
  csiLatch.position.set(0.47, piH / 2 + 0.098, -0.14);
  piGroup.add(csiLatch);

  // Pi status LED
  const piLed = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.045), statusLedMat);
  piLed.position.set(-0.84, piH / 2 + 0.024, 0.46);
  piGroup.add(piLed);

  // =========================================================================
  // 2. CAMERA MODULE v3 + CSI RIBBON + MULTI-ELEMENT AR LENS
  // =========================================================================
  const camMount = tagInspectable(new THREE.Group(), 'csi-camera');
  camMount.position.set(-1.02, 0.34, 0.04);
  camMount.rotation.set(0, -0.18, 0);
  root.add(camMount);

  // Sleek anodized stand arm from base to camera
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.055, 24), darkAnodizedMat);
  standBase.position.set(0, -0.82, 0);
  standBase.castShadow = true;
  camMount.add(standBase);

  const standCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.07, 16), aluminumMat);
  standCollar.position.set(0, -0.76, 0);
  camMount.add(standCollar);

  const standPost = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.78, 16), aluminumMat);
  standPost.position.set(0, -0.39, 0);
  standPost.castShadow = true;
  camMount.add(standPost);

  // Camera PCB Carrier Board (beveled rounded square)
  const camBoardGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.58, 0.58, 0.05), {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  camBoardGeo.rotateY(Math.PI / 2);
  const camBoard = new THREE.Mesh(camBoardGeo, camPcbMat);
  camBoard.position.x = -0.035;
  camBoard.castShadow = true;
  camMount.add(camBoard);

  // 4 Gold mounting holes on Camera PCB
  const camHoleGeo = new THREE.TorusGeometry(0.032, 0.009, 8, 16);
  camHoleGeo.rotateY(Math.PI / 2);
  [
    [-0.22, -0.22],
    [0.22, -0.22],
    [-0.22, 0.22],
    [0.22, 0.22],
  ].forEach(([cy, cz]) => {
    const h = new THREE.Mesh(camHoleGeo, goldMat);
    h.position.set(0.042, cy, cz);
    camMount.add(h);
  });

  // Camera-side CSI latch connector at bottom rear of Camera PCB
  const camCsiConnector = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.3), darkPlasticMat);
  camCsiConnector.position.set(-0.06, -0.2, 0);
  camMount.add(camCsiConnector);

  // Anodized lens mount + threaded focus ring + recessed multi-element AR glass lens
  const lensBase = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.34), darkAnodizedMat);
  lensBase.position.set(0.095, 0, 0);
  lensBase.castShadow = true;
  camMount.add(lensBase);

  const lensBarrelOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.13, 28), darkAnodizedMat);
  lensBarrelOuter.rotation.z = -Math.PI / 2;
  lensBarrelOuter.position.set(0.2, 0, 0);
  lensBarrelOuter.castShadow = true;
  camMount.add(lensBarrelOuter);

  // Machined anodized silver accent focus ring
  const focusRing = new THREE.Mesh(new THREE.CylinderGeometry(0.146, 0.146, 0.028, 28), aluminumMat);
  focusRing.rotation.z = -Math.PI / 2;
  focusRing.position.set(0.22, 0, 0);
  camMount.add(focusRing);

  // Recessed front bezel lip
  const lensLip = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.015, 12, 28), darkAnodizedMat);
  lensLip.rotation.y = Math.PI / 2;
  lensLip.position.set(0.27, 0, 0);
  camMount.add(lensLip);

  // Recessed inner optical element
  const lensInner = new THREE.Mesh(new THREE.SphereGeometry(0.092, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), lensInnerElementMat);
  lensInner.rotation.z = -Math.PI / 2;
  lensInner.position.set(0.21, 0, 0);
  camMount.add(lensInner);

  // Front AR-coated curved glass meniscus
  const lensGlass = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), lensGlassMat);
  lensGlass.rotation.z = -Math.PI / 2;
  lensGlass.position.set(0.23, 0, 0);
  camMount.add(lensGlass);

  // Camera active LED
  const camLed = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.044, 0.044), statusLedMat);
  camLed.position.set(0.055, 0.2, 0.17);
  camMount.add(camLed);

  // Curved flexible CSI Ribbon Cable (flat wide strip with gold contact fingers)
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.45, -0.22, -0.02),
    new THREE.Vector3(-1.38, -0.02, -0.14),
    new THREE.Vector3(-1.24, 0.12, -0.07),
    new THREE.Vector3(-1.08, 0.14, 0.03),
  ]);
  const ribbonGeo = createFlatRibbonGeometry(ribbonCurve, 32, 0.26);
  const ribbonMesh = tagInspectable(new THREE.Mesh(ribbonGeo, ribbonMat), 'csi-camera');
  ribbonMesh.castShadow = true;
  root.add(ribbonMesh);

  // =========================================================================
  // 3. FLOATING 3D DETECTION DISPLAY (1024x640) + VOLUMETRIC FRUSTUM CONE
  // =========================================================================
  const planeW = 2.98;
  const planeH = 1.66;

  const screenGroup = tagInspectable(new THREE.Group(), 'yolo-display');
  screenGroup.position.set(1.22, 0.22, 0.06);
  screenGroup.rotation.set(0.02, -0.2, 0);
  root.add(screenGroup);

  // Razor-thin anodized aluminum outer chassis
  const bezelShape = createRoundedRectShape(planeW + 0.08, planeH + 0.08, 0.06);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  const bezelFrame = new THREE.Mesh(bezelGeo, aluminumMat);
  bezelFrame.position.z = -0.021;
  bezelFrame.castShadow = true;
  bezelFrame.receiveShadow = true;
  screenGroup.add(bezelFrame);

  // Dark inner recess rim
  const innerRim = new THREE.Mesh(
    new THREE.BoxGeometry(planeW + 0.03, planeH + 0.03, 0.03),
    darkAnodizedMat
  );
  innerRim.position.z = 0.018;
  screenGroup.add(innerRim);

  // High-resolution 1024x640 Live YOLO CanvasTexture
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 1024;
  texCanvas.height = 640;
  const texCtx = texCanvas.getContext('2d');
  const screenTexture = new THREE.CanvasTexture(texCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = 4;

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissiveMap: screenTexture,
    emissive: 0xffffff,
    emissiveIntensity: 0.8,
    roughness: 0.16,
    metalness: 0.04,
  });

  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), screenMat);
  screenMesh.position.z = 0.035;
  screenGroup.add(screenMesh);

  // Glass cover sheen layer catching RoomEnvironment highlights
  const displayGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
  });
  const displayGlass = new THREE.Mesh(new THREE.PlaneGeometry(planeW + 0.015, planeH + 0.015), displayGlassMat);
  displayGlass.position.z = 0.038;
  screenGroup.add(displayGlass);

  // Compute frustum corners in root space from lens tip to screen corners
  root.updateMatrixWorld(true);
  const lensOrigin = new THREE.Vector3(0.28, 0, 0);
  camMount.localToWorld(lensOrigin);

  const halfW = planeW / 2;
  const halfH = planeH / 2;
  const cornersLocal = [
    new THREE.Vector3(-halfW, halfH, 0.034),
    new THREE.Vector3(halfW, halfH, 0.034),
    new THREE.Vector3(halfW, -halfH, 0.034),
    new THREE.Vector3(-halfW, -halfH, 0.034),
  ];

  const worldCorners = cornersLocal.map((c) => {
    const wc = c.clone();
    screenGroup.localToWorld(wc);
    return wc;
  });

  // Crisp frustum wireframe edges
  const frustumPositions = [];
  worldCorners.forEach((wc) => {
    frustumPositions.push(
      lensOrigin.x, lensOrigin.y, lensOrigin.z,
      wc.x, wc.y, wc.z
    );
  });
  const frustumGeo = new THREE.BufferGeometry();
  frustumGeo.setAttribute('position', new THREE.Float32BufferAttribute(frustumPositions, 3));
  const frustumMat = new THREE.LineBasicMaterial({
    color: 0x2997ff,
    transparent: true,
    opacity: 0.34,
  });
  const frustumLines = new THREE.LineSegments(frustumGeo, frustumMat);
  root.add(frustumLines);

  // Subtle translucent volumetric light-cone (AdditiveBlending, low opacity) inside frustum
  const conePositions = new Float32Array([
    // Top face
    lensOrigin.x, lensOrigin.y, lensOrigin.z, worldCorners[0].x, worldCorners[0].y, worldCorners[0].z, worldCorners[1].x, worldCorners[1].y, worldCorners[1].z,
    // Right face
    lensOrigin.x, lensOrigin.y, lensOrigin.z, worldCorners[1].x, worldCorners[1].y, worldCorners[1].z, worldCorners[2].x, worldCorners[2].y, worldCorners[2].z,
    // Bottom face
    lensOrigin.x, lensOrigin.y, lensOrigin.z, worldCorners[2].x, worldCorners[2].y, worldCorners[2].z, worldCorners[3].x, worldCorners[3].y, worldCorners[3].z,
    // Left face
    lensOrigin.x, lensOrigin.y, lensOrigin.z, worldCorners[3].x, worldCorners[3].y, worldCorners[3].z, worldCorners[0].x, worldCorners[0].y, worldCorners[0].z,
  ]);
  const coneGeo = new THREE.BufferGeometry();
  coneGeo.setAttribute('position', new THREE.BufferAttribute(conePositions, 3));
  coneGeo.computeVertexNormals();

  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x2997ff,
    transparent: true,
    opacity: 0.055,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const volumetricCone = new THREE.Mesh(coneGeo, coneMat);
  root.add(volumetricCone);

  root.position.set(0.05, -0.05, 0);

  return {
    root,
    texCanvas,
    texCtx,
    screenTexture,
    statusLedMat,
    ethGreenLedMat,
    ethAmberLedMat,
    frustumMat,
    coneMat,
  };
}

export default function EdgeVisionStage3D({
  mode,
  paused,
  count,
  onCountIncrement,
  onDetectionsChange,
}) {
  const containerRef = useRef(null);
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);

  const themeRef = useRef(resolvedTheme);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const modeRef = useRef(mode);
  const pausedRef = useRef(paused);
  const countRef = useRef(count);
  const callbacksRef = useRef({ onCountIncrement, onDetectionsChange });
  const controllerRef = useRef(null);

  const handleCloseInspector = useCallback(() => {
    controllerRef.current?.resetInspector();
  }, []);

  // Persistent simulation state across pause/resume & mode toggles
  const fryListRef = useRef(null);
  const camTargetsRef = useRef(null);
  const lineFlashRef = useRef(0);
  const frameTickRef = useRef(0);

  useEffect(() => {
    callbacksRef.current = { onCountIncrement, onDetectionsChange };
  }, [onCountIncrement, onDetectionsChange]);

  useEffect(() => {
    countRef.current = count;
  }, [count]);

  useEffect(() => {
    themeRef.current = resolvedTheme;
    controllerRef.current?.applyTheme(resolvedTheme === 'dark');
  }, [resolvedTheme]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
    controllerRef.current?.syncLoop();
  }, [prefersReducedMotion]);

  useEffect(() => {
    modeRef.current = mode;
    controllerRef.current?.renderOnce();
  }, [mode]);

  useEffect(() => {
    pausedRef.current = paused;
    controllerRef.current?.syncLoop();
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const stage = initBentoStudioStage({
      container,
      isDark: themeRef.current === 'dark',
      fov: 30,
      cameraPosition: [0.1, 1.45, 5.45],
      lookAt: [0.08, 0.05, 0],
      shadowY: -0.58,
      floorRadius: 4.5,
    });

    if (!stage) {
      setWebglFailed(true);
      return;
    }

    const { renderer, scene, camera, applyTheme, updateCameraFraming, dispose } = stage;

    const rig = buildEdgeVisionRig();
    const pivot = new THREE.Group();
    pivot.add(rig.root);
    scene.add(pivot);

    // Soft radial contact shadows grounding Pi, Camera stand, and Detection Display
    const piShadow = createContactShadow({ width: 2.6, depth: 1.9, x: -1.9, y: -0.575, z: 0.12, opacity: 0.28 });
    const camShadow = createContactShadow({ width: 1.0, depth: 1.0, x: -0.97, y: -0.575, z: 0.04, opacity: 0.24 });
    const screenShadow = createContactShadow({ width: 3.1, depth: 1.0, x: 1.27, y: -0.575, z: 0.06, opacity: 0.2 });
    scene.add(piShadow, camShadow, screenShadow);

    const W = rig.texCanvas.width; // 1024
    const H = rig.texCanvas.height; // 640
    const ctx = rig.texCtx;
    const lineXRatio = 0.56;

    const spawnFry = (xOverride) => ({
      id: Math.floor(100 + Math.random() * 899),
      x: xOverride !== undefined ? xOverride : -64 - Math.random() * 128,
      y: 98 + Math.random() * (H - 196),
      vx: 2.25 + Math.random() * 2.35,
      vy: (Math.random() - 0.5) * 0.55,
      w: 48 + Math.random() * 22,
      h: 28 + Math.random() * 12,
      conf: (0.89 + Math.random() * 0.09).toFixed(2),
      counted: false,
      flash: 0,
      phase: Math.random() * Math.PI * 2,
    });

    if (!fryListRef.current) {
      const seeded = Array.from({ length: 11 }, (_, i) =>
        spawnFry((i / 11) * (W + 108) - 54)
      );
      seeded.forEach((f) => {
        if (f.x > W * lineXRatio) f.counted = true;
      });
      fryListRef.current = seeded;
    }

    if (!camTargetsRef.current) {
      camTargetsRef.current = [
        { cam: 0, x: 0.25, y: 0.58, vx: 0.0022, label: 'SAFE 0.96', safe: true },
        { cam: 1, x: 0.65, y: 0.52, vx: -0.0018, label: 'PERSON 0.93', safe: false },
        { cam: 2, x: 0.45, y: 0.62, vx: 0.0014, label: 'SAFE 0.94', safe: true },
        { cam: 3, x: 0.35, y: 0.54, vx: 0.0026, label: 'PTZ 0.91', safe: false },
      ];
    }

    const drawFryTexture = (tSec, stepSim) => {
      const fryList = fryListRef.current;
      const lineX = W * lineXRatio;

      ctx.fillStyle = '#0A0A0C';
      ctx.fillRect(0, 0, W, H);

      // Crisp calibration grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 1.5;
      for (let gx = 64; gx < W; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 64; gy < H; gy += 64) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // StreamLineCounter zone
      ctx.fillStyle =
        lineFlashRef.current > 0
          ? `rgba(41, 151, 255, ${0.16 + lineFlashRef.current * 0.18})`
          : 'rgba(41, 151, 255, 0.08)';
      ctx.fillRect(lineX - 16, 0, 32, H);

      ctx.strokeStyle = lineFlashRef.current > 0 ? '#7CC4FF' : '#2997FF';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(lineX, 24);
      ctx.lineTo(lineX, H - 24);
      ctx.stroke();

      if (stepSim && lineFlashRef.current > 0) {
        lineFlashRef.current = Math.max(0, lineFlashRef.current - 0.06);
      }

      let visibleCount = 0;

      for (let i = 0; i < fryList.length; i++) {
        const f = fryList[i];
        if (stepSim) {
          f.x += f.vx;
          f.y += Math.sin(tSec * 4 + f.phase) * 0.6 + f.vy;
          if (f.y < 88) f.y = 88;
          if (f.y > H - 88) f.y = H - 88;

          if (!f.counted && f.x >= lineX) {
            f.counted = true;
            f.flash = 1;
            lineFlashRef.current = 1;
            countRef.current += 1;
            callbacksRef.current.onCountIncrement?.();
          }

          if (f.x > W + 70) {
            fryList[i] = spawnFry(-52 - Math.random() * 80);
            continue;
          }
          if (f.flash > 0) f.flash = Math.max(0, f.flash - 0.04);
        }

        if (f.x > -24 && f.x < W + 24) visibleCount++;

        ctx.save();
        ctx.translate(f.x, f.y);
        const tailWag = stepSim ? Math.sin(tSec * 14 + f.phase) * 4.5 : 0;

        ctx.fillStyle = f.counted ? 'rgba(186, 230, 253, 0.94)' : 'rgba(245, 245, 247, 0.88)';
        ctx.beginPath();
        ctx.ellipse(4, 0, f.w * 0.36, f.h * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-f.w * 0.22, 0);
        ctx.lineTo(-f.w * 0.44, -7 + tailWag);
        ctx.lineTo(-f.w * 0.44, 7 + tailWag);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        const bx = f.x - f.w * 0.55;
        const by = f.y - f.h * 0.65;
        const bw = f.w * 1.1;
        const bh = f.h * 1.3;

        ctx.strokeStyle = f.flash > 0 ? '#7CC4FF' : f.counted ? '#2997FF' : '#0071E3';
        ctx.lineWidth = f.flash > 0 ? 3.2 : 2.2;
        ctx.strokeRect(bx, by, bw, bh);

        if (i % 3 === 0 || f.flash > 0) {
          const label = `fry ${f.conf}`;
          ctx.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
          const tw = ctx.measureText(label).width + 16;
          ctx.fillStyle = f.counted ? 'rgba(0, 113, 227, 0.94)' : 'rgba(29, 29, 31, 0.94)';
          ctx.fillRect(bx, by - 30, tw, 30);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(label, bx + 8, by - 8);
        }
      }

      if (stepSim && frameTickRef.current % 20 === 0) {
        callbacksRef.current.onDetectionsChange?.(visibleCount);
      }

      // Crisp IBM Plex Mono HUD bar
      const hudText = `YOLO26s 960px · COUNT ${countRef.current} · ${visibleCount} tracks${
        pausedRef.current ? ' · PAUSED' : ''
      }`;
      ctx.font = '600 21px "IBM Plex Mono", ui-monospace, monospace';
      const hudW = ctx.measureText(hudText).width + 28;
      ctx.fillStyle = 'rgba(22, 22, 23, 0.94)';
      ctx.fillRect(18, H - 54, hudW, 36);
      ctx.fillStyle = '#E5E7EB';
      ctx.fillText(hudText, 32, H - 29);

      rig.screenTexture.needsUpdate = true;
    };

    const drawNvrTexture = (stepSim) => {
      const camTargets = camTargetsRef.current;
      ctx.fillStyle = '#0A0A0C';
      ctx.fillRect(0, 0, W, H);

      const halfW = W / 2;
      const halfH = H / 2;
      const camNames = ['CAM-01 GATE', 'CAM-02 YARD', 'CAM-03 LAB', 'CAM-04 PTZ'];

      for (let c = 0; c < 4; c++) {
        const col = c % 2;
        const row = Math.floor(c / 2);
        const ox = col * halfW;
        const oy = row * halfH;

        ctx.fillStyle = c % 2 === 0 ? '#101012' : '#161617';
        ctx.fillRect(ox + 2, oy + 2, halfW - 4, halfH - 4);

        ctx.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
        const camW = ctx.measureText(camNames[c]).width + 20;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(ox + 14, oy + 12, camW, 32);
        ctx.fillStyle = '#F5F5F7';
        ctx.fillText(camNames[c], ox + 24, oy + 34);

        ctx.fillStyle = '#FF453A';
        ctx.beginPath();
        ctx.arc(ox + halfW - 24, oy + 28, 6, 0, Math.PI * 2);
        ctx.fill();

        const target = camTargets[c];
        if (stepSim) {
          target.x += target.vx;
          if (target.x < 0.18 || target.x > 0.76) target.vx *= -1;
        }

        const tx = ox + target.x * halfW;
        const ty = oy + target.y * halfH;
        const bw = 104;
        const bh = 90;

        ctx.fillStyle = target.safe ? 'rgba(48, 209, 88, 0.22)' : 'rgba(255, 159, 10, 0.22)';
        ctx.beginPath();
        ctx.arc(tx, ty - 22, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(tx - 14, ty - 5, 28, 40);

        ctx.strokeStyle = target.safe ? '#30D158' : '#FF9F0A';
        ctx.lineWidth = 2.6;
        ctx.strokeRect(tx - bw / 2, ty - bh / 2, bw, bh);

        const tw = ctx.measureText(target.label).width + 18;
        ctx.fillStyle = target.safe ? 'rgba(4, 120, 87, 0.94)' : 'rgba(180, 83, 9, 0.94)';
        ctx.fillRect(tx - bw / 2, ty - bh / 2 - 32, tw, 32);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(target.label, tx - bw / 2 + 9, ty - bh / 2 - 9);

        if (c === 3) {
          ctx.strokeStyle = 'rgba(245, 245, 247, 0.45)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(tx - 20, ty);
          ctx.lineTo(tx + 20, ty);
          ctx.moveTo(tx, ty - 20);
          ctx.lineTo(tx, ty + 20);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = '#2C2C2E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(halfW, 0);
      ctx.lineTo(halfW, H);
      ctx.moveTo(0, halfH);
      ctx.lineTo(W, halfH);
      ctx.stroke();

      rig.screenTexture.needsUpdate = true;
    };

    const drawTexture = (tSec, stepSim) => {
      if (modeRef.current === 'fry') {
        drawFryTexture(tSec, stepSim);
      } else {
        drawNvrTexture(stepSim);
      }
    };

    const state = {
      pointerX: 0,
      pointerY: 0,
      currentYaw: 0,
      currentPitch: 0,
      isVisible: true,
      isPageVisible: !document.hidden,
      rafId: null,
    };

    const inspector = createPartInspector({
      domElement: renderer.domElement,
      scene,
      camera,
      rootObject: rig.root,
      parts: EDGE_VISION_PARTS,
      defaultCameraPos: [0.1, 1.45, 5.45],
      defaultLookAt: [0.08, 0.05, 0],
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

    const stopLoop = () => {
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    };

    const renderStatic = () => {
      pivot.position.y = 0;
      pivot.rotation.set(0.03, -0.04, 0);
      inspector.snapCameraToDesired();
      drawTexture(clock.elapsedTime, false);
      renderer.render(scene, camera);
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
      frameTickRef.current++;

      // Subtle floating + gentle mouse parallax (minimized when inspecting a part)
      pivot.position.y = Math.sin(t * 1.1) * (focused ? 0.008 : 0.03);
      const targetYaw = state.pointerX * (focused ? 0.03 : 0.12);
      const targetPitch = (focused ? 0.01 : 0.03) + state.pointerY * (focused ? 0.02 : 0.07);
      state.currentYaw += (targetYaw - state.currentYaw) * 0.07;
      state.currentPitch += (targetPitch - state.currentPitch) * 0.07;
      pivot.rotation.y = state.currentYaw;
      pivot.rotation.x = state.currentPitch;

      inspector.update(dt);

      rig.statusLedMat.emissiveIntensity = pausedRef.current
        ? 0.35
        : 0.65 + (Math.sin(t * 3.0) * 0.5 + 0.5) * 0.45;

      // Subtle RJ45 Ethernet link (green) + activity (amber) blinks
      rig.ethGreenLedMat.emissiveIntensity = 0.8 + Math.sin(t * 1.8) * 0.15;
      rig.ethAmberLedMat.emissiveIntensity = pausedRef.current
        ? 0.15
        : Math.sin(t * 13.0) > 0.35
        ? 1.15
        : 0.12;

      drawTexture(t, !pausedRef.current);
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
      applyTheme: (dark) => {
        rig.frustumMat.opacity = dark ? 0.36 : 0.26;
        rig.coneMat.opacity = dark ? 0.065 : 0.038;
        applyTheme(dark);
      },
      resetInspector: () => inspector.reset(),
      syncLoop,
      renderOnce: () => {
        drawTexture(clock.elapsedTime, false);
        renderer.render(scene, camera);
      },
    };

    // Sync initial theme opacities for cone/frustum/contact shadows
    controllerRef.current.applyTheme(themeRef.current === 'dark');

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

    drawTexture(0, false);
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
        icon={ScanLine}
        label="Edge Vision 3D Rig (WebGL Unavailable)"
      />
    );
  }

  return (
    <div className="relative w-full h-[280px] sm:h-[320px] rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#111113] select-none">
      <div
        ref={containerRef}
        role="img"
        aria-label={
          mode === 'fry'
            ? 'Interactive 3D Raspberry Pi and camera rig projecting live YOLO26s fish fry detection and StreamLineCounter plane'
            : 'Interactive 3D Raspberry Pi and camera rig projecting live Edge NVR 4-camera quad feed'
        }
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
