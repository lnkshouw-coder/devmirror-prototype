'use client';

import { useEffect, useRef, useState } from 'react';
import rrwebPlayer from 'rrweb-player';
import 'rrweb-player/dist/style.css';
import { supabase } from '@/lib/supabaseClient';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function DynamicPlayerPage() {
  const params = useParams(); 
  const playerWrapperRef = useRef<HTMLDivElement>(null);
  
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function fetchSession() {
      if (!params.id) return;

      try {
        // Ambil data dari Supabase
        const { data, error } = await supabase
          .from('recordings')
          .select('events_json, created_at')
          .eq('id', params.id)
          .single();

        if (error) throw error;
        if (!data) throw new Error("Rekaman tidak ditemukan.");

        setStatus('ready');
        
        // Render Player
        if (playerWrapperRef.current) {
          playerWrapperRef.current.innerHTML = ''; 
          new rrwebPlayer({
            target: playerWrapperRef.current,
            props: {
              events: data.events_json,
              width: 1024,
              height: 576,
              autoPlay: true,
              showController: true,
            },
          });
        }

      } catch (err: any) {
        console.error(err);
        setStatus('error');
        setErrorMessage(err.message);
      }
    }

    fetchSession();
  }, [params.id]);

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans">
      
      {/* HEADER SIMPLE */}
      <header className="border-b border-[#222] bg-[#050505] px-6 py-4 flex justify-between items-center sticky top-0 z-50">
         <div className="flex items-center gap-4">
            <Link href="/" className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#222] transition-all border border-[#333]">
              ←
            </Link>
            <div>
              <h1 className="font-bold text-sm text-gray-200">Session Replay</h1>
              <p className="text-[10px] text-gray-500 font-mono uppercase">ID: {params.id}</p>
            </div>
         </div>
         <div className="flex gap-2">
            <button className="px-3 py-1.5 text-xs bg-[#006994] text-white rounded hover:bg-[#005a80] font-medium transition-colors">
              Download Log
            </button>
         </div>
      </header>

      {/* MAIN THEATER AREA */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-10 relative overflow-hidden">
        
        {/* Efek Glow di belakang player */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#006994] opacity-[0.08] blur-[100px] rounded-full pointer-events-none"></div>

        <div className="w-full max-w-6xl z-10">
           {/* Player Container */}
           <div className="bg-[#0A0A0A] border border-[#222] rounded-xl p-2 shadow-2xl relative">
              
              <div ref={playerWrapperRef} className="rounded-lg overflow-hidden bg-black min-h-[400px] flex items-center justify-center">
                
                {/* Status: Loading */}
                {status === 'loading' && (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-2 border-[#006994] border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs text-gray-500 font-mono tracking-[0.2em] animate-pulse">
                      RETRIEVING DATA FROM CLOUD...
                    </span>
                  </div>
                )}

                {/* Status: Error */}
                {status === 'error' && (
                  <div className="text-red-500 flex flex-col items-center gap-3 p-10 bg-red-900/10 rounded-lg border border-red-900/30">
                    <span className="text-3xl">⚠️</span>
                    <span className="font-bold">CONNECTION FAILED</span>
                    <span className="text-sm opacity-70 font-mono text-center max-w-md">{errorMessage}</span>
                    <Link href="/" className="mt-4 px-4 py-2 bg-[#222] text-white text-xs rounded hover:bg-[#333]">
                      Back to Home
                    </Link>
                  </div>
                )}

              </div>

           </div>
           
           {/* Metadata Footer */}
           <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-500 font-mono">
              <div className="border-t border-[#222] pt-4">
                <span className="block text-gray-700 text-[10px] mb-1 font-bold">STATUS</span>
                <span className="text-green-500 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> 
                  Session Archived
                </span>
              </div>
              <div className="border-t border-[#222] pt-4">
                 <span className="block text-gray-700 text-[10px] mb-1 font-bold">PLATFORM</span>
                 <span className="text-gray-300">Web Browser (DOM)</span>
              </div>
              <div className="border-t border-[#222] pt-4">
                 <span className="block text-gray-700 text-[10px] mb-1 font-bold">DATA TYPE</span>
                 <span className="text-[#00FFFF]">Full-Event JSON</span>
              </div>
           </div>
        </div>

      </main>
    </div>
  );
}