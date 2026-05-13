"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

export default function MobileWelcome() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    setIsLoggedIn(!!token)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    setIsLoggedIn(false)
    router.push('/m')
  }

  return (
    <div className="min-h-screen bg-[#EFF1FC] flex flex-col font-sans overflow-hidden">
      <div className="relative h-[55vh] w-full flex items-center justify-center pt-8">
        <div className="relative w-full h-full transform scale-110">
          <Image 
            src="/onboarding_illustration_1778637108401.png" 
            alt="Onboarding Illustration" 
            fill
            className="object-contain"
            priority
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center px-8 text-center pt-8">
        <div className="flex gap-2 mb-10">
          <div className="w-2.5 h-2.5 rounded-full bg-primary" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
        </div>

        <h1 className="text-[26px] leading-[1.3] font-bold text-slate-900 max-w-[280px]">
          Automate your accounting with AI-powered scanning.
        </h1>
      </div>

      <div className="bg-white rounded-t-[40px] p-10 flex flex-col gap-4 shadow-2xl shadow-slate-200">
        <Link 
          href={isLoggedIn ? "/m/dashboard" : "/m/login"} 
          className="w-full py-4 bg-primary hover:bg-primary/90 text-white rounded-2xl font-bold transition-all text-center shadow-lg shadow-primary/20"
        >
          {isLoggedIn ? "Go to Dashboard" : "Login to Start"}
        </Link>
        {isLoggedIn ? (
          <button 
            onClick={handleLogout}
            className="w-full py-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-2xl font-bold transition-all text-center"
          >
            Sign Out
          </button>
        ) : (
          <Link 
            href="/m/signup" 
            className="w-full py-4 bg-[#F0F4FF] hover:bg-[#E5EDFF] text-primary rounded-2xl font-bold transition-all text-center"
          >
            Create Account
          </Link>
        )}
      </div>
    </div>
  )
}
