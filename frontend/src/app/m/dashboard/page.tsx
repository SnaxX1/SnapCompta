"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Filter, Plus, ArrowLeft } from 'lucide-react'

export default function MobileDashboard() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const API_URL = "http://localhost:8000"

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/m/login')
      return
    }

    try {
      const res = await fetch(`${API_URL}/invoices`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setInvoices(data)
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredInvoices = invoices.filter(inv => 
    (inv.supplier_name || "Unknown").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (inv.original_filename || "").toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col font-sans pb-24 relative">
      <header className="px-6 pt-12 pb-4 flex items-center bg-white sticky top-0 z-10 border-b border-slate-50">
        <button onClick={() => router.push('/m/settings')} className="p-2 -ml-2">
          <ArrowLeft className="w-6 h-6 text-slate-800" />
        </button>
        <h1 className="flex-1 text-center text-[18px] font-bold text-slate-900 pr-8">Dashboard</h1>
      </header>

      <div className="px-6 py-4 bg-white flex items-center gap-3">
        <div className="flex-1 flex items-center border-2 border-blue-500 rounded-lg px-3 py-2.5">
          <Search className="w-5 h-5 text-slate-400 mr-2" />
          <input 
            type="text" 
            placeholder="Search invoices..." 
            className="flex-1 outline-none text-[14px] text-slate-700 placeholder:text-slate-400 bg-transparent w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="bg-[#F3EFFF] p-3.5 rounded-lg flex-shrink-0">
          <Filter className="w-5 h-5 text-primary" />
        </button>
      </div>

      <div className="px-6 mt-6 flex flex-col gap-3">
        {isLoading ? (
          <p className="text-center text-slate-500 mt-10">Loading invoices...</p>
        ) : filteredInvoices.length === 0 ? (
          <p className="text-center text-slate-500 mt-10">No invoices found.</p>
        ) : (
          filteredInvoices.map((inv) => {
            const isProcessed = inv.status === 'processed'
            const initial = (inv.supplier_name && inv.supplier_name !== "Inconnu" ? inv.supplier_name[0] : (inv.original_filename ? inv.original_filename[0] : "I")).toUpperCase()
            
            return (
              <div 
                key={inv.id} 
                onClick={() => router.push(`/m/invoice/${inv.id}`)}
                className="bg-white border border-slate-100 rounded-[12px] p-4 flex items-center gap-4 shadow-sm active:scale-[0.98] transition-transform"
              >
                <div className="w-10 h-10 border border-slate-200 rounded-lg flex items-center justify-center flex-shrink-0 bg-white">
                  <span className="font-bold text-slate-800 font-serif italic text-lg">{initial}</span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[14px] text-slate-900 truncate">
                    {inv.supplier_name && inv.supplier_name !== "Inconnu" ? inv.supplier_name : "Unknown Supplier"}
                  </h3>
                  <p className="text-[12px] text-slate-500 mt-0.5 truncate">
                    {inv.original_filename ? inv.original_filename.split('.')[0] : `INV-${inv.id}`} - {inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString('en-GB') : 'No Date'}
                  </p>
                  <p className="font-bold text-[13px] text-slate-900 mt-1">
                    {inv.total_amount_ttc ? Number(inv.total_amount_ttc).toFixed(3) : "0.000"}TND
                  </p>
                </div>
                
                <div className="flex-shrink-0">
                  {isProcessed ? (
                    <div className="bg-[#E6F8ED] text-[#22A559] text-[11px] font-bold px-3 py-1 rounded-full">
                      Validated
                    </div>
                  ) : (
                    <div className="bg-[#FFF0E6] text-[#E07A5F] text-[11px] font-bold px-3 py-1 rounded-full">
                      Pending
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      <button 
        onClick={() => router.push('/m/scan')}
        className="fixed bottom-8 right-6 w-14 h-14 bg-[#4A3AFF] text-white rounded-full flex items-center justify-center shadow-[0_4px_14px_rgba(74,58,255,0.4)] hover:scale-105 active:scale-95 transition-transform z-50"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  )
}
