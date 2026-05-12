import Link from 'next/link'
import Image from 'next/image'

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#570000]">
      <div className="w-full max-w-sm flex flex-col items-center gap-8 px-6 text-center">

        <div className="flex flex-col items-center gap-4">
          <Image src="/images/logo.png" alt="Sigma Chi" width={80} height={80} className="h-20 w-auto object-contain rounded-full" />
          <div>
            <h1 className="text-3xl font-serif text-white font-bold tracking-wide">Chapter Portal</h1>
            <p className="text-sm text-white/50 mt-1 font-inter">Eta Upsilon · Texas A&M</p>
          </div>
          <div className="flex items-center gap-3 w-32">
            <div className="flex-1 h-px bg-white/10" />
            <svg width="6" height="6" viewBox="0 0 8 8" fill="currentColor" className="text-[#e9c176] shrink-0">
              <rect x="1" y="1" width="6" height="6" transform="rotate(45 4 4)" />
            </svg>
            <div className="flex-1 h-px bg-white/10" />
          </div>
        </div>

        <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col items-center gap-5 backdrop-blur-sm">
          <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
            <span className="text-white text-xl font-bold font-serif">!</span>
          </div>
          <div>
            <h2 className="text-lg font-serif text-white font-semibold">Access Not Granted</h2>
            <p className="text-sm text-white/50 mt-2 font-inter leading-relaxed">
              Your account has not been authorized for the chapter portal. Contact the webmaster to request access.
            </p>
          </div>
          <Link
            href="/login"
            className="text-sm text-white/50 hover:text-white transition-colors font-inter underline underline-offset-2"
          >
            Back to login
          </Link>
        </div>

        <p className="font-serif text-white/20 italic text-sm">In Hoc Signo Vinces</p>
      </div>
    </div>
  )
}
