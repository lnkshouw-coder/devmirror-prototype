'use client';

import { useState, useRef } from 'react';
import * as rrweb from 'rrweb';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

export default function RecorderPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);

  // State untuk simulasi bug
  const [isButtonVisible, setIsButtonVisible] = useState(true);
  const buggyData: any = null; // Variable null untuk memicu error

  const stopFnRef = useRef<any>(null);
  const eventsRef = useRef<any[]>([]);

  // --- LOGIC ---
  const startRecord = () => {
    setGeneratedLink(null);
    setIsRecording(true);
    eventsRef.current = [];
    
    stopFnRef.current = rrweb.record({
      emit(event) {
        eventsRef.current.push(event);
      },
      // Kita matikan recordConsole dulu agar tidak error TS, fokus ke visual DOM
    });
  };

  const stopRecord = async () => {
    if (stopFnRef.current) stopFnRef.current();
    setIsRecording(false);
    setIsUploading(true);

    try {
      const { data, error } = await supabase
        .from('recordings')
        .insert([{ events_json: eventsRef.current }])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const link = `${window.location.origin}/player/${data.id}`;
        setGeneratedLink(link);
        setIsButtonVisible(true); // Reset simulasi
      }
    } catch (err: any) {
      alert("Upload Failed: " + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const triggerJSError = () => {
    try {
      console.log(buggyData.name); 
    } catch (e) {
      console.error("Simulated Error:", e);
      alert("JavaScript Error Triggered! Cek Console.");
    }
  };

  // --- UI ---
  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#00FFFF] selection:text-black font-sans">
      
      {/* NAVBAR (Glass Effect) */}
      <nav className="fixed top-0 w-full z-50 glass-panel border-b-0 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 bg-gradient-to-br from-[#006994] to-cyan-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,255,255,0.3)]">
             <span className="font-bold text-lg text-white">D</span>
           </div>
           <div>
             <h1 className="text-xl font-bold tracking-tight text-white">DevMirror<span className="text-[#00FFFF]">.</span></h1>
             <p className="text-[10px] text-gray-400 uppercase tracking-widest">System v1.0</p>
           </div>
        </div>
        <div>
           <Link href="/player" className="text-sm font-medium text-gray-400 hover:text-white transition-colors flex items-center gap-2">
             Open Library <span className="text-xs bg-[#222] px-2 py-1 rounded border border-[#333]">⌘K</span>
           </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto pt-32 pb-20 px-6">
        
        {/* HERO HEADER */}
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500">
            Capture. Replay. <span className="text-[#00FFFF]">Solve.</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto text-lg">
            Rekam bug visual secara instan dan sinkronkan ke Tectobyte Cloud.
          </p>
        </div>

        {/* LINK RESULT CARD (Muncul setelah upload) */}
        {generatedLink && (
          <div className="mb-8 p-[1px] rounded-xl bg-gradient-to-r from-[#00FFFF] to-[#006994] animate-fade-in shadow-[0_0_20px_rgba(0,255,255,0.1)]">
            <div className="bg-[#0A0A0A] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-500/10 text-green-400 flex items-center justify-center border border-green-500/50">✓</div>
                <div>
                  <h3 className="font-bold text-white">Upload Success</h3>
                  <p className="text-gray-400 text-xs font-mono">ID: {generatedLink.split('/').pop()?.substring(0,8)}...</p>
                </div>
              </div>
              <div className="flex w-full md:w-auto gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={generatedLink} 
                  className="flex-1 md:w-64 bg-[#151515] border border-[#333] text-gray-300 px-3 py-2 rounded text-sm focus:outline-none focus:border-[#00FFFF] transition-colors"
                />
                <Link href={generatedLink} className="px-5 py-2 bg-[#00FFFF] text-black font-bold text-sm rounded hover:bg-cyan-200 transition-colors flex items-center">
                  Open Replay
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* CONTROLLER BAR (Glass) */}
        <div className="glass-panel rounded-2xl p-4 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-center gap-4 px-4">
             <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-red-500 animate-pulse shadow-[0_0_10px_red]' : 'bg-gray-600'}`}></div>
             <span className="text-sm font-mono text-gray-300">
               STATUS: <span className={isRecording ? 'text-white font-bold' : 'text-gray-500'}>
                 {isUploading ? 'UPLOADING...' : (isRecording ? 'RECORDING DOM...' : 'STANDBY')}
               </span>
             </span>
          </div>

          {!isRecording ? (
            <button 
              onClick={startRecord} 
              disabled={isUploading}
              className="w-full md:w-auto px-8 py-3 bg-[#006994] hover:bg-[#005a80] text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(0,105,148,0.4)] hover:shadow-[0_0_30px_rgba(0,105,148,0.6)] hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              Start Recording
            </button>
          ) : (
            <button 
              onClick={stopRecord} 
              className="w-full md:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] animate-pulse"
            >
              Stop & Upload
            </button>
          )}
        </div>

        {/* SIMULATION WINDOW (Mock Browser) */}
        <div className="border border-[#222] rounded-xl overflow-hidden bg-[#0F0F0F] shadow-2xl relative group">
          
          {/* Mock Browser Tab Bar */}
          <div className="bg-[#151515] px-4 py-3 flex items-center gap-4 border-b border-[#222]">
             <div className="flex gap-2">
               <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
               <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
               <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
             </div>
             <div className="flex-1 bg-[#050505] rounded-md px-3 py-1 text-xs text-gray-600 font-mono text-center border border-[#222]">
               https://demo-app.tectobyte.local
             </div>
          </div>

          {/* Overlay saat tidak merekam */}
          {!isRecording && (
             <div className="absolute inset-0 z-20 bg-[#050505]/80 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-6 transition-all">
                <div className="w-16 h-16 rounded-full bg-[#111] border border-[#333] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <span className="text-2xl">🎥</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Simulation Inactive</h3>
                <p className="text-gray-500 text-sm">Tekan "Start Recording" untuk mengaktifkan input & interaksi.</p>
             </div>
          )}

          {/* Content Aplikasi Demo */}
          <div className="p-8 md:p-12 space-y-8 bg-[#0a0a0a]">
             
             {/* Form Section */}
             <div className="space-y-4">
                <div className="flex justify-between items-end">
                   <label className="text-xs uppercase tracking-wider text-[#006994] font-bold">User Authentication</label>
                   <span className="text-[10px] text-gray-600 border border-gray-800 px-2 rounded">SECURE FORM</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="Username" 
                    className="bg-[#111] border border-[#333] text-white p-4 rounded-lg focus:border-[#00FFFF] focus:ring-1 focus:ring-[#00FFFF] outline-none transition-all placeholder:text-gray-700" 
                  />
                  <input 
                    type="password" 
                    placeholder="Password (Auto-Masked)" 
                    className="rr-ignore bg-[#111] border border-[#333] text-white p-4 rounded-lg focus:border-[#00FFFF] focus:ring-1 focus:ring-[#00FFFF] outline-none transition-all placeholder:text-gray-700" 
                  />
                </div>
             </div>

             {/* Bug Zone Section */}
             <div className="p-6 rounded-xl border border-red-900/20 bg-red-900/5 space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-20 text-red-500">
                  <svg className="w-20 h-20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                </div>

                <div className="flex items-center gap-2 text-red-400 mb-2 relative z-10">
                   <span className="font-bold text-sm tracking-wider flex items-center gap-2">
                     <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                     BUG TRIGGER ZONE
                   </span>
                </div>
                
                <div className="flex flex-wrap gap-4 relative z-10">
                  {isButtonVisible ? (
                    <button 
                      onClick={() => setIsButtonVisible(false)}
                      className="px-6 py-3 bg-[#151515] border border-[#333] hover:border-gray-500 text-gray-200 rounded-lg transition-all active:scale-95 text-sm font-medium"
                    >
                      🐛 Test Visual Bug
                    </button>
                  ) : (
                    <div className="px-6 py-3 border border-dashed border-[#333] text-gray-600 rounded-lg italic bg-black/40 text-sm">
                      Element Vanished!
                    </div>
                  )}
                  
                  <button 
                    onClick={triggerJSError}
                    className="px-6 py-3 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-lg transition-all text-sm font-medium"
                  >
                    💥 Trigger Fatal Error
                  </button>
                </div>
             </div>

          </div>
        </div>

      </main>
      
      {/* FOOTER */}
      <footer className="border-t border-[#111] py-8 text-center bg-[#050505]">
         <p className="text-gray-700 text-[10px] font-mono tracking-widest">POWERED BY TECTOBYTE ENGINE v1.0</p>
      </footer>
    </div>
  );
}