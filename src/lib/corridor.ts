const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

/**
 * One corridor, computed per pixel: six closed doors along the walls, three on
 * each side, and a seventh at the end, which is open. The open door is the only
 * light source.
 */
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float walk;   // 0 at the far end, 1 through the door
uniform float light;  // brightness of the doorway
uniform float grain;  // seed of the film grain

const vec3 ROOM = vec3(1.15, 2.7, 30.);  // half width, height, length
const vec2 DOOR = vec2(.48, 2.12);       // half width, height
const vec3 GLOW = vec3(.76, .86, .79);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float box(vec2 p, vec2 half_, float soft) {
  vec2 d = smoothstep(half_ + soft, half_ - soft, abs(p));
  return d.x * d.y;
}

// Light arriving at a point from the doorway.
float arriving(vec3 p, vec3 n) {
  float sum = 0.;
  for (int i = 0; i < 3; i++) {
    vec3 d = vec3(0., .4 + float(i) * .7, ROOM.z) - p;
    float r2 = dot(d, d);
    vec3 dir = d / sqrt(r2);
    sum += max(dot(n, dir), 0.) * max(dir.z, 0.) / pow(r2 + .6, .8);
  }
  return sum;
}

void main() {
  // The horizon sits above the middle, so the text below it stays in the dark.
  vec2 uv = (gl_FragCoord.xy - size * vec2(.5, mix(.6, .5, walk))) / size.y;
  vec3 eye = vec3(0., mix(1.5, 1.2, walk), walk * (ROOM.z + .2));
  vec3 ray = normalize(vec3(uv, 1.));

  // A ray straight down the middle would hit no side wall and leave a seam.
  if (abs(ray.x) < 1e-4) ray.x = 1e-4;
  if (abs(ray.y) < 1e-4) ray.y = 1e-4;

  vec3 wall = vec3(sign(ray.x) * ROOM.x, ray.y > 0. ? ROOM.y : 0., ROOM.z);
  vec3 t = (wall - eye) / ray;
  float value = 0.;

  if (eye.z >= ROOM.z) {
    value = 1.;
  } else if (t.z < t.x && t.z < t.y) {
    vec3 p = eye + ray * t.z;
    vec2 q = vec2(p.x, p.y - DOOR.y * .5);
    float soft = .004 + t.z * .0007;
    value = box(q, vec2(DOOR.x, DOOR.y * .5), soft) * (.82 + .18 * p.y / DOOR.y);
    // A little light spills around the frame.
    vec2 away = max(abs(q) - vec2(DOOR.x, DOOR.y * .5), 0.);
    value += .16 * exp(-length(away) * 3.5);
  } else if (t.x < t.y) {
    vec3 p = eye + ray * t.x;
    float shade = .5;
    // Closed doors at three places on each side.
    float z = min(min(abs(p.z - 12.), abs(p.z - 18.5)), abs(p.z - 25.));
    vec2 q = vec2(z, p.y - 1.05);
    float frame = box(q, vec2(.58, 1.12), .02);
    float panel = box(q, vec2(.48, 1.04), .02);
    shade = mix(shade, 1.5, frame);
    shade = mix(shade, .12, panel);
    shade *= mix(.65, 1., smoothstep(.1, .13, p.y));
    value = arriving(p, vec3(-sign(ray.x), 0., 0.)) * shade * 2.6;
  } else {
    vec3 p = eye + ray * t.y;
    float down = step(ray.y, 0.);
    value = arriving(p, vec3(0., down * 2. - 1., 0.)) * mix(.5, .8, down) * 2.6;
    if (down > .5) {
      // Polished floor: the doorway, stretched and broken up by the tiles.
      vec3 bounce = vec3(ray.x, -ray.y, ray.z);
      vec3 hit = p + bounce * (ROOM.z - p.z) / bounce.z;
      float far = (ROOM.z - p.z) * .05;
      float tile = hash(floor(p.xz * vec2(2.6, 1.3)));
      float seen = box(vec2(hit.x, hit.y - DOOR.y * .5), vec2(DOOR.x, DOOR.y * .5), .05 + far);
      value += seen * (.1 + .12 * tile) * exp(-far * .9);
      vec2 seam = abs(fract(p.xz * vec2(1.3, .65)) - .5);
      value *= 1. - .25 * smoothstep(.47, .5, max(seam.x, seam.y)) * exp(-t.y * .08);
    }
  }

  // Past the threshold the light gives way to the dark of the records room.
  value *= light * (1. - smoothstep(.86, 1., walk));
  value = 1. - exp(-value * 1.5);
  vec3 color = vec3(.027, .039, .035) + GLOW * value;
  color += (hash(gl_FragCoord.xy + grain * 61.) - .5) * (.016 + .03 * value);
  gl_FragColor = vec4(color, 1.);
}`;

export type CorridorState = { walk: number; light: number; grain: number };

/** Returns a draw function, or undefined when the browser has no WebGL. */
export function createCorridor(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Corridor shader failed:", gl.getProgramInfoLog(program));
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [size, walk, light, grain] = ["size", "walk", "light", "grain"].map(uniform);

  return (state: CorridorState) => {
    const scale = Math.min(devicePixelRatio, 1.5);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(size!, width, height);
    gl.uniform1f(walk!, state.walk);
    gl.uniform1f(light!, state.light);
    gl.uniform1f(grain!, state.grain);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
