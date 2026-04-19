'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn, resetPasswordForEmail } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [loginAttempts, setLoginAttempts] = useState(0)
  const [locked, setLocked] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !password) {
      setError('Email and password are required')
      return
    }

    if (locked) {
      setError('Account locked. Try again in 30 minutes.')
      return
    }

    if (loginAttempts >= 4) {
      setLocked(true)
      setError('Too many failed attempts. Account locked for 30 minutes.')
      setTimeout(() => {
        setLocked(false)
        setLoginAttempts(0)
      }, 1800000) // 30 minutes
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const { error: signInError } = await signIn(email, password)
      
      if (signInError) {
        setLoginAttempts(prev => prev + 1)
        const remaining = 4 - loginAttempts - 1
        setError(`Invalid credentials. ${remaining} attempts remaining.`)
      } else {
        // Successful login
        setSuccess('Login successful! Redirecting...')
        setTimeout(() => {
          router.push('/dashboard')
        }, 500)
      }
    } catch (err) {
      console.error('Login error:', err)
      setLoginAttempts(prev => prev + 1)
      setError('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!forgotEmail) {
      setError('Please enter your email')
      return
    }

    setForgotLoading(true)
    setError('')
    setSuccess('')

    try {
      // Send real password reset email via Supabase
      const { error: resetError } = await resetPasswordForEmail(
        forgotEmail,
        `${window.location.origin}/auth/reset-password`
      )
      
      if (resetError) {
        setError('Failed to send reset email. Please try again.')
      } else {
        setSuccess('✅ Check your email for password reset link')
        
        setTimeout(() => {
          setShowForgotPassword(false)
          setForgotEmail('')
          setSuccess('')
        }, 3000)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process password reset. Please try again.')
      console.error('Forgot password error:', err)
    } finally {
      setForgotLoading(false)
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
          
          .crazy-border-modal {
            animation: borderLight 3s linear infinite !important;
            border-width: 2px;
          }
        `}
      </style>
      
      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="relative w-full max-w-md mx-auto px-6">
            <div className="relative bg-black rounded p-8 border-2 crazy-border-modal">
              <h2 className="text-2xl font-serif text-white mb-2">Forgot Password?</h2>
              <p className="text-slate-400 text-sm mb-4">Enter your email address to reset your password</p>
              
              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded">
                  <p className="text-green-400 text-sm">{success}</p>
                </div>
              )}

              <form onSubmit={handleForgotPassword} className="space-y-4">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  disabled={forgotLoading}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded text-white placeholder-slate-500 focus:outline-none focus:border-slate-600 transition duration-300 disabled:opacity-50"
                />

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-3 px-4 rounded font-semibold text-black bg-white hover:bg-slate-100 transition duration-300 disabled:opacity-50"
                >
                  {forgotLoading ? 'Loading...' : 'Continue to Reset Password'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false)
                    setForgotEmail('')
                    setError('')
                    setSuccess('')
                  }}
                  className="w-full py-2 px-4 rounded font-medium text-slate-400 hover:text-white transition duration-300"
                >
                  Cancel
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        <div className="relative">
          {/* Card content */}
          <div className="relative bg-black rounded p-8 border-2 crazy-border">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-serif text-white mb-2 tracking-tight">
                Login
              </h1>
              <p className="text-slate-400 text-sm">DevInsight AI Platform</p>
            </div>

            {/* Error message */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Success message */}
            {success && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded">
                <p className="text-green-400 text-sm">{success}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email Input */}
              <div>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading || locked}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded text-white placeholder-slate-500 focus:outline-none focus:border-slate-600 transition duration-300 disabled:opacity-50"
                />
              </div>

              {/* Password Input */}
              <div>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading || locked}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded text-white placeholder-slate-500 focus:outline-none focus:border-slate-600 transition duration-300 disabled:opacity-50"
                />
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading || locked}
                className="w-full py-3 px-4 rounded font-semibold text-black text-base bg-white hover:bg-slate-100 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              >
                <span className="flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Logging in...
                    </>
                  ) : (
                    'Login'
                  )}
                </span>
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-slate-800 space-y-3 text-center">
              <p className="text-slate-400 text-sm">
                Don&apos;t have an account?{' '}
                <Link href="/auth/signup" className="text-white hover:text-slate-300 font-semibold transition duration-300">
                  Sign up
                </Link>
              </p>
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="w-full px-4 py-2 text-white font-semibold text-sm border-2 crazy-border rounded hover:text-white transition duration-300"
              >
                Forgot password?
              </button>
            </div>
          </div>
        </div>

        {/* Attempt counter */}
        {loginAttempts > 0 && !locked && (
          <div className="mt-4 text-center text-slate-400 text-sm">
            ⚠️ {4 - loginAttempts} attempts remaining
          </div>
        )}
      </div>
    </div>
  )
}
