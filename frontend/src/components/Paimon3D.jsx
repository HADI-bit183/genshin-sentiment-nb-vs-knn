import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Paimon3D({ size = 148, hovered = false, className = '' }) {
  const mountRef = useRef(null)
  const hoveredRef = useRef(hovered)
  hoveredRef.current = hovered

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const width = size
    const height = size

    // Scene & transparent renderer
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100)
    camera.position.set(0, 0.25, 4.9)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      return
    }
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    // Bright studio lighting (warm key + sky fill + rim light)
    const ambient = new THREE.AmbientLight(0xfff9f0, 1.35)
    scene.add(ambient)

    const hemi = new THREE.HemisphereLight(0xd8f3ff, 0xffe9c8, 0.9)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.55)
    keyLight.position.set(2.8, 4.2, 4.5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x8fd6ff, 1.1)
    rimLight.position.set(-3.2, 2.2, -2.5)
    scene.add(rimLight)

    // Shared cute PBR materials
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe6d5, roughness: 0.55, metalness: 0.02 })
    const hairMat = new THREE.MeshStandardMaterial({ color: 0xf4f6fb, roughness: 0.42, metalness: 0.05 })
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.04 })
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xebb866, roughness: 0.26, metalness: 0.65 })
    const roseGoldMat = new THREE.MeshStandardMaterial({ color: 0xdca16f, roughness: 0.32, metalness: 0.55 })
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1b2747, roughness: 0.45, metalness: 0.15 })
    const capeMat = new THREE.MeshStandardMaterial({
      color: 0x1c2c57,
      emissive: 0x10204a,
      emissiveIntensity: 0.35,
      roughness: 0.45,
      metalness: 0.2,
      side: THREE.DoubleSide,
    })
    const eyeDarkMat = new THREE.MeshStandardMaterial({ color: 0x1a264d, roughness: 0.15, metalness: 0.1 })
    const eyeIrisMat = new THREE.MeshStandardMaterial({
      color: 0x4b74d6,
      emissive: 0x3b60c4,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    })
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff9aae, transparent: true, opacity: 0.55 })
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0xe67b7b })
    const sparkleGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffe47a,
      emissive: 0xffc83d,
      emissiveIntensity: 0.8,
      roughness: 0.18,
      metalness: 0.5,
    })
    const primoMat = new THREE.MeshStandardMaterial({
      color: 0x8be4ff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.7,
      roughness: 0.12,
      metalness: 0.35,
    })

    // Root Paimon character group
    const paimon = new THREE.Group()
    paimon.position.y = -0.15
    scene.add(paimon)

    // ================= HEAD GROUP =================
    const headGroup = new THREE.Group()
    headGroup.position.set(0, 0.58, 0)
    paimon.add(headGroup)

    // Face sphere
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), skinMat)
    head.scale.set(1.04, 0.96, 0.98)
    headGroup.add(head)

    // Hair cap (back & crown)
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.545, 32, 32), hairMat)
    hairCrown.position.set(0, 0.06, -0.05)
    hairCrown.scale.set(1.06, 0.99, 1.03)
    headGroup.add(hairCrown)

    // Fluffy bob hair locks (left, right, back tufts)
    const lockGeo = new THREE.SphereGeometry(0.21, 20, 20)
    const lockSpecs = [
      [-0.43, -0.08, 0.06, 0.85, 1.45, 0.95, 0.22],
      [0.43, -0.08, 0.06, 0.85, 1.45, 0.95, -0.22],
      [-0.36, -0.22, -0.18, 0.95, 1.3, 0.9, 0.3],
      [0.36, -0.22, -0.18, 0.95, 1.3, 0.9, -0.3],
      [0, -0.16, -0.4, 1.35, 1.3, 0.8, 0],
      // Cute bangs across forehead
      [-0.22, 0.24, 0.41, 0.72, 1.1, 0.45, 0.25],
      [0, 0.27, 0.44, 0.62, 1.05, 0.45, 0],
      [0.22, 0.24, 0.41, 0.72, 1.1, 0.45, -0.25],
    ]
    lockSpecs.forEach(([x, y, z, sx, sy, sz, rz]) => {
      const m = new THREE.Mesh(lockGeo, hairMat)
      m.position.set(x, y, z)
      m.scale.set(sx, sy, sz)
      m.rotation.z = rz
      headGroup.add(m)
    })

    // Side flared bob tips
    const tipGeo = new THREE.ConeGeometry(0.13, 0.34, 12)
    const leftTip = new THREE.Mesh(tipGeo, hairMat)
    leftTip.position.set(-0.56, 0.02, 0.0)
    leftTip.rotation.z = 1.25
    headGroup.add(leftTip)

    const rightTip = new THREE.Mesh(tipGeo, hairMat)
    rightTip.position.set(0.56, 0.02, 0.0)
    rightTip.rotation.z = -1.25
    headGroup.add(rightTip)

    // Iconic dark 4-point star hairclip on right side of Paimon's bangs
    const clipGroup = new THREE.Group()
    clipGroup.position.set(0.29, 0.3, 0.42)
    clipGroup.rotation.set(-0.2, 0.45, -0.25)
    const clipV = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), navyMat)
    clipV.scale.set(0.55, 1.25, 0.32)
    const clipH = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), navyMat)
    clipH.scale.set(1.1, 0.5, 0.32)
    clipGroup.add(clipV, clipH)
    headGroup.add(clipGroup)

    // Expressive Blinking Eyes (with iris + white star catchlights)
    const eyesGroup = new THREE.Group()
    headGroup.add(eyesGroup)

    const makeEye = (x) => {
      const g = new THREE.Group()
      g.position.set(x, -0.02, 0.455)
      g.rotation.y = x > 0 ? 0.22 : -0.22

      const base = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 20), eyeDarkMat)
      base.scale.set(0.95, 1.12, 0.42)
      g.add(base)

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), eyeIrisMat)
      iris.position.set(0, -0.02, 0.028)
      iris.scale.set(0.95, 1.0, 0.35)
      g.add(iris)

      const shineBig = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), whiteMat)
      shineBig.position.set(-0.025, 0.035, 0.048)
      g.add(shineBig)

      const shineSmall = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), whiteMat)
      shineSmall.position.set(0.03, -0.025, 0.048)
      g.add(shineSmall)

      return g
    }
    const leftEye = makeEye(-0.185)
    const rightEye = makeEye(0.185)
    eyesGroup.add(leftEye, rightEye)

    // Cute rosy cheeks
    const cheekGeo = new THREE.CircleGeometry(0.075, 16)
    const leftCheek = new THREE.Mesh(cheekGeo, blushMat)
    leftCheek.position.set(-0.27, -0.12, 0.42)
    leftCheek.rotation.y = -0.45
    const rightCheek = new THREE.Mesh(cheekGeo, blushMat)
    rightCheek.position.set(0.27, -0.12, 0.42)
    rightCheek.rotation.y = 0.45
    headGroup.add(leftCheek, rightCheek)

    // Cheerful open smile
    const smile = new THREE.Mesh(new THREE.CircleGeometry(0.068, 18, Math.PI, Math.PI), mouthMat)
    smile.position.set(0, -0.145, 0.482)
    headGroup.add(smile)

    // ================= FLOATING GOLDEN CROWN / HALO =================
    const haloGroup = new THREE.Group()
    haloGroup.position.set(0, 0.68, 0)
    headGroup.add(haloGroup)

    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.032, 14, 36), goldMat)
    haloRing.rotation.x = Math.PI / 2 - 0.14
    haloGroup.add(haloRing)

    const crownSpire = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldMat)
    crownSpire.position.set(0, 0.08, 0.24)
    crownSpire.scale.set(0.45, 1.7, 0.35)
    haloGroup.add(crownSpire)

    const crownCross = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), goldMat)
    crownCross.position.set(0, 0.11, 0.24)
    haloGroup.add(crownCross)

    // ================= TORSO & COSTUME =================
    const bodyGroup = new THREE.Group()
    bodyGroup.position.set(0, -0.12, 0)
    paimon.add(bodyGroup)

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.33, 0.56, 24), whiteMat)
    bodyGroup.add(torso)

    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 20), whiteMat)
    hip.position.set(0, -0.25, 0)
    hip.scale.set(1.02, 0.72, 0.92)
    bodyGroup.add(hip)

    // Navy scarf around neck
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.075, 14, 28), navyMat)
    scarf.position.set(0, 0.25, 0.02)
    scarf.rotation.x = Math.PI / 2 + 0.1
    bodyGroup.add(scarf)

    // Golden triquetra chest emblem
    const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 10, 24), goldMat)
    emblem.position.set(0, 0.03, 0.27)
    const emblemInner = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), goldMat)
    emblemInner.position.set(0, 0.03, 0.28)
    emblemInner.scale.set(1, 1, 0.4)
    bodyGroup.add(emblem, emblemInner)

    // Rose-gold hip trim
    const trimL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14), roseGoldMat)
    trimL.position.set(-0.22, -0.22, 0.22)
    trimL.scale.set(0.9, 1.1, 0.45)
    const trimR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14), roseGoldMat)
    trimR.position.set(0.22, -0.22, 0.22)
    trimR.scale.set(0.9, 1.1, 0.45)
    bodyGroup.add(trimL, trimR)

    // ================= FLOWING 3D STARRY GALAXY CAPE =================
    const capeGroup = new THREE.Group()
    capeGroup.position.set(0, 0.16, -0.2)
    bodyGroup.add(capeGroup)

    const makeCapeWing = (dir) => {
      const wing = new THREE.Group()
      const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.95, 16), capeMat)
      mesh.scale.set(1.2, 1.0, 0.22)
      mesh.position.set(dir * 0.34, -0.34, -0.06)
      mesh.rotation.z = dir * 0.62
      mesh.rotation.x = 0.28
      wing.add(mesh)

      // Tiny sparkling stars embedded on the starry cape
      for (let i = 0; i < 4; i++) {
        const star = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), i % 2 === 0 ? sparkleGoldMat : primoMat)
        star.position.set(dir * (0.24 + i * 0.1), -0.18 - i * 0.12, 0.02 - i * 0.02)
        wing.add(star)
      }
      return wing
    }
    const leftCape = makeCapeWing(-1)
    const rightCape = makeCapeWing(1)
    capeGroup.add(leftCape, rightCape)

    // ================= ARTICULATED 3D ARMS =================
    const makeArm = (dir) => {
      const pivot = new THREE.Group()
      pivot.position.set(dir * 0.27, 0.16, 0.02)

      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.34, 16), whiteMat)
      sleeve.position.set(dir * 0.14, -0.06, 0)
      sleeve.rotation.z = dir * 1.1
      pivot.add(sleeve)

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.08, 16), roseGoldMat)
      cuff.position.set(dir * 0.28, -0.12, 0)
      cuff.rotation.z = dir * 1.1
      pivot.add(cuff)

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), skinMat)
      hand.position.set(dir * 0.36, -0.15, 0)
      pivot.add(hand)

      return pivot
    }
    const leftArm = makeArm(-1)
    const rightArm = makeArm(1)
    rightArm.rotation.z = 0.95 // Raised waving pose!
    bodyGroup.add(leftArm, rightArm)

    // ================= ARTICULATED 3D LEGS & BOOTS =================
    const makeLeg = (x) => {
      const pivot = new THREE.Group()
      pivot.position.set(x, -0.38, 0)

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.28, 14), skinMat)
      thigh.position.set(0, -0.12, 0)
      pivot.add(thigh)

      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.26, 14), whiteMat)
      boot.position.set(0, -0.34, 0)
      pivot.add(boot)

      const bootTrim = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 10, 18), goldMat)
      bootTrim.position.set(0, -0.22, 0)
      bootTrim.rotation.x = Math.PI / 2
      pivot.add(bootTrim)

      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 14), goldMat)
      foot.position.set(0, -0.47, 0.03)
      foot.scale.set(0.95, 0.65, 1.3)
      pivot.add(foot)

      return pivot
    }
    const leftLeg = makeLeg(-0.14)
    const rightLeg = makeLeg(0.14)
    bodyGroup.add(leftLeg, rightLeg)

    // ================= 3D ORBITING PRIMOGEMS & STARDUST =================
    const orbitGroup = new THREE.Group()
    scene.add(orbitGroup)

    const makePrimogem = (mat, scale = 0.14) => {
      const g = new THREE.Group()
      const v = new THREE.Mesh(new THREE.OctahedronGeometry(scale, 0), mat)
      v.scale.set(0.55, 1.35, 0.45)
      const h = new THREE.Mesh(new THREE.OctahedronGeometry(scale, 0), mat)
      h.scale.set(1.25, 0.5, 0.45)
      g.add(v, h)
      return g
    }

    const primo1 = makePrimogem(primoMat, 0.13)
    const primo2 = makePrimogem(sparkleGoldMat, 0.11)
    orbitGroup.add(primo1, primo2)

    const dustOrbs = Array.from({ length: 5 }, (_, i) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 10, 10),
        i % 2 === 0 ? sparkleGoldMat : primoMat
      )
      orbitGroup.add(m)
      return m
    })

    // Cursor tracking for living eye/head gaze
    const targetLook = { x: 0, y: 0 }
    const onMouseMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -(e.clientY / window.innerHeight) * 2 + 1
      targetLook.x = THREE.MathUtils.clamp(nx, -1, 1)
      targetLook.y = THREE.MathUtils.clamp(ny, -1, 1)
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    // Animation Loop (60fps smooth 3D character animation)
    let rafId
    const clock = new THREE.Clock()
    let blinkTimer = 2.6

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const excited = hoveredRef.current

      // 1. Living figure-8 floating & gentle 3D sway
      const floatSpeed = excited ? 4.8 : 2.1
      const floatAmp = excited ? 0.18 : 0.11
      paimon.position.y = -0.14 + Math.sin(t * floatSpeed) * floatAmp
      paimon.position.x = Math.sin(t * 1.15) * 0.06
      paimon.rotation.z = Math.sin(t * 1.4) * (excited ? 0.09 : 0.045)
      paimon.rotation.y = THREE.MathUtils.lerp(
        paimon.rotation.y,
        excited ? Math.sin(t * 5.0) * 0.35 : Math.sin(t * 0.9) * 0.18 + targetLook.x * 0.25,
        0.08
      )

      // 2. Head tracks user cursor smoothly
      const desiredHeadY = targetLook.x * 0.34
      const desiredHeadX = -targetLook.y * 0.18 + Math.sin(t * 1.8) * 0.04
      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, desiredHeadY, 0.08)
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, desiredHeadX, 0.08)

      // 3. Natural automatic eye blinking
      blinkTimer -= dt
      if (blinkTimer <= 0) {
        blinkTimer = 2.8 + Math.random() * 2.2
      }
      const blinkScale = blinkTimer < 0.13 ? Math.max(0.08, Math.abs(blinkTimer - 0.065) / 0.065) : 1
      leftEye.scale.y = blinkScale
      rightEye.scale.y = blinkScale

      // 4. Floating golden halo crown rotates & bobs independently
      haloGroup.position.y = 0.67 + Math.sin(t * 3.0) * 0.035
      haloGroup.rotation.y = t * (excited ? 2.4 : 0.9)

      // 5. Right arm waves cheerfully (faster when hovered!)
      rightArm.rotation.z = 1.0 + Math.sin(t * (excited ? 12.0 : 4.2)) * (excited ? 0.38 : 0.22)
      rightArm.rotation.x = Math.cos(t * 2.1) * 0.12
      leftArm.rotation.z = -0.15 + Math.sin(t * 2.3) * 0.12

      // 6. Playful dangling legs kick gently in mid-air
      leftLeg.rotation.x = Math.sin(t * (excited ? 7.0 : 2.6)) * 0.26
      rightLeg.rotation.x = Math.sin(t * (excited ? 7.0 : 2.6) + Math.PI) * 0.26

      // 7. Starry galaxy cape billows smoothly in 3D
      leftCape.rotation.y = Math.sin(t * 2.4) * 0.16
      rightCape.rotation.y = -Math.sin(t * 2.4 + 0.6) * 0.16
      capeGroup.rotation.x = 0.08 + Math.sin(t * 2.0) * 0.07

      // 8. 3D orbiting Primogems & stardust passing in front & behind Paimon
      const a1 = t * 1.35
      primo1.position.set(Math.cos(a1) * 1.15, 0.28 + Math.sin(a1 * 2) * 0.2, Math.sin(a1) * 0.95)
      primo1.rotation.y = t * 2.2
      primo1.rotation.z = Math.sin(t * 1.5) * 0.25

      const a2 = -t * 1.05 + 2.2
      primo2.position.set(Math.cos(a2) * 1.05, -0.22 + Math.cos(a2 * 2) * 0.18, Math.sin(a2) * 0.9)
      primo2.rotation.y = -t * 2.0

      dustOrbs.forEach((orb, idx) => {
        const ang = t * (0.9 + idx * 0.14) + idx * 1.25
        orb.position.set(
          Math.cos(ang) * (0.95 + (idx % 2) * 0.22),
          -0.35 + idx * 0.22 + Math.sin(ang * 2) * 0.1,
          Math.sin(ang) * 0.85
        )
        const s = 0.7 + Math.sin(t * 4 + idx) * 0.35
        orb.scale.setScalar(s)
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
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
      ref={mountRef}
      style={{ width: size, height: size }}
      className={`pointer-events-none select-none ${className}`}
    />
  )
}
