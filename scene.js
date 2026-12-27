// The About scene: one photograph, moving. The boat rocks while the far bank stays still, the water
// glitters, a light passes over the deck, and the camera moves in a little on Mootasm as you scroll.
// The whole photograph is always in view.
// Pictures: about/back.jpg (the scene without him), about/me.webp (him, with the end of the yard and the rope beside him), about/depth.png (how near things are).
window.makeScene = host => {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null; // the still photograph stays

  const vert = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';
  const frag = `
    precision highp float;
    uniform sampler2D back, me, near;
    uniform vec2 size, lean;   // canvas in px; where the pointer is, -1 to 1
    uniform vec4 box;          // where the photograph sits: x, y, width, height in px
    uniform float t, p, wide;  // seconds; 0 to 1 through the section; 1 = text at the left

    float hash(vec2 v) { return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }

    // where a point at depth d is seen from, once the camera and the boat have moved
    vec2 seen(vec2 q, float d) {
      vec2 face = vec2(.47, .37), bank = vec2(.5, .79);
      q = face + (q - face) / (1. + p * (.05 + .05 * d));
      float a = d * (sin(t * .62) * .021 + sin(t * 1.07 + 1.3) * .007);
      vec2 r = (q - bank) * vec2(.707, 1.);
      r = mat2(cos(a), -sin(a), sin(a), cos(a)) * r;
      q = bank + r / vec2(.707, 1.);
      q.y += d * sin(t * .83 + .6) * .006;
      return q + lean * d * vec2(.022, .01);
    }

    // the boat's movement shows a sliver past the edges: the picture is mirrored there
    vec2 fold(vec2 v) { return 1. - abs(1. - abs(v)); }

    void main() {
      vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
      vec2 q = (px - box.xy) / box.zw;

      float d = texture2D(near, fold(q)).r;
      vec2 s = seen(q, d);
      for (int i = 0; i < 3; i++) { d = texture2D(near, fold(s)).r; s = seen(q, d); }

      float water = smoothstep(.79, .81, s.y) * (1. - smoothstep(.5, .66, d));
      float reach = .35 + (s.y - .79) * 5.;
      s.x += water * reach * (sin(s.y * 240. + t * 2.3) * .0016 + sin(s.y * 95. - t * 1.4 + s.x * 26.) * .0026);
      s.y += water * sin(s.x * 70. + t * 1.9) * .0014;
      float c = texture2D(back, fold(s)).r;

      // town lights and their reflections flicker
      float cell = floor(s.x * 70.), beat = t * 2.4 + hash(vec2(cell, 1.)) * 9.;
      float flick = mix(hash(vec2(cell, floor(beat))), hash(vec2(cell, floor(beat) + 1.)), smoothstep(0., 1., fract(beat)));
      c *= 1. + smoothstep(.45, .95, c) * smoothstep(.76, .79, s.y) * (1. - smoothstep(.93, .97, s.y)) * (flick - .45) * .75;

      vec4 him = texture2D(me, fold(seen(q, .6)));
      c = mix(c, him.r, him.a);

      // a passing light, every ten seconds
      float pass = fract(t / 10.) * 2.6 - .8;
      c *= 1. + .55 * exp(-pow((q.x + (q.y - .5) * .25 - pass) * 4.2, 2.));

      // into the dark: at the left towards the words on wide screens, at the foot on narrow ones
      vec2 u = px / size;
      c *= mix((1. - smoothstep(.9, 1., u.y)) * smoothstep(-.02, .02, q.x) * (1. - smoothstep(.98, 1.02, q.x)), smoothstep(-.01, .17, q.x) * (1. - smoothstep(.95, 1., u.y)), wide);
      c *= smoothstep(0., .06, u.y);
      c += (hash(px + fract(t) * 91.) - .5) * .05 * (.35 + c);
      gl_FragColor = vec4(mix(vec3(.043), vec3(1.), clamp(c, 0., 1.)), 1.);
    }`;
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const at = name => gl.getUniformLocation(prog, name);
  const U = Object.fromEntries(['size', 'lean', 'box', 't', 'p', 'wide'].map(n => [n, at(n)]));

  const load = (name, src, unit) => new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      gl.uniform1i(at(name), unit);
      ok();
    };
    im.onerror = no;
    im.src = src;
  });

  const narrow = matchMedia('(max-width: 760px), (max-aspect-ratio: 105/100)'); // as in style.css
  // the boat's lean, as in the shader; a rope creaks each time it turns back
  const lean = t => Math.sin(t * .62) * .021 + Math.sin(t * 1.07 + 1.3) * .007;
  let ready = false, time = 0, way = 1, x = 0, y = 0, wantX = 0, wantY = 0;
  Promise.all([load('back', 'about/back.jpg', 0), load('me', 'about/me.webp', 1), load('near', 'about/depth.png', 2)]).then(() => {
    host.append(canvas);
    ready = true;
  }).catch(() => {});
  canvas.addEventListener('webglcontextlost', () => { ready = false; canvas.remove(); });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { wantX = e.clientX / innerWidth * 2 - 1; wantY = e.clientY / innerHeight * 2 - 1; }
  });

  return {
    seen: false,
    draw(dt, p) {
      if (!ready) return false;
      const from = lean(time);
      time += dt / 1000;
      const now = Math.sign(lean(time) - from) || way, turned = now !== way;
      way = now;
      const ease = 1 - Math.exp(-dt / 420);
      x += (wantX - x) * ease;
      y += (wantY - y) * ease;
      const k = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(host.clientWidth * k), H = Math.round(host.clientHeight * k);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
      const wide = !narrow.matches;
      // the photograph is as tall as the screen and never cut: at the right on wide screens, in the middle on narrow ones
      const h = H, w = h * .707, left = wide ? W - w : (W - w) / 2, top = 0;
      gl.uniform2f(U.size, W, H);
      gl.uniform2f(U.lean, x, y);
      gl.uniform4f(U.box, left, top, w, h);
      gl.uniform1f(U.t, time);
      gl.uniform1f(U.p, p);
      gl.uniform1f(U.wide, wide ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return turned; // true at the end of a lean
    },
  };
};
