import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RotateCcw, Play, Pause } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

const generateFood = (snake: {x: number, y: number}[]) => {
  let newFood;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const snakeRef = useRef(snake);
  const directionRef = useRef(direction);
  const directionQueueRef = useRef<{x: number, y: number}[]>([]);
  const foodRef = useRef(food);

  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { foodRef.current = food; }, [food]);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (document.activeElement?.tagName === 'INPUT') return;

    const key = e.key.toLowerCase();
    const isGameKey = ["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d", " "].includes(key);

    if (isGameKey) {
      e.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }

    if (gameOver) return;

    if (!hasStarted && isGameKey && key !== ' ') {
      setHasStarted(true);
    }

    if (key === ' ') {
      setIsPaused(p => !p);
      return;
    }

    const lastDir = directionQueueRef.current.length > 0 
      ? directionQueueRef.current[directionQueueRef.current.length - 1] 
      : directionRef.current;

    const canMoveAnywhere = snakeRef.current.length === 1;
    let newDir = null;

    if ((key === 'arrowup' || key === 'w') && (canMoveAnywhere || lastDir.y !== 1)) newDir = { x: 0, y: -1 };
    if ((key === 'arrowdown' || key === 's') && (canMoveAnywhere || lastDir.y !== -1)) newDir = { x: 0, y: 1 };
    if ((key === 'arrowleft' || key === 'a') && (canMoveAnywhere || lastDir.x !== 1)) newDir = { x: -1, y: 0 };
    if ((key === 'arrowright' || key === 'd') && (canMoveAnywhere || lastDir.x !== -1)) newDir = { x: 1, y: 0 };

    if (newDir) {
      if (lastDir.x !== newDir.x || lastDir.y !== newDir.y) {
        directionQueueRef.current.push(newDir);
      }
    }
  }, [gameOver, hasStarted]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  useEffect(() => {
    if (gameOver || isPaused || !hasStarted) return;

    const moveSnake = () => {
      const currentSnake = snakeRef.current;
      let currentDir = directionRef.current;

      if (directionQueueRef.current.length > 0) {
        currentDir = directionQueueRef.current.shift()!;
        directionRef.current = currentDir;
        setDirection(currentDir);
      }

      const currentFood = foodRef.current;
      const head = currentSnake[0];
      const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        setGameOver(true);
        return;
      }

      if (currentSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return;
      }

      const newSnake = [newHead, ...currentSnake];

      if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
        setScore(s => s + 10);
        const nextFood = generateFood(newSnake);
        setFood(nextFood);
        foodRef.current = nextFood;
      } else {
        newSnake.pop();
      }

      snakeRef.current = newSnake;
      setSnake(newSnake);
    };

    const interval = setInterval(moveSnake, 100);
    return () => clearInterval(interval);
  }, [gameOver, isPaused, hasStarted]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionQueueRef.current = [];
    snakeRef.current = INITIAL_SNAKE;
    directionRef.current = INITIAL_DIRECTION;
    
    const newFood = generateFood(INITIAL_SNAKE);
    setFood(newFood);
    foodRef.current = newFood;
    
    setScore(0);
    setGameOver(false);
    setHasStarted(false);
    setIsPaused(false);
  };

  const handleMobileControl = (newDir: {x: number, y: number}) => {
    if (gameOver) return;
    if (!hasStarted) setHasStarted(true);
    
    const lastDir = directionQueueRef.current.length > 0 
      ? directionQueueRef.current[directionQueueRef.current.length - 1] 
      : directionRef.current;
      
    const canMoveAnywhere = snakeRef.current.length === 1;
    
    if (!canMoveAnywhere) {
      if (newDir.x !== 0 && lastDir.x === newDir.x * -1) return;
      if (newDir.y !== 0 && lastDir.y === newDir.y * -1) return;
    }
    
    if (lastDir.x !== newDir.x || lastDir.y !== newDir.y) {
      directionQueueRef.current.push(newDir);
    }
  };

  return (
    <div className="flex flex-col items-center p-4 md:p-6 bg-black border-4 border-[#00ffff] rounded-none shadow-[8px_8px_0px_#ff00ff] w-full max-w-[450px] glitch-box">
      <div className="flex justify-between w-full mb-6 items-center">
        <div className="flex items-center gap-2 text-[#00ffff] font-mono text-xl">
          <Trophy className="w-6 h-6" />
          <span>{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setIsPaused(!isPaused); (document.activeElement as HTMLElement)?.blur(); }} className="p-2 text-[#00ffff] hover:text-black hover:bg-[#00ffff] rounded-none transition-colors border-2 border-[#00ffff]">
            {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
          </button>
          <button onClick={() => { resetGame(); (document.activeElement as HTMLElement)?.blur(); }} className="p-2 text-[#ff00ff] hover:text-black hover:bg-[#ff00ff] rounded-none transition-colors border-2 border-[#ff00ff]">
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative bg-[#000] border-2 border-[#ff00ff] rounded-none overflow-hidden w-full aspect-square">
        {!hasStarted && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
            <p className="text-[#00ffff] font-mono text-sm md:text-lg animate-pulse text-center px-4">PRESS ANY KEY</p>
          </div>
        )}
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-10">
            <p className="text-[#ff00ff] font-mono text-2xl md:text-3xl mb-2 glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</p>
            <p className="text-[#00ffff] font-mono mb-6 text-xl">SCORE: {score}</p>
            <button
              onClick={() => { resetGame(); (document.activeElement as HTMLElement)?.blur(); }}
              className="px-6 py-2 bg-black border-2 border-[#00ffff] text-[#00ffff] font-mono rounded-none hover:bg-[#00ffff] hover:text-black transition-all uppercase"
            >
              REBOOT
            </button>
          </div>
        )}

        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(0, 255, 255, 0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.15) 1px, transparent 1px)`,
          backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
        }}></div>

        <div
          className="absolute bg-[#ff00ff] rounded-none"
          style={{
            width: `${100 / GRID_SIZE}%`, height: `${100 / GRID_SIZE}%`,
            left: `${(food.x / GRID_SIZE) * 100}%`, top: `${(food.y / GRID_SIZE) * 100}%`,
            transform: 'scale(0.8)'
          }}
        />

        {snake.map((segment, i) => (
          <div
            key={`${segment.x}-${segment.y}-${i}`}
            className={`absolute ${i === 0 ? 'bg-white' : 'bg-[#00ffff]'} rounded-none`}
            style={{
              width: `${100 / GRID_SIZE}%`, height: `${100 / GRID_SIZE}%`,
              left: `${(segment.x / GRID_SIZE) * 100}%`, top: `${(segment.y / GRID_SIZE) * 100}%`,
              transform: 'scale(0.9)'
            }}
          />
        ))}
      </div>
      
      <div className="grid grid-cols-3 gap-2 mt-6 md:hidden w-full max-w-[200px]">
         <div />
         <button className="bg-black p-3 rounded-none border-2 border-[#00ffff] active:bg-[#00ffff] active:text-black flex justify-center text-[#00ffff]" onClick={() => handleMobileControl({x: 0, y: -1})}>▲</button>
         <div />
         <button className="bg-black p-3 rounded-none border-2 border-[#00ffff] active:bg-[#00ffff] active:text-black flex justify-center text-[#00ffff]" onClick={() => handleMobileControl({x: -1, y: 0})}>◀</button>
         <button className="bg-black p-3 rounded-none border-2 border-[#00ffff] active:bg-[#00ffff] active:text-black flex justify-center text-[#00ffff]" onClick={() => handleMobileControl({x: 0, y: 1})}>▼</button>
         <button className="bg-black p-3 rounded-none border-2 border-[#00ffff] active:bg-[#00ffff] active:text-black flex justify-center text-[#00ffff]" onClick={() => handleMobileControl({x: 1, y: 0})}>▶</button>
      </div>
    </div>
  );
}
