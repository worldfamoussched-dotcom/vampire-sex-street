'use client';

import { useEffect, useRef, useState } from 'react';

// ─── E8 Root System ─────────────────────────────────────────────────────────
// 2D Coxeter-plane projection approximation (8 concentric rings, ~280 edges)
const RINGS = [
  { n: 8,  r: 0.08, phi: 0 },
  { n: 16, r: 0.21, phi: Math.PI / 16 },
  { n: 16, r: 0.33, phi: 0 },
  { n: 24, r: 0.46, phi: Math.PI / 24 },
  { n: 24, r: 0.57, phi: 0 },
  { n: 16, r: 0.69, phi: Math.PI / 16 },
  { n: 24, r: 0.81, phi: Math.PI / 24 },
  { n: 8,  r: 0.93, phi: 0 },
];
const NODE_CH = ['@', '0', '8', '#', 'X', '*', '+', '.'];

function buildE8() {
  type N = [number, number, number];
  const nodes: N[] = [];
  const edges: [number, number][] = [];
  const starts: number[] = [];

  RINGS.forEach(({ n, r, phi }, ri) => {
    starts.push(nodes.length);
    for (let i = 0; i < n; i++) {
      const a = phi + (i / n) * Math.PI * 2;
      nodes.push([Math.cos(a) * r, Math.sin(a) * r, ri]);
    }
  });
  RINGS.forEach(({ n }, ri) => {
    const s = starts[ri];
    for (let i = 0; i < n; i++) edges.push([s + i, s + (i + 1) % n]);
  });
  for (let ri = 0; ri < RINGS.length - 1; ri++) {
    const sA = starts[ri], nA = RINGS[ri].n;
    const sB = starts[ri + 1], nB = RINGS[ri + 1].n;
    for (let i = 0; i < nA; i++) {
      const [ax, ay] = nodes[sA + i];
      const d = Array.from({ length: nB }, (_, j) => {
        const [bx, by] = nodes[sB + j];
        return { j, d: Math.hypot(ax - bx, ay - by) };
      }).sort((a, b) => a.d - b.d);
      edges.push([sA + i, sB + d[0].j]);
      if (d[1]?.d < d[0].d * 1.28) edges.push([sA + i, sB + d[1].j]);
    }
  }
  return { nodes, edges };
}

const E8 = buildE8();

// ─── Data ────────────────────────────────────────────────────────────────────
const BOOT = [
  '> VAMPIRE_SEX_OS v2.71 ................. [OK]',
  '> LOADING E8 ROOT LATTICE .............. [OK]',
  '> MAPPING 240 ROOTS → COXETER PLANE ... [OK]',
  '> CALIBRATING 8D SYMMETRY ............. [OK]',
];
const STATS: [string, string][] = [
  ['STREAMS',          '2.71M'],
  ['VIDEO VIEWS',      '9.9M'],
  ['SHAZAMS',          '31.6K'],
  ['DJ SUPPORTS',      '300'],
  ['CHART PLACEMENTS', '44'],
  ['ADE 2025',         'CONFIRMED'],
];
const PC: [number, number, number][] = [
  [255,51,102],[255,153,51],[255,238,51],
  [51,255,153],[51,204,255],[204,51,255],[255,51,204],[255,102,51],
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const wrapRef   = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const doneRef   = useRef(onDone);
  doneRef.current = onDone;

  const [lines, setLines]       = useState<{ t: string; c: string }[]>([]);
  // 'waiting' shows the Y/N prompt; 'playing' starts the animation
  const [stage, setStage]       = useState<'waiting' | 'playing'>('waiting');
  const [answer, setAnswer]     = useState<string>('');   // echoed char

  // ── Prompt phase — keyboard gate ──────────────────────────────────────────
  useEffect(() => {
    if (stage !== 'waiting') return;

    // Show intro prompt lines once
    setLines([
      { t: '> VAMPIRE_SEX_OS v2.71', c: '#00FF41' },
      { t: '> ─────────────────────────────────────────', c: '#1A6B2A' },
      { t: '> INITIALIZE E8 LATTICE SYSTEM? [Y/N]:', c: '#00FF41' },
    ]);

    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (k === 'Y' || k === 'ENTER') {
        setAnswer('Y');
        setLines(prev => [
          ...prev.slice(0, -1),
          { t: '> INITIALIZE E8 LATTICE SYSTEM? [Y/N]: Y', c: '#00FF41' },
          { t: '> CONFIRMED. LOADING...', c: '#FFAA00' },
        ]);
        setTimeout(() => {
          setLines([]);
          setStage('playing');
        }, 500);
      } else if (k === 'N' || k === 'ESCAPE') {
        setAnswer('N');
        setLines(prev => [
          ...prev.slice(0, -1),
          { t: '> INITIALIZE E8 LATTICE SYSTEM? [Y/N]: N', c: '#00FF41' },
          { t: '> SEQUENCE ABORTED.', c: '#FF3366' },
        ]);
        setTimeout(() => doneRef.current(), 600);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage]);

  // ── Animation phase — only runs after Y ───────────────────────────────────
  useEffect(() => {
    if (stage !== 'playing') return;
    const canvas = canvasRef.current;
    const wrap   = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d')!;

    // Use window dimensions directly — splash is position:fixed inset-0
    // so offsetWidth/Height can be 0 before first paint.
    const TITLE_BAR = 36;
    const W = window.innerWidth;
    const H = window.innerHeight - TITLE_BAR;
    canvas.width  = W;
    canvas.height = H;

    const CX = W / 2, CY = H / 2;
    const SCALE = Math.min(W, H) * 0.40;
    const CS    = Math.max(8, Math.floor(W / 95));

    // helpers
    const toC = (x: number, y: number, a: number): [number, number] => [
      CX + (x * Math.cos(a) - y * Math.sin(a)) * SCALE,
      CY + (x * Math.sin(a) + y * Math.cos(a)) * SCALE,
    ];
    const chA = (dx: number, dy: number) => {
      const a = Math.abs(Math.atan2(dy, dx));
      if (a < 0.35 || a > Math.PI - 0.35) return '-';
      if (Math.abs(a - Math.PI / 2) < 0.35) return '|';
      return a < Math.PI / 2 ? '/' : '\\';
    };

    const drawLattice = (prog: number, ang: number, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.font = `${CS}px "Courier New",monospace`;
      const nE = Math.floor(E8.edges.length * Math.min(1, prog));
      ctx.fillStyle = '#1A6B2A';
      for (let i = 0; i < nE; i++) {
        const [ax, ay] = toC(E8.nodes[E8.edges[i][0]][0], E8.nodes[E8.edges[i][0]][1], ang);
        const [bx, by] = toC(E8.nodes[E8.edges[i][1]][0], E8.nodes[E8.edges[i][1]][1], ang);
        const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / (CS * 0.55));
        const ch = chA(bx - ax, by - ay);
        for (let s = 0; s <= steps; s++) {
          const t = s / Math.max(1, steps);
          ctx.fillText(ch, ax + (bx-ax)*t - CS*0.28, ay + (by-ay)*t + CS*0.36);
        }
      }
      const nN = Math.floor(E8.nodes.length * Math.max(0, prog * 2 - 1));
      ctx.fillStyle = '#00FF41';
      for (let i = 0; i < nN; i++) {
        const [x, y] = toC(E8.nodes[i][0], E8.nodes[i][1], ang);
        ctx.fillText(NODE_CH[E8.nodes[i][2] % NODE_CH.length], x - CS*0.28, y + CS*0.36);
      }
      ctx.globalAlpha = 1;
    };

    // phase machine
    type Phase = 'boot'|'draw'|'stats'|'accel'|'unravel'|'dust'|'zoom';
    type Pt = { x:number; y:number; vx:number; vy:number; ch:string; r:number; g:number; b:number; a:number; size:number; rot:number; dRot:number };

    let phase: Phase = 'boot', phaseStart = performance.now();
    let ang = 0, bootStep = 0, statsStep = 0;
    let pts: Pt[] = [];
    const D = { boot:1.3, draw:3.8, stats:3.6, accel:1.5, unravel:2.0, dust:1.8, zoom:1.4 };

    const go = (p: Phase, now: number) => { phase = p; phaseStart = now; };

    const pushLine = (t: string, c = '#00FF41') =>
      setLines(prev => [...prev, { t, c }]);

    const tick = (now: number) => {
      const sec = (now - phaseStart) / 1000;
      ctx.clearRect(0, 0, W, H);

      // boot
      if (phase === 'boot') {
        const step = Math.floor(sec / (D.boot / BOOT.length));
        while (bootStep <= step && bootStep < BOOT.length) pushLine(BOOT[bootStep++]);
        if (sec >= D.boot) go('draw', now);
      }

      // draw lattice
      if (phase === 'draw') {
        ang += 0.006;
        drawLattice(sec / D.draw, ang, 1);
        if (sec >= D.draw) {
          pushLine('> LATTICE COMPLETE. RUNNING DIAGNOSTICS...');
          go('stats', now);
        }
      }

      // stats appear
      if (phase === 'stats') {
        ang += 0.003;
        drawLattice(1, ang, 1);
        const step = Math.floor(sec / (D.stats / STATS.length));
        while (statsStep <= step && statsStep < STATS.length) {
          const [lbl, val] = STATS[statsStep++];
          pushLine(`> ${lbl.padEnd(20,'.')} ${val}`, statsStep % 2 ? '#FFAA00' : '#F2EDE4');
        }
        if (sec >= D.stats) {
          setLines([]);
          go('accel', now);
        }
      }

      // spin up
      if (phase === 'accel') {
        const spin = sec / D.accel;
        ang += 0.007 + spin * 0.09;
        drawLattice(1, ang, 1);
        if (sec >= D.accel) {
          pts = [];
          E8.nodes.forEach((n, i) => {
            const [px, py] = toC(n[0], n[1], ang);
            const oa = Math.atan2(py - CY, px - CX);
            const spd = 0.3 + Math.random() * 1.5;
            const [r, g, b] = PC[i % PC.length];
            pts.push({ x:px, y:py, vx:Math.cos(oa)*spd+(Math.random()-.5)*0.8, vy:Math.sin(oa)*spd+(Math.random()-.5)*0.8 - 0.5, ch:NODE_CH[n[2]%NODE_CH.length], r, g, b, a:1, size:CS, rot:0, dRot:(Math.random()-.5)*0.1 });
          });
          for (let i = 0; i < Math.min(200, E8.edges.length); i++) {
            const [a, b] = E8.edges[i];
            const [ax, ay] = toC(E8.nodes[a][0], E8.nodes[a][1], ang);
            const [bx, by] = toC(E8.nodes[b][0], E8.nodes[b][1], ang);
            const t = Math.random();
            const mx = ax + (bx-ax)*t, my = ay + (by-ay)*t;
            const oa = Math.atan2(my - CY, mx - CX) + (Math.random()-.5)*1.2;
            const spd = 0.2 + Math.random() * 1.0;
            const [r, g, b2] = PC[i % PC.length];
            const dustCh = ['.', '\u00B7', ',', ':', '*'][Math.floor(Math.random()*5)];
            pts.push({ x:mx, y:my, vx:Math.cos(oa)*spd, vy:Math.sin(oa)*spd - 0.3 - Math.random()*0.5, ch:dustCh, r, g, b:b2, a:0.8, size:CS*0.5+Math.random()*CS*0.4, rot:Math.random()*Math.PI*2, dRot:(Math.random()-.5)*0.15 });
          }
          go('unravel', now);
        }
      }

      // unravel — lattice peels apart into drifting fragments
      if (phase === 'unravel') {
        const p = Math.min(1, sec / D.unravel);
        const ease = 1 - Math.pow(1 - p, 3);
        ctx.save();
        pts.forEach(pt => {
          pt.x += pt.vx * (1 + ease * 2);
          pt.y += pt.vy * (1 + ease * 2);
          pt.vx *= 0.985;
          pt.vy = pt.vy * 0.985 - 0.02;
          pt.rot += pt.dRot;
          pt.a = Math.max(0, 1 - ease * 0.3);
          const shrink = 1 - ease * 0.3;
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.font = `${pt.size * shrink}px "Courier New",monospace`;
          ctx.fillStyle = `rgba(${pt.r},${pt.g},${pt.b},${pt.a})`;
          ctx.fillText(pt.ch, -pt.size*0.28, pt.size*0.36);
          ctx.restore();
        });
        ctx.restore();
        if (sec >= D.unravel) go('dust', now);
      }

      // dust — particles shrink, dissolve, drift upward like ash
      if (phase === 'dust') {
        const p = Math.min(1, sec / D.dust);
        const ease = p * p;
        if (wrap) {
          const scale = 1 + ease * 0.8;
          wrap.style.transform = `scale(${scale})`;
          wrap.style.transformOrigin = 'center center';
        }
        ctx.save();
        pts.forEach(pt => {
          pt.x += pt.vx * 0.6;
          pt.y += pt.vy * 0.6 - 0.4 - ease * 1.5;
          pt.vx += (Math.random() - 0.5) * 0.15;
          pt.rot += pt.dRot * (1 + ease);
          pt.a = Math.max(0, (1 - ease) * 0.9);
          const shrink = Math.max(0.1, 1 - ease * 0.8);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.font = `${pt.size * shrink}px "Courier New",monospace`;
          ctx.fillStyle = `rgba(${pt.r},${pt.g},${pt.b},${pt.a})`;
          ctx.fillText(pt.ch, -pt.size*0.14, pt.size*0.18);
          ctx.restore();
        });
        ctx.restore();
        if (sec >= D.dust) go('zoom', now);
      }

      // zoom — final zoom-in with fade, then hand off
      if (phase === 'zoom') {
        const p = Math.min(1, sec / D.zoom);
        const ease = 1 - Math.pow(1 - p, 2);
        if (wrap) {
          const scale = 1.8 + ease * 1.2;
          wrap.style.transform = `scale(${scale})`;
          wrap.style.opacity = String(1 - ease);
        }
        ctx.save();
        pts.forEach(pt => {
          pt.y -= 1.5;
          pt.rot += pt.dRot;
          const a = Math.max(0, (1 - ease) * 0.3);
          const shrink = Math.max(0.05, 0.2 - ease * 0.2);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.font = `${pt.size * shrink}px "Courier New",monospace`;
          ctx.fillStyle = `rgba(${pt.r},${pt.g},${pt.b},${a})`;
          ctx.fillText(pt.ch, 0, 0);
          ctx.restore();
        });
        ctx.restore();
        if (sec >= D.zoom) { cancelAnimationFrame(rafRef.current); doneRef.current(); return; }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [stage]); // re-runs when stage becomes 'playing'

  return (
    <div ref={wrapRef} className="fixed inset-0 z-[9999] bg-black flex flex-col" style={{ fontFamily: '"Courier New",monospace' }}>
      {/* macOS-style title bar */}
      <div className="shrink-0 bg-[#0e0e0e] border-b border-[#1e1e1e] px-4 py-2 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
        <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
        <div className="w-3 h-3 rounded-full bg-[#28CA41]" />
        <span className="text-[#444] text-[10px] tracking-widest uppercase ml-4 select-none">
          vampire_sex_os — e8 terminal — 80×24
        </span>
        <button
          onClick={() => doneRef.current()}
          className="ml-auto text-[#333] hover:text-[#777] text-[10px] tracking-widest uppercase transition-colors"
        >
          skip ›
        </button>
      </div>

      {/* Canvas — E8 lattice lives here */}
      <div className="flex-1 relative overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        {/* Scanline overlay */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.08) 2px,rgba(0,0,0,0.08) 4px)',
        }} />

        {/* Terminal lines */}
        <div className="absolute bottom-0 left-0 right-0 px-4 pb-4 space-y-[2px] pointer-events-none">
          {lines.map((l, i) => (
            <div
              key={i}
              className="text-[11px] tracking-wider truncate"
              style={{ color: l.c, textShadow: `0 0 6px ${l.c}88`, fontFamily: '"Courier New",monospace' }}
            >
              {l.t}
              {/* Blink cursor only on the last line and only when waiting for input */}
              {i === lines.length - 1 && stage === 'waiting' && !answer && (
                <span style={{ animation: 'vs-blink 0.8s step-end infinite' }}>█</span>
              )}
            </div>
          ))}

          {/* Keyboard hint — only shown during prompt */}
          {stage === 'waiting' && !answer && (
            <div
              className="text-[9px] tracking-[0.2em] mt-2 uppercase"
              style={{ color: '#333', fontFamily: '"Courier New",monospace' }}
            >
              PRESS Y OR [ENTER] TO INITIALIZE · N TO SKIP
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes vs-blink { 0%,100%{opacity:1} 50%{opacity:0} }
      `}</style>
    </div>
  );
}
