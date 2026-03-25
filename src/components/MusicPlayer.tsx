import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Disc } from 'lucide-react';

const TRACKS = [
  { id: 1, title: "DATA_CORRUPTION", artist: "NULL_POINTER", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "MEMORY_LEAK", artist: "SEGFAULT", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "BUFFER_OVERFLOW", artist: "HEX_DUMP", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" }
];

export default function MusicPlayer() {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error("Audio playback failed:", error);
            setIsPlaying(false);
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = Math.max(0, Math.min(1, x / bounds.width));
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  return (
    <div className="w-full max-w-md p-6 bg-black border-4 border-[#ff00ff] rounded-none shadow-[-8px_8px_0px_#00ffff] glitch-box">
      <audio
        ref={audioRef}
        src={TRACKS[currentTrack].url}
        onEnded={nextTrack}
        onTimeUpdate={handleTimeUpdate}
      />

      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-none bg-black border-2 border-[#00ffff] flex items-center justify-center shrink-0 relative overflow-hidden">
          <div className="absolute inset-0 bg-[#00ffff] opacity-20 animate-pulse"></div>
          <Disc className={`w-8 h-8 text-[#ff00ff] ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className="text-[#00ffff] font-mono text-lg truncate uppercase">
            {TRACKS[currentTrack].title}
          </h3>
          <p className="text-[#ff00ff] text-sm truncate font-sans uppercase">
            {TRACKS[currentTrack].artist}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        className="h-4 w-full bg-gray-900 rounded-none mb-6 cursor-pointer overflow-hidden border-2 border-[#00ffff] relative group"
        onClick={handleProgressClick}
      >
        <div
          className="absolute top-0 left-0 h-full bg-[#ff00ff] transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setIsMuted(!isMuted)} className="text-[#00ffff] hover:text-[#ff00ff] transition-colors">
            {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              setIsMuted(false);
            }}
            className="w-24 h-2 bg-gray-900 border border-[#00ffff] rounded-none appearance-none cursor-pointer accent-[#ff00ff]"
          />
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => { prevTrack(); (document.activeElement as HTMLElement)?.blur(); }} className="text-[#00ffff] hover:text-black hover:bg-[#00ffff] border-2 border-transparent hover:border-[#00ffff] p-1 transition-colors">
            <SkipBack className="w-6 h-6" />
          </button>
          <button
            onClick={() => { togglePlay(); (document.activeElement as HTMLElement)?.blur(); }}
            className="w-12 h-12 flex items-center justify-center bg-black border-2 border-[#ff00ff] text-[#ff00ff] rounded-none hover:bg-[#ff00ff] hover:text-black transition-all"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
          </button>
          <button onClick={() => { nextTrack(); (document.activeElement as HTMLElement)?.blur(); }} className="text-[#00ffff] hover:text-black hover:bg-[#00ffff] border-2 border-transparent hover:border-[#00ffff] p-1 transition-colors">
            <SkipForward className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
