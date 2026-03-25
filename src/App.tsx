import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Gamepad2 } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden crt-flicker">
      {/* Scanlines overlay */}
      <div className="absolute inset-0 scanlines" />
      
      {/* Static Noise Background (simulated with radial gradients and mix-blend) */}
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

      <header className="mb-8 text-center relative z-10 mt-8">
        <div className="inline-flex items-center justify-center gap-3 mb-2">
          <Gamepad2 className="w-8 h-8 md:w-12 md:h-12 text-[#00ffff]" />
          <h1 
            className="text-3xl md:text-5xl font-mono tracking-tighter glitch-text uppercase" 
            data-text="SYSTEM.SNAKE_EXE"
          >
            SYSTEM.SNAKE_EXE
          </h1>
        </div>
        <p className="text-[#ff00ff] font-sans text-xl tracking-widest uppercase animate-pulse">
          [ STATUS: ONLINE ]
        </p>
      </header>

      <main className="flex flex-col xl:flex-row gap-12 items-center xl:items-start relative z-10 w-full max-w-6xl justify-center">
        <div className="flex-1 flex justify-center xl:justify-end">
          <SnakeGame />
        </div>
        <div className="flex-1 flex justify-center xl:justify-start xl:pt-12">
          <MusicPlayer />
        </div>
      </main>
    </div>
  );
}
