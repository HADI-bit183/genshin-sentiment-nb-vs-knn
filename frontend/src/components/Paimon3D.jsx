import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { assetUrl } from './ui'

export default function Paimon3D({ size = 176, hovered = false, className = '' }) {
  const mountRef = useRef(null)
  const hoveredRef = useRef(hovered)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    hoveredRef.current = hovered
  }, [hovered])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let disposed = false
    const width = size
    const height = size

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100)
    camera.position.set(0, 0.08, 4.7)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NoToneMapping
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    // Bright, crisp Genshin Impact anime studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.15))
    scene.add(new THREE.HemisphereLight(0xf4f9ff, 0xfff0d8, 0.42))

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 0.55)
    keyLight.position.set(2.2, 3.8, 5.0)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x8fd6ff, 0.45)
    rimLight.position.set(-2.6, 2.4, -3.2)
    scene.add(rimLight)

    const paimonRoot = new THREE.Group()
    scene.add(paimonRoot)

    // Subtle 3D orbiting Primogem stars (wide orbit so they never block Paimon's face)
    const orbitGroup = new THREE.Group()
    scene.add(orbitGroup)
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xf5b82e })
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    const makeStar = (mat, s) => {
      const g = new THREE.Group()
      const v = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), mat)
      v.scale.set(0.48, 1.35, 0.4)
      const h = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), mat)
      h.scale.set(1.25, 0.45, 0.4)
      g.add(v, h)
      return g
    }
    const star1 = makeStar(skyMat, 0.08)
    const star2 = makeStar(goldMat, 0.07)
    orbitGroup.add(star1, star2)

    const basePath = assetUrl('models/paimon-fbx/')

    // Redirect FBX's embedded Chinese texture names to clean ASCII filenames
    const manager = new THREE.LoadingManager()
    manager.setURLModifier((url) => {
      const decoded = decodeURIComponent(url)
      if (decoded.includes('脸.jpg') || decoded.endsWith('face.jpg')) return `${basePath}face.jpg`
      if (decoded.includes('头发.jpg') || decoded.endsWith('hair.jpg')) return `${basePath}hair.jpg`
      if (decoded.includes('衣服.jpg') || decoded.endsWith('shirt.jpg')) return `${basePath}shirt.jpg`
      if (decoded.includes('披风') || decoded.endsWith('cape.jpg')) return `${basePath}cape.jpg`
      return url
    })

    const texLoader = new THREE.TextureLoader(manager)
    const loadTex = (file) => {
      const t = texLoader.load(`${basePath}${file}`)
      t.colorSpace = THREE.SRGBColorSpace
      return t
    }
    const textures = {
      face: loadTex('face.jpg'),
      hair: loadTex('hair.jpg'),
      shirt: loadTex('shirt.jpg'),
      cape: loadTex('cape.jpg'),
    }

    let mixer = null
    const loader = new FBXLoader(manager)
    loader.setPath(basePath)
    loader.setResourcePath(basePath)

    loader.load(
      'PaimonTest.fbx',
      (fbx) => {
        if (disposed) return

        // Bind exact textures & bright cel-shaded anime material properties
        fbx.traverse((child) => {
          if (!child.isMesh) return
          const mats = Array.isArray(child.material) ? child.material : [child.material]
          mats.forEach((mat) => {
            if (!mat) return
            const n = mat.name || ''
            let tex = mat.map
            if (n.includes('眼白') || n.includes('脸') || n.includes('皮肤')) tex = textures.face
            else if (n.includes('眼睛') || n.includes('头发')) tex = textures.hair
            else if (n.includes('衣服')) tex = textures.shirt
            else if (n.includes('披风')) tex = textures.cape

            if (tex) {
              tex.colorSpace = THREE.SRGBColorSpace
              mat.map = tex
              mat.emissive = new THREE.Color(0xffffff)
              mat.emissiveMap = tex
              mat.emissiveIntensity = n.includes('披风') ? 0.25 : 0.34
            }
            if (mat.color) mat.color.setRGB(1, 0.99, 0.98)
            if (mat.specular) mat.specular.setRGB(0.03, 0.03, 0.03)
            mat.side = THREE.DoubleSide
            if (n.includes('披风')) {
              mat.transparent = true
              mat.opacity = 0.96
            }
            mat.needsUpdate = true
          })
        })

        // Start official rigged skeletal idle animation first so bounding box matches animated pose
        if (fbx.animations && fbx.animations.length > 0) {
          mixer = new THREE.AnimationMixer(fbx)
          const action = mixer.clipAction(fbx.animations[0])
          action.setLoop(THREE.LoopRepeat, Infinity)
          action.play()
          mixer.update(0.01)
        }

        // Normalize scale & center cleanly inside the frame
        fbx.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(fbx)
        const center = box.getCenter(new THREE.Vector3())
        const dims = box.getSize(new THREE.Vector3())
        const maxDim = Math.max(dims.y, dims.x * 0.85, 0.001)
        const scale = 2.25 / maxDim

        fbx.scale.setScalar(scale)
        fbx.position.set(-center.x * scale, -center.y * scale, -center.z * scale)

        paimonRoot.add(fbx)
        setLoaded(true)
      },
      undefined,
      () => {}
    )

    // Subtle cursor gaze turn
    const mouse = { x: 0, y: 0 }
    const onMouseMove = (e) => {
      mouse.x = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1)
      mouse.y = THREE.MathUtils.clamp(-(e.clientY / window.innerHeight) * 2 + 1, -1, 1)
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    let rafId
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const excited = hoveredRef.current

      if (mixer) {
        mixer.timeScale = excited ? 1.35 : 1.0
        mixer.update(dt)
      }

      // Gentle cursor tracking + subtle float lift on hover
      paimonRoot.rotation.y = THREE.MathUtils.lerp(
        paimonRoot.rotation.y,
        mouse.x * 0.28 + Math.sin(t * 0.8) * 0.08,
        0.06
      )
      paimonRoot.rotation.x = THREE.MathUtils.lerp(paimonRoot.rotation.x, -mouse.y * 0.1, 0.06)
      paimonRoot.position.y = THREE.MathUtils.lerp(paimonRoot.position.y, excited ? 0.1 : 0, 0.08)

      // Wide 3D orbiting Primogem stars
      const a1 = t * 1.3
      star1.position.set(Math.cos(a1) * 1.3, 0.55 + Math.sin(a1) * 0.22, Math.sin(a1) * 0.85 - 0.2)
      star1.rotation.y = t * 2.4

      const a2 = -t * 1.0 + 2.6
      star2.position.set(Math.cos(a2) * 1.24, -0.45 + Math.cos(a2) * 0.18, Math.sin(a2) * 0.8 - 0.2)
      star2.rotation.y = -t * 2.1

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
      if (mixer) mixer.stopAllAction()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [size])

  return (
    <div
      style={{ width: size, height: size }}
      className={`pointer-events-none relative flex items-center justify-center select-none ${className}`}
    >
      {!loaded && (
        <img
          src={assetUrl('images/paimon-float.png')}
          alt="Memuat Paimon 3D"
          className="paimon-float absolute h-[84%] w-[84%] object-contain opacity-90"
        />
      )}
      <div
        ref={mountRef}
        style={{
          width: size,
          height: size,
          filter:
            'saturate(1.24) contrast(1.06) drop-shadow(0 0 1.2px #4A3E72) drop-shadow(0 8px 14px rgba(45,69,184,0.24))',
        }}
        className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
