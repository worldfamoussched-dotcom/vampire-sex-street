'use client';

import { useScrollAnimations } from '@/hooks/useScrollAnimations';
import HeroBlob from '@/components/HeroBlob';
import Image from 'next/image';
import { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import CrimsonHeader from '@/components/CrimsonHeader';
import SplashScreen from '@/components/SplashScreen';
import GlobeSymbol from '@/components/GlobeSymbol';
import TypewriterText from '@/components/TypewriterText';
import SlotMachineText from '@/components/SlotMachineText';
import SplitFlapText, { SplitFlapHandle } from '@/components/SplitFlapText';
import GlitchText from '@/components/GlitchText';
import TextScramble from '@/components/TextScramble';
import Navbar from '@/components/Navbar';
import { StatCounter } from '@/components/StatCounter';
import { MediaPlayer } from '@/components/MediaPlayer';

export default function Home() {
  const splitFlapRef = useRef<SplitFlapHandle>(null);

  // Expose split-flap ref to vanilla JS scroll system
  useEffect(() => {
    (window as any).__splitFlapRef = splitFlapRef;
    return () => { delete (window as any).__splitFlapRef; };
  }, []);

  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [splashDone, setSplashDone] = useState(() => {
    if (typeof window !== 'undefined') {
      return !!sessionStorage.getItem('vs-splash-seen');
    }
    return false;
  });

  // GSAP must init AFTER splash completes — pass splashDone as key
  // so the hook re-runs when main content mounts
  useScrollAnimations(splashDone ? 'ready' : 'waiting');

  const [registrySubmitted, setRegistrySubmitted] = useState(false);
  const [registryLoading, setRegistryLoading] = useState(false);
  const [offerSubmitted, setOfferSubmitted] = useState(false);
  const [offerLoading, setOfferLoading] = useState(false);
  const [heroVisible, setHeroVisible] = useState(() => {
    if (typeof window !== 'undefined') {
      return !!sessionStorage.getItem('vs-splash-seen');
    }
    return false;
  });

  const glitchBlocks = useMemo(() => {
    return [...Array(12)].map((_, i) => (i * 7 % 11) > 5 ? 1 : 0);
  }, []);

  const barcodeBars = useMemo(() => {
    return [...Array(24)].map((_, i) => ({
      width: ((i * 13 % 7) * 0.5 + 1) + 'px',
      height: ((i * 17 % 100) + 20) + '%'
    }));
  }, []);

  const handleSplashDone = useCallback(() => {
    sessionStorage.setItem('vs-splash-seen', '1');
    setSplashDone(true);
    // Hero fades in immediately — the splash's cream-veil + opacity fade
    // already cross-dissolves into the page underneath, so we want the
    // wordmark already brightening up as the splash dissolves away.
    setTimeout(() => setHeroVisible(true), 30);
  }, []);

  return (
    <>
      {!splashDone ? (
        <SplashScreen onDone={handleSplashDone} />
      ) : (
    <main className="bg-[#0A0A0A] min-h-screen">
      <Navbar />

      {/* SECTION 1 — HERO */}
      <section id="hero-section" data-zoom="in" className="bg-[#E8DCC8] text-[#1A1612] relative z-10">
        <div className="parallax-bg bg-[#E8DCC8]"></div>
        <div className="section-inner relative z-10 pt-32 pb-0 flex flex-col min-h-screen">

          {/* Main Wordmark */}
          <div className="flex-grow flex flex-col justify-center items-center px-6 md:px-12 mt-12 mb-8">
            <h1
              id="hero-wordmark"
              className="font-sans text-[15vw] leading-[0.8] tracking-tighter text-[#1A1612] w-full text-center"
              style={{
                opacity: heroVisible ? 1 : 0,
                transition: 'opacity 0.9s ease',
              }}
            >
              <TextScramble text="VAMPIRE SEX" active={heroVisible} duration={1800} />
            </h1>
          </div>

          {/* Green Accent Bar */}
          <div className="w-full bg-[#4A7C3F] text-[#F2EDE4] border-y-[1.5px] border-[#1A1612] py-3 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4 from-left">
              {/* Glitch Pattern Block */}
              <div className="w-16 h-6 flex gap-[2px]">
                {glitchBlocks.map((opacity, i) => (
                  <div key={i} className="h-full w-full bg-[#1A1612]" style={{ opacity }}></div>
                ))}
              </div>
            </div>
            <div className="text-center md:absolute md:left-1/2 md:-translate-x-1/2">
              <span className="text-sm tracking-widest">UNDERGROUND MUSIC & STREETWEAR</span>
            </div>
            <div className="flex items-center gap-4 from-right">
              <span className="text-xs tracking-widest opacity-80">LIMITED / DROP 001</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </div>
          </div>

          {/* Bottom Right Elements */}
          <div className="absolute bottom-6 right-6 md:right-12 flex items-end gap-6 from-right hidden md:flex">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1A1612" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <div className="flex gap-[2px] h-12 items-end">
              {barcodeBars.map((style, i) => (
                <div key={i} className="bg-[#1A1612]" style={style}></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3D BLOB SECTION — fixed so GSAP can drive it through the full scroll
          journey: visible on load → drift down → fade out before about section.
          z-[15] keeps it above hero (z-10) and below every content section (z-21+). */}
      <section
        id="blob-section"
        data-zoom="neutral"
        className="fixed top-0 left-0 w-full h-screen z-[15] hidden md:block"
        style={{ pointerEvents: 'none' }}
      >
        <HeroBlob />
      </section>

      {/* BLOB ANCHOR — invisible spacer in document flow so GSAP can
          pin here, giving users time to interact with the fixed 3D blob.
          The blob itself is position:fixed and doesn't occupy flow space,
          so this div acts as the scroll-position anchor for the pin. */}
      <div id="blob-anchor" className="relative z-[16] h-0" aria-hidden="true" />

      {/* NORMALIZE IT — typewriter text between blob and about */}
      <div className="relative z-[17] flex items-center justify-center py-16 bg-transparent">
        <h2 className="font-sans text-[6vw] md:text-[4vw] tracking-tight text-[#1A1612]">
          <TypewriterText charDelay={0.06}>Normalize It</TypewriterText>
        </h2>
      </div>

      {/* SECTION 2 — ABOUT / 4-QUADRANT GRID */}
      <section id="about-section" data-zoom="neutral" className="bg-[#E8DCC8] text-[#1A1612] border-y-[1.5px] border-[#1A1612] relative z-20 overflow-hidden">

        {/* Vertical dividing line.
            All positioning via inline style — [data-zoom]>* CSS forces
            position:relative on direct children (overrides Tailwind's `absolute`),
            so inline styles (highest specificity) are the only reliable escape. */}
        <div
          className="hidden md:block"
          style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: '2px', marginLeft: '-1px', zIndex: 10 }}
        >
          <div id="about-vline" style={{ width: '100%', height: '100%', backgroundColor: 'rgba(26,22,18,0.6)' }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">

          {/* Q1 — Globe: GSAP spin + mouse tilt + scroll burst */}
          <div className="about-quad p-12 md:p-24 flex flex-col items-center justify-center min-h-[320px] md:min-h-[380px]">
            <GlobeSymbol />
          </div>

          {/* Q2 — Three-part text: typewriter / slot machine / glitch */}
          <div className="about-quad p-12 md:p-24 flex items-center min-h-[320px] md:min-h-[380px]">
            <p className="text-lg md:text-xl leading-relaxed max-w-lg">
              <TypewriterText>
                Vampire Sex is an underground music project at the intersection of rap, dark electronic, and raw streetwear culture.
              </TypewriterText>
              <br /><br />
              <SlotMachineText>Limited drops. No restock.</SlotMachineText>
              {' '}
              <GlitchText>No compromise.</GlitchText>
            </p>
          </div>

          {/* Horizontal dividing line — draws left→right, spans both columns */}
          <div className="md:col-span-2 overflow-hidden" style={{ height: '2px' }}>
            <div id="about-hline" className="w-full h-full" style={{ backgroundColor: 'rgba(26,22,18,0.6)' }} />
          </div>

          {/* Q3 — What we are */}
          <div className="about-quad p-12 md:p-24 flex items-center min-h-[280px] md:min-h-[340px]">
            <div className="space-y-5 max-w-md">
              <p className="text-[9px] tracking-[0.35em] opacity-40 uppercase">What we are</p>
              <p className="text-base leading-relaxed">
                A two-piece built on tension — between melody and noise,
                visibility and underground. Not a brand. Not a moment.
                A frequency that only certain rooms can hold.
              </p>
            </div>
          </div>

          {/* Q4 — The ethos */}
          <div className="about-quad p-12 md:p-24 flex items-center min-h-[280px] md:min-h-[340px]">
            <div className="space-y-5 max-w-md">
              <p className="text-[9px] tracking-[0.35em] opacity-40 uppercase">The ethos</p>
              <p className="text-base leading-relaxed">
                We don&apos;t make music for playlists. We make it for the rooms
                where the lights never come on. The ones who find it —
                find it for a reason.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 3 — MARQUEE TICKER */}
      <section data-zoom="neutral" data-compact className="bg-[#1A1612] text-[#F2EDE4] py-4 overflow-hidden border-b-[1.5px] border-[#4A7C3F] relative z-20">
        <div className="flex whitespace-nowrap animate-[marquee_20s_linear_infinite]">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center font-sans text-xl sm:text-3xl md:text-4xl tracking-wide">
              <span className="mx-6">VAMPIRE SEX</span>
              <span className="text-[#4A7C3F]">✦</span>
              <span className="mx-6">CRIMSON BLOODLINE</span>
              <span className="text-[#4A7C3F]">✦</span>
              <span className="mx-6">UNDERGROUND MUSIC</span>
              <span className="text-[#4A7C3F]">✦</span>
              <span className="mx-6">LIMITED 50 UNITS</span>
              <span className="text-[#4A7C3F]">✦</span>
              <span className="mx-6">NO RESTOCK</span>
              <span className="text-[#4A7C3F]">✦</span>
              <span className="mx-6">DROP 001</span>
              <span className="text-[#4A7C3F]">✦</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4 — PRODUCT GRID */}
      <section id="products-section" data-zoom="out" className="bg-[#0A0A0A] text-[#F2EDE4] py-24 px-6 md:px-12 relative z-30">
        <div className="parallax-bg bg-[#0A0A0A]"></div>
        <div className="section-inner relative z-10 max-w-[1600px] mx-auto">
          <CrimsonHeader />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-[0.5px] bg-[#1A1612] border-[0.5px] border-[#1A1612]">
            {/* Card 1 — top-left (2-col): zoom IN */}
            <div id="product-tl" className="md:col-span-2 bg-[#E8DCC8] text-[#1A1612] p-8 group transition-colors duration-200 hover:border-[#4A7C3F] border-[1.5px] border-transparent relative product-card">
              <div className="aspect-[4/3] relative mb-8 bg-[#0A0A0A]/5">
                <Image src="/images/vs_urban_tees_1776346145677.png" alt="Crimson Relic Tee" fill sizes="(max-width: 768px) 100vw, 66vw" className="object-contain object-center mix-blend-multiply" />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="font-sans text-5xl mb-2 tracking-tighter">CRIMSON RELIC TEE</h3>
                  <p className="text-sm opacity-60">BLOODLINE 01 — ED. OF 100</p>
                </div>
                <div className="text-xl">$45</div>
              </div>
            </div>

            {/* Card 2 — top-right: zoom OUT */}
            <div id="product-tr" className="bg-[#0A0A0A] p-8 group transition-colors duration-200 hover:border-[#4A7C3F] border-[1.5px] border-transparent relative product-card">
              <div className="aspect-square relative mb-8 bg-[#1A1612]">
                <Image src="/images/vs_urban_hoodies_1776346269547.png" alt="Void Covenant Hoodie" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-contain object-center opacity-80" />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="font-sans text-4xl mb-2 tracking-tighter">VOID COVENANT HOODIE</h3>
                  <p className="text-sm opacity-60">BLOODLINE 01 — ED. OF 50</p>
                </div>
                <div className="text-xl">$85</div>
              </div>
            </div>

            {/* Card 3 — bottom-left: zoom OUT */}
            <div id="product-bl" className="bg-[#0A0A0A] p-8 group transition-colors duration-200 hover:border-[#4A7C3F] border-[1.5px] border-transparent relative product-card">
              <div className="absolute top-4 right-4 bg-[#4A7C3F] text-[#F2EDE4] text-xs px-2 py-1 z-10">LOW STOCK</div>
              <div className="aspect-square relative mb-8 bg-[#1A1612]">
                <Image src="/images/vs_studio_caps_1776346579559.png" alt="Nocturne Crown Snapback" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-contain object-center opacity-80" />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="font-sans text-4xl mb-2 tracking-tighter">NOCTURNE CROWN SNAPBACK</h3>
                  <p className="text-sm opacity-60">BLOODLINE 01 — ED. OF 50</p>
                </div>
                <div className="text-xl">$35</div>
              </div>
            </div>

            {/* Card 4 — bottom-right (2-col): zoom IN */}
            <div id="product-br" className="md:col-span-2 bg-[#0A0A0A] p-8 group transition-colors duration-200 hover:border-[#4A7C3F] border-[1.5px] border-transparent relative product-card">
              <div className="aspect-[3/2] relative mb-8 bg-[#1A1612]">
                <Image src="/images/vs_studio_jackets_1776346376867.png" alt="Parish Cloak Jacket" fill sizes="(max-width: 768px) 100vw, 66vw" className="object-contain object-center opacity-80" />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="font-sans text-5xl mb-2 tracking-tighter">PARISH CLOAK JACKET</h3>
                  <p className="text-sm opacity-60">BLOODLINE 01 — ED. OF 25</p>
                </div>
                <div className="text-xl">$120</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — HEX VENOM USB FEATURE */}
      <section id="usb-section" data-zoom="in" className="bg-[#1A1612] text-[#F2EDE4] border-y-[1.5px] border-[#4A7C3F] relative z-40 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 max-w-[1600px] mx-auto min-h-[400px]">
          <div className="md:col-span-6 lg:col-span-5 relative h-[400px] md:h-auto border-b-[1.5px] md:border-b-0 md:border-r-[1.5px] border-[#4A7C3F] overflow-hidden group">
            <Image
              src="/images/vs_hex_venom_usb_1776351651692.png"
              alt="Hex Venom USB Concept"
              fill
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover grayscale hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1612] to-transparent opacity-60"></div>
          </div>
          <div className="md:col-span-6 lg:col-span-7 p-12 flex flex-col justify-center from-right bg-[#1A1612]/80 backdrop-blur-sm relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <span className="bg-[#4A7C3F] text-[#F2EDE4] text-[10px] tracking-[0.2em] px-2 py-1 uppercase">Physical Drop</span>
              <span className="text-[#4A7C3F] text-[10px] tracking-[0.2em] font-mono">ED. 001/050</span>
            </div>
            <h2 className="font-sans text-7xl tracking-tighter mb-6 leading-none italic uppercase">HEX VENOM USB</h2>
            <div className="space-y-4 max-w-lg mb-8">
              <p className="text-lg opacity-90 leading-relaxed font-light">
                Premium 32GB industrial-grade storage. Pre-loaded with <span className="text-[#4A7C3F]">The Unreleased Sex Tapes</span>, isolated stems, and exclusive Miami live sets.
              </p>
              <ul className="text-xs tracking-widest opacity-60 space-y-2 uppercase">
                <li>• Hand-numbered & Laser Engraved</li>
                <li>• Rugged Zinc Alloy Housing</li>
                <li>• Instant Access to High-Fidelity WAVs</li>
              </ul>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-8 border-t border-[#4A7C3F]/30 pt-8">
              <div className="text-5xl font-sans tracking-tighter text-[#4A7C3F] italic">$25</div>
              <button type="button" className="bg-[#E8DCC8] text-[#1A1612] px-12 py-5 font-sans text-2xl tracking-[0.1em] hover:bg-[#4A7C3F] hover:text-[#F2EDE4] transition-all duration-300 w-full sm:w-auto uppercase italic">
                Secure the Venom
              </button>
            </div>

            {/* USB Contents & Specs */}
            <div className="grid grid-cols-2 gap-6 border-t border-[#4A7C3F]/30 pt-8 mt-8">
              <div className="space-y-3">
                <p className="text-[9px] tracking-[0.35em] text-[#4A7C3F] uppercase">What&apos;s Loaded</p>
                <ul className="text-[11px] tracking-widest opacity-70 space-y-2 uppercase">
                  <li>12 Unreleased Tracks</li>
                  <li>8 Isolated Stems</li>
                  <li>3 Live Set Recordings</li>
                  <li>Exclusive DJ Tools</li>
                </ul>
              </div>
              <div className="space-y-3">
                <p className="text-[9px] tracking-[0.35em] text-[#4A7C3F] uppercase">Specs</p>
                <ul className="text-[11px] tracking-widest opacity-70 space-y-2 uppercase">
                  <li>32GB USB 3.0</li>
                  <li>Zinc Alloy Shell</li>
                  <li>WAV / 24-bit / 48kHz</li>
                  <li>Serialized 001–050</li>
                </ul>
              </div>
            </div>

            <div className="border-t border-[#4A7C3F]/30 pt-6 mt-6 flex items-center justify-between">
              <span className="text-[10px] tracking-[0.3em] opacity-30 uppercase font-mono">Limited to 50 Units Worldwide</span>
              <span className="text-[10px] tracking-[0.3em] text-[#4A7C3F] uppercase">Ships Q3 2026</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 — BOOKINGS & EPK */}
      <section id="epk-section" data-zoom="neutral" className="bg-[#0A0A0A] text-[#F2EDE4] py-24 px-6 md:px-12 relative z-50 overflow-hidden">
        {/* Animated background texture */}
        <div className="epk-noise-wrap absolute inset-0 pointer-events-none z-0">
          <svg width="100%" height="100%" className="opacity-[0.04]">
            <filter id="epk-noise">
              <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="4" stitchTiles="stitch" result="noise">
                <animate attributeName="seed" values="0;100" dur="3s" repeatCount="indefinite" />
              </feTurbulence>
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#epk-noise)" />
          </svg>
        </div>
        <div className="max-w-[1600px] mx-auto from-bottom relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 relative z-10">

            {/* Left Column: EPK & Media Player */}
            <div className="space-y-12">
              <div>
                <h2 className="font-sans text-6xl tracking-tighter mb-6">ELECTRONIC PRESS KIT</h2>
                <a
                  href="/epk.pdf"
                  download
                  className="inline-flex items-center gap-4 bg-[#E8DCC8] text-[#1A1612] px-8 py-4 font-sans text-2xl tracking-wide hover:bg-[#4A7C3F] hover:text-[#F2EDE4] transition-colors"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                  DOWNLOAD EPK
                </a>
              </div>

              <MediaPlayer />
            </div>

            {/* Right Column: Stats & Bookings */}
            <div className="space-y-12 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-end mb-6">
                  <h2 className="font-sans text-5xl tracking-tighter">BOOK VAMPIRE SEX</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOfferModalOpen(true)}
                  className="w-full text-left bg-[#1A1612] text-[#F2EDE4] border-[1.5px] border-[#4A7C3F] p-8 flex justify-between items-center group hover:bg-[#4A7C3F] transition-colors"
                >
                  <span className="font-sans text-3xl tracking-widest">MAKE AN OFFER</span>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="group-hover:translate-x-2 transition-transform">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <StatCounter end={2.71} suffix="M" label="Total Streams" />
                <StatCounter end={10.2} suffix="K+" label="Total Followers" />
                <StatCounter end={31.6} suffix="K" label="Total Shazams" />
                <StatCounter end={9.9} suffix="M" label="Total Video Views" />
              </div>

            </div>

          </div>

          {/* EDITORIAL TYPE BLOCK */}
          <div id="editorial-block" className="mt-24 w-full border-[1.5px] border-[#4A7C3F] overflow-hidden bg-[#0A0A0A] flex flex-col justify-between px-8 md:px-16 py-12 md:py-16 gap-8">
            <div className="flex justify-between items-start">
              <span className="text-[9px] tracking-[0.35em] text-[#4A7C3F] uppercase">Underground Music & Streetwear</span>
              <span className="text-[9px] tracking-[0.25em] text-[#F2EDE4]/30 font-mono uppercase">Miami, FL</span>
            </div>
            <div className="overflow-hidden">
              <h2
                className="font-sans text-[13vw] md:text-[10vw] leading-[0.82] tracking-tighter text-[#F2EDE4] from-left"
                id="editorial-wordmark"
              >
                VAMPIRE<br />SEX
              </h2>
            </div>
            <div className="flex flex-col sm:flex-row justify-between items-end gap-4 border-t-[1.5px] border-[#4A7C3F]/20 pt-6">
              <div className="max-w-md">
                <SplitFlapText
                  ref={splitFlapRef}
                  id="editorial-splitflap"
                  className="text-xs tracking-widest"
                  staggerMs={60}
                  flipOutStaggerMs={25}
                >
                  2.71M STREAMS · 44 CHARTS · 300 DJ SUPPORTS · ADE 2025
                </SplitFlapText>
              </div>
              <span className="border border-[#4A7C3F] text-[#E8DCC8] px-3 py-1 text-[9px] tracking-widest uppercase whitespace-nowrap">Aesthetic No.1</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — BLOODLINE REGISTRY */}
      <section id="bloodline-section" data-zoom="neutral" className="bg-[#0A0A0A] text-[#F2EDE4] py-36 px-6 md:px-12 relative z-50 overflow-hidden border-t-[1.5px] border-[#1A1612]">
        {/* Ghost wordmark background — dripping / melting blood */}
        <svg className="absolute w-0 h-0" aria-hidden="true">
          <defs>
            <filter id="liquid-melt">
              <feTurbulence type="fractalNoise" baseFrequency="0.008 0.04" numOctaves="4" seed="3" result="noise">
                <animate attributeName="seed" values="1;3;5;7;3;1" dur="12s" repeatCount="indefinite" />
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G">
                <animate attributeName="scale" values="14;22;14" dur="6s" repeatCount="indefinite" />
              </feDisplacementMap>
            </filter>
          </defs>
        </svg>
        <div className="bloodline-filter-wrap absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden" style={{ filter: 'url(#liquid-melt)', opacity: 0 }} id="bloodline-ghost">
          <span
            className="font-sans text-[24vw] leading-none tracking-tighter whitespace-nowrap"
            style={{
              background: 'linear-gradient(180deg, #FF1A1A 0%, #CC0000 20%, #8B0000 45%, #4A0000 70%, #1A0000 100%)',
              backgroundSize: '100% 300%',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'bloodline-drip 4s linear infinite, bloodline-pulse 3s ease-in-out infinite',
            }}
          >
            BLOODLINE
          </span>
        </div>

        <div id="bloodline-content" className="relative z-10 max-w-[1600px] mx-auto flex flex-col items-center text-center gap-8" style={{ opacity: 0 }}>
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-[#4A7C3F] animate-pulse"></div>
            <span className="text-[10px] tracking-[0.4em] text-[#4A7C3F] uppercase">Registry Open — 88 Spots Remaining</span>
          </div>

          <h2 className="font-sans text-[10vw] leading-none tracking-tighter from-left">
            JOIN THE<br />BLOODLINE
          </h2>

          <div className="flex flex-col gap-2 max-w-xs">
            {['First access.', 'Exclusive unreleased.', 'No restock.', 'No exceptions.'].map((line, i) => (
              <p
                key={line}
                className="bloodline-line text-xs tracking-[0.2em] opacity-0 uppercase"
                style={{ transitionDelay: `${i * 0.15}s` }}
              >
                {line}
              </p>
            ))}
          </div>

          {registrySubmitted ? (
            <div className="flex flex-col items-center gap-3 mt-2 from-left">
              <div className="flex items-center gap-3 border-[1.5px] border-[#4A7C3F] px-8 py-4">
                <div className="w-1.5 h-1.5 rounded-full bg-[#4A7C3F]"></div>
                <span className="text-xs tracking-[0.25em] text-[#4A7C3F] uppercase">Access Secured — You&apos;re In</span>
              </div>
              <span className="text-[10px] tracking-widest opacity-30">Watch your inbox.</span>
            </div>
          ) : (
            <>
              <form
                className="flex flex-col sm:flex-row gap-0 w-full max-w-lg from-left mt-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setRegistryLoading(true);
                  const form = e.currentTarget;
                  const email = new FormData(form).get('email') as string;
                  try {
                    const res = await fetch('/api/registry', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email }),
                    });
                    if (res.ok) setRegistrySubmitted(true);
                  } finally {
                    setRegistryLoading(false);
                  }
                }}
              >
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="YOUR EMAIL ADDRESS"
                  className="flex-1 bg-transparent border-[1.5px] border-[#4A7C3F] sm:border-r-0 px-4 py-3 min-h-[44px] text-[#F2EDE4] text-xs tracking-widest placeholder:opacity-30 focus:outline-none focus:border-[#E8DCC8] transition-colors"
                />
                <button
                  type="submit"
                  disabled={registryLoading}
                  className="bg-[#4A7C3F] text-[#F2EDE4] px-8 py-4 font-sans text-xs tracking-[0.25em] uppercase hover:bg-[#E8DCC8] hover:text-[#1A1612] transition-all duration-300 border-[1.5px] border-[#4A7C3F] whitespace-nowrap"
                >
                  SECURE ACCESS
                </button>
              </form>
              <div className="flex items-center gap-3 text-[10px] tracking-widest mt-2">
                <span className="font-mono text-[#4A7C3F]">412</span>
                <span className="opacity-30">/ 500 MEMBERS REGISTERED</span>
              </div>
            </>
          )}
        </div>
      </section>

      {/* SECTION 8 — STREAMING PLATFORMS STRIP */}
      <section data-zoom="neutral" data-compact className="bg-[#1A1612] text-[#F2EDE4] py-6 px-6 md:px-12 relative z-50 border-y-[1.5px] border-[#4A7C3F]/20">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-[9px] tracking-[0.35em] opacity-30 uppercase shrink-0">Stream Everywhere</span>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 text-[10px] tracking-[0.25em]">
            <a href="https://open.spotify.com/artist/2qP2zz3K0jWe9OP7v7KLVV" target="_blank" rel="noopener noreferrer" className="opacity-50 hover:opacity-100 hover:text-[#4A7C3F] transition-all">SPOTIFY</a>
            <span className="opacity-15">·</span>
            <a href="https://www.traxsource.com/artist/702904/vampire-sex" target="_blank" rel="noopener noreferrer" className="opacity-50 hover:opacity-100 hover:text-[#4A7C3F] transition-all">TRAXSOURCE</a>
            <span className="opacity-15">·</span>
            <a href="https://www.beatport.com/artist/vampire-sex/982055" target="_blank" rel="noopener noreferrer" className="opacity-50 hover:opacity-100 hover:text-[#4A7C3F] transition-all">BEATPORT</a>
            <span className="opacity-15">·</span>
            <a href="#" className="opacity-30 cursor-not-allowed">APPLE MUSIC</a>
            <span className="opacity-15">·</span>
            <a href="#" className="opacity-30 cursor-not-allowed">SOUNDCLOUD</a>
          </div>
          <span className="text-[9px] tracking-[0.25em] opacity-20 font-mono shrink-0 uppercase">Sex Sells Rec.</span>
        </div>
      </section>

      {/* SECTION 9 — FOOTER */}
      <section data-zoom="neutral" data-compact className="bg-[#E8DCC8] text-[#1A1612] pt-20 pb-12 px-6 md:px-12 relative z-50 overflow-hidden">
        <footer className="max-w-[1600px] mx-auto">

          {/* Massive closing wordmark — fade in on scroll */}
          <div className="overflow-hidden mb-16 from-left" data-fade-in>
            <h2 className="font-sans text-[16vw] leading-[0.85] tracking-tighter text-[#1A1612]">
              VAMPIRE<br />SEX
            </h2>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-t-[1.5px] border-[#1A1612] pt-12 mb-12">
            <div className="space-y-3">
              <p className="text-[9px] tracking-[0.3em] opacity-40 uppercase">Label</p>
              <p className="text-sm tracking-wider">Sex Sells Records</p>
            </div>
            <div className="space-y-3">
              <p className="text-[9px] tracking-[0.3em] opacity-40 uppercase">Based In</p>
              <p className="text-sm tracking-wider">Miami, FL</p>
            </div>
            <div className="space-y-3">
              <p className="text-[9px] tracking-[0.3em] opacity-40 uppercase">Bookings</p>
              <a
                href="mailto:vampiresexworldwide@gmail.com"
                className="text-sm tracking-wider hover:text-[#4A7C3F] transition-colors block"
              >
                vampiresexworldwide<br />@gmail.com
              </a>
            </div>
            <div className="space-y-3">
              <p className="text-[9px] tracking-[0.3em] opacity-40 uppercase">Follow</p>
              <div className="flex flex-col gap-1">
                <a href="https://instagram.com/vampiresexworldwide" className="text-sm tracking-wider hover:text-[#4A7C3F] transition-colors">Instagram</a>
                <a href="https://open.spotify.com/artist/2qP2zz3K0jWe9OP7v7KLVV" target="_blank" rel="noopener noreferrer" className="text-sm tracking-wider hover:text-[#4A7C3F] transition-colors">Spotify</a>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t-[1.5px] border-[#1A1612]/20 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
            <span className="text-[9px] tracking-[0.3em] opacity-40 uppercase">© Vampire Sex 2026 — All Rights Reserved</span>
            <span className="text-[9px] tracking-[0.3em] opacity-30 font-mono uppercase">Drop 001 — Bloodline Collection</span>
          </div>
        </footer>
      </section>

      {/* MAKE OFFER MODAL */}
      {isOfferModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#0A0A0A]/90 backdrop-blur-sm">
          <div className="bg-[#1A1612] border-[1.5px] border-[#4A7C3F] w-full max-w-2xl relative shadow-2xl">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setIsOfferModalOpen(false)}
              className="absolute top-6 right-6 text-[#F2EDE4] hover:text-[#4A7C3F] transition-colors z-10"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <div className="p-8 md:p-12">
              <h3 className="font-sans text-4xl tracking-tighter text-[#F2EDE4] mb-8 border-b-[1.5px] border-[#4A7C3F] pb-4">SUBMIT AN OFFER</h3>
              {offerSubmitted ? (
                <div className="py-16 flex flex-col items-center gap-6 text-center">
                  <div className="w-2 h-2 rounded-full bg-[#4A7C3F]"></div>
                  <p className="font-sans text-3xl tracking-tighter text-[#F2EDE4]">Offer Received.</p>
                  <p className="text-xs tracking-[0.2em] opacity-50 uppercase">We&apos;ll be in touch at vampiresexworldwide@gmail.com</p>
                  <button
                    type="button"
                    onClick={() => { setIsOfferModalOpen(false); setOfferSubmitted(false); }}
                    className="mt-4 text-xs tracking-[0.25em] opacity-40 hover:opacity-100 transition-opacity uppercase"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form className="space-y-6" onSubmit={async (e) => {
                  e.preventDefault();
                  setOfferLoading(true);
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  try {
                    const res = await fetch('/api/offer', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        event: fd.get('event'),
                        date: fd.get('date'),
                        amount: fd.get('amount'),
                        context: fd.get('context'),
                      }),
                    });
                    if (res.ok) setOfferSubmitted(true);
                  } finally {
                    setOfferLoading(false);
                  }
                }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="offer-event" className="text-xs tracking-widest text-[#F2EDE4]/60 uppercase">Event Name / Promoter</label>
                      <input id="offer-event" name="event" type="text" required className="w-full bg-[#0A0A0A] border-[1.5px] border-[#4A7C3F] p-4 text-[#F2EDE4] focus:outline-none focus:border-[#E8DCC8] transition-colors" />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="offer-date" className="text-xs tracking-widest text-[#F2EDE4]/60 uppercase">Date & Location</label>
                      <input id="offer-date" name="date" type="text" required className="w-full bg-[#0A0A0A] border-[1.5px] border-[#4A7C3F] p-4 text-[#F2EDE4] focus:outline-none focus:border-[#E8DCC8] transition-colors" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="offer-amount" className="text-xs tracking-widest text-[#F2EDE4]/60 uppercase">Offer Amount ($USD)</label>
                    <input id="offer-amount" name="amount" type="number" required placeholder="10000" className="w-full bg-[#0A0A0A] border-[1.5px] border-[#4A7C3F] p-4 text-[#F2EDE4] font-sans text-2xl tracking-widest focus:outline-none focus:border-[#E8DCC8] transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="offer-context" className="text-xs tracking-widest text-[#F2EDE4]/60 uppercase">Additional Context</label>
                    <textarea id="offer-context" name="context" rows={3} className="w-full bg-[#0A0A0A] border-[1.5px] border-[#4A7C3F] p-4 text-[#F2EDE4] focus:outline-none focus:border-[#E8DCC8] transition-colors"></textarea>
                  </div>
                  <button type="submit" disabled={offerLoading} className="w-full bg-[#E8DCC8] text-[#1A1612] py-4 font-sans text-2xl tracking-wide hover:bg-[#4A7C3F] hover:text-[#F2EDE4] transition-colors disabled:opacity-50">
                    {offerLoading ? 'SENDING...' : 'SEND OFFER'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </main>
      )}
    </>
  );
}
