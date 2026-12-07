/* The anaconda game: a small 3D scene in the look of the 1968 film, played in the four acts of the real scene
   (the head, deep water, the coils, the bag). The rules live in wrestle-sim.js (the dials for how hard it is are at its top);
   the words and music come from the film itself (wrestle-lines.js); this file draws it all and makes the other sounds.
   The page (src/pages/Wrestle.tsx) starts it with mountWrestle() and stops it when the visitor leaves.
   To watch it play itself, add ?auto=clumsy, ?auto=average, ?auto=steady or ?auto=none to the address
   (…#/wrestle-the-anaconda?auto=steady); &quick=1 shortens the acts, &quit=3 lets go from act 3 on, to see the losing end. */
import * as THREE from 'three';
import { createSim, createBot, BAG, feetInches } from './wrestle-sim.js';
import { TRACK, LINES, BEDS } from './wrestle-lines.js';
import { asset } from '../lib/images';

/** Start the game on the stage element (<section data-wrestle>). `search` is the "?auto=steady&quick=1" part of the address.
    Returns a function that stops everything again; the page calls it when the visitor leaves. */
export function mountWrestle(stage, { search = '' } = {}) {
  const life = { alive: true, off: new AbortController(), raf: 0, stops: [] };   // what has to be switched off again at the end
  try { run(stage, search, life); } catch (err) { console.error(err); stage.classList.add('wr-nogl'); }
  return () => {
    if (!life.alive) return;
    life.alive = false;
    cancelAnimationFrame(life.raf);   // the animation loop
    life.off.abort();                 // every listener (keys on the window, the stage, buttons, the form) and the soundtrack download
    life.stops.forEach((fn) => { try { fn(); } catch (err) { /* it is going away anyway */ } });   // observers, the sound, the 3D renderer
    document.documentElement.classList.remove('wr-playing');
    dispatchEvent(new CustomEvent('wk-scroll', { detail: 'start' }));   // give page scrolling back (src/motion/chrome.ts listens)
  };
}

function run(stage, search, life) {
  const $ = (s) => stage.querySelector(s);
  const listen = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { ...opts, signal: life.off.signal });   // taken off again when the game stops
  const later = (fn, ms) => setTimeout(() => { if (life.alive) fn(); }, ms);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const params = new URLSearchParams(search);
  const TEST = params.get('quick') ? { holdT: 4, bagT: 4, pullT: 1.2 } : {};   // ?quick=1 shortens a round, for checking the endings
  const QUIT = +params.get('quit') || 0;   // with ?auto=…&quit=3 the stand-in player lets go from act 3 on, to see the losing end
  const AUTO = { clumsy: { delay: 0.44, speed: 1.3, noise: 0.07 }, average: { delay: 0.33, speed: 2.0, noise: 0.045 }, steady: { delay: 0.23, speed: 3.6, noise: 0.025 }, none: { delay: 0.3, speed: 0, noise: 0 } }[params.get('auto')];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const h1 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const noise = (t) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(h1(i), h1(i + 1), u) * 2 - 1; };
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const Y = V3(0, 1, 0);

  /* ------------------------------------------------------------------ renderer: the scene is drawn off screen, then put through the "film" */
  const canvas = $('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const scene = new THREE.Scene();
  const HAZE = new THREE.Color(0xd8dbd0);
  scene.fog = new THREE.Fog(HAZE, 22, 230);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.08, 900);

  const SUN = V3(-0.5, 0.8, 0.45).normalize();
  const sun = new THREE.DirectionalLight(0xfff0d6, 2.7); sun.position.copy(SUN).multiplyScalar(10); scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xe2ebef, 0x7c8562, 2.3));
  const rim = new THREE.DirectionalLight(0xd3e6ec, 1.1); rim.position.set(4, 2.5, -5); scene.add(rim);

  const film = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { tMap: { value: rt.texture }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(4, 4) }, uSqueeze: { value: 0 }, uDark: { value: 0 }, uFlash: { value: 0 }, uUnder: { value: 0 }, uCalm: { value: reduce ? 1 : 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      precision highp float;
      uniform sampler2D tMap; uniform float uTime, uSqueeze, uDark, uFlash, uUnder, uCalm; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        float fr = floor(uTime * 24.0), live = 1.0 - uCalm;
        // the picture never sits quite still in the gate
        vec2 uv = (vUv - 0.5) * 0.984 + 0.5 + (vec2(hash(vec2(fr, 1.0)), hash(vec2(fr, 2.0))) - 0.5) * 0.0021 * live;
        // a wave over the lens when somebody goes under
        uv += vec2(sin(uv.y * 34.0 + uTime * 11.0), cos(uv.x * 27.0 + uTime * 9.0)) * 0.009 * uUnder;
        vec2 px = 1.0 / uRes, dir = uv - 0.5;
        // an old lens: colours part a little toward the edges, and nothing is razor sharp
        vec2 off = dir * dot(dir, dir) * 0.012;
        vec3 c = vec3(texture2D(tMap, uv + off).r, texture2D(tMap, uv).g, texture2D(tMap, uv - off).b);
        vec3 b = vec3(0.0);
        for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; b += texture2D(tMap, uv + vec2(cos(a), sin(a)) * px * (2.6 + uUnder * 9.0)).rgb; }
        b *= 0.125;
        c = mix(c, b, 0.42 + uUnder * 0.5) + max(b - 0.8, 0.0) * vec3(0.55, 0.3, 0.12);
        c = mix(c, vec3(0.2, 0.23, 0.15), uUnder * 0.62);
        vec3 g = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
        // faded Ektachrome: a little less colour, warm lights, green-blue shadows, lifted blacks
        float l = dot(g, vec3(0.299, 0.587, 0.114));
        g = mix(vec3(l), g, 0.84);
        g = g * vec3(1.035, 1.0, 0.93) + vec3(0.0, 0.014, 0.034) * (1.0 - l);
        g = mix(g, smoothstep(0.0, 1.0, g), 0.38);
        g = g * 0.92 + 0.05;
        g *= 1.0 + (hash(vec2(fr, 9.0)) - 0.5) * 0.045 * live;
        float v = length(vUv - 0.5);
        g *= mix(1.0, 0.5, smoothstep(0.4, 0.86, v));
        g *= 1.0 - uSqueeze * smoothstep(0.2, 0.72, v) * 0.85;
        g += (hash(floor(vUv * uRes / 1.6) + fr * 17.0) - 0.5) * 0.095 * (1.0 - 0.45 * l);
        // a scratch that lives for a few frames, and dust
        float seg = floor(fr / 3.0), sx = hash(vec2(seg, 5.0));
        g += smoothstep(0.0011, 0.0, abs(vUv.x - sx + sin(vUv.y * 7.0 + fr) * 0.0007)) * step(0.7, hash(vec2(seg, 6.0))) * 0.15 * live;
        vec2 dp = vec2(hash(vec2(fr, 11.0)), hash(vec2(fr, 12.0)));
        g -= smoothstep(0.0055, 0.0, length((vUv - dp) * vec2(uRes.x / uRes.y, 1.0))) * step(0.82, hash(vec2(fr, 13.0))) * 0.4 * live;
        g = g * (1.0 - uDark) + uFlash * vec3(1.0, 0.93, 0.8);
        gl_FragColor = vec4(g, 1.0);
      }`,
  });
  const filmScene = new THREE.Scene(), filmCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const filmQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), film); filmQuad.frustumCulled = false; filmScene.add(filmQuad);
  life.stops.push(() => {   // at the end: hand the graphics memory back
    const seen = new Set(), drop = (x) => { if (x && x.dispose && !seen.has(x)) { seen.add(x); x.dispose(); } };
    [scene, filmScene].forEach((root) => root.traverse((o) => {
      drop(o.geometry);
      [].concat(o.material || []).forEach((m) => {
        Object.values(m).forEach((v) => { if (v && v.isTexture) drop(v); });
        Object.values(m.uniforms || {}).forEach((u) => { if (u && u.value && u.value.isTexture) drop(u.value); });
        drop(m);
      });
      if (o.isInstancedMesh) o.dispose();
    }));
    rt.dispose(); renderer.dispose(); renderer.forceContextLoss();
  });

  // Anything that goes under the surface fades into the muddy water.
  const MURK = new THREE.Color(0x6a7262);
  function murk(mat) {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uMurk = { value: MURK };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWY;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWY; uniform vec3 uMurk;')
        .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uMurk, smoothstep(0.015, -0.2, vWY) * 0.96);\n#include <tonemapping_fragment>');
    };
    return mat;
  }
  const std = (color, roughness = 0.85, extra = {}) => murk(new THREE.MeshStandardMaterial({ color, roughness, ...extra }));

  /* ------------------------------------------------------------------ the flooded savanna at Dadanawa: sky, far hills, the green bank, the water */
  const SKY_TOP = new THREE.Color(0x93b7cf), SKY_HOR = new THREE.Color(0xe4e3d6);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTop: { value: SKY_TOP }, uHor: { value: SKY_HOR }, uSun: { value: SUN } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uTop, uHor, uSun; varying vec3 vD; void main(){ vec3 d = normalize(vD); vec3 c = mix(uHor, uTop, pow(clamp(d.y, 0.0, 1.0), 0.5)); float s = max(dot(d, uSun), 0.0); c += vec3(1.0, 0.9, 0.72) * (pow(s, 20.0) * 0.22 + pow(s, 500.0) * 1.2); gl_FragColor = vec4(c, 1.0); }',
  })));

  const cloudTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    for (let i = 0; i < 22; i++) {
      const px = 40 + Math.random() * 176, py = 62 + (Math.random() - 0.5) * 34 - Math.abs(px - 128) * 0.05, r = 18 + Math.random() * 26;
      const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 256, 128);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const clouds = [];
  [[-260, 95, -420, 300], [60, 130, -470, 380], [330, 80, -380, 260], [-90, 62, -500, 240], [210, 170, -430, 330], [-400, 150, -300, 300], [470, 120, -250, 280]].forEach(([x, y, z, w]) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
    s.position.set(x, y, z); s.scale.set(w, w * 0.42, 1); scene.add(s); clouds.push(s);
  });

  const ridge = (z, base, amp, color, seed) => {   // a line of far hills, drawn as one flat shape
    const sh = new THREE.Shape(); sh.moveTo(-700, -5);
    for (let x = -700; x <= 700; x += 14) sh.lineTo(x, Math.max(0, base + Math.sin(x * 0.011 + seed) * amp + Math.sin(x * 0.027 + seed * 2.3) * amp * 0.45 + Math.sin(x * 0.071 + seed) * amp * 0.16));
    sh.lineTo(700, -5);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color, fog: false })); m.position.z = z; scene.add(m);
  };
  ridge(-560, 24, 22, 0x9fb6c6, 1.3); ridge(-470, 10, 9, 0x93ab9f, 4.1);

  const treeline = (z, color, seed, h, step = 1.6) => {   // bush and grass along a bank, as a silhouette
    const sh = new THREE.Shape(); sh.moveTo(-320, -1);
    for (let x = -320; x <= 320; x += step) {
      const clump = Math.max(0, Math.sin(x * 0.045 + seed)) * 0.8 + Math.max(0, Math.sin(x * 0.013 + seed * 3.0)) * 1.3;
      sh.lineTo(x, 0.9 + clump * h + Math.abs(Math.sin(x * 0.33 + seed)) * 0.8 * h + Math.abs(Math.sin(x * 0.12 + seed * 1.7)) * 0.9 * h + h1(Math.floor(x * 0.15) + seed) * 0.8 * h);
    }
    sh.lineTo(320, -1);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color })); m.position.z = z; scene.add(m);
  };
  treeline(-150, 0x5f7a55, 2.0, 1.3); treeline(-96, 0x4f6a3c, 5.2, 0.8);
  // the near bank: bright wet-season grass, low, with a few bushes on it
  const bankGeo = new THREE.BoxGeometry(700, 1.5, 30); const bankM = new THREE.Mesh(bankGeo, new THREE.MeshBasicMaterial({ color: 0x7c9a3f })); bankM.position.set(0, -0.1, -62); scene.add(bankM);
  treeline(-47, 0x86a444, 8.3, 0.16, 0.45);
  const bushMat = new THREE.MeshBasicMaterial({ color: 0x47602f }), blob = new THREE.SphereGeometry(1, 9, 7);
  [[-38, -60, 2.6], [-31, -64, 1.8], [-58, -66, 3], [19, -61, 2.2], [26, -66, 3.2], [61, -63, 2.4], [-12, -70, 2], [88, -68, 3], [-92, -66, 2.8], [44, -72, 1.9], [-74, -73, 2.3]].forEach(([x, z, r], k) => {
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(blob, bushMat); b.position.set(x + (h1(k * 3 + i) - 0.5) * r * 1.6, 0.6 + r * 0.55 + h1(k + i * 7) * r * 0.3, z); b.scale.set(r * (0.8 + h1(k * 5 + i) * 0.5), r * 0.62, r * 0.6); scene.add(b); }
  });

  const reedMat = new THREE.MeshLambertMaterial({ color: 0x6f8a3c });
  const blade = new THREE.ConeGeometry(0.035, 1, 3); blade.translate(0, 0.5, 0);
  const reeds = new THREE.InstancedMesh(blade, reedMat, 520); const dm = new THREE.Object3D(); let ri = 0;
  [[-7.5, -9, 2.4, 80, 1], [8.5, -13, 3, 90, 1], [-13, -22, 4, 80, 1], [15, -27, 5, 70, 1], [-3.6, 3.7, 0.5, 34, 1], [4.0, 4.0, 0.45, 26, 1], [-22, -40, 6, 30, 1], [-2.5, -7.5, 1.6, 60, 0.45], [3.6, -5.2, 1.1, 40, 0.4]].forEach(([cx, cz, r, n, tall]) => {   // sedge islands, as in the film
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r;
      dm.position.set(cx + Math.cos(a) * d, -0.1, cz + Math.sin(a) * d * 0.6); dm.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * 3, (Math.random() - 0.5) * 0.35);
      const s = (0.7 + Math.random() * 1.1) * tall; dm.scale.set(s / tall, s * (0.9 + Math.random() * 0.9), s / tall); dm.updateMatrix(); reeds.setMatrixAt(ri++, dm.matrix);
    }
  });
  reeds.count = ri; scene.add(reeds);

  const RINGS = 10, ringU = Array.from({ length: RINGS }, () => new THREE.Vector4(0, 0, -100, 0)); let ringI = 0;
  const waterMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uDeep: { value: new THREE.Color(0x5d6658) }, uSkyH: { value: SKY_HOR }, uSkyZ: { value: SKY_TOP }, uShore: { value: new THREE.Color(0x6f8a4a) }, uFog: { value: HAZE }, uSunDir: { value: SUN }, uRings: { value: ringU } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      precision highp float;
      uniform float uTime; uniform vec3 uDeep, uSkyH, uSkyZ, uShore, uFog, uSunDir; uniform vec4 uRings[${RINGS}]; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
      float height(vec2 p){
        float h = sin(p.x * 1.7 + uTime * 0.9 + sin(p.y * 0.6)) * 0.010 + sin(p.y * 2.3 - uTime * 1.1 + p.x * 0.8) * 0.008;
        h += (vn(p * 3.1 + vec2(uTime * 0.35, -uTime * 0.22)) - 0.5) * 0.024 + (vn(p * 9.0 - vec2(uTime * 0.6, uTime * 0.4)) - 0.5) * 0.008;
        for (int i = 0; i < ${RINGS}; i++) {
          vec4 r = uRings[i]; float age = uTime - r.z;
          if (age > 0.0 && age < 5.0) {
            float d = length(p - r.xy), front = age * 0.8;
            h += sin((d - front) * 22.0) * smoothstep(front + 0.14, front - 0.04, d) * exp(-age * 0.85) * exp(-max(front - d, 0.0) * 1.3) * 0.024 * r.w;
          }
        }
        return h;
      }
      void main(){
        vec2 p = vW.xz; vec3 toCam = cameraPosition - vW; float dist = length(toCam); vec3 V = toCam / dist;
        float e = 0.02 + dist * 0.004, h0 = height(p), soft = 1.0 - smoothstep(12.0, 130.0, dist) * 0.88;
        vec3 n = normalize(vec3(-(height(p + vec2(e, 0.0)) - h0) / e * soft, 1.0, -(height(p + vec2(0.0, e)) - h0) / e * soft));
        float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
        vec3 R = reflect(-V, n); R.y = abs(R.y);
        vec3 sky = mix(uSkyH, uSkyZ, pow(clamp(R.y, 0.0, 1.0), 0.6));
        sky = mix(uShore, sky, smoothstep(0.012, 0.07, R.y));   // the far bank, mirrored
        vec3 col = mix(uDeep, sky, clamp(0.1 + fres * 0.9, 0.0, 1.0));
        col += vec3(1.0, 0.95, 0.85) * pow(max(dot(R, uSunDir), 0.0), 160.0) * 0.8;
        col = mix(col, uFog, smoothstep(50.0, 240.0, dist));
        gl_FragColor = vec4(col, mix(0.7, 0.98, clamp(fres * 1.5 + smoothstep(3.0, 16.0, dist), 0.0, 1.0)));
      }`,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), waterMat); water.rotation.x = -Math.PI / 2; scene.add(water);
  const ripple = (x, z, strength = 1) => { ringU[ringI].set(x, z, clock, strength); ringI = (ringI + 1) % RINGS; };

  /* ------------------------------------------------------------------ spray */
  const DROPS = 520, dPos = new Float32Array(DROPS * 3).fill(-99), dVel = new Float32Array(DROPS * 3), dLife = new Float32Array(DROPS); let dI = 0;
  const dropGeo = new THREE.BufferGeometry(); dropGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dropTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const drops = new THREE.Points(dropGeo, new THREE.PointsMaterial({ map: dropTex, size: 0.06, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false, color: 0xeef3ee }));
  drops.frustumCulled = false; scene.add(drops);
  function splash(x, y, z, n = 26, power = 1) {
    for (let i = 0; i < n; i++) {
      const o = dI * 3, a = Math.random() * 6.283, sp = (0.5 + Math.random() * 1.6) * power;
      dPos[o] = x + Math.cos(a) * 0.06; dPos[o + 1] = Math.max(0.01, y); dPos[o + 2] = z + Math.sin(a) * 0.06;
      dVel[o] = Math.cos(a) * sp * 0.75; dVel[o + 1] = (1.4 + Math.random() * 2.6) * power; dVel[o + 2] = Math.sin(a) * sp * 0.75;
      dLife[dI] = 1; dI = (dI + 1) % DROPS;
    }
    ripple(x, z, 0.6 + power * 0.8);
  }
  function stepDrops(dt) {
    for (let i = 0; i < DROPS; i++) {
      if (dLife[i] <= 0) continue; const o = i * 3;
      dVel[o + 1] -= 9.8 * dt; dPos[o] += dVel[o] * dt; dPos[o + 1] += dVel[o + 1] * dt; dPos[o + 2] += dVel[o + 2] * dt;
      if (dPos[o + 1] < 0) { dLife[i] = 0; dPos[o + 1] = -99; }
    }
    dropGeo.attributes.position.needsUpdate = true;
  }

  /* ------------------------------------------------------------------ the two men, built from simple shapes */
  const ARM_A = 0.29, ARM_B = 0.27;
  function makeMan(o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const shirt = std(o.shirt, 0.92), shirtDk = std(o.shirtDark, 0.92), pants = std(o.pants, 0.95), skin = std(o.skin, 0.62), hair = std(o.hair, 0.75), dark = std(0x1c1713, 0.5), white = std(0xf1ece2, 0.5);
    const add = (geo, mat, x, y, z, parent = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
    const prof = [[0.001, -0.1], [0.15, -0.09], [0.176, -0.02], [0.176, 0.02], [0.17, 0.12], [0.182, 0.3], [0.198, 0.44], [0.2, 0.52], [0.165, 0.585], [0.09, 0.618], [0.058, 0.635], [0.001, 0.64]].map(([r, y]) => new THREE.Vector2(r, y));
    const torso = add(new THREE.LatheGeometry(prof, 22), shirt, 0, 0, 0); torso.scale.z = 0.66;
    add(new THREE.BoxGeometry(0.024, 0.5, 0.012), shirtDk, 0, 0.33, 0.123);                                  // button placket
    add(new THREE.CylinderGeometry(0.178, 0.178, 0.035, 20), dark, 0, 0.0, 0).scale.z = 0.67;                // belt
    [-1, 1].forEach((s) => {
      add(new THREE.SphereGeometry(0.078, 14, 10), shirt, s * 0.2, 0.535, 0);                                // shoulder
      const pocket = add(new THREE.BoxGeometry(0.086, 0.078, 0.012), shirtDk, s * 0.098, 0.4, 0.108); pocket.rotation.y = s * 0.5;
      const collar = add(new THREE.BoxGeometry(0.1, 0.03, 0.07), shirtDk, s * 0.058, 0.628, 0.062); collar.rotation.set(0.5, s * 0.5, s * -0.45);
      const leg = new THREE.CapsuleGeometry(0.083, 0.74, 4, 10); leg.translate(0, -0.42, 0); add(leg, pants, s * 0.088, -0.03, 0);   // trousers
    });
    add(new THREE.CylinderGeometry(0.052, 0.058, 0.12, 12), skin, 0, 0.67, 0.005);                           // neck

    const head = new THREE.Group(); head.position.set(0, 0.815, 0.018); body.add(head);
    const H = (geo, mat, x, y, z) => add(geo, mat, x, y, z, head);
    const sph = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
    H(sph(0.108, 22, 16), skin, 0, 0, 0).scale.set(0.94, 1.12, 1.02);
    H(sph(0.07), skin, 0, -0.068, 0.028).scale.set(1.02, 0.86, 0.95);                                         // jaw
    H(sph(0.022, 10, 8), skin, 0, -0.008, 0.108).scale.set(0.9, 1.25, 1.3);                                   // nose
    const brows = [], eyes = [];
    [-1, 1].forEach((s) => {
      H(sph(0.026, 10, 8), skin, s * 0.102, -0.002, -0.008).scale.set(0.5, 1, 0.8);                           // ear
      H(sph(0.017, 10, 8), white, s * 0.039, 0.021, 0.089).scale.set(1.15, 0.8, 0.6);
      eyes.push(H(sph(0.0105, 8, 6), dark, s * 0.039, 0.021, 0.099));
      const br = H(new THREE.BoxGeometry(0.046, 0.012, 0.016), hair, s * 0.04, 0.051, 0.097); br.rotation.z = s * -0.14; brows.push(br);
    });
    const mouth = H(sph(0.021, 10, 8), dark, 0, -0.066, 0.092); mouth.scale.set(1.25, 0.3, 0.5);
    if (o.who === 'marlin') {
      [-1, 1].forEach((s) => { const m = H(new THREE.CapsuleGeometry(0.0135, 0.036, 4, 8), hair, s * 0.024, -0.04, 0.103); m.rotation.z = s * 1.2; });   // the moustache
      const cap = H(new THREE.SphereGeometry(0.115, 22, 12, 0, 6.283, 0, Math.PI * 0.5), hair, 0, 0.012, -0.012); cap.scale.set(0.99, 1.12, 1.08); cap.rotation.x = -0.42;   // white hair, swept back
      H(sph(0.05), hair, 0.022, 0.108, 0.048).scale.set(1.7, 0.46, 0.95);
      [-1, 1].forEach((s) => H(sph(0.046), hair, s * 0.088, 0.024, -0.03).scale.set(0.55, 1.05, 1.15));
    } else {
      const cap = H(new THREE.SphereGeometry(0.116, 22, 12, 0, 6.283, 0, Math.PI * 0.5), hair, 0, 0.012, -0.008); cap.scale.set(1, 1.1, 1.06); cap.rotation.x = -0.3;    // dark hair, cut straight across
      const fringe = H(new THREE.BoxGeometry(0.17, 0.034, 0.05), hair, 0, 0.094, 0.072); fringe.rotation.x = 0.35;
    }

    const arm = (s) => {
      const upper = new THREE.Group(), fore = new THREE.Group(); body.add(upper, fore);
      const u = new THREE.CapsuleGeometry(0.046, ARM_A - 0.06, 4, 10); u.translate(0, ARM_A / 2, 0); upper.add(new THREE.Mesh(u, skin));
      const sl = new THREE.CylinderGeometry(0.058, 0.064, ARM_A * 0.56, 12); sl.translate(0, ARM_A * 0.28, 0); upper.add(new THREE.Mesh(sl, shirt));
      const f = new THREE.CylinderGeometry(0.034, 0.044, ARM_B, 10); f.translate(0, ARM_B / 2, 0); fore.add(new THREE.Mesh(f, skin));
      fore.add(new THREE.Mesh(sph(0.045, 10, 8), skin));
      const hand = new THREE.Mesh(sph(0.046, 12, 10), skin); hand.position.y = ARM_B + 0.03; hand.scale.set(1, 1.25, 0.72); fore.add(hand);
      if (o.watch && s > 0) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.041, 0.024, 12), dark); w.position.y = ARM_B - 0.04; fore.add(w); const face = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 12), std(0xd8d8d2, 0.3, { metalness: 0.6 })); face.rotation.x = Math.PI / 2; face.position.set(0, ARM_B - 0.04, 0.04); fore.add(face); }
      return { upper, fore, hand, shoulder: V3(s * 0.2, 0.53, 0.01), pole: V3(s * 0.55, -0.8, -0.3), s };
    };
    return { root, body, head, brows, eyes, mouth, torso, arms: [arm(-1), arm(1)], look: [0, 0], depth: 0.26, dunk: 0 };
  }
  const _d = V3(), _p = V3(), _e = V3(), _h = V3(), _t = V3();
  function poseArm(man, a, worldTarget) {   // shoulder to elbow to hand: reach for a point, elbow kept low and out
    _t.copy(worldTarget); man.body.worldToLocal(_t);
    _d.copy(_t).sub(a.shoulder); let L = _d.length(); const max = ARM_A + ARM_B - 0.004;
    if (L > max) { _d.multiplyScalar(max / L); L = max; } if (L < 0.1) { _d.set(0, -0.1, 0.02); L = _d.length(); }
    const dir = _h.copy(_d).divideScalar(L), cosA = clamp((ARM_A * ARM_A + L * L - ARM_B * ARM_B) / (2 * ARM_A * L), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    _p.copy(a.pole).addScaledVector(dir, -a.pole.dot(dir)).normalize();
    _e.copy(a.shoulder).addScaledVector(dir, ARM_A * cosA).addScaledVector(_p, ARM_A * sinA);
    a.upper.position.copy(a.shoulder); a.upper.quaternion.setFromUnitVectors(Y, _p.copy(_e).sub(a.shoulder).normalize());
    a.fore.position.copy(_e); a.fore.quaternion.setFromUnitVectors(Y, _p.copy(a.shoulder).add(_d).sub(_e).normalize());
  }
  function lookAt(man, worldTarget, dt) {   // the head turns toward something, within what a neck allows
    _t.copy(worldTarget); man.body.worldToLocal(_t); _t.sub(man.head.position);
    man.look[0] = damp(man.look[0], clamp(Math.atan2(_t.x, Math.max(0.05, _t.z)), -1, 1), 7, dt);
    man.look[1] = damp(man.look[1], clamp(-Math.atan2(_t.y, Math.hypot(_t.x, _t.z)), -0.55, 0.5), 7, dt);
    man.head.rotation.set(man.look[1], man.look[0], 0, 'YXZ');
  }
  const marlin = makeMan({ who: 'marlin', shirt: 0x938a5c, shirtDark: 0x7f774d, pants: 0x6e6a4a, skin: 0xc48d6a, hair: 0xecebe4, watch: true });
  const stan = makeMan({ who: 'stan', shirt: 0xbcae84, shirtDark: 0xa3956c, pants: 0x9a906d, skin: 0xb9815c, hair: 0x1d1612 });
  stan.root.scale.setScalar(1.03);
  scene.add(marlin.root, stan.root);

  /* ------------------------------------------------------------------ the anaconda */
  const skinTex = (() => {
    const W = 1024, Ht = 256, c = document.createElement('canvas'); c.width = W; c.height = Ht; const x = c.getContext('2d');
    // across the body (top and bottom edge of the picture = the middle of the back, the centre line = the belly)
    const g = x.createLinearGradient(0, 0, 0, Ht);
    [[0, '#2f3619'], [0.16, '#39421d'], [0.27, '#6b6f2a'], [0.36, '#bfa63e'], [0.5, '#dfd08a'], [0.64, '#bfa63e'], [0.73, '#6b6f2a'], [0.84, '#39421d'], [1, '#2f3619']].forEach(([s, col]) => g.addColorStop(s, col));
    x.fillStyle = g; x.fillRect(0, 0, W, Ht);
    for (let i = 0; i < 2600; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(14,16,8,.12)' : 'rgba(236,228,150,.07)'; x.fillRect(Math.random() * W, Math.random() * Ht, 2 + Math.random() * 5, 2 + Math.random() * 3); }
    const spot = (cx, cy, rx, ry, col) => { for (const ox of [-W, 0, W]) for (const oy of [-Ht, 0, Ht]) { x.beginPath(); x.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, 6.283); x.fillStyle = col; x.fill(); } };
    const n = 9;
    for (let i = 0; i < n; i++) {   // the big dark saddles down the back, in two staggered rows
      const cx = (i + 0.5) / n * W + (h1(i * 3.1) - 0.5) * 22, cy = i % 2 ? 26 + h1(i) * 8 : Ht - 26 - h1(i) * 8;
      spot(cx, cy, 36 + h1(i * 5) * 10, 21 + h1(i * 7) * 6, '#0d0f07');
    }
    const m = 13;
    for (let i = 0; i < m; i++) for (const side of [0.31, 0.69]) {   // the black blotches along the yellow flanks
      const cx = (i + (side < 0.5 ? 0.2 : 0.7)) / m * W, cy = side * Ht + (h1(i * 11 + side) - 0.5) * 14, r = 12 + h1(i * 13 + side) * 6;
      spot(cx, cy, r * 1.3, r, '#11130a'); spot(cx, cy + (side < 0.5 ? 2 : -2), r * 0.5, r * 0.38, '#d6b648');
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const SN = 230, SM = 12, RING = SM + 1;
  const tPos = new Float32Array((SN + 1) * RING * 3), tNor = new Float32Array((SN + 1) * RING * 3), tUv = new Float32Array((SN + 1) * RING * 2);
  const tubeGeo = new THREE.BufferGeometry();
  tubeGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3)); tubeGeo.setAttribute('normal', new THREE.BufferAttribute(tNor, 3)); tubeGeo.setAttribute('uv', new THREE.BufferAttribute(tUv, 2));
  { const idx = []; for (let i = 0; i < SN; i++) for (let j = 0; j < SM; j++) { const a = i * RING + j, b = a + RING; idx.push(a, b, a + 1, b, b + 1, a + 1); } tubeGeo.setIndex(idx); }
  const snakeBody = new THREE.Mesh(tubeGeo, murk(new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.3, metalness: 0.0 }))); snakeBody.frustumCulled = false; scene.add(snakeBody);
  const COS = Array.from({ length: RING }, (_, j) => Math.cos(j / SM * 6.28318)), SIN = Array.from({ length: RING }, (_, j) => Math.sin(j / SM * 6.28318));

  const snakeHead = new THREE.Group(); scene.add(snakeHead); const HEAD_SCALE = 1.3;
  const olive = std(0x3c4520, 0.34), belly = std(0xd9cd8c, 0.45), pink = std(0xe39a94, 0.5), eyeMat = std(0xd9a21c, 0.25), blk = std(0x12130c, 0.3);
  const upperJaw = new THREE.Group(), lowerJaw = new THREE.Group(); snakeHead.add(upperJaw, lowerJaw); lowerJaw.position.set(0, -0.006, 0.01);
  const hm = (geo, mat, x, y, z, sx, sy, sz, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const ball = new THREE.SphereGeometry(1, 20, 14);
  hm(ball, olive, 0, 0.012, 0.092, 0.06, 0.034, 0.108, upperJaw);
  hm(ball, blk, 0, 0.041, 0.075, 0.011, 0.006, 0.07, upperJaw);                                               // the dark stripe on top
  hm(ball, pink, 0, -0.004, 0.085, 0.047, 0.012, 0.09, upperJaw);                                             // roof of the mouth
  [-1, 1].forEach((s) => {
    hm(ball, eyeMat, s * 0.037, 0.034, 0.124, 0.0115, 0.0115, 0.0115, upperJaw); hm(ball, blk, s * 0.044, 0.037, 0.127, 0.006, 0.008, 0.006, upperJaw);   // eyes sit on top of the head
    hm(ball, std(0xc8782c, 0.4), s * 0.054, 0.014, 0.06, 0.005, 0.009, 0.04, upperJaw);                       // the orange stripe behind the eye
  });
  hm(ball, std(0x5a1d22, 0.6), 0, 0, 0.03, 0.034, 0.024, 0.03, snakeHead);                                    // the throat
  hm(ball, belly, 0, -0.012, 0.08, 0.055, 0.02, 0.098, lowerJaw); hm(ball, pink, 0, 0.002, 0.078, 0.045, 0.01, 0.085, lowerJaw);
  const tongue = new THREE.Group(); tongue.position.set(0, -0.006, 0.17); lowerJaw.add(tongue);
  { const st = new THREE.BoxGeometry(0.007, 0.003, 0.07); st.translate(0, 0, 0.035); tongue.add(new THREE.Mesh(st, blk));
    [-1, 1].forEach((s) => { const f = new THREE.BoxGeometry(0.004, 0.003, 0.034); f.translate(0, 0, 0.017); const m = new THREE.Mesh(f, blk); m.position.z = 0.068; m.rotation.y = s * 0.42; tongue.add(m); }); }

  const lineT = new Float32Array((SN + 1) * 6), lineFrom = new Float32Array((SN + 1) * 6), line = new Float32Array((SN + 1) * 6);
  const raw = new Float32Array(760 * 6), cum = new Float32Array(760); let rawN = 0;
  const put = (v, d) => { const o = rawN * 6; raw[o] = v.x; raw[o + 1] = v.y; raw[o + 2] = v.z; raw[o + 3] = d.x; raw[o + 4] = d.y; raw[o + 5] = d.z; rawN++; };
  function resample(out) {   // spread the points evenly along the line; returns its length
    let total = 0; cum[0] = 0;
    for (let i = 1; i < rawN; i++) { const a = (i - 1) * 6, b = i * 6; total += Math.hypot(raw[b] - raw[a], raw[b + 1] - raw[a + 1], raw[b + 2] - raw[a + 2]); cum[i] = total; }
    let j = 0;
    for (let i = 0; i <= SN; i++) {
      const s = total * i / SN; while (j < rawN - 2 && cum[j + 1] < s) j++;
      const f = clamp((s - cum[j]) / (cum[j + 1] - cum[j] || 1e-6), 0, 1), a = j * 6, o = i * 6;
      for (let k = 0; k < 6; k++) out[o + k] = raw[a + k] + (raw[a + 6 + k] - raw[a + k]) * f;
    }
    return total;
  }
  let pulseT = 0, pulseAmp = 0;
  function skinTube(L, total, taper, slide) {   // taper: 1 = the tail thins out at the far end, 0 = the far end is still thick (the rest is in the bag)
    for (let pass = 0; pass < 2; pass++) {
      let px = L[0], py = L[1], pz = L[2];
      for (let i = 1; i < SN; i++) { const o = i * 6, cx = L[o], cy = L[o + 1], cz = L[o + 2]; L[o] = (px + cx * 2 + L[o + 6]) * 0.25; L[o + 1] = (py + cy * 2 + L[o + 7]) * 0.25; L[o + 2] = (pz + cz * 2 + L[o + 8]) * 0.25; px = cx; py = cy; pz = cz; }
    }
    const seg = total / SN; let nx = 0, ny = 1, nz = 0;
    for (let i = 0; i <= SN; i++) {
      const o = i * 6, a = Math.max(0, i - 1) * 6, b = Math.min(SN, i + 1) * 6;
      let tx = L[b] - L[a], ty = L[b + 1] - L[a + 1], tz = L[b + 2] - L[a + 2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      let dx = L[o + 3], dy = L[o + 4], dz = L[o + 5], k = dx * tx + dy * ty + dz * tz; dx -= tx * k; dy -= ty * k; dz -= tz * k; let dl = Math.hypot(dx, dy, dz);
      if (dl < 0.08) { k = nx * tx + ny * ty + nz * tz; dx = nx - tx * k; dy = ny - ty * k; dz = nz - tz * k; dl = Math.hypot(dx, dy, dz) || 1; }
      dx /= dl; dy /= dl; dz /= dl; nx = dx; ny = dy; nz = dz;
      const bx = ty * dz - tz * dy, by = tz * dx - tx * dz, bz = tx * dy - ty * dx;
      const s = i * seg, thin = lerp(1, Math.pow(clamp((total - s) / 1.7, 0, 1), 0.72), taper);
      const r = (lerp(0.046, 0.07, sstep(0, 0.95, s)) * thin + 0.006) * (1 + pulseAmp * Math.sin(s * 7 - pulseT * 7));
      for (let j = 0; j <= SM; j++) {
        const c = COS[j] * (COS[j] > 0 ? 0.96 : 0.8), sn = SIN[j] * 1.04, q = (i * RING + j) * 3;
        tPos[q] = L[o] + (dx * c + bx * sn) * r; tPos[q + 1] = L[o + 1] + (dy * c + by * sn) * r; tPos[q + 2] = L[o + 2] + (dz * c + bz * sn) * r;
        tNor[q] = dx * COS[j] + bx * SIN[j]; tNor[q + 1] = dy * COS[j] + by * SIN[j]; tNor[q + 2] = dz * COS[j] + bz * SIN[j];
        const u = (i * RING + j) * 2; tUv[u] = (s + slide) / 1.1; tUv[u + 1] = j / SM;
      }
    }
    tubeGeo.attributes.position.needsUpdate = true; tubeGeo.attributes.normal.needsUpdate = true; tubeGeo.attributes.uv.needsUpdate = true;
  }

  const HEL = { top: 1.15, rx: 0.252, rz: 0.2, pitch: 0.128 };
  const UPV = V3(0, 1, 0), _a = V3(), _b = V3(), _c = V3(), _dd = V3(), _q = V3(), _dA = V3(), _dB = V3(), neckLow = V3(), coilTop = V3(), coilFront = V3();
  function dorsal(hd, out) { out.set(0, 1, 0.35).addScaledVector(hd, -(hd.y + hd.z * 0.35)); if (out.lengthSq() < 0.04) out.set(0, 0, 1); return out.normalize(); }
  const neckStart = (G, hd) => { const dH = dorsal(hd, _dA); put(_a.copy(G).addScaledVector(hd, 0.17), dH); put(_a.copy(G).addScaledVector(hd, 0.085), dH); put(G, dH); return dH; };
  const bez = (out, p0, p1, p2, p3, t) => { const u = 1 - t; return out.set(0, 0, 0).addScaledVector(p0, u * u * u).addScaledVector(p1, 3 * u * u * t).addScaledVector(p2, 3 * u * t * t).addScaledVector(p3, t * t * t); };

  // Act 1, before the noose: he swims loose. The body trails behind the head, away from the camera.
  const back = V3(-0.7, 0, -0.7);
  function rawFree(G, hd, heading, time) {
    rawN = 0; neckStart(G, hd);
    _b.set(-heading * 0.72, 0, -0.69).normalize(); back.lerp(_b, 0.04).normalize();
    for (let i = 1; i <= 60; i++) {
      const s = i / 60 * 4.9, amp = 0.13 * sstep(0, 1.2, s) * (1 - 0.3 * s / 4.9), w = Math.sin(s * 2.5 - time * 3.6) * amp;
      _a.copy(G).addScaledVector(back, s); _a.x += -back.z * w; _a.z += back.x * w;
      _a.y = s < 0.55 ? lerp(G.y, 0.015, sstep(0, 0.55, s)) : 0.012 + Math.sin(s * 3.1 - time * 2.2) * 0.03 - s * 0.008;
      put(_a, UPV);
    }
    return resample(lineT);
  }
  // Acts 2 and 3: head, neck, the coils around Marlin, then under the water to Stan: to his hands, or once around his head.
  const helixAt = (tau, o, rx, rz, out) => { const th = HEL.top - 6.283 * (o.coils - tau), wide = o.loosen * 0.11 * sstep(o.coils - 1.1, o.coils - 0.3, tau); return out.set((rx + wide) * Math.cos(th), o.base + o.pitch * tau + wide * 0.5, (rz + wide) * Math.sin(th)); };
  function rawWrestle(G, hd, o) {   // o: coils, base, pitch, tight, wide, loosen, S (Stan's hands), thrash, time, stanCoil, stanHead
    rawN = 0;
    const M = marlin.body.matrixWorld, dH = neckStart(G, hd), time = o.time;
    const rx = HEL.rx * (1 - 0.07 * o.tight) + o.wide * 0.062, rz = HEL.rz * (1 - 0.07 * o.tight) + o.wide * 0.075;
    const th1 = HEL.top, c1 = Math.cos(th1), s1 = Math.sin(th1);
    helixAt(o.coils, o, rx, rz, coilTop).applyMatrix4(M);
    helixAt(o.coils - 0.18, o, rx, rz, coilFront).applyMatrix4(M);
    const tb = _b.set(-rx * s1 * 6.283, o.pitch, rz * c1 * 6.283).transformDirection(M), dT = _dB.set(c1, 0.12, s1).transformDirection(M);
    const k = clamp(G.distanceTo(coilTop) * 0.45, 0.1, 0.7);
    const p1 = _c.copy(G).addScaledVector(hd, -k), p2 = _dd.copy(coilTop).addScaledVector(tb, k);
    for (let i = 1; i <= 18; i++) { const t = i / 18; bez(_a, G, p1, p2, coilTop, t); if (i === 4) neckLow.copy(_a); put(_a, _q.copy(dH).lerp(dT, t).normalize()); }
    const steps = Math.max(2, Math.ceil(o.coils * 14));
    for (let i = 1; i <= steps; i++) {
      const tau = o.coils * (1 - i / steps), th = HEL.top - 6.283 * (o.coils - tau);
      put(helixAt(tau, o, rx, rz, _a).applyMatrix4(M), _q.set(Math.cos(th), 0.12, Math.sin(th)).transformDirection(M));
    }
    const th0 = HEL.top - 6.283 * o.coils, c0 = Math.cos(th0), s0 = Math.sin(th0);
    const bot = _c.set(rx * c0, o.base, rz * s0).applyMatrix4(M), down = _b.set(rx * s0, -0.2, -rz * c0).transformDirection(M);
    const q1 = _dd.copy(bot).addScaledVector(down, 0.42); q1.y = Math.min(q1.y, -0.22);
    if (o.stanCoil > 0.03) {
      const C = o.stanHead, r = 0.155, a0 = 2.3, turns = o.stanCoil;
      const top = _q.set(C.x + r * Math.cos(a0), C.y + 0.06, C.z + r * Math.sin(a0)), q2 = _dA.copy(top); q2.x -= 0.12; q2.y = -0.3; q2.z -= 0.1;
      const top2 = _dB.copy(top);
      for (let i = 1; i <= 16; i++) { bez(_a, bot, q1, q2, top2, i / 16); put(_a, UPV); }
      const n = Math.max(2, Math.ceil(turns * 14));
      for (let i = 1; i <= n; i++) { const u = i / n, a = a0 + 6.283 * turns * u; _a.set(C.x + r * Math.cos(a), C.y + 0.06 - 0.13 * turns * u, C.z + r * Math.sin(a)); put(_a, _q.set(Math.cos(a), 0.1, Math.sin(a))); }
      const ae = a0 + 6.283 * turns, ex = C.x + r * Math.cos(ae), ey = C.y + 0.06 - 0.13 * turns, ez = C.z + r * Math.sin(ae);
      for (let i = 1; i <= 9; i++) { const t = i / 9; _a.set(ex - Math.sin(ae) * 0.3 * t + Math.sin(time * 6 + i) * 0.04 * t, ey - t * 0.75, ez + Math.cos(ae) * 0.3 * t - 0.2 * t); put(_a, UPV); }
    } else {
      const S = o.S, q2 = _q.copy(bot).sub(S).normalize().multiplyScalar(0.36).add(S); q2.y = -0.12;
      const side = _dA.set(-(S.z - bot.z), 0, S.x - bot.x).normalize(), bot2 = _dB.copy(bot);
      for (let i = 1; i <= 22; i++) {
        const t = i / 22, wig = Math.sin(t * 9.4 - time * 6.5) * Math.sin(t * Math.PI) * (0.035 + 0.1 * o.thrash);
        bez(_a, bot2, q1, q2, S, t).addScaledVector(side, wig); put(_a, UPV);
      }
      const out = _b.copy(S).sub(q2).normalize();
      for (let i = 1; i <= 7; i++) { const t = i / 7; _a.copy(S).addScaledVector(out, t * 0.5).addScaledVector(side, Math.sin(time * 8 + i * 0.8) * 0.05 * t * (0.6 + o.thrash)); _a.y = S.y - t * 0.3 + Math.sin(time * 5 + i) * 0.02; put(_a, UPV); }
    }
    return resample(lineT);
  }
  // Act 4: Marlin has the head, the rest lies in the water between the two men and goes into the bag, tail first.
  function rawBag(G, hd, mouth, p, time) {
    rawN = 0; neckStart(G, hd);
    const slack = 1 - p, p1 = _c.copy(G).addScaledVector(hd, -0.32); p1.y = Math.min(p1.y, G.y - 0.2);
    const p2 = _dd.copy(mouth); p2.x -= 0.26; p2.y = lerp(mouth.y - 0.1, -0.3, sstep(0, 0.5, slack)); p2.z += 0.08;
    for (let i = 1; i <= 34; i++) {
      const t = i / 34, bow = Math.sin(t * Math.PI);
      bez(_a, G, p1, p2, mouth, t);
      _a.z += bow * slack * 0.62 + Math.sin(t * 9 - time * 3) * 0.05 * bow * slack; _a.x += Math.sin(t * 12.6 + time * 2.2) * 0.17 * bow * slack;
      _a.y -= bow * slack * 0.36; if (slack > 0.15 && t > 0.2 && t < 0.86) _a.y = Math.min(_a.y, 0.02 + Math.sin(t * 20 - time * 2) * 0.03);
      put(_a, UPV);
    }
    for (let i = 1; i <= 4; i++) { _a.copy(mouth); _a.y -= i * 0.07; _a.x += i * 0.012; put(_a, UPV); }
    return resample(lineT);
  }
  // The title: he glides round the two men.
  let attractU = 0;
  function rawSwim(time) {
    rawN = 0;
    for (let i = 0; i <= 64; i++) {
      const s = i / 64 * 5.1, a = (attractU - s) / 1.9, a2 = (attractU - s + 0.05) / 1.9;
      _a.set(0.25 + Math.cos(a) * 2.35, 0, 0.15 + Math.sin(a) * 1.35); _b.set(0.25 + Math.cos(a2) * 2.35, 0, 0.15 + Math.sin(a2) * 1.35).sub(_a).normalize();
      const amp = 0.12 * sstep(0, 1.3, s) * (1 - 0.35 * s / 5.1), w = Math.sin(s * 2.5 - time * 3.4) * amp;
      _a.x += -_b.z * w; _a.z += _b.x * w;
      _a.y = s < 0.5 ? lerp(0.1, 0.02, s / 0.5) : 0.012 + Math.sin(s * 3.1 - time * 2.2) * 0.03 - s * 0.008;
      put(_a, UPV);
    }
    return resample(lineT);
  }

  /* ------------------------------------------------------------------ the gear: catch pole and noose, the rope, the bag */
  const wood = std(0x8a6f45, 0.8), cord = new THREE.MeshBasicMaterial({ color: 0xd9cfae, side: THREE.DoubleSide }), sack = std(0x221d18, 0.95);
  const poleGeo = new THREE.CylinderGeometry(0.013, 0.016, 1, 8); poleGeo.translate(0, 0.5, 0);
  const pole = new THREE.Mesh(poleGeo, wood); scene.add(pole);
  const noose = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 20), new THREE.MeshBasicMaterial({ color: 0xd9cfae })); scene.add(noose);
  const ROPE_N = 18, ropePos = new Float32Array(ROPE_N * 2 * 3), ropeGeo = new THREE.BufferGeometry(); ropeGeo.setAttribute('position', new THREE.BufferAttribute(ropePos, 3));
  { const idx = []; for (let i = 0; i < ROPE_N - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } ropeGeo.setIndex(idx); }
  const rope = new THREE.Mesh(ropeGeo, cord); rope.frustumCulled = false; scene.add(rope);
  function drawRope(from, to, sag) {
    for (let i = 0; i < ROPE_N; i++) {
      const t = i / (ROPE_N - 1), q = i * 6, x = lerp(from.x, to.x, t), y = lerp(from.y, to.y, t) - Math.sin(t * Math.PI) * sag, z = lerp(from.z, to.z, t);
      ropePos[q] = x; ropePos[q + 1] = y + 0.007; ropePos[q + 2] = z; ropePos[q + 3] = x; ropePos[q + 4] = y - 0.007; ropePos[q + 5] = z;
    }
    ropeGeo.attributes.position.needsUpdate = true;
  }
  const bag = new THREE.Group(); scene.add(bag);
  const bagBody = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), sack); bag.add(bagBody);
  const bagRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 20), sack); bagRim.rotation.x = Math.PI / 2; bag.add(bagRim);

  /* ------------------------------------------------------------------ sound. The film's own narration and music, plus a few noises made here. Nothing plays before the first click. */
  const sfx = (() => {
    let ctx = null, master = null, low = null, fxBus = null, voiceBus = null, bedBus = null, buf = null, on = true, next = 0, step16 = 0;
    let track = null, trackData = null, bed = null, voice = null;
    try { on = sessionStorage.getItem('wk-wr-sound') !== '0'; } catch (e) { /* fine */ }
    const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
    const hiss = (t, dur, type, f0, f1, peak, q = 0.8, a = 0.008) => { if (!ctx) return; const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = ctx.createGain(); env(g, t, a, peak, dur); s.connect(f).connect(g).connect(fxBus); s.start(t, Math.random()); s.stop(t + dur + a + 0.1); };
    const tone = (t, dur, type, f0, f1, peak, a = 0.005, cut = 0) => { if (!ctx) return; const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = ctx.createGain(); env(g, t, a, peak, dur); if (cut) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f).connect(g); } else o.connect(g); g.connect(fxBus); o.start(t); o.stop(t + dur + a + 0.1); };
    const brass = (t, f, dur, peak) => { tone(t, dur, 'sawtooth', f, f, peak, 0.03, 1500); tone(t, dur, 'sawtooth', f * 1.006, f * 1.006, peak * 0.7, 0.03, 1300); };
    const preload = () => { if (!trackData) trackData = fetch(asset(TRACK), { signal: life.off.signal }).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null); };
    function init() {
      if (ctx) { ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.85 : 0; master.connect(ctx.destination);
      low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 20000; low.connect(master);   // closes when somebody goes under
      fxBus = ctx.createGain(); fxBus.gain.value = 0.5; fxBus.connect(low); voiceBus = ctx.createGain(); voiceBus.gain.value = 1.15; voiceBus.connect(low); bedBus = ctx.createGain(); bedBus.gain.value = 0.5; bedBus.connect(low);
      buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // the water lapping, and the camera running
      const w = ctx.createBufferSource(); w.buffer = buf; w.loop = true; const wf = ctx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380; const wg = ctx.createGain(); wg.gain.value = 0.05;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.23; const lg = ctx.createGain(); lg.gain.value = 0.025; lfo.connect(lg).connect(wg.gain); lfo.start(); w.connect(wf).connect(wg).connect(fxBus); w.start();
      const cb = ctx.createBuffer(1, Math.floor(ctx.sampleRate / 24), ctx.sampleRate), cd = cb.getChannelData(0); for (let i = 0; i < 90; i++) cd[i] = (Math.random() * 2 - 1) * (1 - i / 90);
      const cam = ctx.createBufferSource(); cam.buffer = cb; cam.loop = true; const cf = ctx.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 1700; const cg = ctx.createGain(); cg.gain.value = 0.03; cam.connect(cf).connect(cg).connect(fxBus); cam.start();
      preload();
      trackData.then((ab) => (ab && ctx ? ctx.decodeAudioData(ab) : null)).then((b) => { track = b; if (track) stage.dataset.sound = 'film'; if (track && bed && bed.want) setBed(bed.want); }).catch(() => { /* the game works without the film sound: the words still show */ });
    }
    const now = () => (ctx ? ctx.currentTime : 0);
    const fade = (node, t, to, tc) => { node.gain.cancelScheduledValues(t); node.gain.setTargetAtTime(to, t, tc); };
    function setBed(name) {   // the film's music under the act, looping
      if (!ctx) return; const t = now();
      if (bed && bed.src) { fade(bed.g, t, 0.0001, 0.35); bed.src.stop(t + 1.6); }
      bed = { want: name, src: null, g: null };
      if (!name || !track || !BEDS[name]) return;
      const [a, b] = BEDS[name], src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = track; src.loop = true; src.loopStart = a; src.loopEnd = b;
      g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(voice ? 0.3 : 1, t, 0.5); src.connect(g).connect(bedBus); src.start(t, a);
      bed.src = src; bed.g = g;
    }
    function say(name) {      // one line of the narration. Returns how long it is.
      const L = LINES[name]; if (!L) return 0; const dur = L[1] - L[0];
      hush(0.05);
      if (ctx && track) {
        const t = now() + 0.02, src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = track;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 0.04); g.gain.setValueAtTime(1, t + Math.max(0.05, dur - 0.1)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(g).connect(voiceBus); src.start(t, L[0], dur + 0.05); voice = { src, g };
        if (bed && bed.g) fade(bed.g, t, 0.3, 0.15);
      }
      return dur;
    }
    function hush(tc = 0.05) { if (voice && ctx) { const t = now(); fade(voice.g, t, 0.0001, tc); try { voice.src.stop(t + tc * 6 + 0.05); } catch (e) { /* already over */ } } voice = null; }
    function lineOver() { voice = null; if (bed && bed.g && ctx) fade(bed.g, now(), 1, 0.5); }
    const PAT = [2, 0, 1, 1, 2, 0, 1, 0, 2, 1, 0, 1, 2, 0, 1, 1];   // bongos, only if the film's sound could not be loaded
    return {
      close() { if (ctx) { const c = ctx; ctx = null; voice = null; bed = null; try { c.close(); } catch (e) { /* fine */ } } },   // everything that is sounding stops with it
      init, preload, say, hush, lineOver, bed: setBed, get on() { return on; }, get film() { return !!track; },
      toggle() { on = !on; try { sessionStorage.setItem('wk-wr-sound', on ? '1' : '0'); } catch (e) { /* fine */ } if (master) master.gain.setTargetAtTime(on ? 0.85 : 0, now(), 0.05); return on; },
      under(v) { if (low) low.frequency.setTargetAtTime(v > 0.25 ? 380 : 20000, now(), 0.06); },
      tapeStop() { if (voice && ctx) { const t = now(); voice.src.playbackRate.setValueAtTime(1, t); voice.src.playbackRate.exponentialRampToValueAtTime(0.2, t + 0.22); fade(voice.g, t, 0.0001, 0.08); voice = null; } if (bed && bed.src) { const t = now(); bed.src.playbackRate.setValueAtTime(1, t); bed.src.playbackRate.exponentialRampToValueAtTime(0.12, t + 0.5); fade(bed.g, t, 0.0001, 0.2); bed = null; } },
      splash(p = 1) { hiss(now(), 0.42, 'bandpass', 1500, 380, 0.3 * p); hiss(now() + 0.03, 0.3, 'highpass', 3000, 2000, 0.07 * p); },
      hiss() { hiss(now(), 0.5, 'highpass', 3800, 5200, 0.16, 0.7, 0.07); },
      grab() { tone(now(), 0.13, 'sine', 150, 55, 0.5); hiss(now(), 0.07, 'bandpass', 900, 500, 0.18); },
      slip() { tone(now(), 0.26, 'sine', 880, 240, 0.13); },
      pop() { tone(now(), 0.16, 'sine', 240, 520, 0.3); hiss(now(), 0.2, 'bandpass', 700, 1600, 0.16); },
      coil() { tone(now(), 0.4, 'sawtooth', 88, 58, 0.24, 0.04, 420); tone(now() + 0.05, 0.12, 'sine', 70, 45, 0.5); },
      whoosh() { hiss(now(), 0.22, 'bandpass', 500, 1800, 0.14, 1.5); },
      gulp() { tone(now(), 0.2, 'sine', 330, 70, 0.6); hiss(now() + 0.16, 0.5, 'lowpass', 900, 200, 0.25); },
      win() { const t = now() + 0.05; [[392, 0], [523.25, 0.16], [659.25, 0.32], [783.99, 0.48]].forEach(([f, d]) => brass(t + d, f, 0.22, 0.1)); [523.25, 659.25, 783.99, 1046.5].forEach((f) => brass(t + 0.7, f, 1.3, 0.07)); },
      lose() { const t = now() + 0.05; [[233.08, 0], [220, 0.42], [207.65, 0.84]].forEach(([f, d]) => { tone(t + d, 0.36, 'sawtooth', f, f * 0.97, 0.15, 0.03, 900); }); tone(t + 1.26, 1.1, 'sawtooth', 196, 150, 0.16, 0.04, 800); },
      beat(tension, playing) {
        if (!ctx || !playing || track) { next = 0; return; }
        const t = now(); if (next < t) { next = t + 0.05; step16 = 0; }
        const stepLen = 60 / (104 + tension * 52) / 2;
        while (next < t + 0.12) { const hit = PAT[step16 % 16]; if (hit) { const f = hit === 2 ? 196 : 294, acc = step16 % 4 === 0 ? 1 : 0.6; tone(next, 0.13, 'sine', f * 1.5, f, 0.16 * acc * (0.6 + tension * 0.6)); } next += stepLen; step16++; }
      },
      heart(t) { tone(now(), 0.1, 'sine', 62, 40, 0.5 * t); tone(now() + 0.16, 0.1, 'sine', 56, 38, 0.36 * t); },
    };
  })();
  life.stops.push(() => sfx.close());
  if ('requestIdleCallback' in window) requestIdleCallback(() => { if (life.alive) sfx.preload(); }, { timeout: 4000 }); else later(() => sfx.preload(), 1500);

  /* ------------------------------------------------------------------ the screen furniture */
  const el = { hud: $('[data-wr-hud]'), actName: $('[data-wr-actname]'), task: $('[data-wr-task]'), fill: $('[data-wr-fill]'), steps: [...stage.querySelectorAll('[data-wr-steps] li')], coils: [...stage.querySelectorAll('[data-wr-coils] i')], coilBox: $('[data-wr-coils]'),
    ring: $('[data-wr-ring]'), goal: $('[data-wr-goalring]'), hand: $('[data-wr-hand]'), band: $('[data-wr-band]'), cap: $('[data-wr-cap]'), capText: $('[data-wr-captext]'), tip: $('[data-wr-tip]'), title: $('[data-wr-title]'), won: $('[data-wr-won]'), lost: $('[data-wr-lost]'), sound: $('[data-wr-sound]'), quit: $('[data-wr-quit]') };
  const fmtLen = (inches) => { const [f, i] = feetInches(inches); return `${f} ft ${i} in`; };
  let tipT = 0;
  function toast(text, hold = 2.2) { tipT = hold; el.tip.textContent = text; el.tip.hidden = false; el.tip.classList.remove('in'); void el.tip.offsetWidth; el.tip.classList.add('in'); }
  el.sound.setAttribute('aria-pressed', String(sfx.on)); el.sound.classList.toggle('off', !sfx.on);
  listen(el.sound, 'click', () => { const on = sfx.toggle(); el.sound.setAttribute('aria-pressed', String(on)); el.sound.classList.toggle('off', !on); });

  // The narration: one line at a time. Story lines wait their turn, a must-hear line cuts in, fillers only come when nobody is talking.
  const talk = { name: '', t0: 0, dur: 0, texts: null, shown: '', queue: [], used: new Set(), quiet: 0 };
  function speak(name) {
    const L = LINES[name]; if (!L) return;
    talk.name = name; talk.t0 = clock; talk.dur = sfx.say(name) || (L[1] - L[0]); talk.texts = L[2]; talk.used.add(name);
  }
  function cue(name, must = false) {
    if (must) {   // it has to be heard: let a line that is nearly done finish, cut a longer one short
      talk.queue = talk.queue.filter((q) => q.keep);
      const left = talk.name ? talk.t0 + talk.dur - clock : 0;
      if (!talk.name || (left > 1.6 && clock - talk.t0 > 0.9)) speak(name); else talk.queue.unshift({ name, keep: true });
    }
    else if (!talk.used.has(name) && !talk.queue.some((q) => q.name === name) && talk.queue.length < 3) talk.queue.push({ name, keep: false });
  }
  function stepTalk(dt, filler) {
    if (talk.name) {
      const at = clock - talk.t0; let text = '';
      for (const [t, words] of talk.texts) if (at >= t) text = words;
      if (at >= talk.dur) { talk.name = ''; talk.quiet = 0; sfx.lineOver(); text = talk.queue.length ? talk.shown : ''; }
      if (text !== talk.shown) { talk.shown = text; if (text) { el.capText.textContent = text; el.cap.classList.add('in'); } else el.cap.classList.remove('in'); }
    } else {
      talk.quiet += dt;
      if (talk.queue.length && talk.quiet > 0.35) speak(talk.queue.shift().name);
      else if (!talk.queue.length && talk.quiet > 2.4 && filler) { const pick = filler.find((n) => !talk.used.has(n)); if (pick) speak(pick); }
      if (!talk.name && talk.shown && talk.quiet > 0.5) { talk.shown = ''; el.cap.classList.remove('in'); }
    }
  }
  function talkReset() { sfx.hush(); talk.name = ''; talk.queue = []; talk.used.clear(); talk.shown = ''; talk.quiet = 0; el.cap.classList.remove('in'); }

  /* ------------------------------------------------------------------ the round */
  const PZ = 0.36;                                   // the sheet of air in front of Marlin where hands and ring meet
  const ACTS = [null, ['1 · The head', 'Get the noose over his head'], ['2 · Deep water', 'Hold on to his head'], ['3 · The coils', 'Pull the coils off Marlin'], ['4 · The bag', 'Hold his head while Stan bags him']];
  let state = 'title', tState = 0, clock = 0, sim = null, bot = null, camK = 0, kick = 0, coilsShown = 0, coilBase = -0.13, wide = 0, loosen = 0, stanCoil = 0, jaw = 0, dark = 0, flash = 0, thrash = 0.3, tight = 0, strainShown = 0, heartT = 0, wakeT = 0, visible = true, wasOn = false, played = 0;
  let lineKey = '', lineMix = 1, lineLen = 5, heading = 1, slide = 0, under = 0, bagFill = 0, helped = 0, ledgeT = -1, lastTask = '', lean = 0, lastAct = 0;
  const ptr = { x: 0, y: 0, has: false, touch: false, wx: 0.3, wy: 0.5, keys: new Set(), byKeys: false };
  const G = V3(-0.55, 0.3, PZ), hd = V3(0, 1, 0.2).normalize(), hdT = V3(), headPos = V3(), handT = V3(0.2, 0.4, PZ), stanHand = V3(), stanHead = V3(), camPos = V3(0, 1.3, 7), camLook = V3(0, 0.5, 0), camPosT = V3(), camLookT = V3(), mBase = V3(-0.95, 0, 0), sBase = V3(1.5, 0, -0.5), ringW = V3(), mouth = V3(), chest = V3(), tmp = V3(), tmp2 = V3(), tmp3 = V3(), ndc = V3();
  const ray = new THREE.Raycaster(), ndc2 = new THREE.Vector2();
  let handsOn = [0, 1];

  function setState(s) { state = s; tState = 0; stage.dataset.state = s; if (s === 'title') stage.dataset.cursor = 'Dive in'; else delete stage.dataset.cursor; }
  function lockPage(lock) {
    document.documentElement.classList.toggle('wr-playing', lock);
    dispatchEvent(new CustomEvent('wk-scroll', { detail: lock ? 'stop' : 'start' }));
    if (lock) window.scrollTo({ top: stage.getBoundingClientRect().top + scrollY, behavior: 'auto' });
  }
  function showAct(n) {
    el.actName.textContent = ACTS[n][0]; el.task.textContent = ACTS[n][1]; lastTask = ACTS[n][1];
    el.steps.forEach((li, i) => { li.classList.toggle('done', i + 1 < n); li.classList.toggle('on', i + 1 === n); });
  }
  const setTask = (text) => { if (text !== lastTask) { lastTask = text; el.task.textContent = text; el.task.classList.remove('new'); void el.task.offsetWidth; el.task.classList.add('new'); } };
  function startRound(fresh) {
    sim = createSim(undefined, { ...(coarse ? { gripR: 0.22 } : {}), ...TEST });
    bot = AUTO ? createBot({ ...AUTO, seed: (Math.random() * 1e6) | 0 }) : null;
    played++; coilsShown = 0; wide = 0; jaw = 0; dark = 0; thrash = 0.3; strainShown = 0; wasOn = false; handsOn = [0, 1]; stanCoil = 0; slide = 0; bagFill = 0; helped = 0; ledgeT = -1; under = 0; lean = 0; lastAct = 1; marlin.dunk = 0; stan.dunk = 0;
    G.set(sim.s.gx, sim.s.gy, PZ);
    el.won.hidden = true; el.lost.hidden = true; el.title.classList.add('gone'); el.hud.hidden = false; el.tip.hidden = true;
    showAct(1); talkReset(); sfx.bed(null);
    lockPage(true);
    if (!fresh) flash = 1;
    setState('play'); cue('target', true);
  }
  function toTitle() {
    flash = 0.8; lockPage(false); setState('title'); sim = null; wide = 0; jaw = 0; dark = 0; coilsShown = 0; stanCoil = 0; under = 0; marlin.dunk = 0; stan.dunk = 0;
    talkReset(); sfx.bed(null); sfx.under(0);
    el.won.hidden = true; el.lost.hidden = true; el.hud.hidden = true; el.tip.hidden = true; el.title.classList.remove('gone');
  }
  function finish(wonIt) {
    const s = sim.s, secs = Math.round(s.t);
    el.hud.hidden = true; el.tip.hidden = true;
    const set = (root, key, v) => { const n = root.querySelector(`[data-wr-${key}]`); if (n) n.textContent = v; };
    if (wonIt) {
      const rank = s.slips === 0 ? 'Steady as Marlin' : s.slips <= 2 ? 'Stan’s right hand' : s.slips <= 5 ? 'Wet but unbowed' : 'Held on by the moustache';
      set(el.won, 'len', fmtLen(s.lengthIn)); set(el.won, 'time', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`); set(el.won, 'slips', s.slips === 0 ? 'Never' : s.slips === 1 ? 'Once' : `${s.slips} times`); set(el.won, 'rank', rank);
    } else set(el.lost, 'how', ['', 'He had you before the noose was on.', 'He had you wrapped up in the deep water.', 'The coils won. He had you wrapped up with ' + (s.coilsLeft === 1 ? 'one coil' : s.coilsLeft + ' coils') + ' to go.', 'He had you wrapped up with the bag already open.'][s.act]);
  }
  // The way in: either button, or a click anywhere on the scene while the title is up.
  const begin = () => { if (state !== 'title') return; sfx.init(); startRound(true); };
  stage.querySelectorAll('[data-wr-start]').forEach((b) => listen(b, 'click', (e) => { e.stopPropagation(); begin(); }));
  listen(stage, 'click', (e) => { if (state === 'title' && !e.target.closest('a, button, input, label')) begin(); });
  const playBtn = $('[data-wr-play]');
  stage.querySelectorAll('[data-wr-again]').forEach((b) => listen(b, 'click', () => { sfx.init(); startRound(false); }));
  stage.querySelectorAll('[data-wr-leave]').forEach((b) => listen(b, 'click', () => { toTitle(); }));
  listen(el.quit, 'click', toTitle);

  // The present for a win: the calendar. A demo of the sign-up step: nothing is sent and no address is kept.
  const gift = $('[data-wr-gift]');
  if (gift) listen(gift, 'submit', (e) => {
    e.preventDefault();
    const msg = gift.querySelector('[data-wr-gift-msg]');
    if (!gift.email.checkValidity()) { msg.textContent = 'Please enter a valid email address.'; gift.email.focus(); return; }
    gift.closest('[data-wr-won]').classList.add('sent'); gift.reset();
    const done = $('[data-wr-gift-done]'); if (done) done.focus({ preventScroll: true });
  });

  const setPtr = (e) => {
    const r = stage.getBoundingClientRect(); ptr.touch = e.pointerType === 'touch';
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top - (ptr.touch ? 58 : 0); ptr.has = true; ptr.byKeys = false; ptr.keys.clear();
  };
  listen(stage, 'pointermove', setPtr); listen(stage, 'pointerdown', (e) => { if (state === 'play' && !e.target.closest('button, a')) { setPtr(e); e.preventDefault(); } });
  listen(stage, 'pointerleave', (e) => { if (e.pointerType === 'mouse') ptr.has = false; });
  const KEYS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd' };
  listen(window, 'keydown', (e) => {
    if (e.key === 'Escape' && state !== 'title') { toTitle(); return; }
    if (state !== 'play') return;
    const k = KEYS[e.key]; if (k) { ptr.keys.add(k); ptr.has = true; ptr.byKeys = true; e.preventDefault(); }
  });
  listen(window, 'keyup', (e) => { const k = KEYS[e.key]; if (k) ptr.keys.delete(k); });

  const toScreen = (v, out) => { ndc.copy(v).project(camera); out.x = (ndc.x * 0.5 + 0.5) * W; out.y = (-ndc.y * 0.5 + 0.5) * Ht; return out; };
  const scr = { x: 0, y: 0 }, scr2 = { x: 0, y: 0 };
  function pointerWorld() {   // where the pointer is on the sheet of air in front of Marlin
    ndc2.set(ptr.x / W * 2 - 1, -(ptr.y / Ht) * 2 + 1); ray.setFromCamera(ndc2, camera);
    const o = ray.ray.origin, d = ray.ray.direction, t = (PZ - o.z) / d.z;
    ptr.wx = clamp(o.x + d.x * t, -1.6, 1.6); ptr.wy = clamp(o.y + d.y * t, -0.1, 1.5);
  }
  const dunk = (man, secs = 1.1) => { man.dunk = Math.max(man.dunk, secs); };

  function onEvents(evs) {
    const s = sim.s;
    for (const { e, d } of evs) {
      if (e === 'act') { showAct(d); lastAct = d; }
      else if (e === 'noosed') {      // 0:07 "Got him! But I'll have to hold on tight." And at once he drags them off the ledge.
        sfx.grab(); sfx.splash(1.1); kick += 0.6; splash(G.x, 0.04, G.z, 30, 1.2); cue('gothim', true); cue('ledge'); sfx.bed('catch'); ledgeT = 1.05; toast('The noose is on. Hold on!');
        if (navigator.vibrate) navigator.vibrate(20);
      } else if (e === 'grab') {
        if (s.act > 1) { sfx.grab(); kick += 0.3; el.ring.classList.remove('warn'); if (G.y < 0.3) splash(G.x, 0.02, G.z, 10, 0.6); toast('Got him again', 1.4); if (navigator.vibrate) navigator.vibrate(15); }
      } else if (e === 'slip') {
        sfx.slip(); sfx.splash(0.9); kick += 0.6; splash(G.x, Math.max(0.05, G.y * 0.4), G.z, 22, 1); el.ring.classList.remove('warn');
        if (s.act === 2) { dunk(marlin); toast('He slipped free, and Marlin goes under'); cue(['advantage', 'avoid', 'strength'].find((n) => !talk.used.has(n)) || 'avoid'); }
        else { toast(s.beat === 'bag' ? 'He slipped free, and some of him is out of the bag again' : 'He slipped free'); cue('blood'); }
        if (navigator.vibrate) navigator.vibrate(40);
      } else if (e === 'tele') { sfx.hiss(); el.ring.classList.add('warn'); }
      else if (e === 'yank') { sfx.whoosh(); el.ring.classList.remove('warn'); kick += 0.25; thrash = 1; }
      else if (e === 'lurch') { kick += 0.18; thrash = 1; }
      else if (e === 'coil') { sfx.coil(); kick += 0.4; el.coilBox.classList.remove('pop'); void el.coilBox.offsetWidth; el.coilBox.classList.add('pop'); if (navigator.vibrate) navigator.vibrate([30, 40, 30]); }
      else if (e === 'dive') { sfx.splash(1); splash(G.x, 0.03, G.z, 26, 1.1); toast('He’s gone under. Watch the water'); }
      else if (e === 'surface') { sfx.splash(0.8); splash(s.gx, 0.03, PZ, 20, 0.9); }
      else if (e === 'stanUnder') {   // 0:52 the coil over Stan's head: "The greatest danger now is in drowning or suffocation."
        sfx.coil(); sfx.splash(1.1); kick += 0.6; dunk(stan, 0.9); splash(sBase.x, 0.05, sBase.z, 30, 1.2); cue('danger', true); setTask('Pull the coil off Stan’s head'); toast('He’s got a coil over Stan');
      } else if (e === 'stanFree') { sfx.pop(); splash(sBase.x, 0.2, sBase.z + 0.2, 24, 1.1); kick += 0.3; setTask(ACTS[2][1]); toast('Stan is free'); cue('wraps'); sfx.bed('deep'); }
      else if (e === 'gotMarlin') {   // 1:35 "He's got Marlin."
        sfx.coil(); sfx.splash(1.3); kick += 0.9; dunk(marlin, 1.5); splash(mBase.x, 0.05, 0.1, 40, 1.4); cue('gotmarlin', true); sfx.bed('coils'); if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
      } else if (e === 'pullNow') { cue('pull', true); toast('Stay on the ring to pull a coil off'); }
      else if (e === 'coiloff') {
        sfx.pop(); sfx.splash(0.8); kick += 0.45; splash(ringW.x, Math.max(0.05, ringW.y), ringW.z, 22, 1);
        toast(d === 0 ? 'The last coil is off!' : d === 1 ? 'One coil to go' : `${d} coils to go`);
        if (d === 2) { cue('shallows'); sfx.bed('haul'); } else if (d === 1) cue('crush');
      } else if (e === 'bagNow') { cue('nonetoosoon', true); cue('bagnow'); sfx.bed('bag'); toast('On his feet, in the shallows'); }
      else if (e === 'secondWind') { cue('wind', true); toast('He’s caught his second wind!'); kick += 0.5; }
      else if (e === 'headNow') { cue('headin', true); setTask('Now the head: carry it to the bag'); toast('Only the head is left'); }
      else if (e === 'won') { finish(true); setState('won'); cue('gotit', true); sfx.pop(); splash(mouth.x, mouth.y, mouth.z, 26, 1); kick += 0.5; if (!sfx.film) sfx.win(); }
      else if (e === 'lost') { finish(false); setState('lost'); cue('teeth', true); sfx.lose(); }
    }
  }

  /* ------------------------------------------------------------------ sizes */
  let W = 2, Ht = 2;
  function resize() {
    const r = stage.getBoundingClientRect(); W = Math.max(2, r.width); Ht = Math.max(2, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
    renderer.setPixelRatio(1); renderer.setSize(Math.round(W * dpr), Math.round(Ht * dpr), false); rt.setSize(Math.round(W * dpr), Math.round(Ht * dpr));
    film.uniforms.uRes.value.set(W * dpr, Ht * dpr);
    camera.aspect = W / Ht;
  }
  const sizeWatch = new ResizeObserver(resize); sizeWatch.observe(stage); resize();
  const viewWatch = new IntersectionObserver(([x]) => { visible = x.isIntersecting; }, { threshold: 0.02 }); viewWatch.observe(stage);
  life.stops.push(() => { sizeWatch.disconnect(); viewWatch.disconnect(); });

  /* ------------------------------------------------------------------ one frame */
  let last = performance.now(), timeScale = 1;
  if (AUTO) window.__wr = { speed: (v) => { timeScale = v; }, where: () => [state, +tState.toFixed(2), sim && sim.s.act, sim && sim.s.beat, sim && +sim.s.p.toFixed(2), sim && +sim.s.sq.toFixed(2)] };   // for checking a moment by eye
  if (AUTO) life.stops.push(() => { delete window.__wr; });
  function frame(nowMs) {
    if (!life.alive) return;
    life.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (nowMs - last) / 1000) * timeScale; last = nowMs;
    if (!visible || document.hidden || dt <= 0) return;
    clock += dt; tState += dt;
    const playing = state === 'play';

    // --- rules
    if (playing) {
      if (bot) { const p = bot(dt, sim); ptr.wx = p[0]; ptr.wy = p[1]; ptr.has = AUTO.speed > 0 && !(QUIT && sim.s.act >= QUIT); }
      else if (ptr.byKeys) { const v = 1.7 * dt; if (ptr.keys.has('l')) ptr.wx -= v; if (ptr.keys.has('r')) ptr.wx += v; if (ptr.keys.has('u')) ptr.wy += v; if (ptr.keys.has('d')) ptr.wy -= v; ptr.wx = clamp(ptr.wx, -1.4, 1.4); ptr.wy = clamp(ptr.wy, 0, 1.3); }
      else if (ptr.has) pointerWorld();
      onEvents(sim.step(dt, ptr.wx, ptr.wy, ptr.has));
    }
    const s = sim ? sim.s : null, act = state === 'title' ? 0 : s.act, beat = s ? s.beat : '';
    const held = playing && (s.mode === 'held' || s.mode === 'carry'), task = playing && s.mode === 'task', rescue = playing && beat === 'rescue', coilsAct = state !== 'title' && act === 3 && state !== 'lost';
    const sq = s ? s.sq : 0, alarm = state === 'lost' ? 1 : sstep(0.3, 0.92, sq);
    const onRing = playing && ptr.has && Math.hypot(ptr.wx - s.gx, ptr.wy - s.gy) <= sim.K.gripR * 1.1;
    if (s) ringW.set(s.gx, s.gy, PZ);
    if (ledgeT > 0) { ledgeT -= dt; if (ledgeT <= 0) { dunk(marlin, 1.0); dunk(stan, 1.2); sfx.splash(1.3); splash(mBase.x, 0.05, 0.2, 44, 1.5); splash(sBase.x, 0.05, sBase.z, 30, 1.2); kick += 0.9; toast('Off the ledge, into deep water'); } }

    // --- how deep everyone stands, and where
    let mDepth = 0.26, sDepth = 0.22, sx = 1.5, sz = -0.5, coilsT = 0, baseT = -0.13, wideT = 0, leanT = 0;
    if (state === 'lost') { mDepth = -0.1; sDepth = -0.1; sx = 1.15; sz = -0.45; coilsT = 7.6; baseT = -0.13; wideT = 1; }
    else if (act === 2) { mDepth = -0.5; sDepth = rescue ? -0.5 : -0.47; sx = rescue ? s.gx : 0.86; sz = rescue ? 0.14 : -0.1; coilsT = 0.5 + sq * 2.4; baseT = 0.17; wideT = 0.32; }
    else if (act === 3) { sDepth = -0.04; helped = damp(helped, s.coilsLeft < sim.K.coils ? 1 : 0, 2.5, dt); sx = lerp(1.22, 0.6, helped); sz = lerp(-0.22, -0.02, helped); coilsT = Math.max(0.3, s.coilsLeft - s.q * 0.3); baseT = 0.1; wideT = 0.15; leanT = beat === 'topple' ? 0.85 : lerp(0.25, 0.72, s.coilsLeft / sim.K.coils); }
    else if (act === 4) { mDepth = 0; sDepth = 0; sx = 1.04; sz = 0.04; coilsT = 0.2; baseT = -0.13; }
    coilsShown = damp(coilsShown, coilsT, state === 'lost' ? 2.4 : 3.2, dt); coilBase = damp(coilBase, baseT, 2.5, dt); wide = damp(wide, wideT, 2.6, dt); lean = damp(lean, leanT, 3, dt);
    loosen = damp(loosen, coilsAct && onRing ? 0.35 + s.q * 0.65 : 0, 6, dt); stanCoil = damp(stanCoil, rescue ? 1.25 : 0, rescue ? 5 : 3.5, dt);
    tight = 0.5 + 0.5 * Math.sin(clock * (3 + sq * 5)); pulseT = clock; pulseAmp = damp(pulseAmp, playing ? 0.025 + sq * 0.05 : 0.012, 3, dt);
    thrash = damp(thrash, held ? 0.75 : playing ? 0.4 : 0.15, 2, dt);
    for (const man of [marlin, stan]) { if (man.dunk > 0) man.dunk -= dt; }
    const dip = (man, len) => (man.dunk > 0 ? Math.sin(clamp(1 - man.dunk / len, 0, 1) * Math.PI) ** 0.7 : 0);
    const mDip = dip(marlin, 1.5), sDip = dip(stan, 1.2);
    marlin.depth = damp(marlin.depth, mDepth, 1.9, dt); stan.depth = damp(stan.depth, sDepth, 1.9, dt);
    under = damp(under, mDip > 0.35 ? 1 : 0, mDip > 0.35 ? 12 : 5, dt); sfx.under(under);

    // --- the snake's neck, and which way the head points
    if (playing) {
      const shake = s.tele > 0 ? 0.012 : 0;
      if (task) {          // both hands are busy with a coil: the head is loose by Marlin's shoulder, looking for something to bite
        marlin.head.getWorldPosition(tmp); tmp.x += (rescue ? -0.3 : 0.26) + Math.sin(clock * 1.9) * 0.05; tmp.y = Math.max(0.14, tmp.y + (rescue ? -0.12 : 0.02) + Math.sin(clock * 2.6) * 0.05); tmp.z = PZ - 0.04;
        G.lerp(tmp, 1 - Math.exp(-4 * dt));
        hdT.set(rescue ? 0.3 : -0.75, 0.75, 0.35).addScaledVector(tmp2.set(noise(clock * 2.2), noise(clock * 1.7 + 3), 0), 0.5);
      } else {
        G.lerp(tmp.set(s.nx + Math.sin(clock * 61) * shake, s.ny + Math.cos(clock * 53) * shake, PZ + noise(clock * 0.9) * 0.05), 1 - Math.exp(-(act === 1 ? 30 : 22) * dt));
        hdT.set(Math.sin(clock * 1.3) * 0.25 + s.vx * 0.55, 0.9 + s.vy * 0.5, 0.38);
        if (act === 1) hdT.set(heading * 0.95 + s.vx, 0.4, 0.2);
        if (held) hdT.x += noise(clock * 2.3) * 0.9, hdT.z += noise(clock * 1.9 + 7) * 0.45;
        if (s.tele > 0) hdT.addScaledVector(tmp.set(s.ydx, s.ydy, 0), -0.9);
        if (s.yank > 0) hdT.addScaledVector(tmp.set(s.ydx, s.ydy, 0), 1.6);
        if (s.mode === 'dive') hdT.set(s.diveX - s.fromX, s.dive < 0.9 ? -1.4 : 1.4, 0.1);
        if (beat === 'head') hdT.set(0.75, 0.3 - s.q * 1.3, 0.2);
      }
      if (Math.abs(s.vx) > 0.15) heading = damp(heading, Math.sign(s.vx), 3, dt);
    } else if (state === 'won') { G.lerp(tmp.copy(mouth).add(tmp2.set(0, -0.12, 0)), 1 - Math.exp(-7 * dt)); hdT.set(0.3, -1, 0); }
    else if (state === 'lost') {
      const rise = sstep(0, 1.2, tState), lunge = sstep(1.65, 2.5, tState);
      tmp.set(mBase.x - 0.5, 1.22, 0.5); tmp2.copy(camPos).addScaledVector(tmp3.copy(camLook).sub(camPos).normalize(), 0.42);
      G.lerp(tmp, rise * 0.12); if (lunge > 0) G.lerpVectors(tmp, tmp2, lunge * lunge);
      hdT.copy(camPos).sub(G).normalize().multiplyScalar(1.4).add(tmp.set(0, 0.5 * (1 - sstep(0.6, 1.6, tState)), 0));
      jaw = damp(jaw, tState > 1.3 ? 1.15 : 0.1, 6, dt);
    }
    hd.lerp(hdT.normalize(), 1 - Math.exp(-(state === 'lost' ? 5 : 9) * dt)).normalize();

    // --- Marlin
    if (state === 'title') handT.set(-0.1 + Math.sin(clock * 0.5) * 0.25, 0.3, PZ);
    else if (playing) { if (held) handT.copy(G); else if (task && onRing) handT.copy(ringW); else if (ptr.has) handT.set(ptr.wx, ptr.wy, PZ); else if (act === 1) handT.lerp(tmp.set(lerp(mBase.x, G.x, 0.6), 0.34, PZ), 1 - Math.exp(-3 * dt)); else handT.lerp(tmp.set(mBase.x + 0.1, 0.4, 0.3), 1 - Math.exp(-4 * dt)); }
    else if (state === 'won') handT.copy(mouth).add(tmp.set(-0.16, 0.02, 0));
    let mx;
    if (act <= 1) mx = -0.98 + clamp((handT.x + 0.2) * 0.42, -0.25, 0.5);        // 0:00 he stands off with the pole
    else if (coilsAct || state === 'lost') mx = mBase.x;
    else if (rescue) mx = 0.02;
    else mx = clamp(handT.x * 0.42 - Math.sign(handT.x || 1) * 0.1, -0.5, 0.5);
    if (!coilsAct) mBase.x = damp(mBase.x, state === 'lost' ? mBase.x : mx, act <= 1 ? 2.5 : 5.5, dt);
    const reachX = handT.x - mBase.x;
    marlin.body.rotation.z = damp(marlin.body.rotation.z, state === 'lost' ? Math.sin(clock * 9) * 0.03 : coilsAct ? clamp(s.vx * 0.22, -0.4, 0.4) : clamp(-reachX * (act <= 1 ? 0.18 : 0.42), -0.3, 0.3), 6, dt);
    marlin.body.rotation.x = damp(marlin.body.rotation.x, state === 'lost' ? -0.05 : coilsAct ? -lean : 0.1 + clamp((0.55 - handT.y) * 0.4, -0.12, 0.32) + mDip * 0.5, 6, dt);
    if (coilsAct) {      // he is thrown about by the coils: his body goes where the ring on the top coil goes
      tmp.set(0, coilBase + HEL.pitch * coilsShown, 0.2).applyEuler(marlin.body.rotation);
      mBase.x = damp(mBase.x, s.gx - tmp.x, 9, dt); marlin.depth = damp(marlin.depth, s.gy - tmp.y - 0.02, 5, dt);
    }
    marlin.root.position.set(mBase.x, marlin.depth + Math.sin(clock * 1.7) * 0.012 - mDip * (act === 3 ? 0.45 : 0.62) + clamp(handT.y - 0.98, 0, 0.14) * (held ? 1 : 0), 0);
    const squash = 1 - alarm * 0.07 * (0.6 + 0.4 * tight); marlin.torso.scale.set(squash, 1, 0.66 * squash);
    marlin.root.updateMatrixWorld(true);

    // --- Stan
    sBase.x = damp(sBase.x, sx + (act === 2 && !rescue ? noise(clock * 0.8) * 0.12 : 0), rescue ? 9 : 2.6, dt); sBase.z = damp(sBase.z, sz, 2.6, dt);
    const sRescueY = rescue ? s.gy - 0.86 : stan.depth;
    stan.root.position.set(sBase.x + noise(clock * 2.6) * 0.035 * thrash, lerp(stan.depth, sRescueY, sstep(0, 1, stanCoil)) + Math.sin(clock * 1.5 + 2) * 0.012 - sDip * 0.6, sBase.z + noise(clock * 2.1 + 4) * 0.03 * thrash);
    stan.root.rotation.y = damp(stan.root.rotation.y, act === 4 || state === 'won' ? -0.95 : act === 3 ? -0.7 : -0.5, 3, dt);
    const haul = act === 3 && helped < 0.5 && state === 'play';
    stan.body.rotation.z = noise(clock * 2.4 + 9) * 0.1 * thrash; stan.body.rotation.x = damp(stan.body.rotation.x, haul ? -0.22 + Math.sin(clock * 3.4) * 0.1 : 0.12 + thrash * 0.08, 5, dt);
    stan.root.updateMatrixWorld(true);
    stan.head.getWorldPosition(stanHead);
    stanHand.set(-0.02, 0.2, 0.36); stan.body.localToWorld(stanHand); stanHand.y = Math.max(stanHand.y, 0.06) + Math.sin(clock * 6.2) * 0.035 * thrash;
    mouth.set(BAG.x, BAG.y, PZ - 0.03);

    // --- his whole length
    let total, key, taper = 1;
    if (state === 'title') { attractU += dt * 0.62; total = rawSwim(clock); key = 'swim'; }
    else if (act === 1 && state !== 'lost') { total = rawFree(G, hd, heading, clock); key = 'free'; }
    else if ((act === 4 && state !== 'lost') || state === 'won') { bagFill = damp(bagFill, state === 'won' ? 1 : s.p, 4, dt); slide += Math.max(0, s.p - (frame.lastP || 0)) * 5.2; total = rawBag(G, hd, mouth, bagFill, clock); key = 'bag'; taper = 0; }
    else { total = rawWrestle(G, hd, { coils: Math.max(0.02, coilsShown), base: coilBase, pitch: HEL.pitch * (1 - wide * 0.14 * (state === 'lost' ? 1 : 0)), tight: tight * alarm, wide, loosen, S: stanHand, thrash, time: clock, stanCoil, stanHead }); key = stanCoil > 0.03 ? 'stan' : 'wrestle'; }
    frame.lastP = s ? s.p : 0;
    if (key !== lineKey) { lineKey = key; lineFrom.set(line); lineMix = 0; }
    lineMix = Math.min(1, lineMix + dt / 0.55); lineLen = damp(lineLen, total, 8, dt);
    if (lineMix >= 1) line.set(lineT); else { const m = lineMix * lineMix * (3 - 2 * lineMix); for (let i = 0; i < line.length; i++) line[i] = lineFrom[i] + (lineT[i] - lineFrom[i]) * m; }
    skinTube(line, lineLen, taper, slide);
    const gone = state === 'won' && tState > 0.5;
    snakeBody.visible = !gone; snakeHead.visible = !gone;
    headPos.set(line[0], line[1], line[2]);
    if (key === 'swim') { tmp.set(line[0] - line[12], line[1] - line[13] + 0.03, line[2] - line[14]).normalize(); hd.lerp(tmp, 0.3).normalize(); }
    const up = dorsal(hd, tmp), right = tmp2.crossVectors(up, hd).normalize(); up.crossVectors(hd, right).normalize();
    snakeHead.matrixAutoUpdate = false; snakeHead.matrix.makeBasis(right, up, hd).scale(tmp3.set(HEAD_SCALE, HEAD_SCALE, HEAD_SCALE)).setPosition(headPos); snakeHead.matrixWorldNeedsUpdate = true;
    const flick = Math.max(0, Math.sin(clock * 2.1) - 0.72) * 3.6 * (0.6 + 0.4 * Math.sin(clock * 34));
    tongue.scale.z = state === 'lost' ? 1 : flick; tongue.visible = tongue.scale.z > 0.02;
    const open = state === 'lost' ? jaw : (s && s.tele > 0 ? 0.4 : 0) + (s && s.yank > 0 ? 0.3 : 0) + (task ? 0.25 + 0.25 * Math.max(0, Math.sin(clock * 3.1)) : 0);
    lowerJaw.rotation.x = damp(lowerJaw.rotation.x, open, 12, dt); upperJaw.rotation.x = -lowerJaw.rotation.x * 0.45;

    // --- the gear
    const poleOn = act <= 1 && state !== 'lost';
    pole.visible = poleOn; noose.visible = state !== 'title' ? !gone : true;
    chest.set(0, 0.4, 0.2); marlin.body.localToWorld(chest);
    if (poleOn) {        // 0:00 the catch pole: hands on the shaft, the noose at the far end, where the pointer is
      tmp.copy(handT).sub(chest); const reach = tmp.length(); tmp.normalize();
      pole.position.copy(handT); pole.quaternion.setFromUnitVectors(Y, tmp2.copy(tmp).negate()); pole.scale.set(1, Math.max(1.5, reach + 0.25), 1);
      noose.position.copy(handT).addScaledVector(tmp, 0.07); noose.position.y -= 0.03; noose.quaternion.setFromUnitVectors(V3(0, 0, 1), tmp2.set(tmp.x * 0.3, 0.95, 0.1).normalize()); noose.scale.setScalar(1);
    } else {             // the noose stays on his neck for the whole fight, the rope leads to Stan
      noose.position.copy(G).addScaledVector(hd, -0.03); noose.quaternion.setFromUnitVectors(V3(0, 0, 1), hd); noose.scale.setScalar(0.62);
    }
    rope.visible = !gone && state !== 'lost';
    stan.body.localToWorld(tmp3.set(0.12, 0.3, 0.3));
    if (act === 2 && state === 'play') { tmp3.y = -0.05; }                         // in the deep water nobody has the rope: it trails
    drawRope(poleOn ? tmp.copy(handT) : tmp.copy(G).addScaledVector(hd, -0.05), tmp3, haul ? 0.03 : act === 2 ? 0.25 : 0.14);
    const bagOpen = (act === 4 && state === 'play') ? 1 : 0, bagScale = 0.55 + 0.5 * bagFill, wr = 1 + Math.sin(clock * 9) * 0.05 * bagFill + Math.sin(clock * 13.7) * 0.04 * bagFill;
    if (act === 4 || state === 'won') { bag.position.copy(mouth); if (state === 'won') bag.position.y += Math.sin(clock * 5) * 0.015; }
    else { stan.body.localToWorld(tmp.set(0.3, 0.2, 0.1)); bag.position.lerp(tmp, 1 - Math.exp(-6 * dt)); }   // until then it hangs at his side
    bag.visible = state !== 'title' && (act >= 3 || state === 'won') && state !== 'lost';
    bagRim.scale.setScalar(damp(bagRim.scale.x, bagOpen ? 1 : state === 'won' ? 0.3 : 0.5, 6, dt));
    bagBody.position.set(0.02, -0.24 * bagScale - 0.02, 0); bagBody.scale.set(0.2 * bagScale * wr, 0.3 * bagScale, 0.18 * bagScale / wr);

    // --- arms
    const m0 = marlin.arms[0], m1 = marlin.arms[1];
    if (state === 'lost') { poseArm(marlin, m0, tmp.set(-0.22, 0.02, 0.06).applyMatrix4(marlin.body.matrixWorld)); poseArm(marlin, m1, tmp.set(0.22, 0.02, 0.06).applyMatrix4(marlin.body.matrixWorld)); }
    else if (poleOn) { tmp.copy(handT).sub(chest).normalize(); poseArm(marlin, m1, tmp2.copy(chest).addScaledVector(tmp, 0.4)); poseArm(marlin, m0, tmp2.copy(chest).addScaledVector(tmp, 0.08).add(tmp3.set(-0.1, -0.06, 0))); }
    else if (rescue) { poseArm(marlin, m0, G); poseArm(marlin, m1, handT); }                                    // 1:15 one hand keeps the head, the other is on the coil over Stan
    else if (held || state === 'won') {
      if (Math.abs(G.x - neckLow.x) > 0.05) handsOn = G.x < neckLow.x ? [0, 1] : [1, 0];
      poseArm(marlin, marlin.arms[handsOn[0]], G); poseArm(marlin, marlin.arms[handsOn[1]], key === 'bag' ? tmp.copy(G).add(tmp2.set(0.12, -0.1, 0)) : neckLow);
    } else { poseArm(marlin, m0, tmp.copy(handT).add(tmp2.set(-0.075, 0, 0))); poseArm(marlin, m1, tmp.copy(handT).add(tmp2.set(0.075, 0, 0))); }
    lookAt(marlin, state === 'lost' ? camPos : state === 'won' && tState > 2.4 ? camPos : coilsAct ? ringW : headPos, dt);
    marlin.brows.forEach((b, i) => { b.position.y = 0.051 + alarm * 0.016; b.rotation.z = (i ? 1 : -1) * (-0.14 + alarm * 0.3); });
    const effort = held || task ? 0.3 + strainShown * 0.5 : 0; marlin.mouth.scale.y = damp(marlin.mouth.scale.y, state === 'won' && tState > 2 ? 0.7 : 0.3 + Math.max(alarm, effort, mDip) * 0.9, 8, dt);
    // Stan: on the body, at his own neck, hauling the rope, on Marlin's coils, or holding the bag open
    const sA = stan.arms[0], sB = stan.arms[1];
    if (stanCoil > 0.4) { poseArm(stan, sA, tmp.copy(stanHead).add(tmp2.set(-0.14, 0.02, 0.1))); poseArm(stan, sB, tmp.copy(stanHead).add(tmp2.set(0.13, 0.05, 0.1))); }
    else if (act === 4 || state === 'won') { poseArm(stan, sA, tmp.copy(mouth).add(tmp2.set(0.02, 0, 0.14))); poseArm(stan, sB, tmp.copy(mouth).add(tmp2.set(0.14, 0.0, -0.06))); }
    else if (act === 3 && helped > 0.5 && state === 'play') { poseArm(stan, sA, tmp.copy(coilFront).add(tmp2.set(0.16, 0.0, 0.1))); poseArm(stan, sB, tmp.copy(coilFront).add(tmp2.set(0.2, -0.1, 0.02))); }
    else if (haul || act <= 1) { stan.body.localToWorld(tmp.set(0.1, 0.3 + (haul ? Math.sin(clock * 3.4) * 0.06 : 0), 0.3)); poseArm(stan, sA, tmp); stan.body.localToWorld(tmp.set(0.14, 0.24, 0.24)); poseArm(stan, sB, tmp); }
    else { tmp.copy(stanHand); poseArm(stan, sA, tmp.add(tmp2.set(-0.07, 0, 0.02))); poseArm(stan, sB, tmp.copy(stanHand).add(tmp2.set(0.09, -0.02, -0.03))); }
    lookAt(stan, state === 'title' || act === 1 ? headPos : state === 'won' && tState > 2.4 ? camPos : act === 4 ? mouth : tmp.copy(marlin.head.position).applyMatrix4(marlin.body.matrixWorld), dt);
    stan.mouth.scale.y = 0.3 + Math.max(state === 'won' ? 0.5 : alarm * 0.6, sDip, stanCoil > 0.4 ? 0.8 : 0);

    // --- water: rings where things move
    wakeT -= dt;
    if (wakeT <= 0) {
      wakeT = 0.16;
      const pickI = (Math.random() * SN) | 0, o = pickI * 6;
      if (Math.abs(line[o + 1]) < 0.07) ripple(line[o], line[o + 2], 0.35 + thrash * 0.5);
      if (Math.random() < 0.3) ripple(marlin.root.position.x + rnd(-0.2, 0.2), rnd(-0.1, 0.2), 0.5 + thrash * 0.4);
      if (Math.random() < 0.2) ripple(stan.root.position.x, stan.root.position.z + 0.15, 0.45);
      if ((held && Math.random() < 0.25) || (playing && s.yank > 0) || (task && Math.random() < 0.35)) splash(line[o], 0.02, line[o + 2], 3, 0.5 + thrash * 0.4);
      if (act === 2 && playing && Math.random() < 0.3) splash(mBase.x + rnd(-0.3, 0.3), 0.02, rnd(0, 0.4), 4, 0.7);     // deep water: all thrashing
    }
    if (playing) { heartT -= dt * (0.8 + sq * 1.6); if (sq > 0.5 && heartT <= 0) { heartT = 0.75; sfx.heart(sstep(0.5, 1, sq)); } }
    sfx.beat(sq, playing);
    stepDrops(dt);
    stepTalk(dt, !playing ? null : act === 2 && beat === 'hold' && s.p > 0.12 ? ['alone', 'solid', 'advantage', 'fighter', 'strength', 'avoid'] : act === 3 && beat === 'pull' ? ['pressure', 'balance', 'tremendous'] : act === 4 && s.p > 0.35 && beat === 'bag' ? ['enormous'] : null);
    if (tipT > 0) { tipT -= dt; if (tipT <= 0) el.tip.classList.remove('in'); }

    // --- camera: a man with a film camera, standing in the reeds. Wide for the pole, down at the waterline for the deep water.
    camK = damp(camK, state === 'title' ? 0 : 1, 2.4, dt); kick = damp(kick, 0, 5, dt);
    const portrait = camera.aspect < 1;
    if (state === 'title') { camPosT.set(1.25, 1.3, 7.1); camLookT.set(portrait ? 0.3 : -1.25, portrait ? -1.6 : 0.5, 0); }
    else if (act === 1) { camPosT.set(-0.2, 1.0, 5.5); camLookT.set(-0.2, 0.5, 0); }
    else if (act === 2) { camPosT.set(0.2, 0.46, 4.2); camLookT.set(0.25, 0.3, 0); }
    else if (act === 3) { camPosT.set(0.25, 0.72, 4.5); camLookT.set(0.3, 0.32, 0); }
    else { camPosT.set(0.3, 0.92, 4.7); camLookT.set(0.32, 0.45, 0); }
    if (state === 'lost') { camPosT.set(mBase.x, 1.0, 4.9); camLookT.set(mBase.x * 0.6, 0.56, 0); }
    camPos.lerp(camPosT, 1 - Math.exp(-1.8 * dt)); camLook.lerp(camLookT, 1 - Math.exp(-2.2 * dt));
    const fov = (portrait ? 2 * Math.atan(Math.tan(0.243) / camera.aspect) : 0.558) * 180 / Math.PI * lerp(1.12, 1 - sq * 0.06, camK) * (1 - kick * 0.02);
    if (Math.abs(camera.fov - fov) > 0.001) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const sway = reduce ? 0 : act === 2 ? 2.2 : 1;
    camera.position.set(camPos.x + noise(clock * 0.31) * 0.05 * sway, camPos.y + noise(clock * 0.27 + 3) * 0.03 * sway, camPos.z);
    camera.lookAt(tmp.set(camLook.x + (playing ? mBase.x * 0.15 : 0) + noise(clock * 0.9 + 5) * (0.012 + kick * 0.05) * sway, camLook.y + noise(clock * 1.1 + 8) * (0.01 + kick * 0.05) * sway, 0));

    // --- the film itself
    if (state === 'lost') dark = damp(dark, tState > 2.42 ? 1 : 0, 26, dt);
    flash = damp(flash, 0, 7, dt);
    film.uniforms.uTime.value = clock; waterMat.uniforms.uTime.value = clock;
    film.uniforms.uSqueeze.value = playing ? sstep(0.35, 1, sq) * (0.55 + 0.25 * Math.sin(clock * (4 + sq * 6))) : 0;
    film.uniforms.uDark.value = dark; film.uniforms.uFlash.value = flash; film.uniforms.uUnder.value = reduce ? under * 0.3 : under;
    clouds.forEach((c, i) => { c.position.x += dt * (0.6 + i * 0.08); if (c.position.x > 620) c.position.x = -620; });

    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(filmScene, filmCam);

    // --- screen furniture
    if (state === 'title' && playBtn) { toScreen(tmp.set(0.3, 0.62, 0.2), scr); playBtn.style.transform = `translate(${scr.x.toFixed(1)}px, ${clamp(scr.y, 150, Ht - 90).toFixed(1)}px)`; }
    if (playing) {
      el.fill.style.transform = `scaleX(${(rescue || beat === 'head' ? s.q : s.p).toFixed(4)})`;
      el.coils.forEach((c, i) => c.style.setProperty('--f', clamp(sq * 4 - i, 0, 1).toFixed(3)));
      el.coilBox.classList.toggle('hot', sq > 0.72);
      // the ring, the hand, and the stretch between them
      toScreen(ringW, scr); tmp.copy(ringW); tmp.x += sim.K.gripR; toScreen(tmp, scr2);
      const rpx = Math.hypot(scr2.x - scr.x, scr2.y - scr.y), hidden = s.mode === 'dive' || s.gy < 0.02 || (beat === 'topple');
      el.ring.style.transform = `translate(${scr.x.toFixed(1)}px, ${scr.y.toFixed(1)}px)`; el.ring.style.setProperty('--r', rpx.toFixed(1) + 'px');
      const on = held || (task && onRing);
      el.ring.classList.toggle('held', on); el.ring.classList.toggle('under', hidden); el.ring.classList.toggle('task', task); el.ring.style.setProperty('--q', task ? s.q.toFixed(3) : '0');
      if (on !== wasOn) { wasOn = on; el.ring.classList.remove('snap'); void el.ring.offsetWidth; el.ring.classList.add('snap'); }
      strainShown = held ? s.strain : 0; el.ring.style.setProperty('--strain', strainShown.toFixed(3));
      const showGoal = beat === 'head';
      el.goal.classList.toggle('on', showGoal);
      if (showGoal) { toScreen(mouth, scr2); el.goal.style.transform = `translate(${scr2.x.toFixed(1)}px, ${scr2.y.toFixed(1)}px)`; el.goal.style.setProperty('--r', (rpx * 0.85).toFixed(1) + 'px'); }
      let hx = ptr.x, hy = ptr.y; if (bot || ptr.byKeys) { toScreen(tmp.set(ptr.wx, ptr.wy, PZ), scr2); hx = scr2.x; hy = scr2.y; }
      el.hand.style.transform = `translate(${hx.toFixed(1)}px, ${hy.toFixed(1)}px)`; el.hand.classList.toggle('grip', on); el.hand.classList.toggle('off', !ptr.has);
      const far = held && Math.hypot(hx - scr.x, hy - scr.y) > rpx;
      el.band.classList.toggle('on', far);
      if (far) { el.band.setAttribute('x1', hx.toFixed(1)); el.band.setAttribute('y1', hy.toFixed(1)); el.band.setAttribute('x2', scr.x.toFixed(1)); el.band.setAttribute('y2', scr.y.toFixed(1)); el.band.style.setProperty('--strain', strainShown.toFixed(3)); }
    }

    // --- the endings
    if (state === 'won' && tState > 6.2 && el.won.hidden) { el.won.hidden = false; el.won.classList.remove('sent'); lockPage(false); const f = el.won.querySelector('input[type=email]'); if (f && !coarse) later(() => f.focus({ preventScroll: true }), 700); }
    if (state === 'lost' && tState > 2.42 && !frame.gulped) { frame.gulped = true; sfx.tapeStop(); sfx.gulp(); talk.name = ''; talk.queue = []; el.cap.classList.remove('in'); talk.shown = ''; }
    if (state === 'lost' && tState > 3.0 && el.lost.hidden) { el.lost.hidden = false; lockPage(false); }
    if (state !== 'lost') frame.gulped = false;
  }
  stage.classList.add('wr-ready'); stage.dataset.state = 'title'; stage.dataset.cursor = 'Dive in';
  if (AUTO) startRound(true);
  life.raf = requestAnimationFrame(frame);
}
