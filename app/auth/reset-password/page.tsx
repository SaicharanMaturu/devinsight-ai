'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { updateUserPassword } from '@/lib/supabase'

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam))
    }
  }, [searchParams])

  const validatePassword = (pwd: string) => {
    if (pwd.length < 8) return 'Password must be at least 8 characters'
    if (!/[A-Z]/.test(pwd)) return 'Password must contain uppercase letter'
    if (!/[a-z]/.test(pwd)) return 'Password must contain lowercase letter'
    if (!/[0-9]/.test(pwd)) return 'Password must contain number'
    if (!/[!@#$%^&*]/.test(pwd)) return 'Password must contain special character (!@#$%^&*)'
    return ''
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!password || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      setError(passwordError)
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      // Call Supabase to update password with recovery token from email link
      const { error: updateError } = await updateUserPassword(password)

      if (updateError) {
        // If no recovery session, user needs valid email link from recovery email
        if (updateError.message.includes('recovery') || updateError.message.includes('session')) {
          setError('Invalid or expired password reset link. Please request a new one from login page.')
        } else {
          setError(updateError.message || 'Failed to reset password. Please try again.')
        }
        setLoading(false)
      } else {
        setSuccess('✅ Password changed successfully! Logging you in...')
        setTimeout(() => {
          router.push('/auth/login')
        }, 2000)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred. Please try again.')
      console.error('Reset password error:', err)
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
          {/* Card content */}
          <div className="relative bg-black rounded p-8 border-2 crazy-border">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-serif text-white mb-2 tracking-tight">
                Reset Password
              </h1>
              <p className="text-slate-400 text-sm">Create a new password for your account</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded">
                <p className="text-green-400 text-sm">{success}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleResetPassword} className="space-y-4">
              {/* New Password Input */}
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="New Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-3 pr-12 bg-slate-900 border border-slate-800 rounded text-white placeholder-slate-500 focus:outline-none focus:border-slate-600 transition duration-300 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  disabled={loading}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>

              {/* Password Requirements Text */}
              <p className="text-xs text-slate-400 ml-2">
                • 8+ chars, UPPERCASE, lowercase, number, special char (!@#$%^&*)
              </p>

              {/* Confirm Password Input */}
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-3 pr-12 bg-slate-900 border border-slate-800 rounded text-white placeholder-slate-500 focus:outline-none focus:border-slate-600 transition duration-300 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  disabled={loading}
                >
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>

              {/* Change Password Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded font-semibold text-black text-base bg-white hover:bg-slate-100 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              >
                <span className="flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                      Resetting...
                    </>
                  ) : (
                    <>Reset Password & Login</>
                  )}
                </span>
              </button>

              {/* Back to Login */}
              <Link href="/auth/login" className="block text-center text-slate-400 hover:text-white transition duration-300 text-sm mt-4">
                Back to Login →
              </Link>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
