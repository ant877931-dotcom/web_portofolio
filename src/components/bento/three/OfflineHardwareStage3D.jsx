import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Wifi } from 'lucide-react';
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

const OFFLINE_HARDWARE_PARTS = {
  'esp32-controller': {
    id: 'esp32-controller',
    title: 'ESP32 Controller',
    spec: 'Autonomous Loop · Local Queue',
    description:
      'Maintains sensor polling and misting schedules offline and flushes buffered telemetry to FastAPI/SQLite when VPS returns (no Firebase).',
    focusPos: [-1.35, 1.15, 2.75],
    focusTarget: [-1.58, -0.42, 0.42],
  },
  'relay-bank': {
    id: 'relay-bank',
    title: 'Opto-Isolated Relay Bank',
    spec: 'Actuator Switching',
    description:
      'Safely drives high-load misting pumps and solenoid valves from local threshold logic.',
    focusPos: [-1.15, 1.15, 1.65],
    focusTarget: [-1.42, -0.36, -0.82],
  },
  'i2c-lcd': {
    id: 'i2c-lcd',
    title: '20×4 I2C Character LCD',
    spec: 'On-Device Diagnostics',
    description:
      'Displays temperature, humidity, valve status, and offline queue depth directly on the hardware enclosure.',
    focusPos: [0.95, 0.55, 3.05],
    focusTarget: [1.08, 0.0, 0.22],
  },
};

function createEspShieldTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#C7CCD1');
  grad.addColorStop(0.5, '#D7DBE0');
  grad.addColorStop(1, '#B5BBC2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(30, 34, 40, 0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.fillStyle = 'rgba(28, 32, 38, 0.8)';
  ctx.textAlign = 'center';
  ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('ESP32-WROOM', 128, 118);

  ctx.fillStyle = 'rgba(28, 32, 38, 0.56)';
  ctx.font = '600 15px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText('OFFLINE CTRL', 128, 150);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRelayTopTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1E5AA8';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.fillStyle = 'rgba(240, 246, 255, 0.88)';
  ctx.textAlign = 'center';
  ctx.font = '700 26px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText('SRD-05VDC', 128, 108);

  ctx.fillStyle = 'rgba(240, 246, 255, 0.68)';
  ctx.font = '600 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText('10A 250VAC', 128, 148);
  ctx.fillText('SL-C · RELAY', 128, 180);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createVpsPillTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181A1F';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 84);

  ctx.fillStyle = '#E5E7EB';
  ctx.textAlign = 'center';
  ctx.font = '700 26px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText('VPS UPLINK', 128, 58);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildOfflineHardwareAssembly() {
  const root = new THREE.Group();

  const brushedRoughness = createBrushedMetalRoughnessMap({ base: 76, variance: 30 });

  const espPcbTex = createProceduralPcbTexture({
    width: 1024,
    height: 540,
    baseColor: '#14171C',
    traceColor: 'rgba(175, 198, 220, 0.1)',
    padColor: '#D4AF37',
    silkColor: 'rgba(235, 242, 248, 0.72)',
    title: 'ESP32-NODE',
    subtitle: 'LOCAL LOOP · VPS SYNC',
    traceRows: 12,
    drawAntenna: true,
  });

  const relayPcbTex = createProceduralPcbTexture({
    width: 512,
    height: 320,
    baseColor: '#132A1F',
    traceColor: 'rgba(130, 212, 168, 0.15)',
    padColor: '#D4AF37',
    silkColor: 'rgba(235, 242, 248, 0.68)',
    title: '2CH-RELAY',
    subtitle: 'OPTO-ISOLATED 5V',
    traceRows: 8,
  });

  const lcdPcbTex = createProceduralPcbTexture({
    width: 512,
    height: 320,
    baseColor: '#143022',
    traceColor: 'rgba(130, 215, 168, 0.14)',
    padColor: '#D4AF37',
    silkColor: 'rgba(235, 242, 248, 0.62)',
    title: 'I2C 20x4',
    subtitle: '0x27',
    traceRows: 8,
  });

  const pcbDarkMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    roughness: 0.58,
    metalness: 0.08,
  });
  const espPcbTopMat = new THREE.MeshStandardMaterial({
    map: espPcbTex,
    roughness: 0.54,
    metalness: 0.1,
  });
  const relayPcbMat = new THREE.MeshStandardMaterial({
    map: relayPcbTex,
    roughness: 0.54,
    metalness: 0.1,
  });
  const lcdPcbMat = new THREE.MeshStandardMaterial({
    map: lcdPcbTex,
    roughness: 0.54,
    metalness: 0.1,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xc9ced6,
    roughness: 0.34,
    roughnessMap: brushedRoughness,
    metalness: 0.9,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x22252b,
    roughness: 0.38,
    roughnessMap: brushedRoughness,
    metalness: 0.82,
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
  const relayBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1e5aa8,
    roughness: 0.4,
    metalness: 0.08,
  });
  const relayTopMat = new THREE.MeshStandardMaterial({
    map: createRelayTopTexture(),
    roughness: 0.4,
    metalness: 0.08,
  });
  const terminalGreenMat = new THREE.MeshStandardMaterial({
    color: 0x1d8a4e,
    roughness: 0.46,
    metalness: 0.06,
  });
  const sensorHousingMat = new THREE.MeshStandardMaterial({
    color: 0xdce0e5,
    roughness: 0.48,
    metalness: 0.05,
  });
  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x181a1f,
    roughness: 0.64,
    metalness: 0.06,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0x8b6b4a,
    roughness: 0.45,
    metalness: 0.1,
  });

  const espShieldTex = createEspShieldTexture();
  const espShieldMat = new THREE.MeshStandardMaterial({
    map: espShieldTex,
    roughness: 0.36,
    roughnessMap: brushedRoughness,
    metalness: 0.86,
  });

  // Physical status LEDs
  const loopLedMat = new THREE.MeshStandardMaterial({
    color: 0x30d158,
    emissive: 0x30d158,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });
  loopLedMat.userData.skipInspectTint = true;
  const valveLedMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  valveLedMat.userData.skipInspectTint = true;
  const uplinkLedMat = new THREE.MeshStandardMaterial({
    color: 0x30d158,
    emissive: 0x30d158,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  uplinkLedMat.userData.skipInspectTint = true;

  // =========================================================================
  // 1. ESP32 CONTROLLER BOARD (Left-front, traces + RF shield + USB-C + SMDs)
  // =========================================================================
  const espGroup = tagInspectable(new THREE.Group(), 'esp32-controller');
  espGroup.position.set(-1.55, -0.32, 0.36);
  espGroup.rotation.set(0, 0.18, 0);
  root.add(espGroup);

  const espW = 2.08;
  const espD = 1.08;
  const espH = 0.075;
  const espGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(espW, espD, 0.07), {
    depth: espH,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.009,
    bevelSegments: 2,
  });
  espGeo.rotateX(-Math.PI / 2);
  const espBoard = new THREE.Mesh(espGeo, pcbDarkMat);
  espBoard.position.y = -espH / 2;
  espBoard.castShadow = true;
  espBoard.receiveShadow = true;
  espGroup.add(espBoard);

  // Procedural PCB copper traces & silkscreen top surface
  const espSilk = new THREE.Mesh(new THREE.PlaneGeometry(espW - 0.04, espD - 0.04), espPcbTopMat);
  espSilk.rotation.x = -Math.PI / 2;
  espSilk.position.y = espH / 2 + 0.01;
  espSilk.receiveShadow = true;
  espGroup.add(espSilk);

  // Corner brass standoffs
  const espStandoffGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.12, 6);
  [
    [-espW / 2 + 0.09, -espD / 2 + 0.09],
    [espW / 2 - 0.09, -espD / 2 + 0.09],
    [-espW / 2 + 0.09, espD / 2 - 0.09],
    [espW / 2 - 0.09, espD / 2 - 0.09],
  ].forEach(([cx, cz]) => {
    const st = new THREE.Mesh(espStandoffGeo, brassMat);
    st.position.set(cx, -espH / 2 - 0.06, cz);
    espGroup.add(st);
  });

  // RF shield
  const rfCan = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.12, 0.64),
    [aluminumMat, aluminumMat, espShieldMat, aluminumMat, aluminumMat, aluminumMat]
  );
  rfCan.position.set(-0.38, espH / 2 + 0.065, 0);
  rfCan.castShadow = true;
  espGroup.add(rfCan);

  // USB-C port with dark cavity
  const usbc = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.3), aluminumMat);
  usbc.position.set(espW / 2 - 0.1, espH / 2 + 0.06, 0);
  usbc.castShadow = true;
  espGroup.add(usbc);

  const usbcCavity = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.062, 0.22), darkPlasticMat);
  usbcCavity.position.set(espW / 2 + 0.035, espH / 2 + 0.06, 0);
  espGroup.add(usbcCavity);

  // EN & BOOT micro-buttons
  [-0.26, 0.26].forEach((bz) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.085), aluminumMat);
    sw.position.set(0.72, espH / 2 + 0.03, bz);
    espGroup.add(sw);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 12), darkPlasticMat);
    cap.position.set(0.72, espH / 2 + 0.056, bz);
    espGroup.add(cap);
  });

  // Pin headers (2x12 instanced) + gold solder pads
  const pinGeo = new THREE.BoxGeometry(0.022, 0.22, 0.022);
  const pinInst = new THREE.InstancedMesh(pinGeo, goldMat, 24);
  const padGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.01, 10);
  const padInst = new THREE.InstancedMesh(padGeo, goldMat, 24);
  const dummy = new THREE.Object3D();
  let pIdx = 0;
  for (let row = 0; row < 2; row++) {
    const zPos = row === 0 ? -espD / 2 + 0.1 : espD / 2 - 0.1;
    for (let i = 0; i < 12; i++) {
      const px = -0.78 + i * 0.142;
      dummy.position.set(px, 0.01, zPos);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pinInst.setMatrixAt(pIdx, dummy.matrix);

      dummy.position.set(px, espH / 2 + 0.013, zPos);
      dummy.updateMatrix();
      padInst.setMatrixAt(pIdx, dummy.matrix);
      pIdx++;
    }
  }
  espGroup.add(pinInst, padInst);

  // Instanced SMD resistors/capacitors on ESP32
  const smdPositions = [
    [0.14, 0.22], [0.24, 0.22], [0.34, 0.22], [0.14, -0.22],
    [0.24, -0.22], [0.34, -0.22], [0.56, 0.12], [0.56, -0.12],
  ];
  const smdGeo = new THREE.BoxGeometry(0.055, 0.024, 0.03);
  const smdInst = new THREE.InstancedMesh(smdGeo, ceramicMat, smdPositions.length);
  smdPositions.forEach(([sx, sz], i) => {
    dummy.position.set(sx, espH / 2 + 0.022, sz);
    dummy.rotation.set(0, i % 2 === 0 ? 0 : Math.PI / 2, 0);
    dummy.updateMatrix();
    smdInst.setMatrixAt(i, dummy.matrix);
  });
  espGroup.add(smdInst);

  // Physical glowing status LEDs on ESP32 (Local LOOP LED + VPS LINK LED)
  const loopLed = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.045, 16), loopLedMat);
  loopLed.position.set(0.46, espH / 2 + 0.028, 0.24);
  espGroup.add(loopLed);

  const uplinkLed = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.045, 16), uplinkLedMat);
  uplinkLed.position.set(0.46, espH / 2 + 0.028, -0.24);
  espGroup.add(uplinkLed);

  // =========================================================================
  // 2. 2-CHANNEL RELAY MODULE + OPTOCOUPLERS + GREEN TERMINALS + DHT22
  // =========================================================================
  const relayGroup = tagInspectable(new THREE.Group(), 'relay-bank');
  relayGroup.position.set(-1.38, -0.32, -0.94);
  relayGroup.rotation.set(0, 0.12, 0);
  root.add(relayGroup);

  const relayBoard = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.068, 0.96), relayPcbMat);
  relayBoard.castShadow = true;
  relayBoard.receiveShadow = true;
  relayGroup.add(relayBoard);

  // 2 Classic Matte-Blue 5V Relay Cubes with top silkscreen
  const relayCubeMaterials = [
    relayBlueMat, relayBlueMat, relayTopMat, relayBlueMat, relayBlueMat, relayBlueMat,
  ];
  [-0.22, 0.22].forEach((rz) => {
    const relayCube = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.36), relayCubeMaterials);
    relayCube.position.set(-0.26, 0.21, rz);
    relayCube.castShadow = true;
    relayGroup.add(relayCube);

    // Classic green 3-pin screw terminal block next to each relay
    const termBlock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.36), terminalGreenMat);
    termBlock.position.set(-0.68, 0.14, rz);
    termBlock.castShadow = true;
    relayGroup.add(termBlock);

    // 3 Brass screws per terminal block
    for (let s = 0; s < 3; s++) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 12), brassMat);
      screw.position.set(-0.68, 0.258, rz - 0.11 + s * 0.11);
      relayGroup.add(screw);
    }

    // Tiny black PC817 optocoupler IC chip driving each relay channel
    const opto = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.052, 0.14), darkPlasticMat);
    opto.position.set(0.1, 0.06, rz);
    opto.castShadow = true;
    relayGroup.add(opto);

    // Optocoupler metallic gull-wing pin strips
    const optoPins = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.018, 0.1), aluminumMat);
    optoPins.position.set(0.1, 0.042, rz);
    relayGroup.add(optoPins);
  });

  // DHT22 Temperature/Humidity Sensor housing on right end of bench module
  const dhtBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.22), sensorHousingMat);
  dhtBody.position.set(0.56, 0.19, 0.04);
  dhtBody.castShadow = true;
  relayGroup.add(dhtBody);

  for (let v = 0; v < 3; v++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.024, 0.02), darkPlasticMat);
    vent.position.set(0.56, 0.12 + v * 0.07, 0.155);
    relayGroup.add(vent);
  }

  // Valve/Mist Relay Active LED
  const valveLed = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.042, 16), valveLedMat);
  valveLed.position.set(0.26, 0.055, 0.28);
  relayGroup.add(valveLed);

  // =========================================================================
  // 3. 3D VPS UPLINK INDICATOR (Rear-center mast + wireless arcs + VPS pill)
  // =========================================================================
  const uplinkGroup = new THREE.Group();
  uplinkGroup.position.set(-0.22, 0.18, -0.82);
  root.add(uplinkGroup);

  const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 16), darkMetalMat);
  antBase.position.y = -0.5;
  uplinkGroup.add(antBase);

  const antRod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.62, 12), aluminumMat);
  antRod.position.y = -0.18;
  antRod.castShadow = true;
  uplinkGroup.add(antRod);

  const uplinkArcs = [];
  for (let a = 0; a < 3; a++) {
    const arcGeo = new THREE.TorusGeometry(0.16 + a * 0.11, 0.014, 10, 24, Math.PI * 0.65);
    const arcMat = new THREE.MeshStandardMaterial({
      color: 0x30d158,
      emissive: 0x30d158,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.85,
      roughness: 0.25,
    });
    const arc = new THREE.Mesh(arcGeo, arcMat);
    arc.position.set(0, 0.16, 0);
    arc.rotation.z = Math.PI * 0.175;
    uplinkGroup.add(arc);
    uplinkArcs.push({ mesh: arc, mat: arcMat, idx: a });
  }

  const vpsPillTex = createVpsPillTexture();
  const vpsPillFaceMat = new THREE.MeshStandardMaterial({
    map: vpsPillTex,
    emissiveMap: vpsPillTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.2,
  });
  const vpsPill = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.3, 0.08),
    [darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, vpsPillFaceMat, darkMetalMat]
  );
  vpsPill.position.set(0, 0.74, 0);
  vpsPill.castShadow = true;
  uplinkGroup.add(vpsPill);

  // =========================================================================
  // 4. ANGLED 20x4 I2C CHARACTER LCD MODULE (Matte bezel, brass screws, dot-matrix)
  // =========================================================================
  const lcdGroup = tagInspectable(new THREE.Group(), 'i2c-lcd');
  lcdGroup.position.set(1.18, 0.2, 0.16);
  lcdGroup.rotation.set(-0.22, -0.24, -0.02);
  root.add(lcdGroup);

  const lcdW = 2.52;
  const lcdH = 1.38;
  const lcdThick = 0.085;

  // LCD PCB Carrier with green procedural texture
  const lcdCarrierGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(lcdW + 0.24, lcdH + 0.28, 0.09), {
    depth: lcdThick,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  const lcdCarrier = new THREE.Mesh(lcdCarrierGeo, lcdPcbMat);
  lcdCarrier.position.z = -lcdThick / 2;
  lcdCarrier.castShadow = true;
  lcdCarrier.receiveShadow = true;
  lcdGroup.add(lcdCarrier);

  // 4 Corner Brass Mounting Screws & Gold Pads on LCD PCB
  const mountRingGeo = new THREE.TorusGeometry(0.056, 0.014, 10, 20);
  const brassScrewGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.036, 16);
  brassScrewGeo.rotateX(Math.PI / 2);
  const screwSlotGeo = new THREE.BoxGeometry(0.058, 0.012, 0.014);
  [
    [-(lcdW + 0.24) / 2 + 0.11, -(lcdH + 0.28) / 2 + 0.11],
    [(lcdW + 0.24) / 2 - 0.11, -(lcdH + 0.28) / 2 + 0.11],
    [-(lcdW + 0.24) / 2 + 0.11, (lcdH + 0.28) / 2 - 0.11],
    [(lcdW + 0.24) / 2 - 0.11, (lcdH + 0.28) / 2 - 0.11],
  ].forEach(([cx, cy]) => {
    const ring = new THREE.Mesh(mountRingGeo, goldMat);
    ring.position.set(cx, cy, lcdThick / 2 + 0.01);
    lcdGroup.add(ring);

    const screw = new THREE.Mesh(brassScrewGeo, brassMat);
    screw.position.set(cx, cy, lcdThick / 2 + 0.025);
    lcdGroup.add(screw);

    const slot = new THREE.Mesh(screwSlotGeo, darkMetalMat);
    slot.position.set(cx, cy, lcdThick / 2 + 0.042);
    lcdGroup.add(slot);
  });

  // Physical LOOP & VPS LINK LEDs embedded on the bottom edge of the LCD PCB carrier
  const lcdLoopLed = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.032, 14), loopLedMat);
  lcdLoopLed.rotation.x = Math.PI / 2;
  lcdLoopLed.position.set(-0.92, -(lcdH + 0.16) / 2, lcdThick / 2 + 0.02);
  lcdGroup.add(lcdLoopLed);

  const lcdVpsLed = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.032, 14), uplinkLedMat);
  lcdVpsLed.rotation.x = Math.PI / 2;
  lcdVpsLed.position.set(-0.74, -(lcdH + 0.16) / 2, lcdThick / 2 + 0.02);
  lcdGroup.add(lcdVpsLed);

  // Matte dark stamped-steel LCD bezel
  const lcdBezel = new THREE.Mesh(
    new THREE.BoxGeometry(lcdW, lcdH, 0.095),
    darkMetalMat
  );
  lcdBezel.position.set(0, 0, lcdThick / 2 + 0.048);
  lcdBezel.castShadow = true;
  lcdGroup.add(lcdBezel);

  // Brushed aluminum stand behind LCD
  const lcdStand = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.055, 0.65), aluminumMat);
  lcdStand.position.set(0, -lcdH / 2 - 0.03, -0.28);
  lcdStand.rotation.x = 0.22;
  lcdStand.castShadow = true;
  lcdGroup.add(lcdStand);

  // High-DPI 960x480 20x4 I2C LCD CanvasTexture with sub-pixel dot-matrix overlay
  const lcdCanvas = document.createElement('canvas');
  lcdCanvas.width = 960;
  lcdCanvas.height = 480;
  const lcdCtx = lcdCanvas.getContext('2d');
  const lcdTexture = new THREE.CanvasTexture(lcdCanvas);
  lcdTexture.colorSpace = THREE.SRGBColorSpace;
  lcdTexture.anisotropy = 4;

  const lcdScreenMat = new THREE.MeshStandardMaterial({
    map: lcdTexture,
    emissiveMap: lcdTexture,
    emissive: 0xffffff,
    emissiveIntensity: 0.78,
    roughness: 0.22,
    metalness: 0.04,
  });

  const lcdScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(lcdW - 0.16, lcdH - 0.18),
    lcdScreenMat
  );
  lcdScreen.position.set(0, 0, lcdThick / 2 + 0.097);
  lcdGroup.add(lcdScreen);

  // Subtle anti-glare cover glass sheen over LCD
  const lcdGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.1,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
  });
  const lcdGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(lcdW - 0.12, lcdH - 0.14),
    lcdGlassMat
  );
  lcdGlass.position.set(0, 0, lcdThick / 2 + 0.101);
  lcdGroup.add(lcdGlass);

  // =========================================================================
  // 5. CURVED MULTI-COLOR DUPONT JUMPER WIRES (ESP32 -> Relays & ESP32 -> LCD)
  // =========================================================================
  const bootGeo = new THREE.BoxGeometry(0.045, 0.1, 0.045);

  // A) 4-Wire I2C Bus: ESP32 -> 20x4 LCD (Black GND, Red 5V, Blue SDA, Yellow SCL)
  const i2cColors = [0x22262c, 0xc83e3e, 0x2f70b5, 0xd4a438];
  i2cColors.forEach((hex, idx) => {
    const startX = -0.86 + idx * 0.12;
    const startZ = -0.08;
    const boot = new THREE.Mesh(bootGeo, darkPlasticMat);
    boot.position.set(startX, -0.22, startZ);
    root.add(boot);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(startX, -0.18, startZ),
      new THREE.Vector3(startX + 0.28, 0.04 + idx * 0.022, -0.22),
      new THREE.Vector3(0.06, 0.12 + idx * 0.02, -0.16 - idx * 0.02),
      new THREE.Vector3(0.18 + idx * 0.05, 0.14, 0.04),
    ]);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.015, 8, false),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.52 })
    );
    wire.castShadow = true;
    root.add(wire);
  });

  // B) 4-Wire Relay Control Bus: ESP32 -> 2-Channel Relay Module (Orange, Purple, Green, White)
  const relayWireColors = [0xd97724, 0x7c4dff, 0x28a745, 0xdce2ea];
  relayWireColors.forEach((hex, idx) => {
    const sx = -1.92 + idx * 0.14;
    const sz = -0.14;
    const ex = -1.16 + idx * 0.11;
    const ez = -0.52;

    const b1 = new THREE.Mesh(bootGeo, darkPlasticMat);
    b1.position.set(sx, -0.22, sz);
    const b2 = new THREE.Mesh(bootGeo, darkPlasticMat);
    b2.position.set(ex, -0.22, ez);
    root.add(b1, b2);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, -0.18, sz),
      new THREE.Vector3((sx + ex) * 0.5, 0.04 + idx * 0.018, (sz + ez) * 0.5),
      new THREE.Vector3(ex, -0.18, ez),
    ]);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.014, 8, false),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.52 })
    );
    wire.castShadow = true;
    root.add(wire);
  });

  root.position.set(-0.08, -0.06, 0.08);

  return {
    root,
    lcdCanvas,
    lcdCtx,
    lcdTexture,
    loopLedMat,
    valveLedMat,
    uplinkLedMat,
    uplinkArcs,
    vpsPillFaceMat,
  };
}

export default function OfflineHardwareStage3D({
  offline,
  flushing,
  queueCount,
  flushNotice,
  sensor,
}) {
  const containerRef = useRef(null);
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);

  const themeRef = useRef(resolvedTheme);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const telemetryRef = useRef({ offline, flushing, queueCount, flushNotice, sensor });
  const controllerRef = useRef(null);

  const handleCloseInspector = useCallback(() => {
    controllerRef.current?.resetInspector();
  }, []);

  useEffect(() => {
    telemetryRef.current = { offline, flushing, queueCount, flushNotice, sensor };
    controllerRef.current?.redrawLcd();
  }, [offline, flushing, queueCount, flushNotice, sensor]);

  useEffect(() => {
    themeRef.current = resolvedTheme;
    controllerRef.current?.applyTheme(resolvedTheme === 'dark');
  }, [resolvedTheme]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
    controllerRef.current?.syncLoop();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const stage = initBentoStudioStage({
      container,
      isDark: themeRef.current === 'dark',
      fov: 30,
      cameraPosition: [0.05, 1.85, 5.55],
      lookAt: [0, 0.02, 0],
      shadowY: -0.44,
      floorRadius: 4.6,
    });

    if (!stage) {
      setWebglFailed(true);
      return;
    }

    const { renderer, scene, camera, applyTheme, updateCameraFraming, dispose } = stage;

    const hw = buildOfflineHardwareAssembly();
    const pivot = new THREE.Group();
    pivot.add(hw.root);
    scene.add(pivot);

    // Soft radial contact shadows grounding ESP32, Relay board, and 20x4 LCD stand
    const espShadow = createContactShadow({ width: 2.5, depth: 1.5, x: -1.62, y: -0.435, z: 0.44, opacity: 0.26 });
    const relayShadow = createContactShadow({ width: 2.2, depth: 1.35, x: -1.46, y: -0.435, z: -0.86, opacity: 0.24 });
    const lcdShadow = createContactShadow({ width: 2.6, depth: 1.4, x: 1.1, y: -0.435, z: 0.16, opacity: 0.24 });
    scene.add(espShadow, relayShadow, lcdShadow);
    applyTheme(themeRef.current === 'dark');

    const drawLcd = () => {
      const { offline: isOff, flushing: isFlush, queueCount: qCount, flushNotice: notice, sensor: s } =
        telemetryRef.current;
      const ctx = hw.lcdCtx;
      const W = hw.lcdCanvas.width; // 960
      const H = hw.lcdCanvas.height; // 480

      // Classic backlit deep emerald / amber-dark LCD panel with subtle center backlight vignette
      const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, W * 0.62);
      if (isOff) {
        bgGrad.addColorStop(0, '#1D1708');
        bgGrad.addColorStop(1, '#100C04');
      } else {
        bgGrad.addColorStop(0, '#0B281B');
        bgGrad.addColorStop(1, '#05150E');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Authentic 20x4 character cells + subtle 5x8 sub-pixel dot-matrix overlay
      const padX = 34;
      const padY = 32;
      const cellW = (W - padX * 2) / 20;
      const cellH = (H - padY * 2) / 4;

      ctx.fillStyle = isOff ? 'rgba(251, 191, 36, 0.045)' : 'rgba(74, 222, 128, 0.05)';
      ctx.strokeStyle = isOff ? 'rgba(251, 191, 36, 0.08)' : 'rgba(74, 222, 128, 0.08)';
      ctx.lineWidth = 1.5;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 20; c++) {
          const cx = padX + c * cellW + 3;
          const cy = padY + r * cellH + 5;
          const cw = cellW - 6;
          const ch = cellH - 10;
          ctx.strokeRect(cx, cy, cw, ch);

          // Subtle sub-pixel dot matrix inside each character cell
          for (let py = 0; py < 4; py++) {
            for (let px = 0; px < 3; px++) {
              ctx.fillRect(
                cx + 4 + px * ((cw - 8) / 3),
                cy + 6 + py * ((ch - 12) / 4),
                5,
                6
              );
            }
          }
        }
      }

      // Crisp inner bezel border
      ctx.strokeStyle = isOff ? 'rgba(251, 191, 36, 0.28)' : 'rgba(74, 222, 128, 0.26)';
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, W - 32, H - 32);

      const primaryColor = isOff ? '#FDE68A' : '#4ADE80';
      const accentColor = isOff ? '#FBBF24' : '#34D399';
      const dimColor = isOff ? '#FCD34D' : '#86EFAC';

      ctx.font = '600 37px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
      ctx.textBaseline = 'middle';

      const rowY = [
        padY + cellH * 0.5,
        padY + cellH * 1.5,
        padY + cellH * 2.5,
        padY + cellH * 3.5,
      ];

      // Row 1: TEMP & HUM
      ctx.fillStyle = primaryColor;
      ctx.textAlign = 'left';
      ctx.fillText(`TEMP: ${s.temp.toFixed(1)}C`, padX + 10, rowY[0]);
      ctx.textAlign = 'right';
      ctx.fillText(`HUM: ${s.hum}%`, W - padX - 10, rowY[0]);

      // Row 2: MIST & VALVE
      ctx.textAlign = 'left';
      ctx.fillText('MIST: AUTO', padX + 10, rowY[1]);
      ctx.textAlign = 'right';
      ctx.fillStyle = s.mistActive ? '#7DD3FC' : primaryColor;
      ctx.fillText(`VALVE: ${s.mistActive ? 'ON  ' : 'IDLE'}`, W - padX - 10, rowY[1]);

      // Row 3: SYNC / OFFLINE QUEUE (strictly VPS, zero Firebase)
      const syncLine = isOff
        ? `MODE: OFFLINE QUEUE [${String(qCount).padStart(2, '0')}]`
        : isFlush
        ? `SYNC: FLUSHING [${String(qCount).padStart(2, '0')}]->VPS`
        : notice
        ? `SYNC: ${notice.toUpperCase().slice(0, 22)}`
        : 'SYNC: VPS OK (SYNCED)';

      ctx.textAlign = 'left';
      ctx.fillStyle = accentColor;
      ctx.font = '700 35px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
      ctx.fillText(syncLine, padX + 10, rowY[2]);

      // Row 4: CTRL & QUEUED
      ctx.font = '600 35px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
      ctx.fillStyle = dimColor;
      ctx.textAlign = 'left';
      ctx.fillText('CTRL: LOCAL OK', padX + 10, rowY[3]);
      ctx.textAlign = 'right';
      ctx.fillText(`QUEUED: ${qCount}`, W - padX - 10, rowY[3]);

      hw.lcdTexture.needsUpdate = true;
    };

    const updateIndicators = (tSec, isStatic = false) => {
      const { offline: isOff, flushing: isFlush, sensor: s } = telemetryRef.current;

      // Local Control Loop LED ALWAYS pulses autonomously
      const loopPulse = isStatic ? 0.9 : 0.6 + (Math.sin(tSec * 3.2) * 0.5 + 0.5) * 0.5;
      hw.loopLedMat.emissiveIntensity = loopPulse;

      // Valve/Mist Relay LED tracks local mistActive state
      hw.valveLedMat.emissiveIntensity = s.mistActive ? 0.95 : 0.12;

      // VPS Uplink LED, wireless arcs & pill badge
      if (isOff) {
        hw.uplinkLedMat.color.setHex(0xff453a);
        hw.uplinkLedMat.emissive.setHex(0xff453a);
        hw.uplinkLedMat.emissiveIntensity = 0.3;
        hw.vpsPillFaceMat.emissiveIntensity = 0.08;
        hw.uplinkArcs.forEach(({ mesh }) => {
          mesh.visible = false;
        });
      } else {
        const uplinkColor = isFlush ? 0x38bdf8 : 0x30d158;
        hw.uplinkLedMat.color.setHex(uplinkColor);
        hw.uplinkLedMat.emissive.setHex(uplinkColor);
        hw.uplinkLedMat.emissiveIntensity = isFlush ? 1.15 : 0.85;
        hw.vpsPillFaceMat.emissiveIntensity = 0.5;

        hw.uplinkArcs.forEach(({ mesh, mat, idx }) => {
          mesh.visible = true;
          mat.color.setHex(uplinkColor);
          mat.emissive.setHex(uplinkColor);
          const speed = isFlush ? 7.0 : 2.6;
          const wave = isStatic ? 0.75 : Math.sin(tSec * speed - idx * 0.9) * 0.5 + 0.5;
          mat.opacity = 0.22 + wave * 0.68;
          mat.emissiveIntensity = 0.35 + wave * 0.75;
        });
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
      rootObject: hw.root,
      parts: OFFLINE_HARDWARE_PARTS,
      defaultCameraPos: [0.05, 1.85, 5.55],
      defaultLookAt: [0, 0.02, 0],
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
      pivot.rotation.set(0.03, 0, 0);
      inspector.snapCameraToDesired();
      drawLcd();
      updateIndicators(0, true);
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

      pivot.position.y = Math.sin(t * 1.1) * (focused ? 0.007 : 0.028);
      const targetYaw = state.pointerX * (focused ? 0.03 : 0.12);
      const targetPitch = (focused ? 0.01 : 0.03) + state.pointerY * (focused ? 0.02 : 0.07);
      state.currentYaw += (targetYaw - state.currentYaw) * 0.07;
      state.currentPitch += (targetPitch - state.currentPitch) * 0.07;
      pivot.rotation.y = state.currentYaw;
      pivot.rotation.x = state.currentPitch;

      inspector.update(dt);

      updateIndicators(t, false);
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
      redrawLcd: () => {
        drawLcd();
        updateIndicators(clock.elapsedTime, reducedMotionRef.current);
        renderer.render(scene, camera);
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

    drawLcd();
    updateIndicators(0, reducedMotionRef.current);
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
        icon={Wifi}
        label="ESP32 & 20x4 I2C LCD 3D Stage (WebGL Unavailable)"
      />
    );
  }

  return (
    <div className="relative w-full h-[280px] sm:h-[320px] rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#111113] select-none">
      <div
        ref={containerRef}
        role="img"
        aria-label={`Interactive 3D ESP32 controller, relay sensor module, and 20x4 I2C LCD screen showing temperature ${sensor.temp.toFixed(1)}C, humidity ${sensor.hum}%, ${offline ? 'offline queueing mode' : 'VPS synced'}`}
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
