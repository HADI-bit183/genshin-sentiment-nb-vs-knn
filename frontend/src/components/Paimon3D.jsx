import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { assetUrl } from './ui'

const smoothstep = (e0, e1, x) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

function rotX(x, y, z, py, pz, a) {
  const dy = y - py
  const dz = z - pz
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [x, py + dy * c - dz * s, pz + dy * s + dz * c]
}

function rotY(x, y, z, px, pz, a) {
  const dx = x - px
  const dz = z - pz
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [px + dx * c + dz * s, y, pz - dx * s + dz * c]
}

function rotZ(x, y, z, px, py, a) {
  const dx = x - px
  const dy = y - py
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [px + dx * c - dy * s, py + dx * s + dy * c, z]
}

export default function Paimon3D({ size = 168, hovered = false, className = '' }) {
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
    camera.position.set(0, 0.1, 4.75)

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
    renderer.toneMappingExposure = 1.1
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    // Bright anime studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.65))
    scene.add(new THREE.HemisphereLight(0xeef8ff, 0xfff3de, 0.85))

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.2)
    keyLight.position.set(2.5, 4.5, 5.2)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x9be2ff, 0.85)
    rimLight.position.set(-3.0, 2.5, -3.5)
    scene.add(rimLight)

    const paimonRoot = new THREE.Group()
    scene.add(paimonRoot)

    // Orbiting 3D Primogem sparkles
    const orbitGroup = new THREE.Group()
    scene.add(orbitGroup)

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffe47a,
      emissive: 0xffc83d,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.5,
    })
    const skyMat = new THREE.MeshStandardMaterial({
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
    const star1 = makeStar(skyMat, 0.1)
    const star2 = makeStar(goldMat, 0.088)
    orbitGroup.add(star1, star2)

    const riggedMeshes = []
    const basePath = assetUrl('models/paimon/')
    const mtlLoader = new MTLLoader()
    mtlLoader.setPath(basePath)
    mtlLoader.setResourcePath(basePath)

    mtlLoader.load('paimon.mtl', (materials) => {
      if (disposed) return
      materials.preload()

      Object.values(materials.materials).forEach((mat) => {
        mat.side = THREE.DoubleSide
        if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace
        if (mat.name === 'en') {
          mat.transparent = true
          mat.alphaTest = 0.08
          mat.depthWrite = false
        }
        if (mat.name === '$Material_6') {
          mat.transparent = true
          mat.opacity = 0.92
        }
        if (mat.specular) mat.specular.setRGB(0.06, 0.06, 0.06)
        mat.needsUpdate = true
      })

      const objLoader = new OBJLoader()
      objLoader.setMaterials(materials)
      objLoader.setPath(basePath)

      objLoader.load('paimon.obj', (obj) => {
        if (disposed) return

        // Pre-sculpt into adorable CHIBI proportions & build multi-joint weights
        // Anatomical pivots in original OBJ space:
        // Neck: Y=6.92 | Shoulders: X=±0.78, Y=6.12 | Elbows: X=±1.85, Y=5.55
        // Hips: X=±0.38, Y=3.65 | Knees: X=±0.44, Y=2.05 | Halo: Y>9.05
        obj.traverse((child) => {
          if (!child.isMesh || !child.geometry?.attributes?.position) return
          const posAttr = child.geometry.attributes.position
          const count = posAttr.count
          const matName = Array.isArray(child.material)
            ? child.material[0]?.name || ''
            : child.material?.name || ''

          const isHeadGroup =
            child.name.includes('脸') ||
            child.name.includes('眼') ||
            child.name.includes('头发') ||
            child.name.includes('表情') ||
            matName === '$Material_0' ||
            matName === '$Material_1' ||
            matName === '$Material_2' ||
            matName === '$Material_5' ||
            matName === 'en'

          const isCape = child.name.includes('披风') || matName === '$Material_6'
          const isBody = !isHeadGroup && !isCape

          const chibiBase = new Float32Array(count * 3)
          const headW = new Float32Array(count)
          const haloW = new Float32Array(count)
          const rArmW = new Float32Array(count)
          const rForeW = new Float32Array(count)
          const lArmW = new Float32Array(count)
          const lForeW = new Float32Array(count)
          const rLegW = new Float32Array(count)
          const rShinW = new Float32Array(count)
          const lLegW = new Float32Array(count)
          const lShinW = new Float32Array(count)
          const capeW = new Float32Array(count)

          for (let i = 0; i < count; i++) {
            let x = posAttr.array[i * 3]
            let y = posAttr.array[i * 3 + 1]
            let z = posAttr.array[i * 3 + 2]

            // 1. Compute joint weights in original space
            const isHalo = isBody && y > 9.05
            const hw = isHeadGroup ? 1.0 : isHalo ? 1.0 : isBody ? smoothstep(6.72, 7.18, y) : 0.0
            headW[i] = hw
            haloW[i] = isHalo ? 1.0 : 0.0

            if (isCape) {
              capeW[i] = smoothstep(6.4, 2.6, y)
            } else if (isBody && !isHalo) {
              // Arms (Y ~ 4.1..6.6, |X| > 0.72)
              if (y > 4.0 && y < 6.65 && z > -0.95) {
                if (x > 0.72) {
                  rArmW[i] = smoothstep(0.72, 1.25, x)
                  rForeW[i] = smoothstep(1.65, 2.25, x)
                } else if (x < -0.72) {
                  lArmW[i] = smoothstep(0.72, 1.25, -x)
                  lForeW[i] = smoothstep(1.65, 2.25, -x)
                }
              }
              // Legs (Y < 3.7)
              if (y < 3.75 && Math.abs(x) < 1.35) {
                if (x >= 0) {
                  rLegW[i] = smoothstep(3.75, 3.15, y)
                  rShinW[i] = smoothstep(2.25, 1.6, y)
                } else {
                  lLegW[i] = smoothstep(3.75, 3.15, y)
                  lShinW[i] = smoothstep(2.25, 1.6, y)
                }
              }
            }

            // 2. Apply ADORABLE CHIBI PROPORTION SCULPT:
            // Bigger, rounder cute head (1.30x) + compact shorter chibi torso & legs (0.76x)!
            const neckY = 6.92
            if (hw > 0) {
              const s = 1 + 0.30 * hw
              x = x * s
              y = neckY + (y - neckY) * (1 + 0.24 * hw)
              z = z * s
            }
            if (hw < 1) {
              const bw = 1 - hw
              // Shorten lower body & legs gently toward neck for cute chibi ratio
              y = y + (neckY - y) * 0.24 * bw
              // Slightly plump cute chibi torso/limbs
              x = x * (1 + 0.06 * bw)
              z = z * (1 + 0.06 * bw)
            }

            chibiBase[i * 3] = x
            chibiBase[i * 3 + 1] = y
            chibiBase[i * 3 + 2] = z
            posAttr.array[i * 3] = x
            posAttr.array[i * 3 + 1] = y
            posAttr.array[i * 3 + 2] = z
          }

          posAttr.needsUpdate = true
          child.geometry.computeVertexNormals()

          riggedMeshes.push({
            posAttr,
            chibiBase,
            headW,
            haloW,
            rArmW,
            rForeW,
            lArmW,
            lForeW,
            rLegW,
            rShinW,
            lLegW,
            lShinW,
            capeW,
            isCape,
          })
        })

        // Recompute bounds AFTER chibi sculpting and center cleanly
        const box = new THREE.Box3().setFromObject(obj)
        const center = box.getCenter(new THREE.Vector3())
        const dims = box.getSize(new THREE.Vector3())
        const scale = 2.25 / Math.max(dims.y, 0.001)
        obj.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
        obj.scale.setScalar(scale)

        paimonRoot.add(obj)
        setLoaded(true)
      })
    })

    // Cursor tracking
    const mouse = { x: 0, y: 0 }
    const onMouseMove = (e) => {
      mouse.x = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1)
      mouse.y = THREE.MathUtils.clamp(-(e.clientY / window.innerHeight) * 2 + 1, -1, 1)
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    // Choreographed Genshin Paimon Animation Loop:
    // 1. Natural relaxed chibi pose (arms lowered & elbows bent cutely, legs playfully bent!)
    // 2. Expressive head tilts & nods + cursor gaze
    // 3. Cheerful wave gesture + playful arm choreography
    // 4. Silky-smooth 360° fairy twirl with arms tucked gracefully!
    let rafId
    const clock = new THREE.Clock()
    let spinP = -1
    let nextSpin = 3.2

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const excited = hoveredRef.current

      if (triggerSpinRef.current && spinP < 0) {
        spinP = 0
        triggerSpinRef.current = false
      }
      if (spinP < 0) {
        nextSpin -= dt
        if (nextSpin <= 0) {
          spinP = 0
          nextSpin = 6.0
        }
      }

      let spinAngle = 0
      let spinLift = 0
      let spinWeight = 0
      if (spinP >= 0) {
        spinP += dt / (excited ? 0.95 : 1.35)
        if (spinP >= 1) {
          spinP = -1
        } else {
          spinAngle = easeInOutCubic(spinP) * Math.PI * 2
          spinWeight = Math.sin(spinP * Math.PI)
          spinLift = spinWeight * 0.22
        }
      }

      // Choreographed wave pulse every ~4.5s (or continuously when hovered!)
      const waveCycle = excited ? 1.0 : smoothstep(0.35, 0.85, Math.sin(t * 0.85)) * (1 - spinWeight)

      // Root floating motion + graceful 360° twirl
      paimonRoot.position.y = Math.sin(t * (excited ? 4.4 : 2.2)) * 0.095 + spinLift
      paimonRoot.position.x = Math.sin(t * 1.1) * 0.05
      paimonRoot.rotation.y = spinAngle + mouse.x * 0.22 + Math.sin(t * 0.8) * 0.1
      paimonRoot.rotation.z = Math.sin(t * 1.2) * 0.05 - spinWeight * 0.14
      paimonRoot.rotation.x = 0.04 + Math.sin(t * 1.8) * 0.04 + spinWeight * 0.1

      // Joint angles (in chibi sculpted space!)
      // Head: curious tilt + nod + cursor gaze
      const headYaw = mouse.x * 0.28 + Math.sin(t * 1.1) * 0.12
      const headPitch = -mouse.y * 0.14 + Math.sin(t * 2.2) * 0.06
      const headRoll = Math.sin(t * 1.45) * 0.11 + waveCycle * 0.08

      // Right arm: relaxed lowered chibi pose (-0.85 rad down from T-pose),
      // smoothly lifts into a cute cheerful wave during waveCycle!
      const rShoulderZ = -0.82 + waveCycle * (1.25 + Math.sin(t * (excited ? 11.5 : 7.0)) * 0.24) + Math.sin(t * 2.3) * 0.08
      const rShoulderY = 0.36 + spinWeight * 0.45 - waveCycle * 0.15
      const rElbowBend = 0.58 + waveCycle * (0.32 + Math.sin(t * (excited ? 11.5 : 7.0) + 0.5) * 0.22) + spinWeight * 0.4

      // Left arm: relaxed cute chibi pose tucked gently near waist/chest, flutters playfully
      const lShoulderZ = 0.86 - Math.sin(t * 2.3 + 0.8) * 0.12 - spinWeight * 0.2
      const lShoulderY = -0.42 - spinWeight * 0.4
      const lElbowBend = -0.68 - Math.sin(t * 2.6) * 0.14 - spinWeight * 0.35

      // Legs: classic floating Paimon pose (right leg slightly tucked & bent at knee, left leg gently swinging!)
      const rHipX = -0.24 + Math.sin(t * (excited ? 6.0 : 2.5)) * 0.18 - spinWeight * 0.25
      const rKneeX = 0.62 + Math.sin(t * (excited ? 6.0 : 2.5) - 0.6) * 0.22 + spinWeight * 0.35
      const lHipX = 0.12 + Math.sin(t * (excited ? 6.0 : 2.5) + Math.PI) * 0.18 - spinWeight * 0.18
      const lKneeX = 0.38 + Math.sin(t * (excited ? 6.0 : 2.5) + Math.PI - 0.6) * 0.2 + spinWeight * 0.28

      const haloBob = Math.sin(t * 3.2) * 0.16

      // Chibi-adjusted anatomical pivots
      const neckY = 6.92
      const shY = 6.31 // 6.12 sculpted toward 6.92 by 24%
      const rShX = 0.82
      const lShX = -0.82
      const elY = 5.88
      const rElX = 1.92
      const lElX = -1.92
      const hipY = 4.44
      const kneeY = 3.22

      for (let m = 0; m < riggedMeshes.length; m++) {
        const rm = riggedMeshes[m]
        const arr = rm.posAttr.array
        const base = rm.chibiBase
        const count = rm.posAttr.count

        for (let i = 0; i < count; i++) {
          let x = base[i * 3]
          let y = base[i * 3 + 1]
          let z = base[i * 3 + 2]

          if (rm.isCape) {
            const cw = rm.capeW[i]
            if (cw > 0.005) {
              const wave = Math.sin(t * 4.0 - y * 1.1 + x * 0.7) * 0.32 * cw
              x += wave * 0.4
              z += wave + spinWeight * 0.45 * cw
            }
          } else {
            const hw = rm.headW[i]
            if (hw > 0.005) {
              ;[x, y, z] = rotZ(x, y, z, 0, neckY, headRoll * hw)
              ;[x, y, z] = rotX(x, y, z, neckY, 0, headPitch * hw)
              ;[x, y, z] = rotY(x, y, z, 0, 0, headYaw * hw)
              if (rm.haloW[i] > 0.5) {
                y += haloBob
              }
            }

            const raw = rm.rArmW[i]
            if (raw > 0.005) {
              const rfw = rm.rForeW[i]
              if (rfw > 0.005) {
                ;[x, y, z] = rotY(x, y, z, rElX, 0.05, rElbowBend * rfw)
              }
              ;[x, y, z] = rotZ(x, y, z, rShX, shY, rShoulderZ * raw)
              ;[x, y, z] = rotY(x, y, z, rShX, 0.05, rShoulderY * raw)
            }

            const law = rm.lArmW[i]
            if (law > 0.005) {
              const lfw = rm.lForeW[i]
              if (lfw > 0.005) {
                ;[x, y, z] = rotY(x, y, z, lElX, 0.05, lElbowBend * lfw)
              }
              ;[x, y, z] = rotZ(x, y, z, lShX, shY, lShoulderZ * law)
              ;[x, y, z] = rotY(x, y, z, lShX, 0.05, lShoulderY * law)
            }

            const rlw = rm.rLegW[i]
            if (rlw > 0.005) {
              const rsw = rm.rShinW[i]
              if (rsw > 0.005) {
                ;[x, y, z] = rotX(x, y, z, kneeY, 0, rKneeX * rsw)
              }
              ;[x, y, z] = rotX(x, y, z, hipY, 0, rHipX * rlw)
            }

            const llw = rm.lLegW[i]
            if (llw > 0.005) {
              const lsw = rm.lShinW[i]
              if (lsw > 0.005) {
                ;[x, y, z] = rotX(x, y, z, kneeY, 0, lKneeX * lsw)
              }
              ;[x, y, z] = rotX(x, y, z, hipY, 0, lHipX * llw)
            }
          }

          arr[i * 3] = x
          arr[i * 3 + 1] = y
          arr[i * 3 + 2] = z
        }
        rm.posAttr.needsUpdate = true
      }

      // Orbiting 3D Primogem stars
      const a1 = t * 1.45
      star1.position.set(Math.cos(a1) * 1.08, 0.34 + Math.sin(a1 * 2) * 0.2, Math.sin(a1) * 0.9)
      star1.rotation.y = t * 2.5

      const a2 = -t * 1.15 + 2.4
      star2.position.set(Math.cos(a2) * 1.0, -0.22 + Math.cos(a2 * 2) * 0.16, Math.sin(a2) * 0.85)
      star2.rotation.y = -t * 2.2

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
