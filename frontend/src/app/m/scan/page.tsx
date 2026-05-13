"use client"

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Camera, X, Zap, HelpCircle, FileText, Image as ImageIcon, Loader2, CheckCircle2 } from 'lucide-react'

export default function MobileScanner() {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processStatus, setProcessStatus] = useState<'scanning' | 'uploading' | 'success'>('scanning')
  const [error, setError] = useState<string | null>(null)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/m/login')
    }
  }, [router])

  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false
        })
        setStream(mediaStream)
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream
        }
      } catch (err) {
        console.error("Camera access error:", err)
        setError("Impossible d'accéder à la caméra. Vérifiez les permissions.")
      }
    }

    startCamera()

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    
    const MAX_WIDTH = 1600
    const scale = Math.min(1, MAX_WIDTH / video.videoWidth)
    
    canvas.width = video.videoWidth * scale
    canvas.height = video.videoHeight * scale
    
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((blob) => {
        if (blob) {
          uploadFile(blob, "invoice_scan.jpg")
        }
      }, 'image/jpeg', 0.7)
    }
  }

  const handleGalleryClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      uploadFile(file, file.name)
    }
  }

  const uploadFile = async (fileBlob: Blob | File, fileName: string) => {
    setIsProcessing(true)
    setProcessStatus('uploading')
    setError(null)

    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/m/login')
      return
    }

    const formData = new FormData()
    formData.append('file', fileBlob, fileName)

    const API_URL = "http://localhost:8000"

    try {
      const res = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      if (!res.ok) {
        throw new Error("Échec de l'analyse. Réessayez.")
      }

      const data = await res.json()
      setProcessStatus('success')
      
      setTimeout(() => {
        router.push(`/m/invoice/${data.id}`)
      }, 1500)
      
    } catch (err: any) {
      setError(err.message)
      setIsProcessing(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black flex flex-col overflow-hidden font-sans text-white">
      <div className="absolute top-0 left-0 right-0 z-30 p-6 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent">
        <button onClick={() => router.back()} className="p-2 bg-black/20 backdrop-blur-md rounded-full">
          <Zap className="w-6 h-6" />
        </button>
        <div className="flex gap-6">
          <HelpCircle className="w-6 h-6" />
          <FileText className="w-6 h-6" />
        </div>
      </div>

      <div className="relative flex-1 bg-slate-900 flex items-center justify-center">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="h-full w-full object-cover"
        />
        
        <div className="absolute inset-0 z-10 pointer-events-none">
          <div className="absolute inset-0 bg-black/40" />
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[55%] border-2 border-dashed border-yellow-400 rounded-3xl bg-transparent">
            <div className="absolute -top-[3px] -left-[3px] w-10 h-10 border-t-4 border-l-4 border-yellow-400 rounded-tl-2xl" />
            <div className="absolute -top-[3px] -right-[3px] w-10 h-10 border-t-4 border-r-4 border-yellow-400 rounded-tr-2xl" />
            <div className="absolute -bottom-[3px] -left-[3px] w-10 h-10 border-b-4 border-l-4 border-yellow-400 rounded-bl-2xl" />
            <div className="absolute -bottom-[3px] -right-[3px] w-10 h-10 border-b-4 border-r-4 border-yellow-400 rounded-br-2xl" />
            
            {!isProcessing && (
              <div className="absolute top-0 left-0 right-0 h-1 bg-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.8)] animate-scan-line" />
            )}
          </div>
        </div>

        {error && (
          <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-8 text-center">
            <div className="space-y-4">
              <p className="text-red-400">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-white text-black rounded-full font-bold"
              >
                Réessayer
              </button>
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="absolute inset-0 z-50 bg-primary/90 backdrop-blur-xl flex flex-col items-center justify-center animate-in fade-in duration-300">
            {processStatus === 'uploading' ? (
              <>
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-white/20 rounded-full" />
                  <Loader2 className="absolute inset-0 w-24 h-24 text-white animate-spin stroke-[3px]" />
                </div>
                <h2 className="text-2xl font-bold mb-2">AI Analysis in Progress</h2>
                <p className="text-white/70">Extracting invoice data...</p>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-24 h-24 text-white mb-6 animate-bounce" />
                <h2 className="text-2xl font-bold mb-2">Invoice Saved!</h2>
                <p className="text-white/70">Redirecting to details...</p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="z-30 bg-black pb-12 pt-8 px-10">
        <div className="flex justify-center gap-10 mb-10 text-sm font-bold tracking-wider">
          <span className="text-white/40">DOCUMENT</span>
          <span className="text-white border-b-2 border-white pb-1">PHOTO</span>
          <span className="text-white/40">LIBRARY</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="w-12" />

          <button 
            onClick={capturePhoto}
            disabled={isProcessing}
            className="w-20 h-20 bg-white rounded-full p-1 border-4 border-black ring-4 ring-white/30 active:scale-95 transition-all"
          >
            <div className="w-full h-full bg-white rounded-full border border-black/10" />
          </button>

          <button 
            onClick={handleGalleryClick}
            disabled={isProcessing}
            className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center active:scale-90 transition-all"
          >
            <ImageIcon className="w-6 h-6" />
          </button>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*,application/pdf"
      />

      <style jsx global>{`
        @keyframes scan-line {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan-line {
          animation: scan-line 3s linear infinite;
        }
      `}</style>
    </div>
  )
}
