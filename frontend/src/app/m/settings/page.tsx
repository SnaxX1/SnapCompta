"use client"

import { useRouter } from 'next/navigation'
import { ArrowLeft, User, Settings as SettingsIcon, Book, Download, HelpCircle, Info, ChevronRight, LogOut } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()

  const handleLogout = () => {
    localStorage.removeItem('token')
    router.push('/m/login')
  }

  const menuItems = [
    { icon: User, label: "Profile", path: "/m/settings/profile" },
    { icon: SettingsIcon, label: "Accounting Preferences", path: "/m/settings/preferences" },
    { icon: Book, label: "History", path: "/m/settings/history" },
    { icon: Download, label: "Export My Data", path: "/m/settings/export" },
    { icon: HelpCircle, label: "Help & Support", path: "/m/settings/support" },
    { icon: Info, label: "About SnapCompta", path: "/m/settings/about" },
  ]

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center border-b border-slate-50">
        <button onClick={() => router.push('/dashboard')} className="p-2 -ml-2">
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold text-slate-800 pr-8">Settings</h1>
      </header>

      <main className="flex-1 p-6 flex flex-col">
        {/* Menu Items */}
        <div className="space-y-4 flex-1">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => router.push(item.path)}
              className="w-full p-5 bg-white border border-slate-100 rounded-[24px] shadow-sm flex items-center gap-4 hover:bg-slate-50 active:scale-[0.98] transition-all"
            >
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                <item.icon className="w-5 h-5 text-slate-700" />
              </div>
              <span className="flex-1 text-left font-bold text-slate-800">{item.label}</span>
              <ChevronRight className="w-5 h-5 text-slate-300" />
            </button>
          ))}
        </div>

        {/* Logout Button */}
        <div className="mt-8 mb-6">
          <button
            onClick={handleLogout}
            className="w-full p-5 bg-white border border-slate-200 rounded-[24px] shadow-sm flex items-center justify-center gap-2 hover:bg-red-50 active:scale-[0.98] transition-all"
          >
            <span className="font-bold text-red-600">Log Out</span>
          </button>
        </div>
      </main>
    </div>
  )
}
