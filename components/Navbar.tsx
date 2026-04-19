'use client';

import { useState, useEffect } from 'react';
import gsap from 'gsap';

const NAV_ITEMS = [
  { label: 'SHOP',      href: '#product-tl'        },
  { label: 'ABOUT',     href: '#about-section'      },
  { label: 'MUSIC',     href: '#epk-section'        },
  { label: 'BOOK',      href: '#bookings-section'   },
  { label: 'BLOODLINE', href: '#bloodline-section'  },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Lock body scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  // Animate nav items in/out
  useEffect(() => {
    const items = document.querySelectorAll('.nav-item');
    if (open) {
      gsap.fromTo(items,
        { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.07, delay: 0.1 }
      );
    } else {
      gsap.to(items, { y: 16, opacity: 0, duration: 0.25, ease: 'power2.in', stagger: 0.03 });
    }
  }, [open]);

  const handleNav = (href: string) => {
    setOpen(false);
    setTimeout(() => {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 350);
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-[200] flex justify-between items-start px-6 md:px-12 py-6 pointer-events-none">

        {/* VS Button — nav toggle */}
        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(v => !v)}
          className="relative w-16 h-16 flex items-center justify-center pointer-events-auto focus:outline-none"
        >
          {/* Orbital glow ring */}
          <div className="vs-glow-ring" />

          {/* Badge */}
          <div className="relative w-full h-full rounded-full border-[1.5px] border-[#1A1612] bg-[#E8DCC8] flex items-center justify-center transition-colors duration-300 hover:bg-[#1A1612] group animate-[spin_8s_linear_infinite]">
            <span
              className="font-sans text-2xl tracking-tighter leading-none mt-1 text-[#1A1612] group-hover:text-[#E8DCC8] transition-colors duration-300"
              style={{ fontSize: open ? '1rem' : undefined }}
            >
              {open ? '×' : 'VS'}
            </span>
          </div>
        </button>

        {/* Contact Info */}
        <div className="flex items-start gap-8 pointer-events-auto">
          <div className="text-right">
            <p className="text-xs text-[#1A1612]/60 mb-1 mix-blend-exclusion text-white/60">Contact us</p>
            <a
              href="mailto:vampiresexworldwide@gmail.com"
              className="text-sm hover:text-[#4A7C3F] transition-colors underline underline-offset-4 text-[#1A1612] mix-blend-exclusion text-white"
            >
              vampiresexworldwide@gmail.com
            </a>
          </div>
          <div className="flex gap-1 text-[#1A1612]/40 mix-blend-exclusion text-white/40">
            {[0,1,2,3].map(i => <span key={i} className="text-xl leading-none">|</span>)}
          </div>
        </div>
      </header>

      {/* Fullscreen nav overlay */}
      <div
        className="fixed inset-0 z-[199] flex flex-col justify-center px-12 md:px-24 transition-all duration-400"
        style={{
          backgroundColor: 'rgba(10,10,10,0.97)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          backdropFilter: 'blur(12px)',
        }}
        onClick={() => setOpen(false)}
      >
        {/* Decorative top line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-[#4A7C3F]/30" />

        <nav onClick={e => e.stopPropagation()}>
          <ul className="space-y-2">
            {NAV_ITEMS.map(({ label, href }) => (
              <li key={label} className="nav-item opacity-0">
                <button
                  type="button"
                  onClick={() => handleNav(href)}
                  className="font-sans text-[13vw] md:text-[9vw] leading-none tracking-tighter text-[#F2EDE4] hover:text-[#4A7C3F] transition-colors duration-200 text-left"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>

          {/* Footer links inside menu */}
          <div className="mt-16 flex gap-8 text-xs tracking-widest text-[#F2EDE4]/30">
            <a href="https://instagram.com/vampiresexworldwide" target="_blank" rel="noopener noreferrer" className="hover:text-[#4A7C3F] transition-colors">INSTAGRAM</a>
            <a href="https://open.spotify.com/artist/2qP2zz3K0jWe9OP7v7KLVV" target="_blank" rel="noopener noreferrer" className="hover:text-[#4A7C3F] transition-colors">SPOTIFY</a>
            <a href="https://www.traxsource.com/artist/702904/vampire-sex" target="_blank" rel="noopener noreferrer" className="hover:text-[#4A7C3F] transition-colors">TRAXSOURCE</a>
          </div>
        </nav>

        {/* Decorative bottom line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-[#4A7C3F]/30" />
      </div>
    </>
  );
}
