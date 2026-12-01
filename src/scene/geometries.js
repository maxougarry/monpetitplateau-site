import * as THREE from 'three';

/**
 * Creates a rounded rectangle THREE.Shape centered at (0, 0).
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
 * Extrudes a rounded rectangle horizontally on the XZ plane,
 * with bottom at y = 0 and top at y = height (+ bevels).
 */
export function createBeveledPlateGeometry(width, depth, height, radius, bevelSize = 0.04, bevelThickness = 0.03) {
  const shape = createRoundedRectShape(width - bevelSize * 2, depth - bevelSize * 2, Math.max(0.02, radius - bevelSize));
  const extrudeDepth = Math.max(0.01, height - bevelThickness * 2);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments: 16,
  });

  // ExtrudeGeometry extrudes along +Z; rotate so extrusion is along +Y
  geom.rotateX(-Math.PI / 2);
  geom.computeBoundingBox();
  const minY = geom.boundingBox.min.y;
  geom.translate(0, -minY, 0);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates the signature Mon Petit Plateau turned pawn matching marque.svg.
 * Base sits cleanly at y = 0.
 */
export function createPawnMesh() {
  const group = new THREE.Group();

  // Base rim in deep brand violet (#4A379D)
  const rimProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.41, 0.0),
    new THREE.Vector2(0.44, 0.025),
    new THREE.Vector2(0.44, 0.09),
    new THREE.Vector2(0.415, 0.12),
    new THREE.Vector2(0.0, 0.12),
  ];
  const rimGeom = new THREE.LatheGeometry(rimProfile, 48);
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#4A379D',
    roughness: 0.84,
    metalness: 0.0,
  });
  const rimMesh = new THREE.Mesh(rimGeom, rimMat);
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  group.add(rimMesh);

  // Main pawn body + collar + head in matte painted-wood violet (#6A4FE0)
  const bodyProfile = [
    new THREE.Vector2(0.0, 0.115),
    new THREE.Vector2(0.425, 0.115),
    new THREE.Vector2(0.43, 0.165),
    new THREE.Vector2(0.39, 0.22),
    new THREE.Vector2(0.32, 0.29),
    new THREE.Vector2(0.255, 0.44),
    new THREE.Vector2(0.205, 0.64),
    new THREE.Vector2(0.168, 0.84),
    new THREE.Vector2(0.155, 0.96),
    // Subtle turned collar ring
    new THREE.Vector2(0.215, 1.01),
    new THREE.Vector2(0.22, 1.055),
    new THREE.Vector2(0.17, 1.095),
    // Smooth spherical head integrated via lathe
    new THREE.Vector2(0.16, 1.12),
    new THREE.Vector2(0.23, 1.17),
    new THREE.Vector2(0.285, 1.25),
    new THREE.Vector2(0.30, 1.35),
    new THREE.Vector2(0.275, 1.45),
    new THREE.Vector2(0.21, 1.535),
    new THREE.Vector2(0.11, 1.59),
    new THREE.Vector2(0.0, 1.61),
  ];
  const bodyGeom = new THREE.LatheGeometry(bodyProfile, 56);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#6A4FE0',
    roughness: 0.78,
    metalness: 0.0,
  });
  const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  group.userData = { bodyMat, rimMat };
  group.traverse((child) => {
    if (child.isMesh) {
      child.userData = { type: 'pawn' };
    }
  });

  return group;
}

/**
 * Creates a smooth rounded cube geometry with clean vertex normals for the 3D die.
 */
function createRoundedBoxGeometry(size, radius, segments = 6) {
  const geom = new THREE.BoxGeometry(size, size, size, segments, segments, segments);
  const pos = geom.attributes.position;
  const half = size / 2;
  const inner = half - radius;
  const v = new THREE.Vector3();
  const clamped = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    clamped.set(
      THREE.MathUtils.clamp(v.x, -inner, inner),
      THREE.MathUtils.clamp(v.y, -inner, inner),
      THREE.MathUtils.clamp(v.z, -inner, inner)
    );
    const dir = v.clone().sub(clamped);
    if (dir.lengthSq() > 0.000001) {
      dir.normalize().multiplyScalar(radius);
      v.copy(clamped).add(dir);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a tactile matte 3D violet wooden die with crisp ivory pips on all 6 faces.
 * Face mapping (opposite faces sum to 7):
 *   +Y = 5, -Y = 2, +Z = 1, -Z = 6, +X = 3, -X = 4
 */
export function createDieMesh(size = 0.68) {
  const group = new THREE.Group();

  const bodyGeom = createRoundedBoxGeometry(size, size * 0.19, 8);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#6A4FE0',
    roughness: 0.76,
    metalness: 0.0,
  });
  const body = new THREE.Mesh(bodyGeom, bodyMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const pipMat = new THREE.MeshStandardMaterial({
    color: '#FFFDF8',
    roughness: 0.84,
    metalness: 0.0,
  });

  const pipRadius = size * 0.088;
  const pipGeom = new THREE.CylinderGeometry(pipRadius, pipRadius, 0.022, 20);
  const d = size * 0.235;
  const offset = size / 2 - 0.005;

  const patterns = {
    1: [[0, 0]],
    2: [
      [-d, -d],
      [d, d],
    ],
    3: [
      [-d, -d],
      [0, 0],
      [d, d],
    ],
    4: [
      [-d, -d],
      [d, -d],
      [-d, d],
      [d, d],
    ],
    5: [
      [-d, -d],
      [d, -d],
      [0, 0],
      [-d, d],
      [d, d],
    ],
    6: [
      [-d, -d],
      [d, -d],
      [-d, 0],
      [d, 0],
      [-d, d],
      [d, d],
    ],
  };

  const faces = [
    { value: 5, axis: 'y', dir: 1 },
    { value: 2, axis: 'y', dir: -1 },
    { value: 1, axis: 'z', dir: 1 },
    { value: 6, axis: 'z', dir: -1 },
    { value: 3, axis: 'x', dir: 1 },
    { value: 4, axis: 'x', dir: -1 },
  ];

  faces.forEach(({ value, axis, dir }) => {
    patterns[value].forEach(([u, v]) => {
      const pip = new THREE.Mesh(pipGeom, pipMat);
      if (axis === 'y') {
        pip.position.set(u, dir * offset, v);
      } else if (axis === 'z') {
        pip.rotation.x = Math.PI / 2;
        pip.position.set(u, v, dir * offset);
      } else {
        pip.rotation.z = Math.PI / 2;
        pip.position.set(dir * offset, v, u);
      }
      group.add(pip);
    });
  });

  return group;
}

/**
 * Creates a classic wooden board-game meeple silhouette extruded with soft bevels.
 */
export function createMeepleMesh(colorHex) {
  const s = new THREE.Shape();
  // Iconic symmetric wooden meeple profile (base at y = 0)
  s.moveTo(-0.24, 0);
  s.lineTo(-0.07, 0);
  s.lineTo(-0.03, 0.14);
  s.lineTo(0.03, 0.14);
  s.lineTo(0.07, 0);
  s.lineTo(0.24, 0);
  s.lineTo(0.18, 0.28);
  s.lineTo(0.31, 0.34);
  s.lineTo(0.29, 0.46);
  s.lineTo(0.13, 0.49);
  s.quadraticCurveTo(0.14, 0.56, 0.10, 0.62);
  s.quadraticCurveTo(0.0, 0.70, -0.10, 0.62);
  s.quadraticCurveTo(-0.14, 0.56, -0.13, 0.49);
  s.lineTo(-0.29, 0.46);
  s.lineTo(-0.31, 0.34);
  s.lineTo(-0.18, 0.28);
  s.closePath();

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geom.translate(0, 0, -0.07);
  geom.computeBoundingBox();
  geom.translate(0, -geom.boundingBox.min.y, 0);

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.80,
    metalness: 0.0,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Creates a miniature board game box prop with lid lip and illustrated cover.
 */
export function createGameBoxProp(width, depth, height, sideHex, coverTexture) {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({
    color: '#F4EFE6',
    roughness: 0.88,
    metalness: 0.0,
  });
  const baseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.96, height * 0.45, depth * 0.96),
    baseMat
  );
  baseMesh.position.y = height * 0.225;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  const sideMat = new THREE.MeshStandardMaterial({
    color: sideHex,
    roughness: 0.84,
    metalness: 0.0,
  });
  const topMat = new THREE.MeshStandardMaterial({
    map: coverTexture,
    roughness: 0.82,
    metalness: 0.0,
  });

  const lidMaterials = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
  const lidMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height * 0.72, depth),
    lidMaterials
  );
  const lidRestY = height * 0.64;
  lidMesh.position.y = lidRestY;
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  group.add(lidMesh);

  // Hidden miniature wooden resource cubes tucked inside the box base (visible when lid peeks open!)
  const cubeGeom = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  const cubeSpecs = [
    { color: '#F6BA28', x: -0.35, z: 0.22, ry: 0.3 },
    { color: '#1DB197', x: 0.18, z: -0.15, ry: -0.4 },
    { color: '#2E5FD4', x: -0.05, z: 0.34, ry: 0.7 },
    { color: '#F14B53', x: 0.38, z: 0.24, ry: 0.15 },
  ];
  cubeSpecs.forEach((c) => {
    const cube = new THREE.Mesh(
      cubeGeom,
      new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.8, metalness: 0.0 })
    );
    cube.position.set(c.x, height * 0.45 + 0.09, c.z);
    cube.rotation.y = c.ry;
    cube.castShadow = true;
    cube.receiveShadow = true;
    group.add(cube);
  });

  group.userData = { lidMesh, lidRestY };
  return group;
}
