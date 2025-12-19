
import React, { useState, useEffect, useRef } from 'react';
import { PixelButton } from './PixelUI';

interface ClawMachineProps {
  availableNumbers: number[];
  onFinish: (number: number) => void;
  onCancel: () => void;
}

const Particle = ({ color }: { color: string }) => {
  const [style, setStyle] = useState<React.CSSProperties>({
    position: 'absolute',
    width: '8px',
    height: '8px',
    backgroundColor: color,
    left: '50%',
    top: '50%',
    opacity: 1,
    transform: 'translate(-50%, -50%)',
    zIndex: 100
  });

  useEffect(() => {
    const angle = Math.random() * Math.PI * 2;
    const velocity = 5 + Math.random() * 10;
    const vx = Math.cos(angle) * velocity;
    const vy = Math.sin(angle) * velocity;
    let x = 0;
    let y = 0;
    let opacity = 1;

    const timer = setInterval(() => {
      x += vx;
      y += vy + 0.5; // gravity
      opacity -= 0.02;
      
      setStyle(prev => ({
        ...prev,
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        opacity: Math.max(0, opacity),
      }));

      if (opacity <= 0) clearInterval(timer);
    }, 16);

    return () => clearInterval(timer);
  }, []);

  return <div style={style} />;
};

export const ClawMachine: React.FC<ClawMachineProps> = ({ availableNumbers, onFinish, onCancel }) => {
  const [gameState, setGameState] = useState<'IDLE' | 'DROPPING' | 'GRABBING' | 'RISING' | 'RETURNING' | 'REVEALING'>('IDLE');
  const [clawX, setClawX] = useState(50); 
  const [prizeNumber, setPrizeNumber] = useState<number | null>(null);
  const [showParticles, setShowParticles] = useState(false);

  const requestRef = useRef<number>(0);
  const directionRef = useRef<number>(1);
  const speed = 0.8;

  useEffect(() => {
    const animate = () => {
      if (gameState === 'IDLE') {
        setClawX(prev => {
          let next = prev + speed * directionRef.current;
          if (next > 75) {
            next = 75;
            directionRef.current = -1;
          }
          if (next < 25) {
            next = 25;
            directionRef.current = 1;
          }
          return next;
        });
        requestRef.current = requestAnimationFrame(animate);
      }
    };

    if (gameState === 'IDLE') {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(requestRef.current);
    }

    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState]);

  const handleStart = () => {
    if (gameState !== 'IDLE') return;
    
    const randomIndex = Math.floor(Math.random() * availableNumbers.length);
    setPrizeNumber(availableNumbers[randomIndex]);
    setGameState('DROPPING');
    
    // Sequence
    setTimeout(() => {
        setGameState('GRABBING');
        setTimeout(() => {
            setGameState('RISING');
            setTimeout(() => {
                setGameState('RETURNING');
                setTimeout(() => {
                    setGameState('REVEALING');
                    setShowParticles(true);
                }, 1200);
            }, 1000);
        }, 600);
    }, 800);
  };

  const VoxelBox = ({ color, x, z, rotate }: { color: string, x: number, z: number, rotate: number }) => (
    <div 
        className="absolute w-8 h-8 md:w-10 md:h-10 transform-style-3d transition-transform duration-500"
        style={{
            transform: `translate3d(${x}px, 0, ${z}px) rotateY(${rotate}deg)`,
            bottom: '10px'
        }}
    >
        <div className="absolute inset-0 bg-black/20 translate-y-4 scale-y-50 blur-sm rounded-full"></div>
        <div className="face absolute inset-0 border-2 border-black/50" style={{ backgroundColor: color, transform: 'translateZ(15px)' }}></div>
        <div className="face absolute inset-0 border-2 border-black/50" style={{ backgroundColor: color, transform: 'rotateY(180deg) translateZ(15px)' }}></div>
        <div className="face absolute inset-0 border-2 border-black/50" style={{ backgroundColor: color, transform: 'rotateY(90deg) translateZ(15px)' }}></div>
        <div className="face absolute inset-0 border-2 border-black/50" style={{ backgroundColor: color, transform: 'rotateY(-90deg) translateZ(15px)' }}></div>
        <div className="face absolute inset-0 border-2 border-black/50" style={{ backgroundColor: color, transform: 'rotateX(90deg) translateZ(15px)' }}></div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-lg flex flex-col items-center gap-6">
        
        <div className="text-center space-y-1">
            <h2 className="text-2xl md:text-4xl text-yellow-400 font-bold pixel-shadow" style={{ textShadow: '4px 4px 0px red' }}>CLAW MACHINE</h2>
            <p className="text-[10px] text-red-300 font-bold tracking-widest">DECIDE YOUR FATE</p>
        </div>

        <div className="w-full aspect-square relative bg-[#0a1a11] border-8 border-red-900 shadow-[0_0_50px_rgba(255,0,0,0.3)] overflow-hidden">
            {/* Glass decoration */}
            <div className="absolute inset-0 border-4 border-white/5 pointer-events-none z-30"></div>
            
            {/* Chute */}
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/40 border-t-4 border-r-4 border-gray-800 z-10 flex flex-col items-center justify-center">
                 <div className="text-[8px] text-green-500 animate-pulse font-mono">PRIZE EXIT</div>
            </div>

            {/* Claw mechanism */}
            <div 
                className="absolute top-0 transition-all ease-in-out"
                style={{ 
                    left: `${gameState === 'RETURNING' ? 12 : clawX}%`, 
                    width: '4px',
                    height: (gameState === 'DROPPING' || gameState === 'GRABBING') ? '70%' : '15%',
                    backgroundColor: '#aaa',
                    transitionDuration: gameState === 'RETURNING' ? '1.2s' : gameState === 'DROPPING' ? '0.8s' : gameState === 'RISING' ? '1s' : '0.1s'
                }}
            >
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-14">
                    <div className="w-full h-full bg-[#444] border-2 border-black rounded-full relative shadow-2xl">
                        {/* Claw Arms */}
                        <div className={`absolute -bottom-6 -left-2 w-4 h-10 bg-[#666] border-2 border-black origin-top-right transition-transform duration-300 ${gameState === 'GRABBING' || gameState === 'RISING' || gameState === 'RETURNING' || gameState === 'REVEALING' ? 'rotate-[-35deg]' : 'rotate-[20deg]'}`}></div>
                        <div className={`absolute -bottom-6 -right-2 w-4 h-10 bg-[#666] border-2 border-black origin-top-left transition-transform duration-300 ${gameState === 'GRABBING' || gameState === 'RISING' || gameState === 'RETURNING' || gameState === 'REVEALING' ? 'rotate-[35deg]' : 'rotate-[-20deg]'}`}></div>
                        
                        {/* Grabbed Gift */}
                        {(gameState === 'RISING' || gameState === 'RETURNING' || gameState === 'REVEALING') && (
                            <div className="absolute top-8 left-1/2 -translate-x-1/2 w-8 h-8 bg-yellow-400 border-2 border-black shadow-lg animate-bounce-slow">
                                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-red-600"></div>
                                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 bg-red-600"></div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Floor boxes */}
            <div className="absolute bottom-0 left-0 right-0 h-24 flex items-end justify-around px-8">
                 <VoxelBox color="#c62828" x={0} z={0} rotate={15} />
                 <VoxelBox color="#2e7d32" x={0} z={0} rotate={-10} />
                 <VoxelBox color="#1565c0" x={0} z={0} rotate={30} />
                 <VoxelBox color="#fbc02d" x={0} z={0} rotate={-45} />
            </div>
        </div>

        <div className="w-full flex justify-center">
            {gameState === 'REVEALING' ? (
                <div className="relative animate-bounce-in">
                    {showParticles && Array.from({length: 30}).map((_, i) => (
                        <Particle key={i} color={['#ff0000', '#00ff00', '#ffff00', '#ffffff'][i%4]} />
                    ))}
                    <div className="bg-white border-4 border-yellow-500 p-6 rounded-none text-center shadow-2xl relative z-10 transform rotate-2">
                        <p className="text-[10px] font-bold text-gray-500 mb-2">WINNER!</p>
                        <p className="text-6xl font-black text-red-600 mb-6 drop-shadow-md">#{prizeNumber}</p>
                        <PixelButton onClick={() => prizeNumber && onFinish(prizeNumber)} variant="success" className="w-full">
                            CLAIM PRIZE
                        </PixelButton>
                    </div>
                </div>
            ) : (
                <div className="flex gap-4">
                    <PixelButton onClick={onCancel} variant="secondary" disabled={gameState !== 'IDLE'}>
                        QUIT
                    </PixelButton>
                    <button 
                        onClick={handleStart}
                        disabled={gameState !== 'IDLE'}
                        className={`
                            w-24 h-24 rounded-full border-b-8 border-r-8 border-black
                            flex items-center justify-center
                            text-white font-bold text-sm
                            transition-all active:translate-y-2 active:border-b-0 active:border-r-0
                            ${gameState === 'IDLE' ? 'bg-red-600 hover:bg-red-500 animate-pulse' : 'bg-gray-700 cursor-not-allowed'}
                        `}
                    >
                        {gameState === 'IDLE' ? 'PUSH' : '...'}
                    </button>
                </div>
            )}
        </div>

      </div>
      <style>{`
        .transform-style-3d { transform-style: preserve-3d; }
        .perspective-800 { perspective: 800px; }
        .perspective-500 { perspective: 500px; }
      `}</style>
    </div>
  );
};
