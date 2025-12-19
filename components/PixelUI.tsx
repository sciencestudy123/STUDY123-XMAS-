
import React from 'react';

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
}

export const PixelButton: React.FC<PixelButtonProps> = ({ children, className = '', variant = 'primary', type = "button", ...props }) => {
  let bgClass = '';
  let borderClass = '';
  
  switch(variant) {
    case 'primary': // Mario Red
      bgClass = 'bg-[#E52521] hover:bg-[#ff3b37] text-white';
      borderClass = 'border-b-[6px] border-r-[6px] border-[#a01a17] border-t-[6px] border-l-[6px] border-t-[#ff6b68] border-l-[#ff6b68]';
      break;
    case 'success': // Luigi Green
      bgClass = 'bg-[#43B047] hover:bg-[#50cc55] text-white';
      borderClass = 'border-b-[6px] border-r-[6px] border-[#2e7d32] border-t-[6px] border-l-[6px] border-t-[#81c784] border-l-[#81c784]';
      break;
    case 'danger': // Stone Grey/Brown
      bgClass = 'bg-[#8B4513] hover:bg-[#a0522d] text-white';
      borderClass = 'border-b-[6px] border-r-[6px] border-[#5d2e0d] border-t-[6px] border-l-[6px] border-t-[#bc8f8f] border-l-[#bc8f8f]';
      break;
    case 'secondary': // Stone Neutral
      bgClass = 'bg-[#7a7a7a] hover:bg-[#999] text-white';
      borderClass = 'border-b-[6px] border-r-[6px] border-[#333] border-t-[6px] border-l-[6px] border-t-[#bbb] border-l-[#bbb]';
      break;
  }

  return (
    <button
      type={type}
      className={`px-4 py-3 font-bold text-xs active:translate-y-1 active:shadow-none transition-none shadow-lg rounded-none ${bgClass} ${borderClass} ${className}`}
      style={{ imageRendering: 'pixelated', textShadow: '2px 2px 0 rgba(0,0,0,0.8)' }}
      {...props}
    >
      {children}
    </button>
  );
};

export const PixelCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  return (
    <div className={`bg-[#FBD000] border-8 border-black p-1 relative shadow-[10px_10px_0_rgba(0,0,0,0.4)] ${className}`}>
        <div className="bg-[#8B4513] border-4 border-t-[#a0522d] border-l-[#a0522d] border-b-[#5d2e0d] border-r-[#5d2e0d] w-full h-full p-4 text-white">
            {children}
        </div>
    </div>
  );
};

export const PixelInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => {
  return (
    <div className="relative w-full">
        <input
          className={`w-full bg-[#f8f8f8] text-black border-4 border-black p-4 font-bold text-sm outline-none focus:ring-4 focus:ring-[#FBD000] placeholder-gray-400 shadow-[inset_4px_4px_0_rgba(0,0,0,0.1)] transition-all ${props.className}`}
          style={{ 
            imageRendering: 'pixelated', 
            fontFamily: 'inherit',
            caretColor: '#E52521'
          }}
          {...props}
        />
    </div>
  );
};
