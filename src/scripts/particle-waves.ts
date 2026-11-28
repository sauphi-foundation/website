/** Tuning for the decorative hero, in CSS pixels and normalized wave coordinates. */
export const particleWaveConfig = {
  particleCount: 21600,
  particleSize: 1.4,
  waveAmplitude: 0.12,
  waveFrequency: 0.5,
  animationSpeed: 0.19,
  cameraPerspective: 50,
  particleBrightness: 0.63,
  glowIntensity: 0.48,
  parallaxIntensity: 0.025,
} as const;

const vertexShader = `
  attribute vec4 aParticle;
  uniform vec4 uWave;
  uniform vec4 uView;
  uniform float uSize;
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float x = aParticle.x;
    float z = aParticle.y;
    float layer = aParticle.z;
    float seed = aParticle.w;
    float time = uWave.x;
    float frequency = uWave.z;
    float phase = layer * 1.27;
    float height = sin((x * 2.65 + z * 2.1) * frequency + time + phase)
      + 0.49 * sin((x * 5.1 - z * 3.7) * frequency - time * 1.33 + phase)
      + 0.25 * cos((x * 8.3 + z * 5.6) * frequency + time * 0.71);
    float depth = 3.65 + z * 0.79 + layer * 0.28;
    float cameraX = sin(time * 0.37) * uWave.w;
    float cameraY = cos(time * 0.29) * uWave.w * 0.5;
    float y = z * 0.32 + layer * 0.49 - 0.62 + height * uWave.y + x * 0.12;
    gl_Position = vec4(
      (x - cameraX) * uView.x / uView.y,
      (y - cameraY) * uView.x,
      depth - 0.2,
      depth
    );
    gl_PointSize = clamp(uSize * uView.z * (3.65 / depth) * mix(0.72, 1.27, seed),
      1.0, uView.w);

    vec3 teal = vec3(0.05, 0.51, 0.63);
    vec3 cyan = vec3(0.38, 0.88, 0.98);
    vColor = mix(teal, cyan, clamp(layer * 0.24 + seed * 0.53, 0.0, 1.0));
    float shimmer = 0.89 + 0.11 * sin(time * 1.13 + x * 2.0 + z + seed * 6.28);
    float edge = 1.0 - smoothstep(0.88, 1.48, abs(z));
    vOpacity = mix(0.28, 0.93, seed) * shimmer * edge;
  }
`;

const fragmentShader = `
  precision mediump float;
  uniform vec2 uLight;
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float radius = length(gl_PointCoord - 0.5) * 2.0;
    float core = 1.0 - smoothstep(0.10, 0.58, radius);
    float glow = 1.0 - smoothstep(0.25, 1.0, radius);
    gl_FragColor = vec4(vColor, vOpacity * uLight.x * mix(core, glow, uLight.y));
  }
`;

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;

  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
    if (compiled) gl.attachShader(program, shader);
    gl.deleteShader(shader);
    if (!compiled) {
      gl.deleteProgram(program);
      return null;
    }
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;

  gl.deleteProgram(program);
  return null;
}

function createParticles(count: number) {
  const layers = 3;
  const columns = Math.ceil(Math.sqrt(count / layers * 2.6));
  const rows = Math.ceil(count / (layers * columns));
  const particles = new Float32Array(count * 4);

  for (let index = 0; index < count; index++) {
    const column = Math.floor(index / layers) % columns;
    const row = Math.floor(index / (layers * columns));
    const layer = index % layers;
    const offset = index * 4;
    particles[offset] = (column / (columns - 1) - 0.5) * 9 + layer * 0.023;
    particles[offset + 1] = (row / (rows - 1) - 0.5) * 2.95 + layer * 0.017;
    particles[offset + 2] = layer;
    particles[offset + 3] = Math.random();
  }

  // Shuffle once so a shorter draw still covers every wave surface evenly.
  for (let index = count - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    for (let field = 0; field < 4; field++) {
      const left = index * 4 + field;
      const right = other * 4 + field;
      const value = particles[left];
      particles[left] = particles[right];
      particles[right] = value;
    }
  }
  return particles;
}

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  const program = createProgram(gl);
  if (!program) return null;
  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }

  const config = particleWaveConfig;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, createParticles(config.particleCount), gl.STATIC_DRAW);
  if (gl.getError() !== gl.NO_ERROR) {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    return null;
  }
  const particle = gl.getAttribLocation(program, 'aParticle');
  gl.enableVertexAttribArray(particle);
  gl.vertexAttribPointer(particle, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const wave = gl.getUniformLocation(program, 'uWave');
  const view = gl.getUniformLocation(program, 'uView');
  const focalLength = 1 / Math.tan(config.cameraPerspective * Math.PI / 360);
  const maxPointSize = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
  gl.uniform1f(gl.getUniformLocation(program, 'uSize'), config.particleSize * 2);
  gl.uniform2f(gl.getUniformLocation(program, 'uLight'), config.particleBrightness, config.glowIntensity);

  return {
    resize(width: number, height: number, ratio: number) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4f(view, focalLength, width / height, ratio, maxPointSize);
    },
    draw(seconds: number, count: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(wave, seconds * config.animationSpeed, config.waveAmplitude,
        config.waveFrequency, config.parallaxIntensity);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export function mountParticleWaves(canvas: HTMLCanvasElement) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = canvas.closest('.hero') ?? canvas;
  let renderer: ReturnType<typeof createRenderer> = null;
  let visible = false;
  let contextLost = false;
  let frame = 0;
  let lastFrame = 0;
  let seconds = 0;
  let samples = 0;
  let sampleTime = 0;
  let quality = 1;
  let count = 0;
  let needsResize = true;
  let pixelRatio = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    samples = 0;
    sampleTime = 0;
  }

  function render(now: number) {
    if (!renderer) return;
    if (lastFrame) {
      const elapsed = now - lastFrame;
      seconds += Math.min(elapsed, 50) / 1000;
      samples++;
      sampleTime += elapsed;
      if (samples === 90) {
        const average = sampleTime / samples;
        const nextQuality = average > 20 ? Math.max(0.35, quality * 0.78)
          : average < 17.5 ? Math.min(1, quality + 0.08) : quality;
        needsResize ||= nextQuality !== quality;
        quality = nextQuality;
        samples = 0;
        sampleTime = 0;
      }
    }
    lastFrame = now;

    const ratio = Math.min(window.devicePixelRatio || 1, 1.65) * Math.sqrt(quality);
    if (needsResize || ratio !== pixelRatio) {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) {
        stop();
        return;
      }
      renderer.resize(width, height, ratio);
      const density = Math.min(1, Math.max(0.24, width * height / 600_000));
      count = Math.round(particleWaveConfig.particleCount * density * quality);
      needsResize = false;
      pixelRatio = ratio;
    }
    renderer.draw(seconds, count);
    canvas.dataset.state = 'active';
    frame = requestAnimationFrame(render);
  }

  function update() {
    if (motion.matches || contextLost) {
      stop();
      canvas.dataset.state = 'fallback';
      return;
    }
    if (!visible || document.hidden) {
      stop();
      return;
    }
    if (!renderer) {
      renderer = createRenderer(canvas);
      if (!renderer) {
        canvas.dataset.state = 'fallback';
        return;
      }
      needsResize = true;
    }
    if (!frame) frame = requestAnimationFrame(render);
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    contextLost = true;
    renderer = null;
    update();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    update();
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  intersection.observe(hero);
  const resize = new ResizeObserver(() => {
    needsResize = true;
    update();
  });
  resize.observe(canvas);
  motion.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide', (event) => {
    stop();
    if (event.persisted) return;
    intersection.disconnect();
    resize.disconnect();
    motion.removeEventListener('change', update);
    document.removeEventListener('visibilitychange', update);
    renderer?.dispose();
  });
  window.addEventListener('pageshow', update);
  update();
}
