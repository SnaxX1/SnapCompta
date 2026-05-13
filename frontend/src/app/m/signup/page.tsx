"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

export default function MobileSignup() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
    
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          password,
          full_name: fullName 
        })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.detail || 'Erreur lors de l\'inscription')
      }

      const { access_token } = await res.json()
      localStorage.setItem('token', access_token)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#EFF1FC] flex flex-col font-sans">
      {/* Background Illustration */}
      <div className="relative h-[20vh] w-full overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[35vh] transform scale-125 opacity-40">
          <Image 
            src="/welcome_illustration.png" 
            alt="Background" 
            fill
            className="object-contain"
          />
        </div>
      </div>

      {/* Signup Card */}
      <div className="flex-1 bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl shadow-slate-200">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Sign Up</h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-6 border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-2">Full Name</label>
            <input 
              type="text" 
              required 
              className="w-full px-4 py-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-700"
              placeholder="Mohamed Ali"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-2">Your Email</label>
            <input 
              type="email" 
              required 
              className="w-full px-4 py-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-700"
              placeholder="contact@dscodetech.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-2">Password</label>
            <input 
              type="password" 
              required 
              className="w-full px-4 py-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-700"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-primary/25 disabled:opacity-50 mt-2"
          >
            {loading ? 'Creating Account...' : 'Continue'}
          </button>
        </form>

        {/* Separator */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-slate-300 font-medium">Or</span>
          </div>
        </div>

        {/* Social Buttons */}
        <div className="space-y-4">
          <button className="w-full py-4 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-3 font-semibold text-slate-700 hover:bg-slate-50 transition-all">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.96.95-2.06 1.81-3.23 1.81-1.12 0-1.48-.68-2.82-.68-1.35 0-1.76.66-2.82.68-1.15.02-2.31-.91-3.32-1.87-2.02-1.92-3.56-5.42-3.56-8.72 0-3.28 1.67-5.02 3.26-5.02 1.25 0 2.21.67 3.01.67.79 0 1.9-.67 3.32-.67 1.51 0 2.65.65 3.38 1.55-3.04 1.76-2.55 6.13.44 7.28-.73 1.83-1.68 3.65-2.66 4.97zM12.03 5.98c-.1-.01-.2-.02-.31-.02-1.39 0-2.86 1.05-2.86 2.5 0 .1.01.21.03.31 1.48.1 2.84-1.07 2.84-2.5 0-.1-.01-.21-.03-.29z"/></svg>
            Sign up with Apple
          </button>
          <button className="w-full py-4 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-3 font-semibold text-slate-700 hover:bg-slate-50 transition-all">
            <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Sign up with Google
          </button>
        </div>

        <p className="mt-10 text-center text-slate-400 text-sm">
          Already have an account?{' '}
          <Link href="/m/login" className="text-primary font-bold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}
