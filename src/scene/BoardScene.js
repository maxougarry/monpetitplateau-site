import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FEATURES } from '../data/features.js';
import {
  createOakWoodTextures,
  createLinenCardboardBump,
  createTileFaceTexture,
  createCenterTrayTexture,
  createGameBoxCoverTexture,
} from './textures.js';
import {
  createBeveledPlateGeometry,
  createPawnMesh,
  createDieMesh,
  createMeepleMesh,
  createGameBoxProp,
} from './geometries.js';

const STEP_X = 1.82;
const STEP_Z = 1.52;
const BOARD_H = 0.42;
const TILE_H = 0.09;
const TILE_TOP_Y = BOARD_H + TILE_H;
const DIE_SIZE = 0.68;
const DIE_REST_Y = BOARD_H + 0.025 + DIE_SIZE / 2;

const FACE_QUATERNIONS = {
  5: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)),
  2: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0)),
  1: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)),
  6: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)),
  3: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)),
  4: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)),
};

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export class BoardScene {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.onTileChange = callbacks.onTileChange || (() => {});
    this.onTilePreview = callbacks.onTilePreview || (() => {});
    this.onRollStart = callbacks.onRollStart || (() => {});
    this.onRollResult = callbacks.onRollResult || (() => {});
    this.onRollComplete = callbacks.onRollComplete || (() => {});
    this.onInteract = callbacks.onInteract || (() => {});
    this.onReady = callbacks.onReady || (() => {});

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scrollProgress = 0;
    this.targetScrollProgress = 0;
    this.isMobile = window.innerWidth < 960;

    this.activeIndex = 0;
    this.hoveredTileIndex = -1;
    this.hoveredDie = false;
    this.hoveredPawn = false;
    this.hoveredPropId = null;
    this.isRolling = false;
    this.isVisible = true;
    this.disposed = false;

    // Pointer / parallax / direct piece-grab state
    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.dragMode = null; // null | 'camera' | 'pawn' | 'die' | 'prop'
    this.activePointerId = null;
    this.dragMoved = false;
    this.dragStart = { x: 0, y: 0 };
    this.dragOffset = { x: 0, y: 0 };
    this.targetDragOffset = { x: 0, y: 0 };

    // Piece drag helpers (board-local for pawn/die, world-space for tabletop props)
    this._dragPlanePawn = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(TILE_TOP_Y + 0.62));
    this._dragPlaneDie = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(DIE_REST_Y + 0.56));
    this._dragPlaneProp = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.76);
    this.dragTargetTileIndex = -1;
    this.pawnGrabOffset = new THREE.Vector2(0, 0);
    this.pawnDragTarget = new THREE.Vector3();
    this.pawnDragVel = new THREE.Vector2(0, 0);
    this.dieGrabOffset = new THREE.Vector2(0, 0);
    this.dieDragTarget = new THREE.Vector3();
    this.dieDragTrail = [];

    this.activeProp = null;
    this.propGrabOffset = new THREE.Vector2(0, 0);
    this.propDragTarget = new THREE.Vector3();
    this.propDragVel = new THREE.Vector2(0, 0);
    this.propDragTrail = [];

    // Animation state
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.introDrop = this.reducedMotion ? 1 : 0;
    this.pawnAnim = null;
    this.pawnQueue = [];
    this.dieAnim = null;
    this.ripples = [];

    // Scene objects
    this.tileMeshes = [];
    this.tileGroups = [];
    this.tilePositions = [];
    this.propItems = [];
    this.propMeshes = [];

    this._initRenderer();
    this._initScene();
    this._initLights();
    this._buildTabletop();
    this._buildBoard();
    this._buildProps();
    this._bindEvents();

    this._positionPawnAtTile(0);
    this._resize();
    this.onReady();
    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#F5EDE0');
    this.scene.fog = new THREE.Fog('#F5EDE0', 17.5, 34);

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 65);
    this.cameraTarget = new THREE.Vector3(-2.35, 0.2, 0.1);

    // Subtle diffuse studio environment bounce (no glossy reflections)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.20;
    pmrem.dispose();
  }

  _initLights() {
    // Warm sunlit sky + oak wood bounce
    const hemi = new THREE.HemisphereLight('#FFFDF7', '#C9A277', 0.74);
    hemi.position.set(0, 12, 0);
    this.scene.add(hemi);

    // Main warm living-room window sunlight
    const keyLight = new THREE.DirectionalLight('#FFF0D6', 1.52);
    keyLight.position.set(-7.5, 13.5, 7.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 30;
    const d = 9.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 2.8;
    this.scene.add(keyLight);

    // Gentle cool fill light to enrich shadows without muddying colors
    const fillLight = new THREE.DirectionalLight('#C8D4FF', 0.38);
    fillLight.position.set(8, 6, -6);
    this.scene.add(fillLight);

    // Warm rim light behind the board to catch soft matte bevels & pawn silhouette
    const rimLight = new THREE.DirectionalLight('#FFE2BD', 0.34);
    rimLight.position.set(2, 5.5, -9);
    this.scene.add(rimLight);
  }

  _buildTabletop() {
    const { map, bumpMap } = createOakWoodTextures();
    const tableGeom = new THREE.PlaneGeometry(52, 52);
    const tableMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.022,
      roughness: 0.88,
      metalness: 0.0,
    });
    const table = new THREE.Mesh(tableGeom, tableMat);
    table.rotation.x = -Math.PI / 2;
    table.position.y = 0;
    table.receiveShadow = true;
    this.scene.add(table);
  }

  _buildBoard() {
    this.boardGroup = new THREE.Group();
    this.scene.add(this.boardGroup);

    const linenBump = createLinenCardboardBump();

    // 1. Thick matte deep-navy outer board casing (#23245C) matching marque.svg
    const baseGeom = createBeveledPlateGeometry(6.24, 5.34, BOARD_H, 0.56, 0.06, 0.045);
    const baseMat = new THREE.MeshStandardMaterial({
      color: '#23245C',
      roughness: 0.82,
      metalness: 0.0,
    });
    const baseMesh = new THREE.Mesh(baseGeom, baseMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this.boardGroup.add(baseMesh);

    // 2. Matte porcelain-white top board plate (#EEF0F6) with subtle linen finish
    const topGeom = createBeveledPlateGeometry(6.02, 5.12, 0.09, 0.48, 0.035, 0.025);
    const topMat = new THREE.MeshStandardMaterial({
      color: '#F2F4F9',
      bumpMap: linenBump,
      bumpScale: 0.008,
      roughness: 0.90,
      metalness: 0.0,
    });
    const topMesh = new THREE.Mesh(topGeom, topMat);
    topMesh.position.y = BOARD_H - 0.055;
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    this.boardGroup.add(topMesh);

    // 3. Center recessed matte felt dice tray (col 0, row 0)
    const trayTex = createCenterTrayTexture();
    const trayGeom = createBeveledPlateGeometry(1.56, 1.26, 0.032, 0.24, 0.018, 0.012);
    const trayMat = new THREE.MeshStandardMaterial({
      color: '#E4E7F1',
      roughness: 0.95,
      metalness: 0.0,
    });
    const trayMesh = new THREE.Mesh(trayGeom, trayMat);
    trayMesh.position.y = BOARD_H + 0.008;
    trayMesh.receiveShadow = true;
    this.boardGroup.add(trayMesh);

    const trayDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.46, 1.16),
      new THREE.MeshBasicMaterial({ map: trayTex, transparent: true, opacity: 0.95 })
    );
    trayDecal.rotation.x = -Math.PI / 2;
    trayDecal.position.y = BOARD_H + 0.042;
    this.boardGroup.add(trayDecal);

    // 4. The 8 matte linen-embossed colored rounded tiles around the perimeter
    const tileGeom = createBeveledPlateGeometry(1.52, 1.22, TILE_H, 0.24, 0.03, 0.024);
    const richTileColors = {
      coral: '#F14B53',
      mustard: '#F6BA28',
      teal: '#1DB197',
      blue: '#2E5FD4',
    };

    FEATURES.forEach((feature, index) => {
      const tileGroup = new THREE.Group();
      const x = feature.tilePos.col * STEP_X;
      const z = feature.tilePos.row * STEP_Z;
      tileGroup.position.set(x, BOARD_H + 0.01, z);

      const tileMat = new THREE.MeshStandardMaterial({
        color: richTileColors[feature.colorKey] || feature.hex,
        bumpMap: linenBump,
        bumpScale: 0.008,
        roughness: 0.84,
        metalness: 0.0,
      });

      const tileMesh = new THREE.Mesh(tileGeom, tileMat);
      tileMesh.castShadow = true;
      tileMesh.receiveShadow = true;
      tileMesh.userData = { type: 'tile', index };
      tileGroup.add(tileMesh);

      // Silk-screened icon & step number decal
      const faceTex = createTileFaceTexture({
        icon: feature.icon,
        step: feature.step,
        inkHex: feature.inkHex,
      });
      const decalMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.38, 1.08),
        new THREE.MeshBasicMaterial({
          map: faceTex,
          transparent: true,
          depthWrite: false,
        })
      );
      decalMesh.rotation.x = -Math.PI / 2;
      decalMesh.position.y = TILE_H + 0.003;
      decalMesh.userData = { type: 'tile', index };
      tileGroup.add(decalMesh);

      this.boardGroup.add(tileGroup);
      this.tileGroups.push(tileGroup);
      this.tileMeshes.push(tileMesh, decalMesh);
      this.tilePositions.push(new THREE.Vector3(x, TILE_TOP_Y + 0.01, z));
    });

    // 5. Active tile highlight ring
    const ringGeom = new THREE.RingGeometry(0.45, 0.53, 40);
    ringGeom.rotateX(-Math.PI / 2);
    this.activeRingMat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.activeRing = new THREE.Mesh(ringGeom, this.activeRingMat);
    this.activeRing.position.y = TILE_TOP_Y + 0.018;
    this.boardGroup.add(this.activeRing);

    // 6. Signature Violet Pawn
    this.pawn = createPawnMesh();
    this.boardGroup.add(this.pawn);

    // 7. Interactive 3D Die in the center tray
    this.die = createDieMesh(DIE_SIZE);
    this.die.position.set(0, DIE_REST_Y, 0);
    this.die.quaternion.copy(FACE_QUATERNIONS[5]);
    this.die.rotateY(0.28);
    this.die.traverse((child) => {
      if (child.isMesh) {
        child.userData = { type: 'die' };
      }
    });
    this.boardGroup.add(this.die);
  }

  _registerProp(id, kind, mesh, extra = {}) {
    const item = {
      id,
      kind,
      mesh,
      restY: mesh.position.y,
      baseRotX: mesh.rotation.x,
      baseRotY: mesh.rotation.y,
      baseRotZ: mesh.rotation.z,
      isFallen: Boolean(extra.isFallen),
      isOpen: false,
      halfH: extra.halfH || 0,
      vel: new THREE.Vector2(0, 0),
      anim: null,
      ...extra,
    };
    this.propItems.push(item);
    mesh.traverse((child) => {
      if (child.isMesh) {
        child.userData = { type: 'prop', propId: id };
        this.propMeshes.push(child);
      }
    });
    return item;
  }

  _getPropById(id) {
    return this.propItems.find((p) => p.id === id) || null;
  }

  _buildProps() {
    this.propsGroup = new THREE.Group();
    this.scene.add(this.propsGroup);

    // 1. Two neatly stacked modern board-game boxes framing the back-right of the table
    const box1Cover = createGameBoxCoverTexture('#187461', '#F7BC2E', '#FBF6EC');
    const box1 = createGameBoxProp(2.45, 2.45, 0.68, '#135E4E', box1Cover);
    box1.position.set(4.55, 0, -2.95);
    box1.rotation.y = -0.34;
    this.propsGroup.add(box1);
    this._registerProp('box-bottom', 'box', box1, { isTopBox: false });

    const box2Cover = createGameBoxCoverTexture('#D6424A', '#23245C', '#F7BC2E');
    const box2 = createGameBoxProp(1.95, 1.75, 0.52, '#BA363E', box2Cover);
    box2.position.set(4.48, 0.68, -2.98);
    box2.rotation.y = -0.14;
    this.propsGroup.add(box2);
    this._registerProp('box-top', 'box', box2, { isTopBox: true });

    // 2. Classic wooden meeples framing the top & right edges of the board
    const meepleMustard = createMeepleMesh('#EDA924');
    meepleMustard.position.set(3.92, 0, 1.82);
    meepleMustard.rotation.y = -0.58;
    this.propsGroup.add(meepleMustard);
    this._registerProp('meeple-mustard', 'meeple', meepleMustard);

    const meepleTeal = createMeepleMesh('#1FA38B');
    meepleTeal.position.set(4.32, 0.095, 2.32);
    meepleTeal.rotation.x = Math.PI / 2;
    meepleTeal.rotation.z = 0.65;
    this.propsGroup.add(meepleTeal);
    this._registerProp('meeple-teal', 'meeple', meepleTeal, { isFallen: true });

    const meepleCoral = createMeepleMesh('#E54952');
    meepleCoral.position.set(-2.35, 0, -3.55);
    meepleCoral.rotation.y = 0.62;
    this.propsGroup.add(meepleCoral);
    this._registerProp('meeple-coral', 'meeple', meepleCoral);

    // 3. Small stack of matte painted wooden scoring tokens tucked neatly near back-center-left
    const tokenColors = ['#2E5FD4', '#F6BA28', '#F14B53'];
    const tokenGeom = new THREE.CylinderGeometry(0.26, 0.26, 0.11, 32);
    tokenColors.forEach((col, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.82, metalness: 0.0 });
      const token = new THREE.Mesh(tokenGeom, mat);
      token.position.set(-1.35 + (i === 2 ? 0.04 : 0), 0.055 + i * 0.112, -3.65 - (i === 1 ? 0.03 : 0));
      token.castShadow = true;
      token.receiveShadow = true;
      this.propsGroup.add(token);
      this._registerProp(`token-${i}`, 'token', token, { halfH: 0.055 });
    });

    const looseToken = new THREE.Mesh(
      tokenGeom,
      new THREE.MeshStandardMaterial({ color: '#1DB197', roughness: 0.82, metalness: 0.0 })
    );
    looseToken.position.set(3.25, 0.055, 2.55);
    looseToken.castShadow = true;
    looseToken.receiveShadow = true;
    this.propsGroup.add(looseToken);
    this._registerProp('token-loose', 'token', looseToken, { halfH: 0.055 });
  }

  _bindEvents() {
    this._onResize = () => this._resize();
    this._onPointerMove = (e) => this._handlePointerMove(e);
    this._onPointerDown = (e) => this._handlePointerDown(e);
    this._onPointerUp = (e) => this._handlePointerUp(e);
    this._onPointerLeave = () => {
      if (this.dragMode === 'pawn' || this.dragMode === 'die' || this.dragMode === 'prop') return;
      this.hoveredTileIndex = -1;
      this.hoveredDie = false;
      this.hoveredPawn = false;
      this.hoveredPropId = null;
      this.dragMode = null;
      this.targetDragOffset.x = 0;
      this.targetDragOffset.y = 0;
      this.canvas.style.cursor = 'grab';
    };

    window.addEventListener('resize', this._onResize, { passive: true });
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this.canvas.addEventListener('pointerleave', this._onPointerLeave);

    if ('IntersectionObserver' in window) {
      this._io = new IntersectionObserver(
        (entries) => {
          this.isVisible = entries[0]?.isIntersecting ?? true;
          if (this.isVisible) {
            this.clock.getDelta();
          }
        },
        { threshold: 0.02 }
      );
      this._io.observe(this.canvas);
    }
  }

  _resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    this.isMobile = window.innerWidth < 960;

    this.camera.aspect = width / height;
    this.camera.fov = this.isMobile ? 39 : 33;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  _updatePointerCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _pointerToWorldPlane(plane) {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const worldPt = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(plane, worldPt)) return null;
    return worldPt;
  }

  _pointerToBoardLocal(plane) {
    const worldPt = this._pointerToWorldPlane(plane);
    if (!worldPt) return null;
    return this.boardGroup.worldToLocal(worldPt);
  }

  _getSurfaceYForProp(item, worldX, worldZ) {
    // Check if dropped over the game board footprint
    const localPt = this.boardGroup.worldToLocal(new THREE.Vector3(worldX, 0, worldZ));
    let surfaceY = 0;
    if (Math.abs(localPt.x) <= 2.95 && Math.abs(localPt.z) <= 2.5) {
      if (Math.abs(localPt.x) <= 0.78 && Math.abs(localPt.z) <= 0.64) {
        surfaceY = BOARD_H + 0.04;
      } else {
        surfaceY = TILE_TOP_Y + 0.01;
      }
    }

    // For tokens: stack cleanly onto any nearby resting token
    if (item.kind === 'token') {
      let topY = surfaceY;
      for (const other of this.propItems) {
        if (other.id === item.id || other.kind !== 'token') continue;
        const d = Math.hypot(worldX - other.mesh.position.x, worldZ - other.mesh.position.z);
        if (d < 0.42) {
          topY = Math.max(topY, other.restY + other.halfH);
        }
      }
      return topY + item.halfH;
    }

    return surfaceY;
  }

  _settleTokens(excludeId = null) {
    const tokens = this.propItems
      .filter((p) => p.kind === 'token' && p.id !== excludeId)
      .sort((a, b) => a.restY - b.restY);
    for (const t of tokens) {
      let base = 0;
      const localPt = this.boardGroup.worldToLocal(new THREE.Vector3(t.mesh.position.x, 0, t.mesh.position.z));
      if (Math.abs(localPt.x) <= 2.95 && Math.abs(localPt.z) <= 2.5) {
        base = Math.abs(localPt.x) <= 0.78 && Math.abs(localPt.z) <= 0.64 ? BOARD_H + 0.04 : TILE_TOP_Y + 0.01;
      }
      for (const other of tokens) {
        if (other.id === t.id || other.restY >= t.restY) continue;
        const d = Math.hypot(t.mesh.position.x - other.mesh.position.x, t.mesh.position.z - other.mesh.position.z);
        if (d < 0.42) {
          base = Math.max(base, other.restY + other.halfH);
        }
      }
      const nextY = base + t.halfH;
      if (Math.abs(nextY - t.restY) > 0.01) {
        const startY = t.mesh.position.y;
        t.restY = nextY;
        t.anim = { type: 'drop', elapsed: 0, duration: 0.22, startY, endY: nextY };
      }
    }
  }

  _findClosestTileIndex(x, z) {
    let bestIdx = this.activeIndex;
    let bestDist = Infinity;
    for (let i = 0; i < this.tilePositions.length; i++) {
      const p = this.tilePositions[i];
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  _raycast() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const pawnHits = this.raycaster.intersectObject(this.pawn, true);
    if (pawnHits.length > 0) {
      return { type: 'pawn' };
    }
    const dieHits = this.raycaster.intersectObject(this.die, true);
    if (dieHits.length > 0) {
      return { type: 'die' };
    }
    const propHits = this.raycaster.intersectObjects(this.propMeshes, false);
    if (propHits.length > 0) {
      return { type: 'prop', propId: propHits[0].object.userData.propId };
    }
    const tileHits = this.raycaster.intersectObjects(this.tileMeshes, false);
    if (tileHits.length > 0) {
      return { type: 'tile', index: tileHits[0].object.userData.index };
    }
    return null;
  }

  _handlePointerMove(e) {
    this._updatePointerCoords(e);

    if (this.dragMode === 'pawn') {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 4) this.dragMoved = true;

      const localPt = this._pointerToBoardLocal(this._dragPlanePawn);
      if (localPt) {
        const nextX = THREE.MathUtils.clamp(localPt.x + this.pawnGrabOffset.x, -2.75, 2.75);
        const nextZ = THREE.MathUtils.clamp(localPt.z + this.pawnGrabOffset.y, -2.35, 2.35);
        this.pawnDragVel.set(nextX - this.pawnDragTarget.x, nextZ - this.pawnDragTarget.z);
        this.pawnDragTarget.set(nextX, TILE_TOP_Y + 0.62, nextZ);
        const closest = this._findClosestTileIndex(nextX, nextZ);
        if (closest !== this.dragTargetTileIndex) {
          this.dragTargetTileIndex = closest;
          this.onTilePreview(closest);
        }
      }
      this.canvas.style.cursor = 'grabbing';
      return;
    }

    if (this.dragMode === 'die') {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 5) this.dragMoved = true;

      const localPt = this._pointerToBoardLocal(this._dragPlaneDie);
      if (localPt) {
        const nextX = THREE.MathUtils.clamp(localPt.x + this.dieGrabOffset.x, -2.55, 2.55);
        const nextZ = THREE.MathUtils.clamp(localPt.z + this.dieGrabOffset.y, -2.15, 2.15);
        this.dieDragTarget.set(nextX, DIE_REST_Y + 0.56, nextZ);
        const now = performance.now();
        this.dieDragTrail.push({ x: nextX, z: nextZ, t: now });
        while (this.dieDragTrail.length > 10 || (this.dieDragTrail.length > 2 && now - this.dieDragTrail[0].t > 120)) {
          this.dieDragTrail.shift();
        }
      }
      this.canvas.style.cursor = 'grabbing';
      return;
    }

    if (this.dragMode === 'prop' && this.activeProp) {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 5) this.dragMoved = true;

      const worldPt = this._pointerToWorldPlane(this._dragPlaneProp);
      if (worldPt) {
        const nextX = THREE.MathUtils.clamp(worldPt.x + this.propGrabOffset.x, -5.8, 5.8);
        const nextZ = THREE.MathUtils.clamp(worldPt.z + this.propGrabOffset.y, -4.3, 3.6);
        this.propDragVel.set(nextX - this.propDragTarget.x, nextZ - this.propDragTarget.z);
        this.propDragTarget.set(nextX, 0.76, nextZ);
        const now = performance.now();
        this.propDragTrail.push({ x: nextX, z: nextZ, t: now });
        while (this.propDragTrail.length > 10 || (this.propDragTrail.length > 2 && now - this.propDragTrail[0].t > 120)) {
          this.propDragTrail.shift();
        }
      }
      this.canvas.style.cursor = 'grabbing';
      return;
    }

    if (this.dragMode === 'camera') {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 5) {
        this.dragMoved = true;
      }
      this.targetDragOffset.x = THREE.MathUtils.clamp(dx * 0.0024, -0.35, 0.35);
      this.targetDragOffset.y = THREE.MathUtils.clamp(dy * 0.0018, -0.18, 0.22);
      this.canvas.style.cursor = 'grabbing';
      return;
    }

    const hit = this._raycast();
    this.hoveredPawn = false;
    this.hoveredDie = false;
    this.hoveredTileIndex = -1;
    this.hoveredPropId = null;

    if (hit?.type === 'pawn') {
      this.hoveredPawn = true;
      this.canvas.style.cursor = 'grab';
    } else if (hit?.type === 'die') {
      this.hoveredDie = true;
      this.canvas.style.cursor = 'grab';
    } else if (hit?.type === 'prop') {
      this.hoveredPropId = hit.propId;
      const item = this._getPropById(hit.propId);
      this.canvas.style.cursor = item?.kind === 'box' ? 'pointer' : 'grab';
    } else if (hit?.type === 'tile') {
      this.hoveredTileIndex = hit.index;
      this.canvas.style.cursor = 'pointer';
    } else {
      this.canvas.style.cursor = 'grab';
    }
  }

  _handlePointerDown(e) {
    this._updatePointerCoords(e);
    this.dragMoved = false;
    this.dragStart.x = e.clientX;
    this.dragStart.y = e.clientY;
    this.activePointerId = e.pointerId;

    const hit = this._raycast();

    if (hit?.type === 'pawn' && !this.isRolling) {
      this.dragMode = 'pawn';
      this.pawnAnim = null;
      this.pawnQueue = [];
      this.introDrop = 1;
      const localPt = this._pointerToBoardLocal(this._dragPlanePawn);
      if (localPt) {
        this.pawnGrabOffset.set(this.pawn.position.x - localPt.x, this.pawn.position.z - localPt.z);
      } else {
        this.pawnGrabOffset.set(0, 0);
      }
      this.pawnDragTarget.set(this.pawn.position.x, TILE_TOP_Y + 0.62, this.pawn.position.z);
      this.pawnDragVel.set(0, 0);
      this.dragTargetTileIndex = this.activeIndex;
      this.canvas.style.touchAction = 'none';
      this.canvas.style.cursor = 'grabbing';
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {}
      this.onInteract();
      return;
    }

    if (hit?.type === 'die' && !this.isRolling) {
      this.dragMode = 'die';
      const localPt = this._pointerToBoardLocal(this._dragPlaneDie);
      if (localPt) {
        this.dieGrabOffset.set(this.die.position.x - localPt.x, this.die.position.z - localPt.z);
      } else {
        this.dieGrabOffset.set(0, 0);
      }
      this.dieDragTarget.set(this.die.position.x, DIE_REST_Y + 0.56, this.die.position.z);
      this.dieDragTrail = [{ x: this.die.position.x, z: this.die.position.z, t: performance.now() }];
      this.canvas.style.touchAction = 'none';
      this.canvas.style.cursor = 'grabbing';
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {}
      this.onInteract();
      return;
    }

    if (hit?.type === 'prop') {
      const item = this._getPropById(hit.propId);
      if (item && (item.kind === 'meeple' || item.kind === 'token')) {
        this.dragMode = 'prop';
        this.activeProp = item;
        item.anim = null;
        item.vel.set(0, 0);
        if (item.kind === 'token') {
          this._settleTokens(item.id);
        }
        // Stand a fallen meeple upright cleanly when picked up!
        if (item.kind === 'meeple' && item.isFallen) {
          item.isFallen = false;
          item.baseRotX = 0;
          item.baseRotZ = 0;
        }
        const worldPt = this._pointerToWorldPlane(this._dragPlaneProp);
        if (worldPt) {
          this.propGrabOffset.set(item.mesh.position.x - worldPt.x, item.mesh.position.z - worldPt.z);
        } else {
          this.propGrabOffset.set(0, 0);
        }
        this.propDragTarget.set(item.mesh.position.x, 0.76, item.mesh.position.z);
        this.propDragVel.set(0, 0);
        this.propDragTrail = [{ x: item.mesh.position.x, z: item.mesh.position.z, t: performance.now() }];
        this.canvas.style.touchAction = 'none';
        this.canvas.style.cursor = 'grabbing';
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {}
        this.onInteract();
        return;
      }
    }

    this.dragMode = 'camera';
  }

  _handlePointerUp(e) {
    if (!this.dragMode) return;
    const mode = this.dragMode;
    this.dragMode = null;

    if (this.activePointerId !== null) {
      try {
        this.canvas.releasePointerCapture(this.activePointerId);
      } catch {}
      this.activePointerId = null;
    }
    this.canvas.style.touchAction = 'pan-y';

    if (mode === 'pawn') {
      const targetIdx = this.dragTargetTileIndex >= 0 ? this.dragTargetTileIndex : this.activeIndex;
      this.dragTargetTileIndex = -1;
      this._dropPawnToTile(targetIdx);
      this.canvas.style.cursor = 'grab';
      return;
    }

    if (mode === 'die') {
      let vx = 0;
      let vz = 0;
      if (this.dieDragTrail.length >= 2) {
        const first = this.dieDragTrail[0];
        const last = this.dieDragTrail[this.dieDragTrail.length - 1];
        const dtSec = Math.max(0.016, (last.t - first.t) / 1000);
        vx = THREE.MathUtils.clamp((last.x - first.x) / dtSec, -14, 14);
        vz = THREE.MathUtils.clamp((last.z - first.z) / dtSec, -14, 14);
      }
      this.dieDragTrail = [];
      this.rollDie({
        fromPos: this.die.position.clone(),
        velocity: { x: vx, z: vz },
        wasThrown: this.dragMoved,
      });
      this.canvas.style.cursor = 'grab';
      return;
    }

    if (mode === 'prop' && this.activeProp) {
      const item = this.activeProp;
      this.activeProp = null;

      if (!this.dragMoved) {
        this._triggerPropTap(item);
      } else {
        let vx = 0;
        let vz = 0;
        if (this.propDragTrail.length >= 2) {
          const first = this.propDragTrail[0];
          const last = this.propDragTrail[this.propDragTrail.length - 1];
          const dtSec = Math.max(0.016, (last.t - first.t) / 1000);
          vx = THREE.MathUtils.clamp((last.x - first.x) / dtSec, -11, 11);
          vz = THREE.MathUtils.clamp((last.z - first.z) / dtSec, -11, 11);
        }
        const speed = Math.hypot(vx, vz);
        const dropY = this._getSurfaceYForProp(item, item.mesh.position.x, item.mesh.position.z);
        item.restY = dropY;
        if (speed > 2.2) {
          item.vel.set(vx * 0.48, vz * 0.48);
        }
        item.anim = {
          type: 'drop',
          elapsed: 0,
          duration: 0.24,
          startY: item.mesh.position.y,
          endY: dropY,
        };
      }
      this.propDragTrail = [];
      this.canvas.style.cursor = 'grab';
      return;
    }

    // mode === 'camera'
    this.targetDragOffset.x = 0;
    this.targetDragOffset.y = 0;

    if (!this.dragMoved) {
      this._updatePointerCoords(e);
      const hit = this._raycast();
      if (hit?.type === 'die') {
        this.rollDie();
      } else if (hit?.type === 'tile') {
        this.jumpToTile(hit.index);
      } else if (hit?.type === 'prop') {
        const item = this._getPropById(hit.propId);
        if (item) this._triggerPropTap(item);
      }
    }
    this.canvas.style.cursor = this.hoveredTileIndex >= 0 ? 'pointer' : 'grab';
  }

  _triggerPropTap(item) {
    this.onInteract();

    if (item.kind === 'meeple') {
      const targetY = this._getSurfaceYForProp(item, item.mesh.position.x, item.mesh.position.z);
      item.isFallen = false;
      item.baseRotX = 0;
      item.baseRotZ = 0;
      item.restY = targetY;
      item.anim = {
        type: 'hop',
        elapsed: 0,
        duration: 0.48,
        startY: item.mesh.position.y,
        endY: targetY,
        startRotY: item.mesh.rotation.y,
        spin: Math.PI * 2,
      };
      return;
    }

    if (item.kind === 'token') {
      item.anim = {
        type: 'flip',
        elapsed: 0,
        duration: 0.52,
        baseY: item.restY,
      };
      return;
    }

    if (item.kind === 'box') {
      if (item.isTopBox) {
        item.isOpen = !item.isOpen;
      } else {
        // Playful rattle on the bottom box + peek the top box slightly!
        item.anim = {
          type: 'wiggle',
          elapsed: 0,
          duration: 0.36,
          baseRotY: item.baseRotY,
        };
        const topBox = this._getPropById('box-top');
        if (topBox) topBox.isOpen = !topBox.isOpen;
      }
    }
  }

  _dropPawnToTile(targetIdx) {
    const startPos = this.pawn.position.clone();
    const endPos = this.tilePositions[targetIdx].clone();
    this.onTileChange(targetIdx, false, true);
    this.pawnAnim = {
      from: startPos,
      to: endPos,
      elapsed: 0,
      duration: this.reducedMotion ? 0.1 : 0.24,
      arcHeight: 0.16,
      isDrop: true,
      onComplete: () => {
        this.activeIndex = targetIdx;
        this._spawnRipple(targetIdx);
      },
    };
  }

  /**
   * Sets normalized scroll progress [0..1] for the sticky hero->explorer transition.
   */
  setScrollProgress(p) {
    this.targetScrollProgress = THREE.MathUtils.clamp(p, 0, 1);
  }

  /**
   * Live-previews any color (e.g. Édition Deluxe exclusive swatch) on the 3D pawn.
   */
  setPawnColor(mainHex, rimHex = null) {
    const mats = this.pawn?.userData;
    if (!mats?.bodyMat) return;
    mats.bodyMat.color.set(mainHex);
    if (rimHex) {
      mats.rimMat.color.set(rimHex);
    } else {
      const darker = new THREE.Color(mainHex).multiplyScalar(0.72);
      mats.rimMat.color.copy(darker);
    }
  }

  /**
   * Immediately hops the pawn onto a chosen tile index (0..7).
   */
  jumpToTile(targetIndex, revealCard = true) {
    if (this.isRolling || this.dragMode === 'pawn') return;
    const idx = ((targetIndex % FEATURES.length) + FEATURES.length) % FEATURES.length;
    this.onInteract();
    this.onTileChange(idx, false, revealCard);

    if (idx === this.activeIndex && !this.pawnAnim) {
      this._spawnRipple(idx);
      return;
    }

    this.pawnQueue = [];
    this._startPawnHop(this.activeIndex, idx, 0.44, 1.35, () => {
      this.activeIndex = idx;
      this._spawnRipple(idx);
    });
  }

  /**
   * Rolls or throws the 3D die and advances the pawn step by step.
   */
  rollDie(options = {}) {
    if (this.isRolling) return;
    this.isRolling = true;
    this.pawnQueue = [];

    const rolled = 1 + Math.floor(Math.random() * 6);
    this.onRollStart(rolled);

    const startPos = options.fromPos ? options.fromPos.clone() : this.die.position.clone();
    const vel = options.velocity || { x: 0, z: 0 };
    const speed = Math.hypot(vel.x, vel.z);
    const wasThrown = Boolean(options.wasThrown && speed > 0.35);

    // Project throw momentum cleanly back toward the center dice tray with natural drift
    let endX = (Math.random() - 0.5) * 0.28;
    let endZ = (Math.random() - 0.5) * 0.22;
    let midX = (startPos.x + endX) * 0.5;
    let midZ = (startPos.z + endZ) * 0.5;

    if (wasThrown) {
      const carryX = THREE.MathUtils.clamp(startPos.x + vel.x * 0.22, -1.65, 1.65);
      const carryZ = THREE.MathUtils.clamp(startPos.z + vel.z * 0.22, -1.35, 1.35);
      midX = carryX;
      midZ = carryZ;
      // Settle naturally near the center tray along the throw side
      endX = THREE.MathUtils.clamp(carryX * 0.26 + (Math.random() - 0.5) * 0.18, -0.34, 0.34);
      endZ = THREE.MathUtils.clamp(carryZ * 0.26 + (Math.random() - 0.5) * 0.16, -0.26, 0.26);
    }

    const yaw = (Math.random() - 0.5) * 1.1;
    const targetQuat = new THREE.Quaternion()
      .setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
      .multiply(FACE_QUATERNIONS[rolled]);

    const startQuat = this.die.quaternion.clone();
    const spinAxis = wasThrown
      ? new THREE.Vector3(vel.z + 0.5, 0.45, -vel.x + 0.5).normalize()
      : new THREE.Vector3(
          0.7 + Math.random() * 0.6,
          0.4 + Math.random() * 0.5,
          0.5 + Math.random() * 0.6
        ).normalize();

    const extraSpin = wasThrown ? Math.min(4, Math.round(speed * 0.28)) * 2 : 0;

    this.dieAnim = {
      elapsed: 0,
      duration: this.reducedMotion ? 0.25 : wasThrown ? 1.02 : 0.92,
      startPos,
      midPos: new THREE.Vector3(midX, DIE_REST_Y, midZ),
      endPos: new THREE.Vector3(endX, DIE_REST_Y, endZ),
      peakHeight: wasThrown ? THREE.MathUtils.clamp(1.65 + speed * 0.11, 1.65, 2.75) : 2.15,
      startQuat,
      targetQuat,
      spinAxis,
      spinTotal: Math.PI * (4 + Math.floor(Math.random() * 2) * 2 + extraSpin),
      rolled,
    };
  }

  _queuePawnSteps(steps) {
    let cursor = this.activeIndex;
    for (let i = 0; i < steps; i++) {
      const next = (cursor + 1) % FEATURES.length;
      this.pawnQueue.push({ from: cursor, to: next, isLast: i === steps - 1 });
      cursor = next;
    }
    this._processNextPawnStep();
  }

  _processNextPawnStep() {
    if (this.pawnQueue.length === 0) return;
    const step = this.pawnQueue.shift();
    const duration = this.reducedMotion ? 0.14 : 0.28;

    this._startPawnHop(step.from, step.to, duration, 0.92, () => {
      this.activeIndex = step.to;
      this._spawnRipple(step.to);
      this.onTileChange(step.to, !step.isLast);

      if (step.isLast) {
        this.isRolling = false;
        this.onRollComplete(step.to);
      } else {
        setTimeout(() => this._processNextPawnStep(), 40);
      }
    });
  }

  _startPawnHop(fromIdx, toIdx, duration, arcHeight, onComplete) {
    this.pawnAnim = {
      from: this.tilePositions[fromIdx].clone(),
      to: this.tilePositions[toIdx].clone(),
      elapsed: 0,
      duration,
      arcHeight,
      onComplete,
    };
  }

  _positionPawnAtTile(idx) {
    const p = this.tilePositions[idx];
    this.pawn.position.set(p.x, p.y, p.z);
    this.activeRing.position.set(p.x, p.y + 0.015, p.z);
  }

  _spawnRipple(idx) {
    if (this.reducedMotion) return;
    const p = this.tilePositions[idx];
    const geom = new THREE.RingGeometry(0.24, 0.31, 36);
    geom.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: FEATURES[idx].inkHex === '#FFFFFF' ? '#FFFFFF' : '#23245C',
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(p.x, p.y + 0.025, p.z);
    this.boardGroup.add(mesh);
    this.ripples.push({ mesh, age: 0, duration: 0.55 });
  }

  _updateDie(dt) {
    if (this.dragMode === 'die') {
      const rate = Math.min(1, dt * 18);
      this.die.position.lerp(this.dieDragTarget, rate);
      // Playful hand-shake tumble while holding the die
      this.die.rotation.x += dt * 3.8;
      this.die.rotation.z += dt * 2.9;
      return;
    }

    if (this.dieAnim) {
      const a = this.dieAnim;
      a.elapsed += dt;
      const t = Math.min(a.elapsed / a.duration, 1);

      // Quadratic Bezier horizontal path (start -> carry midPos -> settle endPos)
      const u = easeOutCubic(t);
      const inv = 1 - u;
      const x = inv * inv * a.startPos.x + 2 * inv * u * a.midPos.x + u * u * a.endPos.x;
      const z = inv * inv * a.startPos.z + 2 * inv * u * a.midPos.z + u * u * a.endPos.z;

      // Realistic 3-bounce vertical trajectory from release height down to rest
      let hopY = 0;
      const startLift = Math.max(0, a.startPos.y - DIE_REST_Y);
      if (t < 0.56) {
        const k = t / 0.56;
        hopY = Math.sin(Math.PI * k) * a.peakHeight + (1 - k) * startLift;
      } else if (t < 0.80) {
        const k = (t - 0.56) / 0.24;
        hopY = Math.sin(Math.PI * k) * (a.peakHeight * 0.26);
      } else {
        const k = (t - 0.80) / 0.20;
        hopY = Math.sin(Math.PI * k) * (a.peakHeight * 0.08);
      }
      this.die.position.set(x, DIE_REST_Y + hopY, z);

      // Rotation: energetic spin decaying cleanly into exact target face quaternion
      const blend = easeOutCubic(Math.min(t * 1.15, 1));
      const baseQ = new THREE.Quaternion().slerpQuaternions(a.startQuat, a.targetQuat, blend);
      const spinRemaining = (1 - easeOutCubic(t)) * a.spinTotal;
      const spinQ = new THREE.Quaternion().setFromAxisAngle(a.spinAxis, spinRemaining);
      this.die.quaternion.copy(spinQ).multiply(baseQ);

      if (t >= 1) {
        this.die.position.copy(a.endPos);
        this.die.quaternion.copy(a.targetQuat);
        const rolled = a.rolled;
        this.dieAnim = null;
        this.onRollResult(rolled);
        this._queuePawnSteps(rolled);
      }
      return;
    }

    // Subtle hover lift inviting the user to grab or click the 3D die
    const targetY = DIE_REST_Y + (this.hoveredDie ? 0.1 : 0);
    this.die.position.y = THREE.MathUtils.lerp(this.die.position.y, targetY, Math.min(1, dt * 11));
  }

  _updatePawn(dt) {
    // Direct user grab & carry
    if (this.dragMode === 'pawn') {
      const rate = Math.min(1, dt * 18);
      this.pawn.position.lerp(this.pawnDragTarget, rate);
      this.pawn.scale.lerp(new THREE.Vector3(1.06, 1.06, 1.06), Math.min(1, dt * 14));

      // Gentle physical pendulum tilt based on carry motion
      const targetRotZ = THREE.MathUtils.clamp(-this.pawnDragVel.x * 0.55, -0.28, 0.28);
      const targetRotX = THREE.MathUtils.clamp(this.pawnDragVel.y * 0.55, -0.28, 0.28);
      this.pawn.rotation.z = THREE.MathUtils.lerp(this.pawn.rotation.z, targetRotZ, Math.min(1, dt * 12));
      this.pawn.rotation.x = THREE.MathUtils.lerp(this.pawn.rotation.x, targetRotX, Math.min(1, dt * 12));
      this.pawnDragVel.multiplyScalar(0.84);

      // Snap luminous landing ring onto the nearest drop-target tile
      const targetIdx = this.dragTargetTileIndex >= 0 ? this.dragTargetTileIndex : this.activeIndex;
      const targetTileY = this.tileGroups[targetIdx].position.y + TILE_H;
      const tp = this.tilePositions[targetIdx];
      this.activeRing.position.lerp(new THREE.Vector3(tp.x, targetTileY + 0.02, tp.z), Math.min(1, dt * 18));
      this.activeRing.scale.set(1.14, 1.14, 1);
      this.activeRingMat.color.set(
        FEATURES[targetIdx].inkHex === '#FFFFFF' ? '#FFFFFF' : '#23245C'
      );
      return;
    }

    // Snappy intro drop onto the starting coral tile
    if (this.introDrop < 1) {
      this.introDrop = Math.min(1, this.introDrop + dt * 2.1);
      const dropEase = easeOutBack(this.introDrop);
      const p = this.tilePositions[this.activeIndex];
      const yOffset = Math.max(0, (1 - this.introDrop) * (1 - this.introDrop) * 1.45);
      this.pawn.position.set(p.x, p.y + yOffset, p.z);
      const scalePop = 0.88 + 0.12 * Math.min(dropEase, 1.04);
      this.pawn.scale.set(scalePop, scalePop, scalePop);
      return;
    }

    if (this.pawnAnim) {
      const a = this.pawnAnim;
      a.elapsed += dt;
      const t = Math.min(a.elapsed / a.duration, 1);
      const smoothT = a.isDrop ? easeOutCubic(t) : easeInOutCubic(t);

      const x = THREE.MathUtils.lerp(a.from.x, a.to.x, smoothT);
      const z = THREE.MathUtils.lerp(a.from.z, a.to.z, smoothT);
      const lift = Math.sin(Math.PI * t) * a.arcHeight;
      const baseY = THREE.MathUtils.lerp(a.from.y, a.to.y, smoothT);

      this.pawn.position.set(x, baseY + lift, z);

      // Lively squash-and-stretch on takeoff, mid-air stretch, landing squash
      let sy = 1;
      if (!a.isDrop && t < 0.16) {
        sy = 1 - Math.sin((t / 0.16) * Math.PI) * 0.14;
      } else if (t > 0.78) {
        sy = 1 - Math.sin(((t - 0.78) / 0.22) * Math.PI) * 0.16;
      } else if (!a.isDrop) {
        sy = 1 + Math.sin(Math.PI * t) * 0.12;
      }
      const sxz = 1 / Math.sqrt(sy);
      this.pawn.scale.set(sxz, sy, sxz);

      if (a.isDrop) {
        this.pawn.rotation.x = THREE.MathUtils.lerp(this.pawn.rotation.x, 0, Math.min(1, dt * 16));
        this.pawn.rotation.z = THREE.MathUtils.lerp(this.pawn.rotation.z, 0, Math.min(1, dt * 16));
      } else {
        const dirX = a.to.x - a.from.x;
        const dirZ = a.to.z - a.from.z;
        const tilt = Math.sin(Math.PI * t) * 0.16;
        this.pawn.rotation.z = -Math.sign(dirX) * tilt * (Math.abs(dirX) > 0.1 ? 1 : 0);
        this.pawn.rotation.x = Math.sign(dirZ) * tilt * (Math.abs(dirZ) > 0.1 ? 1 : 0);
      }

      if (t >= 1) {
        this.pawn.position.copy(a.to);
        this.pawn.scale.set(1, 1, 1);
        this.pawn.rotation.set(0, 0, 0);
        const cb = a.onComplete;
        this.pawnAnim = null;
        cb();
      }
      return;
    }

    // Gentle settle + subtle hover invitation lift on active tile
    const activeTileY = this.tileGroups[this.activeIndex].position.y + TILE_H;
    const p = this.tilePositions[this.activeIndex];
    const hoverLift = this.hoveredPawn && !this.isRolling ? 0.08 : 0;
    this.pawn.position.x = THREE.MathUtils.lerp(this.pawn.position.x, p.x, Math.min(1, dt * 14));
    this.pawn.position.z = THREE.MathUtils.lerp(this.pawn.position.z, p.z, Math.min(1, dt * 14));
    this.pawn.position.y = THREE.MathUtils.lerp(this.pawn.position.y, activeTileY + hoverLift, Math.min(1, dt * 12));
    const targetScale = this.hoveredPawn && !this.isRolling ? 1.03 : 1;
    this.pawn.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 12));
    this.pawn.rotation.x = THREE.MathUtils.lerp(this.pawn.rotation.x, 0, Math.min(1, dt * 12));
    this.pawn.rotation.z = THREE.MathUtils.lerp(this.pawn.rotation.z, 0, Math.min(1, dt * 12));

    this.activeRing.position.set(p.x, activeTileY + 0.015, p.z);
    const pulse = this.reducedMotion ? 1 : 1 + Math.sin(this.elapsed * 3.1) * 0.05;
    this.activeRing.scale.set(pulse, pulse, 1);
    this.activeRingMat.color.set(
      FEATURES[this.activeIndex].inkHex === '#FFFFFF' ? '#FFFFFF' : '#23245C'
    );
  }

  _updateTilesAndRipples(dt) {
    this.tileGroups.forEach((group, idx) => {
      let targetY = BOARD_H + 0.01;
      if (this.dragMode === 'pawn' && idx === this.dragTargetTileIndex) {
        targetY = BOARD_H + 0.085;
      } else if (idx === this.hoveredTileIndex) {
        targetY = BOARD_H + 0.075;
      } else if (idx === this.activeIndex) {
        targetY = BOARD_H + 0.045;
      }
      group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, Math.min(1, dt * 12));
    });

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.age += dt;
      const t = Math.min(r.age / r.duration, 1);
      const scale = 1 + easeOutCubic(t) * 1.45;
      r.mesh.scale.set(scale, scale, 1);
      r.mesh.material.opacity = (1 - t) * 0.65;
      if (t >= 1) {
        this.boardGroup.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        this.ripples.splice(i, 1);
      }
    }
  }

  _updateProps(dt) {
    const rate = Math.min(1, dt * 14);

    for (const item of this.propItems) {
      const m = item.mesh;
      const isHeld = this.dragMode === 'prop' && this.activeProp === item;
      const isHovered = this.hoveredPropId === item.id && !this.dragMode;

      // 1. Board-game boxes: smooth lid peek/open + bottom-box wiggle
      if (item.kind === 'box') {
        const { lidMesh, lidRestY } = m.userData || {};
        if (lidMesh && item.isTopBox) {
          const targetY = item.isOpen ? lidRestY + 0.36 : lidRestY + (isHovered ? 0.05 : 0);
          const targetX = item.isOpen ? 0.28 : 0;
          const targetRotZ = item.isOpen ? -0.26 : isHovered ? -0.03 : 0;
          lidMesh.position.y = THREE.MathUtils.lerp(lidMesh.position.y, targetY, Math.min(1, dt * 10));
          lidMesh.position.x = THREE.MathUtils.lerp(lidMesh.position.x, targetX, Math.min(1, dt * 10));
          lidMesh.rotation.z = THREE.MathUtils.lerp(lidMesh.rotation.z, targetRotZ, Math.min(1, dt * 10));
        }

        if (item.anim?.type === 'wiggle') {
          item.anim.elapsed += dt;
          const t = Math.min(item.anim.elapsed / item.anim.duration, 1);
          m.rotation.y = item.anim.baseRotY + Math.sin(t * Math.PI * 4) * (1 - t) * 0.09;
          if (t >= 1) {
            m.rotation.y = item.anim.baseRotY;
            item.anim = null;
          }
        }
        continue;
      }

      // 2. Held meeple or token
      if (isHeld) {
        m.position.lerp(this.propDragTarget, Math.min(1, dt * 18));
        m.scale.lerp(new THREE.Vector3(1.08, 1.08, 1.08), rate);
        const targetRotZ = THREE.MathUtils.clamp(-this.propDragVel.x * 0.65, -0.32, 0.32);
        const targetRotX = THREE.MathUtils.clamp(this.propDragVel.y * 0.65, -0.32, 0.32);
        m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, targetRotZ, rate);
        m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, targetRotX, rate);
        this.propDragVel.multiplyScalar(0.84);
        continue;
      }

      // 3. Sliding momentum after flicking a meeple or token across the oak table
      if (item.vel.lengthSq() > 0.002) {
        m.position.x += item.vel.x * dt;
        m.position.z += item.vel.y * dt;

        // Soft bounce inside the visible tabletop bounds
        if (m.position.x < -5.6 || m.position.x > 5.6) {
          m.position.x = THREE.MathUtils.clamp(m.position.x, -5.6, 5.6);
          item.vel.x *= -0.5;
        }
        if (m.position.z < -4.2 || m.position.z > 3.4) {
          m.position.z = THREE.MathUtils.clamp(m.position.z, -4.2, 3.4);
          item.vel.y *= -0.5;
        }

        // Dynamic surface height while gliding (hops cleanly onto/off board)
        const glideY = this._getSurfaceYForProp(item, m.position.x, m.position.z);
        item.restY = glideY;
        if (item.kind === 'token') {
          m.rotation.y += item.vel.length() * dt * 1.4;
        }
        const friction = Math.exp(-5.8 * dt);
        item.vel.multiplyScalar(friction);
        if (item.vel.lengthSq() <= 0.002) {
          item.vel.set(0, 0);
        }
      }

      // 4. Active animations (hop, coin-flip, drop)
      if (item.anim) {
        const a = item.anim;
        a.elapsed += dt;
        const t = Math.min(a.elapsed / a.duration, 1);

        if (a.type === 'hop') {
          const lift = Math.sin(Math.PI * t) * 0.85;
          m.position.y = THREE.MathUtils.lerp(a.startY, a.endY, easeOutCubic(t)) + lift;
          m.rotation.y = a.startRotY + easeInOutCubic(t) * a.spin;
          m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, 0, Math.min(1, dt * 16));
          m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, 0, Math.min(1, dt * 16));
          const sy = t > 0.78 ? 1 - Math.sin(((t - 0.78) / 0.22) * Math.PI) * 0.16 : 1 + Math.sin(Math.PI * t) * 0.1;
          const sxz = 1 / Math.sqrt(sy);
          m.scale.set(sxz, sy, sxz);
          if (t >= 1) {
            m.position.y = a.endY;
            m.rotation.set(0, a.startRotY, 0);
            m.scale.set(1, 1, 1);
            item.anim = null;
          }
          continue;
        }

        if (a.type === 'flip') {
          const lift = Math.sin(Math.PI * t) * 0.92;
          m.position.y = a.baseY + lift;
          m.rotation.x = easeInOutCubic(t) * Math.PI * 2;
          m.rotation.z = Math.sin(Math.PI * t) * 0.35;
          if (t >= 1) {
            m.position.y = item.restY;
            m.rotation.set(0, m.rotation.y, 0);
            item.anim = null;
          }
          continue;
        }

        if (a.type === 'drop') {
          m.position.y = THREE.MathUtils.lerp(a.startY, item.restY, easeOutCubic(t)) + Math.sin(Math.PI * t) * 0.12;
          m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, item.baseRotX, Math.min(1, dt * 16));
          m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, item.baseRotZ, Math.min(1, dt * 16));
          const sy = t > 0.72 ? 1 - Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.15 : 1;
          const sxz = 1 / Math.sqrt(sy);
          m.scale.set(sxz, sy, sxz);
          if (t >= 1) {
            m.position.y = item.restY;
            m.rotation.x = item.baseRotX;
            m.rotation.z = item.baseRotZ;
            m.scale.set(1, 1, 1);
            item.anim = null;
          }
          continue;
        }
      }

      // 5. Idle / hover settle
      const hoverLift = isHovered ? 0.055 : 0;
      m.position.y = THREE.MathUtils.lerp(m.position.y, item.restY + hoverLift, rate);
      m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, item.baseRotX, rate);
      m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, item.baseRotZ, rate);
      const s = isHovered ? 1.04 : 1;
      m.scale.lerp(new THREE.Vector3(s, s, s), rate);
    }
  }

  _updateCamera(dt) {
    const smoothRate = Math.min(1, dt * 6.5);
    this.scrollProgress = THREE.MathUtils.lerp(this.scrollProgress, this.targetScrollProgress, smoothRate);
    this.smoothPointer.lerp(this.pointer, Math.min(1, dt * 4));
    this.dragOffset.x = THREE.MathUtils.lerp(this.dragOffset.x, this.targetDragOffset.x, smoothRate);
    this.dragOffset.y = THREE.MathUtils.lerp(this.dragOffset.y, this.targetDragOffset.y, smoothRate);

    const e = easeInOutCubic(this.scrollProgress);
    const px = this.reducedMotion ? 0 : this.smoothPointer.x * 0.22;
    const py = this.reducedMotion ? 0 : this.smoothPointer.y * 0.14;

    if (this.isMobile) {
      // Mobile: full board comfortably framed with breathing room for all 8 tiles + pawn
      this.boardGroup.rotation.y = 0.22 + this.dragOffset.x * 0.8;
      this.camera.position.set(
        0.15 + px * 0.5 - this.dragOffset.x * 2.5,
        8.85 + this.dragOffset.y * 2.0,
        8.65 - this.dragOffset.y * 1.5
      );
      this.cameraTarget.set(0, 0.22, 0.15);
      this.camera.lookAt(this.cameraTarget);
      return;
    }

    // Desktop:
    // Scroll = 0 (Hero): iconic 3/4 logo-inspired angle, full board cleanly right of hero copy
    // Scroll = 1 (Explorer): elevated clear tabletop angle, full board right beside Feature Card
    const rotY = THREE.MathUtils.lerp(0.34, 0.12, e) + this.dragOffset.x * 0.65;
    this.boardGroup.rotation.y = rotY;

    const camX = THREE.MathUtils.lerp(-2.55, -2.05, e) + px - this.dragOffset.x * 2.6;
    const camY = THREE.MathUtils.lerp(7.15, 8.75, e) - py + this.dragOffset.y * 2.2;
    const camZ = THREE.MathUtils.lerp(11.15, 8.15, e);

    const targetX = THREE.MathUtils.lerp(-2.25, -1.95, e);
    const targetY = THREE.MathUtils.lerp(0.28, 0.22, e);
    const targetZ = THREE.MathUtils.lerp(0.18, 0.15, e);

    this.camera.position.set(camX, camY, camZ);
    this.cameraTarget.set(targetX, targetY, targetZ);
    this.camera.lookAt(this.cameraTarget);
  }

  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());

    if (!this.isVisible) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    this._updateCamera(dt);
    this._updateTilesAndRipples(dt);
    this._updateDie(dt);
    this._updatePawn(dt);
    this._updateProps(dt);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    if (this._io) this._io.disconnect();
    if (this.envRT) this.envRT.dispose();
    this.renderer.dispose();
  }
}
