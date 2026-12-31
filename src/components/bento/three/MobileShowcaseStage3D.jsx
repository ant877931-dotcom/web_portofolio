import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Smartphone } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import usePrefersReducedMotion from '../../../hooks/usePrefersReducedMotion';
import {
  createRoundedRectShape,
  createBrushedMetalRoughnessMap,
  createContactShadow,
  initBentoStudioStage,
} from './studioStage';
import { createPartInspector, tagInspectable } from './partInspector';
import PartInspectorOverlay from './PartInspectorOverlay';
import StageSkeleton from './StageSkeleton';

const MOBILE_SHOWCASE_PARTS = {
  'app-display': {
    id: 'app-display',
    title: 'Interactive App Display',
    spec: 'Flutter · Offline-First UI',
    description:
      'Showcases PaceLab Pro, TRAPROLEET, lelescan_ai, and Smart_absention with responsive local state and PDF/ML workflows.',
    focusPos: [-0.25, 0.22, 3.65],
    focusTarget: [0, -0.15, 0.06],
  },
  'device-chassis': {
    id: 'device-chassis',
    title: 'Unibody Device Chassis',
    spec: 'Cross-Platform Mobile Runtime',
    description:
      'Represents production Android/Web builds running local persistence, timers, and on-device inference models.',
    focusPos: [1.35, 0.28, 3.95],
    focusTarget: [0, -0.18, 0],
  },
};

const APP_ORDER = ['lelescan', 'pacelab', 'traproleet', 'absention'];

const PACELAB_PRESETS = {
  '5K': {
    label: '5K TARGET',
    pace: '3:58 /km',
    splits: [
      { lap: '400m', val: '1:35' },
      { lap: '1000m', val: '3:58' },
      { lap: 'FINISH', val: '19:50' },
    ],
  },
  '10K': {
    label: '10K TARGET',
    pace: '4:10 /km',
    splits: [
      { lap: '400m', val: '1:40' },
      { lap: '1000m', val: '4:10' },
      { lap: 'FINISH', val: '41:40' },
    ],
  },
  '21.1K': {
    label: 'HM TARGET',
    pace: '4:25 /km',
    splits: [
      { lap: '400m', val: '1:46' },
      { lap: '1000m', val: '4:25' },
      { lap: 'FINISH', val: '1:33:11' },
    ],
  },
};

function drawRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Render crisp high-DPI (720x1480) Flutter mobile app UI onto CanvasTexture.
 * Uses uniform high-DPI scaling so circles and typography render razor-sharp with zero distortion.
 */
function drawPhoneScreen(ctx, pixelW, pixelH, activeApp, raceDistance) {
  ctx.save();
  const scale = pixelW / 512; // 720 / 512 = 1.40625
  ctx.scale(scale, scale);

  const W = 512;
  const H = pixelH / scale; // ~1052.44

  // Deep Apple-style dark obsidian app surface for sharp legibility under glass
  ctx.fillStyle = '#090A0D';
  ctx.fillRect(0, 0, W, H);

  // Status bar + Dynamic Island
  ctx.fillStyle = '#F5F5F7';
  ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('9:41', 38, 46);

  // Dynamic Island pill
  ctx.fillStyle = '#000000';
  drawRoundRect(ctx, W / 2 - 74, 26, 148, 38, 19);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Subtle front camera optical lens with blue/violet AR glint inside Dynamic Island
  ctx.fillStyle = '#0E1422';
  ctx.beginPath();
  ctx.arc(W / 2 + 44, 45, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 130, 246, 0.55)';
  ctx.beginPath();
  ctx.arc(W / 2 + 42, 43, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Battery icon right
  ctx.strokeStyle = '#F5F5F7';
  ctx.lineWidth = 2;
  drawRoundRect(ctx, W - 78, 36, 38, 20, 5);
  ctx.stroke();
  ctx.fillStyle = '#30D158';
  drawRoundRect(ctx, W - 74, 40, 26, 12, 3);
  ctx.fill();

  // App Header
  const titles = {
    lelescan: ['lelescan_ai', 'YOLO Fish Scan · Flutter'],
    pacelab: ['PaceLab Pro', 'Split Calculator · Flutter'],
    traproleet: ['TRAPROLEET', 'Streak Calendar · Flutter'],
    absention: ['Smart_absention', 'OpenAI + Attend · Flutter'],
  };
  const [title, subtitle] = titles[activeApp] || titles.lelescan;

  ctx.fillStyle = '#F5F5F7';
  ctx.font = '700 34px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, 34, 122);

  ctx.fillStyle = '#8E8E93';
  ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(subtitle, 34, 158);

  // Subtle divider
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fillRect(34, 186, W - 68, 1.5);

  if (activeApp === 'lelescan') {
    // Camera viewfinder frame
    ctx.fillStyle = '#121318';
    drawRoundRect(ctx, 34, 214, W - 68, 376, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle viewfinder corner ticks
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    const vx = 58;
    const vy = 240;
    const vw = W - 116;
    const vh = 324;
    ctx.beginPath();
    ctx.moveTo(vx, vy + 24); ctx.lineTo(vx, vy); ctx.lineTo(vx + 24, vy);
    ctx.moveTo(vx + vw - 24, vy); ctx.lineTo(vx + vw, vy); ctx.lineTo(vx + vw, vy + 24);
    ctx.moveTo(vx, vy + vh - 24); ctx.lineTo(vx, vy + vh); ctx.lineTo(vx + 24, vy + vh);
    ctx.moveTo(vx + vw - 24, vy + vh); ctx.lineTo(vx + vw, vy + vh); ctx.lineTo(vx + vw, vy + vh - 24);
    ctx.stroke();

    // Catfish silhouette
    ctx.fillStyle = '#3E424A';
    ctx.beginPath();
    ctx.ellipse(W / 2 + 12, 416, 118, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 102, 416);
    ctx.lineTo(W / 2 - 154, 382);
    ctx.lineTo(W / 2 - 154, 450);
    ctx.closePath();
    ctx.fill();

    // Whiskers
    ctx.strokeStyle = '#7A808C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 + 128, 408); ctx.lineTo(W / 2 + 168, 388);
    ctx.moveTo(W / 2 + 128, 424); ctx.lineTo(W / 2 + 168, 444);
    ctx.stroke();

    // YOLO Bounding Box
    ctx.strokeStyle = '#2997FF';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    drawRoundRect(ctx, 84, 354, W - 168, 126, 10);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label pill
    ctx.fillStyle = '#0071E3';
    drawRoundRect(ctx, 84, 310, 244, 38, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 21px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('aeromonas 0.94', 98, 330);

    // Inference metrics card
    ctx.fillStyle = '#15171D';
    drawRoundRect(ctx, 34, 620, W - 68, 138, 20);
    ctx.fill();
    ctx.fillStyle = '#30D158';
    ctx.font = '600 22px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('TFLite · 24ms ON-DEVICE', 58, 664);
    ctx.fillStyle = '#A1A1A6';
    ctx.font = '500 21px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Action: Isolate + Salt Bath', 58, 716);

    // Confidence bar
    ctx.fillStyle = '#15171D';
    drawRoundRect(ctx, 34, 784, W - 68, 124, 20);
    ctx.fill();
    ctx.fillStyle = '#A1A1A6';
    ctx.font = '500 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Detection Confidence', 58, 826);
    ctx.fillStyle = '#F5F5F7';
    ctx.textAlign = 'right';
    ctx.font = '700 22px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('94.2%', W - 58, 826);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#262830';
    drawRoundRect(ctx, 58, 862, W - 116, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#2997FF';
    drawRoundRect(ctx, 58, 862, (W - 116) * 0.94, 16, 8);
    ctx.fill();
  } else if (activeApp === 'pacelab') {
    const preset = PACELAB_PRESETS[raceDistance] || PACELAB_PRESETS['5K'];
    const distances = ['5K', '10K', '21.1K'];

    // Distance segmented bar
    ctx.fillStyle = '#16181E';
    drawRoundRect(ctx, 34, 216, W - 68, 64, 16);
    ctx.fill();

    const segW = (W - 84) / 3;
    distances.forEach((d, idx) => {
      const isAct = d === raceDistance;
      const sx = 42 + idx * segW;
      if (isAct) {
        ctx.fillStyle = '#F5F5F7';
        drawRoundRect(ctx, sx, 224, segW, 48, 12);
        ctx.fill();
      }
      ctx.fillStyle = isAct ? '#111113' : '#8E8E93';
      ctx.font = '700 22px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(d, sx + segW / 2, 249);
    });

    // Big Target Pace Hero Card
    ctx.fillStyle = '#14161C';
    drawRoundRect(ctx, 34, 310, W - 68, 224, 22);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8E8E93';
    ctx.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(preset.label, 60, 358);

    ctx.fillStyle = '#2997FF';
    ctx.font = '700 62px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(preset.pace, 58, 440);

    ctx.fillStyle = '#30D158';
    ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Even Split Pacing Strategy', 60, 498);

    // 3 Split Cards
    const cardW = (W - 92) / 3;
    preset.splits.forEach((s, idx) => {
      const cx = 34 + idx * (cardW + 12);
      ctx.fillStyle = '#16181E';
      drawRoundRect(ctx, cx, 566, cardW, 154, 18);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#8E8E93';
      ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(s.lap, cx + cardW / 2, 616);

      ctx.fillStyle = '#F5F5F7';
      ctx.font = '700 26px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillText(s.val, cx + cardW / 2, 670);
    });

    // Negative split progression bars
    ctx.fillStyle = '#14161C';
    drawRoundRect(ctx, 34, 750, W - 68, 162, 20);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#A1A1A6';
    ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Lap Consistency Telemetry', 58, 790);

    const bars = [0.68, 0.74, 0.72, 0.76, 0.82, 0.88, 0.94];
    bars.forEach((b, i) => {
      const bx = 58 + i * 56;
      const bh = Math.round(b * 72);
      ctx.fillStyle = i >= 5 ? '#2997FF' : 'rgba(41, 151, 255, 0.45)';
      drawRoundRect(ctx, bx, 888 - bh, 38, bh, 6);
      ctx.fill();
    });
  } else if (activeApp === 'traproleet') {
    // Summary banner
    ctx.fillStyle = '#14161C';
    drawRoundRect(ctx, 34, 216, W - 68, 130, 22);
    ctx.fill();
    ctx.fillStyle = '#F5F5F7';
    ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('21-Day Block (19/21)', 58, 266);
    ctx.fillStyle = '#30D158';
    ctx.font = '600 22px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('+12% TRAINING LOAD', 58, 310);

    // 7x3 Streak Grid
    const streak = [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1];
    const cols = 7;
    const cellSize = 52;
    const gap = 12;
    const gridStartX = (W - (cols * cellSize + (cols - 1) * gap)) / 2;
    const gridStartY = 388;

    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    ctx.textAlign = 'center';
    ctx.font = '600 18px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = '#8E8E93';
    days.forEach((d, i) => {
      ctx.fillText(d, gridStartX + i * (cellSize + gap) + cellSize / 2, gridStartY - 18);
    });

    streak.forEach((done, i) => {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const cx = gridStartX + col * (cellSize + gap);
      const cy = gridStartY + row * (cellSize + gap);
      ctx.fillStyle = done
        ? i >= 18
          ? '#2997FF'
          : 'rgba(41, 151, 255, 0.55)'
        : '#24262C';
      drawRoundRect(ctx, cx, cy, cellSize, cellSize, 12);
      ctx.fill();
    });

    // Legend
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2997FF';
    drawRoundRect(ctx, 42, 620, 22, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#A1A1A6';
    ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Active Session', 76, 631);

    ctx.fillStyle = '#24262C';
    drawRoundRect(ctx, 252, 620, 22, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#A1A1A6';
    ctx.fillText('Recovery', 286, 631);

    // Consistency stat card
    ctx.fillStyle = '#14161C';
    drawRoundRect(ctx, 34, 686, W - 68, 222, 22);
    ctx.fill();
    ctx.fillStyle = '#8E8E93';
    ctx.font = '600 19px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('CURRENT STREAK', 58, 736);
    ctx.fillStyle = '#F5F5F7';
    ctx.font = '700 54px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('9 DAYS', 58, 804);
    ctx.fillStyle = '#30D158';
    ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('90.5% adherence this block', 58, 864);
  } else {
    // Smart_absention
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    drawRoundRect(ctx, 34, 216, W - 68, 94, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(48, 209, 88, 0.38)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#30D158';
    ctx.font = '700 24px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('CHECK-IN 07:54', 58, 263);
    ctx.textAlign = 'right';
    ctx.fillText('VERIFIED', W - 58, 263);

    // OpenAI Assistant Card
    ctx.textAlign = 'left';
    ctx.fillStyle = '#14161C';
    drawRoundRect(ctx, 34, 344, W - 68, 286, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(41, 151, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#2997FF';
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('OpenAI Assistant', 58, 392);

    ctx.fillStyle = '#F5F5F7';
    ctx.font = '500 26px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Weekly attendance: 96%.', 58, 452);
    ctx.fillStyle = '#D2D2D7';
    ctx.fillText('Zero unexcused absences', 58, 496);
    ctx.fillText('logged this week.', 58, 538);

    // 5-day attendance row
    ctx.fillStyle = '#14161C';
    drawRoundRect(ctx, 34, 662, W - 68, 240, 22);
    ctx.fill();
    ctx.fillStyle = '#8E8E93';
    ctx.font = '600 19px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('WEEKLY VERIFICATION', 58, 712);

    const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
    const pillW = 72;
    const pGap = 14;
    const startX = (W - (5 * pillW + 4 * pGap)) / 2;
    weekdays.forEach((day, i) => {
      const px = startX + i * (pillW + pGap);
      ctx.fillStyle = 'rgba(48, 209, 88, 0.16)';
      drawRoundRect(ctx, px, 760, pillW, 104, 14);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#A1A1A6';
      ctx.font = '600 16px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillText(day, px + pillW / 2, 792);
      ctx.fillStyle = '#30D158';
      ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('OK', px + pillW / 2, 836);
    });
  }

  // Bottom home indicator bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  drawRoundRect(ctx, W / 2 - 78, H - 30, 156, 8, 4);
  ctx.fill();

  ctx.restore();
}

function buildSmartphoneModel() {
  const root = new THREE.Group();
  const chassisGroup = tagInspectable(new THREE.Group(), 'device-chassis');
  const displayGroup = tagInspectable(new THREE.Group(), 'app-display');
  root.add(chassisGroup, displayGroup);

  const phoneW = 1.48;
  const phoneH = 3.02;
  const phoneD = 0.135;

  const brushedRoughness = createBrushedMetalRoughnessMap({ base: 86, variance: 28, horizontal: false });

  // Chamfered matte natural titanium unibody frame
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xc4c3be,
    roughness: 0.34,
    roughnessMap: brushedRoughness,
    metalness: 0.88,
  });
  const antennaBandMat = new THREE.MeshStandardMaterial({
    color: 0x76777c,
    roughness: 0.55,
    metalness: 0.2,
  });
  const backMatteMat = new THREE.MeshStandardMaterial({
    color: 0x24262b,
    roughness: 0.58,
    metalness: 0.24,
  });
  const darkRecessMat = new THREE.MeshStandardMaterial({
    color: 0x0c0d10,
    roughness: 0.72,
    metalness: 0.15,
  });
  const frontBezelGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x040507,
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  // Extruded chamfered titanium unibody chassis
  const bodyShape = createRoundedRectShape(phoneW, phoneH, 0.24);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: phoneD,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 5,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, titaniumMat);
  bodyMesh.position.z = -phoneD / 2;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  chassisGroup.add(bodyMesh);

  // Subtle antenna band inlays on left & right titanium rails
  [-1, 1].forEach((side) => {
    [1.06, -1.06].forEach((ay) => {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, phoneD + 0.012), antennaBandMat);
      band.position.set(side * (phoneW / 2 + 0.018), ay, 0);
      chassisGroup.add(band);
    });
  });

  // Subtle matte frosted back glass plate
  const backShape = createRoundedRectShape(phoneW - 0.04, phoneH - 0.04, 0.22);
  const backGeo = new THREE.ShapeGeometry(backShape);
  const backPlate = new THREE.Mesh(backGeo, backMatteMat);
  backPlate.rotation.y = Math.PI;
  backPlate.position.z = -phoneD / 2 - 0.023;
  chassisGroup.add(backPlate);

  // Front obsidian glass bezel
  const frontGlass = new THREE.Mesh(
    new THREE.ShapeGeometry(createRoundedRectShape(phoneW - 0.028, phoneH - 0.028, 0.22)),
    frontBezelGlassMat
  );
  frontGlass.position.z = phoneD / 2 + 0.023;
  chassisGroup.add(frontGlass);

  // Chamfered side titanium hardware buttons (Power, Action, Vol Up, Vol Down)
  const makeSideButton = (x, y, h) => {
    const btnShape = createRoundedRectShape(0.046, h, 0.02);
    const btnGeo = new THREE.ExtrudeGeometry(btnShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    btnGeo.rotateY(Math.PI / 2);
    const btn = new THREE.Mesh(btnGeo, titaniumMat);
    btn.position.set(x, y, 0);
    btn.castShadow = true;
    chassisGroup.add(btn);
  };

  makeSideButton(phoneW / 2 + 0.014, 0.36, 0.34); // Power button (right)
  makeSideButton(-phoneW / 2 - 0.036, 0.8, 0.13); // Action button (left)
  makeSideButton(-phoneW / 2 - 0.036, 0.48, 0.23); // Volume Up (left)
  makeSideButton(-phoneW / 2 - 0.036, 0.16, 0.23); // Volume Down (left)

  // Bottom USB-C port cavity & speaker micro-perforations
  const usbSlot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.016, 0.056), darkRecessMat);
  usbSlot.position.set(0, -phoneH / 2 - 0.019, 0);
  chassisGroup.add(usbSlot);

  const holeGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.016, 8);
  [-0.36, -0.31, -0.26, 0.26, 0.31, 0.36, 0.41].forEach((hx) => {
    const hole = new THREE.Mesh(holeGeo, darkRecessMat);
    hole.position.set(hx, -phoneH / 2 - 0.019, 0);
    chassisGroup.add(hole);
  });

  // High-DPI 720x1480 CanvasTexture Screen
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 720;
  screenCanvas.height = 1480;
  const screenCtx = screenCanvas.getContext('2d');
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = 4;

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissiveMap: screenTexture,
    emissive: 0xffffff,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.04,
  });

  // Rounded-corner UV-normalized OLED screen mesh
  const screenW = phoneW - 0.095;
  const screenH = phoneH - 0.095;
  const screenShape = createRoundedRectShape(screenW, screenH, 0.19);
  const screenGeo = new THREE.ShapeGeometry(screenShape, 16);

  const posAttr = screenGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    uvArr[i * 2] = (x + screenW / 2) / screenW;
    uvArr[i * 2 + 1] = (y + screenH / 2) / screenH;
  }
  screenGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = phoneD / 2 + 0.025;
  displayGroup.add(screenMesh);

  // Dedicated MeshPhysicalMaterial glass cover layer (clearcoat: 1, roughness: 0.08)
  // catches studio highlights from RoomEnvironment as the phone tilts between tabs
  const coverGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.9,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  });
  const coverGlassGeo = new THREE.ShapeGeometry(
    createRoundedRectShape(phoneW - 0.036, phoneH - 0.036, 0.215),
    16
  );
  const coverGlassMesh = new THREE.Mesh(coverGlassGeo, coverGlassMat);
  coverGlassMesh.position.z = phoneD / 2 + 0.028;
  coverGlassMesh.userData.skipInspectRaycast = true;
  root.add(coverGlassMesh);

  return {
    root,
    screenCanvas,
    screenCtx,
    screenTexture,
  };
}

export default function MobileShowcaseStage3D({ activeApp, raceDistance }) {
  const containerRef = useRef(null);
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);

  const themeRef = useRef(resolvedTheme);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const appStateRef = useRef({ activeApp, raceDistance });
  const prevAppIdxRef = useRef(APP_ORDER.indexOf(activeApp));
  const controllerRef = useRef(null);

  const handleCloseInspector = useCallback(() => {
    controllerRef.current?.resetInspector();
  }, []);

  useEffect(() => {
    const nextIdx = APP_ORDER.indexOf(activeApp);
    const prevIdx = prevAppIdxRef.current;
    const dir = nextIdx >= prevIdx ? 1 : -1;
    prevAppIdxRef.current = nextIdx;

    appStateRef.current = { activeApp, raceDistance };
    controllerRef.current?.onAppUpdate(nextIdx !== prevIdx ? dir : 0);
  }, [activeApp, raceDistance]);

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
      fov: 32,
      cameraPosition: [0, 0.35, 5.2],
      lookAt: [0, 0.0, 0],
      shadowY: -1.78,
      floorRadius: 3.4,
    });

    if (!stage) {
      setWebglFailed(true);
      return;
    }

    const { renderer, scene, camera, applyTheme, updateCameraFraming, dispose } = stage;

    const phone = buildSmartphoneModel();
    const pivot = new THREE.Group();
    pivot.add(phone.root);
    scene.add(pivot);

    // Soft radial contact shadow grounding the floating flagship smartphone
    const phoneShadow = createContactShadow({
      width: 2.2,
      depth: 1.25,
      x: 0,
      y: -1.775,
      z: 0,
      opacity: 0.24,
    });
    scene.add(phoneShadow);
    applyTheme(themeRef.current === 'dark');

    const repaintScreen = () => {
      const { activeApp: app, raceDistance: dist } = appStateRef.current;
      drawPhoneScreen(
        phone.screenCtx,
        phone.screenCanvas.width,
        phone.screenCanvas.height,
        app,
        dist
      );
      phone.screenTexture.needsUpdate = true;
    };

    const state = {
      pointerX: 0,
      pointerY: 0,
      currentYaw: -0.14,
      currentPitch: 0.04,
      currentRoll: 0,
      kickYaw: 0,
      kickRoll: 0,
      isVisible: true,
      isPageVisible: !document.hidden,
      rafId: null,
    };

    const inspector = createPartInspector({
      domElement: renderer.domElement,
      scene,
      camera,
      rootObject: phone.root,
      parts: MOBILE_SHOWCASE_PARTS,
      defaultCameraPos: [0, 0.35, 5.2],
      defaultLookAt: [0, 0.0, 0],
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
      container.clientHeight || 360,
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
      pivot.rotation.set(0.04, -0.14, 0);
      inspector.snapCameraToDesired();
      repaintScreen();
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

      // Smooth damped decay of tab-change tilt impulse
      const decay = Math.exp(-5.5 * dt);
      state.kickYaw *= decay;
      state.kickRoll *= decay;

      // Gentle float + mouse-follow parallax + damped tab-switch tilt (minimized when inspecting)
      pivot.position.y = Math.sin(t * 1.15) * (focused ? 0.01 : 0.04);
      const targetYaw =
        (focused ? -0.06 : -0.14) + state.pointerX * (focused ? 0.06 : 0.24) + state.kickYaw;
      const targetPitch = (focused ? 0.02 : 0.04) + state.pointerY * (focused ? 0.03 : 0.12);
      const targetRoll = -state.pointerX * (focused ? 0.01 : 0.03) + state.kickRoll;

      state.currentYaw += (targetYaw - state.currentYaw) * 0.1;
      state.currentPitch += (targetPitch - state.currentPitch) * 0.1;
      state.currentRoll += (targetRoll - state.currentRoll) * 0.1;

      pivot.rotation.y = state.currentYaw;
      pivot.rotation.x = state.currentPitch;
      pivot.rotation.z = state.currentRoll;

      inspector.update(dt);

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
      onAppUpdate: (dir) => {
        repaintScreen();
        if (dir !== 0 && !reducedMotionRef.current) {
          state.kickYaw = dir * 0.42;
          state.kickRoll = -dir * 0.075;
        }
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

    repaintScreen();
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
        icon={Smartphone}
        label="Flutter 3D Smartphone Stage (WebGL Unavailable)"
        heightClass="h-[340px] sm:h-[380px]"
      />
    );
  }

  return (
    <div className="relative w-full h-[340px] sm:h-[380px] rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#111113] select-none">
      <div
        ref={containerRef}
        role="img"
        aria-label={`Interactive 3D bezel-less smartphone showcasing ${activeApp} Flutter mobile application`}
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
