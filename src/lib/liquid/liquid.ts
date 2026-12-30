/**
 * Live liquid ribbons: raw WebGL2, no library.
 *
 * One frame is four passes: the ribbons at a fifth of the resolution, two blurs
 * of that, a composite that turns the blur into glow around the ribbons and
 * coloured light on the portrait, then the ribbons again at full size. The loop
 * runs only while the canvas is on screen; reduced motion gets one still frame.
 */
import { BF, CF, FS, QV, VS } from "./shaders";

export interface Ribbon {
  /** Seconds before it shoots in, and how long that takes. */
  delay: number;
  time: number;
  twist: number;
  /** Thickness over width, 0-1. */
  thick: number;
  seed: number;
  pts: [number, number, number, number][];
  /** Phones only: on wider screens it would cross the nav. */
  narrow?: boolean;
}
export type Drop = [x: number, y: number, z: number, phase: number, speed: number, orbit: number, radius: number];

export interface Scene {
  ribbons: Ribbon[];
  drops: Drop[];
  /** `mask`: left half luminance, right half alpha of the portrait. */
  figure?: { mask: string; rect: readonly [number, number, number, number] };
}

/** Centre x, centre y (y down) and half size of the art square, in CSS px inside the canvas. */
export type ArtSquare = [number, number, number];

const LOW = 0.2;
const MAX_DPR = 1.5;
/** A mean frame above this many ms, once warm, drops the resolution. */
const SLOW_FRAME = 21;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

type Program = { p: WebGLProgram; u: (name: string) => WebGLUniformLocation | null };
type Mesh = { vao: WebGLVertexArrayObject | null; n: number };

/** Starts the scene on `canvas`. Returns a dispose function, or null without WebGL2. */
export function startLiquid(
  canvas: HTMLCanvasElement,
  scene: Scene,
  artSquare: (rect: DOMRect) => ArtSquare
): (() => void) | null {
  const host = canvas.parentElement;
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl || !host) return null;

  const program = (vertex: string, fragment: string): Program | null => {
    const p = gl.createProgram();
    if (!p) return null;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const cache: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (name) => (cache[name] ??= gl.getUniformLocation(p, name)) };
  };
  const ribbonP = program(VS, FS);
  const blurP = program(QV, BF);
  const compositeP = program(QV, CF);
  if (!ribbonP || !blurP || !compositeP) return null;

  const grid = (nx: number, ny: number): Mesh => {
    const uv: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= ny; j++) {
        uv.push(i / nx, j / ny);
        if (i < nx && j < ny) {
          const a = i * (ny + 1) + j;
          index.push(a, a + ny + 1, a + 1, a + 1, a + ny + 1, a + ny + 2);
        }
      }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    return { vao, n: index.length };
  };
  const tube = grid(420, 36);
  const ball = grid(24, 20);
  const quad = grid(1, 1);

  const texture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };
  const figureT = texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const targets = [0, 1].map(() => ({ t: texture(), f: gl.createFramebuffer(), d: gl.createRenderbuffer() }));

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const points = scene.ribbons.map((r) => new Float32Array(r.pts.flat()));
  const mouse = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, surge: 0 };
  let ready = !scene.figure;
  let disposed = false;
  let visible = false;
  let raf = 0;
  let clock = 0;
  let intro = 0;
  let last = 0;
  let warm = 0;
  let spent = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  let W = 1, H = 1, lowW = 1, lowH = 1;
  let art: ArtSquare = [0, 0, 1];

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    W = canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    H = canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    lowW = Math.max(1, Math.floor(W * LOW));
    lowH = Math.max(1, Math.floor(H * LOW));
    const [x, y, half] = artSquare(rect);
    art = [x * dpr, H - y * dpr, half * dpr];
    for (const b of targets) {
      gl.bindTexture(gl.TEXTURE_2D, b.t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lowW, lowH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, b.d);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, lowW, lowH);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.t, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, b.d);
    }
  };

  const bindFigure = (p: Program) => {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, figureT);
    gl.uniform1i(p.u("fig"), 1);
    gl.uniform4fv(p.u("figR"), scene.figure?.rect ?? [0, 0, 1, 1]);
    gl.uniform1f(p.u("hasFig"), scene.figure ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0);
  };

  const drawMesh = (mesh: Mesh, pts: Float32Array | number[], o: { grow: number; twist: number; thick: number; seed: number; drop: number }) => {
    const { u } = ribbonP;
    gl.bindVertexArray(mesh.vao);
    gl.uniform4fv(u("P[0]"), pts);
    gl.uniform1i(u("N"), pts.length / 4);
    gl.uniform1f(u("grow"), o.grow);
    gl.uniform1f(u("twist"), o.twist);
    gl.uniform1f(u("flat_"), o.thick);
    gl.uniform1f(u("seed"), o.seed);
    gl.uniform1f(u("drop"), o.drop);
    gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0);
  };

  const drawRibbons = (scale: number) => {
    const { p, u } = ribbonP;
    gl.useProgram(p);
    bindFigure(ribbonP);
    gl.uniform1f(u("T"), clock);
    gl.uniform2f(u("res"), W, H);
    gl.uniform3fv(u("art"), art);
    gl.uniform1f(u("low"), scale);
    gl.uniform3f(u("mouse"), mouse.x, mouse.y, mouse.z);
    gl.uniform1f(u("surge"), mouse.surge);
    const wide = window.innerWidth > 860;
    scene.ribbons.forEach((r, i) => {
      if (r.narrow && wide) return;
      const k = clamp01((intro - r.delay) / r.time);
      if (k > 0) drawMesh(tube, points[i], { grow: (1 - (1 - k) ** 3) * 1.12, twist: r.twist, thick: r.thick, seed: r.seed, drop: 0 });
    });
    scene.drops.forEach(([x0, y0, z, phase, speed, orbit, radius], i) => {
      const k = clamp01(intro - 1.5 - i * 0.09);
      if (!k) return;
      const a = phase + clock * speed;
      const x = x0 + Math.cos(a) * orbit;
      const y = y0 + Math.sin(a) * orbit * 0.7;
      const w = radius * k * (1 + 0.12 * Math.sin(clock * 2 + i));
      const dx = -Math.sin(a) * w * 1.25;
      const dy = Math.cos(a) * w * 1.05;
      drawMesh(ball, [-3, -1, 1, 3].flatMap((j) => [x + dx * j, y + dy * j, z, w]), { grow: 2, twist: 0, thick: 1, seed: i * 3.1, drop: 1 });
    });
  };

  const drawQuad = () => {
    gl.bindVertexArray(quad.vao);
    gl.drawElements(gl.TRIANGLES, quad.n, gl.UNSIGNED_SHORT, 0);
  };
  const blur = (from: number, to: number, dx: number, dy: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[to].f);
    gl.useProgram(blurP.p);
    gl.bindTexture(gl.TEXTURE_2D, targets[from].t);
    gl.uniform1i(blurP.u("t"), 0);
    gl.uniform2f(blurP.u("d"), dx, dy);
    drawQuad();
  };

  const draw = () => {
    gl.activeTexture(gl.TEXTURE0);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[0].f);
    gl.viewport(0, 0, lowW, lowH);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    drawRibbons(LOW);

    gl.disable(gl.DEPTH_TEST);
    for (const spread of [1, 2.3]) {
      // Scales with the art square, so the glow looks the same at every size.
      const reach = (spread * art[2] * art[2]) / 9000;
      blur(0, 1, reach / W, 0);
      blur(1, 0, 0, reach / H);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(compositeP.p);
    gl.bindTexture(gl.TEXTURE_2D, targets[0].t);
    gl.uniform1i(compositeP.u("t"), 0);
    bindFigure(compositeP);
    gl.uniform3fv(compositeP.u("art"), art);
    gl.uniform2f(compositeP.u("res"), W, H);
    drawQuad();

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    drawRibbons(1);
  };

  const tick = (now: number) => {
    raf = 0;
    if (disposed || !visible || !ready || gl.isContextLost()) return;
    if (reduced.matches) {
      clock = intro = 9;
      draw();
      return;
    }
    const elapsed = last ? now - last : 16;
    last = now;
    if (++warm > 20 && warm < 110) spent += elapsed;
    if (warm === 110 && spent / 89 > SLOW_FRAME && dpr > 1) {
      dpr = Math.max(1, dpr * 0.6);
      resize();
    }
    const dt = Math.min(0.05, elapsed / 1000);
    const ease = 1 - Math.exp(-dt * 5);
    mouse.x += (mouse.tx - mouse.x) * ease;
    mouse.y += (mouse.ty - mouse.y) * ease;
    mouse.z += (mouse.tz - mouse.z) * ease;
    mouse.surge *= Math.exp(-dt * 1.4);
    clock += dt * (1 + mouse.surge * 2.2);
    intro += dt;
    draw();
    raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (raf || disposed) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * dpr - art[0]) / art[2];
    const y = (H - (e.clientY - rect.top) * dpr - art[1]) / art[2];
    mouse.surge = Math.min(1, mouse.surge + Math.hypot(x - mouse.tx, y - mouse.ty) * 0.35);
    mouse.tx = x;
    mouse.ty = y;
    mouse.tz = 1;
  };
  const onLeave = () => { mouse.tz = 0; };
  const onDown = () => { mouse.surge = 1; };
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  host.addEventListener("pointerdown", onDown);
  reduced.addEventListener("change", kick);
  const sizes = new ResizeObserver(() => { resize(); kick(); });
  sizes.observe(host);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) kick();
  });
  views.observe(canvas);
  resize();

  if (scene.figure) {
    const image = new Image();
    image.onload = () => {
      if (disposed) return;
      gl.bindTexture(gl.TEXTURE_2D, figureT);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      ready = true;
      kick();
    };
    image.src = scene.figure.mask;
  }

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    sizes.disconnect();
    views.disconnect();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("pointerdown", onDown);
    reduced.removeEventListener("change", kick);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
