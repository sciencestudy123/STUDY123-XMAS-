
import React from 'react';

const GiftBlock: React.FC<{ index: number }> = ({ index }) => {
  const isQuestion = index % 3 === 0;
  
  return (
    <div className="relative w-10 h-10 md:w-12 md:h-12 inline-block m-1 animate-bounce-slow" style={{ animationDelay: `${index * 0.15}s` }}>
      {isQuestion ? (
        <div className="w-full h-full bg-[#fbd000] border-4 border-black flex items-center justify-center font-black text-black overflow-hidden relative">
          <div className="ribbon-v !bg-red-600"></div>
          <div className="ribbon-h !bg-red-600"></div>
          <span className="relative z-10">?</span>
          <div className="absolute top-1 left-1 w-1 h-1 bg-white opacity-40 z-10"></div>
        </div>
      ) : (
        <div className="w-full h-full bg-[#8b4513] border-4 border-black flex items-center justify-center relative overflow-hidden">
          <div className="ribbon-v !bg-red-600 opacity-80"></div>
          <div className="ribbon-h !bg-red-600 opacity-80"></div>
          <div className="w-full h-1/2 bg-white/10 absolute top-0 z-0"></div>
          <div className="text-[10px] relative z-10">🍖</div>
        </div>
      )}
    </div>
  );
};

export const GiftPile: React.FC<{ count: number }> = ({ count }) => {
  const blocks = Array.from({ length: count }, (_, i) => i);

  return (
    <div className="w-full flex flex-wrap justify-center items-end min-h-[120px] p-6 bg-black/40 border-b-8 border-[#228b22] rounded-xl relative overflow-hidden">
      {/* Grass/Snow Layer */}
      <div className="absolute bottom-0 left-0 right-0 h-4 bg-white opacity-20"></div>
      
      {blocks.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 opacity-50 relative z-10">
          <p className="text-[8px] text-white">這裡目前空空如也...</p>
          <div className="text-4xl">🌵</div>
        </div>
      ) : (
        blocks.map((i) => <GiftBlock key={i} index={i} />)
      )}
    </div>
  );
};
