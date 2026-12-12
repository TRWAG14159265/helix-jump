/* Helix Jump 3D — Pure WebGL 1 Engine (60FPS GPU Accelerated, iPhone Touch & Desktop Ready) */

(() => {
  'use strict';

  // ---- Storage Keys ----
  const KEY_BEST = 'helix_jump_best_v1';
  const KEY_LEVEL = 'helix_jump_level_v1';

  // ---- Physics & Tower Constants ----
  const SLICES = 12;
  const SLICE_ANGLE = (Math.PI * 2) / SLICES;
  const TWO_PI = Math.PI * 2;

  const R_PILLAR = 0.84;
  const R_INNER = 0.80;
  const R_OUTER = 2.42;
  const H_PLAT = 0.34;
  const FLOOR_GAP = 2.38;

  const BALL_R = 0.27;
  const BALL_Z = 1.62;
  const GRAVITY = -27.5;
  const BOUNCE_VEL = 9.65;
  const MAX_FALL_VEL = -19.5;

  // Slice Types
  const SLICE_GAP = 0;
  const SLICE_SAFE = 1;
  const SLICE_DANGER = 2;

  // ---- Curated Themes (rotates every level) ----
  const THEMES = [
    {
      name: 'CORAL SUNSET',
      bgTop: '#1c183c', bgMid: '#31255e', bgBot: '#5c2659',
      pillar: [0.95, 0.94, 0.98],
      safe: [0.16, 0.21, 0.34],
      danger: [0.98, 0.24, 0.38],
      ball: [1.0, 0.82, 0.16],
      finishA: [0.98, 0.98, 1.0],
      finishB: [0.98, 0.72, 0.16],
      fog: [0.22, 0.15, 0.36]
    },
    {
      name: 'MINT BERRY',
      bgTop: '#0d2538', bgMid: '#134054', bgBot: '#2d2459',
      pillar: [0.94, 0.98, 0.97],
      safe: [0.14, 0.24, 0.42],
      danger: [0.96, 0.20, 0.62],
      ball: [0.24, 0.95, 0.74],
      finishA: [0.96, 1.0, 0.98],
      finishB: [0.20, 0.90, 0.72],
      fog: [0.10, 0.24, 0.34]
    },
    {
      name: 'CYBER DUSK',
      bgTop: '#120e2e', bgMid: '#241854', bgBot: '#113a5c',
      pillar: [0.90, 0.91, 0.98],
      safe: [0.15, 0.15, 0.26],
      danger: [1.0, 0.42, 0.12],
      ball: [0.20, 0.86, 1.0],
      finishA: [0.95, 0.97, 1.0],
      finishB: [0.22, 0.84, 1.0],
      fog: [0.14, 0.11, 0.34]
    },
    {
      name: 'EMERALD GOLD',
      bgTop: '#0c2622', bgMid: '#16423c', bgBot: '#2c3d2d',
      pillar: [0.98, 0.97, 0.92],
      safe: [0.11, 0.31, 0.27],
      danger: [0.98, 0.22, 0.28],
      ball: [1.0, 0.78, 0.18],
      finishA: [0.99, 0.98, 0.93],
      finishB: [0.98, 0.75, 0.18],
      fog: [0.10, 0.25, 0.22]
    },
    {
      name: 'OCEAN POP',
      bgTop: '#0f1f4a', bgMid: '#1d4078', bgBot: '#29225e',
      pillar: [0.95, 0.97, 1.0],
      safe: [0.12, 0.19, 0.38],
      danger: [0.98, 0.82, 0.12],
      ball: [1.0, 0.32, 0.62],
      finishA: [0.97, 0.98, 1.0],
      finishB: [1.0, 0.38, 0.66],
      fog: [0.12, 0.23, 0.46]
    },
    {
      name: 'ROYAL VELVET',
      bgTop: '#240f33', bgMid: '#461a4f', bgBot: '#6b2243',
      pillar: [0.98, 0.94, 0.96],
      safe: [0.22, 0.14, 0.32],
      danger: [0.22, 0.95, 0.56],
      ball: [1.0, 0.76, 0.24],
      finishA: [0.98, 0.95, 0.97],
      finishB: [0.98, 0.74, 0.24],
      fog: [0.28, 0.11, 0.31]
    },
    {
      name: 'ARCTIC LASER',
      bgTop: '#0f172a', bgMid: '#1e293b', bgBot: '#312e81',
      pillar: [0.93, 0.96, 0.99],
      safe: [0.20, 0.29, 0.42],
      danger: [1.0, 0.18, 0.34],
      ball: [0.36, 0.92, 1.0],
      finishA: [0.96, 0.98, 1.0],
      finishB: [0.32, 0.88, 1.0],
      fog: [0.13, 0.17, 0.30]
    },
    {
      name: 'SOLAR FLARE',
      bgTop: '#2c1018', bgMid: '#521922', bgBot: '#7a2c1c',
      pillar: [0.99, 0.96, 0.90],
      safe: [0.26, 0.16, 0.18],
      danger: [1.0, 0.76, 0.10],
      ball: [0.25, 0.90, 1.0],
      finishA: [1.0, 0.97, 0.91],
      finishB: [0.24, 0.88, 1.0],
      fog: [0.32, 0.11, 0.14]
    }
  ];

  // ---- DOM Elements ----
  const canvas = document.getElementById('glCanvas');
  const scoreValEl = document.getElementById('scoreVal');
  const bestValEl = document.getElementById('bestVal');
  const lvlCurEl = document.getElementById('lvlCur');
  const lvlNextEl = document.getElementById('lvlNext');
  const progressFillEl = document.getElementById('progressFill');
  const themeTagEl = document.getElementById('themeTag');
  const fireBadgeEl = document.getElementById('fireBadge');
  const calloutEl = document.getElementById('callout');
  const dragHintEl = document.getElementById('dragHint');
  const btnMusic = document.getElementById('btnMusic');
  const btnSfx = document.getElementById('btnSfx');

  const overlayEl = document.getElementById('overlay');
  const modalBadgeEl = document.getElementById('modalBadge');
  const modalTitleEl = document.getElementById('modalTitle');
  const modalDescEl = document.getElementById('modalDesc');
  const modalStatsEl = document.getElementById('modalStats');
  const statScoreEl = document.getElementById('statScore');
  const statPctEl = document.getElementById('statPct');
  const statBestEl = document.getElementById('statBest');
  const btnPrimary = document.getElementById('btnPrimary');
  const btnSecondary = document.getElementById('btnSecondary');
  const webglErrEl = document.getElementById('webglErr');

  // ---- WebGL Context Setup ----
  const gl = canvas.getContext('webgl', {
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  }) || canvas.getContext('experimental-webgl', { antialias: true, alpha: true });

  if (!gl) {
    overlayEl.classList.add('hidden');
    webglErrEl.classList.remove('hidden');
    return;
  }

  // ---- GLSL ES 1.00 Shaders (100% WebGL 1 / ANGLE / Safari safe) ----
  const VS_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNormal;

    uniform mat4 uProj;
    uniform mat4 uView;
    uniform mat4 uModel;

    varying vec3 vNormal;
    varying vec3 vWorldPos;

    void main() {
      vec4 worldPos = uModel * vec4(aPos, 1.0);
      vWorldPos = worldPos.xyz;
      vNormal = normalize((uModel * vec4(aNormal, 0.0)).xyz);
      gl_Position = uProj * uView * worldPos;
    }
  `;

  const FS_SRC = `
    precision mediump float;

    varying vec3 vNormal;
    varying vec3 vWorldPos;

    uniform vec3 uColor;
    uniform vec3 uEmissive;
    uniform float uOpacity;
    uniform vec3 uLightDir;
    uniform vec3 uCamPos;
    uniform vec3 uFogColor;
    uniform float uSpecular;

    void main() {
      vec3 N = normalize(vNormal);
      vec3 L = normalize(uLightDir);
      vec3 V = normalize(uCamPos - vWorldPos);

      float ndl = max(dot(N, L), 0.0);
      float hemi = 0.5 + 0.5 * N.y;

      vec3 H = normalize(L + V);
      float ndh = max(dot(N, H), 0.0);
      float spec = pow(max(0.001, ndh), 26.0) * uSpecular;

      float fresnel = pow(max(0.001, 1.0 - max(dot(N, V), 0.0)), 3.0);

      vec3 lit = uColor * (0.36 + 0.24 * hemi + 0.56 * ndl)
               + vec3(1.0, 0.98, 0.94) * spec
               + uColor * fresnel * 0.22
               + uEmissive;

      float dist = length(uCamPos - vWorldPos);
      float fogFactor = clamp((dist - 14.0) / 19.0, 0.0, 0.65);
      vec3 finalCol = mix(lit, uFogColor, fogFactor);

      gl_FragColor = vec4(finalCol, uOpacity);
    }
  `;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createProgram(vsSrc, fsSrc) {
    const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  const program = createProgram(VS_SRC, FS_SRC);
  if (!program) {
    overlayEl.classList.add('hidden');
    webglErrEl.classList.remove('hidden');
    return;
  }

  gl.useProgram(program);

  const LOC = {
    aPos: gl.getAttribLocation(program, 'aPos'),
    aNormal: gl.getAttribLocation(program, 'aNormal'),
    uProj: gl.getUniformLocation(program, 'uProj'),
    uView: gl.getUniformLocation(program, 'uView'),
    uModel: gl.getUniformLocation(program, 'uModel'),
    uColor: gl.getUniformLocation(program, 'uColor'),
    uEmissive: gl.getUniformLocation(program, 'uEmissive'),
    uOpacity: gl.getUniformLocation(program, 'uOpacity'),
    uLightDir: gl.getUniformLocation(program, 'uLightDir'),
    uCamPos: gl.getUniformLocation(program, 'uCamPos'),
    uFogColor: gl.getUniformLocation(program, 'uFogColor'),
    uSpecular: gl.getUniformLocation(program, 'uSpecular')
  };

  // ---- Minimal Column-Major Mat4 Math ----
  function mat4Identity(out) {
    out[0] = 1; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = 1; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = 1; out[11] = 0;
    out[12] = 0; out[13] = 0; out[14] = 0; out[15] = 1;
    return out;
  }

  function mat4Mul(out, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

    for (let i = 0; i < 4; i++) {
      const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
      out[i * 4]     = a00 * b0 + a10 * b1 + a20 * b2 + a30 * b3;
      out[i * 4 + 1] = a01 * b0 + a11 * b1 + a21 * b2 + a31 * b3;
      out[i * 4 + 2] = a02 * b0 + a12 * b1 + a22 * b2 + a32 * b3;
      out[i * 4 + 3] = a03 * b0 + a13 * b1 + a23 * b2 + a33 * b3;
    }
    return out;
  }

  function mat4Perspective(out, fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = (2 * far * near) * nf;
    return out;
  }

  function mat4LookAt(out, eye, target, up) {
    let zx = eye[0] - target[0];
    let zy = eye[1] - target[1];
    let zz = eye[2] - target[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  }

  function mat4Translate(out, x, y, z) {
    mat4Identity(out);
    out[12] = x; out[13] = y; out[14] = z;
    return out;
  }

  function mat4Scale(out, sx, sy, sz) {
    mat4Identity(out);
    out[0] = sx; out[5] = sy; out[10] = sz;
    return out;
  }

  function mat4RotateY(out, a) {
    mat4Identity(out);
    const c = Math.cos(a), s = Math.sin(a);
    out[0] = c;  out[2] = -s;
    out[8] = s;  out[10] = c;
    return out;
  }

  function mat4RotateX(out, a) {
    mat4Identity(out);
    const c = Math.cos(a), s = Math.sin(a);
    out[5] = c;  out[6] = s;
    out[9] = -s; out[10] = c;
    return out;
  }

  function mat4RotateZ(out, a) {
    mat4Identity(out);
    const c = Math.cos(a), s = Math.sin(a);
    out[0] = c;  out[1] = s;
    out[4] = -s; out[5] = c;
    return out;
  }

  // Reusable scratch matrices (zero GC pressure per frame)
  const projMat = new Float32Array(16);
  const viewMat = new Float32Array(16);
  const mTmp1 = new Float32Array(16);
  const mTmp2 = new Float32Array(16);
  const mTmp3 = new Float32Array(16);
  const mModel = new Float32Array(16);

  // ---- Geometry Builders ----
  function uploadMesh(positions, normals) {
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);

    return { posBuf, normBuf, count: positions.length / 3 };
  }

  function pushTri(pos, norm, p1, p2, p3, n1, n2, n3) {
    pos.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]);
    norm.push(n1[0], n1[1], n1[2], n2[0], n2[1], n2[2], n3[0], n3[1], n3[2]);
  }

  // 1. Central vertical cylinder
  function createCylinderMesh(r, h, segs) {
    const pos = [], norm = [];
    const hh = h / 2;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * TWO_PI;
      const a1 = ((i + 1) / segs) * TWO_PI;
      const s0 = Math.sin(a0), c0 = Math.cos(a0);
      const s1 = Math.sin(a1), c1 = Math.cos(a1);

      const p00 = [r * s0, -hh, r * c0];
      const p10 = [r * s1, -hh, r * c1];
      const p11 = [r * s1,  hh, r * c1];
      const p01 = [r * s0,  hh, r * c0];
      const n0 = [s0, 0, c0];
      const n1 = [s1, 0, c1];

      pushTri(pos, norm, p00, p10, p11, n0, n1, n1);
      pushTri(pos, norm, p00, p11, p01, n0, n1, n0);
    }
    return uploadMesh(pos, norm);
  }

  // 2. Annular 30-degree Ring Wedge (local angle 0 .. span, where x = r*sin(a), z = r*cos(a))
  function createWedgeMesh(rIn, rOut, h, span, arcSegs) {
    const pos = [], norm = [];
    const hh = h / 2;
    const up = [0, 1, 0];
    const down = [0, -1, 0];

    for (let i = 0; i < arcSegs; i++) {
      const a0 = (i / arcSegs) * span;
      const a1 = ((i + 1) / arcSegs) * span;
      const s0 = Math.sin(a0), c0 = Math.cos(a0);
      const s1 = Math.sin(a1), c1 = Math.cos(a1);

      const in0T = [rIn * s0, hh, rIn * c0];
      const in1T = [rIn * s1, hh, rIn * c1];
      const out0T = [rOut * s0, hh, rOut * c0];
      const out1T = [rOut * s1, hh, rOut * c1];

      const in0B = [rIn * s0, -hh, rIn * c0];
      const in1B = [rIn * s1, -hh, rIn * c1];
      const out0B = [rOut * s0, -hh, rOut * c0];
      const out1B = [rOut * s1, -hh, rOut * c1];

      // Top face
      pushTri(pos, norm, in0T, out0T, out1T, up, up, up);
      pushTri(pos, norm, in0T, out1T, in1T, up, up, up);

      // Bottom face
      pushTri(pos, norm, in0B, out1B, out0B, down, down, down);
      pushTri(pos, norm, in0B, in1B, out1B, down, down, down);

      // Outer curved wall
      const nOut0 = [s0, 0, c0];
      const nOut1 = [s1, 0, c1];
      pushTri(pos, norm, out0B, out1B, out1T, nOut0, nOut1, nOut1);
      pushTri(pos, norm, out0B, out1T, out0T, nOut0, nOut1, nOut0);

      // Inner curved wall
      const nIn0 = [-s0, 0, -c0];
      const nIn1 = [-s1, 0, -c1];
      pushTri(pos, norm, in0B, in1T, in1B, nIn0, nIn1, nIn1);
      pushTri(pos, norm, in0B, in0T, in1T, nIn0, nIn0, nIn1);
    }

    // Start cap (angle = 0 -> outward normal is [-1, 0, 0])
    const nStart = [-1, 0, 0];
    const sInT = [0, hh, rIn], sOutT = [0, hh, rOut];
    const sInB = [0, -hh, rIn], sOutB = [0, -hh, rOut];
    pushTri(pos, norm, sInB, sOutT, sOutB, nStart, nStart, nStart);
    pushTri(pos, norm, sInB, sInT, sOutT, nStart, nStart, nStart);

    // End cap (angle = span -> outward normal is [cos(span), 0, -sin(span)])
    const sE = Math.sin(span), cE = Math.cos(span);
    const nEnd = [cE, 0, -sE];
    const eInT = [rIn * sE, hh, rIn * cE], eOutT = [rOut * sE, hh, rOut * cE];
    const eInB = [rIn * sE, -hh, rIn * cE], eOutB = [rOut * sE, -hh, rOut * cE];
    pushTri(pos, norm, eInB, eOutB, eOutT, nEnd, nEnd, nEnd);
    pushTri(pos, norm, eInB, eOutT, eInT, nEnd, nEnd, nEnd);

    return uploadMesh(pos, norm);
  }

  // 3. UV Sphere for ball and droplets
  function createSphereMesh(r, latSegs, lonSegs) {
    const pos = [], norm = [];
    for (let y = 0; y < latSegs; y++) {
      const t0 = (y / latSegs) * Math.PI;
      const t1 = ((y + 1) / latSegs) * Math.PI;
      const sy0 = Math.sin(t0), cy0 = Math.cos(t0);
      const sy1 = Math.sin(t1), cy1 = Math.cos(t1);

      for (let x = 0; x < lonSegs; x++) {
        const p0 = (x / lonSegs) * TWO_PI;
        const p1 = ((x + 1) / lonSegs) * TWO_PI;
        const sp0 = Math.sin(p0), cp0 = Math.cos(p0);
        const sp1 = Math.sin(p1), cp1 = Math.cos(p1);

        const n00 = [sy0 * sp0, cy0, sy0 * cp0];
        const n10 = [sy0 * sp1, cy0, sy0 * cp1];
        const n01 = [sy1 * sp0, cy1, sy1 * cp0];
        const n11 = [sy1 * sp1, cy1, sy1 * cp1];

        const v00 = [r * n00[0], r * n00[1], r * n00[2]];
        const v10 = [r * n10[0], r * n10[1], r * n10[2]];
        const v01 = [r * n01[0], r * n01[1], r * n01[2]];
        const v11 = [r * n11[0], r * n11[1], r * n11[2]];

        pushTri(pos, norm, v00, v01, v11, n00, n01, n11);
        pushTri(pos, norm, v00, v11, v10, n00, n11, n10);
      }
    }
    return uploadMesh(pos, norm);
  }

  // 4. Organic Paint Splatter Decal (lies flat on XZ plane)
  function createSplatMesh(radius) {
    const pos = [], norm = [];
    const pts = 18;
    const up = [0, 1, 0];
    const center = [0, 0, 0];
    const ring = [];
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * TWO_PI;
      const wave = 1.0 + 0.28 * Math.sin(a * 5.0) + 0.14 * Math.cos(a * 3.0 + 1.1);
      const rr = radius * wave;
      ring.push([Math.sin(a) * rr, 0, Math.cos(a) * rr]);
    }
    for (let i = 0; i < pts; i++) {
      const p1 = ring[i];
      const p2 = ring[(i + 1) % pts];
      pushTri(pos, norm, center, p1, p2, up, up, up);
    }
    return uploadMesh(pos, norm);
  }

  // 5. Cube for shards / confetti
  function createCubeMesh(s) {
    const h = s / 2;
    const pos = [], norm = [];
    const faces = [
      { n: [0, 0, 1],  v: [[-h,-h,h], [h,-h,h], [h,h,h], [-h,h,h]] },
      { n: [0, 0, -1], v: [[h,-h,-h], [-h,-h,-h], [-h,h,-h], [h,h,-h]] },
      { n: [1, 0, 0],  v: [[h,-h,h], [h,-h,-h], [h,h,-h], [h,h,h]] },
      { n: [-1, 0, 0], v: [[-h,-h,-h], [-h,-h,h], [-h,h,h], [-h,h,-h]] },
      { n: [0, 1, 0],  v: [[-h,h,h], [h,h,h], [h,h,-h], [-h,h,-h]] },
      { n: [0, -1, 0], v: [[-h,-h,-h], [h,-h,-h], [h,-h,h], [-h,-h,h]] }
    ];
    for (const f of faces) {
      pushTri(pos, norm, f.v[0], f.v[1], f.v[2], f.n, f.n, f.n);
      pushTri(pos, norm, f.v[0], f.v[2], f.v[3], f.n, f.n, f.n);
    }
    return uploadMesh(pos, norm);
  }

  const MESH = {
    pillar: createCylinderMesh(R_PILLAR, 44, 32),
    wedge: createWedgeMesh(R_INNER, R_OUTER, H_PLAT, SLICE_ANGLE + 0.002, 5),
    ball: createSphereMesh(BALL_R, 14, 20),
    droplet: createSphereMesh(0.085, 7, 10),
    splat: createSplatMesh(0.32),
    shard: createCubeMesh(0.14)
  };

  let boundMesh = null;
  function drawMesh(mesh, modelMat, color, emissive, opacity, specular) {
    if (boundMesh !== mesh) {
      boundMesh = mesh;
      if (LOC.aPos >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
        gl.enableVertexAttribArray(LOC.aPos);
        gl.vertexAttribPointer(LOC.aPos, 3, gl.FLOAT, false, 0, 0);
      }
      if (LOC.aNormal >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
        gl.enableVertexAttribArray(LOC.aNormal);
        gl.vertexAttribPointer(LOC.aNormal, 3, gl.FLOAT, false, 0, 0);
      }
    }
    gl.uniformMatrix4fv(LOC.uModel, false, modelMat);
    gl.uniform3f(LOC.uColor, color[0], color[1], color[2]);
    gl.uniform3f(LOC.uEmissive, emissive[0], emissive[1], emissive[2]);
    gl.uniform1f(LOC.uOpacity, opacity);
    gl.uniform1f(LOC.uSpecular, specular);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }

  // ---- Game State ----
  let level = Math.max(1, Number(localStorage.getItem(KEY_LEVEL) || 1));
  let bestScore = Math.max(0, Number(localStorage.getItem(KEY_BEST) || 0));
  let score = 0;
  let theme = THEMES[0];

  // 'menu' | 'playing' | 'dead' | 'won'
  let state = 'menu';
  let hasDraggedOnce = false;

  let towerAngle = 0;
  let floors = [];
  let totalFloors = 24;
  let passedFloors = 0;

  let ballY = 1.2;
  let ballVy = 0;
  let ballScaleX = 1;
  let ballScaleY = 1;
  let passCombo = 0;
  let fireballActive = false;

  let camY = 0;
  let shakeTime = 0;
  let shakeMag = 0;
  let fireTrailTimer = 0;

  // Shattered flying wedges & 3D particles
  let flyingWedges = [];
  let particles = [];

  // Input state
  let dragging = false;
  let lastPointerX = 0;
  let activePointerId = null;
  const keys = { left: false, right: false };

  // ---- Utilities ----
  function posMod(n, m) {
    return ((n % m) + m) % m;
  }

  function applyTheme(lvl) {
    theme = THEMES[(lvl - 1) % THEMES.length];
    document.documentElement.style.setProperty('--bg-top', theme.bgTop);
    document.documentElement.style.setProperty('--bg-mid', theme.bgMid);
    document.documentElement.style.setProperty('--bg-bot', theme.bgBot);
    themeTagEl.textContent = theme.name;
  }

  function showCallout(text, colorCss) {
    calloutEl.textContent = text;
    calloutEl.style.color = colorCss || '#fde047';
    calloutEl.classList.remove('show');
    // Force reflow to restart animation
    void calloutEl.offsetWidth;
    calloutEl.classList.add('show');
  }

  function saveBestIfHigher() {
    if (score > bestScore) {
      bestScore = score;
      try { localStorage.setItem(KEY_BEST, String(bestScore)); } catch (_) {}
    }
  }

  function updateHud() {
    scoreValEl.textContent = score.toLocaleString();
    bestValEl.textContent = bestScore.toLocaleString();
    lvlCurEl.textContent = String(level);
    lvlNextEl.textContent = String(level + 1);
    const pct = totalFloors > 0 ? Math.min(100, (passedFloors / totalFloors) * 100) : 0;
    progressFillEl.style.width = `${pct.toFixed(1)}%`;
    fireBadgeEl.classList.toggle('hidden', !fireballActive);
  }

  function syncAudioButtons() {
    if (!window.HelixAudio) return;
    btnMusic.classList.toggle('muted', !window.HelixAudio.isMusicOn());
    btnSfx.classList.toggle('muted', !window.HelixAudio.isSfxOn());
  }

  // ---- Procedural Tower Generator ----
  function buildTower(lvl) {
    floors = [];
    flyingWedges = [];
    particles = [];
    totalFloors = 20 + Math.min(28, (lvl - 1) * 3);
    passedFloors = 0;

    for (let i = 0; i < totalFloors; i++) {
      const y = -i * FLOOR_GAP;
      const slices = new Array(SLICES).fill(SLICE_SAFE);

      if (i === 0) {
        // First floor: NO danger, wide 3-slice gap away from angle 0 so player starts safely bouncing
        const gapStart = 4;
        for (let g = 0; g < 3; g++) slices[(gapStart + g) % SLICES] = SLICE_GAP;
      } else {
        // Primary gap: 3 slices early, 2-3 mid, 2 on high levels
        const gapWidth = lvl <= 2 ? (Math.random() < 0.65 ? 3 : 2)
                       : lvl <= 5 ? (Math.random() < 0.35 ? 3 : 2)
                       : 2;
        const gapStart = Math.floor(Math.random() * SLICES);
        for (let g = 0; g < gapWidth; g++) {
          slices[(gapStart + g) % SLICES] = SLICE_GAP;
        }

        // Occasional second opposite gap for thrilling combo drops
        if (Math.random() < 0.34) {
          const g2 = (gapStart + 5 + Math.floor(Math.random() * 2)) % SLICES;
          slices[g2] = SLICE_GAP;
          slices[(g2 + 1) % SLICES] = SLICE_GAP;
        }

        // Danger slices scale smoothly with level & floor progress
        const progress = i / totalFloors;
        const maxDanger = Math.min(4, 1 + Math.floor((lvl + progress * 2) * 0.65));
        const minDanger = lvl === 1 && i < 4 ? 0 : 1;
        const dangerCount = minDanger + Math.floor(Math.random() * (maxDanger - minDanger + 1));

        // Gather candidate safe indices (leave at least 3 safe tiles)
        const safeIdxs = [];
        for (let s = 0; s < SLICES; s++) {
          if (slices[s] === SLICE_SAFE) safeIdxs.push(s);
        }

        // Place danger slices in 1-2 tight clusters for readable patterns
        let placed = 0;
        let attempts = 0;
        while (placed < dangerCount && safeIdxs.length > 3 && attempts < 24) {
          attempts++;
          const pickIdx = Math.floor(Math.random() * safeIdxs.length);
          const s = safeIdxs[pickIdx];
          slices[s] = SLICE_DANGER;
          safeIdxs.splice(pickIdx, 1);
          placed++;

          // 50% chance to make a 2-slice danger pair
          if (placed < dangerCount && safeIdxs.length > 3 && Math.random() < 0.5) {
            const adj = (s + 1) % SLICES;
            const adjPos = safeIdxs.indexOf(adj);
            if (adjPos !== -1) {
              slices[adj] = SLICE_DANGER;
              safeIdxs.splice(adjPos, 1);
              placed++;
            }
          }
        }
      }

      // Moving/rotating platforms from Level 3+ (gentle rhythmic spin)
      let spinSpeed = 0;
      if (lvl >= 3 && i >= 3 && i % Math.max(4, 9 - Math.min(4, lvl)) === 0) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        spinSpeed = dir * (0.35 + Math.min(0.45, (lvl - 2) * 0.07));
      }

      floors.push({
        index: i,
        y,
        slices,
        passed: false,
        angleOffset: 0,
        spinSpeed,
        splats: [],
        isFinish: false
      });
    }

    // Finish Floor at the bottom
    floors.push({
      index: totalFloors,
      y: -totalFloors * FLOOR_GAP,
      slices: new Array(SLICES).fill(SLICE_SAFE),
      passed: false,
      angleOffset: 0,
      spinSpeed: 0,
      splats: [],
      isFinish: true
    });
  }

  function resetLevel(resetScore) {
    if (resetScore) score = 0;
    applyTheme(level);
    buildTower(level);

    towerAngle = 0;
    ballY = H_PLAT / 2 + BALL_R + 1.1;
    ballVy = 0;
    ballScaleX = 1;
    ballScaleY = 1;
    passCombo = 0;
    fireballActive = false;
    camY = 0;
    shakeTime = 0;
    updateHud();
  }

  // ---- Explosion & Particle Spawners ----
  function shatterFloor(floor, isSmash) {
    const worldAngle = towerAngle + floor.angleOffset;
    for (let s = 0; s < SLICES; s++) {
      const type = floor.slices[s];
      if (type === SLICE_GAP) continue;

      const sliceStart = worldAngle + s * SLICE_ANGLE;
      const midA = sliceStart + SLICE_ANGLE * 0.5;
      const outSpeed = (isSmash ? 6.4 : 4.1) + Math.random() * 2.2;
      const upSpeed = (isSmash ? 3.2 : 1.6) + Math.random() * 1.8;

      const col = floor.isFinish
        ? (s % 2 === 0 ? theme.finishA : theme.finishB)
        : (type === SLICE_DANGER ? theme.danger : theme.safe);

      flyingWedges.push({
        x: 0,
        y: floor.y,
        z: 0,
        angleY: sliceStart,
        vx: Math.sin(midA) * outSpeed,
        vy: upSpeed,
        vz: Math.cos(midA) * outSpeed,
        rotX: 0,
        rotZ: 0,
        vRotX: (Math.random() - 0.5) * 7.5,
        vRotZ: (Math.random() - 0.5) * 7.5,
        color: isSmash && type === SLICE_DANGER ? [1.0, 0.55, 0.12] : col,
        emissive: isSmash ? [0.35, 0.14, 0.02] : [0, 0, 0],
        life: 0.72,
        maxLife: 0.72
      });
    }
    floor.splats.length = 0;
  }

  function spawnBounceDroplets(y) {
    const col = fireballActive ? [1.0, 0.55, 0.12] : theme.ball;
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * TWO_PI;
      const spd = 1.4 + Math.random() * 2.2;
      particles.push({
        x: Math.sin(a) * 0.14,
        y: y + 0.05,
        z: BALL_Z + Math.cos(a) * 0.14,
        vx: Math.sin(a) * spd,
        vy: 2.2 + Math.random() * 2.6,
        vz: Math.cos(a) * spd,
        scale: 0.65 + Math.random() * 0.6,
        color: col,
        emissive: [col[0] * 0.35, col[1] * 0.35, col[2] * 0.35],
        life: 0.42,
        maxLife: 0.42,
        isCube: false,
        rot: 0,
        vRot: 0
      });
    }
  }

  function spawnFireTrail() {
    const col = Math.random() < 0.5 ? [1.0, 0.78, 0.18] : [1.0, 0.32, 0.08];
    particles.push({
      x: (Math.random() - 0.5) * 0.22,
      y: ballY + 0.08,
      z: BALL_Z + (Math.random() - 0.5) * 0.22,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 1.6 + Math.random() * 1.4,
      vz: (Math.random() - 0.5) * 0.9,
      scale: 0.9 + Math.random() * 0.6,
      color: col,
      emissive: [0.65, 0.25, 0.04],
      life: 0.28,
      maxLife: 0.28,
      isCube: false,
      rot: 0,
      vRot: 0
    });
  }

  function spawnShatterBurst(isWin) {
    const count = isWin ? 36 : 24;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TWO_PI;
      const spd = (isWin ? 3.2 : 2.4) + Math.random() * 4.5;
      const col = isWin
        ? (i % 3 === 0 ? [1.0, 0.85, 0.18] : i % 3 === 1 ? [0.25, 0.95, 0.80] : [1.0, 0.36, 0.62])
        : (i % 2 === 0 ? theme.ball : theme.danger);
      particles.push({
        x: (Math.random() - 0.5) * 0.25,
        y: ballY,
        z: BALL_Z + (Math.random() - 0.5) * 0.25,
        vx: Math.sin(a) * spd,
        vy: (isWin ? 5.2 : 2.6) + Math.random() * 4.5,
        vz: Math.cos(a) * spd,
        scale: isWin ? (0.85 + Math.random() * 0.75) : (0.7 + Math.random() * 0.7),
        color: col,
        emissive: [col[0] * 0.4, col[1] * 0.4, col[2] * 0.4],
        life: isWin ? 1.35 : 0.9,
        maxLife: isWin ? 1.35 : 0.9,
        isCube: true,
        rot: Math.random() * TWO_PI,
        vRot: (Math.random() - 0.5) * 12
      });
    }
  }

  // ---- Overlays ----
  function openModal(mode) {
    overlayEl.classList.remove('hidden');
    if (mode === 'menu') {
      modalBadgeEl.textContent = `LEVEL ${level}・WEBGL 3D`;
      modalTitleEl.textContent = 'HELIX JUMP';
      modalDescEl.innerHTML = '單指左右滑動旋轉 3D 螺旋高塔<br/>避開警示禁區・連穿 <strong>3 層</strong>發動🔥火球爆破！';
      modalStatsEl.classList.add('hidden');
      btnPrimary.textContent = level > 1 ? `繼續第 ${level} 關` : '開始跳躍';
      btnSecondary.classList.toggle('hidden', level <= 1);
      btnSecondary.textContent = '從第 1 關重玩';
    } else if (mode === 'dead') {
      const pct = Math.round((passedFloors / totalFloors) * 100);
      modalBadgeEl.textContent = `LEVEL ${level} 失敗`;
      modalTitleEl.textContent = '撞到禁區了！';
      modalDescEl.innerHTML = '差一點就到底了！抓準空檔再衝一波 🔥';
      modalStatsEl.classList.remove('hidden');
      statScoreEl.textContent = score.toLocaleString();
      statPctEl.textContent = `${pct}%`;
      statBestEl.textContent = bestScore.toLocaleString();
      btnPrimary.textContent = '再試一次';
      btnSecondary.classList.toggle('hidden', level <= 1);
      btnSecondary.textContent = '回到第 1 關';
    } else if (mode === 'won') {
      modalBadgeEl.textContent = `LEVEL ${level} COMPLETE`;
      modalTitleEl.textContent = '🎉 完美通關！';
      modalDescEl.innerHTML = `準備進入 <strong>LEVEL ${level + 1}</strong> 挑戰新配色與更快節奏！`;
      modalStatsEl.classList.remove('hidden');
      statScoreEl.textContent = score.toLocaleString();
      statPctEl.textContent = '100%';
      statBestEl.textContent = bestScore.toLocaleString();
      btnPrimary.textContent = `前往第 ${level + 1} 關 ›`;
      btnSecondary.classList.add('hidden');
    }
  }

  function startPlaying(fromDeadOrMenu) {
    if (window.HelixAudio) {
      window.HelixAudio.unlock();
    }
    if (state === 'won') {
      level++;
      try { localStorage.setItem(KEY_LEVEL, String(level)); } catch (_) {}
      resetLevel(false);
    } else if (state === 'dead') {
      resetLevel(true);
    } else if (fromDeadOrMenu) {
      resetLevel(false);
    }
    state = 'playing';
    overlayEl.classList.add('hidden');
    if (!hasDraggedOnce) {
      dragHintEl.classList.remove('fade-out');
    }
    if (window.HelixAudio) {
      window.HelixAudio.setPlaying(true, level);
    }
  }

  btnPrimary.addEventListener('click', () => startPlaying(true));
  btnSecondary.addEventListener('click', () => {
    level = 1;
    try { localStorage.setItem(KEY_LEVEL, '1'); } catch (_) {}
    resetLevel(true);
    startPlaying(false);
  });

  btnMusic.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!window.HelixAudio) return;
    window.HelixAudio.unlock();
    window.HelixAudio.toggleMusic();
    syncAudioButtons();
  });

  btnSfx.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!window.HelixAudio) return;
    window.HelixAudio.unlock();
    window.HelixAudio.toggleSfx();
    syncAudioButtons();
  });

  // ---- Touch / Mouse / Keyboard Controls ----
  canvas.addEventListener('pointerdown', (e) => {
    if (window.HelixAudio) window.HelixAudio.unlock();
    if (state !== 'playing') return;
    dragging = true;
    activePointerId = e.pointerId;
    lastPointerX = e.clientX;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== activePointerId || state !== 'playing') return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    // Scale sensitivity smoothly with viewport width so iPhone & desktop feel equally crisp
    const sens = (Math.PI * 1.85) / Math.max(320, Math.min(540, window.innerWidth));
    towerAngle += dx * sens;

    if (!hasDraggedOnce && Math.abs(dx) > 2) {
      hasDraggedOnce = true;
      dragHintEl.classList.add('fade-out');
    }
  });

  function endDrag(e) {
    if (e.pointerId === activePointerId) {
      dragging = false;
      activePointerId = null;
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Prevent iOS Safari bounce scroll
  document.addEventListener('touchmove', (e) => {
    if (e.target === canvas) e.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if ((e.key === ' ' || e.key === 'Enter') && state !== 'playing') {
      e.preventDefault();
      startPlaying(true);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });

  // ---- Resize ----
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    const aspect = w / h;
    // Slightly wider vertical FOV on narrow portrait iPhones so the whole ring fits cleanly
    const fovDeg = aspect < 0.65 ? 52 : 45;
    mat4Perspective(projMat, (fovDeg * Math.PI) / 180, aspect, 0.2, 65.0);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- Simulation Step ----
  function update(dt) {
    // Keyboard & optional Gamepad rotation
    if (state === 'playing') {
      const keySpeed = 3.2;
      if (keys.left) towerAngle -= keySpeed * dt;
      if (keys.right) towerAngle += keySpeed * dt;

      if (navigator.getGamepads) {
        const pads = navigator.getGamepads();
        const p = pads && pads[0];
        if (p && p.axes && Math.abs(p.axes[0]) > 0.15) {
          towerAngle += p.axes[0] * 3.4 * dt;
        }
      }
    } else if (state === 'menu') {
      // Gentle showcase turntable rotation on title screen
      towerAngle += 0.45 * dt;
    }

    // Update spinning platforms
    for (let i = 0; i < floors.length; i++) {
      const f = floors[i];
      if (!f.passed && f.spinSpeed !== 0) {
        f.angleOffset += f.spinSpeed * dt;
      }
    }

    // Ball physics
    if (state === 'playing' || state === 'menu') {
      const prevY = ballY;
      ballVy = Math.max(MAX_FALL_VEL, ballVy + GRAVITY * dt);
      ballY += ballVy * dt;

      // Elastic squash & stretch recovery
      ballScaleX += (1 - ballScaleX) * Math.min(1, dt * 14);
      ballScaleY += (1 - ballScaleY) * Math.min(1, dt * 14);

      if (fireballActive && state === 'playing') {
        fireTrailTimer -= dt;
        if (fireTrailTimer <= 0) {
          fireTrailTimer = 0.025;
          spawnFireTrail();
        }
      }

      // Check floor collisions & passes
      for (let i = 0; i < floors.length; i++) {
        const f = floors[i];
        if (f.passed) continue;

        const topY = f.y + H_PLAT / 2 + BALL_R;

        // Menu demo: just bounce gently on floor 0
        if (state === 'menu') {
          if (ballVy < 0 && prevY >= topY - 0.25 && ballY <= topY) {
            ballY = topY;
            ballVy = BOUNCE_VEL;
            ballScaleX = 1.24;
            ballScaleY = 0.76;
          }
          break;
        }

        // Swept landing check onto top surface of floor FIRST (prevents high-speed tunneling)
        const landedOnFinish = f.isFinish && ballVy < 0 && ballY <= topY;
        const crossedTopSurface = !f.isFinish && ballVy < 0 && prevY >= topY - 0.14 && ballY <= topY;

        if (landedOnFinish || crossedTopSurface) {
          if (f.isFinish) {
            // Victory!
            ballY = topY;
            ballVy = BOUNCE_VEL * 0.8;
            ballScaleX = 1.3;
            ballScaleY = 0.72;
            fireballActive = false;
            passCombo = 0;
            passedFloors = totalFloors;
            score += 100 * level;
            saveBestIfHigher();
            updateHud();

            state = 'won';
            spawnShatterBurst(true);
            showCallout(`LEVEL ${level} CLEAR!`, '#fde047');
            if (window.HelixAudio) {
              window.HelixAudio.playWin();
              window.HelixAudio.setPlaying(false, level);
            }
            setTimeout(() => {
              if (state === 'won') openModal('won');
            }, 900);
            break;
          }

          // Determine slice directly under ball (world angle 0 -> local angle = -worldFloorAngle)
          const worldAngle = towerAngle + f.angleOffset;
          const localAngle = posMod(-worldAngle, TWO_PI);
          const sliceIdx = Math.floor(localAngle / SLICE_ANGLE) % SLICES;
          const sliceType = f.slices[sliceIdx];

          if (sliceType !== SLICE_GAP) {
            if (fireballActive) {
              // FIREBALL SMASH — destroys the whole floor even if it's a DANGER tile!
              f.passed = true;
              passedFloors++;
              score += 50 * level;
              saveBestIfHigher();

              ballY = topY;
              ballVy = BOUNCE_VEL * 1.04;
              ballScaleX = 1.38;
              ballScaleY = 0.66;
              fireballActive = false;
              passCombo = 0;

              shakeTime = 0.24;
              shakeMag = 0.24;
              shatterFloor(f, true);
              spawnBounceDroplets(f.y + H_PLAT / 2);
              showCallout('💥 SMASH!', '#fde047');
              if (window.HelixAudio) window.HelixAudio.playSmash();
              updateHud();
              break;
            }

            if (sliceType === SLICE_DANGER) {
              // Shatter & Game Over
              ballY = topY;
              state = 'dead';
              passCombo = 0;
              fireballActive = false;
              shakeTime = 0.28;
              shakeMag = 0.22;
              spawnShatterBurst(false);
              saveBestIfHigher();
              updateHud();
              if (window.HelixAudio) {
                window.HelixAudio.playDie();
                window.HelixAudio.setPlaying(false, level);
              }
              setTimeout(() => {
                if (state === 'dead') openModal('dead');
              }, 680);
              break;
            }

            // Normal SAFE bounce
            ballY = topY;
            ballVy = BOUNCE_VEL;
            ballScaleX = 1.28;
            ballScaleY = 0.72;
            passCombo = 0;

            // Stick paint splatter on this floor at exact bounce angle
            f.splats.push({
              angle: localAngle,
              scale: 0.85 + Math.random() * 0.32,
              rot: Math.random() * TWO_PI
            });
            if (f.splats.length > 6) f.splats.shift();

            spawnBounceDroplets(f.y + H_PLAT / 2);
            if (window.HelixAudio) window.HelixAudio.playBounce();
            updateHud();
            break;
          }
        }

        // Did ball pass cleanly through a gap below this floor?
        if (!f.isFinish && ballY < f.y - H_PLAT * 0.25) {
          f.passed = true;
          passedFloors++;
          passCombo++;
          score += 10 * level * passCombo;
          saveBestIfHigher();

          if (passCombo >= 3) {
            fireballActive = true;
            showCallout(`🔥 FIREBALL ×${passCombo}!`, '#fb923c');
          } else if (passCombo === 2) {
            showCallout(`COMBO ×2`, '#fde047');
          }

          shatterFloor(f, false);
          if (window.HelixAudio) window.HelixAudio.playPass(passCombo);
          updateHud();
        }
      }

      // Smoothly lower camera ONLY when ball drops lower (classic steady Helix camera!)
      const desiredCamY = Math.min(camY, ballY - 0.65);
      camY += (desiredCamY - camY) * Math.min(1, dt * 8.5);
    }

    // Update flying shattered wedges
    for (let i = flyingWedges.length - 1; i >= 0; i--) {
      const w = flyingWedges[i];
      w.life -= dt;
      if (w.life <= 0) {
        flyingWedges.splice(i, 1);
        continue;
      }
      w.vy -= 18 * dt;
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      w.z += w.vz * dt;
      w.rotX += w.vRotX * dt;
      w.rotZ += w.vRotZ * dt;
    }

    // Update 3D particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy -= 15 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot += p.vRot * dt;
    }

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
    }
  }

  // ---- Render Frame ----
  const ZERO_EMISSIVE = [0, 0, 0];
  const DANGER_EMISSIVE = [0.22, 0.04, 0.06];
  const FIRE_COLOR = [1.0, 0.62, 0.12];
  const FIRE_EMISSIVE = [0.58, 0.20, 0.02];

  function render(timeSec) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // Camera with optional impact shake
    let sx = 0, sy = 0;
    if (shakeTime > 0) {
      const m = shakeMag * (shakeTime / 0.28);
      sx = (Math.random() - 0.5) * 2 * m;
      sy = (Math.random() - 0.5) * 2 * m;
    }

    const eye = [sx, camY + 3.55 + sy, 7.85];
    const target = [0, camY - 1.55, 0];
    mat4LookAt(viewMat, eye, target, [0, 1, 0]);

    gl.uniformMatrix4fv(LOC.uProj, false, projMat);
    gl.uniformMatrix4fv(LOC.uView, false, viewMat);
    gl.uniform3f(LOC.uLightDir, 0.45, 0.82, 0.65);
    gl.uniform3f(LOC.uCamPos, eye[0], eye[1], eye[2]);
    gl.uniform3f(LOC.uFogColor, theme.fog[0], theme.fog[1], theme.fog[2]);

    // 1. Central Pillar (moves vertically with camera so it always spans full view)
    mat4Translate(mTmp1, 0, camY - 4.0, 0);
    mat4RotateY(mTmp2, towerAngle);
    mat4Mul(mModel, mTmp1, mTmp2);
    drawMesh(MESH.pillar, mModel, theme.pillar, ZERO_EMISSIVE, 1.0, 0.35);

    // 2. Visible Helix Floors
    const minVisY = camY - 17.0;
    const maxVisY = camY + 5.5;
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 6.0);
    const dangerEm = [
      DANGER_EMISSIVE[0] + pulse * 0.08,
      DANGER_EMISSIVE[1] + pulse * 0.02,
      DANGER_EMISSIVE[2] + pulse * 0.03
    ];

    for (let i = 0; i < floors.length; i++) {
      const f = floors[i];
      if (f.passed || f.y < minVisY || f.y > maxVisY) continue;

      const worldAngle = towerAngle + f.angleOffset;
      mat4Translate(mTmp1, 0, f.y, 0);

      for (let s = 0; s < SLICES; s++) {
        const type = f.slices[s];
        if (type === SLICE_GAP) continue;

        mat4RotateY(mTmp2, worldAngle + s * SLICE_ANGLE);
        mat4Mul(mModel, mTmp1, mTmp2);

        if (f.isFinish) {
          const c = s % 2 === 0 ? theme.finishA : theme.finishB;
          drawMesh(MESH.wedge, mModel, c, [0.08, 0.06, 0.02], 1.0, 0.55);
        } else if (type === SLICE_DANGER) {
          drawMesh(MESH.wedge, mModel, theme.danger, dangerEm, 1.0, 0.48);
        } else {
          drawMesh(MESH.wedge, mModel, theme.safe, ZERO_EMISSIVE, 1.0, 0.28);
        }
      }

      // Paint Splatter Decals stuck on top of this floor
      for (let k = 0; k < f.splats.length; k++) {
        const sp = f.splats[k];
        const a = worldAngle + sp.angle;
        const sxPos = Math.sin(a) * BALL_Z;
        const szPos = Math.cos(a) * BALL_Z;
        mat4Translate(mTmp2, sxPos, f.y + H_PLAT / 2 + 0.015 + k * 0.001, szPos);
        mat4RotateY(mTmp3, a + sp.rot);
        mat4Mul(mModel, mTmp2, mTmp3);
        mat4Scale(mTmp2, sp.scale, 1, sp.scale);
        mat4Mul(mModel, mModel, mTmp2);
        drawMesh(MESH.splat, mModel, theme.ball, [0.18, 0.14, 0.04], 0.92, 0.15);
      }
    }

    // 3. Bouncing Ball (hidden when shattered in 'dead' state)
    if (state !== 'dead') {
      mat4Translate(mTmp1, 0, ballY, BALL_Z);
      mat4Scale(mTmp2, ballScaleX, ballScaleY, ballScaleX);
      mat4Mul(mModel, mTmp1, mTmp2);

      const bCol = fireballActive ? FIRE_COLOR : theme.ball;
      const bEm = fireballActive
        ? [FIRE_EMISSIVE[0] + pulse * 0.25, FIRE_EMISSIVE[1] + pulse * 0.1, FIRE_EMISSIVE[2]]
        : [bCol[0] * 0.22, bCol[1] * 0.22, bCol[2] * 0.22];
      drawMesh(MESH.ball, mModel, bCol, bEm, 1.0, 0.85);

      // Subtle glowing aura shell around ball during Fireball Mode
      if (fireballActive) {
        gl.depthMask(false);
        const auraS = 1.32 + pulse * 0.18;
        mat4Translate(mTmp1, 0, ballY, BALL_Z);
        mat4Scale(mTmp2, auraS, auraS, auraS);
        mat4Mul(mModel, mTmp1, mTmp2);
        drawMesh(MESH.ball, mModel, [1.0, 0.42, 0.06], [0.7, 0.25, 0.02], 0.32, 0.1);
        gl.depthMask(true);
      }
    }

    // 4. Flying Shattered Wedges
    for (let i = 0; i < flyingWedges.length; i++) {
      const w = flyingWedges[i];
      const t = Math.max(0, w.life / w.maxLife);
      const sc = 0.35 + 0.65 * t;
      mat4Translate(mTmp1, w.x, w.y, w.z);
      mat4RotateY(mTmp2, w.angleY);
      mat4Mul(mModel, mTmp1, mTmp2);
      mat4RotateX(mTmp2, w.rotX);
      mat4Mul(mModel, mModel, mTmp2);
      mat4RotateZ(mTmp2, w.rotZ);
      mat4Mul(mModel, mModel, mTmp2);
      mat4Scale(mTmp2, sc, sc, sc);
      mat4Mul(mModel, mModel, mTmp2);
      drawMesh(MESH.wedge, mModel, w.color, w.emissive, t, 0.3);
    }

    // 5. 3D Particles (droplets, fire trails, shatter shards, victory confetti)
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const t = Math.max(0, p.life / p.maxLife);
      const sc = p.scale * t;
      mat4Translate(mTmp1, p.x, p.y, p.z);
      if (p.isCube) {
        mat4RotateX(mTmp2, p.rot);
        mat4Mul(mModel, mTmp1, mTmp2);
        mat4RotateY(mTmp2, p.rot * 0.7);
        mat4Mul(mModel, mModel, mTmp2);
        mat4Scale(mTmp2, sc, sc, sc);
        mat4Mul(mModel, mModel, mTmp2);
        drawMesh(MESH.shard, mModel, p.color, p.emissive, t, 0.4);
      } else {
        mat4Scale(mTmp2, sc, sc, sc);
        mat4Mul(mModel, mTmp1, mTmp2);
        drawMesh(MESH.droplet, mModel, p.color, p.emissive, t, 0.45);
      }
    }
  }

  // ---- Main Loop (safe dt initialization on frame 1) ----
  let lastTime = null;
  function loop(now) {
    requestAnimationFrame(loop);
    if (lastTime === null) {
      lastTime = now;
      return;
    }
    const dt = Math.max(0, Math.min(0.033, (now - lastTime) / 1000));
    lastTime = now;

    update(dt);
    render(now * 0.001);
  }

  // ---- Boot ----
  syncAudioButtons();
  resetLevel(true);
  openModal('menu');
  requestAnimationFrame(loop);
})();
