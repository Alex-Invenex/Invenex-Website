import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { HERO_SETS } from '@/lib/v2/home-data'

/*
 * The homepage hero, ported from the approved mockup: two procedural phones
 * on a photographer's sweep lit in each client's colours. As the pinned hero
 * scrolls, the front phone turns edge-on, swaps to the next client's mobile
 * site and turns back; the backdrop, frame metal and site colour follow.
 * Behind the phones is a photo of the client's world: it shifts with the
 * pointer, ripples where the pointer moves, and the next one spreads out from
 * the phones as they turn. The phones can be dragged round, and a tap on them
 * asks for the next client.
 * Framework-free; the hero component owns the DOM and calls destroy().
 */

export type HeroSceneOptions = {
  canvas: HTMLCanvasElement
  frame: HTMLElement
  pin: HTMLElement
  segs: HTMLElement[]
  reduce: boolean
  onClient: (i: number, dark: boolean) => void
  onTap: () => void
  onVisible: (on: boolean) => void
  onProgress: (f: number) => void
  onLoaded: () => void
}

const N = HERO_SETS.length
// where each photo is centred when it is cropped to a phone screen (0 left, 1 right)
const FOCUS: Record<string, number> = { grabtogo: 0.7, lamirage: 0.72, alshahama: 0.7, sebans: 0.75, ziera: 0.7 }

const BG_FRAG = `uniform vec3 uBg,uAcc;uniform float uT,uAsp,uCau,uHz,uMo;uniform vec2 uC,uM,uP,uV;uniform sampler2D uA,uB;uniform vec2 uOn,uF;uniform float uR,uMob;varying vec2 vUv;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+17.1;a*=.5;}return v;}
  float caus(vec2 p,float t){vec2 q=p*6.;float c=0.;for(int i=0;i<3;i++){float k=float(i);
    q+=vec2(sin(q.y*1.3+t*.8+k),cos(q.x*1.1-t*.6+k*1.7))*.55;c+=1./(1.+18.*abs(sin(q.x)*sin(q.y)));}return c/3.;}
  // the photo, cropped to cover the frame, zoomed a little so it has room to shift
  vec3 pic(sampler2D t,float z,float fx){vec2 u=vUv-.5;float ia=16./9.;u*=uAsp>ia?vec2(1.,ia/uAsp):vec2(uAsp/ia,1.);
    float sp=.5-.5*min(1.,uAsp/ia);u/=z;
    vec2 d=(vUv-uP)*vec2(uAsp,1.);u-=uV*exp(-dot(d,d)*9.)*.5;u+=uM*vec2(-.05,.035);
    return texture2D(t,clamp(vec2(.5+clamp(fx-.5,-sp,sp),.5)+u,.001,.999)).rgb;}
  void main(){vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y-.5);
    float L=dot(uBg,vec3(.2126,.7152,.0722)),lb=smoothstep(.08,.45,L);
    vec3 lite=mix(uBg*2.3+uAcc*.05,uBg+(1.-uBg)*.36,lb);
    float hz=exp(-pow((p.y-uHz)/.24,2.)),fl=smoothstep(uHz+.05,uHz-.25,p.y);
    vec3 col=uBg*mix(.74,.9,lb)*(1.+.24*hz)*(1.-.18*fl*smoothstep(uHz-.1,-.5,p.y));
    vec2 w=p*1.1+vec2(uT*.035,-uT*.022);
    vec2 q=vec2(fbm(w+uM*.2),fbm(w+vec2(5.2,1.3)-uM*.1));
    float f=fbm(p*1.4+2.3*q+vec2(-uT*.05,uT*.03));
    vec3 tint=mix(uBg,uAcc,mix(.5,.32,lb));
    float side=mix(.35,1.,smoothstep(-.45*uAsp,.15*uAsp,p.x+uC.x*.4));
    col=mix(col,tint*mix(1.2,1.08,lb),smoothstep(.45,.88,f)*mix(.42,.55,lb)*side);
    vec2 kc=uC+vec2(.07*sin(uT*.19),.05*cos(uT*.23))+uM*vec2(.1,-.06);
    float key=exp(-dot(p-kc,p-kc)*2.4);
    col=mix(col,lite,key*.72);col+=uAcc*key*.07*(1.-lb);
    float pool=exp(-(pow((p.x-kc.x)/.6,2.)+pow((p.y-uHz+.16)/.11,2.)));
    col=mix(col,lite,pool*.32);
    if(uCau>.01)col+=mix(uAcc,vec3(1.),.35)*pow(caus(p*vec2(1.,2.4)+vec2(0.,uT*.015),uT),1.6)*uCau*.34*(.2+.8*fl);
    float sd=p.x*.85+p.y*.5-(mod(uT*.13,3.4)-1.7);col=mix(col,lite,exp(-sd*sd*20.)*.11*uMo);
    float e=length(p-uC)+(fbm(p*3.+uT*.05)-.5)*.3;
    float rad=uR*(uAsp*.5+1.05);
    float m=smoothstep(rad,rad-.22,e)*step(.001,uR);
    vec3 pa=mix(col,pic(uA,1.1+uR*.12,uF.x),uOn.x);
    vec3 pb=mix(col,pic(uB,1.24-uR*.14,uF.y),uOn.y);
    vec3 ph=mix(pa,pb,m);
    // keep the client's colour under the words: from the left on wide screens, from the top on phones
    float sc=mix(smoothstep(.66,.2,vUv.x)*.9,max(smoothstep(.37,.49,vUv.y)*.93,smoothstep(.27,.12,vUv.y)*.85),uMob);
    sc=max(sc,smoothstep(.17,.03,vUv.y)*.7);
    col=mix(ph,mix(uBg,lite,.18*key),sc);
    col*=1.-.16*pow(length(p/vec2(uAsp*.5+.2,.78)),2.2);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(h(gl_FragCoord.xy+fract(uT*7.)*311.)-.5)*.03;}`

const DUST_VERT = `attribute float aR;uniform float uT,uPx;varying float vA;
  void main(){vec3 p=position;p.y=mod(p.y+2.2+uT*(.04+.05*aR),4.4)-2.2;p.x+=sin(uT*.3+aR*6.28)*.15;
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(2.+5.*aR)*uPx*(7./-mv.z);
    vA=(.35+.65*aR)*smoothstep(2.2,1.6,abs(p.y));}`

const DUST_FRAG = `uniform vec3 uCol;uniform float uOp;varying float vA;
  void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uCol,smoothstep(.5,0.,d)*vA*uOp);}`

/** rounded rectangle, centred on the origin */
function rr(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI, false)
  return s
}

function flat(w: number, h: number, r: number, mat: THREE.Material, z: number, uv?: boolean) {
  const g = new THREE.ShapeGeometry(rr(w, h, r), 32)
  if (uv) {
    const p = g.attributes.position
    const u = g.attributes.uv
    for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  }
  const m = new THREE.Mesh(g, mat)
  m.position.z = z
  return m
}

const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** one phone's turn: hold, turn edge-on, swap to the next client, turn back, hold */
function turn(s: number) {
  const b = Math.min(N - 1, Math.floor(s))
  const f = s - b
  const u = b >= N - 1 ? 0 : sm(0.18, 0.82, f)
  return { i: u < 0.5 ? b : b + 1, a: u < 0.5 ? u * Math.PI : (u - 1) * Math.PI, b, u }
}

export function createHeroScene(o: HeroSceneOptions): { destroy(): void } | null {
  // check for WebGL on a throwaway canvas first, so a browser without it gets
  // the flat fallback quietly instead of three.js logging context errors
  const probe = document.createElement('canvas')
  const gl = probe.getContext('webgl2') || probe.getContext('webgl')
  if (!gl) return null
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true })
  } catch {
    return null
  }

  let later = false
  const manager = new THREE.LoadingManager(
    () => {
      // upload every screen to the GPU now, under the loader, not mid-hand-off
      Object.values(tex).forEach((t) => renderer.initTexture(t))
      window.setTimeout(o.onLoaded, 250)
      if (!later) {
        later = true
        const l = new THREE.TextureLoader()
        for (let i = 1; i < N; i++) world(i, l)
      }
    },
    (_u, loaded, total) => o.onProgress(loaded / total),
  )
  const C = HERO_SETS.map((s) => ({ bg: new THREE.Color(s.bg), fr: new THREE.Color(s.frame), acc: new THREE.Color(s.accent), cau: s.caustics, mo: s.motion }))

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50)
  cam.position.set(0, 0, 7)
  const pm = new THREE.PMREMGenerator(renderer)
  const envRT = pm.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = envRT.texture
  scene.environmentIntensity = 1.15
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(-3, 4, 5)
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xffffff, 0.8)
  fill.position.set(4, -1, 6)
  scene.add(fill)
  scene.add(new THREE.AmbientLight(0xffffff, 0.35))

  // the studio backdrop
  const bgMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uBg: { value: new THREE.Color() },
      uAcc: { value: new THREE.Color() },
      uT: { value: 0 },
      uAsp: { value: 1 },
      uCau: { value: 0 },
      uHz: { value: -0.3 },
      uC: { value: new THREE.Vector2(0.3, 0) },
      uM: { value: new THREE.Vector2() },
      uMo: { value: 1 },
      uP: { value: new THREE.Vector2(0.7, 0.5) },
      uV: { value: new THREE.Vector2() },
      uA: { value: null as THREE.Texture | null },
      uB: { value: null as THREE.Texture | null },
      uOn: { value: new THREE.Vector2() },
      uF: { value: new THREE.Vector2(0.5, 0.5) },
      uR: { value: 0 },
      uMob: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: BG_FRAG,
  })
  const bgq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat)
  bgq.frustumCulled = false
  bgq.renderOrder = -10
  scene.add(bgq)

  // dust in the light
  const DN = 70
  const dp = new Float32Array(DN * 3)
  const dr = new Float32Array(DN)
  for (let i = 0; i < DN; i++) {
    dp[i * 3] = (Math.random() - 0.5) * 7
    dp[i * 3 + 1] = (Math.random() - 0.5) * 4.4
    dp[i * 3 + 2] = -2.2 + Math.random() * 3.6
    dr[i] = Math.random()
  }
  const dg = new THREE.BufferGeometry()
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3))
  dg.setAttribute('aR', new THREE.BufferAttribute(dr, 1))
  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uCol: { value: new THREE.Color() }, uOp: { value: 0.4 }, uPx: { value: 1 } },
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
  })
  const dust = new THREE.Points(dg, dustMat)
  dust.frustumCulled = false
  scene.add(dust)

  // phones
  const D = 0.03
  const BT = 0.028
  const bodyGeo = new THREE.ExtrudeGeometry(rr(0.7, 1.48, 0.1), { depth: D, bevelEnabled: true, bevelThickness: BT, bevelSize: 0.028, bevelSegments: 10, curveSegments: 40 })
  bodyGeo.translate(0, 0, -D / 2)
  const FZ = D / 2 + BT
  const loader = new THREE.TextureLoader(manager)
  const tex: Record<string, THREE.Texture> = {}
  const maxAniso = renderer.capabilities.getMaxAnisotropy()
  const T = (name: string) => {
    if (!tex[name]) {
      const t = loader.load(`/home/hero3d/${name}.jpg`)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = maxAniso
      tex[name] = t
    }
    return tex[name]
  }
  HERO_SETS.forEach((s) => {
    T(s.key + '-a')
    T(s.key + '-b')
  })

  // the photos behind the phones: the first with the phones, the rest once the page is up
  const worlds: (THREE.Texture | null)[] = HERO_SETS.map(() => null)
  const on = HERO_SETS.map(() => 0)
  let dead = false
  const world = (i: number, l: THREE.TextureLoader) => {
    const small = window.innerWidth < 900
    l.load(`/home/hero3d/world-${HERO_SETS[i].key}${small ? '-m' : ''}.jpg`, (t) => {
      if (dead) return t.dispose()
      t.colorSpace = THREE.SRGBColorSpace
      t.generateMipmaps = false
      t.minFilter = THREE.LinearFilter
      renderer.initTexture(t)
      worlds[i] = t
      // the first arrives under the loader, so it is simply there
      if (!i) on[i] = 1
    })
  }
  world(0, loader)

  const lensGeo = new THREE.CylinderGeometry(0.055, 0.058, 0.024, 40)
  lensGeo.rotateX(Math.PI / 2)
  const glassGeo = new THREE.CircleGeometry(0.043, 40)
  const lensRim = new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: 0.9, roughness: 0.25 })
  const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0x0a0d18, metalness: 0.2, roughness: 0.05, clearcoat: 1 })
  const markRatio = 138 / 264
  const markMat = new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load('/home/brand/logo-white.png'), transparent: true, opacity: 0.85, depthWrite: false })

  type PhoneData = { metal: THREE.MeshPhysicalMaterial; back: THREE.MeshPhysicalMaterial; btn: THREE.MeshPhysicalMaterial; scr: THREE.MeshBasicMaterial }
  const phone = () => {
    const g = new THREE.Group()
    const metal = new THREE.MeshPhysicalMaterial({ color: 0xe3906b, metalness: 0.78, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.15 })
    g.add(new THREE.Mesh(bodyGeo, metal))
    g.add(flat(0.742, 1.522, 0.118, new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.4 }), FZ + 0.0008))
    const scr = new THREE.MeshBasicMaterial({ toneMapped: false })
    g.add(flat(0.696, 1.488, 0.093, scr, FZ + 0.0016, true))
    g.add(flat(0.742, 1.522, 0.118, new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.07, envMapIntensity: 2 }), FZ + 0.0024))
    const btnMat = new THREE.MeshPhysicalMaterial({ color: 0xe3906b, metalness: 0.78, roughness: 0.3 })
    const back = new THREE.MeshPhysicalMaterial({ color: 0xe3906b, metalness: 0.3, roughness: 0.45 })
    const b = flat(0.742, 1.522, 0.118, back, -FZ - 0.0008)
    b.rotation.y = Math.PI
    g.add(b)
    // the camera plate and the studio's mark, seen when a phone is turned round
    const plate = flat(0.3, 0.32, 0.08, btnMat, -FZ - 0.012)
    plate.rotation.y = Math.PI
    plate.position.set(0.18, 0.55, -FZ - 0.012)
    g.add(plate)
    ;[
      [0.245, 0.62],
      [0.245, 0.48],
      [0.115, 0.55],
    ].forEach(([x, y]) => {
      const rim = new THREE.Mesh(lensGeo, lensRim)
      rim.position.set(x, y, -FZ - 0.018)
      const glass = new THREE.Mesh(glassGeo, lensGlass)
      glass.position.set(x, y, -FZ - 0.0305)
      glass.rotation.y = Math.PI
      g.add(rim, glass)
    })
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2 * markRatio), markMat)
    mark.rotation.y = Math.PI
    mark.position.set(0, -0.02, -FZ - 0.003)
    g.add(mark)
    const btn = btnMat
    ;[
      [0.381, 0.28, 0.16],
      [-0.381, 0.36, 0.09],
      [-0.381, 0.18, 0.16],
      [-0.381, -0.02, 0.16],
    ].forEach(([x, y, h]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.008, h, 0.026), btn)
      m.position.set(x, y, 0)
      g.add(m)
    })
    g.userData = { metal, back, btn, scr } satisfies PhoneData
    return g
  }
  const rig = new THREE.Group()
  scene.add(rig)
  const P1 = phone()
  const P2 = phone()
  rig.add(P2, P1)

  // soft contact shadow under the pair
  const sc = document.createElement('canvas')
  sc.width = sc.height = 256
  const cx = sc.getContext('2d')
  if (cx) {
    const gr = cx.createRadialGradient(128, 128, 0, 128, 128, 128)
    gr.addColorStop(0, 'rgba(0,0,0,.55)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    cx.fillStyle = gr
    cx.fillRect(0, 0, 256, 256)
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, opacity: 0.42 }))
  shadow.rotation.x = -Math.PI / 2
  rig.add(shadow)

  const layout = () => {
    const w = o.frame.clientWidth
    const h = o.frame.clientHeight
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    const mob = w < 900
    const vh = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    const vw = vh * cam.aspect
    if (mob) {
      // fit the phones into the gap between the copy (headline, buttons) and
      // the caption, so they never sit on top of text, whatever the screen height
      const copy = o.frame.querySelector<HTMLElement>('.copy')
      const foot = o.frame.querySelector<HTMLElement>('.foot')
      const top = copy ? (copy.offsetTop + copy.offsetHeight) / h + 0.02 : 0.5
      const bottom = foot ? foot.offsetTop / h - 0.03 : 0.84
      const band = Math.max(0.18, bottom - top)
      const mid = (top + bottom) / 2
      // the pair of phones is about 1.8 units tall at scale 1
      rig.scale.setScalar(Math.min(0.68, vw / 2.25, (band * vh) / 1.8))
      rig.position.set(0.02, vh * (0.5 - mid), 0)
      bgMat.uniforms.uC.value.set(0, -0.2)
    } else {
      rig.scale.setScalar(Math.min(1.45, vh / 2.15))
      rig.position.set(vw * 0.2, -0.05, 0)
      bgMat.uniforms.uC.value.set(0.2 * cam.aspect, 0)
    }
    bgMat.uniforms.uAsp.value = cam.aspect
    bgMat.uniforms.uMob.value = mob ? 1 : 0
    bgMat.uniforms.uHz.value = (rig.position.y - 0.82 * rig.scale.y) / vh
    dustMat.uniforms.uPx.value = renderer.getPixelRatio()
    shadow.position.set(0.05, -0.93, 0)
  }
  window.addEventListener('resize', layout)
  // the copy's height (and so the phones' gap) settles once the web fonts load
  document.fonts?.ready.then(() => layout())
  layout()

  let mx = 0
  let my = 0
  let tx = 0
  let ty = 0
  let shown = -1
  let mt = 0
  const t0 = performance.now()
  let lastNow = t0
  const onPointer = (e: PointerEvent) => {
    tx = e.clientX / window.innerWidth - 0.5
    ty = e.clientY / window.innerHeight - 0.5
    const r = o.canvas.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = 1 - (e.clientY - r.top) / r.height
    if (e.pointerType === 'mouse' || held) {
      push.x += (x - at.x) * 0.5
      push.y += (y - at.y) * 0.5
    }
    at.set(x, y)
    if (held) {
      const dx = e.clientX - held.x
      held.moved += Math.abs(dx) + Math.abs(e.clientY - held.y)
      vel = dx * 0.011
      spin += vel
      tip = Math.max(-0.5, Math.min(0.5, tip + (e.clientY - held.y) * 0.004))
      held.x = e.clientX
      held.y = e.clientY
    } else if (e.pointerType === 'mouse') o.canvas.style.cursor = e.target === o.canvas && hit() ? 'grab' : ''
  }
  window.addEventListener('pointermove', onPointer)

  // the phones can be taken by hand: a sideways drag turns them, letting go
  // carries on and settles face-on; a tap without a drag asks for the next client
  const ray = new THREE.Raycaster()
  const at = new THREE.Vector2(0.7, 0.5)
  const push = new THREE.Vector2()
  const ndc = new THREE.Vector2()
  let held: { x: number; y: number; moved: number; t: number } | null = null
  let spin = 0
  let vel = 0
  let tip = 0
  let rest = 0
  let touched = false
  const hit = () => {
    ray.setFromCamera(ndc.set(at.x * 2 - 1, at.y * 2 - 1), cam)
    return ray.intersectObjects([P1, P2], true).length > 0
  }
  const onDown = (e: PointerEvent) => {
    if (e.button) return
    const r = o.canvas.getBoundingClientRect()
    at.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height)
    if (!hit()) return
    held = { x: e.clientX, y: e.clientY, moved: 0, t: performance.now() }
    vel = 0
    touched = true
    o.frame.classList.add('held')
    o.canvas.setPointerCapture(e.pointerId)
    o.canvas.style.cursor = 'grabbing'
  }
  const onUp = (e: PointerEvent) => {
    if (!held) return
    const tap = e.type === 'pointerup' && held.moved < 8 && performance.now() - held.t < 500
    held = null
    o.canvas.style.cursor = ''
    // settle on the full turn that the throw would reach
    rest = Math.round((spin + vel * 14) / (Math.PI * 2)) * Math.PI * 2
    if (tap) o.onTap()
  }
  o.canvas.addEventListener('pointerdown', onDown)
  o.canvas.addEventListener('pointerup', onUp)
  o.canvas.addEventListener('pointercancel', onUp)
  const prog = () => {
    const r = o.pin.getBoundingClientRect()
    const run = o.pin.offsetHeight - window.innerHeight
    return Math.min(1, Math.max(0, -r.top / run)) * (N - 1)
  }
  const col = new THREE.Color()
  const fr = new THREE.Color()
  const white = new THREE.Color(1, 1, 1)
  const setPhone = (P: THREE.Group, st: ReturnType<typeof turn>, side: string) => {
    const ud = P.userData as PhoneData
    ud.scr.map = T(HERO_SETS[st.i].key + side)
    ud.scr.needsUpdate = true
    return st.a
  }

  let visible = true
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    o.onVisible(visible)
  })
  io.observe(o.pin)

  let lag = 0
  let nudged = false
  let raf = 0
  const frameLoop = (now: number) => {
    raf = requestAnimationFrame(frameLoop)
    if (!visible) return
    const p = prog()
    const t = (now - t0) / 1000
    const s1 = turn(p)
    const s2 = turn(Math.max(0, p - 0.12))
    // colours follow the front phone's turn
    const nb = Math.min(N - 1, s1.b + 1)
    col.copy(C[s1.b].bg).lerp(C[nb].bg, s1.u)
    fr.copy(C[s1.b].fr).lerp(C[nb].fr, s1.u)
    const c0 = C[s1.b]
    const c1 = C[nb]
    const U = bgMat.uniforms
    const mo = c0.mo + (c1.mo - c0.mo) * s1.u
    // the motion clock runs at each client's pace and stops on a still set
    const dt = Math.min(0.05, (now - lastNow) / 1000)
    mt += o.reduce ? 0 : dt * mo
    lastNow = now
    U.uMo.value = mo
    U.uBg.value.copy(col)
    U.uAcc.value.copy(c0.acc).lerp(c1.acc, s1.u)
    U.uCau.value = c0.cau + (c1.cau - c0.cau) * s1.u
    U.uT.value = mt
    U.uM.value.set(mx, my)
    if (o.reduce) U.uM.value.set(0, 0)
    // the photos fade in over the colour as each one arrives
    for (let i = 0; i < N; i++) if (worlds[i] && on[i] < 1) on[i] = Math.min(1, on[i] + dt * 2)
    U.uA.value = worlds[s1.b]
    U.uB.value = worlds[nb]
    U.uOn.value.set(on[s1.b], on[nb])
    U.uF.value.set(FOCUS[HERO_SETS[s1.b].key], FOCUS[HERO_SETS[nb].key])
    U.uR.value = nb === s1.b ? 0 : s1.u
    push.multiplyScalar(0.92)
    U.uV.value.copy(push).clampLength(0, 0.12)
    if (o.reduce) U.uV.value.set(0, 0)
    U.uP.value.lerp(at, 0.2)
    // one small swing after a few seconds shows the phones can be moved
    if (!o.reduce && !touched && !nudged && t > 5 && p < 0.05) {
      nudged = true
      vel = 0.05
    }
    if (!held) {
      vel += (rest - spin) * 0.012
      vel *= 0.9
      spin += vel
      tip *= 0.92
    }
    lag += (spin - lag) * 0.14
    const lum = 0.2126 * col.r + 0.7152 * col.g + 0.0722 * col.b
    dustMat.uniforms.uT.value = mt
    dustMat.uniforms.uCol.value.copy(U.uAcc.value).lerp(white, 0.55)
    dustMat.uniforms.uOp.value = (lum < 0.1 ? 0.55 : 0) * mo
    o.frame.style.setProperty('--bg', '#' + col.getHexString())
    ;[P1, P2].forEach((P) => {
      const ud = P.userData as PhoneData
      ud.metal.color.copy(fr)
      ud.back.color.copy(fr).multiplyScalar(0.9)
      ud.btn.color.copy(fr)
    })
    const a1 = setPhone(P1, s1, '-a')
    const a2 = setPhone(P2, s2, '-b')
    if (s1.i !== shown) {
      shown = s1.i
      o.onClient(shown, HERO_SETS[shown].dark)
    }
    o.segs.forEach((g, j) => g.querySelector('i')?.style.setProperty('--f', String(Math.min(1, Math.max(0, p - j + 1)))))
    mx += (tx - mx) * 0.05
    my += (ty - my) * 0.05
    const fl = o.reduce ? 0 : Math.sin(t * 0.8) * 0.035
    const sway = o.reduce ? 0 : Math.sin(t * 0.5) * 0.05
    P1.position.set(-0.42, -0.04 + fl, 0.35)
    P1.rotation.set(0.1 + my * 0.3 + tip, -0.32 + a1 + mx * 0.6 + spin + sway, 0.13)
    P2.position.set(0.5, 0.2 - fl * 0.7, -0.45)
    P2.rotation.set(0.06 + my * 0.24 + tip * 0.8, -0.42 + a2 + mx * 0.5 + lag - sway, -0.06)
    rig.rotation.y = (p / (N - 1)) * 0.25 - 0.1
    renderer.render(scene, cam)
  }
  raf = requestAnimationFrame(frameLoop)

  return {
    destroy() {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', layout)
      dead = true
      window.removeEventListener('pointermove', onPointer)
      o.canvas.removeEventListener('pointerdown', onDown)
      o.canvas.removeEventListener('pointerup', onUp)
      o.canvas.removeEventListener('pointercancel', onUp)
      worlds.forEach((t) => t?.dispose())
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh
        m.geometry?.dispose()
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
        mats.forEach((mat) => {
          ;(mat as THREE.MeshBasicMaterial).map?.dispose()
          mat.dispose()
        })
      })
      Object.values(tex).forEach((t) => t.dispose())
      envRT.dispose()
      pm.dispose()
      renderer.dispose()
    },
  }
}
