import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Module-level ref so cleanup can remove the resize listener
let resizeHandler: (() => void) | null = null;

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
  // Remove previous handler if re-initialized
  if (resizeHandler) window.removeEventListener('resize', resizeHandler);

  let resizeTimer: NodeJS.Timeout;
  resizeHandler = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
  };
  window.addEventListener('resize', resizeHandler);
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
  if (vline) gsap.set(vline, { scaleY: 0, opacity: 0, transformOrigin: 'top center' });
  gsap.set(hline, { scaleX: 0, opacity: 0, transformOrigin: 'left center' });
  gsap.set(quads, { opacity: 0, y: 28 });

  // Timeline proportions (total 12 units):
  //   0   → 2    cross lines draw in simultaneously
  //   1.6 → 5    quads fade up staggered
  //   5   → 7    hold — content fully visible
  //   7   → 12   entire section fades out, ending right at pin release
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',       // pin when section reaches top of viewport
      end: '+=250%',          // generous scroll distance for smooth fade
      pin: true,              // anchor the section
      pinSpacing: true,       // push content below down
      scrub: 2.5,             // smooth tracking between scroll and animation
      invalidateOnRefresh: true,
    },
  });

  // Phase 1 — Cross draws simultaneously (opacity + scale)
  if (vline) tl.to(vline, { scaleY: 1, opacity: 1, ease: 'none', duration: 2 }, 0);
  tl.to(hline, { scaleX: 1, opacity: 1, ease: 'none', duration: 2 }, 0);

  // Phase 2 — Quads fade up staggered after cross is mostly drawn
  quads.forEach((q, i) => {
    tl.to(q, { opacity: 1, y: 0, ease: 'none', duration: 1.2 }, 1.6 + i * 0.8);
  });

  // Phase 3 — Gradual fade out, fills remaining timeline (no dead zone)
  tl.to(section, { opacity: 0, ease: 'none', duration: 5 }, 7);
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

  // Blob starts fully visible — no fade-in needed
  gsap.set(blob, { opacity: 1, y: '0vh' });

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
    // Phase 1 — slow parallax drift downward as user scrolls
    .to(blob, { y: '15vh', duration: 3, ease: 'none' })
    // Phase 2 — fade out before about section arrives (linear = no sudden drop)
    .to(blob, { opacity: 0, duration: 2.5, ease: 'none' }, 2);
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

  // ── About section ──
  // About (z-20) naturally covers the blob (z-15) as it scrolls up.
  // initAboutSection() handles the pin, cross-line draw, quad reveal,
  // and fade-out. No extra opacity control needed here.

  // Pin config per section: [selector, scrollDistance]
  // scrollDistance is how much extra scroll the user
  // has to do before the pin releases (% of viewport)
  const pins: [string, string][] = [
    ['#products-section', '+=80%'],
    ['#usb-section',      '+=60%'],
    ['#epk-section',      '+=300%'],
    ['#bloodline-section','+=120%'],
  ];

  pins.forEach(([sel, end]) => {
    const section = document.querySelector<HTMLElement>(sel);
    if (!section) return;

    // Skip compact / data-compact sections
    if (section.hasAttribute('data-compact')) return;

    // Simple pin — section sticks at top, then releases.
    // No fade-out here; scroll parallax and zoom handle transitions.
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
// EDITORIAL FLIP-OUT + BLOODLINE DELAYED FADE-IN
// ─────────────────────────────────────────────
function initEditorialFlipOut() {
  const epk = document.querySelector<HTMLElement>('#epk-section');
  if (!epk) return;

  let flipOutFired = false;

  // Trigger split-flap flip-out at ~40% of EPK pin scroll
  ScrollTrigger.create({
    trigger: epk,
    start: 'top top',
    end: '+=300%',
    onUpdate: (self) => {
      if (self.progress > 0.4 && !flipOutFired) {
        flipOutFired = true;
        const ref = (window as any).__splitFlapRef;
        if (ref?.current?.triggerFlipOut) {
          ref.current.triggerFlipOut();
        }
      }
    },
  });

  // Scrub-driven fade-out for EPK content in the last 20% of pin
  const epkInner = epk.querySelector<HTMLElement>('.from-bottom');
  if (epkInner) {
    const epkTl = gsap.timeline({
      scrollTrigger: {
        trigger: epk,
        start: 'top top',
        end: '+=300%',
        scrub: 0.6,
      },
    });
    // Hold at full visibility for first 80%
    epkTl.to(epkInner, { opacity: 1, y: 0, duration: 0.8 });
    // Fade out in the last 20%
    epkTl.to(epkInner, { opacity: 0, y: -40, duration: 0.2, ease: 'none' });
  }

  // Parallax zoom-in from behind: section pins FIRST, then
  // scroll drives the content to scale up from depth into frame.
  // All scrub triggers match the pin range (top top → +=120%).
  const bloodGhost = document.querySelector<HTMLElement>('#bloodline-ghost');
  const bloodContent = document.querySelector<HTMLElement>('#bloodline-content');
  const bloodSection = document.querySelector<HTMLElement>('#bloodline-section');

  if (bloodSection) {
    // Set initial state: scaled down, invisible — looks "far behind"
    if (bloodGhost) gsap.set(bloodGhost, { scale: 0.5, opacity: 0 });
    if (bloodContent) gsap.set(bloodContent, { scale: 0.6, opacity: 0 });

    // Ghost wordmark zooms in from deep behind (first 70% of pin scroll)
    if (bloodGhost) {
      gsap.to(bloodGhost, {
        scale: 1,
        opacity: 1,
        ease: 'power1.in',
        scrollTrigger: {
          trigger: bloodSection,
          start: 'top top',
          end: '+=120%',
          scrub: 0.8,
        },
      });
    }

    // Content zooms in from behind (starts at 20% progress, lands at 80%)
    if (bloodContent) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: bloodSection,
          start: 'top top',
          end: '+=120%',
          scrub: 0.6,
        },
      });
      // First 20%: nothing visible
      tl.to(bloodContent, { scale: 0.6, opacity: 0, duration: 0.2 });
      // 20%–80%: zoom from behind into place
      tl.to(bloodContent, { scale: 1, opacity: 1, duration: 0.8, ease: 'power1.in' });
    }

    // Staggered taglines appear in the last 40% of pin
    const lines = gsap.utils.toArray<HTMLElement>('.bloodline-line');
    if (lines.length) {
      gsap.set(lines, { y: 14, opacity: 0 });
      const lineTl = gsap.timeline({
        scrollTrigger: {
          trigger: bloodSection,
          start: 'top top',
          end: '+=120%',
          scrub: 0.4,
        },
      });
      // Wait through first 60%
      lineTl.to(lines, { opacity: 0, duration: 0.6 });
      // 60%–100%: stagger in
      lineTl.to(lines, {
        opacity: 0.5,
        y: 0,
        stagger: 0.05,
        duration: 0.4,
      });
    }
  }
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
  initEditorialFlipOut();
  initResizeHandler();

  // Final refresh after all triggers registered
  ScrollTrigger.refresh();
}

// ─────────────────────────────────────────────
// CLEANUP — call this in React useEffect cleanup
// ─────────────────────────────────────────────
export function cleanupScrollAnimations() {
  ScrollTrigger.getAll().forEach(t => t.kill());
  gsap.set('[data-zoom], .parallax-bg, .from-left, .from-right, #blob-section, #blob-anchor, #hero-section .section-inner, #about-section, #about-vline, #about-hline, .about-quad, .product-card, [data-crimson-header], #editorial-block, #bloodline-ghost, #bloodline-content, .bloodline-line', {
    clearProps: 'all'
  });
  // Remove resize listener
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler);
    resizeHandler = null;
  }
  // Reset blob pointer-events
  const blob = document.querySelector<HTMLElement>('#blob-section');
  if (blob) blob.style.pointerEvents = 'none';
}
