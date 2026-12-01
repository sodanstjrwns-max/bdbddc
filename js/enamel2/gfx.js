// 렌더러와 후처리: 장면 → HDR 버퍼 → (높음: 빛 번짐) → 색 보정·톤 매핑
import * as T from '../arcade/vendor/three.module.min.js';
export { T };

const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsq = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });

export function createGfx(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.toneMapping = T.NoToneMapping;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setClearColor(0x100c08, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), null), qcam = new T.Camera(), qscene = new T.Scene();
  quad.frustumCulled = false; qscene.add(quad);
  const state = { quality: 'high', w: 2, h: 2, ratio: 1 };
  let sceneRT = null, chain = [];
  const mPre = fsq(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;
    void main(){vec3 c=(texture2D(t,vUv+px*vec2(-.5,-.5)).rgb+texture2D(t,vUv+px*vec2(.5,-.5)).rgb+texture2D(t,vUv+px*vec2(-.5,.5)).rgb+texture2D(t,vUv+px*vec2(.5,.5)).rgb)*.25;
    c=min(c,vec3(24.));float b=max(c.r,max(c.g,c.b));float k=th*.6;float s=clamp(b-th+k,0.,2.*k);s=s*s/(4.*k+1e-4);gl_FragColor=vec4(c*max(s,b-th)/max(b,1e-4),1.);}`,
    { t: { value: null }, px: { value: new T.Vector2() }, th: { value: 1 } });
  const mDown = fsq(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;
    void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,1.)).rgb;gl_FragColor=vec4(c/8.,1.);}`,
    { t: { value: null }, px: { value: new T.Vector2() } });
  const mUp = fsq(`varying vec2 vUv;uniform sampler2D t;uniform sampler2D base;uniform vec2 px;
    void main(){vec3 c=texture2D(t,vUv+px*vec2(-1.,0.)).rgb+texture2D(t,vUv+px*vec2(1.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,-1.)).rgb+texture2D(t,vUv+px*vec2(0.,1.)).rgb;
    c=c*2.+texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,1.)).rgb;
    gl_FragColor=vec4(texture2D(base,vUv).rgb+c/12.,1.);}`,
    { t: { value: null }, base: { value: null }, px: { value: new T.Vector2() } });
  const mFinal = fsq(`varying vec2 vUv;uniform sampler2D t;uniform sampler2D bloom;uniform float uBloom,uExposure,uSat,uTime,uVig,uFlash,uFade;uniform vec3 uTint,uFlashCol;uniform vec2 uRes;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=texture2D(t,vUv).rgb+texture2D(bloom,vUv).rgb*uBloom;
    float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat)*uTint*uExposure;
    c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
    vec2 q=vUv-.5;q.x*=min(uRes.x/uRes.y,1.6);float v=(1.-smoothstep(.25,.95,length(q)));c*=mix(1.,v,uVig);
    c=pow(c,vec3(1./2.2));c+=(h(vUv*uRes+uTime)-.5)*.022;
    c=mix(c,uFlashCol,uFlash);c*=1.-uFade;gl_FragColor=vec4(c,1.);}`,
    { t: { value: null }, bloom: { value: null }, uBloom: { value: .5 }, uExposure: { value: 1 }, uSat: { value: 1 }, uTint: { value: new T.Color(1, 1, 1) }, uTime: { value: 0 }, uVig: { value: .55 }, uRes: { value: new T.Vector2(1, 1) }, uFlash: { value: 0 }, uFlashCol: { value: new T.Color(1, .93, .8) }, uFade: { value: 0 } });
  const black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;

  function build() {
    sceneRT?.dispose(); chain.forEach(c => { c.a.dispose(); c.b?.dispose(); }); chain = [];
    const high = state.quality === 'high';
    const pw = Math.max(2, Math.round(state.w * state.ratio)), ph = Math.max(2, Math.round(state.h * state.ratio));
    sceneRT = new T.WebGLRenderTarget(pw, ph, { type: T.HalfFloatType, samples: high ? 4 : 0, depthBuffer: true, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    {
      let w = pw >> (high ? 1 : 2), h = ph >> (high ? 1 : 2);
      for (let i = 0; i < (high ? 5 : 4) && w > 8 && h > 8; i++) {
        const o = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
        chain.push({ a: new T.WebGLRenderTarget(w, h, o), b: new T.WebGLRenderTarget(w, h, o), w, h });
        w >>= 1; h >>= 1;
      }
    }
    mFinal.uniforms.uRes.value.set(pw, ph);
  }
  function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qscene, qcam); }
  return {
    renderer, state, post: mFinal.uniforms,
    resize(w, h) {
      state.w = w; state.h = h;
      const cap = state.quality === 'high' ? 2 : 1.25;
      state.ratio = Math.min(window.devicePixelRatio || 1, cap);
      renderer.setPixelRatio(1); renderer.setSize(Math.round(w * state.ratio), Math.round(h * state.ratio), false);
      build();
    },
    forget() { sceneRT = null; chain = []; },
    setQuality(q) { state.quality = q; renderer.shadowMap.enabled = q === 'high'; this.resize(state.w, state.h); },
    render(scene, camera, time) {
      renderer.setRenderTarget(sceneRT); renderer.render(scene, camera);
      const sa = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      if (chain.length) {
        mPre.uniforms.t.value = sceneRT.texture; mPre.uniforms.px.value.set(1 / sceneRT.width, 1 / sceneRT.height); pass(mPre, chain[0].a);
        for (let i = 1; i < chain.length; i++) { mDown.uniforms.t.value = chain[i - 1].a.texture; mDown.uniforms.px.value.set(1 / chain[i - 1].w, 1 / chain[i - 1].h); pass(mDown, chain[i].a); }
        let src = chain[chain.length - 1].a;
        for (let i = chain.length - 2; i >= 0; i--) { mUp.uniforms.t.value = src.texture; mUp.uniforms.base.value = chain[i].a.texture; mUp.uniforms.px.value.set(1 / src.width, 1 / src.height); pass(mUp, chain[i].b); src = chain[i].b; }
        mFinal.uniforms.bloom.value = src.texture;
      } else mFinal.uniforms.bloom.value = black;
      mFinal.uniforms.t.value = sceneRT.texture; mFinal.uniforms.uTime.value = time % 10;
      pass(mFinal, null);
      renderer.shadowMap.autoUpdate = sa;
    },
  };
}

// 타일처럼 이어지는 작은 노이즈 텍스처 (R·G·B·A 서로 다른 무늬)
export function noiseTexture(size = 128) {
  const data = new Uint8Array(size * size * 4);
  const rnd = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, p, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const w = (a, b) => rnd(((a % p) + p) % p, ((b % p) + p) % p, s); return (w(xi, yi) * (1 - u) + w(xi + 1, yi) * u) * (1 - v) + (w(xi, yi + 1) * (1 - u) + w(xi + 1, yi + 1) * u) * v; };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    for (let c = 0; c < 4; c++) {
      let a = .5, s = 0, n = 0, p = [4, 8, 16, 6][c];
      for (let o = 0; o < 4; o++) { s += a * vn(x / size * p, y / size * p, p, c * 7 + o); n += a; a *= .5; p *= 2; }
      data[i + c] = Math.round(s / n * 255);
    }
  }
  const t = new T.DataTexture(data, size, size, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
