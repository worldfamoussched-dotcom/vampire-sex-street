'use client';

import React from 'react';

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-start px-6 md:px-12 py-6 pointer-events-none">
      {/* Logo Mark — pulsing green glow ring */}
      <div className="relative w-16 h-16 flex items-center justify-center pointer-events-auto">
        {/* Glow ring — opacity-only animation, GPU composited */}
        <div className="vs-glow-ring"></div>
        {/* Badge */}
        <div className="relative w-full h-full rounded-full border-[1.5px] border-[#1A1612] bg-[#E8DCC8] flex items-center justify-center">
          <span className="font-sans text-2xl tracking-tighter leading-none mt-1 text-[#1A1612]">VS</span>
        </div>
      </div>

      {/* Contact Info */}
      <div className="flex items-start gap-8 pointer-events-auto">
        <div className="text-right">
          <p className="text-xs text-[#1A1612]/60 mb-1 mix-blend-exclusion text-white/60">Contact us</p>
          <a href="mailto:vampiresexworldwide@gmail.com" className="text-sm hover:text-[#4A7C3F] transition-colors underline underline-offset-4 text-[#1A1612] mix-blend-exclusion text-white">vampiresexworldwide@gmail.com</a>
        </div>
        <div className="flex gap-1 text-[#1A1612]/40 mix-blend-exclusion text-white/40">
          <span className="text-xl leading-none">|</span>
          <span className="text-xl leading-none">|</span>
          <span className="text-xl leading-none">|</span>
          <span className="text-xl leading-none">|</span>
        </div>
      </div>
    </header>
  );
}
