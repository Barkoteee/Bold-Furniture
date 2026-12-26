import * as THREE from 'three';
import { createChairTextures } from './chairTextures';

export interface BuiltChair {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Generates a swept rounded-rectangle beam geometry along a 3D Catmull-Rom curve.
 * Locks the side axis to +X so laminated bent-walnut rails never twist around curves
 * and maintain crisp chamfered flat sides with smooth outward normals.
 */
function createRoundedRailGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  halfWidth: number,
  halfHeight: number,
  cornerRadius: number,
  cornerSegments = 5
): THREE.BufferGeometry {
  const r = Math.min(cornerRadius, halfWidth * 0.85, halfHeight * 0.85);
  const profile: Array<[number, number]> = [];
  const corners = [
    { cx: halfWidth - r, cy: halfHeight - r, a0: 0, a1: Math.PI * 0.5 },
    { cx: -halfWidth + r, cy: halfHeight - r, a0: Math.PI * 0.5, a1: Math.PI },
    { cx: -halfWidth + r, cy: -halfHeight + r, a0: Math.PI, a1: Math.PI * 1.5 },
    { cx: halfWidth - r, cy: -halfHeight + r, a0: Math.PI * 1.5, a1: Math.PI * 2 },
  ];

  for (const c of corners) {
    for (let i = 0; i <= cornerSegments; i++) {
      const a = c.a0 + ((c.a1 - c.a0) * i) / cornerSegments;
      profile.push([c.cx + Math.cos(a) * r, c.cy + Math.sin(a) * r]);
    }
  }
  const ringLen = profile.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3(1, 0, 0);
  const normal = new THREE.Vector3();
  const vert = new THREE.Vector3();

  const perim: number[] = [0];
  let totalPerim = 0;
  for (let i = 1; i < ringLen; i++) {
    totalPerim += Math.hypot(
      profile[i][0] - profile[i - 1][0],
      profile[i][1] - profile[i - 1][1]
    );
    perim.push(totalPerim);
  }
  const totalLen = curve.getLength();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tangent).normalize();
    normal.crossVectors(tangent, side).normalize();
    if (normal.lengthSq() < 0.001) normal.set(0, 1, 0);

    const vCoord = t * totalLen * 0.72;
    for (let j = 0; j < ringLen; j++) {
      const [px, py] = profile[j];
      vert.copy(pt).addScaledVector(side, px).addScaledVector(normal, py);
      positions.push(vert.x, vert.y, vert.z);
      uvs.push(perim[j] / (totalPerim || 1), vCoord);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    const row0 = i * ringLen;
    const row1 = (i + 1) * ringLen;
    for (let j = 0; j < ringLen; j++) {
      const jn = (j + 1) % ringLen;
      const a = row0 + j;
      const b = row1 + j;
      const c = row1 + jn;
      const d = row0 + jn;
      indices.push(a, d, b, d, c, b);
    }
  }

  // Rounded solid end caps
  const addCap = (ringStart: number, flip: boolean) => {
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let j = 0; j < ringLen; j++) {
      const vi = (ringStart + j) * 3;
      cx += positions[vi];
      cy += positions[vi + 1];
      cz += positions[vi + 2];
    }
    const centerIdx = positions.length / 3;
    positions.push(cx / ringLen, cy / ringLen, cz / ringLen);
    uvs.push(0.5, 0.5);
    for (let j = 0; j < ringLen; j++) {
      const a = ringStart + j;
      const b = ringStart + ((j + 1) % ringLen);
      if (flip) indices.push(centerIdx, a, b);
      else indices.push(centerIdx, b, a);
    }
  };

  addCap(0, true);
  addCap(tubularSegments * ringLen, false);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a curved solid molded walnut plywood cradle shell that wraps tightly
 * underneath the seat and across the entire reclining back (no floating gap).
 */
function createCurvedShellGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  width: number,
  thickness: number,
  archCrown = 0.015
): THREE.BufferGeometry {
  const halfW = width * 0.5;
  const halfT = thickness * 0.5;
  const widthSegs = 16;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3(1, 0, 0);
  const normal = new THREE.Vector3();
  const v = new THREE.Vector3();

  let ringLen = 0;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tangent).normalize();
    normal.crossVectors(tangent, side).normalize();

    const ringPts: Array<{ x: number; n: number; u: number }> = [];
    // Outer molded back/under-seat face (-W/2 -> +W/2) — gently convex outward!
    for (let k = 0; k <= widthSegs; k++) {
      const f = k / widthSegs;
      const x = -halfW + f * width;
      const crown = Math.sin(f * Math.PI) * archCrown;
      ringPts.push({ x, n: halfT + crown * 1.15, u: f });
    }
    // Rounded right chamfer edge
    ringPts.push({ x: halfW + halfT * 0.28, n: halfT * 0.45, u: 1.02 });
    ringPts.push({ x: halfW + halfT * 0.35, n: -halfT * 0.45, u: 1.04 });
    // Inner cradle face (+W/2 -> -W/2)
    for (let k = widthSegs; k >= 0; k--) {
      const f = k / widthSegs;
      const x = -halfW + f * width;
      const crown = Math.sin(f * Math.PI) * archCrown;
      ringPts.push({ x, n: -halfT + crown * 0.85, u: f });
    }
    // Rounded left chamfer edge
    ringPts.push({ x: -halfW - halfT * 0.35, n: -halfT * 0.45, u: -0.04 });
    ringPts.push({ x: -halfW - halfT * 0.28, n: halfT * 0.45, u: -0.02 });

    ringLen = ringPts.length;
    for (let j = 0; j < ringLen; j++) {
      const rp = ringPts[j];
      v.copy(pt).addScaledVector(side, rp.x).addScaledVector(normal, rp.n);
      positions.push(v.x, v.y, v.z);
      uvs.push(rp.u, t);
    }
  }

  for (let i = 0; i < segments; i++) {
    const r0 = i * ringLen;
    const r1 = (i + 1) * ringLen;
    for (let j = 0; j < ringLen; j++) {
      const jn = (j + 1) % ringLen;
      indices.push(r0 + j, r1 + j, r0 + jn, r1 + j, r1 + jn, r0 + jn);
    }
  }

  const addCap = (ringStart: number, flip: boolean) => {
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let j = 0; j < ringLen; j++) {
      const vi = (ringStart + j) * 3;
      cx += positions[vi];
      cy += positions[vi + 1];
      cz += positions[vi + 2];
    }
    const cIdx = positions.length / 3;
    positions.push(cx / ringLen, cy / ringLen, cz / ringLen);
    uvs.push(0.5, 0.5);
    for (let j = 0; j < ringLen; j++) {
      const a = ringStart + j;
      const b = ringStart + ((j + 1) % ringLen);
      if (flip) indices.push(cIdx, a, b);
      else indices.push(cIdx, b, a);
    }
  };

  addCap(0, true);
  addCap(segments * ringLen, false);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a continuous tailored ergonomic leather cushion swept cleanly along a curve.
 * Includes plush crown, softly tucked perimeter rounding, subtle hand-tailored center
 * pull/seam dimpling, and arched lumbar seam crease matching BOLD's signature chair photo!
 */
function createTailoredCushionGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  width: number,
  thickness: number,
  options: {
    isBackrest?: boolean;
    seamPositions?: number[]; // normalized t along curve for subtle stitched crease
    archFactor?: number;
  } = {}
): THREE.BufferGeometry {
  const { isBackrest = false, seamPositions = [], archFactor = 0.0 } = options;
  const halfW = width * 0.5;
  const widthSegs = 28;
  const radialSegs = 6; // rounded vertical side edges between front & back

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3(1, 0, 0);
  const normal = new THREE.Vector3();
  const vert = new THREE.Vector3();

  // Build ring around pillowed cross-section
  let ringLen = 0;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments; // 0 = front/bottom edge -> 1 = rear/top edge
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tangent).normalize();
    normal.crossVectors(tangent, side).normalize();

    // Smooth pillowed longitudinal envelope (rounded waterfall front + headrest swell)
    const endTaper = Math.sin(Math.pow(t, 0.85) * Math.PI);
    const tEnv = 0.34 + 0.66 * Math.pow(Math.max(0, endTaper), 0.38);

    // Build ring points in (x, n)
    const ring: Array<{ x: number; n: number; u: number; v: number }> = [];

    // 1. Top / seated surface (-W/2 -> +W/2)
    for (let k = 0; k <= widthSegs; k++) {
      const f = k / widthSegs; // 0 -> 1 across width
      const nx = f * 2 - 1; // -1 -> 1
      const x = nx * halfW;

      // Subtle lateral bolster rounding at outer shoulders
      const edgeTaper = 0.36 + 0.64 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(nx), 2.8)), 0.42);
      // Gentle ergonomic cupping across seat / backrest width
      const cup = Math.pow(Math.abs(nx), 2.0) * (isBackrest ? 0.018 : 0.022);
      // Subtle organic center leather pillow puff & slight realistic lived-in drape
      const crown = (1 - nx * nx * 0.45) * 0.022 * Math.sin(t * Math.PI);
      const subtleDrape = isBackrest
        ? -Math.exp(-Math.pow((t - 0.46) * 4.2, 2)) * Math.exp(-Math.pow(nx * 2.4, 2)) * 0.011
        : -Math.exp(-Math.pow((t - 0.42) * 3.8, 2)) * Math.exp(-Math.pow(nx * 2.1, 2)) * 0.012;

      // Tailored curved horizontal stitched seam creases (iconic curved lumbar line!)
      let seamDip = 0;
      for (const sp of seamPositions) {
        const seamCurveT = sp + archFactor * (1 - nx * nx);
        const d = t - seamCurveT;
        seamDip += Math.exp(-Math.pow(d / 0.02, 2)) * 0.016;
      }

      const topH = thickness * 0.56 * tEnv * edgeTaper + crown + subtleDrape - seamDip + cup;
      ring.push({ x, n: topH, u: f, v: t });
    }

    // 2. Rounded right side gusset
    for (let s = 1; s < radialSegs; s++) {
      const a = Math.PI * 0.5 - (s / radialSegs) * Math.PI;
      const sx = halfW + Math.cos(a) * thickness * 0.16 * tEnv;
      const sn = Math.sin(a) * thickness * 0.28 * tEnv;
      ring.push({ x: sx, n: sn, u: 1.0, v: t });
    }

    // 3. Flat-snug bottom surface (+W/2 -> -W/2) nestled tightly against walnut shell
    for (let k = widthSegs; k >= 0; k--) {
      const f = k / widthSegs;
      const nx = f * 2 - 1;
      const x = nx * halfW;
      const edgeTaper = 0.65 + 0.35 * (1 - nx * nx);
      const botH = -thickness * 0.34 * tEnv * edgeTaper;
      ring.push({ x, n: botH, u: f, v: t });
    }

    // 4. Rounded left side gusset
    for (let s = 1; s < radialSegs; s++) {
      const a = -Math.PI * 0.5 - (s / radialSegs) * Math.PI;
      const sx = -halfW + Math.cos(a) * thickness * 0.16 * tEnv;
      const sn = Math.sin(a) * thickness * 0.28 * tEnv;
      ring.push({ x: sx, n: sn, u: 0.0, v: t });
    }

    ringLen = ring.length;
    for (let j = 0; j < ringLen; j++) {
      const rp = ring[j];
      vert.copy(pt).addScaledVector(side, rp.x).addScaledVector(normal, rp.n);
      positions.push(vert.x, vert.y, vert.z);
      uvs.push(rp.u, rp.v);
    }
  }

  for (let i = 0; i < segments; i++) {
    const r0 = i * ringLen;
    const r1 = (i + 1) * ringLen;
    for (let j = 0; j < ringLen; j++) {
      const jn = (j + 1) % ringLen;
      indices.push(r0 + j, r1 + j, r0 + jn, r1 + j, r1 + jn, r0 + jn);
    }
  }

  // Smooth rounded end caps
  const addCap = (ringStart: number, flip: boolean) => {
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let j = 0; j < ringLen; j++) {
      const vi = (ringStart + j) * 3;
      cx += positions[vi];
      cy += positions[vi + 1];
      cz += positions[vi + 2];
    }
    const cIdx = positions.length / 3;
    positions.push(cx / ringLen, cy / ringLen, cz / ringLen);
    uvs.push(0.5, flip ? 0 : 1);
    for (let j = 0; j < ringLen; j++) {
      const a = ringStart + j;
      const b = ringStart + ((j + 1) % ringLen);
      if (flip) indices.push(cIdx, a, b);
      else indices.push(cIdx, b, a);
    }
  };

  addCap(0, true);
  addCap(segments * ringLen, false);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  // Provide uv1 identical to uv so aoMap applies cleanly in WebGL2 Three.js r188
  geom.setAttribute('uv1', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates subtle arched leather welt piping cords along cushion seam lines & edges.
 */
function createSeamCord(
  curve: THREE.CatmullRomCurve3,
  tBase: number,
  width: number,
  thickness: number,
  archFactor: number,
  normalOffset: number
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3(1, 0, 0);
  const nrm = new THREE.Vector3();
  const steps = 20;

  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const nx = f * 2 - 1;
    const t = Math.max(0.02, Math.min(0.98, tBase + archFactor * (1 - nx * nx)));
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tan).normalize();
    nrm.crossVectors(tan, side).normalize();

    const cup = Math.pow(Math.abs(nx), 2.0) * 0.018;
    const crown = (1 - nx * nx * 0.45) * 0.022 * Math.sin(t * Math.PI);
    const out = p
      .clone()
      .addScaledVector(side, nx * width * 0.49)
      .addScaledVector(nrm, thickness * 0.4 + crown + cup + normalOffset);
    pts.push(out);
  }

  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.0052, 8, false);
}

export function buildCantileverChair(maxAnisotropy: number): BuiltChair {
  const textures = createChairTextures(maxAnisotropy);
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  // --- Photorealistic Materials ---
  const walnutMat = track(
    new THREE.MeshPhysicalMaterial({
      name: 'SmokedWalnut',
      map: textures.walnutAlbedo,
      normalMap: textures.walnutNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: textures.walnutRoughness,
      roughness: 0.44,
      metalness: 0.02,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.85,
    })
  );

  const leatherMat = track(
    new THREE.MeshPhysicalMaterial({
      name: 'CognacSaddleLeather',
      map: textures.leatherAlbedo,
      normalMap: textures.leatherNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: textures.leatherRoughness,
      aoMap: textures.cushionFaceAo,
      aoMapIntensity: 0.72,
      roughness: 0.52,
      metalness: 0.0,
      sheen: 0.28,
      sheenColor: new THREE.Color('#C97438'),
      sheenRoughness: 0.68,
      envMapIntensity: 0.78,
    })
  );

  const weltMat = track(
    new THREE.MeshStandardMaterial({
      name: 'LeatherWeltPiping',
      color: new THREE.Color('#3D1908'),
      roughness: 0.58,
      metalness: 0.0,
    })
  );

  const steelMat = track(
    new THREE.MeshStandardMaterial({
      name: 'BlackenedSteel',
      color: new THREE.Color('#161413'),
      roughness: 0.38,
      metalness: 0.86,
      envMapIntensity: 1.0,
    })
  );

  const bronzeMat = track(
    new THREE.MeshStandardMaterial({
      name: 'BrushedBronze',
      color: new THREE.Color('#BA763A'),
      roughness: 0.28,
      metalness: 0.9,
      envMapIntensity: 1.2,
    })
  );

  const chair = new THREE.Group();
  chair.name = 'BoldCantileverChair';

  // Refined sculptural single-lounge proportions (sleek, poised, gallery-accurate!)
  // Matches hero_showroom_piece_1798206550874.jpg closely.
  const railHalfSpan = 0.43; // ~0.91m total outer width — authentic lounge chair proportion
  const railHalfWidth = 0.025;
  const railHalfHeight = 0.036;

  // Sweeping continuous bent-walnut cantilevered sled profile
  const railPts = [
    new THREE.Vector3(0, 0.038, -0.53), // rear tip of floor ski
    new THREE.Vector3(0, 0.038, -0.14), // mid floor ski
    new THREE.Vector3(0, 0.038, 0.30), // forward ski
    new THREE.Vector3(0, 0.088, 0.49), // smooth front lower bend
    new THREE.Vector3(0, 0.30, 0.52), // crisp angled front cantilever leg
    new THREE.Vector3(0, 0.48, 0.45), // front seat knee curve
    new THREE.Vector3(0, 0.455, 0.16), // gentle seat deck
    new THREE.Vector3(0, 0.385, -0.13), // deepest relaxed lounge dip
    new THREE.Vector3(0, 0.435, -0.26), // sculpted lumbar curve
    new THREE.Vector3(0, 0.72, -0.39), // reclining spine
    new THREE.Vector3(0, 1.05, -0.52), // graceful backrest crest
  ];

  const leftCurve = new THREE.CatmullRomCurve3(
    railPts.map((p) => new THREE.Vector3(-railHalfSpan, p.y, p.z)),
    false,
    'catmullrom',
    0.42
  );
  const rightCurve = new THREE.CatmullRomCurve3(
    railPts.map((p) => new THREE.Vector3(railHalfSpan, p.y, p.z)),
    false,
    'catmullrom',
    0.42
  );

  // 1-2. Left & Right Bent Smoked-Walnut Cantilever Rails
  const leftRail = new THREE.Mesh(
    track(createRoundedRailGeometry(leftCurve, 112, railHalfWidth, railHalfHeight, 0.011, 5)),
    walnutMat
  );
  leftRail.name = 'LeftWalnutRail';
  leftRail.castShadow = true;
  leftRail.receiveShadow = true;
  chair.add(leftRail);

  const rightRail = new THREE.Mesh(
    track(createRoundedRailGeometry(rightCurve, 112, railHalfWidth, railHalfHeight, 0.011, 5)),
    walnutMat
  );
  rightRail.name = 'RightWalnutRail';
  rightRail.castShadow = true;
  rightRail.receiveShadow = true;
  chair.add(rightRail);

  // 3. Continuous Curved Walnut Cradle Shell (flush beneath seat & up the back!)
  // Oriented from front knee -> under-seat -> up the reclining backrest so normals face outward cleanly.
  const shellPts = [
    new THREE.Vector3(0, 0.47, 0.445),
    new THREE.Vector3(0, 0.448, 0.16),
    new THREE.Vector3(0, 0.378, -0.14),
    new THREE.Vector3(0, 0.432, -0.285),
    new THREE.Vector3(0, 0.72, -0.412),
    new THREE.Vector3(0, 1.045, -0.542),
  ];
  const shellCurve = new THREE.CatmullRomCurve3(shellPts, false, 'catmullrom', 0.44);
  const innerWidth = railHalfSpan * 2 - railHalfWidth * 1.95;

  const walnutShell = new THREE.Mesh(
    track(createCurvedShellGeometry(shellCurve, 56, innerWidth + 0.02, 0.028, 0.014)),
    walnutMat
  );
  walnutShell.name = 'CurvedWalnutShell';
  walnutShell.castShadow = true;
  walnutShell.receiveShadow = true;
  chair.add(walnutShell);

  // 4. Sculpted Floor Cross-Stretcher Bar mortised neatly into rear skis
  const stretcherGeo = track(new THREE.CylinderGeometry(0.021, 0.021, innerWidth + 0.04, 24));
  stretcherGeo.rotateZ(Math.PI * 0.5);
  const stretcher = new THREE.Mesh(stretcherGeo, walnutMat);
  stretcher.name = 'FloorStretcher';
  stretcher.position.set(0, 0.039, -0.21);
  stretcher.castShadow = true;
  chair.add(stretcher);

  // Brushed bronze collars at stretcher mortises
  const collarGeo = track(new THREE.CylinderGeometry(0.0235, 0.0235, 0.016, 20));
  collarGeo.rotateZ(Math.PI * 0.5);
  [-railHalfSpan + railHalfWidth + 0.008, railHalfSpan - railHalfWidth - 0.008].forEach((x, idx) => {
    const collar = new THREE.Mesh(collarGeo, bronzeMat);
    collar.name = `StretcherCollar_${idx}`;
    collar.position.set(x, 0.039, -0.21);
    chair.add(collar);
  });

  // 5. Minimal Architectural Rear Spine & Brushed Bronze Fasteners (Beat 2 hero back view!)
  const spineCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.365, -0.18),
      new THREE.Vector3(0, 0.422, -0.305),
      new THREE.Vector3(0, 0.715, -0.432),
      new THREE.Vector3(0, 0.99, -0.542),
    ],
    false,
    'catmullrom',
    0.42
  );
  const rearSpine = new THREE.Mesh(
    track(createRoundedRailGeometry(spineCurve, 36, 0.026, 0.012, 0.005, 3)),
    steelMat
  );
  rearSpine.name = 'RearSteelSpine';
  chair.add(rearSpine);

  const boltGeo = track(new THREE.CylinderGeometry(0.0095, 0.0095, 0.01, 18));
  boltGeo.rotateX(Math.PI * 0.5);
  const backBolts: Array<[number, number, number, number]> = [
    [0, 0.93, -0.528, -0.36],
    [0, 0.57, -0.382, -0.36],
  ];
  backBolts.forEach(([x, y, z, rx], idx) => {
    const b = new THREE.Mesh(boltGeo, bronzeMat);
    b.name = `SpineBolt_${idx}`;
    b.position.set(x, y, z);
    b.rotation.x = rx;
    chair.add(b);
  });

  // Subtle side joinery bronze caps flush on outer bent-walnut rails
  const capGeo = track(new THREE.CylinderGeometry(0.0105, 0.0105, 0.008, 18));
  capGeo.rotateZ(Math.PI * 0.5);
  [
    [-railHalfSpan - railHalfWidth - 0.001, 0.388, -0.13],
    [railHalfSpan + railHalfWidth + 0.001, 0.388, -0.13],
    [-railHalfSpan - railHalfWidth - 0.001, 0.472, 0.41],
    [railHalfSpan + railHalfWidth + 0.001, 0.472, 0.41],
    [-railHalfSpan - railHalfWidth - 0.001, 0.94, -0.47],
    [railHalfSpan + railHalfWidth + 0.001, 0.94, -0.47],
  ].forEach(([x, y, z], idx) => {
    const cap = new THREE.Mesh(capGeo, bronzeMat);
    cap.name = `SideCap_${idx}`;
    cap.position.set(x, y, z);
    chair.add(cap);
  });

  // 6. Tailored Continuous Saddle-Leather Seat Cushion (flush on walnut cradle!)
  // Control points ordered -Z -> +Z so tangent x +X faces UP (+Y)!
  const cushionWidth = innerWidth - 0.012;
  const seatCurveUp = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.422, -0.205), // tucked cleanly under backrest lumbar
      new THREE.Vector3(0, 0.425, -0.025),
      new THREE.Vector3(0, 0.482, 0.205),
      new THREE.Vector3(0, 0.496, 0.448), // rounded waterfall front bullnose
    ],
    false,
    'catmullrom',
    0.42
  );

  const seatCushion = new THREE.Mesh(
    track(
      createTailoredCushionGeometry(seatCurveUp, 44, cushionWidth, 0.088, {
        isBackrest: false,
        seamPositions: [0.38],
        archFactor: 0.024,
      })
    ),
    leatherMat
  );
  seatCushion.name = 'TailoredSeatCushion';
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  chair.add(seatCushion);

  // Subtle stitched seam welt across seat pad
  const seatSeam = new THREE.Mesh(
    track(createSeamCord(seatCurveUp, 0.38, cushionWidth, 0.088, 0.024, -0.002)),
    weltMat
  );
  seatSeam.name = 'SeatStitchWelt';
  chair.add(seatSeam);

  // 7. Tailored Continuous Reclining Backrest Cushion (flush against curved walnut shell!)
  // Ordered TOP -> BOTTOM so tangent x +X faces FORWARD (+Z, +Y)!
  const backCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 1.032, -0.492), // tall sculpted headrest shoulder
      new THREE.Vector3(0, 0.845, -0.415),
      new THREE.Vector3(0, 0.648, -0.334),
      new THREE.Vector3(0, 0.448, -0.242), // nestled snugly onto seat rear edge
    ],
    false,
    'catmullrom',
    0.42
  );

  const backCushion = new THREE.Mesh(
    track(
      createTailoredCushionGeometry(backCurve, 48, cushionWidth, 0.086, {
        isBackrest: true,
        seamPositions: [0.74], // lower lumbar stitched arc (near bottom t -> 1)!
        archFactor: -0.06,
      })
    ),
    leatherMat
  );
  backCushion.name = 'TailoredBackCushion';
  backCushion.castShadow = true;
  backCushion.receiveShadow = true;
  chair.add(backCushion);

  // Matching curved lumbar piping welt echoing hero_showroom_piece_1798206550874.jpg
  const lumbarSeam = new THREE.Mesh(
    track(createSeamCord(backCurve, 0.74, cushionWidth, 0.086, -0.06, -0.003)),
    weltMat
  );
  lumbarSeam.name = 'BackLumbarWelt';
  chair.add(lumbarSeam);

  // Soft perimeter welt piping framing left & right edges of seat + backrest
  const buildEdgePiping = (curve: THREE.CatmullRomCurve3, xSign: number, nShift: number) => {
    const pts: THREE.Vector3[] = [];
    const p = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const side = new THREE.Vector3(1, 0, 0);
    const nrm = new THREE.Vector3();
    for (let i = 0; i <= 26; i++) {
      const t = 0.02 + (i / 26) * 0.96;
      curve.getPointAt(t, p);
      curve.getTangentAt(t, tan).normalize();
      nrm.crossVectors(tan, side).normalize();
      pts.push(
        p
          .clone()
          .addScaledVector(side, xSign * (cushionWidth * 0.495))
          .addScaledVector(nrm, nShift)
      );
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.0055, 8, false);
  };

  chair.add(new THREE.Mesh(track(buildEdgePiping(seatCurveUp, -1, 0.022)), weltMat));
  chair.add(new THREE.Mesh(track(buildEdgePiping(seatCurveUp, 1, 0.022)), weltMat));
  chair.add(new THREE.Mesh(track(buildEdgePiping(backCurve, -1, 0.022)), weltMat));
  chair.add(new THREE.Mesh(track(buildEdgePiping(backCurve, 1, 0.022)), weltMat));

  // 8. Rich rail-aligned floor contact shadow directly beneath both skis
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const shadowGeo = track(new THREE.PlaneGeometry(1.52, 1.72));
  shadowGeo.rotateX(-Math.PI * 0.5);
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.name = 'ContactShadow';
  shadowPlane.position.set(0, 0.002, -0.02);
  chair.add(shadowPlane);

  // Normalize so floor glides rest flush at y = 0 and chair centers horizontally
  chair.updateMatrixWorld(true);
  const box = new THREE.Box3();
  chair.traverse((child) => {
    if (child instanceof THREE.Mesh && child.name !== 'ContactShadow') {
      box.expandByObject(child);
    }
  });
  const center = new THREE.Vector3();
  box.getCenter(center);
  chair.position.set(-center.x, -box.min.y, -center.z);

  const root = new THREE.Group();
  root.name = 'BoldChairRoot';
  root.add(chair);

  return {
    group: root,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
      textures.dispose();
    },
  };
}
