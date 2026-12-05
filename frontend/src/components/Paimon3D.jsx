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

// 5 distinct expressive Paimon animation states
const STATES = ['cheerful_wave', 'curious_peek', 'ballet_twirl', 'happy_bounce', 'proud_pose']

export default function Paimon3D({ size = 168, hovered = false, className = '' }) {
  const mountRef = useRef(null)
  const hoveredRef = useRef(hovered)
  const triggerHoverActionRef = useRef(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (hovered && !hoveredRef.current) {
      triggerHoverActionRef.current = true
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
    // NoToneMapping preserves crisp, vibrant, true Genshin anime texture colors without washing them out!
    renderer.toneMapping = THREE.NoToneMapping
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    // Balanced anime lighting (rich colors, zero washed-out pale overexposure)
    scene.add(new THREE.AmbientLight(0xfff5ec, 0.88))
    scene.add(new THREE.HemisphereLight(0xf0f6ff, 0xffe4c4, 0.28))

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 0.55)
    keyLight.position.set(2.4, 3.8, 4.6)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x7cc8ff, 0.32)
    rimLight.position.set(-2.8, 2.2, -3.2)
    scene.add(rimLight)

    const paimonRoot = new THREE.Group()
    scene.add(paimonRoot)

    // Subtle orbiting 3D Primogem sparkles (wide orbit so they never block Paimon's face)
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
    const star1 = makeStar(skyMat, 0.085)
    const star2 = makeStar(goldMat, 0.075)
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
        if (mat.map) {
          mat.map.colorSpace = THREE.SRGBColorSpace
        }
        // Rich, warm, non-pale anime color balance
        if (mat.color) {
          if (mat.name === '$Material_2' || mat.name === '$Material_0') {
            mat.color.setRGB(1.0, 0.94, 0.90) // warm healthy peach skin
          } else if (mat.name === '$Material_3' || mat.name === '$Material_4') {
            mat.color.setRGB(1.0, 0.96, 0.92) // rich ivory & gold trim
          } else if (mat.name === '$Material_6') {
            mat.color.setRGB(0.88, 0.92, 1.0) // vivid deep midnight galaxy cape
            mat.transparent = true
            mat.opacity = 0.96
          } else {
            mat.color.setRGB(0.98, 0.98, 1.0)
          }
        }
        if (mat.name === 'en') {
          mat.transparent = true
          mat.alphaTest = 0.08
          mat.depthWrite = false
        }
        if (mat.specular) mat.specular.setRGB(0.04, 0.04, 0.04)
        mat.needsUpdate = true
      })

      const objLoader = new OBJLoader()
      objLoader.setMaterials(materials)
      objLoader.setPath(basePath)

      objLoader.load('paimon.obj', (obj) => {
        if (disposed) return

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

            const isHalo = isBody && y > 9.05
            const hw = isHeadGroup ? 1.0 : isHalo ? 1.0 : isBody ? smoothstep(6.72, 7.18, y) : 0.0
            headW[i] = hw
            haloW[i] = isHalo ? 1.0 : 0.0

            if (isCape) {
              capeW[i] = smoothstep(6.4, 2.6, y)
            } else if (isBody && !isHalo) {
              if (y > 4.0 && y < 6.65 && z > -0.95) {
                if (x > 0.72) {
                  rArmW[i] = smoothstep(0.72, 1.25, x)
                  rForeW[i] = smoothstep(1.65, 2.25, x)
                } else if (x < -0.72) {
                  lArmW[i] = smoothstep(0.72, 1.25, -x)
                  lForeW[i] = smoothstep(1.65, 2.25, -x)
                }
              }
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

            // Adorable chibi proportions (bigger cute head + compact chibi body)
            const neckY = 6.92
            if (hw > 0) {
              const s = 1 + 0.30 * hw
              x = x * s
              y = neckY + (y - neckY) * (1 + 0.24 * hw)
              z = z * s
            }
            if (hw < 1) {
              const bw = 1 - hw
              y = y + (neckY - y) * 0.24 * bw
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

    const mouse = { x: 0, y: 0 }
    const onMouseMove = (e) => {
      mouse.x = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1)
      mouse.y = THREE.MathUtils.clamp(-(e.clientY / window.innerHeight) * 2 + 1, -1, 1)
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    // 5-State Choreographed Paimon Animation Machine (smoothly interpolated poses!)
    let rafId
    const clock = new THREE.Clock()
    let stateIdx = 0
    let stateTime = 0
    const STATE_DUR = [3.6, 3.4, 2.2, 3.0, 3.2]

    // Smoothed pose parameters for buttery cross-fades between all 5 animations
    const pose = {
      rootY: 0, rootX: 0, rootRotY: 0, rootRotX: 0, rootRotZ: 0,
      headYaw: 0, headPitch: 0, headRoll: 0,
      rShZ: -0.65, rShY: 0.25, rElY: 0.35,
      lShZ: 0.65, lShY: -0.25, lElY: -0.35,
      rHipX: -0.15, rKneeX: 0.45, lHipX: 0.1, lKneeX: 0.3,
    }
    const lerpPose = (k, target, speed) => {
      pose[k] = THREE.MathUtils.lerp(pose[k], target, speed)
    }

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const excited = hoveredRef.current

      if (triggerHoverActionRef.current) {
        stateIdx = 3 // jump immediately to happy_bounce on hover!
        stateTime = 0
        triggerHoverActionRef.current = false
      }

      stateTime += dt
      const dur = STATE_DUR[stateIdx]
      if (stateTime >= dur) {
        stateTime = 0
        stateIdx = (stateIdx + 1) % STATES.length
      }

      const cur = STATES[stateIdx]
      const u = Math.min(1, stateTime / dur)
      const blend = Math.min(1, dt * 7.5)

      // Compute target pose for each of the 5 distinct animations (all arms stay cleanly outside torso!)
      let tRootY = Math.sin(t * 2.4) * 0.08
      let tRootX = Math.sin(t * 1.1) * 0.05
      let tRootRotY = mouse.x * 0.2 + Math.sin(t * 0.8) * 0.08
      let tRootRotX = 0.03
      let tRootRotZ = Math.sin(t * 1.2) * 0.04
      let tHeadYaw = mouse.x * 0.25
      let tHeadPitch = -mouse.y * 0.12
      let tHeadRoll = Math.sin(t * 1.5) * 0.08
      let tRShZ = -0.62, tRShY = 0.22, tRElY = 0.3
      let tLShZ = 0.62, tLShY = -0.22, tLElY = -0.3
      let tRHipX = -0.18 + Math.sin(t * 2.6) * 0.14
      let tRKneeX = 0.48 + Math.sin(t * 2.6 - 0.5) * 0.16
      let tLHipX = 0.1 + Math.sin(t * 2.6 + Math.PI) * 0.14
      let tLKneeX = 0.34 + Math.sin(t * 2.6 + Math.PI - 0.5) * 0.16

      if (cur === 'cheerful_wave') {
        // 1. Cheerful greeting wave with right arm raised outward & waving smoothly
        tRShZ = 0.42 + Math.sin(t * 8.5) * 0.22
        tRShY = 0.18
        tRElY = 0.28 + Math.sin(t * 8.5 + 0.4) * 0.18
        tLShZ = 0.68
        tLShY = -0.24
        tLElY = -0.38
        tHeadRoll = 0.14 + Math.sin(t * 4.2) * 0.05
        tRootRotZ = -0.06
      } else if (cur === 'curious_peek') {
        // 2. Curious lean-in + alternating cute head tilt left & right + gentle hand flutter
        tRootRotX = 0.14
        tRootY = 0.04 + Math.sin(t * 3.0) * 0.06
        tHeadRoll = Math.sin(u * Math.PI * 2) * 0.24
        tHeadYaw = Math.sin(u * Math.PI * 2) * 0.22
        tRShZ = -0.42 + Math.sin(t * 4.5) * 0.12
        tRShY = 0.35
        tRElY = 0.45
        tLShZ = 0.42 - Math.sin(t * 4.5) * 0.12
        tLShY = -0.35
        tLElY = -0.45
        tRKneeX = 0.68
        tLKneeX = 0.58
      } else if (cur === 'ballet_twirl') {
        // 3. Silky-smooth 360° fairy twirl with graceful open-ballet arms & upward float
        const eased = easeInOutCubic(u)
        const lift = Math.sin(u * Math.PI)
        tRootRotY = eased * Math.PI * 2
        tRootY = lift * 0.24
        tRootRotZ = -lift * 0.16
        tRootRotX = lift * 0.1
        tRShZ = -0.25 + lift * 0.35
        tRShY = 0.28
        tRElY = 0.22
        tLShZ = 0.25 - lift * 0.35
        tLShY = -0.28
        tLElY = -0.22
        tRHipX = -0.28 * lift
        tRKneeX = 0.72 * lift + 0.25
        tLKneeX = 0.45 * lift + 0.2
      } else if (cur === 'happy_bounce') {
        // 4. Excited double-hop cheer with BOTH arms raised happily!
        const hop = Math.abs(Math.sin(t * (excited ? 6.5 : 5.2)))
        tRootY = hop * 0.26 - 0.04
        tRootRotZ = Math.sin(t * 5.2) * 0.1
        tRShZ = 0.48 + hop * 0.22
        tRShY = 0.15
        tRElY = 0.22
        tLShZ = -0.48 - hop * 0.22
        tLShY = -0.15
        tLElY = -0.22
        tHeadPitch = -0.1 * hop
        tRHipX = -0.3 * hop
        tLHipX = -0.3 * hop
        tRKneeX = 0.75 * hop + 0.2
        tLKneeX = 0.75 * hop + 0.2
      } else if (cur === 'proud_pose') {
        // 5. Cute proud "Hmph! Paimon knows best!" pose (hands angled at hips, proud head nod)
        tRootRotX = -0.09
        tRootRotY = -0.22 + Math.sin(t * 1.5) * 0.12
        tHeadPitch = -0.06 + Math.sin(t * 4.0) * 0.09
        tHeadRoll = -0.12
        tRShZ = -0.78
        tRShY = 0.18
        tRElY = 0.42
        tLShZ = 0.78
        tLShY = -0.18
        tLElY = -0.42
        tRHipX = -0.22
        tRKneeX = 0.55
        tLHipX = 0.14
        tLKneeX = 0.2
      }

      // Smoothly interpolate all joints (except direct 360° spin angle)
      lerpPose('rootY', tRootY, blend)
      lerpPose('rootX', tRootX, blend)
      lerpPose('rootRotX', tRootRotX, blend)
      lerpPose('rootRotZ', tRootRotZ, blend)
      pose.rootRotY = cur === 'ballet_twirl' ? tRootRotY : THREE.MathUtils.lerp(pose.rootRotY % (Math.PI * 2), tRootRotY, blend)

      lerpPose('headYaw', tHeadYaw, blend)
      lerpPose('headPitch', tHeadPitch, blend)
      lerpPose('headRoll', tHeadRoll, blend)
      lerpPose('rShZ', tRShZ, blend)
      lerpPose('rShY', tRShY, blend)
      lerpPose('rElY', tRElY, blend)
      lerpPose('lShZ', tLShZ, blend)
      lerpPose('lShY', tLShY, blend)
      lerpPose('lElY', tLElY, blend)
      lerpPose('rHipX', tRHipX, blend)
      lerpPose('rKneeX', tRKneeX, blend)
      lerpPose('lHipX', tLHipX, blend)
      lerpPose('lKneeX', tLKneeX, blend)

      paimonRoot.position.y = pose.rootY
      paimonRoot.position.x = pose.rootX
      paimonRoot.rotation.set(pose.rootRotX, pose.rootRotY, pose.rootRotZ)

      const haloBob = Math.sin(t * 3.2) * 0.15
      const spinBurst = cur === 'ballet_twirl' ? Math.sin(u * Math.PI) : 0

      const neckY = 6.92
      const shY = 6.31
      const rShX = 0.82
      const lShX = -0.82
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
              const wave = Math.sin(t * 4.2 - y * 1.1 + x * 0.7) * 0.3 * cw
              x += wave * 0.35
              z += wave + spinBurst * 0.45 * cw
            }
          } else {
            const hw = rm.headW[i]
            if (hw > 0.005) {
              ;[x, y, z] = rotZ(x, y, z, 0, neckY, pose.headRoll * hw)
              ;[x, y, z] = rotX(x, y, z, neckY, 0, pose.headPitch * hw)
              ;[x, y, z] = rotY(x, y, z, 0, 0, pose.headYaw * hw)
              if (rm.haloW[i] > 0.5) y += haloBob
            }

            const raw = rm.rArmW[i]
            if (raw > 0.005) {
              const rfw = rm.rForeW[i]
              if (rfw > 0.005) {
                ;[x, y, z] = rotY(x, y, z, rElX, 0.05, pose.rElY * rfw)
              }
              ;[x, y, z] = rotZ(x, y, z, rShX, shY, pose.rShZ * raw)
              ;[x, y, z] = rotY(x, y, z, rShX, 0.05, pose.rShY * raw)
            }

            const law = rm.lArmW[i]
            if (law > 0.005) {
              const lfw = rm.lForeW[i]
              if (lfw > 0.005) {
                ;[x, y, z] = rotY(x, y, z, lElX, 0.05, pose.lElY * lfw)
              }
              ;[x, y, z] = rotZ(x, y, z, lShX, shY, pose.lShZ * law)
              ;[x, y, z] = rotY(x, y, z, lShX, 0.05, pose.lShY * law)
            }

            const rlw = rm.rLegW[i]
            if (rlw > 0.005) {
              const rsw = rm.rShinW[i]
              if (rsw > 0.005) {
                ;[x, y, z] = rotX(x, y, z, kneeY, 0, pose.rKneeX * rsw)
              }
              ;[x, y, z] = rotX(x, y, z, hipY, 0, pose.rHipX * rlw)
            }

            const llw = rm.lLegW[i]
            if (llw > 0.005) {
              const lsw = rm.lShinW[i]
              if (lsw > 0.005) {
                ;[x, y, z] = rotX(x, y, z, kneeY, 0, pose.lKneeX * lsw)
              }
              ;[x, y, z] = rotX(x, y, z, hipY, 0, pose.lHipX * llw)
            }
          }

          arr[i * 3] = x
          arr[i * 3 + 1] = y
          arr[i * 3 + 2] = z
        }
        rm.posAttr.needsUpdate = true
      }

      // Wide tilted 3D star orbit (never covers Paimon's face!)
      const a1 = t * 1.35
      star1.position.set(Math.cos(a1) * 1.28, 0.55 + Math.sin(a1) * 0.25, Math.sin(a1) * 0.9 - 0.15)
      star1.rotation.y = t * 2.5

      const a2 = -t * 1.05 + 2.6
      star2.position.set(Math.cos(a2) * 1.22, -0.45 + Math.cos(a2) * 0.2, Math.sin(a2) * 0.85 - 0.15)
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
