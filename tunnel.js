// Same parametric surface as the 12 rings in the Blender sequence.
const canvas = document.querySelector("#tunnel");
let render, releaseBuffer;
// Only resize the framebuffer at a viewport change, never as petals move.
let w, h;
// A bounded framebuffer prevents high-DPI displays from multiplying
// fill cost. Reduce it on the next wipe if this one missed several frames.
let pixels = navigator.hardwareConcurrency <= 4 ? 180000 : 320000;
let late = 0,
  previousDraw = 0;
function fit() {
  const density = Math.min(
    devicePixelRatio,
    Math.sqrt(pixels / (innerWidth * innerHeight)),
  );
  w = Math.round(innerWidth * density);
  h = Math.round(innerHeight * density);
}
fit();
let resizeTimer;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(fit, 120);
});
function createRenderer(gl) {
  const program = gl.createProgram();
  function shader(type, source) {
    const item = gl.createShader(type);
    gl.shaderSource(item, source);
    gl.compileShader(item);
    if (!gl.getShaderParameter(item, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(item));
    gl.attachShader(program, item);
  }
  shader(
    gl.VERTEX_SHADER,
    `
 attribute vec3 position;
 attribute vec3 color;
 uniform vec3 eye;
 uniform vec2 spin, pitch, roll;
 uniform vec2 focal;
 varying vec3 light;
 mat2 turn(vec2 v){return mat2(v.x,v.y,-v.y,v.x);}
 void main(){
   vec3 p=position-eye;
   p.xy=turn(spin)*p.xy;
   p.xz=turn(pitch)*p.xz;
   p.yz=turn(roll)*p.yz;
   gl_Position=vec4(p.xy*focal,-1.001*p.z-.03002,-p.z);
   light=color;
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `
 precision mediump float;
 varying vec3 light;
 void main(){
   gl_FragColor=vec4(light,1.);
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const srgb = (c) => 1.055 * c ** (1 / 2.4) - 0.055;
  const vertices = [],
    indices = [];
  const columns = 16,
    rows = 7,
    stride = columns + 1;
  for (let n = 0; n < 84; n++) {
    const ring = Math.floor(n / 7);
    for (let j = 0; j <= rows; j++) {
      const t = 1 - (1 - j / rows) ** 1.5;
      for (let i = 0; i <= columns; i++) {
        const u = (2 * i) / columns - 1;
        const a =
          (n * 2 * Math.PI) / 7 +
          ring * 0.47 +
          u * (0.3 + 0.59 * Math.sqrt(t)) +
          t * 0.27;
        const r =
          0.68 +
          1.35 * (1 - t) ** 2 +
          0.14 * u * u +
          0.09 * Math.cos(4 * u + t * 2 + n);
        const z =
          -ring * 0.79 +
          1.41 * t -
          0.6 * u * u +
          0.07 * Math.sin(u * 8 + n) +
          0.08 * Math.cos(n * 7);
        const l =
          (0.06 + 0.88 * t ** 3) *
          (0.69 + 0.31 * Math.cos(a * 2 + ring)) *
          (1 - 0.45 * u * u);
        const edge = t ** 24;
        const k = vertices.length / 6;
        vertices.push(
          r * Math.cos(a),
          r * Math.sin(a),
          z,
          srgb(l + 0.45 * edge),
          srgb(0.012 + l * l * 0.29 + 0.14 * edge),
          srgb(0.022 + l * 0.18 + 0.1 * edge),
        );
        if (i && j)
          indices.push(k - stride - 1, k - stride, k, k - stride - 1, k, k - 1);
      }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  for (const name of ["position", "color"]) {
    const slot = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(
      slot,
      3,
      gl.FLOAT,
      false,
      24,
      name === "color" ? 12 : 0,
    );
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array(indices),
    gl.STATIC_DRAW,
  );
  const eye = gl.getUniformLocation(program, "eye");
  const [spin, pitch, roll] = ["spin", "pitch", "roll"].map((name) =>
    gl.getUniformLocation(program, name),
  );
  const turn = (axis, angle) =>
    gl.uniform2f(axis, Math.cos(angle), Math.sin(angle));
  const focal = gl.getUniformLocation(program, "focal");
  return (t) => {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    const lens =
      2 * (34 / 36) * 1.85 * (540 / 720) * Math.min(h, (w * 1280) / 720);
    gl.uniform2f(focal, lens / w, lens / h);
    const depth = 4.6 - 13.4 * (t * t * (3 - 2 * t));
    gl.uniform3f(eye, 0.15 * Math.sin(t * 6), 0.12 * Math.cos(t * 7), depth);
    turn(spin, -1.9 * t);
    turn(pitch, 0.04 * Math.sin(t * 6));
    turn(roll, -0.034 * Math.cos(t * 6));
    // Skip rings behind the camera in both directions.
    const first =
      Math.max(0, Math.floor((-depth - 0.75) / 0.79)) * (indices.length / 12);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(
      gl.TRIANGLES,
      indices.length - first,
      gl.UNSIGNED_SHORT,
      first * 2,
    );
  };
}
function renderer() {
  const gl =
    canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    }) ||
    canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
  if (gl) {
    try {
      return createRenderer(gl);
    } catch (error) {
      console.warn(error);
    }
  }
  // The underlying flower and orbiting petals also work with GPU rendering disabled.
  return () => {
    canvas.hidden = true;
  };
}
canvas.addEventListener("webglcontextlost", (event) => event.preventDefault());
canvas.addEventListener("webglcontextrestored", () => {
  render = undefined;
});
export function warmTunnel() {
  render ??= renderer();
  render(0);
}
export function drawTunnel(seconds) {
  const start =
    seconds < 2.15
      ? 0
      : seconds >= 1319 / 60 && seconds < 1499 / 60
        ? 1319
        : seconds >= 4259 / 60 && seconds < 4439 / 60
          ? 4259
          : null;
  if (start === null) {
    if (!canvas.hidden) {
      canvas.hidden = true;
      // Release color and depth storage, retaining the compiled program.
      releaseBuffer = setTimeout(() => {
        if (canvas.hidden && render) {
          canvas.width = 1;
          canvas.height = 1;
        }
      }, 1000);
      previousDraw = 0;
      if (late >= 4 && pixels > 160000) {
        pixels = 160000;
        fit();
      }
      late = 0;
    }
    return;
  }
  const now = performance.now(),
    elapsed = now - previousDraw;
  if (previousDraw && elapsed > 26 && elapsed < 100) late++;
  previousDraw = now;
  const step = seconds * 60 - start;
  const fade = Math.max(
    0,
    Math.min(1, start === 0 ? (129 - step) / 25 : step / 40, (179 - step) / 64),
  );
  if (canvas.hidden) {
    clearTimeout(releaseBuffer);
    canvas.hidden = false;
  }
  canvas.style.opacity = fade * fade * (3 - 2 * fade);
  render ??= renderer();
  render(Math.max(0, (start === 1319 ? 179 - step : step) / 180));
}
