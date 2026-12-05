import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { assetUrl } from './ui'

const smoothstep = (edge0, edge1, x) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export default function Paimon3D({ size = 164, hovered = false, className = '' }) {
  const mountRef = useRef(null)
  const hoveredRef = useRef(hovered)
  const triggerSpinRef = useRef(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (hovered && !hoveredRef.current) {
      triggerSpinRef.current = true
    }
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
    camera.position.set(0, 0.12, 4.9)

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    // Bright anime-friendly 3-point lighting (no dark shadows on face)
    const ambient = new THREE.AmbientLight(0xffffff, 1.55)
    scene.add(ambient)

    const hemi = new THREE.HemisphereLight(0xeef8ff, 0xfff3de, 0.85)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.25)
    keyLight.position.set(2.5, 4.5, 5.0)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x9be2ff, 0.85)
    rimLight.position.set(-3.0, 2.5, -3.5)
    scene.add(rimLight)

    // Root pivot for Paimon
    const paimonRoot = new THREE.Group()
    scene.add(paimonRoot)

    // 3D Orbiting Primogem & Stardust Ring
    const orbitGroup = new THREE.Group()
    scene.add(orbitGroup)

    const goldSparkMat = new THREE.MeshStandardMaterial({
      color: 0xffe47a,
      emissive: 0xffc83d,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.5,
    })
    const skySparkMat = new THREE.MeshStandardMaterial({
      color: 0x8be4ff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.7,
      roughness: 0.15,
      metalness: 0.35,
    })

    const makeStar = (mat, s) => {
      const g = new THREE.Group()
      const v = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), mat)
      v.scale.set(0.5, 1.35, 0.4)
      const h = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), mat)
      h.scale.set(1.25, 0.45, 0.4)
      g.add(v, h)
      return g
    }

    const star1 = makeStar(skySparkMat, 0.11)
    const star2 = makeStar(goldSparkMat, 0.095)
    orbitGroup.add(star1, star2)

    const dustOrbs = Array.from({ length: 4 }, (_, i) => {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.03, 10, 10),
        i % 2 === 0 ? goldSparkMat : skySparkMat
      )
      orbitGroup.add(orb)
      return orb
    })

    // Deformable mesh entries for real-time arm gestures & billowing cape
    const deformables = []

    const basePath = assetUrl('models/paimon/')
    const mtlLoader = new MTLLoader()
    mtlLoader.setPath(basePath)
    mtlLoader.setResourcePath(basePath)

    mtlLoader.load(
      'paimon.mtl',
      (materials) => {
        if (disposed) return
        materials.preload()

        // Polish materials for clean anime look & double-sided 360° spin
        Object.values(materials.materials).forEach((mat) => {
          mat.side = THREE.DoubleSide
          if (mat.map) {
            mat.map.colorSpace = THREE.SRGBColorSpace
          }
          if (mat.name === 'en') {
            mat.transparent = true
            mat.alphaTest = 0.08
            mat.depthWrite = false
          }
          if (mat.name === '$Material_6') {
            mat.transparent = true
            mat.opacity = 0.92
          }
          if (mat.specular) {
            mat.specular.setRGB(0.08, 0.08, 0.08)
          }
          mat.needsUpdate = true
        })

        const objLoader = new OBJLoader()
        objLoader.setMaterials(materials)
        objLoader.setPath(basePath)

        objLoader.load(
          'paimon.obj',
          (obj) => {
            if (disposed) return

            // Compute bounds and normalize to a tidy 2.15-unit height centered at origin
            const box = new THREE.Box3().setFromObject(obj)
            const center = box.getCenter(new THREE.Vector3())
            const dims = box.getSize(new THREE.Vector3())
            const scale = 2.2 / Math.max(dims.y, 0.001)

            obj.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
            obj.scale.setScalar(scale)

            // Prepare smooth soft-weight deformation metadata for arms, cape & halo
            obj.traverse((child) => {
              if (!child.isMesh || !child.geometry?.attributes?.position) return
              const posAttr = child.geometry.attributes.position
              const basePos = new Float32Array(posAttr.array)
              const matName = Array.isArray(child.material)
                ? child.material[0]?.name || ''
                : child.material?.name || ''
              const isCape = child.name.includes('披风') || matName === '$Material_6'
              const isBodyOrArm =
                child.name.includes('衣服') ||
                child.name.includes('皮肤') ||
                matName === '$Material_3' ||
                matName === '$Material_4'

              if (isCape || isBodyOrArm) {
                const count = posAttr.count
                const rightArmW = new Float32Array(count)
                const leftArmW = new Float32Array(count)
                const capeW = new Float32Array(count)
                const haloW = new Float32Array(count)
                let active = false

                for (let i = 0; i < count; i++) {
                  const x = basePos[i * 3]
                  const y = basePos[i * 3 + 1]
                  const z = basePos[i * 3 + 2]

                  if (isCape) {
                    const cw = smoothstep(5.6, 1.5, y) * smoothstep(-0.3, -1.6, z)
                    capeW[i] = cw
                    if (cw > 0.01) active = true
                  } else if (isBodyOrArm) {
                    // Right arm (positive X, shoulder height Y ~ 3.5..6.3, not back cape)
                    if (x > 0.78 && y > 3.2 && y < 6.45 && z > -1.05) {
                      const w = smoothstep(0.78, 1.85, x) * smoothstep(3.2, 4.1, y) * smoothstep(6.45, 5.8, y)
                      rightArmW[i] = w
                      if (w > 0.01) active = true
                    }
                    // Left arm (negative X, shoulder height Y ~ 3.5..6.3)
                    if (x < -0.78 && y > 3.2 && y < 6.45 && z > -1.05) {
                      const w = smoothstep(0.78, 1.85, -x) * smoothstep(3.2, 4.1, y) * smoothstep(6.45, 5.8, y)
                      leftArmW[i] = w
                      if (w > 0.01) active = true
                    }
                    // Floating golden halo above head (Y > 9.05)
                    if (y > 9.05) {
                      haloW[i] = 1
                      active = true
                    }
                  }
                }

                if (active) {
                  deformables.push({
                    posAttr,
                    basePos,
                    rightArmW,
                    leftArmW,
                    capeW,
                    haloW,
                    isCape,
                  })
                }
              }
            })

            paimonRoot.add(obj)
            setLoaded(true)
          },
          undefined,
          () => {}
        )
      },
      undefined,
      () => {}
    )

    // Cursor gaze tracking
    const mouse = { x: 0, y: 0 }
    const onMouseMove = (e) => {
      mouse.x = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1)
      mouse.y = THREE.MathUtils.clamp(-(e.clientY / window.innerHeight) * 2 + 1, -1, 1)
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    // Choreographed 3D Animation Loop:
    // Smooth graceful 360° twirls + playful sway + interactive arm gestures + billowing cape!
    let rafId
    const clock = new THREE.Clock()
    let spinProgress = -1 // -1 = idle, 0..1 = performing graceful 360° twirl
    let nextAutoSpin = 2.6

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const excited = hoveredRef.current

      // Trigger graceful 360° twirl automatically every ~5.8s or on hover
      if (triggerSpinRef.current && spinProgress < 0) {
        spinProgress = 0
        triggerSpinRef.current = false
      }
      if (spinProgress < 0) {
        nextAutoSpin -= dt
        if (nextAutoSpin <= 0) {
          spinProgress = 0
          nextAutoSpin = 5.6
        }
      }

      let spinAngle = 0
      let spinLift = 0
      let spinTilt = 0
      if (spinProgress >= 0) {
        spinProgress += dt / (excited ? 0.95 : 1.35)
        if (spinProgress >= 1) {
          spinProgress = -1
        } else {
          const eased = easeInOutCubic(spinProgress)
          spinAngle = eased * Math.PI * 2
          spinLift = Math.sin(spinProgress * Math.PI) * 0.22
          spinTilt = Math.sin(spinProgress * Math.PI) * 0.16
        }
      }

      // 1. Living body motion (figure-8 drift + graceful spin + cursor look)
      const bob = Math.sin(t * (excited ? 4.4 : 2.1)) * (excited ? 0.13 : 0.09)
      paimonRoot.position.y = bob + spinLift
      paimonRoot.position.x = Math.sin(t * 1.1) * 0.06
      paimonRoot.rotation.y = spinAngle + mouse.x * 0.35 + Math.sin(t * 0.9) * 0.14
      paimonRoot.rotation.x = -mouse.y * 0.16 + Math.sin(t * 1.6) * 0.04 + spinTilt * 0.45
      paimonRoot.rotation.z = Math.sin(t * 1.3) * 0.06 - spinTilt * 0.5

      // 2. Real-time arm gestures, cape billowing & floating halo
      // Right arm: lively cheerful wave + playful forward gesture (NOT stiffly raised!)
      const rWave = Math.sin(t * (excited ? 9.5 : 3.8)) * (excited ? 0.42 : 0.26)
      const rSweep = Math.cos(t * 1.9) * 0.22
      // Left arm: expressive counter-sway & gentle flourish
      const lWave = Math.sin(t * (excited ? 8.0 : 2.9) + 1.4) * (excited ? 0.36 : 0.24)
      const lSweep = Math.sin(t * 1.7) * 0.24
      const haloBob = Math.sin(t * 3.2) * 0.14

      for (let d = 0; d < deformables.length; d++) {
        const item = deformables[d]
        const arr = item.posAttr.array
        const base = item.basePos
        const count = item.posAttr.count

        if (item.isCape) {
          const cwArr = item.capeW
          for (let i = 0; i < count; i++) {
            const w = cwArr[i]
            if (w <= 0.005) continue
            const bx = base[i * 3]
            const by = base[i * 3 + 1]
            const bz = base[i * 3 + 2]
            const flutter = Math.sin(t * 3.6 - by * 0.9 + bx * 0.6) * 0.28 * w
            arr[i * 3] = bx + flutter * 0.45
            arr[i * 3 + 1] = by + Math.cos(t * 2.8 + bx) * 0.08 * w
            arr[i * 3 + 2] = bz + flutter
          }
        } else {
          const rwArr = item.rightArmW
          const lwArr = item.leftArmW
          const hwArr = item.haloW
          for (let i = 0; i < count; i++) {
            const rw = rwArr[i]
            const lw = lwArr[i]
            const hw = hwArr[i]
            if (rw <= 0.005 && lw <= 0.005 && hw <= 0.005) continue

            const bx = base[i * 3]
            const by = base[i * 3 + 1]
            const bz = base[i * 3 + 2]

            if (rw > 0.005) {
              // Pivot around right shoulder (x=0.85, y=5.1, z=0.0)
              const dx = bx - 0.85
              const dy = by - 5.1
              const ang = (-0.28 + rWave) * rw
              const ca = Math.cos(ang)
              const sa = Math.sin(ang)
              arr[i * 3] = 0.85 + dx * ca - dy * sa
              arr[i * 3 + 1] = 5.1 + dx * sa + dy * ca
              arr[i * 3 + 2] = bz + (0.35 + rSweep) * rw * (dx * 0.45)
            } else if (lw > 0.005) {
              // Pivot around left shoulder (x=-0.85, y=5.1, z=0.0)
              const dx = bx + 0.85
              const dy = by - 5.1
              const ang = (0.32 + lWave) * lw
              const ca = Math.cos(ang)
              const sa = Math.sin(ang)
              arr[i * 3] = -0.85 + dx * ca - dy * sa
              arr[i * 3 + 1] = 5.1 + dx * sa + dy * ca
              arr[i * 3 + 2] = bz + (0.3 + lSweep) * lw * (-dx * 0.45)
            } else if (hw > 0.005) {
              arr[i * 3 + 1] = by + haloBob
            }
          }
        }
        item.posAttr.needsUpdate = true
      }

      // 3. 3D orbiting Primogem stars passing in front & behind Paimon
      const a1 = t * 1.4
      star1.position.set(Math.cos(a1) * 1.12, 0.3 + Math.sin(a1 * 2) * 0.2, Math.sin(a1) * 0.95)
      star1.rotation.y = t * 2.4

      const a2 = -t * 1.1 + 2.4
      star2.position.set(Math.cos(a2) * 1.04, -0.24 + Math.cos(a2 * 2) * 0.18, Math.sin(a2) * 0.88)
      star2.rotation.y = -t * 2.1

      dustOrbs.forEach((orb, idx) => {
        const ang = t * (0.95 + idx * 0.16) + idx * 1.55
        orb.position.set(
          Math.cos(ang) * (0.92 + (idx % 2) * 0.2),
          -0.32 + idx * 0.26 + Math.sin(ang * 2) * 0.1,
          Math.sin(ang) * 0.85
        )
        orb.scale.setScalar(0.7 + Math.sin(t * 4 + idx) * 0.35)
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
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
        style={{ width: size, height: size }}
        className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
