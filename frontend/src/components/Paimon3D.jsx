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

    // Crisp Genshin Impact anime lighting + warm contrast so white hair/dress never disappears
    scene.add(new THREE.AmbientLight(0xfff8f2, 1.15))
    scene.add(new THREE.HemisphereLight(0xeef6ff, 0xf5d9b8, 0.45))

    const keyLight = new THREE.DirectionalLight(0xfff6e8, 0.6)
    keyLight.position.set(2.2, 3.6, 5.0)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x6eb8ff, 0.5)
    rimLight.position.set(-2.5, 2.4, -3.0)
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
          // Balanced Genshin cel-shading glow (vivid & readable on bright white background)
          mat.emissive = new THREE.Color(0xffffff)
          mat.emissiveMap = mat.map
          mat.emissiveIntensity = 0.28
        }
        if (mat.color) {
          mat.color.setRGB(0.98, 0.96, 0.95)
        }
        if (mat.name === '$Material_6') {
          mat.transparent = true
          mat.opacity = 0.98
          mat.emissiveIntensity = 0.22
        }
        if (mat.name === 'en') {
          mat.transparent = true
          mat.alphaTest = 0.08
          mat.depthWrite = false
          mat.emissiveIntensity = 0.2
        }
        if (mat.specular) mat.specular.setRGB(0.03, 0.03, 0.03)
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
              // Exact zero-gap separation: skirt/hip petals are strictly |X|<1.50 for Y<5.0; arms/hands are |X|>1.55!
              if (y > 4.02 && y < 6.65 && z > -0.95) {
                const armMinX = y < 5.0 ? 1.55 : 0.92 + Math.max(0, 6.0 - y) * 0.63
                const ax = Math.abs(x)
                if (ax > armMinX) {
                  const armW = smoothstep(armMinX, armMinX + 0.42, ax)
                  const foreW = smoothstep(1.95, 2.5, ax)
                  if (x > 0) {
                    rArmW[i] = armW
                    rForeW[i] = foreW
                  } else {
                    lArmW[i] = armW
                    lForeW[i] = foreW
                  }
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

    // 5-State Choreographed Paimon Animation Machine (lively 2.0-2.4s beats so you see rich variety!)
    let rafId
    const clock = new THREE.Clock()
    let stateIdx = 0
    let stateTime = 0
    const STATE_DUR = [2.2, 2.0, 1.7, 2.2, 2.1]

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

      // Compute target pose for each of the 5 Genshin Paimon Menu animations (ZERO T-pose!)
      let tRootY = Math.sin(t * 2.4) * 0.09
      let tRootX = Math.sin(t * 1.1) * 0.06
      let tRootRotY = mouse.x * 0.22 + Math.sin(t * 0.9) * 0.1
      let tRootRotX = 0.04
      let tRootRotZ = Math.sin(t * 1.3) * 0.06
      let tHeadYaw = mouse.x * 0.26
      let tHeadPitch = -mouse.y * 0.12
      let tHeadRoll = Math.sin(t * 1.5) * 0.09
      // Default arms lowered naturally down from T-pose (-1.05 / +1.05 rad)
      let tRShZ = -1.05, tRShY = 0.22, tRElY = 0.28
      let tLShZ = 1.05, tLShY = -0.22, tLElY = -0.28
      let tRHipX = -0.22 + Math.sin(t * 2.6) * 0.16
      let tRKneeX = 0.62 + Math.sin(t * 2.6 - 0.5) * 0.18
      let tLHipX = 0.12 + Math.sin(t * 2.6 + Math.PI) * 0.16
      let tLKneeX = 0.34 + Math.sin(t * 2.6 + Math.PI - 0.5) * 0.16

      if (cur === 'cheerful_wave') {
        // 1. High cheerful wave (right arm lifted HIGH near head, left arm lowered naturally)
        tRShZ = 0.92 + Math.sin(t * 9.0) * 0.22
        tRShY = 0.16
        tRElY = 0.24 + Math.sin(t * 9.0 + 0.5) * 0.16
        tLShZ = 1.08
        tLShY = -0.2
        tLElY = -0.26
        tHeadRoll = 0.16 + Math.sin(t * 4.5) * 0.05
        tRootRotZ = -0.08
      } else if (cur === 'curious_peek') {
        // 2. Iconic Genshin Paimon floating & curious head-tilt pose (arms tucked down-forward, knees tucked)
        tRootRotX = 0.14
        tRootY = 0.05 + Math.sin(t * 3.0) * 0.08
        tHeadRoll = Math.sin(u * Math.PI * 2) * 0.26
        tHeadYaw = Math.sin(u * Math.PI * 2) * 0.24
        tRShZ = -0.96 + Math.sin(t * 4.5) * 0.1
        tRShY = 0.3
        tRElY = 0.36
        tLShZ = 0.96 - Math.sin(t * 4.5) * 0.1
        tLShY = -0.3
        tLElY = -0.36
        tRHipX = -0.34
        tRKneeX = 0.85
        tLHipX = -0.1
        tLKneeX = 0.52
      } else if (cur === 'ballet_twirl') {
        // 3. Silky-smooth 360° fairy spin (arms lowered neatly at 45°, NEVER T-pose!)
        const eased = easeInOutCubic(u)
        const lift = Math.sin(u * Math.PI)
        tRootRotY = eased * Math.PI * 2
        tRootY = lift * 0.26
        tRootRotZ = -lift * 0.18
        tRootRotX = lift * 0.12
        tRShZ = -0.82
        tRShY = 0.25
        tRElY = 0.25
        tLShZ = 0.82
        tLShY = -0.25
        tLElY = -0.25
        tRHipX = -0.32 * lift
        tRKneeX = 0.8 * lift + 0.3
        tLKneeX = 0.5 * lift + 0.22
      } else if (cur === 'happy_bounce') {
        // 4. Joyful V-cheer bounce (BOTH arms raised HIGH above shoulders + bouncy hops!)
        const hop = Math.abs(Math.sin(t * (excited ? 6.8 : 5.4)))
        tRootY = hop * 0.28 - 0.04
        tRootRotZ = Math.sin(t * 5.4) * 0.11
        tRShZ = 0.95 + hop * 0.18
        tRShY = 0.14
        tRElY = 0.2
        tLShZ = -0.95 - hop * 0.18
        tLShY = -0.14
        tLElY = -0.2
        tHeadPitch = -0.12 * hop
        tRHipX = -0.34 * hop
        tLHipX = -0.34 * hop
        tRKneeX = 0.82 * hop + 0.22
        tLKneeX = 0.82 * hop + 0.22
      } else if (cur === 'proud_pose') {
        // 5. Paimon proud pose (body angled proudly, hands lowered at hips, cheerful head nod)
        tRootRotX = -0.1
        tRootRotY = -0.26 + Math.sin(t * 1.6) * 0.14
        tHeadPitch = -0.08 + Math.sin(t * 4.2) * 0.1
        tHeadRoll = -0.14
        tRShZ = -1.12
        tRShY = 0.2
        tRElY = 0.34
        tLShZ = 1.12
        tLShY = -0.2
        tLElY = -0.34
        tRHipX = -0.28
        tRKneeX = 0.68
        tLHipX = 0.12
        tLKneeX = 0.22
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
      const shY = 6.18
      const rShX = 1.05
      const lShX = -1.05
      const rElX = 2.05
      const lElX = -2.05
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
        style={{
          width: size,
          height: size,
          filter:
            'saturate(1.28) contrast(1.08) drop-shadow(0 0 1.2px #4A3E72) drop-shadow(0 8px 14px rgba(45,69,184,0.28))',
        }}
        className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
