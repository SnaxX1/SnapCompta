"use client"

import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Check, ChevronRight, Home, FileText, User } from 'lucide-react'

export default function ExportPage() {
  const router = useRouter()
  const params = useParams()
  const invoiceId = params.id
  const API_URL = "http://localhost:8000"

  const handleDownload = async (format: string) => {
    if (format === 'excel') {
      window.open(`${API_URL}/invoices/${invoiceId}/export`, '_blank')
    } else {
      alert(`Exporting to ${format}... (Feature coming soon)`)
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <header className="px-6 pt-12 pb-4 flex items-center border-b border-slate-50">
        <button onClick={() => router.back()} className="p-2 -ml-2">
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold text-slate-800 pr-8">Exportation</h1>
      </header>

      <main className="flex-1 p-6 flex flex-col items-center">
        <div className="w-24 h-24 bg-[#1E9E6D] rounded-full flex items-center justify-center mb-6 mt-8 shadow-lg shadow-green-100">
          <Check className="w-12 h-12 text-white stroke-[3px]" />
        </div>

        <h2 className="text-2xl font-black text-slate-900 mb-12">Entry Validated!</h2>

        <div className="w-full space-y-4">
          <button 
            onClick={() => handleDownload('excel')}
            className="w-full p-5 bg-white border border-slate-100 rounded-[24px] shadow-sm flex items-center gap-4 hover:bg-slate-50 active:scale-[0.98] transition-all"
          >
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <div className="w-6 h-6 bg-[#1D6F42] rounded-sm flex items-center justify-center text-[10px] text-white font-bold">X</div>
            </div>
            <span className="flex-1 text-left font-bold text-slate-800">Export Excel</span>
            <ChevronRight className="w-5 h-5 text-slate-300" />
          </button>

          <button 
            onClick={() => handleDownload('sage')}
            className="w-full p-5 bg-white border border-slate-100 rounded-[24px] shadow-sm flex items-center gap-4 hover:bg-slate-50 active:scale-[0.98] transition-all"
          >
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <div className="w-6 h-6 bg-[#0072C6] rounded-sm flex items-center justify-center text-[8px] text-white font-bold leading-tight">SAGE</div>
            </div>
            <span className="flex-1 text-left font-bold text-slate-800">Export Sage (CSV)</span>
            <ChevronRight className="w-5 h-5 text-slate-300" />
          </button>

          <button 
            onClick={() => router.push('/dashboard')}
            className="w-full p-5 bg-white border border-slate-100 rounded-[24px] shadow-sm flex items-center justify-center hover:bg-slate-50 active:scale-[0.98] transition-all"
          >
            <span className="font-bold text-slate-800">Return to Dashboard</span>
          </button>
        </div>
      </main>

      <nav className="p-6 pb-10 bg-white border-t border-slate-100 flex justify-around items-center">
        <button onClick={() => router.push('/dashboard')} className="p-3 text-primary bg-primary/5 rounded-2xl">
          <Home className="w-6 h-6" />
        </button>
        <button className="p-3 text-slate-400">
          <FileText className="w-6 h-6" />
        </button>
        <button className="p-3 text-slate-400">
          <User className="w-6 h-6" />
        </button>
      </nav>
    </div>
  )
}
