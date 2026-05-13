"use client"

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, CheckCircle2, AlertCircle, Loader2, ChevronRight } from 'lucide-react'

export default function AccountingEntryPage() {
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const params = useParams()
  const router = useRouter()
  const invoiceId = params.id

  useEffect(() => {
    async function fetchInvoice() {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/m/login')
        return
      }

      const API_URL = "http://localhost:8000"
      
      try {
        const res = await fetch(`${API_URL}/invoices/${invoiceId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (!res.ok) throw new Error("Could not load details.")
        
        const data = await res.json()
        setInvoice(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (invoiceId) fetchInvoice()
  }, [invoiceId, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FE] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    )
  }

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-[#F8F9FE] p-8 flex flex-col items-center justify-center text-center">
        <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
        <p className="text-slate-600 mb-6">{error || "Invoice not found"}</p>
        <button onClick={() => router.push('/dashboard')} className="px-6 py-2 bg-primary text-white rounded-xl">
          Back to Dashboard
        </button>
      </div>
    )
  }

  const entries = invoice.entries || []
  const confidence = Math.round((invoice.extracted_data?.confidence_score || 0.86) * 100)
  
  const totalDebit = entries.reduce((sum: number, e: any) => sum + (e.debit || 0), 0)
  const totalCredit = entries.reduce((sum: number, e: any) => sum + (e.credit || 0), 0)

  return (
    <div className="min-h-screen bg-[#F8F9FE] flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-4 flex items-center border-b border-slate-50">
        <button onClick={() => router.back()} className="p-2 -ml-2">
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold text-slate-800 pr-8">Accounting Entry</h1>
      </header>

      <main className="flex-1 p-6 space-y-6 overflow-y-auto pb-32">
        {/* Confidence Badge */}
        <div className="inline-flex items-center gap-2 bg-[#E7F7F0] text-[#1E9E6D] px-4 py-1.5 rounded-full text-xs font-bold">
          <div className="w-4 h-4 rounded-full border-2 border-[#1E9E6D] border-t-transparent animate-spin-slow" />
          Confidence: {confidence}%
        </div>

        {/* Entries Table Card */}
        <div className="bg-white rounded-[24px] shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-[#F8F9FE] px-4 py-3 grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            <div className="col-span-2">Account</div>
            <div className="col-span-4">Label</div>
            <div className="col-span-3 text-right">Debit (TND)</div>
            <div className="col-span-3 text-right">Credit (TND)</div>
          </div>
          
          <div className="divide-y divide-slate-50">
            {entries.map((entry: any, i: number) => (
              <div key={i} className="px-4 py-4 grid grid-cols-12 gap-2 items-center text-xs">
                <div className="col-span-2 font-bold text-slate-900">{entry.account_code}</div>
                <div className="col-span-4 text-slate-600 font-medium leading-tight">{entry.account_label}</div>
                <div className="col-span-3 text-right font-bold text-slate-900">
                  {entry.debit > 0 ? entry.debit.toLocaleString('fr-TN', { minimumFractionDigits: 3 }) : "-"}
                </div>
                <div className="col-span-3 text-right font-bold text-slate-900">
                  {entry.credit > 0 ? entry.credit.toLocaleString('fr-TN', { minimumFractionDigits: 3 }) : "-"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary Details */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-slate-100 space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-bold">Journal</span>
            <span className="text-slate-900 font-bold">{invoice.category === "BANQUE" ? "BQ-Bank" : "ACH-Purchases"}</span>
          </div>
          
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-bold">Reference</span>
            <span className="text-slate-900 font-bold">{invoice.invoice_no || "F2024-0000"}</span>
          </div>

          <div className="flex justify-between items-center text-sm pt-4 border-t border-slate-50">
            <span className="text-slate-500 font-bold">Total Debit</span>
            <span className="text-slate-900 font-bold">{totalDebit.toLocaleString('fr-TN', { minimumFractionDigits: 3 })} TND</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-bold">Total Credit</span>
            <span className="text-slate-900 font-bold">{totalCredit.toLocaleString('fr-TN', { minimumFractionDigits: 3 })} TND</span>
          </div>
        </div>
      </main>

      {/* Footer Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-50 flex gap-4">
        <button 
          onClick={() => router.push(`/m/invoice/${invoiceId}/entries/edit`)}
          className="flex-1 py-4 bg-[#F0F2FF] text-primary rounded-2xl font-bold text-base active:scale-95 transition-all"
        >
          Edit
        </button>
        <button 
          onClick={() => router.push(`/m/invoice/${invoiceId}/export`)}
          className="flex-1 py-4 bg-primary text-white rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          Confirm
        </button>
      </div>

      <style jsx>{`
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
