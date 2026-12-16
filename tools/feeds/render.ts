/**
 * Renders the Observatory feeds to public/feeds/. Run it with `npm run feeds`,
 * or `npm run feeds 04-1 07` for some of them. It is a small path tracer in
 * WebGL, run in the browser that Playwright installs. Needs Node.js 22.18 or newer.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { scenes, type Scene } from "./scenes.ts";

const WIDTH = 640;
const HEIGHT = 480;
const PASSES = 900;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
#define MAX 96
uniform sampler2D before;
uniform int pass, count;
uniform vec3 room, eye, target;
uniform vec4 light;
uniform float power;
uniform vec4 at[MAX];    // centre, kind
uniform vec4 size[MAX];  // half size, turn
uniform vec2 look[MAX];  // shade, glow
out vec4 result;

uint state;
float random() {
  state = state * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return float((word >> 22u) ^ word) / 4294967295.;
}

struct Hit { float t; vec3 n; float shade; float glow; };

void shapes(vec3 o, vec3 d, inout Hit hit) {
  for (int i = 0; i < count; i++) {
    float c = cos(size[i].w), s = sin(size[i].w);
    vec3 p = o - at[i].xyz;
    p = vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z);
    vec3 r = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
    vec3 h = size[i].xyz, n = vec3(0.);
    float t = -1.;
    vec3 inv = 1. / r;
    if (at[i].w < .5) {
      vec3 k = abs(inv) * h, near = -inv * p - k, far = -inv * p + k;
      float a = max(max(near.x, near.y), near.z), b = min(min(far.x, far.y), far.z);
      if (a < b && a > 1e-4) { t = a; n = -sign(r) * step(near.yzx, near) * step(near.zxy, near); }
    } else {
      float a = dot(r.xz, r.xz), b = dot(p.xz, r.xz), q = b * b - a * (dot(p.xz, p.xz) - h.x * h.x);
      if (q > 0.) {
        float side = (-b - sqrt(q)) / a;
        if (side > 1e-4 && abs(p.y + side * r.y) < h.y) { t = side; n = vec3((p + side * r).xz / h.x, 0.).xzy; }
        float cap = (sign(p.y) * h.y - p.y) * inv.y;
        vec2 e = p.xz + cap * r.xz;
        if (cap > 1e-4 && dot(e, e) < h.x * h.x && (t < 0. || cap < t)) { t = cap; n = vec3(0., sign(p.y), 0.); }
      }
    }
    if (t > 0. && t < hit.t) hit = Hit(t, vec3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z), look[i].x, look[i].y);
  }
}

Hit trace(vec3 o, vec3 d) {
  // The room, seen from the inside.
  vec3 low = vec3(-room.x * .5, 0., -room.z * .5), high = vec3(room.x * .5, room.y, room.z * .5);
  vec3 t = (mix(low, high, step(0., d)) - o) / d;
  Hit hit = Hit(min(min(t.x, t.y), t.z), vec3(0.), .6, 0.);
  vec3 p = o + d * hit.t;
  if (t.y < t.x && t.y < t.z) {
    hit.n = vec3(0., -sign(d.y), 0.);
    if (d.y < 0.) {
      vec2 tile = floor(p.xz / .4), joint = abs(fract(p.xz / .4) - .5);
      hit.shade = max(joint.x, joint.y) > .485 ? .12 : .27 + .05 * mod(tile.x + tile.y, 2.);
    } else {
      hit.shade = .75;
      if (all(lessThan(abs(p.xz - light.xy), light.zw))) hit.glow = power;
    }
  } else {
    hit.n = t.x < t.z ? vec3(-sign(d.x), 0., 0.) : vec3(0., 0., -sign(d.z));
    hit.shade = p.y < .1 ? .12 : p.y < 1.15 ? .3 : .6;
  }
  shapes(o, d, hit);
  return hit;
}

vec3 scatter(vec3 n) {
  float z = random() * 2. - 1., a = random() * 6.2831853;
  return normalize(n + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z) * .999);
}

float radiance(vec3 o, vec3 d) {
  float sum = 0., weight = 1.;
  for (int bounce = 0; bounce < 5; bounce++) {
    Hit hit = trace(o, d);
    bool ceiling = hit.glow == power && hit.n.y < -.5;
    // The panel is sampled directly below, so later hits must not count it twice.
    if (bounce == 0 || !ceiling) sum += weight * min(hit.glow, bounce == 0 ? 3. : 5.);
    o += d * hit.t + hit.n * 1e-3;
    weight *= hit.shade;
    vec3 to = vec3(light.x + (random() * 2. - 1.) * light.z, room.y - .001, light.y + (random() * 2. - 1.) * light.w) - o;
    float far = length(to);
    to /= far;
    float facing = dot(hit.n, to);
    if (facing > 0. && to.y > 0.) {
      Hit block = trace(o, to);
      if (block.t > far - .01) sum += weight * power * facing * to.y * 4. * light.z * light.w / (3.14159 * far * far);
    }
    d = scatter(hit.n);
  }
  return sum;
}

void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  state = uint(pixel.x) * 1973u + uint(pixel.y) * 9277u + uint(pass) * 26699u + 1u;
  for (int i = 0; i < 3; i++) random();
  vec2 uv = (vec2(pixel) + vec2(random(), random()) - vec2(${WIDTH}., ${HEIGHT}.) * .5) / ${HEIGHT}.;
  uv *= 1. + .16 * dot(uv, uv);  // a cheap wide lens
  vec3 f = normalize(target - eye), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f);
  float value = radiance(eye, normalize(f + 1.08 * (uv.x * r + uv.y * u)));
  result = texelFetch(before, pixel, 0) + vec4(min(value, 6.), 0., 0., 1.);
}`;

const SHOW = `#version 300 es
precision highp float;
uniform sampler2D before;
out vec4 result;
void main() {
  vec2 sum = texelFetch(before, ivec2(gl_FragCoord.xy), 0).ra;
  vec2 q = gl_FragCoord.xy / vec2(${WIDTH}., ${HEIGHT}.) - .5;
  float v = sum.x / sum.y * (1. - 1.1 * dot(q, q));
  v = pow(1. - exp(-v * 3.2), 1. / 1.9);
  // The deep green of the site, towards pale grey in the lights.
  vec3 c = mix(vec3(.012, .022, .018), vec3(.30, .43, .36), smoothstep(0., .6, v));
  result = vec4(mix(c, vec3(.80, .88, .82), smoothstep(.5, 1.05, v)), 1.);
}`;

type Job = { scene: Scene; width: number; height: number; passes: number; fragment: string; show: string };

/** Runs in the page. */
async function render({ scene, width, height, passes, fragment, show }: Job): Promise<string> {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true })!;
  if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("float textures are not available");

  const compile = (source: string) => {
    const program = gl.createProgram()!;
    const vertex = `#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, source]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader)!);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program)!);
    return program;
  };
  const tracer = compile(fragment);
  const viewer = compile(show);

  const buffers = [0, 1].map(() => {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, frame };
  });

  gl.viewport(0, 0, width, height);
  gl.useProgram(tracer);
  const at = (name: string) => gl.getUniformLocation(tracer, name);
  const { shapes } = scene;
  gl.uniform3fv(at("room"), scene.room);
  gl.uniform3fv(at("eye"), scene.eye);
  gl.uniform3fv(at("target"), scene.target);
  gl.uniform4fv(at("light"), scene.light);
  gl.uniform1f(at("power"), scene.power);
  gl.uniform1i(at("count"), shapes.length);
  gl.uniform4fv(at("at"), shapes.flatMap((s) => [...s.at, s.kind === "box" ? 0 : 1]));
  gl.uniform4fv(at("size"), shapes.flatMap((s) => [...s.half, (s.turn * Math.PI) / 180]));
  gl.uniform2fv(at("look"), shapes.flatMap((s) => [s.shade, s.glow]));

  for (let pass = 0; pass < passes; pass++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffers[(pass + 1) % 2]!.frame);
    gl.bindTexture(gl.TEXTURE_2D, buffers[pass % 2]!.texture);
    gl.uniform1i(at("pass"), pass);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (pass % 10 === 9) {
      gl.finish();
      await new Promise((done) => setTimeout(done));
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, buffers[passes % 2]!.texture);
  gl.useProgram(viewer);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return canvas.toDataURL("image/webp", 0.82).split(",")[1]!;
}

const wanted = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=default", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
mkdirSync("public/feeds", { recursive: true });
for (const [name, scene] of Object.entries(scenes)) {
  if (wanted.length && !wanted.includes(name)) continue;
  if (scene.shapes.length > 96) throw new Error(`${name} has ${scene.shapes.length} shapes, the limit is 96`);
  const image = await page.evaluate(render, { scene, width: WIDTH, height: HEIGHT, passes: PASSES, fragment: FRAGMENT, show: SHOW });
  writeFileSync(`public/feeds/${name}.webp`, Buffer.from(image, "base64"));
  console.log(name, scene.shapes.length, "shapes");
}
await browser.close();
