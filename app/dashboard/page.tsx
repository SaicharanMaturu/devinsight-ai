'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getCurrentUser, signOut } from '@/lib/supabase'
import Link from 'next/link'

interface User {
  id: string
  email?: string
  aud?: string
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const checkAuth = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.push('/auth/login')
      } else {
        setUser(currentUser as User)
      }
    } catch {
      router.push('/auth/login')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkAuth()
  }, [checkAuth])

  const handleLogout = async () => {
    await signOut()
    router.push('/auth/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white font-serif">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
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
          
          .moving-border {
            animation: borderLight 3s linear infinite !important;
            border-width: 2px;
          }
          
          .hover-glow:hover {
            box-shadow: 0 0 15px rgba(255,255,255,0.3);
            transform: translateY(-2px);
            transition: all 0.3s ease;
            cursor: pointer;
          }
        `}
      </style>

      {/* Navigation */}
      <nav className="border-b border-white/20 bg-black sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-3xl font-bold text-white tracking-tight">
            DevInsight AI
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-white text-black font-semibold rounded hover:bg-slate-100 transition duration-300"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome card */}
        <div className="mb-12">
          <div className="relative bg-black rounded p-8 border moving-border">
            <h1 className="text-5xl font-bold text-white mb-2 tracking-tight">Welcome, {user?.email}! 🚀</h1>
            <p className="text-slate-300 mb-4 font-serif">You&apos;ve successfully logged into DevInsight AI</p>
            <p className="text-slate-400 text-sm">Ready to code? Click the Code Editor below to start!</p>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-12">
          <div className="relative bg-black rounded p-8 border moving-border text-center">
            <div className="text-6xl font-bold text-white mb-2">0</div>
            <p className="text-slate-400 font-serif">Code Executions</p>
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Link href="/editor" className="block outline-none">
            <div className="relative bg-black rounded p-6 border moving-border hover-glow h-full">
              <h3 className="text-2xl font-bold text-white mb-2">💻 Code Editor</h3>
              <p className="text-slate-400 mb-4">Write and execute code</p>
              <div className="mt-4"><span className="text-sm bg-white/10 text-white py-1 px-3 rounded-full">Open Editor →</span></div>
            </div>
          </Link>

          {[
            { title: '🤖 AI Agents', desc: 'Multi-agent analysis' },
            { title: '📊 Dashboard', desc: 'Track your progress' },
            { title: '🧠 Skill Prediction', desc: 'ML-powered insights' },
            { title: '💡 Smart Suggestions', desc: 'RAG-based recommendations' },
            { title: '📧 Email Alerts', desc: 'Stay updated' },
          ].map((feature, i) => (
            <div key={i} className="relative bg-black rounded p-6 border moving-border opacity-70">
              <h3 className="text-2xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Coming Soon Section */}
        <div className="relative bg-black rounded p-12 border moving-border text-center">
          <h2 className="text-4xl font-bold text-white mb-8 tracking-tight">🔥 Coming Soon in Day 2-5</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left mt-8">
            <div>
              <h3 className="text-lg font-bold text-white mb-2">📅 Day 2: Code Execution</h3>
              <p className="text-slate-400">Monaco Editor + Judge0 Integration</p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-2">📅 Day 3: Multi-Agent System</h3>
              <p className="text-slate-400">AI Agents analyzing your code</p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-2">📅 Day 4: RAG + Dashboard</h3>
              <p className="text-slate-400">Smart suggestions & analytics</p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-2">📅 Day 5: Deploy</h3>
              <p className="text-slate-400">Live on Vercel + PostHog</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
