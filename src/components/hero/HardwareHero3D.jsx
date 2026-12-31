import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Cpu } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';
import {
  createRoundedRectShape,
  createStudioEnvironment,
  createBrushedMetalRoughnessMap,
  createProceduralPcbTexture,
  createContactShadow,
} from '../bento/three/studioStage';
import { createPartInspector, tagInspectable } from '../bento/three/partInspector';
import PartInspectorOverlay from '../bento/three/PartInspectorOverlay';

const HERO_INSPECT_PARTS = {
  'esp32-mcu': {
    id: 'esp32-mcu',
    title: 'ESP32-WROOM MCU',
    spec: 'Dual-Core 240MHz · Offline Firmware',
    description:
      'Executes deterministic local control loops and hardware fallback routines independent of cloud uptime.',
    focusPos: [-1.45, 2.15, 3.15],
    focusTarget: [-1.25, -0.18, 0.08],
  },
  'i2c-oled': {
    id: 'i2c-oled',
    title: 'I2C OLED Telemetry',
    spec: '128×64 · Live Bus Readout',
    description:
      'Renders real-time loop frequency, sensor states, and VPS synchronization status directly on the bench.',
    focusPos: [1.35, 1.05, 2.75],
    focusTarget: [1.65, 0.16, -0.02],
  },
  'usbc-power': {
    id: 'usbc-power',
    title: 'USB-C & 3.3V Rail',
    spec: '5V Input · Regulated Power',
    description:
      'Single-cable USB-C power and serial flashing interface with regulated 3.3V distribution.',
    focusPos: [0.95, 1.55, 2.45],
    focusTarget: [0.15, -0.15, -0.08],
  },
  'gpio-bus': {
    id: 'gpio-bus',
    title: 'Gold GPIO Bus',
    spec: 'I2C · PWM · Digital I/O',
    description:
      'Direct peripheral interconnect wiring sensors, relays, and external displays with minimal latency.',
    focusPos: [-0.25, 2.1, 3.25],
    focusTarget: [-0.45, -0.16, -0.18],
  },
};

/**
 * Fallback static photograph rendered when WebGL is unavailable or fails to initialize.
 */
export function HardwareHeroFallback() {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-white dark:bg-black">
        <Cpu className="w-10 h-10 text-[#6E6E73] dark:text-[#A1A1A6] mb-2" aria-hidden="true" />
        <span className="text-xs font-sans font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
          ESP32 &amp; I2C OLED Hardware Node
        </span>
      </div>
    );
  }

  return (
    <picture className="block w-full h-full">
      <source srcSet="/assets/hardware-setup.webp" type="image/webp" />
      <img
        src="/assets/hardware-setup.jpg"
        alt="Embedded hardware workbench with microcontrollers, sensors, and edge computing setup"
        width={1200}
        height={896}
        decoding="async"
        fetchPriority="high"
        className="block w-full h-full object-cover object-[50%_75%] rounded-none"
        onError={() => setImgError(true)}
        loading="eager"
      />
    </picture>
  );
}

/**
 * Procedural silkscreen & micro-trace texture for the ESP32 matte dark PCB.
 */
function createPcbSilkscreenTexture() {
  return createProceduralPcbTexture({
    width: 1024,
    height: 512,
    baseColor: '#141619',
    traceColor: 'rgba(180, 200, 215, 0.09)',
    padColor: '#D4AF37',
    silkColor: 'rgba(235, 240, 245, 0.72)',
    title: 'ESP32-DEVKIT-V4',
    subtitle: 'I2C · UART · SPI',
    traceRows: 15,
    drawBorder: true,
    drawAntenna: true,
    pinLabelsTop: ['3V3', 'EN', 'VP', 'VN', '34', '35', '32', '33', '25', '26', '27', '14', '12', 'GND', '13'],
    pinLabelsBottom: ['GND', '23', '22', 'TX', 'RX', '21', '19', '18', '5', '17', '16', '4', '0', '2', '15'],
  });
}

/**
 * Brushed aluminum laser-etched RF shield texture ("ESP32-WROOM").
 */
function createRfShieldTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Brushed aluminum base gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#C7CCD1');
  grad.addColorStop(0.5, '#D5D9DE');
  grad.addColorStop(1, '#B8BEC5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Fine horizontal brushed metal grain
  for (let y = 0; y < 512; y += 2) {
    const alpha = (Math.sin(y * 1.7) * 0.5 + 0.5) * 0.045;
    ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(20,24,30,${alpha})`;
    ctx.fillRect(0, y, 512, 1);
  }

  // Subtle recessed border frame
  ctx.strokeStyle = 'rgba(40, 44, 52, 0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 464);

  // Laser-etched typography
  ctx.fillStyle = 'rgba(32, 36, 42, 0.78)';
  ctx.textAlign = 'center';
  ctx.font = '700 44px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('ESP32-WROOM', 256, 226);

  ctx.fillStyle = 'rgba(32, 36, 42, 0.52)';
  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('WI-FI · BLE · 240MHz', 256, 274);

  // Minimal RF symbol + compliance mark
  ctx.strokeStyle = 'rgba(32, 36, 42, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 355, 16, -Math.PI * 0.75, -Math.PI * 0.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 355, 28, -Math.PI * 0.75, -Math.PI * 0.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 360, 4, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Live crisp monospace OLED telemetry display (512x256 CanvasTexture).
 */
function createOledDisplay() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const draw = (tick = 0, isStatic = false) => {
    // Deep OLED black canvas
    ctx.fillStyle = '#05080D';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle scanline grid for authentic OLED pixel pitch
    ctx.fillStyle = 'rgba(56, 189, 248, 0.025)';
    for (let y = 0; y < 256; y += 4) {
      ctx.fillRect(0, y, 512, 1);
    }

    // Outer inner-bezel hairline
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, 488, 232);

    // Top header band (classic dual-zone SSD1306 feel, understated)
    ctx.fillStyle = '#E2F1FF';
    ctx.font = '700 24px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ESP32-NODE', 28, 52);

    // Live indicator dot & I2C address on top right
    const pulseOn = isStatic || tick % 2 === 0;
    ctx.fillStyle = pulseOn ? '#34D399' : '#065F46';
    ctx.beginPath();
    ctx.arc(468, 43, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(148, 197, 255, 0.72)';
    ctx.font = '600 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('0x3C', 450, 49);

    // Header divider
    ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
    ctx.fillRect(26, 68, 460, 2);

    // Telemetry lines
    ctx.textAlign = 'left';
    ctx.font = '600 25px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

    // Line 1: STATUS
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('STATUS:', 28, 114);
    ctx.fillStyle = '#34D399';
    ctx.fillText('ONLINE', 152, 114);

    // Line 2: LOOP
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('LOOP:', 28, 158);
    ctx.fillStyle = '#E2F1FF';
    ctx.fillText('60Hz', 152, 158);

    // Line 3: SYNC
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('SYNC:', 28, 202);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillText('VPS OK', 152, 202);

    // Subtle right-side mini telemetry bar graph (4 clean bars)
    const barHeights = isStatic
      ? [28, 44, 36, 52]
      : [
          26 + ((tick * 7) % 16),
          38 + ((tick * 5) % 18),
          32 + ((tick * 9) % 16),
          44 + ((tick * 3) % 14),
        ];
    for (let i = 0; i < 4; i++) {
      const bx = 408 + i * 19;
      const bh = barHeights[i];
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.fillRect(bx, 134, 11, 70);
      ctx.fillStyle = i === 3 ? '#34D399' : '#7DD3FC';
      ctx.fillRect(bx, 204 - bh, 11, bh);
    }

    texture.needsUpdate = true;
  };

  draw(0, true);
  return { texture, draw };
}

/**
 * Build the procedural ESP32 + paired I2C OLED hardware assembly.
 */
function buildHardwareAssembly() {
  const root = new THREE.Group();

  // Shared PBR Materials
  const pcbBodyMat = new THREE.MeshStandardMaterial({
    color: 0x141619,
    roughness: 0.62,
    metalness: 0.08,
  });

  const pcbSilkscreenTex = createPcbSilkscreenTexture();
  const pcbTopMat = new THREE.MeshStandardMaterial({
    map: pcbSilkscreenTex,
    roughness: 0.56,
    metalness: 0.1,
  });

  const brushedRoughness = createBrushedMetalRoughnessMap({ base: 76, variance: 32 });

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

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc7ccd3,
    roughness: 0.34,
    roughnessMap: brushedRoughness,
    metalness: 0.9,
  });

  const rfShieldTex = createRfShieldTexture();
  const rfShieldMat = new THREE.MeshStandardMaterial({
    map: rfShieldTex,
    roughness: 0.36,
    roughnessMap: brushedRoughness,
    metalness: 0.86,
  });

  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e23,
    roughness: 0.68,
    metalness: 0.06,
  });

  const icMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.45,
    metalness: 0.12,
  });

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0x8b6b4a,
    roughness: 0.45,
    metalness: 0.1,
  });

  const emeraldLedMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.1,
  });
  emeraldLedMat.userData.skipInspectTint = true;

  const blueLedMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.1,
  });
  blueLedMat.userData.skipInspectTint = true;

  // =========================================================================
  // 1. ESP32 DEVELOPMENT BOARD (Left-center)
  // =========================================================================
  const espGroup = tagInspectable(new THREE.Group(), 'esp32-mcu');
  espGroup.position.set(-0.92, 0.06, 0.08);
  espGroup.rotation.y = 0.14;
  root.add(espGroup);

  const pcbW = 3.55;
  const pcbD = 1.78;
  const pcbH = 0.11;

  // Rounded PCB substrate
  const pcbShape = createRoundedRectShape(pcbW, pcbD, 0.09);
  const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
    depth: pcbH,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  pcbGeo.rotateX(-Math.PI / 2);
  const pcbMesh = new THREE.Mesh(pcbGeo, pcbBodyMat);
  pcbMesh.position.y = -pcbH / 2;
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  espGroup.add(pcbMesh);

  // Silkscreen top surface plate
  const silkPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(pcbW - 0.04, pcbD - 0.04),
    pcbTopMat
  );
  silkPlane.rotation.x = -Math.PI / 2;
  silkPlane.position.y = pcbH / 2 + 0.013;
  silkPlane.receiveShadow = true;
  espGroup.add(silkPlane);

  // 4 Gold mounting hole rings + brass standoffs underneath
  const mountRingGeo = new THREE.TorusGeometry(0.068, 0.018, 12, 24);
  mountRingGeo.rotateX(Math.PI / 2);
  const standoffGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.22, 6);
  const screwHeadGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.032, 16);
  const espCorners = [
    [-pcbW / 2 + 0.14, -pcbD / 2 + 0.14],
    [pcbW / 2 - 0.14, -pcbD / 2 + 0.14],
    [-pcbW / 2 + 0.14, pcbD / 2 - 0.14],
    [pcbW / 2 - 0.14, pcbD / 2 - 0.14],
  ];
  espCorners.forEach(([cx, cz]) => {
    const ring = new THREE.Mesh(mountRingGeo, goldMat);
    ring.position.set(cx, pcbH / 2 + 0.014, cz);
    espGroup.add(ring);

    const standoff = new THREE.Mesh(standoffGeo, brassMat);
    standoff.position.set(cx, -pcbH / 2 - 0.11, cz);
    standoff.castShadow = true;
    espGroup.add(standoff);

    const screw = new THREE.Mesh(screwHeadGeo, steelMat);
    screw.position.set(cx, pcbH / 2 + 0.028, cz);
    espGroup.add(screw);
  });

  // ESP32-WROOM RF Shield (brushed aluminum)
  const rfGroup = new THREE.Group();
  rfGroup.position.set(-0.68, pcbH / 2 + 0.012, 0);
  espGroup.add(rfGroup);

  // Module sub-PCB base under RF shield
  const wroomBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.04, 1.12),
    pcbBodyMat
  );
  wroomBase.position.y = 0.02;
  wroomBase.castShadow = true;
  rfGroup.add(wroomBase);

  // Brushed aluminum RF can
  const rfCanW = 1.14;
  const rfCanH = 0.17;
  const rfCanD = 1.04;
  const rfCan = new THREE.Mesh(
    new THREE.BoxGeometry(rfCanW, rfCanH, rfCanD),
    [steelMat, steelMat, rfShieldMat, steelMat, steelMat, steelMat]
  );
  rfCan.position.set(0.14, 0.04 + rfCanH / 2, 0);
  rfCan.castShadow = true;
  rfCan.receiveShadow = true;
  rfGroup.add(rfCan);

  // USB-C Port & 3.3V Regulated Power Rail (right edge)
  const powerGroup = tagInspectable(new THREE.Group(), 'usbc-power');
  espGroup.add(powerGroup);

  const usbcGroup = new THREE.Group();
  usbcGroup.position.set(pcbW / 2 - 0.14, pcbH / 2 + 0.012, 0);
  powerGroup.add(usbcGroup);

  const usbcShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.16, 0.44),
    steelMat
  );
  usbcShell.position.set(0.06, 0.08, 0);
  usbcShell.castShadow = true;
  usbcGroup.add(usbcShell);

  const usbcCavity = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.095, 0.34),
    darkPlasticMat
  );
  usbcCavity.position.set(0.265, 0.08, 0);
  usbcGroup.add(usbcCavity);

  // USB-UART Bridge IC (CP2102) & Voltage Regulator (AMS1117)
  const uartIc = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.32), icMat);
  uartIc.position.set(0.76, pcbH / 2 + 0.042, 0.02);
  uartIc.castShadow = true;
  powerGroup.add(uartIc);

  const ldoBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.2), icMat);
  ldoBody.position.set(0.34, pcbH / 2 + 0.052, -0.34);
  ldoBody.castShadow = true;
  powerGroup.add(ldoBody);

  const ldoTab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.08), steelMat);
  ldoTab.position.set(0.34, pcbH / 2 + 0.028, -0.46);
  powerGroup.add(ldoTab);

  // Tactile EN & BOOT micro-switches
  const btnPositions = [
    [1.18, -0.38],
    [1.18, 0.38],
  ];
  btnPositions.forEach(([bx, bz]) => {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.065, 0.14), steelMat);
    housing.position.set(bx, pcbH / 2 + 0.044, bz);
    housing.castShadow = true;
    espGroup.add(housing);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.045, 16), darkPlasticMat);
    cap.position.set(bx, pcbH / 2 + 0.09, bz);
    espGroup.add(cap);
  });

  // Two subtle status LEDs (Emerald PWR/LOOP + Soft Blue TX)
  const ledGeo = new THREE.BoxGeometry(0.085, 0.04, 0.055);
  const emeraldLed = new THREE.Mesh(ledGeo, emeraldLedMat);
  emeraldLed.position.set(1.02, pcbH / 2 + 0.032, 0.38);
  espGroup.add(emeraldLed);

  const blueLed = new THREE.Mesh(ledGeo, blueLedMat);
  blueLed.position.set(1.02, pcbH / 2 + 0.032, 0.24);
  espGroup.add(blueLed);

  // Instanced Gold Pin Headers (2 rows x 15 pins = 30 pins)
  const pinCount = 30;
  const pinShroudGeo = new THREE.BoxGeometry(0.115, 0.11, 0.115);
  const pinShroudInst = new THREE.InstancedMesh(pinShroudGeo, darkPlasticMat, pinCount);
  const pinMetalGeo = new THREE.BoxGeometry(0.032, 0.36, 0.032);
  const pinMetalInst = new THREE.InstancedMesh(pinMetalGeo, goldMat, pinCount);
  const solderPadGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.012, 12);
  const solderPadInst = new THREE.InstancedMesh(solderPadGeo, goldMat, pinCount);

  pinShroudInst.castShadow = true;
  pinMetalInst.castShadow = true;

  const dummy = new THREE.Object3D();
  let pinIdx = 0;
  for (let row = 0; row < 2; row++) {
    const zPos = row === 0 ? -pcbD / 2 + 0.13 : pcbD / 2 - 0.13;
    for (let i = 0; i < 15; i++) {
      const xPos = -1.32 + i * 0.188;

      // Plastic shroud below PCB
      dummy.position.set(xPos, -pcbH / 2 - 0.055, zPos);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pinShroudInst.setMatrixAt(pinIdx, dummy.matrix);

      // Gold header pin protruding above & below
      dummy.position.set(xPos, -0.04, zPos);
      dummy.updateMatrix();
      pinMetalInst.setMatrixAt(pinIdx, dummy.matrix);

      // Top gold solder pad
      dummy.position.set(xPos, pcbH / 2 + 0.015, zPos);
      dummy.updateMatrix();
      solderPadInst.setMatrixAt(pinIdx, dummy.matrix);

      pinIdx++;
    }
  }
  const gpioHeaderGroup = tagInspectable(new THREE.Group(), 'gpio-bus');
  gpioHeaderGroup.add(pinShroudInst, pinMetalInst, solderPadInst);
  espGroup.add(gpioHeaderGroup);

  // Instanced SMD Resistors & Capacitors
  const smdPositions = [
    [0.24, 0.24], [0.24, 0.36], [0.42, 0.24], [0.42, 0.36],
    [0.56, -0.26], [0.68, -0.26], [0.8, -0.34], [0.92, -0.34],
    [0.54, 0.4], [0.66, 0.4], [0.84, 0.24], [0.84, 0.36],
    [0.14, -0.36], [0.14, -0.22],
  ];
  const smdBodyGeo = new THREE.BoxGeometry(0.08, 0.032, 0.042);
  const smdCapGeo = new THREE.BoxGeometry(0.11, 0.03, 0.044);
  const smdBodies = new THREE.InstancedMesh(smdBodyGeo, ceramicMat, smdPositions.length);
  const smdEnds = new THREE.InstancedMesh(smdCapGeo, steelMat, smdPositions.length);

  smdPositions.forEach(([sx, sz], idx) => {
    dummy.position.set(sx, pcbH / 2 + 0.028, sz);
    dummy.rotation.set(0, idx % 3 === 0 ? Math.PI / 2 : 0, 0);
    dummy.updateMatrix();
    smdBodies.setMatrixAt(idx, dummy.matrix);
    smdEnds.setMatrixAt(idx, dummy.matrix);
  });
  espGroup.add(smdBodies, smdEnds);

  // =========================================================================
  // 2. PAIRED I2C OLED DISPLAY MODULE (Right-side, angled toward viewer)
  // =========================================================================
  const oledGroup = tagInspectable(new THREE.Group(), 'i2c-oled');
  oledGroup.position.set(1.92, 0.42, -0.02);
  oledGroup.rotation.set(0.32, -0.26, 0.04);
  root.add(oledGroup);

  const oledW = 1.62;
  const oledH = 1.32;
  const oledThick = 0.085;

  // OLED PCB Carrier
  const oledPcbShape = createRoundedRectShape(oledW, oledH, 0.08);
  const oledPcbGeo = new THREE.ExtrudeGeometry(oledPcbShape, {
    depth: oledThick,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  const oledPcb = new THREE.Mesh(oledPcbGeo, pcbBodyMat);
  oledPcb.position.z = -oledThick / 2;
  oledPcb.castShadow = true;
  oledPcb.receiveShadow = true;
  oledGroup.add(oledPcb);

  // 4 Gold mounting rings on OLED carrier
  const oledRingGeo = new THREE.TorusGeometry(0.055, 0.015, 12, 24);
  const oledCorners = [
    [-oledW / 2 + 0.12, -oledH / 2 + 0.12],
    [oledW / 2 - 0.12, -oledH / 2 + 0.12],
    [-oledW / 2 + 0.12, oledH / 2 - 0.12],
    [oledW / 2 - 0.12, oledH / 2 - 0.12],
  ];
  oledCorners.forEach(([cx, cy]) => {
    const ring = new THREE.Mesh(oledRingGeo, goldMat);
    ring.position.set(cx, cy, oledThick / 2 + 0.012);
    oledGroup.add(ring);
  });

  // 4-Pin I2C Header on top edge of OLED (GND, VCC, SCL, SDA)
  const i2cShroud = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.12), darkPlasticMat);
  i2cShroud.position.set(0, oledH / 2 - 0.12, oledThick / 2 + 0.055);
  oledGroup.add(i2cShroud);

  for (let i = 0; i < 4; i++) {
    const px = -0.21 + i * 0.14;
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.24), goldMat);
    pin.position.set(px, oledH / 2 - 0.12, oledThick / 2 + 0.06);
    oledGroup.add(pin);
  }

  // Dark Obsidian Glass Bezel
  const glassW = 1.44;
  const glassH = 0.86;
  const glassBezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x090b0f,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
  });
  const glassBezel = new THREE.Mesh(
    new THREE.BoxGeometry(glassW, glassH, 0.045),
    glassBezelMat
  );
  glassBezel.position.set(0, -0.06, oledThick / 2 + 0.032);
  glassBezel.castShadow = true;
  oledGroup.add(glassBezel);

  // Active OLED CanvasTexture Screen
  const oledDisplay = createOledDisplay();
  const oledScreenMat = new THREE.MeshStandardMaterial({
    map: oledDisplay.texture,
    emissiveMap: oledDisplay.texture,
    emissive: 0xffffff,
    emissiveIntensity: 0.82,
    roughness: 0.18,
    metalness: 0.04,
  });
  const oledScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(glassW - 0.12, glassH - 0.14),
    oledScreenMat
  );
  oledScreen.position.set(0, -0.06, oledThick / 2 + 0.057);
  oledGroup.add(oledScreen);

  // Specular glass cover sheen over OLED screen
  const oledCoverGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });
  const oledCoverGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(glassW - 0.04, glassH - 0.04),
    oledCoverGlassMat
  );
  oledCoverGlass.position.set(0, -0.06, oledThick / 2 + 0.061);
  oledGroup.add(oledCoverGlass);

  // Minimal brushed aluminum stand bracket behind OLED
  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.05, 0.52),
    steelMat
  );
  standBase.position.set(0, -oledH / 2 + 0.02, -0.26);
  standBase.rotation.x = -0.32;
  standBase.castShadow = true;
  oledGroup.add(standBase);

  // =========================================================================
  // 3. CLEAN 4-WIRE I2C JUMPER BUS (Connecting ESP32 -> OLED) + DUPONT BOOTS
  // =========================================================================
  const jumperBusGroup = tagInspectable(new THREE.Group(), 'gpio-bus');
  root.add(jumperBusGroup);

  const wireColors = [0x2a2f36, 0x9e3b3b, 0x3b6ea5, 0xc29542]; // GND, 3V3, SDA, SCL
  const dupontHousingGeo = new THREE.BoxGeometry(0.065, 0.16, 0.065);
  wireColors.forEach((hex, idx) => {
    const startX = -0.25 + idx * 0.19;
    const startZ = -0.78;
    const endX = 1.66 + idx * 0.13;
    const endY = 0.94 - idx * 0.01;
    const endZ = -0.22 - idx * 0.03;

    // DuPont connector boot at ESP32 pin
    const startBoot = new THREE.Mesh(dupontHousingGeo, darkPlasticMat);
    startBoot.position.set(startX, 0.15, startZ);
    jumperBusGroup.add(startBoot);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(startX, 0.21, startZ),
      new THREE.Vector3(startX + 0.35, 0.38 + idx * 0.025, startZ - 0.28),
      new THREE.Vector3(0.95, 0.54 + idx * 0.025, -0.62 - idx * 0.03),
      new THREE.Vector3(endX, endY, endZ),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.017, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.52,
      metalness: 0.08,
    });
    const wire = new THREE.Mesh(tubeGeo, tubeMat);
    wire.castShadow = true;
    jumperBusGroup.add(wire);
  });

  // Center the overall visual balance of the paired system
  root.position.set(-0.22, -0.1, 0);

  return {
    root,
    emeraldLedMat,
    blueLedMat,
    oledDisplay,
  };
}

export default function HardwareHero3D() {
  const containerRef = useRef(null);
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);

  // Refs to synchronize React state with the Three.js loop without re-creating the WebGL context
  const themeRef = useRef(resolvedTheme);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const sceneControllerRef = useRef(null);

  const handleCloseInspector = useCallback(() => {
    sceneControllerRef.current?.resetInspector();
  }, []);

  useEffect(() => {
    themeRef.current = resolvedTheme;
    if (sceneControllerRef.current) {
      sceneControllerRef.current.applyTheme(resolvedTheme === 'dark');
    }
  }, [resolvedTheme]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
    if (sceneControllerRef.current) {
      sceneControllerRef.current.setReducedMotion(prefersReducedMotion);
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    if (!renderer || !renderer.getContext()) {
      setWebglFailed(true);
      return;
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

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 560;
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);

    // Responsive camera framing so the full ESP32 + OLED duo never clips on narrow viewports
    const getDefaultFraming = (w, h) => {
      const aspect = w / Math.max(h, 1);
      const zoomScale = aspect < 1.05 ? 1.55 : aspect < 1.45 ? 1.2 : 1.0;
      return {
        position: new THREE.Vector3(0, 2.85 * zoomScale, 5.75 * zoomScale),
        target: new THREE.Vector3(0, 0.1, 0),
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
    const initialFraming = updateCameraFraming(width, height, true);
    renderer.setSize(width, height, false);

    // 3-Point Apple Studio Lighting (soft key, cool rim, subtle ambient fill)
    const ambientFill = new THREE.HemisphereLight(0xffffff, 0xe5e7eb, 0.55);
    scene.add(ambientFill);

    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.55);
    keyLight.position.set(-4.5, 6.8, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcfe4ff, 0.95);
    rimLight.position.set(5.2, 3.8, -4.6);
    scene.add(rimLight);

    // Ground shadow catcher (adapts cleanly to Light #FFFFFF and Dark #000000)
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.13 });
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      shadowPlaneMat
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.58;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Subtle matte studio sweep disc for gentle ground reflection cue in dark mode
    const floorDiscMat = new THREE.MeshStandardMaterial({
      color: 0x0a0c10,
      roughness: 0.92,
      metalness: 0.05,
      transparent: true,
      opacity: 0,
    });
    const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(4.8, 48), floorDiscMat);
    floorDisc.rotation.x = -Math.PI / 2;
    floorDisc.position.y = -0.585;
    scene.add(floorDisc);

    // Build procedural hardware model
    const hardware = buildHardwareAssembly();
    const pivot = new THREE.Group();
    pivot.add(hardware.root);
    scene.add(pivot);

    // Soft radial contact shadows grounding ESP32 and OLED stand
    const espContactShadow = createContactShadow({
      width: 4.3,
      depth: 2.6,
      x: -1.1,
      y: -0.575,
      z: 0.06,
      opacity: 0.24,
    });
    const oledContactShadow = createContactShadow({
      width: 2.4,
      depth: 1.9,
      x: 1.65,
      y: -0.575,
      z: -0.05,
      opacity: 0.22,
    });
    scene.add(espContactShadow, oledContactShadow);

    // Studio environment texture management (RoomEnvironment + PMREMGenerator)
    let currentEnvRT = createStudioEnvironment(renderer);
    scene.environment = currentEnvRT.texture;

    const applyTheme = (isDark) => {
      scene.background = new THREE.Color(isDark ? 0x000000 : 0xffffff);
      scene.environmentIntensity = isDark ? 0.82 : 0.72;

      if (isDark) {
        ambientFill.color.setHex(0xdbe7ff);
        ambientFill.groundColor.setHex(0x090b10);
        ambientFill.intensity = 0.36;
        keyLight.intensity = 1.32;
        rimLight.intensity = 1.05;
        shadowPlaneMat.opacity = 0.38;
        floorDiscMat.opacity = 0.32;
        espContactShadow.material.opacity = 0.44;
        oledContactShadow.material.opacity = 0.4;
        renderer.toneMappingExposure = 1.0;
      } else {
        ambientFill.color.setHex(0xffffff);
        ambientFill.groundColor.setHex(0xe5e7eb);
        ambientFill.intensity = 0.52;
        keyLight.intensity = 1.36;
        rimLight.intensity = 0.72;
        shadowPlaneMat.opacity = 0.11;
        floorDiscMat.opacity = 0.0;
        espContactShadow.material.opacity = 0.24;
        oledContactShadow.material.opacity = 0.22;
        renderer.toneMappingExposure = 0.96;
      }

      renderer.render(scene, camera);
    };

    applyTheme(themeRef.current === 'dark');

    // Interaction state (damped parallax + optional horizontal drag-to-rotate)
    const state = {
      pointerX: 0,
      pointerY: 0,
      isDragging: false,
      dragLockedAxis: null, // 'x' | 'y' | null
      dragStartX: 0,
      dragStartY: 0,
      dragStartYaw: 0,
      userYawOffset: 0,
      currentYaw: 0,
      currentPitch: 0,
      isVisible: true,
      isPageVisible: !document.hidden,
      rafId: null,
      lastOledTick: -1,
    };

    // Static crisp studio angle when reduced-motion is enabled
    const applyStaticStudioPose = () => {
      pivot.position.y = 0;
      pivot.rotation.set(0.04, -0.06, 0);
      hardware.emeraldLedMat.emissiveIntensity = 0.85;
      hardware.blueLedMat.emissiveIntensity = 0.65;
      hardware.oledDisplay.draw(0, true);
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    };

    const inspector = createPartInspector({
      domElement: renderer.domElement,
      scene,
      camera,
      rootObject: hardware.root,
      parts: HERO_INSPECT_PARTS,
      defaultCameraPos: initialFraming.position.toArray(),
      defaultLookAt: initialFraming.target.toArray(),
      defaultCursor: 'grab',
      reducedMotionRef,
      onSelectChange: (part) => setSelectedPart(part),
      onRequestRender: () => {
        if (reducedMotionRef.current || state.rafId === null) {
          renderer.render(scene, camera);
        }
      },
    });
    inspector.setDefaultFraming(
      initialFraming.position,
      initialFraming.target,
      initialFraming.zoomScale
    );

    const clock = new THREE.Clock();

    const animate = () => {
      if (reducedMotionRef.current || !state.isVisible || !state.isPageVisible) {
        state.rafId = null;
        return;
      }

      state.rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const focused = inspector.isFocused();

      // Gentle idle floating motion (minimized while inspecting a part)
      pivot.position.y = Math.sin(t * 1.15) * (focused ? 0.01 : 0.045);

      // Damped mouse-follow parallax + horizontal drag offset
      const targetYaw = focused
        ? state.userYawOffset * 0.25 + state.pointerX * 0.04
        : state.userYawOffset + state.pointerX * 0.14 + Math.sin(t * 0.45) * 0.03;
      const targetPitch = focused
        ? 0.02 + state.pointerY * 0.025
        : 0.04 + state.pointerY * 0.08;

      state.currentYaw += (targetYaw - state.currentYaw) * 0.065;
      state.currentPitch += (targetPitch - state.currentPitch) * 0.065;

      pivot.rotation.y = state.currentYaw;
      pivot.rotation.x = state.currentPitch;

      // Smooth camera focus glide
      inspector.update(dt);

      // Subtle hardware LED pulses (no harsh glare)
      hardware.emeraldLedMat.emissiveIntensity = 0.65 + (Math.sin(t * 2.4) * 0.5 + 0.5) * 0.45;
      const txBlink = Math.sin(t * 5.2) > 0.65 ? 0.95 : 0.25;
      hardware.blueLedMat.emissiveIntensity += (txBlink - hardware.blueLedMat.emissiveIntensity) * 0.2;

      // Update OLED telemetry canvas cleanly at ~1.5Hz
      const oledTick = Math.floor(t * 1.5);
      if (oledTick !== state.lastOledTick) {
        state.lastOledTick = oledTick;
        hardware.oledDisplay.draw(oledTick, false);
      }

      renderer.render(scene, camera);
    };

    const startLoopIfAllowed = () => {
      if (reducedMotionRef.current) {
        stopLoop();
        applyStaticStudioPose();
        return;
      }
      if (state.isVisible && state.isPageVisible && state.rafId === null) {
        clock.getDelta();
        state.rafId = requestAnimationFrame(animate);
      }
    };

    sceneControllerRef.current = {
      applyTheme,
      resetInspector: () => inspector.reset(),
      setReducedMotion: (reduced) => {
        if (reduced) {
          stopLoop();
          inspector.snapCameraToDesired();
          applyStaticStudioPose();
        } else {
          startLoopIfAllowed();
        }
      },
    };

    // Pointer listeners (non-blocking vertical scroll via touch-action: pan-y)
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        state.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        state.pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }

      if (!state.isDragging || reducedMotionRef.current) return;

      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;

      if (!state.dragLockedAxis && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        state.dragLockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      }

      if (state.dragLockedAxis === 'x') {
        const nextYaw = state.dragStartYaw + dx * 0.0055;
        state.userYawOffset = Math.max(-0.85, Math.min(0.85, nextYaw));
      }
    };

    const onPointerDown = (e) => {
      if (reducedMotionRef.current) return;
      if (e.target !== renderer.domElement) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      state.isDragging = true;
      state.dragLockedAxis = null;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.dragStartYaw = state.userYawOffset;
    };

    const onPointerUp = () => {
      state.isDragging = false;
      state.dragLockedAxis = null;
    };

    const onPointerLeave = () => {
      state.isDragging = false;
      state.dragLockedAxis = null;
      state.pointerX = 0;
      state.pointerY = 0;
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // Pause rAF when Hero scrolls out of viewport
    let intersectionObserver = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          state.isVisible = entry ? entry.isIntersecting : true;
          if (state.isVisible) {
            startLoopIfAllowed();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(container);
    }

    // Pause rAF when tab is hidden
    const onVisibilityChange = () => {
      state.isPageVisible = !document.hidden;
      if (state.isPageVisible) {
        startLoopIfAllowed();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Handle WebGL context loss gracefully
    const onContextLost = (e) => {
      e.preventDefault();
      stopLoop();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    // Responsive ResizeObserver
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
      if (reducedMotionRef.current) {
        renderer.render(scene, camera);
      }
    };

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', handleResize, { passive: true });
    }

    // Kick off initial render or animation loop
    if (reducedMotionRef.current) {
      applyStaticStudioPose();
    } else {
      startLoopIfAllowed();
    }

    // Clean disposal on unmount
    return () => {
      sceneControllerRef.current = null;
      stopLoop();
      inspector.dispose();

      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      if (intersectionObserver) intersectionObserver.disconnect();
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', handleResize);
      }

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
            mat.dispose();
          });
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return <HardwareHeroFallback />;
  }

  return (
    <div className="relative w-full h-full select-none bg-white dark:bg-black">
      <div
        ref={containerRef}
        role="img"
        aria-label="Interactive 3D showcase of an ESP32 development board paired with a live I2C OLED telemetry display"
        className="w-full h-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}
      />
      <PartInspectorOverlay
        selectedPart={selectedPart}
        onClose={handleCloseInspector}
      />
    </div>
  );
}
