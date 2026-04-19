'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'

export default function LandingPage() {
  const [rotationX, setRotationX] = useState(0)
  const [rotationY, setRotationY] = useState(0)
  const [cubeRotations, setCubeRotations] = useState({})
  const [activeMove, setActiveMove] = useState(null)
  const [moveProgress, setMoveProgress] = useState(0)

  // Generate initial cube state
  useEffect(() => {
    const initialRotations = {}
    for (let i = 0; i < 27; i++) {
      initialRotations[i] = { x: 0, y: 0, z: 0 }
    }
    setCubeRotations(initialRotations)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e) => {
      const centerX = window.innerWidth / 2
      const centerY = window.innerHeight / 2
      const mouseX = e.clientX - centerX
      const mouseY = e.clientY - centerY

      const rotX = (mouseY / centerY) * 30
      const rotY = (mouseX / centerX) * 30

      setRotationX(-rotX)
      setRotationY(rotY)
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Animate Rubik's cube moves
  useEffect(() => {
    let animationFrameId
    let startTime = Date.now()
    
    const animateCubeMove = () => {
      const now = Date.now()
      const elapsed = now - startTime
      const progress = Math.min(elapsed / 800, 1) // 800ms per move

      setMoveProgress(progress)

      if (progress >= 1) {
        // Move complete, start next move
        const moves = [
          { axis: 'x', layer: -1, direction: 1 },
          { axis: 'x', layer: 0, direction: -1 },
          { axis: 'x', layer: 1, direction: 1 },
          { axis: 'y', layer: -1, direction: 1 },
          { axis: 'y', layer: 0, direction: -1 },
          { axis: 'y', layer: 1, direction: 1 },
          { axis: 'z', layer: -1, direction: 1 },
          { axis: 'z', layer: 0, direction: -1 },
          { axis: 'z', layer: 1, direction: 1 },
        ]
        
        const randomMove = moves[Math.floor(Math.random() * moves.length)]
        setActiveMove(randomMove)
        startTime = Date.now()
      }

      animationFrameId = requestAnimationFrame(animateCubeMove)
    }

    // Start with a random move
    setActiveMove({
      axis: 'z',
      layer: 0,
      direction: 1
    })
    startTime = Date.now()
    animationFrameId = requestAnimationFrame(animateCubeMove)

    return () => cancelAnimationFrame(animationFrameId)
  }, [])

  const getEasing = (t) => {
    // Ease-in-out cubic
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
      {/* Animated border styles */}
      <style>
        {`
          @keyframes borderLight {
            0% {
              border-image: conic-gradient(from 0deg, rgba(255,255,255,0.2) 0deg, rgba(255,255,255,0.8) 30deg, rgba(255,255,255,0.2) 60deg) 1;
            }
            25% {
              border-image: conic-gradient(from 90deg, rgba(255,255,255,0.2) 0deg, rgba(255,255,255,0.8) 30deg, rgba(255,255,255,0.2) 60deg) 1;
            }
            50% {
              border-image: conic-gradient(from 180deg, rgba(255,255,255,0.2) 0deg, rgba(255,255,255,0.8) 30deg, rgba(255,255,255,0.2) 60deg) 1;
            }
            75% {
              border-image: conic-gradient(from 270deg, rgba(255,255,255,0.2) 0deg, rgba(255,255,255,0.8) 30deg, rgba(255,255,255,0.2) 60deg) 1;
            }
            100% {
              border-image: conic-gradient(from 360deg, rgba(255,255,255,0.2) 0deg, rgba(255,255,255,0.8) 30deg, rgba(255,255,255,0.2) 60deg) 1;
            }
          }
          
          @keyframes borderRotate {
            0% {
              border-color: rgba(255,255,255,0.3);
            }
            33% {
              border-color: rgba(255,255,255,0.7);
            }
            66% {
              border-color: rgba(255,255,255,0.3);
            }
            100% {
              border-color: rgba(255,255,255,0.3);
            }
          }

          @keyframes shine {
            0% {
              box-shadow: inset -8px -8px 16px rgba(0,0,0,0.95), inset 4px 4px 12px rgba(255,255,255,0.08);
            }
            50% {
              box-shadow: inset -8px -8px 16px rgba(0,0,0,0.95), inset 6px 6px 16px rgba(255,255,255,0.2);
            }
            100% {
              box-shadow: inset -8px -8px 16px rgba(0,0,0,0.95), inset 4px 4px 12px rgba(255,255,255,0.08);
            }
          }
          
          .crazy-border {
            animation: borderLight 3s linear infinite !important;
            border-width: 2px;
          }
          
          .badge-border {
            animation: borderRotate 3s ease-in-out infinite;
          }

          .cube-face {
            box-shadow: inset -8px -8px 16px rgba(0,0,0,0.95), inset 6px 6px 16px rgba(255,255,255,0.35) !important;
          }
        `}
      </style>
      
      {/* Main content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          {/* Left side - Text Content */}
          <div className="flex flex-col space-y-6">
            {/* Badge */}
            <div className="w-fit">
              <div className="px-4 py-2 rounded-full border-2 badge-border bg-slate-900/50 text-slate-300 text-xs font-medium">
                Day 1 Launch →
              </div>
            </div>

            {/* Title */}
            <div className="space-y-4">
              <h1 className="text-6xl md:text-7xl font-serif text-white leading-tight">
                Master Code Intelligence
              </h1>
            </div>

            {/* Description */}
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              AI-powered platform for real-time code analysis, intelligent suggestions, and learning. Write better code with DevInsight AI's expert guidance across 50+ programming languages.
            </p>

            {/* CTA Buttons */}
            <div className="flex gap-4 pt-4">
              <Link
                href="/auth/signup"
                className="px-6 py-2 bg-white text-black font-semibold text-sm rounded-lg hover:bg-slate-100 transition duration-300"
              >
                Get Started
              </Link>
              <Link
                href="/auth/login"
                className="px-6 py-2 text-white font-semibold text-sm border-2 crazy-border rounded-lg transition duration-300"
              >
                Sign In
              </Link>
            </div>
          </div>

          {/* Right side - 3D Black Shiny Rubik's Cube */}
          <div 
            className="hidden md:flex items-center justify-center h-96 perspective"
            style={{ perspective: '1200px' }}
          >
            <div
              style={{
                width: '220px',
                height: '220px',
                position: 'relative',
                transformStyle: 'preserve-3d',
                transform: `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`,
                transition: 'transform 0.05s ease-out'
              }}
            >
              {/* Rubik's Cube - 27 3D cubes with layer rotations */}
              {[...Array(27)].map((_, i) => {
                const x = (i % 3) - 1
                const y = Math.floor((i % 9) / 3) - 1
                const z = Math.floor(i / 9) - 1

                // Calculate rotation based on active move
                let addRotX = 0
                let addRotY = 0
                let addRotZ = 0

                if (activeMove) {
                  const easedProgress = getEasing(moveProgress)
                  const rotationAmount = easedProgress * 90 * activeMove.direction

                  if (activeMove.axis === 'x' && x === activeMove.layer) {
                    addRotX = rotationAmount
                  }
                  if (activeMove.axis === 'y' && y === activeMove.layer) {
                    addRotY = rotationAmount
                  }
                  if (activeMove.axis === 'z' && z === activeMove.layer) {
                    addRotZ = rotationAmount
                  }
                }

                const faceStyle = {
                  position: 'absolute',
                  width: '68px',
                  height: '68px',
                  background: `linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)`,
                  border: '1.5px solid #2a2a2a',
                  boxShadow: `inset -8px -8px 16px rgba(0,0,0,0.95), inset 6px 6px 16px rgba(255,255,255,0.35), 0px 4px 12px rgba(0,0,0,0.7)`,
                  opacity: 0.95,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backfaceVisibility: 'hidden',
                  filter: 'brightness(1.2) contrast(1.4)'
                }

                const offset = 34 // half of 68px

                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      width: '68px',
                      height: '68px',
                      left: '76px',
                      top: '76px',
                      transformStyle: 'preserve-3d',
                      transform: `
                        translate3d(${x * 74}px, ${y * 74}px, ${z * 74}px)
                        rotateX(${addRotX}deg)
                        rotateY(${addRotY}deg)
                        rotateZ(${addRotZ}deg)
                      `,
                    }}
                  >
                    {/* Front face */}
                    <div
                      style={{
                        ...faceStyle,
                        transform: `translateZ(${offset}px)`,
                      }}
                    />
                    {/* Back face */}
                    <div
                      style={{
                        ...faceStyle,
                        transform: `rotateY(180deg) translateZ(${offset}px)`,
                      }}
                    />
                    {/* Right face */}
                    <div
                      style={{
                        ...faceStyle,
                        transform: `rotateY(90deg) translateZ(${offset}px)`,
                      }}
                    />
                    {/* Left face */}
                    <div
                      style={{
                        ...faceStyle,
                        transform: `rotateY(-90deg) translateZ(${offset}px)`,
                      }}
                    />
                    {/* Top face */}
                    <div
                      style={{
                        ...faceStyle,
                        transform: `rotateX(90deg) translateZ(${offset}px)`,
                      }}
                    />
                    {/* Bottom face */}
                    <div
                      style={{
                        ...faceStyle,
                        transform: `rotateX(-90deg) translateZ(${offset}px)`,
                      }}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Ambient light effect */}
      <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-slate-900/20 to-transparent pointer-events-none" />
    </div>
  )
}
