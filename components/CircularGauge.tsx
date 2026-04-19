'use client'

import React from 'react'

export const CircularGauge: React.FC<{ loading?: boolean }> = ({ loading = false }) => {
  return (
    <div className="relative w-64 h-64 mx-auto mb-8">
      {/* Outer rotating ring */}
      <div className={`absolute inset-0 rounded-full border-4 border-transparent border-t-orange-500 border-r-orange-400 ${loading ? 'animate-spin' : 'animate-pulse'}`}
        style={{ animationDuration: loading ? '3s' : '2s' }}>
      </div>

      {/* Middle rotating ring */}
      <div className={`absolute inset-4 rounded-full border-2 border-transparent border-b-orange-400 border-l-orange-300 ${loading ? 'animate-spin' : ''}`}
        style={{ animationDuration: '4s', animationDirection: 'reverse' }}>
      </div>

      {/* Inner ring */}
      <div className="absolute inset-8 rounded-full border-2 border-orange-500/30"></div>

      {/* Center glow */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-32 h-32 rounded-full bg-gradient-to-b from-orange-500/20 to-transparent blur-3xl animate-pulse"></div>
      </div>

      {/* Tick marks - CSS based */}
      <div className="absolute inset-0">
        {Array.from({ length: 24 }).map((_, i) => {
          const isHour = i % 4 === 0
          const rotation = (i * 15) // 360 / 24 = 15 degrees per tick
          
          return (
            <div
              key={i}
              className="absolute w-1 bg-orange-500 left-1/2 origin-bottom"
              style={{
                height: isHour ? '12px' : '8px',
                opacity: isHour ? 1 : 0.5,
                width: isHour ? '2px' : '1px',
                top: '8px',
                marginLeft: isHour ? '-1px' : '-0.5px',
                transform: `rotate(${rotation}deg)`,
                backgroundColor: isHour ? '#f97316' : '#ea580c',
              }}
            />
          )
        })}
      </div>

      {/* Animated dots */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-3">
        <div className="w-3 h-3 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0s' }}></div>
        <div className="w-3 h-3 rounded-full bg-red-500 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
      </div>
    </div>
  )
}
