import * as THREE from 'three';

const HOVER_COLOR = new THREE.Color(0x2997ff);
const SELECT_COLOR = new THREE.Color(0x2997ff);
const CLICK_MOVE_THRESHOLD_PX = 6;
const HOVER_THROTTLE_MS = 33;

/**
 * Tag a THREE.Object3D / THREE.Group as an inspectable hardware sub-assembly.
 */
export function tagInspectable(object, inspectId) {
  if (object) {
    object.userData.inspectId = inspectId;
  }
  return object;
}

/**
 * Collect meshes owned directly by `rootGroup` for `inspectId`, stopping at any nested
 * child group that declares a different `userData.inspectId`.
 */
function collectOwnedMeshes(rootGroup, inspectId, out = []) {
  rootGroup.children.forEach((child) => {
    if (child.userData?.inspectId && child.userData.inspectId !== inspectId) {
      return;
    }
    if (child.isMesh) {
      out.push(child);
    }
    if (child.children && child.children.length > 0) {
      collectOwnedMeshes(child, inspectId, out);
    }
  });
  return out;
}

/**
 * Walk upward from a raycast hit object to find the closest ancestor with a registered inspectId.
 */
function findInspectId(object, partsMap) {
  let curr = object;
  while (curr) {
    const id = curr.userData?.inspectId;
    if (id && partsMap[id]) {
      return id;
    }
    curr = curr.parent;
  }
  return null;
}

/**
 * Create a reusable Three.js 3D Part Inspector controller:
 * - Throttled raycasting on pointermove with subtle emissive highlight + pointer cursor
 * - Click-vs-drag detection (< 6px pointer movement) so drag-to-rotate never triggers selection
 * - Smooth camera position & lookAt lerp toward focused part (instant snap under reduced motion)
 * - Clean material isolation per inspectable sub-assembly so shared materials never bleed
 */
export function createPartInspector({
  domElement,
  scene,
  camera,
  rootObject,
  parts,
  defaultCameraPos,
  defaultLookAt,
  defaultCursor = '',
  reducedMotionRef,
  onSelectChange,
  onRequestRender,
}) {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const defaultPos = new THREE.Vector3(...defaultCameraPos);
  const defaultTarget = new THREE.Vector3(...defaultLookAt);
  let currentZoomScale = 1;

  const currentTarget = defaultTarget.clone();
  const desiredPos = defaultPos.clone();
  const desiredTarget = defaultTarget.clone();
  const tempOffset = new THREE.Vector3();

  let hoveredId = null;
  let selectedId = null;
  let pointerDown = false;
  let downX = 0;
  let downY = 0;
  let lastHoverCheck = 0;
  let disposed = false;

  // Map<inspectId, Array<{ mat, baseEmissive, baseIntensity, hasEmissiveMap }>>
  const groupMaterialRecords = new Map();
  const raycastTargets = [];

  // Register inspectable groups and isolate materials per inspectId
  const registerGroups = () => {
    const foundGroups = new Map();
    rootObject.traverse((obj) => {
      const id = obj.userData?.inspectId;
      if (id && parts[id]) {
        if (!foundGroups.has(id)) {
          foundGroups.set(id, []);
        }
        foundGroups.get(id).push(obj);
      }
    });

    foundGroups.forEach((groups, id) => {
      const cloneCache = new Map();
      const records = [];
      const seenClones = new Set();

      const processMat = (mat) => {
        if (!mat) return mat;
        // Skip non-emissive materials, ultra-sheer glass overlays, or explicitly excluded animated mats
        const isEligible =
          Boolean(mat.emissive) &&
          !mat.userData?.skipInspectTint &&
          !(mat.transparent && mat.opacity < 0.22);

        if (!isEligible) return mat;

        if (cloneCache.has(mat)) {
          return cloneCache.get(mat);
        }

        const cloned = mat.clone();
        cloneCache.set(mat, cloned);

        if (!seenClones.has(cloned)) {
          seenClones.add(cloned);
          records.push({
            mat: cloned,
            baseEmissive: cloned.emissive.clone(),
            baseIntensity: cloned.emissiveIntensity ?? 1,
            hasEmissiveMap: Boolean(cloned.emissiveMap),
          });
        }
        return cloned;
      };

      groups.forEach((group) => {
        const meshes = collectOwnedMeshes(group, id);
        if (group.isMesh) {
          meshes.push(group);
        }
        meshes.forEach((mesh) => {
          if (mesh.userData?.skipInspectRaycast) return;
          raycastTargets.push(mesh);

          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((m) => processMat(m));
          } else if (mesh.material) {
            mesh.material = processMat(mesh.material);
          }
        });
      });

      groupMaterialRecords.set(id, records);
    });
  };

  registerGroups();

  const applyHighlightState = () => {
    groupMaterialRecords.forEach((records, id) => {
      const isSelected = id === selectedId;
      const isHovered = id === hoveredId;

      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        const { mat, baseEmissive, baseIntensity, hasEmissiveMap } = rec;

        if (isSelected || isHovered) {
          if (hasEmissiveMap) {
            // Keep displays/screens razor-sharp: gently boost emissive intensity without tinting text
            mat.emissive.copy(baseEmissive);
            mat.emissiveIntensity = baseIntensity + (isSelected ? 0.12 : 0.07);
          } else {
            const targetColor = isSelected ? SELECT_COLOR : HOVER_COLOR;
            const blend = isSelected ? 0.52 : 0.36;
            mat.emissive.copy(baseEmissive).lerp(targetColor, blend);
            mat.emissiveIntensity = Math.max(baseIntensity, isSelected ? 0.3 : 0.2);
          }
        } else {
          mat.emissive.copy(baseEmissive);
          mat.emissiveIntensity = baseIntensity;
        }
      }
    });
  };

  const computeDesiredFraming = () => {
    if (selectedId && parts[selectedId]) {
      const part = parts[selectedId];
      desiredTarget.set(...part.focusTarget);
      desiredPos.set(...part.focusPos);

      // Pull back slightly on narrow mobile viewports so focused parts never clip
      if (currentZoomScale > 1.01) {
        const focusScale = 1 + (currentZoomScale - 1) * 0.65;
        tempOffset.subVectors(desiredPos, desiredTarget).multiplyScalar(focusScale);
        desiredPos.copy(desiredTarget).add(tempOffset);
      }
    } else {
      desiredPos.copy(defaultPos);
      desiredTarget.copy(defaultTarget);
    }
  };

  const snapCameraToDesired = () => {
    camera.position.copy(desiredPos);
    currentTarget.copy(desiredTarget);
    camera.lookAt(currentTarget);
  };

  const selectPart = (nextId) => {
    const normalized = nextId && parts[nextId] ? nextId : null;
    if (normalized === selectedId) return;

    selectedId = normalized;
    computeDesiredFraming();
    applyHighlightState();

    if (reducedMotionRef?.current) {
      snapCameraToDesired();
    }

    onSelectChange?.(selectedId ? parts[selectedId] : null);
    onRequestRender?.();
  };

  const setHovered = (nextId) => {
    if (nextId === hoveredId) return;
    hoveredId = nextId;
    domElement.style.cursor = hoveredId ? 'pointer' : defaultCursor;
    applyHighlightState();
    onRequestRender?.();
  };

  const raycastAtClientPoint = (clientX, clientY) => {
    const rect = domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    for (let i = 0; i < hits.length; i++) {
      const hitObj = hits[i].object;
      if (!hitObj.visible) continue;
      const id = findInspectId(hitObj, parts);
      if (id) return id;
    }
    return null;
  };

  const onPointerMove = (e) => {
    if (disposed) return;

    if (pointerDown) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved >= CLICK_MOVE_THRESHOLD_PX && hoveredId !== null) {
        setHovered(null);
      }
      return;
    }

    const now = performance.now();
    if (now - lastHoverCheck < HOVER_THROTTLE_MS) return;
    lastHoverCheck = now;

    const hitId = raycastAtClientPoint(e.clientX, e.clientY);
    setHovered(hitId);
  };

  const onPointerDown = (e) => {
    if (disposed) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerDown = true;
    downX = e.clientX;
    downY = e.clientY;
  };

  const onPointerUp = (e) => {
    if (disposed || !pointerDown) return;
    pointerDown = false;

    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist >= CLICK_MOVE_THRESHOLD_PX) return;

    const hitId = raycastAtClientPoint(e.clientX, e.clientY);
    if (hitId) {
      selectPart(hitId === selectedId ? null : hitId);
    } else if (selectedId !== null) {
      selectPart(null);
    }
  };

  const onPointerLeave = () => {
    if (disposed) return;
    pointerDown = false;
    setHovered(null);
  };

  domElement.addEventListener('pointermove', onPointerMove, { passive: true });
  domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
  domElement.addEventListener('pointerup', onPointerUp, { passive: true });
  domElement.addEventListener('pointerleave', onPointerLeave, { passive: true });

  const setDefaultFraming = (pos, target, zoomScale = 1) => {
    defaultPos.copy(pos);
    defaultTarget.copy(target);
    currentZoomScale = zoomScale;
    computeDesiredFraming();
    if (reducedMotionRef?.current || selectedId === null) {
      snapCameraToDesired();
    }
  };

  const update = (dt) => {
    if (disposed) return;
    if (reducedMotionRef?.current) {
      snapCameraToDesired();
      return;
    }

    const alpha = 1 - Math.exp(-6.5 * Math.min(dt, 0.05));
    camera.position.lerp(desiredPos, alpha);
    currentTarget.lerp(desiredTarget, alpha);
    camera.lookAt(currentTarget);
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;

    domElement.removeEventListener('pointermove', onPointerMove);
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('pointerup', onPointerUp);
    domElement.removeEventListener('pointerleave', onPointerLeave);

    domElement.style.cursor = defaultCursor;
    hoveredId = null;
    selectedId = null;
    applyHighlightState();
    groupMaterialRecords.clear();
    raycastTargets.length = 0;
  };

  return {
    update,
    selectPart,
    reset: () => selectPart(null),
    isFocused: () => selectedId !== null,
    getSelectedId: () => selectedId,
    setDefaultFraming,
    snapCameraToDesired,
    dispose,
  };
}
