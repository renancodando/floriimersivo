// Same parametric surface as the 12 rings in the Blender sequence.
const canvas = document.querySelector("#tunnel");
let render;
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
 uniform float time;
 uniform vec2 focal;
 varying vec3 light;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
   vec3 p=position-vec3(.15*sin(time*6.),.12*cos(time*7.),4.6-13.4*smoothstep(0.,1.,time));
   p.xy=turn(-1.9*time)*p.xy;
   p.xz=turn(.04*sin(time*6.))*p.xz;
   p.yz=turn(-.034*cos(time*6.))*p.yz;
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
   gl_FragColor=vec4(1.055*pow(light,vec3(1./2.4))-.055,1.);
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const vertices = [],
    indices = [];
  for (let n = 0; n < 84; n++) {
    const ring = Math.floor(n / 7);
    for (let j = 0; j <= 25; j++) {
      const t = j / 25;
      for (let i = 0; i <= 30; i++) {
        const u = i / 15 - 1;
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
          l + 0.45 * edge,
          0.012 + l * l * 0.29 + 0.14 * edge,
          0.022 + l * 0.18 + 0.1 * edge,
        );
        if (i && j) indices.push(k - 32, k - 31, k, k - 32, k, k - 1);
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
    new Uint32Array(indices),
    gl.STATIC_DRAW,
  );
  const time = gl.getUniformLocation(program, "time"),
    focal = gl.getUniformLocation(program, "focal");
  return (t) => {
    const density = Math.min(2, devicePixelRatio);
    const w = Math.round(innerWidth * density),
      h = Math.round(innerHeight * density);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    const lens =
      2 * (34 / 36) * 1.85 * (540 / 720) * Math.min(h, (w * 1280) / 720);
    gl.uniform2f(focal, lens / w, lens / h);
    gl.uniform1f(time, t);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_INT, 0);
  };
}
function renderer() {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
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
export function drawTunnel(seconds) {
  const frame = Math.round(seconds * 60);
  const start = [0, 1319, 4259].find((n) => frame >= n && frame < n + 180);
  canvas.hidden = start === undefined;
  if (canvas.hidden) return;
  const step = frame - start;
  const fade = Math.min(1, start === 0 ? 1 : step / 40, (179 - step) / 64);
  canvas.style.opacity = fade * fade * (3 - 2 * fade);
  render ??= renderer();
  render((start === 1319 ? 179 - step : step) / 180);
}
