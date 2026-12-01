// 계곡: 절차적 지형·물·풀·유적·떠 있는 섬·봉화·성채
import { T } from './gfx.js';
import { height, pathMask, SPOTS, BEACONS, smooth, fbm, vnoise, seeded, surface } from './terrain.js';

export const MAP = 400;
export const DAWN_GLSL = `uniform float uDawnFrom,uDawnTo,uWaveR,uWaveGlow;uniform vec2 uWaveC;
float localDawn(vec2 p){return mix(uDawnTo,uDawnFrom,smoothstep(uWaveR-26.,uWaveR,distance(p,uWaveC)));}
float waveRing(vec2 p){float d=distance(p,uWaveC)-uWaveR;return (exp(-d*d*.018)+.3*exp(d*.045)*step(d,0.))*uWaveGlow;}`;
const GOLD = 0xc8a97e;

export function merge(geos) {
  const parts = geos.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const g of parts) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3));
  return out;
}
export function lumpy(geo, amount, freq, seed = 0, flat = true) {
  const p = geo.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm(v.x * freq + seed, v.y * freq + v.z * freq * 1.3 - seed, 2) - .5;
    v.multiplyScalar(1 + n * amount); p.setXYZ(i, v.x, v.y, v.z);
  }
  let g = geo; if (flat && geo.index) g = geo.toNonIndexed();
  g.computeVertexNormals(); return g;
}
// 어둠 속에서도 윤곽이 읽히도록 가장자리에 빛을 얹는 재질
export function rimMat(opts, rim = 0xffd9a0, power = 2.6, strength = .5) {
  const m = new T.MeshStandardMaterial(opts), u = { uRim: { value: new T.Color(rim) }, uRimS: { value: strength }, uFlash: { value: 0 } };
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;uniform float uRimS,uFlash;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nfloat rimF=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),${power.toFixed(2)});totalEmissiveRadiance+=uRim*rimF*uRimS+vec3(1.,.95,.85)*uFlash;`);
  };
  return m;
}
const stoneMat = (c = 0x8d8272) => new T.MeshStandardMaterial({ color: c, roughness: .96, metalness: 0, flatShading: true });
const glowMat = (c = 0xffc878, i = 2) => new T.MeshStandardMaterial({ color: 0x241a10, emissive: c, emissiveIntensity: i, roughness: .5 });
const add = (parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };

export function buildWorld(scene, layout, atmo, quality) {
  const U = atmo.U, world = { beacons: [], lanterns: [], shards: [], stones: [], updrafts: [], dawnMats: [], tick: [] };
  const rnd = seeded(77);

  // ── 높이·풀 밀도 지도 (풀과 물이 읽음)
  const HN = 384, hdata = new Uint16Array(HN * HN * 4), half = T.DataUtils.toHalfFloat;
  const mapCanvas = document.createElement('canvas'); mapCanvas.width = mapCanvas.height = 128;
  const mctx = mapCanvas.getContext('2d'), mimg = mctx.createImageData(128, 128);
  const paving = (x, z) => {
    const R = SPOTS.ruins, A = SPOTS.arena, n = (vnoise(x * .5, z * .5) - .5) * 2.2;
    return Math.max(1 - smooth(11.5, 13.5, Math.hypot(x - R.x, z - R.z) + n), 1 - smooth(A.r, A.r + 2, Math.hypot(x - A.x, z - A.z) + n * .5), 1 - smooth(8, 11, Math.hypot(x - SPOTS.citadel.x, z - (SPOTS.citadel.z + 4)) + n));
  };
  for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
    const x = (i + .5) / HN * MAP - MAP / 2, z = (j + .5) / HN * MAP - MAP / 2, h = height(x, z), k = (j * HN + i) * 4;
    const sl = Math.hypot(height(x + 1, z) - h, height(x, z + 1) - h);
    let g = (1 - pathMask(x, z) * .95) * (1 - smooth(.42, .75, sl)) * smooth(.7, 1.6, h) * (1 - paving(x, z)) * (1 - smooth(120, 140, Math.hypot(x, z)));
    g *= .55 + .6 * fbm(x * .06 + 9, z * .06, 2);
    hdata[k] = half(h); hdata[k + 1] = half(Math.max(0, Math.min(1, g))); hdata[k + 2] = half(sl); hdata[k + 3] = half(1);
  }
  const heightTex = new T.DataTexture(hdata, HN, HN, T.RGBAFormat, T.HalfFloatType);
  heightTex.minFilter = heightTex.magFilter = T.LinearFilter; heightTex.wrapS = heightTex.wrapT = T.ClampToEdgeWrapping; heightTex.needsUpdate = true;
  // 미니맵 바탕 (반경 125m)
  for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
    const x = (i + .5) / 128 * 250 - 125, z = (j + .5) / 128 * 250 - 125, h = height(x, z), k = (j * 128 + i) * 4;
    let c = h < 0 ? [38, 52, 66] : h > 22 ? [30, 24, 19] : [58 + h * 2.5, 48 + h * 2, 34 + h];
    if (h >= 0 && pathMask(x, z) > .4) c = [112, 92, 66];
    mimg.data[k] = c[0]; mimg.data[k + 1] = c[1]; mimg.data[k + 2] = c[2]; mimg.data[k + 3] = 255;
  }
  mctx.putImageData(mimg, 0, 0); world.mapCanvas = mapCanvas;

  // ── 지형
  const SEG = 256, tg = new T.PlaneGeometry(MAP, MAP, SEG, SEG); tg.rotateX(-Math.PI / 2);
  const tp = tg.attributes.position, mask = new Float32Array(tp.count * 3);
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), z = tp.getZ(i);
    tp.setY(i, height(x, z)); mask[i * 3] = pathMask(x, z); mask[i * 3 + 1] = paving(x, z);
  }
  tg.setAttribute('aMask', new T.BufferAttribute(mask, 3)); tg.computeVertexNormals();
  const tm = new T.MeshLambertMaterial({ color: 0xffffff });
  tm.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNoise: U.uNoise, uDawnFrom: U.uDawnFrom, uDawnTo: U.uDawnTo, uWaveC: U.uWaveC, uWaveR: U.uWaveR, uWaveGlow: U.uWaveGlow });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMask;varying vec3 vMask;varying vec3 vWP;varying vec3 vWN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMask=aMask;vWP=position;vWN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMask;varying vec3 vWP;varying vec3 vWN;uniform sampler2D uNoise;\n' + DAWN_GLSL)
      .replace('#include <color_fragment>', `
        float n1=texture2D(uNoise,vWP.xz*.031).r,n2=texture2D(uNoise,vWP.xz*.17).g,n3=texture2D(uNoise,vWP.xz*.83).b;
        float slope=1.-normalize(vWN).y;
        float rock=smoothstep(.16,.34,slope+(n2-.5)*.16);
        float sand=1.-smoothstep(.3,1.5,vWP.y+(n2-.5)*.9);
        float hi=smoothstep(20.,44.,vWP.y+(n1-.5)*10.);
        vec3 gN=mix(vec3(.075,.068,.042),vec3(.12,.094,.05),n1)*(.8+.4*n3);
        vec3 gD=mix(vec3(.11,.23,.05),vec3(.33,.36,.085),n1)*(.8+.4*n3);
        vec3 pN=vec3(.15,.105,.065)*(.75+.5*n3),pD=vec3(.46,.32,.17)*(.75+.5*n3);
        vec3 rN=vec3(.095,.08,.068)*(.6+.8*n2),rD=vec3(.40,.31,.22)*(.6+.8*n2);
        vec3 sN=vec3(.15,.12,.085),sD=vec3(.58,.46,.27);
        vec2 tl=fract(vWP.xz*.42+vec2(floor(vWP.z*.42)*.5,0.));float joint=smoothstep(0.,.05,min(min(tl.x,1.-tl.x),min(tl.y,1.-tl.y)));
        vec3 fN=vec3(.13,.115,.1)*(.55+.45*joint)*(.8+.4*n2),fD=vec3(.47,.41,.33)*(.55+.45*joint)*(.8+.4*n2);
        float pw=smoothstep(.25,.75,vMask.r+(n2-.5)*.5)*.9,fw=smoothstep(.3,.7,vMask.g);
        vec3 aN=mix(mix(gN,pN,pw),fN,fw),aD=mix(mix(gD,pD,pw),fD,fw);
        aN=mix(aN,sN,sand);aD=mix(aD,sD,sand);float rw=max(rock,hi);aN=mix(aN,rN,rw);aD=mix(aD,rD,rw);
        float ld=localDawn(vWP.xz);
        diffuseColor.rgb=mix(aN,aD,ld)*mix(.3,1.,smoothstep(-2.6,.1,vWP.y));`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.28)*waveRing(vWP.xz)*.55;');
  };
  const terrain = new T.Mesh(tg, tm); terrain.receiveShadow = true; scene.add(terrain);

  // ── 풀 (카메라 둘레를 따라다니는 타일)
  const grassU = { uHeight: { value: heightTex }, uFocus: { value: new T.Vector2() }, uTile: { value: 76 }, uFeet: { value: new T.Vector3() }, ...U, fogColor: { value: scene.fog.color }, fogDensity: { value: 0 } };
  const mkGrass = flower => { const grassMat = new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: grassU, fog: false,
    vertexShader: `attribute vec4 aOff;uniform vec2 uFocus;uniform float uTile,uTime;uniform sampler2D uHeight,uNoise;uniform vec3 uFeet,uSunDir,uSunCol,uAmb,uAmbG,uHero,uHeroCol;uniform vec4 uLamp[4];
      varying vec3 vCol;varying float vT;varying float vFogDepth;varying float vFogY;varying float vRing;
      ${DAWN_GLSL}
      void main(){
        vec2 wp=mod(aOff.xy-uFocus+uTile*.5,uTile)-uTile*.5+uFocus;
        vec4 hm=texture2D(uHeight,wp/${MAP.toFixed(1)}+.5);
        float dist=distance(wp,uFocus);
        float sc=(1.-smoothstep(uTile*.5-12.,uTile*.5,dist))*smoothstep(1.6,4.5,distance(vec3(wp.x,hm.r,wp.y),cameraPosition))*smoothstep(.2,.5,hm.g+(aOff.z-.5)*.35);
        float t=position.y;float ld=localDawn(wp);float flag=position.z;
        #ifdef FLOWER
        sc*=smoothstep(.1,.5,ld+(aOff.w-.5)*.25)*step(.35,hm.g);float hgt=(.42+aOff.w*.3)*sc;
        #else
        float hgt=(.34+aOff.w*.62)*sc;
        #endif
        float ang=aOff.z*6.2832;vec2 dv=vec2(cos(ang),sin(ang));
        float wn=texture2D(uNoise,wp*.011+uTime*vec2(.03,.018)).r;
        vec2 bend=vec2(.9,.45)*(wn-.38)*1.5+dv*sin(uTime*2.1+aOff.w*30.+wp.x*.4)*.12+dv*.25;
        vec2 away=wp-uFeet.xz;float hd=length(away);float push=(1.-smoothstep(.25,1.6,hd))*step(abs(uFeet.y-hm.r),1.5);
        bend+=away/max(hd,.05)*push*1.1;
        vec3 p=vec3(wp.x,hm.r-.03,wp.y);
        #ifdef FLOWER
        p.xz+=normalize(vec2(viewMatrix[0][0],viewMatrix[2][0]))*position.x*sc;
        #else
        p.xz+=vec2(-dv.y,dv.x)*position.x*(.6+.5*aOff.w);
        #endif
        p.y+=t*hgt*(1.-.45*push);p.xz+=bend*t*t*hgt;
        float tone=texture2D(uNoise,wp*.02).g;
        vec3 root=mix(vec3(.058,.055,.034),vec3(.07,.17,.04),ld);
        vec3 tip=mix(mix(vec3(.15,.125,.07),vec3(.21,.16,.08),tone),mix(vec3(.30,.46,.11),vec3(.60,.56,.16),tone),ld);
        vec3 alb=mix(root,tip,t*t*(.6+.4*aOff.w)+t*.25);
        vec3 lit=mix(uAmbG,uAmb,.5+.4*t)+uSunCol*(max(uSunDir.y,0.)*.7+.3)*(.55+.45*wn);
        vec3 dl=uHero-p;float d2=dot(dl,dl);lit+=uHeroCol*pow(clamp(1.-sqrt(d2)/17.,0.,1.),2.)/(1.+pow(d2,.8))*.32;
        for(int i=0;i<4;i++){vec3 q=uLamp[i].xyz-p;float e=dot(q,q);lit+=vec3(1.,.72,.38)*uLamp[i].w*pow(clamp(1.-sqrt(e)/36.,0.,1.),2.)/(1.+pow(e,.8))*.32;}
        float sh=1.-.55*(1.-smoothstep(.2,1.1,hd))*step(abs(uFeet.y-hm.r),2.5);
        #ifdef FLOWER
        vec3 petal=mix(vec3(1.,.93,.8),vec3(1.,.7,.34),step(.6,aOff.z));alb=mix(alb,petal*.8,flag);
        #endif
        vCol=alb*lit*sh;vT=t;vRing=waveRing(wp);
        vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
        vFogDepth=-mvPosition.z;vFogY=p.y;
      }`,
    fragmentShader: `varying vec3 vCol;varying float vT;varying float vFogDepth;varying float vFogY;varying float vRing;uniform vec3 fogColor;uniform float fogDensity;
      void main(){gl_FragColor=vec4(vCol*(.62+.5*vT)+vec3(1.,.66,.28)*vRing*(.2+.8*vT)*.6,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  grassMat.defines = flower ? { USE_FOG: '', FOG_EXP2: '', FLOWER: '' } : { USE_FOG: '', FOG_EXP2: '' }; return grassMat; };
  const grassMat = mkGrass(false), flowerMat = mkGrass(true);
  const bloomG = new T.BufferGeometry();
  bloomG.setAttribute('position', new T.BufferAttribute(new Float32Array([-.012, 0, 0, .012, 0, 0, -.012, .9, 0, .012, .9, 0, 0, .9, 1, .05, 1, 1, 0, 1.1, 1, -.05, 1, 1, 0, 1, 1]), 3));
  bloomG.setIndex([0, 1, 2, 1, 3, 2, 8, 4, 5, 8, 5, 6, 8, 6, 7, 8, 7, 4]);
  const blade = new T.BufferGeometry();
  blade.setAttribute('position', new T.BufferAttribute(new Float32Array([-.06, 0, 0, .06, 0, 0, -.045, .45, 0, .045, .45, 0, -.024, .8, 0, .024, .8, 0, 0, 1, 0]), 3));
  blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  let grass = null, flowers = null;
  function setGrass(q) {
    if (grass) { scene.remove(grass, flowers); grass.geometry.dispose(); flowers.geometry.dispose(); }
    const count = q === 'high' ? 78000 : 22000, tile = q === 'high' ? 76 : 50, r2 = seeded(5);
    const g = new T.InstancedBufferGeometry(); g.index = blade.index; g.setAttribute('position', blade.attributes.position);
    const off = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) { off[i * 4] = r2() * tile; off[i * 4 + 1] = r2() * tile; off[i * 4 + 2] = r2(); off[i * 4 + 3] = r2(); }
    g.setAttribute('aOff', new T.InstancedBufferAttribute(off, 4)); g.instanceCount = count;
    grassU.uTile.value = tile;
    grass = new T.Mesh(g, grassMat); grass.frustumCulled = false; scene.add(grass);
    const fc = q === 'high' ? 2600 : 900, fg = new T.InstancedBufferGeometry(); fg.index = bloomG.index; fg.setAttribute('position', bloomG.attributes.position);
    const fo = new Float32Array(fc * 4); for (let i = 0; i < fc; i++) { fo[i * 4] = r2() * tile; fo[i * 4 + 1] = r2() * tile; fo[i * 4 + 2] = r2(); fo[i * 4 + 3] = r2(); }
    fg.setAttribute('aOff', new T.InstancedBufferAttribute(fo, 4)); fg.instanceCount = fc; flowers = new T.Mesh(fg, flowerMat); flowers.frustumCulled = false; scene.add(flowers);
  }
  setGrass(quality); world.setGrass = setGrass;

  // ── 물
  const L = SPOTS.lake;
  const water = new T.Mesh(new T.PlaneGeometry(96, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { uHeight: grassU.uHeight, ...U, fogColor: grassU.fogColor, fogDensity: grassU.fogDensity },
    vertexShader: 'varying vec3 vWP;varying float vFogDepth;varying float vFogY;void main(){vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;vFogDepth=-mvPosition.z;vFogY=w.y;}',
    fragmentShader: `varying vec3 vWP;varying float vFogDepth;varying float vFogY;uniform sampler2D uHeight,uNoise;uniform float uTime;uniform vec3 uSunDir,uSunCol,uAmb,uSkyHor,uSkyTop,uGlowCol,fogColor;uniform float fogDensity;uniform vec4 uLamp[4];
      ${DAWN_GLSL}
      void main(){vec2 uv=vWP.xz;float depth=-texture2D(uHeight,uv/${MAP.toFixed(1)}+.5).r;if(depth<-.25)discard;
        vec2 w1=texture2D(uNoise,uv*.04+uTime*vec2(.011,.007)).rg,w2=texture2D(uNoise,uv*.115-uTime*vec2(.015,.012)).gb;
        vec3 n=normalize(vec3((w1.x+w2.x-1.)*.5,1.,(w1.y+w2.y-1.)*.5));
        vec3 v=normalize(cameraPosition-vWP);float fres=pow(1.-max(dot(n,v),0.),4.)*.88+.07;vec3 r=reflect(-v,n);
        float az=max(dot(normalize(r.xz+1e-4),normalize(vec2(.22,-.95))),0.);
        vec3 sky=mix(uSkyHor,uSkyTop,pow(max(r.y,0.),.42))+uGlowCol*pow(az,2.2)*exp(-max(r.y,0.)*4.2)*1.3;
        float ld=localDawn(uv);
        vec3 deep=mix(vec3(.012,.014,.02),vec3(.03,.14,.17),ld),shal=mix(vec3(.04,.04,.04),vec3(.16,.36,.32),ld);
        vec3 c=mix(shal,deep,smoothstep(0.,2.4,depth))*(uAmb*1.2+uSunCol*.5);
        c=mix(c,sky,fres);
        c+=uSunCol*pow(max(dot(r,uSunDir),0.),240.)*2.5;
        for(int i=0;i<4;i++){vec3 l=uLamp[i].xyz-vWP;float d=length(l);c+=vec3(1.,.7,.36)*uLamp[i].w*pow(max(dot(r,l/d),0.),48.)*.05*(1.-smoothstep(10.,90.,d));}
        float fn=texture2D(uNoise,uv*.33+uTime*.02).r;float foam=(1.-smoothstep(0.,.55,depth+(fn-.5)*.5))*(.55+.45*sin(depth*11.-uTime*1.8+fn*6.));
        c=mix(c,(uAmb+uSunCol)*vec3(.5,.5,.46),clamp(foam,0.,1.)*.55);
        c+=vec3(1.,.66,.28)*waveRing(uv)*.5;
        gl_FragColor=vec4(c,smoothstep(-.2,.3,depth)*.94);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }));
  water.material.defines = { USE_FOG: '', FOG_EXP2: '' };
  water.position.set(L.x, 0, L.z); water.renderOrder = 2; scene.add(water);

  // ── 나무
  const dawnMat = (mat, night, day) => { const d = { mat, night: new T.Color(night), day: new T.Color(day) }; world.dawnMats.push(d); mat.color.copy(d.night); return mat; };
  {
    const trunkG = new T.CylinderGeometry(.16, .36, 3.4, 6, 4); trunkG.translate(0, 1.7, 0);
    const p = trunkG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * .9) * .22); } trunkG.computeVertexNormals();
    const blobs = [[0, 4.2, 0, 1.9], [1.2, 3.5, .4, 1.3], [-1.1, 3.7, -.5, 1.4], [.2, 3.3, -1.2, 1.15], [-.3, 5.1, .5, 1.2]].map(([x, y, z, r], i) => {
      const g = lumpy(new T.IcosahedronGeometry(r, 2), .28, 1.1, i * 3, false); g.scale(1, .82, 1); g.translate(x, y, z); return g;
    });
    const canopyG = merge(blobs);
    { // 덩어리 중심에서 바깥으로 부드러운 법선
      const cp = canopyG.attributes.position, cn = canopyG.attributes.normal, v = new T.Vector3();
      for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); v.y -= 3.4; v.normalize().lerp(new T.Vector3().fromBufferAttribute(cn, i), .45).normalize(); cn.setXYZ(i, v.x, v.y, v.z); }
    }
    const n = layout.trees.length + 3;
    const trunks = new T.InstancedMesh(trunkG, dawnMat(new T.MeshLambertMaterial(), 0x2a2018, 0x5a4230), n);
    const canopy = new T.InstancedMesh(canopyG, dawnMat(new T.MeshLambertMaterial(), 0x5d5a40, 0xffffff), n);
    const d = new T.Object3D(), col = new T.Color(), extra = [{ x: 42.5, z: 30.5, y: 11, s: .8, rot: 1, tone: .3 }, { x: 62, z: -33, y: 25, s: 1, rot: 2, tone: .7 }, { x: 50.5, z: -31, y: 25, s: .75, rot: 4, tone: .1 }];
    [...layout.trees, ...extra].forEach((t, i) => {
      d.position.set(t.x, t.y - .15, t.z); d.rotation.set(0, t.rot, 0); d.scale.set(t.s, t.s * (.9 + t.tone * .3), t.s); d.updateMatrix();
      trunks.setMatrixAt(i, d.matrix); canopy.setMatrixAt(i, d.matrix);
      col.setHSL(.2 + t.tone * .09, .42 + t.tone * .12, .23 + t.tone * .09); canopy.setColorAt(i, col);
    });
    trunks.castShadow = canopy.castShadow = true; canopy.receiveShadow = true; scene.add(trunks, canopy);
  }
  // ── 바위
  {
    const g = lumpy(new T.IcosahedronGeometry(1, 1), .5, .9, 4);
    const rocks = new T.InstancedMesh(g, stoneMat(0xffffff), layout.rocks.length), d = new T.Object3D(), col = new T.Color();
    layout.rocks.forEach((r, i) => {
      d.position.set(r.x, r.y + r.s * .3, r.z); d.rotation.set(r.rot * .3, r.rot, r.rot * .2); d.scale.set(r.s, r.s * r.sq, r.s * (1.6 - r.sq)); d.updateMatrix(); rocks.setMatrixAt(i, d.matrix);
      const v = .36 + (r.rot % 1) * .16; col.setRGB(v, v * .9, v * .78); rocks.setColorAt(i, col);
    });
    rocks.castShadow = rocks.receiveShadow = true; scene.add(rocks);
  }

  // ── 유적 (기둥·아치·무너진 돌)
  const stone = stoneMat(0x8f8474), stoneD = stoneMat(0x5f554a), goldTrim = new T.MeshStandardMaterial({ color: GOLD, roughness: .35, metalness: .85, emissive: 0x6b4a1c, emissiveIntensity: .25 });
  const colG = lumpy(new T.CylinderGeometry(.78, .9, 1, 9, 5), .09, 1.5, 2), capG = new T.BoxGeometry(2.2, .5, 2.2), drumG = new T.CylinderGeometry(.95, 1.05, .45, 9);
  function column(x, z, base, h, broken) {
    const g = new T.Group(); g.position.set(x, base, z);
    add(g, drumG, stone, 0, .22, 0);
    const c = add(g, colG, stone, 0, .45 + h / 2, 0); c.scale.y = h;
    if (!broken) add(g, capG, stone, 0, .45 + h + .25, 0); else c.rotation.z = .04;
    scene.add(g); return g;
  }
  for (const c of layout.ruinCols) column(c.x, c.z, 7, c.h, c.broken);
  for (const c of layout.arenaCols) { column(c.x, c.z, 9, c.h, false); }
  function arch(x, z, base, rot, w = 3.2, h = 5.2, mat = stone) {
    const g = new T.Group(); g.position.set(x, base, z); g.rotation.y = rot;
    for (const s of [-1, 1]) { const c = add(g, colG, mat, s * w, h / 2, 0); c.scale.set(1.15, h, 1.15); add(g, drumG, mat, s * w, .2, 0).scale.setScalar(1.3); }
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * i / 8, b = add(g, new T.BoxGeometry(1.5, 1.05, 1.5), mat, Math.cos(a) * w, h + Math.sin(a) * w * .8, 0);
      b.rotation.z = a - Math.PI / 2; if (i === 4) { b.scale.set(1.25, 1.3, 1.15); }
    }
    scene.add(g); return g;
  }
  const R = SPOTS.ruins;
  arch(R.x + Math.cos(.2 + 2 / 10 * 6.283) * 12.2, R.z + Math.sin(.2 + 2 / 10 * 6.283) * 12.2, 6.9, -(.2 + 2 / 10 * 6.283) + Math.PI / 2);
  arch(R.x + Math.cos(.2 + 7 / 10 * 6.283) * 12.2, R.z + Math.sin(.2 + 7 / 10 * 6.283) * 12.2, 6.9, -(.2 + 7 / 10 * 6.283) + Math.PI / 2);
  for (let i = 0; i < 14; i++) { // 흩어진 돌
    const a = rnd() * 6.283, rr = 6 + rnd() * 12, x = R.x + Math.cos(a) * rr, z = R.z + Math.sin(a) * rr;
    const b = add(scene, new T.BoxGeometry(.8 + rnd() * 1.2, .5 + rnd() * .6, .7 + rnd()), stoneD, x, height(x, z) + .2, z); b.rotation.set(rnd() * .4, rnd() * 3, rnd() * .4);
  }
  // 길가의 아치 두 개 (방향 잡이)
  arch(-4, 71, height(-4, 71) - .2, .25, 2.6, 4.4, stoneD); arch(-1, -27, height(-1, -27) - .2, .1, 3, 5, stoneD);

  // ── 떠 있는 섬
  const islandTop = dawnMat(new T.MeshLambertMaterial(), 0x2a2618, 0x5d8a33);
  for (const p of layout.platforms.filter(p => p.kind === 'island')) {
    const g = new T.Group(); g.position.set(p.x, p.top, p.z);
    const top = new T.CylinderGeometry(p.r, p.r * .93, .9, 22, 1); top.translate(0, -.45, 0);
    { const a = top.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), d = Math.hypot(x, z); if (d > p.r * .5) { const k = 1 + (vnoise(x * .7 + p.x, z * .7) - .5) * .12; a.setX(i, x * k); a.setZ(i, z * k); } } top.computeVertexNormals(); }
    add(g, top, islandTop, 0, 0, 0);
    const ug = new T.SphereGeometry(p.r * .98, 12, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); ug.scale(1, p.thick * 1.25 / p.r, 1); { const a = ug.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = 1 - Math.pow(Math.max(0, -y / (p.thick * 1.25)), 1.4) * .45; a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } } const under = lumpy(ug, .3, .5, p.x); under.translate(0, -.75, 0);
    add(g, under, stoneD);
    for (let i = 0; i < 3; i++) { const a = rnd() * 6.283, rr = p.r * (.3 + rnd() * .5), s = .25 + rnd() * .5; const c = add(g, new T.OctahedronGeometry(s, 0), glowMat(0xffb85a, .0), Math.cos(a) * rr, -p.thick * (.9 + rnd() * .5), Math.sin(a) * rr, false); c.scale.y = 2.4; c.userData.crystal = true; world.crystals = world.crystals || []; world.crystals.push(c); }
    scene.add(g);
  }
  column(52, -22.5, 25, 3.2, true); column(63.5, -24, 25, 5, false);

  // ── 상승기류
  const draftMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uTime: U.uTime, uNoise: U.uNoise },
    vertexShader: 'varying vec2 vUv;varying float vF;void main(){vUv=uv;vF=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv;varying float vF;uniform float uTime;uniform sampler2D uNoise;void main(){float s=texture2D(uNoise,vec2(vUv.x*4.+vUv.y*.35,vUv.y*.22-uTime*.3)).a;s=pow(smoothstep(.42,.8,s),2.);float s2=texture2D(uNoise,vec2(vUv.x*9.-vUv.y*.2,vUv.y*.3-uTime*.55)).b;s+=pow(smoothstep(.55,.85,s2),2.)*.6;float f=smoothstep(0.,.18,vUv.y)*(1.-smoothstep(.35,1.,vUv.y));gl_FragColor=vec4(vec3(1.,.85,.6)*s*f*.16*(.2+.8*vF),1.);}`,
  });
  for (const u of layout.updrafts) {
    const h = u.top - u.base + 3, m = new T.Mesh(new T.CylinderGeometry(u.r * .85, u.r, h, 20, 1, true), draftMat); m.position.set(u.x, u.base + h / 2, u.z); scene.add(m);
    const ring = add(scene, new T.TorusGeometry(u.r, .09, 6, 40), glowMat(0xffe2a8, 1.6), u.x, u.base + .12, u.z, false); ring.rotation.x = Math.PI / 2;
    world.updrafts.push({ ...u, mesh: m, ring });
  }

  // ── 봉화
  const flameMat = (inner) => new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, uniforms: { uTime: U.uTime, uNoise: U.uNoise, uAmt: { value: 0 } },
    vertexShader: `varying vec2 vUv;varying float vF;uniform float uTime,uAmt;uniform sampler2D uNoise;void main(){vUv=uv;vec3 p=position;float n=texture2D(uNoise,vec2(uv.x*1.5,uv.y*.7-uTime*${inner ? '.9' : '.7'})).r-.5;p.xz*=1.+n*uv.y*1.5;p.x+=sin(uTime*3.+uv.y*5.)*.12*uv.y;p.y*=uAmt*(1.+n*.5);p.xz*=uAmt;vec4 mv=modelViewMatrix*vec4(p,1.);vF=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec2 vUv;varying float vF;uniform float uTime;uniform sampler2D uNoise;void main(){float n=texture2D(uNoise,vec2(vUv.x*2.,vUv.y*1.2-uTime*1.3)).g;float a=(1.-smoothstep(.1,1.,vUv.y+n*.45))*pow(vF,1.4);vec3 c=mix(vec3(1.,.42,.1),vec3(1.,.86,.5),(1.-smoothstep(.0,.6,vUv.y+n*.3)));gl_FragColor=vec4(c*a*${inner ? '5.5' : '2.4'},1.);}`,
  });
  const flameG = new T.LatheGeometry([[0, 0], [.55, .15], [.75, .7], [.55, 1.6], [.25, 2.5], [0, 3.2]].map(p => new T.Vector2(p[0], p[1])), 18);
  { const uv = flameG.attributes.uv, p = flameG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), p.getY(i) / 3.2); }
  const beamMat = () => new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, uniforms: { uAmt: { value: 0 }, uTime: U.uTime, uNoise: U.uNoise },
    vertexShader: 'varying vec2 vUv;varying float vF;void main(){vUv=uv;vF=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vUv;varying float vF;uniform float uAmt,uTime;uniform sampler2D uNoise;void main(){float n=texture2D(uNoise,vec2(vUv.x,vUv.y*2.-uTime*.25)).r;float a=pow(1.-vUv.y,1.6)*pow(vF,2.)*(.6+.6*n);gl_FragColor=vec4(vec3(1.,.68,.32)*a*uAmt,1.);}',
  });
  function makeBeacon(x, y, z, scale = 1) {
    const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(scale);
    add(g, new T.CylinderGeometry(2.5, 2.8, .5, 8), stone, 0, .25, 0); add(g, new T.CylinderGeometry(2, 2.3, .5, 8), stone, 0, .75, 0); add(g, new T.CylinderGeometry(1.5, 1.8, .5, 8), stoneD, 0, 1.25, 0);
    add(g, lumpy(new T.CylinderGeometry(.72, 1.05, 2.8, 8, 4), .07, 1.2, 1), stone, 0, 2.9, 0);
    const rune = add(g, new T.TorusGeometry(.92, .06, 6, 24), glowMat(0x7f95d8, .9), 0, 2.4, 0, false); rune.rotation.x = Math.PI / 2;
    const rune2 = add(g, new T.TorusGeometry(.82, .045, 6, 24), rune.material, 0, 3.3, 0, false); rune2.rotation.x = Math.PI / 2;
    add(g, new T.CylinderGeometry(1.55, .8, .9, 10, 1), stoneD, 0, 4.75, 0);
    const rim = add(g, new T.TorusGeometry(1.55, .11, 8, 28), goldTrim.clone(), 0, 5.2, 0, false); rim.rotation.x = Math.PI / 2;
    const coal = add(g, new T.CylinderGeometry(1.4, 1.4, .1, 16), glowMat(0xff9a3c, 0), 0, 5.15, 0, false);
    const fo = new T.Mesh(flameG, flameMat(false)), fi = new T.Mesh(flameG, flameMat(true)); fo.position.y = fi.position.y = 5.1; fo.scale.set(1.8, 1.7, 1.8); fi.scale.set(1, 1.1, 1); g.add(fo, fi);
    const beam = new T.Mesh(new T.CylinderGeometry(1.3, .38, 150, 16, 1, true), beamMat()); beam.position.y = 80; g.add(beam);
    const light = new T.PointLight(0xffb866, 0, 46, 1.5); light.position.y = 6.5; g.add(light);
    scene.add(g);
    const b = {
      group: g, x, y, z, lit: 0, target: 0, light, power: 0,
      set(on, instant) { b.target = on ? 1 : 0; if (instant) b.lit = b.target; },
      update(dt, time) {
        b.lit += (b.target - b.lit) * Math.min(1, dt * 1.6);
        const f = b.lit, fl = .88 + .12 * Math.sin(time * 9) + .08 * Math.sin(time * 23.7);
        fo.material.uniforms.uAmt.value = f; fi.material.uniforms.uAmt.value = f; fo.visible = fi.visible = beam.visible = f > .01;
        beam.material.uniforms.uAmt.value = f * .55; light.intensity = f * 62 * fl * scale; b.power = f * 62 * fl * scale;
        rim.material.emissiveIntensity = .25 + f * 2.2; coal.material.emissiveIntensity = f * 4; rune.material.emissiveIntensity = .9 * (1 - f) + f * .1;
        if (f > .5) rune.material.emissive.setHex(0xffc878);
      },
    };
    return b;
  }
  for (const bc of BEACONS) { const b = makeBeacon(bc.x, surface(bc.x, bc.z) - .1, bc.z); b.id = bc.id; world.beacons.push(b); }

  // ── 물가의 등불
  for (const l of layout.lanterns) {
    const y = height(l.x, l.z), g = new T.Group(); g.position.set(l.x, y - .1, l.z);
    add(g, new T.CylinderGeometry(.6, .8, .5, 7), stone, 0, .25, 0); add(g, new T.CylinderGeometry(.3, .42, 1.1, 7), stoneD, 0, 1.05, 0); add(g, new T.BoxGeometry(1.1, .16, 1.1), stone, 0, 1.68, 0);
    for (const [dx, dz] of [[-.42, -.42], [.42, -.42], [-.42, .42], [.42, .42]]) add(g, new T.BoxGeometry(.11, .9, .11), stoneD, dx, 2.2, dz);
    add(g, new T.ConeGeometry(1, .7, 4), stone, 0, 3, 0).rotation.y = Math.PI / 4;
    const orb = add(g, new T.SphereGeometry(.34, 14, 10), glowMat(0x6f86c8, .7), 0, 2.2, 0, false);
    const marks = [];
    for (let i = 0; i < l.order; i++) marks.push(add(g, new T.SphereGeometry(.13, 8, 6), glowMat(0xcfdcff, 2.6), 0, 3.9, 0, false));
    scene.add(g);
    const o = { ...l, y, lit: false, orb, marks, pulse: 0, set(on) { o.lit = on; orb.material.emissive.setHex(on ? 0xffc060 : 0x6f86c8); orb.material.emissiveIntensity = on ? 4.5 : .7; for (const m of marks) m.material.emissive.setHex(on ? 0xffd28a : 0xcfdcff); } };
    world.lanterns.push(o);
  }
  // ── 징검돌
  const stepG = lumpy(new T.CylinderGeometry(1.35, 1.1, 2, 7, 2), .1, .9, 6);
  for (const p of layout.stones) {
    const g = new T.Group(); g.position.set(p.x, p.top - 1, p.z); g.rotation.y = rnd() * 6;
    add(g, stepG, stone); const ring = add(g, new T.TorusGeometry(.8, .05, 6, 20), glowMat(0xffc878, 0), 0, 1.02, 0, false); ring.rotation.x = Math.PI / 2;
    scene.add(g); world.stones.push({ p, g, ring });
  }

  // ── 성채 앞 무대와 성채
  const A = SPOTS.arena, CT = SPOTS.citadel, cy = 13.5;
  {
    const g = new T.Group(); g.position.set(CT.x, cy, CT.z); scene.add(g);
    const wall = stoneMat(0x7d7366), wallD = stoneMat(0x4d443b);
    for (const s of [-1, 1]) {
      add(g, new T.BoxGeometry(13, 11, 4.5), wall, s * 10.5, 5.5, 0);
      const tw = add(g, lumpy(new T.CylinderGeometry(3.6, 4.3, 22, 9, 6), .04, .5, s), wall, s * 18, 11, 1); tw.castShadow = true;
      add(g, new T.CylinderGeometry(4.4, 3.8, 1.4, 9), wallD, s * 18, 22.5, 1); add(g, new T.ConeGeometry(4.2, 7, 9), wallD, s * 18, 26.6, 1);
      for (let i = 0; i < 5; i++) add(g, new T.BoxGeometry(1.4, 1.3, 1), wallD, s * (5.6 + i * 2.5), 11.6, 1.8);
    }
    add(g, new T.BoxGeometry(9, 4, 4.5), wall, 0, 9, 0);
    for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; const b = add(g, new T.BoxGeometry(1.5, 1.2, 4.8), wallD, Math.cos(a) * 3.6, 4.6 + Math.sin(a) * 2.6, 0); b.rotation.z = a - Math.PI / 2; }
    const keep = add(g, lumpy(new T.CylinderGeometry(5.2, 7.4, 34, 8, 8), .035, .4, 9), wall, 0, 17, -11); keep.castShadow = true;
    add(g, new T.CylinderGeometry(6.6, 5.4, 1.6, 8), wallD, 0, 34.6, -11);
    add(g, new T.CylinderGeometry(3.2, 1.6, 1.6, 10), wallD, 0, 36.6, -11);
    const rim = add(g, new T.TorusGeometry(3.2, .2, 8, 30), goldTrim.clone(), 0, 37.4, -11, false); rim.rotation.x = Math.PI / 2;
    const gate = add(g, new T.PlaneGeometry(6.4, 7), new T.ShaderMaterial({
      transparent: true, depthWrite: false, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), uTime: U.uTime, uNoise: U.uNoise, uAmt: { value: 0 } },
      vertexShader: 'varying vec2 vUv;\n#include <fog_pars_vertex>\nvoid main(){vUv=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'varying vec2 vUv;uniform float uTime,uAmt;uniform sampler2D uNoise;\n#include <fog_pars_fragment>\nvoid main(){float n=texture2D(uNoise,vec2(vUv.x*.6,vUv.y*.5-uTime*.06)).r;float arch=step(length(vec2((vUv.x-.5)*1.15,max(vUv.y-.55,0.)*1.3)),.5);vec3 dark=vec3(.02,.014,.01);vec3 lit=vec3(1.,.78,.42)*(1.6+n*2.2)*(1.15-vUv.y*.5);gl_FragColor=vec4(mix(dark,lit,uAmt),arch);\n#include <fog_fragment>\n}',
    }), 0, 3.5, .3, false);
    const windows = [];
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .27, yy = 12 + (i % 3) * 6, rad = 7.4 - (yy / 34) * 2.2 + .06; const w = add(g, new T.BoxGeometry(.5, 1.5, .3), glowMat(0xffc878, 0), Math.sin(a) * rad, yy, -11 + Math.cos(a) * rad, false); w.rotation.y = a; windows.push(w); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) windows.push(add(g, new T.BoxGeometry(.45, 1.3, .3), glowMat(0xffc878, 0), s * 18, 8 + i * 5, 5.2, false));
    const great = makeBeacon(CT.x, cy + 32.5, CT.z - 11, 1.9); great.group.children.slice(0, 5).forEach(c => c.visible = false);
    world.citadel = { group: g, gate, windows, great, glow: 0, target: 0, x: CT.x, z: CT.z + 4.5, y: cy };
    // 계단
    for (let i = 0; i < 9; i++) add(scene, new T.BoxGeometry(9, .5, 1.3), wallD, 0, height(0, -86 - i * 1.15) + .05 + i * .02, -86 - i * 1.15 + 1.5);
  }
  // 무대를 막는 어둠의 장막
  const veil = new T.Mesh(new T.CylinderGeometry(A.r + 3.2, A.r + 3.2, 16, 48, 1, true), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: { uTime: U.uTime, uNoise: U.uNoise, uAmt: { value: 1 }, uGold: { value: 0 } },
    vertexShader: 'varying vec2 vUv;varying float vD;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader: `varying vec2 vUv;varying float vD;uniform float uTime,uAmt,uGold;uniform sampler2D uNoise;void main(){float n=texture2D(uNoise,vec2(vUv.x*5.,vUv.y*.6-uTime*.05)).r,n2=texture2D(uNoise,vec2(vUv.x*4.+uTime*.01,vUv.y*.7+uTime*.06)).g;
      float a=(1.-smoothstep(0.,.85,vUv.y+n*.45))*smoothstep(0.,.05,vUv.y)*(1.-smoothstep(60.,150.,vD));float vein=smoothstep(.62,.66,n2)*(1.-smoothstep(.69,.7,n2))*(1.-smoothstep(.2,.9,vUv.y))*(1.-smoothstep(30.,75.,vD));
      vec3 dark=mix(vec3(.02,.012,.03),vec3(.3,.2,.08),uGold*.3);vec3 glow=mix(vec3(.75,.4,1.6),vec3(2.4,1.6,.7),uGold);
      gl_FragColor=vec4(dark+glow*vein*.8,clamp(a*(.9-.55*uGold)+vein*.5,0.,1.)*uAmt);}`,
  }));
  veil.position.set(A.x, 9 + 7.5, A.z); veil.renderOrder = 3; scene.add(veil); world.veil = veil;

  // ── 출발지: 작은 야영터
  {
    const c = SPOTS.camp, y = height(c.x, c.z);
    const sx = c.x - 5, sz = c.z - 5, sy = height(sx, sz); const st = add(scene, lumpy(new T.CylinderGeometry(.3, .62, 3.4, 5, 4), .08, 1, 3), stoneD, sx, sy + 1.6, sz); st.rotation.set(.04, .5, -.05);
    const rn = add(scene, new T.TorusGeometry(.2, .03, 6, 18), glowMat(0xffc878, 2.4), sx + .1, sy + 2.3, sz + .46, false);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; add(scene, new T.BoxGeometry(.5, .3, .35), stoneD, c.x + 2.6 + Math.cos(a) * .8, y + .12, c.z + 1 + Math.sin(a) * .8).rotation.y = -a; }
    add(scene, new T.ConeGeometry(.3, .36, 6), glowMat(0xff8a3c, 1.1), c.x + 2.6, y + .2, c.z + 1, false);
  }

  // ── 빛의 조각
  const shardG = new T.OctahedronGeometry(.3, 0); shardG.scale(.75, 1.5, .75);
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,224,170,1)'); gr.addColorStop(.25, 'rgba(255,190,110,.45)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  world.haloTex = haloTex;
  const shardMat = glowMat(0xffc46a, 3.2), haloMat = new T.SpriteMaterial({ map: haloTex, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: .8 });
  for (const s of layout.shards) {
    const g = new T.Group(); g.position.set(s.x, s.y, s.z);
    const m = new T.Mesh(shardG, shardMat); g.add(m); const h = new T.Sprite(haloMat); h.scale.setScalar(1.7); g.add(h);
    scene.add(g); world.shards.push({ ...s, g, m, taken: false, ph: rnd() * 6 });
  }

  // ── 반딧불 같은 빛 입자
  {
    const n = 520, pos = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) { let x, z; do { x = (rnd() - .5) * 230; z = (rnd() - .5) * 230; } while (Math.hypot(x, z) > 112); pos[i * 3] = x; pos[i * 3 + 1] = Math.max(surface(x, z), 0) + .5 + rnd() * 3.2; pos[i * 3 + 2] = z; seed[i] = rnd(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new T.BufferAttribute(seed, 1));
    const pts = new T.Points(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { uTime: U.uTime, uScale: { value: 1 }, uDawnTo: U.uDawnTo },
      vertexShader: 'attribute float aSeed;uniform float uTime,uScale;varying float vA;void main(){vec3 p=position;float t=uTime*(.3+aSeed*.4)+aSeed*50.;p+=vec3(sin(t)*1.4,sin(t*1.7)*.6,cos(t*.8)*1.4);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA=.45+.55*sin(uTime*(1.+aSeed*2.)+aSeed*30.);vA*=smoothstep(2.,7.,-mv.z);gl_PointSize=min(uScale*(2.+aSeed*3.)*(60./max(-mv.z,1.)),22.*uScale);}',
      fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(0.,.5,d));gl_FragColor=vec4(vec3(1.,.78,.42)*a*a*vA*2.2,1.);}',
    }));
    pts.frustumCulled = false; scene.add(pts); world.motes = pts;
  }

  const tmpC = new T.Color();
  world.update = (dt, time, focus, feet) => {
    grassU.uFocus.value.set(focus.x, focus.z); grassU.uFeet.value.copy(feet); grassU.fogDensity.value = scene.fog.density;
    const ld = U.uDawnFrom.value + (U.uDawnTo.value - U.uDawnFrom.value) * smooth(0, 1, atmo.state.t);
    for (const d of world.dawnMats) d.mat.color.copy(d.night).lerp(d.day, ld);
    for (let i = 0; i < 3; i++) { const b = world.beacons[i]; b.update(dt, time); U.uLamp.value[i].set(b.x, b.y + 6.5, b.z, b.power); }
    const ct = world.citadel; ct.great.update(dt, time); ct.glow += (ct.target - ct.glow) * Math.min(1, dt * .8);
    U.uLamp.value[3].set(ct.great.x, ct.great.y + 8, ct.great.z, ct.great.power);
    ct.gate.material.uniforms.uAmt.value = ct.glow; for (const w of ct.windows) w.material.emissiveIntensity = ct.glow * 3.5;
    for (const s of world.shards) if (!s.taken) { s.m.rotation.y = time * 1.6 + s.ph; s.g.position.y = s.y + Math.sin(time * 2 + s.ph) * .18; }
    for (const s of world.stones) { const tgt = s.p.active ? s.p.riseTo : -1.6; s.p.top += (tgt - s.p.top) * Math.min(1, dt * 1.4); s.g.position.y = s.p.top - 1; s.ring.material.emissiveIntensity = s.p.active ? 2.2 : 0; }
    for (const l of world.lanterns) { l.pulse = Math.max(0, l.pulse - dt * 2); l.orb.scale.setScalar(1 + l.pulse * .6); l.marks.forEach((m, i) => { const a = time * 1.2 + i / l.marks.length * 6.283; m.position.set(Math.cos(a) * .55, 3.95 + Math.sin(time * 2 + i) * .06, Math.sin(a) * .55); }); }
    if (world.crystals) for (const c of world.crystals) c.material.emissiveIntensity = ld * 2.4;
    for (const u of world.updrafts) u.ring.material.emissiveIntensity = 1.3 + Math.sin(time * 3) * .5;
  };
  world.setQuality = q => { setGrass(q); world.motes.material.uniforms.uScale.value = q === 'high' ? 1 : .8; };
  return world;
}
