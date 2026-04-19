import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────
// CONSTANTS — tweak these to tune the feel
// ─────────────────────────────────────────────
const CONFIG = {
  zoom: {
    inFrom:    0.93,   // zoom-in starting scale
    outFrom:   1.07,   // zoom-out starting scale
    scrub:     0.8,    // scrub smoothness (lower = snappier)
    ease:      'none', // scrub handles easing
  },
  overlap: {
    yOffset:   '-6vh', // how much sections overlap each other
    zIndexBase: 20,    // must stay above blob (z-15) and hero (z-10)
  },
  parallax: {
    bg: {
      yFrom:  '-8%',
      yTo:    '8%',
      scrub:  1.2,
    },
    horizontal: {
      distance: 120,   // px — how far .from-left / .from-right start
      scrub:    0.9,
    },
  },
};

// ─────────────────────────────────────────────
// 1. SECTION ZOOM SYSTEM
// Reads data-zoom="in|out|neutral" per section.
// Uses scrub so motion is tied exactly to scroll.
// ─────────────────────────────────────────────
function initSectionZoom() {
  const sections = gsap.utils.toArray<HTMLElement>('[data-zoom]');

  sections.forEach((section, i) => {
    const mode = section.dataset.zoom;

    // neutral — register nothing
    if (mode === 'neutral' || !mode) return;

    const fromScale = mode === 'in'
      ? CONFIG.zoom.inFrom
      : CONFIG.zoom.outFrom;

    // Set will-change for GPU compositing
    gsap.set(section, { willChange: 'transform' });

    // Animate scale from → 1 as section enters viewport
    gsap.fromTo(section,
      { scale: fromScale },
      {
        scale: 1,
        ease: CONFIG.zoom.ease,
        scrollTrigger: {
          trigger: section,
          // start when top of section hits 90% of viewport
          start: 'top 90%',
          // end when top of section reaches top of viewport
          end: 'top top',
          scrub: CONFIG.zoom.scrub,
          // no pin — sections flow naturally
          invalidateOnRefresh: true,
        }
      }
    );
  });
}

// ─────────────────────────────────────────────
// 2. OVERLAPPING SECTION TRANSITIONS
// Sections are pulled up via negative margin so
// each one visually slides over the previous one.
// Combined with a subtle translateY for depth.
// #blob-section is excluded — it manages its own
// positioning via CSS sticky + initBlobScroll.
// ─────────────────────────────────────────────
function initSectionOverlap() {
  const sections = gsap.utils.toArray<HTMLElement>('[data-zoom]:not(#blob-section):not(#about-section)');

  sections.forEach((section, i) => {
    // skip first section — nothing to overlap into
    if (i === 0) return;

    // Stack via z-index so later sections sit on top
    gsap.set(section, {
      position: 'relative',
      zIndex: CONFIG.overlap.zIndexBase + i,
      marginTop: CONFIG.overlap.yOffset,
    });

    // As section enters: it translates from slightly below
    // into position, reinforcing the "slide over" feel
    gsap.fromTo(section,
      { y: '3vh' },
      {
        y: '0vh',
        ease: CONFIG.zoom.ease,
        scrollTrigger: {
          trigger: section,
          start: 'top 95%',
          end: 'top 60%',
          scrub: 0.5,
          invalidateOnRefresh: true,
        }
      }
    );
  });
}

// ─────────────────────────────────────────────
// 3A. VERTICAL PARALLAX — Background layers
// Elements with .parallax-bg move slower than
// the scroll, creating depth separation.
// ─────────────────────────────────────────────
function initVerticalParallax() {
  const bgLayers = gsap.utils.toArray<HTMLElement>('.parallax-bg');

  bgLayers.forEach(el => {
    gsap.set(el, { willChange: 'transform' });

    gsap.fromTo(el,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('[data-zoom]') || el.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: CONFIG.parallax.bg.scrub,
          invalidateOnRefresh: true,
        }
      }
    );
  });
}

// ─────────────────────────────────────────────
// 3B. HORIZONTAL PARALLAX — .from-left / .from-right
// Elements slide in from ±120px as they enter
// the viewport. Tied to scroll via scrub.
// ─────────────────────────────────────────────
function initHorizontalParallax() {
  const d = CONFIG.parallax.horizontal.distance;
  const scrub = CONFIG.parallax.horizontal.scrub;

  // Elements entering from the left
  gsap.utils.toArray<HTMLElement>('.from-left').forEach(el => {
    // [data-fade-in] elements get a pure opacity fade — no horizontal slide
    if (el.hasAttribute('data-fade-in')) {
      gsap.fromTo(el,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.2,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            end: 'top 40%',
            scrub,
            invalidateOnRefresh: true,
          }
        }
      );
      return;
    }

    gsap.set(el, { willChange: 'transform' });

    gsap.fromTo(el,
      { x: -d, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          end: 'top 30%',
          scrub,
          invalidateOnRefresh: true,
        }
      }
    );
  });

  // Elements entering from the right
  gsap.utils.toArray<HTMLElement>('.from-right').forEach(el => {
    gsap.set(el, { willChange: 'transform' });

    gsap.fromTo(el,
      { x: d, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          end: 'top 30%',
          scrub,
          invalidateOnRefresh: true,
        }
      }
    );
  });
}

// ─────────────────────────────────────────────
// 4. REFRESH HANDLER
// Recalculate all triggers on resize /
// font-load / image-load to prevent drift.
// ─────────────────────────────────────────────
function initResizeHandler() {
  // Debounced resize
  let resizeTimer: NodeJS.Timeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
  });
}

// ─────────────────────────────────────────────
// 5. ABOUT SECTION — CROSS DIVIDERS + QUAD REVEAL
// Both lines draw simultaneously as user scrolls:
// vertical top→bottom, horizontal left→right.
// The cross appears first, then quads fade up.
// ─────────────────────────────────────────────
function initAboutSection() {
  const section = document.querySelector<HTMLElement>('#about-section');
  if (!section) return;

  const vline = section.querySelector<HTMLElement>('#about-vline');
  const hline = section.querySelector<HTMLElement>('#about-hline');
  const quads = gsap.utils.toArray<HTMLElement>('.about-quad');
  if (!hline || quads.length === 0) return;

  // Both lines start invisible, quads start hidden
  if (vline) gsap.set(vline, { scaleY: 0, transformOrigin: 'top center' });
  gsap.set(hline, { scaleX: 0, transformOrigin: 'left center' });
  gsap.set(quads, { opacity: 0, y: 28 });

  // Timeline proportions (total 12 units):
  //   0   → 2    cross lines draw in simultaneously
  //   1.6 → 5    quads fade up staggered
  //   5   → 6.5  hold — content fully visible
  //   6.5 → 9.5  entire section fades to black
  //   9.5 → 12   dead zone — section fully invisible, pin still held
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',       // pin when section reaches top of viewport
      end: '+=200%',          // hold for 2x section height of scroll distance
      pin: true,              // anchor the section
      pinSpacing: true,       // push content below down
      scrub: 1.5,             // tighter scrub so fade completes before unpin
      invalidateOnRefresh: true,
    },
  });

  // Phase 1 — Cross draws simultaneously
  if (vline) tl.to(vline, { scaleY: 1, ease: 'none', duration: 2 }, 0);
  tl.to(hline, { scaleX: 1, ease: 'none', duration: 2 }, 0);

  // Phase 2 — Quads fade up staggered after cross is mostly drawn
  quads.forEach((q, i) => {
    tl.to(q, { opacity: 1, y: 0, ease: 'none', duration: 1.2 }, 1.6 + i * 0.8);
  });

  // Phase 3 — Fade section completely out, finishing well before pin releases
  tl.to(section, { opacity: 0, ease: 'power2.in', duration: 3 }, 6.5);
}

// ─────────────────────────────────────────────
// 6. CRIMSON COLLECTION — HEADER PARALLAX + CARD ANIMATIONS
//
// Header: subtle yPercent parallax scrubbed to scroll.
// Cards: diagonal zoom pairs — top-left/bottom-right zoom IN,
//        top-right/bottom-left zoom OUT. Both fade + scale
//        triggered once on enter, expo.out for silky feel.
// ─────────────────────────────────────────────
function initProductCards() {
  // Header scroll parallax (element lives in a React component)
  const header = document.querySelector<HTMLElement>('[data-crimson-header]');
  if (header) {
    gsap.to(header, {
      yPercent: -14,
      ease: 'none',
      scrollTrigger: {
        trigger: header,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.0,
        invalidateOnRefresh: true,
      },
    });
  }

  // Diagonal zoom-in pair: top-left + bottom-right
  (['#product-tl', '#product-br'] as const).forEach(sel => {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) return;
    gsap.fromTo(el,
      { scale: 0.86, opacity: 0 },
      {
        scale: 1, opacity: 1,
        duration: 1.15,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });

  // Diagonal zoom-out pair: top-right + bottom-left
  (['#product-tr', '#product-bl'] as const).forEach(sel => {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) return;
    gsap.fromTo(el,
      { scale: 1.14, opacity: 0 },
      {
        scale: 1, opacity: 1,
        duration: 1.15,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });
}

// ─────────────────────────────────────────────
// 7. BLOB PARALLAX JOURNEY
// Blob is position:fixed so GSAP can drive it
// through the full scroll range independently of
// document flow. Journey: fade in over the hero →
// drift down 35vh → fade out at BLOODLINE section.
//
// Timeline proportions (total = 10 units):
//   0  → 1.5  fade in   (opacity 0 → 1)
//   1.0 → 4.0  drift     (y 5vh → 25vh)
//   3.0 → 5.0  fade out  (opacity 1 → 0) — gone before about section
// ─────────────────────────────────────────────
function initBlobScroll() {
  const blob      = document.querySelector<HTMLElement>('#blob-section');
  const about     = document.querySelector<HTMLElement>('#about-section');
  if (!blob || !about) return;

  // Explicit initial state — prevents FOUC before the timeline fires
  gsap.set(blob, { opacity: 0, y: '5vh' });

  gsap.timeline({
    scrollTrigger: {
      trigger: '[data-zoom="in"]',   // hero section
      endTrigger: '#about-section',
      start: 'top top',
      end: 'top top',
      scrub: 1.5,
      invalidateOnRefresh: true,
    },
  })
    // Phase 1 — fade in as hero scrolls away
    .to(blob, { opacity: 1, duration: 1.5, ease: 'none' })
    // Phase 2 — slow parallax drift downward
    .to(blob, { y: '25vh', duration: 3, ease: 'none' }, 1.0)
    // Phase 3 — fade out before about section arrives
    .to(blob, { opacity: 0, duration: 2, ease: 'power1.in' }, 3.0);
}

// ─────────────────────────────────────────────
// 8. SECTION PINS — anchor/sticky scroll stops
// Each major section pins in place, animations
// play out via scrub, then releases. Gives every
// section focused screen time before moving on.
//
// Compact sections (marquee, streaming strip,
// footer) are excluded — they're thin transitions.
// About section is excluded — it has its own
// more complex pin in initAboutSection().
// ─────────────────────────────────────────────
function initSectionPins() {
  // Blob anchor pin: the 3D blob is position:fixed so it
  // can't be pinned directly. #blob-anchor is an invisible
  // spacer in document flow that pauses the scroll here,
  // giving users time to interact with the blob.
  //
  // During the pin, onUpdate writes splitProgress (0→1) to
  // blob-section's dataset. The Three.js BlobMesh reads this
  // in useFrame to drive the split-and-scatter animation.
  const blobAnchor = document.querySelector<HTMLElement>('#blob-anchor');
  const blob = document.querySelector<HTMLElement>('#blob-section');
  if (blobAnchor) {
    ScrollTrigger.create({
      trigger: blobAnchor,
      start: 'top top',
      end: '+=120%',
      pin: true,
      pinSpacing: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (blob) blob.dataset.splitProgress = String(self.progress);
      },
      onEnter: () => { if (blob) blob.style.pointerEvents = 'auto'; },
      onLeave: () => {
        if (blob) {
          blob.style.pointerEvents = 'none';
          blob.dataset.splitProgress = '1';
        }
      },
      onEnterBack: () => { if (blob) blob.style.pointerEvents = 'auto'; },
      onLeaveBack: () => {
        if (blob) {
          blob.style.pointerEvents = 'none';
          blob.dataset.splitProgress = '0';
        }
      },
    });
  }

  // ── About section fade-in ──
  // About (z-20) naturally covers the blob (z-15) as it scrolls up.
  // Fade the about section's opacity from 0→1 for a smooth reveal.
  const about = document.querySelector<HTMLElement>('#about-section');
  if (about) {
    gsap.set(about, { opacity: 0 });
    gsap.to(about, {
      opacity: 1,
      ease: 'power1.out',
      scrollTrigger: {
        trigger: about,
        start: 'top 85%',
        end: 'top 40%',
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
  }

  // Pin config per section: [selector, scrollDistance]
  // scrollDistance is how much extra scroll the user
  // has to do before the pin releases (% of viewport)
  const pins: [string, string][] = [
    ['#products-section', '+=80%'],
    ['#usb-section',      '+=60%'],
    ['#epk-section',      '+=80%'],
    ['#bloodline-section','+=60%'],
  ];

  pins.forEach(([sel, end]) => {
    const section = document.querySelector<HTMLElement>(sel);
    if (!section) return;

    // Skip compact / data-compact sections
    if (section.hasAttribute('data-compact')) return;

    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end,
      pin: true,
      pinSpacing: true,
      invalidateOnRefresh: true,
    });
  });
}

// ─────────────────────────────────────────────
// MAIN INIT — call this once on mount
// ─────────────────────────────────────────────
// ─────────────────────────────────────────────
// HERO FADE — content fades out as user scrolls
// down through the hero section. Scrub-driven so
// it tracks scroll position exactly.
// ─────────────────────────────────────────────
function initHeroFade() {
  const hero = document.querySelector<HTMLElement>('#hero-section');
  if (!hero) return;

  const inner = hero.querySelector<HTMLElement>('.section-inner');
  if (!inner) return;

  gsap.to(inner, {
    opacity: 0,
    y: -40,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: 0.5,
      invalidateOnRefresh: true,
    },
  });
}

export function initScrollAnimations() {
  // Kill any existing triggers before re-init (useful in React)
  ScrollTrigger.getAll().forEach(t => t.kill());

  initSectionZoom();
  initSectionOverlap();
  initVerticalParallax();
  initHorizontalParallax();
  initHeroFade();
  initAboutSection();
  initProductCards();
  initBlobScroll();
  initSectionPins();
  initResizeHandler();

  // Final refresh after all triggers registered
  ScrollTrigger.refresh();
}

// ─────────────────────────────────────────────
// CLEANUP — call this in React useEffect cleanup
// ─────────────────────────────────────────────
export function cleanupScrollAnimations() {
  ScrollTrigger.getAll().forEach(t => t.kill());
  gsap.set('[data-zoom], .parallax-bg, .from-left, .from-right, #blob-section, #blob-anchor, #hero-section .section-inner, #about-section, #about-vline, #about-hline, .about-quad, .product-card, [data-crimson-header], #products-section, #usb-section, #epk-section, #bloodline-section', {
    clearProps: 'all'
  });
  // Reset blob pointer-events
  const blob = document.querySelector<HTMLElement>('#blob-section');
  if (blob) blob.style.pointerEvents = 'none';
}
