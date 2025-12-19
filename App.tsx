
import React, { useState, useEffect, useCallback } from 'react';
import { GiftPile } from './components/GiftPile';
import { Camera } from './components/Camera';
import { PixelButton, PixelCard, PixelInput } from './components/PixelUI';
import { LuckyChest } from './components/LuckyChest';
import { getRegistrations, saveRegistration, getAvailableNumbers, clearRegistrations, deleteRegistration } from './services/storage';
import { analyzeGift } from './services/geminiService';
import { Registration, Screen } from './types';

export default function App() {
  const [screen, setScreen] = useState<Screen>(Screen.HOME);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [availableNumbers, setAvailableNumbers] = useState<number[]>([]);
  
  // Form State
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [empId, setEmpId] = useState('');
  const [empName, setEmpName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [generatedLore, setGeneratedLore] = useState('');

  // UI States
  const [showLuckyChest, setShowLuckyChest] = useState(false);
  const [selectionViewMode, setSelectionViewMode] = useState<'grid' | 'list'>('grid');
  const [adminPassword, setAdminPassword] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const TOTAL_NUMBERS = 35; 

  const refreshData = useCallback(() => {
    const regs = getRegistrations();
    // We sort here to ensure the display is always consistent
    const sorted = [...regs].sort((a, b) => a.number - b.number);
    setRegistrations(sorted); 
    setAvailableNumbers(getAvailableNumbers(TOTAL_NUMBERS));
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleStart = () => {
    refreshData();
    setScreen(Screen.NUMBER_SELECT);
    setSelectedNumber(null);
    setEmpId('');
    setEmpName('');
    setPhotoUrl('');
    setGeneratedLore('');
    setShowLuckyChest(false);
  };

  const handleSelectNumber = (num: number) => {
    setSelectedNumber(num);
    setScreen(Screen.FORM_INPUT);
  };

  const handleEmpIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.toUpperCase().replace(/\s/g, '');
    const regex = /^(S(F|P)?)?\d{0,4}$/;
    if (regex.test(val)) setEmpId(val);
  };

  const isFormValid = /^(SF|SP)\d{1,4}$/.test(empId) && empName.trim().length > 0;

  const handleProceedToCamera = () => {
    if (!isFormValid) {
      alert("請填寫正確的工號 (SF/SP+4位數字) 與姓名");
      return;
    }
    setScreen(Screen.CAMERA);
  };

  const handlePhotoCapture = async (imageSrc: string) => {
    setPhotoUrl(imageSrc);
    setScreen(Screen.PREVIEW);
    setIsAnalyzing(true);
    try {
      const result = await analyzeGift(imageSrc);
      setGeneratedLore(result.lore);
    } catch (err) {
      setGeneratedLore("嗚嘎！這是一個充滿聖誕氣息的遠古禮物。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFinalSubmit = () => {
    if (selectedNumber === null) return;
    saveRegistration({
      id: empId.toUpperCase(),
      name: empName,
      number: selectedNumber,
      photoUrl,
      lore: generatedLore,
      timestamp: Date.now()
    });
    refreshData();
    setScreen(Screen.SUCCESS);
  };

  // Fixed Delete Handler: Explicitly use number and force state update
  const handleDeleteItem = (num: number) => {
    console.log("Delete button clicked for number:", num);
    if (window.confirm(`確定要刪除編號 #${num} 的冒險紀錄嗎？`)) {
      deleteRegistration(num);
      refreshData();
    }
  };

  const handleExportPDF = () => {
    const sorted = [...registrations].sort((a, b) => a.number - b.number);
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("請開啟瀏覽器彈出視窗權限以查看清單");
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>STUDY123 EXCHANGE 2025 清單</title>
          <style>
            @page { size: A4; margin: 1cm; }
            body { 
              font-family: system-ui, -apple-system, sans-serif; 
              color: #333; 
              padding: 20px;
              line-height: 1.6;
            }
            h1 { text-align: center; color: #E52521; margin-bottom: 20px; border-bottom: 5px solid #FBD000; padding-bottom: 15px; font-size: 28px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; table-layout: fixed; }
            th, td { border: 2px solid #ddd; padding: 15px; text-align: left; word-wrap: break-word; }
            th { background-color: #f8f8f8; font-weight: bold; font-size: 16px; }
            .num-cell { width: 80px; text-align: center; font-size: 24px; font-weight: 900; color: #E52521; }
            .photo-cell { width: 120px; text-align: center; }
            .photo-cell img { width: 100px; height: 100px; object-fit: cover; border: 2px solid #333; }
            .info-cell { width: 180px; }
            .name { font-size: 18px; font-weight: bold; }
            .id { font-size: 14px; color: #666; font-family: monospace; }
            .lore-cell { font-style: italic; font-size: 14px; color: #444; }
            .footer { margin-top: 40px; text-align: right; font-size: 14px; color: #888; }
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <h1>🎄 STUDY123 EXCHANGE 2025 🎁</h1>
          <div style="text-align: right; margin-bottom: 20px;" class="no-print">
            <button onclick="window.print()" style="padding: 12px 24px; background: #E52521; color: white; border: none; font-weight: bold; cursor: pointer; border-radius: 8px;">列印 / 存為 PDF</button>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width: 15%">編號</th>
                <th style="width: 25%">冒險家</th>
                <th style="width: 20%">寶物照片</th>
                <th style="width: 40%">原始鑑定</th>
              </tr>
            </thead>
            <tbody>
              ${sorted.map(r => `
                <tr>
                  <td class="num-cell">#${r.number}</td>
                  <td class="info-cell">
                    <div class="name">${r.name}</div>
                    <div class="id">${r.id}</div>
                  </td>
                  <td class="photo-cell"><img src="${r.photoUrl}"/></td>
                  <td class="lore-cell">"${r.lore}"</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer">
            總計 ${registrations.length} 份寶物 | 產生時間：${new Date().toLocaleString('zh-TW')}
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const handleReset = () => {
    clearRegistrations();
    refreshData();
    setShowResetConfirm(false);
    setScreen(Screen.HOME);
  };

  // --- Renders ---

  const renderHome = () => (
    <div className="flex flex-col items-center gap-8 w-full max-w-2xl animate-fade-in z-10 px-4">
      <div className="text-center space-y-4">
         <div className="flex flex-col items-center gap-2 animate-bounce-slow">
            <div className="flex gap-4 text-6xl">🎄🍄🦕</div>
            <h1 className="text-[#FBD000] text-2xl md:text-4xl font-black pixel-shadow bg-[#E52521] p-4 border-8 border-black rotate-[-1deg] relative" 
                style={{ textShadow: '4px 4px 0 #000' }}>
                STUDY123 EXCHANGE 2025
                {/* Santa Hat Decor */}
                <div className="absolute -top-6 -right-6 text-4xl rotate-12">🎅</div>
            </h1>
         </div>
         <p className="text-black font-bold tracking-widest text-[8px] bg-[#FBD000] py-2 px-6 border-4 border-black inline-block">嗚嘎！原始人聖誕派對</p>
      </div>

      <PixelCard className="w-full">
         <div className="flex justify-between items-center mb-4 border-b-4 border-black/20 pb-2">
            <span className="text-[#FBD000] text-[10px] font-bold">🎁 聖誕部落藏寶箱</span>
            <span className="bg-white text-black px-3 py-1 text-[12px] border-2 border-black font-black">{registrations.length}</span>
         </div>
         <GiftPile count={registrations.length} />
      </PixelCard>

      <div className="flex flex-col gap-4 w-full md:w-80">
        <PixelButton onClick={handleStart} variant="primary" className="text-lg py-5 animate-pulse w-full">
            ⭐ 登錄聖誕寶物
        </PixelButton>
      </div>
      
      <button onClick={() => setScreen(Screen.ADMIN_LOGIN)} className="text-[10px] text-black/60 hover:text-black transition-colors font-bold underline">
        冒險村長管理
      </button>
    </div>
  );

  const renderNumberSelect = () => {
    const nums = Array.from({length: TOTAL_NUMBERS}, (_, i) => i + 1);
    const takenSet = new Set(registrations.map(r => r.number));

    return (
      <div className="w-full max-w-2xl flex flex-col items-center gap-6 animate-fade-in z-10 px-4">
        <div className="text-center space-y-2">
          <h2 className="text-xl text-[#FBD000] pixel-shadow">敲響幸運圖騰 🔔</h2>
          <p className="text-[8px] text-black font-bold">已有 {registrations.length}/{TOTAL_NUMBERS} 個寶藏被認領</p>
        </div>

        {showLuckyChest ? (
          <LuckyChest availableNumbers={availableNumbers} onFinish={handleSelectNumber} onCancel={() => setShowLuckyChest(false)} />
        ) : (
          <div className="w-full space-y-6">
            <div 
              onClick={() => setShowLuckyChest(true)}
              className="w-full p-8 bg-[#E52521] border-8 border-black pixel-shadow hover:scale-[1.02] active:scale-95 transition-all cursor-pointer flex flex-col items-center gap-4 group relative overflow-hidden"
            >
              <div className="ribbon-v !bg-white opacity-10"></div>
              <div className="ribbon-h !bg-white opacity-10"></div>
              <div className="text-7xl group-hover:animate-bounce z-10">🎁</div>
              <div className="text-center z-10">
                 <h3 className="text-lg font-black text-[#FBD000]">頂一下送驚喜</h3>
                 <p className="text-[10px] text-white">讓聖誕原始瑪利歐幫你決定！</p>
              </div>
            </div>

            <div className="w-full flex flex-col gap-4">
              <div className="flex items-center gap-4">
                 <div className="h-1 flex-1 bg-black/20"></div>
                 <span className="text-[8px] text-black font-bold uppercase">或是手動挖掘</span>
                 <div className="h-1 flex-1 bg-black/20"></div>
              </div>

              <PixelCard className="w-full">
                <div className="h-64 overflow-y-auto pr-2 custom-scrollbar">
                  {selectionViewMode === 'grid' ? (
                    <div className="grid grid-cols-5 md:grid-cols-7 gap-2">
                      {nums.map(n => {
                        const isTaken = takenSet.has(n);
                        return (
                          <button 
                            key={`num-${n}`} 
                            disabled={isTaken}
                            onClick={() => handleSelectNumber(n)}
                            className={`
                              aspect-square flex items-center justify-center font-black text-lg border-4 transition-all
                              ${isTaken 
                                ? 'bg-gray-800 border-black text-gray-500 cursor-not-allowed opacity-40' 
                                : 'bg-white border-black text-black hover:bg-[#FBD000] active:scale-90'
                              }
                            `}
                          >
                            {n}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {nums.map(n => {
                        const isTaken = takenSet.has(n);
                        return (
                          <button 
                            key={`list-${n}`} 
                            disabled={isTaken}
                            onClick={() => handleSelectNumber(n)}
                            className={`
                              w-full p-3 flex justify-between items-center border-4 font-black text-[10px] transition-colors
                              ${isTaken 
                                ? 'bg-gray-800 border-black text-gray-500 cursor-not-allowed opacity-60' 
                                : 'bg-white border-black text-black hover:bg-[#FBD000]'
                              }
                            `}
                          >
                            <span>圖騰 #{n}</span>
                            <span>{isTaken ? '已出土' : '可挖掘'}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </PixelCard>
            </div>
          </div>
        )}
        
        <div className="flex gap-4">
           <PixelButton onClick={() => setScreen(Screen.HOME)} variant="secondary" className="text-[8px]">返回首頁</PixelButton>
        </div>
      </div>
    );
  };

  const renderAdminList = () => (
    <div className="w-full max-w-5xl flex flex-col h-[90vh] animate-fade-in z-20 px-4">
       <div className="flex justify-between items-center mb-4 bg-black p-4 border-4 border-[#FBD000]">
          <h2 className="text-lg font-black text-[#FBD000]">村長後台清單</h2>
          <div className="flex gap-2">
            <PixelButton variant="success" onClick={handleExportPDF} className="text-[8px] px-2">PDF 清單</PixelButton>
            <PixelButton variant="danger" onClick={() => setShowResetConfirm(true)} className="text-[8px] px-2">清空所有</PixelButton>
            <PixelButton variant="secondary" onClick={() => setScreen(Screen.HOME)} className="text-[8px] px-2">返回</PixelButton>
          </div>
       </div>

       <div className="flex-1 overflow-auto bg-black/80 border-4 border-black">
          <table className="w-full text-[10px] text-left">
            <thead className="sticky top-0 bg-[#8B4513] border-b-4 border-black z-10">
              <tr>
                <th className="p-4 w-20 text-center">編號</th>
                <th className="p-4">冒險者</th>
                <th className="p-4 w-24 text-center">影像</th>
                <th className="p-4">鑑定描述</th>
                <th className="p-4 w-20 text-center">管理</th>
              </tr>
            </thead>
            <tbody>
              {registrations.length > 0 ? (
                registrations.map(reg => (
                  <tr key={`${reg.id}-${reg.number}`} className="border-b-2 border-black/40 hover:bg-white/5 transition-colors">
                    <td className="p-4 font-black text-[#FBD000] text-xl text-center">#{reg.number}</td>
                    <td className="p-4">
                      <div className="font-black text-white">{reg.name}</div>
                      <div className="text-[#43B047] font-mono opacity-80">{reg.id}</div>
                    </td>
                    <td className="p-4 flex justify-center">
                      <img src={reg.photoUrl} className="w-16 h-16 object-cover border-4 border-black bg-black" alt="Gift" />
                    </td>
                    <td className="p-4 italic text-gray-300 leading-tight">"{reg.lore}"</td>
                    <td className="p-4 text-center">
                      <button 
                          type="button"
                          onClick={() => handleDeleteItem(reg.number)}
                          className="bg-[#E52521] p-3 border-4 border-black active:scale-75 transition-transform hover:bg-red-500"
                          title="刪除紀錄"
                      >
                          🗑️
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} className="p-12 text-center text-gray-500 font-bold">目前無任何寶藏紀錄</td></tr>
              )}
            </tbody>
          </table>
       </div>

       {showResetConfirm && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50">
            <PixelCard className="max-w-xs text-center">
              <h3 className="mb-4 text-[#E52521] font-black">部落警報</h3>
              <p className="text-[10px] mb-8 text-white">確定要摧毀所有寶藏紀錄嗎？這將無法復原！</p>
              <div className="flex gap-4">
                <PixelButton onClick={()=>setShowResetConfirm(false)} variant="secondary" className="flex-1 text-[8px]">取消</PixelButton>
                <PixelButton onClick={handleReset} variant="danger" className="flex-1 text-[8px]">確認摧毀</PixelButton>
              </div>
            </PixelCard>
          </div>
       )}
    </div>
  );

  return (
    <div className="min-h-screen christmas-gradient text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="fixed -bottom-10 -left-10 w-32 h-64 bg-[#43B047] border-r-8 border-t-8 border-black z-0 rounded-tr-3xl shadow-[inset_-10px_10px_0_rgba(0,0,0,0.2)]"></div>
      <div className="fixed -bottom-10 -right-10 w-24 h-48 bg-[#43B047] border-l-8 border-t-8 border-black z-0 rounded-tl-3xl shadow-[inset_10px_10px_0_rgba(0,0,0,0.2)]"></div>
      
      {/* Cloud Decors */}
      <div className="fixed top-20 left-10 w-24 h-8 bg-white opacity-20 rounded-full blur-xl animate-pulse"></div>
      <div className="fixed top-40 right-20 w-32 h-10 bg-white opacity-10 rounded-full blur-2xl animate-pulse delay-700"></div>

      <main className="w-full h-full flex items-center justify-center">
        {screen === Screen.HOME && renderHome()}
        {screen === Screen.NUMBER_SELECT && renderNumberSelect()}
        {screen === Screen.FORM_INPUT && (
           <div className="flex flex-col gap-6 w-full max-w-md animate-fade-in z-10 px-4">
               <PixelCard>
                   <div className="text-center mb-8">
                     <h2 className="text-lg text-[#FBD000] mb-2 font-black">冒險者檔案 📜</h2>
                     <div className="inline-block bg-[#E52521] text-white px-6 py-2 text-3xl font-black border-4 border-black shadow-lg">
                       #{selectedNumber}
                     </div>
                   </div>
                   
                   <div className="space-y-6">
                       <div>
                           <label className="block text-[8px] mb-2 font-black text-[#FBD000] uppercase tracking-widest">Employee ID</label>
                           <PixelInput 
                               placeholder="例如: SF1234" 
                               value={empId} 
                               onChange={handleEmpIdChange}
                               maxLength={6}
                           />
                       </div>
                       <div>
                           <label className="block text-[8px] mb-2 font-black text-[#FBD000] uppercase tracking-widest">Full Name</label>
                           <PixelInput 
                               placeholder="請輸入部落大名" 
                               value={empName} 
                               onChange={e => setEmpName(e.target.value)} 
                           />
                       </div>

                       <div className="bg-black/40 p-4 border-4 border-black text-[10px] leading-relaxed text-gray-300">
                         <p>💡 提示：請先將號碼貼在寶物上。下一步我們將為您的寶物留下影像紀錄！</p>
                       </div>

                       <PixelButton 
                         onClick={handleProceedToCamera} 
                         variant={isFormValid ? "success" : "secondary"}
                         disabled={!isFormValid}
                         className={`w-full text-lg py-4 transition-all ${isFormValid ? 'animate-bounce shadow-[0_0_20px_rgba(255,215,0,0.5)]' : 'opacity-50'}`}
                       >
                         {isFormValid ? "嗚嘎！去拍照 📸" : "資料填寫中..."}
                       </PixelButton>
                   </div>
               </PixelCard>
               <button onClick={() => setScreen(Screen.NUMBER_SELECT)} className="text-center text-[8px] text-black/60 font-bold underline">重選幸運號碼</button>
           </div>
        )}
        {screen === Screen.CAMERA && (
          <Camera 
            onCapture={handlePhotoCapture} 
            onCancel={() => setScreen(selectedNumber ? Screen.FORM_INPUT : Screen.HOME)} 
            title={`聖誕寶物鑑定 #${selectedNumber}`}
          />
        )}
        {screen === Screen.PREVIEW && (
          <div className="flex flex-col gap-4 w-full max-w-md animate-fade-in z-10 px-4 overflow-y-auto max-h-screen custom-scrollbar pb-8">
             <PixelCard>
                 <h2 className="text-center text-[10px] mb-4 text-[#FBD000] font-black uppercase tracking-widest">發現傳說寶物！</h2>
                 
                 <div className="aspect-square bg-black border-8 border-black mb-6 relative overflow-hidden shadow-2xl">
                     <img src={photoUrl} className="w-full h-full object-cover" alt="Captured gift" />
                     <div className="absolute top-2 right-2 bg-[#E52521] text-white font-black p-2 border-4 border-black text-xl">#{selectedNumber}</div>
                     <div className="absolute bottom-0 left-0 right-0 h-4 bg-red-600 animate-pulse"></div>
                 </div>
                 
                 <div className="text-center mb-6 border-y-4 border-black/20 py-4">
                    <div className="text-xl font-black text-white">{empName}</div>
                    <div className="text-[10px] text-[#43B047] font-mono mt-2 tracking-widest font-bold">{empId}</div>
                 </div>

                 <div className="bg-black/60 p-4 border-4 border-white/20 relative">
                     <span className="absolute -top-4 left-4 bg-[#E52521] text-[8px] px-2 py-1 font-black border-2 border-black">📜 部落鑑定書</span>
                     {isAnalyzing ? (
                       <div className="py-4 text-center">
                          <p className="text-[10px] animate-pulse text-[#FBD000] mb-2">正在與遠古神靈溝通...</p>
                          <div className="text-4xl animate-spin inline-block">🍄</div>
                       </div>
                     ) : (
                       <p className="text-[10px] leading-relaxed italic text-center py-4 font-bold">"{generatedLore}"</p>
                     )}
                 </div>
             </PixelCard>
             
             <div className="flex gap-4">
                  <PixelButton onClick={() => setScreen(Screen.CAMERA)} variant="secondary" className="flex-1 text-[8px]">重新拍攝</PixelButton>
                  <PixelButton onClick={handleFinalSubmit} variant="success" className="flex-[2] text-sm" disabled={isAnalyzing}>確認保存寶藏 🎄</PixelButton>
             </div>
          </div>
        )}
        {screen === Screen.SUCCESS && (
          <div className="text-center animate-bounce-in flex flex-col items-center gap-8 px-4">
            <div className="text-9xl">🌟</div>
            <h2 className="text-4xl text-[#FBD000] font-black pixel-shadow">嗚嘎！登錄成功</h2>
            <PixelCard className="w-72 rotate-3">
               <p className="text-[8px] text-gray-400 mb-2 font-bold uppercase tracking-widest">BURIED TREASURE</p>
               <div className="text-7xl font-black text-[#E52521]">#{selectedNumber}</div>
               <p className="mt-4 text-[12px] font-black text-white">{empName}</p>
            </PixelCard>
            <PixelButton onClick={() => setScreen(Screen.HOME)} variant="primary" className="mt-8 px-12 text-lg">回到部落主頁</PixelButton>
          </div>
        )}
        {screen === Screen.ADMIN_LOGIN && (
          <div className="max-w-sm w-full animate-fade-in px-4">
             <PixelCard>
                <h2 className="text-center mb-6 font-black text-[#FBD000]">村長身份認證</h2>
                <PixelInput type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} placeholder="輸入認證圖騰" />
                <div className="flex gap-4 mt-8">
                  <PixelButton onClick={() => setScreen(Screen.HOME)} variant="secondary" className="flex-1 text-[8px]">撤退</PixelButton>
                  <PixelButton onClick={() => adminPassword === "123456" ? setScreen(Screen.ADMIN_LIST) : alert("密碼不對，嗚嘎！")} className="flex-1 text-[8px]">進入管理</PixelButton>
                </div>
             </PixelCard>
          </div>
        )}
        {screen === Screen.ADMIN_LIST && renderAdminList()}
      </main>
    </div>
  );
}
