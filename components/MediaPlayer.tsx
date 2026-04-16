'use client';

import { useState } from 'react';

const tracks = [
  { id: 1, title: 'Disco Party Baby', artist: 'Vampire Sex', duration: '5:42' },
  { id: 2, title: 'C\'mon Dance With Me', artist: 'Vampire Sex', duration: '4:15' },
  { id: 3, title: 'That\'s Jack', artist: 'Vampire Sex', duration: '6:10' },
  { id: 4, title: 'Madonna', artist: 'Vampire Sex', duration: '5:33' },
];

export function MediaPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);

  return (
    <div className="bg-[#0A0A0A] border-[1.5px] border-[#1A1612] p-8 w-full max-w-2xl text-[#F2EDE4] font-sans">
      <div className="flex justify-between items-end mb-8 border-b-[1.5px] border-[#1A1612] pb-4">
        <div>
          <div className="text-xs tracking-widest opacity-60 mb-1">NOW PLAYING</div>
          <h3 className="text-3xl tracking-tighter">{tracks[currentTrack].title}</h3>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setCurrentTrack((prev) => (prev > 0 ? prev - 1 : tracks.length - 1))} className="hover:text-[#4A7C3F] transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <polygon points="19 20 9 12 19 4 19 20"></polygon>
              <line x1="5" y1="19" x2="5" y2="5"></line>
            </svg>
          </button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)} 
            className="w-12 h-12 bg-[#E8DCC8] rounded-full flex items-center justify-center text-[#1A1612] hover:bg-[#4A7C3F] hover:text-[#F2EDE4] transition-colors"
          >
            {isPlaying ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16"></rect>
                <rect x="14" y="4" width="4" height="16"></rect>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            )}
          </button>
          <button onClick={() => setCurrentTrack((prev) => (prev < tracks.length - 1 ? prev + 1 : 0))} className="hover:text-[#4A7C3F] transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <polygon points="5 4 15 12 5 20 5 4"></polygon>
              <line x1="19" y1="5" x2="19" y2="19"></line>
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {tracks.map((track, i) => (
          <div 
            key={track.id} 
            className={`flex justify-between items-center p-3 cursor-pointer transition-colors ${currentTrack === i ? 'bg-[#1A1612] border-l-[3px] border-[#4A7C3F]' : 'hover:bg-[#1A1612]/50 border-l-[3px] border-transparent'}`}
            onClick={() => {
              setCurrentTrack(i);
              setIsPlaying(true);
            }}
          >
            <div className="flex items-center gap-4">
              <span className="text-xs opacity-40 w-4">{i + 1}</span>
              <div>
                <p className={`text-sm ${currentTrack === i ? 'text-[#4A7C3F]' : ''}`}>{track.title}</p>
                <p className="text-xs opacity-60">{track.artist}</p>
              </div>
            </div>
            <div className="text-xs opacity-60">{track.duration}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
