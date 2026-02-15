'use client'

import { useState, useEffect } from 'react'

interface Star {
  top: string
  left: string
  delay: string
  width: string
  height: string
}

export default function BackgroundMedia() {
  const [stars, setStars] = useState<Star[]>([])

  useEffect(() => {
    // Generate stars only on the client to avoid hydration mismatch
    setStars(
      Array.from({ length: 50 }, () => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 3}s`,
        width: `${Math.random() * 2}px`,
        height: `${Math.random() * 2}px`,
      }))
    )
  }, [])

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-black">
      {/* Animated Starfield */}
      <div className="absolute inset-0 opacity-40">
        <div className="stars-container">
          {stars.map((star, i) => (
            <div
              key={i}
              className="star"
              style={{
                top: star.top,
                left: star.left,
                animationDelay: star.delay,
                width: star.width,
                height: star.height,
              }}
            />
          ))}
        </div>
      </div>

      <style jsx>{`
        .stars-container {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .star {
          position: absolute;
          background: white;
          border-radius: 50%;
          filter: blur(0.5px);
          animation: twinkle 3s infinite ease-in-out;
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  )
}
