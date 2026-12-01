// 밤에서 새벽으로: 하늘·안개·빛의 단계와, 봉화에서 번져 나가는 금빛 물결
import { T } from './gfx.js';

// 높이 안개: 낮은 곳일수록 짙게 (모든 재질 공통)
export function patchFog() {
  T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth;varying float vFogY;\n#endif';
  T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogY=dot(viewMatrix[1].xyz,mvPosition.xyz)+cameraPosition.y;\n#endif';
  T.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying float vFogY;uniform float fogDensity;\n#endif';
  T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\nfloat fgd=fogDensity*vFogDepth;float fgh=exp(-max(vFogY-3.,0.)*.05);float fogFactor=1.-exp(-fgd*fgd*(.3+.7*fgh));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);\n#endif';
}

const C = h => new T.Color(h);
const V = (x, y, z) => new T.Vector3(x, y, z).normalize();
const MOON = V(-.5, .72, .38), SUN3 = V(.22, .2, -.95), SUN4 = V(.3, .5, -.8);
// 단계: 0 밤 · 1 · 2 · 3 새벽 · 4 아침
const STAGES = [
  { top: C(0x060405), hor: C(0x36241a), glow: C(0x8a5222), glowAmt: .3, fog: C(0x1a120c), dens: .0165, light: C(0xa3a2b8), lightI: .9, dir: MOON, hemiS: C(0x40343a), hemiG: C(0x1a110a), hemiI: .95, stars: 1, moon: 1, sun: 0, cloud: C(0x241912), cloudAmt: .55, sat: .78, tint: C(0xfff2e2), exp: 1.3, bloom: .95, hero: 34 },
  { top: C(0x0a0708), hor: C(0x452a16), glow: C(0xd08a40), glowAmt: .5, fog: C(0x2e1e13), dens: .0145, light: C(0xb5a9b0), lightI: 1.0, dir: MOON, hemiS: C(0x4a3a3c), hemiG: C(0x22160c), hemiI: 1.0, stars: .9, moon: 1, sun: 0, cloud: C(0x4a2f1c), cloudAmt: .6, sat: .88, tint: C(0xfff0dc), exp: 1.18, bloom: .9, hero: 20 },
  { top: C(0x15131f), hor: C(0x8a5229), glow: C(0xf0a850), glowAmt: .85, fog: C(0x5c3c22), dens: .0125, light: C(0xdcbc98), lightI: 1.05, dir: MOON, hemiS: C(0x5d4e55), hemiG: C(0x2d1c0f), hemiI: .95, stars: .55, moon: .7, sun: 0, cloud: C(0x8a5a34), cloudAmt: .65, sat: .98, tint: C(0xffeed8), exp: 1.06, bloom: .8, hero: 12 },
  { top: C(0x2a3350), hor: C(0xde9c5a), glow: C(0xffcf86), glowAmt: 1.1, fog: C(0xa97c52), dens: .006, light: C(0xffcf96), lightI: 1.55, dir: SUN3, hemiS: C(0x8a90ae), hemiG: C(0x4c3622), hemiI: .9, stars: .1, moon: .15, sun: .8, cloud: C(0xf0b072), cloudAmt: .7, sat: 1.06, tint: C(0xfff4e6), exp: 1.02, bloom: .7, hero: 3 },
  { top: C(0x4b7cc6), hor: C(0xf6dfb2), glow: C(0xfff2cc), glowAmt: .7, fog: C(0xe2c391), dens: .0036, light: C(0xfff1d4), lightI: 1.9, dir: SUN4, hemiS: C(0xb9cff2), hemiG: C(0x70603c), hemiI: 1.0, stars: 0, moon: 0, sun: 1, cloud: C(0xfff6e4), cloudAmt: .3, sat: 1.16, tint: C(0xffffff), exp: 1, bloom: .6, hero: 0 },
];
const NUM = ['glowAmt', 'dens', 'lightI', 'hemiI', 'stars', 'moon', 'sun', 'cloudAmt', 'sat', 'exp', 'bloom', 'hero'];
const COL = ['top', 'hor', 'glow', 'fog', 'light', 'hemiS', 'hemiG', 'cloud', 'tint'];

export function createAtmosphere(scene, gfx, noise) {
  const cur = { dir: new T.Vector3() }; for (const k of COL) cur[k] = new T.Color(); for (const k of NUM) cur[k] = 0;
  // 지형·풀·물이 함께 쓰는 값
  const U = {
    uTime: { value: 0 }, uNoise: { value: noise },
    uDawnFrom: { value: 0 }, uDawnTo: { value: 0 }, uWaveC: { value: new T.Vector2() }, uWaveR: { value: 1e4 }, uWaveGlow: { value: 0 },
    uSunDir: { value: new T.Vector3(0, 1, 0) }, uSunCol: { value: new T.Color() }, uAmb: { value: new T.Color() }, uAmbG: { value: new T.Color() },
    uHero: { value: new T.Vector3() }, uHeroCol: { value: new T.Color() },
    uLamp: { value: [new T.Vector4(), new T.Vector4(), new T.Vector4(), new T.Vector4()] },
    uSkyHor: { value: new T.Color() }, uSkyTop: { value: new T.Color() }, uGlowCol: { value: new T.Color() },
  };
  scene.fog = new T.FogExp2(0x1a120c, .016);
  const hemi = new T.HemisphereLight(0xffffff, 0x000000, 1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 220 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const heroLight = new T.PointLight(0xffc27a, 20, 20, 1.6); scene.add(heroLight);

  const skyU = {
    uTop: { value: cur.top }, uHor: { value: cur.hor }, uGlow: { value: cur.glow }, uGlowAmt: { value: 0 }, uSun: { value: new T.Vector3(0, .2, -1) }, uMoon: { value: MOON.clone() },
    uStars: { value: 1 }, uMoonAmt: { value: 1 }, uSunAmt: { value: 0 }, uCloud: { value: cur.cloud }, uCloudAmt: { value: .5 }, uTime: U.uTime, uNoise: U.uNoise, uFog: { value: cur.fog },
  };
  const sky = new T.Mesh(new T.SphereGeometry(600, 48, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 vD;uniform vec3 uTop,uHor,uGlow,uSun,uMoon,uCloud,uFog;uniform float uGlowAmt,uStars,uMoonAmt,uSunAmt,uCloudAmt,uTime;uniform sampler2D uNoise;
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec3 d=normalize(vD);float y=max(d.y,0.);
      vec3 c=mix(uHor,uTop,pow(y,.42));
      vec2 sx=normalize(uSun.xz+1e-4);float az=max(dot(normalize(d.xz+1e-4),sx),0.);
      float g=pow(az,2.2)*exp(-y*4.2);c+=uGlow*g*uGlowAmt*1.3;c+=uGlow*pow(az,12.)*exp(-y*9.)*uGlowAmt*1.2;
      float sd=max(dot(d,normalize(uSun)),0.);c+=(vec3(1.,.86,.62)*pow(sd,1800.)*4.+uGlow*pow(sd,90.)*.35)*uSunAmt;
      float md=max(dot(d,uMoon),0.);float disc=smoothstep(.9989,.9993,md);
      vec3 mc=vec3(.86,.83,.74)*(1.-.25*texture2D(uNoise,d.xz*7.).r);c=mix(c,mc*1.6,disc*uMoonAmt);c+=vec3(.5,.48,.42)*pow(md,260.)*.5*uMoonAmt;
      vec2 sp=d.xz/(y+.32)*64.;vec2 id=floor(sp);float r=h21(id);vec2 o=vec2(h21(id+7.1),h21(id+3.7))-.5;
      float st=step(.9,r)*(1.-smoothstep(0.,.2,length(fract(sp)-.5-o*.5)))*(.55+.45*sin(uTime*(1.5+r*3.)+r*40.));
      c+=vec3(1.,.93,.8)*st*uStars*smoothstep(0.,.25,y)*(.6+r)*1.4*(1.-disc);
      vec2 cp=d.xz/(y+.22);float n=texture2D(uNoise,cp*.07+uTime*.0016).r*.6+texture2D(uNoise,cp*.19-uTime*.0022).g*.4;
      float cl=smoothstep(.46,.74,n)*smoothstep(.02,.3,y)*uCloudAmt;
      vec3 cc=uCloud*(.55+.9*smoothstep(.5,.8,n))+uGlow*g*uGlowAmt*.8;c=mix(c,cc,cl);
      c=mix(uFog,c,smoothstep(-.06,.05,d.y));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  const st = { stage: 0, from: 0, to: 0, t: 1, wave: null };
  function mix(a, b, t) {
    for (const k of COL) cur[k].copy(a[k]).lerp(b[k], t);
    for (const k of NUM) cur[k] = a[k] + (b[k] - a[k]) * t;
    cur.dir.copy(a.dir).lerp(b.dir, t).normalize();
  }
  const local = s => Math.min(1, s / 3);
  function apply(heroPos) {
    const s = st.from + (st.to - st.from) * st.t, i = Math.min(3, Math.floor(s)), f = s - i;
    mix(STAGES[i], STAGES[i + 1], f);
    st.stage = s;
    scene.fog.color.copy(cur.fog); scene.fog.density = cur.dens;
    hemi.color.copy(cur.hemiS); hemi.groundColor.copy(cur.hemiG); hemi.intensity = cur.hemiI * 3;
    sun.color.copy(cur.light); sun.intensity = cur.lightI * 3;
    sun.target.position.copy(heroPos); sun.position.copy(heroPos).addScaledVector(cur.dir, 110);
    heroLight.intensity = cur.hero; heroLight.position.set(heroPos.x, heroPos.y + 3.4, heroPos.z);
    skyU.uGlowAmt.value = cur.glowAmt; skyU.uStars.value = cur.stars; skyU.uMoonAmt.value = cur.moon; skyU.uSunAmt.value = cur.sun; skyU.uCloudAmt.value = cur.cloudAmt;
    skyU.uSun.value.copy(SUN3).lerp(SUN4, Math.max(0, Math.min(1, s - 3))).normalize();
    U.uSunDir.value.copy(cur.dir); U.uSunCol.value.copy(cur.light).multiplyScalar(cur.lightI);
    U.uAmb.value.copy(cur.hemiS).multiplyScalar(cur.hemiI); U.uAmbG.value.copy(cur.hemiG).multiplyScalar(cur.hemiI);
    U.uHero.value.copy(heroLight.position); U.uHeroCol.value.copy(heroLight.color).multiplyScalar(cur.hero);
    U.uSkyHor.value.copy(cur.hor); U.uSkyTop.value.copy(cur.top); U.uGlowCol.value.copy(cur.glow).multiplyScalar(cur.glowAmt);
    const p = gfx.post; p.uSat.value = cur.sat; p.uTint.value.copy(cur.tint); p.uExposure.value = cur.exp; p.uBloom.value = cur.bloom;
  }
  return {
    U, sun, cur, state: st,
    setStage(s) { st.from = st.to = s; st.t = 1; st.wave = null; U.uDawnFrom.value = U.uDawnTo.value = local(s); U.uWaveR.value = 1e4; U.uWaveGlow.value = 0; },
    // (x,z) 에서 금빛이 번져 나가며 다음 단계로
    ignite(toStage, x, z) {
      st.from = st.stage; st.to = toStage; st.t = 0;
      U.uDawnFrom.value = local(st.from); U.uDawnTo.value = local(toStage);
      U.uWaveC.value.set(x, z); U.uWaveR.value = 0; U.uWaveGlow.value = 1; st.wave = { r: 0 };
    },
    update(dt, time, heroPos) {
      U.uTime.value = time;
      if (st.t < 1) st.t = Math.min(1, st.t + dt / 7);
      if (st.wave) {
        st.wave.r += dt * (16 + st.wave.r * .42); U.uWaveR.value = st.wave.r; U.uWaveGlow.value = Math.max(0, 1 - st.wave.r / 330);
        if (st.wave.r > 340) { st.wave = null; U.uDawnFrom.value = U.uDawnTo.value; U.uWaveR.value = 1e4; U.uWaveGlow.value = 0; }
      }
      const e = st.t; st.t = e * e * (3 - 2 * e); apply(heroPos); st.t = e;
    },
    setShadowQuality(high) { sun.castShadow = high; },
  };
}
