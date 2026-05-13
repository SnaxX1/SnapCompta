"use client"

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, AlertCircle, Loader2, ChevronDown } from 'lucide-react'

export default function EditEntryPage() {
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [comment, setComment] = useState("")
  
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

  const entries = invoice?.entries || []

  return (
    <div className="min-h-screen bg-[#F8F9FE] flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-4 flex items-center border-b border-slate-50">
        <button onClick={() => router.back()} className="p-2 -ml-2">
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold text-slate-800 pr-8">Edit Entry</h1>
      </header>

      <main className="flex-1 p-6 space-y-8 overflow-y-auto pb-32">
        {/* Editable Table Card */}
        <div className="bg-white rounded-[24px] shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-[#F8F9FE] px-4 py-3 grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            <div className="col-span-3">Account</div>
            <div className="col-span-5">Label</div>
            <div className="col-span-4 text-right">Debit/Credit</div>
          </div>
          
          <div className="divide-y divide-slate-50">
            {entries.map((entry: any, i: number) => (
              <div key={i} className="px-4 py-4 space-y-3">
                <div className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-4 relative">
                    <select className="w-full appearance-none bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20">
                      <option>{entry.account_code}</option>
                      <option>602000</option>
                      <option>436600</option>
                      <option>401000</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                  </div>
                  <div className="col-span-8 relative">
                    <select className="w-full appearance-none bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20">
                      <option>{entry.account_label}</option>
                      <option>Office Supplies</option>
                      <option>Deductible VAT</option>
                      <option>Supplier Payment</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                   <div className="w-24 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-right text-xs font-bold text-slate-900">
                     {entry.debit > 0 ? entry.debit.toLocaleString('fr-TN', { minimumFractionDigits: 3 }) : "-"}
                   </div>
                   <div className="w-24 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-right text-xs font-bold text-slate-900">
                     {entry.credit > 0 ? entry.credit.toLocaleString('fr-TN', { minimumFractionDigits: 3 }) : "-"}
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Journal Selection */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-800 ml-1">Journal</label>
          <div className="relative">
            <select className="w-full appearance-none bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm">
              <option>{invoice?.category === "BANQUE" ? "BQ-Bank" : "ACH-Purchases"}</option>
              <option>VT-Sales</option>
              <option>OD-Miscellaneous</option>
            </select>
            <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Comment Section */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-800 ml-1">Comment (optional)</label>
          <textarea 
            placeholder="Add a comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm min-h-[120px] resize-none"
          />
        </div>
      </main>

      {/* Footer Action */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-50">
        <button 
          onClick={() => router.push(`/m/invoice/${invoiceId}/entries`)}
          className="w-full py-5 bg-primary text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          Save & Learn
        </button>
      </div>
    </div>
  )
}
