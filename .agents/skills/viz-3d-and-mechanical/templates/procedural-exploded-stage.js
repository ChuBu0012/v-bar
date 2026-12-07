/**
 * Starter Template: Procedural Exploded 3D Mechanical Stage
 * ---------------------------------------------------------------------------
 * Original ES Module starter for Three.js (WebGL2) mechanical visualizations.
 * Features:
 *  - Procedural mechanical assembly from Three.js primitives + EdgesGeometry
 *  - Smooth Exploded View lerp (with prefers-reduced-motion support)
 *  - Render mode switching: 'shaded' | 'line' | 'xray'
 *  - 3D-to-2D callout projection updating SVG leader lines & DOM labels
 *  - Lightweight pointer orbit / wheel zoom (zero external addon imports)
 *  - Graceful `.no-webgl` fallback & `webglcontextlost` handling
 *
 * Dependencies: `three` (ES module)
 */

import * as THREE from 'three';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Check WebGL2 availability before constructing a renderer.
 * @param {HTMLCanvasElement} canvas
 * @returns {boolean}
 */
export function isWebGL2Available(canvas) {
  try {
    return Boolean(window.WebGL2RenderingContext && canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

/**
 * Create a procedural mechanical part with parallel EdgesGeometry for blueprint modes.
 * @param {object} spec
 */
function createProceduralPart(spec) {
  const group = new THREE.Group();
  group.name = spec.id;

  const baseMat = new THREE.MeshStandardMaterial({
    color: spec.color,
    roughness: spec.roughness ?? 0.45,
    metalness: spec.metalness ?? 0.25,
    transparent: Boolean(spec.isInterior),
    opacity: 1,
  });

  const mesh = new THREE.Mesh(spec.geometry, baseMat);
  mesh.castShadow = !spec.isInterior;
  mesh.receiveShadow = true;
  mesh.userData.partId = spec.id;
  group.add(mesh);

  const edgesGeo = new THREE.EdgesGeometry(spec.geometry, 24);
  const lineMat = new THREE.LineBasicMaterial({
    color: spec.isInterior ? 0xd94e28 : 0x24211d,
    transparent: true,
    opacity: 0.25,
    depthTest: true,
  });
  const edges = new THREE.LineSegments(edgesGeo, lineMat);
  group.add(edges);

  const anchor = new THREE.Object3D();
  anchor.position.copy(spec.anchorLocal);
  group.add(anchor);

  const basePosition = spec.basePosition.clone();
  group.position.copy(basePosition);

  return {
    id: spec.id,
    label: spec.label,
    isInterior: Boolean(spec.isInterior),
    group,
    mesh,
    edges,
    baseMat,
    lineMat,
    anchor,
    basePosition,
    explodeOffset: spec.explodeOffset.clone(),
    screenEl: null,
    leaderPath: null,
    leaderDot: null,
  };
}

/**
 * Build an original 5-part mechanical hub assembly from primitives.
 */
function buildMechanicalAssembly() {
  const root = new THREE.Group();

  const partSpecs = [
    {
      id: 'rear-housing',
      label: '01 Rear Housing',
      color: 0xd8cdb8,
      geometry: new THREE.CylinderGeometry(1.15, 1.25, 0.7, 28),
      basePosition: new THREE.Vector3(0, 0, -0.55),
      explodeOffset: new THREE.Vector3(0, 0, -1.3),
      anchorLocal: new THREE.Vector3(1.15, 0.2, 0),
    },
    {
      id: 'interior-rotor',
      label: '02 Rotor Core',
      color: 0xe2622c,
      metalness: 0.4,
      isInterior: true,
      geometry: new THREE.CylinderGeometry(0.58, 0.58, 1.35, 16),
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0, 0.95, 0),
      anchorLocal: new THREE.Vector3(0, 0.65, 0),
    },
    {
      id: 'drive-shaft',
      label: '03 Drive Shaft',
      color: 0x707882,
      metalness: 0.65,
      roughness: 0.3,
      geometry: new THREE.CylinderGeometry(0.22, 0.22, 2.8, 20),
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0, 0, 1.65),
      anchorLocal: new THREE.Vector3(0, 0.22, 1.1),
    },
    {
      id: 'gear-collar',
      label: '04 Reduction Collar',
      color: 0xc29b48,
      metalness: 0.5,
      geometry: new THREE.TorusGeometry(0.75, 0.16, 14, 28),
      basePosition: new THREE.Vector3(0, 0, 0.35),
      explodeOffset: new THREE.Vector3(0, -0.85, 0.45),
      anchorLocal: new THREE.Vector3(-0.75, 0, 0),
    },
    {
      id: 'front-flange',
      label: '05 Front Flange',
      color: 0x4b5563,
      geometry: new THREE.BoxGeometry(1.75, 1.75, 0.22),
      basePosition: new THREE.Vector3(0, 0, 0.72),
      explodeOffset: new THREE.Vector3(0, 0, 1.1),
      anchorLocal: new THREE.Vector3(0.85, -0.6, 0),
    },
  ];

  // Align cylindrical parts along Z-axis for an axial assembly layout
  const parts = partSpecs.map((spec) => {
    const part = createProceduralPart(spec);
    if (spec.geometry instanceof THREE.CylinderGeometry) {
      part.mesh.rotation.x = Math.PI / 2;
      part.edges.rotation.x = Math.PI / 2;
    }
    root.add(part.group);
    return part;
  });

  return { root, parts };
}

/**
 * Mount the procedural 3D mechanical stage into a container element.
 *
 * Expected minimal HTML inside `container` (created automatically if missing):
 *  - <canvas data-stage-canvas></canvas>
 *  - <svg data-stage-leaders></svg>
 *  - <div data-stage-labels></div>
 *
 * @param {object} options
 * @param {HTMLElement} options.container
 * @param {HTMLInputElement} [options.explodeSlider]
 * @param {(reason: string) => void} [options.onFallback]
 * @param {(partId: string) => void} [options.onPartSelect]
 */
export function createProceduralExplodedStage({
  container,
  explodeSlider,
  onFallback,
  onPartSelect,
}) {
  if (!container) {
    throw new Error('createProceduralExplodedStage requires a container element.');
  }

  const canvas =
    container.querySelector('[data-stage-canvas]') ||
    Object.assign(document.createElement('canvas'), { className: 'stage-canvas' });
  if (!canvas.parentElement) container.appendChild(canvas);

  const svgLayer =
    container.querySelector('[data-stage-leaders]') ||
    document.createElementNS(SVG_NS, 'svg');
  if (!svgLayer.parentElement) {
    svgLayer.setAttribute('aria-hidden', 'true');
    svgLayer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    container.appendChild(svgLayer);
  }

  const labelsLayer =
    container.querySelector('[data-stage-labels]') ||
    document.createElement('div');
  if (!labelsLayer.parentElement) {
    labelsLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;';
    container.appendChild(labelsLayer);
  }

  const triggerFallback = (reason) => {
    container.classList.add('no-webgl');
    if (typeof onFallback === 'function') onFallback(reason);
    return {
      isFallback: true,
      setExplode() {},
      setMode() {},
      setLabelsVisible() {},
      resetView() {},
      dispose() {},
    };
  };

  if (!isWebGL2Available(canvas)) {
    return triggerFallback('webgl2-unavailable');
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return triggerFallback('renderer-init-failed');
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

  // Lighting tuned for drafting / warm-manual contrast
  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xbcd4ff, 0.45);
  rimLight.position.set(-5, -3, -4);
  scene.add(rimLight);

  const grid = new THREE.GridHelper(8, 16, 0x9c9280, 0xd8cebc);
  grid.position.y = -1.35;
  scene.add(grid);

  const { root, parts } = buildMechanicalAssembly();
  scene.add(root);

  // Create SVG leader + DOM label per part
  for (const part of parts) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.25');
    path.classList.add('callout-leader');
    svgLayer.appendChild(path);

    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('r', '3');
    dot.setAttribute('fill', 'currentColor');
    dot.classList.add('callout-dot');
    svgLayer.appendChild(dot);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'callout-pill';
    btn.textContent = part.label;
    btn.style.cssText = 'position:absolute;transform:translate(-50%,-50%);pointer-events:auto;';
    btn.addEventListener('click', () => {
      if (typeof onPartSelect === 'function') onPartSelect(part.id);
    });
    labelsLayer.appendChild(btn);

    part.leaderPath = path;
    part.leaderDot = dot;
    part.screenEl = btn;
  }

  // Camera spherical orbit state (self-contained, no OrbitControls dependency)
  const target = new THREE.Vector3(0, 0, 0);
  const spherical = { theta: 0.72, phi: 1.12, radius: 5.4 };
  const defaultSpherical = { ...spherical };

  function syncCameraFromSpherical() {
    const sinPhi = Math.sin(spherical.phi);
    camera.position.set(
      target.x + spherical.radius * sinPhi * Math.sin(spherical.theta),
      target.y + spherical.radius * Math.cos(spherical.phi),
      target.z + spherical.radius * sinPhi * Math.cos(spherical.theta),
    );
    camera.lookAt(target);
  }
  syncCameraFromSpherical();

  // Stage sizing via ResizeObserver (avoids per-frame DOM reads)
  let stageWidth = Math.max(1, container.clientWidth);
  let stageHeight = Math.max(1, container.clientHeight);
  const updateSize = () => {
    stageWidth = Math.max(1, container.clientWidth);
    stageHeight = Math.max(1, container.clientHeight);
    camera.aspect = stageWidth / stageHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(stageWidth, stageHeight, false);
    svgLayer.setAttribute('viewBox', `0 0 ${stageWidth} ${stageHeight}`);
  };
  updateSize();
  const resizeObserver = new ResizeObserver(updateSize);
  resizeObserver.observe(container);

  // Pointer orbit & wheel zoom + Raycaster click selection
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let dragging = false;
  let moved = false;
  let lastX = 0;
  let lastY = 0;

  const onPointerDown = (e) => {
    dragging = true;
    moved = false;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    lastX = e.clientX;
    lastY = e.clientY;
    spherical.theta -= dx * 0.008;
    spherical.phi = Math.max(0.2, Math.min(Math.PI - 0.2, spherical.phi - dy * 0.008));
    syncCameraFromSpherical();
  };

  const onPointerUp = (e) => {
    dragging = false;
    if (moved) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(parts.map((p) => p.mesh), false);
    if (hits.length > 0 && typeof onPartSelect === 'function') {
      onPartSelect(hits[0].object.userData.partId);
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    spherical.radius = Math.max(2.6, Math.min(11, spherical.radius + e.deltaY * 0.004));
    syncCameraFromSpherical();
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  // Runtime state: Explode lerp + Render mode + Labels
  let explodeTarget = explodeSlider ? Number(explodeSlider.value) || 0 : 0;
  let explodeCurrent = explodeTarget;
  let labelsVisible = true;
  let rafId = 0;
  let disposed = false;

  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onSliderInput = () => {
    explodeTarget = Math.max(0, Math.min(1, Number(explodeSlider.value) || 0));
  };
  explodeSlider?.addEventListener('input', onSliderInput);

  const onContextLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    triggerFallback('webglcontextlost');
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  function setMode(mode) {
    for (const part of parts) {
      if (mode === 'line') {
        part.mesh.visible = false;
        part.lineMat.opacity = 0.9;
        part.lineMat.depthTest = true;
        part.edges.renderOrder = 0;
      } else if (mode === 'xray') {
        part.mesh.visible = true;
        part.baseMat.transparent = true;
        part.baseMat.opacity = part.isInterior ? 0.95 : 0.14;
        part.baseMat.depthWrite = part.isInterior;
        part.lineMat.opacity = part.isInterior ? 1.0 : 0.45;
        part.lineMat.depthTest = !part.isInterior;
        part.edges.renderOrder = part.isInterior ? 10 : 0;
      } else {
        // 'shaded'
        part.mesh.visible = true;
        part.baseMat.transparent = false;
        part.baseMat.opacity = 1;
        part.baseMat.depthWrite = true;
        part.lineMat.opacity = 0.22;
        part.lineMat.depthTest = true;
        part.edges.renderOrder = 0;
      }
    }
  }

  // Reusable projection & occlusion vectors (no per-frame allocations)
  const worldPos = new THREE.Vector3();
  const ndc = new THREE.Vector3();
  const rayDir = new THREE.Vector3();
  const occlusionMeshes = parts.filter((p) => !p.isInterior).map((p) => p.mesh);

  function updateCallouts() {
    if (!labelsVisible) {
      svgLayer.style.display = 'none';
      labelsLayer.style.display = 'none';
      return;
    }
    svgLayer.style.display = '';
    labelsLayer.style.display = '';

    for (const part of parts) {
      part.anchor.getWorldPosition(worldPos);
      ndc.copy(worldPos).project(camera);

      const outOfBounds = ndc.z > 1 || ndc.z < -1;
      if (outOfBounds) {
        part.screenEl.hidden = true;
        part.leaderPath.setAttribute('display', 'none');
        part.leaderDot.setAttribute('display', 'none');
        continue;
      }

      const ax = (ndc.x * 0.5 + 0.5) * stageWidth;
      const ay = (-ndc.y * 0.5 + 0.5) * stageHeight;
      const side = ax >= stageWidth * 0.5 ? 1 : -1;
      const lx = Math.max(70, Math.min(stageWidth - 70, ax + side * 68));
      const ly = Math.max(24, Math.min(stageHeight - 24, ay - 28));
      const kx = ax + side * 26;

      // Lightweight occlusion check against outer meshes
      rayDir.copy(worldPos).sub(camera.position);
      const targetDist = rayDir.length();
      raycaster.set(camera.position, rayDir.normalize());
      const occHits = raycaster.intersectObjects(occlusionMeshes, false);
      const occluded =
        occHits.length > 0 &&
        occHits[0].object !== part.mesh &&
        occHits[0].distance < targetDist - 0.08;

      part.screenEl.hidden = false;
      part.screenEl.style.left = `${lx.toFixed(1)}px`;
      part.screenEl.style.top = `${ly.toFixed(1)}px`;
      part.screenEl.classList.toggle('occluded', occluded);

      part.leaderDot.removeAttribute('display');
      part.leaderDot.setAttribute('cx', ax.toFixed(1));
      part.leaderDot.setAttribute('cy', ay.toFixed(1));

      part.leaderPath.removeAttribute('display');
      part.leaderPath.setAttribute(
        'd',
        `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${kx.toFixed(1)} ${ly.toFixed(1)} L ${lx.toFixed(1)} ${ly.toFixed(1)}`,
      );
      part.leaderPath.setAttribute('stroke-dasharray', occluded ? '4 4' : '');
    }
  }

  let lastTime = performance.now();
  function tick(now) {
    if (disposed) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const reduced = Boolean(motionQuery?.matches);
    const step = reduced ? 1 : Math.min(1, dt * 8);
    explodeCurrent += (explodeTarget - explodeCurrent) * step;

    for (const part of parts) {
      part.group.position
        .copy(part.basePosition)
        .addScaledVector(part.explodeOffset, explodeCurrent);
    }

    root.updateMatrixWorld(true);
    updateCallouts();
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);

  return {
    isFallback: false,
    setExplode(value) {
      explodeTarget = Math.max(0, Math.min(1, Number(value) || 0));
      if (explodeSlider) explodeSlider.value = String(explodeTarget);
    },
    setMode,
    setLabelsVisible(visible) {
      labelsVisible = Boolean(visible);
    },
    resetView() {
      Object.assign(spherical, defaultSpherical);
      syncCameraFromSpherical();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      explodeSlider?.removeEventListener('input', onSliderInput);
      for (const part of parts) {
        part.mesh.geometry.dispose();
        part.edges.geometry.dispose();
        part.baseMat.dispose();
        part.lineMat.dispose();
        part.screenEl?.remove();
        part.leaderPath?.remove();
        part.leaderDot?.remove();
      }
      grid.geometry.dispose();
      grid.material.dispose();
      renderer.dispose();
    },
  };
}
