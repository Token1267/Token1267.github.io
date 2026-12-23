// Полотно из петель. Один WebGL рисует все куски, каждый кусок копируется в свой canvas на странице.
const Knit = (() => {
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const VS = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform vec2 uRes, uGrid, uOff, uFit; uniform float uTop, uW, uH, uFront, uT, uCloth, uMorph, uDim; uniform vec3 uMouse; uniform vec2 uEye;
  uniform bool uPhoto; uniform sampler2D uMap;
  out vec4 o;
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fold(vec2 p){ vec2 q = p / uRes.y; return sin(q.x*3.1 + q.y*2.3 + uT*.55 + sin(q.y*4.2 - uT*.4)*.8) * .6 + sin(q.x*1.3 - q.y*5.1 + uT*.35)*.4; }
  vec4 cellCol(vec2 c){
    if (c.x < 0. || c.x >= uGrid.x || c.y < 0. || c.y >= uGrid.y) return vec4(0.);
    if (uPhoto) { vec2 px = vec2((c.x+.5)*uW, uRes.y-(c.y+.5)*uH); return vec4(textureLod(uMap, (px-uFit)/uOff, log2(uW*float(textureSize(uMap,0).x)/uOff.x)-.6).rgb, 1.); }
    return texelFetch(uMap, ivec2(c.x, uGrid.y-1.-c.y), 0);
  }
  float knitted(vec2 c){ float s = c.y*uGrid.x + (mod(c.y,2.)>.5 ? uGrid.x-1.-c.x : c.x); return clamp((uFront - s)/(uGrid.x*.55), 0., 1.); }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, uTop - gl_FragCoord.y);
    vec2 p0 = p;
    float e = 2.5, f0 = fold(p), fx = fold(p+vec2(e,0.))-f0, fy = fold(p+vec2(0.,e))-f0;
    float slope = (fx*.8 + fy) * uRes.y / e * .043 * uCloth;
    p += vec2(fx, fy) * uRes.y / e * uW * .1 * uCloth;
    vec2 md = p - uMouse.xy; float R = uW*11., g = exp(-dot(md,md)/(R*R)) * uMouse.z;
    p -= md * g * .34; slope += dot(md, vec2(.55,.83)) / R * g * .62;
    float row = floor((uRes.y - p.y)/uH), col = floor(p.x/uW);
    vec3 acc = vec3(0.); float al = 0.;
    vec4 base = cellCol(vec2(col,row)); float kb = knitted(vec2(col,row));
    if (base.a > .3 && kb > .02) { acc = base.rgb * (.13 + .26*dot(base.rgb, vec3(.3,.6,.1))); al = smoothstep(.0,.35,kb); }
    p.x = p.x; float x = fract(p.x/uW) - .5, sg = sign(x); x = abs(x)*uW;
    float y = (uRes.y - p.y) - row*uH;
    for (int j = 1; j >= -1; j--) {
      vec2 c = vec2(col, row + float(j)); vec4 k = cellCol(c); float v = knitted(c);
      if (k.a < .3 || v < .02) continue;
      float yy = y - float(j)*uH;
      if (k.a < .8) { // спущенная петля: вместо петли две тонкие перемычки
        for (int s = 0; s < 2; s++) { float yc = uH*(.28 + .5*float(s)) - cos(x/uW*3.14)*uH*.12; float d = abs(yy - yc)/(uW*.075);
          float a = smoothstep(1.25,.75,d); vec3 cc = k.rgb*(.62 + .5*sqrt(max(0.,1.-d*d))); acc = mix(acc, cc*.86, a); al = max(al, a); }
        continue;
      }
      float sc = mix(.35, 1., v*v*(3.-2.*v));
      vec2 q = vec2(x - uW*.247, yy - uH*.56) / sc;
      float an = .44, ca = cos(an), sa = sin(an); vec2 t = vec2(ca*q.x - sa*q.y*1., sa*q.x + ca*q.y);
      t.x -= t.y*t.y/uW*.32;
      vec2 n = vec2(t.x/(uW*.182), t.y/(uH*.87)); float d = dot(n,n);
      float fz = (noise(vec2(t.x*34., t.y*13.)/uW + c*7.) - .5);
      d += fz*.34;
      float a = smoothstep(1.06, .8, d); if (a <= 0.) continue;
      float z = sqrt(max(0., 1.-min(d,1.)));
      vec3 N = normalize(vec3(n.x*sg*.9, n.y*.55, z+.25));
      float lit = dot(N, normalize(vec3(-.42,.62,.75)));
      float ply = sin((t.y*1.05 + t.x*2.1*1.)/uW*21.); 
      float sh = .70 + .47*lit + ply*.07*z + fz*.15;
      sh *= mix(.62, 1., smoothstep(-.95, -.1, n.y)) * mix(.8, 1., smoothstep(1.0,.55,n.y));
      float vv = (hash(c)-.5)*.085;
      vec3 cc = k.rgb * (sh + vv); cc += pow(max(0.,lit),6.)*.05;
      acc = mix(acc, cc, a); al = max(al, a);
    }
    acc *= 1. + clamp(slope, -.30, .26);
    if (uPhoto) {
      vec2 c = vec2(col,row), ctr = vec2((col+.5)*uW, uRes.y-(row+.5)*uH);
      vec2 dd = (ctr - uEye*uRes)/uRes.y; float far = length(dd)/1.35;
      float m = clamp((uMorph*1.35 - far - hash(c)*.16)/.13, 0., 1.);
      vec3 ph = textureLod(uMap, (p0-uFit)/uOff, 0.).rgb;
      float edge = 1. - abs(m*2.-1.);
      vec2 cell = abs(vec2(fract(p0.x/uW)-.5, fract((uRes.y-p0.y)/uH)-.5))*2.; float grow = step(max(cell.x,cell.y), m*1.02);
      acc = mix(acc, ph, grow); acc += edge*.10*grow; al = 1.;
      acc *= uDim;
    }
    acc = clamp(acc,0.,1.)*al; o = vec4(acc, al);
  }`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['uTop', 'uRes', 'uGrid', 'uOff', 'uFit', 'uW', 'uH', 'uFront', 'uT', 'uCloth', 'uMorph', 'uDim', 'uMouse', 'uEye', 'uPhoto']) U[n] = gl.getUniformLocation(pr, n);
  const RATIO = .8;
  const tex = (src, photo) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const P = gl.texParameteri.bind(gl, gl.TEXTURE_2D);
    P(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); P(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (photo) { gl.generateMipmap(gl.TEXTURE_2D); P(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); P(gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
    else { P(gl.TEXTURE_MIN_FILTER, gl.NEAREST); P(gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
    return t;
  };
  const retex = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  // out: 2D canvas, s: параметры куска
  function draw(out, s) {
    const w = out.width, h = out.height; if (!w || !h) return;
    if (cv.width < w) cv.width = w; if (cv.height < h) cv.height = h;
    gl.viewport(0, cv.height - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - h, w, h);
    gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uTop, cv.height);
    gl.uniform1f(U.uW, s.w); gl.uniform1f(U.uH, s.w * RATIO); gl.uniform2f(U.uGrid, s.cols, s.rows);
    gl.uniform1f(U.uFront, s.front ?? 1e9); gl.uniform1f(U.uT, s.t || 0); gl.uniform1f(U.uCloth, s.cloth ?? 1);
    gl.uniform1f(U.uMorph, s.morph || 0); gl.uniform1f(U.uDim, s.dim ?? 1); gl.uniform1i(U.uPhoto, s.photo ? 1 : 0);
    gl.uniform3f(U.uMouse, ...(s.mouse || [0, 0, 0])); gl.uniform2f(U.uEye, ...(s.eye || [.5, .5]));
    gl.uniform2f(U.uOff, ...(s.size || [w, h])); gl.uniform2f(U.uFit, ...(s.fit || [0, 0])); 
    gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const c = out.ctx || (out.ctx = out.getContext('2d')); c.clearRect(0, 0, w, h); c.drawImage(cv, 0, 0, w, h, 0, 0, w, h);
  }
  return { draw, tex, retex, RATIO, gl };
})();
