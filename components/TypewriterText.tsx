'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  children: string;
  charDelay?: number; // seconds between each character
  className?: string;
}

export default function TypewriterText({ children, charDelay = 0.038, className = '' }: Props) {
  const ref  = useRef<HTMLSpanElement>(null);
  const [go, setGo] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setGo(true); observer.disconnect(); } },
      { threshold: 0.25 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref} className={className} aria-label={children}>
      {children.split('').map((char, i) => (
        <span
          key={i}
          style={{
            display: 'inline-block',
            opacity: 0,
            animationName: 'tw-reveal',
            animationDuration: '0.01s',
            animationTimingFunction: 'step-end',
            animationFillMode: 'forwards',
            animationDelay: `${i * charDelay}s`,
            animationPlayState: go ? 'running' : 'paused',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}
