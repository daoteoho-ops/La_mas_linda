import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRESETS = [
  {
    zenith: new THREE.Color('#030510'),
    midSky: new THREE.Color('#0a102b'),
    horizon: new THREE.Color('#281c3f'),
    nebulaA: new THREE.Color('#8f38d4'),
    nebulaB: new THREE.Color('#2b65d9'),
    nebulaC: new THREE.Color('#42b7e6'),
    core: new THREE.Color('#ffd3ea')
  },
  {
    zenith: new THREE.Color('#030612'),
    midSky: new THREE.Color('#0d1630'),
    horizon: new THREE.Color('#302032'),
    nebulaA: new THREE.Color('#c45b7e'),
    nebulaB: new THREE.Color('#3a5ba8'),
    nebulaC: new THREE.Color('#e8a35a'),
    core: new THREE.Color('#fff0c9')
  },
  {
    zenith: new THREE.Color('#02050d'),
    midSky: new THREE.Color('#08152e'),
    horizon: new THREE.Color('#132844'),
    nebulaA: new THREE.Color('#2f59d6'),
    nebulaB: new THREE.Color('#1e86d9'),
    nebulaC: new THREE.Color('#5be0f5'),
    core: new THREE.Color('#d8f2ff')
  }
];

/**
 * Cielo nocturno del jardín basado directamente en cielo_estrellado_3d_v_a_l_ctea_y_nebulosas.html:
 * Vía Láctea procedural (FBM 5 octavas + carriles de polvo oscuro), 2 capas de estrellas,
 * luna con halo, meteoros ocasionales y transición automática entre paletas sin panel UI.
 */
export class GardenSky {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.radius = 160;
    this.isMobile = typeof window !== 'undefined' && window.innerWidth < 900;
    this.reducedMotion =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    this.celestialVault = new THREE.Group();
    this.celestialVault.rotation.z = THREE.MathUtils.degToRad(34);
    this.celestialVault.rotation.x = THREE.MathUtils.degToRad(-16);
    this.group.add(this.celestialVault);

    this.skyUniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 1.05 },
      uZenithColor: { value: PRESETS[0].zenith.clone() },
      uMidSkyColor: { value: PRESETS[0].midSky.clone() },
      uHorizonColor: { value: PRESETS[0].horizon.clone() },
      uNebulaA: { value: PRESETS[0].nebulaA.clone() },
      uNebulaB: { value: PRESETS[0].nebulaB.clone() },
      uNebulaC: { value: PRESETS[0].nebulaC.clone() },
      uCoreColor: { value: PRESETS[0].core.clone() }
    };

    const pr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.bgStarUniforms = { uTime: { value: 0 }, uPixelRatio: { value: pr } };
    this.heroUniforms = { uTime: { value: 0 }, uPixelRatio: { value: pr } };

    this.meteors = [];
    this.meteorTimer = 2.2;
    this._build();
  }

  _build() {
    this._buildSkyDome();
    this._buildBackgroundStars();
    this._buildHeroStars();
    this._buildMoon();
    this.scene.add(this.group);
  }

  _buildSkyDome() {
    const skyVertexShader = /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const skyFragmentShader = /* glsl */ `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      varying vec3 vWorldDir;

      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uZenithColor;
      uniform vec3 uMidSkyColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uNebulaA;
      uniform vec3 uNebulaB;
      uniform vec3 uNebulaC;
      uniform vec3 uCoreColor;

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise3D(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);

        float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

        float nx00 = mix(n000, n100, f.x);
        float nx10 = mix(n010, n110, f.x);
        float nx01 = mix(n001, n101, f.x);
        float nx11 = mix(n011, n111, f.x);

        float nxy0 = mix(nx00, nx10, f.y);
        float nxy1 = mix(nx01, nx11, f.y);
        return mix(nxy0, nxy1, f.z);
      }

      float fbm(vec3 p) {
        float value = 0.0;
        float amp = 0.5;
        mat3 rot = mat3(
          0.80,  0.60,  0.00,
         -0.60,  0.80,  0.00,
          0.00,  0.00,  1.00
        );
        for (int i = 0; i < 5; i++) {
          value += amp * noise3D(p);
          p = rot * p * 2.04 + vec3(11.3, 7.1, 5.7);
          amp *= 0.5;
        }
        return value;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, -0.25, 1.0);
        vec3 baseSky = mix(uMidSkyColor, uZenithColor, smoothstep(0.05, 0.85, elev));
        float horizonBand = pow(1.0 - clamp(abs(dir.y), 0.0, 1.0), 3.6);
        baseSky = mix(baseSky, uHorizonColor, horizonBand * 0.68);

        float bandDist = abs(dir.y);
        float galacticBand = exp(-bandDist * bandDist * 11.5);
        float wideBand = exp(-bandDist * bandDist * 3.8);

        vec3 p = dir * 3.2;
        float warp1 = fbm(p + vec3(0.0, 0.0, uTime * 0.006));
        float warp2 = fbm(p * 1.35 + vec3(warp1 * 1.4, -warp1 * 0.9, 2.3));
        float detail = fbm(p * 2.8 + vec3(warp2 * 1.1));

        float dustNoise = fbm(dir * 5.2 + vec3(warp1 * 1.8, 1.2, -0.7));
        float dustLane = smoothstep(0.42, 0.66, dustNoise) * exp(-bandDist * bandDist * 34.0);

        vec3 coreDir = normalize(vec3(0.68, 0.06, -0.73));
        float coreSpot = pow(max(dot(dir, coreDir), 0.0), 4.5);
        float coreGlow = coreSpot * galacticBand * (0.65 + 0.75 * warp2);

        float cloudMagenta = smoothstep(0.28, 0.78, warp1) * galacticBand;
        float cloudBlue = smoothstep(0.22, 0.74, fbm(dir * 2.6 + vec3(4.2, 1.5, -2.1))) * wideBand;
        float cloudCyan = smoothstep(0.46, 0.85, detail) * galacticBand * (0.4 + 0.6 * coreSpot);

        vec3 nebula = vec3(0.0);
        nebula += uNebulaB * cloudBlue * 0.52;
        nebula += uNebulaA * cloudMagenta * 0.78;
        nebula += uNebulaC * cloudCyan * 0.58;
        nebula += uCoreColor * coreGlow * 1.15;
        nebula *= (1.0 - dustLane * 0.74);

        float outerMist = smoothstep(0.42, 0.82, fbm(dir * 2.1 + vec3(-3.1, 2.7, 1.4)));
        nebula += mix(uNebulaB, uNebulaA, warp1) * outerMist * 0.14;

        vec3 finalColor = baseSky + nebula * uIntensity;
        finalColor = 1.0 - exp(-finalColor * 1.32);
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    const skyGeo = new THREE.SphereGeometry(this.radius, 56, 40);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      vertexShader: skyVertexShader,
      fragmentShader: skyFragmentShader,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    this.celestialVault.add(new THREE.Mesh(skyGeo, skyMat));
  }

  _buildBackgroundStars() {
    const rand = mulberry32(90210);
    const count = this.isMobile ? 3800 : 8500;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const starPalette = [
      new THREE.Color('#bfd8ff'),
      new THREE.Color('#e8f0ff'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#fff2d6'),
      new THREE.Color('#ffd9b3'),
      new THREE.Color('#e5c4ff')
    ];

    for (let i = 0; i < count; i++) {
      const inBand = rand() < 0.62;
      const theta = rand() * Math.PI * 2;
      let y;
      if (inBand) {
        const g = (rand() + rand() + rand() - 1.5) / 1.5;
        y = THREE.MathUtils.clamp(g * 0.42, -1, 1);
      } else {
        y = rand() * 2 - 1;
      }
      const rXZ = Math.sqrt(Math.max(0, 1 - y * y));
      const dist = this.radius * 0.94;

      positions[i * 3] = Math.cos(theta) * rXZ * dist;
      positions[i * 3 + 1] = y * dist;
      positions[i * 3 + 2] = Math.sin(theta) * rXZ * dist;

      const c = starPalette[Math.floor(rand() * starPalette.length)];
      const brightness = inBand ? 0.55 + rand() * 0.45 : 0.35 + rand() * 0.55;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;

      sizes[i] = 0.7 + Math.pow(rand(), 2.8) * 2.1;
      phases[i] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: this.bgStarUniforms,
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vAlpha = 0.72 + 0.28 * sin(uTime * (1.2 + fract(aPhase) * 2.2) + aPhase * 6.2831);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (190.0 / max(-mvPosition.z, 1.0));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float core = pow(smoothstep(0.5, 0.05, d), 1.8);
          gl_FragColor = vec4(vColor, core * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });

    this.celestialVault.add(new THREE.Points(geo, mat));
  }

  _buildHeroStars() {
    const rand = mulberry32(4177);
    const count = this.isMobile ? 420 : 920;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const heroPalette = [
      new THREE.Color('#9ec5ff'),
      new THREE.Color('#dbeafe'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffe9b8'),
      new THREE.Color('#ffcca3'),
      new THREE.Color('#ffc4d6')
    ];

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const y = rand() * 2 - 1;
      const rXZ = Math.sqrt(Math.max(0, 1 - y * y));
      const dist = this.radius * 0.92;

      positions[i * 3] = Math.cos(theta) * rXZ * dist;
      positions[i * 3 + 1] = y * dist;
      positions[i * 3 + 2] = Math.sin(theta) * rXZ * dist;

      const c = heroPalette[Math.floor(rand() * heroPalette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 3.0 + Math.pow(rand(), 3.2) * 7.8;
      phases[i] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: this.heroUniforms,
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vColor = aColor;
          vTwinkle = 0.78 + 0.22 * sin(uTime * (1.8 + fract(aPhase) * 2.5) + aPhase * 6.2831);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (195.0 / max(-mvPosition.z, 1.0));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float core = exp(-d * d * 55.0);
          float halo = exp(-d * d * 9.0) * 0.42;
          float spikeX = exp(-abs(uv.y) * 32.0) * exp(-abs(uv.x) * 6.5) * 0.35;
          float spikeY = exp(-abs(uv.x) * 32.0) * exp(-abs(uv.y) * 6.5) * 0.35;
          float intensity = (core + halo + spikeX + spikeY) * vTwinkle;
          vec3 col = mix(vColor, vec3(1.0), core * 0.65);
          gl_FragColor = vec4(col, clamp(intensity, 0.0, 1.0));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });

    this.celestialVault.add(new THREE.Points(geo, mat));
  }

  _buildMoon() {
    const moonPos = new THREE.Vector3(24, 38, -82);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xf2f6ff, fog: false })
    );
    moon.position.copy(moonPos);

    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128;
    haloCanvas.height = 128;
    const hctx = haloCanvas.getContext('2d');
    const g = hctx.createRadialGradient(64, 64, 8, 64, 64, 64);
    g.addColorStop(0, 'rgba(225, 236, 255, 0.5)');
    g.addColorStop(0.45, 'rgba(180, 205, 255, 0.16)');
    g.addColorStop(1, 'rgba(180, 205, 255, 0)');
    hctx.fillStyle = g;
    hctx.fillRect(0, 0, 128, 128);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(haloCanvas),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
      })
    );
    halo.position.copy(moonPos);
    halo.scale.set(22, 22, 1);

    const moonLight = new THREE.DirectionalLight(0xbcd0ff, 0.55);
    moonLight.position.set(12, 20, -35);

    this.group.add(moon, halo, moonLight);
  }

  _spawnMeteor() {
    const r = this.radius * 0.86;
    const startLon = Math.random() * Math.PI * 2;
    const startLat = THREE.MathUtils.degToRad(20 + Math.random() * 48);

    const start = new THREE.Vector3(
      r * Math.cos(startLat) * Math.cos(startLon),
      r * Math.sin(startLat),
      r * Math.cos(startLat) * Math.sin(startLon)
    );

    const tangent = new THREE.Vector3(
      -Math.sin(startLon) + (Math.random() - 0.5) * 0.4,
      -0.35 - Math.random() * 0.35,
      Math.cos(startLon) + (Math.random() - 0.5) * 0.4
    ).normalize();

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 1, 1, 0.55, 0.72, 1]), 3));

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });

    const line = new THREE.Line(geo, mat);
    this.group.add(line);

    this.meteors.push({
      line,
      start,
      dir: tangent,
      length: 14 + Math.random() * 12,
      progress: 0,
      duration: 0.8 + Math.random() * 0.5,
      travelDist: 55 + Math.random() * 25
    });
  }

  update(elapsed, dt = 0.016) {
    const step = Math.min(dt, 0.05);
    const autoSpeed = 1.0 + 0.25 * Math.sin(elapsed * 0.08);
    this.skyUniforms.uTime.value = elapsed * (0.4 + autoSpeed * 0.6);
    this.bgStarUniforms.uTime.value = elapsed * (0.3 + autoSpeed * 0.9);
    this.heroUniforms.uTime.value = elapsed * (0.3 + autoSpeed * 0.9);

    // Transición automática continua entre violet -> golden -> blue
    const cyclePeriod = 22;
    const total = PRESETS.length;
    const phase = (elapsed / cyclePeriod) % total;
    const idxA = Math.floor(phase);
    const idxB = (idxA + 1) % total;
    const frac = phase - idxA;
    const smooth = frac * frac * (3 - 2 * frac);

    const pA = PRESETS[idxA];
    const pB = PRESETS[idxB];

    this.skyUniforms.uZenithColor.value.copy(pA.zenith).lerp(pB.zenith, smooth);
    this.skyUniforms.uMidSkyColor.value.copy(pA.midSky).lerp(pB.midSky, smooth);
    this.skyUniforms.uHorizonColor.value.copy(pA.horizon).lerp(pB.horizon, smooth);
    this.skyUniforms.uNebulaA.value.copy(pA.nebulaA).lerp(pB.nebulaA, smooth);
    this.skyUniforms.uNebulaB.value.copy(pA.nebulaB).lerp(pB.nebulaB, smooth);
    this.skyUniforms.uNebulaC.value.copy(pA.nebulaC).lerp(pB.nebulaC, smooth);
    this.skyUniforms.uCoreColor.value.copy(pA.core).lerp(pB.core, smooth);
    this.skyUniforms.uIntensity.value = 1.05 + 0.2 * Math.sin(elapsed * 0.14);

    if (this.reducedMotion) return;

    this.celestialVault.rotation.y += step * 0.008 * autoSpeed;

    this.meteorTimer -= step;
    if (this.meteorTimer <= 0) {
      this._spawnMeteor();
      this.meteorTimer = 3.2 + Math.random() * 5.0;
    }

    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.progress += step / m.duration;
      if (m.progress >= 1) {
        this.group.remove(m.line);
        m.line.geometry.dispose();
        m.line.material.dispose();
        this.meteors.splice(i, 1);
        continue;
      }

      const headDist = m.progress * m.travelDist;
      const tailDist = Math.max(0, headDist - m.length);
      const head = m.start.clone().addScaledVector(m.dir, headDist);
      const tail = m.start.clone().addScaledVector(m.dir, tailDist);

      const posAttr = m.line.geometry.getAttribute('position');
      posAttr.setXYZ(0, head.x, head.y, head.z);
      posAttr.setXYZ(1, tail.x, tail.y, tail.z);
      posAttr.needsUpdate = true;

      m.line.material.opacity = Math.sin(m.progress * Math.PI) * 0.92;
    }
  }
}
