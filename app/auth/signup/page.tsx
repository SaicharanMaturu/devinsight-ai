'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signUp } from '@/lib/supabase'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const router = useRouter()

  const calculatePasswordStrength = (pwd: string) => {
    let strength = 0
    if (pwd.length >= 8) strength++
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++
    if (/\d/.test(pwd)) strength++
    if (/[^a-zA-Z\d]/.test(pwd)) strength++
    setPasswordStrength(strength)
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validation
    if (!email || !password || !confirmPassword) {
      setError('All fields are required')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    if (passwordStrength < 3) {
      setError('Password is not strong enough')
      return
    }

    setLoading(true)

    try {
      const { error: signUpError } = await signUp(email, password)
      
      if (signUpError) {
        setError(signUpError.message)
      } else {
        setSuccess('Account created! Check your email to verify.')
        setTimeout(() => {
          router.push('/auth/login')
        }, 2000)
      }
    } catch {
      setError('Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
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
          
          .crazy-border {
            animation: borderLight 3s linear infinite !important;
            border-width: 2px;
          }
        `}
      </style>
      
      {/* Main content */}
      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        <div className="relative">
          {/* Card */}
          <div className="relative bg-black rounded p-8 border-2 crazy-border">
            {/* Header */}
            <div className="text-center mb-6">
              <h1 className="text-4xl font-serif text-white mb-2 tracking-tight">
                Create Account
              </h1>
              <p className="text-slate-400 text-sm">Join DevInsight AI</p>
            </div>

            {/* Gauge */}
            {/* Removed for minimal design */}

            {/* Messages */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded">
                <p className="text-red-400 text-sm">❌ {error}</p>
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded">
                <p className="text-green-400 text-sm">✅ {success}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSignup} className="space-y-4">
              {/* Email */}
              <div>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded text-white placeholder-slate-500 focus:outline-none focus:border-slate-600 transition duration-300 disabled:opacity-50"
                />
              </div>

              {/* Password */}
              <div>
                <input
                  type="password"
                  placeholder="Password (min 8 chars)"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    calculatePasswordStrength(e.target.value)
                  }}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded text-white placeholder-slate-500 focus:outline-none focus:border-slate-600 transition duration-300 disabled:opacity-50"
                />
                
                {/* Password strength indicator */}
                {password && (
                  <div className="mt-2 flex gap-1">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded transition duration-300 ${
                          i < passwordStrength
                            ? passwordStrength === 1 ? 'bg-red-500' : passwordStrength === 2 ? 'bg-yellow-500' : passwordStrength === 3 ? 'bg-slate-500' : 'bg-green-500'
                            : 'bg-slate-700'
                        }`}
                      ></div>
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded text-white placeholder-slate-500 focus:outline-none focus:border-slate-600 transition duration-300 disabled:opacity-50"
                />
              </div>

              {/* Signup Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded font-semibold text-black text-base bg-white hover:bg-slate-100 transition duration-300 disabled:opacity-50 mt-6"
              >
                <span className="flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </span>
              </button>
            </form>

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-slate-800 text-center">
              <p className="text-slate-400 text-sm">
                Already have an account?{' '}
                <Link href="/auth/login" className="text-white hover:text-slate-300 font-semibold transition duration-300">
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
