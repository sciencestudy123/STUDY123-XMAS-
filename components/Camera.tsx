
import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraProps {
  onCapture: (imageSrc: string) => void;
  onCancel: () => void;
  title?: string;
}

export const Camera: React.FC<CameraProps> = ({ onCapture, onCancel, title = "禮物拍攝系統" }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string>('');

  const stopTracks = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const startCamera = async () => {
    setIsInitializing(true);
    setIsCameraReady(false);
    setError('');
    stopTracks();

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("您的瀏覽器不支援相機預覽功能");
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false
      });
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.muted = true;
        await videoRef.current.play();
        setIsCameraReady(true);
      }
    } catch (err: any) {
      console.error("Camera Error:", err);
      setError(err.message || "無法啟動相機，請檢查權限設定。");
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    startCamera();
    return () => stopTracks();
  }, []);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current && isCameraReady) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageSrc = canvas.toDataURL('image/jpeg', 0.8);
        stopTracks();
        onCapture(imageSrc);
      }
    }
  }, [onCapture, isCameraReady, stopTracks]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black select-none overflow-hidden">
      {/* 頂部標題 */}
      <div className="bg-red-800 p-4 border-b-4 border-black flex justify-between items-center text-white shrink-0">
        <span className="text-[10px] font-bold tracking-tighter">{title}</span>
        <button type="button" onClick={onCancel} className="p-2 active:scale-90 text-xl">✕</button>
      </div>

      {/* 預覽與引導區 */}
      <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
        {error ? (
          <div className="text-center p-8">
            <div className="text-6xl mb-4">⚠️</div>
            <p className="text-red-500 text-sm mb-6">{error}</p>
            <button 
              onClick={startCamera}
              className="px-6 py-2 bg-white text-black font-bold border-4 border-gray-400"
            >
              重試啟動
            </button>
          </div>
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className={`w-full h-full object-cover transition-opacity duration-700 ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
          />
        )}

        {/* 拍攝引導遮罩 */}
        {isCameraReady && (
          <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center">
            <div className="absolute inset-0 bg-black/40"></div>
            <div className="relative w-[75vw] aspect-square border-2 border-white/50 rounded-lg shadow-[0_0_0_100vw_rgba(0,0,0,0.4)]">
              <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-red-500"></div>
              <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-red-500"></div>
              <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-red-500"></div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-red-500"></div>
              <div className="absolute inset-x-0 h-1 bg-red-500/60 shadow-[0_0_15px_red] animate-scan"></div>
            </div>
            <div className="mt-8 px-6 py-2 bg-black/60 rounded-full border border-white/20">
              <p className="text-[10px] text-white font-bold animate-pulse text-center leading-relaxed">
                📸 請將禮物編號貼紙對齊框內
              </p>
            </div>
          </div>
        )}

        {/* 載入中狀態 */}
        {isInitializing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black gap-4">
            <div className="w-8 h-8 border-4 border-red-600 border-t-white rounded-full animate-spin"></div>
            <p className="text-[8px] tracking-widest text-white/50">INITIALIZING CAMERA...</p>
          </div>
        )}
      </div>

      {/* 底部控制區 - 僅保留快門與返回 */}
      <div className="p-8 bg-black border-t-4 border-[#222] flex items-center justify-around shrink-0">
        <div className="w-10"></div> {/* 佔位 */}

        <button 
          type="button"
          onClick={capturePhoto}
          disabled={!isCameraReady}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center ${!isCameraReady ? 'opacity-20' : 'active:scale-90 transition-transform'}`}
        >
          <div className="absolute inset-0 bg-white rounded-full"></div>
          <div className="w-[90%] h-[90%] bg-black rounded-full flex items-center justify-center z-10">
            <div className={`w-[80%] h-[80%] rounded-full ${!isCameraReady ? 'bg-gray-800' : 'bg-red-600'}`}></div>
          </div>
        </button>

        <button type="button" onClick={onCancel} className="flex flex-col items-center gap-1 active:scale-90">
          <div className="w-10 h-10 rounded-full bg-white/5 border border-white/20 flex items-center justify-center text-xl">↩</div>
          <span className="text-[8px] text-gray-500 font-bold">返回</span>
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
