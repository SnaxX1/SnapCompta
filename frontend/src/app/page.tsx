import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex flex-col items-center justify-center p-6 text-white text-center">
      <h1 className="text-6xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-secondary to-primary">
        SnapCompta
      </h1>
      <p className="text-xl text-slate-300 mb-12 max-w-2xl">
        L'intelligence artificielle au service de votre comptabilité. 
        Scannez, extrayez et classez vos factures en un clic.
      </p>
      
      <div className="flex gap-4">
        <Link 
          href="/login" 
          className="px-8 py-3 bg-primary hover:bg-primary/90 rounded-full font-bold transition-all shadow-lg shadow-primary/20"
        >
          Se connecter
        </Link>
        <Link 
          href="/signup" 
          className="px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full font-bold transition-all backdrop-blur-sm"
        >
          Créer un compte
        </Link>
      </div>
      
      <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
        <div className="p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
          <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4 text-blue-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          </div>
          <h3 className="text-lg font-bold mb-2">Scan Intelligent</h3>
          <p className="text-slate-400 text-sm">Extraction automatique des montants, TVA et fournisseurs par IA.</p>
        </div>
        <div className="p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
          <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-4 text-emerald-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
          </div>
          <h3 className="text-lg font-bold mb-2">Compta Simplifiée</h3>
          <p className="text-slate-400 text-sm">Génération automatique des écritures comptables tunisiennes.</p>
        </div>
        <div className="p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
          <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4 text-purple-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          </div>
          <h3 className="text-lg font-bold mb-2">Sécurisé</h3>
          <p className="text-slate-400 text-sm">Vos documents sont protégés et accessibles uniquement par vous.</p>
        </div>
      </div>
    </main>
  )
}
