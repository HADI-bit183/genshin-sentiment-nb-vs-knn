import { useEffect, useState } from 'react'
import { assetUrl } from './ui'

/**
 * Interactive 3D-Perspective Animated Paimon
 * Uses a high-detail 3D-rendered chibi Paimon sprite with real-time 3D cursor tracking
 * (perspective rotateX/rotateY), living breathing/float, excited hover bounce,
 * and depth-layered 3D orbiting golden/sky stars passing in front & behind her.
 */
export default function Paimon3D({ size = 136, hovered = false, className = '' }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = (e.clientY / window.innerHeight) * 2 - 1
      setTilt({
        ry: Math.max(-18, Math.min(18, nx * 18)),
        rx: Math.max(-14, Math.min(14, -ny * 14)),
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <div
      style={{ width: size, height: size, perspective: '700px' }}
      className={`pointer-events-none relative flex items-center justify-center select-none ${className}`}
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${hovered ? 1.08 : 1})`,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.18s ease-out',
        }}
        className="relative flex h-full w-full items-center justify-center"
      >
        {/* Back 3D depth aura */}
        <span
          style={{
            transform: 'translateZ(-24px)',
            background:
              'radial-gradient(circle, rgba(134,215,255,0.52) 0%, rgba(167,139,250,0.34) 55%, transparent 75%)',
          }}
          className="paimon-halo absolute h-[72%] w-[72%] rounded-full blur-md"
        />

        {/* Orbiting 3D-depth stardust particles */}
        <span
          style={{ transform: 'translateZ(26px)' }}
          className="paimon-orbit-1 absolute text-sm text-[#E5A726] drop-shadow-[0_0_6px_rgba(229,167,38,0.8)]"
        >
          ✦
        </span>
        <span
          style={{ transform: 'translateZ(-16px)' }}
          className="paimon-orbit-2 absolute text-xs text-[#38BDF8] drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]"
        >
          ✧
        </span>
        <span
          style={{ transform: 'translateZ(20px)' }}
          className="paimon-sparkle absolute left-1 top-3 text-xs text-[#7C6CE6]"
        >
          ✦
        </span>
        <span
          style={{ transform: 'translateZ(22px)' }}
          className="paimon-sparkle-delay absolute bottom-5 right-1 text-xs text-[#E5A726]"
        >
          ⋆
        </span>

        {/* 3D-Rendered Chibi Paimon Figurine */}
        <img
          src={assetUrl('images/paimon-float.png')}
          alt="Paimon 3D"
          style={{ transform: 'translateZ(10px)' }}
          className="paimon-float relative z-10 h-[92%] w-[92%] object-contain drop-shadow-[0_14px_18px_rgba(45,69,184,0.26)]"
        />
      </div>
    </div>
  )
}
