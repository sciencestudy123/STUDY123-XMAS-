
import React, { useState } from 'react';
import { PixelButton } from './PixelUI';

interface LuckyChestProps {
  availableNumbers: number[];
  onFinish: (number: number) => void;
  onCancel: () => void;
}

export const LuckyChest: React.FC<LuckyChestProps> = ({ availableNumbers, onFinish, onCancel }) => {
  const [state, setState] = useState<'IDLE' | 'SHAKING' | 'OPENED'>('IDLE');
  const [result, setResult] = useState<number | null>(null);

  const handleOpen = () => {
    if (availableNumbers.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * availableNumbers.length);
    const picked = availableNumbers[randomIndex];
    setResult(picked);

    setState('SHAKING');
    
    setTimeout(() => {
      setState('OPENED');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-lg flex flex-col items-center gap-8">
        
        <div className="text-center space-y-2">
           <h2 className="text-xl text-[#FBD000] font-bold pixel-shadow bg-[#E52521] px-4 py-3 border-4 border-black transform -rotate-2">
             ❓ 聖誕問號磚
           </h2>
           <p className="text-white text-[10px] animate-pulse">敲一下獲取你的聖誕編號！</p>
        </div>

        <div className="relative w-48 h-48 md:w-56 md:h-56 flex items-center justify-center">
            
            <div className={`absolute inset-0 bg-[#FBD000] rounded-full blur-[60px] transition-opacity duration-1000 ${state === 'OPENED' ? 'opacity-80' : 'opacity-10'}`}></div>

            <div 
                className={`
                    relative w-32 h-32 md:w-40 md:h-40 cursor-pointer transition-transform
                    ${state === 'SHAKING' ? 'animate-bounce' : 'animate-bounce-slow'}
                    ${state === 'OPENED' ? 'scale-110' : 'hover:scale-105'}
                `}
                onClick={state === 'IDLE' ? handleOpen : undefined}
            >
                {state === 'OPENED' ? (
                    <div className="w-full h-full bg-[#8B4513] border-4 border-black relative flex items-center justify-center overflow-hidden">
                         <div className="ribbon-v !bg-white opacity-20"></div>
                         <div className="ribbon-h !bg-white opacity-20"></div>
                         <div className="text-5xl relative z-10">🍄</div>
                         <div className="absolute inset-0 border-t-8 border-l-8 border-white/20"></div>
                    </div>
                ) : (
                    <div className="w-full h-full bg-[#FBD000] border-4 border-black relative flex items-center justify-center shadow-2xl overflow-hidden">
                        {/* Christmas Ribbon */}
                        <div className="ribbon-v !bg-red-600"></div>
                        <div className="ribbon-h !bg-red-600"></div>
                        
                        {/* Bow Top */}
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-6 bg-red-600 border-4 border-black z-20"></div>

                        <div className="text-6xl font-black text-black relative z-10">?</div>
                        <div className="absolute top-2 left-2 w-4 h-4 bg-white/40 z-10"></div>
                        <div className="absolute bottom-2 right-2 w-4 h-4 bg-black/20 z-10"></div>
                    </div>
                )}
            </div>

            {state === 'OPENED' && result !== null && (
                <div className="absolute inset-0 flex items-center justify-center z-50 animate-bounce-in">
                    <div className="bg-white border-8 border-black p-6 transform rotate-3 shadow-[0_0_50px_rgba(255,215,0,0.8)] text-center">
                        <p className="text-gray-500 font-bold text-[8px] mb-2 uppercase">LUCKY NUMBER</p>
                        <div className="text-7xl font-black text-[#E52521]">
                            {result}
                        </div>
                    </div>
                </div>
            )}
        </div>

        <div className="flex gap-4 z-50 mt-4">
            {state === 'OPENED' ? (
                <PixelButton onClick={() => result && onFinish(result)} variant="success" className="animate-pulse text-sm px-10">
                    嗚嘎！確認領取 🎄
                </PixelButton>
            ) : (
                <>
                    <PixelButton onClick={onCancel} variant="secondary" disabled={state !== 'IDLE'}>
                        放手
                    </PixelButton>
                    <PixelButton 
                        onClick={handleOpen} 
                        variant="primary" 
                        disabled={state !== 'IDLE'}
                        className="text-sm px-10"
                    >
                        {state === 'SHAKING' ? '獲取中...' : '👇 敲一下'}
                    </PixelButton>
                </>
            )}
        </div>

      </div>
    </div>
  );
};
